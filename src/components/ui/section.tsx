// A page section (spec §4.1): the section padding, the surface, and the centred container.
// Every section has an h2 with tabIndex={-1} (use SectionHeader); the hero overrides the top padding
// through `className`.
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const TONE = {
  base: "", // the body is stone
  alt: "theme-alt", // stone with a hairline above
  deep: "theme-deep", // deep green: sets its own background and text colour, and re-colours every role inside it
} as const;

export function Section({
  id,
  labelledBy,
  tone = "base",
  className,
  children,
}: {
  id: string;
  labelledBy: string;
  tone?: keyof typeof TONE;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("py-section", TONE[tone], className)}>
      <div className="container-page">{children}</div>
    </section>
  );
}
