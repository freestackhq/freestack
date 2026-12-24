# Self-hosted as a perk — handoff

**Status:** design settled, nothing implemented. No file under `data/` or `src/` has changed.
**Measured:** 2026-12-07/08 against `freestackhq/freestack` @ `57153fb` and `freestackhq/selfhosted` @ `main` (last push 2026-09-16).

Read `CLAUDE.md`, `DESIGN.md` and `ARCHITECTURE.md` first. This doc only covers the
self-hosted question; it does not restate those.

## The rule

**Self-hosting is a perk only when a hosted free tier exists that you can use today.**

If running it yourself is the only way to get it free, it is not a free tier. It is work,
and presenting it as free — $0, claimable, part of a stack — breaks the one promise the
site makes. Self-hosting therefore never becomes a section, a category set or a second
catalog. It becomes one enum on the existing schema plus a badge on the tools where
both paths exist.

`freestackhq/selfhosted` (116 entries, 30 categories) is **the other side of this line**,
not a perk. Its audience has already decided to run servers. Nothing in it is published
under freestack's promise unless that entry also has a hosted free tier — 8 of them do,
and all 8 are already in `data/tools/`.

## What was measured

| Fact | Number | How |
|---|---|---|
| Tools in the catalog | 204 | `data/tools/*.yaml` |
| Aisles / groups | 31 / 4 | `data/aisles.yaml` |
| Tools whose headline metric is `null` ("Not listed") | 153 (75%) | generator input |
| Tools with an `api.self_host` value | 18 | all prose, API block only |
| Entries in `freestackhq/selfhosted` | 116, across 30 files | heading count |
| Overlap: catalog tool ↔ selfhosted entry | **10 (5%)** | name match, hand-checked |

**The 10 that have both paths** — these are the `both` set and the only badge candidates:

`plausible-umami`, `posthog`, `n8n-self-host`, `cal-com`, `coolify`,
`meilisearch-cloud`, `typesense-cloud`, `tailscale` (Headscale),
`bitwarden` (Vaultwarden), `upstash-redis` (Valkey).

Note `coolify` and `n8n-self-host` are in that list by name only: neither has a hosted
free tier, so they belong to the `self_host` set below. That leaves **8** real `both`.

**Tools whose only free path is self-hosting** (~15) — the visible bug:

| Entry | Aisle | Why |
|---|---|---|
| `coolify` | servers | self-hosted PaaS; there is no hosted Coolify |
| `n8n-self-host` | jobs | the self-host variant; cloud is paid |
| `pocketbase` | databases | single binary, nothing hosted |
| `pgvector` | vectors | a Postgres extension, not a service |
| `duckdb` | databases | local library |
| `milvus` | vectors | OSS server; the hosted path is `zilliz-cloud` |
| `ollama`, `llama-cpp`, `lm-studio` | local-models | run on your machine by definition |
| `gitleaks`, `trufflehog` | security | CLIs you run locally |
| `parquet-arrow` | storage | a file format |
| `godot`, `vercel-ai-sdk`, `htmx-go-python-ssr` | design / ai-tooling / hosting | not services at all — desktop app, library, architecture pattern |

`coolify` and `n8n-self-host` are the visible symptom: both carry a verified date and sit
in an aisle next to Neon's 0.5 GB, while their `metric` is `null` and the only way to use
them is to run them.

The root cause: **`cost: free` means two different things** — "the vendor gives you a free
tier" and "the software is free to run" — and the schema cannot tell them apart.

## Decision (proposed — two calls still open, see below)

Add one field:

```yaml
free_via: hosted | both | self_host
```

- **`hosted`** — default, ~186 tools. Nothing changes.
- **`both`** — hosted free tier *and* a self-host path. **This is the perk.** The 8 above.
- **`self_host`** — no hosted free tier. The ~15 above.

Behaviour per value:

| Surface | `hosted` | `both` | `self_host` |
|---|---|---|---|
| Label | unchanged | fact line **"Run it yourself"** | headline says **"No hosted free tier"**, not "Not listed" |
| Tool page | unchanged | deploy + memory + note block | says plainly that using it means running it |
| Presets / stack builder | unchanged | unchanged | excluded |
| `suggested` | allowed | allowed | never |
| MCP `suggest_stack` | unchanged | unchanged | excluded unless asked |
| Staleness gate | unchanged | unchanged | not applicable |
| Pricing scan | unchanged | unchanged | skip — there is no pricing page |

The `both` tools also get a small block, filled from `freestackhq/selfhosted`:

