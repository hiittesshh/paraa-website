// External links and owner-supplied switches, in one place. Each renders nothing while unset, and none
// changes the layout (spec §12, optional switches).

// The blog is hidden until the Paraa blog has an address (2026-11-03: no Grade Capital links on the
// site). Set BLOG_URL here and the Blog links in the header, menu and footer come back.
export const BLOG_URL: string | null = null;

// The FIU-IND registration number. Shown in the hero cell, the security band, the FAQ and the footer
// note once it's set.
export const FIU_REG_NO: string | null = null;

// "Check us" (the wide block in Security, #check-us). Each line shows only once its value is supplied; while all of
// these are null (and no FIU_CHECK_URL), Security keeps the plain "Registered with FIU-IND" tile. Never guess a value.

// Paraa's registered legal entity name, exactly as on the MCA record.
export const LEGAL_ENTITY_NAME: string | null = null;

// The company's Corporate Identity Number (CIN), 21 characters, from the MCA record.
export const CIN: string | null = null;

// The address of the company's own page on the MCA company lookup (a link, not a guess: paste the real one).
// Shown beside the CIN. null hides the link and leaves the CIN as text.
export const MCA_LOOKUP_URL: string | null = null;

// The grievance officer's name and how to reach them (email or phone), and the route if the answer isn't enough
// (plain words, for example the next body to write to). Each line shows only when set.
export const GRIEVANCE_OFFICER: string | null = null;
export const GRIEVANCE_CONTACT: string | null = null;
export const GRIEVANCE_ESCALATION: string | null = null;

// The page on fiuindia.gov.in where a visitor can check the registration. NOT SUPPLIED: as of 19 Nov 2026 no
// official FIU-IND page listing registered firms has been found (see docs/design-trust-features.md section 3), so
// do not put a guessed or third-party list here. Compliance confirms which page, and that it suits a non-crypto
// service (R14). null hides the "Check the FIU-IND list" button; the rest of the block still works.
export const FIU_CHECK_URL: string | null = null;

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
