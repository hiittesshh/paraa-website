"use client";

// The owner's logo switcher (owner, 23 Nov 2026): a small bar at the bottom of the screen, shown only with ?prototypes in
// the URL, so visitors never see it. A pick sets <html data-logo> (brand.tsx shows that mark) and is remembered in this
// browser (localStorage). The site-wide default is DEFAULT_LOGO in lib/brand-logos.ts.
import { useEffect, useState } from "react";
import { usePrototypeMode } from "@/components/ui/prototype-mode";
import { DEFAULT_LOGO, LOGOS, LOGO_STORAGE_KEY, isLogoId, type LogoId } from "@/lib/brand-logos";
import { cn } from "@/lib/utils";

/** Show this mark (brand.tsx reads <html data-logo>) and remember it in this browser. */
function applyLogo(id: LogoId) {
  document.documentElement.setAttribute("data-logo", id);
  try {
    localStorage.setItem(LOGO_STORAGE_KEY, id);
  } catch {
    // Storage blocked (private mode): the switch still applies for this visit.
  }
}

export function LogoPicker() {
  const show = usePrototypeMode();
  const [current, setCurrent] = useState<LogoId>(DEFAULT_LOGO);

  // Read what layout.tsx already applied before paint (from the saved pick), after the first frame.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const applied = document.documentElement.dataset.logo;
      if (isLogoId(applied)) setCurrent(applied);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  if (!show) return null;

  const pick = (id: LogoId) => {
    setCurrent(id);
    applyLogo(id);
  };

  return (
    <div
      role="group"
      aria-label="Logo"
      className="theme-ink fixed bottom-4 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-wrap items-center gap-1.5 rounded-xl p-1.5 shadow-float"
    >
      <span className="px-2 text-body-md text-muted-foreground">Logo</span>
      {LOGOS.map((l, i) => (
        <button
          key={l.id}
          type="button"
          aria-pressed={current === l.id}
          onClick={() => pick(l.id)}
          className={cn(
            "inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-3 text-body-md font-semibold transition-colors duration-150",
            current === l.id ? "bg-primary text-primary-foreground" : "bg-background-alt hover:bg-accent",
          )}
        >
          <span className="num opacity-70">{i + 1}</span>
          {l.label}
        </button>
      ))}
    </div>
  );
}
