import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { publicNotebook } from "../lib/content";
export const GET: APIRoute = async ({ site }) =>
  rss({
    title: "Fredie Nyandiek’s Notebook",
    description: "Technical articles, notes and reflections.",
    site: site!,
    items: (await publicNotebook()).map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      pubDate: new Date(data.publishedAt!),
      link: `/notebook/${id}`,
      categories: data.tags,
    })),
  });
