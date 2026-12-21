"use client";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { labs } from "@/content/city";
import { Server, House, Globe, Database } from "lucide-react";
import { beep } from "./store";
const Net = dynamic(() => import("./Net"), { ssr: false });
const Racks = dynamic(() => import("./Racks"), { ssr: false });
function useGraphics() {
  const [webgl, enable] = useState(false);
  useEffect(() => {
    if (
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      navigator.hardwareConcurrency > 4 &&
      innerWidth >= 540 &&
      document.createElement("canvas").getContext("webgl2")
    ) {
      const frame = requestAnimationFrame(() => enable(true));
      return () => cancelAnimationFrame(frame);
    }
  }, []);
  return webgl;
}
function Model() {
  const [size, set] = useState(4),
    [input, feed] = useState(1),
    webgl = useGraphics();
  return (
    <>
      <div className="model">
        {webgl ? (
          <Net size={size} input={input} />
        ) : (
          <svg viewBox="0 0 300 200">
            {Array.from({ length: size }, (_, i) => {
              const y = 100 + (i - (size - 1) / 2) * 21;
              return (
                <g key={i}>
                  <path
                    d={"M25 60 L150 " + y + " L25 140 M150 " + y + " L275 100"}
                    stroke={i % 2 === input ? "#ceff48" : "#827dd7"}
                    fill="none"
                  />
                  <circle
                    cx="150"
                    cy={y}
                    r="9"
                    fill={i % 2 === input ? "#ceff48" : "#827dd7"}
                  />
                </g>
              );
            })}
            <circle cx="25" cy="60" r="14" fill="white" />
            <circle cx="25" cy="140" r="14" fill="white" />
            <circle cx="275" cy="100" r="14" fill="#ff923c" />
          </svg>
        )}
      </div>
      <label>
        Hidden neurons · {size}
        <input
          type="range"
          min={2}
          max={8}
          value={size}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <p>
        Two inputs × {size} neurons + {size} output connections = {size * 3}{" "}
        weights, excluding biases. Try a different signal to highlight another
        path.
      </p>
      <button
        className="btn lime"
        onClick={() => {
          feed(1 - input);
          beep();
        }}
      >
        Switch input
      </button>
    </>
  );
}
function Traffic() {
  const [count, set] = useState(500),
    [down, stop] = useState<number[]>([]);
  const webgl = useGraphics();
  function toggle(i: number) {
    beep();
    stop(down.includes(i) ? down.filter((v) => i !== v) : [...down, i]);
  }
  const servers = 3 - down.length,
    each = servers ? Math.min(count / servers, 300) : 0;
  return (
    <>
      <label>
        Visitors · {(count * 1000).toLocaleString("en-US")}
        <input
          type="range"
          min={0}
          max={1000}
          step={10}
          value={count}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      {webgl && (
        <div className="racks">
          <Racks down={down} toggle={toggle} />
        </div>
      )}
      <div className="servers">
        {[0, 1, 2].map((i) => (
          <button key={i} onClick={() => toggle(i)}>
            {!webgl && <Server />}S{i + 1}
            <meter max={300} value={down.includes(i) ? 0 : each} />
            {down.includes(i) ? "Restart" : Math.round(each) + "k"}
          </button>
        ))}
      </div>
      <h3 aria-live="polite">
        {count > servers * 300
          ? count - servers * 300 + "k waiting"
          : "No visitors waiting"}
      </h3>
      <p>
        Tap a server to break or restore it. Each has room for 300k visitors.
        The load balancer splits work evenly across the live servers.
      </p>
    </>
  );
}
function Packet() {
  const [cache, change] = useState(false),
    [key, send] = useState(0);
  return (
    <>
      <div className="pathway">
        {[House, Database, Globe, Server].map((Icon, i) => (
          <div key={i}>
            <Icon />
            {["You", "Cache", "Router", "Origin"][i]}
          </div>
        ))}
        <span key={key} className={cache ? "short" : ""} />
      </div>
      <h3>{cache ? "20 ms · Cache hit" : "180 ms · Full trip"}</h3>
      <p>
        {cache
          ? "The nearby cache has a fresh copy. The request turns back early."
          : "No local copy. The request goes all the way to the origin server and back."}{" "}
        Times are illustrative.
      </p>
      <div className="actions">
        <button
          className="btn white"
          onClick={() => {
            change(!cache);
            send(key + 1);
          }}
        >
          {cache ? "Clear cache" : "Prime cache"}
        </button>
        <button
          className="btn lime"
          onClick={() => {
            send(key + 1);
            beep();
          }}
        >
          Send again
        </button>
      </div>
    </>
  );
}
export default function Lab({ id }: { id: number }) {
  return (
    <div className="inside game lab">
      <small>Simplified simulation</small>
      <h2>{labs[id][0]}</h2>
      {id === 0 ? <Traffic /> : id === 1 ? <Model /> : <Packet />}
    </div>
  );
}
