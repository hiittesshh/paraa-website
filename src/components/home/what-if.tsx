"use client";

// "What could a bad year do to your money?": the shell around the 3D basket. The card, its heading and limit, the
// readout, the footnote and the live region live here; the basket asks for the amount and the scenario itself.
// Owner, 19 Nov 2026: only the 3D basket is kept. The other prototypes (tiles, one at a time, guided, story), their
// review toggle and ?badyear= were removed; they're in git history.
//
// No-JS: the server renders the basket in its default state. The controls move natively but the result doesn't
// update; the section's <noscript> line says so.
import { Disclosure } from "@/components/ui/disclosure";
import { Panel } from "@/components/ui/panel";
import { ResultReadout } from "@/components/ui/tool-result";
import { useBadYear } from "./bad-year/model";
import { Basket3DPrototype } from "./bad-year/basket3d";

export function WhatIf() {
  const m = useBadYear();

  return (
    <Panel id="what-if" className="lg:p-8" onPointerUp={m.live.flush} onKeyUp={m.live.flush}>
      <ResultReadout>
        Example result: <span className="font-semibold text-foreground">{m.value}</span> ({m.change})
      </ResultReadout>

      <div>
        <h3 id="what-if-title" tabIndex={-1} className="type-heading">
          What could a bad year do to your money?
        </h3>
        <Disclosure id="scenarios-v1" as="p" className="mt-1 max-w-[62ch] text-body-md text-muted-foreground" />
      </div>

      <Basket3DPrototype m={m} />

      <div className="mt-5">
        <Disclosure id="whatif-foot-v1" as="p" className="text-body-md text-muted-foreground" />
      </div>

      {m.live.region}
    </Panel>
  );
}
