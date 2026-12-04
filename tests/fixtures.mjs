/* global console, navigator, process, URL */
import {
  cpSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";

const root = mkdtempSync(join(tmpdir(), "fredie-content-"));
try {
  for (const file of [
    "src",
    "public",
    "package.json",
    "astro.config.mjs",
    "tsconfig.json",
  ]) {
    cpSync(file, join(root, file), { recursive: true });
  }
  symlinkSync(resolve("node_modules"), join(root, "node_modules"), "dir");
  for (const [slug, date, type] of [
    ["fixture-older", "2024-01-01", "Note"],
    ["fixture-newer", "2024-02-01", "Article"],
  ]) {
    writeFileSync(
      join(root, "src/content/notebook", slug + ".md"),
      [
        "---",
        `title: ${slug}`,
        "description: Test publication",
        `publishedAt: "${date}"`,
        `type: ${type}`,
        "tags: [testing]",
        "draft: false",
        "---",
        "",
        "## First",
        "Intro",
        "## Second",
        "Example",
        "~~~js",
        "const answer = 42;",
        "~~~",
        "## Third",
        "Done",
      ].join("\n"),
    );
  }
  mkdirSync(join(root, "public/resume"), { recursive: true });
  writeFileSync(
    join(root, "public/resume/fredie-nyandiek.pdf"),
    "%PDF-1.4 fixture",
  );
  execFileSync(resolve("node_modules/.bin/astro"), ["build"], {
    cwd: root,
    stdio: "inherit",
  });
  const artifact = (file) => readFileSync(join(root, "dist", file), "utf8");
  const article = artifact("notebook/fixture-newer.html");
  assert.match(article, /Table of contents/);
  assert.match(article, /astro-code/);
  assert.match(article, /href="\/notebook\/fixture-older"/);
  assert.match(artifact("notebook.html"), /data-type="Article"/);
  assert.match(artifact("rss.xml"), /\/notebook\/fixture-newer/);
  assert.match(artifact("sitemap-0.xml"), /\/notebook\/fixture-newer/);
  assert.match(
    artifact("resume.html"),
    /href="\/resume\/fredie-nyandiek.pdf" download/,
  );
  const browser = await chromium.launch({
    executablePath: process.env.PORTFOLIO_CHROMIUM,
  });
  try {
    const origin = "http://localhost";
    const context = await browser.newContext({
      permissions: ["clipboard-read", "clipboard-write"],
    });
    await context.route("http://localhost/**", async (route) => {
      const pathname = new URL(route.request().url()).pathname;
      const file = pathname.includes(".") ? pathname : pathname + ".html";
      await route.fulfill({ path: join(root, "dist", file) });
    });
    const page = await context.newPage();
    await page.goto(origin + "/notebook");
    await page.getByLabel("Publication type").selectOption("Note");
    await expect(page.getByRole("link", { name: "fixture-newer" })).toHaveCount(
      0,
    );
    await expect(
      page.getByRole("link", { name: "fixture-older" }),
    ).toBeVisible();
    await page.getByLabel("Publication type").selectOption("");
    await page.getByLabel("Topic").selectOption("testing");
    await expect(page.getByRole("status")).toHaveText("2 entries");
    await page.getByRole("link", { name: "fixture-newer" }).click();
    await expect(
      page.getByRole("navigation", { name: "Table of contents" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Copy code block 1" }).click();
    await expect(page.getByText("Code copied.")).toBeVisible();
    assert.match(
      await page.evaluate(() => navigator.clipboard.readText()),
      /const answer = 42/,
    );
  } finally {
    await browser.close();
  }
  console.log("Publication and résumé fixtures passed.");
} finally {
  rmSync(root, { recursive: true, force: true });
}