```yaml
self_hosted:
  url: https://github.com/plausible/analytics
  deploy: docker (compose)
  memory_mb: 512
  note: needs ClickHouse + Postgres
```

`note` keeps the contributor's qualifier verbatim. This is where the earlier "big number"
idea dies: a perk is a fact line, not a headline. No new headline metric, no aisle
semantics, no second snapshot.

`api.self_host` stays as it is. It answers a different question, it only exists where the
tool already has an `api` block, and its values are prose (`"yes (it's a library)"`), so it
cannot back the badge.

## Rejected, and why

1. **A `/selfhosted` section with 30 categories.** Only 10 of 116 entries have a catalog
   counterpart; the other 106 are homelab software (Jellyfin, Sonarr, Home Assistant,
   Immich, Pi-hole) with no free-SaaS entry to sit next to. The section would be 90% empty
   cross-references.
2. **Publishing `freestackhq/selfhosted` as a site now.** Separate audience, separate
   product. Revisit as its own domain later (its ROADMAP Phase 2), not as part of freestack.
3. **A per-category field registry with subcategories** (`fields.yaml`, `parent:`,
   typed `deploy`/`auth`/`state`). Correct for a catalog about *running* software, which is
   the other repo's job. Unnecessary here.
4. **RAM as the label's headline number.** Killed by the perk framing — and the source data
   is a stack, not a process (`"~2GB+ — requires PostgreSQL, Redis, ClickHouse, Kafka"`), so
   a single number would have been a lie on exactly the entries that matter.
5. **Parsing the 116 markdown entries in the importer.** The prose→field translation is a
   judgement call per entry; living it in the importer means re-guessing on every build
   with no place to correct it.

## Open — needs the owner

1. **The ~15 `self_host` entries: drop, or keep and mark?** Dropping loses `pgvector` and
   `ollama`, which are the honest free answer to "vectors" and "local models". Marking
   keeps the answer and removes the false $0 claim. Recommendation: keep and mark.
2. **`free_via` as its own field, or fold into `cost` as a fourth value (`cost: oss`)?**
   One field is less to maintain; two fields separate "how you pay" from "is it free at
   all", which is the distinction that was missing. Recommendation: `free_via`.

## Implementation, in order

1. `schema/tool.schema.json` — add `free_via` with the enum. **Do not make it required** in
   the same change: `agent-label` gates every PR and a required field invalidates every
   open agent PR at once. Make it optional with default `hosted`, and let a unit test
   require explicit values only for the non-default cases.
2. `src/lib/fresh/types.ts` — `free_via?: "hosted" | "both" | "self_host"` and the
   `self_hosted` object.
3. `scripts/generate.mjs` — carry both through to `catalog.generated.json`; resolve the
   default. Fail the build when `free_via: self_host` has no explanation in `limits` or
   `metric_note` (the "no hosted free tier" line has to come from data, not the template).
4. One-off classification script (e.g. `scripts/classify-free-via.mjs`): default all 204 to
   `hosted`, then hand-review the 8 `both` and the ~15 `self_host`. Do not guess with a
   heuristic — the list is in this doc.
5. `src/components/fresh/Label.astro` + `Facts.astro` — the `both` fact item and the
   `self_host` headline state. `Facts.astro` is hard-wired to who/sell/card; add the item
   there rather than forking the component.
6. Stack builder and presets: `data/presets.yaml` (read in `src/lib/fresh/catalog.ts`),
   `src/lib/fresh/stack.ts` (`parseStack`, `stackSearch`), `src/pages/build.astro` — exclude
   `self_host` from presets and from the default part suggestions.
7. `src/pages/api/entries/index.ts` and `src/lib/mcp/tools.ts` (`suggest_stack`) — exclude
   `self_host` unless the caller asks for it.
8. `scripts/ops/pricing-scan.mjs` — skip `self_host` (no pricing page to hash).
   `scripts/ops/staleness-gate.mjs` only looks at `suggested: true`, so `self_host` is
   already covered once step 6 forbids suggesting one.
9. Docs: `DESIGN.md` "Label states" and `docs/SCREENS.md` "Label states (all screens)" get
   a row; `ARCHITECTURE.md` "Data" list gets `free_via`.
10. Tests — unit: the enum is exhaustive; every `self_host` tool is absent from presets and
    from `suggested`; every `both` tool has a `self_hosted` block. Playwright: one aisle
    containing a `self_host` entry, one tool page with the "Run it yourself" block.

## Verification

