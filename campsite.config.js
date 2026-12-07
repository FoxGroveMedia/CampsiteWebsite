export default {
  siteName: "CampsiteJS",
  siteUrl: "https://campsitejs.dev",
  srcDir: "src",       // pages, layouts, partials, collections
  staticDir: "static", // static assets, copied as-is (style.css is compiled here by Tailwind)
  outDir: "public",    // build output (generated; deploy this folder)
  templateEngine: "nunjucks",
  minifyCSS: false,
  minifyHTML: false,
  cacheBustAssets: false,
  excludeFiles: ['.pdf'],
  compressPhotos: false,
  compressionSettings: {
    quality: 80,
    formats: [".webp", ".avif"],
    inputFormats: [".jpg", ".jpeg", ".png"],
    preserveOriginal: true
  },
  integrations: {
    alpine: true,
    liquid: true,
    mustache: false,
    nunjucks: true,
    vue: false
  },
  hooks: {
    nunjucksEnv: (env) => {
      env.addGlobal('currentYear', new Date().getFullYear());
    }
  }
};