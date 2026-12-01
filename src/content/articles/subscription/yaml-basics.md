---
title: "Clash YAML 配置文件基础知识与核心字段解析"
description: "用清晰的代码示例拆解 Clash / Mihomo YAML 配置文件的 5 大核心模块（基础参数、DNS、proxies、proxy-groups、rules），并教你用覆写功能安全自定义规则。"
category: "subscription"
tags: ["YAML", "Clash 配置", "分流规则", "Mihomo"]
pubDate: 2026-12-01
updatedDate: 2026-12-01
audience: "想看懂机场配置文件或自定义分流规则的进阶用户"
keywords: ["YAML 配置教程", "Clash YAML", "Clash 规则配置", "配置文件"]
quickAnswer: "Clash 配置文件采用对缩进极其敏感的 YAML 语法（必须使用空格，严禁使用 Tab 键）。一份完整配置由基础运行参数（mixed-port、mode）、dns、proxies（节点列表）、proxy-groups（策略组）和 rules（分流规则）五大核心区块组成；自定义修改应通过客户端的“覆写（Merge/Script）”实现，避免订阅更新覆盖本地改动。"
relatedSlugs: ["what-is-clash", "proxy-modes-and-rules", "import-and-update", "dns-issues-guide"]
faqs:
  - question: "为什么我只改了一行规则，Clash 就提示配置文件语法错误？"
    answer: "90% 的 YAML 报错源于缩进不对齐（混用了 Tab 键或空格数多了一个少了一个），或者在中文输入法下误打了全角冒号“：”、全角逗号“，”。建议始终使用英文半角符号与 2 空格缩进，并尽量用 VS Code 或内置编辑器修改。"
  - question: "直接修改机场订阅生成的 YAML 文件，下次更新订阅会被覆盖吗？"
    answer: "会。每次更新订阅都会重新拉取远程 YAML 完整覆盖本地文件。因此自定义规则应使用 Clash Verge Rev 的“覆写（Merge / Script）”功能，而不是直接手改主订阅文件。"
  - question: "配置里的 url-test 和 fallback 策略组有什么区别？"
    answer: "url-test 会定时测速并自动切换到延迟最低的节点，但节点可能频繁变动；fallback 则按列表顺序死守第一个可用节点，只有当它彻底断连超时才会切去第二个，更适合需要 IP 稳定的 AI 工具和登录态敏感业务。"
---

很多人一看到 `.yaml` 文件就本能地想关掉窗口，觉得那是写代码的人才会碰的东西。其实真没那么玄乎——日常用机场，你完全不需要从零手写一份几百行的配置，机场订阅早就帮你生成好了。

那为什么我还是建议稍微进阶一点的用户，花十分钟把 YAML 的骨架看懂？

因为你早晚会遇到这些让人抓狂的小场景：公司的内部 OA 域名死活被分进了代理导致打不开；某个冷门学术网站国内直连慢如蜗牛，你想手动把它强行拉进代理；或者你在用 ChatGPT、Claude 时，机场默认规则没把最新域名收进去，老弹地区限制。

这时候，如果你能像看体检报告一样看懂 YAML 里的 5 个核心区块，自己动手加两行覆写，**2 分钟就能彻底解决**，完全不用去群里等别人施舍规则。

## 一、动手前必须刻在脑子里的 4 条 YAML 铁律

YAML 是一种专门给人类阅读的配置语言，它没有 JSON 那么满屏的花括号，看起来清爽，但代价是**对排版格式极其挑剔**。新手改配置报错，十次有九次栽在下面这四条规则上：

1. **严格用空格缩进，严禁按 Tab 键**：YAML 靠每一行前面的空格数来判断层级关系，行业习惯统一用 **2 个空格**代表下一级。很多记事本按一下 Tab 看起来和空格差不多，但 Clash 内核读到 Tab 会直接罢工报错。
2. **英文冒号后面必须留一个空格**：`mode: rule` 是对的，`mode:rule` 是错的；中文输入法打出来的全角冒号 `：` 和全角逗号 `，` 更是致命杀手。
3. **短横线加空格 `- ` 代表列表里的一条**：比如节点列表和分流规则，每一项前面都有 `- `（注意横线后面也有一个空格）。
4. **碰到特殊符号老实用引号包起来**：如果节点名或策略组名里带冒号、井号 `#`、星号 `*` 或者 Emoji 图标，直接用双引号包住（如 `"🇭🇰 香港 01"`），能省去无数莫名其妙的解析异常。

