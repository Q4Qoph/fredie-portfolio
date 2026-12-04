import { getCollection } from "astro:content";
export const publicWork = async () =>
  (await getCollection("work", ({ data }) => !data.draft)).sort(
    (a, b) =>
      (a.data.featuredOrder ?? Infinity) - (b.data.featuredOrder ?? Infinity) ||
      a.data.title.localeCompare(b.data.title),
  );
export const publicNotebook = async () => {
  const today = new Date().toISOString().slice(0, 10);
  return (
    await getCollection(
      "notebook",
      ({ data }) =>
        !data.draft && !!data.publishedAt && data.publishedAt <= today,
    )
  ).sort(
    (a, b) =>
      b.data.publishedAt!.localeCompare(a.data.publishedAt!) ||
      a.id.localeCompare(b.id),
  );
};
export const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(date));
export const readingTime = (body: string) =>
  Math.max(1, Math.ceil((body.match(/[\p{L}\p{N}]+/gu)?.length ?? 0) / 225));
