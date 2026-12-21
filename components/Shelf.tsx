"use client";
import { useSaved } from "./Bookmarks";
import { useState } from "react";
import { BookOpen, ArrowUpRight, Search, Printer } from "lucide-react";
import type { Note } from "@/content/notes";
export function Print() {
  return (
    <button className="printNote" onClick={() => window.print()}>
      <Printer size={18} />
      Print / Save PDF
    </button>
  );
}
export function Shelf({ notes }: { notes: Note[] }) {
  const [topic, pick] = useState("All"),
    [query, set] = useState("");
  const saved = useSaved();
  const items = notes.filter(
    (n) =>
      (topic === "All" ||
        topic === n.topic ||
        (topic === "Saved" && saved.includes(n.slug))) &&
      [
        n.title,
        n.summary,
        n.topic,
        ...n.sections.flatMap((s) => [s.heading, s.text]),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  return (
    <section id="notes" className="wrap">
      <div className="row">
        <h2>
          <BookOpen />
          BYTE’s notes
        </h2>
        <label className="search">
          <Search size={18} />
          <input
            aria-label="Search notes"
            type="search"
            placeholder="Search notes"
            value={query}
            onChange={(e) => set(e.target.value)}
          />
        </label>
      </div>
      <div className="filters">
        {["All", "Saved", ...new Set(notes.map((n) => n.topic))].map((t) => (
          <button key={t} aria-pressed={topic === t} onClick={() => pick(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="shelf">
        {items.map((n) => (
          <a key={n.slug} href={"/notes/" + n.slug}>
            <img
              loading="lazy"
              src={"/" + (n.art || "byte") + ".webp"}
              alt=""
            />
            <div>
              <small>
                {n.topic}
                {n.pdf ? " · PDF" : ""}
              </small>
              <h3>{n.title}</h3>
              <p>{n.summary}</p>
            </div>
            <ArrowUpRight />
          </a>
        ))}
      </div>
      {!items.length && (
        <button
          className="noteLink"
          onClick={() => {
            set("");
            pick("All");
          }}
        >
          {topic === "Saved"
            ? "Save articles in the reader on this device. Show all notes"
            : "No matches. Show all notes"}
        </button>
      )}
    </section>
  );
}
