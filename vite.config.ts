import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Injects SEO & WhatsApp Open Graph metadata from `site-meta.json` into index.html.
 */
function injectSiteMeta(): Plugin {
  return {
    name: "inject-site-meta",
    transformIndexHtml(html) {
      const metaPath = path.resolve(__dirname, "site-meta.json");
      const fallback = {
        pageTitle: "نَسج. NASJ — صمّم لحظتك مع نَسج",
        ogTitle: "نَسج. NASJ · صمّم لحظتك مع نَسج",
        ogSiteName: "نَسج. NASJ",
        description: "صمّم لحظتك مع نَسج — دعوات إلكترونية بطابع كلاسيكي فاخر بتعديل مباشر وفوري.",
        siteUrl: "https://nasj-seven.vercel.app/",
        ogImage: "https://nasj-seven.vercel.app/og-image.jpg?v=5",
        themeColor: "#F8F4EC",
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
  plugins: [react(), tailwindcss(), injectSiteMeta()],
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
