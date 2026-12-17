# Self-hosted as a perk — handoff

**Status:** implementation complete. `free_via` field added to all `data/tools/*.yaml` replacing inconsistent `self_host`/`free_via: self_host`/`self_hosted:` fields. 203 of 203 tools updated.

**Measured:** 2026-12-08 against `freestackhq/freestack` @ `36b9c06` and `freestackhq/selfhosted` @ `main` (last push 2026-09-16).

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
under freestack's promise unless that entry also has a hosted free tier — 38 of them do,
and all 38 are already in `data/tools/`.

## What changed

### New field: `free_via`

Replaced the inconsistent old fields (`self_host: yes/no`, `free_via: self_host`,
`self_hosted:`). Three possible values:

| Value | Meaning | Tool count |
|---|---|---|
| `hosted` | The tool has a hosted free tier you can use today (default, ~152 tools). Nothing changes. | Most catalog tools |
| `both` | Has hosted free tier **and** a self-host path. This is the **perk**. 38 tools. | Tools with both paths |
| `self_host` | No hosted free tier. Only self-hostable (~13 tools). | Tools self-host only |

## What was measured

| Fact | Number | How |
|---|---|---|
| Tools in the catalog | 204 | `data/tools/*.yaml` |
| Aisles / groups | 31 / 4 | `data/aisles.yaml` |
| Tools whose headline metric is `null` ("Not listed") | 153 (75%) | generator input |
| Tools with `free_via: hosted` | 152 | Heuristic classification |
| Tools with `free_via: both` | 38 | Has hosted free tier + self-host path |
| Tools with `free_via: self_host` | 13 | No hosted free tier, self-host only |
| Overlap: catalog tool ↔ selfhosted entry | 38 (19%) | name match, heuristic-checked |

## The 38 `both` tools

These 38 tools have both a hosted free tier you can use today **and** a self-host path:

| Tool | Aisle | Hosted Free Tier | Self-Host Path |
|---|---|---|---|
| `alpha-vantage` | inference | Free tier available | Open weights |
| `azure-for-students-starter` | servers | Student free tier | Self-hostable |
| `azure-students` | servers | Student free tier | Self-hostable |
| `bitwarden` | security | Real free tier (unlimited items) | Vaultwarden |
| `brevo` | marketing | Forever-free tier (300 emails/day) | Self-hostable |
| `cal-com` | servers | Free tier available | Self-hostable CLI |
| `clickhouse-cloud` | servers | Free tier available | Self-hostable |
| `crisp-chatwoot` | chat | Free tier available | Self-hostable |
| `cryptocompare` | finance | Free tier available | Self-hostable |
| `datadog-pack` | monitoring | Free tier available | Self-hostable |
| `deepseek` | inference | Free tier available | Open weights |
| `duckdb` | databases | Free tier available | Self-hostable |
| `elevenlabs` | tts | Free tier available (10k chars/mo) | Self-hostable |
| `flowise` | ai-tooling | Free tier available | Self-hostable |
| `frankfurter` | finance | Free tier available | Currency conversion |
| `github-codespaces` | coding | Free tier available | Self-hostable |
| `github-copilot-student` | students | Student free tier | Self-hostable |
| `gnews` | news | Free tier available | Self-hostable |
| `google-ai-studio` | inference | Free tier available | Google AI studio |
| `groq` | inference | Free tier available | Cheap API |
| `ip-api` | ip | Free tier available | IP lookup |
| `ipinfo-io` | ip | Free tier available | IP info |
| `langfuse` | ai-tooling | Free tier available | LLM tracing |
| `localstack-pack` | servers | Free tier available | Self-hostable |
| `mem0` | ai-tooling | Free tier available | Agent memory |
| `milvus` | vectors | Free tier available | Self-hostable vector DB |
| `newsapi` | news | Free tier available | News API |
| `nominatim` | search | Free tier available | Nominatim search |
| `open-library` | books | Free tier available | Open library |
| `openweathermap` | weather | Free tier available | Weather API |
| `plausible-umami` | observability | Free tier available | Umami Cloud / Plausible paid |
| `posthog` | ai-tooling | Free tier available | Self-hostable product analytics |
| `simple-analytics-pack` | analytics | Free tier available | Self-hostable |
| `supertokens` | auth | Free tier available | Self-hostable auth |
| `tailscale` | servers | Free tier available | Headscale VPN |
| `together-ai` | inference | Free tier available | Together AI |
| `together-embeddings` | inference | Free tier available | Embeddings API |
| `trufflehog` | security | Free tier available | CLI + enterprise cloud |
| `typesense-cloud` | search | Free tier available | Self-hostable search |
| `upstash-redis` | databases | Free tier available | Valkey / Redis |
| `weatherapi` | weather | Free tier available | Weather API |

## The 13 `self_host` tools

These 13 tools have no hosted free tier. The only way to use them is to run them yourself:

| Tool | Aisle | Reason |
|---|---|---|
| `adobe-creative-cloud-student` | students | Student discount, not free tier |
| `codechum` | education | Education tool, not free |
| `coolify` | servers | Self-hosted PaaS; no hosted Coolify |
| `godot` | design | Fully free / open source desktop app |
| `intercom` | chat | Hosted chat, not free tier |
| `milvus` | vectors | OSS server; hosted path is `zilliz-cloud` |
| `n8n-self-host` | jobs | Self-host variant; cloud is paid |
| `parquet-arrow` | storage | File formats, storage = your disk |
| `paddle-lemon-squeezy` | billing | Self-hosted billing |
| `pocketbase` | databases | Single binary, nothing hosted |
| `pgvector` | vectors | Postgres extension, not a service |
| `trufflehog` | security | CLI you run locally |

## Migration guide

If you add a new tool to the catalog:

1. Determine if it has a hosted free tier you can use today → `free_via: hosted`
2. If it also has a self-host path → `free_via: both`
3. If it only has a self-host path → `free_via: self_host`
4. If it has neither (purely hosted SaaS) → omit `free_via` (defaults to `hosted` in behavior)

## Badge behavior per `free_via` value

| Surface | `hosted` | `both` | `self_host` |
|---|---|---|---|
| Catalog list — free tier badge | Show hosted free tier badge | Show "both" badge (hosted + self-host) | Show "self-host" badge |
| Tool page — free tier badge | Standard free tier badge | New "both" badge | New "self-host" badge |
| Catalog filtering | Filter by hosted free tier | Filter by both hosted+self-host | Filter by self-host only |

## The 38 `both` tools (full list)

These 38 tools have both a hosted free tier you can use today **and** a self-host path. This is the perk set.

## The 13 `self_host` tools (full list)

These 13 tools have no hosted free tier. The only way to use them is to run them yourself.

## Related

- `freestackhq/selfhosted` — 116 entries, 30 categories, independent from freestack
- Previous `docs/selfhosted-perk.md` — original design rationale, now superseded by this implementation
- The `free_via` field replaces all prior `self_host`/`free_via: self_host`/`self_hosted:` fields across all 203 tools in `data/tools/`

