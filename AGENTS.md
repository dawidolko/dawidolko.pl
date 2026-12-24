# AGENTS.md

Guide for agents working on dawidolko.pl. Add a section per area as conventions
emerge — do not pad sections with content that is not established yet.

## What this project is

A hand-built static multi-page website — semantic HTML, modular SASS and vanilla
JavaScript bundled with webpack. There is no framework and no runtime
dependency; pages are authored directly and styles compile to a single
stylesheet.

Read [README.md](README.md) first — it documents the architecture and the
commands used day to day.

## Language

**UI copy and code comments are English.** Labels, buttons, validation messages,
page titles, empty states and error text are all English. User-supplied data is
rendered exactly as entered and never normalised.

## Comments

Comments explain **why**, not what. The code already says what it does.

- Use multi-line block comments for anything that needs explaining; avoid
  trailing one-line comments tacked onto the end of a statement.
- A comment that restates the code is deleted rather than reworded.
- Document the constraint, the trade-off or the failure mode that made the code
  look the way it does — that is the part a reader cannot recover from the code.

## Accessibility

Non-negotiable, and cheap if you keep to the existing components:

- Never remove the global `:focus-visible` outline.
- Decorative icons are `aria-hidden="true"`; a meaningful icon gets a
  visually-hidden text equivalent.
- One `<h1>` per page and no skipped heading levels.
- Every page has `<header>`, `<nav>`, `<main id="main-content">` and `<footer>`,
  with a skip link as the first focusable element.
- Every form control has an associated label; errors use `role="alert"`.
- Honour `prefers-reduced-motion`.

## Styles

The design system is `src/css/system.css`, written by hand and loaded last on every page: tokens, shared components and
page layouts. Its rules are in [docs/styleguide.md](docs/styleguide.md), its samples on `/styleguide.html`. Change a
shared look there, not in a page stylesheet, and raise the `?v=` of a stylesheet when it changes.

SASS partials live in `src/sass/` and compile to `src/css/main.css`.

**The compiled CSS has been hand-edited since the last SASS build**, so running
`npm run build:css` today would overwrite rules that only exist in the compiled
file — including the accessibility block. Reconcile the two before recompiling;
do not run the build blind.

## Project dates

`data/projects.json` is the source for this site, the GitHub profile README and the portfolio. A project's
`end` is `present` only while it is really worked on as a living thing (Skribly, this site, the portfolio,
the CV, MP Industries). Every other project ends in the month of its last feature commit: commits that only
touch the README, badges, licences, SEO, accessibility, the footer, support links, PWA files, shared syncs or
data snapshots do not count. Such dates carry `dateSource: "git"`. After a change run
`npm run generate:projects`, then `npm run projects:sync` in the portfolio and
`node scripts/build-readme.mjs` in the profile repository.

## Before finishing

- [ ] `npm run build` succeeds.
- [ ] Every page keeps its landmarks, single `<h1>` and skip link.
- [ ] Canonical URL, meta description and Open Graph tags are present and page-specific.
- [ ] No secrets committed.
- [ ] Copy is English.

<!-- standard:start -->
## Shared rules

The same in every repository of the owner. Their source is `standard/` in [dawidolko/dawidolko](https://github.com/dawidolko/dawidolko/tree/main/standard).

- Code, file names, commits and docs are in English. Visible texts live in the language files, with the same keys in every language, where the project has them.
- A source file opens with one block comment that says what it is for. No other comments unless the reason cannot be read from the code, and then as a block.
- Never invent a number, a review, a client or a source. An unknown value stays empty.
- Never commit a secret. Keys come from the environment.
- A change that a user can see updates `README.md`, `CHANGELOG.md` and the docs in the same commit.
- Interface: WCAG 2.2 AA, no sideways scroll at 320 px, reduced motion respected. Look at real pictures before calling it done (skill `ui-review`).
- Commits are short, in the imperative, and carry no trailers of tools.
- Skills for this repository: `release`, `repo-standard`, `ui-review`.
<!-- standard:end -->
