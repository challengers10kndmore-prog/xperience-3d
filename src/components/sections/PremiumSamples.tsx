import { lazy, Suspense, useMemo, useRef, useState } from "react";
import { Eye, EyeOff, Play } from "lucide-react";
import { useSiteData } from "@/data/DataProvider";
import { premiumOf, siteProjects, type SiteProject } from "@/data/placeholders";
import { gsap, ScrollTrigger, useGSAP } from "@/motion/gsap";
import { reducedMotion } from "@/motion/useReducedMotion";
import { ProjectMedia, Tags } from "@/components/media/ProjectMedia";
import { usePlayer } from "@/components/media/Player";
import { useWebGL } from "@/three/webgl";
import { formatDuration } from "@/lib/utils";
import { SectionHeader } from "./SectionHeader";
import { PremiumMobile } from "./PremiumMobile";
import { useCompact, useInView } from "@/hooks/useInView";
import { useCinemaReveal } from "@/motion/useCinemaReveal";

const PremiumGL = lazy(() => import("@/three/PremiumGL"));

/**
 * Pinned full-screen 3D chapters with snap + Cinema Reveal:
 * Each chapter displays its title, brief and 3D specs, then choreographs a smooth optical blur-shear +
 * shutter-wipe retreat and lifts the dark gradient so the 3D render plays edge-to-edge unobstructed.
 */
export function PremiumSamples() {
  const data = useSiteData();
  const films = useMemo(() => premiumOf(siteProjects(data.projects)), [data.projects]);
  const copy = data.settings.copy.premium;
  const stage = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const openPlayer = usePlayer();
  const gl = useWebGL();
  const mobile = useCompact();
  const stageVisible = useInView(stage, "0px");
  const useGL = gl.enabled && films.length > 1;
  const n = films.length;

  const { cleared, showCopy, clearNow, copyHoverProps } = useCinemaReveal(stage, {
    active: stageVisible && !mobile && n > 0,
    delayMs: 3400,
    resetKey: active,
  });

  useGSAP(() => {
    if (n < 1 || mobile) return;
    const el = stage.current!;
    const layers = gsap.utils.toArray<HTMLElement>("[data-layer]", el);
    const infos = gsap.utils.toArray<HTMLElement>("[data-info]", el);
    gsap.set(infos.slice(1), { autoAlpha: 0, y: 30 });
    const reduced = reducedMotion();
    if (!useGL) layers.forEach((l, i) => i > 0 && gsap.set(l, { clipPath: films[i].discipline === "modeling" ? "circle(0% at 50% 50%)" : "polygon(0 0, 0 0, 0 100%, 0 100%)" }));
    const st = ScrollTrigger.create({
      trigger: el, start: "top top", end: () => `+=${Math.max(1, n - 1) * window.innerHeight * 1.1}`,
      pin: true, scrub: reduced ? false : 0.6, anticipatePin: 1,
      snap: n > 1 ? { snapTo: 1 / (n - 1), duration: { min: 0.3, max: 0.9 }, delay: 0.05, ease: "power2.inOut" } : undefined,
      onUpdate(self) {
        const s = self.progress * (n - 1);
        progress.current = s;
        const idx = Math.round(s);
        setActive((a) => (a === idx ? a : idx));
        if (!useGL) {
          layers.forEach((l, i) => {
            if (i === 0) return;
            const p = gsap.utils.clamp(0, 1, s - (i - 1));
            const mod = films[i].discipline === "modeling";
            l.style.clipPath = mod ? `circle(${p * 150}% at 50% 50%)` : `polygon(0 0, ${p * 130}% 0, ${p * 130 - 30}% 100%, 0 100%)`;
            l.style.filter = mod && !reduced ? `blur(${(1 - p) * 12}px)` : "";
          });
        }
      },
    });
    return () => st.kill();
  }, { dependencies: [n, useGL, mobile], revertOnUpdate: true });

  useGSAP(() => {
    if (mobile || !stage.current) return;
    const infos = gsap.utils.toArray<HTMLElement>("[data-info]", stage.current!);
    infos.forEach((el, i) => gsap.to(el, { autoAlpha: i === active ? 1 : 0, y: i === active ? 0 : i < active ? -30 : 30, duration: 0.7, ease: "expo", overwrite: true }));
    videos.current.forEach((v, i) => { if (!v) return; if (Math.abs(i - active) <= 1) v.play().catch(() => {}); else v.pause(); });
  }, { dependencies: [active, mobile] });

  if (n === 0) return null;
  const currentFilm = films[active];

  return (
    <section id="work" aria-labelledby="premium-title" className="relative">
      <div className="section pb-16 pt-32 md:pt-44">
        <SectionHeader index="03" eyebrow="Selected 3D work" title={copy.headline} sub={copy.sub} />
      </div>
      {mobile ? <PremiumMobile films={films} /> : (
      <div ref={stage} className="relative h-svh w-full overflow-hidden bg-void" aria-roledescription="carousel" aria-label="Selected 3D work">
        {films.map((p, i) => (
          <div key={p.id} data-layer className="absolute inset-0" style={{ zIndex: i, opacity: useGL ? 0 : 1 }} aria-hidden={i !== active}>
            <ProjectMedia p={p} ref={(v) => { videos.current[i] = v; }} play={Math.abs(i - active) <= 1} />
          </div>
        ))}
        {useGL && (
          <Suspense fallback={null}>
            <PremiumGL films={films} videos={videos} progress={progress} />
          </Suspense>
        )}
        {/* Studio scrims — lift smoothly when chapter copy retreats */}
        <div data-cinema-scrim className="pointer-events-none absolute inset-0 z-[20] bg-[linear-gradient(90deg,rgba(7,6,13,.85)_0%,rgba(7,6,13,.35)_45%,rgba(7,6,13,.1)_100%)]" />
        <div data-cinema-scrim className="pointer-events-none absolute inset-x-0 bottom-0 z-[20] h-1/2 bg-gradient-to-t from-void/90 to-transparent" />

        <button type="button" className="absolute inset-0 z-[25] cursor-pointer" data-cursor="play" aria-label={`Play ${currentFilm?.title}`}
          onClick={() => openPlayer(currentFilm, stage.current)} />

        {/* Top-right Cinema Focus toggle */}
        <div className="pointer-events-auto absolute right-[var(--gutter)] top-24 z-40">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); if (cleared) showCopy(true); else clearNow(); }}
            className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-void/70 px-3 py-1.5 font-label text-[0.55rem] uppercase tracking-[0.18em] text-chrome/90 backdrop-blur-md transition hover:border-electric"
          >
            {cleared ? <><Eye className="size-3.5 text-electric" /> Show Brief</> : <><EyeOff className="size-3.5 text-ash" /> Cinema Focus</>}
          </button>
        </div>

        {/* Chapter typography layer — parts cleanly via useCinemaReveal */}
        <div className="pointer-events-none absolute inset-0 z-30" {...copyHoverProps}>
          {films.map((p, i) => <ChapterInfo key={p.id} p={p} i={i} n={n} />)}
          <div className="absolute right-[var(--gutter)] top-1/2 flex -translate-y-1/2 flex-col gap-3" aria-hidden>
            {films.map((p, i) => <span key={p.id} className={`block h-8 w-[2px] rounded-full transition-all duration-500 ${i === active ? "bg-magenta shadow-[0_0_12px_#C84BFF]" : "bg-line"}`} />)}
          </div>
        </div>

        {/* Docked minimal chapter pill shown once chapter copy gives way */}
        {currentFilm && (
          <div
            data-cinema-dock
            style={{ opacity: 0, visibility: "hidden", transform: "translateY(14px)" }}
            className="pointer-events-auto absolute bottom-8 left-[var(--gutter)] z-40 flex flex-wrap items-center gap-2.5 rounded-full border border-line/80 bg-void/75 px-4 py-2 backdrop-blur-xl shadow-2xl"
          >
            <span className="timecode text-xs text-magenta">CH {String(active + 1).padStart(2, "0")}</span>
            <span className="font-mono text-xs text-chrome">{currentFilm.title}</span>
            <span className="h-3.5 w-px bg-line" aria-hidden />
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); openPlayer(currentFilm, e.currentTarget); }}
              className="inline-flex items-center gap-1 font-label text-[0.56rem] uppercase tracking-[0.16em] text-electric hover:text-chrome"
            >
              <Play className="size-3 fill-current" /> Watch Full
            </button>
            <span className="h-3.5 w-px bg-line" aria-hidden />
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); showCopy(false); }}
              className="font-label text-[0.56rem] uppercase tracking-[0.16em] text-ash hover:text-chrome"
            >
              Show Brief
            </button>
          </div>
        )}
      </div>
      )}
    </section>
  );
}

