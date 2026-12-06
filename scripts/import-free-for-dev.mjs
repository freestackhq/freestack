#!/usr/bin/env node
/**
 * Import free-for.dev (ripienaar/free-for-dev) into data/imported/free-for-dev.yaml.
 *
 * The repo has NO license (no LICENSE file, no notice in the README). Per
 * docs/IMPORTS.md unlicensed lists are normally skipped, so this is a deliberate
 * facts-only exception, the same one used for it's free.dev: we take product
 * names, URLs and aisle assignments — facts — and none of its prose. Descriptions
 * are read for classification only and never stored. The list is credited in the
 * file header, and entries are removed on request.
 *
 * Source data is README.md at a pinned commit: `## Section` headings with
 * `  * [Name](url) - description` bullets. Only top-level bullets are entries;
 * nested sub-products stay out.
 *
 * Usage: node scripts/import-free-for-dev.mjs
 *        node scripts/import-free-for-dev.mjs --latest   (resolve HEAD; update COMMIT after)
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parse } from "yaml";
import {
  Seen,
  cleanHeading,
  cleanName,
  cleanUrl,
  classify,
  isDenied,
  productUrl,
  readAisleIds,
  readCatalogTools,
  readDenylist,
} from "./import-lists.mjs";
import { slugCheck } from "./import-itsfree.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = "ripienaar/free-for-dev";
const COMMIT = "88b145d3a2cc47fca06f583f9af785c7cf48bd89";
const SOURCE = "README.md";

// free-for.dev sections -> freestack aisles. First match wins; `match` tests the
// entry's name plus its description (classification only, never stored). Sections
// with no aisle (CMS, testing, DNS-adjacent extras, and so on) drop their entries.
const RULES = [
  // Major cloud providers: the list links the vendor at top level.
  { section: "Major Cloud Providers", aisle: "storage", match: /storage|bucket|object/i },
  { section: "Major Cloud Providers", aisle: "databases", match: /database|firestore|dynamo|cosmos|sql|bigquery/i },
  { section: "Major Cloud Providers", aisle: "servers", match: /compute|kubernetes|virtual machine|\bvm\b|instance/i },
  { section: "Major Cloud Providers", aisle: "hosting" },

  // APIs, Data, and ML: split by what the entry actually is.
  { section: "APIs, Data, and ML", aisle: "weather", match: /weather|climate/i },
  {
    section: "APIs, Data, and ML",
    aisle: "geo",
    match: /geo|ip address|ip geolocation|geolocat|reverse geocod|maps?\b|map data|postal|time ?zone/i,
  },
  { section: "APIs, Data, and ML", aisle: "news", match: /news/i },
  {
    section: "APIs, Data, and ML",
    aisle: "finance",
    match: /financ|stock|currency|exchange rate|market data|earnings|invoice|tax/i,
  },
  { section: "APIs, Data, and ML", aisle: "crypto", match: /crypto|blockchain|bitcoin|ethereum|web3|nft/i },
  { section: "APIs, Data, and ML", aisle: "embeddings", match: /embedding/i },
  {
    section: "APIs, Data, and ML",
    aisle: "inference",
    match:
      /inference|llm|language model|machine learning|\bml\b|generative|openai|computer vision|speech|transcription|ocr/i,
  },
  { section: "APIs, Data, and ML", aisle: "search", match: /search/i },

  // Build and ops.
  { section: "Artifact Repos", aisle: "storage" },
  { section: "Tools for Teams and Collaboration", aisle: "team" },
  { section: "Code Search and Browsing", aisle: "search" },
  { section: "CI and CD", aisle: "jobs" },
  { section: "Security and PKI", aisle: "security" },
  { section: "Authentication, Authorization, and User Management", aisle: "auth" },
  { section: "Messaging and Streaming", aisle: "cache" },
  { section: "Log Management", aisle: "observability" },
  { section: "Monitoring", aisle: "observability" },
  { section: "Crash and Exception Handling", aisle: "observability" },
  { section: "Search", aisle: "search" },
  { section: "Education and Career Development", aisle: "learning" },
  { section: "Email", aisle: "email" },
  { section: "Feature Toggles Management Platforms", aisle: "team" },
  { section: "Font", aisle: "design" },
  { section: "Forms", aisle: "forms" },

  // Generative AI: split by job, most specific first.
  { section: "Generative AI", aisle: "embeddings", match: /embedding/i },
  { section: "Generative AI", aisle: "vectors", match: /vector (database|store|search)/i },
  {
    section: "Generative AI",
    aisle: "local-models",
    match: /local|ollama|llama\.cpp|self-host|on your own (machine|hardware)/i,
  },
  { section: "Generative AI", aisle: "coding", match: /code|copilot|programming|ide\b/i },
  {
    section: "Generative AI",
    aisle: "ai-tooling",
    match: /eval|observab|tracing|prompt|agent|fine-?tun|guardrail|memory|rag\b/i,
  },
  { section: "Generative AI", aisle: "inference" },

  // Hosting and infrastructure.
  {
    section: "CDN and Protection",
    aisle: "security",
    match: /protection|waf|ddos|firewall|ssl|tls|certificate|bot/i,
  },
  { section: "CDN and Protection", aisle: "hosting" },
  {
    section: "PaaS",
    aisle: "servers",
    match: /container|docker|instance|\bvm\b|virtual machine|kubernetes|app hosting|never sleeps|run your/i,
  },
  { section: "PaaS", aisle: "hosting" },
  { section: "BaaS", aisle: "databases", match: /database|postgres|data|sql|nosql/i },
  { section: "BaaS", aisle: "hosting" },
  { section: "Web Hosting", aisle: "hosting" },
  { section: "DNS", aisle: "security" },
  { section: "IaaS", aisle: "servers" },
  { section: "Managed Data Services", aisle: "databases" },
  { section: "Tunneling, WebRTC, Web Socket Servers and Other Routers", aisle: "hosting" },
  { section: "Issue Tracking and Project Management", aisle: "team" },
  { section: "Storage and Media Processing", aisle: "storage" },
  { section: "Design and UI", aisle: "design" },
  { section: "Data Visualization on Maps", aisle: "geo" },
  { section: "IDE and Code Editing", aisle: "coding" },
  { section: "Analytics, Events and Statistics", aisle: "observability" },
  { section: "Visitor Session Recording", aisle: "observability" },
  { section: "International Mobile Number Verification API and SDK", aisle: "auth" },
  { section: "Docker Related", aisle: "storage", match: /registry|image|artifact/i },
  { section: "Docker Related", aisle: "servers" },
  { section: "Dev Blogging Sites", aisle: "hosting" },
  { section: "Privacy Management", aisle: "security" },
];

/**
 * Parse `## Section` headings with `  * [Name](url) - description` bullets.
 * Two-space bullets only: nested `    *` sub-products are not separate entries.
 */
