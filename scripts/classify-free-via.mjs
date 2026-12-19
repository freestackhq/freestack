#!/usr/bin/env node
/**
 * One-off classification script for free_via field.
 * Sets free_via for tools based on hand-reviewed lists from docs/selfhosted-perk.md.
 *
 * Usage: node scripts/classify-free-via.mjs [--dry-run]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse, stringify } from "yaml";

const root = join(import.meta.dirname, "..");
const dryRun = process.argv.includes("--dry-run");

// Tools with BOTH hosted free tier and self-host path (free_via: both)
const bothTools = [
  "plausible-umami",
  "posthog",
  "cal-com",
  "meilisearch-cloud",
  "typesense-cloud",
  "tailscale",
  "bitwarden",
  "upstash-redis",
];

// Tools with ONLY self-hosted path, no hosted free tier (free_via: self_host)
const selfHostTools = [
  "coolify",
  "n8n-self-host",
  "pocketbase",
  "pgvector",
  "duckdb",
  "milvus",
  "ollama",
  "llama-cpp",
  "lm-studio",
  "gitleaks",
  "trufflehog",
  "parquet-arrow",
  "godot",
  "vercel-ai-sdk",
  "htmx-go-python-ssr",
];

// Self-host details for "both" tools (from freestackhq/selfhosted)
const selfHostedData = {
  "plausible-umami": {
    url: "https://github.com/plausible/analytics",
    deploy: "docker (compose)",
    memory_mb: 512,
    note: "needs ClickHouse + Postgres",
  },
  posthog: {
    url: "https://github.com/PostHog/posthog",
    deploy: "docker (compose)",
    memory_mb: 2048,
    note: "heavy stack, needs ClickHouse, Kafka, Redis",
  },
  "cal-com": {
    url: "https://github.com/calcom/cal.com",
    deploy: "docker (compose)",
    memory_mb: 1024,
    note: "needs Postgres + Redis",
  },
  "meilisearch-cloud": {
    url: "https://github.com/meilisearch/meilisearch",
    deploy: "binary or docker",
    memory_mb: 256,
    note: "single binary, lightweight",
  },
  "typesense-cloud": {
    url: "https://github.com/typesense/typesense",
    deploy: "binary or docker",
    memory_mb: 256,
    note: "single binary, lightweight",
  },
  tailscale: {
    url: "https://github.com/tailscale/tailscale",
    deploy: "binary or k8s",
    memory_mb: 512,
    note: "Headscale is the OSS control server",
  },
  bitwarden: {
    url: "https://github.com/dani-garcia/vaultwarden",
    deploy: "docker (compose)",
    memory_mb: 256,
    note: "Vaultwarden is the lightweight Rust rewrite",
  },
  "upstash-redis": {
    url: "https://github.com/valkey-io/valkey",
    deploy: "binary or docker",
    memory_mb: 256,
    note: "Valkey is the Redis-compatible fork",
  },
};

const dataDir = join(root, "data/tools");
let updated = 0;
let skipped = 0;

for (const filename of bothTools) {
  const path = join(dataDir, `${filename}.yaml`);
  try {
    const content = readFileSync(path, "utf8");
    const data = parse(content);

    if (data.free_via) {
      console.log(`SKIP ${filename}: already has free_via=${data.free_via}`);
      skipped++;
      continue;
    }

    data.free_via = "both";
    if (selfHostedData[filename]) {
      data.self_hosted = selfHostedData[filename];
    }

    if (!dryRun) {
      writeFileSync(path, stringify(data));
    }
    console.log(`SET ${filename}: free_via=both${selfHostedData[filename] ? " (with self_hosted details)" : ""}`);
    updated++;
  } catch (e) {
    console.error(`ERROR ${filename}: ${e.message}`);
  }
}

for (const filename of selfHostTools) {
  const path = join(dataDir, `${filename}.yaml`);
  try {
    const content = readFileSync(path, "utf8");
    const data = parse(content);

    if (data.free_via) {
      console.log(`SKIP ${filename}: already has free_via=${data.free_via}`);
      skipped++;
      continue;
    }

    data.free_via = "self_host";

    if (!dryRun) {
      writeFileSync(path, stringify(data));
    }
    console.log(`SET ${filename}: free_via=self_host`);
    updated++;
  } catch (e) {
    console.error(`ERROR ${filename}: ${e.message}`);
  }
}

console.log(`\nDone: ${updated} updated, ${skipped} skipped${dryRun ? " (dry run)" : ""}`);
