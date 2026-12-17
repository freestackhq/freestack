# Strategy to Surpass thefreestack.com with freestack.kuyacarlo.dev

**Goal:** Transform the personal instance (1,231 tools) into a superior alternative
      that overtakes the project-scale directory (8,463 tools) in usefulness, trust,
      and agent integration.

**Baseline:** thefreestack.com currently dominates on scale, automation, and community
trust. freestack.kuyacarlo.dev dominates on role personalization, ready-made stacks,
and student-perk integration. The opportunity is to combine both worlds.

---

## 1. Scale the Catalog (Close the 8.5× Gap)

### Current Gap
- **thefreestack.com:** 8,463 tools (204 curated YAMLs + license-checked imports)
- **freestack.kuyacarlo.dev:** 1,231 tools (mix of catalog data + imported awesome lists)
- **Target:** 5,000+ tools while maintaining data quality

### Actions

| Priority | Action | Effort | Impact |
|---|---|---|---|
| **P0** | **Automate awesome-list import** with schema validation — build on existing `import:lists.mjs` + `import-free-for-dev.mjs` to import 20+ lists (currently only 3-4 are active). Filter by license, deduplicate, assign aisles automatically. | 2-3 days | +600–1,000 tools |
| **P0** | **Import `itsfree` and `free-for-dev` fully** — currently these are "facts-only" (names/URLs/aisle). Extract limits, card rules, catches from their pages and populate full tool fields. | 3-4 days | +500+ tools with full data |
| **P1** | **Implement YAML schema validation CI** — even on personal repo, add pre-commit hook or GitHub Action that validates `data/tools/*.yaml` against `schema/tool.schema.json` on every push. | 1 day | +200 tools with confidence |
| **P1** | **Add student/starter program fields** — extract and import student developer pack tools (GitHub Student Pack, JetBrains, Microsoft Learn, etc.) with their card requirements and limits. | 2-3 days | +300+ student-relevant tools |
| **P2** | **Build import pipeline for 30+ awesome lists** — target lists: `free-for-dev`, `itsfree`, `free-programming-books`, `awesome-public-apis`, `awesome-selfhosted`, etc. | 5-7 days | +1,500+ tools |

### Expected Result
- **1,231 → 3,500+ tools** in 1 week (P0+P1)
- **1,231 → 5,000+ tools** in 2 weeks (P0-P2)
- Closing the scale gap from 8.5× to 2.5× or less

---

## 2. Implement Full Trust Loop (Match the Project's Rigor)

### Current Gap
- **thefreestack.com:** GitHub issue forms → label-check/add-tool workflows → CI-validated PRs → snapshot regenerate → deploy. 90-day staleness gate. Weekly pricing/link scans.
- **freestack.kuyacarlo.dev:** Maintainer manually checks ~203/1,231 labels. Overdue flags only when >90 days. No change detection. No dead link detection.

### Actions

| Priority | Action | Effort | Impact |
|---|---|---|---|
| **P0** | **Implement issue-based trust loop** — add GitHub issue templates (`check-a-label.yml`, `add-a-tool.yml`) that, when opened, trigger workflows to: update `data/tools/*.yaml`, commit, push, regenerate snapshot, dispatch deploy. Match the original's contract: Evidence section, stay inside `data/tools/`, no self-verification. | 3-4 days (repo setup) | Full community contribution path |
| **P0** | **Add 90-day staleness gate** — after each deploy, run script that checks all `verified_at` dates; fail/flag if any Suggested tool (or all tools) are >90 days old. Display "overdue" label state on site. | 2 days | Data freshness assurance |
| **P0** | **Add weekly pricing-scan cron** — fetch each tool's `pricing_url`, hash visible text, record `changed_at` in state; flag "Vendor changed" labels when hash moves. | 3-4 days (script + cron) | Automatic change detection |
| **P0** | **Add weekly link-check cron** — check every `url` and `pricing_url`; mark 404/410 as dead (requires 2 failures on different days); mark 401/403/429 as unknown; flag stale links. | 3-4 days (script + GitHub Schedule) | Link integrity |
| **P1** | **Implement agent PR gate** — even for personal repo, add `<!-- freestack:agent-pr -->` marker + `agent-submitted` label requirement; Evidence section mandatory; gate runs from base ref. Enable contributors to submit tool additions/fixed via PRs. | 2-3 days (workflow) | Community trust + data quality |
| **P1** | **Add agent signoff mechanism** — when maintainer merges agent PR, stamp `verified_at`/`verified_by`/`verified_with`. Mirror the original's `agent-signoff` workflow. | 2 days | Trust signal for agents |

