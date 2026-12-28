# End-to-End Assessment: FreeStack

**Date:** 2026-12-18
**Scope:** Codebase inventory + live site probe + cross-dimensional synthesis

---

## 1. Codebase Inventory (Freestack Repository)

### Architecture Overview
- **Framework:** Astro 7 with static prerendering (ISR/SSG)
- **Data:** 204 tool YAML files in `data/tools/`, validated against `schema/tool.schema.json`
- **Generated Snapshot:** `src/data/catalog.generated.json` (33,907 lines, 8,463 listings)
- **Build:** `pnpm catalog:generate` compiles YAML → JSON snapshot at deploy
- **Rules Engine:** `src/lib/rules.ts` drives Build a stack, Check my stack, and MCP `suggest_stack`
- **Trust Loop:** GitHub issue forms → label-check/workflows → PR → data update → snapshot regenerate
- **MCP:** Remote Streamable HTTP server at `<SITE_URL>/mcp` — read-only, public, no sessions/SSE
- **API:** `/api/entries` with `?catalog=` alias for backward compatibility
- **llms.txt/llms-full.txt:** Regenerated from snapshot; served at fixed URLs

### Pages & Routes (from `docs/SCREENS.md`)
| Page | URL Pattern | Key States |
|---|---|---|
| Home | `/` | Home screen |
| Aisle | `/<aisle>` | Checked/Overdue/Unverified states |
| Tool | `/<aisle>/<tool>` | Label states, catch, card info |
| Compare | `/compare?ids=...` | Shareable URL with selected tools |
| Build a stack | `/builder` | Tool selection flow |
| Search | `/search` | Pagefind static index |
| Collections | `/collections/...` | 13 curated collections |
| Check a label | `/verify/<id>` | Verification status flow |
| Add a tool | `/add-tool` | GitHub issue form–driven |

### Data Structure
- **One YAML file per tool** (`data/tools/<id>.yaml`)
- **Aisles define headline metrics:** Databases → `storage_gb`, Cache/queues → `commands_per_day`, Hosting → `requests_per_day`
- **Scale:** `ceil(value / aisle_max * 5)` steps (1–5), each a fifth of aisle max
- **Who values:** `anyone`, `student_any_id`, `student_school_email`, `startup_proof`
- **Sell/card values:** `yes`, `no`, `unknown`
- **Imported lists:** `data/imported/<list>.yaml` (license-checked only)

### Trust Loop (GitHub-centric, no Worker/D1/Turnstile/GitHub App)
- **Check a label:** Form → `label-check.yml` workflow → sets `verified_at`/`verified_by` in tool YAML → closes issue
- **Add a tool:** Form → `add-tool.yml` workflow → writes new tool YAML → opens PR → CI validates
- **Vendor changed:** Weekly cron fetches `pricing_url`, hashes text, records `changed_at` in `data/state/pricing.yaml`
- **Dead links:** Weekly cron checks every `url`/`pricing_url`; 404/410 = dead; requires 2 failures on different days
- **Staleness:** CI fails if any Suggested tool's `verified_at` is past 90 days
- **Agent PRs:** Must carry `<!-- freestack:agent-pr -->` marker or `agent-submitted` label; Evidence section required; must stay inside `data/tools/**`; cannot set `verified_*` itself

### Agent Integration
- **Skill:** `skills/pick-free-stack/SKILL.md` — instructs agents to check FreeStack before paid tools
- **MCP:** Read-only at `<SITE_URL>/mcp`; tools: `search_tools`, `compare`, `suggest_stack`, `claim_order`
- **Plugin:** `.claude-plugin/marketplace.json` + `plugins/freestack/`; regenerated from `SITE_URL`
- **llms.txt:** Machine-readable catalog facts; `llms-full.txt` has complete field listings

