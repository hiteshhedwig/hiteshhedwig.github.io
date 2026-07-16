import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const ARTICLE_TYPES = [
  "Article",
  "Research note",
  "Technical explainer",
  "Tutorial",
  "Paper review",
  "Project retrospective",
  "Essay",
] as const;

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    // Added for the editorial redesign. All optional so every existing post
    // keeps rendering unchanged with sensible fallbacks (type -> "Article").
    type: z.enum(ARTICLE_TYPES).default("Article"),
    subtitle: z.string().optional(),
    featured: z.boolean().default(false),
    heroImage: z.string().optional(),
    heroAlt: z.string().optional(),
    // Journal hero system: none (typography-led) | contained (bounded wide
    // image) | diffused (image blends into the header background).
    // Defaults to "contained" when heroImage is set, "none" otherwise.
    heroMode: z.enum(["none", "contained", "diffused"]).optional(),
    heroCaption: z.string().optional(),
    heroPosition: z.string().optional(), // CSS object-position, e.g. "center 30%"
    updated: z.coerce.date().optional(),
    relatedProject: z.string().optional(), // projects collection id/slug
    bibliography: z.string().optional(), // .bib file; bare name resolves to src/content/bib/
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    status: z.enum(["Active", "Completed", "Open Source", "Archived"]),
    year: z.string(),
    tags: z.array(z.string()).default([]),
    order: z.number().default(99),
    demoVideo: z.string().optional(),
    demoPath: z.string().optional(),
    images: z
      .array(z.object({ src: z.string(), alt: z.string() }))
      .default([]),
    links: z
      .array(z.object({ label: z.string(), href: z.string() }))
      .default([]),
  }),
});

const videos = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/videos" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string(),
    youtubeId: z.string(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const bookmarks = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/bookmarks" }),
  schema: z.object({
    name: z.string(),
    icon: z.string().default("*"),
    order: z.number().default(99),
    items: z.array(
      z.object({
        title: z.string(),
        note: z.string(),
        url: z.string().optional(),
      })
    ),
  }),
});

const site = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/site" }),
  schema: z.object({
    type: z.enum(["about", "config"]),
    facts: z.array(z.string()).default([]),
    status: z.string().optional(),
    currentlyReading: z
      .object({
        title: z.string(),
        author: z.string(),
        progress: z.number(),
      })
      .optional(),
    socials: z
      .array(z.object({ label: z.string(), href: z.string() }))
      .default([]),
    quickLinks: z
      .array(z.object({ label: z.string(), href: z.string() }))
      .default([]),
    randomThought: z.string().optional(),
    footerQuote: z.string().optional(),
  }),
});

export const collections = { blog, projects, videos, bookmarks, site };
