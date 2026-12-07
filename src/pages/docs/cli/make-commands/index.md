---
title: Make Commands
subtitle: CLI Reference
layout: docs.njk
description: Complete guide to CampsiteJS content creation commands - create pages, posts, layouts, and more with ease.
---

<a id="overview"></a>

## Make Commands Overview

Make commands in CampsiteJS provide a quick way to create content files with proper structure and naming. All make commands follow the pattern:

```bash
camper make:<type> <name> [name2, name3, ...]
```

<a id="features"></a>

### Key Features

✅ **Batch creation** - Create multiple files at once with comma separation  
✅ **Smart defaults** - Uses your `templateEngine` setting for extensions  
✅ **Extension override** - Specify custom extensions (e.g., `test.md`)  
✅ **Prevents overwrites** - Skips existing files with warnings  
✅ **Auto-slugification** - Converts names to lowercase with hyphens  
✅ **Smart content** - Generates appropriate boilerplate based on type  

<a id="extension-logic"></a>

### Extension Priority

File extensions are determined by:

1. **User-provided extension** (e.g., `make:page test.liquid`)
2. **Template engine from config** (e.g., `templateEngine: "nunjucks"` → `.njk`)

**Extension mapping:**
- `nunjucks` → `.njk`
- `liquid` → `.liquid`
- `mustache` → `.mustache`
- Markdown → `.md` (when explicitly requested)

---

<a id="make-page"></a>

## `camper make:page`

Creates a page in `src/pages/`. Pages get their own folder by default, so they're served at clean URLs like `/about/`.

### Basic Usage

```bash
camper make:page about                  # one page
camper make:page home, about, contact   # several pages
camper make:page services/soil-testing  # nested page
camper make:page blog.md                # Markdown page
camper make:page contact --flat         # one file, no folder
```

| You run | File created | URL |
| --- | --- | --- |
| `camper make:page about` | `src/pages/about/index.njk` | `/about/` |
| `camper make:page services/soil` | `src/pages/services/soil/index.njk` | `/services/soil/` |
| `camper make:page about --flat` | `src/pages/about.njk` | `/about.html` |
| `camper make:page index` | `src/pages/index.njk` | `/` |
| `camper make:page blog/index` | `src/pages/blog/index.njk` | `/blog/` |

The extension comes from your `templateEngine` (`.njk` for Nunjucks) unless you type one, like `about.md` or `about.liquid`. Names are turned into URL-friendly slugs, and the title is taken from the last part of the name: `services/soil-testing` gets `title: Soil testing`.

### Generated Content

**For template files (.njk, .liquid, .mustache):**
```njk
---
layout: base.njk
title: About
---

<h1>About</h1>
<p>Your new page content goes here.</p>
```

**For Markdown files (.md):**
```md
---
layout: base.njk
title: Blog
---

# Blog

Your new page content goes here.
```

---

<a id="make-post"></a>

## `camper make:post`

Creates a blog post in its own folder under `src/pages/blog/`, with date and author front matter. Like `make:page`, it accepts `--flat`, nested names and a custom extension.

### Basic Usage

```bash
# Single post
camper make:post my-first-post

# Multiple posts
camper make:post hello-world, getting-started, tips-and-tricks
```

### Examples

```bash
camper make:post introducing-campsitejs
# Creates: src/pages/blog/introducing-campsitejs/index.njk
# URL:     /blog/introducing-campsitejs/

camper make:post introducing-campsitejs --flat
# Creates: src/pages/blog/introducing-campsitejs.njk
# URL:     /blog/introducing-campsitejs.html
```

### Generated Content

```njk
---
layout: base.njk
title: Introducing campsitejs
date: 2026-01-15
author: Your Name
---

<h1>Introducing campsitejs</h1>
<p>Your blog post content goes here.</p>
```

