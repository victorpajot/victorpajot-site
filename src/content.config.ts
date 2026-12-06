// Textes « Mon travail sur le film » : src/content/films/<slug>.fr.md et <slug>.en.md.
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const travail = defineCollection({
  loader: glob({ pattern: '*.{fr,en}.md', base: './src/content/films', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: z.object({
    /** Liste facultative de points courts (séquences, outils, équipe…). */
    points: z.array(z.string()).default([]),
  }),
});

export const collections = { travail };
