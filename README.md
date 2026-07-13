# hitesh.one

Personal portfolio and knowledge-sharing website. Built with [Astro](https://astro.build) + [Tailwind CSS](https://tailwindcss.com).

## This repo is two things

1. **The portfolio site** — the actual Astro + Tailwind site that gets built to static HTML and deployed to `hitesh.one` via GitHub Pages. Everything under `src/` and `public/`.
2. **The admin panel** — a local-only content studio (`admin/`) that gives you a GUI for writing/editing everything on the site instead of hand-editing markdown files. It runs on your machine only (`http://localhost:4322`), is never built or deployed, and has zero effect on the live site by itself — it just writes the same markdown files under `src/content/` that the site reads. See [Admin Panel](#admin-panel) below for exactly what it can do.

You can use either one: hand-edit markdown (see [Adding Content](#adding-content)) or use the admin panel. **The admin panel is the recommended way** — it validates fields against the same schema the site uses, handles image uploads and filenames for you, and can commit/push for you when you're done.

## Quick Start

```bash
npm install
npm run dev        # starts the site's dev server at http://localhost:4321
npm run build      # builds the static site to ./dist
npm run preview    # preview the build locally
npm run admin      # starts BOTH the site dev server AND the admin panel together
npm run admin:server  # starts ONLY the admin panel, at http://localhost:4322
```

Most of the time you want `npm run admin` — it gives you the admin panel to write in, plus a live preview of the site at `:4321` right next to it.

## Project Structure

```
src/
├── content/              ← ALL your content lives here (markdown)
│   ├── blog/
│   ├── projects/
│   ├── videos/
│   ├── bookmarks/
│   └── site/
├── components/
├── layouts/
├── pages/
├── styles/
└── content.config.ts     ← schema definitions for content
public/
├── images/               ← put your images here
│   └── projects/
├── favicon.svg
└── favicon.ico
```

---

## Admin Panel

The admin panel lives in `admin/` and is a small **local-only** web app: an Express server (`admin/server.js`, port 4322) plus a single-page dashboard (`admin/public/index.html` + `app.js` + `styles.css`) using the [EasyMDE](https://github.com/Ionaru/easy-markdown-editor) markdown editor. It is **not part of the deployed site** — it doesn't get built, doesn't ship to `dist/`, and isn't reachable once the site is on GitHub Pages. All it does is read and write the exact same files under `src/content/` and `public/` that you could otherwise edit by hand; the site (`npm run dev` / `npm run build`) never talks to it directly.

Start it with `npm run admin` (runs alongside the site dev server) or `npm run admin:server` (admin only), then open `http://localhost:4322`.

The dashboard sidebar has three groups — **Write**, **Site**, and **Publish** — which map directly to what it controls:

### Write — the four content collections

For **Blog posts**, **Projects**, **Videos**, and **Bookmarks**, the admin panel gives you:

- **List view** for each type — every entry, with a live count and an "archive (N)" link.
- **Create / edit form**, auto-generated from a schema defined in `admin/public/app.js` (`SCHEMAS`) that mirrors `src/content.config.ts` field-for-field — title, dates, tags, status, order, links, images, etc. — so you can't save a file with a field the site's zod schema would reject.
- **EasyMDE markdown editor** for the body text, with drag-and-drop image upload built in (see below) and a fullscreen toggle (Esc to exit).
- **Filename handling** — the panel suggests a filename for you (date-prefixed `YYYY-MM-DD-slug.md` for blog/videos, plain `slug.md` for projects/bookmarks) based on the title you type, matching the convention the site's routing depends on, so you never have to slugify anything by hand.
- **Tag autocomplete** — pulls the full set of tags already used across a collection's existing files, so you can reuse an existing tag instead of accidentally creating a near-duplicate.
- **Drafts & autosave** — a "save draft" button sets `draft: true` on blog posts/videos. While you're editing, autosave runs every 20 seconds: to your browser's `localStorage` for a brand-new entry that hasn't been saved yet, or to disk (as a real draft file) once it has a filename. If you close the tab mid-edit, the list page shows a "resume / discard" banner next time you open that content type.
- **Archive (soft-delete)** — clicking "archive" on an entry doesn't delete it; it moves the file to `src/content/_archive/<type>/<filename>`, a folder that sits outside every collection's glob pattern in `content.config.ts`, so Astro simply stops seeing it — the file and all its history stay on disk. The "archive (N)" link opens a dedicated view where you can **restore** an archived entry back into the live collection, or **permanently delete** it (hard-delete, only available from this archive view — there's no one-click permanent delete from the main list).
- **Project-specific: demo import** — on a project's edit form, you can point the panel at a local folder containing a built interactive demo (an `index.html` + assets); it inspects the folder (file count, total size, entry point) and, on confirm, copies it into `public/demo-assets/<project-slug>/`, wiring up the project's `demoPath` field automatically. From the same form you can also **optimize** a demo's images (shells out to the `cwebp` CLI to convert JPG/PNG → WebP in place and rewrites any `.jpg`/`.png` references inside the demo's own HTML/JS/JSON files) or **delete** the demo's asset folder entirely.

### Site — the two singleton pages

- **About & bio** (`src/content/site/about.md`) — your bio text (markdown body) plus the "A few things about me" fact list, shown on `/about`.
- **Sidebar & config** (`src/content/site/config.md`) — everything that drives the homepage sidebar and footer: current `status` line, `currentlyReading` (title/author/progress %), `socials` links (footer), `quickLinks` (sidebar), `randomThought`, and `footerQuote`.

### Publish — pushing your changes live

- **Push to GitHub** — shows `git status` for the working tree, grouped by category (content, assets, other), lets you pick which changed files to include, write a commit message, and commit (optionally push in the same step) directly from the browser. This calls `git` on your machine via the admin server — it's a convenience wrapper around the exact same `git add` / `git commit` / `git push` you'd run yourself, using whatever remote/branch your local checkout already has configured. Nothing here talks to GitHub Actions directly; pushing to `main` is what triggers the real deploy workflow (see [Deployment](#deployment)).

### Also handles

- **Image uploads** — any image you drag into the EasyMDE editor (or upload via a project's `images` field) is saved to `public/images/<type>/` with an auto-generated, collision-safe filename, and the markdown/frontmatter reference is inserted for you automatically.

### What it does *not* do

- It never touches `dist/`, never runs `astro build`, and isn't included in the GitHub Actions deploy workflow — it's a writing tool, not a deploy tool.
- It only manages the five content collections and the two site singleton files — it doesn't edit `.astro` components, layouts, or styles. Design/code changes still require editing the source files directly.
- If you add or change a field in `src/content.config.ts`, the admin panel's form for that collection (`SCHEMAS`/`SITE_SCHEMAS` in `admin/public/app.js`) has to be updated to match by hand — the two aren't automatically kept in sync.

---

## Adding Content

Everything below can also be done by hand-editing markdown files directly in `src/content/` — useful if you don't want to run the admin panel, or want to script/batch-edit content. No code changes needed — just add a file and rebuild.

### Blog Post

Create a file in `src/content/blog/`:

**Filename format:** `YYYY-MM-DD-slug.md` (e.g. `2026-04-18-my-new-post.md`)

```markdown
---
title: "Your Post Title"
date: 2026-04-18
summary: "A one-line summary shown on the blog listing page."
tags: ["Robotics", "Tutorial"]
draft: false                # set to true to hide from the site
---

Your full blog post content here. Supports all markdown:

## Headings

**Bold**, *italic*, `inline code`, [links](https://example.com)

- Bullet lists
- Like this

> Blockquotes work too

![Alt text](/images/my-image.jpg)
```

### Project

Create a file in `src/content/projects/`:

**Filename format:** `slug.md` (e.g. `my-cool-robot.md`) — the filename becomes the URL `/projects/my-cool-robot`

```markdown
---
title: "My Cool Robot"
description: "Short one-liner shown on the project listing page."
status: Active              # Active | Completed | Open Source | Archived
year: "2026"
tags: ["Python", "ROS2"]
order: 1                    # lower = shown first on listing page
demoVideo: "youtube_id"     # optional — just the ID, not the full URL
images:                     # optional
  - src: "/images/projects/robot-photo.jpg"
    alt: "Description of the image"
  - src: "https://example.com/external-image.jpg"
    alt: "External images work too"
links:                      # optional
  - label: GitHub
    href: "https://github.com/you/repo"
  - label: Paper
    href: "https://arxiv.org/..."
---

Detailed project writeup here. This is the body shown on the
individual project detail page. Use full markdown — headings,
images, code blocks, whatever you need.
```

### Video

Create a file in `src/content/videos/`:

**Filename format:** `YYYY-MM-DD-slug.md`

```markdown
---
title: "Video Title"
date: 2026-04-18
description: "Short description shown on the videos page."
youtubeId: "dQw4w9WgXcQ"   # just the ID from the YouTube URL
tags: ["Tutorial", "SLAM"]
draft: false
---
```

The body content is optional for videos — the page uses the frontmatter fields.

### Bookmark Category

Create a file in `src/content/bookmarks/`:

**Filename format:** `category-name.md` (e.g. `robotics.md`)

```markdown
---
name: "Category Name"
icon: "~"                   # single character shown before the heading
order: 1                    # lower = shown first
items:
  - title: "Resource Name"
    note: "Short description."
    url: "https://example.com"    # optional — makes the title a link
  - title: "Another Resource"
    note: "Another description."
---
```

### About Page & Site Config

**Bio & fun facts** — edit `src/content/site/about.md`:

```markdown
---
type: about
facts:
  - "Fun fact one"
  - "Fun fact two"
---

Your bio text here in markdown. Supports **bold**, *italic*, links, etc.
```

**Sidebar, socials, status** — edit `src/content/site/config.md`:

```markdown
---
type: config
status: "What you're currently up to"
currentlyReading:
  title: "Book Title"
  author: "Author Name"
  progress: 62              # percentage (0-100)
socials:
  - label: GitHub
    href: "https://github.com/you"
  - label: Twitter
    href: "https://twitter.com/you"
  - label: Email
    href: "mailto:you@example.com"
  - label: LinkedIn
    href: "https://linkedin.com/in/you"
quickLinks:
  - label: GitHub
    href: "https://github.com/you"
  - label: Bookmarks
    href: "/bookmarks"
randomThought: "A random thought shown in the sidebar."
footerQuote: "Quote shown in the footer."
---
```

---

## Images

Put images in `public/images/`. They're served from the root:

```
public/images/projects/my-photo.jpg  →  /images/projects/my-photo.jpg
```

Reference them in frontmatter or markdown:

```markdown
# In frontmatter
images:
  - src: "/images/projects/my-photo.jpg"
    alt: "My photo"

# In markdown body
![My photo](/images/projects/my-photo.jpg)
```

External URLs work too — just use the full `https://...` URL.

---

## Common Tasks

| I want to... | Do this |
|---|---|
| Add a blog post | Create `src/content/blog/YYYY-MM-DD-slug.md` |
| Add a project | Create `src/content/projects/slug.md` |
| Add a video | Create `src/content/videos/YYYY-MM-DD-slug.md` |
| Add bookmark category | Create `src/content/bookmarks/name.md` |
| Add a bookmark to existing category | Edit the category's `.md` file, add to `items` |
| Update my bio | Edit `src/content/site/about.md` |
| Update sidebar status | Edit `src/content/site/config.md` → `status` |
| Update reading progress | Edit `src/content/site/config.md` → `currentlyReading` |
| Change social links | Edit `src/content/site/config.md` → `socials` |
| Hide a draft post | Set `draft: true` in the post's frontmatter |
| Change project order | Set `order: N` in the project's frontmatter |
| Add project images | Add to `images` array in the project's frontmatter |
| Add project demo video | Set `demoVideo: "youtube_id"` in frontmatter |

---

## Tech Stack

- **Astro v6** — static site generator
- **Tailwind CSS v4** — styling
- **Content Collections** — type-safe markdown content with schema validation
- **Google Fonts** — Lora (serif), Inter (sans), JetBrains Mono (mono)

## Deployment

The site builds to static HTML in `./dist`. Deploy anywhere that serves static files:

```bash
npm run build
# upload ./dist to your host
```

Works out of the box with Vercel, Netlify, Cloudflare Pages, or GitHub Pages.
