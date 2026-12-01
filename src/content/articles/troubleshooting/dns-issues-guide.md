---
title: "Clash DNS 异常与网络连接问题排查指南"
description: "开启 Clash 后网页报 DNS_PROBE_FINISHED_NXDOMAIN、国内网站变慢、公司内网和 NAS 连不上，或者担心 DNS 泄漏？手把手拆解 Fake-IP 原理、提供可抄作业的 Mihomo 分流 DNS 配置与 6 大排障方案。"
category: "troubleshooting"
tags: ["DNS", "Fake-IP", "故障排查", "Clash 配置", "DNS 泄漏"]
pubDate: 2026-12-01
updatedDate: 2026-12-01
featured: false
pillar: false
audience: "遇到域名无法解析、国内站点变慢、内网打不开或关注 DNS 泄漏的 Clash 用户"
keywords: ["Clash DNS 异常", "DNS_PROBE_FINISHED_NXDOMAIN", "Fake-IP 配置", "Clash DNS 泄漏", "国内网站变慢"]
quickAnswer: "Clash 场景下的 DNS 故障通常表现为“节点测速正常但网页打不开”“淘宝/B 站被解析到海外缓慢 CDN”或“开 TUN 后公司内网打不开”。标准解法是：在 Mihomo（Clash Meta）配置中启用 Fake-IP + 国内加密 DoH（阿里/腾讯）负责直连与引导、代理流量由远程节点解析，关闭浏览器冲突的安全 DNS，并把公司内网、NAS 与 QQ 快捷登录域名加进 fake-ip-filter 放行列表。"
relatedSlugs: ["yaml-basics", "clash-cannot-connect", "proxy-modes-and-rules", "clash-verge-rev"]
faqs:
  - question: "什么是 Fake-IP？它和 Redir-Host 到底选哪个好？"
    answer: "Fake-IP 模式下，Clash 收到域名请求时会立刻塞给浏览器一个 198.18.x.x 段的虚拟内网 IP，省去本地等待真实 DNS 查询的耗时，网页首屏明显更快，还能大幅减少 DNS 泄漏；Redir-Host 则先在本地查出真实 IP 再匹配规则，对部分老旧内网软件兼容性更好，但速度稍慢。日常 95% 的人直接用 Fake-IP，遇到个别不兼容的域名塞进 fake-ip-filter 放行就行。"
  - question: "开了 Clash 的 TUN 模式和 Fake-IP 后，公司内网域名和家里 NAS 打不开了怎么办？"
    answer: "因为 Fake-IP 把原本应该由公司内网或家里路由器解析的私有域名也接管并返回了虚拟地址。只要把内网后缀（比如 +.corp.example.com、+.lan、+.local）同时写进 YAML 的 fake-ip-filter 和 DIRECT 直连规则里，就能恢复秒开。"
  - question: "为什么开了 Clash 后，打开 B 站、淘宝和阿里云反而变慢了？"
    answer: "极可能是你的 Clash DNS 配置里把默认 nameserver 设成了 8.8.8.8 或 1.1.1.1 这类海外 DNS。海外 DNS 不知道你在国内哪个省，会把国内网站解析到美国或新加坡的边缘 CDN，流量绕地球一圈再回来自然卡成幻灯片。把默认国内解析换回阿里 DoH 和腾讯 DoH 即可根治。"
  - question: "怎么判断自己开 Clash 时有没有发生 DNS 泄漏？"
    answer: "连上日本或新加坡节点后，打开 browserleaks.com/dns 或 dnsleaktest.com 跑一次扩展测试。如果结果列表里全是代理节点所在地区的海外 DNS，说明干净无泄漏；如果蹦出一堆中国电信、联通、移动或国内公共 DNS，就说明存在 DNS 泄漏，需要检查浏览器安全 DNS 设置并开启 Fake-IP 或 respect-rules。"
---

很多人用代理时都遇到过这种特别憋屈的状况：花钱买了不错的机场，在 Clash 里一测速，香港节点才 35ms，绿油油一片；可一回到浏览器打开网页，转了半天圈直接蹦出个 `DNS_PROBE_FINISHED_NXDOMAIN` 或 `ERR_NAME_NOT_RESOLVED`。

