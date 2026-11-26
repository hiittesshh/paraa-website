# Design tokens

The Paraa Capital app theme (owner, 25 Nov 2026). It replaces the brand board of 11 Nov, the rebrand of 23 Nov and every
earlier palette and font in this repo. Plan and decisions: [`plans/paraa-app-theme.md`](plans/paraa-app-theme.md).

Code: [`src/app/globals.css`](../src/app/globals.css). Primitives (`--p-*`) hold the only raw colours. Components read roles
(`--background`, `--primary` ...) where one fits, and a primitive in drawings and one-off pieces. No component may add a raw colour.
Tools that can't read CSS variables (`themeColor`, share images) use [`src/lib/brand-colors.ts`](../src/lib/brand-colors.ts); its test
fails if it ever differs from `globals.css`. SVG and PNG artwork in `src/assets` and `src/app` holds the same values.

## 1. Colour: about 60% stone, 30% white, 10% green, gold as a small accent

| Primitive | Value | Use |
|---|---|---|
| `--p-stone` | `#F2F0EA` | Page background |
| `--p-white` | `#FFFFFF` | Cards, inputs, nav |
| `--p-ivory` | `#FCFBF8` | Large panels on deep green |
| `--p-green` | `#33754B` | Links, selected states, gains |
| `--p-deep` | `#014134` | Dark sections, large figures, the logo |
| `--p-darkest` | `#013A2F` | Deepest end of dark sections |
| `--p-btn-top` to `--p-deep` | `#0D5F4A` to `#014134` | Main button fill, text `--p-btn-text` `#FBF3DF` |
| `--p-glow` | `#12634D` | The one soft light on a dark section |
| `--p-pale-1`, `--p-pale-2` | `#E6EFE9`, `#F0F6F2` | Quiet fills |
| `--p-mid-1`, `--p-mid-2` | `#A9CBB6`, `#5FAA86` | Charts and bars only |
| `--p-text`, `-2`, `-3` | `#272727`, `#4F514A`, `#66685F` | Main, secondary, muted text. `-3` is also the form border |
| `--p-hairline` | `#E6E4DC` | Dividers, card borders; secondary text on deep green |
| `--p-control` | `#DFDBCF` | Decorative outline of pills. Not enough for a form field |
| `--p-gold`, `--p-gold-2` | `#F3D08A`, `#F6DFAE` | Figures and highlights on deep green |
| `--p-gold-line` | `#DDA542` | Thin lines, small marks, charts |
| `--p-gold-btn-top` to `-bottom` | `#F8E4B5` to `#E6BC68` | Main button on deep green, text `--p-deep` |
| `--p-amber`, `--p-amber-tint` | `#85560A`, `#FAF0DA` | Warnings, a market fall |
| `--p-loss`, `--p-loss-tint` | `#A3382B`, `#FBF1EF` | A loss or an error only |

Derived (no new hue): `--p-shade` (shadows on deep green), `--p-on-deep-soft` (the softer half of a two-tone heading on deep
green), `--p-art-*` (shading in the drawings). Exceptions: `--p-device-*` is the drawn phone's metal and glass, and `--p-mark-*`
is other companies' trademark colours.

### Rules
- Red means a loss or an error. A market fall is amber. Both are chips on their tint when they sit on deep green.
- Gold stays small: a figure, a line, one mark. No gold sections.
- A dark section is `.theme-deep`: deep green with one glow. Nested dark panels have none.
- Alternate sections (`.theme-alt`) stay on stone with a hairline above, so white cards always stand out.

### Measured contrast
| Pair | Ratio |
|---|---|
| `#272727` on stone, on white | 13.1, 14.9 |
| `#4F514A` on stone, on white | 7.1, 8.1 |
| `#66685F` on stone, on white, on pale-1 | 5.0, 5.7, 4.8 |
| `#33754B` on stone, on white, on pale-1 | 4.9, 5.6, 4.7 |
| White on deep, on glow | 11.6, 7.2 |
| `#E6E4DC` on deep, on glow | 9.1, 5.7 |
| `#F3D08A` on deep, on glow | 7.9, 4.9 |
| `#FBF3DF` on the main button, top and bottom | 6.9, 10.5 |
| `#014134` on the gold button, top and bottom | 9.3, 6.5 |
| `#85560A` on `#FAF0DA`; `#A3382B` on `#FBF1EF` | 5.6; 6.0 |

Never: `#DDA542` as text or an icon on light (1.9 to 2.2), `#F3D08A` on `#33754B` (3.8), `#33754B`, amber or red as text on deep
green (2.1, 1.8, 1.8). `#5FAA86` and `#A9CBB6` are under 3 on light, so a bar in them needs a label.

## 2. Typography
| Role | Font | Weight |
|---|---|---|
| h1 to h3, section titles, large standalone figures | Trajan Pro, then Cinzel | 600 |
| h4 to h6 and every card title, whatever its tag | Poppins | 600 |
| Body | Poppins | 400 |
| Labels, buttons, nav, tabs, figures in tables and sentences | Poppins | 500 |
| Small strong text | Poppins | 600 |

- Trajan Pro is licensed and not in the repo. To switch to it, add its web files to `public/fonts/` and the `@font-face` rules
  where `globals.css` says. Its widths differ from Cinzel's, so check heading wraps then.
- Cinzel has no ₹. In the heading font, figures go through [`components/ui/money.tsx`](../src/components/ui/money.tsx), which sets
  ₹ in Poppins 500 at 0.8em. Poppins `latin-ext` holds ₹.
- Headings have no added letter spacing and no capitals transform. Line height: headings 1.2 to 1.3, body 1.5 to 1.6.
- Never Cinzel for paragraphs, buttons, fields, legal text or anything under 16px.

## 3. Shape
- Cards: white, 18px corners, 20px padding, `0 4px 18px` of deep green at 6%.
- Buttons: two pills. Main (at least 48px, button green, or gold on deep green) and outline.
- Selected pill: deep green with `#FBF3DF`; on deep green, gold with deep green text.
- Focus: 2px green on light, 2px gold on deep green.
- Rows are divided by hairlines. Bars in charts are flat.
- Spacing: 4px base, scale 4/8/12/16/24/32/48/64/96/128.

## 4. Logo
- Header and footer: the Paraa Capital wordmark alone, from the owner's artwork
  ([`src/assets/paraa-wordmark.png`](../src/assets/paraa-wordmark.png), 840px wide, its alpha only). It is a CSS mask over
  `currentColor`: deep green on light, `#FBF3DF` on deep green and in the dark look. Never retype it in a font.
- The bars marks stay for the favicon, app icons and share images, where a wordmark is too small to read. With
  `?prototypes` a switcher can still put one beside the wordmark ([`src/lib/brand-logos.ts`](../src/lib/brand-logos.ts)).
