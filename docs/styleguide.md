# Style guide

The live version with samples is [/styleguide.html](https://dawidolko.pl/styleguide.html). The values are the custom
properties at the top of `src/css/system.css`, which every page loads last.

## Rules

1. **Violet means "you can use this".** Links, buttons, focus and an open answer are violet. A heading never is.
2. **Photographs are black and white** and carry the page head. The words stand low on the left, off the face.
3. **Everything starts at the left edge** of one 1200 px page. Nothing is centred except the footer's support links.
   Long text is never justified and stops at 68 characters a line.
4. **Six type sizes** (`--t-*`), **one 8 px space scale** (`--s-*`), **two corner sizes** (`--r-control`, `--r-card`).
   A new size needs a reason that fits on the style guide page.
5. **Nothing important waits for hover.** A project card shows its name, its kind and its links at once, because half
   of the visitors have no pointer. Hover only confirms: a lighter border, a photograph regaining its colour.
6. **Content is visible without JavaScript.** Movement on scroll is a CSS scroll timeline, added only where the
   browser has it and the visitor has not asked for less motion.
7. **One dark theme on every page**, the blog included.
8. **Every second section is slanted.** Its ground (`--d-band`) is drawn by `::before` behind the content, with edges
   that rise by `--slant` from left to right. Never clip the section itself: a card or a tip that grows would be cut.

## Where things go

- `system.css`: tokens, navigation, page head, buttons, headings, cards, contact, footer, and the page layouts built on them.
- `<page>.css`: what only that page has. When a rule there and in `system.css` disagree, `system.css` is right.
- `skribly/`: the amber Skribly entry, band and transition. Amber is Skribly's colour and appears nowhere else.
- `intro/do-intro.js`: the mark that opens the first page of a visit and plays between pages. The
  portfolio serves the same file from `public/intro/`; change both together and raise the `?v=` where it is loaded.
- Project cards, the "More projects" list and the desktops come from `data/projects.json` through
  `npm run generate:projects`. Do not edit them in the HTML.
