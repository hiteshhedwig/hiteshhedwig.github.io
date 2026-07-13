# Frontend Revamp — Review Guide

Branch: `revamp/editorial-portfolio-v1` (off `main` @ `474a9c7`). Not pushed, not merged, not deployed.

## Baseline

- Repo: `/home/hedwig/heetez/cool_stuff/portfolio/hitesh.one`, Astro v6 + Tailwind v4, fully static, deployed to GitHub Pages via `hiteshhedwig/hiteshhedwig.github.io`.
- Pre-revamp inspection: `docs/PORTFOLIO_CONTEXT.md` (committed to `main` before this branch existed — read it for full "before" detail: route map, duplicated code, every issue this revamp addresses).
- Baseline build: `npm run build` — 32 pages, succeeded, one expected warning (`videos` collection empty).
- Final build on this branch: 34 pages (+`/404`, +`/research`; `rss.xml` and `sitemap-index.xml` also generated), same one expected warning, no new warnings or errors.

## Design goals (recap)

Calm, editorial, engrossing technical journal and robotics portfolio — inheriting Research OS's typographic discipline and restraint without copying its private-workbench chrome. Full brief: passed in the original prompt, not duplicated here.

## Research OS elements inspected

Read-only inspection of `/home/hedwig/heetez/learning/paper_hub` (source, CSS tokens, `docs/FRONTEND.md`, `docs/SCREENS.md`) — no execution, no personal data touched. See the design-summary message earlier in this session for the full writeup. Confirmed via source, not assumed:

- `frontend/src/styles/tokens.css` — fonts (Newsreader Variable / Inter Variable / JetBrains Mono), full light+dark color palette, spacing/radius/shadow scale, the two-layer `--focus-ring`.
- `frontend/src/styles/base.css` — global `prefers-reduced-motion` kill-switch, `:focus-visible` ring application.
- `frontend/src/styles/components.css` — nav/shell grid, empty/loading/error state classes, button/chip/panel treatment.
- `docs/FRONTEND.md` — the written design philosophy this all traces back to.

### Borrowed

Warm near-paper light + true dark-neutral (not inverted-gray) palette; Newsreader+Inter+JetBrains Mono pairing; small restrained type scale where hierarchy comes from weight/color/space; one indigo accent used sparingly; hairline borders with shadow reserved for floating layers only; the two-layer offset focus ring; never color-only status signaling; explicit empty/loading states.

### Intentionally not copied

The 232px persistent nav rail + topbar app-shell (private-workbench chrome, wrong for a public site); the 14px dense base font size (too small for long-form public reading); "no dedicated mobile layout" (the portfolio needs, and has, real mobile nav); the multi-pane resizable workspace patterns (writing desk, reader split-pane) — not relevant to a narrative site.

## Visual tokens (`src/styles/global.css`)

Same semantic token *names* as before (`cream`, `warm-white`, `paper`, `ink`, `ink-light`, `ink-lighter`, `accent`, `accent-light`, `sage`, `sky`, `border`, `border-dark`) — only the *values* changed, plus new ones (`accent-hover`, `duration-fast/base`). This means every pre-existing Tailwind utility class (`bg-cream`, `text-ink`, `border-border`, ...) re-themed automatically; pages I didn't touch this pass (none remain, but in principle) would still be correctly themed.

- Fonts: Newsreader Variable (serif, was Lora), Inter Variable (sans, unchanged family choice), JetBrains Mono (mono, unchanged) — all bundled locally via `@fontsource*` packages, zero external font requests.
- Accent: indigo `#4f46c9` light / `#9d95ff` dark (was terracotta `#c45d3e`) — per the brief's explicit instruction.
- Dark mode: CSS custom-property override under `:root[data-theme="dark"]` and a `prefers-color-scheme` media-query fallback for "system" — not Tailwind `dark:` variants. This is why dark mode "just works" across nearly the whole site without per-component `dark:` classes.
- Focus ring, reduced-motion kill-switch, `.prose` color wiring (typography plugin variables mapped to the same semantic tokens, so articles re-theme too) all live here.

