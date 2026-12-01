import fs from 'node:fs';
import path from 'node:path';

function walk(dir, ext) {
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(walk(p, ext));
    else if (e.name.endsWith(ext)) out.push(p);
  }
  return out;
}

const issues = [];

// 1. Audit all Markdown articles (pure Hanzi >= 5000)
const mdFiles = walk(path.resolve('src/content/articles'), '.md').sort();
let minH = Infinity;
let maxH = 0;
let sumH = 0;
const under5k = [];

for (const f of mdFiles) {
  const raw = fs.readFileSync(f, 'utf8');
  const body = raw.replace(/^---[\s\S]*?---/, '');
  const hanzi = (body.match(/[\u4e00-\u9fff]/g) || []).length;
  sumH += hanzi;
  if (hanzi < minH) minH = hanzi;
  if (hanzi > maxH) maxH = hanzi;
  if (hanzi < 5000) {
    const rel = path.relative(path.resolve('src/content/articles'), f).replace(/\\/g, '/');
    under5k.push({ rel, hanzi });
    issues.push(`Article under 5000 pure Hanzi: ${rel} (${hanzi})`);
  }
}

// 2. Audit all built HTML pages (SEO tags, internal links, hash anchors, orphans)
const dist = path.resolve('dist');
const htmlFiles = walk(dist, '.html').sort();
const titles = new Map();
const descs = new Map();
const pageHtml = new Map();
const pageIds = new Map();
const incoming = new Map();

for (const f of htmlFiles) {
  const rel = '/' + path.relative(dist, f).replace(/\\/g, '/');
  const route = rel === '/index.html' ? '/' : rel.replace(/\/index\.html$/, '/');
  const html = fs.readFileSync(f, 'utf8');
  pageHtml.set(route, html);
  incoming.set(route, 0);
  pageIds.set(route, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));

  const title = (html.match(/<title>(.*?)<\/title>/i) || [])[1] || '';
  const desc = (html.match(/<meta name="description" content="([^"]*)"/i) || [])[1] || '';
  const canon = (html.match(/<link rel="canonical" href="([^"]*)"/i) || [])[1] || '';
  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;

  if (!title) issues.push(`Missing title: ${route}`);
  else if (titles.has(title)) issues.push(`Duplicate title: ${route} vs ${titles.get(title)}`);
  else titles.set(title, route);

  if (!desc) issues.push(`Missing description: ${route}`);
  else if (descs.has(desc)) issues.push(`Duplicate description: ${route} vs ${descs.get(desc)}`);
  else descs.set(desc, route);

  if (!canon.startsWith('https://clashbiji.blog/')) issues.push(`Bad canonical: ${route} -> ${canon}`);
  if (h1Count !== 1) issues.push(`H1 count=${h1Count} in ${route}`);
}

let totalInternal = 0;
let brokenLinks = 0;
let brokenAnchors = 0;

for (const [route, html] of pageHtml.entries()) {
  const htmlWithoutScripts = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  const hrefs = [...htmlWithoutScripts.matchAll(/<a[^>]+href="([^"]+)"/gi)].map((m) => m[1]);
  for (const href of hrefs) {
    if (!href || href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('javascript:')) {
      continue;
    }
    totalInternal++;

    if (href.startsWith('#')) {
      const id = decodeURIComponent(href.slice(1));
      if (id && !pageIds.get(route).has(id)) {
        brokenAnchors++;
        issues.push(`Broken local anchor in ${route} -> ${href}`);
      }
      continue;
    }

    const [rawPath, hash] = href.split('#');
    const cleanPath = rawPath.split('?')[0];

    if (cleanPath.endsWith('.xml') || cleanPath.endsWith('.svg') || cleanPath.endsWith('.txt')) {
      if (!fs.existsSync(path.join(dist, cleanPath))) {
        brokenLinks++;
        issues.push(`Broken static asset link in ${route} -> ${href}`);
      }
      continue;
    }

    const normRoute = cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`;
    if (!pageHtml.has(normRoute)) {
      brokenLinks++;
      issues.push(`Broken internal link in ${route} -> ${href}`);
    } else {
      incoming.set(normRoute, (incoming.get(normRoute) || 0) + 1);
      if (hash) {
        const id = decodeURIComponent(hash);
        if (!pageIds.get(normRoute).has(id)) {
          brokenAnchors++;
          issues.push(`Broken cross-page anchor in ${route} -> ${href}`);
        }
      }
    }
  }
}

const orphans = [...incoming.entries()]
  .filter(([r, c]) => c === 0 && r !== '/404.html')
  .map(([r]) => r);

for (const o of orphans) {
  issues.push(`Orphan page (0 incoming links): ${o}`);
}

const sm0 = fs.readFileSync(path.join(dist, 'sitemap-0.xml'), 'utf8');
const smUrls = [...sm0.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (smUrls.some((u) => u.includes('/404') || u.includes('/search/'))) {
  issues.push('Sitemap contains /404 or /search/!');
}

console.log('=== ARTICLE WORD COUNT AUDIT ===');
console.log(`Articles: ${mdFiles.length} | Min pure Hanzi: ${minH} | Max: ${maxH} | Avg: ${Math.round(sumH / mdFiles.length)} | Under 5000: ${under5k.length}`);
console.log('=== INTERNAL LINK, ANCHOR & SEO AUDIT ===');
console.log(`HTML pages audited: ${htmlFiles.length}`);
console.log(`Unique titles: ${titles.size} | Unique descriptions: ${descs.size}`);
console.log(`Internal <a> links checked: ${totalInternal}`);
console.log(`Broken internal links: ${brokenLinks} | Broken hash anchors: ${brokenAnchors}`);
console.log(`Orphan pages: ${orphans.length}`);
console.log(`Sitemap URLs: ${smUrls.length} | robots.txt: ${fs.existsSync(path.join(dist, 'robots.txt'))} | rss.xml: ${fs.existsSync(path.join(dist, 'rss.xml'))} | pagefind: ${fs.existsSync(path.join(dist, 'pagefind', 'pagefind.js'))}`);
console.log(`Total issues found: ${issues.length}`);

if (issues.length) {
  console.error(issues.join('\n'));
  process.exit(1);
}
