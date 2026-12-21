# Codex handoff — hitesh.one portfolio

Authoritative context for a fresh coding session. Everything below was
verified against the repository on **2026-07-17** through live Journal
implementation commit `d545bcf` on branch
`revamp/workstation-journal-live-v1`. Where something could not
be verified it is marked as such.

## 1. Executive summary

- **What**: Hitesh Kumar's personal portfolio + technical journal
  (robotics, perception, 3D geometry). Astro 6 static site, Markdown
  content collections, a local-only admin studio, and a set of design-lab
  prototype routes used to iterate on design before promotion.
- **Hosting**: GitHub Pages. Pushing `main` to the `pages` remote triggers
  `.github/workflows/deploy.yml` (withastro/action). Custom domain
  `hitesh.one` via `public/CNAME`.
- **Authoring**: Markdown in `src/content/`, edited preferably through the
  local admin (`npm run admin`, :4322), which preserves unknown frontmatter
  and can open the real Astro route as preview.
- **Design direction**: **Research Workstation Index Plus** is now the
  production root homepage on the current local revamp branch and sets the
  visual direction for the shared site frame. Work, project, Demo, and Journal
  routes now use that identity with page-appropriate modern content surfaces.
- **Current branch**: `revamp/workstation-journal-live-v1`; accepted Demo-card
  checkpoint `7b37632` and live Journal implementation `d545bcf`.
- **Production-ready**: everything on `revamp/editorial-portfolio-v1`
  (Journal system live on /blog, editorial homepage live on /, robustness
  and admin fixes). None of it has been pushed or deployed yet.
- **Experimental references**: all `/design-lab/*` routes and older retro
  homepage branches. The promoted root has not been pushed or deployed.
- **Completed pending task**: restrained animation is restored to the
  Workstation Plus Status and Reading rail modules (§ 17–18).
- **Completed homepage promotion**: the Workstation Plus title bar now
  has a deterministic kinetic scope rail, project thumbnail slideshows use
  faster 3.6s holds and 550ms fades, and `demo` links to `/demos` directly
  after `work`. The approved implementation now renders directly at `/`
  from a shared component; the noindexed design-lab route remains available.
- **Work and project promotion**: live `/projects` now renders the approved
  shared Project Registry, while every live `/projects/[slug]` route renders
  the accepted shared Project Experience. All design-lab comparison routes
  remain available and noindexed.
- **Journal promotion**: live `/blog` now renders the Workstation Writing
  index, and all twelve live article routes use the shared modern editorial
  reading experience without changing article content or the rendering
  pipeline.

## 2. Repository identity

| Item | Value |
| --- | --- |
| Path | `/home/hedwig/heetez/cool_stuff/portfolio/hitesh.one` |
| Remote | `pages` → `git@github.com:hiteshhedwig/hiteshhedwig.github.io.git` (only `pages/main` exists remotely) |
| Branch | `revamp/workstation-journal-live-v1` |
| Commit | `d545bcf` "feat(journal): standardize live workstation writing experience" |
| Working tree | intentionally untracked `docs/WORK_PAGE_AUDIT.md`, `res.txt`, and `artifacts/*`; never commit artifact directories |
| Package manager | npm (`package-lock.json`) |
| Framework | Astro 6.1.7, Tailwind 4 (`@tailwindcss/vite` 4.2.2), `@tailwindcss/typography`, KaTeX 0.17 (`remark-math` + `rehype-katex`), Express (admin, dev-only) |
| Node | >= 22.12.0 (`engines`) |
| Static output | `dist/` |
| Custom domain | `hitesh.one` (`public/CNAME`) |
| Deployment | push `main` → GitHub Actions → Pages. **Nothing on the revamp/experiment branches has been pushed.** |

Local commands (from `package.json`):

```bash
npm run dev           # astro dev on :4321
npm run build         # static build to ./dist
npm run preview       # astro preview (defaults to :4321; use --port 4323 to run beside dev)
npm run admin         # astro dev + admin studio together
npm run admin:server  # admin studio only, Express on :4322
npm test              # Journal pipeline tests (node:test)
npm run test:browser  # browser tests (Playwright + served site; skips cleanly if unavailable)
```

## 3. Architecture overview

**A. Public static portfolio** — Astro static output, GitHub Pages. Routes
under `src/pages/`, content collections (`blog`, `projects`, `videos`,
`bookmarks`, `site`) defined in `src/content.config.ts`. Light/dark theme
via CSS custom properties (`src/styles/global.css`) + `data-theme`
attribute set pre-paint in `src/layouts/Base.astro`; three-state toggle in
`src/components/ThemeToggle.astro`. SEO: canonical from `Astro.site`,
og/twitter meta in Base (no large-card claim without a real image), sitemap
(`@astrojs/sitemap`, **filter excludes `/design-lab/`**), RSS at
`/rss.xml`.

**B. Local admin studio** — `admin/server.js` (Express, :4322) +
`admin/public/{index.html,app.js,styles.css}` single-page dashboard,
EasyMDE editor with drag-drop image upload, drafts + autosave, archive
(soft-delete to `src/content/_archive/`) / restore / hard-delete, demo
import, git status/commit/push convenience endpoints, "open on site"
real-route preview. **Local-only; never deployed; absent from dist
(verified).** Unknown frontmatter keys survive saves via
`admin/lib/frontmatter.js` (tested).

**C. Research OS** — separate personal system at
`/home/hedwig/heetez/learning/paper_hub`, personal data in
`~/.research-os`. **Read-only design/export reference for this portfolio
unless explicitly requested otherwise.** Intended future workflow (importer
NOT built — verified, no importer code exists):

```
Research OS Writing export → portfolio admin import → save as draft
→ real-site preview → review → commit → GitHub Pages deployment
```

The article-side contract the export already satisfies is documented in
`docs/JOURNAL_CONTENT_CONTRACT.md`.

## 4. Repository map

```
src/
  pages/                     routes (see § 5)
  components/
    home/
      StudioHome.astro       approved editorial homepage (live on revamp branch)
      WorkstationHome.astro  promoted Research Workstation homepage at /
      RetroHome.astro        preserved earlier retro baseline (not rendered at /)
      Portrait.astro         circular profile portrait (shared by retro pages)
      retro-data.ts          shared factual content for all retro pages
    journal/
      JournalArticle.astro   live article composition (used by /blog/[slug])
      JournalHeader.astro    hero modes none|contained|diffused
      JournalToc.astro       server-rendered TOC
    Nav.astro, Footer.astro, PageShell.astro, ThemeToggle.astro,
    TableOfContents.astro (design-lab only), Sidebar.astro + HeroGeometry.astro (UNUSED since homepage promotion)
  layouts/Base.astro         head/meta/theme bootstrap, katex css, copy-button script
  lib/
    journal/                 markdown pipeline (single source of truth:
                             markdown-config.mjs; remark-callouts, remark-citations,
                             rehype-figures, rehype-tables, rehype-code-blocks,
                             rehype-math-display, bib.mjs, toc.mjs, related.mjs)
    format.(ts|mjs)          formatDate, readingTime
  content/
    blog/                    12 posts (YYYY-MM-DD-slug.md; filename = URL)
    projects/                project pages (filename = URL; images[] arrays)
    bookmarks/, site/        site/config.md = status, currentlyReading, socials…
    bib/                     BibTeX files for citations
    _archive/                soft-deleted entries (outside all globs)
  assets/
    hero/                    2 GENERATED editorial illustrations (hero-only use)
    profile/hitesh-kumar.jpg 700×700 head-crop portrait (source-controlled)
  design-lab-fixtures/       isolated prototype markdown (never real content)
  styles/global.css          theme tokens + journal CSS
  content.config.ts          zod schemas (source of truth for frontmatter)
public/
  images/                    site assets (blog, projects, design-lab)
  demos/ (29M), demo-assets/ (52M)   demo viewer assets (large)
  CNAME
admin/                       local studio (server.js, lib/frontmatter.js, public/)
tests/
  journal-pipeline.test.mjs  32 tests (pipeline, TOC, admin merge, related)
  math-theme.browser.test.mjs 7 browser tests (skip w/o Playwright/server)
docs/                        PORTFOLIO_CONTEXT, FRONTEND_REVAMP,
                             JOURNAL_PRESENTATION_AUDIT, JOURNAL_CONTENT_CONTRACT,
                             JOURNAL_CONTENT_CLEANUP, CODEX_HANDOFF (this file)
artifacts/                   UNTRACKED screenshot/validation output per phase
```

## 5. Public route map

Verified against `src/pages/` on this branch:

