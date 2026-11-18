// The one navigation source (spec §5.2). The header, the mobile menu, the footer and the scrollspy all
// read these, so a label or an order can't drift between them (WCAG 3.2.3 / 3.2.6).
import { APP_URL, BLOG_URL } from "./links";

// Labels are plain words for a first-time investor. `id` is the on-page section id the scrollspy watches
// (the section ids themselves don't change); `page: true` marks a separate route, which has no section on
// the homepage, so the header and the scrollspy leave it out.
// `header: false` keeps an item out of the header pill and the mobile menu (it stays in the footer);
// `short` is a shorter label for the header only, where space is tight.
export type NavItem = { id: string; href: string; label: string; page?: true; header?: false; short?: string };

export const NAV: readonly NavItem[] = [
  { id: "basket", href: "/#basket", label: "What you're buying" },
  { id: "how", href: "/#how", label: "How it works" },
  { id: "security", href: "/#security", label: "Security" },
  { id: "numbers", href: "/#numbers", label: "Bad-year calculator", short: "Calculator" },
  { id: "faq", href: "/#faq", label: "FAQ" },
  { id: "about", href: "/about", label: "About", page: true, header: false },
];

/** The items the header pill and the mobile menu show (the footer and the scrollspy read NAV). */
export const HEADER_NAV = NAV.filter((item) => item.header !== false);

export const CTA = { href: "/#ask", label: "Ask a CA" } as const;

export type ExternalLink = { href: string; label: string; external: true };

/** Header, menu and footer: present only once BLOG_URL is set. */
export const BLOG_LINK: ExternalLink | null = BLOG_URL ? { href: BLOG_URL, label: "Blog", external: true } : null;

/** How it works and the footer only, never the header or the hero (spec §5.2, decision 57). */
export const APP_LINK: ExternalLink | null = APP_URL ? { href: APP_URL, label: "Get the app", external: true } : null;