function ChapterInfo({ p, i, n }: { p: SiteProject; i: number; n: number }) {
  return (
    <div data-info className="absolute inset-x-0 bottom-0 grid gap-8 p-[var(--gutter)] pb-[clamp(2rem,6svh,4rem)] md:grid-cols-[1.3fr_1fr] md:items-end">
      <div className="max-w-2xl">
        <p data-cinema-item className="timecode mb-3 text-sm text-magenta">CH {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</p>
        <h3 data-cinema-headline style={{ clipPath: "inset(0 0 0% 0)" }} className="font-display text-[clamp(2.4rem,6vw,5.5rem)] font-semibold leading-[0.92] will-change-transform">
          {p.title}
        </h3>
        <dl data-cinema-item className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
          {p.brief && <div><dt className="eyebrow mb-1">Brief</dt><dd className="text-chrome/85">{p.brief}</dd></div>}
          {p.role && <div><dt className="eyebrow mb-1">Role</dt><dd className="text-chrome/85">{p.role}</dd></div>}
          {p.result && <div><dt className="eyebrow mb-1">Result</dt><dd className="text-chrome/85">{p.result}</dd></div>}
        </dl>
      </div>
      <div data-cinema-item className="flex flex-col items-start gap-3 md:items-end md:text-right">
        <Tags p={p} className="md:justify-end" />
        <p className="timecode text-ash">RUNTIME {formatDuration(p.duration_s)}</p>
        {p.tools.length > 0 && <p className="text-xs text-ash">{p.tools.join(" · ")}</p>}
      </div>
    </div>
  );
}
