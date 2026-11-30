// @ts-check
import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import auth from "auth-astro";
import babel from "@rolldown/plugin-babel";
import { fileURLToPath } from "node:url";

const site = process.env.WEBSITE_HOST || "https://gitstory.app";

export default defineConfig({
  site,
  output: "static",
  // /about is served from about.html (no trailing-slash redirect), like Next.
  build: { format: "file" },
  trailingSlash: "never",
  // No Astro sessions (auth uses its own JWT cookie), so no SESSION KV.
  session: false,
  adapter: cloudflare({ imageService: "passthrough" }),
  integrations: [
    react(),
    // The /api/auth/[...auth] endpoint lives in src/pages (400 on unknown actions).
    auth({ injectEndpoints: false }),
    sitemap({
      filter: (page) => !/\/(404|repo-not-found)\/?$/.test(page),
      changefreq: "daily",
      priority: 0.7,
      lastmod: new Date(),
      // next-sitemap listed the home page without a trailing slash.
      serialize: (item) => ({ ...item, url: item.url.replace(/\/$/, "") }),
    }),
  ],
  vite: {
    resolve: {
      alias: {
        "parse-link-header": fileURLToPath(new URL("./src/lib/parse-link-header.js", import.meta.url)),
      },
    },
    plugins: [
      // Deterministic styled-components class names on server and client
      // (what Next's compiler.styledComponents did).
      babel({
        include: /\/(components|src)\/.*\.tsx$/,
        exclude: /node_modules/,
        plugins: [["babel-plugin-styled-components", { ssr: true, displayName: false, fileName: false, pure: false }]],
      }),
    ],
  },
});
