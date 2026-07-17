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

test("live Workstation Journal", { skip }, async (t) => {
  const browser = await playwright.chromium.launch();
  t.after(() => browser.close());

  await t.test("Writing index is indexed, editorial, complete, and responsive", async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
    await page.goto(`${BASE}/blog/`, { waitUntil: "domcontentloaded" });
    const state = await page.evaluate(() => ({
      mains: document.querySelectorAll("main").length,
      h1s: document.querySelectorAll("h1").length,
      active: document.querySelector('.dirnav a[aria-current="page"]')?.textContent?.trim(),
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      robots: document.querySelector('meta[name="robots"]')?.content,
      articleLinks: new Set([...document.querySelectorAll('a[href^="/blog/"]')].map((a) => a.getAttribute("href"))).size,
      featured: document.querySelectorAll(".featured-writing").length,
      recent: document.querySelectorAll(".recent-list > li").length,
      archive: document.querySelectorAll(".archive-list > li").length,
      cards: document.querySelectorAll(".grid-cols-3, .rounded-xl").length,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    assert.deepEqual(state, {
      mains: 1, h1s: 1, active: "journal", canonical: "https://hitesh.one/blog/", robots: undefined,
      articleLinks: 12, featured: 1, recent: 4, archive: 7, cards: 0, overflow: 0,
    });
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth), true);
    assert.equal(await page.locator('.dirnav a[aria-current="page"]').textContent(), "journal");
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
        active: document.querySelector('.dirnav a[aria-current="page"]')?.textContent?.trim(),
        canonical: document.querySelector('link[rel="canonical"]')?.href,
        noindex: document.querySelector('meta[name="robots"]')?.content,
        tagsPlain: document.querySelectorAll(".journal-tags .tag-project").length,
        nestedLinks: document.querySelectorAll("a a").length,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }));
      assert.equal(desktop.mains, 1, slug);
      assert.equal(desktop.h1s, 1, slug);
      assert.ok(desktop.prose > 40, slug);
      assert.equal(desktop.active, "journal", slug);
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
    assert.equal(new Set(await noJs.locator('a[href^="/blog/"]').evaluateAll((links) => links.map((a) => a.getAttribute("href")))).size, 12);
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
      const shell = document.querySelector(".journal-workstation");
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

  await t.test("Workstation pages share a light default and the persisted explicit dark theme", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
    const page = await context.newPage();
    const colors = async (route, selectors) => {
      await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded" });
      return page.evaluate((entries) => Object.fromEntries(entries.map(([key, selector]) => {
        const style = getComputedStyle(document.querySelector(selector));
        return [key, { background: style.backgroundColor, color: style.color, border: style.borderTopColor }];
      })), Object.entries(selectors));
    };

    await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => { localStorage.removeItem("theme"); document.documentElement.removeAttribute("data-theme"); });
    await page.reload({ waitUntil: "domcontentloaded" });
    const homeLight = await colors("/", { canvas: ".wsp", panel: ".panel", nav: ".dirnav", text: ".name" });
    const indexLight = await colors("/blog/", { canvas: ".journal-workstation", panel: ".featured-writing", nav: ".dirnav", text: "h1" });
    const articleLight = await colors("/blog/2025-10-27-intuitive-understanding-of-backpropogation/", { canvas: ".journal-workstation", panel: ".article-canvas", nav: ".dirnav", text: ".journal-prose p" });
    assert.equal(homeLight.canvas.background, "rgb(201, 206, 212)");
    assert.equal(indexLight.canvas.background, homeLight.canvas.background);
    assert.equal(indexLight.nav.background, homeLight.nav.background);
    assert.equal(indexLight.text.color, homeLight.text.color);
    assert.equal(articleLight.panel.background, "rgb(255, 254, 251)");
    assert.notEqual(articleLight.text.color, articleLight.panel.background);

    await page.evaluate(() => { localStorage.setItem("theme", "dark"); document.documentElement.setAttribute("data-theme", "dark"); });
    const indexDark = await colors("/blog/", { canvas: ".journal-workstation", panel: ".featured-writing", nav: ".dirnav", text: "h1" });
    const articleDark = await colors("/blog/2025-10-27-intuitive-understanding-of-backpropogation/", { canvas: ".journal-workstation", panel: ".article-canvas", nav: ".dirnav", text: ".journal-prose p" });
    const homeDark = await colors("/", { canvas: ".wsp", panel: ".panel", nav: ".dirnav", text: ".name" });
    assert.equal(homeDark.canvas.background, "rgb(36, 39, 44)");
    assert.equal(indexDark.canvas.background, homeDark.canvas.background);
    assert.equal(indexDark.nav.background, homeDark.nav.background);
    assert.equal(articleDark.panel.background, "rgb(30, 29, 36)");
    assert.notEqual(articleDark.text.color, articleDark.panel.background);
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.equal(await page.evaluate(() => document.documentElement.getAttribute("data-theme")), "dark");
    assert.equal(await page.evaluate(() => localStorage.getItem("theme")), "dark");
    await context.close();
  });

  await t.test("article header, prose, TOC, and ending share one continuous reading canvas", async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
    await page.goto(`${BASE}/blog/2025-10-27-intuitive-understanding-of-backpropogation/`, { waitUntil: "domcontentloaded" });
    const desktop = await page.evaluate(() => {
      const canvas = document.querySelector(".article-canvas");
      const header = document.querySelector(".journal-article-header");
      const surface = document.querySelector(".journal-reading-surface");
      const title = document.querySelector("h1");
      const prose = document.querySelector(".journal-prose");
      const first = prose.firstElementChild;
      const toc = document.querySelector(".journal-toc.sticky");
      const canvasRect = canvas.getBoundingClientRect();
      const headerRect = header.getBoundingClientRect();
      const surfaceRect = surface.getBoundingClientRect();
      const proseRect = prose.getBoundingClientRect();
      const firstRect = first.getBoundingClientRect();
      const tocRect = toc.getBoundingClientRect();
      return {
        contains: canvas.contains(header) && canvas.contains(surface) && canvas.contains(document.querySelector(".article-adjacent")),
        canvasWidth: canvasRect.width,
        canvasBackground: getComputedStyle(canvas).backgroundColor,
        headerBackground: getComputedStyle(header).backgroundColor,
        surfaceBackground: getComputedStyle(surface).backgroundColor,
        titleSize: parseFloat(getComputedStyle(title).fontSize),
        headerToFirst: firstRect.top - headerRect.bottom,
        proseFont: parseFloat(getComputedStyle(prose).fontSize),
        proseLineHeight: parseFloat(getComputedStyle(prose).lineHeight),
        proseMeasure: firstRect.width,
        tocWidth: tocRect.width,
        tocGap: tocRect.left - proseRect.right,
        overlap: proseRect.right > tocRect.left,
      };
    });
    assert.equal(desktop.contains, true);
    assert.ok(desktop.canvasWidth >= 1080 && desktop.canvasWidth <= 1160);
    assert.equal(desktop.canvasBackground, "rgb(255, 254, 251)");
    assert.equal(desktop.headerBackground, "rgba(0, 0, 0, 0)");
    assert.equal(desktop.surfaceBackground, "rgba(0, 0, 0, 0)");
    assert.ok(desktop.titleSize >= 58 && desktop.titleSize <= 68);
    assert.ok(desktop.headerToFirst >= 40 && desktop.headerToFirst <= 56);
    assert.equal(desktop.proseFont, 18);
    assert.ok(desktop.proseLineHeight >= 29.7 && desktop.proseLineHeight <= 31.5);
    assert.ok(desktop.proseMeasure >= 620 && desktop.proseMeasure <= 640);
    assert.ok(desktop.tocWidth >= 210 && desktop.tocWidth <= 240);
    assert.ok(desktop.tocGap >= 48 && desktop.tocGap <= 64);
    assert.equal(desktop.overlap, false);

    await page.setViewportSize({ width: 390, height: 844 });
    const mobile = await page.evaluate(() => ({
      titleSize: parseFloat(getComputedStyle(document.querySelector("h1")).fontSize),
      mobileToc: document.querySelectorAll("details.journal-toc").length,
      desktopTocVisible: getComputedStyle(document.querySelector(".article-toc-rail")).display,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    assert.ok(mobile.titleSize >= 34 && mobile.titleSize <= 42);
    assert.equal(mobile.mobileToc, 1);
    assert.equal(mobile.desktopTocVisible, "none");
    assert.equal(mobile.overflow, 0);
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
