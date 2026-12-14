import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const work = defineCollection({
  loader: glob({ base: "./src/content/work", pattern: "*.md" }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    order: z.number().int(),
    repo: z.string(),
    repoUrl: z.string().url(),
    kicker: z.string(),
    headline: z.string(),
    metrics: z.array(z.object({ value: z.string(), label: z.string() })).min(1),
    caveat: z.string().optional(),
  }),
});

const notes = defineCollection({
  loader: glob({ base: "./src/content/notes", pattern: "*.md" }),
  schema: z.object({ title: z.string(), date: z.coerce.date(), linkedin: z.string().url() }),
});

export const collections = { work, notes };
