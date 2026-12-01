# clashbiji.blog 上线前 SEO / GEO 技术核验清单

> 本清单用于记录建站完成后的实际构建与 SEO 验证结果，并在上线前逐项复核。

---

## 1. 全站基础 SEO 核验

- [x] **规范域名统一**：`astro.config.mjs` 已配置 `site: 'https://clashbiji.blog'` 与 `trailingSlash: 'always'`
- [x] **唯一 Title 与 Meta Description**：所有页面均通过 `BaseLayout` / `SEO.astro` 传入独立标题与摘要，无全站共用模板标题
- [x] **Canonical 标签**：全站自动生成指向 `https://clashbiji.blog/.../` 的规范链接
- [x] **H1 / H2 / H3 语义层级**：每页仅有一个 H1，正文小节使用 H2/H3 并自动生成文章目录（TOC）
- [x] **Open Graph 与 Twitter Card**：已完整输出 `og:title`、`og:description`、`og:url`、`og:type`、`article:published_time`、`article:modified_time`
- [x] **Robots 索引控制**：
  - 正常内容页：`index, follow, max-image-preview:large, max-snippet:-1`
  - 搜索结果页（`/search/`）与 404 页（`/404.html`）：正确配置 `noindex, nofollow`
- [x] **网站地图一致性**：
  - `public/robots.txt` 指向 `https://clashbiji.blog/sitemap-index.xml`
  - `@astrojs/sitemap` 实际生成 `dist/sitemap-index.xml` 与 `dist/sitemap-0.xml`，且已过滤 `/404` 与 `/search/`
  - `/sitemap/` HTML 网站地图采用真实 `<a href>` 链接，覆盖全站全部公开页面
- [x] **RSS 订阅**：已生成 `/rss.xml` 并在 `<head>` 中提供自动发现标签

---

## 2. 结构化数据（JSON-LD）与 GEO / AEO

- [x] 首页输出 `Organization` + `WebSite`（含 `SearchAction`）
- [x] 一级栏目页、推荐中心、品牌库输出 `BreadcrumbList` + `ItemList`
- [x] 所有文章页输出 `BreadcrumbList` + `Article`（含 `datePublished`、`dateModified`、`articleSection`、`keywords`）
- [x] 含有可见折叠 FAQ 的页面（全部 22 篇文章 + `/recommend/`）同步输出合规的 `FAQPage` JSON-LD
- [x] 每篇核心文章顶部均具备 **AEO 核心直答卡（`quickAnswer`）**，便于用户速览与 AI 搜索提取
- [x] 零虚构评分、零伪造实测跑分、所有外部推广链接均标注 `rel="nofollow sponsored noopener"` 并含透明披露

---

## 3. 站内链接与无孤立页检查

- [x] 首页 → 8 大专题中心 → 22 篇核心文章形成完整层级链路
- [x] 文章底部均自动挂载“上一篇 / 下一篇”与“相关知识与延伸阅读（4 篇）”
- [x] 品牌数据库、推荐中心、套餐对比页与客户端大全之间完成双向内链闭环
- [x] 构建产物已完成全站内部 `<a href>` 死链扫描（详见最终交付报告）

---

## 4. 上线后外部平台待办（需站长手动操作）

- [ ] 绑定自定义域名 `clashbiji.blog` 并启用 Cloudflare `www` → 非 `www` 301 跳转
- [ ] 在 Google Search Console 验证域名并提交 `https://clashbiji.blog/sitemap-index.xml`
- [ ] 在 Bing Webmaster Tools 验证域名并提交 Sitemap
- [ ] 在 `src/data/commercial.ts` 与 `src/data/brands.ts` 中配置光速云实际推广链接与实时核验套餐价格
