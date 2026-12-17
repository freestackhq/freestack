# User Stories

All stories follow the `As a …, I want …, so that …` format. Each story is owned by one person and linked to an issue when filed.

## Core flows

### 1. Discover free tools
**As a** developer exploring options,
**I want** to browse tools filtered by category and limits,
**so that** I can find the right free tier for my project without signing up or providing a credit card.

**Acceptance criteria:**
- The homepage shows aisles with headline metrics and tool counts.
- Filters (aisle, metric, card-required, student-only) narrow the list in real time.
- Each tool card shows the limit, card requirement, and a one-sentence answer up front.
- Search (Ctrl/K) returns matching tools with highlighted fields.

### 2. Build a $0 stack
**As a** indie builder or student,
**I want** to pick parts (tools/aisles) and see a running total of $0.00,
**so that** I can assemble a working stack that costs nothing up front.

**Acceptance criteria:**
- Situation picker (Student/Indie/Startup) sets eligibility filters.
- Parts list shows job, tool, headline limit, catch, sell/card status.
- "Copy this stack" copies a ready‑to‑prompt agent prompt.
- "Hand it to my coding agent" copies the agent prompt URL.
- Swapping parts opens `/build` with the current picks pre‑selected.

### 3. Check a tool's label
**As a** user verifying a tool's free tier,
**I want** to open a label check page that shows if the limit is still valid,
**so that** I can trust the numbers before I commit to using the tool.

**Acceptance criteria:**
- "Check a label" route (`/<aisle>/<tool>/check`) shows status (Still true / Changed / Overdue / Vendor changed / Change waiting for review).
- Answers are prefiled; "Send on GitHub" opens a prefilled issue form.
- If the label changed, the view says "A change is waiting for review" until a maintainer merges or closes its PR.
- Link too long for GitHub: show the issue body and a plain "Open a new issue" link.

## How to add a new story
1. Copy the template for the flow you’re documenting.
2. Fill in the `As a`, `I want`, `so that` lines.
3. Add Acceptance criteria as a bulleted list.
4. If the story reflects a new feature or data change, file a GitHub issue and reference it at the bottom (`Fixes #NN`).
