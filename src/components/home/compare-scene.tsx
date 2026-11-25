"use client";

// "Where would your ₹1,00,000 sit?": the interactive stage (ported from docs/plans/img/compare-mock.html).
// The drawings are decorative (aria-hidden); each container is a real button whose visible name is its accessible
// name, the caption strip is real text, and a polite live region announces the pick. Nothing is picked at the start
// (R5) and every option's catch shows the same way (R8). Reduced motion: no timers, no falling coins, final state.
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Disclosure } from "@/components/ui/disclosure";
import { ExampleTag } from "@/components/ui/tag";
import type { FeeSchedule } from "@/lib/fees";
import { formatINR, dateLabel } from "@/lib/format";
import { SCENE_AMOUNT, optionCost, type CompareOptionId, type CompareSceneOption } from "@/lib/compare-scene";
import "./compare-scene.css";

const SLOT_LEFT: Record<CompareOptionId, string> = { fx: "20%", ix: "50%", pa: "80%" };
const SLOT_CLASS: Record<CompareOptionId, string> = { fx: "cmp-s0", ix: "cmp-s1", pa: "cmp-s2" };
const STACK = 8;
const EXAMPLE_AS_OF = "2026-11-19";

const noSubscribe = () => () => {};
/** False on the server and during hydration, true afterwards: the plain summary is for no-JS and screen readers only. */
function useHydrated() {
  return useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
}

/** How many coins chip off: enough to see, not to scale (₹500 is one, ₹2,483 is three). */
function chargeCoins(cost: number | null): number {
  if (cost === null || cost <= 0) return 0;
  return Math.min(3, Math.ceil(cost / 1000));
}

function costLine(id: CompareOptionId, cost: number | null): string {
  if (cost === null) return "Not shown";
  return `${formatINR(cost)} ${id === "pa" ? "in year one" : "a year"}`;
}

function Drawing({ id }: { id: CompareOptionId }) {
  if (id === "fx") {
    // A steel safe.
    return (
      <span className="cmp-shell cmp-safe">
        <span className="cmp-dial" />
        <span className="cmp-handle" />
        <span className="cmp-feet">
          <i />
          <i />
        </span>
      </span>
    );
  }
  if (id === "ix") {
    return (
      <span className="cmp-shell cmp-glass">
        <span className="cmp-shine" />
        <svg viewBox="0 0 100 60" preserveAspectRatio="none">
          <polyline points="2,44 18,36 32,41 46,22 58,30 72,16 86,24 98,10" />
        </svg>
      </span>
    );
  }
  return (
    <span className="cmp-shell cmp-basket">
      <span className="cmp-rim" />
      <span className="cmp-bars">
        <i />
        <i />
        <i />
      </span>
    </span>
  );
}

