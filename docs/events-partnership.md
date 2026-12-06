# Events Partnership Feature

## Goal

Feature events from partner organizations to:
- Show where freestack tools are being used
- Attract new partnerships by giving orgs visibility
- Drive event attendees to claim tools and build stacks

## Overview

Events are curated listings (hackathons, conferences, workshops) that:
- Appear as a carousel on the homepage
- Cross-promote relevant tools/stacks
- Are managed via GitHub workflow (YAML files in `data/events/`)

## Data Structure

### File: `data/events/<org>-<event>.yaml`

```yaml
id: mlh-global-2025
name: MLH Global Hack Week
org: Major League Hacking
url: https://mlh.io
date_start: 2025-06-15
date_end: 2025-06-22
location: Online
category: hackathon
audience: student
featured_tools:
  - neon
  - cloudflare-workers
  - hugging-face-spaces
description_short: Global hack week with 10,000+ participants building with free tools.
description_long: Major League Hacking's annual global hack week connects students worldwide. Participants can claim cloud credits, hosting, and AI tools for their projects.
image: https://cdn.example.com/mlh-banner.jpg
order: 1
status: active
```

### Schema: `schema/event.schema.json`

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "freestack event",
  "type": "object",
  "required": ["id", "name", "org", "url", "date_start", "category", "description_short"],
  "properties": {
    "id": { "type": "string", "pattern": "^[a-z0-9-]+$" },
    "name": { "type": "string" },
    "org": { "type": "string" },
    "url": { "type": "string", "format": "uri" },
    "date_start": { "type": "string", "format": "date" },
    "date_end": { "type": ["string", "null"], "format": "date" },
    "location": { "type": "string" },
    "category": { "enum": ["hackathon", "conference", "workshop", "meetup"] },
    "audience": { "enum": ["student", "startup", "indie", "anyone"] },
    "featured_tools": { "type": "array", "items": { "type": "string" } },
    "description_short": { "type": "string", "maxLength": 120 },
    "description_long": { "type": "string" },
    "image": { "type": "string", "format": "uri" },
    "order": { "type": "integer", "minimum": 1 },
    "status": { "enum": ["active", "past", "upcoming"] }
  }
}
```

## API Endpoints

### GET `/api/events`

List all events, optionally filtered.

Query params:
- `status`: `active`, `upcoming`, `past`
- `category`: `hackathon`, `conference`, etc.
- `audience`: `student`, `startup`, etc.
- `limit`: number of results (default 20)

Response:
```json
{
  "ok": true,
  "events": [
    {
      "id": "mlh-global-2025",
      "name": "MLH Global Hack Week",
      "org": "Major League Hacking",
      "url": "https://mlh.io",
      "date_start": "2025-06-15",
      "date_end": "2025-06-22",
      "location": "Online",
      "category": "hackathon",
      "audience": "student",
      "featured_tools": ["neon", "cloudflare-workers"],
      "description_short": "Global hack week with 10,000+ participants.",
      "image": "https://cdn.example.com/mlh-banner.jpg",
      "order": 1,
      "status": "active"
    }
  ],
  "count": 1
}
```

### GET `/api/events/<id>`

Single event with full details.

Response: Same as above, includes `description_long`.

## GitHub Workflow

1. Add event YAML to `data/events/`
2. Run `pnpm catalog:generate` (commits updated snapshot)
3. Submit PR
4. Auto-deploy on merge

Pre-commit hook validates against `schema/event.schema.json`.

## UI: Homepage Carousel

Location: Below hero section, above "Or walk the aisles"

Carousel features:
- 3-4 cards visible, horizontal scroll
- Each card: image, name, org, date, short description
- "Featured tools" tags with aisle icons
- Link to event URL
- Order by `order` field, past events fade or hide

Design reference: Similar to existing label cards, adapted for event cards.

## Future Extensions

- Dedicated `/events` page with filters and search
- Event-aisle cross-links (show events on aisle pages)
- Partner dashboard for self-service event management
- Analytics: clicks, tool claims per event
