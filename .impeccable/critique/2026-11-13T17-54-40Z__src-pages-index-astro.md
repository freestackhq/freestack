---
target: Home
total_score: 26
max_score: 40
na_heuristics: 
p0_count: 1
p1_count: 2
timestamp: 2026-11-13T17-54-40Z
slug: src-pages-index-astro
---
Method: dual-agent (A: design-review agent · B: detector + browser agent)

Target: Home, `src/pages/index.astro`, real catalog data (315 tools), 1440x900 and 390x844, situations default, school, indie, startup.

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | Picker state, URL and "✓ Copied" all confirm; switching situation isn't announced to screen readers. |
| 2 | Match System / Real World | 3 | Aisles and "I'm building as" fit; data jargon leaks ("50k MRU free, Then paid", "egress", "No other ceilings listed"). |
| 3 | User Control and Freedom | 3 | Situation in the URL, Esc closes the dialog, Swap carries the picks. |
| 4 | Consistency and Standards | 2 | Main action isn't Promo yellow; phone uses a select where the board has chips; "Not checked yet" strip is gray, DESIGN.md says plain white. |
| 5 | Error Prevention | 2 | Unchecked tools are presented as a ready-made stack, and the copied Markdown drops the check state. |
| 6 | Recognition Rather Than Recall | 3 | Options visible; but three situations return the same three tools and you must diff them yourself. |
| 7 | Flexibility and Efficiency | 3 | Ctrl K, shareable ?as=, three copy formats. |
| 8 | Aesthetic and Minimalist Design | 2 | Four identical "Not checked yet / Check it" strips dominate the panel; 4-line h1 pushes $0.00 below the fold. |
| 9 | Error Recovery | 2 | Phone clipboard fallback says "press Ctrl C"; without JS, ?as=startup silently shows Student. |
| 10 | Help and Documentation | 3 | "Reading a label" exists, but its sample (first Databases tool) is the thinnest label in the catalog. |
| **Total** | | **26/40** | **Acceptable** |

## Design Specificity Verdict

**LLM assessment:** the vocabulary is freestack's own (aisles, shelf labels, the condensed $0.00, the navy group headers, the agent band with `npx skills add`), but the hero composition is the stock SaaS split: huge headline left, white card with pill toggles right. The product's signature, the shelf label with its big number and 5-step scale, first appears about 1,850px down. The stack panel rows are a settings list, not labels. Promo yellow appears only in the logo, so the supermarket-shelf metaphor never reaches color.

**Deterministic scan:** CLI scan of index.astro, Shell.astro and src/components/fresh: 0 findings (also clean with --no-config). Browser scan (detector injected on /, /?as=startup at 1440 and 390): 6 findings per run, all false positives on reading the source:
- cramped-padding on `.btn` / `.empty-cta`: height comes from `min-height` 44–52px, not padding.
- cramped-padding x4 on `ul.aisle-list`: the inner `<a>` has 10px 14px padding; the detector only measures li against ul.
- side-tab on `article.label` (border-top 8px / 6px): the shelf-label top bar from Aisle.dc.html, intentional.
The detector and the review agree there is no visual slop problem; the real problems are product-logic and hierarchy, which no detector sees. (A src-wide scan earlier flagged `src/pages/compare.astro:461` border-left 6px; out of scope for Home.)

**Visual overlays:** run headless, so no user-visible overlay exists; evidence is console output only.

## Overall Impression

Clean, accessible, on-brand at the token level, and honest in its microcopy. But Home currently contradicts the product's one promise: it hands you a $0.00 "ready-made" stack in which every single tool says "Not checked yet". The single biggest opportunity is making Home tell the truth about checks, and then putting the shelf label (not a settings list) where the eye lands first.

## What's Working

- **Copy flow:** one click copies clean Markdown ending in the shareable /build link and says "✓ Copied"; Link and agent tabs follow the board.
- **Continuity:** the situation lives in `?as=`, and "Swap parts in Build a stack" carries the exact picks into /build.
- **Accessibility floor holds:** skip link, 44px chips, blue focus on light and yellow in the header, no horizontal scroll at 390px.

