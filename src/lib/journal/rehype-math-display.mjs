// Display equations overflow-scroll inside their own region (the page never
// scrolls horizontally). Like .table-scroll, the container is keyboard
// focusable so long equations can be scrolled without a pointer. Runs after
// rehype-katex.
export default function rehypeMathDisplay() {
  return (tree) => walk(tree);
}

function walk(node) {
  if (!node.children) return;
  for (const child of node.children) {
    if (child.type === "element" && hasClass(child, "katex-display")) {
      child.properties.tabindex = "0";
      child.properties.role = "region";
      child.properties["aria-label"] = "Equation";
      continue; // nothing to do inside katex output
    }
    walk(child);
  }
}

function hasClass(node, name) {
  const c = node.properties?.className ?? node.properties?.class ?? [];
  return (Array.isArray(c) ? c : String(c).split(/\s+/)).includes(name);
}
