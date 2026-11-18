"use client";

// Pinned scroll (ported from the c3 concept's pinned-chapters, rebuilt for smoothness). The server renders every
// chapter in full with its photograph inline, so without JS, under reduced motion and below 1024 × 640 the section
// is static rows (or a stack on a phone). Live, the track grows so the stage holds for HOLD screens per chapter;
// the stage sticks under the header, one chapter at a time opens and its photograph crossfades in the frame.
//
// Scroll is always the visitor's own (owner, 18 Nov 2026: no autoplay, no timers): nothing here listens for wheel,
// touch or keys, calls preventDefault, scrolls the page or snaps it back. The chapter simply follows how far the page
// has been scrolled through the track, so it is linear and reversible, and arrow keys, page keys, wheel and trackpad
// all behave the same. Each chapter gets one wheel notch of scroll (SLICE px): the chapter changes at the middle of its
// slice (so one notch reliably crosses it, with a short CSS crossfade), and after the last chapter only TAIL px remain
// before the page lets go, so there is no dead scroll before the next section.
//
// The displayed chapter (`data-step`) follows the scroll-derived one a chapter at a time, DWELL ms apart, so a fast fling
// still shows every chapter in order, and the section always opens on the first. The page position is never touched.
//
// Affordances (owner, 18 Nov 2026: users felt stuck): the section's CSS shows a "keep scrolling" cue on every chapter but
// the last (from `data-step`), and each chapter's row has a button (`[data-jump]`, shown only when live). A click on
// one is the visitor's own action: it calls the native window.scrollTo (smooth) to that chapter's offset in the
// track. Nothing else here ever moves the page. `aria-current` follows the chapter on those buttons.
//
// Smoothness (owner, 18 Nov 2026: choppy on a trackpad): one passive scroll listener schedules one requestAnimationFrame;
// that frame reads only scrollY against measurements cached by a ResizeObserver (no getBoundingClientRect while scrolling),
// and writes only `data-step`, and only when the displayed chapter changes. No React state, no CSS variable per scroll
// event, so scrolling restyles nothing. Everything that moves is a CSS transition on opacity or transform that a step
// change starts (the photo's slow zoom-out, the crossfades, the bar fill). The dwell is counted in frame timestamps, not
// setTimeout, and the frame loop runs only while the display is catching up with the target.
import { useEffect, useRef, useState, type ReactNode } from "react";

const SLICE = 240; // px of scroll per chapter: a light trackpad swipe (about 250px) moves one chapter, a medium one two
const DWELL = 450; // ms a chapter stays on show before the display moves to the next (only the display lags the scroll)
const TAIL = 120; // px of scroll left after the last chapter has been reached: a short natural handoff before the stage releases

export function PinnedScroll({
  id,
  labelledBy,
  count,
  className,
  frame,
  children,
  after,
  active = true,
}: {
  id: string;
  labelledBy: string;
  count: number;
  className?: string;
  /** The live frame's figures (`.mk-shot` with data-i); rendered only when live, so the static page loads none. */
  frame: ReactNode;
  children: ReactNode;
  /** Content after the pinned track (it scrolls normally). */
  after?: ReactNode;
  /**
   * False while the story sits in a hidden tab panel (the basket switch): nothing is listened to or measured until it is
   * shown again, and showing it measures afresh and opens on the chapter the scroll position gives (the first, from above
   * the track). Default true, which is the behaviour above.
   */
  active?: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const qs = [matchMedia("(min-width: 64rem)"), matchMedia("(min-height: 40rem)"), matchMedia("(prefers-reduced-motion: reduce)")];
    const sync = () => setLive(qs[0].matches && qs[1].matches && !qs[2].matches);
    sync();
    qs.forEach((q) => q.addEventListener("change", sync));
    return () => qs.forEach((q) => q.removeEventListener("change", sync));
  }, []);

  useEffect(() => {
    const el = root.current;
    const tr = track.current;
    if (!live || !active || !el || !tr) return;
    let raf = 0;
    let target = 0;
    let shown = -1;
    let shownAt = -1e9;
    // Cached geometry (document coordinates), refreshed on resize and when the layout above changes size.
    let trackTop = 0;
    let trackH = 0;
    let vh = 0;
    let header = 64;
    const measure = () => {
      header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) * 16 || 64;
      trackTop = tr.getBoundingClientRect().top + scrollY;
      trackH = tr.offsetHeight;
      vh = innerHeight;
    };
    const show = (s: number, now: number) => {
      shown = s;
      shownAt = now;
      el.dataset.step = String(s);
      el.querySelectorAll<HTMLElement>("[data-jump]").forEach((b) => {
        if (Number(b.dataset.jump) === s) b.setAttribute("aria-current", "step");
        else b.removeAttribute("aria-current");
      });
    };
    // The target chapter comes from the scroll position (linear, reversible, middle of each slice). What is DISPLAYED
    // moves toward it one chapter at a time, at least DWELL ms apart, so a fast swipe still shows every chapter in order.
    // Scrolled fully out of the stage, the display just follows. The page's own scroll is never touched.
    const tick = (now: number) => {
      raf = 0;
      const run = trackH - (vh - header);
      const d = scrollY - (trackTop - header);
      target = Math.min(count - 1, Math.max(0, Math.floor((run > 0 ? d / SLICE : 0) + 0.5)));
      if (shown < 0 || scrollY + vh < trackTop || scrollY > trackTop + trackH) {
        if (shown !== target) show(target, now);
        return;
      }
      if (shown === target) return;
      if (now - shownAt >= DWELL) show(shown + Math.sign(target - shown), now);
      if (shown !== target) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    // A click on a market's row scrolls (natively, smoothly) to where that market is fully in.
    const onClick = (e: MouseEvent) => {
      const b = (e.target as Element).closest<HTMLElement>("[data-jump]");
      if (!b || !el.contains(b)) return;
      scrollTo({ top: Math.round(trackTop - header + Number(b.dataset.jump) * SLICE), behavior: "smooth" });
    };
    const onResize = () => {
      measure();
      kick();
    };
    measure();
    tick(performance.now());
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    el.addEventListener("click", onClick);
    return () => {
      ro.disconnect();
      el.removeEventListener("click", onClick);
      removeEventListener("scroll", kick);
      removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
      delete el.dataset.step;
    };
  }, [live, count, active]);

  return (
    <section
      ref={root}
      id={id}
      aria-labelledby={labelledBy}
      className={className}
      data-live={live ? "" : undefined}
      style={{ "--mk-n": count, "--mk-run": (count - 1) * SLICE + TAIL, "--mk-t": ((count - 1) * SLICE + TAIL) / SLICE } as React.CSSProperties}
    >
      <div ref={track} className="mk-track">
        <div className="container-page mk-stage">
          {children}
          {live ? (
            <div className="mk-frame" aria-hidden>
              {frame}
            </div>
          ) : null}
        </div>
      </div>
      {after}
    </section>
  );
}
