// The logos the owner can switch between (owner, 23 Nov 2026). Every visitor sees DEFAULT_LOGO. With ?prototypes in the
// URL a "Logo" switcher appears (components/site/logo-picker.tsx); a pick there is remembered in that browser only
// (localStorage "paraa-logo"). To make a pick permanent for everyone, change DEFAULT_LOGO below.
// The drawings themselves are in components/site/brand.tsx, one per id.

export const LOGOS = [
  { id: "bars-head", label: "Bars, gold head" },
  { id: "bars-bar", label: "Bars, gold bar" },
  { id: "pillars", label: "Pillars" },
  { id: "bars-steps", label: "Bars, two steps" },
  { id: "none", label: "Wordmark only" }, // no mark: just the Paraa Capital wordmark
  { id: "squares", label: "Compounding squares" },
] as const;

export type LogoId = (typeof LOGOS)[number]["id"];

/** What every visitor sees unless they've picked another in the switcher. Owner, 26 Nov 2026: the wordmark alone. */
export const DEFAULT_LOGO: LogoId = "none";

export const LOGO_STORAGE_KEY = "paraa-logo";

export function isLogoId(value: unknown): value is LogoId {
  return LOGOS.some((l) => l.id === value);
}
