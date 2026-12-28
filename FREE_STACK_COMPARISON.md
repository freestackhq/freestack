# FreeStack Comparison: thefreestack.com vs freestack.kuyacarlo.dev

**Date:** 2026-12-18

---

## Executive Summary

| Aspect | **thefreestack.com** (Original) | **freestack.kuyacarlo.dev** (Personal) | **Key Difference** |
|---|---|---|---|
| **Catalog Size** | 8,463 verified resources | 1,231 tools | Theirs: 6.9× larger |
| **Focus** | General-purpose directory | Student/indie builder personal stack | Theirs: broad scope; Ours: role-tailored |
| **Data Source** | 204 curated tool YAMLs + imported lists | Imported + some curated | Theirs: CI-validated YAML pipeline; Ours: mixed origins |
| **Trust Loop** | GitHub issue forms → workflows → PRs | Checked labels by maintainer | Theirs: community-driven; Ours: maintainer-checked |
| **Label States** | 6 states (Not checked, Checked, Overdue, Change waiting, Vendor changed, Unverified) | Checked/Overdue + "4 of 203 checked" | Theirs: full state machine; Ours: basic checked status |
| **Collections** | 13 curated collections | 4 Claim Once categories + student perks | Theirs: constraint-targeted guides; Ours: role-based stacks |
| **MCP Server** | Remote at <SITE_URL>/mcp, read-only | At /mcp, read-only | Same architecture, different deployment |
| **Agent Skill** | `npx skills add` with filled address | At /skills/pick-free-stack/SKILL.md | Theirs: plugin marketplace install; Ours: direct HTTP API |
| **Search** | Pagefind static index | /api/entries?q= + llms-full.txt | Theirs: deploy-time build; Ours: runtime API |
| **Sitetructure** | 11 categories, subcategories | 21 aisles, role-based groups | Theirs: taxonomy-first; Ours: usage-first |
| **Student Focus** | /students collection, no .edu requirement | Built-in student role (4 parts) | Theirs: separate collection; Ours: integrated UI flow |
| **Deployment** | Astro on Cloudflare Workers | Astro on Cloudflare Workers | Same stack, different config |
| **Analytics** | Cloudflare Web Analytics (opt-out) | Not mentioned | Similar privacy posture |

---

## 1. Catalog & Data Model

### thefreestack.com
- **8,463 listings** across 11 categories, 13 curated collections
- **204 tool YAML files** in `data/tools/` → generated into `src/data/catalog.generated.json` (33,907 lines)
- **One YAML per tool** with schema validation via `schema/tool.schema.json`
- **Aisle-defined metrics:** headline metric from `aisles.yaml` (Databases → `storage_gb`, Cache → `commands_per_day`, Hosting → `requests_per_day`)
- **Scale:** `ceil(value / aisle_max * 5)` steps (1–5), each a fifth of aisle max
- **Who values:** `anyone`, `student_any_id`, `student_school_email`, `startup_proof`
- **Sell/card values:** `yes`, `no`, `unknown`
- **195 `needs_review` entries** excluded from index (link-checked but not verified)
- **Imported lists:** license-checked; only MIT/Apache/CC-licensed imported; `itsfree` and `free-for-dev` (facts-only: names/URLs/aisle assignments)
- **Trust loop:** GitHub issue forms → label-check/add-tool workflows → PR → data update → snapshot regenerate → deploy
- **Staleness gate:** CI fails if any Suggested tool's `verified_at` is past 90 days
- **Weekly scans:** pricing-slink-check cron jobs keep data current

