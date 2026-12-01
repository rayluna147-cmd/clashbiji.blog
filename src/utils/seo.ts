import { SITE } from '../data/site';

export function buildCanonical(pathname: string, override?: string): string {
  if (override) return override;
  const normalized = pathname.endsWith('/') || pathname.includes('.') ? pathname : `${pathname}/`;
  return new URL(normalized, SITE.url).toString();
}

export function buildTitle(pageTitle?: string, includeSiteName = true): string {
  if (!pageTitle) return `${SITE.name}｜${SITE.tagline}`;
  if (!includeSiteName || pageTitle.includes(SITE.name)) return pageTitle;
  return `${pageTitle} - ${SITE.name}`;
}
