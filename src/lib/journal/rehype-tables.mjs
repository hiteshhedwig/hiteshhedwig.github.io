// Wrap every table in a scroll container so wide technical tables scroll
// inside their own region instead of breaking the page on mobile.
// tabindex + role make the scroll region keyboard-reachable.

export default function rehypeTables() {
  return (tree) => walk(tree, false);
}

function walk(node, insideScroll) {
  if (!node.children) return;
  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (child.type === "element" && child.tagName === "table" && !insideScroll) {
      node.children[i] = {
        type: "element",
        tagName: "div",
        properties: {
          className: ["table-scroll"],
          tabindex: "0",
          role: "region",
          "aria-label": "Scrollable table",
        },
        children: [child],
      };
      walk(child, true);
    } else {
      const nowInside =
        insideScroll ||
        (child.type === "element" &&
          Array.isArray(child.properties?.className) &&
          child.properties.className.includes("table-scroll"));
      walk(child, nowInside);
    }
  }
}
