"use client";

// "What a dollar cost in rupees" (#rupee), the interactive part. Plan: docs/plans/rupee-journey-waterfall.md §1;
// refined 19 Nov 2026 (owner: "chart is the hero").
//
// The chart carries the section. One ink line (₹ per US$, annual average) over a soft gold wash, on an axis that starts
// at ₹0 so the rise isn't exaggerated. The years the rupee got STRONGER are a gold highlighter under the line, with
// notches under the axis: the downside is part of the picture (R2, R8). The visitor drags across the chart (mouse,
// finger or pen) and a tag rides the line: the year, its rate and its move on the year before. Today's rate is pinned
// at the end of the line, so "then" and "today" are always both in view. Four figures sit in one slim strip below.
//
// No "₹1,000 then is worth X now" maths: the birth-year calculator was removed in round 4 and this must not turn back
// into it.
//
// Accessibility: the chart is one focusable slider (role="slider", arrows, Page Up/Down, Home/End) with a spoken
// value; its drawing is decorative. "See the numbers" holds the full table. The line draws once on entry (a clip
// reveal); with JS off, under reduced motion and before hydration it is simply drawn.
import { MoveHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Disclosure } from "@/components/ui/disclosure";
import { TextLink } from "@/components/ui/link";
import { ExampleTag } from "@/components/ui/tag";
import { formatPct } from "@/lib/format";
import { FIRST_YEAR, LAST_YEAR, RATES, rupeeStats, strongYears, yearlyChange, type RupeeSource } from "@/lib/rupee";
import { cn } from "@/lib/utils";
import "./rupee-chart.css";

const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
const SPAN = LAST_YEAR - FIRST_YEAR;
const TOP = Math.ceil(Math.max(...YEARS.map((y) => RATES[y])) / 25) * 25; // the axis runs ₹0 → TOP
const GRID = Array.from({ length: TOP / 25 }, (_, i) => (i + 1) * 25);
const W = 1000;
const H = 400;

const xPct = (year: number) => ((year - FIRST_YEAR) / SPAN) * 100;
const yPct = (rate: number) => 100 - (rate / TOP) * 100;
const px = (year: number) => ((xPct(year) / 100) * W).toFixed(2);
const py = (rate: number) => ((yPct(rate) / 100) * H).toFixed(2);

const LINE = YEARS.map((y, i) => `${i ? "L" : "M"}${px(y)} ${py(RATES[y])}`).join(" ");
const AREA = `${LINE} L${W} ${H} L0 ${H} Z`;
const STRONG = strongYears(FIRST_YEAR, LAST_YEAR);
const STRONG_SET = new Set(STRONG);
const HIGHLIGHT = STRONG.map((k) => `M${px(k - 1)} ${py(RATES[k - 1])} L${px(k)} ${py(RATES[k])}`).join(" ");
const STATS = rupeeStats(FIRST_YEAR, LAST_YEAR);
const TICKS = [1980, 1990, 2000, 2010, 2020];
const DEFAULT_YEAR = LAST_YEAR - 10; // ten years back: neither the flattering 1980 nor a cherry-picked strong year (R5)

/** ₹41.35: rates keep two decimals, the way they are published. */
const rupees = (rate: number) => `₹${rate.toFixed(2)}`;

/** The year's move on the year before, in a few words, or null for the first year. */
function move(year: number): { text: string; stronger: boolean } | null {
  if (year === FIRST_YEAR) return null;
  const change = yearlyChange(year);
  const size = formatPct(Math.abs(change), { signed: false });
  return change < 0 ? { text: `Rupee ${size} stronger`, stronger: true } : { text: `Rupee ${size} weaker`, stronger: false };
}

/** The spoken value: what a dollar cost, and how that compares with the year before and with today. */
function spoken(year: number) {
  const m = move(year);
  const vsToday =
    year === LAST_YEAR ? "" : ` Today a dollar costs ${rupees(RATES[LAST_YEAR])}.`;
  return `${year}: one US dollar cost ${rupees(RATES[year])}.${m ? ` ${m.text} than in ${year - 1}.` : ""}${vsToday}`;
}

