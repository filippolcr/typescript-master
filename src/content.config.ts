import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { curriculum } from './data/curriculum';

const moduleIds = curriculum.map((m) => m.id) as [string, ...string[]];

/**
 * Every page of the site lives in src/content/docs. Lessons are the files in
 * src/content/docs/lessons/ and carry the extra fields below. They are optional
 * here because non-lesson pages (home, roadmap) don't have them; for lesson files
 * `npm run check:curriculum` makes them required.
 */
const docs = defineCollection({
  loader: docsLoader(),
  schema: docsSchema({
    extend: z.object({
      /** Must match the lesson number in src/data/curriculum.ts. */
      number: z.number().int().positive().optional(),
      module: z.enum(moduleIds).optional(),
      publishedAt: z.coerce.date().optional(),
      /** Estimated minutes to read and do the exercises. */
      duration: z.number().int().positive().optional(),
      tags: z.array(z.string()).default([]),
      /** TypeScript version the examples were checked against. */
      tsVersion: z.string().optional(),
    }),
  }),
});

export const collections = { docs };
