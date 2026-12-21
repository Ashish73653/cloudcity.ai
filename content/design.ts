export const systems = [
  {
    name: "Video feed",
    icon: "game5",
    unit: "video starts",
    capacity: 160,
    db: 320,
    cache: 75,
    lesson:
      "Popular clips can be served from an edge cache. Only cache misses reach the origin servers.",
  },
  {
    name: "Ticket drop",
    icon: "game3",
    unit: "seat reservations",
    capacity: 100,
    db: 180,
    cache: 0,
    lesson:
      "Every booking needs an authoritative write. A cache cannot reserve a seat. This model assumes seats are partitioned across independent databases.",
  },
  {
    name: "Short links",
    icon: "drone",
    unit: "redirects",
    capacity: 260,
    db: 400,
    cache: 60,
    lesson:
      "A cache hit returns the destination immediately. A miss requires an app server and a database lookup.",
  },
];
export function simulate(
  id: number,
  traffic: number,
  servers: number,
  stores: number,
  cache: boolean,
  failed: boolean,
) {
  const system = systems[id];
  const hits = Math.floor((traffic * (cache ? system.cache : 0)) / 100);
  const origin = traffic - hits;
  const app = (servers - Number(failed)) * system.capacity,
    db = stores * system.db;
  const served = hits + Math.min(origin, app, db);
  return {
    hits,
    origin,
    app,
    db,
    served,
    missed: traffic - served,
    limit:
      served === traffic
        ? "All requests served"
        : app <= db
          ? "App servers saturated"
          : "Database saturated",
    cost: servers * 2 + stores * 3 + (cache ? 2 : 0),
  };
}
export function mission(date: number) {
  const start = Math.floor((date - 345600000) / 604800000);
  const id = start % 3;
  const level = Math.floor(start / 3) % 4;
  const traffic = [800, 200, 1200][id] + level * [240, 80, 200][id];
  const origin = traffic - Math.floor((traffic * systems[id].cache) / 100);
  const budget =
    2 * (1 + Math.ceil(origin / systems[id].capacity)) +
    3 * Math.ceil(origin / systems[id].db) +
    (systems[id].cache ? 2 : 0);
  return { start, id, traffic, budget };
}
