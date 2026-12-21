"use client";
import { useEffect, useState, useRef } from "react";
import {
  Menu,
  X,
  Play,
  Dices,
  ChevronDown,
  Plus,
  Compass,
  ArrowRight,
} from "lucide-react";
import { motion, useReducedMotion, useSpring } from "motion/react";
import { sections, districts } from "@/content/city";

import { Logo, Follow, Sound } from "./common";
import { useCity, beep } from "./store";

function Header() {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") setMenu(false);
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  return (
    <header>
      <Logo />
      <button
        className="menu"
        aria-label="Menu"
        aria-expanded={menu}
        onClick={() => setMenu(!menu)}
      >
        {menu ? <X /> : <Menu />}
      </button>
      <nav className={menu ? "expanded" : ""} aria-label="Main">
        {sections.map((name) => (
          <a
            key={name}
            href={"#" + name.toLowerCase()}
            onClick={() => setMenu(false)}
          >
            {name}
          </a>
        ))}
        <Follow />
      </nav>
      <Follow />
    </header>
  );
}
const quotes = [
  "I live in the cloud. Rent is surprisingly expensive.",
  "You have 47 tabs open, don’t you?",
  "Downloading common sense… failed.",
  "I’m an AI. Obviously I have trust issues.",
  "Fine. You found my emergency dance routine!",
  "Psst… try typing BYTE.",
];
export function Byte({ mini = false }: { mini?: boolean }) {
  const [count, tap] = useState(0),
    [talk, say] = useState(false),
    [sleep, nap] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => nap(true), 35000);
    const hide = setTimeout(() => say(false), 3600);
    return () => {
      clearTimeout(t);
      clearTimeout(hide);
    };
  }, [count]);
  const mood = sleep
    ? "sleep"
    : talk
      ? ["walk", "confused", "glitch", "fly", "dance", "dance"][(count - 1) % 6]
      : "";
  return (
    <div className={"byte " + (mini ? "mini " : "") + mood}>
      <button
        aria-label="Talk to BYTE"
        onClick={() => {
          beep(330 + (count % 6) * 90);
          nap(false);
          tap(count + 1);
          say(true);
        }}
      >
        <img
          src="/byte.webp"
          width="533"
          height="622"
          alt="BYTE, the waving cloud robot"
        />
        <i />
        <i />
      </button>
      {talk ? (
        <span role="status">{quotes[(count - 1) % 6]}</span>
      ) : sleep ? (
        <b>Zzz…</b>
      ) : (
        !mini && (
          <b>
            Meet BYTE!
            <svg
              viewBox="0 0 58 44"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            >
              <path d="M3 39Q35 40 49 5M34 13L50 4L53 21" />
            </svg>
          </b>
        )
      )}
    </div>
  );
}
function World() {
  const { open, party, unlock } = useCity();
  const [error, setError] = useState(false);
  const [found, find] = useState("");
  const reduced = useReducedMotion();
  const x = useSpring(0),
    y = useSpring(0);
  useEffect(() => {
    const t = setInterval(() => setError(true), 27000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (error) {
      const t = setTimeout(() => setError(false), 3000);
      return () => clearTimeout(t);
    }
  }, [error]);
  function discover(item: string) {
    if (found && found !== item) {
      find("");
      unlock();
    } else {
      find(item);
      if (item === "satellite") party();
      else open("lab-2");
    }
  }
  return (
    <div
      className="world"
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set(((e.clientX - r.left) / r.width - 0.5) * 15);
        y.set(((e.clientY - r.top) / r.height - 0.5) * 16);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <svg
        className="trail"
        aria-hidden
        viewBox="0 0 900 700"
        fill="none"
        stroke="white"
        strokeWidth="2"
        strokeDasharray="8 9"
      >
        <path d="M103 97 C233 -8 401 245 597 122 S919 92 828 244 M50 332C-98 374 18 634 246 582 S953 689 833 450" />
      </svg>
      <motion.div className="island" style={{ x, y }}>
        <img
          className="town"
          fetchPriority="high"
          src="/city.webp"
          width="1402"
          height="1122"
          alt="CloudCity, a miniature floating city of computers and sky trains"
        />
        {districts.map(({ name, x, y }, i) => (
          <button
            key={name}
            className={"spot s" + i}
            aria-label={name}
            style={{ left: x + "%", top: y + "%" }}
            onClick={() => open("district-" + i)}
          >
            <i>
              <Plus size={17} strokeWidth={3.4} />
            </i>
            <span>{name}</span>
          </button>
        ))}
        {error && <span className="error">Error 418. I’m a teapot.</span>}
      </motion.div>
      <button
        className="drone"
        aria-label="Inspect delivery drone"
        onClick={() => discover("drone")}
      >
        <img src="/drone.webp" alt="" />
      </button>
      <button
        className="satellite"
        aria-label="Tune satellite"
        onClick={() => discover("satellite")}
      >
        <img src="/satellite.webp" alt="" />
      </button>
      <motion.div
        className="pilot"
        style={{ x: reduced ? 0 : x, y: reduced ? 0 : y }}
      >
        <Byte />
      </motion.div>
    </div>
  );
}
export default function Hero({ reelCount }: { reelCount: number }) {
  const { open, disco } = useCity();
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = hero.current!;
    const observer = new IntersectionObserver(([entry]) =>
      el.classList.toggle("paused", !entry.isIntersecting),
    );
    observer.observe(el);
    const mini = document.querySelector(".mini");
    if (mini) {
      const miniObserver = new IntersectionObserver(([entry]) =>
        mini.classList.toggle("paused", !entry.isIntersecting),
      );
      miniObserver.observe(mini);
      return () => {
        observer.disconnect();
        miniObserver.disconnect();
      };
    }
    return () => observer.disconnect();
  }, []);
  function random() {
    const list = [
      ...Array.from({ length: reelCount }, (_, i) => "reel-" + i),
      "lab-0",
      "lab-1",
      "lab-2",
      ...Array.from({ length: 5 }, (_, i) => "game-" + i),
    ];
    open(list[Math.floor(Math.random() * list.length)]);
  }
  return (
    <section id="home" ref={hero} className={"sky " + (disco ? "disco" : "")}>
      <Header />
      <div className="stars" aria-hidden>
        {[
          [4, 32, 17],
          [31, 18, 13],
          [42, 26, 25],
          [72, 17, 19],
          [95, 35, 22],
          [92, 81, 13],
          [54, 88, 18],
          [36, 74, 14],
          [8, 78, 21],
          [47, 59, 14],
          [81, 25, 9],
          [67, 84, 10],
        ].map(([left, top, size], i) => (
          <i
            key={i}
            style={{
              left: left + "%",
              top: top + "%",
              width: size,
              height: size,
              animationDelay: -i * 0.73 + "s",
            }}
          />
        ))}
      </div>
      <div className="skyCloud c1" />
      <div className="skyCloud c2" />
      <div className="skyCloud c3" />
      <div className="stage">
        <div className="intro">
          <div className="tag">
            <i />
            The Internet Playground
          </div>
          <h1>
            The internet
            <br />
            is{" "}
            <strong>
              weird.
              <svg viewBox="0 0 274 24" preserveAspectRatio="none" aria-hidden>
                <path
                  d="M4 19 Q120 -5 266 13 Q285 18 256 19 Q118 9 4 23 Q-3 23 4 19"
                  fill="currentColor"
                />
              </svg>
              <svg
                className="rays"
                viewBox="0 0 55 54"
                aria-hidden
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
              >
                <path d="M5 22L14 4M21 32L45 14M28 48L50 46" />
              </svg>
            </strong>
            <br />
            <span>Let’s explore it.</span>
          </h1>
          <p>
            AI, clouds, digital mysteries and other things your computer
            probably doesn’t want you to know.
          </p>
          <div className="actions">
            <a className="btn lime" href="#explore">
              <Compass />
              Explore CloudCity
              <ArrowRight className="end" />
            </a>
            <a className="btn white" href="#watch">
              <Play fill="currentColor" />
              Watch Something Cool
            </a>
          </div>
        </div>
        <World />
      </div>
      <div className="bottom">
        <Sound />
        <a className="scroll" href="#explore">
          Scroll to explore
          <ChevronDown size={21} />
        </a>
        <button className="surprise" onClick={random}>
          <Dices />
          Surprise Me
        </button>
      </div>
      <svg
        className="bank"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path
          fill="#c1e5ff"
          opacity=".6"
          d="M0 0Q86 0 118 59Q178 20 271 84Q335 60 420 100H990Q1098 48 1162 70Q1226 12 1302 43Q1376 0 1440 14V120H0Z"
        />
        <path
          fill="var(--cream)"
          d="M0 37Q88 17 142 82Q212 57 267 92Q349 65 411 104Q492 82 585 110Q670 84 730 104Q791 77 891 107Q990 76 1063 94Q1136 52 1210 84Q1275 27 1341 58Q1380 21 1440 24V121H0Z"
        />
      </svg>
    </section>
  );
}
