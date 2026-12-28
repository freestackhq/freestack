---
target: Home
total_score: 28
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 3
timestamp: 2026-11-14T04-48-31Z
slug: src-pages-index-astro
---
Method: dual-agent (A: design-review agent · B: detector + browser agent)

Target: Home, `src/pages/index.astro`, real catalog (315 tools), 1440x900 and 390x844, situations default/school/student/indie/startup/bogus.

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | Switch announced, URL updates, Copy flashes. Dialog title still says "Copy your stack" after copying. |
| 2 | Match System / Real World | 3 | Starter vs Ready-made stack is never defined. "egress", "Scale-to-zero after 5m" leak. |
| 3 | User Control and Freedom | 3 | Esc and focus return work. Copy overwrites the clipboard before the user sees the formats. |
| 4 | Consistency and Standards | 3 | Search active row uses a Promo tint. Search subtitles mix catches and kinds. |
| 5 | Error Prevention | 2 | Default (Student) is a 2-of-4 Starter stack under the yellow CTA. `?as=bogus` falls back silently. |
| 6 | Recognition Rather Than Recall | 3 | Card-icon legend sits ~1,000px below the rows using it. |
| 7 | Flexibility and Efficiency | 3 | Ctrl K, `/`, URL state, agent handoff. Chips dead without JS. |
| 8 | Aesthetic and Minimalist Design | 2 | 7-8 micro-facts per row. 31-link aisle wall fully expanded. |
| 9 | Error Recovery | 3 | Empty Startup state recovers well. Search no-results offers only "Add it". |
| 10 | Help and Documentation | 3 | Sample label and anchor exist, far from point of use. |
| **Total** | | **28/40** | **Good** |

## Design Specificity Verdict

LLM: authored for freestack (condensed Archivo numbers, $0.00 receipt total, yellow price-tag mark, aisles). The panel reads like a receipt, not SaaS. But the full shelf label (big number + 5-step scale) appears only once, in "Reading a label" at y≈1770 desktop / y≈3700 phone. The decision rows drop the scale. The signature is missing where the decision happens.

Detector: CLI scan of index.astro, Shell.astro, src/components/fresh: exit 0, 0 findings. Browser overlay on /, /?as=startup at 1440 and 390: 6-7 findings per run, all false positives: cramped-padding on ul.aisle-list (padding on child links), side-tab on article.label (shelf-label top bar), cramped-padding on p.row.on-ink and a.empty-cta (height from min-height 44/56px). No visual slop. The real problems are hierarchy and product logic.

## Priority Issues

1. [P1] Phone: Copy this stack sits at y=1252 on an 844px screen. Fix: collapse row meta to one line, drop per-row "Card unknown" when the total covers it, or add a sticky bottom bar with Copy + agent. Command: /impeccable adapt
2. [P1] Shelf-label signature absent from the decision panel. Fix: add scale word + mini-steps per row (reuse Scale.astro); move "Reading a label" above the aisles or make it a disclosure. Command: /impeccable layout
3. [P1] ~10 hedges right before the CTA ("Starter stack. 2 of 4…", 4× "Card unknown", "Card unknown for 4 parts", check icon on a 1% stat). Fix: say card-unknown once in the total; neutral icon or reframe the trust line; consider defaulting to the most-checked situation. Command: /impeccable clarify
4. [P2] Copied markdown breaks copy rules: "egress" (neon.yaml:8), comma-joined limits (stack.ts limitsLine), catch last. Fix: one limit per line, catch first, clean data. Command: /impeccable clarify
5. [P2] Chips are aria-pressed toggles for a single choice, dead without JS. Fix: render as `<a href="?as=…" aria-current>` links, enhance with JS. Command: /impeccable harden

## Persona Red Flags

- Jordan: Starter vs Ready-made undefined; 315/203/2 three numbers in 100px; four "Card unknown" read as risk; "Check it" leads to a GitHub-backed form.
- Casey: Copy at y=1252; "Student with school email" and "Student" chips adjacent (mis-tap); 13px muted meta; ~1,900px aisle wall before the agent block.
- Riley: `?as=bogus` silent fallback keeps bad URL; no-JS chips dead; "postgres" search ranks unlabeled Prisma Postgres above labeled Neon; gibberish search offers only "Add it".
- Sam: chips announced "toggle button, pressed"; on dialog open focus lands on Close while "Copied" goes to an sr-only status he may not connect.

## Minor Observations

- ~250px dead area under the desktop trust line beside the tall panel. The sample label could fill it.
- "Numbers show how many tools have a label." explains the design.
- Indie preset has 3 parts with no explanation why.
- Promo discipline holds: one yellow element per state across all 6 variants.
- Empty Startup state is good: "Claim these first" before parts.

## Questions to Consider

- If the shelf label is the brand, why does the decision panel never show one?
- Should the default situation be the most honest one or the most checked one?
- Copy already writes the clipboard. Does the modal earn its interruption, or should a toast with "Other formats" replace it?
