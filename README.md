# CloudCity.ai

An interactive Next.js city with arcade games, Instagram videos, reading notes, weekly system design challenges and an optional Supabase creator dashboard.

## Run locally

Use Node.js 24 and npm. From PowerShell in `D:\CloudCity-Web` run the following commands.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [localhost:3000](http://localhost:3000). This workspace already has dependencies installed. Use `npm.cmd ci` for a fresh checkout.

## Playground and saved items

Open [the playground](http://localhost:3000/playground) to change capacity, cache hits and server availability in three simplified models. [Weekly challenges](http://localhost:3000/playground#weekly) rotate on Monday at midnight UTC across twelve scenarios. Adjust the servers, database shards and cache, then check the solution. Wins and bookmarks stay in this browser. Look under Saved in Watch or Notes. Clearing site data clears them.

## BYTE’s notes and the optional Supabase library

Open [the shelf](http://localhost:3000/#notes). Edit content/notes.ts for articles. Each has a stable slug, topic, title, summary, optional art (a WebP basename under public), optional steps, and sections of heading and text. Add a PDF under public/notes/ and set pdf to its path starting with /notes/. Use an empty sections array for PDF-only entries. Article readers can also print or save an article as a PDF from their browser. Search covers text fields, excluding the contents of attached PDFs.

Set a reel’s optional note field to the article slug, for example "load-balancing". The video viewer links to that note and the article links back to matching published Instagram posts. The website uses curated links and authorized media. It does not scrape Instagram or auto-import the account.

### Publish without rebuilding

1. In [Supabase](https://supabase.com/dashboard), open the configured project. Under Authentication → Users create a confirmed user with your creator email and a strong password, or use an existing confirmed user you control.
2. Open [supabase/setup.template.sql](supabase/setup.template.sql). Replace REPLACE_WITH_AUTH_EMAIL in the creator_email declaration with the confirmed email. Run the whole file once in SQL Editor as the project owner. This replaces the older library-only setup. It creates the library, creator allowlist, public cloudcity-media bucket and row-level access policies in one transaction. If you used the earlier SQL, leave the existing table in place. Duplicate slugs or post URLs must be resolved before the unique index can be created.
3. Configure SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in .env locally and in the deployment environment before building. Use a publishable key only. Restart the server after changing environment variables.
4. Visit [Creator dashboard](http://localhost:3000/creator). Sign in with the confirmed account. A reload requires another sign-in. Create an article or reel, choose a file if needed and save a draft or publish. Article slugs use lowercase letters, numbers and hyphens. For headings use ## followed by a space and heading text on its own line. Bundled originals can be overridden. Taking an override offline or deleting it restores the original. Edit the local content files to remove a bundled original permanently.
5. Uploads are public even on drafts. Only use media cleared for public distribution. PDF and JPEG, PNG or WebP uploads have a 15 MB limit. Deleting the record leaves files in Storage. Use Storage in Supabase to remove unneeded files. No visitor accounts are necessary.

The server requests published entries via the [Supabase Data API](https://supabase.com/docs/guides/api/creating-routes) with 60-second revalidation. Remote entries override local ones with the same slug or Instagram URL. If the service fails, local entries remain available. The first valid published reel hides the demo catalog. Public media links must remain accessible. Hiding a row does not revoke access to an already public file.

Example note JSON

~~~json
{
 "slug": "queue-depth",
 "topic": "System design",
 "title": "How fast does a queue grow?",
 "summary": "Compare arrival and service rates.",
 "steps": ["Producer", "Queue", "Worker"],
 "sections": [{"heading":"A busy minute","text":"If 12 jobs arrive each second and only 10 finish, 120 more jobs are waiting after a minute."}]
}
~~~

## Publish reels

Edit the `published` array in [content/reels.ts](content/reels.ts). Save authorized media in `public/reels/` or use direct HTTPS media links. Replace the example fields below with values for an actual release.

```ts
export const published: Reel[] = [
  {
    title: "TITLE",
    description: "DESCRIPTION",
    category: "Cloud Computing",
    tags: ["cloud", "servers"],
    thumbnail: "/reels/cover.webp",
    instagramUrl: "https://www.instagram.com/reel/REPLACE_WITH_SHORTCODE/",
    videoUrl: "/reels/clip.mp4",
    captions: "/reels/clip.en.vtt",
    published: "YYYY-MM-DD",
    featured: true,
  },
]
```

- The first published entry removes development previews from Watch, Surprise Me and the district menus. The Instagram profile link lives in [content/city.ts](content/city.ts).
- Omit `videoUrl` and `captions` for an Instagram-only post. The viewer loads Instagram’s embed on demand and includes a direct post link. Leave published empty if the date is unknown. Supply a direct, authorized vertical MP4 for inline playback. Add WebVTT captions for spoken content.
- Select a category from `categories`. The Watch page puts featured items first and sorts by date. A district links to the first matching release in file order. Put your preferred release first for that category.
- Rebuild after content edits. For a future CMS, adapt its records to the existing `Reel` type when building the catalog. Keep any private API credentials on the server.

## Production

On Vercel, choose Next.js and Node 24.x. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY for Preview and Production before deploying. Leave SITE_URL unset to use the Vercel production domain automatically with system environment variables enabled. Set SITE_URL to your preferred public HTTPS origin for a custom domain or other host. Never upload .env or a personalized SQL file. Skip the SQL setup if you already ran setup.sql. The local default is `http://localhost:3000`. The build uses this value for the sitemap, robots and Open Graph image. The example below uses a reserved example domain.

```powershell
$env:SITE_URL = "https://your-domain.example"
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd start
```

On a Node host, configure Node 24, install with `npm ci`, build with `npm run build`, and start with `npm start` behind HTTPS. On a managed Next.js host import the project, configure the environment as above, then deploy with the Next.js preset. Check `/sitemap.xml`, `/robots.txt` and `/social.jpg` after deployment. No deployment is performed by these local checks.

The supplied brief did not include official logo artwork. Replace the reconstruction in [components/common.tsx](components/common.tsx) and [app/icon.svg](app/icon.svg) with the official artwork when available.

## Tests

After the production build, run the following with an installed Google Chrome.

```powershell
$env:CHROME_CHANNEL = "chrome"
npm.cmd test
```

Alternatively leave `CHROME_CHANNEL` unset and install Chromium once with `npx playwright install chromium`. Playwright starts a local production server on port 3100. Set `BASE_URL` to test a running instance. The Watch tests verify the five featured post URLs and related notes without depending on live Instagram responses.

## How it works

- The homepage is a layered WebP diorama with spring parallax, animated objects, six button targets and camera moves into the district views. This choice keeps the city usable immediately on phones without starting a 3D renderer. It uses fixed viewpoints. Full orbit controls are available in the neural network experiment.
- The traffic lab uses a meshopt-compressed GLB. Both 3D labs load on demand on larger WebGL2 devices and provide button or SVG equivalents for small screens, reduced motion and low CPU counts.
- The games use real DOM buttons, SVG and local TypeScript rules in [components/engine.ts](components/engine.ts). The boards support keyboard focus and touch. The timers pause when the tab is hidden. Scores stay in local storage. Share uses the native share sheet or clipboard and shows selectable text if neither is available.
- Tap BYTE five times, tune the satellite, visit the drone and satellite in either order, type `BYTE` outside a search field, or check the mysterious switch in Digital Dark Alley. The secret game stays unlocked for the current page session. An unknown URL opens the playable 404.
- To regenerate the GLB or social card run `node scripts/rack.mjs` or `node scripts/social.mjs`. To regenerate the development shorts run `node scripts/previews.mjs` with FFmpeg on PATH. The media scripts use the same Chrome channel as the test suite.

[Asset credits and licenses](ASSET_CREDITS.md) · [Artwork prompts and files](ART_DIRECTION.md)

