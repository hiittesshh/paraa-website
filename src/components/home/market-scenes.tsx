"use client";

// Gold and crude oil as creative motion scenes (owner, 14 Nov 2026: "each should be something creative ... implement
// all, will select one of them"). Four for each, switchable with the review bar (ScenePicker) and kept in the URL
// (?gold=, ?oil=). SVG drawn in the brand's ink and gold; motion is CSS (market-scenes.css), transform and opacity
// only, still under reduced motion. Decorative: each market's own text says what it is.
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { PumpjackScene, VaultScene } from "./scene-hero";
import "./market-scenes.css";
import "./scene-hero.css";

export const GOLD_SCENES = [
  { id: "brick", label: "Gold brick" },
  { id: "vault", label: "Vault door" },
  { id: "pour", label: "Molten pour" },
  { id: "coins", label: "Coin rain" },
  { id: "ingot", label: "Floating ingot" },
] as const;
export const OIL_SCENES = [
  { id: "barrels", label: "Barrels" },
  { id: "pumpjack", label: "Pumpjack" },
  { id: "splash", label: "Oil splash" },
  { id: "pipeline", label: "Pipeline" },
  { id: "rig", label: "Offshore rig" },
] as const;

// ── The choice: in the URL, shared by every scene on the page ──
const EVENT = "paraa-scene";
const subscribe = (cb: () => void) => {
  addEventListener(EVENT, cb);
  return () => removeEventListener(EVENT, cb);
};
const read = (key: "gold" | "oil", fallback: string) => () =>
  new URLSearchParams(location.search).get(key) ?? fallback;
function useChoice(key: "gold" | "oil", fallback: string) {
  return useSyncExternalStore(subscribe, read(key, fallback), () => fallback);
}
function choose(key: "gold" | "oil", id: string) {
  const url = new URL(location.href);
  url.searchParams.set(key, id);
  history.replaceState(history.state, "", url);
  dispatchEvent(new Event(EVENT));
}

function Frame({
  children,
  className,
}: {
  children: React.ReactNode;
  className: string;
}) {
  return (
    <div className={`ms ${className}`} aria-hidden>
      <svg
        viewBox="0 0 600 600"
        preserveAspectRatio="xMidYMid meet"
        className="ms-svg"
      >
        {children}
      </svg>
    </div>
  );
}

const sparkle = (x: number, y: number, s = 10) =>
  `M${x} ${y - s}L${x + s * 0.18} ${y - s * 0.18}L${x + s} ${y}L${x + s * 0.18} ${y + s * 0.18}L${x} ${y + s}L${x - s * 0.18} ${y + s * 0.18}L${x - s} ${y}L${x - s * 0.18} ${y - s * 0.18}Z`;

