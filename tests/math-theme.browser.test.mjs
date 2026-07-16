// Browser-level math theme tests: computed color of visible .katex under both
// themes, theme switching, mobile containment, MathML accessibility.
//
// Needs (a) Playwright and (b) the site served at MATH_TEST_BASE (default
// http://localhost:4321 — `npm run dev`). Skips with a clear message when
// either is unavailable, so `npm test` stays runnable everywhere.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const BASE = process.env.MATH_TEST_BASE || "http://127.0.0.1:4321";
const PAGE = BASE + "/design-lab/journal/math-stress/";

function loadPlaywright() {
  const candidates = [
    import.meta.url, // project-local install, if ever added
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
const serverUp = await fetch(PAGE, { signal: AbortSignal.timeout(10000) })
  .then((r) => r.ok)
  .catch(() => false);
const skip = !playwright
  ? "playwright not installed"
  : !serverUp
    ? `site not reachable at ${PAGE} (run \`npm run dev\`)`
    : false;

test("math theme in the browser", { skip }, async (t) => {
  const browser = await playwright.chromium.launch();
  t.after(() => browser.close());

  async function probe(theme) {
    const ctx = await browser.newContext({ colorScheme: theme, viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(PAGE, { waitUntil: "networkidle" });
    await page.evaluate((th) => document.documentElement.setAttribute("data-theme", th), theme);
    const r = await page.evaluate(() => {
      const color = (sel) => getComputedStyle(document.querySelector(sel)).color;
      const mmBox = document.querySelector(".katex-mathml").getBoundingClientRect();
      const htmlBox = document.querySelector(".katex-html").getBoundingClientRect();
      return {
        prose: color(".journal-prose p"),
        inline: color("p .katex"),
        display: color(".katex-display .katex"),
        callout: color(".callout-limitation .katex"),
        katexFont: getComputedStyle(document.querySelector(".katex-html .mord")).fontFamily,
        mathmlPresent: !!document.querySelector(".katex-mathml annotation"),
        // sr-only style clip box: effectively invisible, still in the tree
        mathmlHidden: mmBox.width <= 1 && mmBox.height <= 1,
        htmlShown: htmlBox.width > 1 && getComputedStyle(document.querySelector(".katex-html")).display !== "none",
      };
    });
    await ctx.close();
    return r;
  }

  const rgb = (s) => s.match(/[\d.]+/g).slice(0, 3).map(Number);
  const isDarkColor = (s) => rgb(s).reduce((a, b) => a + b, 0) < 180;

  await t.test("light: equations match prose ink, not lighter, not black-on-black", async () => {
    const r = await probe("light");
    assert.equal(r.inline, r.prose);
    assert.equal(r.display, r.prose);
    assert.equal(r.callout, r.prose);
  });

  await t.test("dark: equations inherit the light foreground — never near-black", async () => {
    const r = await probe("dark");
    assert.equal(r.inline, r.prose);
    assert.equal(r.display, r.prose);
    assert.equal(r.callout, r.prose);
    assert.ok(!isDarkColor(r.inline), `dark-theme equation color ${r.inline} is near-black`);
  });

  await t.test("KaTeX CSS loaded; MathML present but visually hidden; HTML layer shown", async () => {
    const r = await probe("dark");
    assert.match(r.katexFont, /KaTeX/);
    assert.ok(r.mathmlPresent, "MathML annotation missing");
    assert.ok(r.mathmlHidden, "MathML and HTML both visible");
    assert.ok(r.htmlShown);
  });

  await t.test("theme switch updates equation color immediately, no reload", async () => {
    const ctx = await browser.newContext({ colorScheme: "light" });
    const page = await ctx.newPage();
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const sw = await page.evaluate(() => {
      const k = document.querySelector("p .katex");
      document.documentElement.setAttribute("data-theme", "light");
      const before = getComputedStyle(k).color;
      document.documentElement.setAttribute("data-theme", "dark");
      const after = getComputedStyle(k).color;
      return { before, after };
    });
    assert.notEqual(sw.before, sw.after);
    await ctx.close();
  });

  await t.test("mobile: long display equation scrolls internally; page never overflows", async () => {
    const ctx = await browser.newContext({ colorScheme: "dark", viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const r = await page.evaluate(() => {
      const doc = document.documentElement;
      const kds = [...document.querySelectorAll(".katex-display")];
      return {
        pageOverflow: doc.scrollWidth - doc.clientWidth,
        someScrollInternally: kds.some((k) => k.scrollWidth > k.clientWidth + 1),
        allFocusable: kds.every((k) => k.getAttribute("tabindex") === "0"),
      };
    });
    assert.equal(r.pageOverflow, 0);
    assert.ok(r.someScrollInternally, "long equation should overflow its own region on 390px");
    assert.ok(r.allFocusable, "display equations must be keyboard-scrollable");
    await ctx.close();
  });

  await t.test("legacy codecogs image: not math; warm matte in dark mode only", async () => {
    for (const theme of ["light", "dark"]) {
      const ctx = await browser.newContext({ colorScheme: theme });
      const page = await ctx.newPage();
      await page.goto(PAGE, { waitUntil: "networkidle" });
      await page.evaluate((th) => document.documentElement.setAttribute("data-theme", th), theme);
      const r = await page.evaluate(() => {
        const img = document.querySelector('img[src*="latex.codecogs.com"]');
        return {
          insideKatex: !!img.closest(".katex"),
          bg: getComputedStyle(img).backgroundColor,
        };
      });
      assert.equal(r.insideKatex, false);
      if (theme === "dark") assert.notEqual(r.bg, "rgba(0, 0, 0, 0)", "dark matte missing");
      else assert.equal(r.bg, "rgba(0, 0, 0, 0)", "light theme must not add a matte");
      await ctx.close();
    }
  });
});
