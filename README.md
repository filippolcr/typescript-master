# TypeScript Mastery

A personal course to go from TypeScript fundamentals to type-level programming mastery.
A new lesson is written every morning and arrives as a pull request: review it, do the exercises, merge it.
The site is built with [Astro Starlight](https://starlight.astro.build): sidebar, full-text search, dark mode
and a per-lesson table of contents come for free, and the sidebar fills itself from the lessons folder.

## Structure

```
src/data/curriculum.ts        # the roadmap (56 lessons, 7 modules)
src/content/docs/lessons/*.md # published lessons (Starlight pages)
src/content/docs/*.mdx        # home and roadmap pages
src/components/               # roadmap, progress and lesson-title components
exercises/<lesson>/           # exercise.ts (starter) + solution.ts
exercises/_lib/assert.ts      # Expect<Equal<...>> and check() helpers
docs/LESSON_GUIDE.md          # the format every lesson follows
```

## Commands

| Command | Action |
| --- | --- |
| `npm install` | Install dependencies (Node 24 LTS, or 22.23.4+) |
| `npm run dev` | Start the site at `localhost:4321` |
| `npm run build` | Build the static site into `dist/` |
| `npm run check` | Type-check the site, the exercise solutions and the curriculum |
| `npm run next-lesson` | Show which lesson comes next |
| `node exercises/<lesson>/exercise.ts` | Run your exercise attempt |

## Daily workflow

1. A lesson PR appears each morning (`Lesson N: ...`).
2. Read it on the PR preview or run `npm run dev` on the branch.
3. Do the exercises in `exercises/<lesson>/exercise.ts` until the editor shows no errors and it runs cleanly.
4. Compare with `solution.ts`, then merge the PR.

## Roadmap

1. **Foundations**: compiler, primitives, functions, unions, narrowing
2. **The type system in depth**: structural typing, discriminated unions, `satisfies`, classes, modules
3. **Generics**: constraints, inference, `keyof`, utility types
4. **Type-level programming**: mapped, conditional and template literal types, `infer`, recursion, variance
5. **Real-world patterns**: strictness, Result types, branded types, validation, decorators, `.d.ts`
6. **Ecosystem and tooling**: module resolution, monorepos, type tests, React, TypeScript 7
7. **Mastery projects**: type-safe router, query builder, type-level parser, compiler API, capstone