- `pnpm catalog:generate` produces a byte-identical snapshot for unchanged data.
- `pnpm test` and `pnpm test:e2e` green; `pnpm typecheck`.
- Spot-check the rendered `/servers/coolify` page and `/local-models/ollama`: neither may present itself as a
  claimable free tier.
- `/databases` still ranks Neon above nothing-changed; the `self_host` entries sort last and
  are not in the compare tray by default.

## Not verified / not done

- No classification has been written to disk. The 8 and ~15 lists above are from a name
  match plus manual reading of `tagline`/`use_if`; the borderline ones (`chroma`, `weaviate`,
  `flowise`, `appwrite`, `supertokens`, `infisical`) were treated as `both` because they have
  a hosted free tier — confirm each before writing.
- The selfhosted repo has **no working CI**: `ROADMAP.md` still has "Validation script + CI"
  unchecked and the last push is 82 days old. If the `self_hosted` blocks are copied from it,
  they carry unvalidated values. Copy the 8 blocks by hand, cite the source path, and link
  check them (`pnpm ops:link-check`) rather than trusting the repo wholesale.
- `data/state/pricing.yaml` and `data/state/links.yaml` already contain entries for some of
  these tools; nothing was reconciled.

## Loop closure

- `skills/freestack-catalog/SKILL.md` **is stale**: it describes `catalogs.config.mjs`,
  `Directory.astro`, `scripts/fetch-catalogs.mjs` and `/catalogs/<catalog>/...`, none of which
  exist any more (the architecture moved to aisles and the old routes 301). It should be
  rewritten or deleted in the same PR that touches catalog tooling, or it will keep sending
  agents at the wrong files.
- `docs/HANDOFF.md` is the original build handoff and is finished; this doc is separate on
  purpose.

## Appendix A — decision log

Dated so a later reader can tell what was settled from what was merely proposed.

| Date | Decision | By |
|---|---|---|
| 2026-12-07 | `/selfhosted` is not a section of freestack. Measured 10/116 overlap; the rest is homelab software with no free-SaaS counterpart. | owner |
| 2026-12-07 | RAM is not the label's headline number. `Resource` describes a stack, not a process. | owner (perk framing) |
| 2026-12-07 | No per-category field registry or subcategories here — that is the source repo's job. | owner |
| 2026-12-07 | **Self-hosting counts as a perk only when a hosted free tier exists. If self-hosting is the only path, it is practically useless as a free tier.** | owner |
| 2026-12-07 | `free_via: hosted \| both \| self_host`, badge on `both` only. | proposed |
| 2026-12-08 | Two calls left open: drop vs keep-and-mark the `self_host` entries; `free_via` vs `cost: oss`. | — |

Superseded and **not** open any more: where the section lives, markdown-import vs YAML
migration, and v1 scope (browse / filters / compare). All three existed only because a
section was on the table.

## Appendix B — why the source repo's schema needs its own work

Not needed for this feature. Recorded because it is the premise for publishing
`freestackhq/selfhosted` at all, and it exists nowhere else.

All 30 category files carry **the identical 11 fields at 100% fill** — `URL, Source,
Deploy, Image, Resource, Auth, Reverse proxy, Config, Backup, License, Maintained` — because
`scripts/validate.js` enforces `REQUIRED_TABLE_FIELDS`. Nothing varies by category, so the
set is a contract, not a choice. Four of those fields are doing several different jobs:

| Field | Evidence that it means more than one thing |
|---|---|
| `Reverse proxy` | `✓` (Jellyfin) · `IS the reverse proxy` (Caddy) · `N/A (TCP 3306; use ProxySQL)` (MariaDB) · `not applicable (game traffic is direct UDP)` (Crafty) · `not typical (expose 25/465/587/993 directly)` (mail) |
| `Backup` | `mariadb-dump / mariabackup` (MariaDB) · `stateless (config only)` (Traefik) · `repository is the backup` (Restic) |
| `Image` | `ghcr.io/…` · `N/A (no official container)` for ~30 binary-only tools |
| `Maintained` | only ever `active` or `maintenance`, with no date behind it |

Seven categories mix jobs whose fields genuinely differ, and would need splitting before
their comparison matrices can mean anything: `databases` (servers / admin), `communication`
(chat / video), `security-identity` (identity / vault), `file-sync` (sync / object storage),
`games` (servers / streaming), `networking` (reverse proxy / DNS), `monitoring` (uptime /
metrics).

The repo has no working CI: `ROADMAP.md` still has "Validation script + CI" unchecked, so
none of the above has ever been enforced.