| Route | Source | Class |
| --- | --- | --- |
| `/` | `src/pages/index.astro` → `components/home/WorkstationHome.astro` | Promoted Workstation homepage on this local branch; indexed, canonical root. |
| `/projects`, `/projects/[slug]` | `src/pages/projects/` | Production |
| `/research` | `src/pages/research.astro` | Production |
| `/blog`, `/blog/[slug]` | `src/pages/blog/` | Production (live Journal system) |
| `/about` | `src/pages/about.astro` | Production |
| `/demos`, `/demo/[slug]` | `src/pages/demos/index.astro`, `src/pages/demo/[slug].astro` | Demo viewer |
| `/bookmarks`, `/videos`, `/404` | respective files | Production (`videos` collection currently empty → build warning) |
| `/rss.xml` | `src/pages/rss.xml.js` | Production |
| sitemap | `@astrojs/sitemap` → `dist/sitemap-*.xml` | excludes all `/design-lab/` |
| `/design-lab/retro-workstation-plus` | thin wrapper → `WorkstationHome.astro` | Retained Workstation Plus reference — noindex |
| `/design-lab/retro-workstation` | `retro-workstation.astro` | Variant C original — keep for comparison — noindex |
| `/design-lab/retro-baseline`, `retro-academic`, `retro-personal`, `retro-variants` | same-named files | Retro comparison set — noindex |
| `/design-lab/journal/*` (index + 7 article prototypes) | `design-lab/journal/` | Journal prototypes (kept until user approves removal) — noindex |
| `/design-lab/public-research-studio` | thin wrapper around StudioHome | Editorial homepage comparison — noindex |
| `/design-lab/article-example`, `hybrid-journal`, `visual-robotics`, `warm-editorial` | same-named files | Older design explorations — noindex |
| admin | `admin/` on :4322 | Local-only, not a site route |

## 6. Branch map and design history

All commits below verified with `git cat-file`/`git merge-base`.

```
main (474a9c7 "update")                     ← pushed (pages/main), deploys site
 └─ revamp/editorial-portfolio-v1 (d7b703d) ← 19 commits; NOT pushed/merged
     │   0fab585 journal audit checkpoint
     │   477eedf journal rendering system + design-lab prototypes
     │   73bc31f math-theme fix (KaTeX inherits ink; codecogs matte)
     │   7ac1395 Journal promoted to live /blog
     │   d7b703d editorial homepage promoted to live /
     └─ experiment/retro-research-homepage-v1 (ed59344)
         │   ed59344 Retro Research Workstation homepage at /
         └─ experiment/retro-homepage-variants-v1 (70df0cf)
             │   70df0cf portrait correction + 3 variants + comparison index
             └─ experiment/retro-workstation-modern-v1 (739210a)
                 │   994a0ae Research Workstation Index Plus prototype
                 │   739210a approved interaction checkpoint
                 └─ revamp/retro-workstation-site-v1 (fc29264)
                         337d500 Workstation Plus promoted to /
                         fc29264 homepage-promotion handoff
                         └─ revamp/workstation-work-index-v1 (8645d75)
                                 5213dcd Project Registry design-lab prototype
                                 592986e WCAG contrast refinement + assertion
                                 8645d75 accepted title-hover correction
                                 └─ revamp/workstation-project-record-v1 (f01bda7)
                                         c22bb94 ten project-record prototypes
                                         f01bda7 project-record handoff
                                         └─ revamp/workstation-project-experience-v2 (e1ff51d)
                                                 0a28a03 modern media experience prototypes
                                                 e1ff51d accepted centered media lightboxes
                                                 └─ revamp/workstation-project-pages-live-v1 (d7a4645) ← CURRENT
                                                         ef428ba project details promoted live
                                                         d7a4645 Project Registry promoted live

stale: design-2, design-4 (both f6d4654, old pre-revamp design plans)
```

| Branch | Parent / merge-base | `/` renders | Pushed | Merged | Deployed |
| --- | --- | --- | --- | --- | --- |
| `main` | — | old pre-revamp homepage | yes (`pages/main`) | — | yes (live site) |
| `revamp/editorial-portfolio-v1` | main @ 474a9c7 | StudioHome (editorial, approved) | no | no | no |
| `experiment/retro-research-homepage-v1` | revamp @ d7b703d | RetroHome v1 (slideshow intro) | no | no | no |
| `experiment/retro-homepage-variants-v1` | retro-v1 @ ed59344 | RetroHome corrected (portrait) | no | no | no |
| `experiment/retro-workstation-modern-v1` | variants @ 70df0cf | RetroHome corrected (unchanged) | no | no | no |
| `revamp/retro-workstation-site-v1` | workstation experiment @ 739210a | WorkstationHome (promoted locally) | no | no | no |
| `revamp/workstation-work-index-v1` | workstation site @ fc29264 | WorkstationHome at `/`; Project Registry remains design-lab-only | no | no | no |
| `revamp/workstation-project-record-v1` | Work-index @ 8645d75 | WorkstationHome at `/`; Registry and rejected project records remain design-lab-only | no | no | no |
| `revamp/workstation-project-experience-v2` | project-record @ f01bda7 | WorkstationHome at `/`; Registry, v1 records, and v2 experiences remain design-lab-only | no | no | no |
| `revamp/workstation-project-pages-live-v1` | Project Experience v2 @ e1ff51d | WorkstationHome at `/`; live `/projects` uses the shared Registry and project details use the shared accepted experience | no | no | no |

## 7. Completed production foundation (preserve)

All on `revamp/editorial-portfolio-v1` and inherited by this branch:
Astro static architecture; GitHub Pages workflow; light/dark theme with
pre-paint restore and three-state toggle; mobile navigation (Nav.astro,
Escape handling); accessibility passes (WCAG-AA metadata contrast fixes,
single `main` landmark, skip link, focus visibility); global
reduced-motion kill-switch in `global.css`; SEO metadata incl. honest
twitter-card fallback (no favicon-as-large-image); sitemap with design-lab
exclusion; RSS (12 items); 404; project + demo routes; admin compatibility
(schema fields for type/subtitle/featured/hero*/updated/relatedProject/
bibliography); **unknown-frontmatter preservation on admin save**
(`admin/lib/frontmatter.js`, read-before-rename-unlink fix in
`admin/server.js`); real-site admin preview (drafts routable in `astro
dev`); fully static GitHub Pages compatible output (KaTeX fonts bundled).

## 8. Journal system (live on /blog since 7ac1395)

- **Index** `src/pages/blog/index.astro`: intro → featured (image split
  when a hero exists, typography-led otherwise) → Recent (secondary lead +
  compact rows) → dense archive with type filters. Default type "Article"
  renders **no** label (all 12 legacy posts are default).
- **Article** `src/pages/blog/[slug].astro` → `JournalArticle.astro`:
  shared header/prose left axis, ~66-char serif measure, server-rendered
  TOC (sticky rail ≥1280px, `<details>` below, self-removal <2 items,
  footnote exclusion), related writing (strong signal only: ≥2 shared tags
  or same relatedProject — `src/lib/journal/related.mjs`), related project
  (stale slug → build warning), prev/next, ending back-link.
- **Heroes**: `none` | `contained` | `diffused` via frontmatter
  (`heroImage/heroAlt/heroMode/heroCaption/heroPosition`); missing local
  hero file throws at build. No legacy post has a hero.
- **Figures** (`rehype-figures.mjs`): every image gets lazy/async/intrinsic
  dims; standalone images become captioned figures (Markdown title slot);
  `> [!FIGURE] wide|full` blocks add breakouts, `Source:` attribution,
  galleries; **missing local files render a designed "Figure unavailable"
  state** preserving alt + original path. Dark mode: warm-paper matte, no
  inversion.
- **Semantic blocks** (`remark-callouts.mjs`): `> [!INSIGHT]`, QUESTION,
  LIMITATION, METHOD, THOUGHT, QUOTE (keeps blockquote semantics +
  citation locators), EVIDENCE — calm asides, grayscale-readable.
- **Math**: build-time KaTeX (`remark-math` + `rehype-katex`,
  `output: htmlAndMathml`), fonts bundled, `.katex { color: inherit }`;
  display equations are keyboard-scrollable regions
  (`rehype-math-display.mjs`). Legacy external equation images (codecogs)
  get a dark-mode matte only — never recolored or replaced.
- **Citations** (`remark-citations.mjs` + `bib.mjs`): `[@key]`, locators,
  multi-cites; per-article `.bib` in `src/content/bib/` via frontmatter
  `bibliography:`; numbered links + generated References with DOI/arXiv;
  missing key → visible `[@key?]` + build warning naming article, key, and
  bib source. Never silent.
