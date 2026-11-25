// "Where would your ₹1,00,000 sit?" (#compare), a Server Component. It renders only once every figure is sourced
// (lib/compare-scene.ts) and the fees are supplied (lib/fees.ts). Until then it renders nothing, except in prototype
// mode (?prototypes), where compare-example.tsx shows it on tagged example figures. Nothing is invented.
import { PRODUCTION_OPTIONS, sceneReady } from "@/lib/compare-scene";
import { FEES, feesSupplied } from "@/lib/fees";
import { CompareExample } from "./compare-example";
import { CompareSection } from "./compare-section";

export function Compare() {
  return sceneReady(PRODUCTION_OPTIONS) && feesSupplied(FEES) ? (
    <CompareSection options={PRODUCTION_OPTIONS} fees={FEES} />
  ) : (
    <CompareExample />
  );
}