export function parseFreeForDev(md) {
  const out = [];
  let section = "";
  for (const line of md.split("\n")) {
    const h = line.match(/^##\s+(.+)$/);
    if (h) {
      section = cleanHeading(h[1]);
      continue;
    }
    const m = line.match(/^ {2}\* \[([^\]]+)\]\(([^)\s]+)[^)]*\)(.*)$/);
    if (!m) continue;
    if (m[2].startsWith("#")) continue; // table-of-contents anchors
    out.push({ section, name: m[1], url: m[2], text: m[3] ?? "" });
  }
  return out;
}

/** Existing imported entries, so this list dedupes against them too. */
function readImportedEntries(dir) {
  const dirPath = join(dir, "data/imported");
  const out = [];
  if (!existsSync(dirPath)) return out;
  for (const f of readdirSync(dirPath).filter(
    (f) => f.endsWith(".yaml") && f !== "denylist.yaml" && f !== "free-for-dev.yaml",
  )) {
    const data = parse(readFileSync(join(dirPath, f), "utf8"));
    for (const e of data?.entries ?? []) out.push({ id: e.id, name: e.name, urls: [e.url] });
  }
  return out;
}

const q = (s) => JSON.stringify(String(s));

export function toYaml(entries, fetchedAt, commit = COMMIT) {
  const header = [
    `Imported from Free for Developers (https://github.com/${REPO}) at commit ${commit}.`,
    "License: none. The repository grants no license; only facts are imported —",
    "product names, URLs and aisle assignments. No descriptions, free-tier text or",
    "other prose are stored. The list is credited here and entries are removed on",
    "request. If the maintainer adds a license, rerun scripts/import-free-for-dev.mjs",
    "with attribution per docs/IMPORTS.md.",
    "Generated by scripts/import-free-for-dev.mjs. Do not edit by hand; see docs/IMPORTS.md.",
  ].map((l) => `# ${l}`);
  const meta = [
    "list:",
    `  id: ${q("free-for-dev")}`,
    `  name: ${q("Free for Developers")}`,
    `  url: ${q(`https://github.com/${REPO}`)}`,
    `  license: ${q("none — facts only, no license granted")}`,
    `  license_url: ${q(`https://github.com/${REPO}`)}`,
    `  commit: ${q(commit)}`,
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

export function selectFreeForDev(raw, aisleIds, seen, deny) {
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

function latestCommit(repo) {
  return execFileSync("git", ["ls-remote", `https://github.com/${repo}`, "HEAD"], { encoding: "utf8" })
    .split("\t")[0]
    .trim();
}

async function main() {
  const latest = process.argv.includes("--latest");
  const commit = latest ? latestCommit(REPO) : COMMIT;
  if (latest && commit !== COMMIT) console.log(`free-for-dev: HEAD is ${commit} (pinned ${COMMIT})`);

  const res = await fetch(`https://raw.githubusercontent.com/${REPO}/${commit}/${SOURCE}`);
  if (!res.ok) throw new Error(`${res.status} fetching ${SOURCE}`);
  const md = await res.text();

  const aisleIds = readAisleIds(root);
  const seen = new Seen();
  for (const t of readCatalogTools(root)) seen.addTool(t);
  for (const t of readImportedEntries(root)) seen.addTool(t);
  const deny = readDenylist(root);

  const raw = parseFreeForDev(md);
  const entries = selectFreeForDev(raw, aisleIds, seen, deny);
  slugCheck(entries);

  const fetchedAt = new Date().toISOString();
  const out = join(root, "data/imported/free-for-dev.yaml");
  writeFileSync(out, toYaml(entries, fetchedAt, commit));
  const perAisle = Object.entries(Object.groupBy(entries, (e) => e.aisle))
    .map(([a, es]) => `${a} ${es.length}`)
    .join(", ");
  console.log(`free-for-dev: ${entries.length} of ${raw.length} parsed (${perAisle || "none"})`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