- **Footnotes**: sr-only heading, out of TOC, keyboard backrefs.
- **Code** (`rehype-code-blocks.mjs` + shiki dual themes): light/dark
  syntax in one build, language label, ```` ```py title="file.py" ````
  filename header, JS-gated copy button, edge-fade scroll cue.
- **Tables** (`rehype-tables.mjs`): focusable scroll region, edge fade.
- **No-JS**: article prose fully visible (`.fade-up` gated behind
  `data-js`), server TOC, zero dead controls. Mobile: 0 page overflow
  (validated across viewports).
- **Pipeline config**: `src/lib/journal/markdown-config.mjs` is shared by
  `astro.config.mjs` and the tests — what is tested is what ships.
- **Tests**: `npm test` → 32 pass; `npm run test:browser` → 7 pass
  (verified this session).
- **Pending content cleanup** (documented in
  `docs/JOURNAL_CONTENT_CLEANUP.md`, DO NOT execute unprompted): 7
  filename/URL mismatches, 11 missing paper-review figures, dead
  sciweavers equation images, codecogs dependency, a Wikimedia 404, real
  `type:` assignment for all 12 posts, hero selection, weak alt text.

## 9. Homepage design history

**A. Polished editorial (Public Research Studio)** — live at `/` on
`revamp/editorial-portfolio-v1` (`components/home/StudioHome.astro`,
promoted in d7b703d). Dark immersive hero with two *generated, clearly
labeled* editorial illustrations (the only approved use of generated
imagery), compact selected work with real-image slideshows, research
direction, journal picks, slim contact. Strengths: polished, validated,
production metadata. The user kept experimenting because it still felt too
similar to modern portfolio sites.

**B. First retro baseline** — `RetroHome.astro` (ed59344, corrected in
70df0cf): early-2000s personal technical homepage; parchment document,
numbered sections, directory listing, status-bar footer; intro slideshow
later replaced by the circular portrait per user correction.

**C. Retro variants** (70df0cf): `/design-lab/retro-academic` (university
homepage), `/design-lab/retro-personal` (authored web journal),
`/design-lab/retro-workstation` (scientific-software index).
  **The user selected Workstation (C).**

**D. Workstation Plus** (994a0ae, `/design-lab/retro-workstation-plus`) —
the current chosen direction: wider 1120px shell; full-width title bar,
directory nav, and profile panel; two-column zone (work records +
research-direction.txt in main, sticky 19rem right rail with Status /
Reading / recent Journal); circular portrait with flip; five focus-topic
  tags; indexed `W-01…03` records with subtle hover lift and staggered
  real-image thumbnail crossfades; strict typography roles; cool system-grey
  palette, square panels, 1px borders. The title bar keeps `hitesh.one` and
  `personal research index` fixed around a bounded kinetic rail for
  perception / geometry / robotics; navigation order is index / work / demo
  / notes / journal / contact. The user likes: the workstation
  identity, the useful rail, honesty of the data. The restrained rail-module
  animation was restored on 2026-07-16 (§ 17–18), and promotion to `/` was
  approved and completed locally the same day.

## 10. Current Workstation Plus implementation

Shared implementation: `src/components/home/WorkstationHome.astro` (scoped
styles + small scripts). `src/pages/index.astro` supplies production metadata
and renders it with the active index state. The design-lab route is an
8-line noindex wrapper around the same component.

- **Data**: `getRetroHomeData()` from `src/components/home/retro-data.ts`
  (3 fixed projects with titles/blurbs + their content entries, 4 newest
  non-draft posts, filtered socials, lastUpdated derived from newest
  content date); `getEntry("site", "config")` for `status` and
  `currentlyReading`; `Portrait.astro` for the photo; `readingTime`/`iso`
  helpers.
- **Profile**: portrait (96px) inside a flip button (`[data-flip-btn]`,
  `aria-pressed`); reverse face = "HK" + coordinate-axis SVG + "AI &
  Robotics" only. Hover flip is pure CSS (550ms rotateY); click/Enter/Space
  toggle + Escape reset via small script; reduced-motion collapses the
  transition; no-JS still shows the portrait (hover flip still works).
- **Tags**: `.tag` chips, 3px radius, toned 1px border, inner highlight;
  translucent + `backdrop-filter: blur(4px)` under `@supports`, opaque
  `color-mix` fallback otherwise. Tones: cameras indigo `--w-indigo`,
  LiDAR cyan `--w-cyan`, calibration amber `--w-amber`, 3D perception teal
  `--w-teal`, sensor fusion rust `--w-rust`.
- **Records**: grid `3.2rem 6.5rem 1fr`; hover/focus-within lift =
  `translateY(-2px)` + outline + bg tint + soft lower shadow + thumbnail
  contrast, 200ms ease-out, no layout shift; reduced-motion keeps only
  border/contrast.
- **Title scope rail**: exactly three `aria-hidden` visual words
  (perception, geometry, robotics) move horizontally inside the bounded
  middle track at deterministic 11 / -9 / -14 CSS px/s velocities. One
  `requestAnimationFrame` loop performs transform-only writes; dimensions
  are read only during setup/`ResizeObserver` resize. Boundary contact
  reverses direction; word contact exchanges velocities with an 8px minimum
  clearance. Pointer hover, title-bar focus, hidden tabs, reduced motion,
  and widths <=700px pause or disable the loop. Static text remains the
  reduced-motion, mobile, and no-JS fallback; one stable sr-only description
  names the three focus areas.
- **Slideshows**: `[data-gallery]` stacks each project's real `images[]`
  (2/2/6 slides); first slide has `src`, later slides `data-src` fetched
  just before first fade (lazy); 3600ms holds with first transitions
  staggered by 0 / 1100 / 2200ms after the initial hold, 550ms opacity
  fade; pause on record
  hover/focus + hidden tab; reduced-motion never autoplays; no-JS shows
  first image. Galleries are `aria-hidden` next to real links (no SR spam).
- **Rail**: sticky (`position: sticky; top: 1.2rem`) in the desktop grid
  column, cannot overlap the footer. Status panel = `config.status`
  verbatim + 28 deterministic rust waveform bars. The bars use CSS transform
  animation on fixed build-time values, with a static no-JS/reduced-motion
  fallback; only the decorative dot beside LIVE pulses. Reading panel =
  title, author, progressbar (`role="progressbar"`, `aria-valuenow`, rust
  fill at the real percent) + mono percent. The fill animates once from zero
  to the configured value and stops. Journal panel = 4 dated rows + "open
  journal →" and remains static.
- **Responsive**: ≥1024px two columns (`minmax(0,1fr) 19rem`); below, the
  rail uses `display: contents` + `order` so flow becomes profile →
  status/reading (side-by-side ≥620px) → work → notes → journal → footer.
  0 overflow verified at 8 viewports.
- **Meta**: root uses the existing factual production title and description,
  canonical `https://hitesh.one/`, normal indexing, and Base-provided Open
  Graph/Twitter metadata. The design-lab wrapper remains `noindex`; the
  global sitemap filter excludes all `/design-lab/` routes.

The original `/design-lab/retro-workstation` file is untouched and must
remain available for comparison. `RetroHome.astro` is preserved for history
but is no longer rendered at `/` on this branch.

## 11. Current design preferences (user)

- **Research Workstation Plus is the approved root homepage on this local
  branch. Do not push or deploy it without explicit instruction.**
- Maintain the retro technical identity; modernize only the approved
  details (tags, flip, hover lift, slideshows, responsive grid, sticky
  rail, typography refinement).
- Avoid: saturated violet; generic modern portfolio layouts; large rounded
  cards; excessive glass; fake telemetry; fake live data; generic AI copy;
  excessive scrolling. No em dashes in authored copy.
- Keep project media compact; real project images only; generated
  conceptual imagery stays separate from project evidence.
- Preserve accessibility, reduced motion, no-JS fallbacks. The user judges
  the running interface manually.
- Typography roles — Newsreader: authored statements; Inter: descriptions
  and UI; JetBrains Mono: paths, labels, dates, metadata.
- Color direction — cool system grey, graphite, near-black, dark-blue
  links, muted teal, restrained amber/rust, small muted technical colors
  for the focus tags.

## 12. Content and data sources

| Data | Source | Notes |
| --- | --- | --- |
| Status text | `src/content/site/config.md` → `status` | render verbatim; config-driven |
| Reading title/author/progress | same file → `currentlyReading.{title,author,progress}` | progress is a number (currently 3) |
| Reading chapter/note | **does not exist in the schema** | do not invent it; the old homepage fabricated "ch. X ± Y" from a 12-chapter assumption — do not reproduce that math as fact |
| Social links | same file → `socials[]` | filter to Email/GitHub/LinkedIn for homepage use |
| Selected projects | `src/components/home/retro-data.ts` (3 fixed entries) | titles/blurbs curated there; entries from `projects` collection |
| Project images | each project's frontmatter `images[]` | never hard-code duplicate paths |
| Journal entries | `blog` collection, `!data.draft`, sorted by date desc | never hard-code article lists |
| Research-direction copy | inline in the retro pages (same 3 lines everywhere) | foundation / developing direction / open question |
| Profile image | `src/assets/profile/hitesh-kumar.jpg` | derived crop; original `/home/hedwig/Downloads/my_pfp.jpg` untouched — keep it that way |

Do not duplicate config values in components; read them.

## 13. Admin architecture and safety

- Paths: `admin/server.js` (Express :4322), `admin/lib/frontmatter.js`
  (merge logic), `admin/public/app.js` (SCHEMAS/SITE_SCHEMAS — the form
  definitions), `admin/public/index.html`, `admin/public/styles.css`.
- Behavior: list/read/write entries per type; image upload to
  `public/images/<type>/…`; **delete = archive** to
  `src/content/_archive/<type>/` (hard-delete only from archive view);
  drafts + 20s autosave; demo import endpoints; git status/commit/push
  endpoints; suggest-filename; "open on site" preview
  (`http://localhost:4321/blog/<slug>/`).
