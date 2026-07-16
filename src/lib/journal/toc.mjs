// Server-side TOC items from Astro's render() headings metadata.
// - h2/h3 only
// - excludes the footnotes section heading and the generated References id
//   duplicates are kept (their slugs are already unique)
// - trims trailing separator punctuation that legacy headings carry
//   ("Model :", "Description -") so labels read cleanly.

const EXCLUDED_SLUGS = new Set(["footnote-label"]);

export function tocItems(headings) {
  return (headings || [])
    .filter((h) => h.depth >= 2 && h.depth <= 3 && !EXCLUDED_SLUGS.has(h.slug))
    .map((h) => ({
      depth: h.depth,
      slug: h.slug,
      text: cleanHeadingText(h.text),
    }))
    .filter((h) => h.text.length > 0);
}

export function cleanHeadingText(text) {
  return String(text || "")
    .replace(/[\s\-–—:!]+$/g, "")
    .trim();
}