还有另一种更隐蔽的折磨——外网 YouTube 看 4K 丝滑无比，结果切回淘宝、B 站、京东或者下载个国内安装包，速度掉到每秒几十 KB，图片刷半天出不来。你要是以为是宽带抽风或者机场限速，重启十遍路由器也修不好，因为真凶往往藏在 **DNS（域名解析系统）** 里。

你可以把 DNS 理解成互联网的“查号台”：你输入 `github.com`，电脑得先问查号台这个网址对应的真实 IP 是多少，然后才能发包建立连接。代理环境之所以容易出岔子，是因为你的电脑里同时存在**宽带运营商查号台、浏览器自带查号台、以及 Clash 内核查号台**。它们三个要是分工没理顺，互相抢答、胡乱指路，再贵的专线机场都会被拖垮。

这篇笔记尽量不说晦涩的网络协议黑话，带你把 Clash 的 DNS 原理、典型故障现象、可直接抄作业的配置模板，以及 6 个高频踩坑场景一次讲透。

## 一、先对号入座：你的毛病是不是 DNS 引起的？

并不是所有“打不开网页”都怪 DNS（如果节点测速全红超时，请先看[《Clash 无法连接逐项排查指南》](/troubleshooting/clash-cannot-connect/)）。只有当你出现下面这 5 种典型症状之一时，才该重点查 DNS：

| 真实故障现象 | 背后发生了什么 | 解决方向 |
|---|---|---|
| 节点测速有绿色延迟，但浏览器报 `ERR_NAME_NOT_RESOLVED` 或 `DNS_PROBE_FINISHED_NXDOMAIN` | 域名压根没翻译成 IP，常见于上游 DNS 填错、无法连通或缓存卡死 | 检查 `default-nameserver` 与 DoH 连通性，清理系统 DNS 缓存 |
| 外网很快，但 B 站、淘宝、网易云音乐、国内网盘变慢甚至打不开 | 国内域名被扔给了 `8.8.8.8` / `1.1.1.1` 等海外 DNS，解析到了海外 CDN | 国内解析换回阿里/腾讯加密 DoH，确保就近命中省内 CDN |
| 开启 TUN 模式后，公司内网 OA、GitLab、局域网打印机、家里 NAS 全连不上 | Fake-IP 接管了私有局域网域名，没交给内网 DNS 解析 | 把内网域名和 `+.lan` / `+.local` 加入 `fake-ip-filter` 并直连 |
| QQ 网页快捷登录失效、微信扫码卡住、部分网游反作弊报错 | 某些国产客户端要求拿到真实本地回环 IP，不认 `198.18.x.x` 假地址 | 将 `localhost.ptlogin2.qq.com` 等特定域名放进 `fake-ip-filter` |
| 用 ChatGPT / Claude / Netflix 时频繁弹风控或提示地区异常 | 流量走了海外节点，但 DNS 查询偷偷从国内宽带漏出去了（DNS 泄漏） | 开启 Fake-IP，关闭浏览器冲突 DoH，合理配置分流 DNS |

---

## 二、5 分钟看懂 Clash 里的 3 个核心 DNS 概念

想彻底会调配置，只需要弄明白下面三个概念，一点都不难。

### 1. 为什么传统 UDP DNS 在代理环境里不靠谱？

平时家庭宽带默认用的都是明文 UDP 53 端口的 DNS。你查询一个敏感海外域名时，请求还没走到远端服务器，半路就可能被塞回来一个假的 IP 地址（也就是常说的 **DNS 污染**）。哪怕你把系统网卡 DNS 手动改成 `8.8.8.8`，只要还是明文 UDP 传输，照样会被半路抢答。

所以现在 Clash（尤其是 Mihomo / Clash Meta 内核）里，主流做法一律是改用加密传输的 **DoH（DNS over HTTPS）** 或 **DoT（DNS over TLS）**，比如阿里的 `https://dns.alidns.com/dns-query` 和腾讯的 `https://doh.pub/dns-query`。请求被包在 HTTPS 加密隧道里，半路谁也篡改不了。

### 2. `default-nameserver` 是干嘛的？（先有鸡还是先有蛋）

细心的朋友可能会问：既然 `https://dns.alidns.com/dns-query` 本身也是个域名（`dns.alidns.com`），那 Clash 刚启动时，怎么知道这个加密 DNS 服务器自己的 IP 是多少？

