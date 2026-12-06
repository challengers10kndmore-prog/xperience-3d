import { useSiteData } from "@/data/DataProvider";
import { SectionMedia } from "@/components/media/SectionMedia";
import { SectionHeader } from "./SectionHeader";

/** The 3D pipeline kit: two smooth opposite-scrolling marquee rows (100% reliable across mobile, tablet & desktop). */
export function Toolkit() {
  const { settings } = useSiteData();
  const modeling = settings.tools.filter((t) => t.group === "modeling" || t.group === "generative").map((t) => t.name);
  const rendering = settings.tools.filter((t) => t.group !== "modeling" && t.group !== "generative").map((t) => t.name);
  const rowA = modeling.length ? [...modeling, ...modeling, ...modeling, ...modeling] : [];
  const rowB = rendering.length ? [...rendering, ...rendering, ...rendering, ...rendering] : [];

  return (
    <section id="toolkit" aria-labelledby="toolkit-title" className="relative overflow-hidden py-20 md:py-[var(--section-y)]">
      <SectionMedia sectionKey="toolkit" />
      <div className="section mb-10 md:mb-14">
        <SectionHeader index="08" eyebrow="3D Toolkit" title={settings.copy.toolkit.headline} sub={settings.copy.toolkit.sub} />
      </div>
      <p className="sr-only">Modeling: {modeling.join(", ")}. Rendering &amp; Finishing: {rendering.join(", ")}.</p>
      <div className="content relative z-10 space-y-4 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <div className="flex w-max gap-3 sm:gap-4 animate-[ticker_26s_linear_infinite]">
          {rowA.map((t, i) => (
            <span
              key={`a-${i}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-electric/45 bg-carbon/90 px-5 py-2.5 font-display text-[clamp(1.05rem,0.9rem+1.2vw,2rem)] font-medium text-chrome shadow-[0_0_24px_-12px_rgba(47,107,255,0.65)]"
            >
              <span className="text-electric" aria-hidden>◆</span> {t}
            </span>
          ))}
        </div>
        <div className="flex w-max gap-3 sm:gap-4 animate-[ticker_30s_linear_infinite_reverse]">
          {rowB.map((t, i) => (
            <span
              key={`b-${i}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-magenta/45 bg-carbon/90 px-5 py-2.5 font-display text-[clamp(1.05rem,0.9rem+1.2vw,2rem)] font-medium text-chrome shadow-[0_0_24px_-12px_rgba(200,75,255,0.65)]"
            >
              <span className="text-magenta" aria-hidden>◆</span> {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
