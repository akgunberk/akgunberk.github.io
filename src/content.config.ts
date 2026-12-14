import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/*.{md,mdx}" }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(""),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    author: z.string().default("Berk Akgün"),
    draft: z.boolean().default(false),
    math: z.boolean().default(false),
    mermaid: z.boolean().default(false),
    featured: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: "**/*.{md,mdx}" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    year: z.coerce.string(),
    stack: z.array(z.string()).default([]),
    role: z.string().optional(),
    repo: z.url().optional(),
    live: z.url().optional(),
    status: z.enum(["active", "shipped", "archived", "wip"]).default("active"),
    accent: z.enum(["green", "cyan", "amber"]).default("green"),
    order: z.number().default(99),
    featured: z.boolean().default(false),
  }),
});

export const collections = { blog, projects };
