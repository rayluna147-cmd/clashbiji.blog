import fs from 'node:fs';
import path from 'node:path';

const HOST = 'clashbiji.blog';
const SITEMAP_URL = `https://${HOST}/sitemap-0.xml`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

function loadKeyFromDotEnv() {
  const envPath = path.resolve('.env');
  if (!fs.existsSync(envPath)) return '';
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = trimmed.match(/^INDEXNOW_KEY\s*=\s*(.+)$/);
    if (match) {
      return match[1].trim().replace(/^["']|["']$/g, '');
    }
  }
  return '';
}

const key = (process.env.INDEXNOW_KEY || loadKeyFromDotEnv()).trim();
if (!key) {
  console.error('[IndexNow] 未检测到 INDEXNOW_KEY。');
  console.error('请在本地 .env 文件中写入 INDEXNOW_KEY=你的32位密钥（.env 已在 .gitignore 中，不会上传 GitHub）。');
  process.exit(1);
}

if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
  console.error('[IndexNow] INDEXNOW_KEY 格式无效（需 8–128 位字母、数字或连字符）。');
  process.exit(1);
}

const keyLocation = `https://${HOST}/${key}.txt`;

// 1. Verify key file is live on clashbiji.blog
const keyCheck = await fetch(keyLocation);
if (!keyCheck.ok || (await keyCheck.text()).trim() !== key) {
  console.error(`[IndexNow] 线上验证文件不可用: ${keyLocation} (HTTP ${keyCheck.status})`);
  console.error('请确认已在 Cloudflare Pages 环境变量中添加相同的 INDEXNOW_KEY 并完成一次重新部署。');
  process.exit(2);
}

// 2. Collect URLs from CLI args or live sitemap-0.xml
let urls = process.argv.slice(2).filter((u) => u.startsWith(`https://${HOST}/`));
if (urls.length === 0) {
  const smResp = await fetch(SITEMAP_URL);
  if (!smResp.ok) {
    console.error(`[IndexNow] 无法读取线上 Sitemap: ${SITEMAP_URL} (HTTP ${smResp.status})`);
    process.exit(3);
  }
  const xml = await smResp.text();
  urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)]
    .map((m) => m[1].trim())
    .filter((u) => u.startsWith(`https://${HOST}/`));
}

if (urls.length === 0) {
  console.log('[IndexNow] 未找到可提交的规范 URL。');
  process.exit(0);
}

// 3. Submit to IndexNow API
const resp = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: HOST,
    key,
    keyLocation,
    urlList: urls.slice(0, 10000),
  }),
});

if (resp.ok) {
  console.log(`[IndexNow] 提交成功（HTTP ${resp.status}），已通知 ${urls.length} 条规范 URL。`);
  console.log('说明：API 接受提交代表 Bing 等搜索引擎已收到更新通知，实际抓取与收录请以 Bing Webmaster Tools 为准。');
} else {
  const body = await resp.text();
  console.error(`[IndexNow] 提交失败（HTTP ${resp.status}）: ${body}`);
  process.exit(4);
}
