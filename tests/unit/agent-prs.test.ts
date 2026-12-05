import { describe, expect, it } from "vitest";

import { AGENT_MARKER, creditWith, isAgentPr } from "../../scripts/trust/agent.mjs";
import { approvers, stampTool, toolFile as signoffToolFile } from "../../scripts/trust/agent-signoff.mjs";
import {
  evidenceProblems,
  scopeProblems,
  toolFile as gateToolFile,
  toolFileProblems,
} from "../../scripts/trust/agent-pr-gate.mjs";

const VALID_TOOL = `id: demo
name: Demo
kind: Demo tool
url: https://demo.test
aisle: databases
metric: 10
limits: []
who: [anyone]
region: null
sell: unknown
card: unknown
catches: []
use_if: []
skip_if: []
pricing_url: https://demo.test/pricing
verified_at: null
verified_by: null
source: submitted
`;

describe("isAgentPr", () => {
  it("detects the label or the marker", () => {
    expect(isAgentPr({ labels: [{ name: "agent-submitted" }], body: "" })).toBe(true);
    expect(isAgentPr({ labels: [], body: `hi ${AGENT_MARKER}` })).toBe(true);
    expect(isAgentPr({ labels: [{ name: "bug" }], body: "fix" })).toBe(false);
    expect(isAgentPr({})).toBe(false);
  });
});

describe("creditWith", () => {
  it("credits author and approvers, minus the merger, deduped", () => {
    expect(creditWith({ author: "devin-bot", approvers: ["mod-a", "devin-bot", "mod-b"], merger: "kaoru" })).toEqual([
      "devin-bot",
      "mod-a",
      "mod-b",
    ]);
    expect(creditWith({ author: "kaoru", approvers: ["kaoru"], merger: "kaoru" })).toEqual([]);
    expect(creditWith({ author: null, approvers: [], merger: "kaoru" })).toEqual([]);
  });
});

describe("approvers", () => {
  it("keeps only APPROVED reviewers", () => {
    const reviews: { state: string; user: { login: string } }[] = [
      { state: "APPROVED", user: { login: "mod-a" } },
      { state: "COMMENTED", user: { login: "mod-b" } },
      { state: "APPROVED", user: { login: "mod-c" } },
      { state: "CHANGES_REQUESTED", user: { login: "mod-d" } },
    ];
    expect(approvers(reviews)).toEqual(["mod-a", "mod-c"]);
  });
});

describe("stampTool", () => {
  it("stamps verified_at/by and appends verified_with after verified_by", () => {
    const out = stampTool(VALID_TOOL, { today: "2026-12-05", merger: "kaoru", with: ["devin", "mod-a"] });
    expect(out).toContain('verified_at: "2026-12-05"');
    expect(out).toContain("verified_by: kaoru");
    expect(out).toContain("verified_with: [devin, mod-a]");
    expect(out.indexOf("verified_with")).toBeGreaterThan(out.indexOf("verified_by"));
  });

  it("restamps an already-verified label", () => {
    const checked = VALID_TOOL.replace("verified_at: null", 'verified_at: "2026-01-01"').replace(
      "verified_by: null",
      "verified_by: someone",
    );
    const out = stampTool(checked, { today: "2026-12-05", merger: "kaoru", with: [] });
    expect(out).toContain('verified_at: "2026-12-05"');
    expect(out).toContain("verified_by: kaoru");
    expect(out).not.toContain("verified_with");
  });

  it("drops a stale verified_with when the new credit is empty", () => {
    const credited = VALID_TOOL.replace("verified_by: null", "verified_by: someone\nverified_with: [old-bot]");
    const out = stampTool(credited, { today: "2026-12-05", merger: "kaoru", with: [] });
    expect(out).not.toContain("verified_with");
    expect(out).toContain("verified_by: kaoru");
  });
});

describe("evidenceProblems", () => {
  const good = `## Evidence\nChecked https://demo.test/pricing on 2026-12-01.\n\n${AGENT_MARKER}`;

  it("passes a complete body", () => {
    expect(evidenceProblems(good)).toEqual([]);
  });

  it("requires the marker", () => {
    expect(evidenceProblems("## Evidence\nhttps://x.test 2026-12-01")).toHaveLength(1);
  });

  it("requires an evidence section with a link and a date", () => {
    expect(evidenceProblems(`${AGENT_MARKER}\nno evidence here`)).not.toEqual([]);
    expect(evidenceProblems(`${AGENT_MARKER}\n## Evidence\nlooks fine`)).not.toEqual([]);
    expect(evidenceProblems(`${AGENT_MARKER}\n## Evidence\nhttps://x.test`)).not.toEqual([]);
  });
});

describe("toolFileProblems", () => {
  it("accepts a valid new label with verification unset", () => {
    expect(toolFileProblems({ path: "data/tools/demo.yaml", baseText: null, headText: VALID_TOOL })).toEqual([]);
  });

  it("rejects an agent setting verified_at itself", () => {
    const selfVerified = VALID_TOOL.replace("verified_at: null", 'verified_at: "2026-12-01"');
    const problems = toolFileProblems({ path: "data/tools/demo.yaml", baseText: null, headText: selfVerified });
    expect(problems.join(" ")).toContain("verified_at");
  });

  it("rejects changing verification fields on an existing label", () => {
    const base = VALID_TOOL.replace("verified_at: null", 'verified_at: "2026-01-01"').replace(
      "verified_by: null",
      "verified_by: kaoru",
    );
    const head = base.replace("verified_by: kaoru", "verified_by: agent");
    const problems = toolFileProblems({ path: "data/tools/demo.yaml", baseText: base, headText: head });
    expect(problems.join(" ")).toContain("verified_by");
  });

  it("allows edits that leave verification untouched", () => {
    const base = VALID_TOOL.replace("metric: 10", "metric: 10\n# note");
    const head = base.replace("sell: unknown", "sell: yes");
    expect(toolFileProblems({ path: "data/tools/demo.yaml", baseText: base, headText: head })).toEqual([]);
  });

  it("reports schema errors", () => {
    const bad = VALID_TOOL.replace("aisle: databases", "aisle: not-an-aisle!!");
    const problems = toolFileProblems({ path: "data/tools/demo.yaml", baseText: null, headText: bad });
    expect(problems.length).toBeGreaterThan(0);
  });
});

describe("scopeProblems", () => {
  it("passes when every file is a tool yaml", () => {
    expect(scopeProblems(["data/tools/a.yaml", "data/tools/b.yaml"])).toEqual([]);
  });

  it("rejects anything outside data/tools", () => {
    const problems = scopeProblems(["data/tools/a.yaml", "scripts/trust/agent-signoff.mjs", "docs/X.md"]);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("scripts/trust/agent-signoff.mjs");
    expect(problems[0]).toContain("docs/X.md");
  });

  it("caps the listed offenders", () => {
    const paths = Array.from({ length: 15 }, (_, i) => `src/f${i}.ts`);
    const problems = scopeProblems(paths);
    expect(problems[0]).toContain("and 5 more");
  });
});

describe("path filters", () => {
  it("both scripts only touch data/tools/*.yaml", () => {
    expect(gateToolFile("data/tools/neon.yaml")).toBe(true);
    expect(gateToolFile("data/imported/x.yaml")).toBe(false);
    expect(signoffToolFile("data/tools/neon.yaml")).toBe(true);
    expect(signoffToolFile("data/state/reviews.yaml")).toBe(false);
  });
});
