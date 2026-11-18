// What you're buying (owner, 18 Nov 2026: "still not liking the whole basket section"; chosen direction: a tab switch
// combined with a one-scroll story; then a light section with picture-led tabs). On the page's white, in this order:
//   1. The heading and the lede (two baskets, different reasons, both can lose money).
//   2. Two equal tab cards (basket-switch.tsx), each led by an illustration, then the basket's name and one "Follows"
//      line; directly under each card its "What can go wrong" line. Both risk lines are always on screen at the same
//      size, selected or not, so neither hides and neither reads safer.
//   3. The selected basket's scroll story: the same PinnedScroll stage for both (list left, a dark picture card right, a
//      "Scene n of N" counter, a bar of equal segments that fill gold, a "Keep scrolling" cue and clickable rows). The
//      scroll position drives the scene; no autoplay, and the wheel is never captured. US stocks, gold and crude oil is
//      three scenes with the example mix; debt and arbitrage is two scenes, one plain line each, with two small graphics
//      that move both ways. Without JS, under reduced motion and below 1024 × 640 every scene is a static row.
//   4. Under the story, "The facts" for that basket: three short rows. Then "This isn't personal advice." once.
//   5. On an ink band: "You hold units, not the assets", very large, rippling under a moving mouse, and the selected
//      basket's chain.
// Without JS the tabs are hidden and both baskets stack, each under its own heading with its "Follows" and risk text.
//
// Nothing here says anything about returns. Nothing is stated about the debt and arbitrage basket beyond what it holds;
// its unpublished terms say so (lib/facts.ts). The "What can go wrong" texts are drafts pending legal review
// (content/disclosures.tsx), rendered through <Disclosure> as before.
import { ArrowLeftRight, Landmark } from "lucide-react";
import type { ReactNode } from "react";
import { LiquidType } from "@/components/motion/liquid-type";
import { Disclosure } from "@/components/ui/disclosure";
import { ExampleTag } from "@/components/ui/tag";
import type { DisclosureId } from "@/content/disclosures";
import { SLEEVES } from "@/lib/basket";
import { FACTS, factsOr } from "@/lib/facts";
import { formatPct } from "@/lib/format";
import { BasketSwitch, type BasketStory } from "./basket-switch";
import { MarketArt } from "./market-art";
import { ScenePicker } from "./market-scenes";
import { SLEEVE_INFO } from "./sleeve-info";
import "./basket.css";

const NOT_YET = "We haven’t published this yet.";

/** One scene of a story: its row in the list, its line, and its picture (in the live frame and in the static row). */
type Scene = {
  id: string;
  name: string;
  /** How the "Keep scrolling" cue names it (lower case, mid-sentence). */
  cueName: string;
  line: string;
  /** Beside the name: the example weight, or a decorative glyph. */
  aside: ReactNode;
  frameArt: ReactNode;
  rowArt: ReactNode;
};

// Two small graphics that move both ways (never a rising or a flat line). Decorative: the words beside them carry the
// meaning. Under reduced motion they sit still, showing both ends of the movement (a dashed outline marks the other end).
function Seesaw() {
  return (
    <svg className="mk2-art" viewBox="0 0 320 180" aria-hidden focusable="false">
      <polygon className="mk2-line mk2-solid" points="160,110 140,152 180,152" />
      <line className="mk2-line" x1="100" y1="152" x2="220" y2="152" />
      <rect className="mk2-line mk2-ghost" x="40" y="104" width="240" height="8" rx="4" transform="rotate(7 160 108)" />
      <g className="mk2-sway">
        <rect className="mk2-line mk2-solid" x="40" y="104" width="240" height="8" rx="4" />
        <rect className="mk2-gold" x="42" y="82" width="22" height="22" rx="4" />
        <rect className="mk2-line mk2-solid" x="240" y="82" width="22" height="22" rx="4" />
      </g>
      <text className="mk2-label" x="56" y="174" textAnchor="middle">
        Rates
      </text>
      <text className="mk2-label" x="264" y="174" textAnchor="middle">
        Value
      </text>
    </svg>
  );
}

