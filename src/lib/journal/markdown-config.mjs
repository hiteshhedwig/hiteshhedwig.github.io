// Single source of truth for the Journal markdown pipeline, shared by
// astro.config.mjs and the pipeline tests (tests build the same processor
// via @astrojs/markdown-remark, so what is tested is what ships).

import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeDemoteH1 from "../rehype-demote-h1.mjs";
import remarkCallouts from "./remark-callouts.mjs";
import remarkCitations from "./remark-citations.mjs";
import rehypeFigures from "./rehype-figures.mjs";
import rehypeMathDisplay from "./rehype-math-display.mjs";
import rehypeTables from "./rehype-tables.mjs";
import rehypeCodeBlocks from "./rehype-code-blocks.mjs";

// carries ```lang title="file.py" fence meta onto the highlighted <pre> so
// rehype-code-blocks (which runs after Shiki) can render a filename header
const codeMetaTransformer = {
  name: "journal-code-meta",
  pre(node) {
    const raw = this.options?.meta?.__raw;
    if (!raw) return;
    const m = String(raw).match(/title="([^"]+)"|title='([^']+)'/);
    if (m) node.properties["data-title"] = m[1] || m[2];
  },
};

/** @satisfies {import("astro").AstroUserConfig["markdown"]} */
export const journalMarkdown = {
  remarkPlugins: [remarkMath, remarkCallouts, remarkCitations],
  rehypePlugins: [
    rehypeDemoteH1,
    [rehypeKatex, { output: "htmlAndMathml" }],
    rehypeMathDisplay,
    rehypeFigures,
    rehypeTables,
    rehypeCodeBlocks,
  ],
  shikiConfig: {
    themes: { light: "github-light", dark: "github-dark-dimmed" },
    defaultColor: false,
    transformers: [codeMetaTransformer],
  },
};
