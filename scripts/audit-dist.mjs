import fs from 'node:fs';
import path from 'node:path';

function walk(dir) {
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(walk(p));
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const dist = path.resolve('dist');
const files = walk(dist);
const titles = new Map();
const descs = new Map();
const issues = [];
let totalLinks = 0;

for (const f of files) {
  const rel = '/' + path.relative(dist, f).replace(/\\/g, '/');
  const html = fs.readFileSync(f, 'utf8');
  const title = (html.match(/<title>(.*?)<\/title>/i) || [])[1] || '';
  const desc = (html.match(/<meta name="description" content="([^"]*)"/i) || [])[1] || '';
  const canon = (html.match(/<link rel="canonical" href="([^"]*)"/i) || [])[1] || '';
  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;

  if (!title) issues.push(`Missing title: ${rel}`);
  else if (titles.has(title)) issues.push(`Duplicate title: ${rel} vs ${titles.get(title)}`);
  else titles.set(title, rel);

  if (!desc) issues.push(`Missing description: ${rel}`);
  else if (descs.has(desc)) issues.push(`Duplicate description: ${rel} vs ${descs.get(desc)}`);
  else descs.set(desc, rel);

  if (!canon.startsWith('https://clashbiji.blog/')) issues.push(`Bad canonical: ${rel} -> ${canon}`);
  if (h1Count !== 1) issues.push(`H1 count=${h1Count} in ${rel}`);

  const hrefs = [...html.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]);
  for (const h of hrefs) {
    totalLinks++;
    const clean = h.replace(/\/$/, '');
    const candidates = [
      path.join(dist, h),
      path.join(dist, clean, 'index.html'),
      path.join(dist, clean + '.html'),
    ];
    if (!candidates.some((c) => fs.existsSync(c))) {
      issues.push(`Broken internal link in ${rel} -> ${h}`);
    }
  }
}

const sm0 = fs.readFileSync(path.join(dist, 'sitemap-0.xml'), 'utf8');
const smUrls = [...sm0.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (smUrls.some((u) => u.includes('/404') || u.includes('/search/'))) {
  issues.push('Sitemap contains /404 or /search/!');
}

console.log('HTML pages audited:', files.length);
console.log('Unique titles:', titles.size);
console.log('Unique descriptions:', descs.size);
console.log('Internal links checked:', totalLinks);
console.log('Sitemap URLs:', smUrls.length);
console.log('robots.txt exists:', fs.existsSync(path.join(dist, 'robots.txt')));
console.log('rss.xml exists:', fs.existsSync(path.join(dist, 'rss.xml')));
console.log('pagefind exists:', fs.existsSync(path.join(dist, 'pagefind', 'pagefind.js')));
console.log('Issues found:', issues.length);
if (issues.length) {
  console.error(issues.join('\n'));
  process.exit(1);
}
