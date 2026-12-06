import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X, Download, Share2, Play, Box, Layers, Film, Check } from "lucide-react";
import { driveFileId, drivePreviewUrl } from "../../../shared/drive";
import { gsap } from "@/motion/gsap";
import { reducedMotion } from "@/motion/useReducedMotion";
import { isPlayableUrl, mediaUrl } from "@/lib/media";
import { formatDuration } from "@/lib/utils";
import { artFor, type SiteProject } from "@/data/placeholders";
import { Tags } from "./ProjectMedia";
import { displayTitle } from "@/lib/titles";
import type { LightingPreset, ViewportMode } from "@/three/ModelStage3D";

const ModelStage3D = lazy(() => import("@/three/ModelStage3D").then((m) => ({ default: m.ModelStage3D })));

type Open = (p: SiteProject, from?: HTMLElement | null) => void;
const Ctx = createContext<Open>(() => {});
export const usePlayer = () => useContext(Ctx);

export function PlayerProvider({ children, projects = [] }: { children: ReactNode; projects?: SiteProject[] }) {
  const [state, setState] = useState<{ p: SiteProject; rect: DOMRect | null; from: HTMLElement | null } | null>(null);
  const open = useCallback<Open>((p, from) => setState({ p, rect: from?.getBoundingClientRect() ?? null, from: from ?? null }), []);
  // shared links (/p/:slug -> /?project=slug) open that 3D showcase immediately
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || !projects.length) return;
    const slug = new URLSearchParams(location.search).get("project");
    const p = slug ? projects.find((x) => x.slug === slug) : null;
    if (p) { opened.current = true; setTimeout(() => setState({ p, rect: null, from: null }), 1200); }
  }, [projects]);
  return (
    <Ctx.Provider value={open}>
      {children}
      {state && createPortal(<PlayerOverlay {...state} onClose={() => setState(null)} />, document.body)}
    </Ctx.Provider>
  );
}

type InspectTab = "film" | "3d" | "wireframe";

