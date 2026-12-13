# Lesson writing guide

Every lesson is one Markdown file plus one exercises folder, shipped in its own pull request.
This guide is the contract for both humans and the daily lesson job.

The site is built with [Starlight](https://starlight.astro.build) (an Astro docs theme). A lesson PR only
adds Markdown and exercise files: **never touch layout code, `astro.config.mjs` or the sidebar.** The sidebar,
previous/next links, search index, roadmap and home page all update themselves from the new file and
`src/data/curriculum.ts`.

## Picking the next lesson

```bash
npm run next-lesson
```

prints the first curriculum entry in `src/data/curriculum.ts` that has no lesson file yet. Lessons are
written strictly in order. If earlier lesson PRs are still open (not merged), pass their numbers so they are
skipped, e.g. `npm run next-lesson -- --skip 4,5`. Each lesson PR branches from `main`, so PRs can be merged
in any order. Never change the curriculum numbering in a lesson PR.

## Files

| Path | Purpose |
| --- | --- |
| `src/content/docs/lessons/<NNN>-<slug>.md` | The lesson (plain `.md`, not `.mdx`). Served at `/lessons/<NNN>-<slug>/` |
| `exercises/<NNN>-<slug>/exercise.ts` | Starter file with `TODO`s (expected to have type errors until solved) |
| `exercises/<NNN>-<slug>/solution.ts` | Reference solution. Must type-check and run cleanly with `node` |

## Frontmatter

```yaml
---
title: <title from the curriculum>
number: <lesson number>
module: <module id from the curriculum>
description: <one or two sentences, what the reader will learn>
publishedAt: <YYYY-MM-DD, the publication date>
duration: <minutes to read + do the exercises, usually 30-60>
tags: [<3-6 short tags>]
tsVersion: '<major.minor of TypeScript the examples were checked with>'
---
```

All eight fields are required for lessons (`npm run check:curriculum` enforces it). Notes:

- `title` and `description` are rendered by the site as the page `<h1>` and meta description, so the body
  must **not** start with a `#` heading. Start straight with `## Why this matters`.
- Tags are YAML: quote values that YAML would otherwise parse as something else, e.g. `'null'`, `'true'`, `'7.0'`.
- Do not add a `sidebar` field; the sidebar label (`<N>. <title>`) comes from the curriculum.

## Required sections (in this order, as `##` headings)

1. **Why this matters**: the problem this concept solves, plus a bullet list "By the end of this lesson you will be able to".
2. **The concept**: the thorough explanation, built up in small `###` steps. Every claim gets a code example. Show compiler errors inline as `//  ~~~ Error message` comments, using the real TypeScript error text.
3. **Tutorial**: a hands-on, step-by-step walkthrough building something small and realistic.
4. **Worked examples**: at least three examples, from simple to tricky, each with a short explanation of *why*.
5. **Common pitfalls**: mistakes people really make, and how to avoid them.
6. **Exercises**: 3 to 5 exercises of increasing difficulty, pointing to the exercises folder, plus collapsible `<details>` blocks for **Hints** and **Solution**.
7. **Recap**: 4 to 6 bullet points.
8. **Further reading**: links to the official Handbook / TSConfig reference / release notes where relevant.

End with a one-line teaser for the next lesson in the curriculum.

## Markdown features

Plain GitHub-flavoured Markdown, plus:

- Code blocks are rendered by Expressive Code. Add a file name with ` ```ts title="cart.ts" `, and mark lines
  with ` ```ts {3-4} `. Keep error comments in the code (`//  ~~~ Error message`), not as line markers.
- Callouts use Starlight asides: `:::note`, `:::tip`, `:::caution`, `:::danger`, closed with `:::`.
- Collapsible blocks use raw `<details><summary>…</summary> … </details>` with blank lines around the content.
- Link to exercise files with absolute GitHub URLs (`https://github.com/filippolcr/typescript-master/tree/main/exercises/<NNN>-<slug>`).
  Link to other lessons with a relative path, e.g. `[lesson 2](../002-primitives-and-inference/)`.

## Quality bar

- Assume the reader has finished every previous lesson, and nothing after it. Do not use a concept before the lesson that teaches it (or flag it explicitly as a preview).
- Prefer realistic domains (carts, users, APIs, events) over `foo`/`bar`.
- Every code block must be correct. Verify non-trivial snippets by compiling them with the project's TypeScript.
- Use type-level tests from `exercises/_lib/assert.ts` (`Expect<Equal<A, B>>`) for type-level exercises and `check()` for runtime ones.
- Keep the tone direct and friendly. Explain the *why*, not just the *what*.

## Checks before opening the PR

```bash
npm run check   # astro check + solutions type-check + curriculum and frontmatter consistency
npm run build   # must list the new /lessons/<NNN>-<slug>/ route
node exercises/<NNN>-<slug>/solution.ts
```

## Pull request

- Branch: `lesson/<NNN>-<slug>`
- Title: `Lesson <N>: <title>`
- Body: a summary of what the lesson teaches, the outline of sections, the list of exercises, and how to run them.
