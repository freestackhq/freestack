> Imported 2026-12-20 from an Antigravity "brain" artifact dated 2026-07-19.
> Free-tier limits drift — re-verify a platform's current tier before relying
> on a number here. The "before October" framing is stale; keep the table, not
> the deadline.

# 🛠️ Exhaustive Directory of Non-Self-Hosted Cloud Tools (Free Tiers)

This reference index lists free, managed (non-self-hosted) cloud resources and tools suitable for rapidly constructing your project MVPs before October. It excludes Google Cloud (GCP), Oracle Cloud (OCI), Microsoft Azure, Cloudflare Tunnels, and Authentik.

---

## 🗄️ Database & Cache (Serverless & Managed)

| Platform | Free Tier Allocations | Best Fit Project | Core Advantage |
| :--- | :--- | :--- | :--- |
| **Neon Postgres** | 0.5 GiB storage, schema branching. | **ComplyAIgent**, **ForgeSure** | Database branching workflow maps perfectly to git branches. |
| **Turso** | 9 GB storage, 500 databases, 1B reads/mo. | **SAGE**, **Hackathon Scraper** | Edge-native SQLite. Super fast startup times, zero cold starts. |
| **Supabase** | 2 free projects, 500MB database, Auth, Storage, Edge functions. | **ComplyAIgent** | Instant REST APIs generated directly from your database schema. |
| **Upstash** | 10k Redis requests/day, 10k Kafka messages/day. | **Mage-Databricks**, **ForgeSure** | Serverless Redis/Kafka for pub-sub and caching queues. |
| **CockroachDB Serverless** | 10 GB storage, 250M Request Units/mo. | **ForgeSure API** | Multi-region serverless SQL with high durability and auto-scaling. |
| **Xata** | 15 GB storage, 750k records, built-in search engine. | **ComplyAIgent** | Relational data spreadsheet interface with integrated Elasticsearch. |
| **Astra DB** | 25 GB free storage (on Cassandra). | **Mage-Databricks** | Serverless NoSQL, excellent for heavy unstructured log sequences. |

---

## 🚀 Hosting, Compute & Serverless Runtimes

| Platform | Free Tier Allocations | Best Fit Project | Core Advantage |
| :--- | :--- | :--- | :--- |
| **Cloudflare Workers & Pages** | 100k requests/day (Workers), unlimited Pages bandwidth. | **WebForge UI**, **SAGE** | Javascript/Wasm executed directly on Cloudflare edge network nodes. |
| **Koyeb** | 1 web service instance, 512MB RAM, auto-git-deploy. | **WebForge API**, **ForgeSure** | Deploys containerized Go/Python apps directly from GitHub. |
| **Vercel** | Unlimited static hosting, 100GB bandwidth/mo, Serverless functions. | **ComplyAIgent Frontend** | Perfect hosting pipeline for Next.js 15 apps. |
| **Netlify** | 100GB bandwidth/mo, serverless functions, form capture. | **ForgeSure-Web** | Simple frontend drag-and-drop deployments. |
| **Render** | Free web services (spins down after 15m inactivity). | **Mage-Databricks API** | Simple managed container deployments for backend processes. |
| **Deno Deploy** | 100k requests/day edge Javascript/TypeScript engine. | **SAGE** | High performance edge code without cold starts. |

---

## 🔑 Authentication, Identity & RBAC

| Platform | Free Tier Allocations | Best Fit Project | Core Advantage |
| :--- | :--- | :--- | :--- |
| **Clerk** | 10,000 monthly active users (MAU), pre-built Next.js UIs. | **ComplyAIgent SaaS** | Beautiful, ready-to-use authentication screens and profile flows. |
| **Kinde** | 10,000 MAUs, feature flagging system, enterprise SSO hook. | **WebForge Commercial** | Easy tenant isolation setups and feature flags for rollouts. |
| **Logto Cloud** | 10,000 MAUs, API resource protection, tenant control. | **ComplyAIgent SaaS** | Clean open-source identity engine hosted fully on their cloud. |
| **Stytch** | Passwordless magic links, session management. | **WebForge** | Secure, friction-free login methods (perfect for browser-based IDEs). |

---

## 📡 Webhook Routers, Relays & Ingress

| Platform | Free Tier Allocations | Best Fit Project | Core Advantage |
| :--- | :--- | :--- | :--- |
| **Hookdeck** | 100,000 requests/month, error retry queues, payload filters. | **ComplyAIgent (Callbacks)** | Reliable webhook gateway. Absorbs rate spikes and retries failed calls. |
| **Svix** | 50,000 webhook messages/month. | **ComplyAIgent** | Outgoing webhooks engine; alerts your clients instantly on events. |
| **Ngrok** | 1 tunnel, 1 static domain, Basic OAuth limits. | **Local Development** | Easiest way to securely expose local app ports to the public internet. |
| **Pinggy** | Single-command SSH tunnel, no configuration. | **Local Development** | Expose ports using only your terminal: `ssh -R 80:localhost:8000 a.pinggy.io`. |

---

## 📊 Logging, Monitoring & Observability

| Platform | Free Tier Allocations | Best Fit Project | Core Advantage |
| :--- | :--- | :--- | :--- |
| **Grafana Cloud** | 3 active users, 10k metrics, 50GB logs, 50GB traces. | **Mage-Databricks** | Industry-standard observability dashboards without hosting overhead. |
| **Axiom** | 500 GB logs/mo, 30 days retention, structured queries. | **WebForge**, **Mage** | Super fast JSON log ingestion and querying tool. |
| **Logfire (Pydantic)** | 5M spans/mo free Python observability tracing. | **SAGE**, **ComplyAIgent** | Built specifically for Python. Visualizes LangGraph steps instantly. |
| **Sentry** | 5,000 crash events/mo free, detailed stack traces. | **ComplyAIgent Backend** | Finds bugs in production APIs before users report them. |
| **Better Stack** | 10 monitors, status page, email/SMS incident alerts. | **Homelab APIs** | Basic, reliable ping checkers to ensure your MVPs are online. |

---

## 📦 Object & Asset Storage

| Platform | Free Tier Allocations | Best Fit Project | Core Advantage |
| :--- | :--- | :--- | :--- |
| **Cloudflare R2** | 10 GB free storage/mo, zero egress (download) fees. | **Mage-Databricks** | Drastically cheaper than S3. Zero download charges. |
| **Uploadcare** | 3 GB free storage, 15 GB file processing/CDN traffic. | **ForgeSure** | Smart widget for handling user image uploads (receipts, logs). |
| **Pinata** | 1 GB storage, IPFS pinning service. | **ForgeSure** | Decentralized, immutable files pinning (ideal for audit logs). |
