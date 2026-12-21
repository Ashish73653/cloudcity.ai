export const categories = [
  "Cloud Computing",
  "Artificial Intelligence",
  "Digital Dark",
  "Tech Explained",
  "Internet Mysteries",
  "Funny Tech",
  "Random Discoveries",
] as const;
export type Reel = {
  title: string;
  description: string;
  thumbnail: string;
  instagramUrl: string;
  videoUrl?: string;
  category: (typeof categories)[number];
  tags: string[];
  published: string;
  featured: boolean;
  captions?: string;
  note?: string;
};

// Add authorized releases here. Set published to the ISO date (YYYY-MM-DD).
export const published: Reel[] = [
  {
    title: "If ChatGPT had an honest mode",
    description:
      "What if ChatGPT finally said what it thought about all those requests for personal advice?",
    thumbnail: "/reels/DhNEeZuMQUM.webp",
    instagramUrl: "https://www.instagram.com/p/DhNEeZuMQUM/",
    category: "Funny Tech",
    tags: ["ChatGPT", "AI", "humor"],
    published: "",
    featured: true,
    note: "tokens",
  },
  {
    title: "Deleted, but gone forever?",
    description:
      "Emptying the trash clears one copy. What about the backups and devices where that photo might still exist?",
    thumbnail: "/reels/DhNATGNsrdP.webp",
    instagramUrl: "https://www.instagram.com/p/DhNATGNsrdP/",
    category: "Internet Mysteries",
    tags: ["deleted photos", "privacy", "backups", "cloud"],
    published: "",
    featured: true,
  },
  {
    title: "Is your phone listening?",
    description:
      "You mention something to a friend, then an ad for it lands in your feed. How do advertisers predict what you want?",
    thumbnail: "/reels/DhM9qdPseVp.webp",
    instagramUrl: "https://www.instagram.com/p/DhM9qdPseVp/",
    category: "Tech Explained",
    tags: ["ads", "algorithms", "privacy", "AI"],
    published: "",
    featured: true,
  },
  {
    title: "The $235 Million Password",
    description:
      "Digital Dark · Episode 03. Stefan Thomas has 7,002 bitcoin behind a forgotten password. Would you use one of the last two attempts?",
    thumbnail: "/reels/DhM4rESscJO.webp",
    instagramUrl: "https://www.instagram.com/p/DhM4rESscJO/",
    category: "Digital Dark",
    tags: ["bitcoin", "password", "documentary"],
    published: "",
    featured: true,
  },
  {
    title: "The data center failure problem",
    description:
      "Cloud Interview in 60 Seconds · Episode 03. What happens to your app when an AWS Availability Zone goes offline?",
    thumbnail: "/reels/DhM1zFXTHxV.webp",
    instagramUrl: "https://www.instagram.com/p/DhM1zFXTHxV/",
    category: "Cloud Computing",
    tags: [
      "AWS",
      "system design",
      "multi-AZ",
      "RDS",
      "EC2",
      "failover",
      "load balancing",
    ],
    published: "",
    featured: true,
    note: "load-balancing",
  },
];
export const samples = [
  [
    "Where is the cloud?",
    "Your photos don’t float.",
    "They live on computers in data centers. Your phone asks for a copy over the network.",
    "cloud",
    "storage servers",
  ],
  [
    "How a bot finishes your sentence",
    "A language model scores possible next tokens.",
    "It picks one, adds it to the text and repeats. Even a confident answer can be wrong.",
    "game2",
    "ai tokens",
  ],
  [
    "The photo that wouldn’t die",
    "Deleted a photo? Check the trash.",
    "Some apps keep files there temporarily. Copies in other accounts can stick around too.",
    "satellite",
    "photos privacy",
  ],
  [
    "The secret life of a packet",
    "Your message can travel in little chunks.",
    "Routers forward packets toward their destination. They can even take different paths.",
    "game3",
    "network packets",
  ],
  [
    "Why does a site remember me?",
    "Your browser might have a cookie.",
    "A site can use a small stored identifier to recognize a returning session.",
    "game1",
    "cookies internet",
  ],
  [
    "My server took a day off",
    "I said, “We’re ready for launch.”",
    "My server said, “I’ve decided to pursue my passion for interpretive smoke.”",
    "game0",
    "joke meme",
  ],
  [
    "Why does reload feel faster?",
    "Your browser can save copies of files.",
    "When the cache has a fresh copy, your browser can skip downloading it again.",
    "drone",
    "cache browser",
  ],
];
export const previews: Reel[] = samples.map(
  ([title, intro, end, , tags], i) => ({
    title,
    description: intro + " " + end,
    thumbnail: "/preview" + i + ".webp",
    instagramUrl: "",
    videoUrl: "/preview" + i + ".mp4",
    category: categories[i],
    note: [
      "load-balancing",
      "tokens",
      undefined,
      "short-links",
      undefined,
      undefined,
      "cache",
    ][i],
    tags: tags.split(" "),
    published: "",
    featured: i === 0,
  }),
);
export const isPreview = !published.length;
