import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const BASE = process.env.PROJECT_LIVE_TEST_BASE || "http://127.0.0.1:4347";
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
const expectedMediaModes = [
  "none",
  "gallery-plus-demo-video",
  "gallery-plus-demo-video",
  "gallery-plus-demo-video",
  "gallery-plus-demo-video",
  "single",
  "single",
  "none",
  "single",
  "none",
];
const expectedMedia = [
  { images: 0, demo: false, video: false },
  { images: 2, demo: true, video: true },
  { images: 6, demo: true, video: true },
  { images: 2, demo: true, video: true },
  { images: 4, demo: false, video: true },
  { images: 1, demo: false, video: false },
  { images: 1, demo: false, video: false },
  { images: 0, demo: false, video: false },
  { images: 1, demo: false, video: false },
  { images: 0, demo: false, video: false },
];

function loadPlaywright() {
  for (const from of [import.meta.url, "/home/hedwig/.npm/_npx/361ceb562f3b3235/node_modules/playwright/"]) {
    try { return createRequire(from)("playwright"); } catch {}
  }
  return null;
}

const playwright = loadPlaywright();
const liveUrl = (slug) => `${BASE}/projects/${slug}/`;
const prototypeUrl = (slug) => `${BASE}/design-lab/workstation-project-experience/${slug}/`;
const serverUp = await fetch(liveUrl(slugs[1]), { signal: AbortSignal.timeout(10000) }).then((response) => response.ok).catch(() => false);
const skip = !playwright ? "playwright not installed" : !serverUp ? `site not reachable at ${BASE}` : false;

