// Single source of truth for tag pill colors. Previously duplicated
// verbatim across index.astro, projects/index.astro, and projects/[slug].astro.
//
// Assignment is stable across content changes: color comes from a hash of
// the tag string, not from the tag's position in an alphabetically-sorted
// "all tags seen so far" array (the old approach reshuffled every tag's
// color whenever a new tag was introduced anywhere on the site).

const PALETTE = [
  { bg: "var(--color-accent-light)", color: "var(--color-accent)" },
  { bg: "var(--color-sky-light)", color: "var(--color-sky)" },
  { bg: "var(--color-sage-light)", color: "var(--color-sage)" },
  { bg: "rgba(140,100,170,0.14)", color: "rgba(100,60,140,0.9)" },
  { bg: "rgba(170,140,60,0.15)", color: "rgba(120,90,20,0.9)" },
  { bg: "rgba(60,150,140,0.14)", color: "rgba(25,105,95,0.9)" },
];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

export function tagStyle(tag: string): string {
  const p = PALETTE[hash(tag) % PALETTE.length];
  return `background:${p.bg};color:${p.color}`;
}
