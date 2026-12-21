import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const BASE = process.env.PROJECT_RECORD_TEST_BASE || "http://127.0.0.1:4346";
const INDEX_ROUTE = `${BASE}/design-lab/workstation-projects/`;
const REGISTRY_ROUTE = `${BASE}/design-lab/workstation-work-index/`;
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
  const candidates = [
    import.meta.url,
    "/home/hedwig/.npm/_npx/361ceb562f3b3235/node_modules/playwright/",
  ];
  for (const from of candidates) {
    try {
      return createRequire(from)("playwright");
    } catch {}
  }
  return null;
}

const playwright = loadPlaywright();
const serverUp = await fetch(INDEX_ROUTE, { signal: AbortSignal.timeout(10000) })
  .then((response) => response.ok)
  .catch(() => false);
const skip = !playwright
  ? "playwright not installed"
  : !serverUp
    ? `site not reachable at ${INDEX_ROUTE}`
    : false;

const prototypeUrl = (slug) => `${BASE}/design-lab/workstation-project/${slug}/`;

test("Workstation project-record prototypes", { skip }, async (t) => {
  const browser = await playwright.chromium.launch();
  t.after(() => browser.close());

  await t.test("all ten routes are static, noindex, and use registry-stable W-IDs", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(REGISTRY_ROUTE, { waitUntil: "networkidle" });
    const registryRecords = JSON.parse(await page.locator("#project-registry-data").textContent());
    assert.equal(registryRecords.length, 10);

    await page.goto(INDEX_ROUTE, { waitUntil: "networkidle" });
    assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "noindex");
    assert.equal(await page.locator('a[href^="/design-lab/workstation-project/"]').count(), 10);

    for (const [index, slug] of slugs.entries()) {
      const response = await page.goto(prototypeUrl(slug), { waitUntil: "networkidle" });
      assert.equal(response?.status(), 200, slug);
      const facts = await page.evaluate(() => ({
        robots: document.querySelector('meta[name="robots"]')?.getAttribute("content"),
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
        mains: document.querySelectorAll("main").length,
        title: document.querySelector("h1")?.textContent?.trim(),
        recordId: document.querySelector("[data-project-record]")?.dataset.recordId,
        status: document.querySelector(".manifest-state")?.textContent?.trim(),
        year: document.querySelector(".manifest-year")?.textContent?.trim(),
        tags: document.querySelectorAll(".manifest-tags .tag-project").length,
        media: [...document.querySelectorAll(".facts-panel dd")][2]?.textContent?.trim(),
        nestedAnchors: document.querySelectorAll("a a").length,
        externalLinksValid: [...document.querySelectorAll('.manifest-actions a[href^="http"]')].every((link) =>
          link.getAttribute("target") === "_blank" && link.rel.includes("noopener") && link.rel.includes("noreferrer"),
        ),
        previous: document.querySelector('a[rel="prev"]')?.getAttribute("href"),
        next: document.querySelector('a[rel="next"]')?.getAttribute("href"),
      }));
      assert.equal(facts.robots, "noindex", slug);
      assert.equal(facts.canonical, undefined, slug);
      assert.equal(facts.mains, 1, slug);
      assert.equal(facts.title, registryRecords[index].title, slug);
      assert.equal(facts.status, registryRecords[index].status, slug);
      assert.match(facts.year, new RegExp(registryRecords[index].year), slug);
      assert.equal(facts.tags, registryRecords[index].tags.length, slug);
      assert.equal(facts.media, `${registryRecords[index].images.length} ${registryRecords[index].images.length === 1 ? "file" : "files"}`, slug);
      assert.equal(facts.nestedAnchors, 0, slug);
      assert.equal(facts.recordId, registryRecords[index].recordId, slug);
      assert.equal(registryRecords[index].id, slug, slug);
      assert.equal(facts.externalLinksValid, true, slug);
      assert.equal(
        facts.previous,
        registryRecords[index - 1] ? `/design-lab/workstation-project/${registryRecords[index - 1].id}` : undefined,
        slug,
      );
      assert.equal(
        facts.next,
        registryRecords[index + 1] ? `/design-lab/workstation-project/${registryRecords[index + 1].id}` : undefined,
        slug,
      );
    }

    const sitemap = await fetch(`${BASE}/sitemap-0.xml`).then((response) => response.text());
    assert.equal(sitemap.includes("/design-lab/workstation-project"), false);
    await context.close();
  });

  await t.test("media controls are deliberate, keyboard operable, and do not autoplay", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(prototypeUrl(slugs[2]), { waitUntil: "networkidle" });

    const initial = await page.locator("[data-primary-media]").getAttribute("src");
    await page.waitForTimeout(3900);
    assert.equal(await page.locator("[data-primary-media]").getAttribute("src"), initial);
    assert.equal(await page.locator("[data-media-tab]").count(), 6);

    await page.locator('[data-media-tab][data-media-index="1"]').click();
    const second = await page.locator("[data-primary-media]").getAttribute("src");
    assert.notEqual(second, initial);
    assert.equal(await page.locator("[data-media-position]").textContent(), "02");

    await page.locator("[data-media-next]").focus();
    await page.keyboard.press("Enter");
    assert.equal(await page.locator("[data-media-position]").textContent(), "03");
    await page.locator("[data-media-prev]").click();
    assert.equal(await page.locator("[data-media-position]").textContent(), "02");
    await context.close();
  });

  await t.test("single-image, no-image, tiny-image, and empty-body states remain honest", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    await page.goto(prototypeUrl(slugs[5]), { waitUntil: "networkidle" });
    assert.equal(await page.locator("[data-primary-media]").count(), 1);
    assert.equal(await page.locator("[data-media-tab]").count(), 0);

    await page.goto(prototypeUrl(slugs[0]), { waitUntil: "networkidle" });
    assert.equal(await page.locator(".media-workspace .pixel-no-visual").count(), 1);
    assert.equal((await page.locator(".pixel-label").textContent())?.trim(), "no visual");
    assert.match(await page.locator(".pixel-no-visual").getAttribute("aria-label"), /No project image/);

    await page.goto(prototypeUrl(slugs[7]), { waitUntil: "networkidle" });
    assert.equal(await page.locator(".project-notes-panel").count(), 0);
    assert.equal(await page.locator(".related-panel").count(), 0);

    await page.goto(prototypeUrl(slugs[8]), { waitUntil: "networkidle" });
    const size = await page.locator("[data-primary-media]").evaluate((image) => ({
      naturalWidth: image.naturalWidth,
      renderedWidth: image.getBoundingClientRect().width,
    }));
    assert.equal(size.naturalWidth, 94);
    assert.ok(size.renderedWidth <= 94.5);
    await context.close();
  });

  await t.test("the prototype lightbox has dialog semantics, traps focus, closes on Escape, and restores focus", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(prototypeUrl(slugs[1]), { waitUntil: "networkidle" });
    const trigger = page.locator("[data-primary-media-link]");
    await trigger.focus();
    await trigger.click();
    const dialog = page.locator("[data-media-dialog]");
    assert.equal(await dialog.evaluate((element) => element.open), true);
    assert.equal(await dialog.getAttribute("aria-labelledby"), "media-dialog-w-02");
    assert.equal(await page.locator("[data-dialog-close]").evaluate((element) => element === document.activeElement), true);

    await page.keyboard.press("Shift+Tab");
    assert.equal(await page.locator("[data-dialog-next]").evaluate((element) => element === document.activeElement), true);
    await page.keyboard.press("Escape");
    assert.equal(await dialog.evaluate((element) => element.open), false);
    assert.equal(await trigger.evaluate((element) => element === document.activeElement), true);
    await context.close();
  });

  await t.test("no-JavaScript and reduced-motion modes retain all content", async () => {
    const noJsContext = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1440, height: 900 },
    });
    const noJsPage = await noJsContext.newPage();
    await noJsPage.goto(prototypeUrl(slugs[2]), { waitUntil: "load" });
    assert.equal(await noJsPage.locator("[data-primary-media]").count(), 1);
    assert.equal(await noJsPage.locator(".media-fallback-list a").count(), 6);
    assert.equal(await noJsPage.locator(".media-controls").evaluate((element) => getComputedStyle(element).display), "none");
    assert.equal(await noJsPage.locator(".project-notes-panel").count(), 1);
    await noJsContext.close();

    const reducedContext = await browser.newContext({
      reducedMotion: "reduce",
      viewport: { width: 1440, height: 900 },
    });
    const reducedPage = await reducedContext.newPage();
    await reducedPage.goto(prototypeUrl(slugs[0]), { waitUntil: "networkidle" });
    const animation = await reducedPage.locator(".pixel").first().evaluate((element) => getComputedStyle(element).animationName);
    assert.equal(animation, "none");
    await reducedContext.close();
  });

  await t.test("representative mobile routes have no page-level overflow", async () => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    for (const slug of [slugs[0], slugs[1], slugs[2], slugs[4], slugs[8]]) {
      await page.goto(prototypeUrl(slug), { waitUntil: "networkidle" });
      const dimensions = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      assert.ok(dimensions.scrollWidth <= dimensions.clientWidth + 1, `${slug}: ${JSON.stringify(dimensions)}`);
    }
    await context.close();
  });

  await t.test("record prototypes remain separate from the public portfolio", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${BASE}/projects/${slugs[1]}/`, { waitUntil: "networkidle" });
    assert.equal(await page.locator("[data-project-record]").count(), 0);
    assert.equal(await page.locator(".portfolio [data-experience-media]").count(), 1);

    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    assert.equal(await page.locator(".portfolio .identity").count(), 1);
    assert.equal(await page.locator("[data-project-record]").count(), 0);

    await page.goto(REGISTRY_ROUTE, { waitUntil: "networkidle" });
    assert.equal(await page.locator("[data-project-row]").count(), 10);
    assert.equal(await page.locator("[data-project-record]").count(), 0);
    await context.close();
  });
});
