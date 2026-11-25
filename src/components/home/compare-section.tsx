// The "Where would your ₹1,00,000 sit?" section markup (#compare), shared by the live section (compare.tsx) and the
// prototype-mode example (compare-example.tsx). It has no server-only code, so a client file can import it.
import { Alert } from "@/components/ui/alert";
import { Section } from "@/components/ui/section";
import { Money } from "@/components/ui/money";
import { SectionHeader } from "@/components/ui/section-header";
import type { FeeSchedule } from "@/lib/fees";
import type { CompareSceneOption } from "@/lib/compare-scene";
import { CompareScene } from "./compare-scene";

export function CompareSection({
  options,
  fees,
  example = false,
}: {
  options: readonly CompareSceneOption[];
  fees: FeeSchedule;
  example?: boolean;
}) {
  return (
    <Section id="compare" labelledBy="compare-title">
      <SectionHeader
        id="compare-title"
        layout="split"
        title={
          <>
            Where would your <Money>₹1,00,000</Money> sit?
          </>
        }
        lede="Three places it could go. Tap one and watch what it charges, what can shake it, and when it opens."
      />
      <noscript>
        <Alert variant="info">The containers need JavaScript. All three summaries are shown below.</Alert>
      </noscript>
      <CompareScene options={options} fees={fees} example={example} />
    </Section>
  );
}