### freestack.kuyacarlo.dev
- **1,231 tools** (from `/api/entries` — count field)
- **21 aisles** across 4 groups: Build, AI, Free and Open Data, Claim Once
- **Role-based building:** Student with school email / Student / Indie builder / Startup
- **Ready-made stack:** Pre-built combinations (e.g., Hosting + Database + Sign-in + Cache)
- **API:** `/api/entries?q=postgres&limit=10` with `?aisle=`, `?group=`, `?q=` filters; `?catalog=saas|apis|llm-ai` still works (old compat)
- **Full text:** `/llms-full.txt` — every label in plain text
- **Label states:** "Checked X days ago by kuyacarlo" or "Not checked yet"; overdue labels flagged
- **~4 of 203 labels** checked against vendor's page in last 90 days (from homepage)
- **Import sources:** Mix of "catalog" (generated from original FreeStack data) and "imported" (from awesome lists like "Free for Developers", "Stack on a budget")
- **No schema validation CI** visible — data appears hand-maintained or script-generated
- **No staleness gate** visible on the personal instance
- **No weekly link/pricing scan** infrastructure apparent

**Data Model Differences:**
| Field | thefreestack.com | freestack.kuyacarlo.dev |
|---|---|---|
| `metric` + `metric_key` + `metric_unit` | Always present (aisle-defined) | Present when checked; "Not listed" when unknown |
| `scale` steps (1–5) | Computed at build time | Not shown (step words: Small/Medium/Big/Biggest appear in UI) |
| `label_state` | 6 states + "Change waiting", "Vendor changed" | "Checked X days ago", "Not checked yet", "overdue" |
| `verified_at`/`verified_by` | GitHub workflow stamps | Manual "checked by kuyacarlo" dates |
| `who` values | `anyone`, `student_any_id`, `student_school_email`, `startup_proof` | `anyone` predominantly (student role handled via UI filter) |
| `sell` values | `yes`, `no`, `unknown` | `yes` predominantly; `no` not observed in sample |
| `card` values | `yes`, `no`, `unknown` | `unknown` predominantly |
| `catches` | List of restriction phrases | Present when checked; empty when "Not checked yet" |
| `skip_if` / `use_if` | Rule engine for Build a stack/Check my stack | Present as advisory text; no rule engine visible |

---

## 2. Trust & Verification

### thefreestack.com
- **Core principles:** No fake permanent freebies; unknown stays unknown; primary sources only
- **Verification status definitions:** Verified / Partially Verified / Unverified / Changed or Expired
- **4-step verify process:** Find limit → record quote + source URL + date → publish with period/card → recheck rolling basis
- **Change detection:** Weekly pricing-scan cron fetches `pricing_url`, hashes text, records `changed_at` in `data/state/pricing.yaml`
- **Dead link detection:** Weekly cron; 404/410 = dead; requires 2 failures on different days; `dead_since` needs failure on two runs
- **Agent PR gate:** `<!-- freestack:agent-pr -->` marker or `agent-submitted` label required; Evidence section mandatory; must stay inside `data/tools/`; cannot set `verified_*` itself
- **Agent signoff:** `agent-signoff` stamp merges PR, setting `verified_at`/`verified_by`/`verified_with` (merger + author + approvers)
- **195 `needs_review` entries** excluded from index until verified
- **Public issue tracker** at GitHub for corrections
- **Email contacts:** support@, legal@, security@

### freestack.kuyacarlo.dev
- **Maintainer-checked:** "Checked 13 days ago by kuyacarlo" / "Checked 24 days ago by kuyacarlo" / "Checked 24 Jul. Due for a recheck"
- **Overdue labels:** Flagged when last check >90 days (e.g., "Checked 24 Jul. Due for a recheck" for July 2026, now December = ~145 days overdue)
- **No formal verification status definitions** visible — just "checked" vs "not checked" dates
- **No change detection infrastructure** apparent — no weekly pricing-scan cron visible
- **No dead link detection** infrastructure apparent
- **No agent PR gate** — this is a personal site, not a community repo
- **No signoff mechanism** — single maintainer (kuyacarlo)
- **No public issue tracker** apparent for corrections (though feedback email likely exists)
- **No "unknown" handling policy** visible — when data is missing, it appears as "Not listed" or omitted
- **~203 of 1,231 labels** are "Not checked yet" — significant unverified portion

