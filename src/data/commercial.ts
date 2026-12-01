/**
 * 独立商业推广配置文件
 * 说明：集中管理优先推荐品牌（当前为排名第一的光年梯）、推广链接、优惠码与合规披露文案。
 */
export interface CommercialPartnerConfig {
  enabled: boolean;
  brandSlug: string;
  brandName: string;
  badgeText: string;
  headline: string;
  summary: string;
  affiliateUrl: string;
  ctaText: string;
  promoCode?: string;
  promoNote?: string;
  lastChecked: string;
}

export const COMMERCIAL_CONFIG = {
  disclosureFull:
    '推广与透明声明：Clash 笔记（clashbiji.blog）为独立第三方中文知识博客，并非任何机场服务商的官方网站。本站品牌跳转链接包含合作伙伴推广参数（统一标注 rel="nofollow sponsored noopener"），当您通过此类链接注册并下单时，本站可能会获得推广佣金，但不会增加您的实际支出；使用本站整理的优惠码还可享受对应折扣。',
  disclosureInline:
    '含推广链接：通过本站链接注册可能为本站带来佣金，不影响您的实际价格，搭配优惠码下单更划算。',
  primaryPartner: {
    enabled: true,
    brandSlug: 'guangnianti',
    brandName: '光年梯',
    badgeText: '2026 综合排名 No.1',
    headline: '光年梯（排名第一）— 18 元 120G/月，搭配优惠码 GNT80 综合性价比领跑',
    summary:
      '折前 18 元就能拿到每月 120G 流量，在同价位里单位流量成本最能打，且对 Clash Verge Rev / Mihomo 生态适配省心。无论新手入门还是主力办公，都是目前最容易闭眼试水的第一梯队选择。',
    affiliateUrl: 'https://Rumors.gntaff.com/#/?code=Mclks3w5',
    ctaText: '前往光年梯官网注册',
    promoCode: 'GNT80',
    promoNote: '下单时填写优惠码 GNT80 享折扣（折前 18 元/月 · 120G）',
    lastChecked: '2026-12-01',
  } satisfies CommercialPartnerConfig,
} as const;
