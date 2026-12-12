import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { curriculum } from './data/curriculum';

const moduleIds = curriculum.map((m) => m.id) as [string, ...string[]];

const lessons = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/lessons' }),
  schema: z.object({
    title: z.string(),
    /** Must match the lesson number in src/data/curriculum.ts. */
    number: z.number().int().positive(),
    module: z.enum(moduleIds),
    description: z.string(),
    publishedAt: z.coerce.date(),
    /** Estimated minutes to read and do the exercises. */
    duration: z.number().int().positive(),
    tags: z.array(z.string()).default([]),
    /** TypeScript version the examples were checked against. */
    tsVersion: z.string().optional(),
  }),
});

export const collections = { lessons };
