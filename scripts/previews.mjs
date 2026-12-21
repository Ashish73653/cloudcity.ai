// Regenerate the silent, text-only preview shorts with Node 24, Playwright and ffmpeg.
import { chromium } from "@playwright/test";
import { samples } from "../content/reels.ts";
import { mkdirSync, readFileSync } from "node:fs";
import sharp from "sharp";
import { execFileSync } from "node:child_process";
mkdirSync("tmp", { recursive: true });
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || undefined,
});
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
const data = (file) => readFileSync(file).toString("base64");
const font = data(
  "node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2",
);
for (const [i, entry] of samples.entries()) {
  const color = [
    "#155af9",
    "#7944da",
    "#211544",
    "#ea5926",
    "#146459",
    "#ac2f60",
    "#163bb5",
  ][i];
  for (let n = 0; n < 3; n++) {
    await page.setContent(
      `<style>@font-face{font-family:Outfit;src:url(data:font/woff2;base64,${font})}body{margin:0;font:800 50px/1 Outfit;color:white;background:radial-gradient(circle at 55% 50%,#ffffff33,transparent 55%),${color};display:flex;align-items:center;justify-content:center;height:100vh;flex-direction:column;text-align:center}div{padding:0 35px;letter-spacing:-2px;text-wrap:balance}img{width:72%;height:400px;object-fit:contain;margin:40px}small{color:#d0ff5c;font-size:22px;letter-spacing:3px}b{font-size:25px;margin-top:70px}</style><small>CLOUDCITY.AI &nbsp;/&nbsp; PREVIEW</small><img src="data:image/webp;base64,${data("public/" + entry[3] + ".webp")}"><div>${entry[n]}</div><b>${n + 1} / 3</b>`,
    );
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "tmp/f" + n + ".png" });
    if (!n) {
      await page.addStyleTag({
        content: "div,small,b{display:none}img{width:85%;height:auto}",
      });
      await sharp(await page.screenshot())
        .resize(400)
        .webp()
        .toFile("public/preview" + i + ".webp");
    }
  }
  execFileSync("ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    "-framerate",
    "1/4",
    "-i",
    "tmp/f%d.png",
    "-vf",
    "fps=12",
    "-pix_fmt",
    "yuv420p",
    "-c:v",
    "libx264",
    "-movflags",
    "+faststart",
    "public/preview" + i + ".mp4",
  ]);
}
await browser.close();