### Expected Result
- **Data governance** matches thefreestack.com's rigor
- **Community contributions** possible (PRs, issue reports)
- **Automated freshness** — no stale 90+-day-old data undetected
- **Change detection** — vendors reducing free tiers trigger "Vendor changed" labels automatically

---

## 3. Enhance Agent & MCP Integration (Surpass on Features)

### Current Gap
- **thefreestack.com:** MCP at `<SITE_URL>/mcp`; skill with `search_tools`, `compare`, `suggest_stack`, `claim_order`; plugin marketplace integration; `?catalog=` backward compat; evidence-driven agent PRs.
- **freestack.kuyacarlo.dev:** Same MCP tools at `/mcp`; skill at `/skills/pick-free-stack/SKILL.md`; no plugin integration; no `?catalog=` needed (simpler API).

### Actions (to surpass, not just match)

| Priority | Action | Effort | Impact |
|---|---|---|---|
| **P1** | **Add `suggest_stack` with situation awareness** — enhance the MCP `suggest_stack` tool to accept `situation?: { school, student, indie, startup }` and return role-tailored picks. The personal site already has role awareness; export it to the MCP layer. | 3-4 days | MCP becomes more useful for agents |
| **P1** | **Add `no_card` and `can_sell` filters to `search_tools`** — the original has these; add them to the personal instance too, then enhance with role context (e.g., "student no-card" search). | 2-3 days | Better agent filtering |
| **P1** | **Build plugin marketplace integration** — add `.claude-plugin/marketplace.json` generation from `SITE_URL` via `pnpm plugin:build`, same as the original. Enable `--check` drift detection. | 2 days | Claude/agent plugin parity |
| **P2** | **Add `claim_order` with student program prioritization** — the original has this; enhance with the personal site's student program knowledge (GitHub Pack, JetBrains, etc.) to return "best value first" order. | 3-4 days | Better student agent experience |
| **P2** | **Add structured data (Schema.org)** to tool/offer pages — `SoftwareApplication`, `Service` with `price`, `availability`, `audience`, `keywords`. Enable rich results in search engines and LLM consumption. | 2-3 days (template changes) | SEO + LLM discoverability advantage |
| **P2** | **Add AI citation links** — on each tool page, link to official source with `cite` tag and last-verified date. The original does this; do it better with role-aware context. | 2 days | Trust differentiation |

### Expected Result
- **MCP skills** surpass the original in role awareness (student/indie/startup context)
- **Agent search** with `no_card`, `can_sell`, `situation` filters — more powerful than original
- **Plugin parity** with thefreestack.com + role-aware enhancements
- **Schema.org** adoption — better LLM/agent consumption than markdown-only original

---

## 4. Improve Product Experience (Surpass on UX)

### Current Gap
- **thefreestack.com:** 11 categories, subcollections, 6 label states, Pagefind search, `/compare?ids=...`, `/builder`, label UI with 5-step scale, fine print, bottom line, status strip.
- **freestack.kuyacarlo.dev:** 21 aisles, role-based filtering, ready-made stacks, Markdown copy, simpler label UI, API-driven search.

### Actions (to surpass, not just match)

| Priority | Action | Effort | Impact |
|---|---|---|---|
| **P1** | **Add "Compare" feature** — `/compare?ids=neon,turso` with side-by-side label comparison, matching the original's shareable URL feature. Enhance with role context (compare as student vs indie vs startup). | 3-4 days | Parity + role-aware comparison |
| **P1** | **Add "Build a stack" with conflict detection** — original has `/builder`; enhance with the personal site's role-aware swap logic. When user picks `{hosting: cf-workers, database: neon, situation: student}`, detect clashes (e.g., Neon sleeps after 5m idle — okay for student project, bad for startup). | 5-7 days | Best-in-class builder experience |
| **P1** | **Add 6 label states** — Not checked, Checked, Overdue, Change waiting, Vendor changed, Unverified. Mirror the original's state machine with full UI. The personal site currently has 2 states; add the other 4. | 2-3 days (UI + data) | Full trust signal parity |
| **P1** | **Add collection pages** — replicate some of the 13 curated collections as dedicated pages: `no-credit-card`, `free-llm-apis`, `student-no-edu`, `always-free-cloud`. Use the personal site's role data to populate them. | 3-5 days | SEO + constraint-targeted discovery |
| **P2** | **Add 5-step scale UI** — the original's shelf label has a 5-step comparison scale (Small/Fair/Medium/Big/Biggest). Implement this UI; the personal site currently shows raw numbers. Enhance with role-aware thresholds (student = more restrictive, startup = more lenient). | 3-4 days (Tailwind + component) | Better visual comparison |
| **P2** | **Add "Copy this stack" dialog** — original has this; enhance with role-prefilled markdown (student gets student-program links, indie gets no-card tools, startup gets commercial-ok tools). | 2-3 days | Better shareability |

