export type Note = {
  slug: string;
  title: string;
  topic: string;
  summary: string;
  steps?: string[];
  sections: { heading: string; text: string }[];
  pdf?: string;
  art?: string;
};
export const notes: Note[] = [
  {
    slug: "short-links",
    title: "Design a URL shortener",
    topic: "System design",
    art: "game3",
    summary:
      "What happens between tapping a tiny link and landing on a very long URL?",
    steps: ["Browser", "Redirect service", "Cache", "Database"],
    sections: [
      {
        heading: "Start with two requests",
        text: "When a creator submits a long URL, the service stores it under a short code and returns a shareable link. When a reader visits /go/kiwi, the server looks up kiwi and returns an HTTP redirect. The browser makes a second request to the destination.",
      },
      {
        heading: "Give every link a unique code",
        text: "Seven characters from a 62-character alphabet give about 3.5 trillion possible codes. Two randomly generated codes can still collide. Put a unique constraint on the code column and retry a failed insert with a fresh code. A short link is public, so keep private content behind its own access controls.",
      },
      {
        heading: "Handle the viral post",
        text: "Imagine one link gets 10,000 visits per second. At a 99% cache hit rate, about 100 reads per second reach the database once the cache is warm. On a miss, read the durable record and cache it for the next visitor. If destinations can change, invalidate cached entries when a creator edits or disables a link.",
      },
      {
        heading: "What if the cache disappears?",
        text: "A cold cache can send all 10,000 requests to the database. Combine simultaneous lookups for the same code into one database request. Put a limit on outstanding work so an overloaded database has time to recover.",
      },
    ],
  },
  {
    slug: "load-balancing",
    title: "When a server goes offline",
    topic: "System design",
    art: "game0",
    summary:
      "Follow a traffic spike through a load balancer and find the first bottleneck.",
    steps: ["Visitors", "Balancer", "Healthy servers"],
    sections: [
      {
        heading: "Split the work",
        text: "Say three servers can each finish 300 requests per second. A load balancer sends each new request to a healthy server. At 720 requests per second, an even split gives each server 240 requests. The spare capacity looks comfortable.",
      },
      {
        heading: "Lose one machine",
        text: "With two servers, capacity drops to 600 requests per second. If every extra request waits, the queue grows by 120 requests per second. After five seconds, 600 requests are waiting. The balancer can move work around, but it cannot create capacity.",
      },
      {
        heading: "Decide what waits",
        text: "A shop might prioritize checkout over product recommendations. Health checks help remove a failed server from rotation. A bounded queue lets the service reject excess work quickly. Staggered retries help avoid a second traffic spike when the server returns.",
      },
      {
        heading: "Try the arithmetic",
        text: "How many of these servers would you need to handle 720 requests per second after any one fails? Four. Three would remain, with a combined capacity of 900 requests per second.",
      },
    ],
  },
  {
    slug: "tokens",
    title: "How a chatbot picks its next word",
    topic: "Artificial intelligence",
    art: "game2",
    summary:
      "Walk through one prediction, from a sentence fragment to a fresh token.",
    steps: ["Text", "Tokens", "Scores", "Selection"],
    sections: [
      {
        heading: "Break up the prompt",
        text: "Suppose you type “The robot ordered a”. A tokenizer turns text into a sequence of numbered pieces. A piece might represent a word, a fragment or punctuation. Different models can split the same sentence differently.",
      },
      {
        heading: "Score the possibilities",
        text: "The model processes the preceding tokens and produces a score for each possible next token. Imagine a tiny vocabulary with only three options. After turning scores into probabilities, pizza gets 60%, taxi gets 30% and telescope gets 10%. These numbers are invented for the example.",
      },
      {
        heading: "Choose and repeat",
        text: "Greedy decoding always selects pizza here. Sampling can also choose taxi or telescope. The chosen token becomes part of the context for the next step. That one choice can send the rest of the answer in a different direction.",
      },
      {
        heading: "Check the facts separately",
        text: "A likely continuation can still contain a made-up date or quotation. When reading a generated answer, follow its sources and check that each one actually supports the claim.",
      },
    ],
  },
  {
    slug: "cache",
    title: "Why the second visit feels faster",
    topic: "Web basics",
    art: "drone",
    summary:
      "Find out when your browser reuses a file and when it has to ask again.",
    steps: ["Browser", "Local cache", "Origin"],
    sections: [
      {
        heading: "On the first visit",
        text: "Your browser requests a logo. The server sends the image and a Cache-Control header with max-age=3600. In this simplified example, the browser can treat the response as fresh for an hour.",
      },
      {
        heading: "Ten minutes later",
        text: "If the browser still has the matching response and reuse is allowed, it can display the logo from its cache. No network request for that image is necessary.",
      },
      {
        heading: "After the hour",
        text: "With a stored ETag, the browser can ask whether the image has changed. A 304 Not Modified response lets it reuse the existing bytes. This still costs a network round trip. A changed image usually comes back with a new response body.",
      },
      {
        heading: "Ship an updated logo",
        text: "Give changed assets a new URL, such as logo-v2.webp. Readers who fetch the updated page can request the new image even if the old one is still fresh.",
      },
    ],
  },
];
