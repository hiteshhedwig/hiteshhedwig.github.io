# hitesh.one — Portfolio Context Document

Durable reference for engineers/AI agents working on this repo. Written from direct inspection of the codebase (not the deployed site, not assumptions from the README) on 2026-07-13, at commit `179814b` on `main`. Treat anything time-sensitive (asset sizes, post counts) as a snapshot; re-verify before relying on exact numbers.

No code was modified to produce this document. `npm run build` was executed as a read-only verification step (see §21).

---

## 1. Repository identity

| | |
|---|---|
| Local path | `/home/hedwig/heetez/cool_stuff/portfolio/hitesh.one` |
| Git remote | `pages` → `git@github.com:hiteshhedwig/hiteshhedwig.github.io.git` (fetch+push) |
| Current branch | `main` |
| Working tree | clean at time of inspection |
| Package manager | npm (`package-lock.json` present, no yarn/pnpm lockfile) |
| Framework | Astro **v6.1.7** (`^6.1.7`), styled with Tailwind CSS **v4.2.2** via `@tailwindcss/vite` (no `tailwind.config.js`, no PostCSS config — Tailwind v4's CSS-native `@theme` block lives in `src/styles/global.css`) |
| Node requirement | `engines.node: ">=22.12.0"` in `package.json`; local Node is v22.15.0 |
| Commands | `npm run dev` → `astro dev` (:4321) · `npm run build` → `astro build` → `./dist` · `npm run preview` → `astro preview` · `npm run astro` → raw Astro CLI · `npm run admin:server` → `node admin/server.js` (:4322) · `npm run admin` → `concurrently` runs dev server + admin server together |
| Format/lint/test | **None configured.** No ESLint, Prettier, Vitest, Playwright, or test script in `package.json`. A tracked `test-results/.last-run.json` exists with no corresponding test framework anywhere in the repo — looks like an accidental commit from a prior local tool run (see §18). |
| Build output | `./dist` (gitignored) |
| Custom domain | `public/CNAME` contains `hitesh.one`; Astro copies it verbatim to `dist/CNAME` as part of the static `public/` passthrough. GitHub Pages reads this file from the deployed artifact to serve the apex domain. `astro.config.mjs` also sets `site: 'https://hitesh.one'`, which populates `Astro.site` (currently unused by any page — see §16). |

---

## 2. Deployment and hosting

**Pipeline**: `.github/workflows/deploy.yml`, two jobs:
1. `build` — checks out the repo, runs `withastro/action@v6` (installs deps, runs `astro build`, uploads `dist/` as a Pages artifact).
2. `deploy` — runs `actions/deploy-pages@v5` against the `github-pages` environment.

Trigger: push to `main`, or manual `workflow_dispatch`. `concurrency: {group: pages, cancel-in-progress: false}`. Permissions (`contents: read`, `pages: write`, `id-token: write`) indicate the modern OIDC-based Pages deployment, not the legacy `gh-pages` branch approach.

**Base URL / site config**: `astro.config.mjs` sets `site: 'https://hitesh.one'` and no `base`. Because this repo is a GitHub **user site** (`hiteshhedwig.github.io` naming convention) it serves from the domain root regardless of the CNAME; the CNAME simply remaps that root to the custom domain.

**Rendering mode**: **fully static.** Confirmed by the build log: `[build] output: "static"`, `[build] mode: "static"`. No adapter (`@astrojs/node`, `@astrojs/vercel`, etc.) is installed — every route is prerendered to plain HTML at build time. This is required for GitHub Pages, which has no server runtime.

**Capability checklist** (verified against the actual repo, not GH Pages' theoretical limits):

| Capability | Status | Notes |
|---|---|---|
| Interactive client-side components | Partial | Only hand-written vanilla `<script>` blocks. No React/Vue/Svelte/Preact integration installed — Astro "islands" from other frameworks aren't available without adding one. |
| MDX | **Not installed** | No `@astrojs/mdx`; content loader globs `**/*.md` only. |
| Page transitions | **Not used** | Astro 6 ships `<ViewTransitions />`/`transition:*`; not referenced anywhere. |
| Search | **Not implemented** | No Pagefind/Algolia/Fuse.js, no client index. |
| Image galleries | Implemented manually | Hand-built lightbox in `projects/[slug].astro`, not a library. |
| Syntax highlighting | **Yes, automatic** | `shiki`/`@shikijs` present via Astro's built-in markdown pipeline; default theme, no `shikiConfig` customization. |
| Equations | **Not supported** | No KaTeX/remark-math. One legacy post renders equations as `<img>` tags from a third-party `sciweavers.org` image-rendering API (fragile external dependency). |
| Embedded videos | YouTube only | Project `demoVideo` (modal iframe) and `videos` collection `youtubeId` (thumbnail linking out). No local `<video>` playback anywhere. |
| Client-side filtering | **Not implemented** | No tag-filter UI on `/projects`, `/blog`, or `/bookmarks`, despite a full tag taxonomy existing in frontmatter. |
| Local static assets | **Yes, extensively** | `public/images`, `public/demos`, `public/demo-assets` — core to how the site already works. |

**All of the above gaps are implementation choices, not GitHub Pages limitations.** GH Pages happily serves MDX-rendered HTML, KaTeX output, Pagefind indexes, or framework islands — they just haven't been added. The one real GH Pages constraint (no server-side execution) isn't something any current or obviously-desired feature needs; the admin studio (which *does* need a server) is explicitly local-only and never deployed.

---

## 3. Repository structure

```
astro.config.mjs        # site URL, @tailwindcss/vite plugin — the entire Astro config
tsconfig.json            # extends astro/tsconfigs/strict
package.json             # scripts + the 6 total dependencies (2 prod, 4 dev)
README.md                # user-facing authoring guide (markdown-first, admin studio as the "preferred path")
CLAUDE.md                # instructions for Claude Code — repo layout, gotchas, conventions

.github/
  workflows/
    deploy.yml            # GitHub Pages build+deploy workflow (see §2)

admin/                    # local-only content studio — NOT deployed, dev-only
  server.js               # Express API (:4322): list/read/write/archive/restore/hard-delete
                           #   entries, image upload, demo-folder import + cwebp optimize,
                           #   git status/commit/push helpers
  public/
    index.html             # single-page dashboard shell
    app.js                 # ~1500 lines — SCHEMAS/SITE_SCHEMAS (mirrors content.config.ts by
                           #   hand), EasyMDE editor wiring, autosave/draft logic
    styles.css              # mirrors src/styles/global.css theme tokens

scripts/
  optimize-demo-images.js # standalone CLI companion to admin's cwebp-based image optimizer

src/
  content.config.ts        # zod schemas for all 5 content collections — the schema source of truth
  content/
    blog/                   # YYYY-MM-DD-slug.md — longform posts (12 files at inspection time)
    projects/               # slug.md — project pages, filename = URL slug (10 files)
    videos/                 # YYYY-MM-DD-slug.md — currently EMPTY (0 files, see §18)
    bookmarks/               # category.md — link categories with items[] (4 files)
    site/                   # about.md + config.md — bio/facts and sidebar/socials/status
    _archive/                # soft-deleted entries, outside every collection's glob base —
                             #   Astro never sees this directory. Mirrors blog/projects/
                             #   bookmarks/videos subfolders; currently holds 5 archived
                             #   video entries (all of the site's only video content).
  layouts/
    Base.astro               # THE ONLY layout file — html/head/fonts/global.css, <body><slot/>
  components/
    Nav.astro                 # sticky top nav, 7 hardcoded links + active-route highlighting
    Footer.astro               # socials + footerQuote from site/config.md
    Sidebar.astro               # status/reading-progress/quicklinks widgets (homepage only)
    CVWidgets.astro              # decorative hero SVG/JS animations (epipolar, RANSAC, etc.)
  pages/
    index.astro                # homepage
    about.astro                 # bio page
    bookmarks.astro              # single bookmarks page
    videos.astro                  # video listing (currently empty)
    blog/
      index.astro                 # blog listing
      [slug].astro                 # article detail (dynamic, one per non-draft post)
    projects/
      index.astro                  # project listing
      [slug].astro                  # project detail (dynamic, one per project)
    demos/
      index.astro                   # demo gallery (projects with demoPath set)
    demo/
      [slug].astro                   # chromeless iframe viewer for a demo (NOT wrapped in Base/Nav/Footer)
  styles/
    global.css                      # @theme tokens (colors/fonts), base styles, .fade-up utility —
                                    #   THE central design-token file, though most components still
                                    #   inline their own Tailwind utility strings rather than using it

public/                    # served as-is at the domain root; ~92MB total at inspection time
  CNAME                     # "hitesh.one" — copied to dist/ verbatim
  favicon.svg, favicon.ico
  images/
    blog/                    # ~7.0MB
    projects/                # ~4.0MB
  demos/
    ipt-infrastructure-perception-tracking-and-event-analytics/   # ~29MB, self-contained static web app
  demo-assets/
    tumtraf-v2x-infrastructure-3d-visualizer/                     # ~5.6MB
    liftdepth-risk-road-aware-monocular-bev-occupancy-.../         # ~47MB — largest single asset tree
                                                                    #   (both dirs also contain a stray
                                                                    #   .claude/ subfolder — see §18)

test-results/
  .last-run.json            # tracked, orphaned — no test framework configured anywhere (see §18)
```

Excluded from the tree above (per instructions): `node_modules/`, `dist/`, `.astro/` cache, lockfile internals, `.vscode/`, `.claude/` settings.

---

## 4. Route map

| Route | File | Notes |
|---|---|---|
| `/` | `src/pages/index.astro` | Homepage |
| `/about` | `src/pages/about.astro` | Bio, sourced from `site/about.md` + `site/config.md` |
| `/projects` | `src/pages/projects/index.astro` | Listing, sorted by `order` |
| `/projects/[slug]` | `src/pages/projects/[slug].astro` | Dynamic, `getStaticPaths()` over the `projects` collection, one route per entry, layout = `Base`+`Nav`+`Footer` |
| `/blog` | `src/pages/blog/index.astro` | Listing, sorted by `date` desc, drafts filtered |
| `/blog/[slug]` | `src/pages/blog/[slug].astro` | Dynamic, `getStaticPaths()` over non-draft `blog` entries |
| `/demos` | `src/pages/demos/index.astro` | Gallery of projects that have `demoPath` set |
| `/demo/[slug]` | `src/pages/demo/[slug].astro` | Dynamic, one per project with `demoPath`; renders its **own standalone HTML document** (no Base/Nav/Footer) that iframes `/${demoPath}/index.html` |
| `/videos` | `src/pages/videos.astro` | Listing over the `videos` collection — **currently 0 entries**, all 5 example videos live in `src/content/_archive/videos/`. Produces a build warning (see §21) and an empty page in production. |
| `/bookmarks` | `src/pages/bookmarks.astro` | Single page, categories sorted by `order` |
| Resume | **no route exists** | Not in Nav, Footer, or `config.md`'s `quickLinks` |
| 404 | **no `src/pages/404.astro`** | GitHub Pages falls back to its own generic, unstyled 404 |

Git history shows a deliberate naming split: `/demos` (plural, gallery index) vs. `/demo/[slug]` (singular, viewer) — commit `ff31dc8 "Fix demo viewer route collision: /demos/[slug] → /demo/[slug]"`. Functional but easy to mis-type when adding new routes.

**Weak/duplicate/obsolete routes**: `/videos` currently renders with zero content while sitting at the same nav tier as `/projects`/`/blog`. No routes are structurally duplicated.

---

## 5. Rendering pipeline

**General shape** (all pages except `/demo/[slug]`):

```
content collection entry (or hardcoded markup)
  → page file in src/pages/**
    → <Base> layout (html/head, fonts, global.css)
      → <Nav /> component
      → page-specific <main> markup + Tailwind utility classes
      → <Footer /> component
  → src/styles/global.css (@theme tokens + .fade-up)
  → static HTML in dist/
```

**Homepage**: `getCollection("projects")` + `getCollection("blog")` → sorted/sliced in-page → `Base` → `Nav` → hero (+`CVWidgets`) → featured-projects grid (+`Sidebar`) → recent-writing list → hardcoded quote card → mobile `Sidebar` repeat → `Footer`. All data-fetching and tag-color logic live inline in `index.astro` itself (no page-specific sub-components beyond `CVWidgets`/`Sidebar`).

**Project detail**: `getStaticPaths()` over `projects` → `render(project)` → `Base` → `Nav` → header (title/status/tags/CTAs) → media preview cards (video thumbnail / gallery thumbnail) → `<Content />` (markdown body) wrapped in an inline prose-utility `<div>` → video modal + lightbox markup → `Footer`.

**Blog index**: `getCollection("blog", !draft)` sorted desc by date → flat list, no sub-components.

**Article**: `getStaticPaths()` over non-draft `blog` → `render(post)` → header (date/title/tags) → `<Content />` in an inline prose-utility `<div>` → `Footer`.

**Shared layout**: `src/layouts/Base.astro` is the *only* file in `src/layouts/`. It owns `<html>`/`<head>`/font links/`global.css` import and a `<body class="min-h-screen flex flex-col"><slot /></body>`. Everything else — nav, footer, page chrome — is composed manually per page via `import Nav`/`import Footer`, **not** nested layouts. The pattern `<Base><Nav/><main>...</main><Footer/></Base>` is repeated verbatim in all 9 top-level page files.

**Exception**: `src/pages/demo/[slug].astro` does not use `Base`/`Nav`/`Footer` at all — it's a separate, minimal, full `<html>` document (own inline `<style>`, own font `<link>`s) so demos render distraction-free inside the iframe-viewer chrome.

**Repeated markup that should be componentized**:
- The `TAG_PALETTES` array + `tagStyle()` function is duplicated byte-for-byte in `index.astro`, `projects/index.astro`, and `projects/[slug].astro`.
- The fade-up `IntersectionObserver` `<script>` block is duplicated in all 9 page files (only the `threshold` value differs — `0` on the two detail pages per the documented CLAUDE.md tall-content gotcha, `0.1` everywhere else).
- The `Base`+`Nav`+`Footer` wrapper itself, as above.

**Components that appear single-use / fine as-is**: `CVWidgets.astro` (homepage hero only), `Sidebar.astro` (homepage only, rendered twice — desktop + mobile).

**Content rendered without a dedicated layout**: `site/about.md` and `site/config.md` are rendered inline inside `about.astro`'s own markup rather than through a generic "content page" layout.

---

## 6. Content system

Defined entirely in `src/content.config.ts` using Astro's `glob()` loader (`base: "./src/content/<type>"`, `pattern: "**/*.md"`) and zod schemas. **No MDX** — the glob pattern only matches `.md`, and no MDX integration is installed.

### `blog`
```ts
title: z.string()
date: z.coerce.date()
summary: z.string()
tags: z.array(z.string()).default([])
draft: z.boolean().default(false)
```
Required: `title`, `date`, `summary`. Filename convention: `YYYY-MM-DD-slug.md`, but **sorting/display always use the frontmatter `date`, not the filename** — these can and do drift (see example below).

### `projects`
```ts
title: z.string()
description: z.string()
status: z.enum(["Active", "Completed", "Open Source", "Archived"])
year: z.string()
tags: z.array(z.string()).default([])
order: z.number().default(99)
demoVideo: z.string().optional()       // YouTube ID
demoPath: z.string().optional()        // relative path under public/
images: z.array({src, alt}).default([])
links: z.array({label, href}).default([])
```
Required: `title`, `description`, `status`, `year`. Filename (no `.md`) *is* the URL slug directly — `src/content/projects/foo.md` → `/projects/foo`. `year` is a free string, not a date; sort order comes entirely from the manually-set `order` field.

### `videos`
```ts
title, date, description, youtubeId: z.string()
tags: z.array(z.string()).default([])
draft: z.boolean().default(false)
```
All of `title`/`date`/`description`/`youtubeId` required. **Currently 0 live entries** (see §4, §18).

### `bookmarks`
```ts
name: z.string()
icon: z.string().default("*")
order: z.number().default(99)
items: z.array({title, note, url?: z.string()})
```
`items` is required (each item requires `title`+`note`; `url` optional — items without a URL render as plain text, not a link).

### `site`
```ts
type: z.enum(["about", "config"])
facts: z.array(z.string()).default([])
status: z.string().optional()
currentlyReading: {title, author, progress}.optional()
socials: z.array({label, href}).default([])
quickLinks: z.array({label, href}).default([])
randomThought: z.string().optional()
footerQuote: z.string().optional()
```
One shared zod object covers two semantically different physical files (`about.md`, `config.md`) — not a discriminated union, so nothing enforces that an `about` entry populates `facts` or a `config` entry populates `socials`/`status`/etc. Correctness today relies entirely on convention (README documents which fields belong to which file).

**Tags/taxonomy**: free-text `string[]` per collection, independent pools — no shared vocabulary, no dedicated `tags` collection. Tag→color mapping is computed at render time (see §10).

**Featured content**: homepage "Featured Projects" = first 3 projects after sorting by `order` ascending. There is no `featured: true` flag — curation is 100% via the `order` number.

**Publication dates**: `blog`/`videos` use `z.coerce.date()` on frontmatter `date`, formatted client-side with `toLocaleDateString`. `projects` has no date object at all, only the free-string `year` (not used for sorting).

**Images**: referenced as absolute `/images/...` paths or full external URLs; no `astro:assets`/`<Image>` component used anywhere — plain `<img>` tags throughout.

**Reading time**: not calculated or displayed anywhere.

**Drafts**: `draft: boolean` exists on `blog` and `videos` only (not `projects`/`bookmarks`). The filter `({ data }) => !data.draft` is copy-pasted inline in 3 separate places (`blog/index.astro`, `blog/[slug].astro`'s `getStaticPaths`, `index.astro`'s homepage query) rather than centralized in a helper.

**Sorting**: `blog`/`videos` → `date` desc · `projects` → `order` asc · `bookmarks` categories → `order` asc · items within a category → source-array order (no sort key).

**Slugs**: filename minus `.md` = Astro content-collection `id` = URL slug, everywhere. Enforced only by convention + the admin's `slugify()`/`suggest-filename` endpoint — nothing in the zod schema validates filename shape, so a manually-created file with spaces/uppercase would still "work" but produce an ugly URL.

**Example project frontmatter** (from `tumtraf-v2x-infrastructure-3d-visualizer.md`):
```yaml
title: TUMTraf-V2X Infrastructure 3D Visualizer
description: >-
  Interactive 3D LiDAR point cloud and infrastructure camera image visualizer
  for TUMTraf-V2X.
status: Completed
year: '2026'
order: 0
tags: [Computer Vision, 3D Perception, Camera Projection, LiDAR, Calibration]
demoVideo: TISfZCwIlAQ
demoPath: demo-assets/tumtraf-v2x-infrastructure-3d-visualizer
images:
  - src: /images/projects/3d-pointcloud-mr0y6jd0.png
    alt: 3d_pointcloud
links:
  - label: Github
    href: 'https://github.com/hiteshhedwig/tumtraf-v2x-infra-3d-visualizer'
```

**Example article frontmatter** (from `2026-04-19-try-stuff.md` — note the filename/date drift discussed in §18):
```yaml
title: A Concept and Code Beginner's Guide to CRC
date: '2021-09-19'
summary: >-
  Explains CRC error detection and shows a fast table-driven CRC32
  implementation in Go.
tags: [golang, crc32, datacheck, errorcheck, scratch]
draft: false
```

---

## 7. Blog and article architecture

- **Blog index** (`src/pages/blog/index.astro`): all non-draft posts, sorted desc by `date`, flat list (date + title + summary + tags) inside a `max-w-3xl` column nested in a `max-w-5xl` section. **No pagination** — fine at 12 posts, no mechanism exists for it to scale.
- **Individual post** (`src/pages/blog/[slug].astro`): `getStaticPaths()` → `render(post)` → Astro's built-in remark/rehype pipeline compiles markdown to a `<Content />` component, including automatic Shiki syntax highlighting for fenced code blocks (no custom theme configured).
- **Typography/headings/images/code/blockquotes/links**: **all** styled by one large inline Tailwind arbitrary-variant class string on the wrapper `<div>` at `blog/[slug].astro:48-61` (a smaller, subtly different duplicate exists at `projects/[slug].astro:175-181`). Important: the class list also includes `prose prose-neutral max-w-none`, but **`@tailwindcss/typography` is not installed** (absent from `package.json`/`node_modules`) — those `prose*` classes are dead weight; every actual rule comes from the explicit `[&_h2]:...`, `[&_p]:...` etc. selectors, which only cover `p`, `strong`, `h2`, `h3`, `ul`/`ol`/`li`, `blockquote`, `code`/`pre`, `a`, `img`, `hr`. **`h1`, `h4`–`h6`, and `table` have zero rules** — a markdown table in a post would render completely unstyled.
- **Equations**: unsupported (§2, §18).
- **Tables**: unstyled (see above).
- **Blockquotes**: `border-l-2 border-accent pl-4 italic text-ink-lighter`.
- **Links**: `text-accent underline`, hover → `text-ink`.
- **Metadata display**: date (`"Month D, YYYY"`) + tag pills shown once above the title. No author byline (single-author site), no reading time, no last-updated date.
- **Table of contents**: none.
- **Related posts**: none.
- **Prev/next navigation**: none — only a static "← Back to blog" link.
- **References/citations**: none — no footnote/citation rendering configured.
- **Article width**: the header section and the content section both use the exact same container — `max-w-3xl mx-auto px-6` (48rem / 768px) — at every breakpoint. There is no independent "prose measure" distinct from "page width"; they are the same constraint. This is the direct, file-and-line answer to "why does the article read narrow": `src/pages/blog/[slug].astro` lines 28 and 47.
- Project detail prose uses `max-w-4xl` (56rem/896px) instead — a different, uncoordinated width from the blog's `max-w-3xl`.

---

## 8. Homepage architecture

`src/pages/index.astro`, sections in DOM order:

1. **Hero** (`bg-cream`, `max-w-5xl`) — typewriter-animated H1 ("I'm **Hitesh**. I build things that *see*, *think* & *move*.") driven by a hand-written token-parsing typewriter (`index.astro:189-245`) that also types a sub-headline; two CTA buttons ("See my work" / "More about me"); `<CVWidgets />` overlays decorative SVG animations — epipolar-geometry simulation, a RANSAC line-fitting simulation, a Delaunay-triangulation-like edge graph, a fake "telemetry strip" (cpu/fps/drift numbers driven by `Math.sin`), an animated Bezier curve, and a "bounding-box capture" effect that draws a dashed rectangle + confidence-score label around the words "see/think/move" as they finish typing. **All values are synthetic/randomized** — none reflect real system data.
2. **Featured Projects** (`bg-warm-white`, `max-w-5xl`) — first 3 projects by `order`, card = colored dot + title + description + tag pills (index-based palette, see §10). `<Sidebar />` sits alongside on `lg:` and above.
3. **Recent Writing** (`bg-cream`, `max-w-3xl` inside `max-w-5xl`) — 3 most recent non-draft posts, date + title + summary (no tag pills here, unlike the blog index).
4. **Quote** (`bg-warm-white`) — a **hardcoded** pull-quote string in a bordered card ("The best way to learn is to build something, break it, then write about it.") — not sourced from any content collection, unlike every other homepage section.
5. **Sidebar (mobile)** (`bg-cream`, `lg:hidden`) — re-renders `<Sidebar />` below the fold since it's hidden inline on small screens in section 2.

`Sidebar.astro` (sourced from `site/config.md` via `getEntry`): a "Status · live" card pairing the real `status` string with a fake animated waveform SVG (unrelated to any real signal); a "Reading · est." card pairing real `currentlyReading` data with a fake animated "Kalman filter" uncertainty band (bogus, purely cosmetic — computed from `Math.sin(Date.now()/...)`, not real telemetry); a Quick Links list; an optional dashed-border "Random thought" card.

`Footer.astro`: `footerQuote` + `socials` links + a static copyright line.

There is **no reading-progress bar, no dark-mode toggle, no search, and no breadcrumbs** anywhere on the homepage or site.

**Fit with a professional narrative**: the CV-themed decorations are thematically on-brand (computer vision + robotics) but are entirely synthetic animations with randomized numbers, not real project telemetry — worth a deliberate call on whether that reads as "delightful craft" or "gimmicky" to a first-time visitor (e.g., a recruiter). Not evaluated here — just reported as-implemented.

---

## 9. Navigation and information architecture

**Primary nav** (`src/components/Nav.astro`): Home, Projects, Demos, Blog, Videos, Bookmarks, About — 7 items, equal visual weight, sticky (`sticky top-0 z-50`), active-state via exact match or `startsWith` prefix.

**Mobile nav**: **none** — Nav.astro is a single non-collapsing `flex gap-6` row with no `md:hidden`/hamburger anywhere in the file. 7 text links + the site logo must fit in one row at all viewport widths; likely to wrap or overflow on narrow phones (worth a real-device check — not verified visually in this pass).

**Footer nav**: only `config.socials` (GitHub/Twitter/Email/LinkedIn) + `footerQuote` — no sitemap-style "Projects / Blog / About" footer column back into the site.

**Repeated links**: GitHub/Twitter/Email appear in both `socials` (footer) and `quickLinks` (sidebar) — the same URLs authored twice in `site/config.md`.

**Resume link**: none, anywhere.

**Theme toggle**: none (single theme only, §10).

**Pages competing for unequal value at equal nav weight**: `/videos` (empty collection) and `/bookmarks` (a single flat list) sit at the same top-level tier as `/projects`/`/blog`/`/demos`, which carry the actual portfolio substance.

**Information hierarchy**:
```
/ (home)
├─ /projects  (index) → /projects/[slug]
├─ /demos     (index) → /demo/[slug]   (chromeless iframe viewer)
├─ /blog      (index) → /blog/[slug]
├─ /videos    (index only — currently empty)
├─ /bookmarks (single page, categorized flat list)
└─ /about     (bio + facts + contact)
```

---

## 10. Current visual system

**Central token file**: `src/styles/global.css`, using Tailwind v4's CSS-native `@theme` block (no JS config file).

**Fonts**: Lora (serif — headings/italic accents), Inter (sans — body/UI default), JetBrains Mono (mono — code/labels/timestamps/decorative CV widgets). Loaded via Google Fonts `<link>` in `Base.astro` with `preconnect` + `&display=swap`; weights 400/500/600 (Inter), 400/600 + italic 400 (Lora), 400 (JetBrains Mono). No self-hosting/subsetting.

**Color tokens** (`global.css:8-22`):
```
cream #faf7f2 · cream-dark #f0ebe3 · warm-white #fefcf9 · paper #f5f0e8
ink #2c2418 · ink-light #5c5347 · ink-lighter #8a7f72
accent #c45d3e · accent-light #e8a490
sage #7a8f6e · sage-light #d4dece
sky #5b7fa5 · sky-light #c4d5e6
border #e0d8cc · border-dark #c8bfb0
```
**Single light "warm paper" theme — no dark mode exists** (no `prefers-color-scheme` handling, no `dark:` variants used anywhere, no toggle component).

`sage`/`sky` are used only for project status pills. The 12-entry `TAG_PALETTES` array (duplicated 3x — see §5, §18) is a **separate, uncoordinated** color system layered on top using raw `rgba()` literals rather than the `@theme` variables above.

**Spacing/radii/shadows/breakpoints**: no custom values — 100% default Tailwind v4 scale, applied ad hoc per component (`rounded-xl`/`rounded-lg`/`rounded-full`, `shadow-md`/`shadow-lg`/`shadow-xl`/`shadow-2xl` all appear with no documented system for which to use where).

**Container widths**: three different, uncoordinated "content widths" appear as raw Tailwind utilities repeated verbatim across page files — `max-w-5xl` (1024px, page sections), `max-w-4xl` (896px, project detail), `max-w-3xl` (768px, blog/about prose + blog listing). No named token for any of them.

**Animation**: `.fade-up` (`global.css:44-59`, IntersectionObserver-driven) reused everywhere; plus bespoke `@keyframes` (`cv-breathe`, `cv-scrub`, `cv-capture`) scoped locally inside `CVWidgets.astro` for homepage-hero-only decorations. Hover pattern `transition-all hover:-translate-y-0.5 hover:shadow-md` is used consistently but as copy-pasted class strings, not a shared class.

**Icon library**: none — all icons are hand-rolled inline `<svg>` per-component.

**Prose/card/button/tag styles**: see §5, §7, §18 — largely consistent *patterns* but expressed as duplicated inline Tailwind strings rather than shared components/classes. Two separate tag-visual-systems exist: the 12-color rgba palette (projects) vs. flat `bg-cream-dark text-ink-lighter rounded-full` (blog/videos).

**Files with the main global styling decisions**: `src/styles/global.css` is the only true "design tokens" file — but because so much styling is inline per-component rather than tokenized, the de facto styling decisions also live scattered across `index.astro`, `projects/index.astro`, `projects/[slug].astro`, `blog/[slug].astro`, and `Nav`/`Footer`/`Sidebar`/`CVWidgets.astro`.

---

## 11. Layout analysis

**Why the site feels single-column/centered**: every page section is a plain `<div class="max-w-{5xl|4xl|3xl} mx-auto px-6">` block — no page-level CSS Grid shell, no side rails, no reserved secondary column, anywhere, with exactly one exception: the homepage pairs the Featured-Projects list with `<Sidebar/>` via `flex items-start gap-10` (`Sidebar` is `lg:w-56 shrink-0`, `hidden` below `lg`). That is the **only** secondary-column layout in the entire codebase, and it's homepage-only.

**Article width = page width** (§7) — there is no independent prose measure; the same container class constrains both. Direct consequences:
- **Images cannot break out of the prose column** — the `[&_img]` rule only adds rounding/border/margin, no negative-margin/full-bleed pattern exists anywhere.
- **No side rails/margin notes possible** — no `grid-template-columns` is used for article layout anywhere; only Flexbox (the one homepage sidebar) and plain block stacking (everything else).
- **Project pages don't support wide media** — galleries are capped at `max-w-4xl` and open as a full-viewport (not full-width-in-flow) lightbox; no in-flow full-bleed gallery grid exists.

**Layout technique inventory**: Flexbox for hero/nav/card rows and the single sidebar pairing; CSS Grid narrowly for `sm:grid-cols-2 lg:grid-cols-3` demo cards and `sm:grid-cols-2` media-preview cards; everything else is ordinary block/stack layout. **No page uses Grid for its overall shell.**

**Does the current structure naturally support** (without new markup/CSS):
| Feature | Supported today? |
|---|---|
| Article table of contents | No — no heading-id extraction/anchor generation exists at all |
| Metadata rail | No — no reserved grid track |
| Wide figures / full-bleed galleries | No — no breakout mechanism |
| Side notes | No |
| Two-column project case studies | No — project detail is single-column throughout |
| Sticky navigation | Partial — `Nav` itself is `sticky top-0` (global chrome), but nothing per-article is sticky |

**Exact selectors**: `.max-w-5xl` (page-level sections in `index.astro`, `blog/index.astro`, `projects/index.astro`, `demos/index.astro`, `about.astro`, `bookmarks.astro`, `videos.astro`) · `.max-w-4xl` (`projects/[slug].astro` header/media/content sections) · `.max-w-3xl` (`blog/[slug].astro` header/content, `about.astro` prose block, `blog/index.astro` + homepage "recent writing" inner column).

---

## 12. Media and asset handling

**Image directories**: `public/images/blog` (~7.0MB), `public/images/projects` (~4.0MB) — flat per-type folders; admin-uploaded filenames get an auto-suffix (`slugify(basename)-<base36-timestamp>.ext`, `admin/server.js:266-270`).

**No `astro:assets`/`<Image>`/`<Picture>` usage anywhere** — every image is a plain `<img>` tag; no automatic `srcset`, no build-time format conversion or compression.

**Static public assets**: `public/images` (11M), `public/demos` (29M — one self-contained demo web app), `public/demo-assets` (52M — two more self-contained demo web apps, one of which alone is 47M). **~92MB total under `public/`**, all shipped in every deploy. Optimization is manual/ad hoc: `scripts/optimize-demo-images.js` and the admin's `/api/demo/:slug/optimize` endpoint shell out to the `cwebp` CLI to convert jpg/png→webp in place and rewrite references — a human-triggered step, not a build-time pipeline, easy to forget for a newly added demo.

**Video embedding**: YouTube only. Project `demoVideo` opens an autoplay modal `<iframe>`; `videos` collection `youtubeId` renders a static thumbnail linking out to youtube.com (no inline player). No local `<video>` file playback anywhere.

**Responsive image behavior**: none beyond CSS `object-cover`/`object-contain` — no `srcset`/`sizes`, no art direction.

**Figure captions**: the gallery lightbox shows the image's `alt` text as a caption (`projects/[slug].astro` `#lb-caption`); inline blog markdown images have no caption support.

**Lazy loading**: `loading="lazy"` used on project-list thumbnails and video thumbnails; **not** applied to blog inline images, gallery lightbox images, or hero/CVWidgets.

**Image dimensions**: never set via explicit `width`/`height` → no reserved aspect-ratio boxes except where `aspect-video` is used explicitly → real CLS (layout-shift) risk on slow connections for plain `<img>` usages.

**Thumbnail selection**: project list thumbnail = first entry of `images[]` (falls back to a CSS "glass" placeholder card if empty, `projects/index.astro:65-70,153-167`); demo gallery thumbnail = same convention with an initials/grid placeholder fallback (`demos/index.astro:44-69`).

**MDX images**: n/a — MDX unsupported.

**Concrete broken/fragile reference found**: `src/content/blog/2026-04-19-try-stuff.md` embeds two images from third-party services — `sciweavers.org/tex2img.php` (equation renderer) and `postimg.cc` (screenshot host) — both external dependencies outside the repo's control; the sciweavers.org endpoint in particular is a known-flaky, largely-unmaintained free service. No systematic broken-link scan was run beyond this (out of scope for a read-only pass), but this file is a concrete starting point.

---

## 13. Interactive behavior

None of the following hydrate via Astro's `client:*` island directives (there are no framework components to hydrate) — everything is a plain inline `<script>` that runs unconditionally on page load. None require dynamic/server hosting.

| Behavior | File | Notes |
|---|---|---|
| Fade-up scroll reveal | every page's own inline `<script>` (9 files) | Vanilla `IntersectionObserver`, duplicated verbatim per page |
| Homepage typewriter | `index.astro:189-245` | Custom token-parsing typewriter animating H1 + sub-headline |
| CVWidgets hero decorations | `src/components/CVWidgets.astro` | 5 independent `setInterval`/SVG animation loops (telemetry, epipolar geometry, RANSAC, Bezier tracer, Delaunay-like graph) + a DOM-measurement "bounding-box capture" effect — the single heaviest hand-written JS on the site (~300 lines) |
| Sidebar waveform/Kalman widgets | `src/components/Sidebar.astro` | Animated SVG bars + a fake uncertainty-band widget driven by `Math.sin`/`setInterval`, reads only the static `currentlyReading.progress` number |
| Lightbox + video modal | `src/pages/projects/[slug].astro` (`<script define:vars>`) | Opens/closes a YouTube iframe modal and image lightbox; keyboard (arrow/escape) support |
| Card auto-slideshow + click-nav | `projects/index.astro`, `demos/index.astro` | Cycles background images every 1.8–2.5s; makes whole cards clickable (demos/index.astro's click-to-navigate is **not** keyboard-accessible — see §18) |
| Demo iframe loading UI | `demo/[slug].astro` | Toggles a loading overlay on the embedded iframe's `load`/`error` events |
| The demo apps themselves | `public/demos/…`, `public/demo-assets/…` | Separate, self-contained static web apps (own HTML/JS/CSS/data), embedded via `<iframe>` and treated as opaque static assets by this repo — not part of the Astro build |

---

## 14. Dependencies

**Framework**: `astro ^6.1.7` — the only framework dependency; SSG + build tool + dev server in one.

**Styling**: `tailwindcss ^4.2.2`, `@tailwindcss/vite ^4.2.2` — Tailwind v4's Vite-native plugin; config lives entirely in `global.css`'s `@theme`.

**Content**: Astro's built-in Content Collections only (`astro:content`, `astro/loaders`' `glob()`) — no external CMS client/SDK.

**Markdown/MDX**: Astro's bundled remark/rehype pipeline (via `@astrojs/markdown-remark`, transitive) only; no `@astrojs/mdx`.

**Icons**: none.

**Animation**: none (no framer-motion/gsap — all hand-written CSS transitions + vanilla JS).

**Search**: none.

**Image handling**: none actively used (Astro bundles `sharp` internally for its own asset service, but nothing in this repo calls `astro:assets`).

**Code highlighting**: `shiki` + `@shikijs/*` (transitive via Astro's markdown pipeline) — automatic, not a direct dependency choice.

**Math**: none.

**Testing**: none — no Vitest/Jest/Playwright dependency and no test script, despite the stray tracked `test-results/.last-run.json` (see §18).

**Build tooling**: `concurrently ^9.1.0` (devDependency; only wires `npm run admin` to run the Astro dev server + `admin/server.js` together).

**Admin-only devDependencies** (never ship to `dist/`, zero bearing on the deployed site): `express ^4.21.2`, `gray-matter ^4.0.3`, `multer ^2.0.1` — power the local-only `admin/server.js` Express API (file CRUD, image upload, YAML frontmatter parsing, git status/commit/push helpers).

**Flags**:
- Unused dependencies: none — the dependency set is unusually lean (2 prod + 4 dev, all used).
- Duplicate libraries: none.
- Old/abandoned packages: none.
- Dependencies inflating client JS unnecessarily: none — the real client-JS surface (§13) is 100% hand-authored, not dependency-driven.
- Anything complicating GitHub Pages: none of the current dependencies do. The admin-only Express/multer/gray-matter trio never enters the production build. The only things that *would* complicate GH Pages are choices not yet made (an SSR adapter, or a heavy framework-island integration) — nothing currently in the repo forces that direction.

---

## 15. Accessibility and responsive behavior

- **Heading hierarchy**: mostly consistent (h1 per page, h2 per section), but in-article markdown only has explicit styling for `h2`/`h3` (§7) — a post author using a top-level `#` inside the body would produce a second, unstyled `<h1>` on the page; `h4`+ get no rules at all.
- **Landmarks**: `<nav>`, `<main>`, `<footer>`, `<aside>` are all present and used correctly.
- **Keyboard navigation**: the gallery lightbox and video modal both support Escape/Arrow keys (`projects/[slug].astro:272-280`) — a genuine positive. All `<a>`-based cards/links are natively keyboard-operable. **Gap**: `/demos` cards use a plain `<div data-demo-href>` with a `click` handler as the primary "launch demo" affordance — there's no wrapping `<a>`, only a small `↗` corner link is a real anchor, so keyboard/screen-reader users cannot activate the primary action the way mouse users can (`src/pages/demos/index.astro:35-42,118-124`).
- **Focus states**: no custom `:focus-visible` styling anywhere in `global.css` or component `<style>` blocks — relies on the browser default focus ring (usually blue), which will look visually disconnected from the warm cream/ink palette. Nothing sets `outline: none`, so focus is at least never hidden.
- **Color contrast**: not formally measured. `ink-lighter` (#8a7f72) on `cream`/`warm-white` (#faf7f2/#fefcf9) is used heavily for secondary text (dates, inactive nav, tag labels) — a light warm-gray-on-cream pairing worth a manual WCAG AA contrast check, especially at small font sizes.
- **Image alt text**: present and meaningful for most content images; `CVWidgets` decorative SVGs correctly use `aria-hidden="true"`; the gallery lightbox reuses `alt` as its caption.
- **Form labels**: n/a on the public site (no forms — no contact form, no search input). The admin studio has forms but is never deployed.
- **Reduced motion**: **no `@media (prefers-reduced-motion: reduce)` handling anywhere**, despite: a typewriter effect, multiple `setInterval`-driven SVG animations (`CVWidgets`, `Sidebar` waveform/Kalman band), fade-up transitions, and hover translate/scale effects throughout. A real, concrete gap for motion-sensitive users.
- **Mobile layout**: the non-collapsing 7-item `Nav` (§9) is the most likely concrete mobile problem — not verified on a real device in this pass. Most content sections are single-column flex/stack and should reflow reasonably; hero `CVWidgets` are explicitly `hidden md:flex`/`hidden md:block`, simplifying the mobile hero (appears intentional).
- **Tablet/desktop**: the homepage sidebar only appears at `lg:` (1024px+); between `md` and `lg` it's absent from its "natural" position entirely and only reappears below the fold via the separate `lg:hidden` block — functional per the code, but a visually discontinuous experience worth confirming is intended.

---

## 16. SEO and metadata

- **Page titles**: per-page via `<Base title="...">`, defaulting to `"Hitesh — Robotics, Perception & AI"` (`Base.astro:9`) when omitted. `index.astro` never passes a title, so the homepage always uses the default. Interior pages (`blog/[slug]`, `projects/[slug]`, etc.) pass specific `"{Title} — Hitesh"` strings — good per-page differentiation where used.
- **Meta description**: a single **global** default is passed as `Base.astro`'s `description` prop default ("Personal corner of the internet..."). **No page currently overrides it**, despite `Base.astro` supporting a `description` prop and every post/project already having a ready-made `summary`/`description` field in frontmatter. Every page — including every individual blog post and project — ships an identical `<meta name="description">` today. This is a concrete, low-effort SEO fix (wire `post.data.summary` / `project.data.description` into the existing prop).
- **Canonical URL**: none — no `<link rel="canonical">` anywhere, despite `site: 'https://hitesh.one'` being configured (`Astro.site` is available but unused).
- **Open Graph / Twitter cards**: none.
- **Sitemap**: none — no `@astrojs/sitemap` integration; confirmed no `sitemap*.xml` in `dist/` after build.
- **robots.txt**: none present in `public/` or `dist/`.
- **RSS feed**: none — no `@astrojs/rss` usage, despite this being a writing-focused blog.
- **Structured data**: none (no JSON-LD anywhere).
- **Article/project metadata**: date and tags are shown visually but not encoded as machine-readable meta (no `article:published_time`, no `schema.org` markup).
- **Social sharing images**: none — no per-post/per-project OG image generation or fallback.
- **Favicon/manifest**: `public/favicon.svg` is referenced via `<link>` in `Base.astro`; `public/favicon.ico` exists on disk but isn't explicitly declared (browsers auto-discover `/favicon.ico` by convention). No `apple-touch-icon`, no PWA manifest.
- **Analytics**: none found (no gtag/Plausible/Fathom/Umami script anywhere).
- **Global vs. frontmatter-derived**: title and description are effectively 100% global right now — the raw material (`summary`, `description`, `tags`, `date`) exists in frontmatter, but nothing pipes it into `<head>` beyond the `<title>` tag.

---

## 17. Relationship with Research OS exports

*Assessment only — no integration implemented.*

- **Where exported Markdown would go**: `src/content/blog/<YYYY-MM-DD-slug>.md`, following the existing date-prefixed filename convention so the entry sorts and slugs consistently with the rest of the collection.
- **Where assets would go**: `public/images/blog/...`, following the existing flat-per-type convention. Note: images today are **not** namespaced per-post (§12) — introducing a per-post subfolder for Research OS exports would be a small, deliberate convention change worth deciding explicitly rather than assuming.
- **Frontmatter transformation needed**: map Research OS export fields (likely `title`, `authors`, `source`/BibTeX key, `date`, `tags`/keywords) onto the `blog` schema:
  - `title` → direct.
  - `date` → direct (schema coerces).
  - `summary` → **gap**: the schema requires a one-line `summary`, which Research OS exports likely don't produce natively; nothing in this codebase auto-generates an excerpt, so this would need to be authored or generated by the export tool itself.
  - `tags` → direct if present, else defaults to `[]`.
  - `draft` → new concept for the export; a publishing workflow would likely want to force `draft: true` on first import so review happens before the post goes live (mirrors how the admin studio already treats content review as a human-in-the-loop step via its draft/autosave system).
- **Would MDX be required?** Not strictly. Plain Markdown covers headings/lists/images/code/links — most of a Research OS writing export. MDX would only become necessary for interactive/component-based citation rendering (e.g. a `<Citation id="...">` component) rather than static formatted references.
- **Citation handling**: there is currently **no** citation/footnote rendering pipeline (§7). A BibTeX-sourced export would need either (a) a remark/rehype plugin (e.g. `rehype-citation`) added to the Astro markdown config to render `[@key]`-style citations against the `.bib` file, or (b) a pre-processing step in the export/publish tool that resolves citations to plain markdown footnotes/links before the file lands in `src/content/blog/`. Neither exists today — this is new work, not a configuration change.
- **What a future local publishing command would need to do**, concretely:
  1. Slugify the Research OS item's title into `YYYY-MM-DD-slug.md` per the existing convention.
  2. Transform/validate frontmatter into the exact `blog` zod shape, failing or prompting if `summary` is missing.
  3. Copy image/asset files into `public/images/blog/`, rewriting any relative markdown image references to the `/images/blog/...` absolute form the rest of the site uses.
  4. Resolve/flatten BibTeX citations into inline markdown, since no citation renderer exists yet.
  5. Leave MDX out of scope unless a specific interactive-citation requirement emerges.
  6. Land with `draft: true`, not auto-publish — consistent with the admin studio's existing review-before-publish model.

---

## 18. Problems and risks

Each item: evidence, why it matters, structural vs. cosmetic.

### Information architecture
1. **`/videos` nav item points to an empty collection.** `src/content/videos/` has 0 files (all 5 example entries live in `src/content/_archive/videos/`); `Nav.astro:7` still links it; the build emits a warning and the live page renders empty. *Structural (content workflow) + cosmetic (visible empty state).* Evidence: `npm run build` output, §21.
2. **No resume/CV route** despite the "roboticist/perception engineer" framing — absent from Nav, Footer, and `config.md`'s `quickLinks`. *Structural.*

### Homepage narrative
3. **CVWidgets/Sidebar decorations are 100% synthetic, randomized animations** (`CVWidgets.astro`, `Sidebar.astro`) — on-theme visually, but none of the displayed numbers are real, which could read as gimmicky to a fast-skimming recruiter. *Cosmetic/narrative.*
4. **Hardcoded homepage pull-quote** (`index.astro:167-176`) is the only homepage section not sourced from a content collection. *Cosmetic.*

### Project presentation
5. **`demoPath` root is inconsistent** (`demo-assets/...` vs `demos/...`, see `src/content/projects/*.md`) — works today only because both physical folders happen to exist; nothing in the zod schema (`demoPath: z.string().optional()`) or admin tooling enforces a convention. *Structural/maintainability risk.*
6. **No wide-media support on project pages** — media capped at the same `max-w-4xl` as text (§11). *Structural.*

### Blog index
7. **No pagination** — all posts render on one page (12 today, no scaling mechanism). *Structural, dormant risk.*

### Article presentation
8. **Dead `prose`/`prose-neutral` classes** — referenced in `blog/[slug].astro:48` and `projects/[slug].astro:175` but `@tailwindcss/typography` isn't installed; all real styling comes from a hand-written arbitrary-variant list that omits `h1`, `h4`–`h6`, and **tables entirely** (unstyled if used). *Structural.*
9. **No TOC, related posts, prev/next nav, or citation support** — confirmed absent by full read of `blog/[slug].astro`. *Structural (missing features).*
10. **Fragile external equation rendering** — `2026-04-19-try-stuff.md:25,29` embeds `sciweavers.org/tex2img.php` image URLs, a third-party, largely-unmaintained free service. *Structural/content-risk.*
11. **Filename/frontmatter date drift** — `2026-04-19-try-stuff.md`'s filename says 2026-04-19; its `date` frontmatter says 2021-09-19 (the actual sort/display date). Misleading to anyone browsing the content directory. *Cosmetic but confusing for maintainers.*

### Layout system
12. **Article width = page width**, no independent prose measure (§7, §11). *Structural.*
13. **No CSS Grid page shell anywhere** — the only two-column layout (homepage sidebar) is Flexbox and homepage-exclusive; replicating it elsewhere (e.g. a project case-study metadata rail) requires new layout code, not a reusable primitive. *Structural.*

### Typography
14. **Duplicated-with-drift prose rules** between `blog/[slug].astro` and `projects/[slug].astro` (different `h2` sizes: `text-xl` vs `text-lg`, different margin scales) — two near-identical but subtly inconsistent rule sets for what should be one typography system. *Structural/maintainability.*

### Color and visual consistency
15. **Tag color assignment is unstable and triplicated** — the `TAG_PALETTES` array + index-based color assignment (over an alphabetically-sorted "all unique tags" set) is defined identically in `index.astro`, `projects/index.astro`, and `projects/[slug].astro`; a given tag's color can shift whenever the tag *set* changes (a new project with a new tag re-sorts and re-indexes everything). Blog/video tags use a completely separate flat-gray style — "tag" doesn't mean one consistent visual thing site-wide. *Structural.*
16. **No dark theme** — confirmed absent from `global.css` and every component; would need to be introduced from scratch. *Structural (scope gap, not a bug).*

### Content taxonomy
17. **No shared tag vocabulary** — free text per collection means nothing prevents "Computer Vision" (projects) vs. "computer-vision"/"CV" (blog) from being the same concept rendered as different strings; no cross-collection tag browsing exists. *Structural.*
18. **`site` collection schema isn't a discriminated union** — one shared zod object for two semantically different entry types (`about` vs `config`); correctness relies entirely on hand-maintained convention. *Structural, low risk today.*

### Responsive design
19. **No mobile nav collapse** — 7 links + logo in one non-wrapping flex row (`Nav.astro:15-36`), concrete overflow/wrap risk on narrow phones. *Structural.*
20. **Homepage sidebar disappears in the `md`–`lg` band**, only reappearing below the fold via a separate `lg:hidden` block (`index.astro:126,179-183`) — functional but visually discontinuous. *Cosmetic.*

### Maintainability
21. **Fade-up `IntersectionObserver` boilerplate duplicated in all 9 page files** rather than centralized. *Structural/DX.*
22. **`TAG_PALETTES`+`tagStyle()` duplicated verbatim 3x.** *Structural/DX.*
23. **`Base`+`Nav`+`Footer` wrapper boilerplate repeated in all 9 top-level pages** — `src/layouts/` contains exactly one file. *Structural/DX.*
24. **Stray tracked file** `test-results/.last-run.json` (`{"status":"failed","failedTests":[]}`) with no corresponding test framework/config anywhere — looks like an accidental commit. *Cosmetic/hygiene, zero functional impact.*
25. **`.claude/` working directories committed inside deployed public asset folders** — `public/demo-assets/tumtraf-v2x-infrastructure-3d-visualizer/.claude/` and `public/demo-assets/liftdepth-.../​.claude/` appear to be leftover AI-assistant scratch directories bundled with the demo apps, and being under `public/` they are technically live-served (though not linked from anywhere). Worth a deliberate look before the next deploy. *Structural/hygiene.* Evidence: `find public -iname .claude`.

### Accessibility
26. **No `prefers-reduced-motion` handling** despite substantial autoplaying/looping animation (typewriter, CVWidgets, Sidebar widgets, fade-ups, hover transforms). *Structural.*
27. **`/demos` card launch action is mouse-only** — primary interaction is a `click` handler on a plain `<div>`, not an `<a>`; only a small `↗` corner link is keyboard-reachable (`demos/index.astro:35-42,118-124`). *Structural.*
28. **No custom `:focus-visible` styling** against the custom palette — default browser focus ring will look visually disconnected from the warm theme. *Cosmetic, a11y-adjacent.*

### Performance
29. **~92MB of static assets ship in every deploy** (`demo-assets` 52M + `demos` 29M + `images` 11M); the largest single tree (`liftdepth`, 47M) is optimized only via a manual, opt-in `cwebp`-shelling admin endpoint, not a build-time pipeline. *Structural.* Evidence: `du -sh public/*`, `admin/server.js:363-420`, `scripts/optimize-demo-images.js`.
30. **No `astro:assets`/`sharp` usage for ~11MB of blog/project images** — no responsive `srcset`, no automatic compression. *Structural.*
31. **3 blocking Google Fonts requests per page**, no self-hosting/subsetting — standard Astro-starter pattern, minor cost, easy to improve. *Cosmetic/perf-minor.*

### Deployment
32. **No sitemap/robots.txt/RSS** despite `site` being configured in `astro.config.mjs` — `Astro.site` is set but nothing consumes it. *Structural, SEO-adjacent.*
33. **No `404.astro`** — GitHub Pages serves its own generic, off-brand 404 for any bad URL. *Structural.*
34. **No test/lint/format step in CI** — `.github/workflows/deploy.yml` only builds+deploys; a broken build would only surface at deploy time. *Structural/process.*

---

## 19. Files most likely involved in the redesign — change map

**Site shell**
- `src/layouts/Base.astro` — html/head/fonts/global.css wrapper. *Redesign role*: host new global concerns (dark-mode toggle class, canonical/OG meta, analytics, view-transitions). *Risk*: low-medium (touches every page, but additive). *Depends on*: `src/styles/global.css`.

**Navigation**
- `src/components/Nav.astro` — hardcoded `navLinks` + active-state logic. *Redesign role*: IA changes, mobile collapse. *Risk*: low (self-contained, but imported everywhere so must be tested on every page). *Depends on*: `Astro.url.pathname`.
- `src/components/Footer.astro` — socials + `footerQuote`. *Redesign role*: footer link architecture. *Risk*: low.

**Homepage**
- `src/pages/index.astro` — hero, featured projects, recent writing, quote, mobile sidebar; owns the typewriter script and a duplicate `TAG_PALETTES`. *Redesign role*: nearly everything about first impression/narrative — the single highest-leverage file in the whole redesign. *Risk*: medium-high (large, mixes markup+data+script). *Depends on*: `CVWidgets.astro`, `Sidebar.astro`, `projects`+`blog` collections.
- `src/components/CVWidgets.astro` — hero decorations. *Redesign role*: keep/replace/tone down the CV-doodle motif. *Risk*: low to remove (single import site), medium to extend (nontrivial hand-rolled SVG/animation code).
- `src/components/Sidebar.astro` — status/reading/quicklinks widgets, homepage-only. *Redesign role*: decide whether the "live telemetry" gimmicks survive a redesign. *Risk*: low.

**Work/project pages**
- `src/pages/projects/index.astro` — listing, thumbnails, duplicate `TAG_PALETTES`. *Redesign role*: grid/card treatment, wide-media support. *Risk*: medium (contains slideshow JS + glass-card CSS to preserve or intentionally replace).
- `src/pages/projects/[slug].astro` — detail page, media cards, lightbox, video modal, prose block. *Redesign role*: two-column case-study layout, wide media, optional TOC. *Risk*: medium-high (largest interactive surface — lightbox/modal keyboard handling must not regress).
- `src/pages/demos/index.astro`, `src/pages/demo/[slug].astro` — demo gallery + chromeless viewer. *Redesign role*: fix the keyboard-accessibility gap (§18 #27), viewer chrome. *Risk*: low-medium (`demo/[slug].astro` is intentionally isolated from `Base`/`Nav` — changes here don't ripple elsewhere).

**Writing index**
- `src/pages/blog/index.astro` — listing. *Redesign role*: pagination, tag filtering. *Risk*: low.

**Article layout**
- `src/pages/blog/[slug].astro` — the single most content-critical file for the "narrow article" complaint (§7/§11). *Redesign role*: article width/measure, TOC, metadata rail, related posts, prev/next. *Risk*: medium (must preserve the CLAUDE.md-documented `threshold: 0` IntersectionObserver fix for tall content).

**Markdown typography**
- Currently not a separate file — it's the inline arbitrary-variant string inside `blog/[slug].astro` (plus a smaller duplicate in `projects/[slug].astro`). *Redesign role*: extracting this into either an installed `@tailwindcss/typography` config + `@theme` prose tokens, or a shared partial, is a prerequisite that simplifies most of §18's article-presentation issues at once. *Risk*: low to extract, high leverage.

**Content schemas**
- `src/content.config.ts` — all 5 collection schemas. *Redesign role*: new fields (`featured: boolean`, `readingTime`, `heroImage`, discriminating the `site` collection) needed for new homepage/article features. *Risk*: medium — any schema change needs a matching update in `admin/public/app.js`'s `SCHEMAS`/`SITE_SCHEMAS` (per CLAUDE.md) or the admin studio silently falls out of sync.

**Global design tokens**
- `src/styles/global.css` — `@theme` tokens + base styles + `.fade-up`. *Redesign role*: home for a new design system's spacing/radii/shadow scales and dark-mode variables — a redesign should actively move *more* into this file, since most values currently live as inline per-component Tailwind utilities, not here. *Risk*: medium (touches everything downstream, but centralizing here is the right direction).

**Theme handling**
- None exists today. A redesign introducing dark mode needs: a toggle component, `dark:`/`@theme` dark variants in `global.css`, and a persistence/apply script in `Base.astro` (likely inline+blocking to avoid flash-of-wrong-theme). *Risk*: medium, greenfield work.

**Media components**
- No dedicated media components exist — lightbox/gallery/video-modal logic is inline inside `projects/[slug].astro`. *Redesign role*: extracting reusable `<Lightbox/>`/`<VideoModal/>`/`<Gallery/>` components would reduce duplication if reused elsewhere. *Risk*: low, pure extraction.

**Deployment**
- `.github/workflows/deploy.yml` — build/deploy pipeline. *Redesign role*: none unless new build steps are needed (e.g. Pagefind index, sitemap generation) ahead of `withastro/action`. *Risk*: low, well-isolated from content/design work.
- `astro.config.mjs` — site URL, Vite/Tailwind plugin wiring. *Redesign role*: would need new integrations registered here if MDX/sitemap/RSS/view-transitions are adopted. *Risk*: low.

---

## 20. Recommended redesign boundary

**Recommendation: incremental refactor**, not a parallel layout system, not a rebuild, not a framework migration.

Justification from the actual repository:
- There is only **one** layout file (`Base.astro`) and **9** top-level route files today — the codebase is small enough that maintaining two parallel layout systems side-by-side (the "new parallel layouts" option) would add real complexity without a corresponding win.
- Content, schemas, and the build/deploy pipeline are all sound and don't need to change — the problems documented in §18 are concentrated almost entirely in the **presentation layer**: duplicated Tailwind utility strings, an absent shared page layout, a missing typography plugin, uncoordinated container widths, and a handful of genuinely-missing bolt-on features (sitemap/RSS/OG tags/dark mode/TOC/pagination). None of that requires touching `content.config.ts`, the content files themselves, or the deploy workflow — which argues strongly against "substantial rebuild."
- A framework migration is unwarranted: nothing in the requirements (interactive demos, galleries, filtering) needs a component framework. The existing "vanilla `<script>` per page" pattern (§13) is adequate for the site's actual interactivity needs and keeps the zero-server-cost static deployment model intact.
- **The highest-leverage first step** is extracting a shared `PageLayout` (wrapping `Base`+`Nav`+`Footer` with typed `title`/`description` props) plus formalizing the typography system (either install `@tailwindcss/typography` properly or promote the inline prose rules into `@theme` tokens). Nearly every other problem in §18 — duplicated fade-up scripts, duplicated `TAG_PALETTES`, inconsistent container widths, missing per-page meta descriptions — is a natural side-effect fix once that extraction happens.
- **GitHub Pages + static output should be retained.** Nothing identified in this inspection (MDX, Pagefind search, TOC, dark mode, wide-media layouts, citations, RSS, sitemap) requires server-side execution — all are achievable as static output or client-side JS. Introducing dynamic hosting would add real operational cost (a server to run, secrets to manage, an adapter to maintain) without unlocking anything currently needed.

---

## 21. Verification

- **Dev command**: `npm run dev` → `astro dev`. Not run as a long-lived process in this pass (to avoid leaving a background server); it shares the same `astro.config.mjs` that the successful build below exercises, so config validity is confirmed, but the actual dev-server *browser* experience was not visually inspected in this pass.
- **Build**: `npm run build` — **SUCCEEDED.** 32 pages built in 7.65s. Output at `./dist`, 93MB / 2103 files (dominated by the ~92MB of `public/` demo/image assets, copied through verbatim).
- **Warnings** (both from the same root cause):
  ```
  [WARN] [glob-loader] No files found matching "**/*.md" in directory "src/content/videos"
  ...
  The collection "videos" does not exist or is empty. Please check your content config file for errors.
  ```
  Confirmed **not** a config bug — `videos` is correctly defined in `content.config.ts`; the collection is simply empty right now (all 5 example entries live in `src/content/_archive/videos/`, verified by directory listing).
- **Route list** — reproduced from the build log (§4 has the full annotated version): 32 static HTML files (12 blog posts + blog index, 10 projects + projects index, 3 demo viewers + demos index, about, bookmarks, videos index [empty], homepage). No SSR/dynamic routes.
- **Not done, per instructions**: no deploy, no push, no content edits, no auto-formatting, no dependency upgrades/installs. Only read/build/verification commands were run (`npm run build`, `find`, `ls`, `du`, `git status`/`log`/`remote`/`branch`, file reads).

---

## 22. Final summary

- **Repository**: `/home/hedwig/heetez/cool_stuff/portfolio/hitesh.one` — `main` branch, clean working tree, deploys from `github.com:hiteshhedwig/hiteshhedwig.github.io` to `hitesh.one`.
- **Framework and hosting**: Astro v6 (fully static output) + Tailwind v4, deployed via GitHub Actions (`withastro/action` + `actions/deploy-pages`) to GitHub Pages, custom domain via `public/CNAME`.
- **Architecture in five sentences**: The site is a small, well-organized Astro Content Collections project — five schemas (`blog`, `projects`, `videos`, `bookmarks`, `site`) defined once in `content.config.ts` and consumed directly by nine top-level page files with no intermediate layout beyond a single minimal `Base.astro`. There is no component framework, no MDX, and almost no build-time content processing beyond Astro's default markdown pipeline (Shiki highlighting included, math/citations/TOC not). Visual presentation — page widths, prose typography, card/button/tag styling, scroll-fade animation, tag-color assignment — is implemented almost entirely as duplicated inline Tailwind utility strings per page rather than centralized components or design tokens, even though `src/styles/global.css` exists and is the logical place for it. A large, hand-built local admin studio (Express + EasyMDE) provides a real content-authoring workflow with soft-delete/archive semantics and git integration, entirely separate from and invisible to the deployed static site. The core content model and deployment pipeline are both sound; essentially all identified problems live in the presentation layer or are missing-but-bolt-on features (sitemap, RSS, OG tags, dark mode, pagination, TOC), not fundamental architecture flaws.
- **Five highest-impact structural issues**: (1) no shared `PageLayout` — `Base`+`Nav`+`Footer` boilerplate duplicated in all 9 pages; (2) article width equals page width with no independent prose measure, and the "prose" typography plugin referenced in class names isn't even installed, leaving `h1`/`h4`-`h6`/tables completely unstyled; (3) tag-color assignment is index-based, unstable across content changes, and its logic (plus the underlying `TAG_PALETTES` array) is triplicated verbatim across three files; (4) no sitemap/RSS/OG/canonical metadata despite `site` being configured — an easy, high-value SEO gap; (5) `/videos` is a live nav item pointing at a genuinely empty collection, producing a build warning and an empty page in production.
- **Five strengths worth preserving**: (1) the content-collection/schema model is clean, consistent, and already captures nearly everything a redesign would need (tags, ordering, status, media references); (2) the local admin studio is a real, thoughtfully-built authoring tool (soft-delete via archive, autosave/drafts, git integration) that should keep working through any redesign; (3) the deploy pipeline is simple, modern (OIDC-based Pages deploy), and needs no changes; (4) the dependency footprint is unusually lean (2 prod deps) with nothing unused, duplicated, or complicating GH Pages; (5) accessibility fundamentals are mostly in place — correct landmarks, keyboard support in the lightbox/modal, meaningful alt text — the gaps found are specific and fixable, not systemic.
- **Should GitHub Pages be retained?** Yes — nothing identified requires server-side execution; every gap (MDX, search, TOC, dark mode, wide media, citations) is achievable as static output or client-side JS (§20).
- **First files another developer should read**: `src/content.config.ts` (the schema source of truth), `src/pages/index.astro` (the largest, most representative page — data-fetching, tag logic, and the homepage narrative all in one file), `src/pages/blog/[slug].astro` (the file that directly explains the "narrow article" question), `src/styles/global.css` (the design tokens that exist, to see what's centralized vs. not), and `CLAUDE.md` (repo conventions and known gotchas, already curated by the site owner).
- **Open questions requiring the owner's preference, not technical inspection**:
  1. Keep, tone down, or remove the synthetic CV-decoration widgets (`CVWidgets.astro`, `Sidebar.astro`'s waveform/Kalman band) — a taste/narrative call, not a technical one.
  2. Should `/videos` be removed from primary nav until it has content, or repopulated from the archived entries?
  3. Is a resume/CV link wanted, and if so where (nav vs. footer vs. about page)?
  4. Is dark mode in scope for this redesign pass, or explicitly deferred?
  5. Desired article measure/width, and whether wide-media/full-bleed figures and a two-column case-study layout for projects are wanted — these are the concrete choices that determine whether §11's Grid-based layout work is needed at all.
  6. Whether a formal, shared taxonomy (single canonical tag list across blog/projects/videos) is worth introducing, versus leaving tags free-text per collection.
