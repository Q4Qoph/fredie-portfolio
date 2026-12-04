import { URL } from "node:url";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
export default defineConfig({
  site: "https://fredie.techover.pro",
  trailingSlash: "never",
  build: { format: "file" },
  integrations: [
    sitemap({ filter: (url) => !new URL(url).pathname.startsWith("/404") }),
  ],
  markdown: {
    shikiConfig: { themes: { light: "github-light", dark: "github-dark" } },
  },
});
