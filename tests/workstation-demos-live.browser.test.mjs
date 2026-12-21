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

test("portfolio demos and viewers", { skip }, async (t) => {
  const browser = await playwright.chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  t.after(() => browser.close());

  await t.test("the demo list has direct links and keyboard-operable preview images", async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    await page.goto(`${BASE}/demos/`);
    assert.equal(await page.locator("main").count(), 1);
    assert.equal(await page.locator('meta[name="robots"], a a').count(), 0);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://hitesh.one/demos/");
    assert.equal(await page.locator('.site-header a[aria-current="page"]').textContent(), "Demos");
    assert.equal(await page.locator("main article").count(), demos.length);
    for (const [slug, total] of demos) {
      const row = page.locator("main article").filter({ has: page.locator(`h2 a[href="/demo/${slug}"]`) });
      assert.equal(await row.locator(`a[href="/projects/${slug}"]`).count(), 1);
      const preview = row.locator(".project-preview img");
      const initial = await preview.getAttribute("src");
      const counter = row.locator(".preview-controls span");
      assert.equal(await counter.innerText(), `1/${total}`);
      await row.getByRole("button", { name: /Next image/ }).press("Enter");
      assert.equal(await counter.innerText(), `2/${total}`);
      assert.notEqual(await preview.getAttribute("src"), initial);
      await row.getByRole("button", { name: /Previous image/ }).press("Space");
      assert.equal(await preview.getAttribute("src"), initial);
      assert.equal(await counter.innerText(), `1/${total}`);
    }
    for (const width of [1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      assert.ok(await page.locator(".preview-controls button").evaluateAll(buttons =>
        buttons.every(button => button.offsetWidth >= 24 && button.offsetHeight >= 24)));
    }
    await page.close();
  });

  await t.test("all three viewers have accessible controls, responsive embeds and matching themes", async () => {
    for (const [slug] of demos) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      const response = await page.goto(`${BASE}/demo/${slug}/`);
      assert.equal(response?.status(), 200, slug);
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), `https://hitesh.one/demo/${slug}/`);
      assert.equal(await page.locator('meta[name="robots"], [data-visitors]').count(), 0);
      assert.equal(await page.locator('.site-header a[aria-current="location"]').textContent(), "Demos");
      const frame = page.locator("[data-demo-frame]");
      const direct = await frame.getAttribute("src");
      assert.match(await frame.getAttribute("title"), /interactive demo/);
      assert.ok(direct.endsWith(`/${slug}/index.html`));
      assert.equal(await page.locator(".viewer-toolbar a").getAttribute("href"), direct);
      assert.equal(await page.locator("[data-viewer-status]").innerText(), "Interactive");
      const child = page.frameLocator("[data-demo-frame]");
      assert.equal(await child.locator("html").getAttribute("data-theme"), "dark");
      await page.getByRole("button", { name: "Switch to light mode" }).click();
      assert.equal(await child.locator("html").getAttribute("data-theme"), "light");
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
      assert.equal(await child.locator("html").evaluate(root => root.scrollWidth - root.clientWidth), 0);
      await page.setViewportSize({ width: 1440, height: 900 });
      assert.ok((await frame.boundingBox()).width > 1100);
      await page.getByRole("button", { name: "Reload demo" }).click();
      await page.waitForFunction(() => document.querySelector("[data-viewer-status]").textContent === "Interactive");
      assert.equal(await child.locator("html").getAttribute("data-theme"), "light");
      assert.equal(await page.getByRole("button", { name: "View demo fullscreen" }).count(), 1);
      assert.deepEqual(errors, [], slug);
      await page.close();
    }
  });

  await t.test("without JavaScript thumbnails, direct demo links and project links remain", async () => {
    const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 740 } });
    await page.goto(`${BASE}/demos/`);
    assert.equal(await page.locator("main article").count(), 3);
    assert.equal(await page.locator(".preview-controls:visible, .theme-toggle:visible").count(), 0);
    assert.equal(await page.locator(".project-preview img[src]").count(), 3);
    assert.equal(await page.locator("main h2 a").count(), 3);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    await page.goto(`${BASE}/demo/${demos[0][0]}/`);
    assert.equal(await page.locator("iframe").count(), 1);
    assert.equal(await page.locator("[data-fullscreen]:visible, [data-loading]:visible").count(), 0);
    assert.ok(await page.locator('a[href$="index.html"]').count() > 0);
    assert.ok(await page.locator('main a[href^="/projects/"]').count() > 0);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    await page.close();
  });
});
