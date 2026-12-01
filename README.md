# Clash 笔记（clashbiji.blog）

> 面向简体中文用户的机场代理与 Clash 客户端综合知识博客、配置教程中心与结构化品牌资料平台。  
> 规范生产域名：`https://clashbiji.blog`（HTTPS + 非 www）

---

## 项目核心定位

- **教程获取搜索流量**：覆盖机场入门、Clash Verge Rev / Mihomo 安装、订阅导入、YAML 规则与故障排查。
- **知识库建立专业度**：拆解 Shadowsocks / VLESS / Trojan / Hysteria2 协议与直连 / BGP 中转 / IEPL / IPLC 专线技术。
- **评测与对比辅助决策**：提供交互式多品牌套餐价格、每 100GB 单价与线路横向对比。
- **品牌数据库承接转化**：数据与文章分离，独立商业配置文件（`src/data/commercial.ts`）管理主推品牌（默认配置为光速云）与合规披露。

---

## 技术栈

- **框架**：Astro（静态生成 `output: 'static'`，Astro Content Layer API）
- **类型安全**：TypeScript + `@astrojs/check`
- **全文检索**：Pagefind（静态中文分词索引，无后端依赖）
- **SEO / 订阅**：`@astrojs/sitemap` + `@astrojs/rss` + 原生 JSON-LD（Organization / WebSite / Article / BreadcrumbList / ItemList / FAQPage）
- **样式体系**：原创 CSS Custom Properties 设计令牌 + 亮/暗双主题 + 零外部框架体积负担
- **部署目标**：Cloudflare Workers（Static Assets，通过 `wrangler.jsonc`）或 Cloudflare Pages Git 集成

---

## 本地开发与构建

要求 Node.js >= 20（当前验证环境：Node v24.13.1 / npm 11.8.0）。

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器
npm run dev

# 3. 执行 Astro + TypeScript 严格检查
npm run check

# 4. 执行生产静态构建 + Pagefind 中文全文检索索引生成
npm run build

# 5. 本地预览生产构建结果（含 Pagefind 搜索）
npm run preview
```

---

## 内容与数据管理

| 维护任务 | 文件位置 | 说明 |
|---|---|---|
| 新增或编辑文章 | `src/content/articles/<栏目>/<slug>.md` | 支持 `guide`, `clash`, `clients`, `subscription`, `network`, `troubleshooting`, `ai-streaming`, `reviews` 八大栏目，含 `quickAnswer`（AEO 直答）与 `faqs`（自动生成 FAQPage Schema） |
| 修改主推品牌与推广链接 | `src/data/commercial.ts` | 集中管理优先推荐品牌（默认光速云）、推广链接、优惠码与透明披露文案，切勿在文章中硬编码推广链接 |
| 更新品牌数据库与套餐 | `src/data/brands.ts` | 修改后自动联动首页、推荐中心、品牌列表、品牌详情页与横向对比表 |
| 更新客户端速查表 | `src/data/clients.ts` | 自动更新 `/clients/` 页面的交互筛选表格 |
| 站点与导航配置 | `src/data/site.ts`, `src/data/navigation.ts` | 管理站点元信息、顶部下拉导航与页脚 4 栏索引 |

---

## 项目文档目录

- [全站战略与信息架构](docs/SITE-STRATEGY.md)
- [品牌视觉与设计规范](docs/DESIGN-SYSTEM.md)
- [关键词矩阵与页面映射](docs/KEYWORD-MAP.md)
- [内容生产计划与 GEO/AEO 规范](docs/CONTENT-PLAN.md)
- [正式上线 SEO 检查表](docs/SEO-CHECKLIST.md)
- [GitHub + Cloudflare 详细部署指南](DEPLOY.md)
