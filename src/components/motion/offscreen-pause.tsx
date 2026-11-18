"use client";

// Performance (audit D2): about forty looping CSS animations ran at once, including those of scenes far off screen.
// This marks each animated scene [data-offscreen] while it is out of view (with a 200px margin, so it is already
// running when it arrives); globals.css then pauses every animation inside it. One IntersectionObserver, no layout
// reads, no scroll listener. Nothing is paused without JS; reduced motion is untouched (those animations are not
// declared at all). Renders nothing; mount it once.
import { useEffect } from "react";

const SCENES = ".m3, .ms, .bk-art, .vx, .px, .hb-stage, .ml-stage, .st-scene";

export function OffscreenPause() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) e.target.removeAttribute("data-offscreen");
          else e.target.setAttribute("data-offscreen", "");
        }
      },
      { rootMargin: "200px 0px" },
    );
    const seen = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll(SCENES).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        io.observe(el);
      });
    };
    scan();
    // Scenes that mount later (the calculator's, a swapped slide) are picked up too.
    const mo = new MutationObserver(() => scan());
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, []);
  return null;
}
