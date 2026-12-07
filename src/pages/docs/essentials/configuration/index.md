---
title: Configuration Reference
subtitle: Essentials
layout: docs.njk
description: Complete reference for all CampsiteJS configuration options in campsite.config.js.
---

> This is a comprehensive reference for all configuration options available in `campsite.config.js`. Use this guide to customize your CampsiteJS project to meet your specific needs.

## Configuration File

The `campsite.config.js` file lives at the root of your project and exports a configuration object:

```javascript
/** @type {import('basecampjs').Config} */
export default {
  siteName: "My Campsite",
  siteUrl: "https://example.com", // your real domain
  srcDir: "src",       // pages, layouts, partials, collections, styles
  staticDir: "static", // static assets, copied as-is
  outDir: "public",    // build output (generated; deploy this folder)
  // ... more options
};
```

The `@type` comment on the first line is optional. It gives editors (and AI agents) autocomplete, inline documentation and type checking for every option, with no import or build step. If you prefer, `import { defineConfig } from "basecampjs"` and `export default defineConfig({ … })` does the same.

### Folder convention

| Folder | Holds | Edit it? |
| --- | --- | --- |
| `src/` | Pages, layouts, partials, collections, and stylesheets in `src/styles/` | Yes |
| `static/` | Static assets copied as-is to the site root (images, fonts, scripts, plain CSS) | Yes |
| `public/` | The generated site | No: it's emptied and rebuilt on every build. Deploy this folder. |

These three folders must not overlap. If `outDir` is the same as `staticDir`, is the project root, or contains `srcDir`, the build stops with an error instead of deleting your files.

---

## Basic Options

### `siteName`

**Type:** `string`  
**Default:** `"Campsite"`

The name of your website, available in templates as `site.name`.

```javascript
siteName: "My Awesome Site"
```

**Usage in templates:**
```njk
<title>{{ title }} | {{ site.name }}</title>
```

---

### `siteUrl`

**Type:** `string`  
**Default:** `"https://example.com"`

Your site's full URL, without a trailing slash. Used for the generated `sitemap.xml` and `robots.txt`, and available in templates as `site.config.siteUrl`.

```javascript
siteUrl: "https://www.mysite.com"
```

Production builds and `camper check` warn while `siteUrl` is still the `example.com` placeholder.

---

### `srcDir`

**Type:** `string`  
**Default:** `"src"`

The source directory containing your site content (pages, layouts, components, etc.).

```javascript
srcDir: "source"
```

**Directory structure:**
```
source/
  pages/
  layouts/
  partials/
```

---

### `outDir`

**Type:** `string`  
**Default:** `"public"`

The output directory for built files: the generated site you deploy. It's emptied at the start of every build, so never put source files here.

```javascript
outDir: "public"
```

We recommend keeping the default `"public"`. It's what new projects use, what hosts like Netlify, Vercel and Cloudflare Pages expect you to configure, and what Laravel Valet/Herd serve.

---

### `staticDir`

**Type:** `string`  
**Default:** `"static"`

Static assets (CSS, images, fonts, scripts, downloads) that are copied as-is into the root of `outDir` on every build: `static/images/logo.svg` becomes `/images/logo.svg`.

```javascript
staticDir: "static"
```

