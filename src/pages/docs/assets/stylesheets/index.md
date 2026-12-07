---
title: Stylesheets & Tailwind
subtitle: Essentials
layout: docs.njk
description: How CampsiteJS builds stylesheets from src/styles/, compiles Tailwind CSS with no extra scripts, and live-reloads CSS in development.
---

> CampsiteJS builds your stylesheets as part of every build. Put CSS in `src/styles/`, link it from your layout, and `camper build` and `camper dev` take care of the rest, including Tailwind CSS. There is no separate CSS command to run.

<a id="how-it-works"></a>

## How it works

Every `.css` file directly in `src/styles/` is built to the root of your site under the same name:

| Source | Served at |
| --- | --- |
| `src/styles/style.css` | `/style.css` |
| `src/styles/print.css` | `/print.css` |
| `src/styles/_buttons.css` | not built (a partial) |

Files whose names start with `_` are **partials**: they aren't built on their own, but other stylesheets can `@import` them.

Link the result from your layout as usual:

```html
<link rel="stylesheet" href="/style.css">
```

In production builds, stylesheets are then minified (when `minifyCSS` is on) and cache-busted (when `cacheBustAssets` is on), and your HTML is updated to match.

<a id="tailwind"></a>

## Tailwind CSS

A stylesheet that imports Tailwind is compiled with the Tailwind CLI installed in your project:

```css
/* src/styles/style.css */
@import "tailwindcss";

.brand { color: #4a7c2c; }
```

Use Tailwind classes anywhere in your templates. Each build scans your project and includes only the classes you use. Production builds minify Tailwind's output; development builds don't, so they stay fast and readable.

New projects created with `npm create campsitejs` set this up for you. To add Tailwind to an existing project:

```bash
npm install -D tailwindcss @tailwindcss/cli
```

then add `@import "tailwindcss";` to `src/styles/style.css`. Tailwind v4 (`@import "tailwindcss"`) and v3 (`@tailwind base;` with the `tailwindcss` package) are both supported.

If a stylesheet uses Tailwind but the CLI isn't installed, the build stops with the exact install command, and `camper check` reports it.

<a id="development"></a>

## In development

`camper dev` rebuilds your stylesheets on every change:

- Edit a file in `src/styles/` and open pages swap in the new CSS **without reloading**, so you keep your scroll position.
- Add a Tailwind class to a template and the page reloads with the new class included.
- If Tailwind reports an error, it appears in a banner at the bottom of the page, naming the stylesheet.

<a id="custom-names"></a>

## Custom names

To build a file under a different name, or from somewhere else, map outputs to inputs with `styles` in `campsite.config.js`:

```javascript
export default {
  styles: {
    "style.css": "src/styles/tailwind.css",   // src/styles/tailwind.css → /style.css
    "css/print.css": "src/print/print.css"     // src/print/print.css → /css/print.css
  }
};
```

When `styles` is set, only the listed files are built. Set `styles: false` to turn the step off, for example if you build CSS with another tool.

<a id="static-css"></a>

## Plain CSS in static/

Files in `static/` are still copied as-is, so a plain stylesheet there (like `static/base.css`) works without any processing. Use `src/styles/` for anything that needs building, like Tailwind.

If a file in `static/` has the same name as a built stylesheet, the built one wins and the build prints a warning, so you can delete the leftover file. This usually happens after upgrading a project that used to compile Tailwind into `static/style.css`. See [Upgrading to 0.1.0](/docs/getting-started/upgrading).

<a id="troubleshooting"></a>

## Troubleshooting

### A class isn't in the CSS

Tailwind only includes classes it can find in your files. Write class names in full (`bg-red-500`, not `` `bg-${color}-500` ``), and check the file containing them isn't listed in `.gitignore`, which Tailwind skips.

### "uses Tailwind, but the Tailwind CLI isn't installed"

Run `npm install -D tailwindcss @tailwindcss/cli` in your project.

### My stylesheet isn't built

Check that it sits directly in `src/styles/` (not a subfolder), ends in `.css`, and doesn't start with `_`. Run `npx camper check` to list the stylesheets the build will create.