## Priority Issues

**[P0] Unchecked tools are shown as a ready-made stack**
- Why it matters: `data/presets.yaml` and docs/SCREENS.md both say only checked tools can be presets. `presetIsValid()` exists in catalog.ts but index.astro never calls it and the generator never drops invalid presets. Today Student, School and Indie each show Workers/Neon/Clerk(/Upstash) under $0.00 with "Not checked yet" on every row; the copied Markdown asserts those limits with no check state. Verified in the source and the live page.
- Fix: gate each panel with `presetIsValid`; when invalid, render the fallback. Add the check state to copied text. If unchecked starters are wanted on purpose, change the rule and title it "Starter stack, not checked yet" with one panel-level line instead of four strips.
- Suggested command: /impeccable harden

**[P1] The fallback is about to be the whole Home, and it's a dead end**
- Why it matters: once P0 is fixed, every situation shows "No ready-made stack here yet" plus a 14-link grid that duplicates the aisle section right below; Startup ignores Cloud credits and Startup programs; the CTA opens an empty builder with Copy disabled.
- Fix: situation-aware fallback (Startup leads with Claim Once credits; students with Student programs), four "Pick a database →" core-part rows instead of the 14-aisle grid, and the CTA opening /build with its core parts laid out. Consider "Check one label" as the hero action while nothing is checked.
- Suggested command: /impeccable onboard

**[P1] The peak sits below the fold and the main action isn't the main action**
- Why it matters: at 1440x900 the 4-line h1 leaves ~250px of empty left column and pushes $0.00 to y≈960; "Copy this stack" and "Hand it to my coding agent" are equal-width twins, both navy, so there are two primaries and no Promo action.
- Fix: cap the h1 at 3 lines, merge facts and state into one line per row, make "Copy this stack" the Promo yellow main action, demote the agent button to a link.
- Suggested command: /impeccable layout

**[P2] The phone hides every number**
- Why it matters: `.limits` and `.facts` are display:none under 640px, so "Limits and catches up front" becomes names plus gray strips.
- Fix: show one headline limit per row ("0.5 GB storage"), inline the check state as muted text.
- Suggested command: /impeccable adapt

**[P2] The situation picker barely changes the result**
- Why it matters: three situations return the same three tools; the choice feels inert.
- Fix: one "why" line per situation (as on the board), highlight rows that change on switch, and make presets genuinely diverge in data.
- Suggested command: /impeccable clarify

## Persona Red Flags

**Jordan (first-timer):** "50k MRU free, Then paid", "Scale-to-zero after 5m", "No other ceilings listed" and an orphan "About" under "10 GB"; "Check it" on every row reads like homework; "Hand it to my coding agent" goes to the generic /agents page and doesn't carry this stack, while the dialog's agent tab does.

**Casey (mobile):** no limits shown at all; situations hidden in a select; "Check it" links are 54x20px inside a 44px strip; clipboard fallback says "press Ctrl C (or ⌘ C)"; 4,657px page with 31 aisle links before the label explainer.

**Riley (stress tester):** without JS, ?as=startup renders the Student panel although the page is server-rendered; ?as=foo silently shows Student; Neon's limit and its catch say the same thing twice; the empty CTA lands on a disabled Copy; copied Markdown asserts unchecked limits.

## Minor Observations

- "Static unlimited" has a stray capital.
- The "Reading a label" sample is the first Databases tool; pick the richest label, and it describes a check date the sample doesn't show.
- The sample label's top bar is navy; the board's is yellow.
- The dialog exposes "Copied" twice to text dumps (status plus button label).

## Questions to Consider

- While nothing is checked, should Home's hero action be "Check one label" instead of a stack?
- What if the stack panel were four mini shelf labels (big number plus scale) instead of a settings list?
- Is Startup a $0-stack persona at all, or a Claim Once credits flow sitting in the wrong picker?
- Would two questions with consequences ("Will you sell?", "School email?") beat four personas that return the same three tools?
