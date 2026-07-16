// Journal markdown-pipeline tests. Builds the exact processor the site uses
// (same config module as astro.config.mjs) and renders isolated fixtures —
// no real article content is involved.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createMarkdownProcessor, markdownConfigDefaults } from "@astrojs/markdown-remark";
import { journalMarkdown } from "../src/lib/journal/markdown-config.mjs";
import { tocItems, cleanHeadingText } from "../src/lib/journal/toc.mjs";
import { mergeFrontmatter } from "../admin/lib/frontmatter.js";
import { relatedPosts } from "../src/lib/journal/related.mjs";

const processor = await createMarkdownProcessor({
  ...markdownConfigDefaults,
  remarkPlugins: journalMarkdown.remarkPlugins,
  rehypePlugins: journalMarkdown.rehypePlugins,
  shikiConfig: journalMarkdown.shikiConfig,
});

const render = (md, frontmatter = {}) => processor.render(md, { frontmatter });

// the citation plugin reports problems via console.warn (visible in builds)
async function renderCapturingWarnings(md, frontmatter = {}) {
  const warnings = [];
  const original = console.warn;
  console.warn = (...args) => warnings.push(args.join(" "));
  try {
    const result = await render(md, frontmatter);
    return { ...result, warnings };
  } finally {
    console.warn = original;
  }
}

test("ordinary markdown still renders (compat)", async () => {
  const { code } = await render("A **bold** [link](https://example.com) and a list:\n\n- one\n- two\n");
  assert.match(code, /<strong>bold<\/strong>/);
  assert.match(code, /<a href="https:\/\/example.com">link<\/a>/);
  assert.match(code, /<ul>/);
});

test("body h1 is demoted to h2 with a slug id", async () => {
  const { code, metadata } = await render("# Legacy Section\n\ntext");
  assert.match(code, /<h2 id="legacy-section">Legacy Section<\/h2>/);
  assert.equal(metadata.headings[0].depth, 2);
});

test("inline and display math render statically via KaTeX", async () => {
  const { code } = await render("Inline $E = mc^2$ and display:\n\n$$\n\\int_0^1 x^2\\,dx\n$$\n");
  assert.match(code, /class="katex"/);
  assert.match(code, /class="katex-display"/);
  // accessible/copyable source representation survives in the MathML annotation
  assert.match(code, /annotation encoding="application\/x-tex"/);
});

test("math inside a semantic block renders", async () => {
  const { code } = await render("> [!METHOD]\n> With $\\alpha = 0.1$:\n>\n> $$\n> y = f(x)\n> $$\n");
  assert.match(code, /data-callout="method"[^>]*/);
  assert.match(code, /katex-display/);
});

test("semantic blocks become calm editorial asides", async () => {
  const md = ["INSIGHT", "QUESTION", "LIMITATION", "METHOD", "THOUGHT", "EVIDENCE"]
    .map((t) => `> [!${t}]\n> Body of ${t.toLowerCase()}.\n`)
    .join("\n");
  const { code } = await render(md);
  for (const t of ["insight", "question", "limitation", "method", "thought", "evidence"]) {
    assert.match(code, new RegExp(`<aside class="callout callout-${t}"[^>]*data-label`));
    assert.match(code, new RegExp(`Body of ${t}\\.`));
  }
});

test("quote block keeps blockquote semantics and supports citation + locator", async () => {
  const { code } = await render(
    `> [!QUOTE]\n> “A quoted passage.” [@zhang2000flexible, p. 4]\n`,
    { bibliography: "design-lab-demo.bib" }
  );
  assert.match(code, /<blockquote class="callout callout-quote"/);
  assert.match(code, /href="#ref-zhang2000flexible"/);
  assert.match(code, /\[1, p\. 4\]/);
});