看一眼“正确 vs 报错”的对比，印象会非常深：

```yaml
# ✅ 正确写法：2 空格缩进、英文冒号后有空格、规则用半角逗号
rules:
  - DOMAIN-SUFFIX,openai.com,🤖 AI专用
  - DOMAIN-SUFFIX,company-intranet.local,DIRECT

# ❌ 常见翻车写法：冒号后没空格、用了中文逗号、缩进乱套
rules:
 - DOMAIN-SUFFIX，openai.com，🤖 AI专用
    -DOMAIN-SUFFIX,company-intranet.local,DIRECT
```

## 二、解剖一份完整的 Clash / Mihomo 核心配置

不管是哪家机场下发的 YAML（哪怕足足有几千行），把它剥掉重复的节点和冗长的规则后，骨架永远只有**五大核心模块**。下面是一份精简但完全符合现代 Mihomo（Clash Meta）内核规范的配置样本：

```yaml
# ==========================================
# 模块 1：基础运行参数
# ==========================================
mixed-port: 7897          # HTTP 和 SOCKS5 合一的本地监听端口
allow-lan: false          # 是否允许局域网内其他设备连入本机代理
mode: rule                # 运行模式：rule（规则）| global（全局）| direct（直连）
log-level: info           # 日志详细程度：silent | error | warning | info | debug
ipv6: false               # 无明确需求建议关闭，减少部分双栈网络的分流异常
unified-delay: true       # 开启统一延迟计算，测速结果更贴近真实握手耗时
tcp-concurrent: true      # 允许 TCP 并发连接，多 IP 域名解析时显著提速

# ==========================================
# 模块 2：DNS 解析模块（防污染与提速核心）
# ==========================================
dns:
  enable: true
  enhanced-mode: fake-ip  # 推荐 fake-ip，响应快且避免本地 DNS 泄露
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "time.*.com"
    - "ntp.*.com"
    - "+.stun.*.*"
  default-nameserver:     # 仅用于解析下面 DoH 域名本身的纯 IP DNS
    - 223.5.5.5
    - 119.29.29.29
  nameserver:             # 日常国内解析主力（加密 DoH）
    - https://doh.pub/dns-query
    - https://dns.alidns.com/dns-query

# ==========================================
# 模块 3：proxies（真实节点池，由机场订阅自动下发）
# ==========================================
proxies:
  - name: "🇭🇰 香港 IEPL 01"
    type: ss
    server: hk01.example.com
    port: 443
    cipher: aes-128-gcm
    password: "your-secret-password"
    udp: true

  - name: "🇯🇵 日本 落地 02"
    type: trojan
    server: jp02.example.com
    port: 443
    password: "your-trojan-password"
    sni: jp02.example.com
    udp: true

# ==========================================
# 模块 4：proxy-groups（策略组，决定怎么选节点）
# ==========================================
proxy-groups:
  - name: "🚀 节点选择"
    type: select
    proxies:
      - "♻️ 自动测速"
      - "🛡️ 故障转移"
      - "🇭🇰 香港 IEPL 01"
      - "🇯🇵 日本 落地 02"
      - DIRECT

  - name: "♻️ 自动测速"
    type: url-test
    url: http://www.gstatic.com/generate_204
    interval: 300
    tolerance: 50
    proxies:
      - "🇭🇰 香港 IEPL 01"
      - "🇯🇵 日本 落地 02"

  - name: "🛡️ 故障转移"
    type: fallback
    url: http://www.gstatic.com/generate_204
    interval: 300
    proxies:
      - "🇯🇵 日本 落地 02"
      - "🇭🇰 香港 IEPL 01"

  - name: "🤖 AI 专用"
    type: select
    proxies:
      - "🇯🇵 日本 落地 02"
      - "🚀 节点选择"

# ==========================================
# 模块 5：rules（分流规则，严格从上往下匹配）
# ==========================================
rules:
  - DOMAIN-SUFFIX,openai.com,🤖 AI 专用
  - DOMAIN-SUFFIX,claude.ai,🤖 AI 专用
  - DOMAIN-SUFFIX,github.com,🚀 节点选择
  - DOMAIN-SUFFIX,bilibili.com,DIRECT
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - GEOIP,CN,DIRECT
  - MATCH,🚀 节点选择
```

