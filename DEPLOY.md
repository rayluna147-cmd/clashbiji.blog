# GitHub + Cloudflare 部署与正式上线操作指南（DEPLOY.md）

> 正式域名：`https://clashbiji.blog`  
> 生产分支：`main`  
> 部署架构：纯静态生成（SSG），**首选 Cloudflare Workers（Static Assets + Workers Builds Git 集成）**，同时 100% 兼容 **Cloudflare Pages Git Integration**。

---

## 为什么选择 Cloudflare Workers（Static Assets）？

根据 Astro 与 Cloudflare 官方当前文档，Cloudflare 推荐所有新项目优先使用 **Cloudflare Workers + Static Assets** 承载静态站点：
- 纯静态项目**无需**安装 `@astrojs/cloudflare` 适配器，也不需要引入 SSR；
- 项目根目录已内置 [wrangler.jsonc](wrangler.jsonc)，指向 `./dist` 并配置 `"not_found_handling": "404-page"`；
- 直接通过 Cloudflare Dashboard 的 **Workers Builds（Git 集成）** 自动构建与发布，自带预览部署，**无需额外编写重复的 GitHub Actions**。

---

## 一、创建 GitHub 仓库并推送代码

> 注意：请勿将 `.env`、IndexNow 密钥或任何私人 Token 提交到仓库。

```powershell
# 1. 初始化本地 Git 仓库（如尚未初始化）
git init -b main

# 2. 暂存并提交代码
git add .
git commit -m "feat: initial clashbiji.blog Astro knowledge blog"

# 3. 关联你在 GitHub 上新建的仓库（替换为你的实际仓库地址）
git remote add origin https://github.com/<你的用户名>/clashbiji.blog.git

# 4. 推送至 main 分支
git push -u origin main
```

---

## 二、方案 A：通过 Cloudflare Workers Builds 部署（官方推荐）

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → 左侧菜单进入 **Compute (Workers) → Workers & Pages** → 点击 **Create**。
2. 选择 **Import a repository（连接到 Git）**，授权 Cloudflare 访问你的 GitHub 账号，并选中 `clashbiji.blog` 仓库。
3. 核对构建配置：
   - **Project name**：`clashbiji-blog`（与 `wrangler.jsonc` 中的 `name` 一致）
   - **Production branch**：`main`
   - **Build command**：`npm run build`（自动执行 `astro build` 与 `pagefind` 中文索引）
   - **Deploy command**：`npx wrangler deploy`
   - **Node.js 版本（环境变量）**：建议在环境变量中设置 `NODE_VERSION = 22`（或 `24`）
4. 点击 **Save and Deploy**，等待首次构建完成并查看部署日志。

---

## 三、方案 B：通过 Cloudflare Pages 部署（传统静态托管备选）

如果你更习惯传统 Cloudflare Pages 界面：
1. 在 Cloudflare Dashboard 进入 **Workers & Pages → Create → Pages → Connect to Git**。
2. 选择 `clashbiji.blog` 仓库。
3. 填写构建设置：
   - **Production branch**：`main`
   - **Framework preset**：`Astro`
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
   - **Environment variables**：`NODE_VERSION = 22`
4. 点击 **Save and Deploy**。

---

## 四、绑定自定义域名与规范化 HTTPS（`https://clashbiji.blog`）

1. 确保 `clashbiji.blog` 的 DNS 已托管在 Cloudflare（使用 Cloudflare NS 记录）。
2. 在刚创建的 Worker（或 Pages 项目）的 **Settings → Domains & Routes（或 Custom Domains）** 中添加自定义域名：`clashbiji.blog`。
3. 确认 **SSL/TLS** 模式设为 **Full (strict)**，并开启 **Always Use HTTPS**。
4. **配置 `www` 301 重定向到非 `www`**：
   - 在 Cloudflare 域名的 **Rules → Redirect Rules** 中创建规则：
   - 当 Hostname 等于 `www.clashbiji.blog` 时，执行 **301 永久重定向** 到 `concat("https://clashbiji.blog", http.request.uri.path)`，并勾选保留查询字符串。
   - 确保全站 Canonical 唯一指向 `https://clashbiji.blog/...`。

---

## 五、查看部署日志、排障与回滚

- **查看日志**：在 Cloudflare 项目页进入 **Deployments**，点击对应 Commit 记录即可查看实时构建输出（含 Astro 生成页数与 Pagefind 索引统计）。
- **构建失败排查**：
  1. 优先检查 `NODE_VERSION` 是否为 `20+`（Astro 6 要求现代 Node 版本）；
  2. 本地运行 `npm run check` 与 `npm run build` 确认无 TypeScript 或 Frontmatter Schema 错误。
- **一键回滚**：在 Cloudflare **Deployments** 列表中找到上一个健康的生产版本，点击右侧菜单选择 **Rollback to this deployment** 即可秒级恢复。

---

## 六、上线后搜索引擎与运营准备

1. **Google Search Console**：添加网域属性 `clashbiji.blog`（通过 Cloudflare DNS TXT 验证），提交 Sitemap：`https://clashbiji.blog/sitemap-index.xml`。
2. **Bing Webmaster Tools**：验证域名并提交同一 Sitemap 地址；如需使用 IndexNow，按 [scripts/indexnow/README.md](scripts/indexnow/README.md) 安全配置密钥。
3. **配置主推推广链接**：在 `src/data/commercial.ts` 与 `src/data/brands.ts` 中填入光速云实际推广注册链接与实时核验价格，提交 `git push` 即可自动触发全站更新。

> 提示：提交 Sitemap 仅代表通知搜索引擎发现网站结构，实际抓取节奏、收录比例与搜索排名由 Google / Bing 算法自主决定。
