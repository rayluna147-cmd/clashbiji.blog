export type CategorySlug =
  | 'guide'
  | 'clash'
  | 'clients'
  | 'subscription'
  | 'network'
  | 'troubleshooting'
  | 'ai-streaming'
  | 'reviews';

export interface CategoryMeta {
  slug: CategorySlug;
  name: string;
  shortName: string;
  href: string;
  tagline: string;
  description: string;
  quickSummary: string;
  icon: string;
  relatedCategories: CategorySlug[];
}

export const CATEGORIES: Record<CategorySlug, CategoryMeta> = {
  guide: {
    slug: 'guide',
    name: '机场指南',
    shortName: '机场指南',
    href: '/guide/',
    tagline: '从零理解机场代理、套餐计费与科学选型方法',
    description:
      '系统讲解什么是机场代理、机场与 VPN 的区别、流量倍率与计费周期，以及 2026 年新手如何避坑选择稳定可靠的代理服务。',
    quickSummary:
      '“机场”是提供代理节点订阅服务的商业服务商。新手选型应遵循：优先月付试水、关注中转/IEPL 线路稳定性、核验客户端兼容性并避免轻信过度低价年付。',
    icon: 'compass',
    relatedCategories: ['clients', 'subscription', 'network'],
  },
  clash: {
    slug: 'clash',
    name: 'Clash 知识专题',
    shortName: 'Clash 专题',
    href: '/clash/',
    tagline: '深入理解 Clash 内核演进（Mihomo）、代理模式与规则分流',
    description:
      '覆盖 Clash 生态发展脉络、Mihomo（原 Clash Meta）内核特性、规则/全局/直连代理模式差异与分流规则策略设计。',
    quickSummary:
      '原版 Clash 与 Clash for Windows 已停止维护，当前主流生态以开源的 Mihomo（Clash Meta）内核为核心，配合 Clash Verge Rev 等现代客户端实现多协议与规则分流。',
    icon: 'layers',
    relatedCategories: ['clients', 'subscription', 'troubleshooting'],
  },
  clients: {
    slug: 'clients',
    name: 'Clash 客户端大全',
    shortName: '客户端',
    href: '/clients/',
    tagline: 'Windows、macOS、Android 与 iOS 全平台客户端安装与配置教程',
    description:
      '整理各操作系统下活跃维护的 Clash 与代理客户端，提供 Clash Verge Rev、Clash Meta for Android、Shadowrocket、Stash 等安装与使用指南。',
    quickSummary:
      '桌面端（Windows / macOS / Linux）首选活跃维护的 Clash Verge Rev；Android 推荐基于 Mihomo 内核的客户端；iOS 常用 Shadowrocket、Stash 或 Loon。',
    icon: 'monitor',
    relatedCategories: ['clash', 'subscription', 'troubleshooting'],
  },
  subscription: {
    slug: 'subscription',
    name: '订阅与配置',
    shortName: '订阅配置',
    href: '/subscription/',
    tagline: '机场订阅导入、自动更新、YAML 配置语法与 DNS 设置指南',
    description:
      '手把手教你理解机场订阅链接的工作机制，掌握 Clash 订阅导入、定时更新、YAML 核心字段结构以及分流与 DNS 优化技巧。',
    quickSummary:
      '机场订阅链接本质是一个包含节点、策略组和分流规则的 YAML/文本托管地址。将其导入 Clash 客户端并开启定期更新，即可自动同步最新节点信息。',
    icon: 'file-code',
    relatedCategories: ['clients', 'clash', 'troubleshooting'],
  },
  network: {
    slug: 'network',
    name: '网络协议与线路技术',
    shortName: '网络技术',
    href: '/network/',
    tagline: '拆解 Shadowsocks、VLESS、Hysteria2 协议与 BGP / IEPL / IPLC 专线',
    description:
      '用通俗易懂的技术语言解析常见代理协议原理、直连/中转/BGP/IEPL/IPLC 线路差异、延迟与带宽测试方法，帮你看懂机场参数。',
    quickSummary:
      '线路决定了跨境传输的稳定性与晚高峰抗拥堵能力（通常 IEPL/IPLC 专线 > BGP 中转 > 普通直连），而协议（如 Shadowsocks、Trojan、VLESS、Hysteria2）影响加密效率与弱网抗丢包表现。',
    icon: 'network',
    relatedCategories: ['guide', 'ai-streaming', 'troubleshooting'],
  },
  troubleshooting: {
    slug: 'troubleshooting',
    name: '网络连接故障排查',
    shortName: '故障排查',
    href: '/troubleshooting/',
    tagline: 'Clash 无法连接、订阅更新失败、节点超时与 DNS 异常系统排障',
    description:
      '汇集 Windows、macOS 与手机端高频网络故障清单，提供从本地时间校对、系统代理/TUN 冲突到订阅拉取失败的逐项排查方案。',
    quickSummary:
      '遇到 Clash 无法联网时，建议按“核对系统时间 → 测试订阅是否过期 → 检查系统代理或 TUN 权限 → 排查 DNS 与本地端口冲突”的顺序在 3 分钟内定位问题。',
    icon: 'wrench',
    relatedCategories: ['subscription', 'clients', 'network'],
  },
  'ai-streaming': {
    slug: 'ai-streaming',
    name: 'AI 与流媒体网络知识',
    shortName: 'AI 与流媒体',
    href: '/ai-streaming/',
    tagline: 'ChatGPT、Claude、Gemini 连接问题与 Netflix / Disney+ 解锁原理',
    description:
      '解析 AI 工具与流媒体平台对节点 IP 纯净度、地区与分流规则的要求，帮助排查地区限制、风控拦截与播放画质问题。',
    quickSummary:
      'ChatGPT、Claude、Gemini 及 Netflix/Disney+ 对出口 IP 的地理位置与风控评分高度敏感；配置合理的规则分流（将 AI 与流媒体域名定向至纯净解锁节点）可大幅降低异常概率。',
    icon: 'sparkles',
    relatedCategories: ['network', 'clash', 'troubleshooting'],
  },
  reviews: {
    slug: 'reviews',
    name: '机场评测与观察',
    shortName: '评测观察',
    href: '/reviews/',
    tagline: '机场品牌资料核验、套餐结构拆解与适用人群分析',
    description:
      '基于公开资料、套餐结构、线路定位与客户端兼容性进行客观整理与观察，明确标注资料来源与更新日期，辅助用户理性决策。',
    quickSummary:
      '本栏目坚持“资料透明、不造假测速”原则，重点从套餐结构、流量倍率、线路类型与客户端支持度等长期维度分析机场品牌，并标明信息核验时间。',
    icon: 'clipboard-check',
    relatedCategories: ['guide', 'network'],
  },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);
