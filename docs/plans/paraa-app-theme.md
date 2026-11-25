# Plan: Paraa Capital app theme and typography

Status: **approved 25 Nov 2026** (option 2, all section 6 defaults) and built on `feat/paraa-app-theme`. Sections 1 to 3 record the state before.

Goal: new colours and type across the site. Words, figures, legal text, order, layout, routes, motion and 3D geometry stay.

## 1. Baseline

| Check | Result before any change |
|---|---|
| typecheck | exit 0 |
| lint | 0 errors, 2 warnings (`postcss.config.mjs:4`, `pinned-scroll-original.tsx:100`) |
| tests | 104 of 104 pass. None asserts a colour. `utils.test.ts` uses the class names `text-brand-foreground` and `type-*`, so those names stay |
| build | compiles and prints every route, then **exit 1**: Next 16.4.4 stops on its own security advisory (`next/dist/lib/upgrade/nudge.js`). Not a theme issue |
| sideways overflow | none at 360 or 1440 on `/` and `/about` |

## 2. Uncommitted work (nothing discarded)

43 tracked files differ from HEAD (37 modified, 6 staged deletions) and about 50 are untracked. Most of `src/` that
the theme touches is in that list, including `globals.css`, `layout.tsx`, `hero-b.css`, `brand.tsx`, the share images, and
untracked live sections (`journey`, `rupee*`, `compare*`, `fee*`, `brand-logos`). HEAD still has the older
`#272A33` / `#FDC037` palette, so branching from HEAD alone would lose the 23 Nov rebrand.

| Option | What happens | Verdict |
|---|---|---|
| A | New branch `feat/paraa-app-theme`. First commit is an untouched snapshot of the current work. Theme commits follow | **Recommended.** Each theme diff is clean, and nothing can be lost |
| B | You commit your work first, then I branch | Same result, you control the history |
| C | Branch and leave the work uncommitted underneath | No: theme edits and your edits would be mixed in one diff |
| D | Worktree from HEAD | No: the rebrand and the live sections would be missing |

The snapshot would leave out `.claude/`, `newSkill.md` and `Paraa-website-audit-2026-11-17.pdf`; they stay on disk, untracked.

## 3. Ways to do it

| | How | For | Against |
|---|---|---|---|
| 1. Swap values in place | Keep `--p-ink`, `--p-gold-3` ... and change their hex | Smallest diff | Names become false (`--p-ink` would be green and also text). Text and deep green are one token today, and the new theme needs two. Leaves the 541 literals |
| **2. New primitives, roles re-mapped (recommended)** | New primitive names, same role names (`--background`, `--primary`, `--brand` ...), a temporary alias block for old names, then replace literals file by file, then delete the aliases | Most of the site follows in commit 2. Role names and tests stay. Ends with no raw colour outside the token layer | More commits. Old and new look mixed on the branch between commits |
| 3. Rewrite each section's CSS | Rebuild `hero-b.css`, `basket-original.css` ... | Cleanest CSS | High risk to motion and layout, which must not change |

Why 2: today one token (`--p-ink`) is the text colour, the dark surface and the logo. The new theme splits those three, so a rename is needed anyway.

## 4. Old to new: every token

### 4.1 Primitives (`:root` in `globals.css`)

