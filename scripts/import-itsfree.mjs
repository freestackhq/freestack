#!/usr/bin/env node
/**
 * Import it's free.dev (midudev/itsfree.dev) into data/imported/itsfree.yaml.
 *
 * The repo has NO license ("No license has been granted for this repository
 * yet"). Per docs/IMPORTS.md unlicensed lists are normally skipped, so this is
 * a deliberate facts-only exception: we take product names, URLs and aisle
 * assignments — facts that are not copyrightable — and none of its prose
 * (descriptions, free-tier text, tags are read for classification only and
 * never stored). If the maintainer adds a license, rerun with attribution.
 *
 * Source data is src/data/resources.ts at a pinned commit: one line per
 * resource, `{ name, url, faviconFile?, category, featured?, tags, description }`.
 *
 * Usage: node scripts/import-itsfree.mjs
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parse } from "yaml";
import {
  Seen,
  cleanName,
  cleanUrl,
  classify,
  isDenied,
  productUrl,
  readAisleIds,
  readCatalogTools,
  readDenylist,
} from "./import-lists.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = "midudev/itsfree.dev";
const COMMIT = "fb616fa80e62968b096616c40475ec954633e379";
const SOURCE = "src/data/resources.ts";

// itsfree.dev categories -> freestack aisles. First match wins; `match`/`skip`
// test name + tags (classification only, never stored). Unmatched entries drop.
const RULES = [
  // AI & machine learning
  { section: "ai", aisle: "coding", match: /coding agent|code review/i },
  { section: "ai", aisle: "ai-tooling", match: /evals|tracing|prompts|observability|monitoring/i },
  {
    section: "ai",
    aisle: "inference",
    match: /models|api|inference|llm|images|gemini|playground/i,
    skip: /notebook/i, // NotebookLM is a consumer research tool, not an API
  },
  // Data & backend
  { section: "data", aisle: "vectors", match: /vector|qdrant|embedding/i },
  {
    section: "data",
    aisle: "cache",
    match: /redis|kafka|valkey|cache|queue/i,
    skip: /postgres|sql|database/i, // multi-service clouds stay in databases
  },
  { section: "data", aisle: "databases" },
  // Hosting & deploy
  { section: "hosting", aisle: "servers", match: /cloud 66|northflank|render|deployment\.io|appish/i },
  { section: "hosting", aisle: "hosting" },
  // Auth & users
  { section: "auth", aisle: "auth" },
  // Email & forms
  { section: "email", aisle: "forms", match: /forms?|survey/i },
  { section: "email", aisle: "email" },
  // Monitoring
  { section: "observability", aisle: "observability" },
  // CI/CD & code
  { section: "ci", aisle: "coding", match: /code review|coding agent/i },
  { section: "ci", aisle: "security", match: /static analysis|vulnerabilit|dependenc/i },
  { section: "ci", aisle: "jobs" },
  // Analytics -> closest aisle is Logs and monitoring
  { section: "analytics", aisle: "observability" },
  // APIs & automation
  { section: "api", aisle: "weather", match: /weather|open-meteo/i },
  { section: "api", aisle: "geo", match: /geolocation|ipinfo|ipquery|abstract api/i },
  { section: "api", aisle: "team", match: /feature flags|flagsmith/i },
  {
    section: "api",
    aisle: "jobs",
    match: /automation|workflow|webhook|scraping|api client|openapi|proxy|retries/i,
  },
  // Design & UI
  { section: "design", aisle: "design" },
  // Security
  { section: "security", aisle: "security" },
  // Team & productivity
  { section: "collaboration", aisle: "team" },
  // Storage & media
  { section: "media", aisle: "storage" },
  // "cms" has no aisle yet (headless CMS); entries drop until one lands.
];

/** Parse `resourceCatalog` entries: name, url, category, tags. Facts only. */
export function parseItsfree(ts) {
  const out = [];
  const re = /\{ name: "((?:[^"\\]|\\.)*)", url: "((?:[^"\\]|\\.)*)"[^}]*?category: "([^"]+)"[^}]*?tags: \[([^\]]*)\]/g;
  for (const m of ts.matchAll(re)) {
    const tags = [...m[4].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((t) => t[1]);
    out.push({ section: m[3], name: m[1], url: m[2], text: tags.join(" ") });
  }
  return out;
}

