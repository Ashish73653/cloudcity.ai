import { cache } from "react";
import { notes } from "./notes";
import { previews, published } from "./reels";
import { validNote, validReel } from "./validation";
export const catalog = cache(async () => {
  const library = new Map(notes.map((n) => [n.slug, n]));
  const videos = new Map(published.map((r) => [r.instagramUrl, r]));
  const { SUPABASE_URL: base, SUPABASE_PUBLISHABLE_KEY: key } = process.env;
  if (base && key)
    try {
      const response = await fetch(
        new URL(
          "/rest/v1/cloudcity_library?select=kind,content&visible=eq.true&order=id.asc",
          base,
        ),
        {
          headers: { apikey: key },
          next: { revalidate: 60 },
          signal: AbortSignal.timeout(4000),
        },
      );
      if (!response.ok) throw Error(String(response.status));
      for (const { kind, content: c } of await response.json()) {
        if (!c) continue;
        if (kind === "note" && validNote(c)) library.set(c.slug, c);
        if (kind === "reel" && validReel(c)) videos.set(c.instagramUrl, c);
      }
    } catch {
      console.warn("CloudCity library unavailable. Using local content.");
    }
  return {
    notes: [...library.values()],
    reels: videos.size ? [...videos.values()] : previews,
    isPreview: !videos.size,
  };
});
export type Catalog = Awaited<ReturnType<typeof catalog>>;