| Old | Value now | New |
|---|---|---|
| `--p-white` | `#FFFFFF` | `--p-white` `#FFFFFF` |
| `--p-light` | `#F2F2F2` | `--p-stone` `#F2F0EA` |
| `--p-light-1` to `-6` | `#F3F3F3` to `#FAFAFA` | removed (`basket.css` uses `-6`: becomes `--p-ivory` `#FCFBF8`) |
| `--p-cream` | `#F7F0E9` | light grounds: `--p-stone`. On deep green: `--p-btn-text` `#FBF3DF` |
| `--p-ink` (text) | `#1D3C2F` | `--p-text` `#272727` |
| `--p-ink` (surface), `--p-forest`, `--p-logo-green` | `#1D3C2F` | `--p-deep` `#014134` |
| `--p-ink-1`, `-2` | `#345044`, `#4A6359` | `--p-text-2` `#4F514A` |
| `--p-ink-3`, `-4`, `-5`, `--p-ink-400`, `-500` | `#61766D` ... `#557466` | text: `--p-text-3` `#66685F`. Lines on light: `--p-control` `#DFDBCF` |
| `--p-ink-6` | `#A5B1AC` | on deep: `--p-hairline` `#E6E4DC`. Bars: `--p-mid-1` `#A9CBB6` |
| `--p-ink-600` | `#3A5A4C` | on deep: white at 16% (mixed from `--p-white`) |
| `--p-ink-700`, `--p-forest-700` | `#27483A` | `--p-glow` `#12634D` |
| `--p-ink-800`, `-900`, `--p-forest-800` | `#163026`, `#0F2219` | `--p-darkest` `#013A2F` |
| `--p-gold`, `--p-gold-600` | `#AA7D0F` | `--p-gold-line` `#DDA542` (lines, marks, charts; never text on light) |
| `--p-gold-1`, `-2`, `-500` | `#B38A27`, `#BB973F` | `--p-gold-line` `#DDA542` |
| `--p-gold-3`, `-4`, `-400`, `--p-logo-gold` | `#C3A457`, `#CCB16F`, `#BD9C53` | on deep: `--p-gold` `#F3D08A`. The logo's gold: `--p-gold-line` |
| `--p-gold-5`, `-6`, `-7` | `#D5BE87` to `#E5D8B7` | `--p-gold-2` `#F6DFAE` |
| `--p-gold-700`, `-800`, `-900` | `#9A700D`, `#8A6409`, `#5C4309` | text on light: `--p-text-2`, or `--p-amber` `#85560A` if it is a warning. Art shading: `color-mix` of `--p-gold-line` and `--p-darkest` |
| `--p-green` | `#006336` | `--p-green` `#33754B` (links, selected, gains). Button fill: `--p-btn-top` `#0D5F4A` to `--p-deep` |
| `--p-green-1` to `-7` | `#1A734A` to `#B2D0C3` | `--p-mid-2` `#5FAA86`, `--p-mid-1` `#A9CBB6`, `--p-pale-1` `#E6EFE9`, `--p-pale-2` `#F0F6F2`; the rest removed |
| `--p-green-700`, `-800`, `-900` | `#00522D`, `#004124`, `#002E1A` | `--p-deep`, `--p-darkest` |
| `--p-grey-50`, `-100` | `#F8F9FD`, `#F1F5F9` | `--p-ivory` / `--p-pale-2` |
| `--p-grey-200` | `#E2E8F0` | `--p-hairline` `#E6E4DC`; on ivory `--p-hairline-ivory` `#EBE7DC` |
| `--p-grey-300` | `#CBD5E1` | light: `--p-control` `#DFDBCF`. On deep (text): `--p-hairline` |
| `--p-grey-400` | `#94A3B8` | `--p-mid-1` (charts), `--p-hairline` (on deep) |
| `--p-grey-500` | `#64748B` | `--p-text-3` `#66685F` (form borders, 5.7 on white) |
| `--p-grey-600`, `-700` | `#475569`, `#334155` | `--p-text-3`, `--p-text-2` |
| `--p-grey-800`, `-900` | `#1E293B`, `#0F172A` | `--p-text`; in shadows `--p-deep` |
| `--p-success` | `#10B981` | `--p-green` |
| `--p-warning` | `#FACC15` | `--p-amber` `#85560A`, `--p-amber-tint` `#FAF0DA` |
| `--p-error` | `#EF4444` | `--p-loss` `#A3382B`, `--p-loss-tint` `#FBF1EF` |
| new | | `--p-gold-btn-top` `#F8E4B5`, `--p-gold-btn-bottom` `#E6BC68` |

### 4.2 Roles (names stay)

