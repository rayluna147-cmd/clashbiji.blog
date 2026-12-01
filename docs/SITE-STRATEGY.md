# clashbiji.blog（Clash 笔记）全站战略与信息架构规划

> 文档版本：v1.0  
> 更新日期：2026-12-01  
> 规范域名：`https://clashbiji.blog`（HTTPS + 非 www 为唯一 Canonical 规范地址）

---

## 1. 项目核心定位与品牌 DNA

### 1.1 品牌资料

- **品牌名称**：Clash 笔记
- **英文标识**：ClashBiji
- **正式域名**：`https://clashbiji.blog`
- **网站类型**：面向简体中文用户的机场代理与 Clash 客户端综合知识博客
- **核心路线**：**教程获取搜索流量，知识库建立专业度，评测与对比帮助用户决策，品牌数据库承接商业转化。**

### 1.2 受众分层

| 受众类型 | 典型痛点 | 站内承接路径 |
|---|---|---|
| 完全新手 | 不懂“机场”“订阅”“节点”概念，怕买错跑路 | 首页新手入门中心 → `/guide/` → `/clients/` → `/recommend/` |
| 日常使用者 | 导入订阅失败、延迟高、ChatGPT/Netflix 异常 | `/subscription/` → `/troubleshooting/` → `/ai-streaming/` |
| 进阶/极客用户 | 研究 Mihomo 内核、YAML 规则分流、IEPL/IPLC/Hysteria2 协议 | `/clash/` → `/network/` → `/compare/` |
| 消费决策者 | 比较性价比、月付/按量套餐、核验品牌稳定性与线路 | `/recommend/` → `/brands/` → `/compare/` → `/reviews/` |

### 1.3 Site DNA（独立品牌调性）

- **设计定位**：**现代编辑部 × 数字技术笔记本（Modern Editorial Tech Notebook）**。
- **核心特征**：
  - 以温暖克制的宣纸白（`#F8FAFC` / `#FFFFFF`）与深墨青（`#0F172A`）作为日间主视觉，支持一键切换护眼暗色模式，拒绝把代理知识站做成刺眼的“黑客终端”。
  - 引入“笔记本索引标签”、“目录锚点轨道”、“直接答案摘要卡（AEO Box）”、“结构化参数徽章”等原创视觉语言。
  - 兼顾长篇中文技术文章的舒适排版与商业价格表格、品牌对比矩阵的高效扫读。

---

## 2. 导航与信息架构（Information Architecture）

为了避免顶部导航栏拥挤（13 个平铺入口会导致桌面端换行、权重分散），我们采用 **“7 大核心一级导航 + 专题下拉/二级聚合 + 页脚全站索引”** 的黄金扁平化架构：

### 2.1 一级主导航（Header）

1. **首页** (`/`)
2. **机场指南** (`/guide/`) — 包含：新手入门、选机场方法、套餐与线路常识
3. **机场推荐** (`/recommend/`) — 包含：2026 推荐榜、性价比/月付/按量筛选、品牌库入口
4. **Clash 教程** (`/clash/`) — 包含：客户端大全 (`/clients/`)、订阅与 YAML 配置 (`/subscription/`)
5. **品牌数据库** (`/brands/`) — 包含：全部品牌档案、套餐价格、线路信息、横向对比 (`/compare/`)、评测 (`/reviews/`)
6. **技术与排障** (`/network/`) — 包含：代理协议/专线技术 (`/network/`)、故障排查 (`/troubleshooting/`)、AI 与流媒体 (`/ai-streaming/`)
7. **搜索** (`/search/`) — 轻量级 Pagefind 静态全文检索入口

### 2.2 完整 URL 规范与专题集群（Topic Clusters）

所有 URL 遵循 **全小写、连字符分隔、末尾带斜杠（`trailingSlash: 'always'`）** 的规范，确保无重复抓取：

| 专题集群 | 入口 URL | 核心子路由 / 页面类型 |
|---|---|---|
| 机场指南专题 | `/guide/` | `/guide/[slug]/`（新手入门、机场 vs VPN、如何选机场、套餐常识等） |
| 机场推荐中心 | `/recommend/` | 综合推荐榜、按场景筛选（性价比 / 月付 / 不限时 / AI 专线） |
| Clash 知识专题 | `/clash/` | `/clash/[slug]/`（Clash 原理、代理模式、规则分流、Mihomo 内核等） |
| 客户端大全 | `/clients/` | `/clients/[slug]/`（Clash Verge Rev、Windows、Android、iOS、macOS 专题） |
| 订阅与配置 | `/subscription/` | `/subscription/[slug]/`（订阅导入、更新失败、YAML 基础、DNS 设置） |
| 品牌数据库 | `/brands/` | `/brands/[slug]/`（品牌独立档案、套餐表、线路与客户端兼容性、更新记录） |
| 评测与对比 | `/reviews/` & `/compare/` | `/reviews/[slug]/`（深度评测）、`/compare/`（交互式多品牌套餐与线路对比） |
| 网络技术库 | `/network/` | `/network/[slug]/`（SS/VMess/VLESS/Trojan/Hysteria2、BGP/IPLC/IEPL/中转/直连） |
| 故障排查中心 | `/troubleshooting/` | `/troubleshooting/[slug]/`（无法连接、订阅失效、节点超时、DNS 异常） |
| AI 与流媒体 | `/ai-streaming/` | `/ai-streaming/[slug]/`（ChatGPT/Claude/Gemini 网络、Netflix/Disney+/YouTube） |
| 站内工具与合规页 | `/search/`, `/sitemap/`, `/about/`, `/contact/`, `/privacy/`, `/terms/`, `/404` | 全文搜索、HTML 网站地图、关于我们、联系方式、隐私政策、服务与推广披露 |

