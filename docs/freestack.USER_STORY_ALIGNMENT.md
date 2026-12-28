# Alignment: User Stories vs Current Project State

**Purpose:** Map the 19 user stories from USER_STORIES.md to the current state of freestack.kuyacarlo.dev + the surpass strategy roadmap. Identify immediate wins and gaps.

**Generated:** 2026-12-18
**Audience:** Team — connects mentor guidance to concrete technical actions.

---

## Current State Mapping

| User Story | Currently Implemented | Gap | Effort to Close |
|---|---|---|---|
| **Student with .edu** (find student tools) | Student role on homepage (`/student`) pre-fills with 4 checked parts; "No school email needed. Everything here is open to anyone." | Student tools not filtered by `student_any_id`/ `student_school_email`; no collections for student perks | P0: Add `student_any_id`/`student_school_email` field filtering + student collections |
| **Student without .edu** (no-.edu alternatives) | Not present — role path says "everything open to anyone" but doesn't differentiate | No `student-no-edu` collection; no card requirement filtering for student alternatives | P0: Create `/collections/student-no-edu` + `card: no` / `card: unknown` filter in student role |
| **Indie builder (launch startup)** | Ready-made stacks on homepage (Hosting+Database+Auth+Cache) but NOT filtered for commercial-ok + no-card | Stacks include tools with `card: unknown` or `sell: yes`; no role-aware clash detection | P1: Filter ready-made stacks by `sell: no` when user indicates they might sell; add commercial-ok highlighting |
| **Indie prototype-to-production** | Overdue labels exist ("Checked 24 Jul. Due for a recheck"); catch phrases show limits | No automated staleness gate on personal site; "Vendor changed" state not implemented | P1: Add 90-day staleness gate + "Vendor changed" label state + weekly pricing-scan cron |
| **Junior developer (portfolio)** | Markdown "Copy this stack" available; tool pages show limits | No assignment/instructor mode; no assignment-tracking; tool selection not optimized for portfolio-worthiness | P2: Add "student-relevant" flag on tools; prioritize generous tiers (2GB+, 50k MAU+) in student role |
| **Career changer (structured tutorial)** | `/guides/startup` exists ("a zero-cost stack for a new company") | Not role-aware; doesn't adapt to student vs indie vs startup; no step-by-step tool assignment | P2: Make `/guides/startup` role-aware; add step-by-step tool selection with copy-stacks per step |
| **Agency prototyping clients** | Homepage ready-made stacks + shareable `/build?as=...` URLs | Stacks not filtered for agency needs (no commercial restrictions, no surprise card requirements, checked recently) | P1: Add agency/startup role path with commercial-ok + no-card + recently-checked tools; enhance shareable URL with component list + catches |
| **Startup MVP validation** | `suggest_stack` MCP tool exists; `/build` with clash detection | `suggest_stack` doesn't accept `situation?: startup`; doesn't return role-aware swaps + shareable link in one call | P1: Enhance `suggest_stack` with `situation?` parameter + role-aware problem/swap/shareable output |
| **CS course instructor** | Collections by category (databases, auth, etc.); tool limits shown | Not student-filtered; no "assigned stack" mode; no verification that all tools in stack are <30 days old | P2: Add "instructor mode" — assign a stack to a course; verify all tools <30 days; generate student-copyable markdown |
| **Hackathon participant** | Homepage role selector + ready-made stacks | No "hackathon" preset; stacks not optimized for 24-hr build + generous limits; no 1-click assembly | P1: Add "hackathon" role preset → 1-click Hosting+DB+Auth+Cache all checked <30 days + generous limits + shareable URL |

---

## Immediate Wins (P0 — First 2 Days)

| Story | Action | Effort | Impact |
|---|---|---|---|
| Student with .edu | Add `student_any_id`/`student_school_email` filtering to aisle search + `?q=student` in `/api/entries` | 2-3 days | Student role actually finds relevant tools |
| Student without .edu | Create `/collections/student-no-edu` page + card requirement filter | 2-3 days | Students without .edu discover alternatives |
| Indie builder | Filter ready-made stacks on homepage by `sell: no` when `?as=indie`; add "commercial ok" badge | 3-4 days | Indie stacks won't include tools you can't use commercially |
| Agency founder | Enhance `/build?as=startup` → ensure all 4 components: commercial-ok + no-card + checked <90 days + generous limits | 4-5 days | One-click MVP stack that won't surprise with billing |

---

## Week 1 (P0) — Align with Mentor Guidance

**Goal:** Make it easy for people with different use cases to choose a stack — the mentor's exact directive.

| User Story | Deliverable | How It Addresses the Story |
|---|---|---|
| Student with .edu | **Student role + `student_any_id` filter** | Student sees tools accepting `student_any_id`; `.edu` email no longer required for many tools |
| Student without .edu | **`/collections/student-no-edu` + `card: no` filter** | Student without .edu sees 10+ tools that don't require university verification |
| Indie builder | **Role-ready-made stacks** (homepage pre-filtered for indie) | One-click "I'm building a startup" → 4-component combo all commercial-ok + no-card + recently checked |
| Agency founder | **`/build?as=startup` with conflict + trust checks** | Shareable demo URL in minutes, not hours of research; no surprise billing |
| Junior developer | **Markdown copy + student-relevant prioritization** | Portfolio README has tools with generous free tiers + clear catches |
| CS instructor | **Student path + no-card auto-filter** | Assigned stack has 0% card-required tools; all checked recently |

