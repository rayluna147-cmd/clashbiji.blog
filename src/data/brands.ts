export interface BrandPlan {
  name: string;
  priceCny: number;
  billingCycle: '月付' | '季付' | '年付' | '不限时';
  trafficGb: number;
  deviceLimit: string;
  highlight?: string;
}

export interface BrandRecord {
  rank: number;
  slug: string;
  name: string;
  enName: string;
  tagline: string;
  summary: string;
  rankingReason: string;
  isPrimaryRecommended: boolean;
  tags: string[];
  lineType: 'IEPL/IPLC 专线' | 'BGP 中转 + 专线' | 'BGP 中转' | '直连 + 中转';
  protocols: string[];
  regions: string[];
  clientsSupported: {
    clashVergeRev: boolean;
    mihomoAndroid: boolean;
    shadowrocket: boolean;
    stash: boolean;
    singBox: boolean;
  };
  startingPriceCny: number;
  monthlyTrafficGb: number;
  hasMonthlyPlan: boolean;
  hasUnlimitedTimePlan: boolean;
  aiFriendlyNote: string;
  streamingNote: string;
  plans: BrandPlan[];
  pros: string[];
  cautions: string[];
  officialEntryNote: string;
  affiliateUrl: string;
  promoCode: string;
  dataSource: string;
  verificationStatus: '已核验入口与基础档位（实时活动以官网为准）';
  updatedDate: string;
  changelog: { date: string; note: string }[];
  relatedReviewSlug: string;
}