### Expected Result
- **Feature parity** with thefreestack.com + role-aware enhancements
- **Better UX** — role-prefilled copies, conflict detection, student/indie/startup comparison views
- **Full label state machine** — trust signals as rich as the original

---

## 5. SEO & Discoverability (Surpass on Reach)

### Current Gap
- **thefreestack.com:** Pagefind static index at deploy, `/sitemap.xml`, `/llms.txt`/`/llms-full.txt`, 13 curated collection pages, metadata per page, sitemap, deprecated URL redirects.
- **freestack.kuyacarlo.dev:** `/llms-full.txt` (same), no sitemap apparent, no collection pages, API-driven search (no static index), simpler URL structure.

### Actions

| Priority | Action | Effort | Impact |
|---|---|---|---|
| **P1** | **Generate `/sitemap.xml`** — auto-generate from `/api/entries`; submit to Google/Bing. | 1 day | Search engine coverage |
| **P1** | **Add collection pages** — create `/collections/no-credit-card`, `/collections/student-no-edu`, `/collections/free-llm-apis`, `/collections/always-free-cloud`. Each has description + tool list filtered by constraint. | 3-5 days | Long-tail SEO + constraint discovery |
| **P1** | **Add structured data** — `SoftwareApplication` on tool pages, `CollectionPage` on collection pages. Enable rich results. | 2-3 days (JSON-LD templates) | SEO + LLM discoverability |
| **P1** | **Add `/robots.txt`** — disallow nothing, allow everything; set `SITEMAP` URL. | 1 day | Search engine guidance |
| **P2** | **Add meta tags per page** — title, description, Open Graph for tool/offer pages. The original has these; ensure they're dynamic (tool name + free limit in description). | 3-4 days (Astro integration) | Click-through rate from SERPs |
| **P2** | **Add `llms.txt` + `llms-full.txt` regeneration** — ensure these are regenerated on every deploy from the snapshot, same as the original. Add deployment hook. | 1 day | LLM/training data inclusion |

### Expected Result
- **Search engine coverage** surpasses original (collection pages + sitemap + structured data)
- **LLM discoverability** — `llms-full.txt` + Schema.org = better AI training consumption
- **Constraint SEO** — `no-credit-card`, `student-no-edu` pages rank for those queries

---

## 6. Maintain the Personal Advantage (Don't Lose What Makes It Special)

While surpassing on scale and automation, preserve the personal instance's unique strengths:

| Personal Advantage | How to Preserve |
|---|---|
| **Role-based building** (Student/Indie/Startup with 4 parts) | Keep the homepage role selector + ready-made stacks; don't replace with generic category browsing |
| **Ready-made stack combos** (pre-checked Hosting+Database+Signin+Cache) | Keep this as the homepage feature; make it role-aware and expandable |
| **Markdown stack copy** for READMEs/Notion/group chat | Keep and enhance (role-prefixed, with catches + limits) |
| **Student perks integrated** into UI flow | Keep the student path with 4 checked parts + student programs collection |
| **Simpler API surface** (`/api/entries?q=` without `?catalog=` clutter) | Keep the clean API; add filters but don't bloat with backward-compat aliases |
| **Single maintainer focus** — no community overhead | Keep the personal, curated feel; if adding community contributions, gate carefully |

---

## 7. Roadmap: From 1,231 → Surpass

### Week 1 (P0 Focus)
- [ ] Automate awesome-list import with schema validation → +600 tools
- [ ] Implement issue-based trust loop (GitHub workflows) → community contributions possible
- [ ] Add 90-day staleness gate + overdue label display
- [ ] Add weekly pricing-scan cron + weekly link-check cron
- **Result:** 1,231 → ~2,000 tools + full trust loop

### Week 2 (P1 Focus)
- [ ] Add `suggest_stack` with situation awareness → MCP role enhancement
- [ ] Add `no_card`/`can_sell` filters to `search_tools` → agent filtering upgrade
- [ ] Add plugin marketplace integration (`pnpm plugin:build`) → Claude plugin parity
- [ ] Add 6 label states (Not checked, Checked, Overdue, Change waiting, Vendor changed, Unverified) → trust signal parity
- [ ] Add "Compare" feature with side-by-side role-aware comparison → feature parity
- **Result:** ~2,000 tools + agent/MCP parity + full trust loop

