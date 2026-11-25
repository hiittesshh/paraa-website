// The three markets as flat motion scenes (owner, 23 Nov 2026: no 3D in What you're buying). Front-on 2D drawings moving
// by transform and opacity only, so the GPU composites every frame. Decorative (aria-hidden): each step's own text says
// what the market is. Paused when the market isn't on screen; still under reduced motion (market-art.css).
//
// US stocks: a front-on skyline of 11 columns on a baseline, each rising and falling on its own clock (both directions,
// no figures, no trend), with company signs on top of some. Gold and crude oil: see market-scenes.tsx.
import type { SleeveId } from "@/lib/basket";
import { TICKER_MARKS } from "./ticker-marks";
import { GoldScene, OilScene } from "./market-scenes";
import "./market-art.css";

type Style = React.CSSProperties & Record<`--${string}`, string | number>;

/** Gold dust drifting up through every scene. Fixed positions, so the page renders the same every time. */
function Dust({ n = 14 }: { n?: number }) {
  return (
    <span className="m3-dust" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <i
          key={i}
          style={
            {
              "--x": `${(i * 37) % 100}%`,
              "--s": `${0.25 + ((i * 7) % 5) / 10}em`,
              "--d": `${6 + ((i * 3) % 6)}s`,
              "--w": `${-((i * 11) % 9)}s`,
            } as Style
          }
        />
      ))}
    </span>
  );
}


// Owner, 14 Nov 2026: "show details like the stock name ... on the buildings". Familiar US names as signs on a few
// buildings, so the city reads as the US market. Illustrative only: not the basket's holdings.
const TICKERS: Record<number, string> = {
  0: "NVDA",
  2: "AAPL",
  4: "MSFT",
  6: "AMZN",
  8: "TSLA",
  10: "S&P 500",
};

/** The brand mark beside a ticker (see ticker-marks.ts). */
function TickerMark({ ticker }: { ticker: string }) {
  const mark = TICKER_MARKS[ticker];
  if (ticker === "MSFT")
    return (
      <svg viewBox="0 0 24 24" className="m3-mark" aria-hidden>
        <rect x="1" y="1" width="10.5" height="10.5" fill="var(--p-mark-ms-red)" />
        <rect x="12.5" y="1" width="10.5" height="10.5" fill="var(--p-mark-ms-green)" />
        <rect x="1" y="12.5" width="10.5" height="10.5" fill="var(--p-mark-ms-blue)" />
        <rect x="12.5" y="12.5" width="10.5" height="10.5" fill="var(--p-mark-ms-yellow)" />
      </svg>
    );
  if (mark?.path)
    return (
      <svg viewBox="0 0 24 24" className="m3-mark" aria-hidden>
        <path d={mark.path} fill={mark.fill} />
      </svg>
    );
  // The S&P 500: an index, no product logo; a small rising-and-falling line.
  return (
    <svg viewBox="0 0 24 24" className="m3-mark" aria-hidden>
      <path d="M2 17L8 11L12 14L18 6L22 9" fill="none" stroke="var(--p-gold)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type Sign = { label: string; mark: "brand" | "index" };

/**
 * The market as a flat skyline (owner, 14 Nov 2026: the US stocks city "is too good"; 23 Nov 2026: front-on, no 3D).
 * 11 columns on a baseline, each rising and falling on its own clock (both directions, no figures, no trend), signs on
 * top of some that ride up and down with them. Illustrative only: the signs are not the basket's holdings or prices.
 */
function Skyline({ signs, accent }: { signs: Record<number, Sign>; accent: (i: number) => boolean }) {
  const cols = Array.from({ length: 11 }, (_, i) => ({
    lo: 0.18 + ((i * 17) % 30) / 100,
    hi: 0.55 + ((i * 29) % 40) / 100,
    dur: 2.4 + ((i * 7) % 12) / 4,
    delay: -((i * 13) % 25) / 5,
  }));
  return (
    <div className="m3 m3-us" aria-hidden>
      <span className="m3-glow" />
      <span className="m3-grid" />
      <div className="m3-sky">
        {cols.map((c, i) => (
          <span
            key={i}
            className={`m3-col ${accent(i) ? "is-gold" : ""}`}
            style={{ "--lo": c.lo, "--hi": c.hi, "--dur": `${c.dur}s`, "--delay": `${c.delay}s` } as Style}
          >
            <span className="m3-col-in" />
            {signs[i] && (
              <span className="m3-tick">
                <span>
                  <TickerMark ticker={signs[i].label} />
                  {signs[i].label}
                </span>
              </span>
            )}
          </span>
        ))}
      </div>
      <span className="m3-base" />
      <Dust n={10} />
    </div>
  );
}

const US_SIGNS: Record<number, Sign> = Object.fromEntries(
  Object.entries(TICKERS).map(([i, t]) => [i, { label: t, mark: t === "S&P 500" ? "index" : "brand" }]),
);
const Stocks = () => <Skyline signs={US_SIGNS} accent={(i) => i % 3 === 0 && i > 0} />;

/** `u` keeps the oil scene's gradient ids unique: the page holds two of each scene (the live frame and the static
 * row, one of them hidden), and an id that resolves into a hidden copy draws nothing. */
export function MarketArt({ id, u = "a" }: { id: SleeveId; u?: string }) {
  if (id === "us") return <Stocks />;
  if (id === "gold") return <GoldScene u={u} />;
  return <OilScene u={u} />;
}
