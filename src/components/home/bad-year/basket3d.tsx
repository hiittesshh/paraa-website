"use client";

// Prototype basket (kept under its old name; owner, 23 Nov 2026: no 3D). Your money as three flat bars on one baseline,
// widths from the example mix (US stocks 50, gold 30, crude oil 20). A scenario makes each bar shrink or grow to its new
// value; what you put in stays as a dashed outline (and a dashed line on a gain) at the starting height. The rupee is a
// dial beside it, its needle swinging to "stronger" or "weaker". Same model and maths as the other prototypes (model.ts).
// The chart is decorative: the tags above each bar and the result carry every figure.
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Money } from "@/components/ui/money";
import { Choices } from "./choices";
import { RUPEE_RANGE, type BadYear } from "./model";
import { SLEEVES } from "@/lib/basket";
import "./basket3d.css";

type Style = React.CSSProperties & Record<`--${string}`, string | number>;

function plain(key: string, v: number) {
  if (v === 0) return "Didn’t move";
  if (key === "rupee") return `Got ${Math.abs(v)}% ${v > 0 ? "weaker" : "stronger"}`;
  return `${v < 0 ? "Fell" : "Rose"} ${Math.abs(v)}%`;
}

export function Basket3DPrototype({ m }: { m: BadYear }) {
  const end = Math.round(m.r.inrValue);
  const diff = end - m.amount;
  const markets = m.parts.filter((p) => p.key !== "rupee");
  const rupee = m.parts.find((p) => p.key === "rupee")!;
  // The needle: −90° (15% stronger, less for you) to +90° (15% weaker, more for you).
  const angle = (m.rupee / RUPEE_RANGE) * 90;
  const weight = (key: string) => SLEEVES.find((x) => x.id === key)?.weight ?? 0;
  const before = (key: string) => m.amount * weight(key);
  const now = (key: string, v: number) => Math.round(before(key) * (1 + v / 100));

  return (
    // Owner, 23 Nov 2026: no 3D in the calculator. A flat, front-on bar chart on the left, each bar carrying its own tag;
    // the choices and the result on the right.
    <div className="theme-deep mt-6 grid overflow-hidden rounded-2xl lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div aria-hidden className="b3 h-[320px] sm:h-[380px] lg:h-auto lg:min-h-[520px]">
        <span className="b3-base" />
        <div className="b3-chart">
          {markets.map((p) => {
            const s = Math.max(0.02, 1 + p.value / 100);
            return (
              <div key={p.key} className={cn("b3-col", `is-${p.key}`)} style={{ "--w": Math.round(weight(p.key) * 100), "--s": s } as Style}>
                <span className="b3-ghost" />
                <span className={cn("b3-tag num", p.amount > 0 && "is-up")}>
                  <span className="b3-tag-name">
                    {p.label} · {Math.round(weight(p.key) * 100)}%
                  </span>
                  {formatINR(now(p.key, p.value))}
                  <span className="b3-tag-from">from {formatINR(before(p.key))}</span>
                  <span className={cn("b3-tag-move", p.value < 0 && "is-down")}>{p.value === 0 ? "no change" : `${p.value > 0 ? "+" : "−"}${Math.abs(p.value)}%`}</span>
                </span>
                <span className="b3-bar" />
                {/* On a gain the bar rises past its outline: a dashed line at the starting height keeps what you put in visible. */}
                {s > 1 && <span className="b3-start" />}
              </div>
            );
          })}
        </div>
        <span className="b3-key">
          <span>
            <i className="b3-key-solid" /> Now
          </span>
          <span>
            <i className="b3-key-ghost" /> What you put in
          </span>
        </span>
      </div>

      <div className="flex flex-col gap-6 border-t p-6 sm:p-7 lg:border-t-0 lg:border-l">
        <Choices m={m} stacked />

        <div className="mt-auto border-t pt-5">
          <p className="text-body-md text-muted-foreground">After one year</p>
          <p className="num mt-1 flex flex-wrap items-baseline gap-x-3 leading-none">
            <span className="sr-only">After one year: </span>
            <span className="b3-value">
              <Money>{m.value}</Money>
            </span>
            <span className="sr-only">. You put in: </span>
            <span className="text-body-lg font-semibold text-muted-foreground line-through decoration-1">{formatINR(m.amount)}</span>
          </p>
          <p className="num mt-2 text-body-md font-medium">
            <span className={cn(diff < 0 && "b3-loss", diff > 0 && "b3-gain")}>
              {diff === 0 ? "No change" : formatINR(diff, { signed: true })} <span className={cn(diff === 0 && "text-muted-foreground")}>({m.change})</span>
            </span>
          </p>
        </div>

        <div className="flex items-center gap-4">
          <svg viewBox="0 0 200 112" className="w-24 shrink-0" aria-hidden>
            <defs>
              <linearGradient id="b3-dial" x1="0" x2="1">
                <stop offset="0" stopColor="var(--p-mid-2)" />
                <stop offset="1" stopColor="var(--p-gold)" />
              </linearGradient>
            </defs>
            <path d="M20 100A80 80 0 0 1 180 100" fill="none" stroke="url(#b3-dial)" strokeWidth="14" strokeLinecap="round" />
            <g className="b3-needle" style={{ transform: `rotate(${angle}deg)` }}>
              <line x1="100" y1="100" x2="100" y2="34" stroke="var(--p-white)" strokeWidth="6" strokeLinecap="round" />
            </g>
            <circle cx="100" cy="100" r="11" fill="var(--p-white)" />
          </svg>
          <p className="min-w-0 text-body-md">
            <span className="block font-semibold">Rupee: {plain("rupee", m.rupee).toLowerCase()}</span>
            <span className={cn("num", rupee.amount > 0 ? "text-brand" : "text-muted-foreground")}>
              {rupee.amount === 0 ? "No effect" : `${formatINR(rupee.amount, { signed: true })} on your money`}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
