// Placeholder "Download on the App Store" / "Get it on Google Play" badges for the hero's quiet app row. The glyphs
// are simple marks drawn here, not store artwork: at launch the official App Store and Google Play badge artwork must
// replace them, following Apple's and Google's brand guidelines. Styled in hero-b.css (.hb-store, .hb-badge): one
// row with its label, each badge 44px tall, smaller than the hero's button.
//
// While a store URL in @/lib/links still contains "placeholder" the badge is not a link: it has no href, is
// aria-disabled, and the "(coming soon)" label beside them says the app can't be downloaded yet. Put the real URLs in
// links.ts and the badges become real links (new tab), with no other change; the label drops "(coming soon)" by itself.
import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/links";

const isPlaceholder = (url: string) => url.includes("placeholder");

function AppleGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="hb-badge-glyph" fill="currentColor">
      <path d="M16.6 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.15-2.8.85-3.5.85-.75 0-1.85-.8-3.05-.8-1.55 0-3 .9-3.8 2.3-1.65 2.85-.4 7 1.15 9.3.8 1.1 1.7 2.35 2.9 2.3 1.15-.05 1.6-.75 3-.75s1.8.75 3.05.7c1.25 0 2.05-1.1 2.8-2.25.9-1.3 1.25-2.55 1.25-2.65-.05 0-2.4-.9-2.4-3.7ZM14.35 5.9c.65-.8 1.1-1.9.95-3-.95.05-2.1.65-2.8 1.45-.6.7-1.15 1.85-1 2.9 1.05.1 2.15-.5 2.85-1.35Z" />
    </svg>
  );
}

function PlayGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="hb-badge-glyph">
      <path d="M4.5 2.8 13.7 12l-9.2 9.2c-.3-.3-.5-.7-.5-1.2V4c0-.5.2-.9.5-1.2Z" fill="var(--p-mark-play-blue)" />
      <path d="m16.8 8.9-3.1 3.1L4.5 2.8c.4-.4 1.1-.4 1.7-.1l10.6 6.2Z" fill="var(--p-mark-play-green)" />
      <path d="m16.8 15.1-10.6 6.2c-.6.3-1.3.3-1.7-.1l9.2-9.2 3.1 3.1Z" fill="var(--p-mark-play-red)" />
      <path d="m16.8 8.9 3.3 1.9c1.1.6 1.1 1.8 0 2.4l-3.3 1.9L13.7 12l3.1-3.1Z" fill="var(--p-mark-play-yellow)" />
    </svg>
  );
}

const BADGES = [
  { url: APP_STORE_URL, name: "Download on the App Store", small: "Download on the", big: "App Store", Glyph: AppleGlyph },
  { url: PLAY_STORE_URL, name: "Get it on Google Play", small: "Get it on", big: "Google Play", Glyph: PlayGlyph },
] as const;

export function StoreBadges({ className = "" }: { className?: string }) {
  const live = BADGES.every((b) => !isPlaceholder(b.url));
  return (
    <div className={className}>
      <p className="hb-store-label">{live ? "Get the Paraa app" : "Get the Paraa app (coming soon)"}</p>
      <ul className="hb-store-list">
        {BADGES.map(({ url, name, small, big, Glyph }) => {
          const inner = (
            <>
              <Glyph />
              <span className="hb-badge-text" aria-hidden>
                <span>{small}</span>
                <b>{big}</b>
              </span>
            </>
          );
          return (
            <li key={name}>
              {isPlaceholder(url) ? (
                <a role="link" aria-disabled="true" aria-label={`${big}, coming soon`} tabIndex={0} className="hb-badge">
                  {inner}
                </a>
              ) : (
                <a href={url} target="_blank" rel="noopener noreferrer" aria-label={name} className="hb-badge">
                  {inner}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
