/*
 * Checks for the generated SEO output: structured data that cannot break out of
 * its <script> tag, and titles and descriptions inside the lengths search
 * results show.
 *
 *   npm test
 */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { jsonLd, pageDescription, pageTitle } = require("../scripts/generate-projects.js");

const root = path.join(__dirname, "..");

test("a </script> value cannot close the JSON-LD block", () => {
  const data = { name: "</script><script>alert(1)</script>", note: "a & b > c \u2028 \u2029" };
  const out = jsonLd(data);
  assert.doesNotMatch(out, /<\/script/i);
  assert.doesNotMatch(out, /[<>&\u2028\u2029]/);
  assert.deepStrictEqual(JSON.parse(out), data);
});

test("every JSON-LD block on every page parses", () => {
  const pages = fs.readdirSync(root).filter((f) => f.endsWith(".html") && !f.startsWith("google"));
  for (const dir of fs.readdirSync(path.join(root, "projects"))) pages.push(`projects/${dir}/index.html`);
  for (const page of pages) {
    const html = fs.readFileSync(path.join(root, page), "utf8");
    for (const [, body] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      assert.doesNotThrow(() => JSON.parse(body), `${page}: JSON-LD does not parse`);
    }
  }
});

test("project titles and descriptions stay inside the hard limits", () => {
  const projects = JSON.parse(fs.readFileSync(path.join(root, "data/projects.json"), "utf8"));
  for (const p of projects) {
    const title = pageTitle(p);
    const description = pageDescription(p);
    assert.ok(title && title.length >= 30 && title.length <= 60, `${p.slug}: title "${title}"`);
    assert.ok(description.length >= 70 && description.length <= 160, `${p.slug}: description ${description.length}`);
  }
});
