import { describe, expect, it } from "vitest";

import { parseProviderDoc, selectBarestack } from "../../scripts/import-barestack.mjs";
import { Seen } from "../../scripts/import-lists.mjs";

const DOC = `# Kilo Gateway

> Free API gateway routing to hosted open-source models.

---

### Quick Specs
* **Website / Signup**: https://kilo.ai
* **Base URL**: \`https://api.kilo.ai/api/gateway\`
`;

const DOC_REPO = `# 9Router Gateway

> Self-hosted AI gateway.

---

### Quick Specs
* **Repository**: https://github.com/decolua/9router
* **Base URL**: \`http://localhost:20128/v1\`
`;

const DOC_NO_URL = `# OmniRoute Gateway

> Self-hosted proxy.

---

### Quick Specs
* **Type**: Self-hosted local gateway
* **Base URL**: \`http://localhost:20128/v1\`
`;

describe("parseProviderDoc", () => {
  it("reads the H1 and prefers Website/Signup over Base URL", () => {
    expect(parseProviderDoc(DOC)).toEqual({ name: "Kilo Gateway", url: "https://kilo.ai" });
    expect(parseProviderDoc(DOC_REPO)).toEqual({
      name: "9Router Gateway",
      url: "https://github.com/decolua/9router",
    });
  });

  it("returns null url when only a localhost base URL exists", () => {
    expect(parseProviderDoc(DOC_NO_URL)).toEqual({ name: "OmniRoute Gateway", url: null });
  });
});

describe("selectBarestack", () => {
  const run = (seed: { id?: string; name?: string; urls?: string[] }[] = []) => {
    const seen = new Seen();
    for (const t of seed) seen.addTool(t);
    const raw = [parseProviderDoc(DOC), parseProviderDoc(DOC_REPO), parseProviderDoc(DOC_NO_URL)].filter(
      (d): d is { name: string; url: string | null } => d !== null,
    );
    return selectBarestack(raw, new Set(["inference"]), seen, []);
  };

  it("keeps providers with a public URL in the inference aisle", () => {
    const entries = run();
    expect(entries.map((e) => e.name)).toEqual(["9Router Gateway", "Kilo Gateway"]);
    expect(entries.every((e) => e.aisle === "inference")).toBe(true);
    expect(entries.find((e) => e.name === "9Router Gateway")?.url).toBe("https://github.com/decolua/9router");
  });

  it("dedupes against existing catalog and imported entries", () => {
    const entries = run([{ id: "kilo-code", name: "Kilo Code", urls: ["https://kilo.ai"] }]);
    expect(entries.map((e) => e.name)).toEqual(["9Router Gateway"]);
  });
});
