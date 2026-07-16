// Portable semantic blocks + figure/table blocks for the Journal.
//
// Convention (documented in docs/JOURNAL_CONTENT_CONTRACT.md): a blockquote
// whose first line is a [!TYPE] marker. Without this renderer the marker is
// still readable Markdown — a blockquote with a small label line — which is
// the portability requirement for Research OS exports.
//
//   > [!INSIGHT]            aside.callout.callout-insight
//   > [!QUOTE]              blockquote.callout.callout-quote  (keeps quote semantics)
//   > [!FIGURE] wide        figure.md-figure.figure-wide  (image(s) + caption)
//   > [!TABLE] wide         div.table-block.table-wide    (table + caption)

const SEMANTIC = {
  INSIGHT: "Insight",
  QUESTION: "Question",
  LIMITATION: "Limitation",
  METHOD: "Method",
  THOUGHT: "Thought",
  QUOTE: "Quote",
  EVIDENCE: "Evidence",
};

const MARKER = /^\[!([A-Z]+)\]([^\n]*)(?:\n|$)/;

export default function remarkCallouts() {
  return (tree) => {
    walk(tree);
  };
}

function walk(node) {
  if (node.children) node.children.forEach(walk);
  if (node.type !== "blockquote" || !node.children?.length) return;

  const first = node.children[0];
  if (first.type !== "paragraph" || first.children?.[0]?.type !== "text") return;
  const m = first.children[0].value.match(MARKER);
  if (!m) return;

  const type = m[1];
  const rest = m[2].trim();
  if (!(type in SEMANTIC) && type !== "FIGURE" && type !== "TABLE") return;

  // strip the marker line from the first paragraph
  first.children[0].value = first.children[0].value.slice(m[0].length);
  if (!first.children[0].value) {
    first.children.shift();
    // drop a leading break left behind by the marker line
    if (first.children[0]?.type === "break") first.children.shift();
  }
  if (first.children.length === 0) node.children.shift();

  if (type === "FIGURE") return toFigure(node, rest);
  if (type === "TABLE") return toTableBlock(node, rest);

  node.data = {
    hName: type === "QUOTE" ? "blockquote" : "aside",
    hProperties: {
      className: ["callout", `callout-${type.toLowerCase()}`],
      "data-callout": type.toLowerCase(),
      "data-label": SEMANTIC[type],
    },
  };
}

function parseWidth(rest) {
  const t = rest.toLowerCase();
  if (/\bfull\b/.test(t)) return "full";
  if (/\bwide\b/.test(t)) return "wide";
  return "normal";
}

function toFigure(node, rest) {
  const width = parseWidth(rest);
  const images = [];
  const captions = [];
  for (const child of node.children) {
    if (child.type === "paragraph") {
      // images may share a paragraph with the caption text (soft-wrapped
      // blockquote lines) — pull them out, keep the words as caption
      child.children = child.children.filter((c) => {
        if (c.type === "image") {
          images.push(c);
          return false;
        }
        return c.type !== "break";
      });
      trimEdges(child);
      if (child.children.length) captions.push(...splitSource(child));
    } else {
      captions.push(child);
    }
  }

  const children = [];
  if (images.length) {
    children.push({
      type: "journal-figure-media",
      data: { hName: "div", hProperties: { className: ["figure-media"] } },
      children: images,
    });
  }
  if (captions.length) {
    children.push({ type: "journal-figcaption", data: { hName: "figcaption" }, children: captions });
  }
  node.children = children;
  node.data = {
    hName: "figure",
    hProperties: {
      className: [
        "md-figure",
        `figure-${width}`,
        ...(images.length > 1 ? ["figure-gallery"] : []),
      ],
    },
  };
}

function trimEdges(paragraph) {
  const first = paragraph.children[0];
  if (first?.type === "text") {
    first.value = first.value.replace(/^\s+/, "");
    if (!first.value) paragraph.children.shift();
  }
  const last = paragraph.children[paragraph.children.length - 1];
  if (last?.type === "text") {
    last.value = last.value.replace(/\s+$/, "");
    if (!last.value) paragraph.children.pop();
  }
}

// "The caption.\nSource: Zhang et al." -> caption paragraph + source paragraph
function splitSource(paragraph) {
  for (let i = 0; i < paragraph.children.length; i++) {
    const c = paragraph.children[i];
    if (c.type !== "text") continue;
    const m = c.value.match(/(^|\n)\s*Source:/);
    if (!m) continue;
    const at = m.index + m[1].length;
    const before = c.value.slice(0, at).replace(/\s+$/, "");
    const from = c.value.slice(at);
    const sourceChildren = [{ type: "text", value: from }, ...paragraph.children.slice(i + 1)];
    const captionChildren = [...paragraph.children.slice(0, i)];
    if (before) captionChildren.push({ type: "text", value: before });
    const out = [];
    if (captionChildren.length) {
      out.push({
        type: "paragraph",
        data: { hName: "p", hProperties: { className: ["figure-text"] } },
        children: captionChildren,
      });
    }
    out.push({
      type: "paragraph",
      data: { hName: "p", hProperties: { className: ["figure-source"] } },
      children: sourceChildren,
    });
    return out;
  }
  paragraph.data = { hName: "p", hProperties: { className: ["figure-text"] } };
  return [paragraph];
}

function toTableBlock(node, rest) {
  const width = parseWidth(rest);
  for (const child of node.children) {
    if (child.type === "paragraph") {
      child.data = { hName: "p", hProperties: { className: ["table-caption"] } };
    }
  }
  node.data = {
    hName: "div",
    hProperties: {
      className: ["table-block", ...(width !== "normal" ? [`table-${width}`] : [])],
    },
  };
}
