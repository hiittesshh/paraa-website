"use client";

// "Run the fees" (#fees), the interactive part: a calculator on the left, the receipt on the right (sticky from
// 1024), and below them the comparison the visitor builds themselves. Inputs are amount, months and an assumed
// return that starts at 0% (R5). The receipt is in rupees on the chosen amount (R7); under it the flat and the
// fall-of-10% results sit side by side at the same size (R2, R8). Maths: lib/fees.ts. The comparison: lib/compare.ts,
// five fixed questions, options turned on and off with checkboxes, a table from 1024 and one card per option below.
import { useId, useState } from "react";
import { Disclosure } from "@/components/ui/disclosure";
import { Panel } from "@/components/ui/panel";
import { Slider } from "@/components/ui/slider";
import { ExampleTag } from "@/components/ui/tag";
import { Money } from "@/components/ui/money";
import { ResultReadout, useLiveRegion } from "@/components/ui/tool-result";
import { QUESTIONS, type CompareCell, type CompareOption } from "@/lib/compare";
import { feeReceipt, feeSplit, type FeeSchedule } from "@/lib/fees";
import { FeeWaterfall } from "./fee-waterfall";
import { formatINR, formatPct } from "@/lib/format";

const AMOUNT_MIN = 10_000;
const AMOUNT_MAX = 10_00_000;
const FALL = -0.1;

/** One answer in the comparison: the words (or "Not shown"), the yearly cost in rupees when there is one, and where it's from. */
function Answer({
  cell,
  option,
  amount,
  paraaCost,
}: {
  cell: CompareCell;
  option: CompareOption;
  amount: number;
  paraaCost: number | null;
}) {
  const isCost = cell === option.cells.cost;
  const figure =
    isCost && option.isParaa
      ? paraaCost === null
        ? null
        : `${formatINR(paraaCost)} in the first 12 months on ${formatINR(amount)}, every charge counted`
      : isCost && cell.costFraction !== null && cell.costFraction !== undefined
        ? `${formatINR(amount * cell.costFraction)} a year on ${formatINR(amount)}`
        : null;
  if (cell.text === null && figure === null) return <span className="text-muted-foreground">Not shown</span>;
  return (
    <>
      {figure && <span className="num block font-medium text-foreground">{figure}</span>}
      {cell.text && <span className="block">{cell.text}</span>}
      {(cell.asOf || cell.source) && (
        <span className="mt-1 block text-muted-foreground">
          {[cell.asOf && `as of ${cell.asOf}`, cell.source].filter(Boolean).join(" · ")}
        </span>
      )}
    </>
  );
}

