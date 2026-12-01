# clashbiji.blog 内容生产计划与 GEO/AEO 规范

## 1. 内容质量与 GEO/AEO 标准

所有核心文章必须遵循 **“先直答，后深讲，结构化，可溯源”** 的写作框架：

1. **AEO 直接答案模块（`quickAnswer`）**：在正文最顶部以高亮卡片呈现 80–150 字的精准结论，直接回应文章核心问题，适配搜索引擎精选摘要与 AI 搜索引用。
2. **清晰的层级结构**：唯一 `H1` + 逻辑递进的 `H2/H3`，合理穿插对比表格、步骤清单、YAML 代码块与提示框。
3. **实体与术语一致**：关键技术实体首次出现时给出清晰解释，并链接到站内对应科普页。
4. **真实与透明**：明确标注发布日期（`pubDate`）与最后更新日期（`updatedDate`）；涉及品牌价格与线路时注明资料来源与更新日期；不虚构实测数据或官方关系。
5. **结构化 FAQ**：页面确有问答需求时，在 Frontmatter 中配置 `faqs` 数组，页面同步渲染可见折叠问答并自动输出合规的 `FAQPage` JSON-LD。

---

## 2. 五大内容模板规范

1. **新手教程模板（Guide / Client）**：适用人群 → 直接答案 → 核心概念 → 准备工作 → 分步操作 → 常见问答 → 注意事项 → 相关阅读。
2. **技术知识模板（Network）**：直接答案 → 技术概述 → 工作原理 → 核心特点与对比表 → 适用场景 → 常见问题 → 延伸阅读。
3. **品牌资料模板（Brands）**：品牌概览 → 基础资料与核验状态 → 套餐价格表 → 线路与协议说明 → 客户端兼容性矩阵 → 优点与注意事项 → 更新记录。
4. **评测与对比模板（Reviews / Compare）**：评测维度 → 价格与流量对比 → 线路与协议差异 → 适用人群建议 → 数据说明与更新时间。
5. **故障排查模板（Troubleshooting）**：故障表现 → 快速自查清单 → 原因拆解与分步解决 → 不同系统差异 → 仍无法解决时的建议 → 相关阅读。

---

## 3. 首批上线高质量内容清单（20 篇核心文章 + 品牌数据库）

| 序号 | 栏目 | 文件路径（`src/content/articles/`） | 标题 |
|---|---|---|---|
| 1 | `guide` | `guide/airport-proxy.md` | 机场代理是什么？新手完整入门指南 |
| 2 | `guide` | `guide/airport-vs-vpn.md` | 机场和 VPN 有什么区别？原理、速度与适用场景全面对比 |
| 3 | `guide` | `guide/how-to-choose-airport.md` | 2026 年机场怎么选择？避坑指南与 6 大核心评估维度 |
| 4 | `guide` | `guide/value-airport-guide.md` | 性价比机场应该如何判断？流量倍率、月付与不限时套餐解析 |
| 5 | `clash` | `clash/what-is-clash.md` | Clash 是什么？从原版到 Mihomo 内核的完整知识介绍 |
| 6 | `clash` | `clash/proxy-modes-and-rules.md` | Clash 代理模式详解：规则模式、全局模式与直连模式区别 |
| 7 | `clients` | `clients/clash-verge-rev.md` | Clash Verge Rev 完整使用教程：安装、导入订阅与 TUN 模式配置 |
| 8 | `clients` | `clients/windows-clash-guide.md` | Windows Clash 客户端安装与配置入门指南 |
| 9 | `clients` | `clients/android-clash-guide.md` | Android 机场客户端选择与 Clash Meta 使用指南 |
| 10 | `clients` | `clients/ios-clash-guide.md` | iPhone / iPad 机场客户端选择指南（Shadowrocket / Stash / Loon） |
| 11 | `subscription` | `subscription/what-is-subscription.md` | 机场订阅是什么？原理、格式与安全使用指南 |
| 12 | `subscription` | `subscription/import-and-update.md` | Clash 订阅导入与自动更新完整教程 |
| 13 | `subscription` | `subscription/yaml-basics.md` | Clash YAML 配置文件基础知识与核心字段解析 |
| 14 | `network` | `network/airport-line-types.md` | 机场线路类型完整介绍：直连、中转、BGP、IEPL 与 IPLC 区别 |
| 15 | `network` | `network/proxy-protocols-guide.md` | 主流代理协议解析：Shadowsocks、VMess、VLESS、Trojan 与 Hysteria2 |
| 16 | `network` | `network/latency-and-speed-guide.md` | 机场节点延迟与速度怎么看？真连接测试与带宽排查指南 |
| 17 | `troubleshooting` | `troubleshooting/clash-cannot-connect.md` | Clash 无法连接的常见原因与逐项排查指南 |
| 18 | `troubleshooting` | `troubleshooting/subscription-update-failed.md` | 机场订阅失效、更新失败怎么办？8 步快速排查与修复 |
| 19 | `troubleshooting` | `troubleshooting/dns-issues-guide.md` | Clash DNS 异常与网络连接问题排查指南 |
| 20 | `ai-streaming` | `ai-streaming/ai-tools-network-guide.md` | ChatGPT、Claude 与 Gemini 网络连接问题与节点配置指南 |
| 21 | `ai-streaming` | `ai-streaming/streaming-compatibility-guide.md` | Netflix、Disney+ 与 YouTube 流媒体兼容性与解锁知识 |
| 22 | `reviews` | `reviews/guangsuyun-review.md` | 光速云机场资料整理与套餐线路分析（2026） |

### 品牌数据库初始档案（`src/data/brands.ts`）
- **光速云（Guangsuyun）** — 主推优先配置品牌（独立商业配置文件驱动，支持动态开关与披露）
- **星链云节点（示例整理档案）** — 专线定位参考档案（明确标注资料状态）
- **轻舟流量站（示例整理档案）** — 不限时按量定位参考档案（明确标注资料状态）
- **极光中转（示例整理档案）** — 高性价比中转定位参考档案（明确标注资料状态）

> 注：除用户后续提供最新官方实测数据外，品牌库中所有未实测价格与节点细节均明确标注资料来源类型与核验状态，绝不伪造实测跑分或官方合作身份。