## Layout primitives

- `PageShell.astro` — replaces the `Base`+`Nav`+`Footer`+`<main class="flex-1">` boilerplate that was duplicated in all 9 original page files. Adopted on every page.
- `Section.astro` — `wide` (6xl page canvas) / `prose` (68ch measure) / `full` width variants, `cream`/`warm-white`/`paper`/`none` backgrounds. Available; not every page was retrofitted to use it literally (some pages compose the equivalent classes directly where a full extraction wasn't worth the diff) — see Known limitations.
- `ThemeToggle.astro` — cycles light → dark → system; class-based (not id-based) so it can safely render twice per page (desktop nav + mobile controls) — this fixed a real duplicate-id bug, see below.
- `TableOfContents.astro` — `variant="desktop"` (sticky rail) / `variant="mobile"` (collapsible `<details>`), both fed by one client-side heading scan.
- `lib/tags.ts` — single tag-color source of truth, replacing the byte-identical `TAG_PALETTES` array duplicated in `index.astro`, `projects/index.astro`, and `projects/[slug].astro`. Colors are now a stable hash of the tag string, not an index into an alphabetically-sorted "all tags seen" array — so a tag's color no longer shifts when an unrelated new tag is introduced elsewhere on the site.
- `lib/format.ts` — `formatDate`/`readingTime`, replacing three separate inline copies.

## Homepage structure

Hero (identity + one static SVG visual, no fake telemetry) → Selected Work (asymmetric lead card + 2, real frontmatter only) → Current Research Direction (new) → Selected Writing (with computed reading time) → Get in touch. See "Content needing your input" below for what's placeholder-grounded vs. sourced.

## Writing architecture

- Schema: `blog` collection gained `type` (enum, defaults `"Article"`), `subtitle`, `featured`, `heroImage`/`heroAlt`, `updated`, `relatedProject` — all optional, all with safe defaults, so every one of the 12 existing posts renders unchanged.
- `/blog` (Writing index): intro, featured article (falls back to most recent if nothing is marked `featured`), selected-writing grid, dense filterable archive. The type-filter UI only renders once more than one `type` value actually exists in content (today everything defaults to "Article", so it's correctly hidden rather than showing a meaningless single-button toggle).
- `/blog/[slug]` (Article): type badge, subtitle, updated date, reading time, optional hero image, table of contents (desktop rail + mobile collapsible), related-project card, related-writing (shared-tag match), prev/next, back link. Kept the CLAUDE.md-documented `threshold: 0` IntersectionObserver fix for tall content.
- Typography: installed `@tailwindcss/typography` (previously referenced in class names but never installed — `h1`, `h4`–`h6`, and tables were completely unstyled). Prose colors wired to the site's own semantic tokens rather than a separate "invert" palette.
- **Real bug found and fixed**: several legacy post bodies use `# Heading` (h1) instead of `## Heading` for their first section, producing 2+ `<h1>` per page. Fixed with a build-time rehype plugin (`src/lib/rehype-demote-h1.mjs`) that demotes any h1 inside rendered markdown to h2 — no content files touched, heading ids (needed by the TOC) preserved.

## Work and project architecture

- `/projects` (Work): top 3 by `order` as strong visual cards, remainder as a dense archive (existing slideshow/glass-placeholder behavior preserved exactly).
- `/projects/[slug]` (case study): same header/key-facts/CTA/media-preview structure, now on shared typography; added "Related writing" driven by the new `relatedProject` field on blog posts (queried in reverse — no new project-schema field needed). Gallery lightbox and YouTube modal logic ported verbatim; keyboard behavior (arrows, Escape) verified unchanged in a real browser.
- `/demos` (renamed "Demo Archive", removed from primary nav per the brief, all routes still live): **fixed the documented a11y bug** — the primary "launch demo" action was a `<div onclick>`, unreachable by keyboard. Replaced with a stretched-link pattern (full-card `<a href="/demo/...">` under the visible content, secondary "view project" link as a raised sibling — anchors can't nest). Verified via keyboard `Tab` that focus now reaches a real, labeled link.
- Did **not** add the brief's optional `featured`/`role`/`highlights` project fields — `order` already serves the "curation" purpose `featured` would, and there's no existing content for `role`/`highlights` to populate (adding empty-everywhere fields would violate "don't invent content to fill missing sections").

## Research page

New. Explicitly does not claim publications, completed experiments, institutional affiliations, or collaborations (source-code comment says so; there's a visible closing section saying the same thing to the reader). Three "threads" grounded in real project tags; "relevant work" and "related writing" per thread are computed by tag overlap, not hand-curated, so they can't silently go stale.

## About page

Renders exactly what's authored in `about.md`/`config.md` — no biographical details invented. Added a Bookmarks link (brief asks for it accessible from About in addition to the footer, since Bookmarks was removed from primary nav).

## Content schema changes — mapping

| Collection | Field | Type | Default | Why |
|---|---|---|---|---|
| `blog` | `type` | enum, 7 values | `"Article"` | Writing-index type badge/filter |
| `blog` | `subtitle` | optional string | — | Article header dek |
| `blog` | `featured` | optional boolean | `false` | Writing-index featured slot |
| `blog` | `heroImage` / `heroAlt` | optional strings | — | Article header hero + OG image |
| `blog` | `updated` | optional date | — | "Updated" meta + `article:modified_time` |
| `blog` | `relatedProject` | optional string | — | Article → project cross-link (and reverse, on the project page) |

Mirrored in `admin/public/app.js` `SCHEMAS.blog.fields` in the same commit as the `content.config.ts` change, per CLAUDE.md's "update both" rule. No `projects`, `videos`, `bookmarks`, or `site` schema changes.

## Admin compatibility

Validated end-to-end against the running admin server with an isolated fixture (`9999-01-01-zzz-redesign-fixture-test.md`, `draft: true`, tag `fixture-test`): created via the admin API exercising every new field, confirmed present in the list API, confirmed it built correctly and stayed excluded from static routes (draft filtering unaffected by the new fields), archived, restored, re-archived, hard-deleted. Confirmed zero trace left on disk and blog post count back to the original 12 afterward. No real content was edited or archived to do this.

## Theme behavior

Follows system preference by default (`prefers-color-scheme`, no JS needed for that path); `ThemeToggle` persists an explicit choice to `localStorage`; a blocking inline script in `Base.astro` applies any saved choice before first paint (no flash-of-wrong-theme). Verified both toggle instances (desktop nav + mobile controls) work independently after fixing a duplicate-id bug that silently broke the second one.

## Accessibility

Skip-to-content link (verified: Tab → Enter jumps focus/hash to `#main`), global `:focus-visible` ring, global `prefers-reduced-motion` kill-switch, accessible mobile nav (Escape closes, focus trap, returns focus to the toggle), the demos keyboard-accessibility fix above, the h1-demotion fix above. Checked (real browser, not just visual inspection): no horizontal overflow at 360px width across 10 representative routes; exactly one `<h1>` per page in the production build.

## SEO

Per-page `<title>`/description on every page (previously 100% global). Canonical URLs, Open Graph + Twitter card meta, `article:published_time`/`modified_time` on posts, `@astrojs/sitemap` (verified `sitemap-index.xml` generated), `robots.txt` pointing at it, RSS feed for Writing (`@astrojs/rss`, verified real content in `dist/rss.xml`), custom `404.astro` (GitHub Pages previously served its own generic one).

## Performance

No demo/gallery assets load outside their own pages (unchanged — always was isolated). Local fonts instead of blocking Google Fonts requests. Removed ~300 lines of `setInterval`-driven SVG animation (CVWidgets) and the fake waveform/Kalman-band widgets in the sidebar — net reduction in homepage JS. Did not touch the ~92MB of demo/image assets under `public/` — out of scope for this pass (flagged below).

## Known limitations / not done in this pass

- **Content date/filename drift is pre-existing and untouched.** Several posts' frontmatter `date` doesn't match their filename's date prefix (e.g. a file named `2025-11-15-kalman-filters.md` renders as "Implementation of Xception Model" dated January 2021). This is a real, visible oddity on the new Writing index and RSS feed but is a content-authoring issue, not a template bug — I did not edit any post content to "fix" it, per your explicit instruction not to rewrite article bodies. Worth a look on your end.
- `Section.astro` exists but wasn't retrofitted into every page that could theoretically use it — some pages compose equivalent `max-w-6xl mx-auto px-6` classes directly rather than importing the component, where the extraction wasn't worth the diff size this pass.
- No dedicated `ArticleLayout`/`ProjectLayout` components were extracted as reusable Astro layouts — the two article-shaped pages (`blog/[slug].astro`, `projects/[slug].astro`) share primitives (`PageShell`, `TableOfContents`, `lib/format`, `lib/tags`, `.prose`) but their page-specific structure (media preview cards, lightbox, related-content blocks) is still written directly in each file. A future pass could extract a shared layout if the duplication becomes a real maintenance cost.
- No JSON-LD structured data was added (brief says "where appropriate" — deferred as a nice-to-have, not blocking).
- No expanded icon coverage (`apple-touch-icon`, PNG fallbacks, manifest) — only `favicon.svg`/`favicon.ico` exist in `public/`; adding more requires actual image assets I'm not going to generate/invent.
- `test-results/.last-run.json` and the `.claude/` directories inside `public/demo-assets/*/` (flagged in `docs/PORTFOLIO_CONTEXT.md` §18) were **not removed** — still your call, see "Decisions requiring your input."
- No automated Playwright test suite was added to the repo; verification in this pass was done with ad hoc Playwright scripts in the scratchpad directory (not committed) driven against `npm run dev`, plus direct inspection of `dist/*.html` for things the dev server's own toolbar would give false readings on (see the h1-count note above). If you want a permanent, repo-committed smoke-test suite, that's additional scope — flag it and I'll add it.
- CVWidgets.astro was deleted (confirmed with you first) rather than kept as a reference; if you want the old hero animation code back for any reason, it's recoverable from `main` or the branch's git history before commit `c0a9b41`.

## Decisions requiring your input

1. **Content date/filename drift** across several blog posts (see above) — real content-hygiene issue, needs your review, not something I should silently rewrite.
2. **`test-results/.last-run.json`** (tracked, orphaned, no test framework configured anywhere) and **`.claude/` directories inside two `public/demo-assets/*/` folders** (technically live-served since they're under `public/`, though unlinked) — both flagged in the original audit as likely accidental. I have not deleted either; say the word and I will.
3. **Hero/About/Research copy** — everything shipped is either sourced directly from `about.md`/`config.md` or clearly marked `CONTENT NEEDED` in source comments (search the branch for that string: `src/pages/index.astro`, `src/pages/research.astro`, `src/pages/about.astro`). Specifically: the hero subhead's "embodied, learning-based robotics" framing, the three Research-page thread descriptions, and the About page's total lack of a background/roles/education section (none exists in `about.md` to draw from).
4. **Resume** — you said omit for now; nav has no Resume item. If you get a resume file/URL later, wiring it in is a small change (one Nav link + one Footer link).
5. **Dark mode default cycle order** — `ThemeToggle` cycles system → light → dark. If you'd rather it start at light → dark → system (skipping straight to a visible change on first click) that's a one-line reorder.

## Files changed

32 files changed, +1936/−1136 lines across 7 commits. Full list: `git diff --stat main..revamp/editorial-portfolio-v1`.

## Review commands

```bash
git checkout revamp/editorial-portfolio-v1
npm install
npm run build      # static build, verify 34 pages, no errors
npm run dev         # http://localhost:4321
npm run admin       # site + admin studio together, http://localhost:4322
git log main..HEAD --oneline   # 7 commits, one per milestone
git diff main..HEAD            # full diff
```

## How to return to main

```bash
git checkout main
```

Nothing on `main` was touched by this branch.

## How to delete the branch safely after review

```bash
git branch -D revamp/editorial-portfolio-v1   # only after merging or deciding to discard
```

Not run. Not pushed anywhere, so no remote branch to worry about.
