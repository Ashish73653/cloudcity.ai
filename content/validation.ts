import { categories, type Reel } from "./reels";
import type { Note } from "./notes";
const url = (s: unknown) =>
  typeof s === "string" &&
  /^(https:\/\/[^/]|\/[a-z0-9_])/i.test(s) &&
  !/[\\\s]/.test(s);
const strings = (v: unknown) =>
  Array.isArray(v) && v.every((x) => typeof x === "string");
export function validNote(n: Note) {
  return (
    typeof n.slug === "string" &&
    /^[a-z0-9-]+$/.test(n.slug) &&
    strings([n.title, n.topic, n.summary]) &&
    (!n.steps || strings(n.steps)) &&
    (!n.art || /^[a-z0-9]+$/i.test(n.art)) &&
    (!n.pdf || url(n.pdf)) &&
    Array.isArray(n.sections) &&
    (n.sections.length || n.pdf) &&
    n.sections.every((s) => s && strings([s.heading, s.text]))
  );
}
export function validReel(r: Reel) {
  return (
    strings([r.title, r.description, r.published, r.instagramUrl]) &&
    strings(r.tags) &&
    categories.includes(r.category) &&
    /^https:\/\/(www\.)?instagram\.com\/(?:cloudcity\.ai\/)?(?:reel|p)\/[\w-]+\/?(?:\?.*)?$/i.test(
      r.instagramUrl,
    ) &&
    url(r.thumbnail) &&
    (!r.videoUrl || url(r.videoUrl)) &&
    (!r.captions || url(r.captions)) &&
    typeof r.featured === "boolean" &&
    (!r.note || typeof r.note === "string")
  );
}
