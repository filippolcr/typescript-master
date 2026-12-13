/**
 * Prints the next lesson to write: the first curriculum entry that has no file
 * on this branch and is not listed in --skip (lesson numbers already open as PRs).
 *
 *   npm run next-lesson
 *   npm run next-lesson -- --skip 4,5
 */
import { existsSync } from 'node:fs';
import { allLessons, curriculum, lessonId } from '../src/data/curriculum.ts';

const skipArg = process.argv.indexOf('--skip');
const skip = new Set(
  skipArg === -1 ? [] : (process.argv[skipArg + 1] ?? '').split(',').filter(Boolean).map(Number),
);
const next = allLessons.find((l) => !skip.has(l.number) && !existsSync(`src/content/docs/lessons/${lessonId(l)}.md`));
if (!next) {
  console.log('All lessons are published. The curriculum is complete.');
  process.exit(0);
}
const module = curriculum.find((m) => m.id === next.moduleId);
console.log(JSON.stringify({ id: lessonId(next), file: `src/content/docs/lessons/${lessonId(next)}.md`, exercises: `exercises/${lessonId(next)}/`, module: { id: module?.id, title: module?.title, level: module?.level }, ...next }, null, 2));
