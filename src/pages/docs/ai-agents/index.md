---
title: Using AI Agents
subtitle: Getting Started
layout: docs.njk
description: Build CampsiteJS sites with Claude Code, Codex, Cursor, Copilot and other AI coding agents. One-command setup, AGENTS.md, exit codes and LLM-ready docs.
---

> CampsiteJS is designed so an AI coding agent can create, change and verify a site without guessing. Every project explains itself in `AGENTS.md`, commands never wait for input in non-interactive shells, and failures exit non-zero with plain-language messages.

## Quick start: give your agent this prompt

Paste this into Claude Code, Codex, Cursor or any agent that can run terminal commands:

```text
Create a new CampsiteJS site in ./my-site by running:
  npx create-campsitejs@latest my-site --yes
Then read my-site/AGENTS.md and follow it.
Build me a homepage and an About page for <your business>.
After each change, run `npm run build` inside my-site
and fix anything until it exits 0 with no warnings.
```

The agent gets a working project in one command, with no prompts to get stuck on, and a guide to the project's conventions.

## What makes it agent-friendly

| | |
| --- | --- |
| **One-command setup** | `create-campsitejs --yes` never prompts. Prompts are also skipped automatically in CI and non-interactive shells, so an agent can't hang waiting for input. |
| **Self-describing projects** | Every project includes `AGENTS.md` with its commands, folders and rules, tailored to its package manager. |
| **Clear feedback** | `camper build` and `camper check` exit `1` on problems, with a plain message and no stack trace. Template errors name the file and line (`src/pages/about/index.njk: [Line 4, Column 3] …`). Warnings are printed but don't fail the build. |
| **Safe by default** | The build refuses configs that would delete source files (for example, `outDir` set to the same folder as `staticDir`). |
| **Simple conventions** | Source in `src/`, static assets in `static/`, generated output in `public/`. `make:page about` creates `src/pages/about/index.njk` and prints its URL (`/about/`). Data lives in JSON files the templates read automatically, and a collection can't accidentally replace a built-in variable. |
| **LLM-ready docs** | [llms.txt](/llms.txt) and [llms-full.txt](/llms-full.txt) give models the whole documentation in one fetch. Every docs page also has a Markdown version. |

## AGENTS.md

`AGENTS.md` is the shared convention read by Codex, Cursor, GitHub Copilot, Gemini, Jules and others. New projects also get a one-line `CLAUDE.md` containing `@AGENTS.md`, so Claude Code reads the same guide.

It covers:

- **Commands**: dev server, production build, `camper check`, and the `make:` generators, using your package manager
- **Folders**: what belongs in `src/pages`, `src/layouts`, `src/partials`, `src/collections`, `static/` and `public/`
- **Rules**: never edit `public/`, keep shared data in collections, set `siteUrl` before deploying
- **Templates**: the variables available in every page and layout, front matter, nested layouts and custom filters
- **Images**: how compression and automatic `<picture>` tags work

Add or refresh it in an existing project:

```bash
npx camper agents          # add AGENTS.md and CLAUDE.md if missing
npx camper agents --force  # regenerate AGENTS.md after upgrading CampsiteJS
```

It's a normal Markdown file, so add your own project notes too: brand colors, tone of voice, which pages exist, what not to touch. Agents read the whole file. If you regenerate with `--force`, your additions are replaced, so keep a copy.

## Creating projects from scripts

Every prompt has a flag. Pass `--json` to get a summary on stdout that a script or agent can parse:

```bash
npx create-campsitejs@latest my-site --yes --pm pnpm --no-tailwind --json
```

```json
{
  "ok": true,
  "projectDir": "/home/me/my-site",
  "packageManager": "pnpm",
  "installed": true,
  "commands": { "dev": "pnpm run dev", "build": "pnpm run build", "check": "pnpm exec camper check" },
  "folders": { "source": "src", "static": "static", "output": "public" },
  "nextSteps": ["cd my-site", "pnpm run dev"]
}
```

See [Installation](/docs/getting-started/installation#without-prompts-ci-scripts-and-ai-agents) for every flag.

## The verify loop

Have your agent close the loop after every change:

```bash
npm run build        # exit 0 = built; non-zero = read the message and fix it
npx camper check     # exit 0 = project healthy
```

Typical messages are written to be acted on directly:

```
✖ Invalid campsite.config.js:
  - outDir and staticDir are both "public". The build empties outDir before every run,
    which would delete your static assets. Use outDir: "public" and staticDir: "static".
```

```
✖ Layout loop: post.njk → base.njk → post.njk
```

## Docs for LLMs

| URL | Use it for |
| --- | --- |
| [/llms.txt](/llms.txt) | A short index of every docs page with a one-line summary ([llmstxt.org](https://llmstxt.org) format) |
| [/llms-full.txt](/llms-full.txt) | The complete documentation in one Markdown file. Paste it into a chat or point an agent at it. |
| `/docs/<page>/index.md` | Any docs page as Markdown, for example [/docs/essentials/configuration/index.md](/docs/essentials/configuration/index.md) |

## Example prompts

```text
Add a Services page with one section per service. Put the services in
src/collections/services.json and loop over them in the template.
```

```text
Turn on photo compression and make sure the hero image is served as AVIF/WebP.
Run the production build and confirm the <picture> tag is in public/index.html.
```

```text
Create a blog layout that nests inside base.njk using front matter, then add
three example posts with make:post.
```

## Tips for working with agents

- **Point them at `AGENTS.md` first.** Most agents read it automatically, but saying "follow AGENTS.md" helps.
- **Ask for a build after every change.** The exit code is the agent's signal that the site still works.
- **Keep content in collections.** JSON files in `src/collections/` are easy for agents to edit safely, and every template sees the change.
- **Review `campsite.config.js` changes.** It controls where files are written; the build blocks dangerous folder settings, but it's still worth a look.
- **Set `siteUrl` early** so sitemaps and social tags use your real domain.
