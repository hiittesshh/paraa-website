// Splits a formatted figure around its rupee signs, so components/ui/money.tsx can set ₹ in Poppins beside Cinzel digits.

export type FigurePart = { text: string; rupee: boolean };

/** "−₹2,472" → ["−", "₹", "2,472"], each marked. Joining the texts gives back the input exactly. */
export function splitRupee(figure: string): FigurePart[] {
  return figure
    .split(/(₹)/)
    .filter((text) => text !== "")
    .map((text) => ({ text, rupee: text === "₹" }));
}
