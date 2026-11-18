import { SITE_URL } from "@/lib/site-url";

// Organization JSON-LD. Brand name only: no legal name, CIN or address until the owner supplies them.
export function OrganizationJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Paraa Capital",
    url: SITE_URL,
    logo: `${SITE_URL}/icon.png`,
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\u003c") }}
    />
  );
}
