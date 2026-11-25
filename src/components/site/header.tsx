// The site header (spec §4.19, §6.1), a Server Component. Glass with a gold accent (owner, 18 Nov 2026): a floating
// frosted bar (real backdrop blur + saturation over a translucent warm-white tint, ink tint in the dark look, a 1px
// highlight edge, one wide soft shadow), centred at the page container's width with a 12px gap above it. Rules: .nav-pill
// in globals.css, which also holds the contrast numbers and a solid fallback for browsers without backdrop-filter.
// Logo left, the section links centred (HEADER_NAV: About is footer-only; the calculator reads "Calculator" here and in
// the mobile menu), then a small borderless look-toggle icon and the one action: a filled gold "Ask a CA" pill with ink
// text. The current section (ScrollState sets aria-current="location") gets a 2px gold underline that grows from the
// centre; hovering a link previews it.
//
// Footprint: <header> keeps the old in-flow band (--header-h, 72px: the beige or ink ground the hero continues
// from), so the hero, anchors and pinned scenes keep their offsets. The bar is a position:fixed child on screens at
// least 600px tall (the `tall:` variant) and absolute (it scrolls away) on landscape phones and at 200% zoom. The
// band scrolls away; only the bar stays.
//
// Below 1024 the links and the look toggle move into MobileMenu (a native <details>: a matching glass card under the
// bar, no CTA of its own, since the gold button stays visible above it). The CTA hides below 360px so the bar never
// overflows at 320.
//
// Page wiring (src/app/page.tsx): <SkipLink /> first in <body>, then <SiteHeader />; <TopSentinel /> as
// the first child of <main id="main" tabIndex={-1} className="flex-1 outline-none">; <ScrollState />
// once, after </main>.
import { ButtonLink } from "@/components/ui/button";
import { NavLink } from "@/components/ui/link";
import { BLOG_LINK, CTA, HEADER_NAV } from "@/lib/nav";
import { Brand } from "./brand";
import { LogoPicker } from "./logo-picker";
import { LookToggle } from "./look-toggle";
import { MobileMenu } from "./mobile-menu";

export function SiteHeader() {
  return (
    // `relative` + the band's height keep the layout footprint; the bar hangs off it (absolute, or fixed when tall).
    <header data-header="" className="theme-beige relative top-0 z-40 h-header">
      <div className="pointer-events-none absolute inset-x-0 top-3 z-40 tall:fixed">
        <div className="container-page">
          {/* Owner, 23 Nov 2026: 3px taller (59px) and more side padding, so the logo and "Ask a CA" sit well inside. */}
          <div className="nav-pill pointer-events-auto relative flex h-[3.6875rem] items-center gap-2 rounded-full py-1 pr-3.5 pl-6">
            <Brand />

            <nav aria-label="Main" className="hidden flex-1 justify-center lg:flex">
              <ul className="flex items-center gap-1">
                {HEADER_NAV.map((item) => (
                  <li key={item.id}>
                    <NavLink href={item.href} navId={item.page ? undefined : item.id}>
                      {item.short ?? item.label}
                    </NavLink>
                  </li>
                ))}
                {BLOG_LINK && (
                  <li>
                    <NavLink href={BLOG_LINK.href} external>
                      {BLOG_LINK.label}
                    </NavLink>
                  </li>
                )}
              </ul>
            </nav>

            <div className="ml-auto flex items-center gap-1">
              <LookToggle className="hidden lg:inline-grid" />
              {/* Hidden below 360px so the menu button stays on screen at 320px (WCAG 1.4.10); the hero repeats it. */}
              <ButtonLink
                variant="gold"
                size="md"
                href={CTA.href}
                className="nav-cta ml-1 rounded-full px-5 max-[359px]:hidden"
              >
                {CTA.label}
              </ButtonLink>
              <MobileMenu className="lg:hidden" />
            </div>
          </div>
        </div>
      </div>
      {/* Owner's logo switcher: only with ?prototypes in the URL. */}
      <LogoPicker />
    </header>
  );
}

/** First in <body>: visible on focus, lands on <main>. */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only z-100 inline-flex min-h-11 items-center rounded-sm bg-primary px-4 text-body-md font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >
      Skip to content
    </a>
  );
}

/** The first child of <main>: ScrollState watches it to firm up the header pill once you scroll. */
export function TopSentinel() {
  return <div data-top-sentinel="" aria-hidden className="h-px" />;
}
