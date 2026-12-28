---
target: Home
total_score: 29
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 2
timestamp: 2026-11-14T05-56-11Z
slug: src-pages-index-astro
---
Method: dual-agent (A: design-review agent · B: detector + browser agent)

Target: Home, `src/pages/index.astro` at 5675b0d (fix/home-critique-p1), real catalog, 1440x900 and 390x844.

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | Copied flashes and is announced, but a modal still pops after copying. |
| 2 | Match System / Real World | 3 | Shelf metaphor lands; "Transfer not listed" and "egress" break it. |
| 3 | User Control and Freedom | 3 | Esc works; replaceState means Back doesn't undo a situation switch. |
| 4 | Consistency and Standards | 3 | Headline figure is sometimes not the aisle metric (cf-workers, doppler). |
| 5 | Error Prevention | 3 | Copied text marks unchecked parts; a half-checked stack still gets the yellow CTA. |
| 6 | Recognition Rather Than Recall | 3 | Shared facts said once; Starter vs Ready-made still undefined. |
| 7 | Flexibility and Efficiency | 3 | Ctrl K, agent handoff, URL state. |
| 8 | Aesthetic and Minimalist Design | 3 | Rows dense (~7 items); $0.00 is the biggest thing on screen. |
| 9 | Error Recovery | 2 | Startup dead-ends in an empty state; ?as=zzz falls back silently. |
| 10 | Help and Documentation | 3 | "Reading a label" now sits right after the stack. |
| **Total** | | **29/40** | **Good** |

## Design Specificity Verdict

LLM: ~75% authored. Stack rows are now small shelf labels (condensed headline + 5-step scale, dashed tear lines, $0.00 price tag). Generic parts: the H1 and the ~330px empty left column under the lede on desktop.

Detector: CLI exit 0, 0 findings. Browser: 6 findings on / (both widths), 7 on ?as=startup, all false positives (shelf-label top bar, 44px status strip, aisle-list child padding, 56px empty-cta). First browser run was void (dev server 500, stale Vite cache); rerun after restart.

## Priority Issues

1. [P1] Headline vs scale slot contradiction when the aisle metric is null: "100k requests a day" over "Transfer not listed", "5 users free" over "Monthly users not listed". DESIGN.md: big number is the aisle metric; odd case "?" + "Not listed"; a tool without the aisle's metric belongs in another aisle. Fix is data/aisle placement (cf-workers, doppler) or the "?" treatment.
2. [P1] Trust story undercuts the pitch: 2 of 203 checked, every stack "2 of N parts checked", card unknown everywhere. Fix: check the 5 preset tools; turn the trust line into an invitation to Check a label.
3. [P2] Copy copies, then forces a three-tab modal. Fix: toast with "Change format"; dialog on failure or request.
4. [P2] Startup chip dead-ends; on phone its yellow CTA is below the fold and the dock ignores .empty-cta. Fix: a startup preset or dock for empty-cta.
5. [P2] Scale says "Biggest" in a one-tool aisle (Upstash in Cache and queues). Fix: word only below ~3 labeled tools.

## Persona Red Flags

- Jordan: "Small" beside Neon reads as a warning; Starter vs Ready-made undefined; "Transfer not listed" jargon.
- Casey: dock overlaps the Clerk row on load; Startup CTA below fold with no dock; nested scroll in copy dialog.
- Riley: ?as=zzz silent fallback; one-tool aisle "Biggest"; no-JS chips dead; Doppler headline contradicts its line.
- Sam: dialog focus on Close, away from the Copied status; otherwise solid (announcer, focus return, dock aria-hidden).

## Minor Observations

- Data copy rules: "egress" (neon.yaml:8), "Scale-to-zero after 5m", Clerk "Then paid" as a limit.
- Search active row uses a Promo tint.
- Section order now differs from Home.dc.html (Reading a label before aisles, by decision).
- School/Student/Indie presets differ by one row.
- "Numbers show how many tools have a label." explains the design.

## Questions to Consider

- If $0.00 never changes, should the biggest slot hold "4 of 4 checked" instead?
- Should Home suggest only checked tools, making Ready-made the default?
- Is "Who am I?" the right first fork, or is it "Can I sell with it?"
