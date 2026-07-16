// Build-time citations for the Journal.
//
// In-text tokens (Research OS export compatible):
//   [@key]              -> numbered in-text link: [1]
//   [@key, p. 4]        -> [1, p. 4]
//   [@a; @b]            -> [1, 2]
// Bibliography source: frontmatter `bibliography:` —
//   a bare filename resolves to src/content/bib/<name>,
//   a path (contains "/") resolves from the project root.
// A References section (h2 + ordered list) is appended when at least one
// citation resolves. Unknown keys never fail silently: they render as a
// visible [@key?] marker and emit a build warning.

import fs from "node:fs";
import path from "node:path";
import { parseBib, shortAuthors } from "./bib.mjs";

const TOKEN = /\[((?:[^\[\]@]*?)@[^\[\]]+?)\]/g;
const SKIP = new Set(["code", "inlineCode", "math", "inlineMath", "link", "definition"]);

export default function remarkCitations() {
  return (tree, file) => {
    const fm = file?.data?.astro?.frontmatter || {};
    const cwd = file?.cwd || process.cwd();

    let bib = new Map();
    if (fm.bibliography) {
      const spec = String(fm.bibliography);
      const bibPath = spec.includes("/")
        ? path.join(cwd, spec.replace(/^\//, ""))
        : path.join(cwd, "src/content/bib", spec);
      if (fs.existsSync(bibPath)) {
        bib = parseBib(fs.readFileSync(bibPath, "utf8"));
      } else {
        warn(file, `bibliography file not found: ${spec} (resolved ${bibPath})`);
      }
    }

    const order = []; // keys in order of first citation
    const numbers = new Map();

    bib.source = fm.bibliography ? String(fm.bibliography) : "(no bibliography in frontmatter)";
    transform(tree, bib, numbers, order, file);

    if (order.length > 0) {
      tree.children.push(referencesHeading(), referencesList(order, bib));
    }
  };
}

function warn(file, msg) {
  try {
    file.message(`[citations] ${msg}`);
  } catch {}
  console.warn(`[citations] ${file?.path || "document"}: ${msg}`);
}

function transform(node, bib, numbers, order, file) {
  if (SKIP.has(node.type)) return;
  if (!node.children) return;
  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (child.type === "text" && child.value.includes("@")) {
      const replaced = splitTextNode(child, bib, numbers, order, file);
      if (replaced) {
        node.children.splice(i, 1, ...replaced);
        i += replaced.length - 1;
        continue;
      }
    }
    transform(child, bib, numbers, order, file);
  }
}

function splitTextNode(textNode, bib, numbers, order, file) {
  const value = textNode.value;
  TOKEN.lastIndex = 0;
  let m;
  let last = 0;
  const out = [];
  while ((m = TOKEN.exec(value))) {
    const inner = m[1];
    const parsed = parseCitationGroup(inner);
    if (!parsed) continue; // not a citation-looking bracket; leave verbatim
    if (m.index > last) out.push({ type: "text", value: value.slice(last, m.index) });
    out.push(...citeNodes(parsed, bib, numbers, order, file));
    last = m.index + m[0].length;
  }
  if (out.length === 0) return null;
  if (last < value.length) out.push({ type: "text", value: value.slice(last) });
  return out;
}

// "see @kalman1960, p. 4; @bucy1961" -> [{key, locator, prefix}]
function parseCitationGroup(inner) {
  const items = [];
  for (const part of inner.split(";")) {
    const m = part.trim().match(/^([^@]*)@([\w:.\-]+)\s*(?:,\s*(.+))?$/);
    if (!m) return null;
    items.push({ prefix: m[1].trim(), key: m[2], locator: (m[3] || "").trim() });
  }
  return items.length ? items : null;
}

function citeNodes(items, bib, numbers, order, file) {
  const nodes = [];
  items.forEach((item, idx) => {
    if (idx > 0) nodes.push({ type: "text", value: " " });
    if (item.prefix) nodes.push({ type: "text", value: item.prefix + " " });
    if (bib.has(item.key)) {
      if (!numbers.has(item.key)) {
        order.push(item.key);
        numbers.set(item.key, order.length);
      }
      const n = numbers.get(item.key);
      const label = `[${n}${item.locator ? `, ${item.locator}` : ""}]`;
      const entry = bib.get(item.key);
      nodes.push({
        type: "journal-cite",
        data: {
          hName: "a",
          hProperties: {
            href: `#ref-${item.key}`,
            className: ["citation"],
            title: `${shortAuthors(entry.author)}${entry.year ? `, ${entry.year}` : ""}`,
          },
        },
        children: [{ type: "text", value: label }],
      });
    } else {
      warn(file, `unknown citation key "@${item.key}" — bibliography: ${bib.source ?? "(none)"}`);
      nodes.push({
        type: "journal-cite",
        data: {
          hName: "span",
          hProperties: { className: ["citation-missing"], title: "Unknown citation key" },
        },
        children: [{ type: "text", value: `[@${item.key}?]` }],
      });
    }
  });
  return nodes;
}

function referencesHeading() {
  return {
    type: "heading",
    depth: 2,
    data: { hProperties: { className: ["references-heading"] } },
    children: [{ type: "text", value: "References" }],
  };
}

function referencesList(order, bib) {
  return {
    type: "journal-refs",
    data: { hName: "ol", hProperties: { className: ["references-list"] } },
    children: order.map((key) => {
      const e = bib.get(key);
      const venue = e.journal || e.booktitle || e.publisher || e.howpublished || "";
      const parts = [];
      const authors = formatAuthors(e.author);
      if (authors) parts.push({ type: "text", value: `${authors}. ` });
      if (e.title) parts.push({ type: "emphasis", children: [{ type: "text", value: e.title }] }, { type: "text", value: ". " });
      if (venue) parts.push({ type: "text", value: `${venue}` });
      if (e.year) parts.push({ type: "text", value: `${venue ? ", " : ""}${e.year}.` });
      else if (venue) parts.push({ type: "text", value: "." });
      const links = [];
      if (e.doi) links.push({ label: `doi:${e.doi}`, href: `https://doi.org/${e.doi}` });
      else if (e.eprint) links.push({ label: `arXiv:${e.eprint}`, href: `https://arxiv.org/abs/${e.eprint}` });
      else if (e.url) links.push({ label: "link", href: e.url });
      for (const l of links) {
        parts.push({ type: "text", value: " " });
        parts.push({
          type: "link",
          url: l.href,
          data: { hProperties: { className: ["reference-link"] } },
          children: [{ type: "text", value: l.label }],
        });
      }
      return {
        type: "journal-ref",
        data: { hName: "li", hProperties: { id: `ref-${key}` } },
        children: [{ type: "paragraph", children: parts }],
      };
    }),
  };
}

function formatAuthors(author) {
  if (!author) return "";
  const names = author.split(/\s+and\s+/i).map((n) => n.trim());
  if (names.length <= 3) return names.join(", ");
  return `${names[0]} et al.`;
}
