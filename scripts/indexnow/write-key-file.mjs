import fs from 'node:fs';
import path from 'node:path';

const key = (process.env.INDEXNOW_KEY || '').trim();
if (!key) {
  process.exit(0);
}

if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
  console.error('[IndexNow] INDEXNOW_KEY 格式无效（需 8–128 位字母、数字或连字符）。');
  process.exit(1);
}

const distDir = path.resolve('dist');
if (!fs.existsSync(distDir)) {
  console.error('[IndexNow] dist/ 目录不存在，请先执行 astro build。');
  process.exit(1);
}

const outFile = path.join(distDir, `${key}.txt`);
fs.writeFileSync(outFile, key, 'utf8');
console.log(`[IndexNow] 已生成验证文件: dist/${key}.txt`);
