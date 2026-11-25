import type { Metadata, Viewport } from "next";
import { Cinzel, Poppins } from "next/font/google";
import "./globals.css";
import { DEFAULT_LOGO, LOGOS, LOGO_STORAGE_KEY } from "@/lib/brand-logos";
import { BRAND_COLORS } from "@/lib/brand-colors";
import { SITE_URL } from "@/lib/site-url";
import { OrganizationJsonLd } from "./structured-data";

// Poppins is the text face: 400 body, 500 labels and controls, 600 strong text and card titles. It isn't a variable font, so
// each weight is its own file. `latin-ext` holds the rupee sign (U+20B9); both subsets are listed so both get preloaded and ₹
// never swaps in late. next/font self-hosts the files at build time: no request goes to Google from the visitor's browser.
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  display: "swap",
});

// Headings are Trajan Pro (globals.css --font-heading), a licensed Adobe font that isn't in the repo. Cinzel, a free face
// drawn from the same Roman capitals, stands in. It has no ₹: see components/ui/money.tsx.
const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], weight: ["600"], display: "swap" });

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

export const viewport: Viewport = { themeColor: BRAND_COLORS.stone, colorScheme: "light" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" data-logo={DEFAULT_LOGO} className={`${poppins.variable} ${cinzel.variable} h-full`} suppressHydrationWarning>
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
