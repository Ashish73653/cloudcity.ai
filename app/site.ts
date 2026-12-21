const host =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const configured = process.env.SITE_URL?.trim();
const local =
  configured &&
  ["localhost", "127.0.0.1", "[::1]"].includes(new URL(configured).hostname);
export const base = new URL(
  configured && !(host && local)
    ? configured
    : host
      ? `https://${host}`
      : "http://localhost:3000",
);