test("figure block: wide, caption, source", async () => {
  const { code } = await render(
    `> [!FIGURE] wide\n> ![Alt text](/images/design-lab/journal/feedforward-provisional.png)\n> The caption line.\n> Source: the original article.\n`
  );
  assert.match(code, /<figure class="md-figure figure-wide">/);
  assert.match(code, /<figcaption>/);
  assert.match(code, /class="figure-source"/);
  assert.match(code, /width="\d+" height="\d+"|width="\d+"/); // intrinsic dims
});

test("figure block: full width + gallery for multiple images", async () => {
  const { code } = await render(
    `> [!FIGURE] full\n> ![a](/images/design-lab/journal/feedforward-provisional.png) ![b](/images/design-lab/journal/backprop-hero-provisional.webp)\n> Two side by side.\n`
  );
  assert.match(code, /figure-full/);
  assert.match(code, /figure-gallery/);
});

test("plain markdown image becomes a normal figure; title slot is the caption", async () => {
  const { code } = await render(
    `![Network diagram](/images/design-lab/journal/feedforward-provisional.png "A caption from the title slot.")`
  );
  assert.match(code, /<figure class="md-figure figure-normal">/);
  assert.match(code, /<figcaption>A caption from the title slot\.<\/figcaption>/);
  assert.match(code, /loading="lazy"/);
  assert.match(code, /decoding="async"/);
});

test("missing local image gets the designed state with the original path preserved", async () => {
  const { code } = await render(`![Lost figure](/hedwig_explains/img/does-not-exist.png)`);
  assert.match(code, /figure-missing-frame/);
  assert.match(code, /data-original-src="\/hedwig_explains\/img\/does-not-exist.png"/);
  assert.match(code, /Figure unavailable/);
  assert.doesNotMatch(code, /<img[^>]*does-not-exist/);
});

test("tables are wrapped in a scroll region (mobile containment)", async () => {
  const { code } = await render(`| A | B |\n|---|---|\n| 1 | 2 |\n`);
  assert.match(code, /<div class="table-scroll" tabindex="0" role="region"[^>]*>\s*<table>/);
});

test("citations resolve against the bib; references section is generated", async () => {
  const { code, metadata } = await render(
    "As shown [@zhang2000flexible] and [@kalman1960new; @rumelhart1986learning].",
    { bibliography: "design-lab-demo.bib" }
  );
  assert.match(code, /href="#ref-zhang2000flexible"[^>]*>\[1\]/);
  assert.match(code, /href="#ref-kalman1960new"[^>]*>\[2\]/);
  assert.match(code, /href="#ref-rumelhart1986learning"[^>]*>\[3\]/);
  assert.match(code, /<h2[^>]*>References<\/h2>/);
  assert.match(code, /<li id="ref-zhang2000flexible">/);
  assert.match(code, /doi\.org\/10\.1109\/34\.888718/);
  // the generated References heading participates in the TOC data
  assert.ok(metadata.headings.some((h) => h.text === "References"));
});

test("a missing citation key fails loudly, never silently", async () => {
  const { code, warnings } = await renderCapturingWarnings("Bogus claim [@no-such-key].", {
    bibliography: "design-lab-demo.bib",
  });
  assert.match(code, /class="citation-missing"/);
  assert.match(code, /\[@no-such-key\?\]/);
  // the warning identifies the missing key AND the bibliography source
  assert.ok(warnings.some((w) => w.includes("no-such-key") && w.includes("design-lab-demo.bib")));
});

test("citation tokens without a bibliography degrade to visible markers + warning", async () => {
  const { code, warnings } = await renderCapturingWarnings("Claim [@orphan2026].");
  assert.match(code, /citation-missing/);
  assert.ok(warnings.some((w) => w.includes("orphan2026")));
});

test("footnotes render with sr-only heading and stay out of the TOC", async () => {
  const { code, metadata } = await render("Text.[^1]\n\n[^1]: The note.\n\n## Real heading\n");
  assert.match(code, /section data-footnotes/);
  assert.match(code, /class="sr-only"/);
  const items = tocItems(metadata.headings);
  assert.ok(items.every((h) => h.slug !== "footnote-label"));
  assert.ok(items.some((h) => h.text === "Real heading"));
});

