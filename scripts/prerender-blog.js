/*
 * Writes the blog posts into blog.html as static markup.
 *
 * The posts live in src/js/blog.js and used to be rendered only in the browser,
 * so the HTML a crawler fetched held no text at all. This runs blog.js against
 * a stub document, takes the markup its own template produced and puts it
 * inside <section class="about">. blog.js skips rendering when it finds the
 * posts already there, so the page behaves exactly as before.
 *
 *   node scripts/prerender-blog.js
 *
 * Rerun it after editing a post in src/js/blog.js.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const stub = () => ({
  innerHTML: "",
  addEventListener() {},
  setAttribute() {},
  querySelector: () => null,
  querySelectorAll: () => [],
  classList: { add() {}, remove() {}, contains: () => false },
});
const section = stub();
const document = {
  querySelector: (selector) => (selector === ".about" ? section : stub()),
  querySelectorAll: () => [],
  getElementById: () => stub(),
  addEventListener() {},
};

vm.runInNewContext(read("src/js/blog.js"), { document, console });
if (!section.innerHTML.trim()) {
  console.error("blog.js rendered nothing; blog.html left as it is.");
  process.exit(1);
}

const page = read("blog.html");
const open = '<section class="about">';
const start = page.indexOf(open);
const end = page.indexOf("</section>", start);
if (start === -1 || end === -1) {
  console.error('No <section class="about"> in blog.html.');
  process.exit(1);
}
const rendered = section.innerHTML.replace(/\t/g, "  ").replace(/[ ]+\n/g, "\n").trim();
const next = `${page.slice(0, start + open.length)}\n${rendered}\n      ${page.slice(end)}`;
if (next !== page) fs.writeFileSync(path.join(root, "blog.html"), next);
console.log(`blog.html: ${(rendered.match(/class='about__wrapper2'/g) || []).length} posts prerendered.`);