是不是比想象中好懂多了？接下来我们把这 5 块里最值钱的细节逐个拆开讲透。

## 三、五大核心模块逐项精讲

### 1. 基础运行参数：别小看 `allow-lan` 和 `tcp-concurrent`

- **`mixed-port: 7897`**：老版 Clash 习惯用 `7890`，新版 [Clash Verge Rev](/clients/clash-verge-rev/) 默认改成 `7897` 以避免端口冲突。所谓 `mixed` 就是 HTTP 和 SOCKS5 协议共用这一个端口，你在终端里配 `export http_proxy=http://127.0.0.1:7897` 或给浏览器插件配 SOCKS5，全填它就行。
- **`allow-lan`**：默认 `false`。如果你在家想让 Switch 游戏机、PS5 或者没装客户端的另一台手机连电脑当代理，就把它改成 `true`（客户端界面里也有直接开关）。**但在公司、咖啡厅或学校公共 Wi-Fi 下千万别开**，不然同局域网的人扫到你端口就能白蹭你的机场流量。
- **`unified-delay: true`**：强烈建议保持开启。传统延迟测试会把握手前的 TCP 连接也算进来，容易让中转节点看起来虚低；开启统一延迟后，测出来的毫秒数更贴近网页首包响应的真实手感。
- **附带认识一下 `tun`（虚拟网卡）与 `sniffer`（域名嗅探）区块**：虽然桌面端大多在界面上点开关就能启用 TUN 模式，但在很多机场或进阶玩家的 YAML 里，你会看到单独的 `tun:` 区块，里面最核心的两个字段是 `stack`（协议栈，常见有 `system`、`gvisor`、`mixed`，新手直接用 `mixed` 兼顾性能与兼容性）和 `auto-route: true`（自动接管系统路由表）。平时不需要自己手敲，但看到它时要知道：一旦开启 TUN，连命令行终端、Docker、游戏客户端这类不认系统代理的软件流量，也会被一并拉进 Clash 的分流规则里统一调度。
- **至于偶尔看到的 `sniffer:`（域名嗅探）**，它解决的是一个非常现实的顽疾：有些手机 App 或桌面软件会绕过系统 DNS，直接拿着解析好的 IP 去发请求，导致你辛辛苦苦写的 `DOMAIN-SUFFIX` 域名分流规则全部失效。开启 `sniffer: { enable: true }` 后，Mihomo 内核能直接从加密握手的 TLS SNI 或 HTTP Host 头部里“嗅探”出真实访问的域名，再重新丢回域名规则里精准分流。像不少用透明代理或软路由的玩家，打开域名嗅探后，流媒体解锁和 AI 分流的命中率立马稳了一大截。

### 2. DNS 模块：为什么很多网页“节点有延迟却打不开”？

很多奇怪的断网问题，根源不在节点，而在 DNS（详情可看[《Clash DNS 污染与无法解析排查指南》](/troubleshooting/dns-issues-guide/)）。

