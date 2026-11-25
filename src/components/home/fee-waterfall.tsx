// "Where your ₹1,00,000 goes": the fee waterfall inside the ink receipt card (plan §3). It replaces the receipt's
// line list, so every charge still appears once, by name and in rupees (R7).
//
// Charges are a few percent of the amount, so a classic waterfall draws them a few pixels wide. Instead:
//   1. The whole amount, one bar: what reaches your bank (white), what we charge (gold) and, when the assumed return
//      is negative, what the market took (hatched), kept apart from our charges on purpose.
//   2. A lens: two fine lines open the gold sliver into a second full-width bar, the charges alone, split into their
//      pieces in the order money moves.
// Each bar is 100% of a figure written beside it, so no axis is cut and nothing is exaggerated. A ₹0 charge is
// listed, not drawn as an invisible slice. The bars are decorative; the lists carry every value.
import type { CSSProperties } from "react";
import type { FeeSplit } from "@/lib/fees";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import "./fee-waterfall.css";

// One gold treatment per non-zero piece, in order: solid, striped, outlined, dotted. Faded gold reads as brown on ink,
// so the pieces differ by pattern, not strength. Labels carry the meaning; the patterns only separate.
const SHADES = ["fw-s0", "fw-s1", "fw-s2", "fw-s3"] as const;
const MOVE = "motion-safe:transition-[left,width] motion-safe:duration-500 motion-safe:ease-out";

const pct = (n: number) => `${Math.max(0, Math.min(100, n * 100))}%`;

export function FeeWaterfall({ split, className }: { split: FeeSplit; className?: string }) {
  const { amount, market, total, finalValue, pieces } = split;
  const base = Math.max(amount, amount + market); // a gain makes the bar longer than what you put in
  const kept = Math.max(0, finalValue) / base;
  const charged = total / base;
  const lost = Math.max(0, -market) / base;
  const drawn = pieces.filter((p) => p.amount > 0);
  const zero = pieces.filter((p) => p.amount <= 0);
  const lensFrom = kept * 100;
  const lensTo = (kept + charged) * 100;

  return (
    <div className={cn("grid gap-0", className)}>
      {/* 1. The whole amount. */}
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-body-md font-semibold text-foreground">
          Where your <span className="num">{formatINR(amount)}</span> goes
        </p>
        {market > 0 && <p className="num text-body-md text-muted-foreground">plus {formatINR(market)} market gain</p>}
      </div>
      <div aria-hidden className="relative mt-3 h-10 overflow-hidden rounded-sm bg-background-alt">
        <span className={cn("absolute inset-y-0 left-0 bg-foreground", MOVE)} style={{ width: pct(kept) }} />
        <span className={cn("absolute inset-y-0 bg-brand", MOVE)} style={{ left: pct(kept), width: pct(charged) }} />
        {lost > 0 && (
          <span className={cn("absolute inset-y-0 bg-hatch", MOVE)} style={{ left: pct(kept + charged), width: pct(lost) }} />
        )}
        {market > 0 && (
          // What you put in, marked on a bar a gain has made longer.
          <span className={cn("absolute inset-y-0 w-0.5 bg-background", MOVE)} style={{ left: pct(amount / base) }} />
        )}
      </div>
      <dl className="mt-3 grid gap-x-5 gap-y-1.5 text-body-md sm:flex sm:flex-wrap">
        <Legend swatch="bg-foreground" label="Reaches your bank" value={formatINR(finalValue)} strong />
        <Legend swatch="bg-brand" label="Our charges" value={formatINR(total)} />
        {market < 0 && <Legend swatch="bg-hatch border border-foreground/40" label="The market took" value={formatINR(-market)} />}
      </dl>

      {/* 2. The lens: from the gold sliver to the full width below. */}
      <svg aria-hidden className="mt-3 block h-10 w-full overflow-visible" viewBox="0 0 100 40" preserveAspectRatio="none">
        <polygon
          className={MOVE}
          points={`${lensFrom},0 ${lensTo},0 100,40 0,40`}
          style={{ fill: "color-mix(in srgb, var(--brand) 14%, transparent)" } as CSSProperties}
        />
        <line x1={lensFrom} y1="0" x2="0" y2="40" vectorEffect="non-scaling-stroke" style={{ stroke: "var(--brand)", strokeWidth: 1 }} />
        <line x1={lensTo} y1="0" x2="100" y2="40" vectorEffect="non-scaling-stroke" style={{ stroke: "var(--brand)", strokeWidth: 1 }} />
      </svg>

      <div className="flex items-baseline justify-between gap-4">
        <p className="text-body-md font-semibold text-foreground">
          Our charges, piece by piece
        </p>
        <p className="num type-subhead">{formatINR(total)}</p>
      </div>
      <div aria-hidden className="mt-3 flex h-8 gap-0.5 overflow-hidden rounded-sm">
        {total > 0 ? (
          drawn.map((p, i) => (
            <span key={p.key} className={cn("h-full", SHADES[i % SHADES.length], MOVE)} style={{ width: pct(p.share) }} />
          ))
        ) : (
          <span className="h-full w-full bg-background-alt" />
        )}
      </div>

      <ol className="mt-4 grid gap-0 divide-y border-y text-body-md">
        {drawn.map((p, i) => (
          <li key={p.key} className="flex items-baseline justify-between gap-4 py-2">
            <span className="inline-flex items-baseline gap-2.5">
              <span aria-hidden className={cn("size-2.5 shrink-0 translate-y-px rounded-xs", SHADES[i % SHADES.length])} />
              {p.label}
            </span>
            <span className="num font-semibold">{formatINR(p.amount)}</span>
          </li>
        ))}
        {zero.map((p) => (
          <li key={p.key} className="flex items-baseline justify-between gap-4 py-2 text-muted-foreground">
            <span className="inline-flex items-baseline gap-2.5">
              <span aria-hidden className="size-2.5 shrink-0 translate-y-px rounded-xs border border-current" />
              <span>
                {p.label}
                {p.key === "performance" && <span className="max-sm:hidden">: no gain to charge on</span>}
              </span>
            </span>
            <span className="num">{formatINR(0)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Legend({ swatch, label, value, strong }: { swatch: string; label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline gap-2">
      <span aria-hidden className={cn("size-2.5 shrink-0 translate-y-px rounded-xs", swatch)} />
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("num", strong ? "font-semibold text-foreground" : "text-foreground")}>{value}</dd>
    </div>
  );
}
