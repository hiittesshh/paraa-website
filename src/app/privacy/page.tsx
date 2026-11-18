// Privacy notice (a separate route). A DRAFT scaffold pending legal review, set noindex until then. It lists what
// the site actually collects (the Ask a CA form fields, KYC in the app); every legal fact is a <Pending> marker.
import type { Metadata } from "next";
import { TextLink } from "@/components/ui/link";
import { DraftNotice, LegalSections, PageIntro, PageShell } from "@/components/site/page-shell";

export const metadata: Metadata = {
  title: "Privacy notice (draft)",
  description: "What Paraa Capital collects about you and why, in plain words. Draft, waiting for legal review.",
  robots: { index: false, follow: false },
};

export default function PrivacyPage() {
  return (
    <PageShell>
      <PageIntro
        id="privacy-title"
        title="Privacy notice"
        lede="What we collect about you, why, and what you can ask us to do."
      />
      <DraftNotice what="A lawyer has not yet checked this notice." />
      <LegalSections
        sections={[
          {
            id: "who",
            title: "Who is responsible for your data",
            body: <p>One company decides how your data is used. That is the company that runs Paraa Capital.</p>,
            missing: ["the company's full legal name and registered address"],
          },
          {
            id: "collect",
            title: "What we collect",
            body: (
              <>
                <p>
                  <strong className="text-foreground">On this website.</strong> If you use the Ask a CA form, we collect
                  your name, mobile number, email address and the question you write.
                </p>
                <p>
                  <strong className="text-foreground">In the app.</strong> To open an account we must check who you are
                  (KYC, short for know your customer). That means identity and bank details.
                </p>
              </>
            ),
            missing: ["the exact KYC documents and details we collect", "what the website records automatically, such as cookies"],
          },
          {
            id: "why",
            title: "Why we collect it",
            body: (
              <ul className="list-disc space-y-2 pl-5">
                <li>To answer your question when you ask a CA.</li>
                <li>To check who you are and meet the law when you open an account.</li>
              </ul>
            ),
            missing: ["every other reason, each tied to its legal basis"],
          },
          {
            id: "share",
            title: "Who we share it with",
            body: <p>We share your data only where it is needed to run the service or the law requires it.</p>,
            missing: [
              "the list of who receives it (for example the CAs who read questions, partners and regulators)",
              "any transfer of data outside India",
            ],
          },
          {
            id: "keep",
            title: "How long we keep it",
            body: <p>We keep your data only as long as we need it for the reasons above.</p>,
            missing: ["the time we keep each kind of data, and the legal record-keeping periods"],
          },
          {
            id: "rights",
            title: "Your rights",
            body: <p>You can ask to see your data, correct it, or have it deleted, and you can withdraw your consent.</p>,
            missing: ["the rights Indian law gives you, confirmed by a lawyer", "how to make a request and how fast we reply"],
          },
          {
            id: "consent",
            title: "Consent for the question form",
            body: (
              <p>
                When you send a question, you agree that we use your name, mobile number, email address and question to
                reply to you. You can send a question from the home page.
              </p>
            ),
            missing: ["the exact consent wording, checked by a lawyer"],
          },
          {
            id: "contact",
            title: "How to reach us",
            body: <p>For any question about your data, or to make a complaint, contact us here.</p>,
            missing: [
              "the contact email and phone number",
              "the name of the grievance officer",
              "how many working days we take to reply, and where to escalate",
            ],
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