---

## 3. 竞争与搜索意图洞察

通过分析中文搜索（Google / Bing）在“机场推荐”“Clash Verge Rev 教程”“机场订阅”等词下的结果形态，发现当前中文站点存在以下显著缺口：

1. **纯广告榜单多、知识体系弱**：多数“机场推荐”站点只有单一长文堆砌推广链接，缺乏清晰的协议、线路、故障排查和 YAML 规则知识支撑，E-E-A-T 信号薄弱。
2. **教程过时严重**：大量文章仍停留在已停止维护的 Clash for Windows (CFW)，对 **Clash Verge Rev + Mihomo (Clash Meta) 内核** 的完整体系覆盖不足。
3. **缺乏结构化数据与 AEO 直接回答**：文章开头废话多，未针对 AI 搜索（GEO/AEO）提供清晰的定义、对比表、实体关联和 FAQ 结构。
4. **品牌信息与评测混杂**：价格变动时难以维护，且缺乏透明度说明（如数据更新时间、资料来源、推广披露）。

**Clash 笔记的差异化护城河**：
- 每篇核心文章顶部内置 **“核心直答（AEO Summary）”** 卡片，方便用户 10 秒获取结论并利于搜索引擎/AI 提取。
- **数据与内容分离**：品牌档案、套餐价格、客户端兼容矩阵、商业推广配置独立存放在 `src/data/`（TypeScript 强类型），统一维护、全站联动。
- **透明披露机制**：所有推广链接统一使用 `target="_blank" rel="nofollow sponsored noopener"`，全站清晰标注独立第三方身份与推广佣金披露；未实测数据明确标注“资料整理/示例数据”及核验状态。

---

## 4. 技术选型与部署架构

### 4.1 核心技术栈

- **框架**：Astro（最新稳定版，纯静态输出 `output: 'static'`，零不必要客户端 JS）
- **内容管理**：Astro Content Layer API（`src/content.config.ts` + `glob()` 加载器，强类型 Zod Schema）
- **样式方案**：原生现代 CSS（CSS Custom Properties 设计令牌 + 语义化模块样式），体积轻量、无冗余框架开销，原生支持亮/暗双主题
- **站内搜索**：Pagefind（构建后生成静态分片索引，支持中文分词、毫秒级检索，无需后端服务）
- **SEO 与订阅**：`@astrojs/sitemap`（自动生成 `sitemap-index.xml` 与 `sitemap-0.xml`）+ `@astrojs/rss`（生成 `/rss.xml`）+ 原生 JSON-LD 生成器
- **类型检查**：`@astrojs/check` + `typescript`

### 4.2 Cloudflare 部署策略评估

经核验 Astro 与 Cloudflare 最新官方文档：
- **首选推荐方案**：**Cloudflare Workers（Static Assets 模式）+ Workers Builds Git 集成**。纯静态站点无需安装 `@astrojs/cloudflare` 适配器，只需在项目根目录提供 `wrangler.jsonc`（指向 `./dist` 并开启 `not_found_handling: "404-page"`），即可享受 Cloudflare 当前主推的构建部署管线与全球边缘分发。
- **兼容备选方案**：**Cloudflare Pages Git Integration**（Build command: `npm run build`，Build output directory: `dist`，Production branch: `main`）。由于输出为标准静态 `dist/` 目录，项目同时 100% 兼容两种方式，无需引入 SSR。

### 4.3 商业配置与主推品牌

- 建立独立商业配置文件 `src/data/commercial.ts`：
  - 默认将 **光速云（Guangsuyun）** 配置为优先推荐品牌（可随时通过配置文件切换主推开关、推荐位文案、推广链接与优惠码）。
  - 严禁在文章 Markdown 正文中硬编码推广链接，统一通过组件与数据层注入。
  - 所有未完全核验的外部品牌字段明确标注 `verificationStatus: 'pending'` 或“资料整理，以官网实时信息为准”。