- **Unknown-frontmatter preservation**: form-owned keys update, everything
  else survives verbatim (`mergeFrontmatter`, covered by `npm test`).
- Safety: never test destructive actions on real content — create an
  isolated fixture (e.g. `9999-…-fixture.md`), delete only it; **never run
  the admin git push action** without explicit user approval; admin must
  remain absent from `dist/` (verified 0 matches).
- Known gotcha: a **newly created** entry 404s on the dev-server preview
  until `astro dev` restarts (dev-time `getStaticPaths` caching); edits to
  existing entries hot-reload fine. Documented in CLAUDE.md.

## 14. Testing and validation

Automated (exact commands, current counts verified):

- `npm run build` — 53 pages, static, must stay GitHub-Pages compatible.
- `npm test` — `tests/journal-pipeline.test.mjs`, **32 pass**: markdown
  pipeline (math/callouts/citations/figures/tables/TOC/code), no-JS CSS
  gating, admin merge, related-writing logic.
- `npm run test:browser` — `tests/math-theme.browser.test.mjs`, **7 pass**
  when a server is at `MATH_TEST_BASE` (default `http://127.0.0.1:4321`)
  and Playwright resolves; otherwise skips with a message. Note: Playwright
  is NOT a project dependency — the test loads it from a machine-local npx
  cache path; verify availability before relying on it.

Manual/scripted browser checks used throughout this project (Playwright
scripts in the session scratchpad, not committed): overflow scans across
8 viewports, no-JS rendering, reduced-motion, keyboard focus walks, link
validation, sitemap/noindex checks, computed-color/contrast measurement.
Report these separately from `npm test`.

Artifact directories (all untracked, do not commit or delete):

- `artifacts/journal-audit/` — pre-redesign audit screenshots
- `artifacts/journal-redesign/` — journal prototype validation (+ math-theme-validation/)
- `artifacts/journal-live-integration/` — live /blog promotion validation
- `artifacts/homepage-live-integration/` — editorial homepage promotion validation
- `artifacts/retro-homepage-experiment/` — retro v1 validation + editorial comparison
- `artifacts/retro-homepage-variants/` — variant comparison set + contact sheet
- `artifacts/retro-workstation-plus/` — Workstation Plus validation set
- `artifacts/workstation-homepage-promotion/` — root promotion, parity,
  responsive, reduced-motion, and no-JS captures

## 15. Known repository hazards (verified; do not fix unprompted)

- `res.txt` — untracked, unknown purpose; never commit or delete.
- `artifacts/*` — untracked screenshot sets (see § 14).
- `test-results/.last-run.json` — a stray Playwright artifact that IS
  tracked in git; harmless, flagged in docs/FRONTEND_REVAMP.md decisions.
- Empty `videos` collection → `[glob-loader] No files found` warning on
  every build; expected.
- `.claude/` folders exist under `public/demo-assets/<project>/` — stray,
  shipped into dist with demo assets; user decision pending.
- Large demo payloads: `public/demo-assets` 52M, `public/demos` 29M; demo
  iframe viewer performance fix is a known deferred task.
- Legacy content issues (paper-review missing figures, filename/URL
  mismatches, dead external images) — see `docs/JOURNAL_CONTENT_CLEANUP.md`.
- External-image dependencies: `latex.codecogs.com` (alive),
  `sciweavers.org` (dead), one Wikimedia 404, `postimg.cc` article images.
- New admin drafts need a dev-server restart to preview (§ 13).
- Stale branches `design-2`/`design-4` predate the revamp; ignore.

## 16. Safety boundaries

Never modify without clear user instruction: `main`; other branches;
Research OS source (`/home/hedwig/heetez/learning/paper_hub`);
`~/.research-os`; anything in `/home/hedwig/Downloads`; public article
URLs; real project/article content; `src/content/_archive/`; demo assets;
the generated hero images in `src/assets/hero/`; the profile source photo.

Never claim files are unchanged without checking (`git status`, `git
diff`). Never use `git clean` or `reset --hard`. Never silently promote a
prototype to `/`. Never silently deploy (pushing `main` IS deploying).

## 17. Completed task: Workstation Plus rail animation

Restrained animation was restored to the Workstation Plus Status and Reading
right-rail modules on 2026-07-16 and now lives in the shared
`src/components/home/WorkstationHome.astro` implementation.

First, recover the original behavior from Git history. The original
animated implementation lives on `main` in the old sidebar:

```bash
git show main:src/components/Sidebar.astro
```

(Relevant history: commits `09fd42c` "update animations" and `474a9c7`
"update"; `git log --all --oneline -S waveform` finds them.) It contains:

- a Status waveform: 40 SVG `<rect>` bars with SMIL `<animate>` height/y
  loops — but with **random** peak heights (`Math.random()`), rust
  `#c45d3e` fill;
- a Reading "Kalman band": `setInterval` every 200ms making the mean
  breathe ±1.5% around the configured progress and fabricating a
  "ch. X ± Y" estimate from an assumed 12 chapters.

The pending task adapts that personality to today's honesty rules:

Status module requirements:
- Status text stays config-driven (`site/config.md → status`).
- Restore a deterministic animated waveform/activity strip — presentation
  only, **no random data, no fake telemetry** (derive bar heights from a
  fixed formula like the original's `sin(i * 1.3)` base pattern, not
  `Math.random()`).
- Optional subtle "LIVE" pulse.
- Waveform hidden from assistive tech (`aria-hidden="true"`).
- Reduced motion → static pattern. No JavaScript → static pattern.

Currently Reading requirements:
- Title, author, progress stay config-driven.
- Animate the bar **once** from 0 to the real configured percentage, stop
  exactly there. No repeats, no reset loops, no simulated further reading,
  no breathing.
- The visible percentage text stays factual; `role="progressbar"` keeps
  the correct `aria-valuenow` (the real value, not animated values).
- Reduced motion → final value immediately. No JavaScript → correct value
  (CSS-only fallback: the bar must not require JS to show the real width).

Do not animate journal rows, research-direction fields, or project
descriptions. Do not redesign the rail. Do not alter the Workstation Plus
layout. Do not promote it to `/`. Do not touch
`/design-lab/retro-workstation` (the original variant).

Approach: inspect the original first, then implement the smallest suitable
adaptation (CSS animation preferred over JS timers where possible).

Implemented adaptation:

- Status uses 28 fixed-height bars with deterministic staggered CSS
  transform cycles from 1.60s to 2.25s. There is no randomness and the bars
  are `aria-hidden` decoration, not telemetry.
- The LIVE text stays static; only its decorative dot receives a subtle
  2.4s opacity pulse. The rust label contrast measured 4.88:1.
- Reading progress uses the configured width as its CSS layout width and a
  one-time 1.15s `scaleX` reveal after a 180ms delay. Visible `3%` and
  `aria-valuenow="3"` remain factual throughout.
- Repeating rail motion pauses on `document.hidden` via one visibility
  listener. No timers, DOM creation loops, canvas, or animation-frame loops
  were added to the Status or Reading modules.
- The original random SMIL waveform and 200ms Kalman timer were inspected in
  `09fd42c:src/components/Sidebar.astro` and intentionally not reused.

## 18. Completed-task acceptance verification

- Original animation source identified from Git history (§ 17 command):
  commit `09fd42c`, `src/components/Sidebar.astro`.
- Factual data remains config-driven; no random or fake values were added.
- The original Workstation route remains unchanged. The approved Plus
  implementation is shared by `/` and its retained design-lab wrapper.
- Status output is deterministic across reloads.
- Reading progress animates once and stops at the configured percentage.
- Reduced-motion shows a static waveform and instant final progress.
- No-JS shows a static waveform, correct progress width, and all text.
- Decorative pieces are `aria-hidden`; no live regions announce animation.
- `npm run build`, `npm test`, and `npm run test:browser` pass.
- Design-lab route remains noindexed and sitemap-excluded.
- Validation captures are under
  `artifacts/retro-workstation-plus/status-reading-animation/`.
- Nothing was pushed or deployed.

Subsequent approved Workstation Plus refinements, completed 2026-07-16:

- Replaced the static title-bar phrase with the bounded kinetic scope rail
  described in § 10. Collision, boundary, deterministic reload, pointer,
  focus, hidden-tab, resize, reduced-motion, no-JS, and mobile behavior were
  browser-tested. No `Math.random()` or physics dependency is used.
- Changed project thumbnail timing from 5800+450·i ms holds / 750ms fades
  to 3600ms holds / 550ms fades. Initial and hidden-tab-resume starts retain
  0 / 1100 / 2200ms staggering. Later images remain lazy.
- Added the singular `demo` label immediately after `work`, targeting the
  verified existing `/demos` archive. No demo route was created or changed.
- Validation captures live under
  `artifacts/retro-workstation-plus/header-demo-slideshow-refinement/`.
- Status waveform, LIVE pulse, and Reading fill behavior were not changed
  during these refinements.

Homepage promotion, completed locally on 2026-07-16:

- The approved experiment was checkpointed at `739210a`, then branch
  `revamp/retro-workstation-site-v1` was created directly from it.
