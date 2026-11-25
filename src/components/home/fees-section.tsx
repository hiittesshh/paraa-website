// The "Run the fees" section markup (#fees), shared by the live section (fees.tsx) and the prototype-mode
// example (fees-example.tsx). It has no server-only code, so the example can import it from a client file.
import { Alert } from "@/components/ui/alert";
import { Disclosure } from "@/components/ui/disclosure";
import { Section } from "@/components/ui/section";
import { SectionHeader } from "@/components/ui/section-header";
import { compareOptions } from "@/lib/compare";
import { FACTS } from "@/lib/facts";
import type { FeeSchedule } from "@/lib/fees";
import { FeesCalc } from "./fees-calc";

export function FeesSection({ fees, example = false }: { fees: FeeSchedule; example?: boolean }) {
  const options = compareOptions({ example, facts: { maturity: FACTS.maturity, earlyExit: FACTS.earlyExit } });
  return (
    <Section id="fees" labelledBy="fees-title">
      <SectionHeader
        id="fees-title"
        layout="split"
        title="Run the fees"
        lede="Every charge, in rupees, on an amount you choose. Then ask the same five questions of anything else."
      />
      {example && <Disclosure id="fees-example-v1" as="p" className="mb-6 max-w-[62ch] text-body-md text-muted-foreground" />}
      <noscript>
        <Alert variant="info">The calculator needs JavaScript to update. The figures shown are for the starting values.</Alert>
      </noscript>
      <FeesCalc fees={fees} options={options} example={example} />
    </Section>
  );
}
