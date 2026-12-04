/* global document, localStorage, navigator, URL */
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
  await expect(theme).toHaveAttribute("aria-pressed", "false");
  await expect(sun).toHaveCSS("opacity", "1");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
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
  await page.emulateMedia({ colorScheme: "light" });
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");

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
  await page.emulateMedia({ colorScheme: "light" });
  await page.reload();
  await expect(theme).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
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

test("email copy, temporary Gmail shortcut and fallback", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 800 });
  const email = "nyandiekfredie@gmail.com";
  const copy = page.getByRole("button", { name: /^Copy email address:/ });
  const gmail = page.getByRole("link", { name: "Open in Gmail" });
  for (const path of ["/", "/resume"]) {
    await page.goto(path);
    await copy.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status")).toHaveText("Email copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      email,
    );
    await expect(gmail).toHaveAttribute(
      "href",
      `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`,
    );
    await expect(gmail).toHaveAttribute("target", "_blank");
    await expect(page.locator(".notice")).toHaveCSS("animation-name", "none");
    expect((await page.locator(".notice").boundingBox()).y).toBe(16);
    const box = await gmail.boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    await expect(copy).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(gmail).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(gmail).toBeHidden();
    await expect(copy).toBeFocused();
  }
  await copy.click();
  await expect(gmail).toBeVisible();
  const bar = page.locator(".countdown");
  await expect(bar).toBeVisible();
  expect(
    await bar.evaluate(
      (el) => el.getAnimations()[0]?.effect?.getTiming().duration,
    ),
  ).toBe(5000);
  await expect(gmail).toBeHidden({ timeout: 6500 });

  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("Clipboard denied")) },
    });
  });
  await page.reload();
  await copy.click();
  await expect(page.getByRole("status")).toHaveText(/Couldn’t copy/);
  await expect(page.locator(".manual-address")).toHaveText(email);
  await page.getByRole("button", { name: "Dismiss" }).click();
  await expect(gmail).toBeHidden();

  const noScript = await context
    .browser()
    .newContext({ javaScriptEnabled: false });
  try {
    const fallback = await noScript.newPage();
    await fallback.goto(new URL("/resume", page.url()).href);
    await expect(fallback.getByRole("link", { name: email })).toHaveAttribute(
      "href",
      `mailto:${email}`,
    );
  } finally {
    await noScript.close();
  }
});

test("homepage navigation icons and full project rows", async ({ page }) => {
  for (const [width, colorScheme] of [
    [320, "light"],
    [1440, "dark"],
  ]) {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/");
    for (const label of ["View all work", "Open the notebook"]) {
      await expect(
        page.getByRole("link", { name: label, exact: true }).locator("svg"),
      ).toBeVisible();
    }
    const konya = page.getByRole("link", { name: "Konya360", exact: true });
    const zoe = page.getByRole("link", { name: "Zoe Bible", exact: true });
    await expect(konya).toHaveCount(1);
    await expect(zoe).toHaveCount(1);
    await konya.focus();
    await expect(konya.locator("svg")).toHaveCSS("transform", "none");
    await page.keyboard.press("Tab");
    await expect(zoe).toBeFocused();
    await konya.locator("svg").click();
    await expect(
      page.getByRole("heading", { name: "Konya360", level: 1 }),
    ).toBeVisible();
    await page.goBack();
    await zoe
      .getByText("An offline-first mobile Bible reading experience.")
      .click();
    await expect(
      page.getByRole("heading", { name: "Zoe Bible", level: 1 }),
    ).toBeVisible();
  }
});
