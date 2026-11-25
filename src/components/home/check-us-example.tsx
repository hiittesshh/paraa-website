"use client";

// Security's FIU tile, swapped for the "Check us" block on EXAMPLE values when the URL has ?prototypes. In production
// (and before hydration) it renders its children, the real tile, untouched. The invented values live in this client
// file, so they never reach the server HTML.
import type { ReactNode } from "react";
import { usePrototypeMode } from "@/components/ui/prototype-mode";
import { CheckUsBlock, type CheckUsValues } from "./check-us";

// All invented. The button points at the FIU-IND home page, not at any list: no real lookup URL has been supplied.
const EXAMPLE_VALUES: CheckUsValues = {
  entityName: "Example Capital Private Limited",
  cin: "U00000XX0000PTC000000",
  mcaUrl: "https://example.com/mca-lookup",
  fiuRegNo: "EX-FIU-0000",
  grievanceOfficer: "Example Officer",
  grievanceContact: "grievance@example.com",
  grievanceEscalation: "write to the example regulator’s complaints desk.",
  appUrl: "https://app.example.com",
  fiuCheckUrl: "https://fiuindia.gov.in",
};

export function CheckUsSwap({ children }: { children: ReactNode }) {
  const on = usePrototypeMode();
  return on ? <CheckUsBlock values={EXAMPLE_VALUES} example /> : children;
}
