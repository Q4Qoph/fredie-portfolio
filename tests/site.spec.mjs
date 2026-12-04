/* global document */
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("public routes, links and metadata", async ({ page, request }) => {
  for (const path of [
    "/",
    "/work",
    "/work/konya360",
    "/work/zoe-bible",
    "/notebook",
    "/about",
    "/resume",
    "/now",
    "/colophon",
  ]) {
    expect((await page.goto(path)).status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
      "href",
      "https://fredie.techover.pro" + path,
    );
    const links = await page
      .locator('a[href^="/"]')
      .evaluateAll((items) => items.map((item) => item.getAttribute("href")));
    for (const href of new Set(links))
      expect((await request.get(href)).ok(), href).toBeTruthy();
  }
  await page.goto("/resume");
  await expect(
    page.getByRole("link", { name: "Download résumé (PDF)" }),
  ).toHaveCount(0);
  expect((await page.goto("/unknown-page")).status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
});

test("only public entries are indexed", async ({ request }) => {
  const index = await request.get("/sitemap-index.xml");
  expect(index.ok()).toBeTruthy();
  const map = await request.get("/sitemap-0.xml");
  const sitemap = await map.text();
  expect(sitemap).toContain("/work/konya360");
  expect(sitemap).toContain("/work/zoe-bible");
  const feed = await request.get("/rss.xml");
  expect(feed.ok()).toBeTruthy();
  const rss = await feed.text();
  expect(rss).not.toContain("<item>");
  for (const path of [
    "/work/fleet-management",
    "/work/africa-autopart",
    "/work/simple-db",
    "/work/dukalens-ai",
    "/notebook/building-a-simple-database",
    "/uses",
  ]) {
    expect((await request.get(path)).status()).toBe(404);
    expect(sitemap).not.toContain(path);
    expect(rss).not.toContain(path);
  }
  expect(sitemap).not.toContain("/404");
});

test("responsive routes and three theme preferences", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  const theme = page.getByRole("combobox", { name: "Color theme" });
  await expect(theme).toHaveValue("system");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  for (const preference of ["light", "dark"]) {
    await theme.focus();
    await page.keyboard.press(preference === "light" ? "Home" : "End");
    if (preference === "light") await page.keyboard.press("ArrowDown");
    await expect(theme).toHaveValue(preference);
    await page.reload();
    await expect(theme).toHaveValue(preference);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations).toEqual([]);
  }
  await theme.selectOption("system");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "/",
      "/work",
      "/work/zoe-bible",
      "/notebook",
      "/about",
      "/resume",
      "/now",
      "/colophon",
    ]) {
      await page.goto(path);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path,
      ).toBeLessThanOrEqual(width);
    }
  }
});
