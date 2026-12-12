# Lesson writing guide

Every lesson is one Markdown file plus one exercises folder, shipped in its own pull request.
This guide is the contract for both humans and the daily lesson job.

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
| `src/content/lessons/<NNN>-<slug>.md` | The lesson |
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

## Quality bar

- Assume the reader has finished every previous lesson, and nothing after it. Do not use a concept before the lesson that teaches it (or flag it explicitly as a preview).
- Prefer realistic domains (carts, users, APIs, events) over `foo`/`bar`.
- Every code block must be correct. Verify non-trivial snippets by compiling them with the project's TypeScript.
- Use type-level tests from `exercises/_lib/assert.ts` (`Expect<Equal<A, B>>`) for type-level exercises and `check()` for runtime ones.
- Keep the tone direct and friendly. Explain the *why*, not just the *what*.

## Checks before opening the PR

```bash
npm run check   # astro check + solutions type-check + curriculum consistency
npm run build
node exercises/<NNN>-<slug>/solution.ts
```

## Pull request

- Branch: `lesson/<NNN>-<slug>`
- Title: `Lesson <N>: <title>`
- Body: a summary of what the lesson teaches, the outline of sections, the list of exercises, and how to run them.
