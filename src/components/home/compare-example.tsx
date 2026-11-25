"use client";

// "Where would your ₹1,00,000 sit?" on EXAMPLE figures, only when the URL has ?prototypes. Before hydration, and in
// production, this renders nothing, so the live HTML has no trace of the section. The made-up figures live in
// lib/compare-scene.ts and lib/fees.ts.
import { usePrototypeMode } from "@/components/ui/prototype-mode";
import { EXAMPLE_OPTIONS } from "@/lib/compare-scene";
import { EXAMPLE_FEES } from "@/lib/fees";
import { CompareSection } from "./compare-section";

export function CompareExample() {
  return usePrototypeMode() ? <CompareSection options={EXAMPLE_OPTIONS} fees={EXAMPLE_FEES} example /> : null;
}
