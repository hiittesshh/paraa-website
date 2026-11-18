// External links and owner-supplied switches, in one place. Each renders nothing while unset, and none
// changes the layout (spec §12, optional switches).

// The blog is hidden until the Paraa blog has an address (2026-11-03: no Grade Capital links on the
// site). Set BLOG_URL here and the Blog links in the header, menu and footer come back.
export const BLOG_URL: string | null = null;

// The FIU-IND registration number. Shown in the hero cell, the security band, the FAQ and the footer
// note once it's set.
export const FIU_REG_NO: string | null = null;

// The official app listing or web-app address, on the official domain or store. null hides every app link.
export const APP_URL: string | null = null;

// The "report fraud: call 1930 or go to cybercrime.gov.in" sentence in the security band (spec §6.5).
// Turn on only after compliance approves it, and record the official source URL and the date it was
// checked in a comment here when you do.
export const SHOW_CYBERCRIME_HELPLINE = false;

// The store listings for the Paraa app. The app is not live, so both are obviously fake PLACEHOLDERS. While
// either one still contains "placeholder", its badge in the hero renders as a disabled badge (no href), and a
// "(coming soon)" label above the badges says so. BEFORE LAUNCH: replace both with the real listing URLs; the label then
// drops "(coming soon)" by itself (src/components/home/store-badges.tsx). Until then nothing links out.
export const APP_STORE_URL = "https://apps.apple.com/app/paraa-placeholder";
export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=capital.paraa.placeholder";
