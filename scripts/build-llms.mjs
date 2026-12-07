#!/usr/bin/env node
/**
 * Generates LLM-friendly copies of the docs after `camper build`:
 *
 *   public/llms.txt                 index of every docs page (https://llmstxt.org)
 *   public/llms-full.txt            the complete docs in one Markdown file
 *   public/docs/<page>/index.md     each docs page as clean Markdown
 *
 * Page order and grouping come from src/collections/docsNav.json (the same file
 * that drives the docs sidebar), so these stay in sync with the site.
 */
import { readFile, writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public");
const site = JSON.parse(await readFile(join(root, "src/collections/site.json"), "utf8"));
const nav = JSON.parse(await readFile(join(root, "src/collections/docsNav.json"), "utf8"));
const baseUrl = site.domain.replace(/\/$/, "");

/** Split YAML front matter (simple `key: value` lines) from the body. */
function parsePage(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const data = {};
  if (match) {
    for (const line of match[1].split(/\r?\n/)) {
      const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
      if (kv) data[kv[1]] = kv[2].replace(/^["']|["']$/g, "").trim();
    }
  }
  return { data, body: match ? raw.slice(match[0].length) : raw };
}

/** Remove decorative HTML (icon buttons, inline SVG, anchors) that adds noise for models. */
function cleanBody(body) {
  return body
    .replace(/<a\b[^>]*class="btn"[^>]*>[\s\S]*?<\/a>/g, "")
    .replace(/<svg\b[\s\S]*?<\/svg>/g, "")
    .replace(/<a id="[^"]*"><\/a>\s*/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const pages = [];
for (const group of nav) {
  for (const link of group.links) {
    const slug = link.href.replace(/^\/|\/$/g, "");
    const source = join(root, "src/pages", slug, "index.md");
    if (!existsSync(source)) {
      console.warn(`⚠️  llms: no Markdown source for ${link.href} (expected ${source.replace(root + "/", "")})`);
      continue;
    }
    const { data, body } = parsePage(await readFile(source, "utf8"));
    pages.push({
      group: group.title,
      title: data.title || link.label,
      description: data.description || "",
      url: `${baseUrl}${link.href}`,
      mdPath: `${slug}/index.md`,
      body: cleanBody(body)
    });
  }
}

const pageMarkdown = (p) =>
  `# ${p.title}\n\n${p.description ? `> ${p.description}\n\n` : ""}Source: ${p.url}\n\n${p.body}\n`;

// One Markdown file per docs page, next to its HTML
for (const p of pages) {
  const target = join(outDir, p.mdPath);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, pageMarkdown(p), "utf8");
}

const intro = `# ${site.name}

> ${site.description} CampsiteJS builds plain HTML/CSS/JS sites from Nunjucks, Liquid, Mustache and Markdown templates.

Key facts for agents:

- Create a project without prompts: \`npx create-campsitejs@latest my-site --yes\` (add \`--json\` for a machine-readable summary).
- Every project has an AGENTS.md describing its commands, folders and rules. Read it first.
- Folders: \`src/\` (pages, layouts, partials, collections), \`static/\` (static assets copied as-is), \`public/\` (generated build output; never edit).
- Build with \`npm run build\` (exit code 1 on failure). Validate with \`npx camper check\` (exit code 1 on problems).
- JSON files in \`src/collections/\` are available in every template as \`collections.<filename>\`.
`;

// llms.txt: index
let index = `${intro}\n`;
let currentGroup = "";
for (const p of pages) {
  if (p.group !== currentGroup) {
    currentGroup = p.group;
    index += `\n## ${p.group}\n\n`;
  }
  index += `- [${p.title}](${baseUrl}/${p.mdPath})${p.description ? `: ${p.description}` : ""}\n`;
}
index += `\n## Optional\n\n- [Full documentation in one file](${baseUrl}/llms-full.txt)\n- [Source code](https://github.com/FoxGroveMedia/CampsiteJS)\n`;
await writeFile(join(outDir, "llms.txt"), index, "utf8");

// llms-full.txt: everything
const full = `${intro}\n---\n\n${pages.map(pageMarkdown).join("\n---\n\n")}`;
await writeFile(join(outDir, "llms-full.txt"), full, "utf8");

console.log(`✓ LLM docs: llms.txt, llms-full.txt and ${pages.length} Markdown pages`);