- Implementation commit `337d500` extracts the page into
  `src/components/home/WorkstationHome.astro`; root and design-lab routes are
  thin metadata wrappers. The older root `RetroHome` remains preserved but
  unmounted.
- Root is indexed, canonical to `https://hitesh.one/`, present in the
  sitemap, and uses Base-provided Open Graph/Twitter metadata. Design-lab
  routes remain noindexed and sitemap-excluded.
- `npm run build`, `npm test`, and `npm run test:browser` pass. Dedicated
  browser validation covers parity, collision/boundary motion, deterministic
  reload, pause behavior, portrait controls, slideshow timing/lazy loading,
  reduced motion, no-JS, navigation, and eight responsive viewports with no
  page overflow.
- Captures are under `artifacts/workstation-homepage-promotion/` and remain
  intentionally untracked. Nothing was pushed, deployed, merged, rebased,
  reset, cleaned, or deleted.
- Other public pages retain their previous visual systems. The read-only
  Work audit is preserved at untracked `docs/WORK_PAGE_AUDIT.md`; the new
  Work-index concept remains a design-lab prototype pending user review.

## 19. Quick start for a fresh Codex session

```bash
# 1–2. read AGENTS.md, then this file
# 3–4. confirm state
cd /home/hedwig/heetez/cool_stuff/portfolio/hitesh.one
git status --short && git branch --show-current && git log -1 --oneline
# expect: revamp/workstation-project-pages-live-v1; untracked audit + res.txt + artifacts/*

# 5. inspect the prototype and the unchanged live Work route
cat src/components/work/ProjectRegistry.astro
cat src/pages/projects/index.astro

# 6. inspect the data source
cat src/content/site/config.md

# 7. inspect the original animation
git show main:src/components/Sidebar.astro

# 8. state the intended change BEFORE editing
# 9. keep the prototype out of /projects until the user approves promotion
# 10. validate
npm test && npm run build
npm run dev           # then review http://localhost:4321/design-lab/workstation-work-index

# 11. present the review URL + screenshots; 12. do not push/deploy/merge
```

## 20. Review URLs and local commands

With `npm run dev` running (:4321):

- Current homepage (promoted Workstation Plus): `http://localhost:4321/`
- Workstation original: `http://localhost:4321/design-lab/retro-workstation`
- **Workstation Plus (chosen)**: `http://localhost:4321/design-lab/retro-workstation-plus`
- **Project Registry prototype**: `http://localhost:4321/design-lab/workstation-work-index`
- **Project-record comparison index**: `http://localhost:4321/design-lab/workstation-projects`
- **Example project record**: `http://localhost:4321/design-lab/workstation-project/ipt-infrastructure-perception-tracking-and-event-analytics`
- **Project Experience v2 comparison index**: `http://localhost:4321/design-lab/workstation-project-experiences`
- **Example Project Experience v2**: `http://localhost:4321/design-lab/workstation-project-experience/ipt-infrastructure-perception-tracking-and-event-analytics`
- Variant comparison index: `http://localhost:4321/design-lab/retro-variants`
- Writing index (live Journal): `http://localhost:4321/blog`
- Admin (needs `npm run admin` or `admin:server`): `http://localhost:4322`

Commands: `npm install` · `npm run dev` · `npm run preview` (or
`npx astro preview --port 4323` beside dev) · `npm run admin` ·
`npm test` · `npm run test:browser` · `npm run build`.

Return to the parent branch safely (only with a clean tree):

```bash
git status --short   # must show only known untracked audit/artifact files
git checkout revamp/retro-workstation-site-v1
```

## 21. Open decisions (user's, not the agent's)

- Whether the approved Work-index prototype should later replace `/projects`.
- Demo sanitization and privacy remediation must be completed before deployment.
- Whether a reading chapter/note field should be added to the site config
  schema (and admin form).
- Whether the older variants/design-lab routes get deleted later.
- Whether the experiment branches get merged (and which one).
- Whether the deferred content cleanup (`docs/JOURNAL_CONTENT_CLEANUP.md`)
  proceeds.
- Whether the Research OS importer gets built.

## 22. Final handoff summary

- Branch: `revamp/workstation-project-pages-live-v1`; accepted lightbox
  checkpoint `e1ff51d`; live project-page implementation `ef428ba`; live
  Project Registry implementation `d7a4645`.
- **Research Workstation Index Plus** renders at `/` through
  `src/components/home/WorkstationHome.astro`. Its noindexed design-lab
  wrapper and all older variants remain available.
- The shared Project Registry renders at indexed live `/projects` and at the
  retained noindexed, sitemap-excluded `/design-lab/workstation-work-index`.
  Ten noindexed project-record routes exist below
  `/design-lab/workstation-project/`, with a comparison index at
  `/design-lab/workstation-projects`. All use the real project collection and
  shared deterministic W-ID logic.
- All ten live `/projects/[slug]` routes and ten noindexed Project Experience
  v2 routes share the accepted `ProjectExperience.astro` presentation and
  `ProjectExperienceMedia.astro` gallery/video implementation. The prototype
  routes remain below
  `/design-lab/workstation-project-experience/`, with their private comparison
  index at `/design-lab/workstation-project-experiences`. The v1 record routes
  remain untouched for comparison.
- Most important safety rule: **never push, deploy, merge, reset, or clean
  without explicit instruction** — pushing `main` deploys the live site.
- Rail animation task: completed and validated (§ 17–18).
- Kinetic title scope rail, faster project slideshows, the `/demos`
  navigation item, and promotion to `/` are completed and validated locally.
- First command: `git status --short && git branch --show-current`.
- Read first: `AGENTS.md`, then this file, then `CLAUDE.md`.

## 23. Workstation Work-index prototype (2026-07-17)

- Central concept: a compact two-pane **Project Registry**, with grouped
  technical records on the left and a sticky selected-project preview on the
  right. Narrow layouts remove the detached preview and keep all records
  self-contained; no project is hidden.
- Source: `src/components/work/ProjectRegistry.astro`, rendered by the thin
  noindex route `src/pages/design-lab/workstation-work-index.astro`.
- Data: `getCollection("projects")`; status grouping uses only real enum
  values. W-IDs are derived from deterministic status/order/year/title sort.
  No featured/archive inference or duplicate catalogue exists.
- Corrective visual pass: the previous refinement was rejected because its
  component-local `data-theme="dark"` and dark color-scheme media overrides
  could make the prototype a graphite application even while the approved
  homepage stayed light. Those overrides are gone. The prototype and homepage
  now inherit the same focused Workstation surface instead of maintaining
  separate theme rules: `#c9ced4` canvas, `#eef0f2` panels/navigation,
  `#2b2e33` title bar, `#23262b` ink, `#4c5158` muted text, `#969ca6`
  borders, `#1c3f8f` links, and `#2b6f6a` structural teal. No component-local
  color-scheme media query or localStorage interpretation remains.
- Media: real `images` arrays only. Every image-backed row has a 128×85px
  contained desktop thumbnail. Single-image rows stay static. Multi-image row
  thumbnails use independent 3600ms holds, 500ms opacity fades, deterministic
  450ms record staggers, deferred later-slide sources, and pause only during
  active hover/focus, hidden documents, or reduced motion. Selection itself
  no longer freezes the row slideshow. The inspection pane retains its
  independent 3600ms hold / 550ms fade lifecycle.
- Shared Workstation presentation now lives in the focused
  `src/styles/workstation.css`, `WorkstationHeader.astro`, and
  `WorkstationTag.astro` primitives. The production homepage and Work
  prototype use the same shell width, title bar, directory navigation, panel
  surfaces, panel-label rhythm, links, type roles, and tag foundation. The
  homepage's normalized semantic DOM and measured geometry match the saved
  pre-extraction baseline. Homepage-only content and behavior remain in
  `WorkstationHome.astro`.
- The rejected project-specific calibration, camera, spatial, vision, and
  general placeholder illustrations were removed. Every no-image record now
  uses the same `PixelNoVisual.astro` fallback in the registry, inspection
  pane, and mobile layout. It contains 20 fixed square pixels, the visible
  label `no visual`, and the accessible description "No project image is
  currently available." It does not derive graphics from project metadata and
  contains no SVG, canvas, random values, metrics, or fake evidence.
- The generic fallback uses a deterministic CSS-only 2.4s stepped opacity
  pattern and a 2.6s restrained scan line. It is decorative, layout-stable,
  hidden from assistive technology below the accurately named image wrapper,
  and static under reduced motion or without JavaScript.
- The sticky right side is now a compact visual inspection pane: one status
  strip, one media or fallback canvas, and one concise caption strip with title,
  clamped description, compact tags, and factual actions. The former repeated
  year/image-count metadata block and error-like empty canvas are removed.
- Tags now use the shared `WorkstationTag.astro` component. Homepage focus
  tags preserve their approved appearance, while registry, preview, and mobile
  project tags use visibly filled deterministic indigo, cyan, amber, teal,
  rust, blue, and warm-neutral tints with coordinated foregrounds and borders.
  Preview topics such as Computer Vision and C++ are separate tag elements,
  not a plain-text sentence. Rows retain
  one-pixel technical-record separators and square panel geometry. Hover/focus
  uses only a 1px lift and quiet surface shift; the resting selected state has
  a deeper light-grey surface and amber left rule.
