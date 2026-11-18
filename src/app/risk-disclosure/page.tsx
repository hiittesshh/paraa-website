// Risk disclosure (a separate route). A DRAFT scaffold pending legal review, set noindex until then. Plain words;
// the sentences the site already has come from the disclosure registry (R15). Tax is a marker, not a statement of
// law. The ASCI crypto line is not repeated here: the footer renders it once on every page (R14).
import type { Metadata } from "next";
import { Disclosure } from "@/components/ui/disclosure";
import { TextLink } from "@/components/ui/link";
import { DraftNotice, LegalSections, PageIntro, PageShell } from "@/components/site/page-shell";

export const metadata: Metadata = {
  title: "Risk disclosure (draft)",
  description: "The risks of investing in the Paraa Capital basket, in plain words. Draft, waiting for legal review.",
  robots: { index: false, follow: false },
};

export default function RiskDisclosurePage() {
  return (
    <PageShell>
      <PageIntro
        id="risk-title"
        title="Risk disclosure"
        lede="What can go wrong when you invest in the basket, in plain words."
      />
      <DraftNotice what="A lawyer has not yet checked this page." />
      <LegalSections
        sections={[
          {
            id: "lose-money",
            title: "You can lose money",
            body: (
              <>
                <Disclosure id="lose-money-v2" as="p" />
                <p>
                  What you get back can be less than what you put in, including the whole amount. Nobody promises you a
                  return, and some years the basket falls.
                </p>
              </>
            ),
          },
          {
            id: "what-it-follows",
            title: "What the basket follows",
            body: (
              <>
                <p>
                  The basket follows US stocks, gold and crude oil through derivative contracts. A derivative contract
                  is an agreement whose value follows a price.
                </p>
                <Disclosure id="hold-units-cell-v1" as="p" />
                <p>You do not own the shares, the gold or the oil. You hold units of the basket.</p>
              </>
            ),
            missing: ["who is on the other side of these contracts, and the extra risks that brings"],
          },
          {
            id: "rupee",
            title: "The US dollar and the rupee",
            body: (
              <>
                <p>The basket is valued in US dollars, so the rupee affects what your units are worth.</p>
                <Disclosure id="rupee-both-v1" as="p" />
                <p>
                  Both can happen in the same period as a fall in the basket itself, so the rupee can add to a loss or
                  soften it.
                </p>
              </>
            ),
          },
          {
            id: "no-returns",
            title: "No returns are promised",
            body: (
              <>
                <p>
                  Past results do not predict future results. Bad years happen. The bad-year calculator on our home page
                  is an example, not a forecast, and it is not the basket&rsquo;s past record.
                </p>
                <Disclosure id="scenarios-v1" as="p" />
                <TextLink variant="standalone" href="/#numbers">
                  See the bad-year calculator
                </TextLink>
              </>
            ),
          },
          {
            id: "lock-in",
            title: "Getting your money out takes time",
            body: (
              <>
                <Disclosure id="no-shortcut-v1" as="p" />
                <Disclosure id="withdraw-cell-v1" as="p" />
              </>
            ),
            missing: ["how long an investment takes to mature", "any cost or limit when you withdraw"],
          },
          {
            id: "tax",
            title: "Tax",
            body: (
              <>
                <p>
                  Tax can reduce what you keep. Which rules apply to the basket, and at what rate, has to be confirmed
                  by a chartered accountant or lawyer before we say it here.
                </p>
              </>
            ),
            missing: [
              "which tax rule applies to profit from the basket, confirmed by a CA or lawyer",
              "whether tax is deducted at source, and how",
              "whether the rule depends on the kind of income you have",
            ],
          },
          {
            id: "not-advice",
            title: "Not personal advice",
            body: (
              <>
                <p>
                  Nothing on this site is personal investment advice. If you want to talk to a chartered accountant,
                  you can send a question from the home page.
                </p>
                <Disclosure id="ca-paid-v1" as="p" />
              </>
            ),
          },
        ]}
      />
      <div className="container-page pb-16 pt-6">
        <TextLink variant="standalone" href="/terms">
          Read the terms of use
        </TextLink>
      </div>
    </PageShell>
  );
}
