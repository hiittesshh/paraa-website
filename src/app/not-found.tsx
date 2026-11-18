// The 404 page: same frame as the inner pages, plain words, one way home.
import type { Metadata } from "next";
import { PageShell } from "@/components/site/page-shell";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found | Paraa Capital",
};

export default function NotFound() {
  return (
    <PageShell>
      <section aria-labelledby="not-found-title" className="pt-16 pb-24 lg:pt-24">
        <div className="container-page">
          <p className="text-body-lg font-semibold text-muted-foreground">Error 404</p>
          <h1 id="not-found-title" tabIndex={-1} className="type-display mt-3 max-w-[24ch] outline-none">
            We can’t find that page
          </h1>
          <p className="mt-5 max-w-[56ch] text-body-xl text-muted-foreground">
            The link may be old, or the address may have a typo. Paraa Capital’s main page is a good place to start.
          </p>
          <div className="mt-8">
            <ButtonLink variant="primary" size="lg" href="/">
              Go to the home page
            </ButtonLink>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