**Trust Comparison:**
| Aspect | thefreestack.com | freestack.kuyacarlo.dev |
|---|---|---|
| **Verification rigor** | High (CI-gated, workflow-driven) | Low (maintainer-check only) |
| **Unknown handling** | Explicit `unknown` recorded | "Not listed" / omitted |
| **Change detection** | Weekly cron + `changed_at` tracking | None apparent |
| **Staleness gate** | CI fails at 90 days | None apparent |
| **Agent PR contracts** | Enforced via workflow gates | N/A (personal site) |
| **Transparency** | Every quote has source URL + date | Dates shown but source URLs sometimes generic |
| **Community contribution** | GitHub issue forms → PRs | No contribution path apparent |

---

## 3. SEO & Discoverability

### thefreestack.com
- **Astro 7 ISR:** Static prerendering for aisles, tools, compare; Pagefind search index built at deploy
- **No server, no cost:** Pagefind static index; zero runtime cost
- **Shareable URLs:** Compare picks live in URL (`/compare?ids=neon,turso`); every view is a linkable page
- **Sitemap:** `/sitemap.xml` generated for search engines
- **llms.txt/llms-full.txt:** Machine-readable catalog facts at fixed URLs
- **Full category map:** `/llms-full.txt` has complete field listings; `/categories` has 11 top-level + many subcategories
- **13 curated collections** each have dedicated SEO-friendly pages
- **Metadata:** Title, description, Open Graph tags per page (inferred from structure)
- **No blog/content section:** Site is a directory, not a content site
- **Well-structured categories:** 11 top-level + many subcategories with descriptive names
- **Deprecated URL redirects:** Old `/catalogs/<catalog>/<category>/<entry>` → 301 to `/<aisle>/<tool>`; `/?hint=<cat>` and `/?catalog=` redirects

### freestack.kuyacarlo.dev
- **Same Astro + Cloudflare Workers** stack (inferred from `wrangler.jsonc` config)
- **API-first discovery:** `/api/entries?q=postgres&limit=10`; `/api/catalogs`; `/api/openapi.json`
- **Full text:** `/llms-full.txt` — every label in plain text for search/LLM consumption
- **No sitemap apparent** (or not checked)
- **No curated collections** page at `/collections` (returned 404); collections implied by aisle grouping
- **Role-based URLs:** `/build?as=student&hosting=cf-workers&database=neon&auth=clerk&cache=upstash-redis` — shareable but role-tailored
- **No Pagefind static index** apparent — search appears to be API-driven
- **No deprecated URL redirect layer** — simpler URL structure; old FreeStack compat (`?catalog=`) still works but not legacy `/catalogs/`
- **Startup guide** at `/guides/startup` — content page for SEO
- **Fewer pages:** ~21 aisles vs 11 categories + subcategories; fewer unique pages for search engines

**SEO Comparison:**
| Aspect | thefreestack.com | freestack.kuyacarlo.dev |
|---|---|---|
| **Static indexing** | Pagefind at deploy (guaranteed) | Inferred Astro ISR (not confirmed) |
| **Shareable URLs** | `/compare?ids=...` + `/build?as=...` | `/build?as=student&...` |
| **Sitemap** | `/sitemap.xml` | Not apparent |
| **Machine-readable** | `/llms.txt`, `/llms-full.txt` | `/llms-full.txt` (same) |
| **Curated collections** | 13 dedicated pages | Implied by aisles; no dedicated collection pages |
| **SEO content** | Directory-only (no blog) | `/guides/startup` + aisle pages |
| **URL structure** | `/<aisle>/<tool>`, `/compare?ids=...` | `/<aisle>/<tool>`, `/build?as=...` |
| **Page count** | 8,463+ tool pages + categories | 1,231 tool pages + aisles + guides |
| **Search mechanism** | Pagefind static index | API-driven (`/api/entries?q=`) |

---

## 4. Agent & MCP Integration

### thefreestack.com
- **MCP server:** Remote at `<SITE_URL>/mcp` on same Worker, read-only, public
  - Tools: `search_tools`, `compare`, `suggest_stack`, `claim_order`
  - Streamable HTTP, no sessions, no SSE
  - `initialize` handshake + per-request metadata
  - Returns structured fields only for imported entries (no free text) → avoids prompt injection
