"use client";

// The mobile menu (spec §4.19), below 1024: a native <details>, so it opens and closes with JS off and
// announces its own state. Not modal: no focus trap and no scroll lock. The script adds:
//   1. Esc closes it and returns focus to the toggle;
//   2. a link click closes it;
//   3. a click outside the header closes it;
//   4. focus leaving the menu closes it, so it never hides what has focus (WCAG 2.4.11);
//   5. widening to 1024 closes it.
// The toggle's name is "Menu" closed and "Close menu" open (it stays "Menu" without JS). The panel is a plain list (no arrows) ending with the look toggle as a labelled row, since
// the pill has no toggle below 1024. No CTA inside
// the panel: the header's gold "Ask a CA" stays visible above it (v1.1, N13). The panel is a glass card under the bar (its
// width, 8px gap; the same blur, tint and edge: .nav-card in globals.css), a plain list whose current row carries a gold
// marker. Rows use the same short labels as the desktop links ("Calculator"). It fades over 200ms where browsers can
// animate ::details-content, instantly elsewhere.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BLOG_LINK, HEADER_NAV } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { LookToggle } from "./look-toggle";

const ROWS: readonly { id?: string; href: string; label: string; short?: string; page?: true; external?: boolean }[] = [...HEADER_NAV, ...(BLOG_LINK ? [BLOG_LINK] : [])];

export function MobileMenu({ className }: { className?: string }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);

  const close = () => {
    if (ref.current) ref.current.open = false;
  };

  // Next keeps a visited route mounted but hidden (Activity). A menu is transient: close it on hide.
  useLayoutEffect(() => {
    const details = ref.current;
    return () => {
      if (details) details.open = false;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const details = ref.current;
    if (!details) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      details.open = false;
      details.querySelector("summary")?.focus();
    };
    const onClickOutside = (event: MouseEvent) => {
      // A click (not a touch scroll) anywhere outside the header, panel included.
      const header = details.closest("header");
      if (header && !header.contains(event.target as Node)) details.open = false;
    };
    const wide = window.matchMedia("(min-width: 64rem)");
    const onWide = (event: MediaQueryListEvent) => {
      if (event.matches) details.open = false;
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onClickOutside);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onClickOutside);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <details
      ref={ref}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      onBlur={(event) => {
        // focusout: close when focus moves to something outside the menu.
        const next = event.relatedTarget as Node | null;
        if (next && !event.currentTarget.contains(next)) close();
      }}
      className={cn(
        "group [&::details-content]:opacity-0 [&::details-content]:transition-[opacity,content-visibility] [&::details-content]:duration-200 [&::details-content]:ease-out [&::details-content]:[transition-behavior:allow-discrete] open:[&::details-content]:opacity-100",
        className,
      )}
    >
      <summary
        aria-label={open ? "Close menu" : "Menu"}
        className="nav-icon grid size-11 cursor-pointer list-none place-items-center rounded-full [&::-webkit-details-marker]:hidden"
      >
        <Menu aria-hidden className="size-5 group-open:hidden" />
        <X aria-hidden className="hidden size-5 group-open:block" />
      </summary>

      {/* Positioned against the pill (relative): the pill's width, a rounded card 8px under it. */}
      <div data-lenis-prevent className="nav-card absolute inset-x-0 top-full z-50 mt-2 max-h-[calc(100dvh-var(--header-h)-1rem)] overflow-y-auto">
        <nav aria-label="Main menu" className="p-2">
          <ul>
            {ROWS.map((row) => (
              <li key={row.href}>
                {/* A plain <a> (v1.5, decision 68): HashHandler takes the in-page jump over. */}
                <a
                  href={row.href}
                  onClick={close}
                  data-nav-id={row.page ? undefined : row.id}
                  {...(row.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="nav-row relative flex min-h-12 items-center gap-1.5 rounded-xl px-3.5 text-body-lg"
                >
                  {row.short ?? row.label}
                  {row.external && <span className="sr-only"> (opens in a new tab)</span>}
                  {row.external && <ArrowUpRight aria-hidden className="size-4" />}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-1 border-t border-(--nav-edge) pt-1">
            <LookToggle variant="row" />
          </div>
        </nav>
      </div>
    </details>
  );
}