function PriceGap() {
  return (
    <svg className="mk2-art" viewBox="0 0 320 180" aria-hidden focusable="false">
      <rect className="mk2-line mk2-solid" x="50" y="40" width="90" height="110" rx="8" />
      <rect className="mk2-line" x="58" y="48" width="74" height="10" rx="3" />
      <rect className="mk2-line mk2-ghost" x="180" y="40" width="90" height="110" rx="8" />
      <rect className="mk2-gap" x="152" y="40" width="16" height="31" />
      <g className="mk2-board">
        <rect className="mk2-line mk2-solid" x="180" y="40" width="90" height="110" rx="8" />
        <rect className="mk2-line" x="188" y="48" width="74" height="10" rx="3" />
      </g>
      <line className="mk2-line mk2-ghost" x1="140" y1="40" x2="180" y2="40" />
      <text className="mk2-label" x="95" y="174" textAnchor="middle">
        Buy now
      </text>
      <text className="mk2-label" x="225" y="174" textAnchor="middle">
        Sell later
      </text>
    </svg>
  );
}

// The tab cards' illustrations, on a warm light panel in the same language as the scenes (ink, white and gold): the US
// stocks, gold and crude oil basket as a row of share columns, a gold bar and an oil barrel with a drop; the debt and
// arbitrage basket as the seesaw and the two price boards with the gold gap. Everything moves both ways (columns rise
// and fall on their own clocks, the bar and the drop bob, the seesaw tips, the gap opens and closes); nothing traces a
// rising or flat line. Still under reduced motion (basket.css). Decorative: the card's words carry the meaning.
const COLS = [
  { x: 28, rest: 0.62, lo: 0.42, hi: 0.86, d: 3.4, w: -1.1 },
  { x: 66, rest: 0.88, lo: 0.6, hi: 1, d: 4.2, w: -2.6 },
  { x: 104, rest: 0.72, lo: 0.5, hi: 0.96, d: 3.1, w: -0.4, gold: true },
  { x: 142, rest: 0.96, lo: 0.7, hi: 1, d: 4.8, w: -3.3 },
  { x: 180, rest: 0.54, lo: 0.36, hi: 0.8, d: 3.7, w: -1.9 },
] as const;

function UsgoTabArt() {
  return (
    <svg className="bk-ill" viewBox="0 0 480 240" preserveAspectRatio="xMidYMid meet" aria-hidden focusable="false">
      <ellipse className="bk-ill-shadow" cx="122" cy="208" rx="108" ry="10" />
      <ellipse className="bk-ill-shadow" cx="296" cy="208" rx="62" ry="8" />
      <ellipse className="bk-ill-shadow" cx="414" cy="208" rx="46" ry="8" />
      {COLS.map((c) => (
        <rect
          key={c.x}
          className={`bk-ill-col${"gold" in c ? " bk-ill-col-gold" : ""}`}
          x={c.x}
          y="56"
          width="30"
          height="150"
          rx="6"
          style={{ "--rest": c.rest, "--lo": c.lo, "--hi": c.hi, "--d": `${c.d}s`, "--w": `${c.w}s` } as React.CSSProperties}
        />
      ))}
      <g className="bk-ill-float">
        <polygon className="bk-ill-gold" points="246,198 346,198 330,150 262,150" />
        <polygon className="bk-ill-gold-top" points="262,150 330,150 318,132 274,132" />
        <rect className="bk-ill-gold-mark" x="281" y="166" width="30" height="12" rx="3" />
      </g>
      <rect className="bk-ill-ink" x="382" y="124" width="64" height="82" rx="9" />
      <ellipse className="bk-ill-ink-top" cx="414" cy="125" rx="32" ry="8" />
      <rect className="bk-ill-band" x="382" y="146" width="64" height="6" />
      <rect className="bk-ill-band" x="382" y="182" width="64" height="6" />
      <g className="bk-ill-bob">
        <path className="bk-ill-drop" d="M414 46C414 46 397 69 397 80C397 90 404.6 98 414 98C423.4 98 431 90 431 80C431 69 414 46 414 46Z" />
        <path className="bk-ill-shine" d="M406 80C406.6 75 409 70.5 411.5 67" />
      </g>
    </svg>
  );
}

