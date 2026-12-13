/**
 * Validates that the curriculum is well-formed and that every lesson file in
 * src/content/docs/lessons matches a curriculum entry (number + slug + module).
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

const lessonsDir = 'src/content/docs/lessons';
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
  // The site schema keeps these optional (non-lesson pages share it), so require them here.
  const frontmatter = /^---\n([\s\S]*?)\n---/.exec(src)?.[1] ?? '';
  for (const field of ['title', 'number', 'module', 'description', 'publishedAt', 'duration', 'tags', 'tsVersion']) {
    if (!new RegExp(`^${field}:`, 'm').test(frontmatter)) errors.push(`${file}: missing frontmatter field "${field}"`);
  }
  if (Number(num) !== planned.number) errors.push(`${file}: frontmatter number ${num} != ${planned.number}`);
  if (mod !== planned.moduleId) errors.push(`${file}: frontmatter module ${mod} != ${planned.moduleId}`);
  const exerciseDir = join('exercises', id);
  if (!existsSync(join(exerciseDir, 'solution.ts'))) errors.push(`${file}: missing ${exerciseDir}/solution.ts`);
  if (!existsSync(join(exerciseDir, 'exercise.ts'))) errors.push(`${file}: missing ${exerciseDir}/exercise.ts`);
}

// Lessons are written in order, but each one is its own PR off main, so a later
// lesson may be merged before an earlier one. Gaps are reported, not fatal.
const publishedNumbers = new Set(files.map((f) => byId.get(f.replace(/\.md$/, ''))?.number));
const highest = Math.max(0, ...[...publishedNumbers].filter((n) => n !== undefined));
const gaps = allLessons.filter((l) => l.number < highest && !publishedNumbers.has(l.number));
if (gaps.length > 0) console.warn(`! Not merged yet: ${gaps.map((l) => `#${l.number} ${l.slug}`).join(', ')}`);

if (errors.length > 0) {
  console.error(errors.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`✓ Curriculum OK: ${allLessons.length} planned, ${files.length} published.`);
