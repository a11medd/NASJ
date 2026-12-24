import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import sharp from "sharp";
import { defineConfig, type Plugin } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Automatically regenerates `public/og-image.jpg` (1200x630 JPEG for WhatsApp/OG)
 * from `src/assets/couple-portrait.webp` whenever the portrait image changes.
 */
function syncOgImageFromPortrait(): Plugin {
  const srcPortrait = path.resolve(__dirname, "src/assets/couple-portrait.webp");
  const outOg = path.resolve(__dirname, "public/og-image.jpg");

  async function sync() {
    if (!fs.existsSync(srcPortrait)) return;
    fs.mkdirSync(path.dirname(outOg), { recursive: true });
    const srcMtime = fs.statSync(srcPortrait).mtimeMs;
    const outMtime = fs.existsSync(outOg) ? fs.statSync(outOg).mtimeMs : 0;
    if (outMtime >= srcMtime) return;

    await sharp(srcPortrait)
      .resize(1200, 630, { fit: "cover", position: "attention" })
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(outOg);
  }

  return {
    name: "sync-og-image-from-portrait",
    async buildStart() {
      await sync();
    },
    configureServer(server) {
      server.watcher.add(srcPortrait);
      server.watcher.on("change", (changed) => {
        if (path.resolve(changed) === srcPortrait) {
          void sync();
        }
      });
    },
  };
}

/**
 * Injects SEO & WhatsApp Open Graph metadata from `site-meta.json` into index.html.
 */
function injectSiteMeta(): Plugin {
  return {
    name: "inject-site-meta",
    transformIndexHtml(html) {
      const metaPath = path.resolve(__dirname, "site-meta.json");
      const fallback = {
        pageTitle: "Wedding Invitation",
        ogTitle: "You're Invited · Wedding Celebration",
        ogSiteName: "Event Pro Invitations",
        description: "Together with their families, warmly invite you to celebrate their wedding.",
        siteUrl: "https://your-wedding-site.vercel.app/",
        ogImage: "https://your-wedding-site.vercel.app/og-image.jpg",
        themeColor: "#2D3A2E",
      };
      const meta = fs.existsSync(metaPath)
        ? { ...fallback, ...JSON.parse(fs.readFileSync(metaPath, "utf-8")) }
        : fallback;

      return html
        .replace(/__PAGE_TITLE__/g, meta.pageTitle)
        .replace(/__OG_TITLE__/g, meta.ogTitle)
        .replace(/__OG_SITE_NAME__/g, meta.ogSiteName)
        .replace(/__META_DESCRIPTION__/g, meta.description)
        .replace(/__SITE_URL__/g, meta.siteUrl)
        .replace(/__OG_IMAGE__/g, meta.ogImage)
        .replace(/__THEME_COLOR__/g, meta.themeColor);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), syncOgImageFromPortrait(), injectSiteMeta()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react")) return "vendor-react";
          if (id.includes("src/lib/inviteTranslations")) return "data-invite-i18n";
          if (id.includes("src/lib/songLibrary")) return "data-song-library";
          if (id.includes("src/studioI18n")) return "data-studio-i18n";
          return undefined;
        },
      },
    },
  },
});
