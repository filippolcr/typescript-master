import { getCollection, type CollectionEntry } from 'astro:content';
import { allLessons, curriculum, lessonId } from '../data/curriculum';

export type Lesson = CollectionEntry<'lessons'>;

/** Published lessons, ordered by lesson number. */
export async function getPublishedLessons(): Promise<Lesson[]> {
  const lessons = await getCollection('lessons');
  return lessons.sort((a, b) => a.data.number - b.data.number);
}

export function lessonHref(id: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/lessons/${id}/`;
}

/** The curriculum annotated with which lessons are already published. */
export async function getRoadmap() {
  const published = new Set((await getPublishedLessons()).map((l) => l.id));
  return curriculum.map((module) => ({
    ...module,
    lessons: module.lessons.map((l) => {
      const id = lessonId(l);
      return { ...l, id, published: published.has(id) };
    }),
  }));
}

export const totalLessons = allLessons.length;
