// How it works (round 18, "bold brand blocks"; merged after tester feedback, Nov 2026). One sequence, as the
// section's centrepiece: sign-up to withdrawal in the order it happens, drawn as the money loop on an ink block
// (the loop's steps carry the beginner detail, so there are no separate step cards). Under it, the limit
// (no shortcut back). APP_LINK adds "Get the app" once it's set; while it's null nothing renders.
import { Reveal } from "@/components/motion/reveal";
import { Disclosure } from "@/components/ui/disclosure";
import { TextLink } from "@/components/ui/link";
import { MoneyLoop } from "@/components/ui/money-loop";
import { Section } from "@/components/ui/section";
import { SectionHeader } from "@/components/ui/section-header";
import { APP_LINK } from "@/lib/nav";

export function HowItWorks() {
  return (
    <Section id="how" labelledBy="how-title" tone="alt">
      <SectionHeader
        id="how-title"
        title="From sign-up to withdrawal"
        lede="What happens to your money, in the order it happens."
        layout="split"
      />

      {/* Owner, 13 Nov 2026: on ink, so the gold pulses can glow along the path. */}
      <Reveal className="theme-ink rounded-2xl p-6 sm:p-8 lg:p-12">
        <h3 className="type-heading">Five steps, one after another</h3>
        <MoneyLoop className="mt-6 lg:mt-14" />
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
