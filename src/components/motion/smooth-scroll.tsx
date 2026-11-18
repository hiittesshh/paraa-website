"use client";

// Smooth vertical scrolling for the whole page (owner, 13 Nov 2026), with Lenis. Lenis keeps the page's native
// scroll (it eases window.scrollTo towards the wheel's target), so sticky sections, IntersectionObservers and the
// hash handler all keep working. Wheel and trackpad only: touch keeps the phone's own
// native scrolling. Off under reduced motion. Renders nothing; mount it once.
//
// Performance: the library is fetched and started when the browser is idle after load (not in the first, busiest
// hydration pass), so it is its own chunk and stays out of the main-thread work that decides Total Blocking Time.
// The settings are unchanged; until it starts, the page simply scrolls natively.
import type Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

export function SmoothScroll() {
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;
    let gone = false;
    let idle = 0;
    let loading = false;
    const start = async () => {
      if (lenis || loading || q.matches) return;
      loading = true;
      const { default: L } = await import("lenis");
      loading = false;
      // Cancelled (unmounted, or reduced motion switched on) while the chunk was on its way.
      if (gone || lenis || q.matches) return;
      lenis = new L({ autoRaf: true, lerp: 0.2, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false });
      // The original "What you're buying" (pinned-scroll-original.tsx) looks for this to drive its scrolling.
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    };
    const stop = () => {
      lenis?.destroy();
      lenis = null;
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
    const sync = () => (q.matches ? stop() : void start());
    const later = () => {
      idle = typeof requestIdleCallback === "function" ? requestIdleCallback(sync, { timeout: 2500 }) : window.setTimeout(sync, 1200);
    };
    // After the load event, so the chunk never competes with the page's own scripts and images.
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    q.addEventListener("change", sync);
    return () => {
      gone = true;
      window.removeEventListener("load", later);
      if (typeof cancelIdleCallback === "function") cancelIdleCallback(idle);
      clearTimeout(idle);
      q.removeEventListener("change", sync);
      stop();
    };
  }, []);
  return null;
}
