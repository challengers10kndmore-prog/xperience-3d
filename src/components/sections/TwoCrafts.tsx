import { useRef, useState } from "react";
import { ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { useSiteData } from "@/data/DataProvider";
import { gsap, useGSAP } from "@/motion/gsap";
import { reducedMotion } from "@/motion/useReducedMotion";
import { SectionMedia } from "@/components/media/SectionMedia";
import { useXWipeNavigate } from "@/components/site/XWipe";
import { useInView, useMediaQuery } from "@/hooks/useInView";
import { useCinemaReveal } from "@/motion/useCinemaReveal";
import { SectionHeader } from "./SectionHeader";

/** Split screen: 3D Modeling & Products vs 3D Environments & CGI with Cinema Reveal so both background 3D loops shine clearly. */
export function TwoCrafts() {
  const { copy } = useSiteData().settings;
  const root = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<"modeling" | "rendering" | null>(null);
  const go = useXWipeNavigate();
  const stacked = useMediaQuery("(max-width: 1023px), (hover: none)");
  const visible = useInView(root, "0px");

  const { cleared, showCopy, clearNow } = useCinemaReveal(root, {
    active: visible,
    delayMs: 3200,
    resetKey: hover ?? "idle",
  });

  useGSAP(() => {
    if (stacked) { gsap.set("[data-side]", { clipPath: "none" }); return; }
    const split = hover === "modeling" ? 70 : hover === "rendering" ? 30 : 50;
    const d = reducedMotion() ? 0 : 0.9;
    gsap.to("[data-side=modeling]", { clipPath: `polygon(0 0, ${split + 6}% 0, ${split - 6}% 100%, 0 100%)`, duration: d, ease: "expo" });
    gsap.to("[data-side=rendering]", { clipPath: `polygon(${split + 6}% 0, 100% 0, 100% 100%, ${split - 6}% 100%)`, duration: d, ease: "expo" });
    gsap.to("[data-divider]", { left: `${split}%`, duration: d, ease: "expo" });
  }, { scope: root, dependencies: [hover, stacked] });

  const side = (key: "modeling" | "rendering") => {
    const mod = key === "modeling";
    return (
      <a href={`/work/${key}`} data-side={key} data-cursor="open"
        onClick={(e) => { e.preventDefault(); go(`/work/${key}`); }}
        onPointerEnter={() => setHover(key)} onFocus={() => setHover(key)}
        className={`group block outline-none ${stacked ? "relative h-[62svh] overflow-hidden" : "absolute inset-0"}`}
        style={stacked ? undefined : { clipPath: mod ? "polygon(0 0, 56% 0, 44% 100%, 0 100%)" : "polygon(56% 0, 100% 0, 100% 100%, 44% 100%)" }}>
        <SectionMedia sectionKey={mod ? "crafts-ai" : "crafts-editing"} align="center" clear={cleared} className="!z-0" />
        <div data-cinema-scrim className={`absolute inset-0 ${mod ? "bg-[radial-gradient(60%_60%_at_25%_50%,rgba(47,107,255,.28),transparent_70%)]" : "bg-[radial-gradient(60%_60%_at_75%_50%,rgba(200,75,255,.26),transparent_70%)]"}`} />
        <div className={`absolute bottom-[10%] flex flex-col gap-3 sm:gap-4 ${stacked ? "inset-x-0 px-[var(--gutter)] max-w-xl" : mod ? "left-[var(--gutter)] max-w-[34vw]" : "right-[var(--gutter)] max-w-[34vw] items-end text-right"}`}>
          <span data-cinema-item className={`eyebrow !text-[0.65rem] ${mod ? "!text-electric" : "!text-magenta"}`}>{mod ? "01 · Model & Products" : "02 · Render & ArchViz"}</span>
          <h3 data-cinema-headline style={{ clipPath: "inset(0 0 0% 0)" }} className="font-display text-[clamp(2rem,4.6vw,4.6rem)] font-semibold leading-[0.92] will-change-transform">
            {mod ? "3D Modeling" : "CGI & ArchViz"}
          </h3>
          <p data-cinema-item className="text-sm text-chrome/85 sm:text-base">{mod ? copy.crafts.ai : copy.crafts.editing}</p>
          <span data-cinema-item className={`inline-flex items-center gap-2 font-label text-[0.62rem] tracking-[0.22em] ${mod ? "text-electric" : "text-magenta"}`}>
            EXPLORE WORK <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
          </span>
        </div>
      </a>
    );
  };

  return (
    <section id="crafts" aria-labelledby="crafts-title" className="relative">
      <div className="section pb-10 pt-20 md:pb-14 md:pt-32"><SectionHeader index="04" eyebrow="Two crafts" title={copy.crafts.headline} /></div>
      <div ref={root} className={`content relative overflow-hidden border-y border-line ${stacked ? "" : "h-[82svh] min-h-[560px]"}`} onPointerLeave={() => setHover(null)}>
        {side("modeling")}
        {side("rendering")}
        {!stacked && <div data-divider aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 rotate-[6.8deg] scale-y-125 bg-gradient-to-b from-electric via-violet to-magenta shadow-[0_0_20px_#7C3AED]" />}

        {/* Top-right Cinema Focus toggle */}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); if (cleared) showCopy(true); else clearNow(); }}
          className="absolute right-4 top-4 z-30 inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-void/70 px-3 py-1.5 font-label text-[0.54rem] uppercase tracking-[0.18em] text-chrome/90 backdrop-blur-md transition hover:border-electric"
        >
          {cleared ? <><Eye className="size-3.5 text-electric" /> Show Labels</> : <><EyeOff className="size-3.5 text-ash" /> Clear View</>}
        </button>

        {/* Minimal docked craft pill when labels clear */}
        <div
          data-cinema-dock
          style={{ opacity: 0, visibility: "hidden", transform: "translateY(14px)" }}
          className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-full border border-line/80 bg-void/75 px-4 py-2 text-xs backdrop-blur-xl shadow-2xl"
        >
          <button type="button" onClick={() => go("/work/modeling")} className="font-label text-[0.56rem] uppercase tracking-[0.18em] text-electric hover:text-chrome">
            3D Modeling →
          </button>
          <span className="h-3.5 w-px bg-line" aria-hidden />
          <button type="button" onClick={() => go("/work/rendering")} className="font-label text-[0.56rem] uppercase tracking-[0.18em] text-magenta hover:text-chrome">
            CGI &amp; ArchViz →
          </button>
          <span className="h-3.5 w-px bg-line" aria-hidden />
          <button type="button" onClick={() => showCopy(false)} className="font-label text-[0.54rem] uppercase tracking-[0.16em] text-ash hover:text-chrome">
            Show Text
          </button>
        </div>
      </div>
    </section>
  );
}
