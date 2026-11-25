// How it works (round 18, "bold brand blocks"; merged after tester feedback, Nov 2026). One sequence, as the
// section's centrepiece: sign-up to withdrawal in the order it happens, drawn as the money loop on an ink block.
// One journey (19 Nov 2026, plan: docs/plans/rupee-journey-waterfall.md §2): the loop is now the whole story. Each
// step opens who holds the money, what you own, how long and what it costs; "Follow your ₹10,000" and "Getting your
// money out" were folded into it. Under it, the limit (no shortcut back). APP_LINK adds "Get the app" once it's set.
import { Reveal } from "@/components/motion/reveal";
import { Disclosure } from "@/components/ui/disclosure";
import { TextLink } from "@/components/ui/link";
import { Section } from "@/components/ui/section";
import { SectionHeader } from "@/components/ui/section-header";
import { CUSTODY_HOPS, ledgerHops } from "@/lib/custody";
import { FACTS } from "@/lib/facts";
import { FEES } from "@/lib/fees";
import { journeySteps } from "@/lib/journey";
import { APP_LINK } from "@/lib/nav";
import { Journey } from "./journey";

export function HowItWorks() {
  return (
    <Section id="how" labelledBy="how-title" tone="alt">
      <SectionHeader
        id="how-title"
        title="From sign-up to withdrawal"
        lede="What happens to your money, in order. Pick a step to see who holds it and what it costs."
        layout="split"
      />

      {/* Owner, 13 Nov 2026: on ink, so the gold pulses can glow along the path. */}
      <Reveal className="theme-deep rounded-2xl p-6 sm:p-8 lg:p-12">
        <h3 className="type-heading">Five steps, one after another</h3>
        <Journey
          steps={journeySteps({ maturity: FACTS.maturity, earlyExit: FACTS.earlyExit })}
          hops={ledgerHops(CUSTODY_HOPS)}
          fees={FEES}
        />
        <div className="mt-8 grid gap-4 border-t pt-6 lg:grid-cols-2 lg:gap-16">
          <Disclosure id="no-shortcut-v1" as="p" className="max-w-prose text-body-lg text-copy" />
          {APP_LINK && (
            <p className="text-body-lg text-copy">
              <TextLink variant="standalone" external href={APP_LINK.href}>
                {APP_LINK.label}
              </TextLink>
            </p>
          )}
        </div>
      </Reveal>
    </Section>
  );
}
