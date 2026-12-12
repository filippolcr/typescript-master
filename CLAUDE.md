# TypeScript Mastery

A static Astro site of daily TypeScript lessons. Curriculum source of truth: `src/data/curriculum.ts`.

- Writing a lesson: follow `docs/LESSON_GUIDE.md` exactly. `npm run next-lesson` tells you which one is next.
- One lesson per pull request, branch `lesson/<NNN>-<slug>`.
- Before any PR: `npm run check` and `npm run build` must pass.
- Do not renumber or reorder the curriculum inside a lesson PR.
