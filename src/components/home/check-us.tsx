// "Check us" (#check-us): the wide block in Security that replaces the outlined "Registered with FIU-IND" tile once
// the owner supplies any of the new values (src/lib/links.ts). Every line shows only when its value exists.
//
// The FIU rules (build brief, Round 10): the button opens the FIU's own page in a new tab and says so; its label never
// says verified, approved or certified; no FIU logo or emblem; and the fiu-band-v1 sentence sits directly beside it.
// The #security-registration anchor (hero fact cell, FAQ) now lives on the FIU sub-heading in this block.
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Disclosure } from "@/components/ui/disclosure";
import { ButtonLink } from "@/components/ui/button";
import { TextLink } from "@/components/ui/link";
import { ExampleTag } from "@/components/ui/tag";
import {
  APP_URL,
  CIN,
  FIU_CHECK_URL,
  FIU_REG_NO,
  GRIEVANCE_CONTACT,
  GRIEVANCE_ESCALATION,
  GRIEVANCE_OFFICER,
  LEGAL_ENTITY_NAME,
  MCA_LOOKUP_URL,
} from "@/lib/links";
import { cn } from "@/lib/utils";

export type CheckUsValues = {
  entityName: string | null;
  cin: string | null;
  mcaUrl: string | null;
  fiuRegNo: string | null;
  grievanceOfficer: string | null;
  grievanceContact: string | null;
  grievanceEscalation: string | null;
  appUrl: string | null;
  fiuCheckUrl: string | null;
};

/** The owner-supplied values, as set in lib/links.ts. */
export const CHECK_US_VALUES: CheckUsValues = {
  entityName: LEGAL_ENTITY_NAME,
  cin: CIN,
  mcaUrl: MCA_LOOKUP_URL,
  fiuRegNo: FIU_REG_NO,
  grievanceOfficer: GRIEVANCE_OFFICER,
  grievanceContact: GRIEVANCE_CONTACT,
  grievanceEscalation: GRIEVANCE_ESCALATION,
  appUrl: APP_URL,
  fiuCheckUrl: FIU_CHECK_URL,
};

const filled = (s: string | null): s is string => s !== null && s.trim() !== "";

/** True when anything beyond the FIU number is supplied; otherwise Security keeps its plain FIU tile. */
export function hasCheckUsData(v: CheckUsValues): boolean {
  return [v.entityName, v.cin, v.mcaUrl, v.grievanceOfficer, v.grievanceContact, v.grievanceEscalation, v.appUrl, v.fiuCheckUrl].some(filled);
}

/** "https://www.fiuindia.gov.in/x" → "fiuindia.gov.in", so the button says where it really goes. */
export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-body-md text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-body-lg">{children}</dd>
    </div>
  );
}

export function CheckUsBlock({ values: v, example = false }: { values: CheckUsValues; example?: boolean }) {
  const hasEntity = filled(v.entityName) || filled(v.cin);
  const hasGrievance = filled(v.grievanceOfficer) || filled(v.grievanceContact) || filled(v.grievanceEscalation);
  const hasChannels = filled(v.appUrl);
  const hasLines = hasEntity || hasGrievance || hasChannels;
  const fiuHost = filled(v.fiuCheckUrl) ? hostOf(v.fiuCheckUrl) : null;

  return (
    <li
      id="check-us"
      aria-labelledby="check-us-title"
      className="flex flex-col rounded-2xl bg-card p-6 shadow-panel forced-colors:border sm:p-8 lg:col-span-12 lg:p-10"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h3 id="check-us-title" tabIndex={-1} className="type-heading">
          Check us
        </h3>
        {example && <ExampleTag />}
      </div>

      {/* The FIU registration, its limit and the button that checks it: the limit sits beside the button. */}
      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-12">
        <div>
          <h4 id="security-registration" tabIndex={-1} className="type-subhead">
            Registered with FIU-IND
          </h4>
          <Disclosure id="fiu-band-v1" as="p" className="mt-2 max-w-[60ch] text-body-lg text-copy" />
          {filled(v.fiuRegNo) && <p className="mt-3 text-body-md text-muted-foreground num">Registration no. {v.fiuRegNo}</p>}
        </div>
        {filled(v.fiuCheckUrl) && fiuHost && (
          <div className="flex flex-col items-start gap-2">
            <ButtonLink
              variant="secondary"
              size="lg"
              href={v.fiuCheckUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-describedby="fiu-check-host"
            >
              Check the FIU-IND list
              <ArrowUpRight aria-hidden />
              <span className="sr-only"> (opens in a new tab)</span>
            </ButtonLink>
            <p id="fiu-check-host" className="flex flex-wrap items-center gap-2 text-body-md text-muted-foreground">
              Opens {fiuHost}
              {example && <ExampleTag />}
            </p>
          </div>
        )}
      </div>

      {hasLines && (
        <dl className={cn("mt-8 grid gap-x-10 gap-y-6 border-t pt-8 sm:grid-cols-2", hasEntity && hasGrievance && hasChannels && "lg:grid-cols-3")}>
          {hasEntity && (
            <Line label="Legal entity">
              {filled(v.entityName) && <span className="font-semibold">{v.entityName}</span>}
              {filled(v.cin) && (
                <span className="block text-body-md text-copy num">
                  CIN {v.cin}
                  {filled(v.mcaUrl) && (
                    <>
                      {" · "}
                      <TextLink external href={v.mcaUrl}>
                        Look it up on MCA
                      </TextLink>
                    </>
                  )}
                </span>
              )}
            </Line>
          )}
          {hasGrievance && (
            <Line label="Grievance officer">
              {filled(v.grievanceOfficer) && <span className="font-semibold">{v.grievanceOfficer}</span>}
              {filled(v.grievanceContact) && (
                <span className="block text-body-md text-copy">
                  {EMAIL.test(v.grievanceContact.trim()) ? (
                    <TextLink href={`mailto:${v.grievanceContact.trim()}`}>{v.grievanceContact.trim()}</TextLink>
                  ) : (
                    v.grievanceContact
                  )}
                </span>
              )}
              {filled(v.grievanceEscalation) && (
                <span className="mt-1 block text-body-md text-copy">If that doesn’t settle it: {v.grievanceEscalation}</span>
              )}
            </Line>
          )}
          {hasChannels && filled(v.appUrl) && (
            <Line label="Official channels">
              <TextLink external href={v.appUrl}>
                {hostOf(v.appUrl)}
              </TextLink>
              <span className="mt-1 block text-body-md text-copy">We never ask for your OTP or PIN.</span>
            </Line>
          )}
        </dl>
      )}
    </li>
  );
}
