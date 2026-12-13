// @ts-check
import { existsSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { curriculum, lessonId } from './src/data/curriculum.ts';

const LESSONS_DIR = './src/content/docs/lessons';

/**
 * The sidebar is generated from the curriculum: one group per module, listing only
 * the lessons that have a Markdown file in src/content/docs/lessons/. Adding a lesson
 * file is enough to make it appear (and to wire up previous/next links).
 */
const lessonGroups = curriculum.flatMap((module, i) => {
  const items = module.lessons
    .filter((l) => existsSync(`${LESSONS_DIR}/${lessonId(l)}.md`))
    .map((l) => ({ label: `${l.number}. ${l.title}`, slug: `lessons/${lessonId(l)}` }));
  return items.length > 0 ? [{ label: `Module ${i + 1}: ${module.title}`, items }] : [];
});

// When deploying to GitHub Pages under https://<user>.github.io/typescript-master,
// the workflow sets BASE_PATH=/typescript-master. Locally it stays "/".
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://filippolcr.github.io',
  base: process.env.BASE_PATH ?? '/',
  integrations: [
    starlight({
      title: 'TypeScript Mastery',
      description: 'Daily TypeScript lessons, from fundamentals to type-level mastery.',
      logo: { src: './src/assets/logo.svg' },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/filippolcr/typescript-master' }],
      editLink: { baseUrl: 'https://github.com/filippolcr/typescript-master/edit/main/' },
      customCss: ['./src/styles/custom.css'],
      components: { PageTitle: './src/components/PageTitle.astro' },
      sidebar: [
        {
          label: 'Start here',
          items: [
            { label: 'Home', slug: 'index' },
            { label: 'Roadmap', slug: 'roadmap' },
          ],
        },
        ...lessonGroups,
      ],
    }),
  ],
});
