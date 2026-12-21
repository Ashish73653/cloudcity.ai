"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Server,
  Database,
  ArrowLeft,
  Cloud,
  Radio,
  Trophy,
  ArrowRight,
  Users,
} from "lucide-react";
import { systems, simulate, mission } from "@/content/design";

export function Weekly({ play = false }: { play?: boolean }) {
  const [week, set] = useState<ReturnType<typeof mission>>();
  useEffect(() => {
    const refresh = () => set(mission(Date.now()));
    refresh();
    const timer = setInterval(refresh, 30000);
    return () => clearInterval(timer);
  }, []);
  if (!week) return <div className="week">Loading weekly challenge…</div>;
  return play ? (
    <Board key={week.start} week={week} />
  ) : (
    <WeeklyCard key={week.start} week={week} />
  );
}
type Week = ReturnType<typeof mission>;
function WeeklyCard({ week }: { week: Week }) {
  const [won] = useState(() => {
    try {
      return !!localStorage.getItem("challenge-" + week.start);
    } catch {
      return false;
    }
  });
  return (
    <Link className="week" href="/playground#weekly">
      <Trophy />
      <div>
        <small>{won ? "Completed this week" : "Weekly challenge"}</small>
        <h3>Keep the {systems[week.id].name.toLowerCase()} online</h3>
        <p>
          Serve {week.traffic} requests/sec with one server down. Budget ·{" "}
          {week.budget} credits
        </p>
      </div>
      <ArrowRight />
    </Link>
  );
}
export default function Playground() {
  const [weekly, set] = useState(false);
  useEffect(() => {
    const change = () => set(location.hash === "#weekly");
    change();
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  return (
    <main className="design">
      <Link href="/#experiments">
        <ArrowLeft size={18} />
        Back to CloudCity
      </Link>
      <h1>System Design Playground</h1>
      <div className="filters">
        <button
          aria-pressed={!weekly}
          onClick={() => (location.hash = "sandbox")}
        >
          Sandbox
        </button>
        <button
          aria-pressed={weekly}
          onClick={() => (location.hash = "weekly")}
        >
          Weekly challenge
        </button>
      </div>
      {weekly ? <Weekly play /> : <Board />}
    </main>
  );
}
function Board({ week }: { week?: Week }) {
  const [id, pick] = useState(week?.id ?? 0),
    [traffic, load] = useState(week?.traffic ?? 700),
    [servers, scale] = useState(2),
    [stores, db] = useState(1),
    [cache, toggle] = useState(false),
    [failed, fail] = useState(!!week);
  const [message, say] = useState(() => {
    try {
      return week && localStorage.getItem("challenge-" + week.start)
        ? "Completed this week. Try another solution!"
        : "";
    } catch {
      return "";
    }
  });
  const s = systems[id],
    m = simulate(id, traffic, servers, stores, cache, failed);
  function reset() {
    scale(2);
    db(1);
    toggle(false);
    fail(!!week);
    load(week?.traffic ?? 700);
    say("");
  }
  function check() {
    if (!week) return;
    if (m.missed)
      return say(m.limit + ". Check the capacities in the diagram.");
    if (m.cost > week.budget)
      return say("Online, but over budget. Remove unused capacity.");
    try {
      localStorage.setItem("challenge-" + week.start, "won");
      say("Challenge complete! BYTE can finally take a nap.");
    } catch {
      say("Challenge complete! Storage is blocked so this win won’t persist.");
    }
  }
  return (
    <>
      {week ? (
        <div className="week">
          <Trophy />
          <div>
            <small>Resets Monday · 00:00 UTC</small>
            <h3>
              {s.name} · {week.budget} credits
            </h3>
            Handle {traffic} {s.unit} per second despite a failed server.
          </div>
        </div>
      ) : (
        <div className="filters">
          {systems.map((v, i) => (
            <button
              key={v.name}
              aria-pressed={i === id}
              onClick={() => {
                reset();
                pick(i);
              }}
            >
              {v.name}
            </button>
          ))}
        </div>
      )}
      <div className="architecture">
        <small>Simplified simulation · {s.name}</small>
        <div className="flow">
          {[
            [Users, "Visitors", traffic + " / sec", false],
            [
              Cloud,
              "Edge cache",
              cache ? m.hits + " served" : s.cache ? "Off" : "Bypassed",
              false,
            ],
            [Radio, "Load balancer", m.origin + " forwarded", false],
            [Server, "App servers", m.app + " capacity", m.app < m.origin],
            [
              Database,
              "Database",
              m.db + " capacity",
              m.db < Math.min(m.app, m.origin),
            ],
          ].map(([Icon, label, stat, hot]) => {
            const Symbol = Icon as typeof Server;
            return (
              <div key={String(label)} className={hot ? "hot" : ""}>
                <Symbol />
                {String(label)}
                <b>{String(stat)}</b>
              </div>
            );
          })}
        </div>
        <h3 aria-live="polite">
          {m.limit} · {m.served}/{traffic} served
        </h3>
        <p>
          {m.missed} unserved per second · {m.cost} credits used
        </p>
      </div>
      <div className="tune">
        {!week && (
          <label>
            Traffic · {traffic}/sec
            <input
              type="range"
              min={100}
              max={2400}
              step={20}
              value={traffic}
              onChange={(e) => load(+e.target.value)}
            />
          </label>
        )}
        <label>
          Servers · {servers} × {s.capacity}/sec
          <input
            type="range"
            min={1}
            max={8}
            value={servers}
            onChange={(e) => scale(+e.target.value)}
          />
        </label>
        <label>
          Database shards · {stores} × {s.db}/sec
          <input
            type="range"
            min={1}
            max={6}
            value={stores}
            onChange={(e) => db(+e.target.value)}
          />
        </label>
        {!!s.cache && (
          <label>
            <input
              type="checkbox"
              checked={cache}
              onChange={() => toggle(!cache)}
            />{" "}
            Edge cache · {s.cache}% hits
          </label>
        )}
        {!week && (
          <label>
            <input
              type="checkbox"
              checked={failed}
              onChange={() => fail(!failed)}
            />{" "}
            Fail one server
          </label>
        )}
      </div>
      <p>
        {s.lesson} Capacities are per second. Each server costs 2 credits, each
        shard 3 and the cache 2. A failed server still costs credits.
      </p>
      <div className="filters">
        {week && (
          <button className="lime" onClick={check}>
            Check solution
          </button>
        )}
        <button onClick={reset}>Reset</button>
      </div>
      <h3 role="status">{message}</h3>
    </>
  );
}
