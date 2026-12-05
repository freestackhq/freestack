import { describe, expect, it } from "vitest";

import { parseItsfree, selectItsfree, slugCheck } from "../../scripts/import-itsfree.mjs";
import { Seen } from "../../scripts/import-lists.mjs";

const AISLES = new Set([
  "ai-tooling",
  "inference",
  "auth",
  "coding",
  "databases",
  "cache",
  "vectors",
  "hosting",
  "servers",
  "email",
  "forms",
  "observability",
  "jobs",
  "geo",
  "weather",
  "team",
  "design",
  "security",
  "storage",
]);

// Lines copied from src/data/resources.ts shape (fields used: name, url,
// faviconFile?, category, featured?, tags, description).
const TS = `const resourceCatalog = [
  { name: "Vercel", url: "https://vercel.com", category: "hosting", featured: true, tags: ["hosting", "edge"], description: { en: "x", es: "y" } },
  { name: "Render", url: "https://render.com", category: "hosting", tags: ["web services"], description: { en: "x" } },
  { name: "Supabase", url: "https://supabase.com", category: "data", tags: ["postgres"], description: { en: "x" } },
  { name: "Qdrant Cloud", url: "https://qdrant.tech", faviconFile: "qdrant.com.webp", category: "data", tags: ["vectors", "embeddings"], description: { en: "x" } },
  { name: "Upstash", url: "https://upstash.com", category: "data", tags: ["redis", "kafka"], description: { en: "x" } },
  { name: "Aiven", url: "https://aiven.io", category: "data", tags: ["postgres", "valkey", "kafka"], description: { en: "x" } },
  { name: "Groq", url: "https://groq.com", category: "ai", tags: ["inference", "api"], description: { en: "x" } },
  { name: "CodeRabbit", url: "https://coderabbit.ai", category: "ai", tags: ["code review", "ai"], description: { en: "x" } },
  { name: "NotebookLM", url: "https://notebooklm.google", category: "ai", tags: ["research", "gemini"], description: { en: "x" } },
  { name: "Formspree", url: "https://formspree.io", category: "email", tags: ["forms", "email"], description: { en: "x" } },
  { name: "Resend", url: "https://resend.com", category: "email", tags: ["transactional"], description: { en: "x" } },
  { name: "Open-Meteo", url: "https://open-meteo.com", category: "api", tags: ["weather"], description: { en: "x" } },
  { name: "IPinfo", url: "https://ipinfo.io", category: "api", tags: ["ip", "geolocation"], description: { en: "x" } },
  { name: "Flagsmith", url: "https://flagsmith.com", category: "api", tags: ["feature flags"], description: { en: "x" } },
  { name: "DummyJSON", url: "https://dummyjson.com", category: "api", tags: ["fake api", "rest"], description: { en: "x" } },
  { name: "Sanity", url: "https://sanity.io", category: "cms", tags: ["headless"], description: { en: "x" } },
]`;

describe("parseItsfree", () => {
  it("reads name, url, category and tags; keeps description out", () => {
    const raw = parseItsfree(TS);
    expect(raw).toHaveLength(16);
    const groq = raw.find((e) => e.name === "Groq");
    expect(groq).toMatchObject({ section: "ai", url: "https://groq.com", text: "inference api" });
    expect(JSON.stringify(groq)).not.toContain("description");
  });
});

describe("selectItsfree", () => {
  const run = (seed: { id?: string; name?: string; urls?: string[] }[] = []) => {
    const seen = new Seen();
    for (const t of seed) seen.addTool(t);
    return selectItsfree(parseItsfree(TS), AISLES, seen, []);
  };

  it("maps categories and mixed sections to aisles", () => {
    const byName = Object.fromEntries(run().map((e) => [e.name, e]));
    expect(byName["Vercel"].aisle).toBe("hosting");
    expect(byName["Render"].aisle).toBe("servers");
    expect(byName["Supabase"].aisle).toBe("databases");
    expect(byName["Qdrant Cloud"].aisle).toBe("vectors");
    expect(byName.Upstash.aisle).toBe("cache");
    expect(byName.Aiven.aisle).toBe("databases"); // multi-service stays in databases
    expect(byName.Groq.aisle).toBe("inference");
    expect(byName.CodeRabbit.aisle).toBe("coding");
    expect(byName.Formspree.aisle).toBe("forms");
    expect(byName.Resend.aisle).toBe("email");
    expect(byName["Open-Meteo"].aisle).toBe("weather");
    expect(byName.IPinfo.aisle).toBe("geo");
    expect(byName.Flagsmith.aisle).toBe("team");
  });

  it("drops entries with no aisle fit and consumer tools", () => {
    const names = run().map((e) => e.name);
    expect(names).not.toContain("NotebookLM"); // no inference fit
    expect(names).not.toContain("DummyJSON"); // fake API, no aisle
    expect(names).not.toContain("Sanity"); // cms has no aisle yet
  });

  it("dedupes against the catalog and earlier lists by name and domain", () => {
    const entries = run([{ id: "vercel", name: "Vercel", urls: ["https://vercel.com"] }]);
    expect(entries.map((e) => e.name)).not.toContain("Vercel");
    const slugged = entries.find((e) => e.name === "Render");
    expect(slugged?.id).toMatch(/^[a-z0-9-]+$/);
    expect(() => slugCheck(entries)).not.toThrow();
  });
});
