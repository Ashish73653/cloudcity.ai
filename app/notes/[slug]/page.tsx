import { Save } from "@/components/Bookmarks";
import Link from "next/link";
import { notFound } from "next/navigation";
import { catalog } from "@/content/catalog";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import { Print } from "@/components/Shelf";
export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };
async function find({ params }: Props) {
  const { slug } = await params;
  const data = await catalog();
  const note = data.notes.find((n) => n.slug === slug);
  if (!note) notFound();
  return { ...data, note };
}
export async function generateMetadata(props: Props) {
  const { note } = await find(props);
  return { title: note.title + " | CloudCity.ai", description: note.summary };
}
export default async function Reader(props: Props) {
  const { note: n, notes, reels, isPreview } = await find(props);
  const next = notes[(notes.indexOf(n) + 1) % notes.length];
  const clips = reels.filter((r) => r.note === n.slug && r.instagramUrl);
  return (
    <main className="reader">
      <div className="row">
        <Link href="/#notes">
          <ArrowLeft size={20} />
          All notes
        </Link>
        <Save id={n.slug} />
        {!!n.sections.length && <Print />}
      </div>
      <article>
        <header>
          <img alt="" src={"/" + (n.art || "byte") + ".webp"} />
          <small>CloudCity.ai / {n.topic}</small>
          <h1>{n.title}</h1>
          <p>{n.summary}</p>
        </header>
        {n.steps && (
          <ol aria-label="Flow">
            {n.steps.map((step, i) => (
              <li key={i}>
                {i > 0 && <ArrowRight size={17} />}
                {step}
              </li>
            ))}
          </ol>
        )}
        {n.pdf && (
          <a
            className="noteLink"
            href={n.pdf}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FileText />
            Open original PDF ↗
          </a>
        )}
        {n.sections.map((s, i) => (
          <section key={i}>
            <h2>{s.heading}</h2>
            <p>{s.text}</p>
          </section>
        ))}
        {!isPreview &&
          clips.map((r) => (
            <a
              key={r.instagramUrl}
              className="noteLink"
              href={r.instagramUrl}
              target="_blank"
              rel="noreferrer"
            >
              Watch on Instagram · {r.title} ↗
            </a>
          ))}
      </article>
      <a className="nextNote" href={"/notes/" + next.slug}>
        Read next · {next.title}
        <ArrowRight />
      </a>
    </main>
  );
}