- Progressive enhancement: all ten records and real actions are server
  rendered. Without JavaScript, the first record preview remains complete and
  static. At 760px and below, the preview is intentionally removed from layout
  while every record retains its title, description, metadata, and links.
- Measured corrected document heights: 1933px desktop and 2665px mobile
  (1440×900 and 390×844 contexts), with zero page-level horizontal overflow.
  The live `/projects` route was not changed.
- Validation: production build (54 static pages), Journal tests, existing
  browser tests, and focused prototype browser tests all pass. The latter
  covers ordering/counts, local links, semantics, shared homepage shell
  geometry, hover/focus selection, generic pixel fallback behavior, lazy
  3600/500 row timing, deterministic staggering,
  hover/focus/visibility pause, reduced motion, no-JS, responsive overflow,
  visibly distinct and contrast-safe tag fills, homepage smoke, and live
  project-route smoke. Initial loading requested seven real first frames, kept
  ten later frames source-deferred, and fetched one later frame after 4s.
- Captures: `artifacts/workstation-work-index/simple-placeholder-refinement/`
  (intentionally untracked), including same-context homepage parity, shared
  header rhythm, filled tags, generic placeholder states, real-image previews,
  responsive layouts, and rejected-before versus corrected-after comparisons.
- Historical stop point: the Work-index prototype was approved enough to begin
  the separate project-record prototype in §24. It still has not been promoted
  to `/projects`.
- **Deployment blocker**: Demo sanitization and privacy remediation must be
  completed before deployment. Existing demo packages were not changed.
- Nothing was pushed, deployed, merged, rebased, reset, stashed, cleaned,
  discarded, or renamed. The obsolete `ProjectPlate.astro` implementation was
  deleted as part of this requested correction and remains recoverable from
  Git history; no assets, content, audit material, or unrelated files were
  deleted.

## 24. Workstation project-record prototype (2026-07-17)

- Branch: `revamp/workstation-project-record-v1`, created from the accepted
  Work-index title-hover checkpoint `8645d75`. Implementation checkpoint:
  `c22bb94`.
- Routes: ten static, noindexed, sitemap-excluded records at
  `/design-lab/workstation-project/[slug]`, plus the noindexed comparison index
  `/design-lab/workstation-projects`. Neither route is in public navigation.
- Shared identity: the prototype reuses `WorkstationHeader.astro`,
  `WorkstationTag.astro`, `PixelNoVisual.astro`, and `workstation.css`. The
  header adds a record-only path mode without changing homepage or Registry
  output.
- W-ID consistency: `src/lib/workstation-projects.ts` now owns the existing
  status/order/year/title sort, record numbering, deterministic tag tones, and
  repository recognition. Project Registry consumes the same helper, so its
  existing W-01 through W-10 identifiers remain unchanged.
- Page concept: each route is a compact Project Record with a record path,
  factual manifest, manual visual-evidence workspace, facts and actions rail,
  authored Project Notes when a body exists, optional real related writing,
  deterministic previous/next navigation, and a compact footer.
- Manifest: title, status, year, description, colored tags, live record link,
  real project links, demo link when `demoPath` exists, and video link when
  `demoVideo` exists. No role, result, metric, architecture, or evaluation is
  inferred from unstructured content.
- Media workspace: real `images` arrays only. Multi-image projects use manual
  numbered thumbnails and previous/next controls with no autoplay. One-image
  projects have no inert controls. No-image projects use the shared generic
  pixel fallback. The 94 by 94 Hide image remains at its natural rendered size
  rather than being enlarged into a hero.
- Progressive enhancement: without JavaScript the first image and a normal
  link to every image remain available. Reduced motion has no autoplay or
  essential transition. Manual selection uses a short opacity response only.
- Lightbox: prototype-scoped native dialog semantics, accessible name, modal
  background isolation, explicit close/previous/next controls, keyboard arrow
  support, focus trapping, Escape close, and focus restoration. The live
  project lightbox was not changed.
- Notes: bodies render verbatim beneath `PROJECT NOTES`. Empty bodies omit the
  panel completely, so SfM and YOLO remain honest summary records instead of
  displaying an error or fabricated case-study structure.
- Related writing: the same exact `relatedProject` matching used by live pages
  is retained. Because there are currently no matches, the panel is omitted on
  all ten records.
- Content diagnostic: `docs/PROJECT_CONTENT_GAPS.md` records the real body
  lengths, structured evidence, missing high-value authoring, and recommended
  user-written additions without modifying project content.
- Validation: production build generated 65 static pages. Focused browser tests
  cover all ten routes, W-ID parity, real metadata and image counts, manual
  media controls, no autoplay, single/no/tiny-image states, no-JS, reduced
  motion, dialog focus behavior, previous/next links, mobile overflow, and live
  route separation. Existing Work-index tests, Journal tests, and math-theme
  browser tests pass.
- Captures: `artifacts/workstation-project-record/` remains intentionally
  untracked. It includes IPT, LiftDepth, TUMTraf, SceneSense, Zhang, Hide,
  lightbox, keyboard, reduced-motion, no-JS, responsive, and live-versus-
  prototype views.
- Live `/projects`, `/projects/[slug]`, project Markdown, article Markdown,
  images, demo bundles, homepage, Journal, admin, Research OS, and
  `~/.research-os` were not changed. Demo sanitization remains a deployment
  blocker. Nothing was pushed or deployed.

## 25. Workstation Project Experience v2 (2026-07-17)

- Branch: `revamp/workstation-project-experience-v2`, created directly from
  the preserved rejected Project Record branch at `f01bda7`. Implementation
  checkpoint: `0a28a03`.
- The first Project Record concept was rejected because its manual-only media
  workspace and permanent facts/actions rail made the project experience feel
  like a constrained technical document. Its routes remain untouched at
  `/design-lab/workstation-project/[slug]` for comparison.
- Corrected principle: **retro Workstation frame plus modern media
  experience**. Ten new static prototypes render at
  `/design-lab/workstation-project-experience/[slug]`, with the private
  noindexed index `/design-lab/workstation-project-experiences`.
- The implementation reuses `WorkstationHeader`, `WorkstationTag`,
  `PixelNoVisual`, `workstation.css`, and the deterministic W-ID/project
  helper. It does not alter the homepage, Project Registry presentation, or
  live project routes.
- Main-branch interaction reference: commit `a70f20c` and
  `main:src/pages/projects/[slug].astro`. The original page supplies the useful
  editorial header, paired video/gallery preview cards, deferred YouTube
  iframe, and overlay concepts. V2 adds automatic gallery discovery and fixes
  the original overlay accessibility defects.
- Header: Back to Work, quiet W-ID/status/year metadata, strong project title,
  one factual summary, shared colored tags, and only real demo/repository
  actions. There is no Record Facts or Record Actions sidebar and no repeated
  availability table.
- Media layout adapts to actual content. Video plus images produces a balanced
  two-card grid. Image-only records use one dominant gallery. No-media records
  use a moderate shared PixelNoVisual frame. The 94 by 94 Hide image remains at
  its native rendered size. Mixed technical plots and diagrams use contained
  framing rather than destructive crops.
- Image-backed gallery cards crossfade automatically with a 4.2 second hold
  and 600ms opacity fade. Autoplay pauses on hover, focus, and hidden tabs;
  reduced motion keeps the first frame static. The next image source is added
  at 3.6 seconds, shortly before transition, while remaining slides stay
  source-deferred.
- Gallery inspection uses a native modal dialog with an accessible name,
  initial focus, focus trap, ArrowLeft/ArrowRight navigation, counter, named
  controls, Escape close, full-size image link, background isolation, and
  focus restoration. Without JavaScript, the first visual and a normal link
  to every image remain available.
- Video cards retain a normal YouTube fallback link. The privacy-enhanced
  iframe has a factual title and receives no `src` until activation. The modal
  supports initial focus, focus trapping, Escape, and focus restoration, and
  clears the iframe synchronously on close.
- Existing Markdown renders after media in an open editorial reading flow,
  not a boxed record panel. Empty bodies omit the section. Exact
  `relatedProject` matches remain the only related-writing source, and empty
  results remain omitted.
- Validation: 76 static pages build successfully. The focused v2 browser suite
  passes 8 tests across all ten routes, adaptive media states, autoplay and
  pause lifecycles, reduced motion, no JavaScript, gallery/video dialogs,
  sparse and tiny media, responsive overflow, and live-route separation.
  Existing Work-index tests pass 16, v1 Project Record tests pass 8, Journal
  tests pass 32, and existing math browser tests pass 7. `dist/CNAME` remains,
  design-lab routes are sitemap-excluded, and admin remains absent from dist.
- Performance sample on LiftDepth: two initial image requests (video poster
  and first gallery frame), five source-deferred gallery frames, one next-frame
  request shortly before the first transition, zero initial video iframe URL,
  and zero page-level overflow at 1440px.