- **Agent skill:** `skills/pick-free-stack/SKILL.md` — installed via `npx skills add` or plugin marketplace
  - Instructs agent to check freestack before reaching for paid tools
  - States limits and catches it found
  - Address filled in at build time from `SITE_URL`
- **Plugin integration:** `.claude-plugin/marketplace.json` + `plugins/freestack/`
  - Regenerated from `SITE_URL` via `pnpm plugin:build`
  - `--check` fails on drift; rerun and commit when `SITE_URL` changes
- **API endpoints:** `/api/entries` with `?catalog=` alias for backward compatibility
  - `?catalog=saas|apis|llm-ai` accepts old catalog alias
- **Evidence-driven agent PRs:** Contract in `docs/AGENT-PRS.md`
  - Must carry `<!-- freestack:agent-pr -->` marker or `agent-submitted` label
  - Evidence section with checked URL and date mandatory
  - Must stay inside `data/tools/**`
  - Cannot set `verified_*` itself
  - Gate runs from base ref → PR code can't weaken it
  - Maintainer merge = signoff → `agent-signoff` stamps `verified_at`/`verified_by`/`verified_with`
- **MCP read-only:** Intentionally no write capabilities from agents

### freestack.kuyacarlo.dev
- **MCP server:** At `/mcp` — read-only, no login
  - Tools: `search_tools`, `compare`, `suggest_stack`, `claim_order`
  - Same tool set as thefreestack.com
  - Address configured for the server; user doesn't need to know it
- **Agent skill:** At `/skills/pick-free-stack/SKILL.md`
  - Address filled in at build time from `SITE_URL`
  - Same content as thefreestack.com skill but deployed to personal domain
  - Installable via `npx skills add https://github.com/freestackhq/freestack` (points to original repo)
- **API endpoints:**
  - `/api/entries?q=postgres&limit=10` (JSON) — same structure
  - `/llms-full.txt` — every label in plain text
  - `/api/catalogs` — aisle list with counts
- **No plugin marketplace integration** apparent (personal site, not distributed)
- **No agent PR gate** — single maintainer; no community PR contract
- **No `?catalog=` backward compat** needed — simpler API surface
- **Skill usage guidance:** "Before adding a paid service, or when picking infrastructure, ask freestack first. Work out the situation from context: building to sell means `indie` or `startup`; a class or capstone means `student` or `school`. Prefer tools whose label is checked and that fit the situation."

**Agent/MCP Comparison:**
| Aspect | thefreestack.com | freestack.kuyacarlo.dev |
|---|---|---|
| **MCP deployment** | Remote on Cloudflare Worker | At `/mcp` on same domain |
| **MCP tools** | `search_tools`, `compare`, `suggest_stack`, `claim_order` | Same 4 tools |
| **MCP access** | Public, read-only | Public, read-only |
| **Agent skill** | `npx skills add` + plugin marketplace | At skill path + GitHub repo install |
| **Skill address** | Filled at build time from `SITE_URL` | Filled at build time from `SITE_URL` |
| **Plugin integration** | `.claude-plugin/marketplace.json` + `plugins/freestack/` | Not apparent |
| **API backward compat** | `?catalog=saas|apis|llm-ali` | No (simpler surface) |
| **Evidence contract** | Enforced via GitHub workflow gates | N/A (personal use) |
| **Situation awareness** | `situation?` parameter in `search_tools` | Role-based UI (`Student/Indie/Startup`) + guidance in skill |
| **MCP for agents** | "Connect Claude Desktop, Cursor, Claude Code" | "Set it up" / use as HTTP API |

---

## 5. Product Experience

