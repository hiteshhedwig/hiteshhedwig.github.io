// Figure treatment for article images (hast).
//
// - Every <img>: loading=lazy, decoding=async; local files get intrinsic
//   width/height (no layout shift).
// - Local images whose file is missing under public/ are replaced with a
//   designed missing-figure state (original path preserved as diagnostic
//   metadata) instead of a browser broken-image icon.
// - A paragraph containing only an image becomes
//   <figure class="md-figure figure-normal">; the Markdown title slot
//   (`![alt](src "Caption")` — the Research OS convention) becomes the
//   <figcaption>.

import fs from "node:fs";
import path from "node:path";
import { imageSize } from "image-size";

export default function rehypeFigures() {
  return (tree, file) => {
    const cwd = file?.cwd || process.cwd();
    processImages(tree, null, cwd);
    wrapStandalone(tree, false);
  };
}

function processImages(node, parent, cwd) {
  if (node.children) {
    // iterate over a copy: replacements splice in place
    for (const child of [...node.children]) processImages(child, node, cwd);
  }
  if (node.type !== "element" || node.tagName !== "img") return;
  const props = node.properties || (node.properties = {});
  const src = String(props.src || "");
  const isLocal = src.startsWith("/") && !src.startsWith("//");

  if (isLocal) {
    const clean = decodeURIComponent(src.split(/[?#]/)[0]);
    const filePath = path.join(cwd, "public", clean);
    if (!fs.existsSync(filePath)) {
      const idx = parent.children.indexOf(node);
      parent.children.splice(idx, 1, missingFrame(src, props.alt, props.title));
      return;
    }
    if (!props.width && !props.height) {
      try {
        const dim = imageSize(fs.readFileSync(filePath));
        if (dim?.width) {
          props.width = dim.width;
          props.height = dim.height;
        }
      } catch {}
    }
  }
  if (!props.loading) props.loading = "lazy";
  if (!props.decoding) props.decoding = "async";
}

function missingFrame(src, alt, title) {
  const children = [
    el("span", { className: ["figure-missing-label"] }, [text("Figure unavailable")]),
  ];
  if (alt) children.push(el("span", { className: ["figure-missing-alt"] }, [text(String(alt))]));
  children.push(el("code", { className: ["figure-missing-path"] }, [text(src)]));
  const frame = el(
    "div",
    { className: ["figure-missing-frame"], "data-original-src": src, role: "img", "aria-label": alt ? `Missing figure: ${alt}` : "Missing figure" },
    children
  );
  if (title) frame.properties["data-caption"] = String(title);
  return frame;
}

// paragraphs that contain exactly one image (or one missing-figure frame)
// become proper figures; the title attribute becomes the caption.
function wrapStandalone(node, insideFigure) {
  if (node.type === "element" && (node.tagName === "figure" || hasClass(node, "md-figure"))) {
    insideFigure = true;
  }
  if (node.children) {
    node.children.forEach((c) => wrapStandalone(c, insideFigure));
    if (insideFigure) return;
    for (let i = 0; i < node.children.length; i++) {
      const child = node.children[i];
      if (child.type !== "element" || child.tagName !== "p" || !child.children) continue;
      const meaningful = child.children.filter(
        (c) => !(c.type === "text" && !c.value.trim())
      );
      if (meaningful.length !== 1) continue;
      const only = meaningful[0];
      const isImg = only.type === "element" && only.tagName === "img";
      const isMissing = only.type === "element" && hasClass(only, "figure-missing-frame");
      if (!isImg && !isMissing) continue;

      const figChildren = [only];
      const caption = isImg ? only.properties?.title : only.properties?.["data-caption"];
      if (isImg && only.properties?.title) delete only.properties.title;
      if (caption) {
        figChildren.push(el("figcaption", {}, [text(String(caption))]));
      }
      node.children[i] = el(
        "figure",
        { className: ["md-figure", "figure-normal", ...(isMissing ? ["figure-has-missing"] : [])] },
        figChildren
      );
    }
  }
}

function hasClass(node, cls) {
  const c = node.properties?.className;
  return Array.isArray(c) ? c.includes(cls) : c === cls;
}

function el(tagName, properties = {}, children = []) {
  return { type: "element", tagName, properties, children };
}
function text(value) {
  return { type: "text", value };
}
