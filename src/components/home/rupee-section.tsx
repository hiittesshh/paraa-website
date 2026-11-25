// The "What a dollar cost in rupees" section markup (#rupee), shared by the live section (rupee.tsx) and the
// prototype-mode example (rupee-example.tsx). No server-only code, so the example can import it from a client file.
import { Section } from "@/components/ui/section";
import { SectionHeader } from "@/components/ui/section-header";
import type { RupeeSource } from "@/lib/rupee";
import { RupeeChart } from "./rupee-chart";

export function RupeeSection({ source, example = false }: { source: RupeeSource; example?: boolean }) {
  return (
    <Section id="rupee" labelledBy="rupee-title">
      <SectionHeader
        id="rupee-title"
        layout="split"
        title="What a dollar cost in rupees, 1980 to 2026"
        lede="Your basket is valued in dollars, so the rupee’s moves change what it’s worth to you, in both directions."
      />
      <RupeeChart source={source} example={example} />
    </Section>
  );
}
