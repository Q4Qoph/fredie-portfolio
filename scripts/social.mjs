/* global document, process */
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium } from "@playwright/test";
const require = createRequire(import.meta.url);
const font = async (family) =>
  (
    await readFile(
      require.resolve(
        `@fontsource-variable/${family}/files/${family}-latin-wght-normal.woff2`,
      ),
    )
  ).toString("base64");
const serif = await font("source-serif-4");
const sans = await font("inter");
const browser = await chromium.launch({
  executablePath: process.env.PORTFOLIO_CHROMIUM,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  await page.setContent(`<style>
    @font-face {font-family: Serif;src:url(data:font/woff2;base64,${serif});font-weight:200 900}
    @font-face {font-family: Inter;src:url(data:font/woff2;base64,${sans});font-weight:100 900}
    body {background:#f9f9f5;color:#202821;margin:0;padding:78px 96px;font:26px Inter,sans-serif}
    header {font:650 42px Serif,serif;color:#426a52;border-bottom:1px solid #dddfd6;padding-bottom:20px}
    main {padding-top:100px}
    h1 {font:600 90px/1.1 Serif,serif;letter-spacing:-3px;margin:16px 0}
    p {color:#426a52;margin:0}
    </style><header>fn.</header><main><p>Software engineer / Mombasa, Kenya</p><h1>Fredie Nyandiek.</h1><p>Selected work and an engineering notebook</p></main>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "public/social.png" });
} finally {
  await browser.close();
}
