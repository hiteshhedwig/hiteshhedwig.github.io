// Editorial code blocks: wrap each fenced block in a container with an
// optional quiet header (filename from fence meta `title="..."`, language
// label) and a copy button. Runs BEFORE Astro's Shiki pass (user rehype
// plugins run first); Shiki then highlights the inner <pre><code> in place,
// so the wrapper and header survive.
//
// The copy button is hidden until JS marks <html data-js>, so a no-JS page
// shows no dead control.

const HIDE_LANGS = new Set(["txt", "text", "plaintext", "plain", ""]);

export default function rehypeCodeBlocks() {
  return (tree) => walk(tree);
}

function walk(node) {
  if (!node.children) return;
  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (child.type === "element" && child.tagName === "pre") {
      const code = child.children?.find((c) => c.type === "element" && c.tagName === "code");
      if (code) {
        node.children[i] = wrap(child, code);
        continue;
      }
    }
    walk(child);
  }
}

function wrap(pre, code) {
  // Shiki has already run (Astro highlights before user rehype plugins):
  // language lives on the <pre>, the filename was stashed there by the
  // journal-code-meta transformer. Raw un-highlighted fences fall back to
  // the language- class on <code>.
  const preProps = pre.properties || {};
  const classes = code.properties?.className || [];
  const langClass = (Array.isArray(classes) ? classes : [classes]).find((c) =>
    String(c).startsWith("language-")
  );
  const lang = String(
    preProps["data-language"] ??
      preProps.dataLanguage ??
      (langClass ? String(langClass).slice("language-".length) : "")
  );
  const title = String(preProps["data-title"] ?? preProps.dataTitle ?? "");

  const headChildren = [];
  if (title) headChildren.push(el("span", { className: ["code-title"] }, [text(title)]));
  if (!HIDE_LANGS.has(lang.toLowerCase()))
    headChildren.push(el("span", { className: ["code-lang"] }, [text(lang)]));

  const wrapChildren = [];
  if (headChildren.length) wrapChildren.push(el("div", { className: ["code-head"] }, headChildren));
  wrapChildren.push(
    el(
      "button",
      { type: "button", className: ["code-copy"], "aria-label": "Copy code", "data-copy": "" },
      [text("Copy")]
    ),
    pre
  );
  return el(
    "div",
    { className: ["code-block", ...(headChildren.length ? ["has-head"] : [])] },
    wrapChildren
  );
}

function el(tagName, properties = {}, children = []) {
  return { type: "element", tagName, properties, children };
}
function text(value) {
  return { type: "text", value };
}
