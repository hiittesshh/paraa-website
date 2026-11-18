// Terms of use (a separate route). A DRAFT scaffold pending legal review, set noindex until then. Every fact or
// clause only a lawyer or the company can supply is a <Pending> marker; nothing is invented.
import type { Metadata } from "next";
import { TextLink } from "@/components/ui/link";
import { DraftNotice, LegalSections, PageIntro, PageShell } from "@/components/site/page-shell";

export const metadata: Metadata = {
  title: "Terms of use (draft)",
  description: "The terms for using Paraa Capital, in plain words. Draft, waiting for legal review.",
  robots: { index: false, follow: false },
};

export default function TermsPage() {
  return (
    <PageShell>
      <PageIntro
        id="terms-title"
        title="Terms of use"
        lede="The rules for using Paraa Capital, in plain words."
      />
      <DraftNotice what="A lawyer has not yet checked these terms." />
      <LegalSections
        sections={[
          {
            id: "who-we-are",
            title: "Who we are",
            body: <p>These terms are between you and the company that runs Paraa Capital.</p>,
            missing: ["the company's full legal name", "its registration ID and registered address"],
          },
          {
            id: "who-can-use",
            title: "Who can use Paraa",
            body: (
              <>
                <p>Paraa Capital is for residents of India.</p>
              </>
            ),
            missing: [
              "the minimum age and other conditions to open an account",
              "the identity checks (KYC) you must pass",
              "who cannot use Paraa",
            ],
          },
          {
            id: "the-basket",
            title: "What the basket is",
            body: (
              <>
                <p>
                  The basket follows US stocks, gold and crude oil. When you invest, you buy units of the basket. You do
                  not own the shares, the gold or the oil themselves.
                </p>
                <p>Your units can be worth more or less than what you paid.</p>
              </>
            ),
            missing: ["the legal form of a unit and what rights it gives you"],
          },
          {
            id: "fees",
            title: "Fees",
            body: <p>Every fee will be shown in rupees, before you invest.</p>,
            missing: ["each fee, its amount and when it is charged"],
          },
          {
            id: "withdrawals",
            title: "Withdrawals",
            body: (
              <>
                <p>
                  Money goes out only to a bank account in your own name that we have verified. We do not pay anyone
                  else.
                </p>
                <p>Money you invest has to mature and be redeemed before you can withdraw it.</p>
              </>
            ),
            missing: ["the steps and time a withdrawal takes", "what happens if a bank account cannot be verified"],
          },
          {
            id: "risks",
            title: "Risks",
            body: (
              <>
                <p>You can lose money. Read the risk disclosure before you invest.</p>
                <TextLink variant="standalone" href="/risk-disclosure">
                  Read the risk disclosure
                </TextLink>
              </>
            ),
          },
          {
            id: "liability",
            title: "Our responsibility to you",
            body: <p>This section will say what we are and are not responsible for.</p>,
            missing: ["the limits on our liability, written by a lawyer"],
          },
          {
            id: "law",
            title: "Which law applies",
            body: <p>This section will say which country&rsquo;s law covers these terms and where disputes are heard.</p>,
            missing: ["the governing law", "the courts or arbitration that will settle disputes"],
          },
        ]}
      />
      <div className="container-page pb-16 pt-6">
        <TextLink variant="standalone" href="/privacy">
          Read the privacy notice
        </TextLink>
      </div>
    </PageShell>
  );
}