| Role | Light now | Light new | Dark now (`.theme-ink`, `.theme-green`) | Dark new (one `.theme-deep`) |
|---|---|---|---|---|
| `--background` | white | stone | `#1D3C2F` / `#006336` | deep, with one glow per section |
| `--background-alt` | `#F2F2F2` | pale-2 | `#27483A` / `#00522D` | glow green |
| `--card` | white | white | `#163026` / `#004124` | darkest |
| `--muted` | `#F2F2F2` | pale-2 | `#27483A` | glow green |
| `--heading` | `#1D3C2F` | text | white | white |
| `--foreground` | `#1D3C2F` | text | white | white |
| `--copy` | `#334155` | text-2 | `#CBD5E1` / white | hairline `#E6E4DC` (9.1) |
| `--muted-foreground` | `#475569` | text-3 | `#CBD5E1` / white | hairline `#E6E4DC` (9.1) |
| `--placeholder` | `#475569` | text-3 | inherits | text-3 (inputs are white) |
| `--primary` / hover / active | `#006336` / `#00522D` / `#004124` | button gradient / deep / darkest | white / greys | gold button gradient / gold-2 / gold |
| `--primary-foreground` | white | `#FBF3DF` (6.9 to 10.5) | `#1D3C2F` / `#006336` | deep (6.5 to 9.3) |
| `--brand`, `--brand-foreground` | `#C3A457`, ink | gold-line (fills only), deep | inherits | gold `#F3D08A` (7.9), deep |
| `--brand-soft` | `#E5D8B7` | pale-1 | inherits | gold-2 |
| `--accent`, `-foreground` | `#F2F2F2`, ink | pale-2, text | `#27483A`, white | glow green, white |
| `--border` | `#E2E8F0` | hairline | `#3A5A4C` / white 25% | white 16% |
| `--border-strong` | `#CBD5E1` | control | `#557466` / white 40% | white 28% |
| `--rule` | ink | hairline | white | white 28% |
| `--input` | `#64748B` | text-3 | `#94A3B8` / white | hairline |
| `--ring` | ink | green | white | gold |
| `--error` | `#EF4444` | loss | inherits | loss, only on its tint (1.8 on deep fails) |
| `--success`, `--warning` | not used | gain, warning, each with a tint | inherits | on their tints |
| `--selection` | `#DDCB9F` | gold-2 | inherits | gold-2 |
| `--data-us` / `-gold` / `-oil` | ink / `#AA7D0F` / `#94A3B8` | deep / gold-line / mid-2 | white / inherits | mid-1 / gold / mid-2 |

Other surfaces:
- `.theme-alt`: stone, with a hairline above, so white cards always sit on stone (section 6, question 5).
- `.theme-beige` (nav, hero, footer, Ask band): stone. Nav pill: white.
- `.theme-gold`: nothing uses it. Removed.
- `.theme-ink` and `.theme-green` merge into `.theme-deep`. The OTP tile, green today, becomes darkest green so the two security tiles still differ.
- `html[data-look="dark"]` header and hero: deep, darkest and glow. The toggle and its storage key are untouched.
- Nav tokens `--nav-tint`, `-edge`, `-shadow`, `-fg`, `-fg-quiet`, `-hover`, `-ring`, `-halo`, `-solid`: white, text and green in the light look; deep, white and gold in the dark look.
- Print block: same remap as light.

### 4.3 Type