### thefreestack.com
- **Homepage:** "Explore Free Directory" — 8,463 resources filterable by card rule, pricing model, verification status, category
- **11 top-level categories:** AI Models, MCP, APIs, Frontend & Design Tools, Cloud & Hosting, Databases & Backend, Developer Tools, Learning & Study Materials, Student Benefits, Security & Networking, Productivity & Collaboration
- **Subcategories:** e.g., MCP has 14 subcategories; AI Models has subcategories for Text & Reasoning, Vision, etc.
- **Collections:** 13 curated collections targeting constraints (no-credit-card, no-API-key, CORS-enabled, student without .edu, etc.)
- **Offer pages:** `/offer/supabase-free-plan` — Free tier summary, key limits, restrictions, common questions, related alternatives, official evidence & sources
- **Label UI:** Shelf label with big number (headline metric), 5-step scale, fine print (other limits), bottom line (who/card/catch), status strip, "+ Compare" toggle
- **6 label states:** Not checked (muted), Checked (navy/yellow check), Overdue (orange), Change waiting (light gray with wrench), Vendor changed (navy + yellow wrench), Unverified (gray "?")
- **Compare:** `/compare?ids=neon,turso` — shareable URL with selected tools
- **Build a stack:** `/builder` — tool selection flow with conflict detection
- **Check my stack:** `/check` — paste tools you use
- **No-account principle:** Zero registration required; bookmarks private in browser
- **Search:** Pagefind static index — Ctrl/K to focus, type to filter

### freestack.kuyacarlo.dev
- **Homepage:** "Pick a stack and start building." — Role selector (Student with school email / Student / Indie builder / Startup)
- **Ready-made stack:** Pre-built combos checked recently (e.g., "Hosting checked 33 days ago", "Database checked 24 days ago")
- **4 of 203 labels checked** against vendor's page in last 90 days (homepage metric)
- **Aisle pages:** 21 aisles across 4 groups, each with labels showing big number + limits + catch + who/card
- **Role-based filtering:** Student path has "4 parts, 4 checked"; "No school email needed. Everything here is open to anyone."
- **Label UI:** Similar shelf label format but with role context; bottom line covers who/card/catch; date shown when checked
- **Build a stack:** `/build` — pick parts and see what clashes; "Swap parts in Build a stack"
- **Check my stack:** `/check` — paste the tools you use
- **Startup guide:** `/guides/startup` — zero-cost stack for a new company
- **Student perks:** Integrated into role flow; student programs, cloud credits, learning programs
- **Search:** Type a tool, catch or aisle; Esc to focus; appears to be API-driven rather than Pagefind static index
- **Copy stack:** Markdown output for README/Notion/group chat
- **No-account principle:** "Zero account required" (same as original)

**Product Comparison:**
| Aspect | thefreestack.com | freestack.kuyacarlo.dev |
|---|---|---|
| **Entry point** | "Explore Free Directory" — browse 8,463 resources | "Pick a stack and start building" — role-tailored |
| **Role awareness** | Separate `/students` collection | Built into UI (4 parts); student perks integrated |
| **Ready-made stacks** | Not explicit — compare or build your own | Explicit ready-made combos on homepage |
| **Label states** | 6-state machine with full UI | 2-state (checked/not checked) + overdue flag |
| **Compare feature** | `/compare?ids=...` — shareable URL | Implicit via ready-made stacks + `/build` |
| **Build flow** | `/builder` — tool selection + conflict detection | `/build` — pick parts + see clashes + swap |
| **Search** | Pagefind static index + Ctrl/K | API-driven + type-to-filter |
| **Student focus** | Separate collection `/collections/student-no-edu` | Integrated role flow + student programs collection |
| **Copy stack** | Not prominent | Prominent Markdown copy for README/Notion |
| **No-account** | Zero sign-in, browser-local bookmarks | Zero sign-in, same principle |
| **Scale** | 8,463 tools, 11 categories | 1,231 tools, 21 aisles, 4 role paths |

---

## 6. Operations & Maintenance

### thefreestack.com
- **CI/CD pipeline** (`.github/workflows/`):
  - `ci.yml`: push/PR → typecheck, Prettier, actionlint, unit (Vitest + schema), data freshness, build, e2e
  - `deploy.yml`: CI green on default; daily 04:41 UTC dispatch; hand-dispatched; rebuild, snapshot/plugin check, `pnpm deploy:cf`, smoke-test `/api/health`
  - `preview.yml`: PRs → `wrangler versions upload --preview-alias pr-<n>`; no traffic moves
  - `label-check.yml`, `add-tool.yml`: issue forms → trust loop data commits also regenerate snapshot + dispatch `deploy.yml`
  - `pricing-scan.yml`, `link-check.yml`: weekly → open one PR each with state and snapshot
  - Dependabot: weekly → npm and Actions
