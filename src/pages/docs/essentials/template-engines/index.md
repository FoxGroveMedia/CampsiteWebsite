---
title: Template Engines
subtitle: Essentials
layout: docs.njk
description: Choose the right templating language for your CampsiteJS project.
---

CampsiteJS lets you choose the templating language that best fits your project. You set your preference in `campsite.config.js`.

## Quick Comparison

| Engine      | Best For                              | Logic Level     | Learning Curve | Recommended For          |
|-------------|---------------------------------------|-----------------|----------------|--------------------------|
| **Nunjucks**    | Most sites, reusable components       | High            | Medium         | Default choice           |
| **Liquid**      | Content-focused sites, simplicity     | Medium          | Low            | Blogs & marketing sites  |
| **Mustache**    | Strict separation of logic & content  | Very Low        | Low            | Simple or legacy projects|
| **Markdown**    | Writing-focused content               | None            | Very Low       | Documentation & blogs    |

> **Markdown** is always available — even if you choose another engine. You can use `.md` files directly or enable `markdown: true` in frontmatter to process other templates as Markdown.

## Configuration

```javascript
export default {
  templateEngine: 'nunjucks', // 'nunjucks' | 'liquid' | 'mustache'
};
```

## Engine Details

### Nunjucks (Default)
Nunjucks is powerful and flexible. It supports template inheritance, macros, custom filters, and more.

**Campsite notes:**
- Excellent support for layouts and partials
- Custom filters and globals can be added via the `nunjucksEnv` hook

**Official docs:** [Nunjucks Documentation](https://mozilla.github.io/nunjucks/)

### Liquid
Liquid is simple and readable. It was originally created by Shopify.

**Campsite notes:**
- Great for teams that prefer less logic in templates
- Good balance of power and simplicity

**Official docs:** [Liquid Documentation](https://shopify.github.io/liquid/)

### Mustache
Mustache is a logic-less template language. It forces you to keep logic out of your templates.

**Campsite notes:**
- Very strict — no conditionals or loops in the template itself
- Useful when you want maximum separation

**Official docs:** [Mustache Documentation](https://mustache.github.io/)

### Markdown
Markdown is supported out of the box for content.

**Campsite notes:**
- Use `.md` files for pages
- Enable `markdown: true` in frontmatter to process Nunjucks/Liquid output as Markdown
- Works great with collections and data

**Tip:** Many documentation and blog sites use `templateEngine: 'nunjucks'` + Markdown content via frontmatter.

## Template variables

These are available in every page and layout, in every engine:

| Variable | What it holds |
| --- | --- |
| `page` | The current page's front matter (`page.title`, `page.description`, …) plus `page.path`, its URL |
| `site` | `site.name` and `site.config` from `campsite.config.js`, plus any keys in `src/collections/site.json` |
| `collections` | Every JSON file in `src/collections/` (and `src/data/`): `collections.team` |
| `content` | Inside a layout: the rendered page. Output it with `{{ content | safe }}` |
| `isActive` | `{{ item.url | isActive(page.path) }}` is true for the current page, for navigation menus |

Each collection is also available by its own name (`team`), unless the name is reserved. See [Reserved names](/docs/essentials/collections#reserved-names).

`frontmatter` is an older name for `page` and holds exactly the same object, so `{{ frontmatter.title }}` and `{{ page.title }}` print the same value. Use `page` in new templates.

## Layouts

A page chooses a layout with `layout:` in its front matter. Inside the layout, `content` is the rendered page:

```njk
---
title: About us
layout: base.njk
---
<h1>{{ page.title }}</h1>
```

```njk
{# src/layouts/base.njk #}
<!doctype html>
<html lang="en">
<head><title>{{ page.title }} | {{ site.name }}</title></head>
<body>{{ content | safe }}</body>
</html>
```

<a id="nested-layouts"></a>

### Nested layouts

A layout can wrap itself in another layout by setting `layout:` in its **own** front matter. This works with Nunjucks, Liquid and Mustache layouts:

```njk
---
layout: base.njk
section: Blog
---
{# src/layouts/post.njk #}
<article class="post">
  <p class="eyebrow">{{ page.section }}</p>
  {{ content | safe }}
</article>
```

A page using `layout: post.njk` is rendered inside `post.njk`, and that result is rendered inside `base.njk`. Other front matter in a layout (like `section` above) acts as a default for `page.*`; the page's own front matter wins. Layouts can nest up to 10 levels deep, and a loop (`a.njk` → `b.njk` → `a.njk`) stops the build with a clear error.

Nunjucks layouts can also use template inheritance with blocks:

```njk
{# src/layouts/docs.njk #}
{% extends "base.njk" %}
{% block content %}
  <nav>…</nav>
  {{ content | safe }}
{% endblock %}
```

For this to work, `base.njk` wraps its `{{ content | safe }}` in `{% block content %}…{% endblock %}`.

## Which Should You Choose?

- **Just starting?** → Start with **Nunjucks**.
- **Writing lots of content?** → Use **Nunjucks + Markdown**.
- **Want maximum simplicity?** → Try **Liquid**.
- **Prefer almost no logic in templates?** → Go with **Mustache**.

You can always change `templateEngine` later — your existing templates will just stop working until you update them.
