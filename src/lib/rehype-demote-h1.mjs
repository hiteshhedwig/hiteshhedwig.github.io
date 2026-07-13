// Some legacy post bodies use a top-level `# Heading` (h1) for section
// titles instead of `##` (h2). The page template already renders the real
// <h1> from frontmatter title, so a second h1 from the body breaks the
// "one h1 per page" a11y/SEO rule. Rather than editing post content,
// demote any h1 found inside rendered markdown to h2 at build time.
export default function rehypeDemoteH1() {
  return (tree) => {
    function visit(node) {
      if (node.tagName === "h1") node.tagName = "h2";
      if (node.children) node.children.forEach(visit);
    }
    visit(tree);
  };
}
