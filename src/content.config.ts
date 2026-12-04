import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
const text = z.string().trim().min(1);
const base = {
  title: text,
  description: text,
  draft: z.boolean().default(true),
};
export const collections = {
  work: defineCollection({
    loader: glob({ pattern: "*.md", base: "./src/content/work" }),
    schema: ({ image }) =>
      z.object({
        ...base,
        category: z
          .enum([
            "Independent products",
            "Commercial work",
            "Personal projects",
            "Experiments",
          ])
          .optional(),
        kind: text.optional(),
        status: text.optional(),
        year: z.number().int().optional(),
        featuredOrder: z.number().int().positive().optional(),
        technologies: z.array(text).default([]),
        links: z
          .array(
            z.object({ label: text, url: z.url({ protocol: /^https?$/ }) }),
          )
          .default([]),
        image: z
          .object({ source: image(), alt: text, caption: text.optional() })
          .optional(),
      }),
  }),
  notebook: defineCollection({
    loader: glob({ pattern: "*.md", base: "./src/content/notebook" }),
    schema: z
      .object({
        ...base,
        type: z.enum(["Article", "Note", "Reflection"]),
        tags: z.array(text).default([]),
        publishedAt: z.iso.date().nullable().default(null),
        updatedAt: z.iso.date().optional(),
        featured: z.boolean().default(false),
      })
      .refine(
        (entry) => entry.draft || entry.publishedAt,
        "Public entries need a publication date",
      )
      .refine(
        (entry) =>
          !entry.updatedAt ||
          !entry.publishedAt ||
          entry.updatedAt >= entry.publishedAt,
        "Update date must follow publication",
      ),
  }),
};
