import { getCollection, type CollectionEntry } from 'astro:content';
import type { CategorySlug } from '../data/categories';

export type ArticleEntry = CollectionEntry<'articles'>;

/**
 * In Astro Content Layer, entry.id for `src/content/articles/guide/airport-proxy.md`
 * is `guide/airport-proxy`. This returns the canonical URL `/guide/airport-proxy/`.
 */
export function getArticleUrl(entry: ArticleEntry): string {
  const cleanId = entry.id.replace(/\.md$/, '');
  return `/${cleanId}/`;
}

export function getArticleSlug(entry: ArticleEntry): string {
  const parts = entry.id.replace(/\.md$/, '').split('/');
  return parts[parts.length - 1];
}

export async function getPublishedArticles(): Promise<ArticleEntry[]> {
  const all = await getCollection('articles', ({ data }) => !data.draft);
  return all.sort((a, b) => {
    const timeB = (b.data.updatedDate ?? b.data.pubDate).getTime();
    const timeA = (a.data.updatedDate ?? a.data.pubDate).getTime();
    return timeB - timeA;
  });
}

export async function getArticlesByCategory(category: CategorySlug): Promise<ArticleEntry[]> {
  const all = await getPublishedArticles();
  return all.filter((item) => item.data.category === category);
}

export function getRelatedArticles(
  current: ArticleEntry,
  allArticles: ArticleEntry[],
  limit = 4
): ArticleEntry[] {
  const bySlug = new Map<string, ArticleEntry>();
  for (const a of allArticles) {
    bySlug.set(getArticleSlug(a), a);
    bySlug.set(a.id.replace(/\.md$/, ''), a);
  }

  const picked: ArticleEntry[] = [];
  const seen = new Set<string>([current.id]);

  // 1. Explicit relatedSlugs first
  for (const slug of current.data.relatedSlugs ?? []) {
    const match = bySlug.get(slug);
    if (match && !seen.has(match.id)) {
      picked.push(match);
      seen.add(match.id);
    }
  }

  // 2. Same category articles
  for (const candidate of allArticles) {
    if (picked.length >= limit) break;
    if (!seen.has(candidate.id) && candidate.data.category === current.data.category) {
      picked.push(candidate);
      seen.add(candidate.id);
    }
  }

  // 3. Tag overlap fallback
  const currentTags = new Set(current.data.tags ?? []);
  for (const candidate of allArticles) {
    if (picked.length >= limit) break;
    if (!seen.has(candidate.id) && candidate.data.tags.some((t) => currentTags.has(t))) {
      picked.push(candidate);
      seen.add(candidate.id);
    }
  }

  // 4. Fill remaining with featured / latest
  for (const candidate of allArticles) {
    if (picked.length >= limit) break;
    if (!seen.has(candidate.id)) {
      picked.push(candidate);
      seen.add(candidate.id);
    }
  }

  return picked.slice(0, limit);
}
