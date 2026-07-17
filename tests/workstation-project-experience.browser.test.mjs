import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const BASE = process.env.PROJECT_EXPERIENCE_TEST_BASE || "http://127.0.0.1:4347";
const INDEX = `${BASE}/design-lab/workstation-project-experiences/`;
const REGISTRY = `${BASE}/design-lab/workstation-work-index/`;
const slugs = [
  "clean-and-neat-implementation-of-zhangs-checkerboard-calibration",
  "ipt-infrastructure-perception-tracking-and-event-analytics",
  "liftdepth-risk-road-aware-monocular-bev-occupancy-and-object-risk",
  "tumtraf-v2x-infrastructure-3d-visualizer",
  "scenesense-rgb-reliability-monitor-for-driving-scenes",
  "activation-function-ablation-study-for-3d-point-cloud-classification",
  "lightweight-bev-transformer-attention-temperature",
  "sfm-an-attempt-to-write-clean-and-readable-code-for-sfm-pipeline",
  "hide-in-image",
  "yolov8-tracking-reid-demo",
];

function loadPlaywright() {
  for (const from of [import.meta.url, "/home/hedwig/.npm/_npx/361ceb562f3b3235/node_modules/playwright/"]) {
    try { return createRequire(from)("playwright"); } catch {}
  }
  return null;
}

const playwright = loadPlaywright();
const serverUp = await fetch(INDEX, { signal: AbortSignal.timeout(10000) }).then((response) => response.ok).catch(() => false);
const skip = !playwright ? "playwright not installed" : !serverUp ? `site not reachable at ${INDEX}` : false;
const url = (slug) => `${BASE}/design-lab/workstation-project-experience/${slug}/`;

