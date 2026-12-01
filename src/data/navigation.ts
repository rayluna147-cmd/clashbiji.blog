export interface NavItem {
  label: string;
  href: string;
  description?: string;
  children?: { label: string; href: string; desc: string }[];
}

export const MAIN_NAV: NavItem[] = [
  { label: '首页', href: '/' },
  {
    label: '机场指南',
    href: '/guide/',
    children: [
      { label: '机场指南专题', href: '/guide/', desc: '新手从零理解机场代理与选型方法' },
      { label: '机场代理入门', href: '/guide/airport-proxy/', desc: '机场是什么、节点与订阅原理解析' },
      { label: '机场 vs VPN', href: '/guide/airport-vs-vpn/', desc: '协议、速度与适用场景差异对比' },
      { label: '2026 选机场指南', href: '/guide/how-to-choose-airport/', desc: '6 大评估维度与防跑路避坑建议' },
    ],
  },
  {
    label: '机场推荐',
    href: '/recommend/',
    children: [
      { label: '机场推荐中心', href: '/recommend/', desc: '按稳定、性价比、月付、按量场景筛选' },
      { label: '品牌横向对比', href: '/compare/', desc: '多品牌套餐价格、流量与线路参数对照' },
      { label: '机场评测记录', href: '/reviews/', desc: '品牌资料整理、优缺点与适用人群分析' },
    ],
  },
  {
    label: 'Clash 教程',
    href: '/clash/',
    children: [
      { label: 'Clash 知识专题', href: '/clash/', desc: 'Mihomo 内核、代理模式与分流规则体系' },
      { label: '全平台客户端大全', href: '/clients/', desc: 'Win / macOS / Android / iOS 客户端推荐' },
      { label: 'Clash Verge Rev 教程', href: '/clients/clash-verge-rev/', desc: '桌面端主力客户端完整配置步骤' },
      { label: '订阅与 YAML 配置', href: '/subscription/', desc: '订阅导入、自动更新与 YAML 结构基础' },
    ],
  },
  { label: '品牌数据库', href: '/brands/' },
  {
    label: '技术与排障',
    href: '/network/',
    children: [
      { label: '网络协议与线路', href: '/network/', desc: 'BGP / IEPL / IPLC 专线与代理协议科普' },
      { label: '故障排查中心', href: '/troubleshooting/', desc: '无法连接、订阅失效、DNS 异常修复' },
      { label: 'AI 与流媒体', href: '/ai-streaming/', desc: 'ChatGPT / Claude / Gemini 与 Netflix 兼容' },
    ],
  },
];

export const FOOTER_COLUMNS = [
  {
    title: '核心知识库',
    links: [
      { label: '机场入门指南', href: '/guide/' },
      { label: 'Clash 知识专题', href: '/clash/' },
      { label: '全平台客户端大全', href: '/clients/' },
      { label: '订阅与 YAML 配置', href: '/subscription/' },
    ],
  },
  {
    title: '选型与数据库',
    links: [
      { label: '2026 机场推荐中心', href: '/recommend/' },
      { label: '机场品牌数据库', href: '/brands/' },
      { label: '套餐与线路对比', href: '/compare/' },
      { label: '机场综合评测', href: '/reviews/' },
    ],
  },
  {
    title: '技术与场景',
    links: [
      { label: '网络协议与线路技术', href: '/network/' },
      { label: '网络连接故障排查', href: '/troubleshooting/' },
      { label: 'AI 与流媒体网络指南', href: '/ai-streaming/' },
      { label: '站内全文搜索', href: '/search/' },
    ],
  },
  {
    title: '关于与规范',
    links: [
      { label: '关于 Clash 笔记', href: '/about/' },
      { label: 'HTML 网站地图', href: '/sitemap/' },
      { label: '隐私政策', href: '/privacy/' },
      { label: '服务说明与推广披露', href: '/terms/' },
      { label: 'RSS 订阅', href: '/rss.xml' },
    ],
  },
];