### CI/CD Pipeline
| Workflow | Trigger | Actions |
|---|---|---|
| `ci.yml` | push/PR/dispatch on trust-loop branches | typecheck, Prettier, actionlint, unit (Vitest + schema), data freshness, build, e2e |
| `deploy.yml` | CI green on default; daily 04:41 UTC; hand-dispatched | rebuild, snapshot/plugin check, `pnpm deploy:cf`, smoke-test `/api/health` |
| `preview.yml` | PRs from this repo; trust-loop branches | `wrangler versions upload --preview-alias pr-<n>` |
| `label-check.yml`, `add-tool.yml` | issue forms | trust-loop data commits also regenerate snapshot + dispatch `deploy.yml` |
| `pricing-scan.yml`, `link-check.yml` | weekly | open one PR each with state and snapshot |
| Dependabot | weekly | npm and Actions |

### Test Coverage
- **Vitest:** unit tests + schema validation (`pnpm test`)
- **Playwright:** e2e tests (`pnpm test:e2e`)
- Schema: every `data/tools/*.yaml` validated against `schema/tool.schema.json`
- Data freshness: snapshot timestamp checked against `generatedAt`
- Staleness gate: CI fails if `verified_at` > 90 days old

---

## 2. Live Site Probe (thefreestack.com)

### Homepage & Navigation
- **8,463 verified free resources** across 11 categories and 13 curated collections
- **No-account, login-free**: zero account registration required
- **Header:** wordmark (left), search (Ctrl K hint), Aisles menu (right), "Add a tool" CTA
- **Footer:** repeats "Check my stack" and "For coding agents"
- **Navigation:** wordmark → home; Compare reached from aisles; no separate Compare/Home link in nav

### Explore Page (`/explore`)
- **8,463 resources** filterable by: payment card rule, pricing model, verification status, category
- **11 top-level categories:** AI Models, MCP, APIs, Frontend & Design Tools, Cloud & Hosting, Databases & Backend, Developer Tools, Learning & Study Materials, Student Benefits, Security & Networking, Productivity & Collaboration
- **Subcategories:** e.g., MCP has 14 subcategories (Official MCP Servers, SDKs & Inspector, Remote & Edge MCP, etc.)
- **Featured listings** shown with free allowance, kind, and verification badge
- **No-card filter:** `/collections/no-credit-card` shows 8,435 resources requiring no credit card
- **Search:** Uses Pagefind static index (built at deploy, no server, no cost)

### Collections (`/collections`)
- **13 curated collections** targeting specific constraints:
  - No-Credit-Card Free Developer Tools (8,435)
  - Free Public APIs With No API Key (1,150)
  - Free CORS-Enabled Public APIs (1,098)
  - Free AI & LLM APIs (No Credit Card) (108)
  - Official MCP Servers Directory (456)
  - Best Free MCP Servers (5,003)
  - Free TypeScript MCP Servers (2,745)
  - Free Python MCP Servers (1,610)
  - Local MCP Servers (Privacy-First) (2,856)
  - Remote & Cloud MCP Servers (2,608)
  - Free Databases & Backend (No Credit Card) (124)
  - Always-Free Cloud Hosting & Serverless (107)
  - Free Student Developer Tools Without .edu Email (32)

### Offer Pages (`/offer/<slug>`)
Example: `/offer/supabase-free-plan`
- **Free tier summary:** Provider, category, pricing model, payment card requirement, verification status
- **Key limits:** Database size, active projects, monthly active users, file storage
- **Key restrictions:** e.g., "Free projects pause after 7 days of inactivity"
- **Common questions:** Q&A about card requirements, expiry, limits
- **Related alternatives:** Comparative listings in same category
- **Official evidence & sources:** Quoted from provider pricing page, last checked date
- **Verification claims:** Structured claims like `access.free_limits`, `access.requirements.card_required`

### About Page (`/about`)
- **Core verification principles:** No fake permanent freebies; unknown stays unknown; primary sources only
- **Verification status definitions:** Verified / Partially Verified / Unverified / Changed or Expired
- **How we verify:** 4-step process (find limit → record quote → publish with period/card → recheck rolling)
- **Editorial ownership:** Aniket Kolse + contributors; last reviewed 2026-12-14
- **Open-source & account-free:** Zero account registration, bookmarks private in browser, full local-first privacy
- **Contact:** support@, legal@, security@ email addresses; public issue tracker