这就是 **`default-nameserver`** 的唯一任务——它就像一把“引导钥匙”，里面**只能填纯 IP 地址**（比如 `223.5.5.5` 和 `119.29.29.29`），专门用来把 DoH/DoT 服务器的域名翻译成 IP。很多新手手痒在 `default-nameserver` 里也填了个网址，结果 Clash 直接死循环起不来，整个网全断。

### 3. Fake-IP 和 Redir-Host 到底有什么区别？

这是 Clash 圈里讨论最多的一对参数，用大白话对比一下你瞬间就懂：

- **Redir-Host（传统模式）**：浏览器要访问 `google.com` 时，Clash 先老老实实向 DNS 服务器查出真实 IP，再拿域名和 IP 去套规则表决定走直连还是代理。缺点是**多等了一次本地解析耗时**，而且如果本地查海外域名没做隔离，极易发生 DNS 污染和泄漏。
- **Fake-IP（现代推荐模式）**：浏览器刚问 `google.com` 的 IP，Clash 连外网查号台都懒得问，**0 毫秒瞬间塞给浏览器一个 `198.18.0.x` 段的虚拟内网假 IP**，同时在自己小本本上记一笔：“`198.18.0.15` 代表 `google.com`”。等浏览器把真实数据包发给这个假 IP 时，Clash 一查小本本，如果规则说走代理，就直接把 `google.com` 这个**域名原文**扔给海外代理节点，让海外节点在当地去解析最快的真实 IP！

你看，Fake-IP 一下子干成了三件好事：**网页打开更快、彻底绕开本地对海外域名的 DNS 污染、海外网站几乎零 DNS 泄漏**。唯一的小副作用，就是极少数本地内网软件、游戏或快捷登录插件看到 `198.18.x.x` 会犯迷糊，只要把它们写进 `fake-ip-filter` 白名单就能完美化解。

---

## 三、直接抄作业：一套稳健的 Mihomo（Clash Meta）分流 DNS 模板

如果你用的是目前主流的 [Clash Verge Rev](/clients/clash-verge-rev/)（底层为 Mihomo 内核），又怀疑当前机场下发的订阅里 DNS 写得一塌糊涂，千万别直接去改订阅原文件——因为下次一更新订阅，你的修改就会被覆盖掉。

正确姿势是打开 Clash Verge Rev → 左侧点 **订阅（Profiles）** → 找到右上角或底部的 **全局扩展覆写配置（Merge / 全局覆写）**，把下面这套经过大量真实环境验证的 `dns` 模块贴进去保存即可：

```yaml
dns:
  enable: true
  ipv6: false # 关闭 IPv6 解析，防止国内半残 IPv6 造成海外访问幽灵断流
  listen: 0.0.0.0:1053
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  respect-rules: true # 严格遵循分流规则来决定 DNS 查询走直连还是走代理
  fake-ip-filter:
    # 本地局域网、路由器、NAS 与 mDNS
    - "*.lan"
    - "*.local"
    - "*.localdomain"
    - "*.home.arpa"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    # 系统时间同步（极其重要，避免时间校准走 Fake-IP 导致死锁）
    - "time.*.com"
    - "time.*.gov"
    - "time.*.apple.com"
    - "ntp.*.com"
    - "+.pool.ntp.org"
    # QQ 网页快捷登录与微信/常见国产软件兼容
    - "localhost.ptlogin2.qq.com"
    - "localhost.sec.qq.com"
    - "+.qq.com"
    - "+.tencent.com"
    # STUN 穿透与部分联机游戏（按需保留）
    - "stun.*.*"
    - "stun.*.*.*"
    # 如果你有公司内网域名，照下面格式加一行并去掉井号：
    # - "+.corp.yourcompany.com"

  # 1. 引导 DNS（只填国内稳定纯 IP，专门用来解析下面的 DoH 域名）
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29

  # 2. 专门用来解析“机场节点服务器本身域名”的 DNS（必须走国内直连，否则先有鸡先有蛋）
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query

  # 3. 直连规则命中时的国内解析（保证 B 站、淘宝拿到就近省内高速 CDN）
  direct-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query

  # 4. 默认代理流量使用的海外加密 DNS（配合 respect-rules 走代理节点发出，杜绝泄漏）
  nameserver:
    - https://1.1.1.1/dns-query
    - https://8.8.8.8/dns-query
```