- **`enhanced-mode: fake-ip`**：现代 Clash 的默认王牌模式。你在浏览器输入 `google.com`，Clash 不等上游慢慢查出真实 IP，直接瞬间返回一个 `198.18.x.x` 段的假 IP 给浏览器，同时把域名原封不动装进加密隧道扔给海外节点去解析。好处是**响应极快，且彻底杜绝本地 DNS 泄露**。
- **`fake-ip-filter`**：Fake-IP 唯一的副作用，是某些对真实 IP 很敏感的应用（比如局域网 NAS 域名 `*.local`、系统时间校对 `ntp.*.com`、游戏 STUN 联机探测）拿到假 IP 会懵圈。把这些域名放进 `fake-ip-filter` 白名单，Clash 就会给它们老老实实返回真实 IP。

### 3. `proxies`（节点池）：看一眼就知道支持不支持游戏语音

这块完全由机场订阅自动生成，你一般不用手改，但排障时可以瞄一眼：
- `type` 决定了节点用的是什么协议（`ss`、`trojan`、`vless`、`hysteria2` 等，具体区别见[《主流代理协议解析》](/network/proxy-protocols-guide/)）。
- **`udp: true`** 非常关键。如果你发现平时看 YouTube 很稳，但打 Discord 语音、玩外服联机游戏或者用 Telegram 通话死活连不上，八成是节点配置里没开 `udp: true`，或者节点本身不支持 UDP 转发。

### 4. `proxy-groups`（策略组）：选错类型，AI 账号容易被风控

很多用户以为策略组只是用来分类折叠节点的，其实 `type` 字段决定了极其不同的调度策略：

| 策略组类型 | 工作方式 | 适合场景 | 需要注意的坑 |
|---|---|---|---|
| `select` | 纯手动选择，点哪个就固定走哪个 | 主力节点、AI 专用、流媒体解锁 | 节点挂了不会自己切，需要手动点一下 |
| `url-test` | 每隔 `interval` 秒测速一次，自动切去延迟最低的节点 | 日常刷网页、看视频图省心 | 容易频繁跳换出口 IP；务必配合 `tolerance: 50`（差值超过 50ms 才切） |
| `fallback` | 按列表从上往下死守第一个活着的节点，挂了才切下一个 | **ChatGPT / Claude、跨境办公、SSH 远程** | 兼顾“IP 稳定”和“断线自动兜底”，非常实用 |
| `load-balance` | 把不同请求轮询分摊到多个节点 | 多线程大文件下载 | **极易导致登录态失效、风控封号**，日常上网千万别开 |

如果你正在用折前 18 元/月 120G 的 [光年梯](/brands/guangnianti/) 或 100G 的 [极连云](/brands/jilianyun/) 这类节点数量丰富的机场，不妨把日常刷剧的分组留给 `url-test`，而把 `🤖 AI 专用` 设成 `select` 或 `fallback`，只塞进两三个干净的日本/美国节点，稳定性会直接上一个台阶。

### 5. `rules`（分流规则）：记住“从上到下，命中即止”

Clash 处理每一条网络请求时，就像安检员拿着清单从第一行往下对：一旦某一行对上了，立刻放行去指定的策略组，**后面的规则看都不会再看一眼**。

所以写规则一定要遵守“**越具体越靠前，越宽泛越靠后，最后一行永远是 `MATCH` 兜底**”。常见规则语法就这 7 种，记住它们基本通杀所有场景：

- `DOMAIN,www.example.com,DIRECT`：精确匹配单个完整域名。
- `DOMAIN-SUFFIX,openai.com,🤖 AI 专用`：最常用的后缀匹配，既命中 `openai.com`，也命中 `chat.openai.com`、`api.openai.com`。
- `DOMAIN-KEYWORD,google,🚀 节点选择`：只要域名里包含 `google` 这几个字母就命中（范围大，慎用，小心误伤国内带关键字的域名）。
- `IP-CIDR,192.168.0.0/16,DIRECT,no-resolve`：按 IP 网段匹配。**划重点：结尾的 `no-resolve` 非常重要！** 如果你正在访问一个纯域名（如 `youtube.com`），前面没命中域名规则，走到 `IP-CIDR` 时如果不加 `no-resolve`，Clash 会被迫先在本地做一次 DNS 解析拿到 IP 再比对，既拖慢速度又可能撞上 DNS 污染；加上 `no-resolve` 后，纯域名请求会直接跳过这条 IP 规则，只对直接访问 IP 的流量生效。
- `GEOIP,CN,DIRECT`：查 IP 归属地数据库，中国大陆 IP 直接直连。
- `PROCESS-NAME,WeChat.exe,DIRECT`：按本机进程名分流（桌面端和 Android 可用），比如把微信、网易云音乐或某款国产网游直接按进程名踢出代理，极其干脆。
- `MATCH,🚀 节点选择`：终极兜底规则，前面所有条都没命中时走这里（也就是俗称的“漏网之鱼”）。

