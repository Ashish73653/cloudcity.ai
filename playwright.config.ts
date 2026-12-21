import { defineConfig } from "@playwright/test";
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3100";
export default defineConfig({
  testDir: "./tests",
  workers: 2,
  timeout: 45000,
  use: {
    baseURL,
    channel: process.env.CHROME_CHANNEL,
    reducedMotion: "reduce",
    viewport: { width: 1366, height: 820 },
  },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "npm run start -- --hostname 127.0.0.1 -p 3100",
        url: baseURL,
        timeout: 120000,
      },
});
