"use client";

// The light/dark switch: a small borderless icon button on the glass bar (desktop), a labelled row at the foot of the mobile menu card (owner, 13 Nov 2026: "one dark copy that is toggleable from right side"). It flips
// html[data-look] between the beige look (default) and the ink look for the header and hero, and remembers the
// choice in localStorage (read before first paint by the script in layout.tsx). The button reads the attribute
// itself (useSyncExternalStore), so it always matches what's on screen.
import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

const KEY = "paraa-look";

function subscribe(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-look"] });
  return () => mo.disconnect();
}
const isDark = () => document.documentElement.dataset.look === "dark";

export function LookToggle({ variant = "icon", className }: { variant?: "icon" | "row"; className?: string }) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  const flip = () => {
    const next = !dark;
    if (next) document.documentElement.dataset.look = "dark";
    else delete document.documentElement.dataset.look;
    try {
      localStorage.setItem(KEY, next ? "dark" : "light");
    } catch {
      /* private mode: the choice lasts for this visit only */
    }
  };

  const Icon = dark ? Sun : Moon;
  if (variant === "row") {
    return (
      <button
        type="button"
        onClick={flip}
        aria-pressed={dark}
        className={cn("nav-row relative flex min-h-12 w-full cursor-pointer items-center justify-between rounded-xl px-3.5 text-body-md", className)}
      >
        Dark look
        <span className="flex items-center gap-2">
          <span aria-hidden className="text-body-sm">{dark ? "On" : "Off"}</span>
          <Icon aria-hidden className="size-4" />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={flip}
      aria-pressed={dark}
      aria-label="Dark look"
      title={dark ? "Switch to the light look" : "Switch to the dark look"}
      className={cn("nav-icon inline-grid size-11 cursor-pointer place-items-center rounded-full", className)}
    >
      <Icon aria-hidden className="size-[18px]" />
    </button>
  );
}