export function CompareScene({
  options,
  fees,
  example,
}: {
  options: readonly CompareSceneOption[];
  fees: FeeSchedule;
  example: boolean;
}) {
  const hydrated = useHydrated();
  const [sel, setSel] = useState<CompareOptionId | null>(null);
  const [charged, setCharged] = useState(false);
  const [cap, setCap] = useState<CompareOptionId | null>(null);
  const [pick, setPick] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const select = (id: CompareOptionId) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setSel(id);
    setPick((n) => n + 1);
    setCharged(reduced);
    setCap(reduced ? id : null);
    if (reduced) return;
    timers.current.push(setTimeout(() => setCap(id), 500), setTimeout(() => setCharged(true), 650));
  };

  const active = options.find((o) => o.id === sel) ?? null;
  const activeCost = active ? optionCost(active, fees) : null;
  const capOption = options.find((o) => o.id === cap) ?? null;
  const capCost = capOption ? optionCost(capOption, fees) : null;
  const gone = charged && active ? chargeCoins(activeCost) : 0;
  const amount = formatINR(SCENE_AMOUNT);
  const activeLeft = active ? SLOT_LEFT[active.id] : SLOT_LEFT.ix;

  return (
    <>
      <div className="cmp-board theme-deep bg-background text-foreground">
        <div className="cmp-stage" data-sel={sel ?? undefined}>
          <span aria-hidden className="cmp-hint">
            <svg viewBox="0 0 24 24">
              <path d="M12 3v12m0 0l-4-4m4 4l4-4" />
            </svg>
            Tap a container
          </span>
          <span aria-hidden className="cmp-floor" />

          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={sel === o.id}
              className={`cmp-slot ${SLOT_CLASS[o.id]}`}
              onClick={() => select(o.id)}
            >
              <span aria-hidden className="cmp-box" data-shake={o.shake}>
                <Drawing id={o.id} />
                <span className="cmp-mv">
                  {o.moves.map((m, i) => (
                    <i key={m} className={o.currency && i === o.moves.length - 1 ? "g" : undefined}>
                      {m}
                    </i>
                  ))}
                </span>
              </span>
              <span className="cmp-name">
                <b>{o.name}</b>
                <small>{o.sub}</small>
              </span>
            </button>
          ))}

          <div aria-hidden className="cmp-coins" style={{ left: sel ? SLOT_LEFT[sel] : undefined }}>
            <div className="cmp-stack">
              {Array.from({ length: STACK }, (_, k) => (
                <span key={k} className={k < gone ? "cmp-coin is-gone" : "cmp-coin"} />
              ))}
            </div>
            <span className="cmp-tag num">Your {amount}</span>
          </div>

          {charged && active && (
            <span aria-hidden key={`fall-${pick}`} className="cmp-fall" style={{ left: `calc(${activeLeft} - 1.7rem)` }}>
              {Array.from({ length: chargeCoins(activeCost) }, (_, k) => (
                <span key={k} className="cmp-coin" style={{ "--d": `${k * 140}ms`, marginLeft: `${k * 6}px` } as CSSProperties} />
              ))}
            </span>
          )}
          <span aria-hidden className={charged && active ? "cmp-charge num is-shown" : "cmp-charge num"} style={{ left: activeLeft }}>
            {active && (
              <>
                {activeCost === null ? "Not shown" : activeCost === 0 ? formatINR(0) : formatINR(-activeCost)}
                <small>{active.chargeNote}</small>
              </>
            )}
          </span>
          <span aria-hidden className="cmp-lock" style={{ left: activeLeft }}>
            <svg viewBox="0 0 24 24">
              <rect x="5" y="11" width="14" height="9" rx="2" />
              <path d="M8 11V7a4 4 0 018 0v4" />
            </svg>
            {active && <>Opens {active.open}</>}
          </span>
        </div>

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {active ? `Showing ${active.name}` : ""}
        </p>

        <div className="cmp-caption">
          {capOption ? (
            <>
              <div className="cmp-cap-top">
                <b>{capOption.name}</b>
                <span>
                  Costs <i className="num">{costLine(capOption.id, capCost)}</i>
                </span>
                <span>
                  Tax: <i>{capOption.tax}</i>
                </span>
                <span>
                  Opens: <i>{capOption.open}</i>
                </span>
              </div>
              <p className="cmp-catch">
                <span>The catch — </span>
                {capOption.catch}
              </p>
            </>
          ) : (
            <div className="cmp-cap-top">
              <b>Your {amount}, before anything happens to it.</b>
              <span>Pick a container to see its numbers.</span>
            </div>
          )}
          <div className="cmp-foot">
            <span>
              {example && (
                <>
                  <ExampleTag />
                  <Disclosure id="compare-example-v1" as="span" />
                  <span>As of {dateLabel(EXAMPLE_AS_OF)}</span>
                </>
              )}
            </span>
            <Disclosure id="compare-foot-v2" as="span" />
          </div>
        </div>
      </div>

      {/* The same three options as plain text: what you get with JavaScript off, and what a screen reader can read first. */}
      <dl className="cmp-summary" hidden={hydrated}>
        {options.map((o) => (
          <div key={o.id}>
            <dt>{o.name}</dt>
            <dd>
              Costs {costLine(o.id, optionCost(o, fees))} on {amount}. {o.chargeNote}.
            </dd>
            <dd>What can move it: {o.moves.join(", ")}.</dd>
            <dd>Opens {o.open}.</dd>
            <dd>Tax: {o.tax}.</dd>
            <dd>The catch — {o.catch}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
