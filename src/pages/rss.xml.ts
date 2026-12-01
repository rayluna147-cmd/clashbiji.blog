import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../data/site';
import { getPublishedArticles, getArticleUrl } from '../utils/articles';

export async function GET(context: APIContext) {
  const articles = await getPublishedArticles();
  return rss({
    title: `${SITE.name}｜${SITE.tagline}`,
    description: SITE.description,
    site: context.site ?? SITE.url,
    customData: '<language>zh-cn</language>',
    items: articles.map((article) => ({
      title: article.data.title,
      description: article.data.description,
      pubDate: article.data.updatedDate ?? article.data.pubDate,
      link: getArticleUrl(article),
    })),
  });
}
