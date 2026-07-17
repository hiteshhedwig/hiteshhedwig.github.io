# AGENTS.md

Operational guide for coding agents working in this repository. Read this
first, then follow the reading order below. The authoritative, detailed
context lives in `docs/CODEX_HANDOFF.md`.

## 1. Project identity

This is Hitesh Kumar's personal AI and robotics portfolio (`hitesh.one`):

- **Astro 6.1.7** static site (Tailwind v4, Node >= 22.12, npm)
- Deployed to **GitHub Pages** via `.github/workflows/deploy.yml`
  (push to `main` only; custom domain `public/CNAME` = hitesh.one)
- All content is Markdown in `src/content/` via Astro content collections
  (schemas in `src/content.config.ts`)
- A **local-only admin studio** (`admin/`, Express on :4322) manages content;
  it is never deployed and must stay absent from `dist/`
- Subject matter: robotics, perception, geometry, calibration, LiDAR,
  sensor fusion, spatial reasoning, and a *developing* (explicitly
  early-stage) embodied-AI research direction

## 2. Required reading order

Before substantial work, read in this order (all exist):

1. `docs/CODEX_HANDOFF.md` — the full handoff (branch map, design history, pending task)
2. `CLAUDE.md` — repo conventions and gotchas
3. `docs/PORTFOLIO_CONTEXT.md`
4. `docs/FRONTEND_REVAMP.md`
5. `docs/JOURNAL_PRESENTATION_AUDIT.md`
6. `docs/JOURNAL_CONTENT_CONTRACT.md` — authoring conventions + Research OS import contract
7. `docs/JOURNAL_CONTENT_CLEANUP.md` — deferred content fixes (do not execute unprompted)
8. `src/content.config.ts`
9. `package.json`

## 3. Branch safety

- **Never assume the current branch is `main`.** This repo does most of its
  work on long-lived local branches; inspect `git branch --show-current` and
  `git status --short` before editing anything.
- Never reset, clean, stash, discard, rebase, merge, push, or deploy without
  an explicit user request. Pushing `main` deploys the public site.
- Never switch branches automatically while the tree is dirty.
- Do not commit unrelated untracked files (`res.txt`, `artifacts/**` are
  intentionally uncommitted).
- Preserve branch experiments; recover old implementations from Git history
  (`git show <ref>:<path>`) instead of rewriting them from memory.

## 4. Current branch intent (verified 2026-07-17)

- Checked-out branch: `revamp/workstation-journal-live-v1`, created from the
  accepted Demo-card checkpoint `7b37632`.
- **Research Workstation Index Plus** now renders at `/` through
  `src/components/home/WorkstationHome.astro` and establishes the visual
  direction for the forthcoming sitewide redesign.
- `/design-lab/retro-workstation-plus` remains a noindexed reference route
  rendering the same shared component. Older design-lab variants remain.
- The approved shared Project Registry now renders at live `/projects`; its
  noindexed `/design-lab/workstation-work-index` comparison route remains.
  All ten live `/projects/[slug]` routes render the accepted shared Workstation
  Project Experience.
- Live `/demos` uses the accepted compact Demo gallery and all three live demo
  routes use the standardized viewer. Live `/blog` now uses the Workstation
  Writing index and shared modern editorial article experience while retaining
  the existing Journal rendering and authoring pipeline.
- Ten noindexed project-record prototypes render at
  `/design-lab/workstation-project/[slug]`, with a comparison index at
  `/design-lab/workstation-projects`. The accepted v2 design-lab routes also
  remain available for exact live-versus-prototype comparison.

## 5. Data safety

- Never modify `/home/hedwig/heetez/learning/paper_hub` (Research OS) unless
  explicitly requested; treat it as read-only reference material.
- Never modify `~/.research-os`. Never use personal Research OS data for
  testing. Never expose private notes, papers, inquiries, projects, writing
  drafts, or internal IDs.
- Never alter files under `/home/hedwig/Downloads` (e.g. `my_pfp.jpg`);
  prefer the copied, source-controlled assets (`src/assets/…`).
- Never test destructive admin actions against real content — use isolated
  fixtures and delete only the fixture.

## 6. Content safety

- Do not silently rewrite article or project bodies.
- Do not silently rename article files or change public URLs
  (`/blog/<filename>` is the URL).
- Do not replace broken scientific figures with generated imagery, and do
  not present generated illustrations as experimental output.
- Preserve all existing content unless deletion is explicitly requested.
- Keep the admin schemas (`admin/public/app.js`) compatible with
  `src/content.config.ts`.
- Unknown frontmatter keys must survive admin edits
  (`admin/lib/frontmatter.js` — covered by tests).

## 7. Design constraints (durable user preferences)

- No em dashes in authored copy.
- No saturated violet. No generic SaaS styling. No fake telemetry or fake
  live data. No generic AI marketing language.
- Avoid card grids, big rounded panels, glassmorphism, gradients, and
  gratuitous animation.
- Real project media is the only acceptable project evidence; generated
  conceptual imagery must be clearly labeled and used only where explicitly
  approved (currently: the editorial homepage hero on the revamp branch).
- Accessibility, reduced-motion support, and no-JavaScript fallbacks are
  requirements, not extras.
- The user validates the running interface manually; automated checks do not
  replace that.

Current primary visual direction: an **early-2000s research
workstation, gently modernized** — cool system-grey palette, graphite title
bar, dark-blue links, muted teal, restrained amber, square panels, 1px
borders, directory-like navigation, indexed project records, a personal
profile, and a useful right information rail. Approved modern details are
limited to: focus-topic tags, portrait flip, subtle record hover lift,
project thumbnail slideshows, and restrained animation.

## 8. Testing expectations

After meaningful changes:

- `npm run build` — static production build (output: `dist/`)
- `npm test` — Journal pipeline tests (node:test)
- `npm run test:browser` — browser tests (needs a served site and
  Playwright; skips cleanly when unavailable)

Also check: no-JavaScript rendering, reduced-motion behavior, mobile
overflow (no page-level horizontal scroll), keyboard focus visibility,
design-lab routes stay `noindex` + sitemap-excluded (`astro.config.mjs`
filters `/design-lab/`), admin absent from `dist/`, and static GitHub Pages
compatibility. Use isolated fixtures only. Report manual validation
separately from automated validation.

## 9. Documentation discipline

- Update `docs/CODEX_HANDOFF.md` after major decisions.
- Record the current branch and commit in handoff reports.
- Distinguish approved production work from experimental routes; never
  describe a prototype as live unless it actually renders at the production
  route.
- Never claim data was untouched without safely verifying it.

## 10. Current pending task

The live Workstation Writing index and shared article experience are complete
locally on `revamp/workstation-journal-live-v1`. All twelve articles have been
validated at desktop and mobile sizes; the Journal pipeline, admin round trip,
and Research OS authoring contract remain intact. Content cleanup remains
deferred to `docs/JOURNAL_CONTENT_CLEANUP.md`. The next task is undecided
pending user review. Do not rewrite Journal content, push, or deploy without a
specific request.
