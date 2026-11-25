"use client";

// "Run the fees" on EXAMPLE fees, only when the URL has ?prototypes. Before hydration, and in production, this
// renders nothing, so the live HTML has no trace of the section. The invented schedule lives in lib/fees.ts.
import { usePrototypeMode } from "@/components/ui/prototype-mode";
import { EXAMPLE_FEES } from "@/lib/fees";
import { FeesSection } from "./fees-section";

export function FeesExample() {
  return usePrototypeMode() ? <FeesSection fees={EXAMPLE_FEES} example /> : null;
}
