import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const BASE = process.env.JOURNAL_LIVE_TEST_BASE || "http://127.0.0.1:4321";
const slugs = [
  "2021-04-27-implementation-of-mobilenet-model",
  "2023-07-27-how-to-learn-almost-any-programming-language",
  "2024-03-27-paper-review-single-image-camera-calibration-with-model-free-distortion-correcti",
  "2025-07-22-books-that-changed-me",
  "2025-09-03-ros2-package-from-scratch",
  "2025-10-27-intuitive-understanding-of-backpropogation",
  "2025-11-15-kalman-filters",
  "2026-01-08-paper-reading-system",
  "2026-02-20-sim-to-real-transfer",
  "2026-03-12-cpp-for-perception",
  "2026-03-27-how-does-a-lidar-work",
  "2026-04-19-try-stuff",
];

function loadPlaywright() {
  for (const from of [import.meta.url, "/home/hedwig/.npm/_npx/361ceb562f3b3235/node_modules/playwright/"]) {
    try { return createRequire(from)("playwright"); } catch {}
  }
  return null;
}

const playwright = loadPlaywright();
const serverUp = await fetch(`${BASE}/blog/`, { signal: AbortSignal.timeout(10000) }).then((r) => r.ok).catch(() => false);
const skip = !playwright ? "playwright not installed" : !serverUp ? "preview server unavailable" : false;