## 四、进阶必看：现代配置里的 `rule-providers` 是干嘛的？

如果你打开某些大机场下发的最新 Mihomo YAML 文件，可能会奇怪：“怎么 `rules:` 下面只有短短几十行，连常见的几千个海外域名都看不到？”

这并不是机场偷工减料，而是现代 Mihomo 内核普及了 **`rule-providers`（外部规则集）** 机制。早些年，一份完整的分流配置动辄把两万行广告域名、国内域名、流媒体域名全塞进同一个 YAML 里，文件大得吓人，软件每次加载都要卡半天，而且一旦某个流媒体新加了域名，机场必须全站重新生成订阅才能同步。

引入 `rule-providers` 后，配置文件只需要写几行“远程书单地址”，客户端会自己定期去云端把规则集下载回来并缓存到本地（现代 Mihomo 还支持体积更小、内存占用极低的 `.mrs` 二进制规则格式）。在 `rules:` 里只要写一句 `RULE-SET,openai,🤖 AI 专用`，就能一次性匹配整个规则集里的几百条域名，既清爽又省内存。

你平时看配置时认得 `rule-providers` 这个区块、知道它是专门管远程规则包下载的，就不会误以为“规则怎么这么少”了。

## 五、千万别直接改订阅原文件！正确姿势是“覆写（Merge）”

很多新手看懂上面这些之后，兴致勃勃地右键机场订阅卡片点了“编辑文件”，在 `rules:` 里手敲了十行自己的规则，保存完用得美滋滋。结果第二天自动更新一跑，**昨晚辛苦写的十行规则瞬间蒸发得干干净净**。

原因很简单：每次订阅更新，都会把机场服务器发来的最新 YAML 原封不动覆盖掉本地文件。

正确的玩法，是利用 [Clash Verge Rev](/clients/clash-verge-rev/) 专门提供的 **覆写（Merge / Script）** 机制——把机场订阅当成“只读底稿”，把你自己的规则写成一层“透明贴纸”盖在上面。以后无论订阅怎么更新，你的贴纸永远稳稳贴在最顶层。

在 Clash Verge Rev 里操作只要 3 步：
1. 点击左侧 **订阅（Profiles）**，找到你正在用的机场卡片（比如主力用的[光年梯](/brands/guangnianti/)或备用用的[可信云](/brands/kexinyun/)）。
2. 右键卡片 → 点击 **编辑扩展配置（Edit Rules / Merge）**（如果是全局通用规则，也可以去“订阅”页右侧的“全局扩展覆写”里编辑）。
3. 贴入下面这段可直接抄作业的覆写模板（以 Mihomo 支持的 `prepend-rules` 语法为例，它会把你的规则自动插到 `rules:` 最顶部，享受最高优先级）：

```yaml
# 把自定义规则插到机场原规则的最前面（最高优先级）
prepend-rules:
  # 1. 公司内网 / 学校教务网强制直连
  - DOMAIN-SUFFIX,oa.mycompany.com,DIRECT
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve

  # 2. 某些国内直连抽风的冷门学术/开发站强制走代理
  # 注意：下面的策略组名必须与你机场配置里的名字一字不差！
  - DOMAIN-SUFFIX,arxiv.org,🚀 节点选择
  - DOMAIN-SUFFIX,huggingface.co,🚀 节点选择

  # 3. 特定进程强制直连（如防止迅雷/百度网盘偷跑机场流量）
  - PROCESS-NAME,baidunetdisk.exe,DIRECT
  - PROCESS-NAME,Thunder.exe,DIRECT
```

