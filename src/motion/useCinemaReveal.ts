import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { gsap } from "@/motion/gsap";
import { reducedMotion } from "@/motion/useReducedMotion";

type Options = {
  /** Whether cinema auto-reveal is active (e.g. visible in viewport and playing video). */
  active: boolean;
  /** Delay in ms before text gracefully gives way to the video. */
  delayMs?: number;
  /** Reset key (e.g. active scene/chapter index) — shows text fresh, then parts again. */
  resetKey?: string | number;
};

/**
 * Choreographs a premium film-title retreat so background 3D videos play completely unobstructed:
 * - [data-cinema-headline]: upward optical shear + subtle tracking expand + shutter clip-path wipe + lens blur
 * - [data-cinema-item]: staggered downward/upward drift + subtle scale retreat + blur
 * - [data-cinema-scrim]: studio dimmer lift (heavy gradient clears so video pops in full contrast)
 * - [data-cinema-deck]: softens to sleek ambient opacity (pops back to 100% on hover)
 * - [data-cinema-dock]: minimal glassmorphic bar glides in to restore text anytime
 */
export function useCinemaReveal(scope: RefObject<HTMLElement | null>, { active, delayMs = 3600, resetKey }: Options) {
  const [cleared, setCleared] = useState(false);
  const hoveringCopy = useRef(false);
  const manualPinned = useRef(false);
  const timerRef = useRef<number>(0);

  const scheduleClear = useCallback(() => {
    window.clearTimeout(timerRef.current);
    if (!active || reducedMotion() || manualPinned.current || hoveringCopy.current) return;
    timerRef.current = window.setTimeout(() => {
      if (!hoveringCopy.current && !manualPinned.current) setCleared(true);
    }, delayMs);
  }, [active, delayMs]);

  // Reset to visible copy whenever scene/chapter changes or section becomes active
  useEffect(() => {
    window.clearTimeout(timerRef.current);
    manualPinned.current = false;
    setCleared(false);
    if (active) scheduleClear();
    return () => window.clearTimeout(timerRef.current);
  }, [active, resetKey, scheduleClear]);

  // Run the GSAP multi-stage choreography whenever `cleared` flips
  useEffect(() => {
    const el = scope.current;
    if (!el) return;
    const reduced = reducedMotion();
    const ctx = gsap.context(() => {
      const headlines = el.querySelectorAll<HTMLElement>("[data-cinema-headline]");
      const items = el.querySelectorAll<HTMLElement>("[data-cinema-item]");
      const scrims = el.querySelectorAll<HTMLElement>("[data-cinema-scrim]");
      const decks = el.querySelectorAll<HTMLElement>("[data-cinema-deck]");
      const docks = el.querySelectorAll<HTMLElement>("[data-cinema-dock]");

      if (cleared) {
        const tl = gsap.timeline({ defaults: { overwrite: "auto" } });
        if (headlines.length) {
          tl.to(headlines, {
            y: -30,
            scale: 0.965,
            letterSpacing: "0.045em",
            filter: reduced ? "none" : "blur(10px)",
            clipPath: "inset(0 0 100% 0)",
            autoAlpha: 0,
            duration: reduced ? 0.25 : 1.05,
            ease: "expo.inOut",
          }, 0);
        }
        if (items.length) {
          tl.to(items, {
            y: -18,
            scale: 0.97,
            filter: reduced ? "none" : "blur(6px)",
            autoAlpha: 0,
            stagger: 0.055,
            duration: reduced ? 0.25 : 0.85,
            ease: "power3.inOut",
          }, 0.06);
        }
        if (scrims.length) {
          tl.to(scrims, {
            opacity: 0.12,
            duration: reduced ? 0.3 : 1.35,
            ease: "expo.inOut",
          }, 0.12);
        }
        if (decks.length) {
          tl.to(decks, {
            y: 16,
            scale: 0.95,
            opacity: 0.28,
            duration: reduced ? 0.25 : 0.95,
            ease: "expo.inOut",
          }, 0.1);
        }
        if (docks.length) {
          tl.to(docks, {
            y: 0,
            autoAlpha: 1,
            duration: reduced ? 0.2 : 0.7,
            ease: "expo.out",
          }, 0.45);
        }
      } else {
        const tl = gsap.timeline({ defaults: { overwrite: "auto" } });
        if (docks.length) {
          tl.to(docks, {
            y: 14,
            autoAlpha: 0,
            duration: reduced ? 0.15 : 0.35,
            ease: "power2.in",
          }, 0);
        }
        if (scrims.length) {
          tl.to(scrims, {
            opacity: 1,
            duration: reduced ? 0.2 : 0.85,
            ease: "expo.out",
          }, 0);
        }
        if (headlines.length) {
          tl.to(headlines, {
            y: 0,
            scale: 1,
            letterSpacing: "0em",
            filter: "blur(0px)",
            clipPath: "inset(0 0 0% 0)",
            autoAlpha: 1,
            duration: reduced ? 0.2 : 0.95,
            ease: "expo.out",
          }, 0.06);
        }
        if (items.length) {
          tl.to(items, {
            y: 0,
            scale: 1,
            filter: "blur(0px)",
            autoAlpha: 1,
            stagger: 0.05,
            duration: reduced ? 0.2 : 0.8,
            ease: "expo.out",
          }, 0.12);
        }
        if (decks.length) {
          tl.to(decks, {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: reduced ? 0.2 : 0.8,
            ease: "expo.out",
          }, 0.1);
        }
      }
    }, el);
    return () => ctx.revert();
  }, [cleared, scope]);

  const showCopy = useCallback((pin = false) => {
    window.clearTimeout(timerRef.current);
    manualPinned.current = pin;
    setCleared(false);
    if (!pin) scheduleClear();
  }, [scheduleClear]);

  const clearNow = useCallback(() => {
    window.clearTimeout(timerRef.current);
    manualPinned.current = false;
    setCleared(true);
  }, []);

  const copyHoverProps = {
    onPointerEnter: () => {
      hoveringCopy.current = true;
      window.clearTimeout(timerRef.current);
    },
    onPointerLeave: () => {
      hoveringCopy.current = false;
      if (!cleared) scheduleClear();
    },
  };

  return { cleared, showCopy, clearNow, copyHoverProps };
}
