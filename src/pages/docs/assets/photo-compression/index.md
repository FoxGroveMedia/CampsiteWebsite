---
title: Photo Compression
subtitle: Assets
layout: docs.njk
description: Automatic image optimization in CampsiteJS - convert JPG/PNG to modern WebP and AVIF formats and serve them with automatic picture tags.
---

> CampsiteJS includes built-in photo compression that converts your images to modern, optimized formats during the build, then rewrites your HTML so browsers actually use them. You write plain `<img>` tags; visitors get smaller files and faster pages.

## Overview

When enabled, production builds:

1. Convert the JPEG and PNG files from your `static/` folder to **WebP** and/or **AVIF** using [Sharp](https://sharp.pixelplumbing.com/), at full size and in several smaller **widths** (640, 1280 and 1920px by default).
2. Wrap each local `<img>` in a `<picture>` element whose `srcset` lists those files, so each browser downloads the smallest one that fits the screen. Your original stays as the fallback.

A phone no longer downloads a 2400px photo: it gets the 640px or 1280px version in AVIF or WebP, often 70–90% smaller.

Development builds (`camper dev`) skip both steps so rebuilds stay fast. Production builds cache the generated files, so only new or changed photos are re-encoded.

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
    pictureElements: true,
    widths: [640, 1280, 1920]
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
| `widths`           | `[640, 1280, 1920]`          | Extra widths (px) to generate. Only widths smaller than the original are created. `[]` turns resizing off |
| `sizes`            | `'100vw'`                    | Default `sizes` for images that don't set their own (see below) |

<a id="automatic-picture-tags"></a>

## Automatic picture tags

Write images the simple way:

```html
<img src="/images/hero.jpg" alt="Our campsite at sunrise" loading="lazy">
```

After `camper build`, the page contains:

```html
<picture>
  <source type="image/avif"
    srcset="/images/hero-640w.avif 640w, /images/hero-1280w.avif 1280w, /images/hero-1920w.avif 1920w, /images/hero.avif 2400w"
    sizes="100vw">
  <source type="image/webp"
    srcset="/images/hero-640w.webp 640w, /images/hero-1280w.webp 1280w, /images/hero-1920w.webp 1920w, /images/hero.webp 2400w"
    sizes="100vw">
  <img src="/images/hero.jpg" alt="Our campsite at sunrise" loading="lazy">
</picture>
```

Browsers pick the first format they support (AVIF, then WebP), then the smallest width that covers the image's display size on that screen. Older browsers fall back to the original. All your `<img>` attributes (`alt`, `class`, `loading`, `width`, `height`) stay on the `<img>`.

An image is only wrapped when an optimized version actually exists next to it. CampsiteJS leaves these alone:

- Remote images (`https://…`, `//cdn…`) and `data:` URLs
- Images already inside a `<picture>` element
- Images with their own `srcset`
- Any image with a `data-no-picture` attribute

```html
<img src="/images/logo.png" alt="Logo" data-no-picture>
```

To turn wrapping off entirely, set `pictureElements: false`. The optimized files are still generated, and you can reference them yourself.

> **Styling tip:** `<picture>` is an inline element, so most layouts are unaffected. If you have CSS that targets direct children, like `.card > img`, change it to `.card img`. If you animate or transform an element's direct children (for example a reveal effect on `.reveal > *`) and an image is one of them, add `.reveal > picture { display: block; }`, because transforms don't apply to inline elements.

<a id="responsive-sizes"></a>

## Responsive sizes

`sizes` tells the browser how wide the image will be displayed, so it can choose a file before the page's CSS has loaded. The default, `100vw` (the full width of the screen), is right for hero and full-width images and safe for everything else, but it makes browsers pick larger files than needed for smaller images.

Set `sizes` on any `<img>` that isn't full-width:

```html
<!-- Half the page on desktop, full width on phones -->
<img src="/images/team.jpg" alt="Our team" sizes="(min-width: 1024px) 50vw, 100vw">

<!-- A card in a three-column grid -->
<img src="/images/card.jpg" alt="" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw">
```

Or change the default for every image with `compressionSettings.sizes`.

Resized files are named after their width: `hero.jpg` produces `hero-640w.avif`, `hero-1280w.webp`, and so on, next to the original in `public/`. An image is never enlarged: a 1000px photo gets only a 640px version plus its full size.

## Build cache

Encoding images, especially AVIF, is the slowest part of a build. CampsiteJS stores every generated image in `node_modules/.cache/campsite/images`, keyed by the photo's contents and the quality setting, and copies it from there on the next build. Only new or changed photos are re-encoded:

```
✓ Generated 112 image(s) (112 reused from cache)
```

Entries for photos you've removed or changed are deleted automatically. To force everything to be re-encoded, delete `node_modules/.cache/campsite`. On CI and hosting platforms, caching `node_modules` between builds keeps builds fast there too.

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
- Add photos at the largest size you'll ever display (about 2400px wide is plenty). CampsiteJS creates the smaller sizes for you.
- Set `sizes` on images that aren't full-width, so browsers pick smaller files.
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

- Lower the `quality` setting (try 70–75). The same `quality` is used for every format, and AVIF's scale is stricter: at `quality: 80`, AVIF files can be as large as an already-compressed JPEG. If your AVIF files aren't smaller than the originals, try `quality: 60–65`, or use `.webp` only.
- Set `sizes` on images that aren't full-width.
- Check `widths` isn't set to `[]`.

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