> 关键提醒：上面 `🚀 节点选择` 只是示例！你在自己电脑上写覆写前，先去“代理”页看一眼你这家机场的主策略组到底叫什么名字（有的叫 `Proxy`，有的叫 `🔰 节点选择`，有的叫 `机场名`），**哪怕少了一个空格或 Emoji，内核都会报找不到策略组**。

如果你不仅想插规则，还想用脚本动态批量修改（比如自动把高倍率节点踢出自动测速组，防止软件半夜自动切去 `3x` 节点烧流量），Clash Verge Rev 也支持 JavaScript 格式的扩展脚本（`main(config)` 函数），灵活性几乎没有上限。

给一个我自己在日常主力订阅里长期在用的极简防踩坑脚本模板——它的作用很纯粹：自动把名字里带 `剩余流量`、`套餐到期` 的信息节点以及 `3x`/`5x` 高倍率节点从 `url-test` 自动测速分组里剔除，只保留正常倍率的可用节点参与自动择优，同时往规则最前面插一条自定义直连规则：

```javascript
function main(config) {
  // 1. 往规则最顶部插入自定义规则
  const customRules = [
    "DOMAIN-SUFFIX,oa.mycompany.com,DIRECT",
    "PROCESS-NAME,baidunetdisk.exe,DIRECT"
  ];
  config.rules = [...customRules, ...(config.rules || [])];

  // 2. 从自动测速组中过滤掉信息提示节点和高倍率节点
  const excludePattern = /剩余流量|套餐到期|官网|3x|4x|5x/i;
  if (Array.isArray(config["proxy-groups"])) {
    config["proxy-groups"].forEach((group) => {
      if (group.type === "url-test" && Array.isArray(group.proxies)) {
        const filtered = group.proxies.filter((name) => !excludePattern.test(name));
        if (filtered.length > 0) {
          group.proxies = filtered;
        }
      }
    });
  }
  return config;
}
```

写这种小脚本有个保命原则：**永远做“安全兜底判断”**（就像上面那句 `if (filtered.length > 0)`）。万一某家机场所有节点名字里恰好都撞上了你的正则关键词，过滤完变成空数组，Mihomo 内核就会因为策略组为空而启动失败；加上非空判断后，哪怕规则没匹配好也能平稳退回原列表，不会把整套网络搞瘫。

## 六、实战复盘：新手最常把 YAML 改崩的 4 个真实场景

光讲语法还不够，下面这三个坑，几乎每个第一次动手改配置的人都踩过至少一个，提前看过能省掉大半夜的抓狂：

**场景一：策略组名字差了一个空格或 Emoji，整份配置直接罢工。**
很多机场喜欢给策略组加上花哨的表情符号，比如 `"🚀 节点选择"`（注意火箭图标和“节点”中间往往有一个半角空格）。你在覆写里手敲规则时，少敲了一个空格写成 `🚀节点选择`，保存的瞬间 Mihomo 内核就会直接报错退出，提示找不到这个策略组。最笨但最稳的办法是：**永远不要手打策略组名字，直接打开机场原 YAML 文件，把策略组名称原封不动复制粘贴过来。**

**场景二：把自定义规则追加到了 `MATCH` 下面，写了等于白写。**
刚才说过，Clash 匹配规则是严格从上往下执行的，`MATCH` 是兜底总闸门。有些朋友直接打开原配置拉到最底部，把自己的 `DOMAIN-SUFFIX,oa.company.com,DIRECT` 贴在了 `MATCH,🚀 节点选择` 的下面，然后纳闷：“为什么我都写了直连，打开公司内网还是走了代理？”因为数据包走到 `MATCH` 那一行就已经被拦截发往代理了，压根没机会往下读你新加的那一行！这也是为什么用 Clash Verge Rev 覆写时，一定要用 `prepend-rules`（插到最前面），而不是 `append-rules`（贴到最后面）。

