import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Box, Eye, EyeOff, Film, Play, RotateCw, Sparkles } from "lucide-react";
import { useSiteData } from "@/data/DataProvider";
import { featuredOf, siteProjects } from "@/data/placeholders";
import { mediaUrl } from "@/lib/media";
import { usePlayer } from "@/components/media/Player";
import { scrollToTarget } from "@/motion/SmoothScroll";
import { Magnetic } from "@/motion/Magnetic";
import { RollText } from "@/components/kinetic/RollText";
import { NavMark } from "@/components/brand/NavMark";
import { TextCylinder } from "@/components/kinetic/TextCylinder";
import { useWebGL } from "@/three/webgl";
import { useInView } from "@/hooks/useInView";
import { useCinemaReveal } from "@/motion/useCinemaReveal";
import type { LightingPreset, ViewportMode } from "@/three/ModelStage3D";

const ModelStage3D = lazy(() => import("@/three/ModelStage3D").then((m) => ({ default: m.ModelStage3D })));

const TICKER_WORDS = [
  "Product CGI",
  "Architectural Visualization",
  "Automotive 3D",
  "Exploded Hardware",
  "Lighting Studies",
  "Blender Cycles",
  "Interactive .GLB",
  "Naked-Eye LED 3D",
];

/**
 * Dynamic Cinema + Interactive 3D Hero Stage:
 * - Default mode ("Cinema Reel"): opens with editorial typography over Daniel's real 3D commercials,
 *   then choreographs a smooth optical blur-shear + shutter-wipe text retreat and lifts the dark scrim
 *   so the 3D render plays completely unobstructed. Hovering/clicking restores the copy anytime.
 * - "3D Lab" mode: switches seamlessly into a live Three.js studio stage with 360° orbit + PBR/Clay/Wireframe toggles.
 */
