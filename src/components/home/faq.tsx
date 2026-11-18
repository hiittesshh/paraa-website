// Questions before you invest (spec §6.7), a Server Component: native <details>, so it works with JS off,
// several items may be open at once, and Chrome's find-in-page opens a matching closed item. The first
// question ("What is Paraa, and what do I actually own?") is open. Each item's id is faq-{slug}: #faq-{slug}
// links open it (HashHandler). The heading isn't sticky.
//
// Nine merged questions (owner, 18 Nov 2026: too many before), each answer a few short lines. Facts only the
// owner can supply (minimum, fees, maturity, early exit, where money is held) come from src/lib/facts.ts; while
// one is null the line says "We haven't published ... yet" and nothing is invented. Not on the page: "Can I
// invest every month?" (no monthly plan is stated) and how Paraa makes money.
import type { ReactNode } from "react";
import { Disclosure } from "@/components/ui/disclosure";
import { FaqItem, FaqList } from "@/components/ui/faq-item";
import { TextLink } from "@/components/ui/link";
import { Section } from "@/components/ui/section";
import { FACTS, factOr, factsOr } from "@/lib/facts";
import { APP_STORE_URL, FIU_REG_NO, PLAY_STORE_URL, SHOW_CYBERCRIME_HELPLINE } from "@/lib/links";
import { CTA } from "@/lib/nav";

const NOT_YET = (what: string) => `We haven’t published ${what} yet.`;
// Same test as the hero's store badges: a placeholder URL means the app is not live.
const APP_IS_LIVE = !APP_STORE_URL.includes("placeholder") && !PLAY_STORE_URL.includes("placeholder");

/** One short line of an answer, on its own row. */
function Line({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <span className="mt-2 block first:mt-0">
      {label && <strong className="font-semibold text-foreground">{label} </strong>}
      {children}
    </span>
  );
}

