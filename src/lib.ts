import { getCollection, type CollectionEntry } from 'astro:content';
import { allLessons, curriculum, lessonId } from './data/curriculum';

export type Lesson = CollectionEntry<'docs'>;

/** Published lessons (files in src/content/docs/lessons/), ordered by number. */
export async function getPublishedLessons(): Promise<Lesson[]> {
  const docs = await getCollection('docs', (e) => e.id.startsWith('lessons/'));
  return docs.sort((a, b) => (a.data.number ?? 0) - (b.data.number ?? 0));
}

export function lessonHref(id: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/lessons/${id}/`;
}

/** The curriculum annotated with which lessons are already published. */
export async function getRoadmap() {
  const published = new Set((await getPublishedLessons()).map((l) => l.id.replace(/^lessons\//, '')));
  return curriculum.map((module) => ({
    ...module,
    lessons: module.lessons.map((l) => {
      const id = lessonId(l);
      return { ...l, id, published: published.has(id) };
    }),
  }));
}

export const totalLessons = allLessons.length;
