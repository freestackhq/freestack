#!/usr/bin/env node
/**
 * agent-signoff workflow: merging an agent PR IS the maintainer's signoff.
 * When a pull_request closes merged and the PR carried the agent marker or
 * `agent-submitted` label, this stamps every changed data/tools/<id>.yaml on
 * the default branch:
 *
 *   verified_at   = today (UTC)
 *   verified_by   = who merged it
 *   verified_with = the PR author (the agent/person who drafted it) plus
 *                   everyone who approved the PR, minus the merger
 *
 * Agents never set those fields themselves — the PR gate rejects that, so a
 * merged agent PR always means "a maintainer checked the evidence and
 * signed off, with the agent/person who drafted it". The stamp commits to
 * the default branch like the label-check flow does, regenerates the
 * snapshot, and dispatches deploy.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { creditWith, isAgentPr } from "./agent.mjs";
import { createGitHub, exitWithError, readEvent, readText } from "./github.mjs";
import { scalar, setScalar } from "./yaml.mjs";

export const toolFile = (p) => /^data\/tools\/[^/]+\.yaml$/.test(p);

function ghJson(args) {
  const r = spawnSync("gh", args, { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  if (r.stderr) process.stderr.write(r.stderr);
  if (r.status !== 0) throw new Error(`gh ${args.join(" ")} failed (exit ${r.status}): ${(r.stderr ?? "").trim()}`);
  return JSON.parse(r.stdout || "null");
}

/** Logins of everyone who approved the PR. */
export function approvers(reviews) {
  return (reviews ?? []).filter((r) => r.state === "APPROVED" && r.user?.login).map((r) => r.user.login);
}

/** Sets the three verification fields on one tool file's text. */
export function stampTool(text, { today, merger, with: credit }) {
  let out = setScalar(text, "verified_at", scalar(today));
  out = setScalar(out, "verified_by", scalar(merger));
  if (credit?.length) {
    out = setScalar(out, "verified_with", `[${credit.map(scalar).join(", ")}]`, { after: "verified_by" });
  }
  return out;
}

export function signoffComment({ pr, merger, today, stamped, with: credit }) {
  const who = credit?.length ? ` with ${credit.join(", ")}` : "";
  return [
    `Signed off by @${merger}: ${stamped.length ? stamped.map((f) => `\`${f}\``).join(", ") : "no tool files"} marked checked ${today}${who}.`,
    "",
    "The merger is the verifier (`verified_by`); the PR author and approvers are credited in `verified_with`.",
  ].join("\n");
}

async function main() {
  const event = readEvent();
  const pr = event.pull_request;
  if (event.action !== "closed" || !pr?.merged || !isAgentPr(pr)) return;

  const defaultBranch = event.repository.default_branch;
  if (pr.base?.ref !== defaultBranch) return;

  const repo = process.env.GH_REPO;
  const files = ghJson(["api", `repos/${repo}/pulls/${pr.number}/files?per_page=100`]) ?? [];
  const touched = files.map((f) => f.filename).filter(toolFile);
  if (!touched.length) return;

  const gh = createGitHub({ defaultBranch });
  gh.syncDefault();

  const today = new Date().toISOString().slice(0, 10);
  const merger = pr.merged_by?.login ?? event.sender?.login;
  if (!merger) throw new Error("could not tell who merged the PR");

  const reviews = ghJson(["api", `repos/${repo}/pulls/${pr.number}/reviews?per_page=100`]) ?? [];
  const credit = creditWith({ author: pr.user?.login, approvers: approvers(reviews), merger });

  const stamped = [];
  for (const path of touched) {
    const text = readText(path);
    if (text === null || !existsSync(path)) continue; // deleted or renamed in the PR
    const next = stampTool(text, { today, merger, with: credit });
    if (next !== text) {
      writeFileSync(path, next);
      stamped.push(path);
    }
  }
  if (stamped.length) {
    gh.commitToDefault(stamped, `chore(data): sign off agent PR #${pr.number}`);
  }
  gh.comment(pr.number, signoffComment({ pr, merger, today, stamped, with: credit }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(exitWithError);
}
