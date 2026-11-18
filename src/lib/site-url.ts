// The public origin, used for canonical URLs, the sitemap, robots and structured data.
// BEFORE LAUNCH: set NEXT_PUBLIC_SITE_URL to the official domain. The fallback is the staging address.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://paraa-website.vercel.app").replace(/\/+$/, "");
