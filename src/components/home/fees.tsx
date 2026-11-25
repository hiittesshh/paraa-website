// "Run the fees" (#fees), a Server Component: the fee calculator, the receipt and the comparison. It renders only once
// the owner has supplied every fee in lib/fees.ts. Until then it renders nothing, except in prototype mode (?prototypes),
// where fees-example.tsx shows it on tagged example fees. Nothing is invented.
import { FEES, feesSupplied } from "@/lib/fees";
import { FeesExample } from "./fees-example";
import { FeesSection } from "./fees-section";

export function Fees() {
  return feesSupplied(FEES) ? <FeesSection fees={FEES} /> : <FeesExample />;
}