如果对 YAML 缩进和结构还不熟，建议顺手翻一下[《Clash YAML 配置文件基础入门》](/subscription/yaml-basics/)，切记 YAML 里**严格用两个空格缩进，千万别混用 Tab 键**，否则客户端会报语法错误拒绝加载。

---

## 四、6 个高频真实排障场景，逐一拆雷

就算抄好了上面的模板，有时候电脑和浏览器自身的设置还会出来捣乱。下面这 6 个真实踩坑场景，建议你按症状逐个排查。

### 场景 1：Chrome / Edge 的“安全 DNS（DoH）”跟 Clash 打架

很多人以为开了浏览器的“使用安全 DNS”更隐私，但在 Clash 环境下它经常是罪魁祸首。

当你使用**系统代理模式**或部分 TUN 配置时，如果 Chrome/Edge 自己偷偷启用了指向运营商或者第三方公共服务器的 DoH，浏览器在发请求前就已经自己在本地完成了域名解析，导致 Clash 收到的不是域名而是纯 IP，结果你辛苦配好的域名分流规则（比如 `DOMAIN-SUFFIX,openai.com`）直接失效，该走代理的走了直连，或者直接解析超时。

**处理办法**：
- 打开 Chrome 设置 → 搜索 `安全 DNS`（路径：隐私和安全 → 安全 → 使用安全 DNS），**直接关闭它**。
- Edge 同理：设置 → 隐私、搜索和服务 → 安全性 → 关闭“使用安全的 DNS 指定如何查找网站的网络地址”。
把 DNS 解析权统一交回给 Clash 内核，整个链路清净得多。

### 场景 2：开了 TUN + Fake-IP，公司内网 OA、GitLab 和家里 NAS 全断了

程序员在公司办公最容易碰到这一招：开启 Clash Verge Rev 的 TUN 模式后，查 Google 和用 Claude 都很丝滑，可一访问公司内部的 `gitlab.corp.local`、`jira.internal` 或者家里群晖 NAS 的局域网域名，网页直接超时打不开。

原因很简单：公司内网域名在公网的阿里 DNS 和 Cloudflare 上根本查不到，只能靠公司路由器下发的私有内网 DNS 解析；可 Fake-IP 把它截胡了。

**两步根治法**：
1. 在上面模板的 `fake-ip-filter` 里把公司内网主域名加进去（例如 `"+.corp.example.com"`），让 Clash 别给它发假 IP。
2. 在 `nameserver-policy` 里给内网域名单独指定公司内网 DNS 的 IP（比如 `10.0.0.53` 或 `192.168.1.1`），同时在 `prepend-rules` 里补一条 `DOMAIN-SUFFIX,corp.example.com,DIRECT` 强制直连：

```yaml
dns:
  nameserver-policy:
    "+.corp.example.com": 10.0.0.53
prepend-rules:
  - DOMAIN-SUFFIX,corp.example.com,DIRECT
```

这样既能丝滑开 TUN 用终端和 AI 工具，又不耽误随时访问公司内网代码库。

### 场景 3：国内网站（淘宝/B 站/阿里云）慢如蜗牛，图片刷不出

遇到“外网飞快、国内卡顿”，先去 Windows PowerShell 或 macOS 终端里敲一行命令看淘宝解析到了哪：

```bash
nslookup www.taobao.com
```

或者看 Clash 的“连接”面板里，访问 B 站视频流时走的是 `DIRECT` 还是海外节点。如果明明走的是 `DIRECT`，速度却只有几十 KB，八成是因为订阅自带的 `dns` 配置里把国内域名交给了 `8.8.8.8` 或 `1.1.1.1` 解析，导致拿到了海外 CDN 节点。

**处理办法**：套用上面第三节的覆写模板，确保 `direct-nameserver` 使用 `https://dns.alidns.com/dns-query` 和 `https://doh.pub/dns-query`。如果你所在的省份用运营商原生 DNS 命中省内 CDN 更准（比如部分移动或广电宽带），甚至可以把 `direct-nameserver` 设为 `system`，直接读你本地路由器分配的运营商 DNS。

### 场景 4：改完配置没反应？忘了清系统和浏览器“双缓存”

这是排障时最容易让人怀疑人生的一幕：明明已经把坏掉的 DNS 配置修好了，重启了 Clash，刷新网页却依然报一模一样的 `DNS_PROBE_FINISHED_NXDOMAIN`。

