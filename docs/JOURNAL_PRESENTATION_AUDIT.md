# Journal Presentation Audit

Read-only audit of the Writing (`/blog`) experience on branch `revamp/editorial-portfolio-v1`.
Date: 2026-07-14. No content, layout, or configuration was modified. Screenshots live in
`artifacts/journal-audit/`.

---

## 1. Executive summary

The Writing surface on this branch is structurally sound and already speaks the accepted
editorial visual language (cream/warm-white bands, serif headings, mono metadata, restrained
indigo accent, token-driven dark mode). The rendering pipeline is clean: static Astro v6,
build-time heading IDs, a working h1-demotion plugin, a well-behaved two-variant TOC, solid
SEO baseline (Lighthouse SEO 1.0, best-practices 1.0, accessibility 0.96).

The problems are concentrated in three areas:

1. **Content integrity.** One article has *all 11 of its figures broken* (paths from a previous
   site). Another depends on a dead equation-rendering service. Seven of twelve files have
   filenames/URLs that describe entirely different content than they contain.
2. **Technical-writing capability.** There is no math support ( `$...$` renders literally),
   no captions, no citations, no wide figures, no code-block affordances (labels/copy), and
   footnote styling is latently broken. Authors visibly work around this today: equations are
   external `latex.codecogs.com` images (invisible in dark mode) and code blocks are used as
   display-equation stand-ins.
3. **Robustness gaps.** Long bare-URL links cause real horizontal page scroll on every mobile
   viewport; article prose is invisible without JavaScript (`.fade-up` starts at `opacity: 0`);
   metadata text fails WCAG AA contrast in both themes.

None of the new editorial frontmatter fields (`type`, `featured`, `subtitle`, `heroImage`,
`updated`, `relatedProject`) is populated in any real article, so the featured slot, type
filter, hero image, and related-project card have never been exercised by real content.

## 2. Branch and build state

| Item | Value |
|---|---|
| Branch | `revamp/editorial-portfolio-v1` (confirmed) |
| Commit | `c9fc14c` — "design: recalibrate accent color to muted ink indigo + warm rust" |
| Working tree | Clean except untracked `res.txt` (pre-existing; untouched) |
| Astro | 6.1.7 |
| Tailwind | 4.2.2 (+ `@tailwindcss/typography` 0.5.20, `@tailwindcss/vite`) |
| Markdown deps | Astro built-ins only (remark-gfm + smartypants defaults, Shiki 4.0.2). One custom plugin: `src/lib/rehype-demote-h1.mjs`. No remark-math/KaTeX/MathJax, no citation tooling. |
| Integrations | `@astrojs/sitemap` 3.7.3 (filters `/design-lab/`), `@astrojs/rss` 4.0.19 |
| Commands | `npm run dev` (:4321) · `npm run build` (→ `./dist`) · `npm run admin` (astro dev + admin studio :4322) |

**Production build (`npm run build`): succeeds.**

- 39 pages built in ~8s; all routes static HTML.
- All 12 non-draft articles build (there are no drafts on this branch).
- RSS generates (`/rss.xml`, 12 items). Sitemap generates (33 URLs; 13 under `/blog`;
  `/design-lab/` correctly excluded).
- One warning: `The collection "videos" does not exist or is empty` — the videos content dir is
  empty; `/videos` still builds. Unrelated to Writing but present in every build.

## 3. Current Writing architecture

Rendering pipeline:

```
src/content/blog/*.md
  → blog collection (glob loader, src/content.config.ts)
  → zod schema validation (defaults: type="Article", featured=false, tags=[])
  → Astro render pipeline (remark GFM + smartypants → rehype)
      → rehypeHeadingIds (build-time slug IDs, duplicate-safe: `foo`, `foo-1`)
      → rehypeDemoteH1 (custom: body h1 → h2)
      → Shiki (theme: github-dark, inline styles)
  → route src/pages/blog/[slug].astro  (slug = filename minus .md)
  → PageShell → Base.astro (head/meta/fonts) + Nav + Footer
  → styles: src/styles/global.css (@theme tokens, .prose overrides)
  → static HTML in dist/blog/<slug>/index.html
```

File responsibilities:

- **`src/pages/blog/index.astro`** — Writing index. Consumes the blog collection (draft-filtered,
  date-desc). Renders intro, featured card, "Selected writing" grid, "All writing" archive with
  client-side type-filter buttons. Owns the filter + fade-up scripts. Page-specific.
- **`src/pages/blog/[slug].astro`** — article route. Consumes one post + full collection (for
  prev/next + tag-matched related posts) + optional `projects` entry. Renders header, optional
  hero, TOC (both variants), prose, related project/writing, prev/next. Owns the fade-up script
  (correctly `threshold: 0`). Article-specific.
- **`src/content.config.ts`** — schemas; source of truth for frontmatter. Shared.
- **`src/layouts/Base.astro`** — `<head>` (title, description, canonical, OG/Twitter,
  article times, RSS link), theme-restore inline script, font imports, skip link. Shared.
- **`src/components/PageShell.astro`** — Base + Nav + `<main id="main">` + Footer. Shared.
- **`src/components/Nav.astro`** — sticky nav, mobile hamburger with focus management and
  `aria-expanded`. Shared.
- **`src/components/TableOfContents.astro`** — two variants (desktop sticky rail / mobile
  `<details>`); client script reads `.article-prose h2[id], h3[id]`, builds lists, removes both
  when < 2 headings, IntersectionObserver scroll-spy on the desktop variant. Article-specific.
- **`src/styles/global.css`** — all tokens (light + dark), `.prose` color wiring + serif body
  font, inline-code chip, `scroll-margin-top: 6rem`, `.fade-up`, focus ring, reduced motion.
  Shared.
- **`src/lib/format.ts`** — `formatDate`, `readingTime` (words/200, min 1). Shared.
- **`src/lib/rehype-demote-h1.mjs`** — demotes body h1 → h2 at build time. Blog + projects.
- **`astro.config.mjs`** — site URL, sitemap filter, registers the demote plugin.
- **`admin/server.js` / `admin/public/app.js`** — local content studio (see §22).
- **`src/pages/rss.xml.js`** — RSS from the same draft-filtered collection; summary-only items.

## 4. Current article architecture

Visual order on `/blog/[slug]` (all verified in rendered output):

