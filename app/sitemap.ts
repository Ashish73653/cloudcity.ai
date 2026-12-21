import { base } from "./site";
import { catalog } from "@/content/catalog";
export const revalidate = 60;
export default async function sitemap() {
  return [
    { url: base.href, priority: 1 },
    { url: new URL("/playground", base).href, priority: 0.9 },
    ...(await catalog()).notes.map((n) => ({
      url: new URL("/notes/" + n.slug, base).href,
      priority: 0.8,
    })),
  ];
}
