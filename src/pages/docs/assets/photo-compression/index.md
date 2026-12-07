---
title: Photo Compression
subtitle: Assets
layout: docs.njk
description: Automatic image optimization in CampsiteJS - convert JPG/PNG to modern WebP and AVIF formats and serve them with automatic picture tags.
---

> CampsiteJS includes built-in photo compression that converts your images to modern, optimized formats during the build, then rewrites your HTML so browsers actually use them. You write plain `<img>` tags; visitors get smaller files and faster pages.

## Overview

When enabled, production builds:

1. Convert the JPEG and PNG files from your `static/` folder to **WebP** and/or **AVIF** using [Sharp](https://sharp.pixelplumbing.com/). This often cuts file sizes by 30–70% while keeping visual quality.
2. Wrap each local `<img>` in a `<picture>` element that offers those smaller versions, keeping your original as the fallback.

Development builds (`camper dev`) skip both steps so rebuilds stay fast.

## Configuration

Enable photo compression in `campsite.config.js`:

```javascript
export default {
  compressPhotos: true,
  compressionSettings: {
    quality: 80,
    formats: ['.webp', '.avif'],
    inputFormats: ['.jpg', '.jpeg', '.png'],
    preserveOriginal: true,
    pictureElements: true
  }
};
```

### Key Options

| Option             | Default                      | Description |
|--------------------|------------------------------|-------------|
| `compressPhotos`   | `false`                      | Enable the feature |
| `quality`          | `80`                         | Quality level (0–100). 80 is a good default |
| `formats`          | `['.webp']`                  | Output formats (`'.webp'`, `'.avif'`) |
| `inputFormats`     | `['.jpg', '.jpeg', '.png']`  | Which source images to convert |
| `preserveOriginal` | `true`                       | Keep the original file alongside optimized versions |
| `pictureElements`  | `true`                       | Wrap `<img>` tags in `<picture>` so the optimized versions are served |

## Automatic picture tags

Write images the simple way:

```html
<img src="/images/hero.jpg" alt="Our campsite at sunrise" loading="lazy">
```

After `camper build`, the page contains:

```html
<picture>
  <source type="image/avif" srcset="/images/hero.avif">
  <source type="image/webp" srcset="/images/hero.webp">
  <img src="/images/hero.jpg" alt="Our campsite at sunrise" loading="lazy">
</picture>
```

Browsers pick the first format they support (AVIF, then WebP) and older browsers fall back to the original. All your `<img>` attributes (`alt`, `class`, `loading`, `width`, `height`) stay on the `<img>`.

An image is only wrapped when an optimized version actually exists next to it. CampsiteJS leaves these alone:

- Remote images (`https://…`, `//cdn…`) and `data:` URLs
- Images already inside a `<picture>` element
- Images with their own `srcset`
- Any image with a `data-no-picture` attribute

```html
<img src="/images/logo.png" alt="Logo" data-no-picture>
```

To turn wrapping off entirely, set `pictureElements: false`. The optimized files are still generated, and you can reference them yourself.

> **Styling tip:** `<picture>` is an inline element, so most layouts are unaffected. If you have CSS that targets direct children, like `.card > img`, change it to `.card img`.

> **Background images** in CSS aren't rewritten. Reference the `.webp` file directly, or use `image-set()`.

## Recommended Setup

For most sites:

```javascript
export default {
  compressPhotos: true,
  compressionSettings: {
    quality: 80,
    formats: ['.webp', '.avif'],
    preserveOriginal: true
  }
};
```

This produces both WebP and AVIF versions, keeps the originals as fallbacks, and serves the best format automatically.

## Format Recommendations

- **WebP**: excellent browser support and good compression. A great default.
- **AVIF**: even smaller files, with slightly less browser support. Offered first when both are enabled.

## Quality & Performance Tips

- `quality: 80` works well for most websites. Use 90+ for photography sites.
- Resize large images before adding them to your project (for example, hero images at about 1920px wide).
- Keep `preserveOriginal: true` so older browsers always have a fallback.
- Add `loading="lazy"` to images below the fold.
- Use [`excludeFiles`](/docs/essentials/file-exclusion) to keep source files you don't want published out of the build entirely.

## Troubleshooting

### Compression not running

- Check `compressPhotos: true` in your config.
- Compression only runs in `camper build` and `camper preview`, not `camper dev`.
- Verify Sharp is installed: `npm install sharp --save-dev`.

### Images not being wrapped in `<picture>`

- Check the `src` points to a local file in one of your `inputFormats` (`.jpg`, `.jpeg`, `.png`).
- Make sure the image file is in `static/` so it's copied and converted.
- Check the `<img>` doesn't already have a `srcset` or `data-no-picture`.
- Check `pictureElements` isn't set to `false`.

### Large file sizes

- Lower the `quality` setting (try 70–75).
- Enable both `.webp` and `.avif`.
- Pre-resize images before adding them to your project.

## Example: Blog Post with Featured Image

```njk
---
title: My Blog Post
featuredImage: /images/blog/post-hero.jpg
---

<article>
  <img src="{{ page.featuredImage }}" alt="{{ page.title }}" class="featured-image">
  <h1>{{ page.title }}</h1>
  {{ content | safe }}
</article>
```

The production build serves AVIF/WebP versions of the featured image automatically.

## Additional Resources

- [Sharp Documentation](https://sharp.pixelplumbing.com/)
- [WebP on Can I Use](https://caniuse.com/webp)
- [AVIF on Can I Use](https://caniuse.com/avif)
- [MDN: &lt;picture&gt; element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/picture)