test("portfolio writing and articles", { skip }, async (t) => {
  const browser = await playwright.chromium.launch();
  t.after(() => browser.close());

  await t.test("Writing index is indexed, editorial, complete, and responsive", async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
    await page.goto(`${BASE}/blog/`, { waitUntil: "domcontentloaded" });
    const state = await page.evaluate(() => ({
      mains: document.querySelectorAll("main").length,
      h1s: document.querySelectorAll("h1").length,
      active: document.querySelector('.site-header nav a[aria-current]')?.textContent?.trim(),
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      robots: document.querySelector('meta[name="robots"]')?.content,
      articleLinks: new Set([...document.querySelectorAll('main a[href^="/blog/"]')].map((a) => a.getAttribute("href"))).size,
      years: [...document.querySelectorAll("main h2")].map(h => h.textContent),
      entries: document.querySelectorAll("main li time").length,
      feed: document.querySelector("main a[href='/rss.xml']")?.textContent,
      cards: document.querySelectorAll(".grid-cols-3, .rounded-xl").length,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    assert.deepEqual(state, {
      mains: 1, h1s: 1, active: "Writing", canonical: "https://hitesh.one/blog/", robots: undefined,
      articleLinks: 12, years: ["2025", "2024", "2023", "2021", "2020"], entries: 12,
      feed: "Subscribe via RSS", cards: 0, overflow: 0,
    });
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth), true);
    assert.equal(await page.locator('.site-header nav a[aria-current]').textContent(), "Writing");
    await page.close();
  });

  await t.test("all twelve routes retain the shared reading pipeline on desktop and mobile", async () => {
    for (const slug of slugs) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      const response = await page.goto(`${BASE}/blog/${slug}/`, { waitUntil: "domcontentloaded" });
      assert.equal(response?.status(), 200, slug);
      const desktop = await page.evaluate(() => ({
        mains: document.querySelectorAll("main").length,
        h1s: document.querySelectorAll("h1").length,
        prose: document.querySelector(".journal-prose")?.textContent?.trim().length ?? 0,
        active: document.querySelector('.site-header nav a[aria-current]')?.textContent?.trim(),
        canonical: document.querySelector('link[rel="canonical"]')?.href,
        noindex: document.querySelector('meta[name="robots"]')?.content,
        tagsPlain: document.querySelector(".journal-tags")?.textContent.trim().length,
        nestedLinks: document.querySelectorAll("a a").length,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }));
      assert.equal(desktop.mains, 1, slug);
      assert.equal(desktop.h1s, 1, slug);
      assert.ok(desktop.prose > 40, slug);
      assert.equal(desktop.active, "Writing", slug);
      assert.equal(desktop.canonical, `https://hitesh.one/blog/${slug}/`, slug);
      assert.equal(desktop.noindex, undefined, slug);
      assert.ok(desktop.tagsPlain > 0, slug);
      assert.equal(desktop.nestedLinks, 0, slug);
      assert.equal(desktop.overflow, 0, slug);
      await page.setViewportSize({ width: 390, height: 844 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth), true, slug);
      await page.close();
    }
  });

  await t.test("technical and sparse article states remain intact", async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(`${BASE}/blog/2025-10-27-intuitive-understanding-of-backpropogation/`, { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator(".code-block").count(), 38);
    assert.equal(await page.locator(".journal-toc a").count(), 18);

    await page.goto(`${BASE}/blog/2024-03-27-paper-review-single-image-camera-calibration-with-model-free-distortion-correcti/`, { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator(".figure-missing-frame").count(), 11);
    assert.ok(await page.locator(".katex").count() > 0);

    await page.goto(`${BASE}/blog/2026-03-27-how-does-a-lidar-work/`, { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator(".journal-toc a").count(), 30);

    await page.goto(`${BASE}/blog/2025-09-03-ros2-package-from-scratch/`, { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator(".journal-toc").count(), 0);

    await page.goto(`${BASE}/blog/2026-04-19-try-stuff/`, { waitUntil: "domcontentloaded" });
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth), true);
    await page.close();
  });

  await t.test("no JavaScript, reduced motion, and theme state preserve reading", async () => {
    const noJsContext = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const noJs = await noJsContext.newPage();
    await noJs.goto(`${BASE}/blog/`, { waitUntil: "domcontentloaded" });
    assert.equal(new Set(await noJs.locator('main a[href^="/blog/"]').evaluateAll((links) => links.map((a) => a.getAttribute("href")))).size, 12);
    await noJs.goto(`${BASE}/blog/2025-10-27-intuitive-understanding-of-backpropogation/`, { waitUntil: "domcontentloaded" });
    assert.ok((await noJs.locator(".journal-prose").textContent()).trim().length > 100);
    assert.equal(await noJs.locator(".code-copy:visible").count(), 0);
    assert.ok(await noJs.locator(".journal-toc a").count() > 0);
    assert.equal(await noJs.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth), true);
    await noJsContext.close();

    const reduced = await browser.newPage({ viewport: { width: 1024, height: 768 }, reducedMotion: "reduce" });
    await reduced.goto(`${BASE}/blog/2025-10-27-intuitive-understanding-of-backpropogation/`, { waitUntil: "domcontentloaded" });
    assert.equal(await reduced.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), "auto");
    await reduced.close();

    const themed = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
    await themed.goto(`${BASE}/blog/2025-10-27-intuitive-understanding-of-backpropogation/`, { waitUntil: "domcontentloaded" });
    const colors = await themed.evaluate(() => {
      const shell = document.body;
      const prose = document.querySelector(".journal-prose p");
      document.documentElement.setAttribute("data-theme", "light");
      const light = [getComputedStyle(shell).backgroundColor, getComputedStyle(prose).color];
      document.documentElement.setAttribute("data-theme", "dark");
      const dark = [getComputedStyle(shell).backgroundColor, getComputedStyle(prose).color];
      return { light, dark };
    });
    assert.notDeepEqual(colors.light, colors.dark);
    await themed.close();
  });

  await t.test("theme switches persist between all of the public sections", async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
    await page.goto(BASE);
    const colors = () => page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      canvas: getComputedStyle(document.body).backgroundColor,
      text: getComputedStyle(document.body).color,
      font: getComputedStyle(document.querySelector("h1")).fontFamily,
      width: document.querySelector(".portfolio").getBoundingClientRect().width,
    }));
    const dark = await colors();
    assert.equal(dark.theme, "dark");
    assert.equal(dark.canvas, "rgb(20, 23, 27)");
    assert.equal(dark.width, 688);
    assert.match(dark.font, /Inter/);
    await page.getByRole("button", { name: "Switch to light mode" }).press("Enter");
    const light = await colors();
    assert.equal(light.theme, "light");
    assert.equal(light.canvas, "rgb(252, 252, 250)");
    for (const path of ["/projects/", "/blog/", "/demos/", "/research/", "/about/", "/bookmarks/", "/videos/", "/404.html", `/blog/${slugs[0]}/`]) {
      await page.goto(BASE + path, { waitUntil: "domcontentloaded" });
      assert.deepEqual(await colors(), light, path);
      assert.equal(await page.locator("main#main").count(), 1, path);
      assert.equal(await page.locator("h1").count(), 1, path);
    }
    await page.getByRole("button", { name: "Switch to dark mode" }).press("Space");
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.deepEqual(await colors(), dark);
    await page.close();
  });

  await t.test("the article has one reading column with a sidebar or inline contents", async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(`${BASE}/blog/${slugs[5]}/`, { waitUntil: "domcontentloaded" });
    const desktop = await page.evaluate(() => {
      const prose = document.querySelector(".journal-prose");
      const rect = prose.getBoundingClientRect();
      const toc = document.querySelector(".journal-toc.sticky").getBoundingClientRect();
      return {
        font: getComputedStyle(prose).fontFamily,
        size: getComputedStyle(prose).fontSize,
        width: rect.width,
        aligned: rect.left === document.querySelector("h1").getBoundingClientRect().left,
        gap: toc.left - rect.right,
        right: toc.right,
      };
    });
    assert.match(desktop.font, /Inter/);
    assert.equal(desktop.size, "16px");
    assert.equal(desktop.width, 688);
    assert.ok(desktop.aligned && desktop.gap >= 40 && desktop.right <= 1440);
    assert.equal(await page.locator("[data-visitors]").count(), 0);
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.locator(".journal-toc.sticky").isVisible(), false);
    await page.locator("details.journal-toc summary").click();
    const link = page.locator("details.journal-toc a").first();
    const hash = await link.getAttribute("href");
    await link.click();
    assert.equal(new URL(page.url()).hash, hash);
    assert.ok(await page.evaluate(() => !!document.getElementById(decodeURIComponent(location.hash.slice(1)))));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    await page.close();
  });

  await t.test("hero modes and regression surfaces remain available", async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(`${BASE}/design-lab/journal/backpropagation/`, { waitUntil: "domcontentloaded" });
    assert.ok(await page.locator(".journal-hero-diffused").count() + await page.locator(".journal-contained-hero").count() > 0);
    for (const route of ["/", "/projects/", "/demos/"]) {
      const response = await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded" });
      assert.equal(response?.status(), 200, route);
      assert.equal(await page.locator("main").count(), 1, route);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth), true, route);
    }
    await page.close();
  });
});
