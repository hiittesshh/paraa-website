"use client";

// One journey (plan: docs/plans/rupee-journey-waterfall.md §2): the money loop, made the whole story. Pick a step (or
// the "Matures" turn) and the coin travels there; the panel says who holds the money at that step, what you own, how
// long it takes and what it costs on ₹1,00,000. A balance rides the road back in the middle of the loop. From 1024 the
// panel sits under the loop; below it, it opens under the picked step.
//
// Data: holders appear only when every custody hop is real (R6, lib/custody.ts); costs only when every fee is supplied
// (lib/fees.ts). Anything missing reads "We haven't published this yet." With ?prototypes the example holders and fees
// are used, tagged. Nothing is invented. With JS off, step 1's details show and the step buttons do nothing.
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Disclosure } from "@/components/ui/disclosure";
import { TextLink } from "@/components/ui/link";
import { MoneyLoop } from "@/components/ui/money-loop";
import { usePrototypeMode } from "@/components/ui/prototype-mode";
import { ExampleTag } from "@/components/ui/tag";
import { ledgerHops, type CustodyHop } from "@/lib/custody";
import { EXAMPLE_CUSTODY_HOPS } from "@/lib/custody-examples";
import { EXAMPLE_FEES, type FeeReceipt, type FeeSchedule } from "@/lib/fees";
import { Money } from "@/components/ui/money";
import { formatINR } from "@/lib/format";
import {
  NOT_PUBLISHED,
  WORKED_AMOUNT,
  WORKED_MONTHS,
  journeyBalances,
  stepCost,
  stepHolders,
  workedReceipt,
  type JourneyStep,
  type JourneyStepId,
} from "@/lib/journey";
import { cn } from "@/lib/utils";
import "./journey.css";

const PANEL_ID = "journey-panel";
const LOOP_ORDER: readonly JourneyStepId[] = ["verify", "add", "invest", "redeem", "withdraw"];

// From 1024 the loop is a loop and the panel sits under it; the server renders the one-column layout.
const wideQuery = "(min-width: 64rem)";
const subscribeWide = (cb: () => void) => {
  const q = matchMedia(wideQuery);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};
const useWide = () => useSyncExternalStore(subscribeWide, () => matchMedia(wideQuery).matches, () => false);

export function Journey({
  steps,
  hops: liveHops,
  fees: liveFees,
}: {
  steps: JourneyStep[];
  hops: readonly CustodyHop[] | null;
  fees: FeeSchedule;
}) {
  const example = usePrototypeMode();
  const wide = useWide();
  const [selected, setSelected] = useState<JourneyStepId>("verify");

  // Old links to the folded-in sections open the matching step (HashHandler forwards them to #how).
  // Read after the first frame: the URL is outside React, and the server render can't know it.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const hash = location.hash.slice(1);
      if (hash === "withdraw") setSelected("withdraw");
      else if (hash === "custody") setSelected("add");
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const hops = example ? ledgerHops(EXAMPLE_CUSTODY_HOPS, { allowExample: true }) : liveHops;
  const receipt = workedReceipt(example ? EXAMPLE_FEES : liveFees);
  const step = steps.find((s) => s.id === selected) ?? steps[0];

  const panel = (
    <StepPanel step={step} holders={stepHolders(hops, step.id)} receipt={receipt} example={example} inline={!wide} />
  );

  return (
    <div>
      <MoneyLoop
        className="mt-6 lg:mt-14"
        selected={selected}
        onSelect={setSelected}
        controls={PANEL_ID}
        meter={receipt ? <Meter step={step} balance={journeyBalances(receipt)[step.id]} /> : null}
        detail={panel}
        detailInline={!wide}
      />
      {wide && <div className="mt-10">{panel}</div>}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Showing {step.id === "matures" ? "the maturity stop" : `step ${LOOP_ORDER.indexOf(step.id) + 1}, ${step.title}`}.
      </p>
    </div>
  );
}

/** The balance on the road back: what's left of ₹1,00,000 after the picked step. */
function Meter({ step, balance }: { step: JourneyStep; balance: number }) {
  return (
    <div className="jm">
      <span className="jm-label">
        Your <span className="num">{formatINR(WORKED_AMOUNT)}</span>, {step.id === "matures" ? "at maturity" : `after ${step.title.toLowerCase()}`}
      </span>
      <span className="jm-figure num">
        <Money>{formatINR(balance)}</Money>
      </span>
    </div>
  );
}

