/* global process */
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://127.0.0.1:18471",
    launchOptions: { executablePath: process.env.PORTFOLIO_CHROMIUM },
  },
  webServer: {
    command: "npm run build && npm run preview -- --ip 127.0.0.1 --port 18471",
    url: "http://127.0.0.1:18471",
    timeout: 120000,
    reuseExistingServer: false,
  },
});
