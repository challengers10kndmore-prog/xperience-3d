import { useRef, useState } from "react";
import { Check } from "lucide-react";
import { useSiteData } from "@/data/DataProvider";
import type { Service } from "@/data/types";
import { gsap, useGSAP } from "@/motion/gsap";
import { reducedMotion } from "@/motion/useReducedMotion";
import { mediaUrl } from "@/lib/media";
import { LazyVideo } from "@/components/media/LazyVideo";
import { scrollToTarget } from "@/motion/SmoothScroll";
import { SectionHeader } from "./SectionHeader";
import { RollText } from "@/components/kinetic/RollText";
import { useTouchActive } from "@/hooks/useInView";

/** Four offers dealt from a 3D deck (fan-in on scroll); hovering a card plays its 3 s loop. */
export function Services() {
  const data = useSiteData();
  const root = useRef<HTMLUListElement>(null);
  useGSAP(() => {
    const cards = gsap.utils.toArray<HTMLElement>("[data-service]", root.current!);
    if (reducedMotion()) return;
    const mid = (cards.length - 1) / 2;
    if (window.matchMedia("(max-width: 1279px)").matches) {
      cards.forEach((c) => gsap.from(c, { y: 40, opacity: 0, duration: 0.85, ease: "expo", scrollTrigger: { trigger: c, start: "top 92%", once: true } }));
      return;
    }
    gsap.from(cards, {
      rotateY: (i) => (i - mid) * -18, rotateZ: (i) => (i - mid) * 6, xPercent: (i) => (mid - i) * 95, y: 120, z: -300,
      opacity: 0, transformPerspective: 1400, transformOrigin: "50% 120%", stagger: 0.06, duration: 1.6, ease: "expo",
      scrollTrigger: { trigger: root.current, start: "top 85%" },
    });
  }, { scope: root });
  return (
    <section id="services" aria-labelledby="services-title" className="section py-20 md:py-32">
      <SectionHeader index="10" eyebrow="Services" title={data.settings.copy.services.headline} className="mb-16" />
      <ul ref={root} className="content grid gap-5 [perspective:1400px] sm:grid-cols-2 xl:grid-cols-4">
        {data.services.map((s, i) => {
          const sec = data.sectionMedia[`service-${s.slug}`];
          const fallbackPosters = ["/media/posters/01-noir-perfume.jpg", "/media/posters/03-the-monarch.jpg", "/media/posters/05-svj-unleashed.jpg", "/media/posters/02-aura-x1.jpg"];
          const fallbackLoops = ["/media/previews/01-noir-perfume.mp4", "/media/previews/03-the-monarch.mp4", "/media/previews/05-svj-unleashed.mp4", "/media/previews/02-aura-x1.mp4"];
          return (
            <Card
              key={s.id}
              s={s}
              i={i}
              poster={s.poster_url || sec?.poster_url || fallbackPosters[i % fallbackPosters.length]}
              loop={s.loop_url || sec?.desktop_url || fallbackLoops[i % fallbackLoops.length]}
            />
          );
        })}
      </ul>
    </section>
  );
}

function Card({ s, i, poster, loop }: { s: Service; i: number; poster: string | null; loop: string | null }) {
  const ref = useRef<HTMLLIElement>(null);
  const [hoverState, setHover] = useState(false);
  const touchOn = useTouchActive(ref);
  const hover = hoverState || touchOn;
  const todo = (v?: string | null) => !v || /^todo$/i.test(v.trim());
  const posterSrc = mediaUrl(poster);
  return (
    <li ref={ref} data-service className="group relative flex min-h-[480px] flex-col overflow-hidden rounded-3xl border border-line bg-carbon will-change-transform"
      onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
      <div className="relative aspect-video w-full overflow-hidden bg-void">
        {posterSrc && (
          <img src={posterSrc} alt={s.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        )}
        {loop && (
          <LazyVideo src={loop} poster={poster} play={hover} autoPlayInView={false} className={`relative z-[1] h-full w-full object-cover transition duration-500 ${hover ? "opacity-100" : "opacity-0"}`} />
        )}
        <div className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-carbon via-carbon/20 to-transparent" />
        <span className="timecode absolute left-4 top-4 z-[3] rounded-full bg-void/75 px-2.5 py-0.5 text-xs text-magenta backdrop-blur">0{i + 1}</span>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-6">
        <h3 className="font-display text-2xl font-semibold leading-tight">{s.title}</h3>
        <p data-words className="text-sm text-chrome/80">{s.description}</p>
        {s.included.length > 0 && (
          <ul className="space-y-1.5 text-sm text-ash">
            {s.included.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-violet" />{x}</li>)}
          </ul>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4">
          <div>
            <p className="eyebrow !text-[0.58rem] !text-chrome/70">Turnaround</p>
            <p className="text-sm text-chrome">{todo(s.turnaround) ? <span className="text-amber-200">TBC</span> : s.turnaround}</p>
          </div>
          {!todo(s.price_from) && <div className="text-right"><p className="eyebrow !text-[0.58rem] !text-chrome/70">From</p><p className="font-display text-xl text-chrome">{s.price_from}</p></div>}
        </div>
        <button type="button" onClick={() => scrollToTarget("#contact")} className="btn btn-ghost justify-center"><RollText>Ask about this</RollText></button>
      </div>
    </li>
  );
}
