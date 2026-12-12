/**
 * Prints the next lesson to write (the first curriculum entry without a file).
 * Run with: npm run next-lesson
 */
import { existsSync } from 'node:fs';
import { allLessons, curriculum, lessonId } from '../src/data/curriculum.ts';

const next = allLessons.find((l) => !existsSync(`src/content/lessons/${lessonId(l)}.md`));
if (!next) {
  console.log('All lessons are published. The curriculum is complete.');
  process.exit(0);
}
const module = curriculum.find((m) => m.id === next.moduleId);
console.log(JSON.stringify({ id: lessonId(next), file: `src/content/lessons/${lessonId(next)}.md`, exercises: `exercises/${lessonId(next)}/`, module: { id: module?.id, title: module?.title, level: module?.level }, ...next }, null, 2));