function StepPanel({
  step,
  holders,
  receipt,
  example,
  inline,
}: {
  step: JourneyStep;
  holders: CustodyHop[];
  receipt: FeeReceipt | null;
  example: boolean;
  inline: boolean;
}) {
  const index = LOOP_ORDER.indexOf(step.id);
  const balance = receipt ? journeyBalances(receipt)[step.id] : null;
  return (
    <section
      id={PANEL_ID}
      key={step.id}
      aria-labelledby={`${PANEL_ID}-title`}
      className={cn("jp rounded-xl border bg-card", inline ? "p-4 sm:p-5" : "p-8")}
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="jp-kicker num">{index >= 0 ? `Step ${index + 1} of ${LOOP_ORDER.length}` : "Between steps 3 and 4"}</span>
        <h3 id={`${PANEL_ID}-title`} tabIndex={-1} className="type-heading">
          {step.title}
        </h3>
        {example && <ExampleTag className="ml-auto" />}
      </header>

      <dl
        className={cn(
          "mt-5 grid gap-x-10 gap-y-5",
          !inline && "grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.25fr)]",
          inline && "sm:grid-cols-2",
        )}
      >
        <Cell label="Who holds your money" className={cn(inline && "sm:col-span-2")}>
          {holders.length > 0 ? (
            <ul className="grid gap-4">
              {holders.map((h, i) => (
                <li key={`${h.holder}-${i}`}>
                  <p className="font-semibold text-foreground">
                    {h.holder}, {h.country}
                  </p>
                  <p className="text-copy">{h.role}</p>
                  <p className="mt-0.5 text-body-md text-muted-foreground">
                    {h.regulator} · <span className="num">No. {h.registrationNumber}</span> ·{" "}
                    <TextLink external href={h.lookupUrl}>
                      Look it up
                    </TextLink>
                  </p>
                </li>
              ))}
            </ul>
          ) : step.id === "matures" ? (
            <span className="text-copy">Nothing moves here. Your units stay where they were.</span>
          ) : (
            <NotYet />
          )}
        </Cell>

        <Cell label="What you own now">
          <span className="text-copy">{step.owns}</span>
        </Cell>

        <Cell label={step.id === "matures" ? "How long until it matures" : "How long"}>
          {step.timing ? <span className="text-copy">{step.timing}</span> : <NotYet />}
        </Cell>

        <Cell label={`What it costs on ${formatINR(WORKED_AMOUNT)}`}>
          <Cost step={step} receipt={receipt} />
          {balance !== null && (
            <span className={cn("mt-1 block text-body-md text-muted-foreground", !inline && "hidden")}>
              Leaves <span className="num font-medium text-foreground">{formatINR(balance)}</span>
            </span>
          )}
          {step.id === "matures" && (
            <span className="mt-2 block text-body-md">
              <span className="font-semibold text-foreground">Leaving early: </span>
              <span className="text-copy">{step.earlyExit ?? NOT_PUBLISHED}</span>
            </span>
          )}
        </Cell>
      </dl>

      {step.slowDowns && (
        <div className="mt-6 border-t pt-5">
          <h4 className="text-body-md font-semibold text-foreground">What can slow it down</h4>
          <ul className={cn("mt-3 grid gap-x-8 gap-y-2 text-body-md text-copy", !inline && "grid-cols-2")}>
            {step.slowDowns.map((t) => (
              <li key={t} className="flex gap-2.5">
                <span aria-hidden className="jp-dash" />
                {t}
              </li>
            ))}
          </ul>
          <Disclosure id="withdraw-slow-v1" as="p" className="mt-3 text-body-md text-muted-foreground" />
        </div>
      )}

      <div className="mt-6 grid gap-1 border-t pt-4 text-body-md text-muted-foreground">
        {receipt && <Disclosure id="journey-worked-v1" as="p" />}
        {example && <Disclosure id="journey-example-v1" as="p" />}
      </div>
    </section>
  );
}

function Cell({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="type-label text-muted-foreground">{label}</dt>
      <dd className="mt-2 text-body-lg">{children}</dd>
    </div>
  );
}

function NotYet() {
  return <span className="text-muted-foreground">{NOT_PUBLISHED}</span>;
}

function Cost({ step, receipt }: { step: JourneyStep; receipt: FeeReceipt | null }) {
  if (!receipt) return <NotYet />;
  const cost = stepCost(receipt, step.id);
  if (cost === null) {
    return <span className="text-copy">No early-exit charge after {WORKED_MONTHS} months</span>;
  }
  if (step.costKeys.length === 0) {
    return <span className="text-copy">No charge in our fee schedule</span>;
  }
  return (
    <span className="block">
      <span className="num type-heading block">{formatINR(cost)}</span>
      <span className="text-body-md text-copy">{step.costLabel}</span>
    </span>
  );
}