1. Sticky nav (shared).
2. "← Back to Writing" link.
3. Type label (mono, uppercase, accent) — always "ARTICLE" today.
4. `<h1>` title (serif 36px, centered 68ch column).
5. Subtitle/dek — **only when `subtitle` frontmatter exists (none does today)**.
6. Date · (Updated date — frontmatter-only, unused) · reading time (mono, `ink-lighter`).
7. Tag chips.
8. Hero image — **frontmatter-only, unused by all 12 articles** (eager `<img>`, rounded,
   `max-h-[480px]`, `object-cover`).
9. Mobile TOC (`<details>`, hidden ≥1280px).
10. Prose (`.prose.article-prose`, serif).
11. Related-project card — frontmatter-only, unused today.
12. "Related writing" (≤3 tag-matched posts) — appears only when tags overlap.
13. Previous/next links (older ← / → newer, by frontmatter date).
14. Footer (shared).

Status classification:

- **Fully implemented:** back link, type label, title, metadata row, tags, TOC (both variants),
  prose, related writing, prev/next, draft exclusion.
- **Present only with frontmatter (never exercised by real content):** subtitle, updated date,
  hero image, related-project card.
- **Missing:** figure captions, wide/full-bleed figures, math, citations/references, code-block
  language labels / copy button / line numbers / highlights, footnote styling, structured data
  (JSON-LD), generated social image, next/previous-aware ending composition beyond plain links.
- **Visually weak:** metadata contrast (§19), every card shouting the same "ARTICLE" label,
  featured card with large empty right column (grid `[1fr_auto]` with nothing in the second
  column), dark code slabs in the light theme.
- **Structurally awkward:** header column and body column don't share a left edge (§8);
  nested `<main>` on the index (§19).

## 5. Representative article inventory

No article populates `type`, `featured`, `heroImage`, `updated`, or `relatedProject`; one has
`subtitle`. Word counts are body words; headings are source-level before demotion.

