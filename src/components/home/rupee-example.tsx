"use client";

// "What a dollar cost in rupees" on the ILLUSTRATIVE series, only when the URL has ?prototypes. Before hydration, and
// in production, this renders nothing, so the live HTML has no trace of the section (round 11, decision 13: off the
// page until RBI/FBIL data exists).
import { usePrototypeMode } from "@/components/ui/prototype-mode";
import { EXAMPLE_RUPEE_SOURCE } from "@/lib/rupee";
import { RupeeSection } from "./rupee-section";

export function RupeeExample() {
  return usePrototypeMode() ? <RupeeSection source={EXAMPLE_RUPEE_SOURCE} example /> : null;
}