- **Secrets:** `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit), `CLOUDFLARE_ACCOUNT_ID`; variables `SITE_URL` (and optionally `PUBLIC_GITHUB_REPO`, `PUBLIC_CF_ANALYTICS_TOKEN`)
- **Budget:** Acknowledged "175k tokens per subagent run" as ceiling; no hard enforcement
- **No canary deploys:** Deploy all-or-nothing from CI green
- **Single point of failure:** Maintainer + contributors; burnout risk on trust-loop workflows
- **Import list maintenance:** Manual vetting of awesome list licenses; new lists require `node scripts/import-lists.mjs` + review
- **Schema validation:** CI rejects bad data via `schema/tool.schema.json` on every `data/tools/*.yaml`
- **Data freshness:** Snapshot timestamp checked; staleness gate fails if `verified_at` > 90 days
- **Deploy pipeline:** Daily dispatches + hand-dispatched; only runs when CI green

### freestack.kuyacarlo.dev
- **No CI/CD infrastructure apparent** (personal site, not org repo)
- **No schema validation** visible — data appears hand-maintained or script-generated
- **No automated trust loop** — labels checked manually by maintainer
- **No weekly scans** apparent for pricing/link checks
- **No secrets** needed (personal domain, single maintainer)
- **No budget concerns** at personal scale
- **No canary deploys** — single production instance
- **No maintainer capacity risk** beyond one person (but also no community contributions)
- **Import sources:** Mix of "catalog" (from original FreeStack data) and "imported" from awesome lists
- **No schema enforcement** — data appears in consistent shape but no CI gate
- **No staleness gate** — overdue labels flagged manually ("Due for a recheck")
- **Deploy:** Likely hand-dispatched or automated from personal repo; no CI workflows visible

**Ops Comparison:**
| Aspect | thefreestack.com | freestack.kuyacarlo.dev |
|---|---|---|
| **CI/CD** | Full GitHub Actions pipeline | None apparent |
| **Schema validation** | CI gated per PR | None apparent |
| **Trust loop** | GitHub issue forms → workflows → PRs | Manual maintainer checks |
| **Weekly scans** | pricing-scan.yml + link-check.yml | None apparent |
| **Staleness gate** | CI fails at 90 days | Manual "Due for a recheck" flags |
| **Secrets** | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | None needed |
| **Budget** | Acknowledged 175k token ceiling | N/A (personal scale) |
| **Deploy** | CI green → daily 04:41 UTC + hand | Unknown (personal deployment) |
| **Import maintenance** | Manual license vetting + script | Mixed origins (catalog + awesome lists) |
| **Contribution path** | GitHub PRs with strict gates | No apparent contribution path |
| **Backup/recovery** | Git repo history + CI artifacts | Unknown |

---

## 7. Key Differences at a Glance

| Dimension | thefreestack.com | freestack.kuyacarlo.dev |
|---|---|---|
| **Catalog size** | 8,463 tools | 1,231 tools (14.5%) |
| **Data provenance** | 204 curated YAMLs + license-checked imports | Mix of catalog data + imported awesome lists |
| **Verification** | Community-driven via GitHub workflows | Maintainer-checked only (~203/1231 checked) |
| **Trust automation** | Full CI pipeline: staleness gate, weekly scans, schema validation | Manual overdue flags only |
| **Collections** | 13 curated collections (constraint-targeted) | 4 role paths + student programs collection |
| **Label states** | 6 states with full machine | 2 states + overdue notice |
| **Search** | Pagefind static index at deploy | API-driven runtime search |
| **MCP server** | Remote on Cloudflare Worker | At `/mcp` on personal domain |
| **Agent skill** | Plugin marketplace + `npx skills add` | At skill path + GitHub repo install |
| **Role awareness** | Separate student collection | Built into UI (4 role paths) |
| **Shareable URLs** | `/compare?ids=...` + `/builder` | `/build?as=...` + ready-made stacks |
| **SEO coverage** | 8,463+ pages + categories + collections | ~1,231 pages + aisles + startup guide |
| **CI/CD** | Full GitHub Actions pipeline | None apparent |
| **Contribution** | Community PRs with strict gates | No apparent contribution path |
| **Primary goal** | Broad free-tier directory for all developers | Personal builder stack for students/indies/startups |
| **Scale** | Project-scale (community-maintained) | Personal-scale (single maintainer) |

---

## 8. Which One Where?

### Use thefreestack.com when:
- You need **broad coverage** of 8,463+ free developer tools across all stack categories
- You want **community-verified data** with CI-gated schema validation and staleness gates
- You need **13 curated collections** targeting specific constraints (no-card, no-API-key, CORS, student without .edu, etc.)
- You're building **coding agents** that need the MCP server, agent skill, or evidence-driven PR integration
- You need **search** that works via static Pagefind index (no server cost)
- You want **guaranteed data freshness** via automated 90-day staleness gates and weekly pricing scans
- You need **backward API compatibility** (`?catalog=saas|apis|llm-ai`)
- You're a **maintainer or contributor** wanting to add/fix tools via GitHub PRs

### Use freestack.kuyacarlo.dev when:
- You're a **student or indie builder** wanting a role-tailored starting stack (Student/Indie/Startup paths)
- You want **ready-made stack combos** pre-checked by a maintainer (Hosting + Database + Sign-in + Cache)
- You want **Markdown copy** of your stack for READMEs, Notion, or group chat
- You want a **simpler API surface** (`/api/entries?q=`) without backward-compat clutter
- You want **student perks integrated** into the role flow (student programs, cloud credits, learning)
- You're building **personal projects** and don't need 8,463 tools — just 1,231 curated ones
- You want a **startup guide** (`/guides/startup`) for zero-cost company formation
- You're an **agent** wanting to check freestack labels before reaching for paid services (same skill, different deployment)

---

## 9. Recommendations for freestack.kuyacarlo.dev

If the goal is to bring the personal site closer to the project's standards:

1. **Add schema validation** — even a simple JSON schema check on tool data before publishing would improve data reliability
2. **Implement automated staleness tracking** — add `verified_at` dates and a 90-day overdue flag (matching the project's CI gate)
3. **Add weekly pricing/link scan** — similar to `pricing-scan.yml`/`link-check.yml` but run locally or via cron
4. **Extend label states** — add "Vendor changed" and "Change waiting" states for when pricing pages update
5. **Add collection pages** — replicate some of the 13 curated collections as dedicated pages (no-card, student without .edu, etc.)
6. **Add sitemap** — generate `/sitemap.xml` for better search engine coverage
7. **Formalize the contribution path** — even for a personal site, add a `CONTRIBUTING.md` so others can fork and send PRs
8. **Add agent skill update mechanism** — automate the `pnpm plugin:build` rerun when `SITE_URL` changes, matching the project's drift-prevention workflow

---

## 10. Recommendations for thefreestack.com

If the goal is to improve the project based on the personal site's innovations:

1. **Add role-based building** — inspired by freestack.kuyacarlo.dev's 4-part student/indie/startup flow, consider adding role-aware filtering to the compare/builder pages
2. **Add ready-made stack combos** — a "Build a stack" preselection feature similar to the homepage's ready-made combos
3. **Add Markdown stack copy** — a `/copy-stack` or similar feature for easy sharing to READMEs/Notion
4. **Experiment with API-driven search** — the personal site's `/api/entries?q=` approach could complement or replace Pagefind for certain use cases
5. **Add student-perk filtering** — the personal site's integrated student role could inspire a more prominent student benefits section
6. **Consider automated label updating** — the personal site's maintainer-checked model, if scaled, could inform a more efficient trust loop (e.g., batch checking, automated rechecks)

---
*Comparison based on: thefreestack.com (full catalog, CI pipeline, community trust loop) and freestack.kuyacarlo.dev (personal role-tailored instance, 1,231 tools, maintainer-checked labels). Both run on Astro 7 + Cloudflare Workers. Assessment date: 2026-12-18.*