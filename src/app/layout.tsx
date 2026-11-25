import type { Metadata, Viewport } from "next";
import { Cinzel, Manrope } from "next/font/google";
import "./globals.css";
import { DEFAULT_LOGO, LOGOS, LOGO_STORAGE_KEY } from "@/lib/brand-logos";
import { SITE_URL } from "@/lib/site-url";
import { OrganizationJsonLd } from "./structured-data";

// Manrope is the only typeface (spec §3.2). It's a variable font, so no `weight` array: one file per
// subset covers 400, 600 and 700. `latin-ext` holds the rupee sign (U+20B9). With only `latin` preloaded,
// ₹ arrived late and swapped in after first paint, so both subsets are listed and both get preloaded.
// next/font self-hosts the files at build time: no request goes to Google from the visitor's browser.
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

// The nav logo's wordmark (owner, 23 Nov 2026: Trajan Pro). Trajan Pro is a licensed Adobe font: until its web files are in
// public/fonts/ (globals.css @font-face "Trajan Pro"), Cinzel, a free face drawn from the same Roman capitals, stands in.
const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], weight: ["400", "600", "700"], display: "swap" });

// Spec §6.0. The page sets its own `title.absolute`; these are the defaults for every route.
const TITLE = "Paraa Capital: two baskets for residents of India";
const DESCRIPTION =
  "Two baskets for residents of India: one follows US stocks, gold and crude oil, the other holds debt and arbitrage funds. You add money and withdraw in rupees.";

export const metadata: Metadata = {
  // From NEXT_PUBLIC_SITE_URL (src/lib/site-url.ts). BEFORE LAUNCH set it to the official domain (spec §12, launch blocker 5).
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "./" },
  title: { default: TITLE, template: "%s · Paraa Capital" },
  description: DESCRIPTION,
  openGraph: {
    siteName: "Paraa Capital",
    locale: "en_IN",
    type: "website",
    title: "Two baskets for residents of India",
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
};

// The only hex outside globals.css: the Next API needs a literal (spec §2.2).
export const viewport: Viewport = { themeColor: "#FFFFFF", colorScheme: "light" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" data-logo={DEFAULT_LOGO} className={`${manrope.variable} ${cinzel.variable} h-full`} suppressHydrationWarning>
      <head>
        {/* Before first paint (owner, 13 Nov 2026): a saved "dark" look; html.js so the hero splash waits for the page to
            finish loading (hero-phone.tsx starts it), with a 2.5 s safety net that starts it anyway. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("paraa-look")==="dark")document.documentElement.dataset.look="dark";var l=localStorage.getItem("${LOGO_STORAGE_KEY}");if(${JSON.stringify(LOGOS.map((x) => x.id))}.indexOf(l)>-1)document.documentElement.dataset.logo=l}catch(e){}document.documentElement.classList.add("js");setTimeout(function(){var f=document.querySelector(".hb-figure-wrap");if(f)f.setAttribute("data-go","")},4000);`,
          }}
        />
        <OrganizationJsonLd />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
