import Link from "next/link";
import Game from "@/components/Game";
export default function Missing() {
  return (
    <main className="missing">
      <h1>404 · Page escaped.</h1>
      <Link href="/">← Fly home</Link>
      <Game id={1} />
    </main>
  );
}
