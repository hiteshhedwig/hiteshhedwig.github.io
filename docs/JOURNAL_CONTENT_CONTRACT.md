# Journal content contract

The Markdown conventions the Journal rendering system understands, and the
import contract a future Research OS importer must satisfy. Everything here
is build-time and static — no client runtime, no database, no external
services. Raw Markdown written to this contract stays readable in any plain
renderer (GitHub, Obsidian, Research OS preview).

## Ordinary Markdown

Everything that worked before keeps working: CommonMark + GFM (tables,
strikethrough, task lists, footnotes), smart punctuation, fenced code with
Shiki highlighting, `# h1` in the body demoted to `h2` at build time.

## Figures

```markdown
![Alt text](/images/blog/figure.png)
```

renders as a normal figure: prose-width, soft 8px radius, hairline border,
lazy-loaded, intrinsic dimensions (no layout shift). In dark mode images sit
on a warm-paper matte — scientific figures are never inverted or tinted.

**Caption** — the Markdown title slot (the Research OS convention):

```markdown
![Alt text](/images/blog/figure.png "The caption sentence.")
```

**Wide / full width, source attribution, galleries** — a figure block:

```markdown
> [!FIGURE] wide
> ![Alt text](/images/blog/figure.png)
> The caption sentence.
> Source: Zhang et al. (2000), Fig. 2.
```

- `[!FIGURE]` alone = normal width; `wide` breaks out of the prose measure
  within the article column; `full` uses the whole article canvas.
- Any line starting with `Source:` is styled as attribution.
- Two or more images in one block render side-by-side as a gallery.
- Without this renderer the block reads as a plain blockquote with an image
  and its caption — portable by construction.

**Missing local images** (path under `/` not found in `public/`) render as a
designed missing-figure state — label, alt text, and the original path
preserved in `data-original-src` — instead of a broken-image icon. External
URLs are left to the browser.

## Semantic research blocks

```markdown
> [!INSIGHT]
> A concise interpretation or useful conclusion.
```

Types: `INSIGHT`, `QUESTION`, `LIMITATION`, `METHOD`, `THOUGHT`, `QUOTE`,
`EVIDENCE`. Rendered as calm editorial asides: small mono label, restrained
left rule, subtle tone — readable in grayscale, no dashboard cards.
`[!QUOTE]` keeps real `<blockquote>` semantics and supports citations with
page locators:

```markdown
> [!QUOTE]
> “A quoted passage…” [@citationKey, p. 4]
```

Unknown `[!TYPES]` are left as ordinary blockquotes. All blocks degrade to
readable blockquotes without this renderer.

## Math

KaTeX at build time (bundled CSS/fonts, no CDN, no client JS):

- Inline: `$E = mc^2$`
- Display: `$$ … $$` (scrolls horizontally on overflow inside a keyboard-
  focusable region; original TeX is preserved in the MathML annotation for
  copy/assistive use)
- Works inside semantic blocks.
- Equations inherit the surrounding text color in both themes — no
  math-specific color exists.

**Legacy external equation images** (`latex.codecogs.com`, `sciweavers.org`)
are images, not math: CSS cannot recolor them, so dark mode places them on
the warm-paper matte to keep the black glyphs readable. They are preserved
as-is; replacing them with `$…$` source is a content task, not a rendering
concern.

## Citations and bibliography

- In-text tokens: `[@key]`, `[@key, p. 4]`, `[@a; @b]`, `see [@key]`.
- Frontmatter points at the BibTeX source:

  ```yaml
  bibliography: my-article.bib      # bare name → src/content/bib/my-article.bib
  # or a project-relative path:
  bibliography: src/content/bib/shared.bib
  ```

- `.bib` files live in **`src/content/bib/`** (outside every content
  collection glob; never becomes a page).
- Resolved citations render as numbered in-text links (`[1]`, `[1, p. 4]`)
  in first-appearance order, and a **References** section (heading + ordered
  list, DOI/arXiv links when the entry has them) is appended automatically.
- **Unknown keys never fail silently**: a visible `[@key?]` marker is
  rendered and a `[citations]` warning is printed during build.
- The admin never touches these: `bibliography` is a schema field, and any
  frontmatter key the admin does not know is preserved verbatim on save.

## Footnotes

GFM syntax (`[^1]`). The generated "Footnotes" heading is visually hidden
(real `.sr-only` now exists), excluded from the TOC, separated by a rule,
with keyboard-accessible backreferences.

## Code

````markdown
```python title="train.py"
model.fit(x, y)
```
````

- Theme-aware highlighting (github-light on warm paper / github-dark-dimmed
  on graphite), one static build, both themes.
- `title="…"` fence meta renders a quiet filename header; the language shows
  as a small label (suppressed for plain/txt fences).
- Copy button appears only when JS is available; long lines scroll inside
  the block with a right-edge fade as the affordance.

## Article hero (frontmatter)

```yaml
heroImage: /images/blog/hero.png
heroAlt: What the image shows
heroMode: contained        # none | contained | diffused (default: contained when heroImage set)
heroCaption: Optional caption/credit (contained mode)
heroPosition: center 30%   # optional CSS object-position
```

No article is forced to have a hero; `none` gives the typography-led header.
A local `heroImage` that does not exist fails the build with a clear error.

## Research OS import contract

A Research OS Writing export is a folder:

```
article.md  references.bib  SOURCES.md  assets/  export.json
```

What a future importer must do (the importer itself is not built yet):

1. **Assets**: copy `assets/*` to `public/images/blog/<slug>/…` and rewrite
   the relative `assets/…` references in `article.md` to `/images/blog/<slug>/…`.
   (Relative paths are the one thing the renderer does not resolve — the
   broken `/hedwig_explains/…` legacy paths are the cautionary example.)
2. **Bibliography**: copy `references.bib` to `src/content/bib/<slug>.bib`
   and set `bibliography: <slug>.bib` in frontmatter.
3. **References section**: strip the export's appended References section —
   the renderer regenerates it from the tokens, keeping numbering and links
   consistent. (Alternatively leave it and omit `bibliography`; do not both.)
4. **Frontmatter**: map/ensure `title`, `date`, `summary` (required by the
   blog schema); everything else the export carries may stay — unknown keys
   are ignored by the site schema and preserved by the admin.
5. **Verbatim content**: equations, footnotes, `[@key]` tokens, figure
   captions in the title slot, and semantic blocks need **no transformation**
   — the conventions above were chosen to match the export format.
6. **Never expose** Research OS internal identifiers; exports already strip
   them (`export.json` holds provenance), and the importer must not copy
   `export.json` or `SOURCES.md` into the site.
