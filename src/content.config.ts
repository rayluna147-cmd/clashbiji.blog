import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

export const CATEGORY_SLUGS = [
  'guide',
  'clash',
  'clients',
  'subscription',
  'network',
  'troubleshooting',
  'ai-streaming',
  'reviews',
] as const;

const faqSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum(CATEGORY_SLUGS),
    tags: z.array(z.string()).default([]),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    author: z.string().default('Clash 笔记编辑部'),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    pillar: z.boolean().default(false),
    readingMinutes: z.number().int().positive().optional(),
    keywords: z.array(z.string()).default([]),
    quickAnswer: z.string().optional(),
    audience: z.string().optional(),
    relatedSlugs: z.array(z.string()).default([]),
    canonicalURL: z.url().optional(),
    faqs: z.array(faqSchema).default([]),
  }),
});

export const collections = { articles };