function PlayerOverlay({ p, rect, from, onClose }: { p: SiteProject; rect: DOMRect | null; from: HTMLElement | null; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const src = mediaUrl(p.video_url);
  const playable = src && isPlayableUrl(src);
  const driveId = driveFileId(p.source_url);
  const glbUrl = mediaUrl(p.model_glb_url);
  const wireUrl = mediaUrl(p.wireframe_url || p.clay_url);

  const [tab, setTab] = useState<InspectTab>(playable || driveId ? "film" : glbUrl ? "3d" : "film");
  const [vpMode, setVpMode] = useState<ViewportMode>("pbr");
  const [fullDrive, setFullDrive] = useState(!!driveId && !playable);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const f = frame.current!;
    const tl = gsap.timeline();
    if (rect && !reducedMotion()) {
      const end = f.getBoundingClientRect();
      tl.fromTo(f, { x: rect.left - end.left, y: rect.top - end.top, scaleX: rect.width / end.width, scaleY: rect.height / end.height, transformOrigin: "0 0", borderRadius: 18 },
        { x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 8, duration: 0.85, ease: "cine" });
    }
    tl.fromTo(root.current, { backgroundColor: "rgba(7,6,13,0)" }, { backgroundColor: "rgba(7,6,13,0.97)", duration: 0.55 }, 0)
      .fromTo("[data-player-ui]", { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.55 }, 0.4);
    closeBtn.current?.focus();
    video.current?.play().catch(() => {});
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lenis?.start();
      from?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function close() {
    video.current?.pause();
    gsap.to(root.current, { opacity: 0, duration: 0.3, ease: "power2.out", onComplete: onClose });
  }

  async function copyShare() {
    const url = `${location.origin}/p/${p.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      if (navigator.share) await navigator.share({ title: p.title, url }).catch(() => {});
    }
  }

  const lighting = (p.lighting_preset as LightingPreset | undefined) ?? "studio";

  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label={p.title} className="fixed inset-0 z-[300] flex flex-col p-4 md:p-8"
      onClick={(e) => { if (e.target === root.current) close(); }}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3" data-player-ui>
        <div className="min-w-0">
          <p className="eyebrow">{p.category ?? (p.discipline === "modeling" ? "3D Modeling" : "3D CGI & ArchViz")}</p>
          <h2 className="truncate font-display text-2xl md:text-4xl">{displayTitle(p.title)}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(glbUrl || wireUrl) && (
            <div className="inline-flex rounded-full border border-line bg-carbon/80 p-1" role="tablist" aria-label="Inspection view">
              <button type="button" role="tab" aria-selected={tab === "film"} onClick={() => setTab("film")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs ${tab === "film" ? "bg-chrome text-void font-semibold" : "text-ash hover:text-chrome"}`}>
                <Film className="size-3.5" /> Final Film
              </button>
              {wireUrl && (
                <button type="button" role="tab" aria-selected={tab === "wireframe"} onClick={() => { video.current?.pause(); setTab("wireframe"); }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs ${tab === "wireframe" ? "bg-electric text-white font-semibold" : "text-ash hover:text-chrome"}`}>
                  <Layers className="size-3.5" /> Wireframe Pass
                </button>
              )}
              {glbUrl && (
                <button type="button" role="tab" aria-selected={tab === "3d"} onClick={() => { video.current?.pause(); setTab("3d"); }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs ${tab === "3d" ? "bg-magenta text-white font-semibold" : "text-ash hover:text-chrome"}`}>
                  <Box className="size-3.5" /> Interactive 3D
                </button>
              )}
            </div>
          )}
          <button ref={closeBtn} onClick={close} className="btn btn-ghost !p-3" aria-label="Close player" data-cursor="close"><X className="size-5" /></button>
        </div>
      </div>

      <div ref={frame} className="relative min-h-0 flex-1 overflow-hidden rounded-lg border border-line/60 bg-black will-change-transform">
        {tab === "3d" && glbUrl ? (
          <div className="relative h-full w-full bg-void">
            <Suspense fallback={<div className="grid h-full w-full place-items-center text-xs text-ash">Loading .GLB 3D Model…</div>}>
              <ModelStage3D modelUrl={glbUrl} mode={vpMode} lighting={lighting} />
            </Suspense>
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-line bg-void/85 p-1 backdrop-blur">
              {(["pbr", "clay", "wireframe"] as const).map((m) => (
                <button key={m} type="button" onClick={() => setVpMode(m)}
                  className={`rounded-full px-3 py-1 text-xs ${vpMode === m ? "bg-electric text-white font-semibold" : "text-ash hover:text-chrome"}`}>
                  {m === "pbr" ? "Final PBR" : m === "clay" ? "Clay" : "Wireframe"}
                </button>
              ))}
            </div>
          </div>
        ) : tab === "wireframe" && wireUrl ? (
          <div className="grid h-full w-full place-items-center bg-void p-2">
            {/\.(mp4|mov|webm)$/i.test(wireUrl) ? (
              <video src={wireUrl} controls autoPlay loop muted playsInline className="h-full w-full object-contain" />
            ) : (
              <img src={wireUrl} alt={`${p.title} wireframe topology pass`} className="h-full w-full object-contain" />
            )}
          </div>
        ) : fullDrive && driveId ? (
          <iframe src={drivePreviewUrl(driveId)} title={`${p.title}: full film`} allow="autoplay; fullscreen; encrypted-media" allowFullScreen className="h-full w-full border-0 bg-black" />
        ) : playable ? (
          <video ref={video} src={src} poster={mediaUrl(p.poster_url)} controls playsInline autoPlay className="h-full w-full object-contain" />
        ) : (
          <div className="grid h-full w-full place-items-center" style={{ background: artFor(p.id, p.discipline) }}>
            <p className="eyebrow !text-chrome">3D showcase media coming soon</p>
          </div>
        )}
      </div>

      {/* 3D Technical Spec Strip + Brief/Role/Result */}
      <div className="mt-4 grid gap-4 text-sm md:grid-cols-[1fr_auto]" data-player-ui>
        <div className="space-y-3">
          {(p.poly_count || p.render_engine || (p.delivery_formats?.length ?? 0) > 0) && (
            <div className="flex flex-wrap items-center gap-2 border-b border-line/60 pb-2.5 text-xs">
              {p.render_engine && <span className="rounded-md border border-line bg-carbon px-2.5 py-1 font-mono text-chrome">{p.render_engine}</span>}
              {p.poly_count && <span className="rounded-md border border-line bg-carbon px-2.5 py-1 font-mono text-electric">{p.poly_count}</span>}
              {p.delivery_formats?.map((fmt) => (
                <span key={fmt} className="rounded-md border border-violet/40 bg-violet/10 px-2 py-0.5 font-mono text-[11px] text-chrome/90">{fmt}</span>
              ))}
            </div>
          )}
          <div className="grid gap-3 md:grid-cols-3">
            {p.brief && <div><p className="eyebrow mb-1">Brief</p><p className="text-chrome/90">{p.brief}</p></div>}
            {p.role && <div><p className="eyebrow mb-1">3D Pipeline Role</p><p className="text-chrome/90">{p.role}</p></div>}
            {p.result && <div><p className="eyebrow mb-1">Outcome</p><p className="text-chrome/90">{p.result}</p></div>}
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 md:items-end">
          <Tags p={p} />
          <span className="timecode text-ash">{formatDuration(p.duration_s)}</span>
          <button type="button" className="inline-flex items-center gap-1.5 text-ash underline-offset-4 hover:text-chrome hover:underline" onClick={copyShare}>
            {copied ? <><Check className="size-4 text-emerald-400" /> Copied /p/{p.slug}</> : <><Share2 className="size-4" /> Copy proposal link</>}
          </button>
          {driveId && !fullDrive && tab === "film" && (
            <button type="button" onClick={() => { video.current?.pause(); setFullDrive(true); }} className="btn btn-ghost !py-2 !text-xs">
              <Play className="mr-1 size-3.5" /> Stream via Google Drive
            </button>
          )}
          {p.full_video_url && (
            <a href={p.full_video_url} className="inline-flex items-center gap-1.5 text-ash underline-offset-4 hover:text-chrome hover:underline" target="_blank" rel="noreferrer">
              <Download className="size-4" /> Master file
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
