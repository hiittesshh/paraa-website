// The brand lock-up, used by the header and the footer: the owner's Paraa Capital wordmark (src/assets/paraa-wordmark.png,
// from the app's logo artwork, 26 Nov 2026). It is drawn as a CSS mask filled with `currentColor`, so the letterforms are
// the artwork's own and the dark look turns them cream (globals.css .brand). By default no mark stands beside it; with
// ?prototypes the owner can still try one (lib/brand-logos.ts). Every mark renders here and CSS shows only the one named
// on <html data-logo>, so a switch is instant and there's no flash on load (layout.tsx sets the attribute before first
// paint). Marks are inline SVG: green follows `currentColor`; gold stays gold.
//
// A plain <a> to /#top (decision 68): HashHandler scrolls to the top and focuses the h1.
import type { ReactNode } from "react";
import { preload } from "react-dom";
import wordmark from "@/assets/paraa-wordmark.png";
import type { LogoId } from "@/lib/brand-logos";
import { cn } from "@/lib/utils";

const WORDMARK_MASK = `url("${wordmark.src}")`;

/** Each mark, traced from the owner's artwork and cropped to its own bounds. */
// "none" has no mark: with it picked, every mark below stays hidden and only the words show.
const MARKS: Record<Exclude<LogoId, "none">, { viewBox: string; body: ReactNode }> = {
  // Three bars on two steps, a gold bar and head on the tallest (owner's image, 23 Nov 2026).
  "bars-head": {
    viewBox: "158 354 241 223",
    body: (
      <>
        <g fill="currentColor">
          <rect x="184" y="469" width="46" height="69" />
          <rect x="256" y="438" width="47" height="100" />
          <rect x="328" y="412" width="47" height="126" />
          <rect x="176" y="546" width="207" height="12" />
          <rect x="160" y="565" width="238" height="11" />
        </g>
        <g fill="var(--p-gold-line)">
          <rect x="320" y="396" width="63" height="9" />
          <circle cx="351.5" cy="369.5" r="13.5" />
        </g>
      </>
    ),
  },
  // src/assets/Group 11 (1).svg: three bars on one step, a gold bar over the tallest.
  "bars-bar": {
    viewBox: "27 46 183 143",
    body: (
      <>
        <g fill="currentColor">
          <rect x="52.853" y="111.324" width="38.0187" height="57.9333" />
          <rect x="107.166" y="78.7362" width="39.8292" height="90.5208" />
          <rect x="163.289" y="64.2527" width="38.0187" height="105.004" />
          <rect x="27" y="175.392" width="183" height="13" />
        </g>
        <rect x="157.857" y="48" width="48.8812" height="9.05208" fill="var(--p-gold-line)" />
      </>
    ),
  },
  // src/assets/Group 11 (2).svg: three bars on two steps (the lower one wider and reaching further left), a gold bar
  // over the tallest.
  "bars-steps": {
    viewBox: "18 36 200 165",
    body: (
      <>
        <g fill="currentColor">
          <rect x="63.853" y="101.324" width="38.0187" height="57.9333" />
          <rect x="118.166" y="68.7362" width="39.8292" height="90.5208" />
          <rect x="174.289" y="54.2527" width="38.0187" height="105.004" />
          <rect x="38" y="166.196" width="180" height="13" />
          <rect x="18" y="186.196" width="200" height="13" />
        </g>
        <rect x="168.857" y="38" width="48.8812" height="9.05208" fill="var(--p-gold-line)" />
      </>
    ),
  },
  // Owner's image (23 Nov 2026), the mark only: three squares growing left to right on one baseline, the smallest gold.
  squares: {
    // Owner, 23 Nov 2026: a straight base line under the squares, like the steps the other marks stand on.
    viewBox: "109 190 106 53",
    body: (
      <>
        <rect x="114" y="219" width="14.5" height="14.5" fill="var(--p-gold-line)" />
        <g fill="currentColor">
          <rect x="135" y="207.5" width="26" height="26" />
          <rect x="168" y="191.5" width="42" height="42" />
          <rect x="110" y="237.5" width="104" height="4.5" />
        </g>
      </>
    ),
  },
  // src/assets/Group.svg: three pillars on two steps, a figure with a gold head and collar on the tallest.
  pillars: {
    viewBox: "52 44 461 432",
    body: (
      <>
        <g fill="currentColor">
          <path d="M100.832 232.258H216.792L204.436 257.952V395.935H114.139V257.952L100.832 232.258Z" />
          <path d="M221.543 184.677H338.454L324.196 208.468V395.935H234.85V208.468L221.543 184.677Z" />
          <path d="M448.714 143.758H359.367V395.935H448.714V143.758Z" />
          <path d="M478.177 412.113H87.5234V437.806H478.177V412.113Z" />
          <path d="M511.447 447.323H53.3086V473.016H511.447V447.323Z" />
        </g>
        <g fill="var(--p-gold-line)">
          <circle cx="404.989" cy="71.7743" r="26.645" />
          <path d="M346.059 119.016H389.781L404.989 141.855L420.197 119.016H462.969L447.762 143.758L419.247 157.081L404.989 177.064L390.732 157.081L360.316 143.758L346.059 119.016Z" />
        </g>
        <path d="M391.781 119.016H418.197L404.989 139L391.781 119.016Z" fill="currentColor" />
      </>
    ),
  },
};

export function Brand({ className }: { loading?: "eager" | "lazy"; className?: string }) {
  // A mask paints nothing until its image arrives, so fetch it with the page rather than when the CSS is applied.
  preload(wordmark.src, { as: "image", fetchPriority: "high" });
  return (
    // eslint-disable-next-line @next/next/no-html-link-for-pages -- decision 68: an in-page anchor HashHandler owns
    <a
      href="/#top"
      aria-label="Paraa Capital, home"
      className={cn("brand inline-flex min-h-11 shrink-0 items-center gap-3 rounded-full", className)}
    >
      {(Object.keys(MARKS) as (keyof typeof MARKS)[]).map((id) => (
        // Owner, 23 Nov 2026: the marks with a head above the bars are drawn taller (42px vs 36px) so their bars come
        // out the same size as "bars-bar", whose bars fill almost its whole height.
        <svg
          key={id}
          viewBox={MARKS[id].viewBox}
          aria-hidden
          data-logo-variant={id}
          className={
            id === "squares" ? "h-9.5 w-auto" : id === "bars-bar" || id === "bars-steps" ? "h-9 w-auto" : "h-[2.625rem] w-auto"
          }
        >
          {MARKS[id].body}
        </svg>
      ))}
      <span aria-hidden className="brand-wordmark" style={{ maskImage: WORDMARK_MASK, WebkitMaskImage: WORDMARK_MASK }} />
    </a>
  );
}