**场景三：写了公司内网或家庭 NAS 直连，却忘了放进 `fake-ip-filter`。**
如果你给家里群晖 NAS 配了个私有域名（比如 `nas.home.arpa` 或 `*.local`），哪怕你在 `rules:` 第一行写了 `DIRECT`，但在开启了 `fake-ip` 模式的情况下，客户端可能还是先给浏览器吐了个 `198.18.x.x` 的假 IP，导致部分依赖真实局域网 IP 握手的协议（如 SMB 文件共享、部分公司 VPN 客户端或打印机发现服务）直接连不上。解决方法极其干脆：把你的内网后缀顺手也加进 `dns.fake-ip-filter` 列表里，让 Clash 彻底放手不管它的 DNS 解析。

**场景四：一年没更新 GeoIP / GeoSite 数据库，国内新网站莫名其妙开始绕路。**
配置里那行看似万能的 `GEOIP,CN,DIRECT`，底层靠的其实是一个离线存放在你硬盘上的 IP 归属地数据库文件（通常是 `geoip.metadb` 或 `Country.mmdb`）。国内云厂商（阿里云、腾讯云、字节火山引擎）每隔几个月都会新购入或调整大批 IP 段。如果你的客户端装完以后一整年都没更新过 Geo 数据库，那些新划进来的国内视频站、网盘或游戏服务器 IP，在旧数据库里就会被当成“未知海外 IP”扔进 `MATCH` 走代理，平白无故拖慢速度还白烧流量。

排查和解决都不费劲：在 Clash Verge Rev 的设置里把 **GeoData 自动更新** 打开（对应的 YAML 字段是 `geo-auto-update: true` 和 `geo-update-interval: 168`，即每周自动同步一次最新数据库）。以后每次发现“国内某个新 App 怎么突然走了代理流量”，顺手在设置里点一下更新 Geo 数据库，往往立竿见影。

## 七、改完配置怎么验证自己没写翻车？

写完覆写点保存，千万别凭感觉猜“应该生效了吧”，用下面三个自带工具验证 10 秒钟，心里才真正踏实：

1. **看弹窗报错**：Clash Verge Rev 保存覆写时会立刻调用内核做语法校验。如果右下角安静无事（或提示成功），说明 YAML 语法和策略组名都没写错；如果弹红框并指出 `line 12`，回去数第 12 行的空格和标点就行。
2. **用“连接（Connections）”页抓现行**：打开你想验证的网站（比如 `arxiv.org`），立刻切到 Clash Verge Rev 左侧的 **连接** 页面，在顶部搜索框敲 `arxiv`。你会清楚看到这条请求后面写着 **命中规则：`DOMAIN-SUFFIX(arxiv.org)`** 以及 **实际走的链路：`🚀 节点选择 → 🇯🇵 日本 02`**。
3. **扫一眼“日志（Logs）”页**：如果某个网站依然打不开，把日志级别临时切到 `info` 或 `debug`，刷新网页看日志里刷出来的红字或解析路径，到底是规则没命中、DNS 解析挂了还是节点本身超时，一眼便知。

> 最后附一条小提醒：如果你平时只买了一两家成熟的商业机场（比如折前 18 元/月 120G 的[光年梯](/brands/guangnianti/)或者折前 15 元/月 50G 的[快狸](/brands/kuaili/)、[速界](/brands/sujie/)），并且没有复杂的公司内网或自托管服务需求，其实完全不需要动不动就去折腾几百行的魔改脚本。保持机场原生订阅加上几条干干净净的 `prepend-rules` 覆写，既不容易在客户端大版本更新时踩语法兼容的坑，排查问题时也最清晰。

看懂了 YAML 的这五个核心区块，Clash 在你眼里就不再是一个黑盒子了。下一步如果想更深入地理解为什么不同规则模式会影响流量消耗，可以顺手补一下[《Clash 代理模式与分流规则完全指南》](/clash/proxy-modes-and-rules/)；或者往下进入网络底层篇，搞清楚[《机场线路类型完整介绍：直连、中转、BGP、IEPL 与 IPLC 区别》](/network/airport-line-types/)。
