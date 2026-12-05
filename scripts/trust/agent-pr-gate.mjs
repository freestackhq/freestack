#!/usr/bin/env node
/**
 * agent-label workflow: the gate every agent-submitted PR passes before a
 * maintainer can merge it. Human PRs exit green immediately.
 *
 * An agent PR (the `agent-submitted` label or the AGENT_MARKER in the body)
 * that touches data/tools/*.yaml must:
 *
 * - carry the marker and an "Evidence" section in the body: the vendor page
 *   URL(s) checked and the date — the receipts a maintainer signs off on;
 * - change at least one data/tools/<id>.yaml;
 * - validate against schema/tool.schema.json;
 * - NOT set verified_at, verified_by or verified_with itself: those are
 *   stamped by agent-signoff.mjs when a maintainer merges. That is what
 *   makes a merge mean "checked and signed off", never self-verified.
 *
 * Failures are listed in one PR comment and the job exits 1.
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { parse } from "yaml";
import { AGENT_MARKER, isAgentPr } from "./agent.mjs";
import { exitWithError, readEvent } from "./github.mjs";
import { validateTool } from "../lib/validate.mjs";
import { readScalar } from "./yaml.mjs";

export const toolFile = (p) => /^data\/tools\/[^/]+\.yaml$/.test(p);
const VERIFIED_KEYS = ["verified_at", "verified_by", "verified_with"];

function gh(args, input) {
  const r = spawnSync("gh", args, { encoding: "utf8", input, maxBuffer: 16 * 1024 * 1024 });
  if (r.stderr) process.stderr.write(r.stderr);
  if (r.status !== 0) throw new Error(`gh ${args.join(" ")} failed (exit ${r.status}): ${(r.stderr ?? "").trim()}`);
  return (r.stdout ?? "").trim();
}

function gitShow(spec) {
  const r = spawnSync("git", ["show", spec], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
}

/** What the PR body is missing to count as evidence. */
export function evidenceProblems(body) {
  const problems = [];
  const text = body ?? "";
  if (!text.includes(AGENT_MARKER)) {
    problems.push(
      `The body needs the marker \`${AGENT_MARKER}\` so the signoff workflow can tell this is an agent PR.`,
    );
  }
  if (!/evidence/i.test(text)) {
    problems.push('The body needs an "Evidence" section: what you checked and where.');
  } else {
    if (!/https?:\/\/\S+/.test(text))
      problems.push("The Evidence section needs at least one https?:// link (the vendor page you checked).");
    if (!/\b\d{4}-\d{2}-\d{2}\b/.test(text))
      problems.push("The Evidence section needs the date you checked (YYYY-MM-DD).");
  }
  return problems;
}

/**
 * Problems with one changed tool file: schema errors, or the PR setting a
 * verification field itself (or changing it) instead of leaving it to the
 * signoff stamp.
 */
export function toolFileProblems({ path, baseText, headText }) {
  const problems = [];
  let tool;
  try {
    tool = parse(headText);
  } catch (e) {
    return [`${path}: not readable YAML (${e.message}).`];
  }
  if (tool && typeof tool === "object") {
    for (const err of validateTool(tool)) problems.push(`${path}: ${err}`);
  }

  for (const key of VERIFIED_KEYS) {
    const before = baseText === null ? undefined : readScalar(baseText, key);
    const after = readScalar(headText, key);
    const wasSet = baseText !== null && before !== undefined && before !== "null" && before !== "";
    if (wasSet) {
      // An already-verified label may be edited, but the verification stamp
      // itself must come from a merge, not from the PR.
      if (after !== undefined && after !== before) {
        problems.push(`${path}: do not change \`${key}\` in an agent PR — the signoff workflow restamps it on merge.`);
      }
    } else if (after !== undefined && after !== "null" && after !== "[]" && after !== "") {
      problems.push(`${path}: \`${key}\` must stay unset in an agent PR — a maintainer's merge is what verifies it.`);
    }
  }
  return problems;
}

async function main() {
  const event = readEvent();
  const pr = event.pull_request;
  if (!pr || !isAgentPr(pr)) {
    console.log("not an agent PR: nothing to check");
    return;
  }

  const problems = evidenceProblems(pr.body);

  const repo = process.env.GH_REPO;
  const files = JSON.parse(gh(["api", `repos/${repo}/pulls/${pr.number}/files?per_page=100`]) || "[]");
  const touched = (files ?? []).map((f) => f.filename).filter(toolFile);
  if (!touched.length) {
    problems.push("An agent PR must change at least one `data/tools/<id>.yaml` (new label or fix to an existing one).");
  }

  for (const path of touched) {
    const headText = readFileSync(path, "utf8");
    let baseText = gitShow(`${pr.base?.sha ?? ""}:${path}`);
    if (baseText === null) {
      // The base commit may not be fetched; try once more after fetching it.
      spawnSync("git", ["fetch", "--depth", "1", "origin", pr.base?.sha], { encoding: "utf8" });
      baseText = gitShow(`${pr.base?.sha}:${path}`);
    }
    problems.push(...toolFileProblems({ path, baseText, headText }));
  }

  if (!problems.length) {
    console.log(`agent PR #${pr.number}: gate passed`);
    return;
  }

  const body = [
    "**Agent PR gate: not ready to merge.**",
    "",
    ...problems.map((p) => `- ${p}`),
    "",
    "See `docs/AGENT-PRS.md` for the contract. Fix and push; this check reruns on every update.",
  ].join("\n");
  gh(["pr", "comment", String(pr.number), "--body", body]);
  for (const p of problems) console.log(`::error::${p}`);
  process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(exitWithError);
}
