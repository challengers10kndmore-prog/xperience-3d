import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Box, Film, Play, RotateCw, Sparkles } from "lucide-react";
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
 * - Default mode ("Cinema Reel"): plays Daniel's real 3D commercials full-bleed with instant scene switching,
 *   live 3D spec telemetry, and one-click fullscreen player with sound.
 * - "3D Viewport" mode: switches seamlessly into a live Three.js / React Three Fiber studio stage with
 *   drag-to-orbit 360° controls and Final PBR / Clay / Wireframe topology inspection.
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

  // Auto-play active cinema video when switching scenes
  useEffect(() => {
    const v = vidRef.current;
    if (!v || stageMode !== "cinema") return;
    v.currentTime = 0;
    v.play().catch(() => {});
  }, [idx, stageMode, videoSrc]);

  const lighting = (active?.lighting_preset as LightingPreset | undefined) ?? "studio";

  return (
    <section id="top" className="section relative flex min-h-svh flex-col justify-between overflow-hidden pb-14 pt-[calc(var(--nav-h)+1.5rem)]">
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
            {/* Readability gradients: left dark for copy, right open for the 3D render */}
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(95deg,rgba(7,6,13,0.92)_0%,rgba(7,6,13,0.62)_38%,rgba(7,6,13,0.16)_72%,rgba(7,6,13,0.45)_100%)] max-md:bg-[linear-gradient(0deg,rgba(7,6,13,0.96)_0%,rgba(7,6,13,0.58)_48%,rgba(7,6,13,0.28)_100%)]" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-void via-void/70 to-transparent" />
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
      <div className="content relative z-20 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-line bg-void/65 px-3.5 py-1.5 backdrop-blur-md">
          <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          <span className="font-label text-[0.58rem] uppercase tracking-[0.22em] text-chrome/90">
            Now booking · 3D Modeling &amp; CGI
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {active && stageMode === "cinema" && (
            <span className="hidden rounded-full border border-line/80 bg-void/65 px-3 py-1.5 font-mono text-[11px] text-ash backdrop-blur-md lg:inline-flex items-center gap-2">
              <Sparkles className="size-3 text-electric" />
              {active.render_engine ?? "Blender Cycles"}
              {active.poly_count ? ` · ${active.poly_count}` : ""}
            </span>
          )}
          <div className="inline-flex items-center rounded-full border border-line bg-void/75 p-1 backdrop-blur-md" role="group" aria-label="Hero stage mode">
            <button
              type="button"
              onClick={() => setStageMode("cinema")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-label text-[0.56rem] uppercase tracking-[0.18em] transition ${stageMode === "cinema" ? "bg-chrome text-void font-semibold" : "text-ash hover:text-chrome"}`}
            >
              <Film className="size-3.5" /> Cinema Reel
            </button>
            <button
              type="button"
              onClick={() => setStageMode("viewport")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-label text-[0.56rem] uppercase tracking-[0.18em] transition ${stageMode === "viewport" ? "bg-electric text-white font-semibold" : "text-ash hover:text-chrome"}`}
            >
              <Box className="size-3.5" /> 3D Lab
            </button>
          </div>
        </div>
      </div>

      {/* MAIN HERO COPY + RIGHT INTERACTIVE DECK */}
      <div className="content relative z-20 my-auto grid items-end gap-10 py-10 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Left editorial copy */}
        <div className="pointer-events-auto max-w-2xl space-y-6">
          <h1 className="text-balance font-display text-[clamp(2.8rem,7.2vw,6.8rem)] font-semibold leading-[0.9] tracking-tight">
            {(settings.hero_headline ?? "Form, lit and rendered to sell.").split(" ").map((w, i, arr) => (
              <span key={i} className={i === 1 && arr.length > 2 ? "text-gradient" : undefined}>
                {w}{i < arr.length - 1 ? " " : ""}
              </span>
            ))}
          </h1>
          <p className="max-w-lg text-base text-chrome/80 md:text-lg">{settings.hero_sub}</p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {active && (
              <Magnetic>
                <button
                  type="button"
                  aria-label={`Watch ${active.title.split("—")[0].trim()}`}
                  onClick={(e) => openPlayer(active, e.currentTarget)}
                  className="btn btn-primary"
                  data-cursor="play"
                >
                  <Play className="mr-1.5 size-4 fill-current" />
                  <RollText>{`Watch ${active.title.split("—")[0].trim()}`}</RollText>
                </button>
              </Magnetic>
            )}
            <Magnetic>
              <button type="button" aria-label={settings.hero_cta_primary ?? "Explore 3D archive"} onClick={() => scrollToTarget("#library")} className="btn btn-ghost">
                <RollText>{settings.hero_cta_primary ?? "Explore 3D archive"}</RollText>
              </button>
            </Magnetic>
            <Magnetic>
              <button type="button" aria-label={settings.hero_cta_secondary ?? "Start a 3D project"} onClick={() => scrollToTarget("#contact")} className="btn btn-ghost !border-violet/50">
                <RollText>{settings.hero_cta_secondary ?? "Start a 3D project"}</RollText>
              </button>
            </Magnetic>
          </div>

          <p className="flex items-center gap-2.5 text-sm text-ash">
            <NavMark className="h-6 w-6" /> {settings.credit_line}
          </p>
        </div>

        {/* Right: Scene Deck (Cinema mode) OR Viewport Inspector Controls (3D Lab mode) */}
        <div className="pointer-events-auto flex flex-col items-start gap-3 lg:items-end">
          {stageMode === "cinema" ? (
            <div className="w-full max-w-md rounded-2xl border border-line/80 bg-void/70 p-4 backdrop-blur-xl">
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

      {/* BOTTOM 3D DISCIPLINE TICKER */}
      <div aria-hidden className="safe-bottom pointer-events-none absolute inset-x-0 bottom-0 z-10 border-t border-line/60 bg-void/50 pt-2 backdrop-blur-sm [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <TextCylinder items={TICKER_WORDS.map((w) => `${w.toUpperCase()}  ✦`)} radius={1400} itemClassName="font-label text-[0.6rem] tracking-[0.3em] text-ash" />
      </div>
    </section>
  );
}