export function Hero3DStage() {
  const { settings, projects } = useSiteData();
  const openPlayer = usePlayer();
  const gl = useWebGL();

  const reel = useMemo(() => {
    const all = siteProjects(projects);
    const feat = featuredOf(all);
    return (feat.length ? feat : all).slice(0, 6);
  }, [projects]);

  const rootRef = useRef<HTMLElement>(null);
  const inView = useInView(rootRef, "0px");
  const [idx, setIdx] = useState(0);
  const [stageMode, setStageMode] = useState<"cinema" | "viewport">("cinema");
  const [vpMode, setVpMode] = useState<ViewportMode>("pbr");
  const [autoSpin, setAutoSpin] = useState(true);
  const vidRef = useRef<HTMLVideoElement>(null);

  const active = reel[idx % Math.max(1, reel.length)];
  const videoSrc = mediaUrl(active?.teaser_url || active?.video_url);
  const posterSrc = mediaUrl(active?.poster_url);
  const heroGlb = useMemo(() => {
    const match = active?.model_glb_url || reel.find((p) => p.model_glb_url)?.model_glb_url;
    return mediaUrl(match);
  }, [active, reel]);

  const { cleared, showCopy, clearNow, copyHoverProps } = useCinemaReveal(rootRef, {
    active: stageMode === "cinema" && inView,
    delayMs: 3600,
    resetKey: `${stageMode}-${idx}`,
  });

  useEffect(() => {
    const v = vidRef.current;
    if (!v || stageMode !== "cinema") return;
    v.currentTime = 0;
    v.play().catch(() => {});
  }, [idx, stageMode, videoSrc]);

  const lighting = (active?.lighting_preset as LightingPreset | undefined) ?? "studio";

  return (
    <section ref={rootRef} id="top" className="section relative flex min-h-svh flex-col justify-between overflow-hidden pb-12 pt-[calc(var(--nav-h)+0.75rem)] md:pb-14 md:pt-[calc(var(--nav-h)+1.5rem)]">
      {/* FULL-BLEED BACKGROUND STAGE */}
      <div className="absolute inset-0 -z-10 bg-void">
        {stageMode === "cinema" ? (
          <>
            {posterSrc && (
              <img src={posterSrc} alt="" className="absolute inset-0 h-full w-full object-cover opacity-55 transition-opacity duration-700" />
            )}
            {videoSrc && (
              <video
                ref={vidRef}
                key={videoSrc}
                src={videoSrc}
                poster={posterSrc}
                muted
                playsInline
                autoPlay
                loop
                preload="auto"
                className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
              />
            )}
            {/* Studio dimmer scrim — lifts cleanly via GSAP when text gives way */}
            <div
              data-cinema-scrim
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(95deg,rgba(7,6,13,0.92)_0%,rgba(7,6,13,0.62)_38%,rgba(7,6,13,0.16)_72%,rgba(7,6,13,0.45)_100%)] max-md:bg-[linear-gradient(0deg,rgba(7,6,13,0.96)_0%,rgba(7,6,13,0.58)_48%,rgba(7,6,13,0.28)_100%)]"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-void via-void/50 to-transparent" />
          </>
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(65%_55%_at_65%_45%,rgba(47,107,255,0.18),transparent_70%),radial-gradient(50%_50%_at_35%_65%,rgba(200,75,255,0.14),transparent_70%),#07060D]">
            {gl.enabled ? (
              <Suspense fallback={<div className="grid h-full w-full place-items-center text-xs text-ash">Initializing 3D Viewport…</div>}>
                <ModelStage3D modelUrl={heroGlb} mode={vpMode} lighting={lighting} autoSpin={autoSpin} />
              </Suspense>
            ) : (
              <div className="relative h-full w-full overflow-hidden">
                {posterSrc && (
                  <img
                    src={vpMode === "wireframe" && active?.wireframe_url ? mediaUrl(active.wireframe_url) : posterSrc}
                    alt={active?.title ?? "3D Lab preview"}
                    className={`h-full w-full object-cover transition duration-500 ${vpMode === "clay" ? "grayscale contrast-110 brightness-105" : vpMode === "wireframe" && !active?.wireframe_url ? "hue-rotate-180 contrast-150 brightness-75" : ""}`}
                  />
                )}
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_65%_50%,rgba(47,107,255,0.2),rgba(7,6,13,0.75))]" />
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(7,6,13,0.88)_0%,rgba(7,6,13,0.35)_38%,transparent_62%)] max-md:hidden" />
          </div>
        )}
      </div>

      {/* TOP TELEMETRY + STAGE MODE BAR */}
      <div className="content relative z-20 flex flex-wrap items-center justify-between gap-2">
        <div data-cinema-item className="hidden items-center gap-2.5 rounded-full border border-line bg-void/65 px-3.5 py-1.5 backdrop-blur-md sm:inline-flex">
          <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          <span className="font-label text-[0.58rem] uppercase tracking-[0.22em] text-chrome/90">
            Now booking · 3D Modeling &amp; CGI
          </span>
        </div>

        <div className="flex w-full flex-nowrap items-center justify-between gap-2 sm:w-auto sm:justify-end">
          {stageMode === "cinema" && (
            <button
              type="button"
              onClick={() => (cleared ? showCopy(true) : clearNow())}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-line/80 bg-void/70 px-2.5 py-1.5 font-label text-[0.5rem] uppercase tracking-[0.14em] text-chrome/90 backdrop-blur-md transition hover:border-electric sm:px-3 sm:text-[0.54rem] sm:tracking-[0.16em]"
              aria-pressed={cleared}
            >
              {cleared ? <><Eye className="size-3 text-electric" /> Show Copy</> : <><EyeOff className="size-3 text-ash" /> Cinema Focus</>}
            </button>
          )}
          {active && stageMode === "cinema" && (
            <span data-cinema-item className="hidden rounded-full border border-line/80 bg-void/65 px-3 py-1.5 font-mono text-[11px] text-ash backdrop-blur-md lg:inline-flex items-center gap-2">
              <Sparkles className="size-3 text-electric" />
              {active.render_engine ?? "Blender Cycles"}
              {active.poly_count ? ` · ${active.poly_count}` : ""}
            </span>
          )}
          <div className="inline-flex shrink-0 items-center rounded-full border border-line bg-void/75 p-0.5 backdrop-blur-md sm:p-1" role="group" aria-label="Hero stage mode">
            <button
              type="button"
              onClick={() => setStageMode("cinema")}
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 font-label text-[0.5rem] uppercase tracking-[0.12em] transition sm:px-3 sm:text-[0.54rem] ${stageMode === "cinema" ? "bg-chrome text-void font-semibold" : "text-ash hover:text-chrome"}`}
            >
              <Film className="size-3" /> Reel
            </button>
            <button
              type="button"
              onClick={() => setStageMode("viewport")}
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 font-label text-[0.5rem] uppercase tracking-[0.12em] transition sm:px-3 sm:text-[0.54rem] ${stageMode === "viewport" ? "bg-electric text-white font-semibold" : "text-ash hover:text-chrome"}`}
            >
              <Box className="size-3" /> 3D Lab
            </button>
          </div>
        </div>
      </div>

      {/* MAIN HERO COPY + RIGHT INTERACTIVE DECK */}
      <div className="content relative z-20 my-auto grid items-end gap-5 py-4 md:gap-8 md:py-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10 lg:py-10">
        {/* Left editorial copy — parts smoothly via GSAP optical shear + shutter wipe */}
        <div
          {...copyHoverProps}
          className={`max-w-2xl space-y-4 md:space-y-6 ${cleared && stageMode === "cinema" ? "pointer-events-none" : "pointer-events-auto"}`}
        >
          <h1
            data-cinema-headline
            className="text-balance font-display text-[clamp(2.25rem,8.8vw,6.6rem)] font-semibold leading-[0.92] tracking-tight will-change-transform"
            style={{ clipPath: "inset(0 0 0% 0)" }}
          >
            {(settings.hero_headline ?? "Form, lit and rendered to sell.").split(" ").map((w, i, arr) => (
              <span key={i} className={i === 1 && arr.length > 2 ? "text-gradient" : undefined}>
                {w}{i < arr.length - 1 ? " " : ""}
              </span>
            ))}
          </h1>
          <p data-cinema-item className="max-w-lg text-sm text-chrome/80 sm:text-base md:text-lg will-change-transform">
            {settings.hero_sub}
          </p>

          <div data-cinema-item className="flex flex-wrap items-center gap-2.5 pt-1 md:gap-3 will-change-transform">
            {active && (
              <Magnetic>
                <button
                  type="button"
                  aria-label={`Watch ${active.title.split("—")[0].trim()}`}
                  onClick={(e) => openPlayer(active, e.currentTarget)}
                  className="btn btn-primary !px-4 !py-3 !text-[0.62rem] sm:!px-6 sm:!py-3.5 sm:!text-[0.7rem]"
                  data-cursor="play"
                >
                  <Play className="mr-1 size-3.5 fill-current" />
                  <RollText>{`Watch ${active.title.split("—")[0].trim()}`}</RollText>
                </button>
              </Magnetic>
            )}
            <Magnetic>
              <button type="button" aria-label={settings.hero_cta_primary ?? "Explore 3D archive"} onClick={() => scrollToTarget("#library")} className="btn btn-ghost !px-4 !py-3 !text-[0.62rem] sm:!px-6 sm:!py-3.5 sm:!text-[0.7rem]">
                <RollText>{settings.hero_cta_primary ?? "Explore 3D archive"}</RollText>
              </button>
            </Magnetic>
            <Magnetic>
              <button type="button" aria-label={settings.hero_cta_secondary ?? "Start a 3D project"} onClick={() => scrollToTarget("#contact")} className="btn btn-ghost hidden !border-violet/50 !px-5 !py-3.5 !text-[0.7rem] lg:inline-flex">
                <RollText>{settings.hero_cta_secondary ?? "Start a 3D project"}</RollText>
              </button>
            </Magnetic>
          </div>

          <p data-cinema-item className="hidden items-center gap-2.5 text-sm text-ash sm:flex will-change-transform">
            <NavMark className="h-6 w-6" /> {settings.credit_line}
          </p>
        </div>

        {/* Right: Scene Deck (clears on mobile in Cinema Focus so nothing overlaps the docked bar; softens on desktop) */}
        <div className={`flex flex-col items-start gap-3 lg:items-end ${cleared && stageMode === "cinema" ? "max-lg:pointer-events-none" : "pointer-events-auto"}`}>
          {stageMode === "cinema" ? (
            <div
              data-cinema-deck
              className={`w-full max-w-md rounded-2xl border border-line/80 bg-void/70 p-3 backdrop-blur-xl transition-opacity duration-500 hover:!opacity-100 sm:p-4 ${cleared ? "max-lg:!opacity-0" : ""}`}
            >
              <div className="mb-3 flex items-center justify-between gap-2 text-xs">
                <span className="font-label text-[0.55rem] uppercase tracking-[0.24em] text-magenta">
                  Featured 3D Reel · {String(idx + 1).padStart(2, "0")} / {String(reel.length).padStart(2, "0")}
                </span>
                {active && (
                  <button
                    type="button"
                    onClick={(e) => openPlayer(active, e.currentTarget)}
                    className="font-mono text-[11px] text-chrome underline-offset-4 hover:text-electric hover:underline"
                  >
                    Open full screen →
                  </button>
                )}
              </div>

              {active && (
                <div className="mb-3 space-y-1">
                  <p className="font-display text-lg font-semibold leading-tight text-chrome">{active.title}</p>
                  <p className="line-clamp-2 text-xs text-ash">{active.caption || active.brief}</p>
                </div>
              )}

              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 lg:grid-cols-3">
                {reel.map((p, k) => {
                  const isOn = k === idx;
                  const thumb = mediaUrl(p.poster_url);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setIdx(k)}
                      aria-pressed={isOn}
                      className={`group relative aspect-video overflow-hidden rounded-lg border text-left transition ${isOn ? "border-electric ring-1 ring-electric/60" : "border-line/70 opacity-75 hover:opacity-100"}`}
                    >
                      {thumb && <img src={thumb} alt={p.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
                      <span className="absolute inset-0 bg-gradient-to-t from-void/90 via-void/20 to-transparent" />
                      <span className="absolute bottom-1 left-1.5 right-1 truncate font-mono text-[9px] text-chrome">
                        {String(k + 1).padStart(2, "0")} {p.title.split("—")[0].trim()}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="w-full max-w-md rounded-2xl border border-line/80 bg-void/75 p-4 backdrop-blur-xl space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-label text-[0.55rem] uppercase tracking-[0.24em] text-electric">
                  Live WebGL Inspector · Drag to orbit 360°
                </span>
                <button
                  type="button"
                  onClick={() => setAutoSpin((s) => !s)}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-ash hover:text-chrome"
                >
                  <RotateCw className={`size-3 ${autoSpin ? "animate-spin" : ""}`} /> {autoSpin ? "Spin ON" : "Spin OFF"}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Viewport shading mode">
                {(["pbr", "clay", "wireframe"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setVpMode(m)}
                    aria-pressed={vpMode === m}
                    className={`rounded-full border px-3 py-1.5 font-label text-[0.56rem] uppercase tracking-[0.18em] transition ${vpMode === m ? "border-electric bg-electric text-white" : "border-line bg-carbon/70 text-ash hover:text-chrome"}`}
                  >
                    {m === "pbr" ? "Final PBR" : m === "clay" ? "Clay Matcap" : "Wireframe Mesh"}
                  </button>
                ))}
              </div>
              <p className="text-xs text-ash">
                {heroGlb
                  ? "Inspecting live studio .GLB asset. Toggle Clay or Wireframe to verify clean quad topology."
                  : "Interactive Three.js studio rig. Upload any Blender .GLB in /admin/projects to inspect your own mesh live here."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* DOCKED MINIMAL CINEMA BAR (glides in smoothly when Hero text parts for the video) */}
      {stageMode === "cinema" && active && (
        <div
          data-cinema-dock
          style={{ opacity: 0, visibility: "hidden", transform: "translateY(14px)" }}
          className="pointer-events-auto absolute bottom-14 left-[var(--gutter)] z-30 flex max-w-[calc(100vw-2*var(--gutter))] items-center gap-2 overflow-x-auto whitespace-nowrap rounded-full border border-line/80 bg-void/80 px-3 py-1.5 backdrop-blur-xl shadow-2xl sm:bottom-16 sm:gap-2.5 sm:px-4 sm:py-2"
        >
          <span className="size-2 shrink-0 rounded-full bg-electric shadow-[0_0_10px_#2f6bff] animate-pulse" />
          <span className="truncate font-mono text-xs text-chrome">{active.title.split("—")[0].trim()}</span>
          <span className="h-3.5 w-px shrink-0 bg-line" aria-hidden />
          <button
            type="button"
            onClick={(e) => openPlayer(active, e.currentTarget)}
            className="inline-flex shrink-0 items-center gap-1 font-label text-[0.54rem] uppercase tracking-[0.14em] text-electric hover:text-chrome"
          >
            <Play className="size-3 fill-current" /> Sound
          </button>
          <span className="h-3.5 w-px shrink-0 bg-line" aria-hidden />
          <button
            type="button"
            onClick={() => showCopy(false)}
            className="shrink-0 font-label text-[0.54rem] uppercase tracking-[0.14em] text-ash hover:text-chrome"
          >
            Info
          </button>
        </div>
      )}

      {/* BOTTOM 3D DISCIPLINE TICKER */}
      <div aria-hidden className="safe-bottom pointer-events-none absolute inset-x-0 bottom-0 z-10 border-t border-line/60 bg-void/50 pt-2 backdrop-blur-sm [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <TextCylinder items={TICKER_WORDS.map((w) => `${w.toUpperCase()}  ✦`)} radius={1400} itemClassName="font-label text-[0.6rem] tracking-[0.3em] text-ash" />
      </div>
    </section>
  );
}