因为操作系统和浏览器都很“勤快”，会把刚才查到的错误结果（负缓存）或者旧的 `198.18.x.x` Fake-IP 死死记住好几分钟。**每次改完 DNS 配置，顺手清一遍双缓存**：

1. **清理操作系统 DNS 缓存**：
   - **Windows（PowerShell / CMD）**：
     ```powershell
     ipconfig /flushdns
     ```
   - **macOS（终端）**：
     ```bash
     sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder
     ```
2. **清理浏览器内置 DNS 缓存**：
   - Chrome 地址栏输入 `chrome://net-internals/#dns`，点 **Clear host cache**。
   - Edge 地址栏输入 `edge://net-internals/#dns`，点 **Clear host cache**。

清完再按 `Ctrl + F5` 强刷网页，世界瞬间清净。

### 场景 5：宽带半残 IPv6 引发的“幽灵加载失败”

现在国内电信、联通、移动宽带以及高校校园网基本都默认开启了 IPv6。听起来挺先进，但在代理场景下经常添乱：很多机场的中转入口或海外落地机**并没有配置完善的 IPv6 出口**，或者路由器下发的 IPv6 DNS 响应极慢。当你的电脑优先拿到了某个网站的 IPv6 地址（AAAA 记录）并试图通过不支持 IPv6 的节点去连时，就会先干等十几秒超时，再回退到 IPv4，体感就是“每个网页都要卡顿 10 秒才突然弹出来”。

**处理办法**：在 Clash 的全局覆写配置里，同时在顶层和 `dns` 模块下加上 `ipv6: false`。如果问题依旧，去 Windows 控制面板 → 网络连接 → 右键当前网卡属性，临时取消勾选 `Internet 协议版本 6 (TCP/IPv6)` 对比测试，90% 的“谜之卡顿”立刻消失。

### 场景 6：如何自查有没有 DNS 泄漏？

如果你平时重度使用 ChatGPT、Claude、Gemini，或者看 Netflix、Disney+，DNS 泄漏是个不能忽视的隐患。哪怕你的流量出口 IP 在日本，只要 DNS 请求是从国内宽带直接漏出去的，部分严格的风控系统依然能察觉异常，甚至触发频繁人机验证。

**30 秒自测方法**：
1. 打开 Clash（确认处于 `Rule` 规则模式），选定一个日本或新加坡节点。
2. 浏览器访问 `browserleaks.com/dns` 或 `dnsleaktest.com`（点击 Extended test）。
3. 盯着结果列表里的国旗和运营商名称：
   - **健康状态**：只出现代理节点所在国家（如日本/新加坡/美国）的 DNS，或者 Cloudflare / Google 等国际公共 DNS。
   - **发生泄漏**：列表里明晃晃出现了 `China Telecom`、`China Unicom`、`Alibaba`、`Tencent` 等国内运营商/公共 DNS。

一旦发现泄漏，对照检查三件事：是否关闭了浏览器自带安全 DNS？Clash 是否开启了 `enhanced-mode: fake-ip`？覆写配置里的 `respect-rules: true` 是否已加上？把这三项对齐，再重测一遍基本都能拿满分。

---

## 五、进阶深坑：路由器套娃、手机端 DNS 与网卡设置误区

上面 6 个场景覆盖了大部分桌面端用户，但在真实折腾环境里，还有三个特别隐蔽的“深水区”坑过不少老玩家。

### 1. 软路由 OpenClash + 电脑 Clash 的“双重 Fake-IP 套娃灾难”

如果你家里折腾了软路由（OpenWrt + OpenClash），或者室友在主路由器上开了透明代理，而你自己电脑上又顺手打开了 Clash Verge Rev 的 TUN 模式，灾难就来了。

两层客户端都在发 `198.18.0.x` 段的 Fake-IP，电脑端 Clash 把域名翻译成假 IP 扔给路由器，路由器压根不知道电脑的小本本里记着什么，只能对着一个内网假地址发呆，结果就是**网页集体超时、局域网设备失联，甚至连路由器后台都打不开**。