/** Existing imported entries, so this list dedupes against them too. */
function readImportedEntries(dir) {
  const dirPath = join(dir, "data/imported");
  const out = [];
  if (!existsSync(dirPath)) return out;
  for (const f of readdirSync(dirPath).filter(
    (f) => f.endsWith(".yaml") && f !== "denylist.yaml" && f !== "itsfree.yaml",
  )) {
    const data = parse(readFileSync(join(dirPath, f), "utf8"));
    for (const e of data?.entries ?? []) out.push({ id: e.id, name: e.name, urls: [e.url] });
  }
  return out;
}

const q = (s) => JSON.stringify(String(s));

function toYaml(entries, fetchedAt) {
  const header = [
    `Imported from it's free.dev (https://github.com/${REPO}) at commit ${COMMIT}.`,
    "License: none. The repository grants no license (see its README); only facts are",
    "imported — product names, URLs and aisle assignments. No descriptions, free-tier",
    "text, tags or other prose are stored. If the maintainer adds a license, rerun",
    "scripts/import-itsfree.mjs with attribution per docs/IMPORTS.md.",
    "Generated by scripts/import-itsfree.mjs. Do not edit by hand; see docs/IMPORTS.md.",
  ].map((l) => `# ${l}`);
  const meta = [
    "list:",
    `  id: ${q("itsfree")}`,
    `  name: ${q("it's free.dev")}`,
    `  url: ${q(`https://github.com/${REPO}`)}`,
    `  license: ${q("none — facts only, no license granted")}`,
    `  license_url: ${q(`https://github.com/${REPO}`)}`,
    `  commit: ${q(COMMIT)}`,
    `  fetched_at: ${q(fetchedAt)}`,
  ];
  const body = entries.length
    ? [
        "entries:",
        ...entries.flatMap((e) => [
          `  - id: ${q(e.id)}`,
          `    name: ${q(e.name)}`,
          `    url: ${q(e.url)}`,
          `    aisle: ${q(e.aisle)}`,
        ]),
      ]
    : ["entries: []"];
  return [...header, ...meta, ...body].join("\n") + "\n";
}

export function selectItsfree(raw, aisleIds, seen, deny) {
  const out = [];
  for (const e of raw) {
    const aisle = classify(e, RULES, aisleIds);
    if (!aisle) continue;
    const name = cleanName(e.name);
    const listed = cleanUrl(e.url);
    if (!name || !listed) continue;
    if (seen.isDuplicate(name, listed)) continue;
    const id = seen.uniqueId(name);
    seen.addTool({ id, name, urls: [listed] });
    if (isDenied(name, listed, deny)) continue;
    out.push({ id, name, url: productUrl(listed), aisle });
  }
  return out.sort((a, b) => a.aisle.localeCompare(b.aisle) || a.id.localeCompare(b.id));
}

export function slugCheck(entries) {
  const ids = new Set();
  for (const e of entries) {
    if (ids.has(e.id)) throw new Error(`duplicate id ${e.id}`);
    ids.add(e.id);
    if (!/^[a-z0-9-]+$/.test(e.id)) throw new Error(`bad id ${e.id}`);
    if (e.id.length > 60) throw new Error(`long id ${e.id}`);
  }
}

async function main() {
  const res = await fetch(`https://raw.githubusercontent.com/${REPO}/${COMMIT}/${SOURCE}`);
  if (!res.ok) throw new Error(`${res.status} fetching ${SOURCE}`);
  const ts = await res.text();

  const aisleIds = readAisleIds(root);
  const seen = new Seen();
  for (const t of readCatalogTools(root)) seen.addTool(t);
  for (const t of readImportedEntries(root)) seen.addTool(t);
  const deny = readDenylist(root);

  const raw = parseItsfree(ts);
  const entries = selectItsfree(raw, aisleIds, seen, deny);
  slugCheck(entries);

  const fetchedAt = new Date().toISOString();
  const out = join(root, "data/imported/itsfree.yaml");
  writeFileSync(out, toYaml(entries, fetchedAt));
  const perAisle = Object.entries(Object.groupBy(entries, (e) => e.aisle))
    .map(([a, es]) => `${a} ${es.length}`)
    .join(", ");
  console.log(`itsfree: ${entries.length} of ${raw.length} parsed (${perAisle || "none"})`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
