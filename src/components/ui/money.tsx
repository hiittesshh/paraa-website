// A figure set in the heading font. Cinzel has no rupee sign, so ₹ is its own span in Poppins 500 at 0.8 of the figure's
// size (.rs in globals.css) and is never a fallback glyph. Plain text to copy, search and screen readers. Use it wherever
// a ₹ figure sits in an h1 to h3 or a large standalone figure; in Poppins text ₹ is already right.
import { Fragment } from "react";
import { splitRupee } from "@/lib/rupee-sign";

export function Money({ children }: { children: string }) {
  return (
    <>
      {splitRupee(children).map((part, i) =>
        part.rupee ? (
          <span key={i} className="rs">
            {part.text}
          </span>
        ) : (
          <Fragment key={i}>{part.text}</Fragment>
        ),
      )}
    </>
  );
}
