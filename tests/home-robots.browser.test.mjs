// Run with a local preview server and Playwright available to Node.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const base = process.env.HOME_TEST_BASE || "http://127.0.0.1:4321";
let chromium;
try { ({ chromium } = createRequire(import.meta.url)("playwright")); } catch {}
const available = await fetch(base, { signal: AbortSignal.timeout(5000) })
  .then(response => response.ok).catch(() => false);
const skip = !chromium ? "Playwright unavailable" : !available ? "preview unavailable" : false;

test("homepage robot visitors", { skip }, async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1366, height: 820 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(base);
  const pause = page.getByRole("button", { name: "Pause robots" });
  const play = page.getByRole("button", { name: "Play robots" });
  const frame = () => page.locator("[data-visitors] .garden").evaluate(c => c.toDataURL());

  await t.test("the robots move, pause from the keyboard and remember a pause", async () => {
    await pause.waitFor();
    const start = await frame();
    await page.waitForTimeout(240);
    assert.notEqual(await frame(), start);
    await pause.press("Space");
    const still = await frame();
    await page.waitForTimeout(240);
    assert.equal(await frame(), still);
    await page.reload();
    await play.waitFor();
    const dark = await frame();
    await page.getByRole("button", { name: "Switch to light mode" }).click();
    assert.notEqual(await frame(), dark);
    await play.press("Enter");
    await pause.waitFor();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await play.waitFor();
  });

  await t.test("the canvases avoid the reading column or sit between links and bio", async () => {
    for (const width of [1440, 1024, 913, 912, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 800 });
      const layout = await page.evaluate(() => {
        const rect = selector => document.querySelector(selector).getBoundingClientRect();
        const main = rect("main");
        const left = rect("[data-visitors] .scout");
        const right = rect("[data-visitors] .garden");
        return {
          clear: left.width ? left.right < main.left && right.left > main.right :
            right.top >= rect("header nav").bottom && right.bottom <= rect(".bio").top,
          overflow: document.documentElement.scrollWidth > innerWidth,
          passThrough: [...document.querySelectorAll("[data-visitors] canvas")].every(c =>
            c.getAttribute("aria-hidden") === "true" && getComputedStyle(c).pointerEvents === "none"),
        };
      });
      assert.deepEqual(layout, { clear: true, overflow: false, passThrough: true }, String(width));
    }
  });

  await t.test("reduced motion starts still and scrolling away suspends the phone animation", async () => {
    await page.reload();
    await play.waitFor();
    const initial = await frame();
    await page.waitForTimeout(200);
    assert.equal(await frame(), initial);
    await play.click();
    await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
    await page.waitForTimeout(200);
    const away = await frame();
    await page.waitForTimeout(200);
    assert.equal(await frame(), away);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(240);
    assert.notEqual(await frame(), away);
    assert.deepEqual(errors, []);
  });

  await t.test("no JavaScript leaves the content and links usable", async () => {
    const plain = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    await plain.goto(base);
    assert.equal(await plain.locator("[data-visitors]").isVisible(), false);
    assert.equal(await plain.locator("main h1").isVisible(), true);
    assert.equal(await plain.locator('a[href="/projects/"]').isVisible(), true);
  });
});