- Captures are under
  `artifacts/workstation-project-experience-v2/` and remain intentionally
  untracked. They include IPT, LiftDepth, TUMTraf, SceneSense, Zhang, Hide,
  gallery/video dialogs, slideshow frames, mobile/responsive states, reduced
  motion, no JavaScript, and live/v1/v2 comparisons.
- `docs/PROJECT_CONTENT_GAPS.md` required no factual correction. Project and
  article content, project media, demos, admin, Research OS, and
  `~/.research-os` were not modified. Demo sanitization remains a deployment
  blocker. Nothing was pushed, deployed, merged, rebased, reset, stashed, or
  cleaned.

## 26. Project Experience v2 gallery lightbox refinement (2026-07-17)

- The V2 project media layout is accepted as the current design-lab direction.
  It remains experimental and has not been promoted to live project routes.
- The first V2 gallery dialog was rejected because the reset native-dialog
  margin and fixed positioning left it at the viewport origin, while its
  Workstation title bar, square controls, and reserved navigation columns made
  it read as a heavy retro application window.
- Gallery inspection now uses a centered modern lightbox over the retro
  Workstation page: a soft 12px dark media surface, restrained full-viewport
  backdrop, dominant contained image, compact floating close control,
  image-edge previous/next controls, and a small bottom title/counter/original
  strip. Galleries of three or more images gain a compact lazy thumbnail strip.
- The video/demo viewer now uses the same centered modern lightbox grammar
  instead of retaining the earlier retro utility-window modal. Its real iframe
  remains source-deferred until activation, and the compact footer retains the
  normal external YouTube fallback.
- The lightbox remains a native modal dialog with a project-specific accessible
  name, focus entry and trapping, Escape and backdrop close, Arrow/Home/End
  navigation, focus restoration, current-image original link, and no automatic
  announcements. Reduced motion removes the scale transition. No JavaScript
  retains the existing first-image and full-image-link fallback.
- The project page outside the dialog, project media cards, slideshow lifecycle,
  Workstation shell, homepage, Project Registry, and live `/projects` routes
  remain unchanged. Project Experience V2 is still design-lab only.

## 27. Workstation project pages promoted live locally (2026-07-17)

- Branch: `revamp/workstation-project-pages-live-v1`, created directly from
  accepted Project Experience v2 lightbox checkpoint `e1ff51d`. Promotion
  implementation commit: `ef428ba`.
- `src/pages/projects/[slug].astro` is now a thin production wrapper around
  the same `src/components/work/ProjectExperience.astro` used by the retained
  design-lab routes. `ProjectExperienceMedia.astro` remains the single source
  for accepted media cards, slideshow lifecycle, centered Gallery lightbox,
  and centered Demo/Video lightbox. No second media implementation exists.
- The shared page accepts only a route mode. Production Back/previous/next
  links stay within `/projects`; design-lab links stay within their review
  routes. Visible structure, spacing, tags, media behavior, notes, responsive
  layout, reduced motion, and no-JavaScript rendering are otherwise identical.
- All ten live project slugs are unchanged and now render the shared accepted
  Workstation frame plus modern media experience. Live `/projects` remains
  byte-unchanged and still uses its previous visual system. Rejected v1 and
  accepted v2 design-lab comparison routes remain noindexed and excluded from
  the sitemap.
- Production pages are indexed, included in the sitemap, canonical to
  `https://hitesh.one/projects/<slug>/`, and use real project descriptions and
  first images for Open Graph/Twitter metadata. No-image records omit social
  images and use the honest summary-card fallback. Production HTML contains no
  design-lab, localhost, private filesystem, or Research OS paths.
- Browser validation covers all ten live and all ten v2 routes, shared DOM and
  measured geometry parity, Gallery and Video dialog semantics and visual
  family, slideshow pause, keyboard navigation, focus trapping/restoration,
  sparse/empty/long/tiny media states, reduced motion, no JavaScript, metadata,
  sitemap behavior, and 390px overflow. The scripted 30-step live-route manual
  acceptance workflow passes.
- Performance remains equivalent to the accepted prototype. LiftDepth requests
  two initial images, retains five source-deferred gallery frames, requests one
  next frame before the first transition, and makes no video-frame request
  before activation. Explicit media sizing yields no page-level overflow.
- Validation captures are intentionally untracked under
  `artifacts/workstation-project-pages-live/`, including IPT desktop/mobile,
  both live lightboxes, LiftDepth thumbnails, TUMTraf, SceneSense, Zhang, SfM,
  Hide, reduced-motion/no-JS states, and live-versus-design-lab comparisons.
- Homepage, Project Registry prototype, Journal, demos, admin, project and
  article content, project assets, Research OS, and `~/.research-os` were not
  changed. Demo sanitization and privacy remediation remain required before
  deployment. Nothing has been pushed or deployed.

## 28. Workstation Project Registry promoted live locally (2026-07-17)

- Branch: `revamp/workstation-project-pages-live-v1`; implementation commit:
  `d7a4645`, created from starting checkpoint `ea76cc0`.
- `src/pages/projects/index.astro` is now a thin indexed production wrapper
  around the same `src/components/work/ProjectRegistry.astro` used by the
  retained design-lab route. There is no duplicate Registry implementation.
- Live `/projects` retains the approved light Workstation palette, grouped
  Active and Completed records, real thumbnail slideshows, colored tags,
  generic no-visual fallback, selected-project preview, keyboard selection,
  mobile records, reduced-motion behavior, and no-JavaScript fallback.
- Production metadata is canonical to `https://hitesh.one/projects/`, the
  route is included in the sitemap, and its rendered HTML contains no
  design-lab paths. The comparison route remains noindexed and excluded from
  the sitemap.
- All ten live project pages were opened and captured at 1440 by 900 and 390
  by 844. Rendered states cover three no-media records, three single-image
  records, and four gallery-plus-video/demo records. Shared conditional media
  logic is asserted by `data-media-mode`; there is no slug-specific or
  IPT-specific presentation branch.
- Visual inspection confirmed: SfM and YOLO omit empty Project Notes; Zhang,
  SfM, and YOLO use PixelNoVisual without empty media cards; Hide remains at
  its 94px natural width; SceneSense retains its long notes; LiftDepth retains
  six-image thumbnails; IPT, LiftDepth, TUMTraf, and SceneSense retain their
  real gallery/video states. No shared project-page style correction was
  required after the complete sweep.
- Captures are intentionally untracked under
  `artifacts/workstation-work-and-projects-live/`, including both ten-project
  contact sheets, live Work desktop/mobile, Registry preview states, accepted
  lightboxes, sparse/long/tiny states, and every desktop/mobile first viewport.
- Production build generates 76 static pages. Journal, math, Work Registry,
  Project Experience v1/v2, and live-project browser suites pass. Static scans
  confirm CNAME preservation, sitemap/indexing behavior, no admin output, and
  no localhost, Research OS, or design-lab path leakage in live Work HTML.
- Project and article Markdown, project assets, demos, admin data, homepage,
  Journal, Research OS, and `~/.research-os` were not changed. Existing demo
  sanitization and privacy remediation remain deployment blockers. Nothing was
  pushed, deployed, merged, rebased, reset, stashed, or cleaned.

## 29. Workstation Demo Lab and live viewers (2026-07-17)

- Branch: `revamp/workstation-demos-live-v1`, created from accepted live-site
  checkpoint `dbba13c` on `revamp/workstation-project-pages-live-v1`. This is a
  local implementation only. Nothing has been pushed or deployed.
- Live `/demos` now renders a content-derived Demo Lab through
  `src/components/demos/DemoLab.astro`. It uses the shared Workstation header,
  navigation, tokens, and colored tags, with three substantial horizontal
  modules sourced from the real project collection. Real previews use a
  3.6-second hold, 550ms opacity crossfade, deterministic stagger, deferred
  later sources, hover/focus/hidden-tab pause, reduced-motion first frame, and
  a useful no-JavaScript first frame.
- All three existing `/demo/<slug>` routes render the shared
  `src/components/demos/DemoViewer.astro`: a compact Workstation page frame
  around an isolated modern viewer stage. The stage provides reload, a real
  Fullscreen API control with new-tab fallback, direct new-tab access, loading
  timeout/error recovery, related-project context, descriptive iframe titles,
  and no-JavaScript direct access.
- Responsive strategy is wrapper-first and does not scale pointer coordinates.
  LiftDepth and TUMTraf use their existing responsive bundles. IPT received a
  minimal viewport and narrow-layout containment correction because its
  original fixed two-column surface exceeded the mobile iframe. All three
  iframe documents now fit a 390px viewport without horizontal overflow.
- Public demo sanitization removed two served local-settings files. Ten
  duplicated source-machine path values in the TUMTraf bundle were reduced to
  safe filenames; they were development metadata, not runtime lookup paths.
  Final scans of public demo bundles and `dist` find no source-machine,
  local-settings, localhost, Research OS, or user-research paths.
- All three demos were exercised at desktop and mobile sizes with reload,
  direct new-tab access, related-project navigation, responsive iframe
  containment, reduced motion, no JavaScript, and console monitoring. Headless
  Chromium does not grant fullscreen, so the standards-based API path is
  present and its required new-tab fallback is the automated acceptance path.