export function FeesCalc({
  fees,
  options,
  example,
}: {
  fees: FeeSchedule;
  options: CompareOption[];
  example: boolean;
}) {
  const [amount, setAmount] = useState(1_00_000);
  const [months, setMonths] = useState(12);
  const [assumed, setAssumed] = useState(0); // whole percent, default 0% (R5)
  const [shown, setShown] = useState<string[]>(() => options.map((o) => o.id));
  const chipsId = useId();

  const receipt = feeReceipt(amount, months, assumed / 100, fees);
  const flat = feeReceipt(amount, months, 0, fees);
  const fall = feeReceipt(amount, months, FALL, fees);
  const firstYear = feeReceipt(amount, 12, 0, fees);

  const total = receipt ? formatINR(receipt.total) : "";
  const sentence = `On ${formatINR(amount)} for ${months} months you’d pay ${total} in fees.`;
  const live = useLiveRegion(
    receipt && flat && fall
      ? `${example ? "Example. " : ""}${sentence} If the basket ends flat you’d have ${formatINR(flat.finalValue)}. If it falls 10% you’d have ${formatINR(fall.finalValue)}.`
      : "",
  );
  if (!receipt || !flat || !fall) return null;

  const visible = options.filter((o) => shown.includes(o.id));
  const toggle = (id: string) => setShown((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const paraaCost = firstYear ? firstYear.total : null;

  return (
    <>
      <Panel className="bg-background-alt lg:p-8" onPointerUp={live.flush} onKeyUp={live.flush}>
        <ResultReadout>
          {example ? "Example result:" : "Estimate:"} <span className="font-semibold text-foreground">{total}</span> in fees
        </ResultReadout>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
          {/* The inputs. */}
          <div className="flex flex-col gap-7">
            <h3 id="fees-calc-title" tabIndex={-1} className="type-heading">
              What would it cost you?
            </h3>
            <Slider
              id="fees-amount"
              label="Amount"
              min={AMOUNT_MIN}
              max={AMOUNT_MAX}
              step={10_000}
              value={amount}
              onValueChange={setAmount}
              format={formatINR}
            />
            <Slider
              id="fees-months"
              label="Time held"
              min={6}
              max={60}
              step={1}
              value={months}
              onValueChange={setMonths}
              format={(v) => `${v} months`}
            />
            <Slider
              id="fees-return"
              label="Assumed return"
              min={-10}
              max={10}
              step={1}
              value={assumed}
              onValueChange={setAssumed}
              format={(v) => (v === 0 ? "0%" : formatPct(v / 100, { digits: 0 }))}
              hint={<Disclosure id="fees-assumption-v1" as="span" />}
            />
          </div>

          {/* The receipt: ink card, sticky beside the inputs on desktop. */}
          <div className="theme-deep flex flex-col gap-5 rounded-2xl p-5 sm:p-6 lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:self-start">
            <div className="flex items-center justify-between gap-4">
              <h3 className="type-heading">Your receipt</h3>
              {example && <ExampleTag />}
            </div>
            <FeeWaterfall split={feeSplit(receipt)} />
            <p className="text-body-lg">{sentence}</p>
            <Disclosure id="fees-tax-v1" as="p" className="text-body-md text-muted-foreground" />

            {/* Both directions at the same size (R2, R8). */}
            <div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border p-4">
                  <p className="text-body-md text-muted-foreground">If the basket ends flat, you’d have</p>
                  <p className="num type-figure mt-1">
                    <Money>{formatINR(flat.finalValue)}</Money>
                  </p>
                </div>
                <div className="rounded-xl border p-4">
                  <p className="text-body-md text-muted-foreground">If it falls 10%, you’d have</p>
                  <p className="num type-figure mt-1">
                    <Money>{formatINR(fall.finalValue)}</Money>
                  </p>
                </div>
              </div>
              <Disclosure id="rupee-both-v1" as="p" className="mt-3 text-body-md text-muted-foreground" />
            </div>
            <p className="num text-body-md text-muted-foreground">
              At your assumed return of {assumed === 0 ? "0%" : formatPct(assumed / 100, { digits: 0 })}: you’d have{" "}
              <span className="font-semibold text-foreground">{formatINR(receipt.finalValue)}</span>, after every charge.
            </p>
          </div>
        </div>
        {live.region}
      </Panel>

      {/* The comparison: the visitor's own five questions. */}
      <div className="mt-12 lg:mt-16">
        <div className="flex flex-wrap items-center gap-3">
          <h3 id="compare-title" tabIndex={-1} className="type-title max-w-[28ch]">
            Ask the same five questions of anything you’re considering.
          </h3>
          {example && <ExampleTag />}
        </div>

        <fieldset className="mt-6 min-w-0">
          <legend className="mb-3 text-body-md font-medium text-foreground">Show these options</legend>
          <div className="flex flex-wrap gap-2">
            {options.map((o) => {
              const id = `${chipsId}-${o.id}`;
              return (
                <div key={o.id} className="relative grid">
                  <input
                    type="checkbox"
                    id={id}
                    checked={shown.includes(o.id)}
                    onChange={() => toggle(o.id)}
                    className="peer sr-only"
                  />
                  <label
                    htmlFor={id}
                    className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-transparent bg-background-alt px-4 py-2 text-body-md font-medium text-foreground transition-colors duration-150 ease-out hover:border-input peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring forced-colors:border-[CanvasText] forced-colors:peer-checked:outline-2"
                  >
                    {o.label}
                  </label>
                </div>
              );
            })}
          </div>
        </fieldset>

        {visible.length === 0 ? (
          <p role="status" className="mt-6 text-body-lg text-muted-foreground">
            Turn on at least one option to compare.
          </p>
        ) : (
          <>
            {/* Desktop: one table. */}
            <div className="mt-6 hidden lg:block">
              <table className="w-full table-fixed border-collapse text-left text-body-md">
                <caption className="sr-only">
                  The five questions answered for each option you turned on, in a fixed order that is not a ranking.
                </caption>
                <thead>
                  <tr className="border-b">
                    <th scope="col" className="w-[17%] py-3 pr-4 align-bottom font-medium">
                      Question
                    </th>
                    {visible.map((o) => (
                      <th key={o.id} scope="col" className="px-3 py-3 align-bottom font-medium">
                        {o.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {QUESTIONS.map((q) => (
                    <tr key={q.id} className="border-b align-top">
                      <th scope="row" className="py-4 pr-4 font-medium">
                        {q.label}
                      </th>
                      {visible.map((o) => (
                        <td key={o.id} className="px-3 py-4 text-copy">
                          <Answer cell={o.cells[q.id]} option={o} amount={amount} paraaCost={paraaCost} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Below 1024: one card per option. */}
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:hidden">
              {visible.map((o) => (
                <li key={o.id} className="rounded-2xl bg-background-alt p-5">
                  <h4 className="type-subhead">{o.label}</h4>
                  <dl className="mt-3 grid gap-4 text-body-md text-copy">
                    {QUESTIONS.map((q) => (
                      <div key={q.id}>
                        <dt className="font-semibold text-foreground">{q.label}</dt>
                        <dd className="mt-1">
                          <Answer cell={o.cells[q.id]} option={o} amount={amount} paraaCost={paraaCost} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
          </>
        )}
        <Disclosure id="compare-foot-v1" as="p" className="mt-6 max-w-[62ch] text-body-md text-muted-foreground" />
      </div>
    </>
  );
}