test("live Workstation project pages", { skip }, async (t) => {
  const browser = await playwright.chromium.launch();
  t.after(() => browser.close());

  await t.test("all ten routes use real records with production indexing and metadata", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(REGISTRY, { waitUntil: "networkidle" });
    const records = JSON.parse(await page.locator("#project-registry-data").textContent());
    assert.equal(records.length, 10);

    for (const [index, slug] of slugs.entries()) {
      const response = await page.goto(liveUrl(slug), { waitUntil: "domcontentloaded" });
      assert.equal(response?.status(), 200, slug);
      const state = await page.evaluate(() => ({
        title: document.querySelector("h1")?.textContent?.trim(),
        description: document.querySelector('meta[name="description"]')?.content,
        robots: document.querySelector('meta[name="robots"]')?.content,
        canonical: document.querySelector('link[rel="canonical"]')?.href,
        ogTitle: document.querySelector('meta[property="og:title"]')?.content,
        ogDescription: document.querySelector('meta[property="og:description"]')?.content,
        ogImage: document.querySelector('meta[property="og:image"]')?.content,
        twitterCard: document.querySelector('meta[name="twitter:card"]')?.content,
        recordId: document.querySelector("[data-project-experience]")?.dataset.recordId,
        mediaMode: document.querySelector("[data-project-experience]")?.dataset.mediaMode,
        galleryCards: document.querySelectorAll(".gallery-card").length,
        demoCards: document.querySelectorAll(".demo-card").length,
        videoCards: document.querySelectorAll(".video-card").length,
        placeholders: document.querySelectorAll(".no-media-frame .pixel-no-visual").length,
        mains: document.querySelectorAll("main").length,
        nestedAnchors: document.querySelectorAll("a a").length,
        designLabLinks: [...document.querySelectorAll("a")].filter((link) => link.href.includes("/design-lab/")).length,
      }));
      assert.equal(state.title, records[index].title, slug);
      assert.equal(state.description, records[index].description, slug);
      assert.equal(state.robots, undefined, slug);
      assert.equal(state.canonical, `https://hitesh.one/projects/${slug}/`, slug);
      assert.match(state.ogTitle, new RegExp(records[index].title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), slug);
      assert.equal(state.ogDescription, records[index].description, slug);
      assert.equal(Boolean(state.ogImage), records[index].images.length > 0, slug);
      assert.equal(state.twitterCard, records[index].images.length > 0 ? "summary_large_image" : "summary", slug);
      assert.equal(state.recordId, records[index].recordId, slug);
      assert.equal(state.mediaMode, expectedMediaModes[index], slug);
      assert.equal(records[index].images.length, expectedMedia[index].images, slug);
      assert.equal(Boolean(records[index].demoHref), expectedMedia[index].demo, slug);
      assert.equal(state.galleryCards, expectedMedia[index].images > 0 ? 1 : 0, slug);
      assert.equal(state.demoCards, expectedMedia[index].demo && !expectedMedia[index].video ? 1 : 0, slug);
      assert.equal(state.videoCards, expectedMedia[index].video ? 1 : 0, slug);
      assert.equal(state.placeholders, expectedMedia[index].images === 0 && !expectedMedia[index].demo && !expectedMedia[index].video ? 1 : 0, slug);
      assert.equal(state.mains, 1, slug);
      assert.equal(state.nestedAnchors, 0, slug);
      assert.equal(state.designLabLinks, 0, slug);
      assert.equal(await page.locator('.dirnav a[aria-current="page"]').textContent(), "work", slug);
      assert.equal(await page.locator(".back-link").getAttribute("href"), "/projects", slug);
    }

    const sitemap = await fetch(`${BASE}/sitemap-0.xml`).then((response) => response.text());
    for (const slug of slugs) {
      assert.ok(sitemap.includes(`https://hitesh.one/projects/${slug}/`), slug);
      assert.equal(sitemap.includes(`/design-lab/workstation-project-experience/${slug}`), false, slug);
    }
    await context.close();
  });

  await t.test("live and design-lab wrappers render the same accepted component geometry", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const snapshot = async () => page.evaluate(() => {
      const root = document.querySelector("[data-project-experience]");
      const rect = (selector) => {
        const bounds = document.querySelector(selector).getBoundingClientRect();
        return [bounds.x, bounds.y, bounds.width, bounds.height].map((value) => Math.round(value * 10) / 10);
      };
      const style = (selector) => {
        const computed = getComputedStyle(document.querySelector(selector));
        return [computed.backgroundColor, computed.color, computed.fontFamily, computed.fontSize, computed.borderRadius];
      };
      return {
        text: root.innerText,
        structure: [...root.querySelectorAll("*")].map((element) => `${element.tagName}.${element.className}`),
        shell: rect(".shell"),
        header: rect(".project-header"),
        media: rect(".experience-media"),
        titleStyle: style(".project-header h1"),
        cardStyle: style(".media-card"),
      };
    });

    await page.goto(liveUrl(slugs[1]), { waitUntil: "networkidle" });
    const live = await snapshot();
    await page.goto(prototypeUrl(slugs[1]), { waitUntil: "networkidle" });
    const prototype = await snapshot();
    assert.deepEqual(live, prototype);
    assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "noindex");
    await context.close();
  });

  await t.test("live gallery and video retain the accepted interaction and modal family", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(liveUrl(slugs[1]), { waitUntil: "networkidle" });
    const galleryTrigger = page.locator("[data-gallery-trigger]");
    const activeSlide = () => page.locator("[data-gallery-slide].is-active").evaluate((element) => [...element.parentElement.children].indexOf(element));
    assert.equal(await activeSlide(), 0);
    await page.waitForTimeout(4350);
    assert.equal(await activeSlide(), 1);
    await galleryTrigger.hover();
    await page.waitForTimeout(4350);
    assert.equal(await activeSlide(), 1);

    await galleryTrigger.focus();
    await galleryTrigger.click();
    const gallery = page.locator("[data-gallery-dialog]");
    assert.equal(await gallery.evaluate((element) => element.open), true);
    const centered = await gallery.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height, radius: getComputedStyle(element).borderRadius };
    });
    assert.ok(Math.abs(centered.x + centered.width / 2 - 720) <= 1, JSON.stringify(centered));
    assert.ok(Math.abs(centered.y + centered.height / 2 - 450) <= 1, JSON.stringify(centered));
    assert.equal(centered.radius, "12px");
    await page.keyboard.press("ArrowLeft");
    assert.equal((await page.locator("[data-gallery-position]").textContent())?.trim(), "01");
    await page.keyboard.press("End");
    assert.equal((await page.locator("[data-gallery-position]").textContent())?.trim(), "02");
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("[data-gallery-dialog]").open);
    assert.equal(await galleryTrigger.evaluate((element) => element === document.activeElement), true);

    const videoFrame = page.locator("[data-video-frame]");
    assert.equal(await videoFrame.getAttribute("src"), "");
    const videoTrigger = page.locator("[data-video-trigger]");
    await videoTrigger.focus();
    await videoTrigger.click();
    assert.match(await videoFrame.getAttribute("src"), /youtube-nocookie\.com\/embed/);
    const video = page.locator("[data-video-dialog]");
    assert.equal(await video.evaluate((element) => element.open), true);
    assert.equal(await videoFrame.getAttribute("title"), `${await page.locator("h1").textContent()} project video`);
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("[data-video-dialog]").open);
    assert.equal(await videoFrame.getAttribute("src"), "");
    assert.equal(await videoTrigger.evaluate((element) => element === document.activeElement), true);
    await context.close();
  });

  await t.test("real sparse, empty-body, long-body, mixed-media, and tiny-image states remain honest", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(liveUrl(slugs[0]), { waitUntil: "networkidle" });
    assert.equal(await page.locator(".pixel-no-visual").count(), 1);
    assert.equal(await page.locator(".media-card").count(), 0);

    await page.goto(liveUrl(slugs[7]), { waitUntil: "networkidle" });
    assert.equal(await page.locator(".project-notes").count(), 0);
    await page.goto(liveUrl(slugs[9]), { waitUntil: "networkidle" });
    assert.equal(await page.locator(".project-notes").count(), 0);

    await page.goto(liveUrl(slugs[4]), { waitUntil: "networkidle" });
    assert.equal(await page.locator(".project-notes").count(), 1);
    assert.ok((await page.locator(".notes-prose").innerText()).length > 1000);

    await page.goto(liveUrl(slugs[2]), { waitUntil: "networkidle" });
    assert.equal(await page.locator("[data-gallery-slide]").count(), 6);
    await page.locator("[data-gallery-trigger]").click();
    assert.equal(await page.locator("[data-gallery-thumb]").count(), 6);

    await page.goto(liveUrl(slugs[8]), { waitUntil: "networkidle" });
    const tiny = await page.locator("[data-gallery-slide]").evaluate((image) => ({ natural: image.naturalWidth, rendered: image.getBoundingClientRect().width }));
    assert.equal(tiny.natural, 94);
    assert.ok(tiny.rendered <= 94.5, JSON.stringify(tiny));
    await context.close();
  });

  await t.test("reduced motion, no JavaScript, and mobile remain complete", async () => {
    const reduced = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const reducedPage = await reduced.newPage();
    await reducedPage.goto(liveUrl(slugs[2]), { waitUntil: "networkidle" });
    await reducedPage.waitForTimeout(4350);
    assert.equal(await reducedPage.locator("[data-gallery-slide].is-active").getAttribute("src"), await reducedPage.locator("[data-gallery-slide]").first().getAttribute("src"));
    await reducedPage.locator("[data-gallery-trigger]").click();
    assert.match(await reducedPage.locator("[data-gallery-dialog]").evaluate((element) => getComputedStyle(element).transitionDuration), /^(0s|0ms)(, (0s|0ms))*$/);
    await reduced.close();

    const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const noJsPage = await noJs.newPage();
    await noJsPage.goto(liveUrl(slugs[2]), { waitUntil: "load" });
    assert.equal(await noJsPage.locator("h1").count(), 1);
    assert.ok(await noJsPage.locator(".project-tags .tag-project").count() > 0);
    assert.equal(await noJsPage.locator(".static-media-list a").count(), 6);
    assert.ok(await noJsPage.locator("[data-gallery-trigger]").getAttribute("href"));
    assert.equal(await noJsPage.locator("[data-gallery-dialog]:visible, [data-video-dialog]:visible").count(), 0);
    await noJs.close();

    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobilePage = await mobile.newPage();
    for (const slug of slugs) {
      await mobilePage.goto(liveUrl(slug), { waitUntil: "domcontentloaded" });
      const widths = await mobilePage.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
      assert.ok(widths.scroll <= widths.client + 1, `${slug}: ${JSON.stringify(widths)}`);
    }
    await mobile.close();
  });
});