export function RupeeChart({ source, example }: { source: RupeeSource; example: boolean }) {
  const [year, setYear] = useState(DEFAULT_YEAR);
  const [touched, setTouched] = useState(false); // hides the "drag" hint after the first interaction
  // "static": drawn (server, no JS, reduced motion); "armed": hidden, waiting to be seen; "drawn": revealed.
  const [phase, setPhase] = useState<"static" | "armed" | "drawn">("static");
  const plot = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  useEffect(() => {
    const el = plot.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = el.getBoundingClientRect();
    if (box.top < innerHeight && box.bottom > 0) return; // already on screen: don't hide what the visitor sees
    // Read after a frame (the layout is outside React), then arm the reveal.
    const frame = requestAnimationFrame(() => setPhase("armed"));
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPhase("drawn");
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, []);

  const choose = (y: number) => {
    setYear(Math.min(LAST_YEAR, Math.max(FIRST_YEAR, y)));
    setTouched(true);
  };

  /** The nearest year to a pointer position on the chart. */
  const yearAt = (clientX: number) => {
    const box = plot.current!.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (clientX - box.left) / box.width));
    return FIRST_YEAR + Math.round(t * SPAN);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    choose(yearAt(e.clientX));
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    // A mouse follows without a press; a finger or pen only while pressed.
    if (e.pointerType === "mouse" || dragging.current) choose(yearAt(e.clientX));
  };
  const onPointerEnd = () => {
    dragging.current = false;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 };
    if (e.key in step) choose(year + step[e.key]);
    else if (e.key === "Home") choose(FIRST_YEAR);
    else if (e.key === "End") choose(LAST_YEAR);
    else return;
    e.preventDefault();
  };

  const rate = RATES[year];
  const m = move(year);
  const x = xPct(year);
  const y = yPct(rate);
  const atToday = year === LAST_YEAR;

  return (
    <div className="rc">
      <div className="rc-card">
        {/* The card's top line: the legend, and the hint until the visitor has used the chart. */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-body-md text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <span className="rc-swatch" aria-hidden />
            Years the rupee got stronger
          </span>
          <span className="rc-today-row" aria-hidden>
            <span className="text-muted-foreground">Today</span>
            <span className="num">{rupees(RATES[LAST_YEAR])}</span>
          </span>
          <span className={cn("rc-hint", touched && "rc-hint-off")} aria-hidden>
            <MoveHorizontal className="size-4" />
            Drag across the chart
          </span>
        </div>

        <div
          ref={plot}
          className="rc-plot"
          data-phase={phase}
          role="slider"
          tabIndex={0}
          aria-label="Year"
          aria-valuemin={FIRST_YEAR}
          aria-valuemax={LAST_YEAR}
          aria-valuenow={year}
          aria-valuetext={spoken(year)}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        >
          <div className="rc-draw" aria-hidden>
            {GRID.map((g) => (
              <span key={g} className="rc-grid" style={{ top: `${yPct(g)}%` }}>
                <span className="num">₹{g}</span>
              </span>
            ))}
            <svg className="rc-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
              <defs>
                <linearGradient id="rc-wash" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" className="rc-stop" stopOpacity=".45" />
                  <stop offset="1" className="rc-stop" stopOpacity="0" />
                </linearGradient>
              </defs>
              <g className="rc-reveal">
                <path d={AREA} fill="url(#rc-wash)" />
                <path d={HIGHLIGHT} className="rc-highlight" vectorEffect="non-scaling-stroke" />
                <path d={LINE} className="rc-line" vectorEffect="non-scaling-stroke" />
              </g>
            </svg>

            {/* Today, pinned at the end of the line. */}
            <span className="rc-end" style={{ top: `${yPct(RATES[LAST_YEAR])}%` }} />
            <span className={cn("rc-today", atToday && "rc-today-hidden")} style={{ top: `${yPct(RATES[LAST_YEAR])}%` }}>
              <span className="rc-tag-label">Today, {LAST_YEAR}</span>
              <span className="rc-tag-value num">{rupees(RATES[LAST_YEAR])}</span>
            </span>

            {/* The chosen year: a hairline, a dot on the line, and the tag that rides it. */}
            <span className="rc-cursor" style={{ left: `${x}%` }} />
            <span className={cn("rc-dot", m?.stronger && "rc-dot-strong")} style={{ left: `${x}%`, top: `${y}%` }} />
            <span
              className={cn("rc-tag", y < 30 && "rc-tag-below", x < 14 && "rc-tag-left", x > 86 && "rc-tag-right")}
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <span className="rc-tag-label num">{atToday ? `Today, ${year}` : year}</span>
              <span className="rc-tag-value num">{rupees(rate)}</span>
              {m && (
                <span className="rc-tag-move num">
                  {m.stronger && <span className="rc-swatch rc-swatch-sm" />}
                  {m.text}
                </span>
              )}
            </span>
          </div>
        </div>

        {/* The axis: decade labels, the chosen year, and a notch under every year the rupee got stronger. */}
        <div className="rc-axis" aria-hidden>
          {STRONG.map((k) => (
            <span key={k} className="rc-notch" style={{ left: `${xPct(k)}%` }} />
          ))}
          {TICKS.map((t) => (
            <span
              key={t}
              className={cn("rc-tick num", t !== 1980 && t !== 2000 && "max-sm:hidden", Math.abs(t - year) < 3 && "opacity-0")}
              style={{ left: `${xPct(t)}%` }}
            >
              {t}
            </span>
          ))}
          <span className={cn("rc-tick rc-tick-end num", LAST_YEAR - year < 4 && "opacity-0")}>{LAST_YEAR}</span>
          <span className="rc-year num" style={{ left: `${x}%` }}>
            {year}
          </span>
        </div>

        {/* Both directions, at the same size (R2, R8). Every figure is derived from the series. */}
        <dl className="rc-stats">
          <Stat label="Years the rupee weakened" value={`${STATS.weakened}`} unit={`of ${STATS.years}`} />
          <Stat label="Years it got stronger" value={`${STATS.strengthened}`} unit={`of ${STATS.years}`} swatch />
          <Stat
            label="Biggest one-year weakening"
            value={formatPct(STATS.largestWeakening.change)}
            year={STATS.largestWeakening.year}
            onShow={choose}
          />
          {STATS.largestStrengthening ? (
            <Stat
              label="Biggest one-year strengthening"
              value={formatPct(STATS.largestStrengthening.change)}
              year={STATS.largestStrengthening.year}
              onShow={choose}
            />
          ) : (
            <Stat label="Biggest one-year strengthening" value="None" />
          )}
        </dl>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
        <p className="text-body-lg text-copy">
          <Disclosure id="rupee-chart-v1" as="span" /> <Disclosure id="rupee-both-v1" as="span" />
        </p>
        <div className="grid content-start gap-2">
          <p className="flex flex-wrap items-center gap-2 text-body-md text-muted-foreground">
            {example && <ExampleTag />}
            <span>
              Annual average, ₹ per US$ · Source:{" "}
              {source.url ? (
                <TextLink external href={source.url}>
                  {source.name}
                </TextLink>
              ) : (
                source.name
              )}{" "}
              · as of {source.asOf}
            </span>
          </p>
          <details className="rc-details">
            <summary className="inline-flex min-h-11 cursor-pointer items-center text-body-md font-semibold text-foreground underline decoration-muted-foreground underline-offset-[3px] hover:decoration-foreground">
              See the numbers
            </summary>
            <div className="mt-3 max-h-80 overflow-auto rounded-md border">
              <table className="w-full text-left text-body-md">
                <caption className="sr-only">One US dollar in rupees, annual average, {FIRST_YEAR} to {LAST_YEAR}</caption>
                <thead className="sticky top-0 bg-background">
                  <tr className="border-b">
                    <th scope="col" className="px-3 py-2 font-semibold">Year</th>
                    <th scope="col" className="px-3 py-2 font-semibold">₹ per US$</th>
                    <th scope="col" className="px-3 py-2 font-semibold">On the year before</th>
                  </tr>
                </thead>
                <tbody className="num">
                  {YEARS.map((yr) => (
                    <tr key={yr} className="border-b last:border-b-0">
                      <th scope="row" className="px-3 py-1.5 font-normal">{yr}</th>
                      <td className="px-3 py-1.5">{rupees(RATES[yr])}</td>
                      <td className="px-3 py-1.5 text-copy">
                        {yr === FIRST_YEAR ? "–" : `${formatPct(yearlyChange(yr))}${STRONG_SET.has(yr) ? ", rupee stronger" : ""}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  unit,
  year,
  swatch,
  onShow,
}: {
  label: string;
  value: string;
  unit?: string;
  year?: number;
  swatch?: boolean;
  onShow?: (year: number) => void;
}) {
  return (
    <div className="rc-stat">
      <dt className="flex items-center gap-2 text-body-md text-muted-foreground">
        {swatch && <span className="rc-swatch rc-swatch-sm" aria-hidden />}
        {label}
      </dt>
      <dd className="mt-1 flex flex-wrap items-baseline gap-x-2">
        <span className="num type-heading">{value}</span>
        {unit && <span className="text-body-md text-muted-foreground">{unit}</span>}
        {year !== undefined &&
          (onShow ? (
            <button
              type="button"
              onClick={() => onShow(year)}
              className="num inline-flex min-h-6 cursor-pointer items-center text-body-md font-semibold text-foreground underline decoration-muted-foreground underline-offset-[3px] hover:decoration-foreground"
              aria-label={`Show ${year} on the chart`}
            >
              in {year}
            </button>
          ) : (
            <span className="num text-body-md text-muted-foreground">in {year}</span>
          ))}
      </dd>
    </div>
  );
}
