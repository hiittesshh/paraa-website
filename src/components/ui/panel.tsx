// The card (spec §4.6): the two tool cards and the form card, nothing else. Never nested, no hover state.
// App theme: 18px corners, 20px padding, one soft shadow.
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Panel({ className, ...props }: ComponentProps<"div">) {
  // In forced colours a border keeps its edge.
  return <div className={cn("rounded-2xl bg-card p-5 shadow-panel forced-colors:border", className)} {...props} />;
}
