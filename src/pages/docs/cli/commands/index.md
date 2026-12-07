---
title: Commands Reference
subtitle: CLI Reference
layout: docs.njk
description: Detailed reference for all CampsiteJS CLI commands with examples and options.
---

<a id="help-and-version"></a>

## Help & Version

### `camper --help` / `camper -h`

Shows comprehensive help with all commands, examples, and descriptions.

```bash
camper --help
```

**Output includes:**
- All available commands organized by category
- Usage examples for each command
- Command aliases and shortcuts
- Tips for getting started

---

### `camper --version` / `camper -v`

Displays the current version of basecampjs installed.

```bash
camper --version
# Output: 0.0.8
```

---

<a id="project-initialization"></a>

## Project Initialization

### `camper init`

Initializes Campsite in the current directory. This command sets up a minimal project structure for an existing directory.

```bash
camper init
```

**What it creates:**
- `src/pages/` - Directory for page content
- `src/layouts/` - Directory for layout templates
- `static/` - Directory for static assets (CSS, images, etc.)
- `campsite.config.js` - Configuration file
- `package.json` - Node.js dependencies (with `basecampjs`)
- `.gitignore` - Git ignore rules (ignores `public/`)
- Sample page (`src/pages/index.md`) and basic layout (`src/layouts/base.njk`)
- Basic CSS in `static/style.css`
- `AGENTS.md` - Guide for AI coding agents (commands, folders, rules), plus a `CLAUDE.md` that imports it

