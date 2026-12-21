import { test, expect } from "@playwright/test";
import {
  update,
  network,
  start,
  solved,
  rotate,
  excerpts,
  offline,
} from "../components/engine";
test("Every shuffled puzzle is solvable, with no leaks", () => {
  for (let j = 0; j < 10; j++) {
    let state = start(4);
    expect(network(state.board).connected).toBe(false);
    for (let i = 0; i < 16 && !state.result; i++) {
      for (
        let t = 0;
        t < 3 && !state.result && state.board[i] !== solved[i];
        t++
      )
        state = update(state, { type: "select", value: i });
    }
    expect(state.result).toBe("Back online!");
    expect(network(state.board).live.size).toBe(16);
    expect(state.score).toBeGreaterThan(0);
  }
  expect(rotate(8)).toBe(1);
});
test("Packet can reach flag and hazards cost lives", () => {
  let s = start(3);
  expect(update(s, { type: "select", value: 31 }).pos).toBe(30);
  expect(update({ ...s, pos: 13 }, { type: "select", value: 7 }).life).toBe(2);
  for (const value of [24, 18, 19, 20, 14, 15, 9, 3, 4, 5]) {
    if (value === 15) s = { ...s, t: 6 };
    s = update(s, { type: "select", value });
  }
  expect(s.result).toContain("Delivered");
});
test("Balancing survives spikes and outages, idle traffic loses", () => {
  let idle = start(0),
    s = start(0);
  for (let t = 0; t < 300; t++) {
    idle = update(idle, { type: "tick", value: 0 });
    const loads = s.loads.map((n, i) => (offline(t) === i ? Infinity : n));
    s = update(s, { type: "select", value: loads.indexOf(Math.min(...loads)) });
    s = update(s, { type: "tick", value: 0 });
  }
  expect(s.result).toContain("hero");
  expect(idle.result).toContain("queue");
});
test("All excerpts score correctly", () => {
  let s = start(2);
  for (const n of s.order) {
    s = update(s, { type: "select", value: Number(!!excerpts[n][1]) });
    s = update(s, { type: "select", value: 0 });
  }
  expect(s.score).toBe(6);
  expect(s.result).toBeTruthy();
});
