# User Stories — Making FreeStack Easy for Different Use Cases

**Mentor Guidance:** "Make it easy for people with different use case to choose a stack."
**Source:** Project mentor review, 2026-12-18
**Purpose:** Ground technical decisions in real user scenarios; ensure the surpass strategy serves actual people, not just features.

---

## Student Stories

### ✅ Student with .edu Email
**Problem:** Wants access to student-specific perks (JetBrains, Microsoft Learn, GitHub Pack) but tools often require .edu verification.

**User Story:**  
*"As a computer science student with a .edu email, I want to find all the developer tools and cloud credits available to me for free, so I can build course projects and portfolio pieces without paying."*  
**Success Criteria:**  
- Student role path (`/student`) pre-fills with 4+ checked labels  
- Student collections (`/collections/student-no-edu` + internal role path) surface tools accepting `student_any_id` or no card  
- "Student" filter in search + aisles  
- GitHub Student Pack links visible on relevant tool pages

### ✅ Student Without .edu Email
**Problem:** Most student offers require .edu; need alternatives that accept alternative verification (GitHub student pack, open source, self-attestation).

**User Story:**  
*"As a student without a .edu email address, I want to discover free developer tools that don't require university verification, so I can still access professional-grade tools for my coursework and projects."*  
**Success Criteria:**  
- `/collections/student-no-edu` page (or equivalent role-filtered aisle)  
- Tools tagged with `student_any_id` or `student_school_email: anyone` surface prominently  
- Card requirement clearly shown (`unknown` = may need card, `no` = no card needed)  
- Alternative verification paths documented (GitHub Student Pack, open-source eligibility)

---

## Indie Hacker Stories

### ✅ Indie Builder Launching Startup
**Problem:** Needs a functional stack (database + auth + hosting) that can ship to production, not just prototyping. Free tiers must allow commercial use and not vanish after 30 days.

**User Story:**  
*"As an indie hacker building a startup, I want to choose a free stack that includes a database, authentication, and hosting—all free forever with no credit card required—so I can launch my MVP without spending a dollar."*  
**Success Criteria:**  
- **Indie role path** on homepage pre-selects commercial-ok tools + no-card tools  
- Ready-made stack combos on homepage filtered for: commercial ok + no card + ongoing (not trial)  
- Label state "Vendor changed" alerts when a previously-free tier adds card requirement  
- "Can sell" flag visible on every label; `sell: no` tools filtered out when user indicates they might sell  
- `/build?as=indie` returns clash-free combos with student/personal/project context

### ✅ Indie Prototype-to-Production
**Problem:** Starts prototyping on free tier, needs to know when it's time to migrate or if features will be available as they grow.

**User Story:**  
*"As an indie developer, I prototyped my app on free tiers and now need to know: will my stack survive to launch, or will quotas disappear? I need to see usage limits, expiry, and upgrade paths clearly."*  
**Success Criteria:**  
- "Overdue" label state flags when last check >90 days (automated staleness gate)  
- "Vendor changed" label flags when pricing page hash moves  
- Catch phrases clearly state limitations (e.g., "Pauses after 7d idle", "Sleeps after 5m idle")  
- Scale steps show how close to aisle max (Small/Fair/Medium/Big/Biggest) with actual numbers  
- `/check` endpoint can accept a stack and return warnings about approaching limits

---

## Student & Early-Career Stories

### ✅ Junior Developer Building Portfolio
**Problem:** Wants to showcase skills with real projects but can't afford production-tier services.

**User Story:**  
*"As a junior developer, I want to build portfolio projects using only free tools, so my GitHub profile and demo reel show I can work without a budget."*  
**Success Criteria:**  
- Student role accessible without .edu email (alternative verification paths)  
- Tools with generous free tiers (2GB+, 50k MAU+, 1M requests+) surface first  
- "Catch" phrases reveal operational limits (rate limits, sleep rules, pause conditions)  
- Markdown stack copy includes attribution-friendly links for portfolio READMEs

### ✅ Career Changer Into Tech
**Problem:** Needs to learn modern stack without paying for services while switching careers.

**User Story:**  
*"As someone switching careers into tech, I want to follow a structured free stack tutorial so I can learn web development without paying $200/month for hosting and databases."*  
**Success Criteria:**  
- `/guides/startup` (or equivalent) gives a step-by-step zero-cost stack  
- Role-aware path: "I'm a student" → different starter stack than "I'm an indie hacker"  
- Each step links to a tool with a verified free tier  
- Copy-this-stack markdown output for personal documentation

---

## Startup & Agency Stories

### ✅ Agency Prototyping for Clients
**Problem:** Needs to prototype client projects quickly, demo to stakeholders, and discard or migrate without legacy tech debt.

**User Story:**  
*"As a freelance agency, I need to prototype a client's backend in an hour, demo it with a shareable URL, and either hand it off or discard it—all without invoicing the client for development environments."*  
**Success Criteria:**  
- Ready-made stack combos on homepage (1-click: Hosting + DB + Auth + Cache)  
- Shareable `/build?as=startup&hosting=...&database=...&auth=...&cache=...` URL for client demos  
- Markdown copy button for README or client-facing docs  
- All tools in combo have `card: unknown` or `card: no` (no surprise billing)  
- `suggest_stack` MCP tool returns problem/swap/shareable link in one call

### ✅ Startup MVP Validation
**Problem:** Validating a product idea needs a functional stack fast; cannot spend weeks evaluating tools.