function DebtArbTabArt() {
  return (
    <svg className="bk-ill" viewBox="0 0 480 240" preserveAspectRatio="xMidYMid meet" aria-hidden focusable="false">
      <ellipse className="bk-ill-shadow" cx="132" cy="208" rx="104" ry="10" />
      <ellipse className="bk-ill-shadow" cx="364" cy="208" rx="100" ry="10" />
      <polygon className="bk-ill-ink" points="132,150 112,204 152,204" />
      <g className="bk-ill-sway">
        <rect className="bk-ill-plank" x="32" y="140" width="200" height="11" rx="5.5" />
        <rect className="bk-ill-gold" x="40" y="104" width="34" height="34" rx="7" />
        <rect className="bk-ill-block" x="192" y="111" width="28" height="28" rx="6" />
      </g>
      <rect className="bk-ill-board" x="274" y="62" width="74" height="144" rx="11" />
      <rect className="bk-ill-board-head" x="286" y="76" width="50" height="10" rx="4" />
      <rect className="bk-ill-ghost" x="382" y="62" width="74" height="144" rx="11" />
      <rect className="bk-ill-gap" x="356" y="62" width="18" height="40" rx="3" />
      <g className="bk-ill-grow">
        <rect className="bk-ill-board" x="382" y="62" width="74" height="144" rx="11" />
        <rect className="bk-ill-board-head" x="394" y="76" width="50" height="10" rx="4" />
      </g>
    </svg>
  );
}

/** The debt and arbitrage graphics on the same dark card as the market scenes, with a soft gold glow behind. */
function FundArt({ children }: { children: ReactNode }) {
  return (
    <div className="bk-art" aria-hidden>
      <span className="bk-art-glow" />
      {children}
    </div>
  );
}

const USGO_SCENES: readonly Scene[] = SLEEVES.map((s) => ({
  id: s.id,
  name: s.name,
  cueName: s.name.toLowerCase().replace(/^us /, "US "),
  line: SLEEVE_INFO[s.id].what,
  aside: (
    <p className="mk-pct num">
      {formatPct(s.weight, { digits: 0, signed: false })}
      <span className="sr-only"> of the example mix</span>
    </p>
  ),
  frameArt: <MarketArt id={s.id} u="frame" />,
  rowArt: <MarketArt id={s.id} u="row" />,
}));

const DEBTARB_SCENES: readonly Scene[] = [
  {
    id: "debt",
    name: "Debt funds",
    cueName: "debt funds",
    line: "Lend to governments and companies. Prices fall when interest rates rise, and a borrower may not repay.",
    aside: (
      <span className="mk-glyph" aria-hidden>
        <Landmark size={30} strokeWidth={1.75} />
      </span>
    ),
    frameArt: (
      <FundArt>
        <Seesaw />
      </FundArt>
    ),
    rowArt: (
      <FundArt>
        <Seesaw />
      </FundArt>
    ),
  },
  {
    id: "arb",
    name: "Arbitrage funds",
    cueName: "arbitrage funds",
    line: "Buy shares and, at the same time, agree to sell them later at a set price, to keep the small gap. The gap can shrink.",
    aside: (
      <span className="mk-glyph" aria-hidden>
        <ArrowLeftRight size={30} strokeWidth={1.75} />
      </span>
    ),
    frameArt: (
      <FundArt>
        <PriceGap />
      </FundArt>
    ),
    rowArt: (
      <FundArt>
        <PriceGap />
      </FundArt>
    ),
  },
];