function GoldDefs({ u }: { u: string }) {
  return (
    <defs>
      <linearGradient id={`g-front-${u}`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="var(--p-gold-2)" />
        <stop offset=".3" stopColor="var(--p-gold)" />
        <stop offset=".75" stopColor="var(--p-gold-line)" />
        <stop offset="1" stopColor="var(--p-art-gold-5)" />
      </linearGradient>
      <radialGradient id={`g-glow-${u}`}>
        <stop offset="0" stopColor="var(--p-gold-2)" stopOpacity=".55" />
        <stop offset="1" stopColor="var(--p-gold-2)" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`g-steel-${u}`} x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="var(--p-hairline)" />
        <stop offset=".45" stopColor="var(--p-art-green-3)" />
        <stop offset="1" stopColor="var(--p-art-green-1)" />
      </linearGradient>
      <radialGradient id={`g-coin-${u}`} cx="38%" cy="32%" r="75%">
        <stop offset="0" stopColor="var(--p-gold-2)" />
        <stop offset=".45" stopColor="var(--p-gold)" />
        <stop offset="1" stopColor="var(--p-art-gold-4)" />
      </radialGradient>
      <linearGradient id={`g-molten-${u}`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="var(--p-gold-2)" />
        <stop offset=".4" stopColor="var(--p-gold)" />
        <stop offset="1" stopColor="var(--p-gold-line)" />
      </linearGradient>
    </defs>
  );
}

// ── Simple (owner, 14 Nov 2026: "make gold and crude oil simplistic: barrels for crude oil, a gold brick for gold, just
// animate them simply"; 23 Nov 2026: flat, front-on, no 3D). The defaults. ──
// A front-on pyramid of trapezoid ingots (3, 2, 1), a light sweeping across the whole stack.
const INGOT_W = 150;
const INGOT_H = 58;
const INGOTS: { x: number; y: number }[] = [
  { x: 65, y: 440 },
  { x: 225, y: 440 },
  { x: 385, y: 440 },
  { x: 145, y: 372 },
  { x: 305, y: 372 },
  { x: 225, y: 304 },
];
const INGOT_BODY = `M14 0H${INGOT_W - 14}L${INGOT_W} ${INGOT_H}H0Z`;

function SimpleGold({ u }: { u: string }) {
  return (
    <Frame className="ms-simple">
      <defs>
        <linearGradient id={`sg-front-${u}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--p-gold-2)" />
          <stop offset=".25" stopColor="var(--p-gold)" />
          <stop offset=".7" stopColor="var(--p-gold-line)" />
          <stop offset="1" stopColor="var(--p-art-gold-4)" />
        </linearGradient>
        <radialGradient id={`sg-glow-${u}`}>
          <stop offset="0" stopColor="var(--p-gold)" stopOpacity=".34" />
          <stop offset="1" stopColor="var(--p-gold)" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`sg-clip-${u}`}>
          {INGOTS.map((g, i) => (
            <path key={i} d={INGOT_BODY} transform={`translate(${g.x} ${g.y})`} />
          ))}
        </clipPath>
      </defs>
      <circle cx="300" cy="400" r="240" fill={`url(#sg-glow-${u})`} />
      <rect className="ms-s-shadow" x="50" y="506" width="500" height="12" rx="6" fill="var(--p-shade)" opacity=".5" />
      <g className="ms-s-ride">
        {INGOTS.map((g, i) => (
          <g key={i} transform={`translate(${g.x} ${g.y})`}>
            <path d={INGOT_BODY} fill={`url(#sg-front-${u})`} />
            {/* the bright bevel along the top edge and the dark line at the foot */}
            <path d={`M14 0H${INGOT_W - 14}L${INGOT_W - 11} 9H11Z`} fill="var(--p-gold-2)" opacity=".8" />
            <path d={`M1 ${INGOT_H - 1}H${INGOT_W - 1}`} stroke="var(--p-art-gold-5)" strokeWidth="2" opacity=".6" />
            <text x={INGOT_W / 2} y="38" textAnchor="middle" fontSize="13" fontWeight="600" letterSpacing="3" fill="var(--p-art-gold-4)" fillOpacity=".7">
              999.9
            </text>
          </g>
        ))}
        <g clipPath={`url(#sg-clip-${u})`}>
          <rect className="ms-sweep" x="20" y="290" width="70" height="230" fill="var(--p-white)" opacity=".4" transform="skewX(-20)" />
        </g>
        <path className="ms-spark" d={sparkle(500, 400, 15)} fill="var(--p-white)" />
      </g>
    </Frame>
  );
}

/** A steel drum, flat and front-on: a rounded body, straight raised hoops, a lid cap with a bung. */
function SimpleBarrel({
  x,
  y,
  s = 1,
  u,
  k,
}: {
  x: number;
  y: number;
  s?: number;
  u: string;
  k: number;
}) {
  const W = 128;
  const H = 172;
  const hoop = (t: number) => {
    const yy = H * t;
    return (
      <g key={t}>
        <rect x="0" y={yy} width={W} height="9" fill={`url(#sb-hoop-${u})`} />
        <rect x="0" y={yy} width={W} height="1.5" fill="var(--p-gold-2)" opacity=".8" />
      </g>
    );
  };
  return (
    <g className="ms-s-barrel" style={{ animationDelay: `${k * 0.6}s` }}>
      <g transform={`translate(${x - (W * s) / 2} ${y}) scale(${s})`}>
        <rect x="0" y="0" width={W} height={H} rx="10" fill={`url(#sb-body-${u})`} />
        {hoop(0.3)}
        {hoop(0.68)}
        {/* the lid cap and the bung */}
        <rect x="0" y="0" width={W} height="16" rx="8" fill={`url(#sb-rim-${u})`} />
        <rect x="12" y="5" width={W - 24} height="4" rx="2" fill="var(--p-darkest)" opacity=".7" />
        <rect x={W * 0.64} y="4" width="16" height="7" rx="3.5" fill="var(--p-darkest)" stroke="var(--p-gold)" strokeOpacity=".7" />
        {/* the foot */}
        <rect x="0" y={H - 8} width={W} height="8" rx="4" fill="var(--p-shade)" opacity=".5" />
        {k === 2 && (
          <>
            {/* a thin line of oil running down from the lid */}
            <path
              className="ms-s-drip"
              d={`M${W * 0.78} 18C${W * 0.79} ${H * 0.35} ${W * 0.76} ${H * 0.6} ${W * 0.78} ${H - 8}`}
              fill="none"
              stroke="var(--p-shade)"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              className="ms-s-drip"
              d={`M${W * 0.78 + 1} 20C${W * 0.79 + 1} ${H * 0.35} ${W * 0.76 + 1} ${H * 0.6} ${W * 0.78 + 1} ${H - 8}`}
              fill="none"
              stroke="var(--p-gold)"
              strokeOpacity=".5"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </>
        )}
      </g>
    </g>
  );
}

function SimpleOil({ u }: { u: string }) {
  return (
    <Frame className="ms-simple">
      <defs>
        <linearGradient id={`sb-body-${u}`} x1="0" x2="1">
          <stop offset="0" stopColor="var(--p-darkest)" />
          <stop offset=".18" stopColor="var(--p-art-green-1)" />
          <stop offset=".3" stopColor="var(--p-mid-2)" />
          <stop offset=".42" stopColor="var(--p-art-green-1)" />
          <stop offset=".75" stopColor="var(--p-darkest)" />
          <stop offset=".9" stopColor="var(--p-art-green-1)" />
          <stop offset="1" stopColor="var(--p-darkest)" />
        </linearGradient>
        <linearGradient id={`sb-hoop-${u}`} x1="0" x2="1">
          <stop offset="0" stopColor="var(--p-art-gold-4)" />
          <stop offset=".3" stopColor="var(--p-gold-2)" />
          <stop offset=".5" stopColor="var(--p-gold)" />
          <stop offset="1" stopColor="var(--p-art-gold-5)" />
        </linearGradient>
        <linearGradient id={`sb-rim-${u}`} x1="0" x2="1">
          <stop offset="0" stopColor="var(--p-art-green-2)" />
          <stop offset=".35" stopColor="var(--p-hairline)" />
          <stop offset="1" stopColor="var(--p-art-green-1)" />
        </linearGradient>
        <radialGradient id={`sb-glow-${u}`}>
          <stop offset="0" stopColor="var(--p-gold)" stopOpacity=".24" />
          <stop offset="1" stopColor="var(--p-gold)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`sb-pool-${u}`} cx="45%" cy="40%" r="70%">
          <stop offset="0" stopColor="var(--p-art-green-1)" />
          <stop offset=".6" stopColor="var(--p-darkest)" />
          <stop offset="1" stopColor="var(--p-shade)" />
        </radialGradient>
      </defs>
      <circle cx="300" cy="400" r="240" fill={`url(#sb-glow-${u})`} />
      <ellipse
        cx="300"
        cy="540"
        rx="250"
        ry="16"
        fill="var(--p-shade)"
        opacity=".55"
      />
      <g className="ms-s-ride">
        {/* back barrel first, then the two in front */}
        <SimpleBarrel x={300} y={348} s={0.9} u={u} k={1} />
        <SimpleBarrel x={196} y={372} u={u} k={0} />
        <SimpleBarrel x={404} y={372} u={u} k={2} />
      </g>
      {/* the puddle under the drip */}
      <ellipse
        className="ms-s-pool"
        cx="440"
        cy="548"
        rx="44"
        ry="7"
        fill={`url(#sb-pool-${u})`}
      />
      <ellipse
        className="ms-s-pool"
        cx="440"
        cy="547"
        rx="38"
        ry="5"
        fill="none"
        stroke="var(--p-gold)"
        strokeOpacity=".35"
      />
    </Frame>
  );
}

// ── Gold 2: the molten pour ──
function Pour({ u }: { u: string }) {
  return (
    <Frame className="ms-pour">
      <GoldDefs u={u} />
      <ellipse cx="300" cy="470" rx="220" ry="26" fill="var(--p-shade)" opacity=".5" />
      <circle
        className="ms-pour-glow"
        cx="300"
        cy="360"
        r="180"
        fill={`url(#g-glow-${u})`}
      />
      {/* the crucible, tipping */}
      <g className="ms-pour-crucible">
        <path
          d="M210 70H330L318 170H222Z"
          fill={`url(#g-steel-${u})`}
          stroke="var(--p-shade)"
          strokeWidth="3"
        />
        <path d="M216 80H324" stroke="var(--p-gold)" strokeWidth="6" opacity=".9" />
        <path
          d="M330 72L352 90"
          stroke="var(--p-hairline)"
          strokeWidth="8"
          strokeLinecap="round"
        />
      </g>
      {/* the stream */}
      <rect
        className="ms-pour-stream"
        x="344"
        y="96"
        width="14"
        height="300"
        rx="7"
        fill={`url(#g-molten-${u})`}
      />
      {/* the mould and the bar filling it */}
      <path
        d="M180 470H420L400 400H200Z"
        fill="var(--p-darkest)"
        stroke="var(--p-art-green-2)"
        strokeWidth="3"
      />
      <g className="ms-pour-fill">
        <path d="M196 466H404L388 412H212Z" fill={`url(#g-molten-${u})`} />
      </g>
      <g className="ms-pour-cool">
        <path d="M196 466H404L388 412H212Z" fill={`url(#g-front-${u})`} />
        <path d="M214 414H386" stroke="var(--p-gold-2)" strokeWidth="2" />
      </g>
      <path className="ms-spark" d={sparkle(372, 420, 16)} fill="var(--p-white)" />
    </Frame>
  );
}

// ── Gold 3: the coin rain ──
function Coins({ u }: { u: string }) {
  const falling = [
    { x: 110, d: 0, s: 0.55 },
    { x: 470, d: 1.1, s: 0.5 },
    { x: 200, d: 2.2, s: 0.4 },
    { x: 400, d: 0.6, s: 0.45 },
    { x: 520, d: 2.8, s: 0.35 },
    { x: 70, d: 1.8, s: 0.38 },
  ];
  return (
    <Frame className="ms-coins">
      <GoldDefs u={u} />
      <circle cx="300" cy="300" r="230" fill={`url(#g-glow-${u})`} />
      {falling.map((c, i) => (
        <g key={i} className="ms-fall" style={{ animationDelay: `${c.d}s` }}>
          <g transform={`translate(${c.x} 0) scale(${c.s})`}>
            <g className="ms-tumble" style={{ animationDelay: `${c.d}s` }}>
              <circle
                r="60"
                fill={`url(#g-coin-${u})`}
                stroke="var(--p-art-gold-4)"
                strokeWidth="4"
              />
              <circle
                r="46"
                fill="none"
                stroke="var(--p-gold-2)"
                strokeOpacity=".6"
                strokeWidth="3"
              />
            </g>
          </g>
        </g>
      ))}
      {/* the big coin, spinning */}
      <g transform="translate(300 300)">
        <g className="ms-spin">
          <circle r="130" fill="var(--p-art-gold-4)" transform="translate(6 6)" />
          <circle
            r="130"
            fill={`url(#g-coin-${u})`}
            stroke="var(--p-gold-line)"
            strokeWidth="6"
          />
          <circle
            r="104"
            fill="none"
            stroke="var(--p-gold-2)"
            strokeOpacity=".7"
            strokeWidth="4"
          />
          {Array.from({ length: 36 }, (_, i) => (
            <rect
              key={i}
              x="-2"
              y="-128"
              width="4"
              height="10"
              fill="var(--p-art-gold-4)"
              transform={`rotate(${i * 10})`}
            />
          ))}
          <text
            y="34"
            textAnchor="middle"
            fontSize="96"
            fontWeight="600"
            fill="var(--p-art-gold-4)"
            fillOpacity=".85"
          >
            Au
          </text>
        </g>
      </g>
      {[
        [160, 180],
        [450, 220],
        [420, 450],
        [180, 430],
      ].map(([x, y], i) => (
        <path
          key={i}
          className="ms-spark"
          style={{ animationDelay: `${i * 0.7}s` }}
          d={sparkle(x, y, 14)}
          fill="var(--p-white)"
        />
      ))}
    </Frame>
  );
}

// ── Gold 4: the floating ingot ──
function Ingot({ u }: { u: string }) {
  return (
    <Frame className="ms-ingot">
      <GoldDefs u={u} />
      <circle cx="300" cy="290" r="210" fill={`url(#g-glow-${u})`} />
      <ellipse
        className="ms-ingot-shadow"
        cx="300"
        cy="470"
        rx="150"
        ry="16"
        fill="var(--p-shade)"
        opacity=".55"
      />
      <g className="ms-ingot-float">
        <g transform="translate(150 250)">
          <path d="M0 110H300L260 0H40Z" fill={`url(#g-front-${u})`} />
          <path d="M40 0H260L254 12H46Z" fill="var(--p-gold-2)" opacity=".8" />
          <text
            x="150"
            y="70"
            textAnchor="middle"
            fontSize="30"
            fontWeight="600"
            letterSpacing="4"
            fill="var(--p-art-gold-4)"
            fillOpacity=".7"
          >
            FINE GOLD
          </text>
          <text
            x="150"
            y="98"
            textAnchor="middle"
            fontSize="20"
            fontWeight="600"
            letterSpacing="5"
            fill="var(--p-art-gold-4)"
            fillOpacity=".6"
          >
            999.9
          </text>
          <clipPath id={`g-ingot-clip-${u}`}>
            <path d="M0 110H300L260 0H40Z" />
          </clipPath>
          <g clipPath={`url(#g-ingot-clip-${u})`}>
            <rect
              className="ms-sweep"
              x="-120"
              y="-60"
              width="70"
              height="200"
              fill="var(--p-white)"
              opacity=".45"
              transform="skewX(-20)"
            />
          </g>
        </g>
      </g>
      <path className="ms-spark" d={sparkle(430, 214, 16)} fill="var(--p-white)" />
    </Frame>
  );
}

// ── Oil 2: the drop and the crown splash ──
function Splash({ u }: { u: string }) {
  const crown = [-1, -0.6, -0.25, 0.25, 0.6, 1];
  return (
    <Frame className="ms-splash">
      <defs>
        <radialGradient id={`o-drop-${u}`} cx="35%" cy="35%" r="75%">
          <stop offset="0" stopColor="var(--p-art-green-3)" />
          <stop offset=".45" stopColor="var(--p-shade)" />
          <stop offset="1" stopColor="var(--p-shade)" />
        </radialGradient>
        <radialGradient id={`o-pool-${u}`} cx="50%" cy="35%" r="65%">
          <stop offset="0" stopColor="var(--p-art-green-1)" />
          <stop offset=".6" stopColor="var(--p-darkest)" />
          <stop offset="1" stopColor="var(--p-shade)" />
        </radialGradient>
      </defs>
      <ellipse cx="300" cy="430" rx="250" ry="60" fill={`url(#o-pool-${u})`} />
      <ellipse
        cx="300"
        cy="420"
        rx="230"
        ry="44"
        fill="none"
        stroke="var(--p-gold)"
        strokeOpacity=".35"
        strokeWidth="2"
      />
      {[0, 1, 2].map((i) => (
        <ellipse
          key={i}
          className="ms-ring"
          style={{ animationDelay: `${i * 0.2}s` }}
          cx="300"
          cy="430"
          rx="70"
          ry="14"
          fill="none"
          stroke="var(--p-gold)"
          strokeWidth="2.5"
        />
      ))}
      {/* the crown */}
      <g className="ms-crown">
        {crown.map((k, i) => (
          <g key={i} transform={`translate(${300 + k * 70} 420)`}>
            <path
              d={`M-8 0Q${k * 14} -70 ${k * 26} -110L${k * 26 + 8} -106Q${k * 14 + 12} -66 8 0Z`}
              fill="var(--p-darkest)"
              stroke="var(--p-gold)"
              strokeOpacity=".55"
              strokeWidth="1.5"
            />
            <circle
              cx={k * 28}
              cy="-122"
              r="9"
              fill={`url(#o-drop-${u})`}
              stroke="var(--p-gold)"
              strokeOpacity=".5"
            />
          </g>
        ))}
      </g>
      {/* the drop */}
      <g className="ms-drop">
        <path
          d="M300 60C300 60 262 118 262 146C262 168 279 184 300 184C321 184 338 168 338 146C338 118 300 60 300 60Z"
          fill={`url(#o-drop-${u})`}
          stroke="var(--p-gold)"
          strokeOpacity=".6"
          strokeWidth="2"
        />
        <path
          d="M282 140C284 124 290 110 297 100"
          stroke="var(--p-white)"
          strokeOpacity=".6"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </Frame>
  );
}

// ── Oil 3: the pipeline ──
function Pipeline({ u }: { u: string }) {
  const route =
    "M-20 170H180Q220 170 220 210V330Q220 370 260 370H420Q460 370 460 410V620";
  const route2 = "M620 120H470Q430 120 430 160V250Q430 290 390 290H260";
  return (
    <Frame className="ms-pipe">
      <defs>
        <linearGradient id={`o-pipe-${u}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--p-mid-2)" />
          <stop offset=".5" stopColor="var(--p-art-green-1)" />
          <stop offset="1" stopColor="var(--p-darkest)" />
        </linearGradient>
      </defs>
      {[route, route2].map((d, i) => (
        <g key={i}>
          <path
            d={d}
            fill="none"
            stroke="var(--p-shade)"
            strokeWidth="46"
            strokeLinecap="round"
          />
          <path
            d={d}
            fill="none"
            stroke="var(--p-art-green-1)"
            strokeWidth="38"
            strokeLinecap="round"
          />
          <path
            d={d}
            fill="none"
            stroke="var(--p-mid-2)"
            strokeOpacity=".5"
            strokeWidth="4"
            strokeLinecap="round"
            transform="translate(0 -12)"
          />
          {/* oil pulses running through */}
          <path
            className="ms-flow"
            style={{ animationDelay: `${i * 0.7}s` }}
            d={d}
            fill="none"
            stroke="var(--p-gold)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray="40 220"
          />
        </g>
      ))}
      {/* flanges */}
      {[
        [120, 170],
        [220, 270],
        [340, 370],
        [530, 120],
        [430, 210],
      ].map(([x, y], i) => (
        <rect
          key={i}
          x={x - 6}
          y={y - 30}
          width="12"
          height="60"
          rx="3"
          fill="var(--p-art-green-3)"
          transform={i === 1 || i === 4 ? `rotate(90 ${x} ${y})` : undefined}
        />
      ))}
      {/* valves with turning wheels */}
      {[
        [300, 370],
        [470, 120],
      ].map(([x, y], i) => (
        <g key={i}>
          <rect
            x={x - 22}
            y={y - 34}
            width="44"
            height="68"
            rx="8"
            fill="var(--p-deep)"
            stroke="var(--p-gold)"
            strokeWidth="2"
          />
          <rect x={x - 4} y={y - 70} width="8" height="40" fill="var(--p-art-green-2)" />
          <g
            className="ms-valve"
            style={{ transformOrigin: `${x}px ${y - 74}px` }}
          >
            <ellipse
              cx={x}
              cy={y - 74}
              rx="30"
              ry="10"
              fill="none"
              stroke="var(--p-gold)"
              strokeWidth="5"
            />
            <path
              d={`M${x - 30} ${y - 74}H${x + 30}`}
              stroke="var(--p-gold)"
              strokeWidth="3"
            />
          </g>
        </g>
      ))}
      {/* a storage tank at the end */}
      <g>
        <rect
          x="130"
          y="250"
          width="140"
          height="80"
          fill={`url(#o-pipe-${u})`}
        />
        <rect
          x="124"
          y="240"
          width="152"
          height="14"
          rx="7"
          fill="var(--p-art-green-2)"
          stroke="var(--p-gold)"
          strokeOpacity=".7"
          strokeWidth="2"
        />
        <text
          x="200"
          y="300"
          textAnchor="middle"
          fontSize="16"
          fontWeight="600"
          letterSpacing="3"
          fill="var(--p-gold)"
          fillOpacity=".85"
        >
          CRUDE
        </text>
      </g>
    </Frame>
  );
}

// ── Oil 4: the offshore rig ──
function Rig({ u }: { u: string }) {
  return (
    <Frame className="ms-rig">
      <defs>
        <linearGradient id={`o-night-${u}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--p-darkest)" />
          <stop offset=".7" stopColor="var(--p-art-gold-5)" />
          <stop offset="1" stopColor="var(--p-art-gold-5)" />
        </linearGradient>
        <radialGradient id={`o-flare-${u}`}>
          <stop offset="0" stopColor="var(--p-gold-2)" />
          <stop offset=".4" stopColor="var(--p-gold)" />
          <stop offset="1" stopColor="var(--p-gold-line)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="600" height="400" fill={`url(#o-night-${u})`} />
      <circle cx="470" cy="120" r="34" fill="var(--p-white)" opacity=".14" />
      {/* the platform */}
      <g fill="var(--p-shade)">
        {[190, 250, 350, 410].map((x) => (
          <rect key={x} x={x} y="300" width="12" height="160" />
        ))}
        <path
          d="M190 330L262 380M262 330L190 380M350 330L422 380M422 330L350 380"
          stroke="var(--p-shade)"
          strokeWidth="5"
        />
        <rect x="160" y="270" width="290" height="34" />
        <rect x="180" y="226" width="120" height="44" />
        <rect x="330" y="240" width="90" height="30" />
        {/* the derrick */}
        <path
          d="M232 226L262 90L292 226Z"
          fill="none"
          stroke="var(--p-shade)"
          strokeWidth="6"
        />
        <path
          d="M240 190H284M246 160H278M252 130H272"
          stroke="var(--p-shade)"
          strokeWidth="4"
        />
        {/* the crane */}
        <path d="M400 240L470 170" stroke="var(--p-shade)" strokeWidth="6" />
        {/* the flare boom */}
        <path d="M450 280L530 210" stroke="var(--p-shade)" strokeWidth="6" />
      </g>
      <g className="ms-flare" style={{ transformOrigin: "532px 206px" }}>
        <ellipse
          cx="534"
          cy="186"
          rx="18"
          ry="34"
          fill={`url(#o-flare-${u})`}
        />
      </g>
      {[
        [262, 92],
        [470, 170],
        [200, 268],
        [420, 268],
      ].map(([x, y], i) => (
        <circle
          key={i}
          className="ms-blink"
          style={{ animationDelay: `${i * 0.5}s` }}
          cx={x}
          cy={y}
          r="4"
          fill="var(--p-gold)"
        />
      ))}
      {/* the sea, waves sliding */}
      <rect x="0" y="400" width="600" height="200" fill="var(--p-shade)" />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          className="ms-wave"
          style={{ animationDuration: `${7 + i * 3}s` }}
          d={`M-600 ${420 + i * 40}Q-525 ${410 + i * 40} -450 ${420 + i * 40}T-300 ${420 + i * 40}T-150 ${420 + i * 40}T0 ${420 + i * 40}T150 ${420 + i * 40}T300 ${420 + i * 40}T450 ${420 + i * 40}T600 ${420 + i * 40}`}
          fill="none"
          stroke="var(--p-gold)"
          strokeOpacity={0.35 - i * 0.08}
          strokeWidth="2"
        />
      ))}
    </Frame>
  );
}

export function GoldScene({ u }: { u: string }) {
  const choice = useChoice("gold", "brick");
  if (choice === "vault") return <VaultScene u={u} />;
  if (choice === "pour") return <Pour u={u} />;
  if (choice === "coins") return <Coins u={u} />;
  if (choice === "ingot") return <Ingot u={u} />;
  return <SimpleGold u={u} />;
}

export function OilScene({ u }: { u: string }) {
  const choice = useChoice("oil", "barrels");
  if (choice === "pumpjack") return <PumpjackScene u={u} />;
  if (choice === "splash") return <Splash u={u} />;
  if (choice === "pipeline") return <Pipeline u={u} />;
  if (choice === "rig") return <Rig u={u} />;
  return <SimpleOil u={u} />;
}

/** Review only: a small bar fixed to the bottom of the screen while "What you're buying" is on it. */
export function ScenePicker() {
  const gold = useChoice("gold", "brick");
  const oil = useChoice("oil", "barrels");
  const [show, setShow] = useState(false);
  useEffect(() => {
    // Live, the vault and the pumpjack are the scenes; the switcher shows only with ?scenes in the address.
    if (!new URLSearchParams(location.search).has("scenes")) return;
    const el = document.getElementById("basket");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShow(e.isIntersecting), {
      threshold: 0.05,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  if (!show) return null;
  const group = (
    key: "gold" | "oil",
    label: string,
    list: readonly { id: string; label: string }[],
    value: string,
  ) => (
    <div role="group" aria-label={`${label} scene`} className="ms-pick-group">
      <span className="ms-pick-label">{label}</span>
      {list.map((s, i) => (
        <button
          key={s.id}
          type="button"
          aria-pressed={value === s.id}
          onClick={() => choose(key, s.id)}
          className="ms-pick-btn"
        >
          <span className="ms-pick-n">{i + 1}</span>
          {s.label}
        </button>
      ))}
    </div>
  );
  return createPortal(
    <div className="ms-pick">
      {group("gold", "Gold", GOLD_SCENES, gold)}
      {group("oil", "Oil", OIL_SCENES, oil)}
    </div>,
    document.body,
  );
}
