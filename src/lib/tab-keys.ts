// Keyboard moves in a tab list (WAI-ARIA APG Tabs pattern, automatic activation): the arrows move to the
// next or previous tab and wrap at the ends, Home and End go to the first and last tab. Any other key is
// left to the browser. Used by the basket switch (components/home/basket-switch.tsx).

/** The index of the tab `key` moves to from tab `current` of `count`, or null when the key isn't a tab move. */
export function tabIndexForKey(key: string, current: number, count: number): number | null {
  if (count <= 0 || current < 0 || current >= count) return null;
  const last = count - 1;
  switch (key) {
    case "ArrowRight":
      return current === last ? 0 : current + 1;
    case "ArrowLeft":
      return current === 0 ? last : current - 1;
    case "Home":
      return 0;
    case "End":
      return last;
    default:
      return null;
  }
}
