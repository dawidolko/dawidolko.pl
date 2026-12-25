/*
 * Lists the pictures shown when a page of this site is shared, as jobs for the
 * script that draws them for every project of the owner: standard/share in
 * github.com/dawidolko/dawidolko. A project page gets the first screenshot of
 * its project, the other pages a photograph of the home page, all above the
 * band with the name and dawidolko.pl.
 *
 *   node scripts/share-pictures.mjs [slug ...] > /tmp/jobs.json
 *   PLAYWRIGHT=... CHROME=... node ../dawidolko/standard/share/share.mjs /tmp/jobs.json
 *
 * Without names it lists every project and the home page. The repository
 * dawidolko/dawidolko stands beside this one, because the logos come from it.
 * PICTURES names another picture where the first screenshot says little, shows
 * film posters or does not exist: a file, a list of files that stand whole on
 * `ground`, or the address of a page.
 */
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const LOGOS = "../dawidolko/img";
const work = (slug, ...names) => names.map((name) => `src/assets/img/work/${slug}/${name}.webp`);
const page = (slug) => ({ url: `https://dawidolko.pl/projects/${slug}/` });
const PICTURES = {
  "anfis-vs-classical-machine-learning": { image: ["../Comparison-ANFIS-Classical-Machine-Learning-Models-Python/docs/readme/membership-wine.webp"], ground: "#fff" },
  "airline-passenger-satisfaction": { image: work("airline-passenger-satisfaction", "shot-4"), ground: "#fff" },
  "atm-simulator": { image: ["../ATM-System-Java-Swing/img/photo18.png", "../ATM-System-Java-Swing/img/photo17.png"], ground: "#8d8778" },
  cinemareserve: { url: "https://cinema.dawidolko.pl/", scroll: "#now-showing", css: "#now-showing{scroll-margin-top:80px;padding-top:24px!important}" },
  "cs-discord-bot": page("cs-discord-bot"),
  datafusion: { image: ["data_stats", "charts"].map((name) => `../DataFusion-App-Python/src/assets/${name}.png`), ground: "#4a5a6e" },
  "employee-directory": { image: "../Employees-List-Project-Laravel/docs/img/GUI1.png" },
  "github-achievements": { image: ["Starstruck", "PullShark", "GalaxyBrain", "PairExtraordinaire", "Quickdraw"].map((name) => `../Github-Badges-Achievements/assets/badges/${name}.png`), ground: "#22252b" },
  grocerylens: { image: ["../GroceryLens-Classifier-ONNX/docs/readme/banner.webp"], ground: "#12301f" },
  "it-help-desk": { image: "../ITHelpDeskSystem-Project-ASPNetCore-Vue/docs/screenshots/statistics.webp" },
  "language-courses": { url: "https://languagecourses.dawidolko.pl/", locale: "pl-PL", hide: ".lc-demo-notice" },
  movievault: { image: work("movievault", "shot-3")[0] },
  rentalvod: { url: "https://rentalvod.dawidolko.pl/movies", locale: "pl-PL", hide: ".rv-demo-notice", scroll: ".product-grid", css: ".product-grid{scroll-margin-top:92px}" },
  shop: { image: "../Shop-Vue-Firestore-Demo/docs/img/main.png" },
  "shop-app": { image: ["../Shop-App-Laravel-Vue/docs/readme/banner.webp"], ground: "#e9e9ec" },
  "skribly-api": page("skribly-api"),
  "skribly-bot": page("skribly-bot"),
  "skribly-core": page("skribly-core"),
  "skribly-extension": page("skribly-extension"),
  "skribly-mcp": page("skribly-mcp"),
  taskapp: { image: work("taskapp", "shot-2"), ground: "#1f1f8f" },
  "website-templates": { image: ["css3_photo_two", "metropolis", "interio", "css3_seascape", "html5-website-template-portfolio", "greenery"].map((name) => `../Website-Templates/assets/${name}.png`), columns: 3 },
  "wifidirect-file-transfer": { image: work("wifidirect-file-transfer", "shot-1", "shot-2", "shot-5"), ground: "#1c2836" },
  "wordpress-cinema": { image: ["../Wordpress-Cinema-Docker/docs/readme/banner.webp"], ground: "#2a2620" },
};
const own = (slug) => [`${LOGOS}/project-logos/${slug}.svg`, `${LOGOS}/project-logos/${slug}.png`, `src/assets/img/Home/logo_project/${slug}.svg`, `src/assets/img/Home/logo_project/${slug}.webp`];
const mark = (slug) => {
  if (slug === "agent-skills") return [`${LOGOS}/skribly/skills-mark-dark.svg`];
  if (slug.startsWith("skribly")) return [`${LOGOS}/skribly/${slug.slice(8)}-mark-dark.svg`, `${LOGOS}/skribly/skribly-mark-dark.svg`];
  return ["lex", "venue", "som", "archive"].includes(slug) ? [`${LOGOS}/skribly/skribly-mark-dark.svg`] : [];
};
const wanted = process.argv.slice(2);
const projects = JSON.parse(readFileSync("data/projects.json", "utf8")).flatMap((entry) => entry.projects ?? entry);
const jobs = projects
  .filter(({ slug }) => !wanted.length || wanted.includes(slug))
  .map(({ slug, title }) => ({
    out: `src/assets/img/og/${slug}.jpg`,
    title,
    logo: [...own(slug), ...mark(slug)].find((path) => existsSync(path)),
    address: "dawidolko.pl",
    ...(PICTURES[slug] ?? { image: work(slug, "desktop-1", "shot-1").find((path) => existsSync(path)) }),
  }));
if (!wanted.length || wanted.includes("home")) jobs.push({ out: "src/assets/img/og-image.jpg", title: "Dawid Olko", logo: `${LOGOS}/project-logos/dawidolko-pl.png`, address: "dawidolko.pl", url: "https://dawidolko.pl/", wait: 7000 });
const empty = jobs.filter((job) => !job.image && !job.url).map((job) => job.title);
if (empty.length) throw new Error(`No picture: ${empty.join(", ")}`);
console.log(JSON.stringify(jobs, null, 1));