**Note:** Posts automatically include:
- Today's date in `YYYY-MM-DD` format
- An `author` field to fill in
- `layout: base.njk`. To give posts their own look, create a `post.njk` layout that nests inside `base.njk` (see [Nested layouts](/docs/essentials/template-engines#nested-layouts)) and change the layout line.

---

<a id="make-layout"></a>

## `camper make:layout`

Creates layout templates in `src/layouts/`.

### Basic Usage

```bash
# Single layout
camper make:layout post

# Multiple layouts
camper make:layout post, portfolio, landing
```

### Examples

```bash
camper make:layout docs
# Creates: src/layouts/docs.njk
```

### Generated Content

```njk
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{ title }} | {{ site.name }}</title>
</head>
<body>
  {% block content %}
    {{ content | safe }}
  {% endblock %}
</body>
</html>
```

---

<a id="make-component"></a>

## `camper make:component`

Creates reusable components in `src/components/`.

### Basic Usage

```bash
# Single component
camper make:component button

# Multiple components
camper make:component card, modal, dropdown
```

### Examples

```bash
camper make:component hero-section
# Creates: src/components/hero-section.njk
```

### Generated Content

```njk
{# Component: Hero Section #}
<div class="hero-section">
  <!-- Component content -->
</div>
```

---

<a id="make-partial"></a>

## `camper make:partial`

Creates partial templates in `src/partials/`.

### Basic Usage

```bash
# Single partial
camper make:partial navbar

# Multiple partials
camper make:partial header, footer, sidebar
```

### Examples

```bash
camper make:partial navigation
# Creates: src/partials/navigation.njk
```

### Generated Content

```njk
{# Partial: Navigation #}
<nav>
  <!-- Navigation content -->
</nav>
```

**Using in templates:**
```njk
{% include "partials/navigation.njk" %}
```

---

<a id="make-collection"></a>

## `camper make:collection`

Creates JSON data collections in `src/collections/`.

### Basic Usage

```bash
# Single collection
camper make:collection products

# Multiple collections
camper make:collection team, services, testimonials
```

### Examples

```bash
camper make:collection team
# Creates: src/collections/team.json
```

### Generated Content

```json
[
  {
    "id": 1,
    "name": "Example Item",
    "description": "Example description"
  }
]
```

**Accessing in templates:**
```njk
{% for member in collections.team %}
  <div>{{ member.name }}</div>
{% endfor %}
```

---

<a id="advanced-usage"></a>

## Advanced Usage

### Nested Pages

Pages and posts can be nested by including the path:

```bash
camper make:page blog/2024/hello-world
# Creates: src/pages/blog/2024/hello-world/index.njk
# URL:     /blog/2024/hello-world/
```

Layouts, components, partials and collections are always created at the top of their folder (`src/components/product-card.njk`), using the last part of the name.

### Mixed Extensions in Batch

Each file can have its own extension:

```bash
camper make:page about.njk, blog.md, services.liquid
```

### Output Examples

Each new page or post is printed with the URL it will be served at:

**Success:**
```
🏕️  Creating 3 page(s)...

  ✅ src/pages/home/index.njk → /home/
  ✅ src/pages/about/index.njk → /about/
  ✅ src/pages/contact/index.njk → /contact/

✅ Created 3 page(s)
```

**With skips:**
```
🏕️  Creating 3 page(s)...

  ✅ src/pages/home/index.njk → /home/
  ⚠️  Skipped src/pages/about/index.njk (already exists)
  ✅ src/pages/contact/index.njk → /contact/

✅ Created 2 page(s)
⚠️  Skipped 1 existing file(s)
```

---

<a id="tips"></a>

## Tips & Best Practices

### Naming Conventions

- **Use kebab-case**: `my-awesome-page` not `my_awesome_page` or `MyAwesomePage`
- **Be descriptive**: `user-profile` better than `page1`
- **Group by type**: Use subdirectories for organization

### File Organization

```
src/
├── pages/
│   ├── index.njk          → /
│   ├── about/
│   │   └── index.njk      → /about/
│   └── blog/
│       ├── index.njk      → /blog/
│       └── hello-world/
│           └── index.njk  → /blog/hello-world/
├── layouts/
│   ├── base.njk
│   ├── post.njk
│   └── docs.njk
├── partials/
│   ├── header.njk
│   ├── footer.njk
│   └── sidebar.njk
├── components/
│   └── ui/
│       ├── button.njk
│       └── card.njk
└── collections/
    ├── site.json
    ├── navbar.json
    └── team.json
```

### Template Engine Selection

Match your make commands to your config:

**campsite.config.js:**
```js
export default {
  templateEngine: "nunjucks", // or "liquid", "mustache"
  // ...
}
```

**Commands automatically use the right extension:**
```bash
camper make:page about
# With nunjucks: creates about.njk
# With liquid: creates about.liquid
# With mustache: creates about.mustache
```

---

<a id="reference"></a>

## Quick Reference

| Command | Creates In | Purpose |
|---------|-----------|---------|
| `make:page` | `src/pages/` | Regular pages |
| `make:post` | `src/pages/blog/` | Blog posts with metadata |
| `make:layout` | `src/layouts/` | Layout templates |
| `make:component` | `src/components/` | Reusable components |
| `make:partial` | `src/partials/` | Template partials |
| `make:collection` | `src/collections/` | JSON data files |

---

<a id="next-steps"></a>

## Next Steps

- **[All Commands](/docs/cli/commands)** - Complete CLI reference
- **[Collections Guide](/docs/essentials/collections)** - Working with data
- **[Partials Guide](/docs/essentials/partials)** - Reusable templates

---

⛺ **Pro Tip**: Create files in bulk to scaffold your site quickly: `camper make:page home, about, services, contact, blog`
