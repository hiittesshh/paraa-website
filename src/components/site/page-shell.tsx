// The frame an inner page shares with the homepage: skip link, header, <main>, scroll state, footer. Also
// <Pending>, the marker for a fact only the company can supply (README, "Unfinished facts"). It prints
// "To be confirmed" in plain words and never uses the bracket form that scripts/todo-guard.mjs stops a
// production build on, so an unfinished fact is visible to a reviewer without blocking a release by itself.
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader, SkipLink, TopSentinel } from "@/components/site/header";
import { ScrollState } from "@/components/site/scroll-state";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SkipLink />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <TopSentinel />
        {children}
      </main>
      <ScrollState />
      <SiteFooter />
    </>
  );
}

/** A fact the company has not supplied yet. `what` says which fact, so a reviewer can find it. */
export function Pending({ what }: { what: string }) {
  return (
    <span className="rounded-xs border border-dashed border-foreground px-1.5 font-semibold text-foreground">
      To be confirmed<span className="sr-only">: {what}</span>
      <span aria-hidden className="font-normal text-muted-foreground">
        {" "}
        ({what})
      </span>
    </span>
  );
}

/** A legal page that a lawyer has not reviewed yet. Said plainly at the top, so nobody reads it as final. */
export function DraftNotice({ what }: { what: string }) {
  return (
    <div className="container-page">
      <p
        role="note"
        className="max-w-[64ch] rounded-md border border-dashed border-foreground p-4 text-body-lg text-foreground"
      >
        <strong>Draft, waiting for legal review.</strong> {what} It is not final, and nothing here is legal advice or
        a contract yet.
      </p>
    </div>
  );
}

export type LegalSectionContent = {
  id: string;
  title: string;
  /** Plain-words paragraphs and lists. */
  body: ReactNode;
  /** Facts a lawyer or the company must supply, one marker each. */
  missing?: readonly string[];
};

/** The sections of a legal page: a heading, plain words, then a dashed marker for each fact still missing. */
export function LegalSections({ sections }: { sections: readonly LegalSectionContent[] }) {
  return (
    <>
      {sections.map((s, i) => (
        <section
          key={s.id}
          id={s.id}
          aria-labelledby={`${s.id}-h`}
          className={`py-10 lg:py-12 ${i % 2 ? "theme-alt" : ""}`}
        >
          <div className="container-page">
            <h2 id={`${s.id}-h`} tabIndex={-1} className="type-heading max-w-[40ch] outline-none">
              {s.title}
            </h2>
            <div className="mt-4 max-w-[64ch] space-y-4 text-body-lg text-muted-foreground">{s.body}</div>
            {s.missing?.length ? (
              <ul className="mt-5 max-w-[64ch] space-y-2 text-body-lg">
                {s.missing.map((m) => (
                  <li key={m}>
                    <Pending what={m} />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      ))}
    </>
  );
}

/** The title block of an inner page: the one h1 and a lede of 20 words or fewer (R9). */
export function PageIntro({ id, title, lede }: { id: string; title: string; lede: ReactNode }) {
  return (
    <section aria-labelledby={id} className="pt-16 pb-8 lg:pt-24">
      <div className="container-page">
        <h1 id={id} tabIndex={-1} className="type-display max-w-[24ch] outline-none">
          {title}
        </h1>
        <p className="mt-5 max-w-[56ch] text-body-xl text-muted-foreground">{lede}</p>
      </div>
    </section>
  );
}