**Features:**
- Detects if already initialized and warns you
- Creates sensible defaults based on detected template engine
- Non-destructive (won't overwrite existing files)

**Example output:**
```
🏕️ Initializing Campsite in current directory...
✅ Created src/pages/
✅ Created src/layouts/
✅ Created static/
✅ Created campsite.config.js
✅ Created package.json
✅ Created .gitignore
✅ Created src/pages/index.md
✅ Created src/layouts/base.njk
✅ Created static/style.css

🌲 Campsite initialized! Run 'camper dev' to start.
```

---

<a id="development-commands"></a>

## Development Commands

### `camper dev`

Builds the site, serves it, and rebuilds whenever a file in `src/` or `static/` changes. Open pages refresh themselves after each rebuild.

```bash
camper dev
```

**Features:**
- Rebuilds on every change in `src/` and `static/`
- **Live reload:** open pages reload after each rebuild. When only CSS changed (for example, Tailwind's watcher rewrote `static/style.css`), stylesheets are swapped in place without losing your scroll position
- **Errors in the page:** if a build fails, the error appears in a banner at the bottom of the page, naming the file (for example `src/pages/about/index.njk: [Line 4, Column 3] unexpected token`). It disappears after the next successful build
- Fast development builds: no minifying, image compression or cache busting

**Default server:**
- URL: `http://localhost:4173` (set `port` in `campsite.config.js` to change it)
- Live reload is only added by `camper dev`. `camper serve`, `camper preview` and your production build never include it

**Example output:**
```
Built 6 page(s) → public
Serving at http://localhost:4173
Live reload is on: open pages refresh after each change.
↻ change: src/pages/about/index.njk
Built 6 page(s) → public
```

---

<a id="build"></a>

### `camper build`

Creates an optimized production build. Outputs to your configured `outDir` (defaults to `public/`).

```bash
camper build
```

**What it does:**
- Validates your config, and stops before touching any files if `outDir` overlaps `staticDir` or `srcDir`
- Empties `outDir`, copies `static/` into it and renders every page in `src/pages/`
- Compresses images and wraps `<img>` tags in `<picture>` (if `compressPhotos: true`)
- Minifies HTML and CSS (if `minifyHTML` / `minifyCSS` are `true`)
- Cache-busts CSS and JS file names (if `cacheBustAssets: true`)
- Generates `sitemap.xml` and `robots.txt` unless you provide your own in `static/`

**Exit codes:** `0` on success, `1` if the build fails (invalid config, template error, layout loop). Warnings, such as a placeholder `siteUrl`, are printed but don't fail the build.

**Example output:**
```
⚠️  siteUrl is "https://example.com". Set siteUrl in campsite.config.js to your real domain so sitemap.xml and robots.txt link to the right place.
🖼️  Processing images...
  images/hero.jpg → webp, avif
✓ Generated 2 image(s)
✓ Wrapped 1 image(s) in <picture> elements
CSS minified
HTML minified
Cache-busting assets...
  style.css → style-26aae5b841.css
✓ Cache-busted 1 asset(s)
✓ Generated sitemap.xml
Built 12 page(s) → public
```

---

### `camper serve`

Serves the built site from your `outDir` directory (defaults to `public/`) on `http://localhost:4173`.

```bash
camper serve
```

**Use cases:**
- Preview production build locally
- Test optimizations and minification
- Verify cache-busting
- Check relative paths

**Example output:**
```
🏕️ Serving built site from public/
🔥 Server running at http://localhost:4173
🗺️ Press Ctrl+C to stop
```

---

### `camper preview`

Combines `build` + `serve` for quick production testing.

```bash
camper preview
```

**Equivalent to:**
```bash
camper build && camper serve
```

---

<a id="utility-commands"></a>

## Utility Commands

### `camper clean`

Removes the `outDir` folder (defaults to `public/`) for fresh builds.

```bash
camper clean
```

**Use cases:**
- Clean up before deployment
- Resolve build caching issues
- Free up disk space

**Example output:**
```
🏕️ Cleaning build directory...
✅ Removed public/
🌲 Fresh start ready!
```

---

### `camper check`

Validates project structure, configuration, and dependencies.

```bash
camper check
```

**Checks performed:**
- `campsite.config.js` exists and loads without errors
- `outDir`, `staticDir` and `srcDir` don't overlap
- `siteUrl` isn't still the `example.com` placeholder (warning)
- `src/pages/` exists and has content
- Layouts and static directories
- `basecampjs` is listed in `package.json`
- `AGENTS.md` exists (tip)

**Exit codes:** `0` when everything looks good, `1` if any problem is found. Use it in CI, or have an AI agent run it after making changes.

**Example output:**
```
🔍 Checking Campsite project...

✅ campsite.config.js found
✅ Source directory exists: src
✅ Found 12 page(s) in src/pages
✅ Found 3 layout(s) in src/layouts
✅ Static directory exists: static
✅ basecampjs dependency found

🎉 Everything looks good! Ready to build.
```

---

### `camper agents`

Writes `AGENTS.md` (and a `CLAUDE.md` that imports it) for AI coding agents. Use it to add the guide to projects created before it existed.

```bash
camper agents          # add AGENTS.md / CLAUDE.md if missing
camper agents --force  # regenerate AGENTS.md (CLAUDE.md is left alone)
```

The guide is tailored to your project's package manager and whether it uses Tailwind CSS. Existing files are kept unless you pass `--force`. See [Using AI Agents](/docs/ai-agents).

---

### `camper list`

Lists all content with counts organized by type.

```bash
camper list
```

**Shows:**
- Pages (with file paths)
- Layouts
- Components
- Partials
- Collections
- Data files

**Example output:**
```
🏕️ Campsite Content Overview

📝 Pages (23):
  - src/pages/index.njk
  - src/pages/about/index.njk
  - src/pages/docs/index.md
  ...

🎨 Layouts (5):
  - src/layouts/base.njk
  - src/layouts/docs.njk
  ...

🧩 Partials (8):
  - src/partials/hero.njk
  - src/partials/navbar.njk
  ...

📦 Collections (3):
  - src/collections/site.json
  - src/collections/navbar.json
  ...

🌲 Total: 39 files
```

---

### `camper upgrade`

Updates `basecampjs` to the latest version.

```bash
camper upgrade
```

**Process:**
1. Checks current version
2. Fetches latest version from npm
3. Runs `npm install basecampjs@latest`
4. Shows new version

**Example output:**
```
🏕️ Checking for updates...
📦 Current version: 0.0.7
📦 Latest version: 0.0.8
⬆️ Upgrading basecampjs...
✅ Successfully upgraded to 0.0.8
🌲 Enjoy the new features!
```

---

<a id="next-steps"></a>

## Next Steps

- **[Make Commands](/docs/cli/make-commands)** - Learn about content creation commands
- **[Configuration](/docs/essentials/extending)** - Customize your setup
- **[CLI Overview](/docs/cli)** - Back to CLI overview

---

🧭 **Quick Reference**: Run `camper --help` anytime to see all commands!
