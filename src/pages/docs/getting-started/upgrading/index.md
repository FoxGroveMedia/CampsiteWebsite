---
title: Upgrading to 0.1.0
subtitle: Getting Started
layout: docs.njk
description: Upgrade an existing CampsiteJS project to basecampjs 0.1.0, including the built-in Tailwind step, clean-URL make:page, responsive images and reserved collection names.
---

> 0.1.0 is the first release with a stable baseline. Most projects upgrade by changing one version number; projects that compile Tailwind with their own scripts can drop those scripts. Each change below says whether you need to do anything.

<a id="update"></a>

## 1. Update the package

```bash
npm install basecampjs@^0.1.0
```

Versions before 0.1.0 never upgrade on their own (`^0.0.27` only matches 0.0.27), so this step is always needed.

Then build and check:

```bash
npm run build
npx camper check
```

The build and `camper check` print warnings for anything below that applies to your project.

<a id="tailwind"></a>

## 2. Let camper build Tailwind (recommended)

**Applies if** your `package.json` has scripts like `build:css`, `dev:css` or `prebuild` that run `tailwindcss … -o ./static/style.css`.

CampsiteJS now builds `src/styles/*.css` itself, including Tailwind, so these scripts are no longer needed:

1. Rename `src/styles/tailwind.css` to `src/styles/style.css`. (Or keep the name and add `styles: { "style.css": "src/styles/tailwind.css" }` to `campsite.config.js`.)
2. In `package.json`, set `"dev": "camper dev"` and `"build": "camper build"`, and remove `build:css`, `dev:css`, `dev:site`, `prebuild` and any `postinstall` that builds CSS.
3. Remove `npm-run-all` from your dependencies.
4. Delete `static/style.css` and its line in `.gitignore`.

Keep `tailwindcss` and `@tailwindcss/cli` installed: camper uses your project's copy. Your HTML still links `/style.css`, so templates don't change.

If you skip this step, your old scripts keep working. You'll see a warning if both produce `style.css`. See [Stylesheets & Tailwind](/docs/assets/stylesheets).

<a id="make-page"></a>

## 3. make:page creates folders

**Applies to** new pages only; existing pages are untouched.

`camper make:page about` now creates `src/pages/about/index.njk`, served at `/about/`. Add `--flat` for the old `src/pages/about.njk` (`/about.html`). The same goes for `make:post`.

<a id="images"></a>

## 4. Responsive images

**Applies if** `compressPhotos` is `true`.

Production builds now also create 640, 1280 and 1920px versions of each photo and list them in the `<picture>` element's `srcset`. Nothing to change, but two things are worth a look:

- Add `sizes` to images that aren't full-width, so browsers pick smaller files: `<img src="/images/team.jpg" sizes="(min-width: 1024px) 50vw, 100vw" alt="…">`.
- If you animate the direct children of an element and an image is one of them, add `.your-wrapper > picture { display: block; }`.

Generated images are cached in `node_modules/.cache/campsite`, so rebuilds are fast. Set `compressionSettings.widths: []` to keep the old behavior. See [Photo Compression](/docs/assets/photo-compression#responsive-sizes).

<a id="collections"></a>

## 5. Reserved collection names

**Applies if** you have a collection named `page`, `frontmatter`, `collections`, `content`, `title` or `isActive`.

Those names now always refer to the built-in values. Your data is still available as `collections.<name>`, and the build prints a warning naming the file. Rename the file, or use `collections.<name>` in templates.

`site.json` keeps working and now extends `site` (`{{ site.phone }}`), while `site.config` is always your configuration.

<a id="editor"></a>

## 6. Editor autocomplete (optional)

Add this line above `export default` in `campsite.config.js` for autocomplete and type checking of every option:

```javascript
/** @type {import('basecampjs').Config} */
export default {
  // …
};
```

<a id="agents"></a>

## 7. Refresh AGENTS.md (optional)

If your project has an `AGENTS.md`, regenerate it so AI agents learn the new conventions:

```bash
npx camper agents --force
```

This replaces `AGENTS.md`, so copy any project-specific notes you added and paste them back afterwards.

<a id="everything-else"></a>

## Everything else

Live reload in `camper dev`, file names in template errors, and the dev server's corrected file types need no changes. The [changelog](https://github.com/FoxGroveMedia/CampsiteJS/blob/main/CHANGELOG.md) lists every change.
