/*
 * Draws the picture shown when a project page is shared (src/assets/img/og,
 * 1200x630) from data/projects.json and the first screenshot of the project:
 * the name on a solid ground, the screenshot beside it, nothing over it. A
 * project without a screenshot gets its name over the whole width.
 *
 *   PLAYWRIGHT=/path/to/playwright-core/index.mjs CHROME=/path/to/chrome-headless-shell node scripts/share-pictures.mjs [slug ...]
 *
 * Without names it draws every project.
 */
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT).href);
const data = (path, type) => `data:${type};base64,${readFileSync(root + path).toString("base64")}`;
const text = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const wanted = process.argv.slice(2);
const projects = JSON.parse(readFileSync(`${root}data/projects.json`, "utf8")).flatMap((entry) => entry.projects ?? entry);
const face = (weight, file) =>
  `@font-face{font-family:B;font-weight:${weight};src:url(${data(`src/assets/fonts/Barlow/${file}.ttf`, "font/ttf")})}`;
const fonts = face(500, "Barlow-Medium") + face(800, "Barlow-ExtraBold");

const browser = await chromium.launch({ executablePath: process.env.CHROME });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
let drawn = 0;
for (const project of projects) {
  if (wanted.length && !wanted.includes(project.slug)) continue;
  const folder = `src/assets/img/work/${project.slug}`;
  const shot = ["desktop-1", "shot-1"].map((name) => `${folder}/${name}.webp`).find((path) => existsSync(root + path));
  const longest = Math.max(...project.title.split(/\s+/).map((word) => word.length));
  const size = !shot ? 96 : Math.min(76, Math.floor(610 / Math.max(longest, 5)), project.title.length > 30 ? 46 : 76);
  await page.setContent(`<!doctype html><style>${fonts}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;display:flex;background:#1c0425;color:#fff;font-family:B;overflow:hidden}
main{width:${shot ? 440 : 1100}px;padding:64px 24px 56px 64px;display:flex;flex-direction:column}
h1{font-weight:800;font-size:${size}px;line-height:1.02;letter-spacing:-.01em;text-wrap:balance}
p{margin-top:22px;font-weight:500;font-size:29px;line-height:1.28;color:#ead9f0;text-wrap:balance}
b{margin-top:auto;font-weight:800;font-size:27px}b::before{content:"";display:inline-block;width:34px;height:6px;margin-right:16px;background:#ba00e9;vertical-align:middle}
div{flex:1;margin-top:64px;border-radius:14px 0 0 0;${shot ? `background:#fff url(${data(shot, "image/webp")}) left top/1010px auto no-repeat` : ""}}</style>
<main><h1>${text(project.title)}</h1><p>${text(project.kind)}</p><b>dawidolko.pl</b></main><div></div>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${root}src/assets/img/og/${project.slug}.jpg`, type: "jpeg", quality: 86 });
  drawn += 1;
}
await browser.close();
console.log(`${drawn} pictures`);
