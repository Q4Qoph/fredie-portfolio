/* global document, localStorage */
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
  const download = page.getByRole("link", { name: "Download résumé (PDF)" });
  await expect(download).toBeVisible();
  await expect(download).toHaveAttribute("href", "/resume/fredie-nyandiek.pdf");
  await expect(download).toHaveAttribute("download", "");
  const pdf = await request.get("/resume/fredie-nyandiek.pdf");
  expect(pdf.ok()).toBeTruthy();
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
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

test("responsive routes and two theme preferences", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  const theme = page.getByRole("button", { name: "Dark mode", exact: true });
  const moon = theme.locator('[data-theme-icon="dark"]');
  const sun = theme.locator('[data-theme-icon="light"]');
  await expect(theme).toHaveAttribute("aria-pressed", "true");
  await expect(moon).toHaveCSS("opacity", "1");
  await expect(sun).toHaveCSS("opacity", "0");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");

  await theme.focus();
  await page.keyboard.press("Enter");
  await expect(theme).toBeFocused();
  await expect(theme).toHaveAttribute("aria-pressed", "false");
  await expect(sun).toHaveCSS("opacity", "1");
  await expect(moon).toHaveCSS("opacity", "0");
  await expect(sun).toHaveCSS("transition-duration", "0s");
  await page.reload();
  await expect(theme).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  const audit = () =>
    new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
  expect((await audit()).violations).toEqual([]);

  await theme.focus();
  await page.keyboard.press("Space");
  await expect(theme).toBeFocused();
  await expect(theme).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  expect((await audit()).violations).toEqual([]);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await theme.click();
  await expect(sun).toHaveCSS("transition-duration", "0.18s, 0.18s");
  await expect(sun).toHaveCSS("opacity", "1");
  await expect(moon).toHaveCSS("opacity", "0");
  await page.evaluate(() => localStorage.setItem("theme", "system"));
  await page.reload();
  await expect(theme).toHaveAttribute("aria-pressed", "true");
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    if (width === 320 || width === 1440) {
      await page.goto("/");
      const before = await theme.boundingBox();
      await theme.click();
      expect(await theme.boundingBox()).toEqual(before);
    }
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
