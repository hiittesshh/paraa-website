// "What a dollar cost in rupees" (#rupee), a Server Component. It renders only once the owner supplies a real RBI/FBIL
// series and its source (RUPEE_SOURCE in lib/rupee.ts). Until then it renders nothing, except with ?prototypes, where
// rupee-example.tsx shows it on the illustrative series with an Example tag.
import { RUPEE_SOURCE } from "@/lib/rupee";
import { RupeeExample } from "./rupee-example";
import { RupeeSection } from "./rupee-section";

export function Rupee() {
  return RUPEE_SOURCE ? <RupeeSection source={RUPEE_SOURCE} /> : <RupeeExample />;
}