**User Story:**  
*"As a founder, I need to validate a product idea this week with a working stack—database, auth, hosting, and cache—using only free tiers, so I can decide whether to pursue the idea or pivot."*  
**Success Criteria:**  
- `/build?as=startup` auto-selects a working combo (e.g., Cloudflare Workers + Neon + Clerk + Upstash Redis)  
- All 4 components checked within last 90 days  
- Shareable link generated instantly  
- `suggest_stack` called with `{situation: "startup", parts: {hosting, database, auth, cache}}` returns problems + swaps + shareable `/build` link in under 2 seconds  
- Each tool's catch is reviewed ("Pauses after 7d idle", "Sleeps after 5m idle") so founder knows operational constraints

---

## Research & Education Stories

### ✅ CS Course Instructor
**Problem:** Assigns students to use free tools for coursework; needs to ensure students aren't blocked by card requirements or quotas.

**User Story:**  
*"As a computer science instructor, I want to assign a free full-stack for my course so students can complete homework without hitting paywalls or needing credit cards."*  
**Success Criteria:**  
- `/students` path (or role=student) surfaces 20+ tools verified for student use  
- No-card filter automatically applied  
- Collections by category: databases, hosting, auth, each with student-relevant limits  
- Copy-stacks that students can paste into their own READMEs for assignments  
- Instructor can verify: all tools in the assigned stack have `verified_at` within 30 days

### ✅ Hackathon Participant
**Problem:** 24- or 48-hour hackathon; needs to assemble a working stack in the first 2 hours, not spend days researching free tiers.

**User Story:**  
*"As a hackathon participant, I need to build a full-stack app in 24 hours using only free services, so I spend my time coding, not searching for free tiers."*  
**Success Criteria:**  
- Homepage role selector: "I'm building a hackathon project" → pre-filtered combos  
- One-click stack: `/build?as=hackathon` returns Hosting + DB + Auth + Cache all checked recently  
- Shareable URL to submit to judges  
- All components have generous free limits (not "development tier then paid")  
- MCP `suggest_stack` returns result in <1 second (no agent latency concerns)

---

## Cross-Cutting Themes

| Theme | How We Address It |
|---|---|
| **No guesswork** | Every limit is a vendor's own figure, never an estimate. "Unknown" is explicit, not hidden. |
| **Card requirement honesty** | `card: yes` / `card: no` / `card: unknown` displayed on every label; searchable filter. |
| **Expiry/timeout visibility** | Catch phrases: "Pauses after 7d idle", "Sleeps after 5m idle", "Free projects pause after inactivity". Never hidden. |
| **Role-aware defaults** | Homepage role selector (Student/Indie/Startup) pre-filters tools; `/build?as=...` generates role-appropriate combos. |
| **Shareable links** | `/compare?ids=...`, `/build?as=...` + markdown copy → every view is a linkable, shareable artifact. |
| **Trust over time** | 90-day staleness gate + weekly pricing-scan → labels auto-flag "overdue" or "vendor changed". Data doesn't rot unseen. |
| **MCP for agents** | `suggest_stack` with `situation?` + `no_card?` + `can_sell?` → coding assistants check freestack before reaching for paid services. |
| **Contribution path** | GitHub issue forms → label-check/add-tool workflows → PRs welcome (with the strict gates the project already has). |

---

## How These Stories Map to the Surpass Strategy

| Story Category | Corresponding Strategy Pillar |
|---|---|
| Student (.edu + no .edu) | **Week 1 P0:** Import student/offer lists + student role filtering + `student_any_id` support |
| Indie hacker (launch + prototype) | **Week 2 P1:** Role-aware ready-made stacks + commercial-ok + no-card filtering + conflict detection |
| Junior/ career-changer | **Week 3 P2:** Guided `/guides/startup` + role-aware tool ordering + markdown copy for portfolios |
| Agency/ startup MVP | **Week 2 P1 + Week 3 P2:** `suggest_stack` with situation + ready-made combos + shareable URLs + conflict-aware selections |
| CS instructor/ hackathon | **All weeks:** Static pages + collection filters + quick-check labels + shareable combos in under 2 clicks |

---

## Success Metrics from User Stories

| User Story | Success Measure | Target |
|---|---|---|
| Student with .edu | "I found 5+ tools with my .edu email" | ≥5 tools with `student_any_id` visible |
| Student without .edu | "I found 3+ tools without .edu requirement" | ≥3 tools with `card: no` or `card: unknown` + student tag |
| Indie builder | "One-click stack that works for commercial use" | `/build?as=indie` returns 0 clashes, all commercial-ok, all no-card |
| Junior developer | "Stack copy pastable into portfolio README" | Markdown copy includes tool names + free limits + catches |
| Agency founder | "Shareable demo URL in under 5 minutes" | One click: role selector → combo → shareable link → copy markdown |
| Instructor | "All 20 students can complete assignment without card blockage" | 0% of assigned tools have `card: yes` as default |
| Hackathon participant | "Stack assembled in first 2 hours, not 2 days" | `/build?as=hackathon` loads in <3 seconds, all labels checked <90 days ago |

---

## The Core Principle

> **We don't show every free tool to every person. We show the right tools to the right person, based on who they are and what they're building.**

- Student with .edu → student path + 20+ verified student tools  
- Student without .edu → no-.edu collection + alternative verification tools  
- Indie hacker → indie role + commercial-ok + no-card pre-filtered combos  
- Startup founder → startup role + suggest_stack + shareable demo link  
- Junior developer → guided tutorial + markdown copy for portfolio  

The user stories are the *why* behind the *what* in our surpass strategy. Every technical decision (import pipelines, label states, MCP filters, collection pages) should answer a user story. If a feature doesn't serve at least one user story, it's deferred.

*Document generated: 2026-12-18. Aligned with mentor guidance: "make it easy for people with different use case to choose a stack."*