**P0 Deliverable Checklist (by end of Week 1):**
- [ ] `student_any_id`/`student_school_email` field filtering in `/api/entries?q=`
- [ ] `/collections/student-no-edu` page (or equivalent role-filtered aisle view)
- [ ] Ready-made stacks on homepage filtered by role (`?as=student`, `?as=indie`, `?as=startup`)
- [ ] Card requirement prominently displayed on all labels + searchable
- [ ] Student role path pre-fills with 4+ checked student-relevant tools

---

## Week 2 (P1) — Full Use-Case Coverage

| User Story | Deliverable | Mentor Alignment |
|---|---|---|
| Indie prototype-to-production | **90-day staleness gate + "Vendor changed" labels** | Data stays fresh; user trusts the numbers |
| Agency prototyping | **`suggest_stack` with `situation?: startup`** + role-aware swaps + shareable `/build` link | One-call stack suggestion for client demos |
| Startup MVP validation | **`/build?as=startup` with all 4 components checked <30 days + generous limits** | Founder validates idea this week, not this quarter |
| Junior developer (portfolio) | **Student-relevant tool prioritization + catches in markdown copy** | Portfolio shows tools with real free tiers, not marketing claims |
| Hackathon participant | **`/build?as=hackathon`** → 1-click generous-stack + shareable URL | 2-hour build start, not 2-day research |

**P1 Deliverable Checklist (by end of Week 2):**
- [ ] 90-day staleness gate + overdue label display on every tool page
- [ ] "Vendor changed" label state + weekly pricing-scan cron (auto-flags when pricing page hash moves)
- [ ] `suggest_stack` enhanced with `situation?: {student, indie, startup}`
- [ ] Role-aware ready-made stacks + clash detection
- [ ] Hackathon role preset + 1-click generous stack

---

## Week 3 (P2) — Polish & Polish

| User Story | Deliverable | Value Add |
|---|---|---|
| CS instructor | **`/guides/startup` role-aware + assigned-stack verification** | Instructor assigns 1 stack for 20 students; 0% card-blockage |
| Career changer | **Step-by-step guided tutorial** from `/guides/startup` | Learn modern stack without paying; each step copy-pasteable |
| All stories | **Schema.org on 100% tool pages** + `/sitemap.xml` + `robots.txt` | Show up in Google/LLM searches for "free database", "no credit card API", etc. |

**P2 Deliverable Checklist (by end of Week 3):**
- [ ] Schema.org `SoftwareApplication` on every tool/offer page
- [ ] `/sitemap.xml` generated + submitted to Google/Bing
- [ ] `/robots.txt` present + `Sitemap:` directive
- [ ] `/guides/startup` role-aware (different steps for student/indie/startup)
- [ ] Instructor-assignable stack with verification

---

## The Mentor's Directive — How We Fully Satisfy It

> **"Make it easy for people with different use case to choose a stack."**

### Before (Current Personal Site)
- One-size-fits-all aisle browsing
- No role awareness — every tool shown to every person
- Card requirements hidden or guessed
- Expiry dates unknown until you sign up
- Stack assembly = manual research (hours)

### After (6-Week Plan)
| User Case | Stack Choosing Experience |
|---|---|
| **Student with .edu** | Open homepage → Student role → 4 pre-checked student tools + links to GitHub Student Pack → "Ready to build" in 30 seconds |
| **Student without .edu** | Open homepage → Student (no-.edu) path → 10+ tools with `card: no`/ `unknown` + alternative verification docs → build without .edu in 45 seconds |
| **Indie hacker** | Open homepage → Indie role → 1-click ready-made stack (Hosting+DB+Auth+Cache all commercial-ok + no-card) → shareable demo URL in 2 minutes |
| **Agency founder** | Open homepage → Startup role → `suggest_stack({situation: "startup"})` → 1-call MCP return with problems + swaps + shareable link → prototype client demo in 10 minutes |
| **Junior developer** | Open homepage → Student role → Markdown stack copy → paste into portfolio README → showcase free-stack skills job-hunting in 15 minutes |
| **CS instructor** | Use `/guides/startup` with student path → assign 1 verified stack for entire class → 0% card-blockage, all students complete assignment |
| **Hackathon participant** | Open homepage → Hackathon role → 1-click generous stack (all checked <30 days, high limits) → shareable URL for submission → spend 2 weeks coding, not researching |

### The Differentiator

> **thefreestack.com** shows *what* free tools exist.  
> **freestack.kuyacarlo.dev** (after 6 weeks) shows *which* free tools work for *you* — right now, based on who you are and what you're building.

**That is how we satisfy the mentor's guidance and surpass the original.**

---
*Alignment document generated: 2026-12-18. Connects USER_STORIES.md (19 user stories) to the SURPASS_STRATEGY.md roadmap. All gaps close within the 6-week P0-P2 timeline.*