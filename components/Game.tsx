"use client";
import { useEffect, useState, useReducer } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Flag,
  Flame,
  RefreshCw,
  Share2,
  Trophy,
  Server,
} from "lucide-react";
import { Sound } from "./common";
import { beep } from "./store";
import { games } from "@/content/city";
import {
  start,
  network,
  update,
  excerpts,
  walls,
  hazards,
  offline,
  spike,
} from "./engine";

export default function Game({ id }: { id: number }) {
  const [key, restart] = useState(0);
  return (
    <Round
      key={key}
      id={id}
      playing={key > 0}
      restart={() => {
        beep();
        restart(key + 1);
      }}
    />
  );
}
function Round({
  id,
  playing,
  restart,
}: {
  id: number;
  playing: boolean;
  restart: () => void;
}) {
  const [s, dispatch] = useReducer(update, id, start);
  const [best, setBest] = useState(0),
    [copied, copy] = useState("");
  const [title, instructions] = games[id];
  const active = playing && !s.result;
  function select(value: number) {
    beep(475);
    dispatch({ type: "select", value });
  }
  useEffect(() => {
    if (!active || id === 2 || id === 4) return;
    const tick = setInterval(() => {
      if (!document.hidden)
        dispatch({ type: "tick", value: Math.floor(Math.random() * 100) });
    }, 100);
    return () => clearInterval(tick);
  }, [id, active]);
  useEffect(() => {
    if (!active || id !== 3) return;
    function key(e: KeyboardEvent) {
      const step: Record<string, number> = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -6,
        ArrowDown: 6,
      };
      if (e.key in step) {
        e.preventDefault();
        select(s.pos + step[e.key]);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [active, id, s.pos]);
  useEffect(() => {
    const k = "cloudcity-best-" + id;
    let high = 0;
    try {
      high = Number(localStorage.getItem(k)) || 0;
      if (s.result && s.score > high) {
        high = s.score;
        localStorage.setItem(k, String(high));
      }
    } catch {}
    const frame = requestAnimationFrame(() => setBest(high));
    return () => cancelAnimationFrame(frame);
  }, [id, s.result, s.score]);
  async function share() {
    const text =
      "I scored " +
      s.score +
      " in " +
      title +
      " at CloudCity.ai! " +
      location.origin +
      "/#arcade";
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      copy("Result copied!");
    } catch (e) {
      if ((e as Error).name !== "AbortError") copy(text);
    }
  }
  const [excerpt, source] = excerpts[s.order[s.round]],
    { live } = network(s.board);
  return (
    <div className="game inside">
      <div className="score">
        <span aria-live="polite">Score {s.score}</span>
        <span>
          <Trophy size={16} />
          Best {best}
        </span>
        <Sound />
        {active && (
          <button aria-label="Restart" onClick={restart}>
            <RefreshCw size={20} />
          </button>
        )}
      </div>
      <h2>{title}</h2>
      {!active ? (
        <div className="ready">
          <img src={"/game" + id + ".webp"} alt="" />
          {s.result ? (
            <>
              <h3 role="status">{s.result}</h3>
              <p>
                You scored {s.score}
                {id === 2 ? " / 6" : ""}.
              </p>
            </>
          ) : (
            <p>{instructions}</p>
          )}
          <div className="actions">
            <button className="btn lime" onClick={restart}>
              {playing ? "Play again" : "Start game"}
            </button>
            {playing && (
              <button className="btn white" onClick={share}>
                <Share2 />
                Share
              </button>
            )}
          </div>
          {copied && <p role="status">{copied}</p>}
        </div>
      ) : (
        <>
          {id === 0 && (
            <>
              <p>
                {Math.ceil(30 - s.t / 10)}s ·{" "}
                {spike(s.t) ? "Traffic spike!" : "Queue"} {s.queue.length} / 10
              </p>
              <div className="queue">
                {s.queue.length
                  ? "Route +" + s.queue[0] + "%"
                  : "Waiting for traffic…"}
              </div>
              <div className="servers">
                {s.loads.map((load, i) => (
                  <button
                    disabled={offline(s.t) === i}
                    key={i}
                    onClick={() => select(i)}
                  >
                    <Server />S{i + 1}
                    <meter min={0} max={100} value={load} />
                    {offline(s.t) === i ? "Offline" : Math.ceil(load) + "%"}
                  </button>
                ))}
              </div>
              <p>Tap a server to route the next batch.</p>
            </>
          )}
          {id === 1 && (
            <>
              <p>{Math.ceil(20 - s.t / 10)} seconds left</p>
              <div className="bugs">
                {Array.from({ length: 12 }, (_, i) => (
                  <button
                    key={i}
                    disabled={!s.bugs.includes(i)}
                    aria-label={"Bug " + (i + 1)}
                    onClick={() => select(i)}
                  >
                    {s.bugs.includes(i) && <img src="/game1.webp" alt="" />}
                  </button>
                ))}
              </div>
            </>
          )}
          {id === 2 && (
            <>
              <small>Excerpt {s.round + 1} of 6</small>
              <blockquote>“{excerpt}”</blockquote>
              {!s.choice ? (
                <div className="actions">
                  <button className="btn white" onClick={() => select(1)}>
                    Human
                  </button>
                  <button className="btn lime" onClick={() => select(0)}>
                    AI
                  </button>
                </div>
              ) : (
                <>
                  <p role="status">
                    {(s.choice === "Human") === !!source
                      ? "Correct!"
                      : "Fooled you!"}{" "}
                    {source ? (
                      <a
                        target="_blank"
                        rel="noreferrer"
                        href="https://www.gutenberg.org/files/11/11-h/11-h.htm"
                      >
                        Lewis Carroll, Alice’s Adventures in Wonderland,{" "}
                        {source} ↗
                      </a>
                    ) : (
                      "AI · Written for CloudCity by OpenAI Codex."
                    )}
                  </p>
                  <button className="btn lime" onClick={() => select(0)}>
                    {s.round === 5 ? "See results" : "Next excerpt"}
                  </button>
                </>
              )}
            </>
          )}
          {id === 3 && (
            <>
              <p>
                {Math.ceil(25 - s.t / 10)}s · {"♥ ".repeat(s.life)}
              </p>
              <div className="maze">
                {Array.from({ length: 36 }, (_, i) => (
                  <button
                    key={i}
                    aria-label={"Tile " + i}
                    disabled={walls.includes(i)}
                    onClick={() => select(i)}
                  >
                    {s.pos === i ? (
                      <img src="/game3.webp" alt="Packet" />
                    ) : i === 5 ? (
                      <Flag />
                    ) : hazards(s.t).includes(i) ? (
                      <Flame color="orange" />
                    ) : null}
                  </button>
                ))}
              </div>
              <div className="directions">
                {[ArrowLeft, ArrowUp, ArrowDown, ArrowRight].map((Icon, i) => (
                  <button
                    key={i}
                    aria-label={["Left", "Up", "Down", "Right"][i]}
                    onClick={() => select(s.pos + [-1, -6, 6, 1][i])}
                  >
                    <Icon />
                  </button>
                ))}
              </div>
            </>
          )}
          {id === 4 && (
            <>
              <p>
                {live.size} / 16 nodes online · {s.t}{" "}
                {s.t === 1 ? "turn" : "turns"}
              </p>
              <div className="pipes">
                {s.board.map((n, i) => (
                  <button
                    className={live.has(i) ? "live" : ""}
                    key={i}
                    aria-label={
                      "Rotate node " +
                      (i + 1) +
                      " " +
                      ["up", "right", "down", "left"]
                        .filter((_, j) => n & (1 << j))
                        .join(" ")
                    }
                    onClick={() => select(i)}
                  >
                    <svg viewBox="0 0 60 60">
                      {["30 0", "60 30", "30 60", "0 30"].map((p, j) =>
                        n & (1 << j) ? (
                          <path
                            key={j}
                            d={"M30 30L" + p}
                            stroke="currentColor"
                            strokeWidth="7"
                          />
                        ) : null,
                      )}
                      <circle
                        cx="30"
                        cy="30"
                        r={i === 0 ? 12 : 8}
                        fill="currentColor"
                      />
                    </svg>
                  </button>
                ))}
              </div>
              <p>Rotate the cables. Leave no loose ends.</p>
            </>
          )}
          {id === 5 && (
            <>
              <p>Ping {s.round + 1} of 3</p>
              <button
                className={"ping " + (s.t >= s.green ? "lime" : "")}
                onClick={() => select(Math.floor(Math.random() * 50))}
              >
                {s.t >= s.green ? "Ping!" : "Wait…"}
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}
