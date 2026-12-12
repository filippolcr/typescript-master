/**
 * Validates that the curriculum is well-formed and that every lesson file in
 * src/content/lessons matches a curriculum entry (number + slug + module).
 *
 * Run with: npm run check:curriculum
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { allLessons, lessonId } from '../src/data/curriculum.ts';

const errors: string[] = [];

allLessons.forEach((l, i) => {
  if (l.number !== i + 1) errors.push(`Curriculum numbering gap: expected ${i + 1}, got ${l.number} (${l.slug})`);
});
const slugs = new Set<string>();
for (const l of allLessons) {
  if (slugs.has(l.slug)) errors.push(`Duplicate slug: ${l.slug}`);
  slugs.add(l.slug);
}

const lessonsDir = 'src/content/lessons';
const byId = new Map(allLessons.map((l) => [lessonId(l), l]));
const files = readdirSync(lessonsDir).filter((f) => f.endsWith('.md'));

for (const file of files) {
  const id = file.replace(/\.md$/, '');
  const planned = byId.get(id);
  if (!planned) {
    errors.push(`${file} does not match any curriculum entry (expected <NNN>-<slug>.md)`);
    continue;
  }
  const src = readFileSync(join(lessonsDir, file), 'utf8');
  const num = /^number:\s*(\d+)/m.exec(src)?.[1];
  const mod = /^module:\s*['"]?([\w-]+)/m.exec(src)?.[1];
  if (Number(num) !== planned.number) errors.push(`${file}: frontmatter number ${num} != ${planned.number}`);
  if (mod !== planned.moduleId) errors.push(`${file}: frontmatter module ${mod} != ${planned.moduleId}`);
  const exerciseDir = join('exercises', id);
  if (!existsSync(join(exerciseDir, 'solution.ts'))) errors.push(`${file}: missing ${exerciseDir}/solution.ts`);
  if (!existsSync(join(exerciseDir, 'exercise.ts'))) errors.push(`${file}: missing ${exerciseDir}/exercise.ts`);
}

// Lessons must be published in order, with no gaps.
const publishedNumbers = files.map((f) => byId.get(f.replace(/\.md$/, ''))?.number).filter((n) => n !== undefined).sort((a, b) => a - b);
publishedNumbers.forEach((n, i) => {
  if (n !== i + 1) errors.push(`Lessons must be published in order: lesson ${i + 1} is missing but ${n} exists`);
});

if (errors.length > 0) {
  console.error(errors.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`✓ Curriculum OK: ${allLessons.length} planned, ${files.length} published.`);