export const BRANDS: BrandRecord[] = [
  {
    rank: 1,
    slug: 'guangnianti',
    name: '光年梯',
    enName: 'GuangNianTi',
    tagline: '2026 综合榜 No.1｜折前 18 元/月享 120G 流量，综合性价比与主力均衡度居首',
    summary:
      '光年梯在本站 6 家重点观察品牌中位列第一。最直观的优势是折前 18 元/月即可拿到 120G 流量，折算每 100G 仅 15 元，叠加优惠码 GNT80 后入手门槛极低；同时节点结构均衡，日常查资料、刷视频和跑 AI 工具都比较从容，不容易出现流量焦虑。',
    rankingReason:
      '同为 18 元入门价位，光年梯比第二名极连云多出 20G/月流量（120G vs 100G），单位流量成本全场最低（折前 ¥15/100G），配合优惠码 GNT80 兼顾了新手低门槛与主力大流量需求，因此排在综合第一位。',
    isPrimaryRecommended: true,
    tags: ['排名第一', '18元120G', '优惠码 GNT80', '主力性价比'],
    lineType: 'BGP 中转 + 专线',
    protocols: ['Shadowsocks', 'Trojan', 'VLESS'],
    regions: ['香港', '日本', '新加坡', '台湾', '美国', '英国'],
    clientsSupported: {
      clashVergeRev: true,
      mihomoAndroid: true,
      shadowrocket: true,
      stash: true,
      singBox: true,
    },
    startingPriceCny: 18,
    monthlyTrafficGb: 120,
    hasMonthlyPlan: true,
    hasUnlimitedTimePlan: false,
    aiFriendlyNote: '常用日/新/美节点覆盖齐全，配合 Clash 分流规则把 ChatGPT、Claude 和 Gemini 固定到非港节点即可稳定使用。',
    streamingNote: '120G 月流量对日常 YouTube 1080P/4K 和流媒体追剧比较宽裕，不用天天盯着流量条省着用。',
    plans: [
      {
        name: '基础月付套餐（折前价）',
        priceCny: 18,
        billingCycle: '月付',
        trafficGb: 120,
        deviceLimit: '支持个人多端同时使用（以官网规则为准）',
        highlight: '全场每 100G 单价最低',
      },
    ],
    pros: [
      '折前 18 元/月给到 120G 流量，单位流量单价在 6 家中优势最明显',
      '叠加优惠码 GNT80 后试错成本很低，新手买一个月测本地宽带毫无压力',
      '原生兼容 Clash Verge Rev / Mihomo、Android 与 iOS 小火箭，导入省心',
    ],
    cautions: [
      '实际折后价与高阶大流量档位请以官网结账页输入优惠码 GNT80 后显示为准',
      '老规矩：第一次用先买月付跑一周晚高峰，满意再续费',
    ],
    officialEntryNote: '点击按钮直达光年梯注册入口，下单记得填优惠码 GNT80。',
    affiliateUrl: 'https://Rumors.gntaff.com/#/?code=Mclks3w5',
    promoCode: 'GNT80',
    dataSource: '站长核验跳转链接、优惠码与基础月付档位（2026-12）',
    verificationStatus: '已核验入口与基础档位（实时活动以官网为准）',
    updatedDate: '2026-12-01',
    changelog: [
      { date: '2026-12-01', note: '更新光年梯为 2026 综合榜第 1 名，同步折前 18 元 120G/月档位与优惠码 GNT80。' },
    ],
    relatedReviewSlug: 'guangnianti-review',
  },
  {
    rank: 2,
    slug: 'jilianyun',
    name: '极连云',
    enName: 'JiLianYun',
    tagline: '2026 综合榜 No.2｜折前 18 元/月享 100G 流量，均衡耐打的稳健主力备选',
    summary:
      '极连云排在榜单第二位。折前 18 元/月提供 100G 流量，搭配优惠码 JLY888 后性价比紧咬第一名。对于不想花超过 20 元、又希望每月有完整 100G 额度安心办公和看视频的用户来说，极连云是很扎实的主力或双机场搭档。',
    rankingReason:
      '同样 18 元档位下给到整整 100G 月流量（折前 ¥18/100G），比 15 元 50G/60G 档位宽裕得多，且比 25 元 100G 档位便宜 7 元；仅因流量比第一名光年梯少 20G 而屈居第二。',
    isPrimaryRecommended: false,
    tags: ['排名第二', '18元100G', '优惠码 JLY888', '稳健主力'],
    lineType: 'BGP 中转 + 专线',
    protocols: ['Shadowsocks', 'Trojan', 'VLESS'],
    regions: ['香港', '日本', '新加坡', '台湾', '美国'],
    clientsSupported: {
      clashVergeRev: true,
      mihomoAndroid: true,
      shadowrocket: true,
      stash: true,
      singBox: true,
    },
    startingPriceCny: 18,
    monthlyTrafficGb: 100,
    hasMonthlyPlan: true,
    hasUnlimitedTimePlan: false,
    aiFriendlyNote: '日常配合日本、新加坡或美国节点使用 ChatGPT、Claude 与 Gemini 顺手，建议在 Clash 中固定单一节点减少风控。',
    streamingNote: '每月 100G 足够覆盖日常办公 + 晚间适度 YouTube / 流媒体观看。',
    plans: [
      {
        name: '基础月付套餐（折前价）',
        priceCny: 18,
        billingCycle: '月付',
        trafficGb: 100,
        deviceLimit: '支持个人多端同时使用（以官网规则为准）',
        highlight: '100G 均衡主力档',
      },
    ],
    pros: [
      '折前 18 元/月配 100G 流量，属于大多数上班族和学生最舒服的甜点档位',
      '优惠码 JLY888 可进一步拉低入手价，非常适合和光年梯组“主备双机场”',
      'Clash 生态客户端导入顺畅，支持常规规则分流',
    ],
    cautions: [
      '如果平时天天看 4K 视频，100G 月流量月底可能需要留意消耗节奏',
      '具体折扣幅度与更多大流量套餐请以官网结账页输入 JLY888 后为准',
    ],
    officialEntryNote: '点击按钮前往极连云注册入口，结账输入优惠码 JLY888。',
    affiliateUrl: 'https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW',
    promoCode: 'JLY888',
    dataSource: '站长核验跳转链接、优惠码与基础月付档位（2026-12）',
    verificationStatus: '已核验入口与基础档位（实时活动以官网为准）',
    updatedDate: '2026-12-01',
    changelog: [
      { date: '2026-12-01', note: '更新极连云为 2026 综合榜第 2 名，同步折前 18 元 100G/月档位与优惠码 JLY888。' },
    ],
    relatedReviewSlug: 'jilianyun-review',
  },
  {
    rank: 3,
    slug: 'kuaili',
    name: '快狸',
    enName: 'KuaiLi',
    tagline: '2026 综合榜 No.3｜折前 15 元/月 50G 流量，轻度日常与低门槛入门优选',
    summary:
      '快狸排在榜单第三位，主打 15 元/月 50G 流量的轻量入门档，配合优惠码 kl888 门槛更低。它适合平时主要查文档、回消息、用 AI 对话、很少下大文件的轻度用户，也适合当主力机场之外的轻量化备用订阅。',
    rankingReason:
      '在 15 元轻量门槛档位中，快狸整体上手顺手、品牌辨识度与日常轻量体验均衡，且支持优惠码 kl888；不过 50G 流量额度不如前两名的 100G–120G 宽裕，因此排在第三位。',
    isPrimaryRecommended: false,
    tags: ['排名第三', '15元50G', '优惠码 kl888', '轻量入门'],
    lineType: 'BGP 中转',
    protocols: ['Shadowsocks', 'Trojan', 'VLESS'],
    regions: ['香港', '日本', '新加坡', '台湾', '美国'],
    clientsSupported: {
      clashVergeRev: true,
      mihomoAndroid: true,
      shadowrocket: true,
      stash: true,
      singBox: true,
    },
    startingPriceCny: 15,
    monthlyTrafficGb: 50,
    hasMonthlyPlan: true,
    hasUnlimitedTimePlan: false,
    aiFriendlyNote: '纯文字和代码类 AI 工具（ChatGPT / Claude / Gemini）流量消耗很小，50G 月额度其实能用很久。',
    streamingNote: '适合偶尔看 1080P 视频；若每天重度刷 4K 建议直接看前两名或升级更高流量档。',
    plans: [
      {
        name: '入门月付套餐（折前价）',
        priceCny: 15,
        billingCycle: '月付',
        trafficGb: 50,
        deviceLimit: '支持个人多端同时使用（以官网规则为准）',
        highlight: '15 元低门槛入门',
      },
    ],
    pros: [
      '折前 15 元/月门槛低，叠加优惠码 kl888 非常适合预算敏感的新手试水',
      '50G 额度对纯查资料、刷网页、用 AI 的用户刚刚好，不造成浪费',
      '兼容主流 Clash Verge Rev、Android 与 iOS 客户端',
    ],
    cautions: [
      '折前每 100G 折合 30 元，若月均流量经常超过 60G，加 3 元选前两名（100G–120G）明显更划算',
      '注意保持 Clash 处于规则模式，避免国内软件白白吃掉 50G 额度',
    ],
    officialEntryNote: '点击按钮前往快狸注册入口，下单可使用优惠码 kl888。',
    affiliateUrl: 'https://aolaiyun01.kuailiaff.com/#/?code=AFR8PsiY',
    promoCode: 'kl888',
    dataSource: '站长核验跳转链接、优惠码与基础月付档位（2026-12）',
    verificationStatus: '已核验入口与基础档位（实时活动以官网为准）',
    updatedDate: '2026-12-01',
    changelog: [
      { date: '2026-12-01', note: '更新快狸为 2026 综合榜第 3 名，同步折前 15 元 50G/月档位与优惠码 kl888。' },
    ],
    relatedReviewSlug: 'kuaili-review',
  },
  {
    rank: 4,
    slug: 'sujie',
    name: '速界',
    enName: 'SuJie',
    tagline: '2026 综合榜 No.4｜折前 15 元/月 50G 流量，轻量备用与低预算平替方案',
    summary:
      '速界排在第四位，基础档与快狸一样是折前 15 元/月 50G 流量，配合优惠码 sujie888 入手成本很友好。适合作为轻度查阅资料、出差临时应急，或者已经有一家主力机场后准备的第二条低成本备用线路。',
    rankingReason:
      '15 元 50G 的基础定价与快狸处于同一轻量梯队，搭配优惠码 sujie888 适合低预算与备用场景；综合流量单价不如 18 元 100G–120G 档位，且在同档位综合优先度略逊于快狸，因此排在第四位。',
    isPrimaryRecommended: false,
    tags: ['排名第四', '15元50G', '优惠码 sujie888', '轻量备用'],
    lineType: 'BGP 中转',
    protocols: ['Shadowsocks', 'Trojan', 'VLESS'],
    regions: ['香港', '日本', '新加坡', '台湾', '美国'],
    clientsSupported: {
      clashVergeRev: true,
      mihomoAndroid: true,
      shadowrocket: true,
      stash: true,
      singBox: true,
    },
    startingPriceCny: 15,
    monthlyTrafficGb: 50,
    hasMonthlyPlan: true,
    hasUnlimitedTimePlan: false,
    aiFriendlyNote: '日常查文档与文字型 AI 对话够用，建议搭配日本或新加坡节点。',
    streamingNote: '50G 流量以网页浏览和适度视频为主，重度追剧建议配合更高流量档位。',
    plans: [
      {
        name: '入门月付套餐（折前价）',
        priceCny: 15,
        billingCycle: '月付',
        trafficGb: 50,
        deviceLimit: '支持个人多端同时使用（以官网规则为准）',
        highlight: '轻量应急与备用',
      },
    ],
    pros: [
      '月付门槛低（折前 15 元），配合优惠码 sujie888 适合低成本体验或当备用',
      '订阅结构常规，Clash Verge Rev 与手机端导入流程直接',
      '按月付费机制灵活，不满意下个月随时换',
    ],
    cautions: [
      '基础档每月 50G，开着全局模式刷视频很快就会见底，务必确认规则模式生效',
      '如果平时流量需求接近 80–100G，建议直接看光年梯或极连云',
    ],
    officialEntryNote: '点击按钮前往速界注册入口，下单记得使用优惠码 sujie888。',
    affiliateUrl: 'https://pygllc.speedworldaff.cc/#/?code=7s0EsI7w',
    promoCode: 'sujie888',
    dataSource: '站长核验跳转链接、优惠码与基础月付档位（2026-12）',
    verificationStatus: '已核验入口与基础档位（实时活动以官网为准）',
    updatedDate: '2026-12-01',
    changelog: [
      { date: '2026-12-01', note: '更新速界为 2026 综合榜第 4 名，同步折前 15 元 50G/月档位与优惠码 sujie888。' },
    ],
    relatedReviewSlug: 'sujie-review',
  },
  {
    rank: 5,
    slug: 'bianyuan',
    name: '边缘节点',
    enName: 'EdgeNova',
    tagline: '2026 综合榜 No.5｜折前 25 元/月 100G 流量，偏中阶预算的进阶线路选择',
    summary:
      '边缘节点排在第五位，基础月付档折前 25 元/月含 100G 流量，提供优惠码 xk808。它的定位比 15–18 元的平价入门档高半个身位，更适合预算相对宽松、不单纯拼最低价、希望多备一家偏中阶定位服务的用户。',
    rankingReason:
      '100G 月流量能满足主力日常，但折前 25 元/月的入门门槛是 6 家中最高的（比光年梯 18 元 120G 贵 7 元且少 20G），对追求极致性价比的普通用户来说门槛偏高，因此排在第五位；更适合预算充裕、看重差异化体验的进阶用户。',
    isPrimaryRecommended: false,
    tags: ['排名第五', '25元100G', '优惠码 xk808', '中阶预算'],
    lineType: 'IEPL/IPLC 专线',
    protocols: ['Shadowsocks', 'Trojan', 'VLESS'],
    regions: ['香港', '日本', '新加坡', '台湾', '美国', '欧洲'],
    clientsSupported: {
      clashVergeRev: true,
      mihomoAndroid: true,
      shadowrocket: true,
      stash: true,
      singBox: true,
    },
    startingPriceCny: 25,
    monthlyTrafficGb: 100,
    hasMonthlyPlan: true,
    hasUnlimitedTimePlan: false,
    aiFriendlyNote: '偏中阶定位，配合固定地区分流适合高频 AI 办公与远程开发场景。',
    streamingNote: '100G 流量兼顾日常办公与晚间流媒体观看。',
    plans: [
      {
        name: '标准月付套餐（折前价）',
        priceCny: 25,
        billingCycle: '月付',
        trafficGb: 100,
        deviceLimit: '支持个人多端同时使用（以官网规则为准）',
        highlight: '中阶定位 100G 档',
      },
    ],
    pros: [
      '每月 100G 额度扎实，定位偏向中阶体验而非纯低价走量',
      '叠加优惠码 xk808 可有效拉低月付实际开销',
      '全平台主流客户端支持完善',
    ],
    cautions: [
      '折前 25 元/100G 的单价在 6 家中不占价格便宜的优势，预算紧的用户优先看前两名',
      '建议先用优惠码 xk808 月付实测你本地宽带表现再决定是否长期主力',
    ],
    officialEntryNote: '点击按钮前往边缘节点注册入口，下单可使用优惠码 xk808。',
    affiliateUrl: 'https://wep.edgenovaaff.com/#/?code=4wmwcLDL',
    promoCode: 'xk808',
    dataSource: '站长核验跳转链接、优惠码与基础月付档位（2026-12）',
    verificationStatus: '已核验入口与基础档位（实时活动以官网为准）',
    updatedDate: '2026-12-01',
    changelog: [
      { date: '2026-12-01', note: '更新边缘节点为 2026 综合榜第 5 名，同步折前 25 元 100G/月档位与优惠码 xk808。' },
    ],
    relatedReviewSlug: 'bianyuan-review',
  },
  {
    rank: 6,
    slug: 'kexinyun',
    name: '可信云',
    enName: 'KeXinYun',
    tagline: '2026 综合榜 No.6｜折前 15 元/月 60G 流量，15 元档里的轻量备选补充',
    summary:
      '可信云排在榜单第六位，基础档折前 15 元/月提供 60G 流量，支持优惠码 kxy80。在 15 元价位段里它比 50G 档位多出 10G 流量，但综合考量主力推荐度、大流量性价比以及整体梯队表现后，目前作为轻量级补充备选放在第六位。',
    rankingReason:
      '虽然 15 元给到 60G 在同价位账面流量略多 10G，但与只贵 3 元就能拿到 100G–120G 的光年梯、极连云相比，主力性价比仍有明显落差；而在轻量梯队中综合顺位排在快狸、速界与进阶定位的边缘节点之后，适合作为预算封顶 15 元时的备选补充。',
    isPrimaryRecommended: false,
    tags: ['排名第六', '15元60G', '优惠码 kxy80', '轻量备选'],
    lineType: 'BGP 中转',
    protocols: ['Shadowsocks', 'Trojan', 'VLESS'],
    regions: ['香港', '日本', '新加坡', '台湾', '美国'],
    clientsSupported: {
      clashVergeRev: true,
      mihomoAndroid: true,
      shadowrocket: true,
      stash: true,
      singBox: true,
    },
    startingPriceCny: 15,
    monthlyTrafficGb: 60,
    hasMonthlyPlan: true,
    hasUnlimitedTimePlan: false,
    aiFriendlyNote: '轻度查资料与文字类 AI 对话够用，建议配合规则模式固定地区节点。',
    streamingNote: '60G 额度适合日常轻度观影与网页浏览。',
    plans: [
      {
        name: '入门月付套餐（折前价）',
        priceCny: 15,
        billingCycle: '月付',
        trafficGb: 60,
        deviceLimit: '支持个人多端同时使用（以官网规则为准）',
        highlight: '15 元 60G 轻量备选',
      },
    ],
    pros: [
      '折前 15 元给到 60G 流量，在 15 元档位里多出 10G 缓冲空间',
      '支持优惠码 kxy80，月付试水成本低',
      '支持主流 Clash / Shadowrocket 客户端订阅导入',
    ],
    cautions: [
      '综合梯队顺位靠后，如果你只打算买一家主力机场，建议优先对比榜单前三位',
      '下单前核对优惠码 kxy80 实时折扣及官网最新节点说明',
    ],
    officialEntryNote: '点击按钮前往可信云注册入口，下单可使用优惠码 kxy80。',
    affiliateUrl: 'https://everett7623.kosingaff.com//#/?code=4PQnpXx6',
    promoCode: 'kxy80',
    dataSource: '站长核验跳转链接、优惠码与基础月付档位（2026-12）',
    verificationStatus: '已核验入口与基础档位（实时活动以官网为准）',
    updatedDate: '2026-12-01',
    changelog: [
      { date: '2026-12-01', note: '更新可信云为 2026 综合榜第 6 名，同步折前 15 元 60G/月档位与优惠码 kxy80。' },
    ],
    relatedReviewSlug: 'kexinyun-review',
  },
];

export function getBrandBySlug(slug: string): BrandRecord | undefined {
  return BRANDS.find((b) => b.slug === slug);
}