| # | Role | Route (`/blog/…`) | Words | Headings | Imgs | Code | Notes |
|---|---|---|---|---|---|---|---|
| 1 | Longest, most code, **de-facto featured** | `2025-10-27-intuitive-understanding-of-backpropogation` | 1676 | 9 h2 | 4 (all external postimg.cc) | 38 blocks | Code blocks double as display equations; TOC has a duplicate label ("Backpropagation Algorithm" ×2 — IDs dedupe correctly) |
| 2 | Most images + paper review + equations example | `2024-03-27-paper-review-single-image-camera-calibration-…` | 1430 | 2 h1, 5 h2, 4 h3 | 15 | 0 | **All 11 local figures 404** (`/hedwig_explains/img/sic/assets/…` doesn't exist in `public/`); 4 equations are `latex.codecogs.com` SVGs (invisible in dark theme); literal `$f_x$` in text; raw `<img>` with inline styles |
| 3 | Older legacy, weak structure | `2021-04-27-implementation-of-mobilenet-model` | 1111 | 6 h1, 0 h2 | 5 (4 external) | 4 | All-h1 body rescued by demote plugin; one postimg URL is flaky (intermittent timeouts) |
| 4 | Weak/minimal structure | `2025-09-03-ros2-package-from-scratch` (actual content: "Changing Folder Name for model training", Oct 2020) | 1331 | 1 h1 | 0 | 2 | Only 1 heading → TOC correctly self-removes |
| 5 | External-image dependent + **mobile overflow** | `2026-04-19-try-stuff` (actual content: "A Concept and Code Beginner's Guide to CRC", Sep 2021) | 907 | 4 h1, 1 h2 | 5 external | 3 | Two equation images from `sciweavers.org` — **service dead (503)**; bare-URL reference links overflow the page on mobile (§18) |
| 6 | Broken external image | `2026-01-08-paper-reading-system` (actual: "Intuition behind Random Forest", Feb 2021) | 577 | 4 h1 | 2 | 3 | Wikimedia diagram **404**; empty alt `![](…)`; shortest article |
| 7 | External-image tutorial | `2026-03-12-cpp-for-perception` (actual: "A tutorial on go-rpi-rgb-led-matrix", Aug 2021) | 642 | 4 h1, 1 h2 | 8 external | 4 | |
| 8 | Cleanest modern structure | `2026-03-27-how-does-a-lidar-work` | 1082 | 3 h1, 5 h2, 7 h3, 1 h4 | 0 | 0 | Best TOC (15 entries, h2/h3 hierarchy); several headings carry trailing "-" / ":" into the TOC |
| 9 | Prose-only essay | `2023-07-27-how-to-learn-almost-any-programming-language` | 1077 | 3 h2, 2 h3, 3 h4 | 0 | 0 | Only article with `subtitle` |
| 10 | Tables / equations | — | — | — | — | — | **No article contains a markdown table, footnote, or `$$` math.** Closest equation examples: #2 (codecogs images), #5 (sciweavers images, dead) |

**Content-identity mismatch (systemic):** 7 of 12 filenames describe different content than the
file contains, so URLs (which are filename-derived) are misleading, and the date in the URL
contradicts the frontmatter date shown on the page — e.g. `/blog/2025-11-15-kalman-filters` is
"Implementation of Xception Model" (Jan 2021); `/blog/2026-02-20-sim-to-real-transfer` is
"[Spirituality] Contemplating on Great Verses By Yogi Vasistha" (Feb 2021);
`/blog/2025-07-22-books-that-changed-me` is "Biggest Computer Vision Dataset on Internet"
(Dec 2020). Sorting, prev/next, and the archive all use frontmatter dates, so ordering is
correct — only the URLs lie.

## 6. Writing-index visual audit

Verified at 1440×900 against the production build (screenshots
`index-desktop-1440-{light,dark}-fullpage.png`, `index-mobile-390-{light,dark}-fullpage.png`).

Structure in visual order:

1. **Intro band** (`bg-cream`): h1 "Writing" (serif, 30px) + 2-line intro in a `max-w-[68ch]`
   block, inside `max-w-6xl` (1152px) container with `px-6`, `pt-16 pb-10`.
2. **Featured band** (`bg-warm-white`): "FEATURED" mono label; one bordered card
   (`rounded-xl p-6 sm:p-8`, 1104×203px) with type label, serif 24px title, summary
   (`max-w-[60ch]`), date · reading time. Grid is `sm:grid-cols-[1fr_auto]` but nothing occupies
   the second column, leaving dead space on the right.
3. **Selected writing** (`bg-cream`): 4 cards in `sm:grid-cols-2 gap-4`, each with type label,
   title, summary, date · min.
4. **All writing** (`bg-warm-white`): "All writing" h2 + (conditionally) filter pills; rows in
   `divide-y` — `Mon YYYY` (mono, `sm:w-32`) · title · "· type" · reading time. Rows are single
   links with a `hover:pl-2` nudge.

Determinations:

- **Featured selection:** `posts.find(p => p.data.featured) ?? posts[0]` — no post sets
  `featured`, so it silently falls back to the newest post (currently the backpropagation
  article). There is no visual difference between "chosen" and "fallback" featured.
- **Old articles do not dominate:** newest-first everywhere; featured + selected take the top 5.
- **Archive scanability: good.** One row per post, aligned date column, whole-row link.
- **Article types are currently meaningless:** every post defaults to "Article", so the type
  chip repeats identically on the featured card, all 4 selected cards, and every archive row —
  pure noise until types are assigned.
- **Filtering requires JavaScript** (client-side button toggling of `.archive-row` visibility)
  — but the filter row only renders when >1 distinct type exists, so today it is hidden and the
  no-JS question is moot. With JS off the archive still renders fully.
- **No hero/thumbnail media anywhere on the index**; it is text-only.
- **Empty states:** `#archive-empty` ("No posts of this type yet.") exists for filters; there is
  no empty state if the collection were empty (featured/selected sections just vanish).
- **Draft exclusion:** applied in the collection query.
- **Overall feel:** closer to a publication front (featured + selected + archive) than a card
  grid; the banded cream/warm-white rhythm, mono microlabels, and serif headings match the
  accepted Public Research Studio homepage language. What it lacks vs. the homepage is any
  visual/graphic element — the index is 100% typography.
- Reading-time figures on index and article agree (same `readingTime`).

Key metrics: container `max-w-6xl` = 1152px (content 1104px after `px-6`); intro/selected gaps
`gap-4` (16px); archive rows `py-4`; breakpoint behavior — selected grid collapses <640px,
archive rows stack date-over-title <640px; h1 30px; card titles 16px medium; metadata 12px mono.

## 7. Article-header audit

Verified on backprop (light+dark, `article-backprop-desktop-1440-*-viewport1.png`).

- Header sits in `bg-cream` band, `pt-16 pb-8`, inside a **centered `max-w-[68ch]` column**
  (h1 measured at x=380 on a 1440 viewport).
- Back link 14px `ink-lighter` (contrast fails AA, §19). Type label 12px mono accent. Title
  serif 36px/45px weight 600 — two lines for a medium-length title; composition is pleasant but
  modest; nothing anchors the header visually when there's no hero (which is always, today).
- Metadata row 14px mono `ink-lighter` with `·` separators (`aria-hidden` on separators — good).
- Tag chips 12px on `bg-cream-dark` — visually quiet, not links (they link nowhere).
- Header height ≈ 332px at 1440 for a 2-line title with tags: neither too tall nor compressed.
- **Header column ≠ body column:** the body grid centers `calc(68ch+220px+3rem)` (948px), so
  prose starts at x=246 while the header column starts at x=380. The title and the prose left
  edge are offset by ~134px, which reads as a slightly disjointed axis change when scrolling
  past the fold. Structurally awkward rather than broken.

## 8. Reading-layout audit

Measured at 1440×900, light, backprop article:

| Metric | Value |
|---|---|
| Page width | 1440px |
| Main canvas (`max-w-6xl` + `px-6`) | 1152px / 1104px content |
| Body grid | `xl:grid-cols-[1fr_220px]`, measured `680px 220px`, `gap: 48px`, total 948px, centered |
| Prose width | 680px (`max-w-[calc(68ch+220px+3rem)]` minus rail+gap) |
| Character measure | **~85 chars/line** (measured with x-glyph at 16px Newsreader) — above the comfortable 60–75 band |
| Left rail | none (grid is prose + right rail only) |
| Right rail (TOC) | 220px, `sticky top-24` (96px), starts aligned with prose top |
| Sticky offsets | nav sticky top-0; TOC top 96px; headings `scroll-margin-top: 6rem` (96px) — consistent |
| Header width | 68ch centered (~680px), independent of body grid (§7) |
| Hero-image width | `max-w-6xl` (1104px) — *wider than prose*, but unused by all current posts |
| Wide-figure / full-bleed | no mechanism; all body figures are prose-width |
| Code blocks | 680px, `overflow-x: auto`, no page overflow at any tested viewport |

Collapse behavior:

- **≥1280px (xl):** two columns, desktop TOC rail.
- **640–1279px:** single column; mobile `<details>` TOC above prose. At 1024×768 and 768×1024
  this is comfortable; the rail disappearing as early as 1279px means most laptops at 1366×768
  get the rail with only ~90px of true margin left of prose — measured fine, no overflow.
- **<640px:** metadata wraps, tags wrap, archive rows stack; prose is viewport-width minus 24px
  padding.

Determinations:

- The page **still reads as a centered markdown column with a bolt-on right rail**. The rail is
  useful (TOC) but the left side is pure empty margin; figures cannot break out; the hero (if
  ever used) is the only element wider than prose.
- TOC has enough space at 220px but wraps long headings to 2 lines
  ("Why Backpropagation Feels Confusing"; lidar's "Issue observed in standard calibration").
- **~85ch measure is the main comfort issue** for long essays; combined with 16px body serif it
  reads wide and slightly small. (Observation only.)
- Long code blocks scroll internally; tables (none exist) would render unwrapped (§13).
- Works acceptably for short essays; for long technical posts the monotony of one column of
  identical-width blocks (text, dark code slab, image, repeat) is the main weakness
  (`article-backprop-desktop-1440-light-fullpage.png` shows ~14,600px of uniform column).

## 9. Markdown typography audit

CSS sources: `@tailwindcss/typography` defaults + `.prose` overrides in `src/styles/global.css`
(tokens, serif body, code chip, heading weight/scroll-margin) + Shiki inline styles.

Verified in rendered output (values at 1440, light):

- **Body font is the serif** (Newsreader) at 16px/28px, color `--color-ink-light` (#6b6459).
  Headings serif `--color-ink`, weight 600: h2 24px (mt 48/mb 24), h3 20px, h4 16px. h5/h6
  un-styled by the plugin (default browser sizes, no instances in content). Body h1 never
  survives (demoted).
- **Demotion plugin works correctly** (verified via isolated run of the project's exact
  pipeline): body `# H` → `<h2>` with a proper slug ID, appears in TOC, one h1 per page holds.
  Duplicate headings get `-1` suffixed IDs; anchors and scroll-spy stay correct; the TOC shows
  two identical labels (backprop) — functional but ambiguous to readers.
- **Paragraph spacing** 20px; links accent-colored with underline; **long bare-URL links do not
  wrap** (no `overflow-wrap` override) — the cause of the mobile page overflow (§18).
- **Lists:** markers `--color-border-dark` dots / `ink-lighter` counters; nesting renders
  correctly incl. 3 levels (paper review).
- **Blockquote:** serif italic, `ink` text, 0.25rem accent (indigo) left border — quietly
  editorial, works in both themes.
- **HR:** 1px `--color-border`, generous 48px margins.
- **Inline code:** JetBrains Mono 0.85em chip on `--color-paper`, backtick pseudo-elements
  removed — good contrast both themes.
- **Code blocks:** §11.
- **Images:** bare `<img>` in `<p>`, `max-width: 100%`, **no lazy-loading, no width/height, no
  figure/caption**. Alt text is whatever the author typed — mostly filenames ("photo3",
  "mb2.png") or empty.
- **Captions:** no mechanism (typography plugin styles `figcaption`, but markdown never emits
  `<figure>`).
- **Tables / footnotes / task lists:** supported by the pipeline (GFM) — verified via isolated
  render — but **zero instances in real content**. Footnotes emit
  `<section data-footnotes><h2 class="sr-only">Footnotes</h2>…` and **`.sr-only` is not in the
  built CSS** (nothing in scanned source uses it), so the first real footnote will show a
  visible unstyled "Footnotes" heading *and* inject it into the TOC (it's an `h2` with an id).
  Latent, systemic.
- **Definition lists:** not supported (renders as a paragraph with a literal `:` line).
- **Details/summary and raw HTML:** pass through unsanitized and work (paper review uses raw
  `<img style>`).
- **Math:** none. `$...$` / `$$...$$` render as literal dollar-sign text — live example in the
  paper review ("the $f_x$ and $f_y$ are the same"). See §12.
- **Smart punctuation** on (curly quotes, em-dashes, ellipses).
- **Dark theme:** all prose colors re-map via tokens; verified visually. Mobile: font sizes
  unchanged (16px body), comfortable.

## 10. Figures and media

- Every in-body image is an unadorned prose-width `<img>` — **inserted, not integrated**. No
  captions, no source attribution, no wide/full-bleed option, no lightbox, no zoom, no gallery
  treatment, no distinction between a figure and a decorative image.
- **No lazy loading and no intrinsic dimensions** → below-fold images all load eagerly and
  every image is a layout-shift risk (visible as reflow on the image-heavy paper review).
- **Hero image path** (frontmatter) renders wider than prose with border+rounding and
  `loading="eager"`, `max-h-[480px] object-cover` (arbitrary crop risk for tall/diagram heroes)
  — but no article uses it, so `/blog` and articles are entirely unillustrated at the top.
- **External dependence is extreme:** of ~37 body images across all posts, all but the paper
  review's (broken) local set are hot-linked — postimg.cc (30+), blogspot, wikimedia,
  latex.codecogs.com, sciweavers.org. Verified availability: wikimedia diagram **404**
  (`/blog/2026-01-08-paper-reading-system`), sciweavers **503/dead**
  (`/blog/2026-04-19-try-stuff`), one postimg URL intermittently times out
  (`/blog/2021-04-27-implementation-of-mobilenet-model`), rest currently 200.
- **Paper review (`/blog/2024-03-27-paper-review-…`): all 11 local figures 404** — they point
  at `/hedwig_explains/img/sic/assets/Pasted image ….png`, a directory that does not exist in
  `public/`. The article's visual argument is gone; readers see broken-image icons
  (`special-equations-codecogs-dark-theme.png` shows one).
- **White-background/transparent images in dark theme:** codecogs SVGs have dark glyphs on
  transparent background → effectively invisible in dark mode (verified,
  `special-equations-codecogs-dark-theme.png`). Screenshots with white backgrounds sit as
  bright slabs on the dark surface with no treatment.
- Image-heavy posts (paper review, go-rpi tutorial) become monotonous: same-width image after
  image with no captions or rhythm changes.

## 11. Code presentation

- **Shiki 4.0.2, theme `github-dark` — Astro's default, not configured** (`astro.config.mjs`
  has no `shikiConfig`). Inline styles (`background-color:#24292e;color:#e1e4e8`) mean the
  `--tw-prose-pre-bg` token in `global.css` is dead code — **the same dark slab renders in both
  themes**. In dark mode it blends well; in light mode heavy near-black rectangles interrupt
  the cream editorial page (see `special-codeblock-desktop-light.png` — the backprop article
  is ~40% dark slabs by height).
- Internal code contrast is excellent (11.5:1).
- **No language label, no copy button, no line numbers, no line highlighting, no
  filename/caption support.** Many blocks are `data-language="txt"` (authors often omit the
  language).
- Long lines: `overflow-x: auto` on `<pre>`, `tabindex="0"` (keyboard-scrollable — good).
  Verified: no page-level overflow from code at any tested viewport; lines up to ~4000px wide
  scroll internally (CRC article). On mobile the scroll affordance is invisible (no shadow/hint).
- **Code blocks are being used as equation/diagram stand-ins** (`y = mx`,
  `N1 → N2 → … → N100`, "How should w1 and w2 change to reduce C?") — a direct symptom of the
  missing math support; these read as terminal output rather than notation.
- Inline code chips are consistent in both themes and sized well (13.6px).

Overall: functional and robust, but featureless relative to the article types the schema
promises (Tutorial, Technical explainer), and the always-dark slab is the largest visual
departure from the accepted editorial language on the page.

## 12. Equations and technical notation

Determined exactly, via the project's real pipeline in isolation plus rendered pages:

- **No KaTeX, no MathJax, no remark-math, no rehype-katex** — not installed, not configured.
- Inline `$...$` and display `$$...$$` render as **literal text** (verified live in the paper
  review and in the isolated fixture).
- Equation numbering: n/a. Overflow: n/a (no math ever renders).
- Current author workarounds, both fragile:
  1. **`latex.codecogs.com` SVG hot-links** (paper review) — external dependency, no size
     control, dark glyphs → invisible in dark theme, alt text is raw LaTeX at best.
  2. **`sciweavers.org` tex2img links** (CRC article) — the service is dead; those equations
     are already lost.
  3. Code blocks as pseudo-math (backprop).
- **Research OS exports containing `$…$`/`$$…$$` would render as visible dollar-sign soup
  today.** Equations cannot be preserved without adding a math pipeline (decision for the
  redesign phase, not implemented here).

## 13. Tables

- **Zero tables exist in real content.** Behavior verified via isolated pipeline render +
  typography plugin defaults:
  - GFM tables produce plain `<table>` — header row styled by the typography plugin (600
    weight, bottom border `--color-border-dark`), row borders `--color-border`, comfortable
    cell padding; tokens re-map for dark theme.
  - **No overflow wrapper is added** — a table wider than 680px will overflow the prose column
    and, on mobile, the page (nothing constrains it; unlike `<pre>` there is no
    `overflow-x: auto`). Wide technical tables are a guaranteed mobile break.
  - No caption/notes mechanism; no way to break wider than prose deliberately.

## 14. Citations, references, and footnotes

- **Markdown footnotes:** pipeline-supported (GFM), `aria-describedby`/backref markup is good,
  but presentation is latently broken: visible unstyled "Footnotes" `h2` (no `.sr-only` CSS)
  which also pollutes the TOC. Zero real usage today.
- **Citation tokens `[@key]`:** no processing — literal text (verified).
- **BibTeX:** no support anywhere (no field in schema, no plugin, admin has no slot for it).
- **Reference lists / DOI / arXiv:** by hand only. Existing practice is bare-URL "References"
  bullet lists (CRC article) and inline arXiv links (mobilenet) — the bare URLs are what breaks
  mobile layout (§18).
- **Source attribution for figures:** impossible (no captions).
- **A Research OS export with `[@key]` tokens + a `.bib` file imported today:** the `.bib` file
  would sit inert (or fail the collection glob if placed in `src/content/blog` — the glob is
  `**/*.md`, so it would simply be ignored); every `[@key]` renders as literal bracket text;
  any "References" section generated externally would survive only as plain markdown.

## 15. Table of contents

Audited against backprop (9 h2), lidar (5 h2 + 7 h3 + h4s), random-forest (4 demoted h1),
ros2-file (1 heading), in rendered pages:

- **Discovery:** client-side — script queries `.article-prose h2[id], h3[id]` after load.
  **IDs themselves are build-time** (rehypeHeadingIds), so anchor links work without JS, but
  the **TOC lists are built entirely by JS**. With JS disabled the desktop rail renders as an
  empty "ON THIS PAGE" shell (verified: 0 items, shell not removed) and the mobile `<details>`
  is an empty box.
- h4+ headings are excluded by design (lidar's h4s absent — fine).
- **Current-section highlight:** IntersectionObserver, `rootMargin: -96px 0px -70%`, toggles
  accent text + left border per visible heading on the desktop variant only. Works; with two
  adjacent short sections both can highlight simultaneously (minor).
- **Scroll:** native anchors + `scroll-behavior: smooth` (disabled under reduced-motion);
  `scroll-margin-top: 6rem` clears the sticky nav correctly.
- **Sticky:** `top-24`; rail remains sticky the full article height.
- **Mobile:** `<details>` above the prose — works without any pointer trickery, keyboard
  accessible (summary is focusable; links are plain anchors). Desktop links are plain anchors —
  keyboard OK.
- **Duplicates:** demoted h1s appear correctly; duplicate heading *labels* appear as identical
  TOC entries (backprop) though their targets are distinct.
- **Short articles:** <2 headings → both variants removed (verified on the ros2 file).
- **AT duplication:** both variants are in the DOM; the inactive one is hidden via
  `xl:hidden`/`hidden xl:block` (`display:none`) so screen readers only see one at a time.
  Both are/inhabit `<nav aria-label>` -equivalents (desktop is `nav`; the mobile variant is a
  `details` without a nav landmark — minor inconsistency).
- **Heading-text hygiene leaks into the TOC:** trailing "-" and ":" from lidar/xception
  headings ("Description -", "Model :", "Conclusion :") render verbatim.

## 16. Related content and article ending

- **Related writing:** ≤3 posts sharing ≥1 tag, in date order, excludes self, hidden when
  empty. With today's mostly single-and-idiosyncratic tags (`spirituality`, `go`, `golang`,
  `randomforest`), most articles show nothing or near-arbitrary matches; the Xception article
  shows 2 (verified). Selection can never repeat the current article. Usefulness today:
  **arbitrary**, driven by tag hygiene rather than logic flaws.
- **Related project:** frontmatter string → `getEntry("projects", id)`; unused by all posts. A
  stale/typo'd slug returns `null` and silently hides the card at build time (no build error);
  admin offers a free-text field (no validation), so stale links are likely once used.
- **Prev/next:** date-ordered; "← Previous" = older, "Next →" = newer — consistent and
  intuitive; when there is no older post an empty `<span>` keeps alignment; ends verified.
- **Back to Writing** present top only — at the end of a long article there's no return path
  except prev/next/footer.
- **Ending feel:** prose stops → optional related block → prev/next → footer. Functional,
  slightly abrupt; no author sign-off, no "thanks/discuss" block, no tags repeated at the end
  (see `special-article-ending-related-desktop-light.png`).

## 17. Light and dark themes

Verified on index + 3 articles in both themes. The token system re-maps everything
(backgrounds, prose, headings, links, blockquotes, inline code, tables-by-default, borders,
metadata, TOC, related blocks, buttons) — dark mode is genuinely first-class, and the
warm-dark neutrals match the accepted homepage direction.

Exceptions and residue:

- **Code blocks ignore the theme** — `github-dark` inline styles in both (§11).
- **Codecogs equation SVGs invisible in dark** (§10/§12).
- White-background screenshots get no dark-mode treatment (no dimming/border).
- **No violet/old-accent residue found**: searched rendered CSS/pages; the only accent is the
  current `#4f46c9` / dark `#9d95ff` indigo pair. (The indigo *is* the current intentional
  accent; nothing from the older palette leaks.)
- Theme toggle: pre-paint restore script in `Base.astro` (no flash, verified in both).

## 18. Responsive behavior

Checked at 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 430×932, 390×844, 360×800
against `/blog`, backprop, paper review, and the CRC article (automated overflow sweep +
manual screenshot review):

- **`/blog`: no horizontal overflow at any viewport.** Rows stack cleanly at ≤640px; filter
  row (when it exists) wraps.
- **Backprop: no page overflow anywhere**; code scrolls internally at all mobile widths;
  title wraps to 2–3 lines cleanly (`article-backprop-mobile-390-light-viewport1.png`);
  metadata wraps; TOC collapses to `<details>` below 1280px.
- **CRC article (`2026-04-19-try-stuff`): horizontal page overflow at 430×932, 390×844,
  360×800 — `scrollWidth` 580px.** Cause: bare-URL reference links (e.g.
  `http://www.sunshine2k.de/articles/coding/crc/understanding_crc.html#ch6`) — unbroken
  strings in `<a>` with no `overflow-wrap`. The entire page pans sideways. **Systemic**: any
  future long token/URL in prose reproduces it; three more long StackOverflow/Wikipedia links
  overflow on the same page.
- **Paper review:** no page overflow (its images are broken, so untestable as an image-heavy
  layout on mobile; codecogs SVGs are small).
- Tablet 768/1024: single-column with inline TOC — comfortable; 1366×768 gets the rail.
- Prev/next stack vertically <640px; related blocks single-column; footer grid stacks; caption
  readability n/a (no captions exist).

## 19. Accessibility

**Automated (Lighthouse 12, article page): accessibility 0.96, best-practices 1.0.** Single
failing audit: **color-contrast** on the back link and metadata spans.

Manually verified:

- **One h1 per page holds everywhere** (demotion plugin), heading hierarchy is otherwise as
  authored — legacy all-h1 posts become flat all-h2 (no real hierarchy, but not broken).
- **Skip link** present and functional; **focus ring** (two-layer halo) visible on any surface;
  nav hamburger manages focus, `aria-expanded`, `aria-controls`, Escape handling.
- **Landmarks:** `/blog` renders **nested `<main>` elements** (`PageShell`'s `<main id="main">`
  wrapping the page's own `<main>`) — invalid landmark structure; article pages are fine
  (`<article>` inside the shell's main).
- **Contrast (computed):** body prose 5.80:1 light / 6.20:1 dark — pass. Metadata & back link
  (`ink-lighter`): **3.39:1 on cream / 3.64:1 on warm-white (light); 3.85–4.19:1 (dark)** —
  fails AA for the 12–14px text it's used on. Accent links 6.37–7.07:1 — pass.
- **No-JS: article prose is invisible** — `.fade-up { opacity: 0 }` is only lifted by
  IntersectionObserver JS (verified: computed opacity 0 with JS disabled). Reduced-motion users
  are protected (`opacity: 1 !important` under `prefers-reduced-motion`), but JS-off /
  JS-failed readers get a blank article. TOC is also empty without JS (§15).
- **Alt text:** systematically poor in content — filenames ("mb2.png"), placeholders
  ("photo3"), empties. Pipeline preserves whatever is authored.
- **Reduced motion:** comprehensively handled (animations, transitions, smooth scroll, fade-up).
- **Code blocks:** `tabindex="0"` — keyboard-scrollable; no `aria-label`, acceptable.
- **Footnote markup** (latent) is accessibility-correct except the sr-only gap (§14).
- **Target sizes:** TOC links `py-0.5` (~22px tall) and tag chips are below the 24px
  recommendation on touch; archive rows are generous.
- Screen-reader walk not performed (no AT available in this environment) — flagged as
  unverified rather than passed.

## 20. SEO and metadata

Verified in `dist/` HTML:

- Title `<title>{post title} — Hitesh</title>`; meta description = `summary`; canonical
  `https://hitesh.one/blog/<slug>/`; `og:type=article`, og/twitter title+description,
  `article:published_time` (and `modified_time` when `updated` exists — never today);
  `twitter:card=summary_large_image`.
- **`og:image` falls back to `/favicon.svg`** for every current article (none has `heroImage`)
  — combined with `summary_large_image`, every share renders a broken/tiny card. No generated
  social image exists.
- **No structured data** (no JSON-LD Article/BlogPosting/breadcrumbs).
- Tags appear nowhere in metadata (no `article:tag`, no keywords).
- RSS: 12 items, title/link/guid/pubDate/description(summary) — **no full content, no
  categories**. Sitemap: all article URLs present; drafts would be excluded by non-building;
  design-lab filtered.
- **URL/slug quality is the big SEO liability:** 7 of 12 URLs misdescribe their content and
  embed wrong dates (§5) — e.g. a page titled "Implementation of Xception Model" lives at
  `/blog/2025-11-15-kalman-filters`.
- Lighthouse SEO: 1.0.

## 21. Performance

Representative numbers (production build):

- **Article HTML:** 20–36KB (backprop 36K, paper review 28K, shortest 20K). Single CSS file
  90KB (≈16KB gzip-range) shared site-wide. **Zero external JS bundles** — 5 small inline
  scripts (theme restore, nav, TOC, fade-up, filters on index). JS cost is negligible; TOC
  script is O(headings).
- **Fonts:** 21 woff2 files shipped (544KB total) via Fontsource CSS; browsers fetch only the
  used subsets (Newsreader upright+italic, Inter, JetBrains Mono 400/500 — realistically 5–8
  files, ~200–300KB, no `font-display` issues observed, no preload hints).
- **Images are the risk:** all body images are remote hot-links — no optimization, no lazy
  loading, no dimensions (CLS on every image article), and third-party origins (postimg.cc)
  gate article LCP. The GIF in backprop (`simple-things.gif`) loads eagerly above much of the
  content. Astro's image optimization is only applied to the two *project* images, never blog
  content.
- **Related-content queries** are build-time (zero runtime cost).
- Full Lighthouse performance run was skipped as unrepresentative on localhost; the structural
  facts above (remote imgs, no lazy/dimensions) are the actionable findings.

## 22. Admin authoring workflow

From source inspection of `admin/server.js` + `admin/public/app.js` (no entries created or
modified):

- **Fields exposed for blog:** title, date, summary, tags, draft — plus all revamp fields:
  type (select with the 7 schema values), subtitle, featured (bool), heroImage (free-text
  path), heroAlt, updated (date), relatedProject (**free-text slug — no dropdown, no
  validation against the projects collection**).
- **Editor:** EasyMDE with drag-drop upload (`public/images/blog/…`, inserts markdown),
  side-by-side/fullscreen modes.
- **Preview:** EasyMDE's built-in preview with admin CSS — **it does not resemble the real
  article layout** (no serif prose, no tokens, no Shiki, no TOC). There is a "Preview ↗"
  button for *demos* only; **no one-click "open this post on :4321"** — authors must construct
  the URL by hand.
- **Draft/autosave:** save-draft sets `draft: true`; autosave every 20s (localStorage before a
  filename exists, disk after); resume/discard banner works per type.
- **Legacy-post editing:** the form is schema-driven; on save `form.read()` rebuilds
  frontmatter **from schema fields only** — schema-known fields round-trip fine, but **any
  frontmatter key not in the admin schema is silently dropped on save**. Today the admin schema
  covers everything in `content.config.ts`, so nothing is lost — but a future Research OS
  export field (e.g. `bibliography:`) would be destroyed by an admin edit. Same asymmetry risk
  applies whenever `content.config.ts` gains a field before `app.js` does (already flagged in
  CLAUDE.md).
- Delete = archive to `src/content/_archive/blog/` (outside globs); hard-delete only from the
  archive view. Filename suggestion endpoint dates blog filenames — note it derives from
  *title + date at creation*, which is how the current filename/content mismatches (§5) likely
  arose from later repurposing of files.

## 23. Research OS export compatibility

What happens if a Research OS Writing bundle (markdown + images + relative paths + frontmatter
+ BibTeX + `[@key]` + equations + footnotes) were dropped into `src/content/blog/` today:

| Research OS export feature | Current portfolio support | Transformation needed | Risk |
|---|---|---|---|
| Markdown body (CommonMark+GFM) | Full (tables, task lists, strikethrough, footnote syntax) | None | Low |
| Frontmatter | Partial — needs `title`, `date`, `summary` present and typed correctly; unknown keys ignored by zod but **destroyed by any later admin edit** | Field mapping to the blog schema; preserve/relocate extra keys | Medium |
| Images with relative paths (`./assets/fig1.png`) | **None — will 404** (markdown `<img src>` passes through untouched; assets aren't copied) | Copy assets into `public/images/blog/…` and rewrite paths | **High — this exact failure mode is live today** (`/hedwig_explains/…`, 11 broken figures) |
| Equations `$…$` / `$$…$$` | **None — literal dollar text** | Add math pipeline (remark-math + KaTeX or similar) — a redesign decision | **High** |
| Citation tokens `[@key]` | **None — literal text** | Citation processor + reference-list generation | **High** |
| BibTeX file | **None — inert or ignored by the glob** | Store + parse + render references | High |
| Footnotes | Renders, but visible unstyled "Footnotes" h2 + TOC pollution (no `.sr-only` CSS) | Style/hide footnote heading; exclude from TOC | Medium |
| Captions/figures | None (alt-only images) | Figure/caption convention or plugin | Medium |
| Draft/publish state | `draft: true` works end-to-end | Map export status → `draft` | Low |

## 24. Systemic issues

1. **[High / robustness] Long unbreakable strings in prose links overflow the page on mobile.**
   Evidence: `/blog/2026-04-19-try-stuff` scrollWidth 580px at 360–430px viewports; culprits are
   bare-URL `<a>` elements. Source: `.prose` (no `overflow-wrap`/`break-words`), `global.css` /
   typography defaults. Systemic — any article can trigger it.
2. **[High / capability] No math rendering.** `$…$` literal; authors resort to dead external
   image services and code-block pseudo-math. Routes: paper review, CRC, backprop. Blocks
   Research OS technical exports.
3. **[High / a11y-robustness] Articles are invisible without JavaScript.** `.fade-up`
   (opacity 0) on the whole prose block, lifted only by IntersectionObserver. Source:
   `global.css` + inline scripts in `[slug].astro`/`index.astro`. Verified with JS disabled.
4. **[Medium / a11y] Metadata/back-link contrast fails WCAG AA in both themes** (3.39–4.19:1
   at 12–14px). Source: `--color-ink-lighter` on cream/warm-white. Confirmed by Lighthouse.
5. **[Medium / theming] Code blocks are theme-blind** — hard `github-dark` inline styles in
   both themes; `--tw-prose-pre-bg` token is dead. Source: Astro default `shikiConfig`
   (unset) in `astro.config.mjs`.
6. **[Medium / a11y] Nested `<main>` on `/blog`.** `PageShell.astro:21` + `blog/index.astro:16`.
7. **[Medium / SEO-social] No social image fallback** — articles without `heroImage` (all 12)
   emit `og:image=/favicon.svg` with `summary_large_image`. Source: `Base.astro:30`.
8. **[Medium / performance] Remote, unoptimized, eager, dimensionless body images** → CLS +
   third-party LCP dependence on every image article. Source: markdown pipeline emits bare
   `<img>`; no `loading`/`decoding`/dimensions.
9. **[Medium / latent] Footnotes render a visible unstyled "Footnotes" h2 that also enters the
   TOC** (`.sr-only` absent from built CSS). Will fire on first real footnote/Research OS import.
10. **[Medium / latent] Tables have no overflow container** — first wide table will break the
    mobile layout. Source: pipeline emits bare `<table>`.
11. **[Low / editorial] Type taxonomy unused** — every card/row shows "ARTICLE"; the filter UI
    never renders; featured is silently "newest post". Content-config capability exists but no
    content exercises it.
12. **[Low / trust] `relatedProject` is unvalidated free text** in schema + admin — silent
    build-time null if stale.
13. **[Low / RSS] Feed is summary-only** with no categories.
14. **[Low / UX] TOC inherits messy heading text** (trailing "-", ":") and duplicate labels;
    prose column measures ~85ch (wide for 16px serif).

## 25. Content-specific issues

1. **[Blocking] Paper review has zero working figures** — 11 local images point at
   `/hedwig_explains/img/sic/assets/…` (nonexistent). Route
   `/blog/2024-03-27-paper-review-single-image-camera-calibration-…`. The article is
   unreadable as a paper review.
2. **[High] CRC article's two equations are permanently lost** (sciweavers.org 503/dead).
   Route `/blog/2026-04-19-try-stuff`.
3. **[High] Filename/URL ↔ content mismatch on 7 of 12 posts** (wrong topic *and* wrong date in
   the URL). Files listed in §5. Content-metadata issue, not code.
4. **[Medium] Random-forest article's main diagram 404s** (wikimedia URL). Route
   `/blog/2026-01-08-paper-reading-system`; also has an empty-alt image.
5. **[Medium] Codecogs equations invisible in dark theme** (paper review).
6. **[Low] Alt text across legacy posts is filenames/placeholders**; several headings carry
   trailing punctuation into the TOC (lidar, Xception); one postimg image is flaky (mobilenet).
7. **[Low] Tags are idiosyncratic single labels** (`spirituality`, `go`, `golang`, `dataset`,
   `randomforest`) — related-writing matching is mostly inert; tag chips on articles link
   nowhere.

## 26. Strengths worth preserving

1. **Token-driven theming** — one semantic palette, automatic and genuinely good dark mode,
   prose wired to the same tokens; pre-paint theme restore with no flash.
2. **The TOC system** — build-time IDs, duplicate-safe slugs, graceful self-removal on short
   articles, sticky scroll-spy rail + mobile `<details>`, consistent 96px offsets.
3. **The h1-demotion plugin** — quietly fixes a decade of legacy content, verified correct
   end-to-end including TOC integration.
4. **Static, near-zero-JS delivery** — 20–36KB HTML, one shared stylesheet, no framework
   runtime; SEO/best-practices Lighthouse 1.0; clean canonical/OG/article-time/RSS/sitemap
   plumbing with draft exclusion everywhere.
5. **Editorial visual language continuity** — banded cream/warm-white sections, serif display
   type, mono microlabels, restrained indigo: the Writing surface already belongs to the
   approved homepage family; blockquote and inline-code styling are quietly right.
6. **Accessibility bones** — skip link, focus rings, hamburger focus management,
   reduced-motion coverage, `aria-hidden` separators, keyboard-scrollable code.
7. **The archive list** — dense, scannable, whole-row links, honest dates.
8. **Admin round-trip for the new schema** — all editorial fields already editable, archive-not-
   delete safety, autosave/draft flow.

## 27. Files likely involved in a redesign

- `src/pages/blog/index.astro` — index composition, featured/selected logic, filters.
- `src/pages/blog/[slug].astro` — article header/body/ending composition, grid, fade-up.
- `src/components/TableOfContents.astro` — if TOC becomes server-rendered / no-JS.
- `src/styles/global.css` — prose measure/size, code theming hooks, `ink-lighter` contrast,
  link wrapping, table/footnote/figure treatments, fade-up policy.
- `astro.config.mjs` — `shikiConfig` (dual theme, transformers), math/citation remark/rehype
  plugins, any figure/caption plugin.
- `src/lib/` — new remark/rehype plugins (captions, table wrappers, footnote/TOC hygiene).
- `src/content.config.ts` + `admin/public/app.js` (in lockstep) — any new frontmatter
  (bibliography, hero variants, canonical slug fields).
- `src/layouts/Base.astro` — social-image fallback, JSON-LD.
- `src/components/PageShell.astro` — nested-main fix.
- Content files themselves — image repatriation, slug/renames, alt text (separate cleanup
  track from the layout work).

## 28. Decisions requiring user preference

1. **Math strategy** — build-time KaTeX vs. none; determines Research OS equation fidelity.
2. **Citation strategy** — real `[@key]`+BibTeX processing vs. hand-written references.
3. **Code theming** — dual light/dark Shiki theme matched to the palette vs. keeping a single
   dark slab as a deliberate editorial contrast; copy button / labels / line numbers scope.
4. **Slug repair** — renaming the 7 mismatched files changes URLs (redirect question) vs.
   leaving legacy URLs intact.
5. **Prose measure & size** — keep ~85ch/16px vs. tighter measure / larger serif.
6. **Figure language** — captions, wide/full-bleed conventions, dark-mode treatment for
   white-background screenshots; whether hero images become expected for new writing.
7. **Type taxonomy** — assign real types to the 12 legacy posts (activates filters/labels) or
   collapse the taxonomy until Research OS content arrives.
8. **Fade-up policy on articles** — keep JS-gated reveal (fixing the no-JS blank) or drop
   entrance animation on longform entirely.
9. **Social images** — generated OG cards vs. per-post hero requirement.
10. **Broken legacy media** — restore the paper-review figures (if the `hedwig_explains`
    assets still exist somewhere), re-shoot, or archive those posts.

## 29. Screenshot index (`artifacts/journal-audit/`)

| File | Shows |
|---|---|
| `index-desktop-1440-light-fullpage.png` | Writing index, desktop light (full page) |
| `index-desktop-1440-dark-fullpage.png` | Writing index, desktop dark |
| `index-mobile-390-light-fullpage.png` / `…-dark-…` | Writing index, mobile both themes |
| `article-backprop-desktop-1440-light-viewport1.png` / `…-dark-…` | Article first viewport, both themes (header + TOC rail) |
| `article-backprop-desktop-1440-light-fullpage.png` | Long/code-heavy article, full page |
| `article-backprop-mobile-390-light-viewport1.png` / `…-dark-viewport1.png` / `…-light-fullpage.png` | Article mobile, first viewport + full page |
| `article-paper-review-imageheavy-desktop-light.png` | Image-heavy section (broken local figures visible) |
| `article-paper-review-desktop-light-fullpage.png` | Paper review, full page |
| `special-equations-codecogs-dark-theme.png` | Codecogs equations + broken figure in dark theme; literal `$f_x$` |
| `special-codeblock-desktop-light.png` / `…-dark.png` / `special-codeblock-mobile-light.png` | Code presentation in both themes + mobile |
| `special-toc-desktop-light-lidar.png` / `…-dark-…` | Deep h2/h3 TOC, both themes |
| `special-article-ending-related-desktop-light.png` | Related writing + prev/next + footer |
| `article-try-stuff-featured-external-images-desktop-light.png` | External-image (CRC) article, full page |
| `article-short-paper-reading-system-desktop-light-fullpage.png` | Shortest article (+ broken wikimedia image) |
| `article-ros2-no-toc-desktop-light-viewport1.png` | Single-heading article with TOC self-removed |

(Note: full-page index shots may show one "Selected writing" card mid-fade — an artifact of
forcing `.fade-up` visibility during capture, not a site defect.)

## 30. Final factual summary

- Branch `revamp/editorial-portfolio-v1` @ `c9fc14c`; tree untouched (only pre-existing
  untracked `res.txt`). Build succeeds: 39 static pages, 12 articles, RSS + sitemap OK, one
  benign empty-`videos` warning.
- Pipeline: Astro 6.1.7 defaults (GFM + smartypants + Shiki `github-dark`) plus one custom
  rehype plugin (h1 demotion — working). No math, citation, caption, or table-wrapper
  processing exists.
- Layout: centered 680px (~85ch) serif prose + 220px sticky TOC rail ≥1280px; single column
  with `<details>` TOC below; no wide/full-bleed figure capability.
- Verified defects: 11 broken local figures in the paper review; dead sciweavers equations in
  the CRC article; wikimedia 404 in random-forest; mobile page overflow from bare-URL links;
  no-JS blank prose; AA contrast failure on metadata; theme-blind code slabs; codecogs
  equations invisible in dark; nested `<main>` on `/blog`; favicon-as-og:image on every
  article; 7 of 12 URLs misdescribe their content.
- Verified strengths: token theming with first-class dark mode, robust TOC, working h1
  demotion, static near-zero-JS delivery, clean metadata plumbing, editorial visual continuity
  with the accepted homepage.
- No implementation changes were made; no article, project, admin data, or Research OS file
  was touched.
