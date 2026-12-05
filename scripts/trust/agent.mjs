/**
 * Shared bits of the agent-PR trust loop (ARCHITECTURE.md "Trust loop"):
 * how an agent-submitted PR is detected, who gets credit when a
 * maintainer merges it, and the paginated PR reads both workflows need.
 * Used by agent-pr-gate.mjs and agent-signoff.mjs.
 */
import { spawnSync } from "node:child_process";

export const AGENT_LABEL = "agent-submitted";
export const AGENT_MARKER = "<!-- freestack:agent-pr -->";

/**
 * An agent PR is one that carries the `agent-submitted` label or the HTML
 * marker in its body. The marker is what the gate requires; the label is a
 * convenience for filtering the PR list.
 */
export function isAgentPr(pr) {
  return (pr.labels ?? []).some((l) => l.name === AGENT_LABEL) || (pr.body ?? "").includes(AGENT_MARKER);
}

/**
 * Everyone credited alongside the merger: the PR author (the agent or person
 * who drafted the change) plus everyone who approved the PR, minus the
 * merger, deduped, first-seen order. Lands in `verified_with`.
 * @param {{ author?: string | null, approvers?: string[], merger?: string | null }} args
 * @returns {string[]}
 */
export function creditWith({ author, approvers = [], merger }) {
  const seen = new Set();
  const out = [];
  for (const login of [author, ...approvers]) {
    if (!login || login === merger || seen.has(login)) continue;
    seen.add(login);
    out.push(login);
  }
  return out;
}

function ghJson(args) {
  const r = spawnSync("gh", args, { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  if (r.stderr) process.stderr.write(r.stderr);
  if (r.status !== 0) throw new Error(`gh ${args.join(" ")} failed (exit ${r.status}): ${(r.stderr ?? "").trim()}`);
  return JSON.parse(r.stdout || "null");
}

/**
 * Every file a PR touches: [{ filename, status, previous_filename? }].
 * Paginates — the files endpoint caps at 100 per page and a truncated list
 * would silently skip gate checks or signoff stamps.
 */
export function prFiles(repo, number) {
  const out = [];
  for (let page = 1; ; page++) {
    const batch = ghJson(["api", `repos/${repo}/pulls/${number}/files?per_page=100&page=${page}`]) ?? [];
    out.push(...batch);
    if (batch.length < 100) return out;
  }
}

/** Logins-level review records for a PR, all pages. */
export function prReviews(repo, number) {
  const out = [];
  for (let page = 1; ; page++) {
    const batch = ghJson(["api", `repos/${repo}/pulls/${number}/reviews?per_page=100&page=${page}`]) ?? [];
    out.push(...batch);
    if (batch.length < 100) return out;
  }
}
