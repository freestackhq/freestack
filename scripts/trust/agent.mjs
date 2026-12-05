/**
 * Shared bits of the agent-PR trust loop (ARCHITECTURE.md "Trust loop"):
 * how an agent-submitted PR is detected, and who gets credit when a
 * maintainer merges it. Used by agent-pr-gate.mjs and agent-signoff.mjs.
 */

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
