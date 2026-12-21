export const instagram = "https://www.instagram.com/cloudcity.ai/";
export const sections = [
  "Home",
  "Explore",
  "Watch",
  "Notes",
  "Arcade",
  "Experiments",
  "About",
];
export const games = [
  [
    "Server Panic",
    "Route each incoming batch to a live server. Keep each at or below 100% and the queue below 10. Survive 30 seconds!",
  ],
  [
    "Catch the Bugs",
    "Tap the bugs before they move. You have 20 seconds to debug the entire internet.",
  ],
  [
    "Human or AI?",
    "Six tiny excerpts. Can you tell a human author from a language model? Reveal the source after each guess.",
  ],
  [
    "Packet Rush",
    "Use the arrows or tap a nearby tile. Reach the flag in 25 seconds. Avoid the moving firewalls or lose a life.",
  ],
  [
    "Fix the Internet",
    "Tap a tile to turn it clockwise. Connect every cable to the glowing source without leaving any loose ends. Fewer turns score more.",
  ],
  [
    "Midnight Ping",
    "Tap only when the light turns green. A false start costs a round. Land three fast pings!",
  ],
];
export const labs = [
  ["Traffic tsunami", "Send a million visitors to a tiny website."],
  ["Inside a neural net", "Light up the connections inside a tiny AI."],
  ["Packet express", "Race across the city with and without a cache."],
];
export const districts = [
  {
    name: "Cloud District",
    x: 49,
    y: 25,
    art: "cloud",
    color: "#bfe9ff",
    line: "Our busiest server once ran on a hamster wheel. Then the hamster asked for equity.",
    actions: ["lab-0", "game-0", "reel-0"],
  },
  {
    name: "AI Factory",
    x: 84,
    y: 32,
    art: "game2",
    color: "#d6c5ff",
    line: "The robots learned to talk. Now they want to start a podcast.",
    actions: ["lab-1", "game-2", "reel-1"],
  },
  {
    name: "Digital Dark Alley",
    x: 67,
    y: 44,
    art: "satellite",
    color: "#282046",
    line: "Welcome to Digital Dark. Follow the traces we leave behind, starting with a photo that refused to disappear.",
    actions: ["reel-2", "lab-2"],
  },
  {
    name: "Internet Weirdness Museum",
    x: 23,
    y: 32,
    art: "game3",
    color: "#ffc477",
    line: "Exhibit A. An ordinary web request can come back with status 418, “I’m a teapot.” It started as an April Fools’ joke.",
    actions: ["reel-4", "reel-3", "lab-2"],
  },
  {
    name: "Meme Street",
    x: 27,
    y: 65,
    art: "game1",
    color: "#d9f990",
    line: "DAY 1. Built an app to remind me to take breaks. DAY 2. Spent 14 hours debugging the break reminder.",
    actions: ["reel-5", "game-1"],
  },
  {
    name: "CloudCity Arcade",
    x: 77,
    y: 60,
    art: "game5",
    color: "#febcd5",
    line: "Five games. Zero coins. One very judgmental cloud robot.",
    actions: ["game-0", "game-1", "game-2", "game-3", "game-4"],
  },
];
