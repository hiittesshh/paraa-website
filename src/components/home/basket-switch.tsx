"use client";

// The basket switch in What you're buying (owner, 18 Nov 2026: a tab switch combined with a one-scroll story; then a light
// section with picture-led tabs). Two equal tab cards above the selected basket's scroll story, built to the WAI-ARIA APG
// Tabs pattern with automatic activation: role tablist / tab / tabpanel, aria-selected, aria-controls, a roving tabindex,
// ←/→ (wrapping), Home and End.
//
// Each tab is one button: a card led by the basket's illustration (decorative), its name in large type and one "Follows"
// line, and directly under the card, the basket's "What can go wrong" line. Both risk lines are always on screen at the same
// size, weight and position, selected or not. The selected card has a thick gold outline, a check badge (an empty ring on
// the other card, so the state never rests on colour alone) and a notch pointing down at the story. The tab's accessible
// name is the basket's name; the "Follows" and risk lines are its description.
//
// Below the tabs, both panels are rendered (so the page works without JS, see basket.tsx); the unselected one is `hidden`
// and its PinnedScroll inactive (no listeners, no measuring). Selecting a tab shows its panel and activates its story,
// which measures afresh and opens on its first scene (the tabs sit above the story, so the scroll position is above its
// track). Nothing here moves the page or touches the URL: a switch changes the story's height, which only moves what is
// below it. The units chain after the panels (on an ink band) follows the selected basket too.
import { Check } from "lucide-react";
import { useState, type KeyboardEvent, type ReactNode } from "react";
import { PinnedScroll } from "@/components/motion/pinned-scroll";
import { tabIndexForKey } from "@/lib/tab-keys";

export type BasketStory = {
  /** Short id, used in the element ids ("usgo", "debtarb"). */
  key: string;
  name: string;
  follows: string;
  /** The tab card's illustration (decorative). */
  art: ReactNode;
  /** The "What can go wrong" disclosure, rendered as a span (it sits inside the tab's button). */
  risk: ReactNode;
  /** The PinnedScroll's props for this basket's story. */
  story: { id: string; labelledBy: string; count: number; frame: ReactNode; children: ReactNode; after: ReactNode };
  /** Without JS only: the basket's heading, "Follows" and risk text above its story (the tabs are hidden then). */
  noScriptHead: ReactNode;
  /** This basket's chain in the units block after the panels. */
  chain: ReactNode;
};

export function BasketSwitch({
  baskets,
  note,
  unitsHead,
  unitsExtra,
}: {
  baskets: readonly BasketStory[];
  /** Once, after the panels (the not-advice line). */
  note: ReactNode;
  /** The units block's statement; the selected basket's chain follows it. */
  unitsHead: ReactNode;
  /** Anything else in the units block (the ?scenes switcher). */
  unitsExtra?: ReactNode;
}) {
  const [selected, setSelected] = useState(0);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const next = tabIndexForKey(event.key, tabs.indexOf(event.target as HTMLButtonElement), tabs.length);
    if (next === null) return;
    event.preventDefault();
    tabs[next].focus();
    setSelected(next);
  };

  return (
    <>
      <div className="container-page">
        <div role="tablist" aria-label="The two baskets" className="bk-tabs" onKeyDown={onKeyDown}>
          {baskets.map((b, i) => {
            const on = i === selected;
            return (
              <button
                key={b.key}
                type="button"
                role="tab"
                id={`bk-tab-${b.key}`}
                aria-selected={on}
                aria-controls={`bk-panel-${b.key}`}
                aria-labelledby={`bk-name-${b.key}`}
                aria-describedby={`bk-follows-${b.key} bk-risk-${b.key}`}
                tabIndex={on ? 0 : -1}
                className="bk-tab"
                onClick={() => setSelected(i)}
              >
                <span className="bk-card">
                  <span className="bk-pic" aria-hidden>
                    {b.art}
                    <span className="bk-check">
                      <Check size={20} strokeWidth={3} />
                    </span>
                  </span>
                  <span id={`bk-name-${b.key}`} className="bk-tab-name">
                    {b.name}
                  </span>
                  <span id={`bk-follows-${b.key}`} className="bk-follows">
                    <span className="bk-k">Follows</span> {b.follows}
                  </span>
                </span>
                <span id={`bk-risk-${b.key}`} className="bk-risk-line">
                  <span className="bk-k">What can go wrong:</span> {b.risk}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      {baskets.map((b, i) => (
        <div
          key={b.key}
          role="tabpanel"
          id={`bk-panel-${b.key}`}
          aria-labelledby={`bk-name-${b.key}`}
          tabIndex={0}
          hidden={i !== selected}
          data-bk-panel=""
          className="bk-panel"
        >
          {b.noScriptHead}
          <PinnedScroll {...b.story} className="mk" active={i === selected} />
        </div>
      ))}
      {note}
      <div className="theme-deep bk-units">
        <div className="container-page mk-units">
          {unitsExtra}
          {unitsHead}
          {baskets.map((b, i) => (
            <div key={b.key} hidden={i !== selected} data-bk-chain="">
              {b.chain}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