test("TOC hygiene: trailing punctuation trimmed, h2/h3 only, duplicates keep unique slugs", async () => {
  const { metadata } = await render(
    "## Model :\n\n## Description -\n\n### Deep\n\n#### Too deep\n\n## Dup\n\n## Dup\n"
  );
  const items = tocItems(metadata.headings);
  assert.deepEqual(
    items.map((h) => h.text),
    ["Model", "Description", "Deep", "Dup", "Dup"]
  );
  const dupSlugs = items.filter((h) => h.text === "Dup").map((h) => h.slug);
  assert.notEqual(dupSlugs[0], dupSlugs[1]);
  assert.equal(cleanHeadingText("Conclusion :"), "Conclusion");
});

test("code blocks: theme-aware shiki, wrapper, language label, filename, copy button", async () => {
  const { code } = await render('```python title="train.py"\nprint("hi")\n```\n');
  assert.match(code, /--shiki-light/);
  assert.match(code, /--shiki-dark/);
  assert.match(code, /<div class="code-block has-head">/);
  assert.match(code, /class="code-lang">python</);
  assert.match(code, /class="code-title">train\.py</);
  assert.match(code, /button[^>]*data-copy/);
});

test("plain fenced code (no language) keeps working without a header", async () => {
  const { code } = await render("```\nplain text block\n```\n");
  assert.match(code, /<div class="code-block">/);
  assert.doesNotMatch(code, /code-head/);
});

test("math: fraction renders (KaTeX frac structure + MathML mfrac)", async () => {
  const { code } = await render("$$\nF_R = \\frac{f_y}{f_x}\n$$\n");
  assert.match(code, /class="katex-display"/);
  assert.match(code, /<mfrac>/);
  assert.match(code, /class="[^"]*\bfrac\b[^"]*"/);
});

test("math: matrix renders (MathML mtable)", async () => {
  const { code } = await render(
    "$$\nK = \\begin{bmatrix} f & 0 \\\\ 0 & f \\end{bmatrix}\n$$\n"
  );
  assert.match(code, /<mtable/);
  assert.match(code, /katex-display/);
});

test("math: multi-line aligned environment renders", async () => {
  const { code } = await render(
    "$$\n\\begin{aligned}\na &= b + c \\\\\n&= d\n\\end{aligned}\n$$\n"
  );
  assert.match(code, /katex-display/);
  assert.match(code, /<mtable/);
});

test("math: inline equation inside a list item and next to bold/punctuation", async () => {
  const { code } = await render(
    "- item with $f_x$ inline\n\n**bold $F_R$** and ($\\mu$), “$\\nu$”.\n"
  );
  assert.match(code, /<li>[^]*class="katex"[^]*<\/li>/);
  assert.match(code, /<strong>[^]*class="katex"[^]*<\/strong>/);
});

test("math: display equations are keyboard-scrollable labeled regions", async () => {
  const { code } = await render("$$\nE = mc^2\n$$\n");
  assert.match(
    code,
    /<span class="katex-display" tabindex="0" role="region" aria-label="Equation">/
  );
});

test("math: no color is baked into KaTeX output (inherits theme)", async () => {
  const { code } = await render("Inline $f_x$ and\n\n$$\nE = mc^2\n$$\n");
  const mathHtml = code.match(/<span class="katex-display"[^]*$/)[0];
  assert.doesNotMatch(mathHtml, /style="[^"]*color\s*:/);
});

test("legacy external equation images stay images — never classified as math or missing", async () => {
  const { code } = await render(
    "Params ![k1, k2, k3](https://latex.codecogs.com/svg.latex?(k_1,%20k_2,%20k_3)) are zero.\n"
  );
  assert.match(code, /<img[^>]*latex\.codecogs\.com/);
  assert.doesNotMatch(code, /katex/);
  assert.doesNotMatch(code, /figure-missing-frame/);
});

