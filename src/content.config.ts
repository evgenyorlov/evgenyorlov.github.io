import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

const pages = defineCollection({
  loader: glob({
    base: './content',
    pattern: '!(posts)/index.md',
    generateId: ({ entry }) => entry.replace(/\/index\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
  }),
});

const posts = defineCollection({
  loader: glob({
    base: './content',
    pattern: 'posts/**/[^_]*.{md,mdx}',
    generateId: ({ entry }) => entry.slice('posts/'.length).replace(/(?:\/index)?\.mdx?$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date(),
    draft: z.boolean().default(false),
    tags: z.array(z.string().trim().min(1)).default([]),
    categories: z.array(z.string().trim().min(1)).default([]),
    authors: z.array(z.string().trim().min(1)).default([]),
    series: z.array(z.string().trim().min(1)).default([]),
  }),
});

export const collections = { pages, posts };