| Token | Now | New |
|---|---|---|
| `--font-sans` | Manrope | `Poppins, system-ui, sans-serif` at 400, 500, 600; subsets `latin` and `latin-ext` |
| `--font-heading` | Cinzel, Manrope, Georgia, weight 400, `.01em` | `"Trajan Pro", "Trajan Pro 3", Cinzel, serif`, 600, no tracking, line height 1.2 to 1.3 |
| `--font-logo` | Trajan Pro, Cinzel, Georgia | heading stack |
| `--font-weight-semibold`, `-normal` | 600, 400 | kept, plus `-medium` 500 |
| `@font-face` Denton (2) | files missing | removed |
| `@font-face` Trajan Pro (2) | files missing, so each page asks for files that 404 | removed until you add the licensed files; a comment shows how |
| Cinzel weights | 400, 600, 700 | 600 only |
| `type-display`, `-title`, `-numeral`, `-numeral-sm`, `-result`, `-figure` | 700, tight tracking | Cinzel 600, tracking 0 |
| `type-heading`, `-subhead`, `-scenario` | Cinzel 400 | by role: card title Poppins 600; section-level h2 or h3 Cinzel 600 |
| `type-question`, `type-label` | 600 | Poppins 500 and 600. Labels keep their capitals (they aren't headings) |

51 `font-weight: 700` or `800` rules in component CSS (more in `globals.css` type roles) move to 600 (500 for figures in sentences and tables). 42 lines of
tracking or uppercase rules are checked one by one; those on Cinzel text go to 0.

₹: measured in headless Chrome, `Poppins` `latin-ext` (5 KB) holds U+20B9; `latin` and Cinzel do not. The new component
`src/components/ui/money.tsx` splits a formatted string and sets ₹ in Poppins 500 at 0.8em. `formatINR` is unchanged.
Splitting logic goes in `src/lib` with a test. It reads the same to screen readers and copies as plain text.

### 4.4 Shape, shadow

| Token | Now | New |
|---|---|---|
| `--radius-2xl`, `-xl` (panels, tiles, cards) | 32, 24 | 18 |
| `--radius-lg`, `-md`, `-sm`, `-xs` | 16, 12, 8, 4 | 16, 12, 8, 4 (buttons and chips leave `-sm` and become pills) |
| `--radius-phone`, `-screen` | 44, 34 | unchanged (device) |
| `--shadow-panel`, `--shadow-float` | two-layer grey, ink | `0 4px 18px rgba(1,65,52,.06)`; the phone and floating cards keep a deeper shadow, mixed from deep green |
| `Panel` padding | 20, 32 from 640 | 20 |
| Buttons | 4 variants, 8px corners | main pill and outline pill. `quiet` (1 use, question prompts) becomes outline; `gold` (1 use, header) becomes main. Main is at least 48px tall |

## 5. Hard-coded colours

541 literals in 25 files outside `globals.css`, and 54 lines inside it. The full list by file is at the end.

| Group | Files | Where they go |
|---|---|---|
| Hero | `hero-b.css` (largest) | tokens; `rgb(29 60 47 / x)` and `rgb(195 164 87 / x)` become `color-mix` of `--p-deep` and gold; device black gets `--p-device-*` |
| What you're buying | `basket-original.css`, `market-art.*`, `market-scenes.*`, `scene-hero.*` | tokens; SVG stops become `stopColor="var(--...)"`, geometry untouched |
| Calculator | `basket3d.*` (CSS 3D, no WebGL) | materials and lights only |
| Compare, fees, rupee, journey, money loop | their `.css` / `.tsx` | tokens |
| Chrome | `brand.tsx`, `footer.tsx` | tokens |
| Literals a tool needs | `layout.tsx` `themeColor`, `opengraph-image.tsx`, `twitter-image.tsx` | one small constants file with a test that it matches `globals.css`. `themeColor` becomes stone |
| Binary art | `favicon.ico`, `icon.png`, `apple-icon.png`, `paraa-logo.png` (splash), `paraa-mark.svg`, 3 loose `Group*.svg` | re-exported in the new colours, same drawing |
| Other companies' marks | `ticker-marks.ts`, Microsoft square in `market-art.tsx`, `store-badges.tsx` (unused) | **kept as they are**: their trademark colours |
| Not rendered today | `hero.tsx`, `hero-visual.tsx`, `basket.tsx/.css`, `basket-switch.tsx`, `mock-frame.tsx`, `store-badges.tsx` | recoloured through tokens so the search is clean; can't be checked on screen |

No email templates, canvas or WebGL found. No Tailwind arbitrary colour values. No test asserts an old colour.

## 6. Questions for you (default in brackets)

1. **Uncommitted work:** option A, B, or other? [A]
2. **Flat bars against "keep 3D geometry".** The skyline bars, the 3D basket and the compare scene are illustrations with
   depth. [Flatten the fee waterfall, allocation bar and calculator bars; recolour the scenes only]
3. **Logo.** The reference is the wordmark with no mark. The site shows bars plus wordmark, and a 5-mark picker.
   [Recolour only: `#014134`, "CAPITAL" in Poppins, gold detail in `#DDA542`]
4. **Card titles that are h3** (security tiles, steps): your table says h3 is Cinzel and card titles are Poppins.
   [Card title wins: Poppins 600. The tags don't change]
5. **Alternate sections:** on white, white cards would vanish. [Stone everywhere, hairline between sections]
6. **A fall on deep green.** Amber `#85560A` is 1.8 to 1 there and red is 1.8, so neither can be text.
   [Amber chip on `#FAF0DA` for a market fall, red chip on `#FBF1EF` for a loss or error, gains in gold]
7. **Ask form on its dark card:** [white inputs with a `#66685F` border, errors on the red tint]
8. **Phone in the hero** is drawn in HTML, not a screenshot, and shows the old app. Same for the withdraw example in
   Security. [Recolour through tokens, do not redraw, list as "shows the old app"]

## 7. Risks

- **Wide type.** Cinzel 600 is wider than the 400 used now. Headings at 360 and the hero at 1024 are the likely wraps; step down one size where needed.
- **Trajan Pro and Cinzel differ in width.** Installing the licensed files later will move line breaks. Re-check headings then.
- **₹ fallback.** `next/font` adds a "Cinzel Fallback" face (Times), which does hold ₹. Any ₹ that misses the component would show in Times. I'll search every ₹ and `formatINR` call in heading-font text.
- **Contrast limits found:** `#5FAA86` is 2.8 on white and 2.4 on stone, `#A9CBB6` is 1.8 on white, so those two need a label or an outline when a bar carries meaning. `#F3D08A` on `#33754B` is 3.8, so gold never sits on that green. `#33754B` on deep is 2.1, so it's never used there.
- **Gradients can't transition** the way solid colours do; hover uses brightness or an overlay.
- **Hydration and motion:** no JS timing changes. `SectionEntrance`, the splash and reduced motion are checked after.
- **Screenshots:** Playwright isn't installed and I won't add it; I use headless Chrome. Sections with `content-visibility` come out blank in one tall capture, so I stitch viewport captures.

## 8. Commits

1. Snapshot of the current work (if option A)
2. Primitives and roles, with temporary aliases
3. Fonts, type roles, the ₹ component and its test
4. Buttons, cards, fields, pills, focus
5. Literals to tokens: chrome and hero
6. Literals to tokens: What you're buying, scenes
7. Literals to tokens: calculator, compare, fees, rupee, journey, money loop
8. Icons, share images, `themeColor`, constants file and its test
9. Remove aliases and unused tokens; update `design-tokens.md`, `brand-board.md`, `ARCHITECTURE.md`, `README.md`, `build-brief.md`. Dated audit and research files stay as history

Then the checks you listed, before and after, at 360, 768, 1024 and 1440 on `/`, `/about`, `/privacy`, `/terms`,
`/risk-disclosure` and the 404 page, in both looks. `reviewer` agent on the diff before the last commit.

## 9. Full list of hard-coded colours

| File | Literals | Distinct values (lower-cased) |
|---|---|---|
| src/assets/Group 11 (1).svg | 6 | `#f5f0e7`, `#073d2f` x4, `#c29527` |
| src/assets/Group 11 (2).svg | 7 | `#f5f0e7`, `#073d2f` x5, `#c29527` |
| src/assets/Group.svg | 10 | `#f7f0e9` x2, `#003d30` x6, `#c79644` x2 |
| src/assets/paraa-mark.svg | 3 | `#f7f0e9`, `#1d3c2f`, `#bd9c53` |
| src/components/home/compare-scene.css | 36 | `#0f2219`, `#27483a`, `rgb(255 255 255 / .02)`, `rgb(255 255 255 / .07)`, `#3a3d47` x2, `#23252d`, `#5a5d68`, `rgb(0 0 0 / .4)`, `rgb(0 0 0 / .8)` x3, `#1b1c21`, `#6a6d78` x2, `rgb(0 0 0 / .25)`, `#16171c`, `rgb(255 255 255 / .09)`, `rgb(255 255 255 / .03)`, `rgb(255 255 255 / .28)`, `rgb(255 255 255 / .25)`, `#2e3039`, `#1d1e25`, `#e5d8b7` x3, `#b38a27`, `rgb(0 0 0 / .45)`, `#fff`, `#b9bcc4`, `#bb973f` x2, `#101116`, `#9a700d`, `rgb(0 0 0 / .5)`, `rgb(255 255 255 / .22)` |
| src/components/home/journey.css | 1 | `rgb(0 0 0 / .6)` |
| src/app/layout.tsx | 1 | `#ffffff` |
| src/app/opengraph-image.tsx | 4 | `#1d3c2f`, `#ffffff`, `#006336`, `#c3a457` |
| src/app/twitter-image.tsx | 4 | `#1d3c2f`, `#ffffff`, `#006336`, `#c3a457` |
| src/components/home/bad-year/basket3d.css | 29 | `#163026` x4, `rgb(195 164 87 / .2)`, `rgb(0 0 0 / .55)`, `rgb(255 255 255 / .2)`, `rgb(242 242 242 / .5)`, `#f2f2f2` x2, `#ffffff` x3, `#c9cfcb`, `#e5d8b7`, `#bb973f`, `#9a700d`, `#0f2219`, `rgb(195 164 87 / .6)` x2, `rgb(21 21 23 / .82)`, `rgb(255 255 255 / .14)`, `#a5b1ac` x4, `#c3a457` x3 |
| src/components/home/bad-year/basket3d.tsx | 6 | `rgb(255 255 255 / .1)` x2, `#778a82`, `#c3a457`, `#f2f2f2` x2 |
| src/components/home/basket-original.css | 20 | `#163026` x2, `rgb(0 0 0 / .7)`, `rgb(255 255 255 / .06)`, `rgb(21 21 23 / .45)`, `rgb(21 21 23 / .7)`, `rgb(255 255 255 / .75)`, `rgb(195 164 87 / .14)`, `rgb(195 164 87 / 0)`, `rgb(255 255 255 / .04)`, `rgb(195 164 87 / .09)`, `rgb(255 255 255 / .05)`, `rgb(255 255 255 / .015)`, `rgb(255 255 255 / .1)`, `rgb(195 164 87 / .55)`, `rgb(195 164 87 / .35)`, `rgb(255 255 255 / .28)`, `rgb(255 255 255 / .3)`, `rgb(255 255 255 / .5)` x2 |
| src/components/home/basket.css | 36 | `rgb(29 60 47 / .05)` x2, `rgb(29 60 47 / .3)`, `rgb(29 60 47 / .36)` x2, `rgb(195 164 87 / .26)` x2, `rgb(29 60 47 / .1)`, `#163026` x3, `rgb(29 60 47 / .5)`, `rgb(29 60 47 / .08)`, `rgb(21 21 23 / .45)`, `rgb(21 21 23 / .7)`, `rgb(255 255 255 / .75)` x2, `rgb(195 164 87 / 0)`, `rgb(29 60 47 / .04)`, `rgb(195 164 87 / .09)`, `rgb(255 255 255 / .05)` x3, `rgb(255 255 255 / .015)`, `rgb(255 255 255 / .1)`, `rgb(195 164 87 / .55)`, `rgb(195 164 87 / .35)`, `rgb(255 255 255 / .28)`, `rgb(255 255 255 / .3)`, `rgb(255 255 255 / .5)` x2, `rgb(195 164 87 / .16)`, `rgb(0 0 0 / .5)`, `#000` x2, `rgb(255 255 255 / .06)` |
| src/components/home/hero-b.css | 124 | `rgb(255 255 255 / .07)` x2, `#c9cacd` x2, `rgb(255 255 255 / .14)` x3, `rgb(0 0 0 / .55)` x3, `rgb(29 60 47 / .12)` x13, `rgb(29 60 47 / .22)`, `rgb(29 60 47 / .08)` x7, `rgb(0 0 0 / .45)` x2, `rgb(255 255 255 / .08)` x2, `rgb(255 255 255 / .1)` x5, `rgb(195 164 87 / .16)` x2, `rgb(255 255 255 / .06)` x4, `#000` x4, `rgb(195 164 87 / .14)`, `rgb(0 0 0 / .4)`, `#b9bbc0`, `rgb(255 255 255 / .16)`, `rgb(255 255 255 / .12)`, `rgb(0 0 0 / .75)`, `rgb(195 164 87 / .28)` x2, `rgb(0 0 0 / .6)` x2, `rgb(255 255 255 / .5)` x2, `rgb(255 255 255 / .03)`, `#8b8e96`, `#3a3c43`, `#18191d`, `#0e0f12`, `#2c2e34`, `#6d7078`, `rgb(255 255 255 / .18)` x2, `rgb(0 0 0 / .8)`, `rgb(0 0 0 / .9)`, `rgb(195 164 87 / .3)`, `#4a4c53`, `#1a1b1f`, `#2a2b30` x2, `rgb(255 255 255 / .38)`, `rgb(195 164 87 / .22)` x2, `rgb(29 60 47 / .2)` x3, `rgb(16 185 129 / .12)`, `#047857` x2, `#050506`, `rgb(255 255 255 / .04)`, `#2b3550`, `#0a0c12`, `rgb(29 60 47 / .45)` x3, `rgb(255 255 255 / .92)`, `rgb(255 255 255 / .7)` x2, `rgb(255 255 255 / .25)`, `#f7f0e9` x4, `rgb(154 112 13 / .10)`, `rgb(195 164 87 / .2)`, `rgb(29 60 47 / .07)`, `rgb(29 60 47 / .55)`, `rgb(195 164 87 / .35)` x2, `rgb(29 60 47 / .35)` x2, `rgb(29 60 47 / .06)` x3, `rgb(255 255 255 / .6)`, `rgb(29 60 47 / .1)`, `rgb(199 150 68 / .16)`, `rgb(255 255 255 / .95)` x3, `rgb(0 0 0 / .35)`, `rgb(195 164 87 / .5)`, `rgb(0 0 0 / .25)`, `rgb(195 164 87 / .45)`, `rgb(29 60 47 / .6)` |
| src/components/home/market-art.css | 25 | `#163026`, `rgb(195 164 87 / .22)`, `rgb(0 0 0 / .5)`, `rgb(255 255 255 / .07)`, `#000` x2, `rgb(229 216 183 / .7)` x2, `rgb(195 164 87 / .35)`, `rgb(242 242 242 / .86)`, `rgb(242 242 242 / .1)`, `rgb(255 255 255 / .9)`, `rgb(255 255 255 / .12)`, `#e5d8b7`, `#c3a457` x3, `rgb(179 138 39 / .14)`, `#f4ebd3`, `rgb(195 164 87 / .45)`, `#ffffff`, `rgb(21 21 23 / .9)`, `rgb(195 164 87 / .65)`, `rgb(195 164 87 / .25)`, `rgb(195 164 87 / .9)` |
| src/components/home/market-art.tsx | 5 | `#f25022`, `#7fba00`, `#00a4ef`, `#bb973f`, `#c3a457` |
| src/components/home/market-scenes.css | 14 | `#26272e`, `#141418`, `#0b0b0d`, `rgb(21 21 23 / .94)`, `#f2f2f2` x2, `rgb(0 0 0 / .6)`, `rgb(255 255 255 / .1)`, `#c3a457` x2, `#c9cacd`, `#ffffff`, `rgb(255 255 255 / .06)`, `#1d3c2f` |
| src/components/home/market-scenes.tsx | 122 | `#e5d8b7` x12, `#c3a457` x25, `#aa7d0f` x2, `#5c4309` x4, `#d5be87` x2, `#c9cacd` x3, `#61766d` x2, `#2b2d34` x2, `#9a700d` x5, `#ccb16f` x2, `#ff8a1f` x2, `#b38a27`, `#8a6409` x5, `#000000` x5, `#ffffff` x7, `#163026` x3, `#0b0b0d` x8, `#050505` x9, `#345044` x7, `#8a8c93`, `#4a6359` x4, `#020203` x3, `#0f2219` x2, `#6e7079`, `#778a82` x2, `#1d3c2f`, `#2a1d0b`, `#f2f2f2` |
| src/components/home/scene-hero.css | 20 | `#26272e`, `#111114`, `rgb(195 164 87 / .22)`, `rgb(221 203 159 / .35)`, `#000` x2, `rgb(229 216 183 / .95)`, `rgb(195 164 87 / .35)`, `#345044`, `#778a82`, `#163026`, `rgb(0 0 0 / .7)`, `rgb(0 0 0 / .55)`, `rgb(255 255 255 / .28)`, `#d5be87` x5, `#0b0b0d` |
| src/components/home/scene-hero.tsx | 42 | `#e5d8b7` x8, `#bb973f` x2, `#5c4309` x7, `#1a1206`, `#c3a457` x5, `#8a6409`, `#d9dadc`, `#778a82`, `#1d3c2f`, `#4a6359`, `#15161a`, `#9a700d`, `#9a9ca2`, `#0b0b0d`, `#2a1606`, `#9a4e08`, `#ccb16f` x2, `#050505` x3, `#1a0f05`, `#140b04`, `#d5be87` |
| src/components/home/store-badges.tsx | 4 | `#4db6e2`, `#5bc980`, `#ee5b5b`, `#fdc037` |
| src/components/home/ticker-marks.ts | 4 | `#76b900`, `#ffffff`, `#ff9900`, `#e82127` |
| src/components/site/brand.tsx | 5 | `#bd9c53`, `#c29527` x2, `#c49a45`, `#c79644` |
| src/components/site/footer.tsx | 1 | `#f7f0e9` |
| src/components/ui/money-loop.css | 12 | `rgb(255 255 255 / .16)`, `rgb(255 255 255 / .75)`, `rgb(195 164 87 / .7)` x2, `rgb(195 164 87 / .08)`, `rgb(195 164 87 / .12)`, `rgb(195 164 87 / .35)` x2, `rgb(0 0 0 / .6)`, `rgb(195 164 87 / .45)` x2, `rgb(195 164 87 / .14)` |

Total outside globals.css: 541