**避坑铁律**：同一条网络链路上，**只保留一层做代理和 Fake-IP**。如果家里主路由已经全局跑着 OpenClash，电脑和手机连上家里 Wi-Fi 时就彻底退出本机 Clash；或者反过来，在软路由的访问控制里把你自己这台主力工作电脑的 MAC/IP 设为“绕过代理”，完全交给电脑本机的 Clash Verge Rev 独立管，井水不犯河水。

### 2. 手机端（Android / iOS）的特有 DNS 冲突

- **安卓手机的“私人 DNS”**：现在安卓系统设置里基本都有个“私人 DNS（Private DNS）”选项。很多极客以前顺手填过 `dns.google` 或 `one.one.one.one`，平时不挂代理时就经常解析超时；开了 Clash Meta for Android 后，系统层面的私人 DNS 还会抢在客户端前面把域名解掉，导致规则分流失灵。使用安卓代理时，建议把系统私人 DNS 保持在**“自动”**或关闭状态，或者只填国内极速 DoT（如 `dns.alidns.com`），把代理域名的解析权留给客户端。
- **iOS 切换网络时的 DNS 假死**：在 iPhone 上用 Shadowrocket 或 Stash 时，从家里 Wi-Fi 走出门切到 5G 蜂窝网络，偶尔会出现“信号满格、代理图标亮着，但所有 App 都转圈加载不出来”的现象。这大多是旧 Wi-Fi 留下的 DNS 套接字还没释放。最快的一键急救法不是重启手机，而是**下拉控制中心开一下飞行模式，默数 3 秒再关掉**，或者直接把代理开关拨掉重开，DNS 缓存会瞬间重置。

### 3. 本地网卡 DNS 别乱填 `8.8.8.8`，更别迷信“200 行神级配置”

最后顺手帮大家避两个流传很广的误区：

- **别在 Windows/macOS 系统网卡属性里把 DNS 写死成 `8.8.8.8`**：很多年前的旧教程爱教大家把网卡 DNS 改成 `8.8.8.8`。但在国内环境下，一旦你关掉 Clash，或者系统有软件绕过代理直连，向 `8.8.8.8` 发出的明文请求延迟动辄 200ms 以上还频繁丢包，国内网站也会被解析到海外 CDN。**本地网卡最稳的设置就是“自动获得 DNS 服务器地址”，或者最多填 `223.5.5.5` / `119.29.29.29`**，所有复杂的分流解析全部交给 Clash 内核里的配置去管。
- **别去网上盲目抄那种塞了十几个上游服务器的“200 行神级 DNS 配置”**：有些网上流传的 YAML 恨不得把阿里、腾讯、百度、360、114、Cloudflare、Google、Quad9、AdGuard 全塞进 `nameserver` 里并发查询。实际上 Mihomo 每次解析都要向列表里所有服务器同时发包，塞十几个不仅不会变快，还会导致本机连接数暴涨、路由器负载飙升、笔记本莫名发热掉电，甚至因为某个垃圾节点抢答返回一个坏 IP 把整个解析搞砸。**国内 2 个大厂 DoH + 海外 2 个一线 DoH**，精简、干净、稳定，就是绝大多数人的最优解。

### 4. 用 `nslookup` 实战判案：一眼分清 Fake-IP 还是 DNS 污染

很多人改完配置心里还是没底，不知道电脑当前的 DNS 到底是不是按预期在跑。其实根本不需要装什么复杂测速软件，打开 Windows PowerShell 或 macOS 终端，敲两行最基础的 `nslookup` 就能当场验明正身：

```bash
# 1. 测一个常规海外域名
nslookup www.google.com

# 2. 测一个常规国内域名
nslookup www.bilibili.com
```

对照下面三种常见返回结果，你就能立刻判断链路健不健康：
- **查 `google.com` 返回 `198.18.0.x`（例如 `198.18.0.23`）**：别慌，这不是报错！这恰恰说明你的 Clash TUN 模式和 **Fake-IP 正在完美工作**，本地零延迟拦截了查询，真正发包时会由海外节点代为解析。
- **查 `google.com` 返回了一个奇怪的海外单 IP，或者直接 `Request timed out`，且网页打不开**：说明浏览器或系统绕过了 Clash 的 Fake-IP，直接拿本地明文 UDP 去问了宽带运营商，结果吃到了典型的 **DNS 污染**。回去检查 TUN 开关、系统代理以及浏览器安全 DNS。
- **查 `bilibili.com` 返回了真实的国内省内 IP（而非 `198.18.x.x` 或美国 IP）**：如果把国内域名放进了直连解析，拿到真实就近 IP 且延迟在 10–30ms 以内，就说明国内 CDN 命中非常健康，刷视频、下文件绝不会被拖慢。

