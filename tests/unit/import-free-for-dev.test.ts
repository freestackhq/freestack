import { describe, expect, it } from "vitest";

import { parseFreeForDev, selectFreeForDev, toYaml } from "../../scripts/import-free-for-dev.mjs";
import { Seen } from "../../scripts/import-lists.mjs";
import { slugCheck } from "../../scripts/import-itsfree.mjs";

const AISLES = new Set([
  "databases",
  "cache",
  "hosting",
  "servers",
  "auth",
  "email",
  "forms",
  "storage",
  "jobs",
  "observability",
  "search",
  "security",
  "design",
  "team",
  "inference",
  "embeddings",
  "vectors",
  "local-models",
  "coding",
  "ai-tooling",
  "weather",
  "geo",
  "finance",
  "crypto",
  "news",
  "reference",
  "campus",
  "student-programs",
  "cloud-credits",
  "learning",
  "startup-programs",
]);

// Lines copied from free-for.dev's README shape: `## Section`, then
// `  * [Name](url) - description`, with nested `    *` sub-products.
const MD = `# free-for.dev
## Table of Contents
  * [Email](#email)
  * [Web Hosting](#web-hosting)
## Email
  * [Resend](https://resend.com) - Send 3,000 emails a month.
  * [Forward Email](https://forwardemail.net) - Unlimited forwarding.
## Web Hosting
  * [Netlify](https://netlify.com) - 100 GB bandwidth.
## CMS
  * [Sanity](https://sanity.io) - Headless CMS.
## Major Cloud Providers
  * [Google Cloud Platform](https://cloud.google.com)
    * [App Engine](https://cloud.google.com/appengine) - 28 instance hours a day.
## APIs, Data, and ML
  * [IPinfo](https://ipinfo.io) - IP geolocation API.
  * [Open-Meteo](https://open-meteo.com) - Free weather API.
  * [PDFShift](https://pdfshift.io) - HTML to PDF API.
## Generative AI
  * [Groq](https://groq.com) - Fast inference.
  * [Qdrant](https://qdrant.tech) - Vector database.
`;

describe("parseFreeForDev", () => {
  it("reads section, name, url and classification text only", () => {
    const raw = parseFreeForDev(MD);
    expect(raw).toHaveLength(10);
    expect(raw.find((e) => e.name === "Resend")).toMatchObject({
      section: "Email",
      url: "https://resend.com",
      text: " - Send 3,000 emails a month.",
    });
    // TOC anchors and nested sub-products are not entries.
    expect(raw.map((e) => e.name)).not.toContain("App Engine");
    expect(raw.every((e) => !e.url.startsWith("#"))).toBe(true);
  });
});

describe("selectFreeForDev", () => {
  const run = (seed: { id?: string; name?: string; urls?: string[] }[] = []) => {
    const seen = new Seen();
    for (const t of seed) seen.addTool(t);
    return selectFreeForDev(parseFreeForDev(MD), AISLES, seen, []);
  };

  it("maps sections to aisles", () => {
    const byName = Object.fromEntries(run().map((e) => [e.name, e]));
    expect(byName.Resend.aisle).toBe("email");
    expect(byName["Forward Email"].aisle).toBe("email");
    expect(byName.Netlify.aisle).toBe("hosting");
    expect(byName["Google Cloud Platform"].aisle).toBe("hosting");
    expect(byName.IPinfo.aisle).toBe("geo");
    expect(byName["Open-Meteo"].aisle).toBe("weather");
    expect(byName.Groq.aisle).toBe("inference");
    expect(byName.Qdrant.aisle).toBe("vectors");
  });

  it("drops sections with no aisle fit", () => {
    const names = run().map((e) => e.name);
    expect(names).not.toContain("Sanity"); // CMS has no aisle yet
    expect(names).not.toContain("PDFShift"); // PDF generation has no aisle
  });

  it("dedupes against the catalog and earlier lists by name and domain", () => {
    const entries = run([{ id: "resend", name: "Resend", urls: ["https://resend.com"] }]);
    expect(entries.map((e) => e.name)).not.toContain("Resend");
    expect(() => slugCheck(entries)).not.toThrow();
  });
});

describe("toYaml", () => {
  it("records the facts-only attribution and stores no prose", () => {
    const entries = selectFreeForDev(parseFreeForDev(MD), AISLES, new Seen(), []);
    const out = toYaml(entries, "2026-12-06T00:00:00.000Z");
    expect(out).toContain("License: none");
    expect(out).toContain("only facts are imported");
    expect(out).toContain('license: "none — facts only, no license granted"');
    expect(out).not.toContain("Send 3,000 emails a month");
    expect(out).toContain('  - id: "resend"');
  });
});