- Production build remains static at 76 pages; `/demos` and all three demo
  routes are indexed, canonical, and sitemap-included. `dist/CNAME` remains and
  admin remains absent. Captures are intentionally untracked under
  `artifacts/workstation-demos-live/`.
- Homepage, Work, project pages, Journal, Research, About, admin, project and
  article content, project assets, Research OS, and `~/.research-os` were not
  changed. The next task is intentionally undecided pending user review.

## 30. Demo index card-gallery correction (2026-07-17)

- Branch remains `revamp/workstation-demos-live-v1`; accepted viewer and
  sanitization checkpoint is `9f9167d`.
- The first live Demo Lab index treatment was rejected because its three wide
  horizontal modules repeated project descriptions, metadata, and actions and
  consumed excessive page height. Live `/demos` now uses a compact three-card
  visual gallery inside the unchanged Workstation shell.
- At 1440px the three equal cards are approximately 339px wide and 394px tall,
  with a 20px gap. The compact introduction is 128px tall, and the entire page
  including footer fits within the 900px viewport. The grid becomes two
  columns at tablet width and one column on mobile.
- Each card contains only real project media, one centered launch overlay, a
  compact title, three shared colored tags plus a derived remainder count, and
  one project link. Full descriptions, record IDs, repository actions, and
  duplicate launch actions are absent.
- Multi-image cards retain the 3.6-second hold, 550ms opacity crossfade, and
  deterministic 0/900/1800ms start offsets. Small manual dot controls were
  added; autoplay pauses for pointer hover, focus within the card, hidden tabs,
  and reduced motion. Without JavaScript the dots are absent, each first image
  and both normal links remain available, and no iframe is embedded.
- `DemoViewer.astro`, the dynamic viewer route, all three demo bundles, their
  responsive corrections, and privacy sanitization remain byte-identical to
  `9f9167d`. Final served-output privacy scans remain clean.
- Validation captures are intentionally untracked under
  `artifacts/workstation-demos-live/card-gallery-refinement/`. Nothing was
  pushed or deployed.

## 31. Workstation Journal live locally (2026-07-17)

- Branch: `revamp/workstation-journal-live-v1`, created from accepted Demo-card
  checkpoint `7b37632`. Journal implementation commit: `d545bcf`. This work is
  local only. Nothing has been pushed or deployed.
- Live `/blog` now renders `JournalIndex.astro` inside the shared Workstation
  header, navigation, tokens, tags, and compact footer. It derives one feature
  from `featured: true` or the newest non-draft entry, then renders four recent
  rows and the complete remaining archive. All twelve production article URLs
  remain unchanged.
- All live `/blog/[slug]` routes continue through the existing shared
  `JournalArticle.astro` and Markdown processing pipeline. The new composition
  uses the Workstation site frame around a warm, unboxed editorial reading
  surface with the existing sticky desktop TOC and server-rendered mobile TOC.
- Existing hero modes, figures, missing-figure states, galleries, KaTeX,
  citations and References, locators, footnotes and backreferences, semantic
  blocks, Shiki code and copy controls, table containment, heading IDs,
  related material, adjacent navigation, SEO, RSS, and sitemap behavior remain
  supported. No article body, frontmatter, image, schema, bibliography, or
  Journal-library code was changed.
- All twelve live articles were opened at 1440 by 900 and 390 by 844. The
  validation set includes the 38-code-block Backpropagation article, the
  camera-calibration review with KaTeX and eleven honest missing-figure states,
  the fifteen-entry LiDAR TOC, the CRC mobile overflow case, short articles
  whose TOC self-removes, and every remaining route. Both twelve-article
  contact sheets are under `artifacts/workstation-journal-live/`.
- Real articles currently use `heroMode: none`; contained and diffused hero
  modes, citations, footnotes, tables, and semantic blocks were checked through
  existing design-lab fixtures without modifying content. No real article
  currently contains authored citations, footnotes, or tables.
- Journal pipeline tests, live Journal browser tests, existing browser/math
  tests, Homepage, Work, Project Experience, and Demo regressions pass. The
  production build emits 76 static pages. RSS contains all twelve non-draft
  items, all twelve articles and `/blog/` are indexed and sitemap-included,
  CNAME is preserved, and admin/private/local paths are absent from `dist`.
- The admin schema and unknown-frontmatter round trip remain covered by the
  unchanged test suite. `docs/JOURNAL_CONTENT_CONTRACT.md` remains unchanged,
  so future Research OS exports retain the existing Markdown, assets, math,
  citation, bibliography, footnote, and semantic-block contract.
- Deferred content issues remain exactly as documented in
  `docs/JOURNAL_CONTENT_CLEANUP.md`: filename/date mismatches, unavailable or
  external figures, weak alt text, default type assignments, missing authored
  hero choices, and legacy equation-image dependencies. They were not changed
  as part of presentation work.

## 32. Simple homepage review (2026-12-21)

The separate mywebsite checkout is based on revamp/workstation-journal-live-v1
at 8337cff. Its local / route now presents a short biography, contact links,
three selected projects with demos and source links, and recent writing.
The prior homepage remains at /design-lab/retro-workstation-plus/. Other routes
retain their existing interfaces. The local clone's origin is the original
checkout. Nothing has been pushed or deployed.

The static build, 32 pipeline tests and 7 math browser tests passed. Checked
homepage rendering at 320, 390 and 1200 pixels without JavaScript and verified
local link responses. Personal copy and project selection await owner review.

## 33. Homepage robot visitors (2026-12-21)

Local work on revamp/workstation-journal-live-v1, based on 8337cff.
The / route includes RobotVisitors.astro and the canvas drawing and motion
modules under src/components/home/robots/. The scout follows a firefly on
the left. On the right a gardener scans a wilted flower and its watering
can, thinks of a water drop, then picks up the can and waters the plant.
The flower blooms and the robot walks to the next pot. Both themes use
cream faceplates with dark eyes. On narrow or short screens the garden
alone appears in a strip below the contact links. Keep the desktop stages outside the shared --reading-width.
No project media or public routes changed.

The pause button remembers a pause in local storage. Reduced motion starts
with a still frame. The animation stops when hidden or offscreen, and the
decoration is omitted without JavaScript. Check the production preview using
`node --test tests/home-robots.browser.test.mjs` with Playwright available
to Node. HOME_TEST_BASE overrides http://127.0.0.1:4321. The build, existing
pipeline and math tests, and visitor checks passed locally. The homepage
remains unpublished and awaits owner review.

## 34. Public portfolio pages (2026-12-21)

Local work on `revamp/workstation-journal-live-v1` at base `8337cff`.
The owner approved the homepage and asked to extend its design to the rest
of the public site. The changes below are in the local working tree for review.
Nothing was committed, pushed, or deployed.

- `src/layouts/Portfolio.astro` wraps the public pages other than the homepage.
  Both use `src/styles/portfolio.css`, the binary theme control, the same Inter
  type, and a 43rem reading column. Dark is the initial theme. The explicit
  light or dark choice is remembered across pages. Browsing pages include
  the robot visitors, with pause and reduced motion. Individual articles,
  projects and viewers keep their margins free for reading and interaction.
- Projects and demos share the homepage's project summaries and artwork.
  Preview changes are deliberate. Project galleries use thumbnails, the
  existing keyboard-operated dialog and direct image links without JavaScript.
  The demo frame uses a wider stage. Its controls inherit the palette from
  the viewer. The standalone demo bundles in `public/` are unchanged.
- Writing groups published posts by year. The existing Markdown, math,
  citation, figure and code pipeline remains in use. The article contents
  list sits in the desktop margin and folds into the page on smaller screens.
  Matched research topics now handle capitalization differences between
  projects and posts. `Papers.astro` shares the two confirmed publication
  statuses with the homepage.
- About, Bookmarks, Videos and the 404 page use the same layout. The 16
  bookmark entries now have URL fields. The general Docker entry links to
  the official ROS image. The project collection supplies four published
  video links and the page also accepts future standalone video entries.
  Astro still reports the absent standalone videos collection on build.
- The design lab retains its comparison layouts. `npm run test:browser`
  now includes home, math and the three public page suites. The historical
  `workstation-*-live` filenames are kept for existing test commands.

The static build produced 34 public HTML pages including the error page
and 42 noindexed lab pages. RSS and sitemap output matched the prior build.
Verified that the built site retains CNAME and excludes the admin. Git
showed no changes to article or project source files, the site biography,
or public demo assets. The known legacy article content issues remain
tracked separately in JOURNAL_CONTENT_CLEANUP.md.

Local checks passed for 32 pipeline tests, 30 browser tests, Astro type
checking and the three lab suites. Also checked all public pages in
Chromium and Firefox, with a JavaScript-disabled Chromium pass and an
automated axe scan of the page layouts in both themes. Reviewed local
screenshots, gallery controls, keyboard navigation, code copying and the
three live demo interactions including fullscreen. The homepage matched
the earlier reduced-motion screenshots at 390px and 1280px in both themes.
Owner review of the new pages is pending.
