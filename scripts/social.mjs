import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
const data = (file) => readFileSync(file).toString("base64");
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || undefined,
});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(
  `<style>@font-face{font-family:Outfit;src:url(data:font/woff2;base64,${data("node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2")})}body{background:linear-gradient(145deg,#1147ff,#138cff);color:white;font:800 48px/1 Outfit;margin:70px;letter-spacing:-1.5px}img{position:absolute;right:12px;width:600px;top:65px}img+img{left:500px;top:393px;width:174px}h1{font-size:78px;letter-spacing:-2px;line-height:1.05;margin:65px 0}b{font-weight:850;color:#ceff48}small{font:700 22px Outfit;text-transform:uppercase;letter-spacing:4px}</style>CloudCity.ai<h1>The internet<br>is <b>weird.</b><br>Let’s explore it.</h1><small>The Internet Playground</small><img src="data:image/webp;base64,${data("public/city.webp")}"><img src="data:image/webp;base64,${data("public/byte.webp")}">`,
);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/social.jpg", quality: 92 });
await browser.close();
