# User Journeys (top 3)

Each journey lists the minimal steps a typical user takes to complete a goal. Steps are kept to 3–5 so they’re scannable and actionable.

## 1. Discover a free database

1. **Landing page** – Open freestack.dev (or the custom domain).  
2. **Select situation** – Use the "I'm building as" picker (Student/Indie/Startup).  
3. **Open Databases aisle** – Click the "Databases" aisle card.  
4. **Filter by metric** – The headline shows "free storage"; if needed, use the unit filter to show only GB‑tracked tools.  
5. **Spot a candidate** – Look at the tool card: limit (e.g., "1 GB storage"), card required (yes/no), and the one‑sentence answer at the top.  
6. **Open tool page** – Click the tool name to go to `/databases/<tool>` and view the full label.

## 2. Build a $0 stack for a side project

1. **Open Build a stack** – Click "Swap parts in Build a stack" from the homepage, or go directly to `/build`.  
2. **Choose a situation** – The picker defaults to the user's saved selection or "Student".  
3. **Pick the first part** – Click an aisle chip (e.g., Hosting, Databases, Auth). The parts list updates and the total stays $0.00.  
4. **Continue adding parts** – Repeat step 3 for 2–4 more aisles. Each addition keeps the total at $0.00 as long as the combined caps are within free tiers.  
5. **Review the stack** – The parts list shows each tool's catch, card requirement, and sell status. The footer shows "Total per month $0.00".  
6. **Copy or share** – Click "Copy this stack" to copy an agent prompt, or "Hand it to my coding agent" to copy the agent URL. Optionally share the saved URL (choices are in the URL, so a shared link works without JavaScript).

## 3. Check a tool's label and trust the limits

1. **Find the tool** – Search or browse to the tool's aisle/page (e.g., Neon under Databases).  
2. **Open label check** – Click "Check a label" or go directly to `/databases/neon/check`.  
3. **Read the status** – The page shows one of: Still true (checked <90 days), Changed (vendor page shifted), Overdue ( >90 days since last check), Vendor page changed (date stamped), or Change waiting for review (maintainer PR open).  
4. **Review the answers** – The form prefill includes the tool id, aisle, metric, and the last checked date. If anything was changed since the last run, a banner says "A change is waiting for review".  
5. **Send feedback (optional)** – Click "Send on GitHub" to open a prefilled issue form, or copy the issue body if the link is too long for GitHub.  
6. **Act on the result** – If Still true, proceed with confidence. If Changed or Overdue, recheck the vendor's pricing page or add the tool to your personal recheck list.
