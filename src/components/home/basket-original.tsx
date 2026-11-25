// What you're buying (owner, 13 Nov 2026: the c3 concept's scrolling markets and liquid hover, on site B). On ink,
// one market at a time: the section holds on screen while US stocks, gold and crude oil open in turn, each with its
// example weight, what it is and why it moves, and its motion graphic fills the frame at the right (market-art.tsx;
// owner, 14 Nov 2026: in place of the stand-in photographs). Without JS, under reduced motion and below 1024 × 640
// every market is a static row with its graphic.
// Runs on the tuned PinnedScroll (native scroll only, one slice per market, a dwell-paced display, a cue, clickable rows).
// Then "You hold units, not the assets" set very large, rippling under a moving mouse.
import { LiquidType } from "@/components/motion/liquid-type";
import { PinnedScroll } from "@/components/motion/pinned-scroll";
import { Disclosure } from "@/components/ui/disclosure";
import { ExampleTag } from "@/components/ui/tag";
import { SLEEVES } from "@/lib/basket";
import { formatPct } from "@/lib/format";
import { MarketArt } from "./market-art";
import { ScenePicker } from "./market-scenes";
import { SLEEVE_INFO } from "./sleeve-info";
import "./basket-original.css";

/** How the cue names a market, mid-sentence: "gold", "crude oil" (US stays capitalised). */
const cueName = (name: string) => name.toLowerCase().replace(/^us /, "US ");

export function Basket() {
  return (
    <PinnedScroll
      id="basket"
      labelledBy="basket-title"
      count={SLEEVES.length}
      className="mk theme-deep py-section"
      frame={
        <>
          {SLEEVES.map((s, i) => (
            <figure key={s.id} className="mk-shot" data-i={i} style={{ "--i": i } as React.CSSProperties}>
              <MarketArt id={s.id} u="frame" />
            </figure>
          ))}
          {/* The frame's furniture: "Market n of 3", and a bar of equal segments that fill gold as each market is reached. */}
          <div className="mk-count num">
            <span className="mk-count-label">Market</span>
            <span className="mk-count-n">
              {SLEEVES.map((s, i) => (
                <span key={s.id} data-i={i}>
                  {i + 1}
                </span>
              ))}
            </span>
            <span className="mk-count-of">of {SLEEVES.length}</span>
          </div>
          <div className="mk-bar">
            {SLEEVES.map((s, i) => (
              <span key={s.id} data-i={i} data-sleeve={s.id} />
            ))}
          </div>
        </>
      }
      after={
        <div className="container-page mk-units">
          <ScenePicker />
          <div className="mk-units-head">
            <p className="mk-eyebrow">What you own</p>
            <LiquidType>
              <h3 className="mk-units-title">
                You hold units, <span className="mk-units-soft">not the assets.</span>
              </h3>
            </LiquidType>
          </div>
          {/* The chain from what you own to what you don't: one row on a desktop, a column on a phone. */}
          <ol className="mk-chain" aria-label="How your units follow the markets">
            <li className="mk-link mk-link-own">
              <span className="mk-link-tag">You own</span>
              <span className="mk-link-name">Units of the basket</span>
              <span className="mk-link-body">What you buy with your rupees, and what you hold.</span>
            </li>
            <li className="mk-link">
              <span className="mk-link-tag">Which follow, through</span>
              <span className="mk-link-name">Derivative contracts</span>
              <span className="mk-link-body">Agreements whose value follows a price.</span>
            </li>
            <li className="mk-link mk-link-not">
              <span className="mk-link-tag">You don’t own</span>
              <span className="mk-link-name">The shares, gold or oil</span>
              <span className="mk-link-body">The basket follows their prices. You don’t own them directly.</span>
            </li>
          </ol>
        </div>
      }
    >
      <div className="mk-text">
        <h2 id="basket-title" tabIndex={-1} className="type-title">
          What you’re buying
        </h2>
        <div className="mk-example">
          <ExampleTag className="shrink-0" />
          <Disclosure id="basket-example-v1" as="p" className="text-body-md text-muted-foreground" />
        </div>
        <ol className="mk-steps">
          {SLEEVES.map((s, i) => {
            const info = SLEEVE_INFO[s.id];
            return (
              <li key={s.id} className="mk-step" data-i={i} style={{ "--i": i } as React.CSSProperties}>
                {/* Live only (hidden in the static rows): scrolls to this market when clicked. */}
                <button type="button" className="mk-jump" data-jump={i}>
                  <span className="sr-only">
                    Show {s.name}, market {i + 1} of {SLEEVES.length}
                  </span>
                </button>
                <div className="mk-head">
                  <h3 className="mk-name">{s.name}</h3>
                  <p className="mk-pct num">
                    {formatPct(s.weight, { digits: 0, signed: false })}
                    <span className="sr-only"> of the example mix</span>
                  </p>
                </div>
                <div className="mk-body">
                  <div className="mk-body-in">
                    <p className="mk-what">{info.what}</p>
                  </div>
                </div>
                <figure className="mk-inline">
                  <MarketArt id={s.id} u="row" />
                </figure>
              </li>
            );
          })}
        </ol>
        {/* Live only: the market in hand's two lines, crossfading in one fixed place so the list above never moves.
            The same lines stay in each step for screen readers (visually hidden when live). */}
        <div className="mk-detail" aria-hidden>
          {SLEEVES.map((s, i) => (
            <div key={s.id} data-i={i} className="mk-detail-item">
              <p className="mk-what">{SLEEVE_INFO[s.id].what}</p>
            </div>
          ))}
        </div>
        {/* Live only, on every market but the last: what to do next, naming it. Decorative (the rows and the counter
            already say where you are), so hidden from screen readers; the chevron bobs, still under reduced motion. */}
        <div className="mk-cue" aria-hidden>
          {SLEEVES.slice(0, -1).map((s, i) => (
            <p key={s.id} data-i={i} className="mk-cue-item">
              <span>Keep scrolling: {cueName(SLEEVES[i + 1].name)} next</span>
              <svg className="mk-chev" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </p>
          ))}
        </div>
      </div>
    </PinnedScroll>
  );
}