### 5. 装了 AdGuard Home / SmartDNS 或玩联机游戏时的隐蔽雷区

家里喜欢折腾去广告和主机联机的玩家，还有两个高频踩坑点必须提前避开：
- **AdGuard Home 与 Clash 互相指成上游的“死循环”**：不少软路由玩家既想用 AdGuard Home 过滤全家广告，又想用 Clash 做代理分流，结果一不小心把 AdGuard 的上游填成了 Clash，又在 Clash 的 `default-nameserver` 里填了路由器上的 AdGuard，两边你问我、我问你，CPU 瞬间飙到 100%，全家断网。正确分工非常简单：**要么让 AdGuard Home 站在最前面接管局域网 53 端口，上游单向指向 Clash 的 1053 端口（Clash 绝不回头问 AdGuard）；要么干脆精简架构，直接用 Clash 自带的广告规则集，少一层转发就少一倍延迟。**
- **主机游戏（PS5 / Switch / Xbox）与联机语音被 Fake-IP 误伤**：如果你开着 TUN 或软路由玩联机游戏，偶尔会遇到 NAT 类型突然变成严格（Strict）、联机大厅连不上、或者 Discord / 微信语音能听到别人但自己没声音。这是因为部分游戏平台的 STUN 穿透和联机认证接口要求拿到真实公网 IP。把对应游戏平台域名（如 `+.nintendo.net`、`+.playstation.net`、`+.xboxlive.com`）顺手补进 `fake-ip-filter` 白名单里，联机流畅度立刻就能拉回来。

### 6. 一分钟极速自检清单（收藏备用）

以后再碰上疑似 DNS 抽风，别从头翻教程，直接对照下面 6 项挨个打勾，一分钟就能定位：
- [ ] **查本地网卡**：是否保持自动获取 DNS（或仅填 `223.5.5.5`），有没有误填海外明文 IP？
- [ ] **查浏览器设置**：Chrome / Edge 的“使用安全 DNS”有没有彻底关掉？
- [ ] **查 Clash 覆写配置**：`default-nameserver` 是不是纯 IP、`direct-nameserver` 是不是国内 DoH、`ipv6` 有没有设为 `false`？
- [ ] **查内网放行**：公司内网、NAS、QQ 登录域名有没有同时加进 `fake-ip-filter` 和 `DIRECT`？
- [ ] **查双缓存**：改完配置后有没有跑过 `ipconfig /flushdns` 以及清理浏览器 `net-internals/#dns`？
- [ ] **查套娃冲突**：局域网软路由和本机 Clash 有没有同时开着 TUN / Fake-IP？

---

## 六、分清边界：什么时候不是 DNS 的锅？

最后说句实在话，DNS 调得再完美，它也只负责把“查号”这一步做到零失误、零延迟。真正决定你晚高峰看 4K 视频卡不卡、跑 AI 对话断不断流、流媒体能不能解锁的，还是背后**机场本身的线路质量和落地机房纯净度**。

如果你套用了上面的标准分流 DNS 模板、清了缓存、也测出零 DNS 泄漏，结果节点依然频繁丢包或动不动就弹风控，那就别再折腾本地配置了，换一条靠谱的线路更省时间。

在 [2026 机场横向评测](/reviews/2026-airport-ranking-review/) 里，我们整理过几类不同定位的方案供参考：如果想要日常主力大流量且折前单价够低，18 元/月给到 120G 的[光年梯](/brands/guangnianti/)和 18 元/月 100G 的[极连云](/brands/jilianyun/)都很均衡；如果只是轻度查资料或给主力配个备用，15 元档的[快狸](/brands/kuaili/)、[速界](/brands/sujie/)以及 60G 起步的[可信云](/brands/kexinyun/)试错成本最低；而如果你对 AI 工具稳定性与节点干净度格外挑剔，预算宽裕的话可以看看 25 元/月 100G 定位的[边缘节点](/brands/bianyuan/)。

把本地 DNS 链路理顺，再配上一条省心的线路，日常上网基本就彻底告别“莫名其妙转圈”的烦恼了。
