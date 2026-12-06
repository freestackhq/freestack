#!/usr/bin/env node
/**
 * Write the coding-agent plugin manifests from SITE_URL.
 *
 *   SITE_URL=https://your.domain pnpm plugin:build          # write the files
 *   SITE_URL=https://your.domain pnpm plugin:build --check  # fail if they drift
 *
 * Plugin manifests and skill copies can't read our env var at install time, so
 * the committed copies hold the real address and must be regenerated (and
 * committed) whenever SITE_URL changes. It writes:
 *   .claude-plugin/marketplace.json                     (Claude Code marketplace)
 *   plugins/freestack/.claude-plugin/plugin.json        (Claude Code plugin)
 *   plugins/freestack/.mcp.json                         (remote MCP server)
 *   plugins/freestack/skills/pick-free-stack/SKILL.md   (filled from skills/)
 *   plugin.json                                         (Antigravity plugin)
 *   mcp_config.json                                     (Antigravity MCP server)
 *   .cursor-plugin/plugin.json                          (Cursor plugin)
 *   gemini-extension.json                               (Gemini CLI extension)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fillSkill } from "./skill-fill.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const check = process.argv.includes("--check");

if (existsSync(join(ROOT, ".env"))) process.loadEnvFile(join(ROOT, ".env"));
const raw = process.env.SITE_URL?.trim();
if (!raw) {
  console.error("build-plugin: set SITE_URL (e.g. https://freestack.example.com). See .env.example.");
  process.exit(1);
}
let site;
try {
  site = new URL(raw).origin;
} catch {
  console.error(`build-plugin: SITE_URL is not a URL: ${raw}`);
  process.exit(1);
}
const repo = process.env.PUBLIC_GITHUB_REPO?.trim() || "freestackhq/freestack";
const repoUrl = `https://github.com/${repo}`;
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const description =
  "Check free-tier labels (limits, catches, can you sell, card needed) before your agent adds anything paid.";
const author = { name: "freestack", url: repoUrl };
const keywords = ["free tier", "stack", "hosting", "database", "mcp"];

const json = (v) => `${JSON.stringify(v, null, 2)}\n`;
const files = {
  ".claude-plugin/marketplace.json": json({
    name: "freestack",
    description: "freestack: free tiers as shelf labels, for coding agents.",
    owner: author,
    plugins: [{ name: "freestack", source: "./plugins/freestack", description }],
  }),
  "plugins/freestack/.claude-plugin/plugin.json": json({
    name: "freestack",
    description,
    version: pkg.version,
    author,
    homepage: `${site}/agents`,
    repository: repoUrl,
    license: "MIT",
    keywords,
  }),
  "plugins/freestack/.mcp.json": json({ mcpServers: { freestack: { type: "http", url: `${site}/mcp` } } }),
  "plugins/freestack/skills/pick-free-stack/SKILL.md": fillSkill(
    readFileSync(join(ROOT, "skills/pick-free-stack/SKILL.md"), "utf8"),
    site,
  ),
  "plugin.json": json({
    $schema: "https://antigravity.google/schemas/v1/plugin.json",
    name: "freestack",
    displayName: "freestack",
    description,
    version: pkg.version,
    logo: "./public/brand/logo-mark.svg",
    homepage: `${site}/agents`,
    repository: repoUrl,
    license: "MIT",
    keywords,
    skills: "./plugins/freestack/skills",
    suggestedPrompts: [
      "Suggest a $0 stack for an indie app I plan to sell",
      "Compare Neon, Turso, and Supabase free tiers and catches",
      "Check my stack (Vercel, Supabase, Clerk) for hidden catches",
    ],
    author,
  }),
  "mcp_config.json": json({ mcpServers: { freestack: { serverUrl: `${site}/mcp` } } }),
  ".cursor-plugin/plugin.json": json({
    name: "freestack",
    displayName: "freestack",
    description,
    version: pkg.version,
    author,
    logo: "./public/brand/logo-mark.svg",
    homepage: `${site}/agents`,
    repository: repoUrl,
    keywords,
    skills: "./plugins/freestack/skills/",
    mcpServers: "./plugins/freestack/.mcp.json",
  }),
  "gemini-extension.json": json({
    name: "freestack",
    version: pkg.version,
    description,
    mcpServers: { freestack: { httpUrl: `${site}/mcp` } },
  }),
};

let stale = 0;
for (const [path, content] of Object.entries(files)) {
  const abs = join(ROOT, path);
  const current = existsSync(abs) ? readFileSync(abs, "utf8") : null;
  if (current === content) continue;
  if (check) {
    console.error(`build-plugin: ${path} is out of date for SITE_URL=${site}`);
    stale++;
    continue;
  }
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content);
  console.log(`build-plugin: wrote ${path}`);
}
if (stale) {
  console.error("build-plugin: run `pnpm plugin:build` with the same SITE_URL and commit the result.");
  process.exit(1);
}
if (check) console.log(`build-plugin: plugin files match ${site}`);
