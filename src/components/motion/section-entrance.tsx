"use client";

// Landing animations (owner, 14 Nov 2026: "landing animations of cards and content in sections are not there
// properly"). Each heading, lede, card and block animates on its own as it comes into view, not the whole section at
// once; things that arrive together cascade. Headings rise out of a mask; cards rise and settle; other blocks rise.
// Only things still below the screen at load are tucked away, so nothing on screen moves and nothing is hidden without
// JS or under reduced motion. Renders nothing; mount it once.
import { useEffect } from "react";

const SELECTOR = [
  "h2",
  "h3.type-title",
  ".mb-head > p",
  "ol > li",
  "ul > li",
  ".grid > *",
  "details",
  "[class*='rounded-2xl']",
  ".container-page > *",
  ".mk-units > *",
  ".mk-chain > li",
].join(",");

/** Where to look: every section below the hero; in What you're buying only the statement after the slides. */
function candidates(): HTMLElement[] {
  const roots = [...document.querySelectorAll<HTMLElement>("main > section:not(#top):not(#basket)")];
  const basketTail = document.querySelector<HTMLElement>("#basket .mk-units");
  const all = new Set<HTMLElement>();
  for (const r of roots) r.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => all.add(el));
  if (basketTail) {
    all.add(basketTail);
    basketTail.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => all.add(el));
  }
  // Leaves only: an element that contains another candidate is left alone, so nothing moves twice.
  // Never inside the calculator (owner, 14 Nov 2026: "don't play entry animation inside calculator"), nor inside the money
  // loop: its route is measured from the icon centres, so the steps must not move on their own (the block around it lands).
  const list = [...all].filter((el) => !el.closest("nav, form, [role='tablist'], .ms-pick, svg, [aria-hidden='true'], #what-if, .ml-stage") && !el.querySelector("#what-if"));
  return list.filter((el) => !list.some((other) => other !== el && el.contains(other)));
}

const kind = (el: HTMLElement) =>
  el.matches("h2, h3.type-title") ? "head" : el.matches("li, details, .grid > *, [class*='rounded-2xl']") ? "card" : "block";

export function SectionEntrance() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Only what's actually laid out and below the screen: never anything inside a hidden part (a form's next step, a
    // closed answer, a collapsed menu), which would otherwise stay invisible when it opens later.
    const shown = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4 || el.matches("input, .sr-only")) return false;
      if (el.closest("[hidden], details:not([open]) > :not(summary)")) return false;
      return true;
    };
    // Everything below the hero, including what's on screen at load (a refresh mid-page restores the scroll position, and
    // those cards should still land); the observer lands what's in view at once, the rest as it arrives.
    const els = candidates().filter((el) => shown(el));
    els.forEach((el) => el.setAttribute("data-land", kind(el)));
    // A masked heading has no visible area, so the browser never reports it: watch its parent block for it instead.
    const watched = new Map<Element, HTMLElement[]>();
    els.forEach((el) => {
      const key = kind(el) === "head" && el.parentElement ? el.parentElement : el;
      watched.set(key, [...(watched.get(key) ?? []), el]);
    });
    const io = new IntersectionObserver(
      (entries) => {
        // Sorted by the rectangles the observer already measured: no layout read here.
        const arriving = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
          .flatMap((e) => {
            io.unobserve(e.target);
            return watched.get(e.target) ?? [];
          });
        arriving.forEach((el, i) => {
          el.style.transitionDelay = `${Math.min(i * 85, 400)}ms`;
          el.setAttribute("data-landed", "");
          setTimeout(() => {
            el.removeAttribute("data-land");
            el.removeAttribute("data-landed");
            el.style.transitionDelay = "";
          }, 1600 + Math.min(i * 85, 400));
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0 },
    );
    watched.forEach((_, key) => io.observe(key));
    return () => io.disconnect();
  }, []);
  return null;
}