/** The compact facts under a story: three rows, the same labels and order for both baskets. */
function Facts({ rows }: { rows: readonly (readonly [string, ReactNode])[] }) {
  return (
    <div className="container-page bk-facts">
      <h4 className="bk-facts-title">The facts</h4>
      <dl className="bk-facts-list">
        {rows.map(([label, value]) => (
          <div key={label} className="bk-fact">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** One basket's scroll story: the props for its PinnedScroll (the same stage for both baskets). */
function story({
  id,
  title,
  note,
  scenes,
  facts,
}: {
  id: string;
  title: string;
  /** Under the title (the example tag and its line), or nothing. */
  note?: ReactNode;
  scenes: readonly Scene[];
  facts: readonly (readonly [string, ReactNode])[];
}): BasketStory["story"] {
  const n = scenes.length;
  return {
    id,
    labelledBy: `${id}-title`,
    count: n,
    frame: (
      <>
        {scenes.map((s, i) => (
          <figure key={s.id} className="mk-shot" data-i={i} style={{ "--i": i } as React.CSSProperties}>
            {s.frameArt}
          </figure>
        ))}
        {/* The frame's furniture: which scene of n, and a bar of n equal segments that fill gold with the scroll. */}
        <div className="mk-count num">
          <span className="mk-count-label">Scene</span>
          <span className="mk-count-n">
            {scenes.map((s, i) => (
              <span key={s.id} data-i={i}>
                {i + 1}
              </span>
            ))}
          </span>
          <span className="mk-count-of">of {n}</span>
        </div>
        <div className="mk-bar">
          {scenes.map((s, i) => (
            <span key={s.id} data-i={i} />
          ))}
        </div>
      </>
    ),
    children: (
      <div className="mk-text">
        <h3 id={`${id}-title`} tabIndex={-1} className="mk-inside-title">
          {title}
        </h3>
        {note}
        <ol className="mk-steps">
          {scenes.map((s, i) => (
            <li key={s.id} className="mk-step" data-i={i} style={{ "--i": i } as React.CSSProperties}>
              {/* Live only (hidden in the static rows): scrolls to this scene when clicked. */}
              <button type="button" className="mk-jump" data-jump={i}>
                <span className="sr-only">
                  Show {s.name}, scene {i + 1} of {n}
                </span>
              </button>
              <div className="mk-head">
                <h4 className="mk-name">{s.name}</h4>
                {s.aside}
              </div>
              <div className="mk-body">
                <div className="mk-body-in">
                  <p className="mk-what">{s.line}</p>
                </div>
              </div>
              <figure className="mk-inline">{s.rowArt}</figure>
            </li>
          ))}
        </ol>
        {/* Live only: the scene in hand's line, crossfading in one fixed place so the list above never moves.
            The same line stays in each step for screen readers (visually hidden when live). */}
        <div className="mk-detail" aria-hidden>
          {scenes.map((s, i) => (
            <div key={s.id} data-i={i} className="mk-detail-item">
              <p className="mk-what">{s.line}</p>
            </div>
          ))}
        </div>
        {/* Live only, on every scene but the last: what to do next, naming what comes next. Decorative (the buttons
            and the list already say where you are), so hidden from screen readers; the chevron bobs, still under reduced motion. */}
        <div className="mk-cue" aria-hidden>
          {scenes.slice(0, -1).map((s, i) => (
            <p key={s.id} data-i={i} className="mk-cue-item">
              <span>
                Keep scrolling: {scenes
                  .slice(i + 1)
                  .map((x) => x.cueName)
                  .join(" and ")}{" "}
                next
              </span>
              <svg className="mk-chev" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </p>
          ))}
        </div>
      </div>
    ),
    after: <Facts rows={facts} />,
  };
}

/** Without JS only: the basket's name as a heading, its "Follows" line and its risk text, above its story. */
function NoScriptHead({ name, follows, risk }: { name: string; follows: string; risk: DisclosureId }) {
  return (
    <div className="container-page bk-nojs">
      <h3 className="bk-tab-name">{name}</h3>
      <p className="bk-follows">
        <span className="bk-k">Follows</span> {follows}
      </p>
      <p className="bk-risk-line">
        <span className="bk-k">What can go wrong:</span> <Disclosure id={risk} as="span" />
      </p>
    </div>
  );
}

/** One link of the units chain. */
function ChainLink({ tag, name, body, kind }: { tag: string; name: string; body: string; kind?: "own" | "not" }) {
  return (
    <li className={`mk-link ${kind ? `mk-link-${kind}` : ""}`}>
      <span className="mk-link-tag">{tag}</span>
      <span className="mk-link-name">{name}</span>
      <span className="mk-link-body">{body}</span>
    </li>
  );
}

const BASKETS: readonly (Omit<BasketStory, "risk" | "noScriptHead"> & { riskId: DisclosureId })[] = [
  {
    key: "usgo",
    name: "US stocks, gold and crude oil basket",
    follows: "US stocks, gold and crude oil",
    art: <UsgoTabArt />,
    riskId: "risk-usgo-v1",
    story: story({
      id: "basket-us",
      title: "Inside the US stocks, gold and crude oil basket",
      note: (
        <div className="mk-example">
          <ExampleTag className="h-7 shrink-0 text-body-lg" />
          <Disclosure id="basket-example-v1" as="p" className="text-body-lg text-muted-foreground" />
        </div>
      ),
      scenes: USGO_SCENES,
      facts: [
        ["You own", "Units of the basket, not the shares, gold or oil"],
        ["Priced in", "US dollars, once a day"],
        [
          "Taking money out",
          <>
            Only after it matures: redeem to your wallet, then withdraw to your own verified bank account.{" "}
            <Disclosure id="no-shortcut-v1" as="span" />
          </>,
        ],
      ],
    }),
    // The chain from what you own to what you don't: one row on a desktop, a column on a phone.
    chain: (
      <ol className="mk-chain" aria-label="How your units follow the markets">
        <ChainLink kind="own" tag="You own" name="Units of this basket" body="What you buy with your rupees, and what you hold." />
        <ChainLink tag="Which follow, through" name="Derivative contracts" body="Agreements whose value follows a price." />
        <ChainLink kind="not" tag="You don’t own" name="The shares, gold or oil" body="This basket follows their prices. You don’t own them directly." />
      </ol>
    ),
  },
  {
    key: "debtarb",
    name: "Debt and arbitrage basket",
    follows: "Debt funds and arbitrage funds",
    art: <DebtArbTabArt />,
    riskId: "risk-debtarb-v1",
    story: story({
      id: "basket-da",
      title: "Inside the debt and arbitrage basket",
      scenes: DEBTARB_SCENES,
      facts: [
        ["You own", "Units of the basket"],
        ["Priced in", NOT_YET],
        ["Taking money out", factsOr([FACTS.basket2Maturity, FACTS.basket2EarlyExit], NOT_YET)],
      ],
    }),
    // Only what the site already says: the basket holds these funds (hero), and a unit isn't a share in a fund
    // (hold-units-cell-v1).
    chain: (
      <ol className="mk-chain" aria-label="How your units follow the funds">
        <ChainLink kind="own" tag="You own" name="Units of this basket" body="What you buy with your rupees, and what you hold." />
        <ChainLink tag="Which hold" name="Debt funds and arbitrage funds" body="The basket holds these funds, so its value moves with theirs." />
        <ChainLink kind="not" tag="You don’t own" name="The funds themselves" body="A unit isn’t a share in a fund." />
      </ol>
    ),
  },
];

export function Basket() {
  return (
    <section id="basket" aria-labelledby="basket-title" className="bk">
      {/* Without JS: no tabs; both baskets stack, each under its own heading (the hidden panel and chain show). The
          [hidden] override sits in @layer base to beat Tailwind's preflight, as in ui/tabs.tsx. */}
      <noscript
        dangerouslySetInnerHTML={{
          __html:
            "<style>.bk-tabs{display:none}.bk-nojs{display:block}.bk .mk-inside-title{display:none}@layer base{[data-bk-panel][hidden],[data-bk-chain][hidden]{display:block!important}}[data-bk-panel]+[data-bk-panel]{margin-top:24px}[data-bk-chain]+[data-bk-chain]{margin-top:24px}</style>",
        }}
      />
      <div className="container-page">
        <h2 id="basket-title" tabIndex={-1} className="type-title">
          What you’re buying
        </h2>
        <p className="mt-4 max-w-[60ch] text-body-xl text-muted-foreground">
          Paraa has two baskets. They hold different things, so they rise and fall for different reasons. Both can lose
          money.
        </p>
      </div>
      <BasketSwitch
        baskets={BASKETS.map(({ riskId, ...b }) => ({
          ...b,
          risk: <Disclosure id={riskId} as="span" />,
          noScriptHead: <NoScriptHead name={b.name} follows={b.follows} risk={riskId} />,
        }))}
        note={
          <div className="container-page">
            <Disclosure id="not-advice-v1" as="p" className="bk-note" />
          </div>
        }
        unitsExtra={<ScenePicker />}
        unitsHead={
          <div className="mk-units-head">
            <p className="mk-eyebrow">What you own</p>
            <LiquidType>
              <h3 className="mk-units-title">
                You hold units, <span className="mk-units-soft">not the assets.</span>
              </h3>
            </LiquidType>
          </div>
        }
      />
    </section>
  );
}