test("Workstation Project Experience v2", { skip }, async (t) => {
  const browser = await playwright.chromium.launch();
  t.after(() => browser.close());

  await t.test("all ten prototypes are noindex, content-derived, and sitemap-excluded", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(REGISTRY, { waitUntil: "networkidle" });
    const registry = JSON.parse(await page.locator("#project-registry-data").textContent());
    assert.equal(registry.length, 10);
    await page.goto(INDEX, { waitUntil: "networkidle" });
    assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "noindex");
    assert.equal(await page.locator('a[href^="/design-lab/workstation-project-experience/"]').count(), 10);

    for (const [index, slug] of slugs.entries()) {
      const response = await page.goto(url(slug), { waitUntil: "domcontentloaded" });
      assert.equal(response?.status(), 200, slug);
      const state = await page.evaluate(() => ({
        robots: document.querySelector('meta[name="robots"]')?.content,
        canonical: document.querySelector('link[rel="canonical"]')?.href,
        mains: document.querySelectorAll("main").length,
        id: document.querySelector("[data-project-experience]")?.dataset.recordId,
        title: document.querySelector("h1")?.textContent?.trim(),
        tags: document.querySelectorAll(".project-tags .tag-project").length,
        nestedAnchors: document.querySelectorAll("a a").length,
      }));
      assert.equal(state.robots, "noindex", slug);
      assert.equal(state.canonical, undefined, slug);
      assert.equal(state.mains, 1, slug);
      assert.equal(state.id, registry[index].recordId, slug);
      assert.equal(state.title, registry[index].title, slug);
      assert.equal(state.tags, registry[index].tags.length, slug);
      assert.equal(state.nestedAnchors, 0, slug);
    }
    const sitemap = await fetch(`${BASE}/sitemap-0.xml`).then((response) => response.text());
    assert.equal(sitemap.includes("workstation-project-experience"), false);
    await context.close();
  });

  await t.test("media layout adapts without empty columns or fabricated evidence", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(url(slugs[1]), { waitUntil: "networkidle" });
    assert.equal(await page.locator(".video-card").count(), 1);
    assert.equal(await page.locator(".gallery-card").count(), 1);
    assert.equal(await page.locator("[data-gallery-slide]").count(), 2);
    assert.equal(await page.locator(".facts-panel, .links-panel, .record-rail").count(), 0);

    await page.goto(url(slugs[5]), { waitUntil: "networkidle" });
    assert.equal(await page.locator(".video-card").count(), 0);
    assert.equal(await page.locator(".gallery-card").count(), 1);
    assert.equal(await page.locator(".media-grid").evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(" ").length), 1);

    await page.goto(url(slugs[0]), { waitUntil: "networkidle" });
    assert.equal(await page.locator(".pixel-no-visual").count(), 1);
    assert.equal((await page.locator(".pixel-label").textContent())?.trim(), "no visual");
    assert.equal(await page.locator(".media-card").count(), 0);

    await page.goto(url(slugs[7]), { waitUntil: "networkidle" });
    assert.equal(await page.locator(".project-notes").count(), 0);
    await page.goto(url(slugs[8]), { waitUntil: "networkidle" });
    const tiny = await page.locator("[data-gallery-slide]").evaluate((image) => ({ natural: image.naturalWidth, rendered: image.getBoundingClientRect().width }));
    assert.equal(tiny.natural, 94);
    assert.ok(tiny.rendered <= 94.5, JSON.stringify(tiny));
    await context.close();
  });

  await t.test("gallery auto-discovers images, pauses on hover and focus, and honors reduced motion", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(url(slugs[2]), { waitUntil: "networkidle" });
    const active = () => page.locator("[data-gallery-slide].is-active").evaluate((element) => [...element.parentElement.children].indexOf(element));
    assert.equal(await active(), 0);
    await page.waitForTimeout(4350);
    assert.equal(await active(), 1);
    await page.locator("[data-gallery-trigger]").hover();
    await page.waitForTimeout(4400);
    assert.equal(await active(), 1);
    await page.mouse.move(1, 1);
    await page.locator("[data-gallery-trigger]").focus();
    await page.waitForTimeout(4400);
    assert.equal(await active(), 1);
    await context.close();

    const reduced = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const reducedPage = await reduced.newPage();
    await reducedPage.goto(url(slugs[2]), { waitUntil: "networkidle" });
    await reducedPage.waitForTimeout(4400);
    assert.equal(await reducedPage.locator("[data-gallery-slide].is-active").getAttribute("src"), await reducedPage.locator("[data-gallery-slide]").first().getAttribute("src"));
    await reduced.close();
  });

  await t.test("gallery dialog supports keyboard inspection, focus trap, Escape, and restoration", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(url(slugs[2]), { waitUntil: "networkidle" });
    const trigger = page.locator("[data-gallery-trigger]");
    await trigger.focus();
    await trigger.click();
    const dialog = page.locator("[data-gallery-dialog]");
    assert.equal(await dialog.evaluate((element) => element.open), true);
    assert.ok(await dialog.getAttribute("aria-labelledby"));
    assert.equal(await page.locator("[data-gallery-close]").evaluate((element) => element === document.activeElement), true);
    const beforeArrow = Number((await page.locator("[data-gallery-position]").textContent())?.trim());
    await page.keyboard.press("ArrowRight");
    const afterArrow = Number((await page.locator("[data-gallery-position]").textContent())?.trim());
    assert.equal(afterArrow, beforeArrow === 6 ? 1 : beforeArrow + 1);
    await page.keyboard.press("Shift+Tab");
    assert.equal(await page.locator("[data-gallery-full]").evaluate((element) => element === document.activeElement), true);
    await page.keyboard.press("Escape");
    assert.equal(await dialog.evaluate((element) => element.open), false);
    assert.equal(await trigger.evaluate((element) => element === document.activeElement), true);
    await context.close();
  });

  await t.test("video iframe is deferred until an accessible modal is opened", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(url(slugs[1]), { waitUntil: "networkidle" });
    const frame = page.locator("[data-video-frame]");
    assert.equal(await frame.getAttribute("src"), "");
    assert.match(await frame.getAttribute("title"), /project video/);
    const trigger = page.locator("[data-video-trigger]");
    await trigger.focus();
    await trigger.click();
    assert.equal(await page.locator("[data-video-dialog]").evaluate((element) => element.open), true);
    assert.match(await frame.getAttribute("src"), /youtube-nocookie\.com\/embed/);
    assert.equal(await page.locator("[data-video-close]").evaluate((element) => element === document.activeElement), true);
    await page.keyboard.press("Escape");
    assert.equal(await frame.getAttribute("src"), "");
    assert.equal(await trigger.evaluate((element) => element === document.activeElement), true);
    await context.close();
  });

  await t.test("no-JavaScript and mobile remain useful without overflow", async () => {
    const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const noJsPage = await noJs.newPage();
    await noJsPage.goto(url(slugs[2]), { waitUntil: "load" });
    assert.equal(await noJsPage.locator("[data-gallery-slide].is-active").count(), 1);
    assert.equal(await noJsPage.locator(".static-media-list a").count(), 6);
    assert.ok(await noJsPage.locator("[data-gallery-trigger]").getAttribute("href"));
    await noJs.close();

    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await mobile.newPage();
    for (const slug of [slugs[0], slugs[1], slugs[2], slugs[4], slugs[8]]) {
      await page.goto(url(slug), { waitUntil: "networkidle" });
      const width = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
      assert.ok(width.scroll <= width.client + 1, `${slug}: ${JSON.stringify(width)}`);
    }
    await mobile.close();
  });

  await t.test("live routes and approved prototypes remain separate", async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${BASE}/projects/${slugs[1]}/`, { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator("[data-project-experience]").count(), 0);
    await page.goto(`${BASE}/design-lab/workstation-project/${slugs[1]}/`, { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator("[data-project-record]").count(), 1);
    assert.equal(await page.locator("[data-project-experience]").count(), 0);
    await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator(".scope-rail").count(), 1);
    await page.goto(REGISTRY, { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator("[data-project-row]").count(), 10);
    await context.close();
  });
});
