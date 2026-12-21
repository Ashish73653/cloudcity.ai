export const excerpts = [
  ["Who in the world am I?", "Chapter II"],
  ["Why is a raven like a writing-desk?", "Chapter VII"],
  ["I wonder if I’ve been changed in the night?", "Chapter II"],
  ["What does a mirror do on its day off?", ""],
  ["I was quite sure it was Tuesday until I asked.", ""],
  ["How long must one wait for yesterday?", ""],
];
export const walls = [2, 8, 10, 12, 16, 23, 25, 28, 31, 34];
export function hazards(t: number) {
  return [
    [7, 13, 7, 6],
    [15, 21, 22, 21],
    [26, 27, 33, 27],
  ].map((path) => path[Math.floor(t / 6) % 4]);
}
// Four connector bits clockwise from north. Each rotation shifts by one.
export const solved = [2, 14, 8, 4, 6, 11, 10, 13, 5, 6, 8, 5, 3, 11, 10, 9];
export function rotate(n: number) {
  return ((n << 1) & 15) | (n >> 3);
}
export const offsets = [-4, 1, 4, -1];
export function network(board: number[]) {
  const live = new Set([0]);
  let leaks = 0;
  for (const i of live) {
    offsets.forEach((delta, d) => {
      if (!(board[i] & (1 << d))) return;
      if (
        (d === 1 && i % 4 === 3) ||
        (d === 3 && i % 4 === 0) ||
        !(board[i + delta] & (1 << ((d + 2) % 4)))
      )
        leaks++;
      else live.add(i + delta);
    });
  }
  return { live, connected: live.size === board.length && leaks === 0 };
}
export function initial(id: number) {
  return {
    id,
    score: 0,
    t: 0,
    result: "",
    loads: [0, 0, 0],
    queue: [20],
    bugs: [1, 7, 10],
    life: 3,
    pos: 30,
    order: [0, 1, 2, 3, 4, 5],
    round: 0,
    choice: "",
    board: solved,
    green: 0,
  };
}
type Round = ReturnType<typeof initial>;
export function start(id: number) {
  const s = initial(id);
  for (let i = s.order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [s.order[i], s.order[j]] = [s.order[j], s.order[i]];
  }
  s.board = solved.map((n) => {
    for (let i = Math.floor(Math.random() * 4); i > 0; i--) n = rotate(n);
    return n;
  });
  if (network(s.board).connected) s.board[0] = rotate(s.board[0]);
  s.green = 12 + Math.floor(Math.random() * 23);
  return s;
}
export function offline(t: number) {
  return t >= 75 && t < 122 ? 1 : t >= 205 && t < 249 ? 0 : -1;
}
export function spike(t: number) {
  return t % 100 >= 60 && t % 100 < 87;
}
export type Action = { type: "tick" | "select"; value: number };
export function update(s: Round, { type, value }: Action): Round {
  if (s.result) return s;
  const tick = type === "tick",
    t = s.t + Number(tick);
  const next = { ...s, t };
  switch (s.id) {
    case 0: {
      const queue = s.queue.slice(),
        loads = s.loads.slice();
      if (tick) {
        if (t % (spike(t) ? 4 : 9) === 0)
          queue.push(spike(t) ? 32 : 18 + (t % 9));
        for (let i = 0; i < 3; i++)
          if (i !== offline(t)) loads[i] = Math.max(0, loads[i] - 1.5);
      } else if (queue.length && value !== offline(t)) {
        const batch = queue.shift()!;
        loads[value] += batch;
        if (loads[value] > 100) next.result = "That server is toast!";
        else next.score += batch;
      }
      if (queue.length >= 10) next.result = "The queue escaped!";
      else if (t >= 300) next.result = "Uptime hero!";
      return { ...next, loads, queue };
    }
    case 1: {
      if (tick && t % 10 === 0) {
        const bugs: number[] = [];
        for (let i = 0; i < 3; i++) {
          let k = (value + i * 5 + t) % 12;
          while (bugs.includes(k)) k = (k + 1) % 12;
          bugs.push(k);
        }
        next.bugs = bugs;
      }
      if (!tick && s.bugs.includes(value)) {
        next.bugs = s.bugs.filter((i) => i !== value);
        next.score += 10;
      }
      if (t >= 200) next.result = "Time to ship it!";
      return next;
    }
    case 2: {
      if (tick) return s;
      if (s.choice) {
        if (s.round === 5)
          next.result =
            s.score >= 4 ? "Literary detective!" : "The bots fooled us too.";
        else {
          next.round++;
          next.choice = "";
        }
      } else {
        next.choice = value ? "Human" : "AI";
        if (!!value === !!excerpts[s.order[s.round]][1]) next.score++;
      }
      return next;
    }
    case 3: {
      if (
        !tick &&
        Math.abs(Math.floor(value / 6) - Math.floor(s.pos / 6)) +
          Math.abs((value % 6) - (s.pos % 6)) ===
          1 &&
        value >= 0 &&
        value < 36 &&
        !walls.includes(value)
      )
        next.pos = value;
      if (hazards(t).includes(next.pos)) {
        next.life--;
        next.pos = 30;
      }
      if (next.pos === 5) {
        next.result = "Delivered at light speed!";
        next.score = 250 - t + next.life * 50;
      } else if (next.life === 0 || t >= 250) next.result = "Lost in transit!";
      return next;
    }
    case 4: {
      if (tick) return s;
      next.board = s.board.map((n, i) => (i === value ? rotate(n) : n));
      next.t++;
      if (network(next.board).connected) {
        next.result = "Back online!";
        next.score = Math.max(1, 1000 - next.t * 10);
      }
      return next;
    }
    case 5: {
      if (!tick || t >= s.green + 18) {
        if (!tick && s.t >= s.green)
          next.score += Math.max(0, 100 - (s.t - s.green) * 7);
        next.round++;
        next.t = 0;
        next.green = 15 + (value % 17);
        if (next.round === 3)
          next.result =
            next.score > 150 ? "Ping royalty!" : "Was that dial-up?";
      }
      return next;
    }
    default:
      return s;
  }
}