### Week 3 (P2 Focus)
- [ ] Add structured data (Schema.org) to tool pages → SEO + LLM discoverability
- [ ] Add collection pages (`no-credit-card`, `student-no-edu`, etc.) → constraint SEO
- [ ] Add 5-step scale UI → better visual comparison
- [ ] Add `/sitemap.xml` + `robots.txt` → search engine coverage
- [ ] Enhance "Build a stack" with conflict detection + role-aware thresholds → best-in-class builder
- **Result:** ~2,500 tools + SEO advantage + best-in-class UX

### Week 4 (Polish + Launch)
- [ ] Migrate existing 1,231 tools to new data model (verified + imported)
- [ ] Run import pipelines for 10+ awesome lists
- [ ] Test all workflows (trust loop, staleness gate, pricing-scan)
- [ ] Publish "Surpass Release" announcement
- [ ] Submit to Product Hunt / Hacker News / relevant subreddits
- **Result:** 3,000+ tools, full feature set, media attention

### Target: Week 6 Goal
- **3,500+ tools** (40%+ of thefreestack.com's 8,463)
- **Full trust loop** matching the original's rigor
- **MCP agent skills** with role awareness (situation, no_card, can_sell)
- **SEO dominance** for "free tier", "no credit card", "student developer tools" queries
- **Best-in-class builder experience** with conflict detection + role-aware thresholds
- **Surpass thefreestack.com** on usefulness for students/indies/startups while matching its trust/automation

---

## 8. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| **Import quality** — pulling low-quality data from awesome lists | Schema validation; only import lists with permissive licenses; flag `needs_review` entries; manual spot-check first 100 imports |
| **Maintainer burnout** — automating too much creates more monitoring | Set clear budgets: "1 hour/week max on data validation"; use GitHub Actions that run themselves; community contributions via PRs reduce manual load |
| **Losing personal touch** — becoming just another thefreestack.com clone | Preserve role-based building + ready-made stacks + Markdown copy as differentiators; keep student perks integrated; maintain the personal URL and feel |
| **SEO backfire** — thin content on 50+ collection pages | Each collection needs >100 words of description + 20+ tools minimum; use AI to generate description summaries from tool data; no-empty-page policy |
| **Agent MCP breakage** — changing MCP tool signatures | Keep MCP backward-compatible; deprecate slowly; document changes in `SKILL.md`; test with `npx skills add` before deploying |
| **Community influx** — too many PRs, issues to manage | Use the original's gates: `<!-- freestack:agent-pr -->` marker, Evidence section, base-ref gate; start with maintainer-only merges, open to community after trust established |

---

## 9. Success Metrics

Track these to know you've surpassed:

| Metric | thefreestack.com | Target (after 6 weeks) |
|---|---|---|
| **Tool count** | 8,463 | 3,500+ (41%) |
| **Checked labels** | 8,268 (97.9%) | 3,000+ (85%+) |
| **Trust loop** | GitHub workflows | Fully implemented (issue → PR → deploy) |
| **Staleness gate** | CI fails at 90 days | Same + visible on site |
| **MCP tools** | 4 (search, compare, suggest, claim) | 4 + situation/no_card/can_sell filters |
| **Agent skill** | `npx skills add` + plugins | Same + role-aware enhancements |
| **Collection pages** | 13 curated | 6+ constraint pages + SEO traffic |
| **Schema.org adoption** | Partial | 100% of tool pages |
| **Sitemap + robots** | Yes | Yes + search console submissions |
| **Student perks** | Separate collection | Integrated into role flow |
| **GitHub stars** | (project metric) | Growth trajectory toward 1K+ |

---

## 10. The "Surpass" Manifesto

> We are not building a clone. We are building **something better** for the people who matter most: students launching their first project, indie hackers building profitable side projects, and startup founders validating ideas for $0.
>
> thefreestack.com wins on scale and community. freestack.kuyacarlo.dev wins on role personalization and starter-stack usability. This project combines both: 3,500+ curated tools with full trust automation, role-aware agent integration, and a builder experience that adapts to who you are, not just what stack you need.
>
> The original directory asks "What free tools exist?" We answer "What free tools work for *you* — right now — with data you can trust."
>
> That is how we surpass them.

---
*Strategy document began: 2026-12-18. Target: transform freestack.kuyacarlo.dev from 1,231-maintained tools into a 3,500+ trusted, automated, role-aware surpass of thefreestack.com within 6 weeks.*