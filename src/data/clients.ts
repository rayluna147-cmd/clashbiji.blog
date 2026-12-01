export interface ClientInfo {
  id: string;
  name: string;
  platforms: ('Windows' | 'macOS' | 'Linux' | 'Android' | 'iOS')[];
  kernel: string;
  license: '开源免费' | '商业付费' | '免费/内购';
  maintenanceStatus: '活跃维护' | '稳定维护';
  recommendedFor: string;
  protocols: string[];
  guideHref: string;
  highlights: string[];
}

export const CLIENTS: ClientInfo[] = [
  {
    id: 'clash-verge-rev',
    name: 'Clash Verge Rev',
    platforms: ['Windows', 'macOS', 'Linux'],
    kernel: 'Mihomo (Clash Meta)',
    license: '开源免费',
    maintenanceStatus: '活跃维护',
    recommendedFor: '桌面端全能主力（强烈推荐）',
    protocols: ['SS', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC', 'WireGuard'],
    guideHref: '/clients/clash-verge-rev/',
    highlights: ['基于 Tauri 构建，内存占用低', '原生中文界面与规则覆写（Merge/Script）', '内置 TUN 虚拟网卡模式'],
  },
  {
    id: 'clash-meta-android',
    name: 'Clash Meta for Android',
    platforms: ['Android'],
    kernel: 'Mihomo (Clash Meta)',
    license: '开源免费',
    maintenanceStatus: '稳定维护',
    recommendedFor: 'Android 手机与平板标准选择',
    protocols: ['SS', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC'],
    guideHref: '/clients/android-clash-guide/',
    highlights: ['完整兼容 Mihomo 订阅与规则集', '支持分应用代理（黑白名单）', '开源无广告'],
  },
  {
    id: 'flclash',
    name: 'FlClash',
    platforms: ['Windows', 'macOS', 'Linux', 'Android'],
    kernel: 'Mihomo (Clash Meta)',
    license: '开源免费',
    maintenanceStatus: '活跃维护',
    recommendedFor: '追求跨平台统一界面体验的用户',
    protocols: ['SS', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC'],
    guideHref: '/clients/android-clash-guide/',
    highlights: ['Flutter 跨平台现代 UI', '支持桌面端与 Android 统一逻辑', '配置同步与规则管理直观'],
  },
  {
    id: 'shadowrocket',
    name: 'Shadowrocket（小火箭）',
    platforms: ['iOS'],
    kernel: '自研多协议内核',
    license: '商业付费',
    maintenanceStatus: '活跃维护',
    recommendedFor: 'iPhone / iPad 入门与高性价比首选',
    protocols: ['SS', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC'],
    guideHref: '/clients/ios-clash-guide/',
    highlights: ['外区 App Store 买断价格亲民（约 $2.99）', '几乎兼容全部机场订阅格式', '上手门槛低'],
  },
  {
    id: 'stash',
    name: 'Stash',
    platforms: ['iOS', 'macOS'],
    kernel: 'Clash 规则兼容内核',
    license: '商业付费',
    maintenanceStatus: '活跃维护',
    recommendedFor: '希望在 iOS 上原生使用 Clash YAML 配置的用户',
    protocols: ['SS', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC'],
    guideHref: '/clients/ios-clash-guide/',
    highlights: ['高度兼容 Clash Premium / Meta YAML 语法', '支持覆写与 MITM 脚本', '原生 Apple 生态设计'],
  },
  {
    id: 'loon',
    name: 'Loon',
    platforms: ['iOS'],
    kernel: '自研网络工具内核',
    license: '商业付费',
    maintenanceStatus: '活跃维护',
    recommendedFor: '偏好插件化去广告与分流规则的 iOS 进阶用户',
    protocols: ['SS', 'VMess', 'VLESS', 'Trojan', 'Hysteria2'],
    guideHref: '/clients/ios-clash-guide/',
    highlights: ['丰富的社区插件生态', '策略组与分流可视化体验好', '支持节点测速与自动切换'],
  },
];
