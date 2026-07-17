import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const BASE = process.env.DEMOS_LIVE_TEST_BASE || "http://127.0.0.1:4321";
const demos = [
  ["ipt-infrastructure-perception-tracking-and-event-analytics", 2],
  ["liftdepth-risk-road-aware-monocular-bev-occupancy-and-object-risk", 6],
  ["tumtraf-v2x-infrastructure-3d-visualizer", 2],
];

function loadPlaywright() {
  for (const from of [import.meta.url, "/home/hedwig/.npm/_npx/361ceb562f3b3235/node_modules/playwright/"]) {
    try { return createRequire(from)("playwright"); } catch {}
  }
  return null;
}

const playwright = loadPlaywright();
const serverUp = await fetch(`${BASE}/demos/`, { signal: AbortSignal.timeout(10000) }).then((r) => r.ok).catch(() => false);
const skip = !playwright ? "playwright not installed" : !serverUp ? "preview server unavailable" : false;

test("live Workstation Demo Lab and viewers", { skip }, async (t) => {
  const browser = await playwright.chromium.launch();
  t.after(() => browser.close());

  await t.test("Demo Lab is indexed, content-derived, accessible, and responsive", async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(`${BASE}/demos/`, { waitUntil: "networkidle" });
    const state = await page.evaluate(() => ({
      cards: document.querySelectorAll("[data-demo-card]").length,
      mains: document.querySelectorAll("main").length,
      nested: document.querySelectorAll("a a").length,
      robots: document.querySelector('meta[name="robots"]')?.content,
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      active: document.querySelector('.dirnav a[aria-current="page"]')?.textContent,
      deferred: document.querySelectorAll('.demo-slide[data-src]:not([src])').length,
      descriptions: document.querySelectorAll(".description").length,
      repositories: [...document.querySelectorAll(".demo-grid a")].filter((link) => /github|gitlab|repository/i.test(link.textContent ?? "")).length,
      columns: getComputedStyle(document.querySelector(".demo-grid")).gridTemplateColumns.split(" ").length,
      dots: document.querySelectorAll("[data-slide-dot]").length,
      launchLinks: document.querySelectorAll(".demo-launch-surface").length,
      geometry: (() => {
        const grid = document.querySelector(".demo-grid").getBoundingClientRect();
        const cards = [...document.querySelectorAll("[data-demo-card]")];
        const boxes = cards.map((card) => card.getBoundingClientRect());
        return {
          gridWidth: grid.width,
          centerDelta: Math.abs((grid.left + grid.right) / 2 - innerWidth / 2),
          cardWidths: boxes.map((box) => box.width),
          cardHeights: boxes.map((box) => box.height),
          gap: boxes[1].left - boxes[0].right,
          titleLines: cards.map((card) => {
            const title = card.querySelector("h2");
            return title.getBoundingClientRect().height / parseFloat(getComputedStyle(title).lineHeight);
          }),
        };
      })(),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    assert.equal(state.cards, 3);
    assert.equal(state.mains, 1);
    assert.equal(state.nested, 0);
    assert.equal(state.robots, undefined);
    assert.equal(state.canonical, "https://hitesh.one/demos/");
    assert.equal(state.active, "demo");
    assert.equal(state.deferred, 7);
    assert.equal(state.descriptions, 0);
    assert.equal(state.repositories, 0);
    assert.equal(state.columns, 3);
    assert.equal(state.dots, 10);
    assert.equal(state.launchLinks, 3);
    assert.ok(state.geometry.gridWidth >= 900 && state.geometry.gridWidth <= 980);
    assert.ok(state.geometry.centerDelta <= 1);
    assert.ok(state.geometry.cardWidths.every((width) => width >= 285 && width <= 310));
    assert.ok(state.geometry.cardHeights.every((height) => height >= 330 && height <= 360));
    assert.ok(state.geometry.gap >= 16 && state.geometry.gap <= 20);
    assert.ok(state.geometry.titleLines.every((lines) => lines <= 3.1));
    assert.equal(state.overflow, 0);

    const first = page.locator("[data-demo-card]").first();
    const launchMark = first.locator(".launch-mark");
    assert.equal(await launchMark.evaluate((element) => getComputedStyle(element).opacity), "0");
    assert.match(await launchMark.evaluate((element) => getComputedStyle(element).transform), /matrix/);
    const before = await first.locator(".demo-slide.is-active").getAttribute("data-src");
    await page.waitForTimeout(4300);
    const activeCount = await first.locator(".demo-slide.is-active").count();
    assert.equal(activeCount, 1);
    await first.hover();
    await page.waitForTimeout(220);
    assert.equal(await launchMark.evaluate((element) => getComputedStyle(element).opacity), "1");
    const activeSrc = await first.locator(".demo-slide.is-active").getAttribute("src");
    await page.waitForTimeout(3900);
    assert.equal(await first.locator(".demo-slide.is-active").getAttribute("src"), activeSrc);
    assert.equal(before, null);
    await first.locator('[data-slide-dot="0"]').click();
    assert.equal(await first.locator('[data-slide-dot="0"]').getAttribute("aria-pressed"), "true");
    await page.mouse.move(0, 0);
    await first.locator(".demo-launch-surface").focus();
    await page.waitForTimeout(220);
    assert.equal(await launchMark.evaluate((element) => getComputedStyle(element).opacity), "1");
    assert.equal(await first.locator(".demo-launch-surface").evaluate((element) => element === document.activeElement), true);
    const focusedSrc = await first.locator(".demo-slide.is-active").getAttribute("src");
    await page.waitForTimeout(3900);
    assert.equal(await first.locator(".demo-slide.is-active").getAttribute("src"), focusedSrc);

    for (const viewport of [{ width: 1024, columns: 3 }, { width: 768, columns: 2 }, { width: 390, columns: 1 }]) {
      await page.setViewportSize({ width: viewport.width, height: 844 });
      assert.equal(await page.locator("[data-demo-card]").count(), 3);
      assert.equal(await page.locator(".demo-grid").evaluate((grid) => getComputedStyle(grid).gridTemplateColumns.split(" ").length), viewport.columns);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth), true);
    }
    await page.close();

    const touchPage = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await touchPage.goto(`${BASE}/demos/`, { waitUntil: "networkidle" });
    const touchCard = touchPage.locator("[data-demo-card]").first();
    assert.equal(await touchCard.locator(".launch-mark").evaluate((element) => getComputedStyle(element).opacity), "1");
    assert.equal(await touchCard.locator(".launch-label-full").evaluate((element) => getComputedStyle(element).display), "none");
    assert.notEqual(await touchCard.locator(".launch-label-touch").evaluate((element) => getComputedStyle(element).display), "none");
    assert.equal((await touchCard.locator(".launch-label-touch").textContent()).trim(), "open");
    const touchTarget = await touchCard.locator(".demo-launch-surface").boundingBox();
    assert.ok(touchTarget.width >= 44 && touchTarget.height >= 44);
    await touchPage.close();
  });

  await t.test("all three viewers load isolated demos with controls and clean mobile containment", async () => {
    for (const [slug] of demos) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const response = await page.goto(`${BASE}/demo/${slug}/`, { waitUntil: "networkidle" });
      assert.equal(response?.status(), 200, slug);
      const state = await page.evaluate(() => ({
        canonical: document.querySelector('link[rel="canonical"]')?.href,
        robots: document.querySelector('meta[name="robots"]')?.content,
        active: document.querySelector('.dirnav a[aria-current="page"]')?.textContent,
        iframeTitle: document.querySelector("iframe")?.title,
        frameSrc: document.querySelector("iframe")?.src,
        reloadName: document.querySelector("[data-reload]")?.getAttribute("aria-label"),
        fullscreenName: document.querySelector("[data-fullscreen]")?.getAttribute("aria-label"),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        status: document.querySelector("[data-viewer-status]")?.textContent,
      }));
      assert.equal(state.canonical, `https://hitesh.one/demo/${slug}/`);
      assert.equal(state.robots, undefined);
      assert.equal(state.active, "demo");
      assert.match(state.iframeTitle, /interactive demo/);
      assert.match(state.frameSrc, /index\.html$/);
      assert.equal(state.reloadName, "Reload demo");
      assert.equal(state.fullscreenName, "View demo fullscreen");
      assert.equal(state.overflow, 0);
      assert.equal(state.status, "interactive");
      assert.deepEqual(errors, [], slug);
      await page.locator("[data-reload]").click();
      await page.waitForFunction(() => document.querySelector("[data-viewer-status]")?.textContent === "interactive");
      await page.close();
    }
  });

  await t.test("reduced motion and no-JavaScript retain useful access", async () => {
    const reduced = await browser.newPage({ viewport: { width: 1024, height: 768 }, reducedMotion: "reduce" });
    await reduced.goto(`${BASE}/demos/`, { waitUntil: "networkidle" });
    const src = await reduced.locator("[data-demo-card]").first().locator(".demo-slide.is-active").getAttribute("src");
    await reduced.waitForTimeout(4100);
    assert.equal(await reduced.locator("[data-demo-card]").first().locator(".demo-slide.is-active").getAttribute("src"), src);
    await reduced.locator('[data-demo-card]:first-child [data-slide-dot="1"]').click();
    assert.equal(await reduced.locator('[data-demo-card]:first-child [data-slide-dot="1"]').getAttribute("aria-pressed"), "true");
    await reduced.close();

    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto(`${BASE}/demos/`, { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator("[data-demo-card]").count(), 3);
    assert.equal(await page.locator("[data-slide-dot]:visible").count(), 0);
    assert.equal(await page.locator(".demo-slide[src]").count(), 3);
    assert.equal(await page.locator(".demo-launch-surface").count(), 3);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth), true);
    await page.goto(`${BASE}/demo/${demos[0][0]}/`, { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator("iframe").count(), 1);
    assert.equal(await page.locator("[data-fullscreen]").isVisible(), false);
    assert.equal(await page.locator('a[href$="index.html"]').count() > 0, true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth), true);
    await context.close();
  });
});
