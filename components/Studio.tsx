"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { categories, published, type Reel } from "@/content/reels";
import { notes, type Note } from "@/content/notes";
import { validNote, validReel } from "@/content/validation";
type Item = {
  id?: number;
  visible: boolean;
  kind: "note" | "reel";
  content: Note | Reel;
};
const defaults: Item[] = [
  ...notes.map((content) => ({
    kind: "note" as const,
    visible: true,
    content,
  })),
  ...published.map((content) => ({
    kind: "reel" as const,
    visible: true,
    content,
  })),
];
const key = (i: Item) =>
  "slug" in i.content ? i.content.slug : i.content.instagramUrl;
export default function Studio({
  url,
  apiKey,
}: {
  url: string;
  apiKey: string;
}) {
  const [client] = useState(() =>
    url && apiKey
      ? createClient(url, apiKey, {
          auth: { persistSession: false, detectSessionInUrl: false },
        })
      : null,
  );
  const [rows, list] = useState<Item[] | null>(null),
    [item, edit] = useState<Item>(),
    [kind, mode] = useState("note"),
    [busy, setBusy] = useState(false),
    [msg, say] = useState(""),
    [setup, ready] = useState("");
  useEffect(() => {
    if (!client) return;
    client
      .from("cloudcity_library")
      .select("id")
      .limit(0)
      .then(({ error }) =>
        ready(
          error
            ? "Library unavailable. Check the connection and run supabase/setup.template.sql in the SQL Editor."
            : "Library connected. Use your approved creator account.",
        ),
      );
  }, [client]);
  async function run(action: () => Promise<void>) {
    setBusy(true);
    say("");
    try {
      await action();
    } catch (e) {
      say(e instanceof Error ? e.message : "Request failed. Try again.");
    } finally {
      setBusy(false);
    }
  }
  async function refresh() {
    const { data, error } = await client!
      .from("cloudcity_library")
      .select("*")
      .order("id", { ascending: false });
    if (error) throw Error(error.message);
    list(data as Item[]);
  }
  async function login(f: FormData) {
    const { data, error } = await client!.auth.signInWithPassword({
      email: String(f.get("email")).trim(),
      password: String(f.get("password")),
    });
    if (error) throw Error(error.message);
    const access = await client!
      .from("cloudcity_creators")
      .select("user_id")
      .eq("user_id", data.user.id)
      .maybeSingle();
    if (!access.data) {
      await client!.auth.signOut({ scope: "local" });
      throw Error(
        "Creator access required. Check the setup SQL and confirmed email.",
      );
    }
    await refresh();
  }
  const article = kind === "note",
    n = item?.content as Note | undefined,
    r = item?.content as Reel | undefined;
  function choose(k: string, i?: Item) {
    say("");
    mode(k);
    edit(i);
  }
  async function save(f: FormData, visible: boolean) {
    const get = (k: string) => String(f.get(k) || "").trim(),
      file = f.get("asset") as File;
    const title = get("title"),
      asset = file?.size ? "/pending" : get("url");
    const content: Note | Reel = article
      ? {
          ...n,
          title,
          slug: get("slug"),
          topic: get("topic"),
          summary: get("summary"),
          pdf: asset || undefined,
          sections: get("article")
            .split(/^## +/m)
            .filter((x) => x.trim())
            .map((x) => {
              const [heading, ...rest] = x.trim().split(/\r?\n/);
              return rest.length
                ? { heading, text: rest.join("\n").trim() }
                : { heading: "", text: heading };
            }),
        }
      : {
          ...r,
          title,
          instagramUrl: get("instagram"),
          description: get("description"),
          published: get("date"),
          category: get("category") as Reel["category"],
          tags: get("tags")
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean),
          thumbnail: asset,
          videoUrl: get("video") || undefined,
          featured: f.has("featured"),
          note: get("note") || undefined,
        };
    if (!("slug" in content ? validNote(content) : validReel(content)))
      throw Error(
        "Provide article text or a PDF, or a valid Instagram post and cover. Links must use HTTPS or /paths.",
      );
    if (file?.size) {
      const types: Record<string, string> = {
        "application/pdf": "pdf",
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
      };
      if (
        !types[file.type] ||
        article !== (file.type === "application/pdf") ||
        file.size > 15728640
      )
        throw Error("Check file type and size (15 MB max).");
      const bucket = client!.storage.from("cloudcity-media"),
        path = crypto.randomUUID() + "." + types[file.type];
      const { error } = await bucket.upload(path, file);
      if (error) throw Error(error.message);
      const src = bucket.getPublicUrl(path).data.publicUrl;
      if ("slug" in content) content.pdf = src;
      else content.thumbnail = src;
    }
    const table = client!.from("cloudcity_library"),
      next = { kind, visible, content };
    const result = await (
      item?.id ? table.update(next).eq("id", item.id) : table.insert(next)
    )
      .select()
      .single();
    if (result.error) throw Error(result.error.message);
    edit(result.data as Item);
    await refresh();
    say(
      visible
        ? "Published. Allow a minute for the cache to update."
        : "Draft saved.",
    );
  }
  return (
    <main className="design studio">
      <Link href="/">← CloudCity.ai</Link>
      <h1>Creator dashboard</h1>
      {!rows ? (
        <form
          className="paper"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            void run(() => login(f));
          }}
        >
          <h3>Sign in to publish</h3>
          <p>{client ? setup : "Configure Supabase in the environment."}</p>
          <label>
            Email
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button className="btn lime" disabled={!client || busy}>
            Sign in
          </button>
        </form>
      ) : (
        <fieldset disabled={busy}>
          <div className="filters">
            <button onClick={() => choose("note")}>New article</button>
            <button onClick={() => choose("reel")}>New reel</button>
            <button
              onClick={() =>
                run(async () => {
                  await client!.auth.signOut({ scope: "local" });
                  list(null);
                  choose("note");
                })
              }
            >
              Sign out
            </button>
          </div>
          <div className="desk">
            <aside>
              {[
                ...rows,
                ...defaults.filter(
                  (d) => !rows.some((row) => key(row) === key(d)),
                ),
              ].map((row) => (
                <button key={key(row)} onClick={() => choose(row.kind, row)}>
                  <small>
                    {!row.id ? "Bundled" : row.visible ? "Published" : "Draft"}{" "}
                    · {row.kind}
                  </small>
                  {row.content.title}
                </button>
              ))}
            </aside>
            <form
              className="paper"
              key={item?.id || (item ? key(item) : kind)}
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                const publish =
                  (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                    "value",
                  ) === "publish";
                void run(() => save(f, publish));
              }}
            >
              <h3>{article ? "Article or PDF" : "Instagram reel"}</h3>
              <label>
                Title
                <input
                  name="title"
                  required
                  defaultValue={item?.content.title}
                />
              </label>
              {article ? (
                <>
                  <label>
                    Slug
                    <input
                      name="slug"
                      required
                      placeholder="my-first-note"
                      defaultValue={n?.slug}
                      readOnly={!!item}
                    />
                  </label>
                  <label>
                    Topic
                    <input name="topic" required defaultValue={n?.topic} />
                  </label>
                  <label>
                    Summary
                    <textarea
                      name="summary"
                      required
                      defaultValue={n?.summary}
                    />
                  </label>
                  <label>
                    Article · start headings with ##
                    <textarea
                      rows={12}
                      name="article"
                      defaultValue={n?.sections
                        .map(
                          (s) =>
                            (s.heading ? "## " + s.heading + "\n" : "") +
                            s.text,
                        )
                        .join("\n\n")}
                    />
                  </label>
                </>
              ) : (
                <>
                  <label>
                    Instagram post URL
                    <input
                      name="instagram"
                      required
                      defaultValue={r?.instagramUrl}
                      readOnly={!!item}
                    />
                  </label>
                  <label>
                    Description
                    <textarea
                      name="description"
                      required
                      defaultValue={r?.description}
                    />
                  </label>
                  <label>
                    Category
                    <select name="category" defaultValue={r?.category}>
                      {categories.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Tags, comma separated
                    <input name="tags" defaultValue={r?.tags.join(", ")} />
                  </label>
                  <label>
                    Post date
                    <input
                      type="date"
                      name="date"
                      defaultValue={r?.published}
                    />
                  </label>
                  <label>
                    Related note slug
                    <input name="note" defaultValue={r?.note} />
                  </label>
                  <label>
                    Authorized video URL (optional)
                    <input name="video" defaultValue={r?.videoUrl} />
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      name="featured"
                      defaultChecked={r?.featured}
                    />{" "}
                    Featured
                  </label>
                </>
              )}
              <label>
                {article ? "PDF" : "Cover"} URL
                <input
                  name="url"
                  defaultValue={article ? n?.pdf : r?.thumbnail}
                />
              </label>
              <label>
                Or upload {article ? "PDF" : "cover image"} · 15 MB max
                <input
                  type="file"
                  name="asset"
                  accept={
                    article
                      ? "application/pdf"
                      : "image/png,image/jpeg,image/webp"
                  }
                />
              </label>
              <p>
                Uploads are public, including draft attachments. Saving a draft
                takes the database version offline. Bundled originals remain
                visible.
              </p>
              <div className="filters">
                <button value="draft">Save draft</button>
                <button className="lime" value="publish">
                  Publish
                </button>
                {item?.id && (
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        confirm(
                          "Delete this database entry? Uploaded files will remain.",
                        )
                      )
                        void run(async () => {
                          const { error } = await client!
                            .from("cloudcity_library")
                            .delete()
                            .eq("id", item.id!);
                          if (error) throw Error(error.message);
                          choose("note");
                          await refresh();
                        });
                    }}
                  >
                    Delete
                  </button>
                )}
              </div>
            </form>
          </div>
        </fieldset>
      )}
      <p role="status">{busy ? "Working…" : msg}</p>
    </main>
  );
}