test("code and math stay separate: $ inside fences and inline code is literal", async () => {
  const { code } = await render('Inline `cost = "$40"` and:\n\n```python\ns = "$x$"\n```\n');
  assert.doesNotMatch(code, /katex/);
  assert.match(code, /<div class="code-block has-head">/);
});

test("math theme CSS: katex inherits color; legacy equation images get a dark matte", () => {
  const css = fs.readFileSync(new URL("../src/styles/global.css", import.meta.url), "utf8");
  assert.match(css, /\.katex,\s*\.katex-display\s*\{\s*color:\s*inherit/);
  assert.match(css, /img\[src\*="latex\.codecogs\.com"\]/);
  assert.match(css, /:root\[data-theme="dark"\]\s+\.prose img\[src\*="latex\.codecogs\.com"\]/);
});

test("no-JS safety: fade-up is gated behind data-js; prose wraps long URLs", () => {
  const css = fs.readFileSync(new URL("../src/styles/global.css", import.meta.url), "utf8");
  assert.match(css, /\[data-js\]\s+\.fade-up/);
  assert.doesNotMatch(css, /^\s*\.fade-up\s*\{\s*opacity:\s*0/m);
  assert.match(css, /\.prose a\s*\{\s*overflow-wrap:\s*anywhere/);
});

test("related writing requires a strong signal — one weak shared tag is not enough", () => {
  const mk = (id, tags, relatedProject) => ({
    id,
    data: { tags, relatedProject, date: new Date("2026-01-01") },
  });
  const me = mk("me", ["python", "calibration", "cameras"]);
  const strong = mk("strong", ["calibration", "cameras"]);
  const weak = mk("weak", ["python"]); // generic single overlap → excluded
  const none = mk("none", ["cooking"]);
  const picks = relatedPosts(me, [me, strong, weak, none]);
  assert.deepEqual(picks.map((p) => p.id), ["strong"]);
});

test("related writing: shared related project counts as a strong signal; empty result hides block", () => {
  const mk = (id, tags, relatedProject) => ({
    id,
    data: { tags, relatedProject, date: new Date("2026-01-01") },
  });
  const me = mk("me", ["a"], "proj-x");
  const viaProject = mk("via-project", ["z"], "proj-x");
  assert.deepEqual(relatedPosts(me, [me, viaProject]).map((p) => p.id), ["via-project"]);
  const loner = mk("loner", ["only"], undefined);
  assert.deepEqual(relatedPosts(loner, [loner, mk("other", ["different"])]), []);
});

test("admin merge preserves unknown frontmatter keys, arrays and objects", () => {
  const existing = {
    title: "Old",
    tags: ["a"],
    researchOS: { exportId: "xyz", assets: ["fig-01.png"] },
    citations: ["zhang2000flexible"],
  };
  const incoming = { title: "New", tags: ["a", "b"] };
  const merged = mergeFrontmatter(existing, incoming, ["title", "tags", "draft"]);
  assert.equal(merged.title, "New");
  assert.deepEqual(merged.tags, ["a", "b"]);
  assert.deepEqual(merged.researchOS, { exportId: "xyz", assets: ["fig-01.png"] });
  assert.deepEqual(merged.citations, ["zhang2000flexible"]);
});

test("admin merge: clearing a known field removes it; unknown never dropped", () => {
  const existing = { title: "Old", subtitle: "Gone", bibliography: "refs.bib" };
  // form.read() omits cleared fields entirely; subtitle is known → removed
  const merged = mergeFrontmatter(existing, { title: "Old" }, ["title", "subtitle"]);
  assert.ok(!("subtitle" in merged));
  assert.equal(merged.bibliography, "refs.bib");
});