Stylesheets that need building, like Tailwind, belong in `src/styles/` instead; see [`styles`](#styles).

> **Legacy projects:** if an older project sets `outDir: "static"` without a `staticDir`, CampsiteJS reads static assets from `public/` instead.

---

<a id="styles"></a>

### `styles`

**Type:** `object | false`  
**Default:** every `.css` file directly in `src/styles/`

Which stylesheets to build. By default, `src/styles/style.css` is built to `/style.css`, and so on for every `.css` file in `src/styles/` (files starting with `_` are partials). Files that import Tailwind are compiled with your project's Tailwind CLI; other files are copied. See [Stylesheets & Tailwind](/docs/assets/stylesheets).

```javascript
styles: { "style.css": "src/styles/tailwind.css" }  // output → input
styles: false                                        // don't build stylesheets
```

### `templateEngine`

**Type:** `string`  
**Default:** `"nunjucks"`  
**Options:** `"nunjucks"`, `"liquid"`, `"mustache"`

The primary template engine for your project.

```javascript
templateEngine: "liquid"
```

This sets the default file extension when creating new files with `make:` commands.

### `port`

**Type:** `number`  
**Default:** `4173`

The port used by `camper dev` and `camper serve` (and `preview`).

```javascript
port: 3000
```

---

## Content Options

### Markdown Support

Markdown is **always available** for `.md` files in `src/pages/` — they are automatically parsed for YAML frontmatter and rendered to HTML using Markdown-It.

For other template files (`.njk`, `.liquid`, `.mustache`, `.html`), you can opt-in to Markdown post-processing on a **per-page basis** using frontmatter:

```yaml
---
title: My Page
markdown: true
---
# Heading

This will be rendered as **Markdown** after the template engine processes it.
```

**Note:** The top-level `markdown: true` config option from older versions has been removed. Use the per-page frontmatter flag instead.

---

### `frontmatter`

**Type:** `boolean`  
**Default:** `true`

Controls whether YAML frontmatter is parsed from page files. Currently always enabled (this option is legacy and may be removed in a future version).

---

## Build Optimization

### `minifyCSS`

**Type:** `boolean`  
**Default:** `false`

Minify CSS files during production builds.

```javascript
minifyCSS: true
```

**Benefits:**
- Reduces file size by ~30-50%
- Removes whitespace and comments
- Optimizes CSS rules
- Faster page loads

---

### `minifyHTML`

**Type:** `boolean`  
**Default:** `false`

Minify HTML files during production builds.

```javascript
minifyHTML: true
```

**Benefits:**
- Reduces file size
- Removes whitespace, comments, and unnecessary attributes
- Faster page loads
- Better compression

---

### `cacheBustAssets`

**Type:** `boolean`  
**Default:** `false`

Add content hashes to CSS and JavaScript filenames for cache busting.

```javascript
cacheBustAssets: true
```

**Before:**
```
style.css
app.js
```

**After:**
```
style-2aecb09564.css
app-f8d4a21c3e.js
```

**Benefits:**
- Forces browser to download new versions
- Prevents stale cache issues
- Automatic filename updates in HTML

### Automatic `robots.txt` and `sitemap.xml`

If you do not provide `robots.txt` or `sitemap.xml` in your `staticDir`, CampsiteJS will **automatically generate** them during build:

- `robots.txt` with `User-agent: * Allow: /` and a sitemap reference
- `sitemap.xml` listing all generated HTML pages with lastmod dates

Place your own versions in `static/` to override.

---

## Photo Compression

### `compressPhotos`

**Type:** `boolean`  
**Default:** `false`

Enable automatic photo compression during builds.

```javascript
compressPhotos: true
```

See [Photo Compression](/docs/assets/photo-compression) for detailed guide.

---

### `compressionSettings`

**Type:** `object`

Configure photo compression behavior.

```javascript
compressionSettings: {
  quality: 80,
  formats: ['.webp', '.avif'],
  inputFormats: ['.jpg', '.jpeg', '.png'],
  preserveOriginal: true,
  pictureElements: true,
  widths: [640, 1280, 1920],
  sizes: '100vw'
}
```

#### `quality`

**Type:** `number`  
**Default:** `80`  
**Range:** `0-100`

Compression quality. Higher = better quality, larger files.

```javascript
quality: 85  // High quality
quality: 80  // Balanced (recommended)
quality: 70  // Smaller files
```

#### `formats`

**Type:** `array`  
**Default:** `['.webp']`  
**Options:** `['.webp', '.avif']`

Output formats to generate.

```javascript
formats: ['.webp']           // WebP only
formats: ['.avif']           // AVIF only
formats: ['.webp', '.avif']  // Both (recommended)
```

#### `inputFormats`

**Type:** `array`  
**Default:** `['.jpg', '.jpeg', '.png']`

Source image formats to process.

```javascript
inputFormats: ['.jpg', '.jpeg', '.png', '.tiff']
```

#### `preserveOriginal`

**Type:** `boolean`  
**Default:** `true`

Keep original images alongside compressed versions.

```javascript
preserveOriginal: true   // Keep originals
preserveOriginal: false  // Replace with compressed
```

#### `pictureElements`

**Type:** `boolean`  
**Default:** `true`

Wrap local `<img>` tags in `<picture>` elements with `<source>` entries for the generated formats, so browsers actually download the smaller files. Production builds only. See [Photo Compression](/docs/assets/photo-compression#automatic-picture-tags).

```javascript
pictureElements: false  // Leave <img> tags untouched
```

#### `widths`

**Type:** `number[]`  
**Default:** `[640, 1280, 1920]`

Extra widths, in pixels, to generate for each photo in addition to its full size. `hero.jpg` becomes `hero-640w.avif`, `hero-1280w.avif` and so on, listed in the `<picture>` element's `srcset`. Only widths smaller than the original are created. See [Responsive sizes](/docs/assets/photo-compression#responsive-sizes).

```javascript
widths: [480, 960, 1440]  // Custom sizes
widths: []                // Formats only, no resizing
```

#### `sizes`

**Type:** `string`  
**Default:** `'100vw'`

The `sizes` attribute used for images that don't set their own. Set `sizes` on an individual `<img>` to override it.

```javascript
sizes: '(min-width: 1024px) 50vw, 100vw'
```

---

## File Exclusion

### `excludeFiles`

**Type:** `array`  
**Default:** `[]`

Skip specific files when copying from `public/` directory.

```javascript
excludeFiles: [
  '.pdf',
  '*.zip',
  'draft-*',
  'README.md'
]
```

**Supported patterns:**
- Extensions: `.pdf`, `*.pdf`
- Exact names: `README.md`
- Wildcards: `draft-*`, `*-backup`

See [File Exclusion](/docs/essentials/file-exclusion) for detailed guide.

---

## Template Engines

### `integrations`

**Type:** `object`

Enable/disable template engines and JavaScript frameworks.

```javascript
integrations: {
  nunjucks: true,
  liquid: false,
  mustache: false,
  vue: false,
  alpine: false
}
```

#### Template Engines

- **`nunjucks`** - Mozilla's powerful templating engine
- **`liquid`** - Shopify's template language
- **`mustache`** - Logic-less templates

#### JavaScript Frameworks

- **`vue`** - Vue.js for interactive components (config flag for future use; include via CDN or npm manually for now)
- **`alpine`** - Alpine.js for lightweight interactivity (config flag for future use; include via CDN or npm manually for now)

**Note:** The `integrations` flags for Vue and Alpine currently control defaults in `init` and `make` scaffolding but do not auto-inject scripts or provide special component processing. You can still use them by including the libraries yourself.

---

## Hooks

### `hooks`

**Type:** `object`

Extend template engines with custom filters, globals, and functionality.

```javascript
hooks: {
  nunjucksEnv: (env) => {
    // Customize Nunjucks
  },
  liquidEnv: (liquid) => {
    // Customize Liquid
  }
}
```

See [Extending CampsiteJS](/docs/essentials/extending) for detailed guide.

#### `nunjucksEnv(env)`

Customize the Nunjucks environment.

```javascript
hooks: {
  nunjucksEnv: (env) => {
    // Add global variables
    env.addGlobal('currentYear', new Date().getFullYear());
    
    // Add custom filters
    env.addFilter('shout', (str) => str.toUpperCase() + '!!!');
  }
}
```

#### `liquidEnv(liquid)`

Customize the Liquid environment.

```javascript
hooks: {
  liquidEnv: (liquid) => {
    // Add custom filters
    liquid.registerFilter('shout', (str) => str.toUpperCase() + '!!!');
  }
}
```

---

## Complete Example

Here's a fully-configured `campsite.config.js`:

```javascript
export default {
  // Basic settings
  siteName: "My Awesome Site",
  srcDir: "src",
  outDir: "public",
  templateEngine: "nunjucks",
  
  // Build optimization
  minifyCSS: true,
  minifyHTML: true,
  cacheBustAssets: true,
  
  // Photo compression
  compressPhotos: true,
  compressionSettings: {
    quality: 80,
    formats: ['.webp', '.avif'],
    inputFormats: ['.jpg', '.jpeg', '.png'],
    preserveOriginal: true
  },
  
  // File exclusion
  excludeFiles: [
    '.pdf',
    '.zip',
    'draft-*',
    '*-WIP.*',
    'README.md'
  ],
  
  // Template engines
  integrations: {
    nunjucks: true,
    liquid: true,
    mustache: false,
    vue: true,
    alpine: true
  },
  
  // Custom extensions
  hooks: {
    nunjucksEnv: (env) => {
      // Global variables
      env.addGlobal('currentYear', new Date().getFullYear());
      env.addGlobal('siteName', 'My Awesome Site');
      
      // Custom filters
      env.addFilter('shout', (str) => str.toUpperCase() + '!!!');
      
      env.addFilter('truncate', (str, length = 50) => {
        return str.length > length 
          ? str.substring(0, length) + '...' 
          : str;
      });
      
      env.addFilter('currency', (amount) => {
        return '$' + parseFloat(amount).toFixed(2);
      });
    },
    
    liquidEnv: (liquid) => {
      // Custom filters
      liquid.registerFilter('shout', (str) => str.toUpperCase() + '!!!');
      
      liquid.registerFilter('currency', (amount) => {
        return '$' + parseFloat(amount).toFixed(2);
      });
    }
  }
};
```

---

## Configuration by Project Type

### Blog/Content Site

```javascript
export default {
  siteName: "My Blog",
  srcDir: "src",
  outDir: "public",
  templateEngine: "nunjucks",

  minifyCSS: true,
  minifyHTML: true,
  cacheBustAssets: true,
  compressPhotos: true,
  compressionSettings: {
    quality: 80,
    formats: ['.webp'],
    inputFormats: ['.jpg', '.jpeg', '.png'],
    preserveOriginal: true
  },
  excludeFiles: ['draft-*'],
  integrations: {
    nunjucks: true,
    liquid: false,
    mustache: false,
    vue: false,
    alpine: false
  }
};
```

### Portfolio Site

```javascript
export default {
  siteName: "John Doe Portfolio",
  srcDir: "src",
  outDir: "public",
  templateEngine: "liquid",

  minifyCSS: true,
  minifyHTML: true,
  cacheBustAssets: true,
  compressPhotos: true,
  compressionSettings: {
    quality: 95,  // High quality for portfolio
    formats: ['.webp', '.avif'],
    inputFormats: ['.jpg', '.jpeg', '.png'],
    preserveOriginal: true
  },
  excludeFiles: ['.psd', '.ai', 'original-*'],
  integrations: {
    nunjucks: false,
    liquid: true,
    mustache: false,
    vue: true,  // For gallery
    alpine: false
  }
};
```

### Documentation Site

```javascript
export default {
  siteName: "Product Docs",
  srcDir: "src",
  outDir: "docs",
  templateEngine: "nunjucks",

  minifyCSS: true,
  minifyHTML: true,
  cacheBustAssets: false,  // Not needed for docs
  compressPhotos: false,   // Few images
  excludeFiles: ['*.map', 'README.md'],
  integrations: {
    nunjucks: true,
    liquid: false,
    mustache: false,
    vue: false,
    alpine: true  // For search/navigation
  }
};
```

### Corporate Site

```javascript
export default {
  siteName: "Acme Corp",
  srcDir: "src",
  outDir: "public",
  templateEngine: "nunjucks",

  minifyCSS: true,
  minifyHTML: true,
  cacheBustAssets: true,
  compressPhotos: true,
  compressionSettings: {
    quality: 85,
    formats: ['.webp', '.avif'],
    inputFormats: ['.jpg', '.jpeg', '.png'],
    preserveOriginal: true
  },
  excludeFiles: [
    '.pdf',
    'internal-*',
    '*-confidential.*'
  ],
  integrations: {
    nunjucks: true,
    liquid: false,
    mustache: false,
    vue: true,
    alpine: true
  }
};
```

---

## Environment-Specific Configuration

You can create different configs for development and production:

### Using Environment Variables

```javascript
// campsite.config.js
const isDev = process.env.NODE_ENV === 'development';

export default {
  siteName: "My Site",
  srcDir: "src",
  outDir: isDev ? "dev-build" : "public",
  minifyCSS: !isDev,
  minifyHTML: !isDev,
  cacheBustAssets: !isDev,
  compressPhotos: !isDev
};
```

### Separate Config Files

**campsite.config.dev.js:**
```javascript
export default {
  siteName: "My Site [DEV]",
  outDir: "dev-build",
  minifyCSS: false,
  minifyHTML: false,
  cacheBustAssets: false,
  compressPhotos: false
};
```

**campsite.config.prod.js:**
```javascript
export default {
  siteName: "My Site",
  outDir: "public",
  minifyCSS: true,
  minifyHTML: true,
  cacheBustAssets: true,
  compressPhotos: true
};
```

---

## Validation Tips

### Check Your Config

```bash
camper check
```

This validates:
- Config file exists and loads without errors
- `outDir`, `staticDir` and `srcDir` don't overlap
- `siteUrl` isn't still the placeholder
- Required directories exist
- Dependencies are installed

`camper check` exits with code `1` if it finds problems, so you can use it in CI or have an AI agent run it after making changes.

### Test Your Build

```bash
# Development build
camper dev

# Production build
camper build

# Test production build
camper preview
```

---

## Additional Resources

- [Extending CampsiteJS](/docs/essentials/extending) - Custom hooks and filters
- [Photo Compression](/docs/assets/photo-compression) - Image optimization
- [File Exclusion](/docs/essentials/file-exclusion) - Skip files during build
- [CLI Commands](/docs/cli/commands) - All available commands

---

**Next Steps:**
- [Extending CampsiteJS](/docs/essentials/extending) - Add custom functionality
- [Collections](/docs/essentials/collections) - Work with data
- [Deploying](/docs/getting-started/deploying) - Launch your site
