"use client";

// From sign-up to withdrawal (spec §4.11), as a loop (owner, 13 Nov 2026: "the pulses ... too basic, refine that
// properly"). The road in runs along the top (your bank → Paraa wallet → basket units), turns down at maturity, and
// the road back runs along the bottom (Paraa wallet → your bank, in your name). A gold ₹ coin travels the route on
// one clock, easing into each step and resting there; a gold trail draws behind it; each step lights and lifts as the
// coin arrives. Below 1024 the steps are one column and the route runs down it.
//
// One journey (plan: docs/plans/rupee-journey-waterfall.md §2). With `onSelect`, every step (and the "Matures" turn)
// is a button. Picking one sends the coin along the route to it and parks it there; "Play the journey" sets it going
// again. The coin never changes the details by itself (WCAG 2.2.2): only the visitor's pick does. `meter` sits on the
// road back, in the empty middle of the loop (desktop); `detail` renders under the picked step when `detailInline`
// (the one-column layout), otherwise the caller places it.
//
// The list is the content (a semantic <ol>, server-rendered, readable with JS off); the route, coin, trail and the
// meter are decorative. The route is measured from the step icons' centres (they never translate, only scale about the
// centre), so it follows the layout at any width and runs through the middle of every node. It runs only on screen,
// pauses on a hidden tab and by its control (WCAG 2.2.2), and under reduced motion shows the whole route drawn, every
// step lit, with no coin.
import { Landmark, Layers, Pause, Play, ScanFace, Wallet, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { JourneyStepId } from "@/lib/journey";
import { cn } from "@/lib/utils";
import "./money-loop.css";

type LoopId = Exclude<JourneyStepId, "matures">;
type Step = { id: LoopId; node: string; how: ReactNode; icon: LucideIcon };

// The journey in the order it happens, in plain words (merged with the old step cards, Nov 2026).
const STEPS: readonly Step[] = [
  {
    id: "verify",
    node: "Verify your identity",
    how: (
      <>
        <abbr title="know-your-customer checks">KYC</abbr> (know-your-customer checks) in the Paraa app: PAN, Aadhaar
        through DigiLocker and a face scan.
      </>
    ),
    icon: ScanFace,
  },
  { id: "add", node: "Add money", how: "Pay in rupees by UPI or bank transfer. We verify the payment before you can invest it.", icon: Wallet },
  { id: "invest", node: "Invest", how: "Your money buys units of the basket you choose, at the next price.", icon: Layers },
  { id: "redeem", node: "Redeem", how: "When your investment matures, redeem it back to your wallet.", icon: Wallet },
  { id: "withdraw", node: "Withdraw", how: "Withdraw in rupees to a verified bank account in your name.", icon: Landmark },
];

// The clock (ms): rest at the start, then for each leg a move and a rest at its step, then a hold with the whole
// route lit, then the trail fades and it starts again.
const START = 450;
const MOVE = 950;
const REST = 420;
const HOLD = 1100;
const FADE = 500;
const LEGS = STEPS.length - 1;
const CYCLE = START + LEGS * (MOVE + REST) + HOLD + FADE;
const TURN_LEG = 2; // invest → redeem: the leg that turns at maturity

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Frame = { leg: number; along: number; at: number; fade: number };

/** Where the coin is at time t: which leg, how far along it (0–1), the last step reached, and the fade (0–1). */
function frameAt(t: number): Frame {
  if (t < START) return { leg: 0, along: 0, at: 0, fade: 0 };
  let r = t - START;
  for (let k = 0; k < LEGS; k++) {
    if (r < MOVE) return { leg: k, along: ease(r / MOVE), at: k, fade: 0 };
    r -= MOVE;
    if (r < REST) return { leg: k, along: 1, at: k + 1, fade: 0 };
    r -= REST;
  }
  if (r < HOLD) return { leg: LEGS - 1, along: 1, at: LEGS, fade: 0 };
  return { leg: LEGS - 1, along: 1, at: LEGS, fade: Math.min(1, (r - HOLD) / FADE) };
}

/** The clock time at which the loop rests at a stop, so "Play" picks up from where the coin was parked. */
function clockAt(id: JourneyStepId): number {
  if (id === "matures") return START + TURN_LEG * (MOVE + REST) + MOVE / 2;
  const k = STEPS.findIndex((s) => s.id === id);
  return k <= 0 ? 0 : START + (k - 1) * (MOVE + REST) + MOVE;
}

type LoopApi = { goTo: (id: JourneyStepId) => void; resume: () => void; kick: () => void };

export function MoneyLoop({
  className,
  selected = null,
  onSelect,
  controls,
  meter,
  detail,
  detailInline = false,
}: {
  className?: string;
  /** The step whose details are open; null for the plain loop. */
  selected?: JourneyStepId | null;
  /** Makes every step a button. */
  onSelect?: (id: JourneyStepId) => void;
  /** The id of the element the step buttons control (the details panel). */
  controls?: string;
  /** Sits on the road back, in the middle of the loop (from 1024). */
  meter?: ReactNode;
  /** The details of the selected step, rendered under it when `detailInline`. */
  detail?: ReactNode;
  detailInline?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const clockRef = useRef(0); // ms into the cycle; kept across pause and play
  const pausedRef = useRef(false);
  const api = useRef<LoopApi | null>(null);
  const [moving, setMoving] = useState(false);
  const [paused, setPaused] = useState(false);
  const selectable = typeof onSelect === "function";

  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMoving(!q.matches);
    sync();
    q.addEventListener("change", sync);
    return () => q.removeEventListener("change", sync);
  }, []);

  // The route, rebuilt from the step icons whenever the layout changes; the coin's clock and travel.
  useEffect(() => {
    const el = root.current;
    const s = svg.current;
    if (!el || !s) return;
    const track = s.querySelector<SVGPathElement>("[data-track]")!;
    const trails = [...s.querySelectorAll<SVGPathElement>("[data-trail]")];
    const coin = s.querySelector<SVGGElement>("[data-coin]")!;
    const steps = [...el.querySelectorAll<HTMLElement>(".ml-step")];
    const turns = [...el.querySelectorAll<HTMLElement>("[data-turn]")];
    const measure = document.createElementNS("http://www.w3.org/2000/svg", "path");
    s.appendChild(measure);
    measure.setAttribute("visibility", "hidden");

    let total = 0;
    let cum: number[] = [];
    let lens: number[] = [];
    let turnL = 0;

    const build = () => {
      const box = el.getBoundingClientRect();
      s.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      const p = steps.map((st) => {
        const r = st.querySelector(".ml-dot")!.getBoundingClientRect();
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
      });
      const wide = el.dataset.layout === "loop" && getComputedStyle(el).getPropertyValue("--ml-wide").trim() === "1";
      const R = Math.max(70, (p[3].y - p[2].y) * 0.8);
      const segs = p.slice(0, -1).map((a, k) => {
        const b = p[k + 1];
        if (wide && k === TURN_LEG) return `M ${a.x} ${a.y} C ${a.x + R} ${a.y} ${b.x + R} ${b.y} ${b.x} ${b.y}`;
        return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
      });
      lens = segs.map((d) => {
        measure.setAttribute("d", d);
        return measure.getTotalLength();
      });
      cum = lens.reduce<number[]>((acc, l, k) => [...acc, acc[k] + l], [0]);
      total = cum[cum.length - 1];
      // Where maturity sits on the route: halfway round the curve on the loop; in one column, at the diamond, which
      // moves down when details open under Invest.
      const mark = el.querySelector<HTMLElement>(".ml-mature-mark");
      const mr = !wide && mark ? mark.getBoundingClientRect() : null;
      if (mr && mr.height > 0) {
        const my = mr.top - box.top + mr.height / 2;
        const t = Math.min(1, Math.max(0, (my - p[TURN_LEG].y) / Math.max(1, p[TURN_LEG + 1].y - p[TURN_LEG].y)));
        turnL = cum[TURN_LEG] + lens[TURN_LEG] * t;
      } else {
        turnL = cum[TURN_LEG] + lens[TURN_LEG] / 2;
      }
      const d = segs.map((x, k) => (k === 0 ? x : x.replace(/^M [^A-Z]+/, ""))).join(" ");
      [track, ...trails].forEach((path) => path.setAttribute("d", d));
      // The meter rides the road back, halfway between Withdraw (bottom left) and Redeem (bottom right).
      el.style.setProperty("--ml-meter-x", `${(p[3].x + p[4].x) / 2}px`);
      el.style.setProperty("--ml-meter-y", `${p[3].y}px`);
    };

    const lengthFor = (id: JourneyStepId) =>
      id === "matures" ? turnL : cum[STEPS.findIndex((st) => st.id === id)];

    let currentL = 0;
    let parked: JourneyStepId | null = null;

    /** Draw the route up to L: the trail, the coin, and which steps it has reached. */
    const paintL = (L: number, { coin: showCoin, fade = 0, lit }: { coin: boolean; fade?: number; lit?: "all" }) => {
      currentL = L;
      trails.forEach((t) => {
        t.style.strokeDasharray = `${L} ${total + 1}`;
        t.style.opacity = String(1 - fade);
      });
      const pt = track.getPointAtLength(L);
      coin.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
      coin.style.opacity = String(showCoin && fade === 0 ? 1 : 0);
      let at = 0;
      for (let k = 0; k < cum.length; k++) if (cum[k] <= L + 0.5) at = k;
      const on = fade < 0.5;
      steps.forEach((st, k) => {
        st.toggleAttribute("data-reached", on && (lit === "all" || k <= at));
        st.toggleAttribute("data-current", on && k === at && lit !== "all");
      });
      turns.forEach((t) => t.toggleAttribute("data-reached", on && (lit === "all" || L >= turnL - 0.5)));
    };

    const paintFrame = (f: Frame) => {
      const L = cum[f.leg] + lens[f.leg] * f.along;
      // The coin shows while it travels; it sinks into the step while resting there, and fades with the trail.
      const travelling = f.along > 0 && f.along < 1;
      paintL(L, { coin: travelling || (f.at === 0 && f.along === 0), fade: f.fade });
    };

    /** Parked: the coin sinks into the stop; the lit node (or the gold "Matures" pill) marks where it is. */
    const paintParked = (id: JourneyStepId) => paintL(lengthFor(id), { coin: false });

    let raf = 0;
    let travel = 0;
    let last = 0;
    let visible = false;
    const still = !moving;
    const running = () => moving && !pausedRef.current && parked === null && visible && !document.hidden;
    const tick = (now: number) => {
      raf = 0;
      if (last) clockRef.current = (clockRef.current + Math.min(64, now - last)) % CYCLE;
      last = now;
      paintFrame(frameAt(clockRef.current));
      if (running()) raf = requestAnimationFrame(tick);
      else last = 0;
    };
    const kick = () => {
      if (!raf && running()) raf = requestAnimationFrame(tick);
    };

    const paintStill = () => {
      // Reduced motion: the whole route drawn, every step lit, no coin.
      paintL(total, { coin: false, lit: "all" });
    };

    api.current = {
      goTo(id) {
        parked = id;
        if (raf) cancelAnimationFrame(raf);
        if (travel) cancelAnimationFrame(travel);
        raf = 0;
        last = 0;
        build(); // a pick can open details in one column, which moves every stop below it
        if (still) return paintStill();
        const from = currentL;
        const to = lengthFor(id);
        const dur = Math.min(1100, Math.max(320, (Math.abs(to - from) / Math.max(1, total)) * 1800));
        let t0 = 0;
        const step = (now: number) => {
          if (!t0) t0 = now;
          const t = Math.min(1, (now - t0) / dur);
          if (t < 1) {
            paintL(from + (to - from) * ease(t), { coin: true });
            travel = requestAnimationFrame(step);
          } else {
            travel = 0;
            paintParked(id);
          }
        };
        travel = requestAnimationFrame(step);
      },
      resume() {
        if (parked) clockRef.current = clockAt(parked);
        parked = null;
        kick();
      },
      kick,
    };

    build();
    const ro = new ResizeObserver(() => {
      build();
      if (still) paintStill();
      else if (parked) paintParked(parked);
      else paintFrame(frameAt(clockRef.current));
    });
    ro.observe(el);

    if (still) paintStill();
    else paintFrame(frameAt(clockRef.current));

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      kick();
    });
    io.observe(el);
    const vis = () => kick();
    document.addEventListener("visibilitychange", vis);
    return () => {
      api.current = null;
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", vis);
      if (raf) cancelAnimationFrame(raf);
      if (travel) cancelAnimationFrame(travel);
      measure.remove();
    };
  }, [moving]);

  // A new pick sends the coin there and parks it (the loop stops while parked). The first render is the default,
  // not a pick, so the loop keeps playing until the visitor chooses.
  const firstPick = useRef(true);
  useEffect(() => {
    if (firstPick.current) {
      firstPick.current = false;
      return;
    }
    if (selected) api.current?.goTo(selected);
  }, [selected]);

  const togglePlay = () => {
    const next = !pausedRef.current;
    pausedRef.current = next;
    setPaused(next);
    if (!next) api.current?.resume();
  };

  // The visitor's pick also stops the loop, so the button offers "Play the journey" to set it going again.
  const pick = (id: JourneyStepId) => {
    pausedRef.current = true;
    setPaused(true);
    onSelect?.(id);
  };
  const inline = (id: JourneyStepId) =>
    detailInline && selected === id && detail ? <div className="ml-detail">{detail}</div> : null;

  return (
    <div className={cn("ml", className)}>
      <div ref={root} className="ml-stage" data-layout="loop" data-selectable={selectable || undefined}>
        <svg ref={svg} className="ml-route" aria-hidden>
          <defs>
            <filter id="ml-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
            <radialGradient id="ml-halo">
              <stop offset="0" className="ml-halo-stop" stopOpacity=".55" />
              <stop offset="1" className="ml-halo-stop" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path data-track className="ml-track" />
          <path data-trail className="ml-trail-glow" filter="url(#ml-glow)" />
          <path data-trail className="ml-trail" />
          <g data-coin className="ml-coin">
            <circle r="26" fill="url(#ml-halo)" />
            <circle r="12" className="ml-coin-face" />
            <text y="4.5" textAnchor="middle" className="ml-coin-mark">
              ₹
            </text>
          </g>
        </svg>

        <ol aria-label="From sign-up to withdrawal" className="ml-list">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            const isSelected = selected === step.id;
            return [
              <li key={step.id} className="ml-step" data-i={i} data-selected={(selectable && isSelected) || undefined}>
                {selectable ? (
                  <button
                    type="button"
                    className="ml-dot"
                    aria-pressed={isSelected}
                    aria-controls={controls}
                    onClick={() => pick(step.id)}
                  >
                    <Icon strokeWidth={1.75} aria-hidden />
                    <span className="sr-only">Show the details of step {i + 1}, {step.node}</span>
                  </button>
                ) : (
                  <span className="ml-dot" aria-hidden>
                    <Icon strokeWidth={1.75} />
                  </span>
                )}
                {/* The words open the step too, for a pointer; keyboard users have the dot button. */}
                <span className="ml-text" onClick={selectable ? () => pick(step.id) : undefined}>
                  <span className="ml-num" aria-hidden>
                    Step {i + 1}
                  </span>
                  <span className="ml-name">
                    <span className="sr-only">Step {i + 1}: </span>
                    {step.node}
                  </span>
                  <span className="ml-how">{step.how}</span>
                </span>
                {inline(step.id)}
              </li>,
              // One column only: the turn at maturity, between Invest and Redeem, as a stop of its own.
              step.id === "invest" && selectable ? (
                <li key="matures" className="ml-mature" data-turn data-selected={selected === "matures" || undefined}>
                  <span className="ml-mature-mark" aria-hidden />
                  <button
                    type="button"
                    className="ml-mature-btn"
                    aria-pressed={selected === "matures"}
                    aria-controls={controls}
                    onClick={() => pick("matures")}
                  >
                    Matures
                    <span className="sr-only">: show the details</span>
                  </button>
                  {inline("matures")}
                </li>
              ) : null,
            ];
          })}
        </ol>

        {/* The turn at maturity, labelled on the curve (desktop only). */}
        {selectable ? (
          <button
            type="button"
            className="ml-turn"
            data-turn
            data-selected={selected === "matures" || undefined}
            aria-pressed={selected === "matures"}
            aria-controls={controls}
            onClick={() => pick("matures")}
          >
            Matures
            <span className="sr-only">: show the details</span>
          </button>
        ) : (
          <span className="ml-turn" aria-hidden>
            Matures
          </span>
        )}

        {meter && (
          <div className="ml-meter" aria-hidden>
            {meter}
          </div>
        )}
      </div>

      {moving && (
        <button type="button" className="ml-pause" aria-pressed={paused} onClick={togglePlay}>
          {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
          {paused ? "Play the journey" : "Pause the journey"}
        </button>
      )}
    </div>
  );
}
