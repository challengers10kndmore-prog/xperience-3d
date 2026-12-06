import { useMemo, useRef } from "react";
import { Navigate, useParams } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useSiteData } from "@/data/DataProvider";
import { siteProjects } from "@/data/placeholders";
import { gsap, SplitText, useGSAP } from "@/motion/gsap";
import { reducedMotion } from "@/motion/useReducedMotion";
import { SectionMedia } from "@/components/media/SectionMedia";
import { WorkGrid } from "@/components/sections/WorkGrid";
import { useXWipeNavigate } from "@/components/site/XWipe";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { useInView } from "@/hooks/useInView";
import { useCinemaReveal } from "@/motion/useCinemaReveal";
import { LightLine } from "@/motion/LightLine";

const META = {
  modeling: { title: "3D Modeling", key: "crafts-ai", accent: "text-electric", line: "Clean-topology product models, exploded hardware and luxury packaging." },
  rendering: { title: "CGI & ArchViz", key: "crafts-editing", accent: "text-magenta", line: "Photoreal architectural interiors, automotive CGI and lighting studies." },
} as const;
const pretty = (s: string) => s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/** /work/:discipline and /work/:discipline/:category: cinematic header with Cinema Reveal + 3D Work Library grid. */
export default function WorkPage() {
  const { discipline, category } = useParams();
  const data = useSiteData();
  const go = useXWipeNavigate();
  const head = useRef<HTMLElement>(null);
  const visible = useInView(head, "0px");
  const d = discipline === "modeling" || discipline === "rendering" ? discipline : null;
  const meta = d ? META[d] : null;
  const projects = useMemo(() => siteProjects(data.projects), [data.projects]);
  const count = projects.filter((p) => p.discipline === d && (!category || p.category === category)).length;
  const lead = d === "modeling" ? data.settings.copy.crafts.ai : d === "rendering" ? data.settings.copy.crafts.editing : "";
  useDocumentMeta({ title: meta ? `${category ? `${pretty(category)} · ` : ""}${meta.title} | Xperience 3D` : undefined, description: lead || undefined });

  const { cleared, showCopy, clearNow, copyHoverProps } = useCinemaReveal(head, {
    active: visible && Boolean(meta),
    delayMs: 3600,
    resetKey: `${d ?? ""}-${category ?? ""}`,
  });

  useGSAP(() => {
    if (!head.current) return;
    const h = head.current.querySelector("h1")!;
    if (reducedMotion()) return;
    const split = SplitText.create(h, { type: "chars", mask: "chars" });
    gsap.timeline({ delay: 0.15 })
      .from(split.chars, { yPercent: 120, rotate: 8, stagger: 0.025, duration: 1.2, ease: "expo" })
      .from(head.current.querySelectorAll("[data-fade]"), { opacity: 0, y: 20, stagger: 0.08, duration: 0.9 }, 0.3)
      .fromTo(head.current.querySelector("[data-media]"), { scale: 1.15 }, { scale: 1, duration: 2.4, ease: "expo" }, 0);
    return () => split.revert();
  }, { scope: head, dependencies: [d, category], revertOnUpdate: true });

  if (!meta) return <Navigate to="/" replace />;
  return (
    <>
      <section ref={head} className="section relative flex min-h-[78svh] flex-col justify-end overflow-hidden pb-16 pt-[calc(var(--nav-h)+4rem)]">
        <div data-media className="absolute inset-0 -z-10"><SectionMedia sectionKey={meta.key} clear={cleared} /></div>

        <button
          type="button"
          onClick={() => (cleared ? showCopy(true) : clearNow())}
          className="absolute right-[var(--gutter)] top-[calc(var(--nav-h)+1.5rem)] z-20 inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-void/70 px-3 py-1.5 font-label text-[0.55rem] uppercase tracking-[0.18em] text-chrome/90 backdrop-blur-md transition hover:border-electric"
        >
          {cleared ? <><Eye className="size-3.5 text-electric" /> Show Title</> : <><EyeOff className="size-3.5 text-ash" /> Cinema Focus</>}
        </button>

        <div className="content" {...copyHoverProps}>
          <button type="button" data-fade data-cinema-item onClick={() => go("/")} className="eyebrow mb-10 inline-flex items-center gap-2 hover:text-chrome"><ArrowLeft className="size-4" /> Back to Xperience 3D</button>
          <p data-fade data-cinema-item className={`eyebrow mb-4 ${meta.accent}`}>{category ? `${meta.title} / ${pretty(category)}` : "3D Discipline"}</p>
          <h1 data-cinema-headline style={{ clipPath: "inset(0 0 0% 0)" }} key={`${d}-${category ?? ""}`} className="font-display text-[clamp(3.2rem,11vw,11rem)] font-semibold leading-[0.85] will-change-transform">
            {category ? pretty(category) : meta.title}
          </h1>
          <div data-fade data-cinema-item className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <p className="max-w-xl text-lg text-chrome/80">{lead || meta.line}</p>
            <p className="timecode text-ash">{String(count).padStart(2, "0")} 3D WORKS</p>
          </div>
        </div>

        <div
          data-cinema-dock
          style={{ opacity: 0, visibility: "hidden", transform: "translateY(14px)" }}
          className="absolute bottom-6 left-[var(--gutter)] z-20 flex items-center gap-3 rounded-full border border-line/80 bg-void/75 px-4 py-2 backdrop-blur-xl"
        >
          <span className="font-mono text-xs text-chrome">{category ? pretty(category) : meta.title}</span>
          <span className="h-3.5 w-px bg-line" aria-hidden />
          <button type="button" onClick={() => showCopy(false)} className="font-label text-[0.55rem] uppercase tracking-[0.16em] text-electric hover:text-chrome">
            Show Title
          </button>
        </div>
      </section>
      <LightLine />
      <section className="section py-20">
        <WorkGrid key={`${d}-${category ?? ""}`} projects={projects} lockDiscipline={d ?? undefined} initialCategory={category ?? null} />
      </section>
    </>
  );
}
