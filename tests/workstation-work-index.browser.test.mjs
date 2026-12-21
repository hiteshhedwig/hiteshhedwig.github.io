import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const BASE = process.env.WORK_INDEX_TEST_BASE || "http://127.0.0.1:4333";
const ROUTE = `${BASE}/design-lab/workstation-work-index/`;
const LIVE_ROUTE = `${BASE}/projects/`;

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
const serverUp = await fetch(ROUTE, { signal: AbortSignal.timeout(10000) })
  .then((response) => response.ok)
  .catch(() => false);
const skip = !playwright
  ? "playwright not installed"
  : !serverUp
    ? `site not reachable at ${ROUTE}`
    : false;

test("Workstation Project Registry prototype", { skip }, async (t) => {
  const browser = await playwright.chromium.launch();
  t.after(() => browser.close());

  await t.test("is noindex, semantic, content-derived, and deterministically ordered", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(ROUTE, { waitUntil: "networkidle" });

    const result = await page.evaluate(() => {
      const rows = [...document.querySelectorAll("[data-project-row]")];
      const statuses = rows.map((row) => row.dataset.status);
      const ids = rows.map((row) => row.dataset.projectId);
      return {
        robots: document.querySelector('meta[name="robots"]')?.getAttribute("content"),
        mains: document.querySelectorAll("main").length,
        rows: rows.length,
        active: statuses.filter((status) => status === "Active").length,
        completed: statuses.filter((status) => status === "Completed").length,
        groupHeadings: [...document.querySelectorAll(".group-heading")].map((heading) => heading.textContent.replace(/\s+/g, " ").trim()),
        ids,
        nestedAnchors: document.querySelectorAll("a a").length,
        initialRecord: document.querySelector("[data-preview-record]")?.textContent,
        firstRecord: rows[0]?.dataset.recordId,
        countText: document.querySelector(".registry-counts")?.textContent.replace(/\s+/g, " ").trim(),
        demoLinks: document.querySelectorAll('.record-meta a[href^="/demo/"]').length,
        rowFrames: document.querySelectorAll("[data-row-gallery]").length,
        imageBackedRows: document.querySelectorAll('[data-row-gallery][data-gallery-count]:not([data-gallery-count="0"])').length,
        emptyRowFrames: document.querySelectorAll(".record-thumbnail .pixel-no-visual").length,
        rowSlides: document.querySelectorAll("[data-row-slide]").length,
        eagerFirstFrames: document.querySelectorAll('[data-row-slide][data-slide-index="0"][loading="eager"]').length,
        lazyFirstFrames: document.querySelectorAll('[data-row-slide][data-slide-index="0"][loading="lazy"]').length,
        deferredFrames: document.querySelectorAll("[data-row-slide][data-src]:not([src])").length,
        selectedCurrent: document.querySelector('[data-project-row][data-selected="true"]')?.getAttribute("aria-current"),
        repositoriesValid: [...document.querySelectorAll('.record-meta a[target="_blank"]')].every((link) =>
          link.rel.includes("noopener") && link.rel.includes("noreferrer"),
        ),
        bannedPreviewCopy: /NO VISUAL PREVIEW|record remains available|illustrative project plate/.test(document.body.textContent),
        projectSpecificPlaceholderSvg: document.querySelectorAll(".pixel-no-visual svg, .project-plate").length,
        pixelPlaceholders: document.querySelectorAll(".pixel-no-visual").length,
        noVisualLabels: [...document.querySelectorAll(".pixel-label")].every((label) => label.textContent.trim() === "no visual"),
        previewBars: document.querySelectorAll(".preview-bar").length,
        previewCanvases: document.querySelectorAll(".preview-media").length,
        previewCaptions: document.querySelectorAll(".preview-caption").length,
        previewMetaBlocks: document.querySelectorAll(".preview-meta").length,
      };
    });

    assert.equal(result.robots, "noindex");
    assert.equal(result.mains, 1);
    assert.equal(result.rows, 10);
    assert.equal(result.active, 2);
    assert.equal(result.completed, 8);
    assert.deepEqual(result.groupHeadings, ["ACTIVE 02 RECORDS", "COMPLETED 08 RECORDS"]);
    assert.equal(result.nestedAnchors, 0);
    assert.equal(result.initialRecord, result.firstRecord);
    assert.match(result.countText, /10 records/);
    assert.match(result.countText, /2 active/);
    assert.match(result.countText, /8 completed/);
    assert.match(result.countText, /3 interactive demos/);
    assert.equal(result.demoLinks, 3);
    assert.equal(result.rowFrames, 10);
    assert.equal(result.imageBackedRows, 7);
    assert.equal(result.emptyRowFrames, 3);
    assert.equal(result.rowSlides, 17);
    assert.equal(result.eagerFirstFrames, 3);
    assert.equal(result.lazyFirstFrames, 4);
    assert.equal(result.deferredFrames, 10);
    assert.equal(result.selectedCurrent, "true");
    assert.equal(result.bannedPreviewCopy, false);
    assert.equal(result.projectSpecificPlaceholderSvg, 0);
    assert.equal(result.pixelPlaceholders, 4);
    assert.equal(result.noVisualLabels, true);
    assert.equal(result.previewBars, 1);
    assert.equal(result.previewCanvases, 1);
    assert.equal(result.previewCaptions, 1);
    assert.equal(result.previewMetaBlocks, 0);
    assert.ok(result.repositoriesValid);

    await page.reload({ waitUntil: "networkidle" });
    const reloadIds = await page.locator("[data-project-row]").evaluateAll((rows) => rows.map((row) => row.dataset.projectId));
    assert.deepEqual(reloadIds, result.ids);
    await context.close();
  });

  await t.test("the public project list has production metadata, grouped entries and direct links", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const response = await page.goto(LIVE_ROUTE, { waitUntil: "networkidle" });
    assert.equal(response?.status(), 200);
    const result = await page.evaluate(() => ({
      robots: document.querySelector('meta[name="robots"]')?.content,
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      rows: document.querySelectorAll("main article").length,
      active: document.querySelectorAll('main section:first-of-type article').length,
      completed: document.querySelectorAll('main section:nth-of-type(2) article').length,
      designLabLinks: [...document.querySelectorAll("a")].filter((link) => link.href.includes("/design-lab/")).length,
      projectLinks: [...document.querySelectorAll("main h3 a")].map((link) => link.getAttribute("href")),
      mainCount: document.querySelectorAll("main").length,
      activeNav: document.querySelector('.site-header a[aria-current="page"]')?.textContent?.trim(),
    }));
    assert.equal(result.robots, undefined);
    assert.equal(result.canonical, "https://hitesh.one/projects/");
    assert.equal(result.rows, 10);
    assert.equal(result.active, 2);
    assert.equal(result.completed, 8);
    assert.equal(result.designLabLinks, 0);
    assert.equal(result.mainCount, 1);
    assert.equal(result.activeNav, "Projects");
    assert.ok(result.projectLinks.every((href) => /^\/projects\/[^/]+$/.test(href)));

    const sitemap = await fetch(`${BASE}/sitemap-0.xml`).then((sitemapResponse) => sitemapResponse.text());
    assert.ok(sitemap.includes("https://hitesh.one/projects/"));
    assert.equal(sitemap.includes("/design-lab/workstation-work-index"), false);
    await context.close();
  });

  await t.test("project and demo links resolve while external repositories retain attributes", async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(ROUTE, { waitUntil: "networkidle" });
    const links = await page.evaluate(() => ({
      projects: [...document.querySelectorAll(".record-title")].map((link) => link.href),
      demos: [...document.querySelectorAll('.record-meta a[href^="/demo/"]')].map((link) => link.href),
    }));
    for (const href of [...links.projects, ...links.demos]) {
      const response = await fetch(href);
      assert.ok(response.ok, `${href} returned ${response.status}`);
    }
    await context.close();
  });

  await t.test("the prototype uses the same saved dark palette as the Workstation design lab homepage", async () => {
    const context = await browser.newContext({ colorScheme: "dark", viewport: { width: 1440, height: 900 } });
    await context.addInitScript(() => localStorage.setItem("theme", "dark"));
    const page = await context.newPage();
    await page.goto(`${BASE}/design-lab/retro-workstation-plus/`, { waitUntil: "networkidle" });
    const home = await page.evaluate(() => {
      const color = (selector, property) => getComputedStyle(document.querySelector(selector))[property];
      return {
        canvas: color(".wsp", "backgroundColor"),
        panel: color(".panel", "backgroundColor"),
        nav: color(".dirnav", "backgroundColor"),
        title: color(".titlebar", "backgroundColor"),
        text: color(".wsp", "color"),
        muted: color(".rec-desc", "color"),
        border: color(".panel", "borderRightColor"),
        link: color(".panel a", "color"),
        teal: color(".panel-label", "color"),
      };
    });
    await page.goto(ROUTE, { waitUntil: "networkidle" });
    const work = await page.evaluate(() => {
      const color = (selector, property) => getComputedStyle(document.querySelector(selector))[property];
      return {
        canvas: color(".wsp", "backgroundColor"),
        panel: color(".registry-pane", "backgroundColor"),
        nav: color(".dirnav", "backgroundColor"),
        title: color(".titlebar", "backgroundColor"),
        text: color(".wsp", "color"),
        muted: color(".record-description", "color"),
        border: color(".registry-pane", "borderRightColor"),
        link: color(".record-title", "color"),
        teal: color(".group-heading", "color"),
      };
    });
    assert.deepEqual(work, home);
    assert.notEqual(work.canvas, "rgb(37, 42, 46)");
    assert.equal(work.canvas, "rgb(36, 39, 44)");
    assert.equal(work.panel, "rgb(48, 52, 58)");

    const sharedRhythm = await page.evaluate(() => {
      const dimensions = (selector) => {
        const element = document.querySelector(selector);
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return { height: rect.height, padding: style.padding, border: style.borderTopColor };
      };
      return {
        shellWidth: document.querySelector(".shell").getBoundingClientRect().width,
        title: dimensions(".titlebar"),
        nav: dimensions(".dirnav"),
        label: dimensions(".panel-label"),
      };
    });
    assert.equal(sharedRhythm.shellWidth, 1120);
    assert.equal(sharedRhythm.title.height, 41.1875);
    assert.equal(sharedRhythm.nav.height, 35.515625);
    assert.equal(sharedRhythm.label.height, 34.8125);
    await context.close();
  });

  await t.test("small structural text meets WCAG AA contrast", async () => {
    const context = await browser.newContext({ colorScheme: "light", viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(ROUTE, { waitUntil: "networkidle" });
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
    const colors = await page.evaluate(() => {
      return {
        metadata: [getComputedStyle(document.querySelector(".record-meta")).color, getComputedStyle(document.querySelector(".registry-pane")).backgroundColor],
        group: [getComputedStyle(document.querySelector(".group-heading")).color, getComputedStyle(document.querySelector(".registry-pane")).backgroundColor],
        placeholder: [getComputedStyle(document.querySelector(".pixel-label")).color, getComputedStyle(document.querySelector(".pixel-no-visual")).backgroundColor],
      };
    });

    const luminance = (color) => {
      const values = color.match(/[\d.]+/g).slice(0, 3).map(Number).map((value) => value / 255);
      const linear = values.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    };
    const ratio = ([foreground, background]) => {
      const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
      return (values[0] + 0.05) / (values[1] + 0.05);
    };

    for (const [label, pair] of Object.entries(colors)) {
      assert.ok(ratio(pair) >= 4.5, `${label} contrast ${ratio(pair).toFixed(2)} is below 4.5:1`);
    }
    await context.close();
  });

  await t.test("generic pixel placeholders animate deterministically without project-specific diagrams", async () => {
    const context = await browser.newContext({ reducedMotion: "no-preference", viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(ROUTE, { waitUntil: "networkidle" });
    const result = await page.evaluate(() => {
      const placeholder = document.querySelector(".pixel-no-visual");
      const pixel = placeholder.querySelector(".pixel");
      const scan = placeholder.querySelector(".scan-line");
      return {
        count: document.querySelectorAll(".pixel-no-visual").length,
        pixelsPerPlaceholder: [...document.querySelectorAll(".pixel-no-visual")].map((item) => item.querySelectorAll(".pixel").length),
        label: placeholder.querySelector(".pixel-label").textContent.trim(),
        accessibleName: placeholder.getAttribute("aria-label"),
        pixelAnimation: getComputedStyle(pixel).animationName,
        pixelDuration: getComputedStyle(pixel).animationDuration,
        scanAnimation: getComputedStyle(scan).animationName,
        svgCount: document.querySelectorAll(".pixel-no-visual svg").length,
        canvasCount: document.querySelectorAll(".pixel-no-visual canvas").length,
      };
    });
    assert.equal(result.count, 4);
    assert.deepEqual(result.pixelsPerPlaceholder, [20, 20, 20, 20]);
    assert.equal(result.label, "no visual");
    assert.equal(result.accessibleName, "No project image is currently available.");
    assert.equal(result.pixelAnimation, "pixel-flicker");
    assert.equal(result.pixelDuration, "2.4s");
    assert.equal(result.scanAnimation, "scan-pass");
    assert.equal(result.svgCount, 0);
    assert.equal(result.canvasCount, 0);
    const placeholderMarkup = await page.locator(".pixel-no-visual").evaluateAll((items) => items.map((item) => item.innerHTML).join(" "));
    const scriptText = await page.locator("script").evaluateAll((scripts) => scripts.map((script) => script.textContent).join(" "));
    assert.doesNotMatch(placeholderMarkup, /checkerboard|frustum|wireframe|point-cloud|project plate/i);
    assert.doesNotMatch(scriptText, /Math\.random/);
    await context.close();
  });

  await t.test("tag tones are stable, restrained, compact, and contrast-safe", async () => {
    const context = await browser.newContext({ colorScheme: "light", viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(ROUTE, { waitUntil: "networkidle" });
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
    const result = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const context = canvas.getContext("2d");
      const rgba = (color) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        return [...context.getImageData(0, 0, 1, 1).data];
      };
      const luminance = ([r, g, b]) => [r, g, b]
        .map((value) => value / 255)
        .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
        .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
      const contrastRatios = () => [...document.querySelectorAll(".tag-project")].map((tag) => {
        const style = getComputedStyle(tag);
        const values = [luminance(rgba(style.color)), luminance(rgba(style.backgroundColor))].sort((a, b) => b - a);
        return (values[0] + 0.05) / (values[1] + 0.05);
      });
      const lightRatios = contrastRatios();
      const lightBackgrounds = [...document.querySelectorAll(".record-tags .tag-project")]
        .map((tag) => getComputedStyle(tag).backgroundColor);
      document.documentElement.setAttribute("data-theme", "dark");
      const darkRatios = contrastRatios();
      const darkBackgrounds = [...document.querySelectorAll(".record-tags .tag-project")]
        .map((tag) => getComputedStyle(tag).backgroundColor);
      return {
        classes: [...document.querySelectorAll(".tag-project")].map((tag) => `${tag.textContent.trim()}:${[...tag.classList].find((name) => /^tag-(indigo|cyan|amber|teal|rust|blue|neutral)$/.test(name))}`),
        rowTagMaximum: Math.max(...[...document.querySelectorAll(".record-tags")].map((tags) => tags.querySelectorAll(".tag-project:not(.tag-more)").length)),
        overflowMarkers: document.querySelectorAll(".tag-more-desktop").length,
        minimumContrast: Math.min(...lightRatios),
        minimumDarkContrast: Math.min(...darkRatios),
        uniqueLightBackgrounds: new Set(lightBackgrounds).size,
        themeAdjustedBackgrounds: lightBackgrounds.every((background, index) => background !== darkBackgrounds[index]),
        uniqueDarkBackgrounds: new Set(darkBackgrounds).size,
        everyTagFilled: lightBackgrounds.every((background) => background !== "rgba(0, 0, 0, 0)"),
      };
    });
    assert.ok(result.rowTagMaximum <= 3);
    assert.ok(result.overflowMarkers > 0);
    assert.ok(result.minimumContrast >= 4.5, `tag contrast ${result.minimumContrast.toFixed(2)} is below 4.5:1`);
    assert.ok(result.minimumDarkContrast >= 4.5, `dark tag contrast ${result.minimumDarkContrast.toFixed(2)} is below 4.5:1`);
    assert.ok(result.uniqueLightBackgrounds >= 5, `only ${result.uniqueLightBackgrounds} tag background colors rendered`);
    assert.equal(result.themeAdjustedBackgrounds, true);
    assert.ok(result.uniqueDarkBackgrounds >= 5);
    assert.equal(result.everyTagFilled, true);
    await page.reload({ waitUntil: "networkidle" });
    const reloadClasses = await page.locator(".tag-project").evaluateAll((tags) => tags.map((tag) => `${tag.textContent.trim()}:${[...tag.classList].find((name) => /^tag-(indigo|cyan|amber|teal|rust|blue|neutral)$/.test(name))}`));
    assert.deepEqual(reloadClasses, result.classes);
    await context.close();
  });

  await t.test("hover and keyboard focus update the selected preview without navigation", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(ROUTE, { waitUntil: "networkidle" });

    const ipt = page.locator('[data-project-id="ipt-infrastructure-perception-tracking-and-event-analytics"]');
    await ipt.hover();
    await assert.doesNotReject(async () => {
      await page.waitForFunction(() => document.querySelector("[data-preview-title]")?.textContent?.startsWith("IPT:"));
    });
    assert.equal(await ipt.getAttribute("data-selected"), "true");
    const hoverState = await ipt.evaluate((row) => ({
      background: getComputedStyle(row).backgroundColor,
      transform: getComputedStyle(row).transform,
    }));
    await page.locator(".registry-intro").hover();
    await page.waitForTimeout(220);
    const selectedState = await ipt.evaluate((row) => ({
      background: getComputedStyle(row).backgroundColor,
      transform: getComputedStyle(row).transform,
    }));
    const baseBackground = await page.locator('[data-project-id="activation-function-ablation-study-for-3d-point-cloud-classification"]').evaluate((row) => getComputedStyle(row).backgroundColor);
    assert.notEqual(hoverState.transform, "none");
    assert.equal(selectedState.transform, "none");
    assert.notEqual(selectedState.background, baseBackground);

    const lift = page.locator('[data-project-id="liftdepth-risk-road-aware-monocular-bev-occupancy-and-object-risk"] .record-title');
    await lift.focus();
    await page.waitForFunction(() => document.querySelector("[data-preview-title]")?.textContent?.startsWith("LiftDepth"));
    const focusStyle = await lift.evaluate((link) => {
      const style = getComputedStyle(link);
      return { width: style.outlineWidth, style: style.outlineStyle };
    });
    assert.notEqual(focusStyle.width, "0px");
    assert.notEqual(focusStyle.style, "none");
    await context.close();
  });

  await t.test("project titles remain readable under real pointer hover and keyboard Tab focus", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(ROUTE, { waitUntil: "networkidle" });

    const selectors = {
      selectedWrapped: '[data-project-id="clean-and-neat-implementation-of-zhangs-checkerboard-calibration"] .record-title',
      oneLine: '[data-project-id="hide-in-image"] .record-title',
      longEdge: '[data-project-id="ipt-infrastructure-perception-tracking-and-event-analytics"] .record-title',
    };

    const channel = (value) => value / 255 <= 0.04045
      ? value / 255 / 12.92
      : ((value / 255 + 0.055) / 1.055) ** 2.4;
    const luminance = (color) => {
      const [red, green, blue] = color.match(/[\d.]+/g).slice(0, 3).map(Number);
      return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
    };
    const contrast = (foreground, background) => {
      const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
      return (lighter + 0.05) / (darker + 0.05);
    };
    const titleState = (locator) => locator.evaluate((anchor) => {
      const resolvedRgb = (color) => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        const context = canvas.getContext("2d");
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
        return `rgb(${red}, ${green}, ${blue})`;
      };
      const style = getComputedStyle(anchor);
      const row = anchor.closest("[data-project-row]");
      const rowStyle = getComputedStyle(row);
      const rect = anchor.getBoundingClientRect();
      const lineHeight = Number.parseFloat(style.lineHeight);
      const before = getComputedStyle(anchor, "::before");
      const after = getComputedStyle(anchor, "::after");
      return {
        background: style.backgroundColor,
        color: resolvedRgb(style.color),
        rowBackground: resolvedRgb(rowStyle.backgroundColor),
        decoration: style.textDecorationLine,
        thickness: style.textDecorationThickness,
        underlineOffset: style.textUnderlineOffset,
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        opacity: style.opacity,
        visibility: style.visibility,
        height: rect.height,
        lineCount: rect.height / lineHeight,
        before: { content: before.content, background: before.backgroundColor },
        after: { content: after.content, background: after.backgroundColor },
      };
    });
    const pointerHover = async (locator) => {
      await locator.scrollIntoViewIfNeeded();
      const box = await locator.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForTimeout(220);
    };

    const zhang = page.locator(selectors.selectedWrapped);
    const zhangDefault = await titleState(zhang);
    const zhangHeight = zhangDefault.height;
    assert.equal(await zhang.locator("xpath=ancestor::*[@data-project-row][1]").getAttribute("data-selected"), "true");
    await pointerHover(zhang);
    const zhangHover = await titleState(zhang);
    assert.equal(zhangHover.background, "rgba(0, 0, 0, 0)");
    assert.notEqual(zhangHover.color, zhangDefault.color);
    assert.ok(contrast(zhangHover.color, zhangHover.rowBackground) >= 4.5);
    assert.equal(zhangHover.decoration, "underline");
    assert.equal(zhangHover.opacity, "1");
    assert.equal(zhangHover.visibility, "visible");
    assert.equal(zhangHover.height, zhangHeight);
    assert.ok(zhangHover.lineCount > 1.5);
    assert.equal(zhangHover.before.content, "none");
    assert.equal(zhangHover.after.content, "none");
    assert.equal(zhangHover.before.background, "rgba(0, 0, 0, 0)");
    assert.equal(zhangHover.after.background, "rgba(0, 0, 0, 0)");

    const oneLine = page.locator(selectors.oneLine);
    await pointerHover(oneLine);
    const oneLineHover = await titleState(oneLine);
    assert.equal(oneLineHover.background, "rgba(0, 0, 0, 0)");
    assert.ok(oneLineHover.lineCount < 1.5);
    assert.ok(contrast(oneLineHover.color, oneLineHover.rowBackground) >= 4.5);

    const longEdge = page.locator(selectors.longEdge);
    const longHeight = (await titleState(longEdge)).height;
    await pointerHover(longEdge);
    const longHover = await titleState(longEdge);
    assert.equal(longHover.background, "rgba(0, 0, 0, 0)");
    assert.equal(longHover.height, longHeight);
    assert.ok(longHover.lineCount > 1.5);
    assert.ok(contrast(longHover.color, longHover.rowBackground) >= 4.5);
    await page.waitForFunction(() => document.querySelector("[data-preview-title]")?.textContent?.startsWith("IPT:"));

    await page.locator(".registry-intro").hover();
    await page.locator("body").press("Home");
    for (let index = 0; index < 24; index += 1) {
      await page.keyboard.press("Tab");
      if (await page.evaluate(() => document.activeElement?.classList.contains("record-title"))) break;
    }
    assert.equal(await page.evaluate(() => document.activeElement?.classList.contains("record-title")), true);
    await page.waitForTimeout(220);
    const focused = page.locator(".record-title:focus-visible");
    const focusState = await titleState(focused);
    assert.equal(focusState.background, "rgba(0, 0, 0, 0)");
    assert.ok(contrast(focusState.color, focusState.rowBackground) >= 4.5);
    assert.notEqual(focusState.outlineStyle, "none");
    assert.notEqual(focusState.outlineWidth, "0px");
    assert.equal(focusState.decoration, "underline");

    await context.close();
  });

  await t.test("preview covers no-image, single-image, and lazy multi-image states", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(ROUTE, { waitUntil: "networkidle" });

    assert.equal(await page.locator("[data-pixel-placeholder]").count(), 1);
    assert.equal(await page.locator("[data-pixel-placeholder] .pixel-no-visual").getAttribute("aria-label"), "No project image is currently available.");
    assert.equal((await page.locator("[data-pixel-placeholder] .pixel-label").textContent()).trim(), "no visual");
    assert.doesNotMatch(await page.locator("body").textContent(), /NO VISUAL PREVIEW|record remains available|illustrative project plate/);

    const previewTags = page.locator(".preview-topics .tag-project");
    assert.deepEqual(await previewTags.evaluateAll((tags) => tags.map((tag) => tag.textContent.trim())), ["Computer Vision", "C++"]);
    assert.equal(await previewTags.count(), 2);
    assert.notEqual(await previewTags.nth(0).evaluate((tag) => getComputedStyle(tag).backgroundColor), await previewTags.nth(1).evaluate((tag) => getComputedStyle(tag).backgroundColor));

    await page.locator('[data-project-id="activation-function-ablation-study-for-3d-point-cloud-classification"]').hover();
    assert.equal(await page.locator(".preview-slide").count(), 1);
    await page.locator(".registry-intro").hover();
    await page.waitForTimeout(4300);
    assert.equal(await page.locator(".preview-slide.is-visible").getAttribute("data-slide-index"), "0");

    await page.locator('[data-project-id="ipt-infrastructure-perception-tracking-and-event-analytics"]').hover();
    await page.locator(".registry-intro").hover();
    assert.equal(await page.locator('.preview-slide[data-slide-index="1"]').getAttribute("src"), null);
    await page.waitForTimeout(3250);
    assert.equal(await page.locator(".preview-slide.is-visible").getAttribute("data-slide-index"), "0");
    await page.waitForTimeout(1100);
    assert.equal(await page.locator(".preview-slide.is-visible").getAttribute("data-slide-index"), "1");
    assert.ok(await page.locator('.preview-slide[data-slide-index="1"]').getAttribute("src"));
    await context.close();
  });

  await t.test("row thumbnails cover empty, single, lazy multi-image, stagger, and pause states", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });

    const iptGallery = page.locator('[data-project-id="ipt-infrastructure-perception-tracking-and-event-analytics"] [data-row-gallery]');
    const liftGallery = page.locator('[data-project-id="liftdepth-risk-road-aware-monocular-bev-occupancy-and-object-risk"] [data-row-gallery]');
    const activationGallery = page.locator('[data-project-id="activation-function-ablation-study-for-3d-point-cloud-classification"] [data-row-gallery]');
    assert.equal(await activationGallery.locator("[data-row-slide]").count(), 1);
    assert.equal(await page.locator(".record-thumbnail .pixel-no-visual").count(), 3);
    assert.equal(await iptGallery.locator('[data-row-slide=""][data-slide-index="1"]').getAttribute("src"), null);

    await page.waitForTimeout(4150);
    assert.equal(await iptGallery.locator(".record-thumbnail-slide.is-visible").getAttribute("data-slide-index"), "1");
    assert.equal(await liftGallery.locator(".record-thumbnail-slide.is-visible").getAttribute("data-slide-index"), "0");
    assert.ok(await iptGallery.locator('[data-slide-index="1"]').getAttribute("src"));

    await page.reload({ waitUntil: "networkidle" });
    const iptRow = page.locator('[data-project-id="ipt-infrastructure-perception-tracking-and-event-analytics"]');
    await iptRow.hover();
    await page.waitForTimeout(4000);
    assert.equal(await iptRow.locator(".record-thumbnail-slide.is-visible").getAttribute("data-slide-index"), "0");
    await page.locator(".registry-intro").hover();
    await page.waitForTimeout(3750);
    assert.equal(await iptRow.locator(".record-thumbnail-slide.is-visible").getAttribute("data-slide-index"), "1");

    await page.reload({ waitUntil: "networkidle" });
    const liftTitle = page.locator('[data-project-id="liftdepth-risk-road-aware-monocular-bev-occupancy-and-object-risk"] .record-title');
    await liftTitle.focus();
    await page.waitForTimeout(5000);
    assert.equal(await page.locator('[data-project-id="liftdepth-risk-road-aware-monocular-bev-occupancy-and-object-risk"] .record-thumbnail-slide.is-visible').getAttribute("data-slide-index"), "0");
    await context.close();
  });

  await t.test("hover and hidden document states pause the selected slideshow", async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(ROUTE, { waitUntil: "networkidle" });
    const liftRowGallery = page.locator('[data-project-id="liftdepth-risk-road-aware-monocular-bev-occupancy-and-object-risk"] [data-row-gallery]');
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.waitForTimeout(4700);
    assert.equal(await liftRowGallery.locator(".record-thumbnail-slide.is-visible").getAttribute("data-slide-index"), "0");
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: false });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.waitForTimeout(4600);
    assert.equal(await liftRowGallery.locator(".record-thumbnail-slide.is-visible").getAttribute("data-slide-index"), "1");

    const ipt = page.locator('[data-project-id="ipt-infrastructure-perception-tracking-and-event-analytics"]');
    await ipt.hover();
    await page.waitForTimeout(3800);
    assert.equal(await page.locator(".preview-slide.is-visible").getAttribute("data-slide-index"), "0");
    await page.locator(".registry-intro").hover();
    await page.waitForTimeout(3700);
    assert.equal(await page.locator(".preview-slide.is-visible").getAttribute("data-slide-index"), "1");
    await context.close();
  });

  await t.test("reduced motion keeps the first selected image static", async () => {
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(ROUTE, { waitUntil: "networkidle" });
    await page.locator('[data-project-id="ipt-infrastructure-perception-tracking-and-event-analytics"]').hover();
    await page.locator(".registry-intro").hover();
    await page.waitForTimeout(4300);
    assert.equal(await page.locator(".preview-slide.is-visible").getAttribute("data-slide-index"), "0");
    assert.equal(await page.locator('.preview-slide[data-slide-index="1"]').getAttribute("src"), null);
    const rowGallery = page.locator('[data-project-id="liftdepth-risk-road-aware-monocular-bev-occupancy-and-object-risk"] [data-row-gallery]');
    assert.equal(await rowGallery.locator(".record-thumbnail-slide.is-visible").getAttribute("data-slide-index"), "0");
    assert.equal(await rowGallery.locator('[data-slide-index="1"]').getAttribute("src"), null);
    assert.equal(await page.locator(".pixel").first().evaluate((pixel) => getComputedStyle(pixel).animationName), "none");
    assert.equal(await page.locator(".scan-line").first().evaluate((line) => getComputedStyle(line).animationName), "none");
    const reducedTitle = page.locator('[data-project-id="clean-and-neat-implementation-of-zhangs-checkerboard-calibration"] .record-title');
    await reducedTitle.hover();
    assert.equal(await reducedTitle.evaluate((link) => getComputedStyle(link).backgroundColor), "rgba(0, 0, 0, 0)");
    await context.close();
  });

  await t.test("no JavaScript preserves every record, link, group, and the initial preview", async () => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(ROUTE, { waitUntil: "networkidle" });
    assert.equal(await page.locator("[data-project-row]").count(), 10);
    assert.equal(await page.locator(".group-heading").count(), 2);
    assert.equal(await page.locator(".record-title").count(), 10);
    assert.equal(await page.locator("[data-preview-title]").textContent(), "Clean and Neat Implementation of Zhang's Checkerboard calibration");
    assert.equal(await page.locator("[data-pixel-placeholder]").count(), 1);
    assert.equal(await page.locator(".record-thumbnail .pixel-no-visual").count(), 3);
    assert.equal(await page.locator(".pixel-label").first().textContent(), "no visual");
    assert.doesNotMatch(await page.locator("body").textContent(), /NO VISUAL PREVIEW|record remains available|illustrative project plate/);
    assert.equal(await page.locator("[data-row-gallery]").count(), 10);
    assert.equal(await page.locator("[data-row-slide][src]").count(), 7);
    assert.equal(await page.locator("[data-row-slide][data-src]").count(), 10);
    assert.equal(await page.locator(".tag-project").count() > 0, true);
    const pixelAnimation = await page.locator(".pixel").first().evaluate((pixel) => getComputedStyle(pixel).animationName);
    assert.equal(pixelAnimation, "none");
    const noScriptTitle = page.locator('[data-project-id="clean-and-neat-implementation-of-zhangs-checkerboard-calibration"] .record-title');
    await noScriptTitle.hover();
    assert.equal(await noScriptTitle.evaluate((link) => getComputedStyle(link).backgroundColor), "rgba(0, 0, 0, 0)");
    await context.close();
  });

  await t.test("tablet and mobile layouts do not overflow and mobile does not depend on preview", async () => {
    for (const viewport of [{ width: 1024, height: 768 }, { width: 390, height: 844 }, { width: 360, height: 800 }]) {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      await page.goto(ROUTE, { waitUntil: "networkidle" });
      const result = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        rows: document.querySelectorAll("[data-project-row]").length,
        visibleDescriptions: [...document.querySelectorAll(".record-description")].filter((element) => {
          const box = element.getBoundingClientRect();
          return box.width > 0 && box.height > 0;
        }).length,
        previewDisplay: getComputedStyle(document.querySelector("[data-preview-pane]")).display,
        visibleTagsPerRow: [...document.querySelectorAll(".record-tags")].map((tags) =>
          [...tags.querySelectorAll(".tag-project")].filter((tag) => getComputedStyle(tag).display !== "none").length,
        ),
      }));
      assert.equal(result.overflow, 0, `overflow at ${viewport.width}px`);
      assert.equal(result.rows, 10);
      assert.equal(result.visibleDescriptions, 10);
      if (viewport.width <= 760) {
        assert.equal(result.previewDisplay, "none");
        assert.ok(result.visibleTagsPerRow.every((count) => count <= 3));
      }
      await context.close();
    }
  });

  await t.test("public routes still respond without exposing the prototype registry", async () => {
    for (const path of ["/", "/projects", "/projects/ipt-infrastructure-perception-tracking-and-event-analytics/"]) {
      const response = await fetch(`${BASE}${path}`);
      assert.ok(response.ok, `${path} returned ${response.status}`);
    }
    const homepage = await (await fetch(`${BASE}/`)).text();
    assert.match(homepage, /class="portfolio"/);
    assert.doesNotMatch(homepage, /PROJECT REGISTRY/);
  });
});
