"use client";
import { useState, useSyncExternalStore } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
const event = "cloudcity-saved";
function subscribe(fn: () => void) {
  window.addEventListener("storage", fn);
  window.addEventListener(event, fn);
  return () => {
    window.removeEventListener("storage", fn);
    window.removeEventListener(event, fn);
  };
}
function read() {
  try {
    return localStorage.getItem(event) || "[]";
  } catch {
    return "[]";
  }
}
export function useSaved(): string[] {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
export function Save({ id }: { id: string }) {
  const entries = useSaved(),
    saved = entries.includes(id);
  const [error, set] = useState(false);
  return (
    <button
      className="savePost"
      aria-pressed={saved}
      onClick={() => {
        try {
          localStorage.setItem(
            event,
            JSON.stringify(
              saved ? entries.filter((x) => x !== id) : [...entries, id],
            ),
          );
          window.dispatchEvent(new Event(event));
          set(false);
        } catch {
          set(true);
        }
      }}
    >
      {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
      {error ? "Storage blocked" : saved ? "Saved" : "Save"}
    </button>
  );
}