const ITEMS: readonly { slug: string; question: string; answer: ReactNode }[] = [
  {
    slug: "what",
    question: "What is Paraa, and what do I actually own?",
    answer: (
      <>
        <Line>
          Paraa has two baskets, for residents of India. One follows US stocks, gold and crude oil. The other holds debt
          funds and arbitrage funds. You add money in rupees and withdraw in rupees.
        </Line>
        <Line label="You own:">
          Units of the basket you choose. In the US stocks, gold and crude oil basket, that means not the shares, gold or
          oil: the basket follows them through derivative contracts (agreements whose value follows a price).
        </Line>
        <Line label="Price:">
          Each unit of the US stocks, gold and crude oil basket has one price, set once a day, in US dollars. Weekends
          and holidays keep the last price. {NOT_YET("how the debt and arbitrage basket is priced")}
        </Line>
        <Line>
          <TextLink href="/about">More about Paraa</TextLink>
        </Line>
      </>
    ),
  },
  {
    slug: "minimum",
    question: "What is the minimum I can invest, and are there any charges?",
    answer: (
      <>
        <Line label="Minimum:">{factOr(FACTS.minimumAmount, NOT_YET("the minimum amount"))}</Line>
        <Line label="Charges:">{factOr(FACTS.fees, NOT_YET("the fees and charges"))}</Line>
      </>
    ),
  },
  {
    slug: "who-can",
    question: "Who can invest?",
    answer: (
      <>
        <Line>Paraa is for residents of India.</Line>
        <Line>
          To open an account you verify who you are in the Paraa app, with your PAN, Aadhaar through DigiLocker and a
          face scan.
        </Line>
        <Line>We haven’t published any age limit or other conditions yet.</Line>
      </>
    ),
  },
  {
    slug: "money-out",
    question: "Can I take my money out any time?",
    answer: (
      <>
        <Line>
          Not any time. Each investment has a maturity date. When it matures, redeem it, which moves it to your Paraa
          wallet. Then withdraw in rupees to a verified bank account in your name.
        </Line>
        <Line label="Added but not invested?">
          Money you add to your wallet has to be invested first. You can withdraw it after that investment matures and
          you redeem it. There’s no shortcut back.
        </Line>
        <Line>These terms may differ by basket.</Line>
        <Line label="US stocks, gold and crude oil basket, maturity:">
          {factOr(FACTS.maturity, NOT_YET("how long an investment takes to mature"))}
        </Line>
        <Line label="US stocks, gold and crude oil basket, leaving early:">
          {factOr(FACTS.earlyExit, NOT_YET("what happens if you want money out before maturity"))}
        </Line>
        <Line label="Debt and arbitrage basket:">
          {factsOr(
            [FACTS.basket2Maturity, FACTS.basket2EarlyExit],
            NOT_YET("how long it takes to mature, or what happens if you want money out early"),
          )}
        </Line>
      </>
    ),
  },
  {
    slug: "returns",
    question: "How much will I make, and what can go wrong?",
    answer: (
      <>
        <Line>
          We can’t say, and nobody can promise you a return. You can lose money, including the whole amount. Past
          results don’t predict future ones, and we haven’t published either basket’s past returns.
        </Line>
        <Line label="The rupee, for the US stocks, gold and crude oil basket:">
          US stocks, gold and crude oil are mostly priced in dollars. A weaker rupee raises your investment’s rupee
          value, and a stronger rupee lowers it.
        </Line>
        <Line>
          The <TextLink href="/#numbers">bad-year calculator</TextLink> shows made-up examples, not a forecast.
        </Line>
      </>
    ),
  },
  {
    slug: "tax",
    question: "How is it taxed?",
    answer: (
      <>
        It depends on your own situation, and it may differ by basket, so we can’t give you a figure. Indian tax rules for investments like this are
        specific. They can include rules for virtual digital assets and for tax deducted at source (TDS). A chartered
        accountant can tell you what applies to you, so ask before you invest. This isn’t tax advice.
      </>
    ),
  },
  {
    slug: "held",
    question: "Where is my money held, and who runs Paraa?",
    answer: (
      <>
        <Line label="Where it’s held:">{factOr(FACTS.custody, NOT_YET("who holds the money, or where"))}</Line>
        <Line>
          <Disclosure id="fiu-band-v1" as="span" />
          {FIU_REG_NO && <span className="num"> Registration no. {FIU_REG_NO}.</span>}
        </Line>
        <Line label="Who runs it:">
          We haven’t published the company’s legal name, registration ID or address yet.{" "}
          <TextLink href="/about">About Paraa</TextLink>
        </Line>
      </>
    ),
  },
  {
    slug: "real",
    question: "How do I know it’s really Paraa, and how do I report fraud or contact you?",
    answer: (
      <>
        <Line>
          We never ask you to share your OTP or PIN by call or message, or to pay into a personal account. If someone
          does, it isn’t us.
        </Line>
        <Line>Withdrawals go only to a verified bank account in your own name.</Line>
        {SHOW_CYBERCRIME_HELPLINE && <Line>To report fraud, call 1930 or go to cybercrime.gov.in.</Line>}
        <Line label="Contact:">
          We haven’t published a phone number, email or address yet. You can send us your question using the link next
          to this list.
        </Line>
        <Line>
          See <TextLink href="/#security">how we protect you</TextLink>.
        </Line>
      </>
    ),
  },
  {
    slug: "app",
    question: "Where do I get the app, and who reads my question?",
    answer: (
      <>
        <Line label="The app:">
          {APP_IS_LIVE
            ? "Use the App Store or Google Play badges at the top of this page."
            : "It’s coming soon. The store badges at the top of this page will link to it when it’s live."}
        </Line>
        <Line label="Your question:">
          A chartered accountant (CA) reads it, and we contact you about it. <Disclosure id="ca-paid-v1" as="span" />
        </Line>
      </>
    ),
  },
];

export function Faq() {
  return (
    <Section id="faq" labelledBy="faq-title">
      <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="mb-8 lg:mb-0">
          <div className="lg:tall:sticky lg:tall:top-[calc(var(--header-h)+2rem)]">
            <h2 id="faq-title" tabIndex={-1} className="type-title max-w-[24ch]">
              Questions before you invest
            </h2>
            <p className="mt-4 text-body-xl text-muted-foreground">Short answers to check before you decide.</p>
            <p className="mt-6 text-body-lg text-copy">
              Don’t see yours? You can <TextLink href={CTA.href}>send us your question</TextLink>. You don’t need an
              account.
            </p>
          </div>
        </div>

        <FaqList>
          {ITEMS.map((item, i) => (
            <FaqItem key={item.slug} slug={item.slug} question={item.question} open={i === 0}>
              <p>{item.answer}</p>
            </FaqItem>
          ))}
        </FaqList>
      </div>
    </Section>
  );
}