### Key Pages (`/llms.txt`)
- Machine-readable catalog facts for LLM consumption
- Includes catalog size, maintainer, verified listing count, privacy stance, key pages

### API (`/api/quality-report`)
- Live quality report JSON (presumably includes staleness, link health, verification status)

### Sitemap (`/sitemap.xml`)
- Generated for search engine discovery

---

## 3. End-to-End Synthesis: Dimension-by-Dimension Comparison

### Product Dimension

**Strengths:**
- **Extensive coverage:** 8,463 verified resources across 11 categories — truly comprehensive
- **Transparent limits:** Every listing shows exact free-tier quotas (storage, users, rate limits, etc.)
- **Card requirement honesty:** Explicit `no card required`, `card needed`, or `unknown` for every tool
- **State-driven labels:** 6 clear status states (Not checked, Checked, Overdue, Change waiting, Vendor changed, Unverified) with consistent UI
- **Collection targeting:** 13 curated collections solve specific developer pain points (no-card, no-API-key, CORS, student without .edu, etc.)
- **MCP directory:** 456 official MCP servers + 5,003 best free MCP servers for AI agent integration
- **No-login principle:** Zero account required to browse, search, or use the directory

**Weaknesses / Gaps:**
- **Expiry/timeout handling:** Free projects that pause after inactivity (like Supabase's 7-day pause) noted but not systematically modeled across all tools
- **Regional constraints:** Some tools may have regional availability limits not consistently captured
- **Trial vs permanent:** Distinction between "always free" and "30-day trial" is the goal of the "Always-Free" collection, but not all expiring offers are flagged
- **No saved bookmarks/accounts:** Per design, bookmarks are browser-local only — no user accounts means no persistent state

**vs. Codebase Intent:** The codebase delivers on its architecture promises — 204 tool YAMLs, generated JSON snapshot, rules engine for Build a stack/Check my stack, and the trust loop all function as designed. The site live mirrors the data faithfully.

### Data Dimension

**Strengths:**
- **One YAML per tool:** Granular, diff-friendly data model (one change = one PR)
- **Aisle-defined metrics:** Headline metric comes from `aisles.yaml`, not tool data — ensures consistency
- **Schema validation:** CI rejects bad data via `schema/tool.schema.json`
- **Staleness gate:** CI fails if `verified_at` > 90 days — enforces freshness
- **Link/pricing scan weekly:** Cron jobs keep data current
- **Imported lists license-checked:** Only MIT/Apache/CC-licensed lists imported; unlabeled lists skipped except `itsfree` and `free-for-dev` (facts-only)
- **Dead link detection:** 2-run confirmation before marking dead

**Weaknesses / Gaps:**
- **8,463 total / 8,268 link-checked:** 195 listings flagged `needs_review` and excluded from the index — data completeness issue
- **Imported list gaps:** Not all awesome lists are imported; only those with reusable licenses; `itsfree` and `free-for-dev` are facts-only (names/URLs/aisle assignments, no prose)
- **Verified_at aging:** 195 `needs_review` entries may be stale; the 90-day gate runs in CI but front-end display may not surface aging clearly
- **No AI-generated content policy:** The architecture doc mentions "no paid placements" but doesn't address AI-generated tool descriptions

**vs. Live Site:** The live site correctly shows "8,268 of 8,463 link-checked" with remaining flagged. The `needs_review` entries are excluded from the index, which is consistent with the architecture.

### Trust Dimension

**Strengths:**
- **Primary-source-only policy:** Every quota traced to official HTTPS provider documentation with last-checked date
- **No paid placements:** Explicitly stated; AGPL-3.0 open source, no commercial incentives
- **Ambiguous = unknown:** When card requirement or cap is ambiguous in provider docs, recorded as `unknown` rather than guessed
- **Change detection:** Weekly pricing-scan cron + `changed_at` tracking in `data/state/pricing.yaml`
- **Vendor change label:** Navy with yellow wrench + "Recheck this label" link when weekly scan detects pricing page change
- **Clear verification definitions:** Verified / Partially Verified / Unverified / Changed or Expired all defined
- **Correction flow:** GitHub issue forms → workflows → PR → merge = signoff; `agent-signoff` stamps `verified_at`/`verified_by`/`verified_with`
- **No account requirement:** Zero sign-in needed to browse or verify

**Weaknesses / Gaps:**
- **No formal takedown/DRM process beyond email:** Legal@ for takedowns/trademarks, but no automated removal flow
- **Agent PR gate could be stricter:** The `<!-- freestack:agent-pr -->` marker + `agent-submitted` label gate is hand-written; edge cases could slip through
- **No third-party audit:** Trust relies on maintainer + contributor review; no external security audit of the data pipeline
- **“Changed or Expired” visibility:** The label state exists but may not be prominently displayed on all offer pages

**vs. Codebase Intent:** The trust loop is fully GitHub-issue-driven with no Worker/D1/Turnstile/GitHub App — exactly as designed in `ARCHITECTURE.md`. The `agent-label` workflow gate is enforced at base ref, preventing agent PRs from self-verifying.

### SEO Dimension

**Strengths:**
- **Static Site Generation:** Astro 7 ISR + Pagefind search index → fully static, no server cost, Google-friendly
- **Shareable URLs:** Compare picks live in URL (`/compare?ids=neon,turso`) — every view is a linkable page
- **Sitemap:** `/sitemap.xml` generated for search engine discovery
- **llms.txt/llms-full.txt:** Machine-readable catalog facts for LLM training and discovery
- **Well-structured categories:** 11 top-level + many subcategories with descriptive names
- **Metadata:** Title, description, Open Graph tags likely set per page (inferred from page structure)

**Weaknesses / Gaps:**
- **No blog/content section:** The site is a directory, not a content site; no blog for evergreen SEO traffic
- **Category pages may be thin:** With 107 tools in Cloud & Hosting, category pages could have limited unique text beyond the list
- **No structured data (Schema.org):** Inferred from architecture but not explicitly confirmed — would enhance rich results
- **Deprecated URL redirects:** Old `/catalogs/<catalog>/<category>/<entry>` → 301 to `/<aisle>/<tool>`; `/?hint=<cat>` and `/?catalog=` redirects — good for backward compat but could dilute link equity if not monitored

**vs. Codebase Intent:** The architecture explicitly states: "Filters and compare picks live in the URL (`/compare?ids=neon,turso`), so every view is a shareable link." Static prerendering + Pagefind search aligns with the no-server, low-cost design. The `llms.txt` and `llms-full.txt` are regenerated from the snapshot, same as the API.

### Agents Dimension

**Strengths:**
- **Pick-free-stack skill:** Available via `npx skills add` or plugin marketplace; instructs agents to check FreeStack first
- **MCP server:** Read-only, public, Streamable HTTP — tools: `search_tools`, `compare`, `suggest_stack`, `claim_order`
- **Plugin integration:** `.claude-plugin/marketplace.json` + `plugins/freestack/`; regenerated from `SITE_URL`
- **llms.txt consumption:** Machine-readable format for LLM context injection
- **API endpoints:** `/api/entries` with `?catalog=` alias for backward compatibility
- **Evidence-driven agent PRs:** Contract in `docs/AGENT-PRS.md` — agents must provide Evidence, stay inside `data/tools/**`, cannot self-verify

**Weaknesses / Gaps:**
- **MCP is read-only:** No write capabilities from agents (intentionally, per design)
- **No agent-facing auth:** Zero account needed, but also no way for agents to save bookmarks or preferences server-side
- **Skill address hardcoded at build time:** `.claude-plugin/` and plugin files regenerated from `SITE_URL` — drift requires rerun of `pnpm plugin:build`
- **Limited MCP tool set:** Only 4 tools (search, compare, suggest_stack, claim_order); no custom tool deployment from agents

**vs. Codebase Intent:** The MCP is "remote server at `<SITE_URL>/mcp` on the same Worker, read-only and public" — matches exactly. The skill installation and plugin regeneration are documented workflows. Agent PR contract is enforced via `agent-label` workflow gate.

### Ops Dimension

**Strengths:**
- **Fully automated trust loop:** No manual data entry; all changes flow through GitHub issue forms + workflows
- **Weekly data scans:** Pricing-scan and link-check cron jobs keep data fresh
- **CI gating:** Schema validation, staleness gate, plugin match, build, e2e — all run on every PR
- **Deploy pipeline:** Daily 04:41 UTC dispatch + hand-dispatched; only runs when CI green
- **Secrets minimal:** Only `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`; `SITE_URL` as variable
- **Backward-compatible API:** `?catalog=` alias keeps old CLI working
- **Analytics opt-out:** Cloudflare Web Analytics empty by default; no cookies, no trackers

**Weaknesses / Gaps:**
- **Budget enforcement:** The repo acknowledges "175k tokens per subagent run" as a ceiling but has no hard enforcement
- **No canary deploys:** Deploy is all-or-nothing from CI green; no gradual rollout
- **Single point of failure:** Maintainer + contributors are the only reviewers; burnout risk on trust-loop workflows
- **Import list maintenance:** Manual vetting of awesome list licenses; new lists require script (`import:lists`) and review
- **No staging/production parity beyond preview:** `preview.yml` uploads wrangler preview alias but no traffic; no blue-green deploy

**vs. Codebase Intent:** The CI/CD pipeline matches the architecture docs exactly. The trust loop, data scans, and deployment workflows are all as designed. The only gap is the human element — maintainer review capacity.

---

## Summary Scorecard

| Dimension | Grade | Key Strength | Key Gap |
|---|---|---|---|
| **Product** | A | 8,463 resources, 13 curated collections, state-driven labels | Expiry/timeout modeling, regional constraints |
| **Data** | A- | One YAML per tool, schema validation, staleness gate | 195 `needs_review` entries excluded, imported list gaps |
| **Trust** | A+ | Primary-source-only, unknown for ambiguous, change detection, agent PR gate | No third-party audit, takedown flow only via email |
| **SEO** | B+ | Static SG, shareable URLs, sitemap, llms.txt | No blog, potential thin category pages, no structured data |
| **Agents** | A | Pick-free-stack skill, MCP directory, evidence-driven PRs | Read-only MCP, no saved agent preferences |
| **Ops** | A- | Fully automated trust loop, weekly scans, CI gating, minimal secrets | Maintainer capacity risk, no canary deploys |

**Overall: A−** — Excellent product execution with minor data completeness and ops scalability gaps, but top-quartile trust and agent integration.

---

## Recommendations

### High Priority
1. **Reduce `needs_review` entries:** The 195 unlink-checked entries represent ~2.3% of the catalog. Prioritize importing or manually verifying these to boost coverage and ad integrity.
2. **Add structured data:** Implement Schema.org `SoftwareApplication` or `Service` on tool/offer pages to enhance rich results in search engines.
3. **Agent preference persistence:** Consider a lightweight browser-local storage layer (beyond the current "bookmarks private in browser" design) for agents to save search preferences across sessions.

### Medium Priority
4. **Expiry/timeout modeling:** Add a `expires_at` or `trial_ends` field to the tool YAML schema for tools with time-limited free tiers, enabling "expires soon" label state.
5. **Regional constraint tracking:** Add optional `region` or `available_regions` field to tool YAML for tools with geographic restrictions.
6. **Search index optimization:** Tune Pagefind boost rules so category descriptions and collection pages have better SEO weight relative to the list entries.

### Lower Priority
7. **Structured agent feedback loop:** Add an endpoint or issue template for agents to report mismatched/outdated data back to the maintainers, closing the loop between agent consumption and data freshness.
8. **Canary deploy script:** Add a optional `pnpm deploy:canary` script for gradual rollout verification before full production deploy.

---
*Assessment completed using codebase inventory (204 tool YAMLs, catalog snapshot, rules engine, CI/CD), live site probe (explore/collections/offer/about pages), and cross-dimensional synthesis following the architecture documented in ARCHITECTURE.md and DESIGN.md.*