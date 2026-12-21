"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Play,
  X,
  Search,
  Gamepad2,
  FlaskConical,
  Map,
  Clapperboard,
  ArrowUp,
} from "lucide-react";
import { districts, games, labs, instagram } from "@/content/city";
import { categories } from "@/content/reels";
import { useCity } from "@/components/store";
import Hero, { Byte } from "@/components/Hero";
import { Logo, Follow } from "@/components/common";
import { createContext, useContext } from "react";
import type { Catalog } from "@/content/catalog";
import Link from "next/link";
import { Save, useSaved } from "./Bookmarks";
import { Weekly } from "./Playground";
import { Shelf } from "@/components/Shelf";
const Library = createContext<Catalog | null>(null);
function useLibrary() {
  return useContext(Library)!;
}
function Loading() {
  return (
    <div className="game inside" role="status">
      Loading…
    </div>
  );
}
const Game = dynamic(() => import("@/components/Game"), { loading: Loading });
const Lab = dynamic(() => import("@/components/Lab"), { loading: Loading });

function Watch() {
  const { reels, isPreview } = useLibrary();
  const [filter, set] = useState("All"),
    [query, search] = useState("");
  const open = useCity((s) => s.open);
  const saved = useSaved();
  const matches = reels
    .filter(
      (r) =>
        (filter === "All" ||
          r.category === filter ||
          (filter === "Saved" && saved.includes(r.instagramUrl))) &&
        [r.title, r.category, r.description, r.instagramUrl, ...r.tags]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase().trim()),
    )
    .sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) ||
        b.published.localeCompare(a.published),
    );
  return (
    <section id="watch" className="wrap">
      <div className="row">
        <h2>
          <Clapperboard />
          Watch
        </h2>
        <label className="search">
          <Search size={19} />
          <input
            type="search"
            placeholder="Search videos"
            aria-label="Search videos"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      {isPreview && (
        <p className="sample">
          Development previews only.{" "}
          <a href={instagram} target="_blank" rel="noreferrer">
            Watch CloudCity.ai on Instagram ↗
          </a>
        </p>
      )}
      {!isPreview && (
        <p className="sample">
          Featured on{" "}
          <a target="_blank" rel="noreferrer" href={instagram}>
            @cloudcity.ai ↗
          </a>
        </p>
      )}
      <div className="filters">
        {[
          "All",
          "Saved",
          ...categories.filter((c) => reels.some((r) => r.category === c)),
        ].map((c) => (
          <button key={c} aria-pressed={filter === c} onClick={() => set(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="reels">
        {matches.map((r) => (
          <button
            key={r.instagramUrl || r.title}
            onClick={() => open("reel-" + reels.indexOf(r))}
          >
            <img loading="lazy" src={r.thumbnail} alt="" />
            <span>
              <Play size={17} fill="white" />
              {r.featured ? "Featured" : ""}
            </span>
            <small>{r.category}</small>
            {r.title}
          </button>
        ))}
      </div>
      {!matches.length && (
        <p>
          {filter === "Saved"
            ? "Save videos in the player on this device."
            : "No matches."}{" "}
          <button
            onClick={() => {
              set("All");
              search("");
            }}
          >
            Show all videos
          </button>
        </p>
      )}
    </section>
  );
}
function Reel({ id }: { id: number }) {
  const { reels, isPreview, notes } = useLibrary();
  const r = reels[id],
    open = useCity((s) => s.open);
  const related = reels
    .filter((item) => item !== r)
    .sort(
      (a, b) =>
        Number(b.category === r.category) - Number(a.category === r.category),
    )
    .slice(0, 4);
  return (
    <div className="viewer">
      {r.videoUrl ? (
        <video
          key={r.videoUrl}
          playsInline
          controls
          autoPlay
          muted
          poster={r.thumbnail}
          src={r.videoUrl}
        >
          {r.captions && (
            <track kind="captions" src={r.captions} srcLang="en" default />
          )}
        </video>
      ) : (
        <iframe
          title={r.title}
          src={r.instagramUrl.split("?")[0].replace(/\/$/, "") + "/embed/"}
          allow="encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      )}
      <div>
        <small>
          {isPreview ? "Development preview" : r.published || "@cloudcity.ai"} ·{" "}
          {r.category}
        </small>
        <h2>{r.title}</h2>
        <Save id={r.instagramUrl || r.title} />
        <p>{r.description}</p>
        {notes
          .filter((n) => n.slug === r.note)
          .map((n) => (
            <a className="noteLink" key={n.slug} href={"/notes/" + n.slug}>
              Read · {n.title} ↗
            </a>
          ))}
        <a
          className="btn lime"
          href={r.instagramUrl || instagram}
          target="_blank"
          rel="noreferrer"
        >
          {r.instagramUrl ? "Open reel" : "CloudCity.ai"} on Instagram{" "}
          <ArrowUpRight />
        </a>
        {related.length > 0 && <h3>Up next</h3>}
        {related.map((item) => (
          <button
            className="option"
            key={item.title}
            onClick={() => open("reel-" + reels.indexOf(item))}
          >
            {item.title}
            <Play size={17} />
          </button>
        ))}
      </div>
    </div>
  );
}
function District({ id }: { id: number }) {
  const { reels, isPreview } = useLibrary();
  const { open, disco, party } = useCity(),
    d = districts[id];
  const [joke, setJoke] = useState(0);
  const jokes = [
    "My code runs perfectly. It’s the computer that keeps making mistakes.",
    "I told my Wi-Fi we needed space. Now it only works in the hallway.",
    "I asked AI to clear my calendar. It suggested quitting.",
  ];
  return (
    <div
      className={"district " + (id === 2 ? "dark" : "")}
      style={{ backgroundColor: d.color }}
    >
      <div className={"zoom " + (disco ? "party" : "")}>
        <img
          alt=""
          src="/city.webp"
          style={{
            transformOrigin: d.x + "% " + d.y + "%",
            left: (50 - d.x) * 0.75 + "%",
            top: "50%",
            translate: "0 -" + d.y + "%",
          }}
        />
      </div>
      <div className="inside">
        <div className="row">
          <button
            aria-label="Previous district"
            onClick={() => open("district-" + ((id + 5) % 6))}
          >
            <ChevronLeft />
          </button>
          <small>District 0{id + 1} / 06</small>
          <button
            aria-label="Next district"
            onClick={() => open("district-" + ((id + 1) % 6))}
          >
            <ChevronRight />
          </button>
        </div>
        <h2>{d.name}</h2>
        <p>{joke ? jokes[(joke - 1) % 3] : d.line}</p>
        {id === 4 && (
          <button className="option" onClick={() => setJoke(joke + 1)}>
            Another joke <ArrowRight />
          </button>
        )}
        {d.actions.map((a) => {
          const [type, n] = a.split("-"),
            i = Number(n),
            idx = reels.findIndex((r) => r.category === categories[i]);
          if (type === "reel" && idx < 0) return null;
          return (
            <button
              className="option"
              key={a}
              onClick={() => open(type === "reel" ? "reel-" + idx : a)}
            >
              {type === "lab"
                ? labs[i][0]
                : type === "game"
                  ? games[i][0]
                  : (isPreview ? "Preview · " : "Watch · ") + reels[idx].title}
              <ArrowRight size={18} />
            </button>
          );
        })}
        {id === 2 && (
          <button className="option" onClick={party}>
            Mysterious switch {disco ? "✦" : "?"}
          </button>
        )}
      </div>
    </div>
  );
}
function Overlay() {
  const { reels } = useLibrary();
  const { panel, open } = useCity(),
    ref = useRef<HTMLDialogElement>(null);
  const [type, n] = panel.split("-"),
    id = Number(n);
  const visible = !!panel;
  useEffect(() => {
    const dlg = ref.current!;
    if (visible) {
      dlg.showModal();
      document.body.style.overflow = "hidden";
    }
    return () => {
      dlg.close();
      document.body.style.overflow = "";
    };
  }, [visible]);
  useEffect(() => {
    if (panel) {
      ref.current?.scrollTo(0, 0);
      ref.current?.querySelector("button")?.focus({ preventScroll: true });
    }
  }, [panel]);
  return (
    <dialog
      ref={ref}
      aria-label={
        type === "game"
          ? games[id][0]
          : type === "lab"
            ? labs[id][0]
            : type === "reel"
              ? reels[id].title
              : districts[id]?.name
      }
      onCancel={() => open("")}
      onClick={(e) => {
        if (e.target === ref.current) open("");
      }}
    >
      <button className="close" aria-label="Close" onClick={() => open("")}>
        <X />
      </button>
      {panel && (
        <motion.div
          key={panel}
          initial={{ opacity: 0.5, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 330, damping: 25 }}
        >
          {type === "district" ? (
            <District id={id} />
          ) : type === "reel" ? (
            <Reel id={id} />
          ) : type === "game" ? (
            <Game id={id} />
          ) : (
            <Lab id={id} />
          )}
        </motion.div>
      )}
    </dialog>
  );
}
export default function Home({ data }: { data: Catalog }) {
  const { secret, open, unlock } = useCity();
  useEffect(() => {
    let keys = "";
    function key(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey)
        return;
      keys = (keys + e.key.toLowerCase()).slice(-4);
      if (keys === "byte") unlock();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [unlock]);
  return (
    <Library.Provider value={data}>
      <MotionConfig reducedMotion="user">
        <main>
          <Hero reelCount={data.reels.length} />
          <section className="wrap" id="explore">
            <h2>
              <Map />
              Explore CloudCity
            </h2>
            <div className="tiles">
              {districts.map((d, i) => (
                <motion.button
                  whileInView={{ y: 0 }}
                  initial={{ y: 14 }}
                  viewport={{ once: true }}
                  key={d.name}
                  style={{ backgroundColor: d.color }}
                  className={i === 2 ? "dark" : ""}
                  onClick={() => open("district-" + i)}
                >
                  <img loading="lazy" src={"/" + d.art + ".webp"} alt="" />
                  <small>0{i + 1} / District</small>
                  <h3>{d.name}</h3>
                  <ArrowUpRight />
                </motion.button>
              ))}
            </div>
          </section>
          <Watch />
          <Shelf notes={data.notes} />
          <div className="night">
            <section id="arcade" className="wrap">
              <h2>
                <Gamepad2 />
                CloudCity Arcade
              </h2>
              <Weekly />
              <div className="games">
                {games.slice(0, secret ? 6 : 5).map(([name], i) => (
                  <button key={name} onClick={() => open("game-" + i)}>
                    <img loading="lazy" src={"/game" + i + ".webp"} alt="" />
                    {name}
                    <span>
                      Play <Play size={16} fill="currentColor" />
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </div>
          <section id="experiments" className="wrap">
            <h2>
              <FlaskConical />
              Experiments
            </h2>
            <Link href="/playground" className="week blueprint">
              <img alt="" src="/game0.webp" />
              <div>
                <small>Build &amp; test</small>
                <h3>System Design Playground</h3>
                <p>
                  Scale a video feed, survive a ticket drop or speed up short
                  links.
                </p>
              </div>
              <ArrowRight />
            </Link>
            <div className="tiles">
              {labs.map(([name, line], i) => (
                <button
                  key={name}
                  style={{
                    backgroundColor: ["#bfdeff", "#dad0ff", "#ffcf90"][i],
                  }}
                  onClick={() => open("lab-" + i)}
                >
                  <small>Simulation 0{i + 1}</small>
                  <h3>{name}</h3>
                  <p>{line}</p>
                  <ArrowUpRight />
                </button>
              ))}
            </div>
          </section>
          <section id="about">
            <div className="wrap">
              <div>
                <h2>About CloudCity.ai</h2>
                <p>
                  We make short videos about AI, cloud computing and the
                  wonderfully weird stories behind everyday tech. BYTE built
                  this playground so you can try the ideas yourself. Please
                  don’t tell him we helped.
                </p>
                <Follow />
              </div>
              <Byte mini />
            </div>
            <footer>
              <Logo />
              <Link href="/creator">Creator dashboard</Link>
              <a href="#home">
                Back to top <ArrowUp size={18} />
              </a>
            </footer>
          </section>
        </main>
        <Overlay />
      </MotionConfig>
    </Library.Provider>
  );
}
