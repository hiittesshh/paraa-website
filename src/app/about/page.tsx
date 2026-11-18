// About us (a separate route). Plain words for a first-time investor. The company facts we don't have
// (legal name, registration ID, address, email, phone) stay as <Pending> markers: nothing here is invented
// (README, "Unfinished facts"). Risk wording follows the copy rulebook: no promised returns, both rupee
// directions, and the loss of money said plainly.
import type { Metadata } from "next";
import { PageIntro, PageShell, Pending } from "@/components/site/page-shell";
import { TextLink } from "@/components/ui/link";
import { Section } from "@/components/ui/section";
import { SectionHeader } from "@/components/ui/section-header";
import { FIU_REG_NO } from "@/lib/links";

export const metadata: Metadata = {
  title: "About Paraa Capital",
  description: "What Paraa Capital does, how it works in plain words, and who runs it.",
};

const FACTS: readonly { term: string; what: string }[] = [
  { term: "Legal entity name", what: "the company's full registered name" },
  { term: "Registration ID", what: "company registration number (CIN) or equivalent" },
  { term: "Registered address", what: "the registered office address" },
  { term: "Contact email", what: "the official support email address" },
  { term: "Contact phone", what: "the official support phone number" },
];

export default function AboutPage() {
  return (
    <PageShell>
      <PageIntro
        id="about-title"
        title="About Paraa Capital"
        lede="Two baskets for residents of India: one follows US stocks, gold and crude oil, and one holds debt and arbitrage funds."
      />

      <Section id="what-we-do" labelledBy="what-we-do-h">
        <SectionHeader id="what-we-do-h" title="What we do" layout="stack" />
        <div className="max-w-[64ch] space-y-4 text-body-lg text-muted-foreground">
          <p>
            You add money in rupees, and you take it out in rupees. In between, your money goes into the basket you choose. One
            follows US stocks, gold and crude oil. The other holds debt funds and arbitrage funds.
          </p>
          <p>You hold units of the basket. In the US stocks, gold and crude oil basket, you do not hold the shares, the gold or the oil themselves.</p>
          <p className="font-semibold text-foreground">
            You can lose money in either basket. The US stocks, gold and crude oil basket is valued in US dollars: a weaker rupee raises its value in rupees, and a
            stronger rupee lowers it.
          </p>
          <p>
            {FIU_REG_NO ? (
              <>
                Paraa Capital is registered with FIU-IND (registration number{" "}
                <strong className="text-foreground">{FIU_REG_NO}</strong>). That registration is for
                anti-money-laundering reporting. It does not mean any government body has approved this investment.
              </>
            ) : (
              <>
                FIU-IND registration number: <Pending what="the FIU-IND registration number" />
              </>
            )}
          </p>
        </div>
      </Section>

      <Section id="how-short" labelledBy="how-short-h" tone="alt">
        <SectionHeader id="how-short-h" title="How it works, in short" layout="stack" />
        <p className="max-w-[64ch] text-body-lg text-muted-foreground">
          You send rupees and you are given units of the basket you choose. For the US stocks, gold and crude oil basket, your rupees are turned into US dollars first. When you
          want your money back, the units are sold and you receive rupees. What you get back can be more or less than
          you put in.
        </p>
        <TextLink variant="standalone" href="/#how" className="mt-4">
          See the steps
        </TextLink>
      </Section>

      <Section id="who-runs-it" labelledBy="who-runs-it-h">
        <SectionHeader
          id="who-runs-it-h"
          title="Who runs Paraa Capital"
          lede="These details are still being confirmed. We show only what we can prove."
          layout="stack"
        />
        <dl className="grid max-w-[64ch] gap-x-8 gap-y-5 sm:grid-cols-[14rem_1fr]">
          {FACTS.map((f) => (
            <div key={f.term} className="contents">
              <dt className="text-body-lg font-semibold text-foreground">{f.term}</dt>
              <dd className="text-body-lg text-muted-foreground">
                <Pending what={f.what} />
              </dd>
            </div>
          ))}
        </dl>
      </Section>
    </PageShell>
  );
}
