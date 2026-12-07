---
title: "macOS Clash 客户端完整指南（2026）：Mac 安装 Clash Verge Rev、Apple 芯片与 TUN 模式避坑"
description: "专为 MacBook、Mac mini 与 iMac 用户整理的 2026 macOS Clash 完整指南：涵盖 Apple Silicon（M1–M4）与 Intel 架构选包、绕过 Gatekeeper 拦截、Clash Verge Rev 订阅配置、终端与 Homebrew/Cursor 代理方案，以及合盖休眠断流、iCloud 专用代理和 AirDrop 冲突排查。"
category: "clients"
tags: ["macOS", "Mac Clash", "Clash Verge Rev", "Apple Silicon", "TUN 模式"]
pubDate: 2026-12-07
updatedDate: 2026-12-07
featured: false
pillar: false
audience: "使用 MacBook、Mac mini 或 iMac（Apple Silicon M1–M4 及 Intel 芯片）的 macOS 用户"
keywords: ["Clash macOS 教程", "Mac Clash 客户端", "Mac Clash Verge Rev", "macOS TUN 模式", "Mac 代理配置"]
quickAnswer: "2026 年在 macOS 上用 Clash，开源主力直接装 Clash Verge Rev（M 系列芯片认准 aarch64.dmg，老 Intel 认准 x64.dmg），千万别再翻老教程去装早已停更的 ClashX 或 ClashX Pro。安装遇到“已损坏”提示时，用终端执行 xattr 清理隔离属性即可放行；日常浏览器浏览开系统代理就够，一旦涉及 iTerm2、Homebrew、Git 或 Cursor，则推荐安装服务模式开启 TUN，或用 ~/.zshrc 快捷函数接管终端流量。"
relatedSlugs: ["clash-verge-rev", "ios-clash-guide", "import-and-update", "clash-cannot-connect", "cursor-claude-code-cli-proxy-guide"]
faqs:
  - question: "Mac 打开 Clash Verge Rev 提示“已损坏，无法打开，你应该将它移到废纸篓”怎么办？"
    answer: "这不是安装包真坏了，而是 macOS 的 Gatekeeper 安全机制把没有花钱买苹果企业公证的开源软件拦了下来。只要确认安装包来自官方 GitHub Releases，把它拖进“应用程序”文件夹后，打开终端执行 sudo xattr -r -d com.apple.quarantine \"/Applications/Clash Verge.app\"，输入 Mac 开机密码回车即可正常启动。"
  - question: "M1/M2/M3/M4 芯片的 Mac 如果不小心装了 x64 版本能用吗？"
    answer: "靠 Rosetta 2 转译确实能勉强跑起来，但完全没必要。转译不仅会额外吃内存、让 MacBook 发热掉电变快，在安装 TUN 服务模式时还容易遇到权限或内核兼容怪病。在菜单栏左上角苹果图标“关于本机”里看到 Apple 芯片，就一律下载文件名带 aarch64 的 dmg 安装包。"
  - question: "为什么 Safari 和 Chrome 都能刷 YouTube，但终端里的 brew install 和 git clone 却卡死？"
    answer: "因为 macOS 的“系统代理”只会被遵循系统网络设置的浏览器和部分图形化软件读取，终端里的 curl、git、brew、npm、pip 默认不认系统代理。解决办法有两种：要么在 Clash Verge Rev 里安装 Service Mode 并打开 TUN 虚拟网卡全局接管，要么在 ~/.zshrc 里配置 proxy_on / proxy_off 环境变量快捷函数。"
  - question: "MacBook 合盖休眠一晚上，第二天掀开盖子显示代理开着却打不开任何网页怎么办？"
    answer: "这是 macOS 休眠唤醒后 utun 虚拟网卡假死或系统 DNS 缓存未及时刷新的常见现象。最快的救活方式是在顶部菜单栏把 TUN 模式关一下再开，如果还没恢复，直接重启一次 Clash Verge Rev，并在终端执行 sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder 刷新本地 DNS。"
  - question: "在 Mac 上开启 TUN 模式后，为什么 AirDrop（隔空投送）或局域网 NAS 连不上了？"
    answer: "通常是因为 TUN 模式接管了局域网私有网段或 .local 域名解析，导致苹果设备之间的 mDNS 发现流量被错误卷进代理通道。在客户端设置中确保跳过私有网段、把 *.local 加入直连或 DNS 跳过列表，或者在传大文件、连局域网设备时临时切回普通系统代理模式即可解决。"
---

如果你刚从 Windows 换到 MacBook，或者手里这台 M 系列 Mac 用了一阵子准备折腾科学上网，大概率会经历一段挺憋屈的磨合期。网上很多老帖子还在教你下 ClashX，结果你费劲找了一圈，不是遇到山寨钓鱼站，就是拖进应用程序一双击，系统直接弹窗骂你“已损坏，请移到废纸篓”。

好不容易把客户端跑起来了，新的糟心事又接踵而至：Safari 和 Chrome 刷 YouTube 丝滑得很，切回 iTerm2 敲一行 `brew install` 或 `git clone` 却直接卡死转圈；MacBook 晚上顺手一合盖，第二天早上掀开屏幕，顶部菜单栏图标亮得好好的，网页却怎么都打不开；更离谱的是，偶尔想用 AirDrop 给手边的 iPhone 传张照片，转了半天硬是搜不到设备。

说白了，这些都不是你人品差，而是 macOS 独特的安全隔离机制（Gatekeeper）、网络协议栈，以及苹果全家桶自家服务（iCloud 专用代理、隔空投送、休眠唤醒策略）叠加出来的“Mac 专属暗坑”。这篇笔记不讲虚头巴脑的原理堆砌，直接按 Mac 用户的真实上手顺序，把选型、防拦截、订阅习惯、终端和 AI 编程工具代理，以及五个最让人头大的 Mac 坑一次性拆干净。

## 一、2026 年 macOS 客户端怎么选？别再去翻 ClashX 老坟了

放到今天，还是有不少刚买 Mac 的朋友按两三年前的攻略去搜 **ClashX**、**ClashX Pro** 或者 **Clash for Windows 的 macOS 版**。先把底线划清楚：**2026 年在 Mac 上新装软件，这三个名字直接拉黑，看都别看。**

道理一点都不复杂。老版 ClashX 和 CFW 早就停更归档，底层内核根本不认识现在机场普遍在推的 Hysteria2、VLESS Reality、TUIC 这些新协议。你花钱买一条 2026 年的新订阅导进去，轻则节点列表少掉一大半、测速全红，重则直接报配置解析错误。更危险的是，原作者删库之后，搜索引擎里打着“ClashX 汉化最新版”“ClashX Pro 免费下载”旗号的网站，十个里有八个塞了窃取浏览器 Cookie、钥匙串甚至加密钱包的木马包。加上不少老版本压根没针对 Apple Silicon 做原生优化，在 M 芯片上靠转译硬跑，白白耗电。

现在 macOS 上真正值得装、而且还在持续维护的客户端，其实就分“开源免费主力”和“苹果生态商业付费”两条路线，对照下面这张表选就行：

| 客户端 | 收费方式 | 底层核心 / 架构 | 内存与续航表现 | 适用人群与真实评价 |
|---|---|---|---|---|
| **Clash Verge Rev** | 开源免费 | Mihomo（Rust + Tauri） | 极省电，后台常驻内存低 | **绝大多数 Mac 用户的首选**。支持原生 Apple Silicon，中文界面顺手，Service Mode + TUN 稳定，写覆写规则也方便 |
| **FlClash** | 开源免费 | Mihomo（Flutter） | 较轻快，跨端一致 | 界面干净现代，和 Android、Windows 端操作逻辑几乎完全一样，适合不想记两套界面的轻度用户 |
| **Stash** | 付费买断（App Store / 官网） | 类 Clash 规则内核（原生 Swift） | 原生级省电，菜单栏精致 | 预算充足、极其看重原生 macOS 手感，且手机端也打算用 Stash 同步配置的苹果全家桶玩家 |
| **Surge for Mac** | 较高价商业授权 | 自研独立网络引擎（原生） | 顶级稳定，网络调试极强 | 专业开发者、网络工程师或重度折腾党。功能强到离谱，但对只想稳定刷网页和写代码的普通人来说明显性能过剩 |

如果你不想在软件上多花冤枉钱，也不想折腾太复杂的配置，**直接装 Clash Verge Rev** 就够用好几年。它本身是 Rust + Tauri 写的，在 MacBook 上挂一整天，电池用量里几乎看不到存在感，而且它和 Windows 端是同一套生态（想看跨平台全功能拆解，可以顺手翻一下[《Clash Verge Rev 完整使用教程》](/clients/clash-verge-rev/)）。

至于 Stash 和 Surge，我的真实建议是：先拿免费的 Clash Verge Rev 用上两三个月。什么时候你觉得开源客户端的菜单栏动画不够“果味”，或者你需要用 Surge 的抓包、MITM 调试、多网口精细策略路由去干专业活了，再掏钱买也不迟。

## 二、下载选对芯片架构 + 一招绕过 macOS Gatekeeper 拦截

Mac 装开源客户端，新手翻车率最高的地方根本不在配置，而在**下载和第一次双击打开**。

### 1. 先分清你的 Mac 是 Apple 芯片还是 Intel

点一下屏幕最左上角的**苹果图标（）→ 关于本机**：

- 如果“芯片”那一栏写着 **Apple M1 / M2 / M3 / M4**（不管后面带不带 Pro、Max、Ultra），你的机器就是 ARM64 架构。去 GitHub Releases 下载安装包时，**死认文件名里带 `aarch64.dmg` 的那个**。
- 只有非常老款的 MacBook 或 iMac，“处理器”一栏写着 **Intel Core i5 / i7 / i9**，才去下载带 `x64.dmg` 的版本。

千万别图省事随便点一个。M 芯片装了 `x64.dmg` 虽然靠系统的 Rosetta 2 转译也能勉强启动，但不仅会多占内存、让风扇更容易转，后面安装 TUN 服务模式时还特别容易冒出莫名其妙的权限报错。

### 2. 遇到“已损坏，无法打开”或“无法验证开发者”怎么解？

把 `.dmg` 双击挂载，将里面的 `Clash Verge.app` 拖进 `Applications`（应用程序）文件夹后，直接双击，macOS 十有八九会弹个大框挡住你：“无法打开 Clash Verge，因为 Apple 无法检查其是否包含恶意软件”，或者干脆更吓人，直接说 **“Clash Verge 已损坏，无法打开。你应该将它移到废纸篓。”**

别慌，这并不是压缩包下残了，而是 macOS 的 Gatekeeper 机制在起作用。只要是从浏览器下载的、没有每年给苹果交钱做开发者公证的开源软件，系统都会自动给它贴上一张 `com.apple.quarantine`（隔离检疫）标签，贴了标签就不让直接运行。

处理方式有两种，**前提是你 100% 确认安装包来自官方 GitHub Releases，而不是百度搜出来的第三方下载站**：

**方式一：通过系统设置放行（适合提示“无法验证开发者”）**

1. 先点弹窗里的“取消”或“完成”（千万别手滑点成“移到废纸篓”）。
2. 打开 **系统设置 → 隐私与安全性**，把页面往下滑到“安全性”区域。
3. 你会看到一行提示：“已阻止使用 Clash Verge，因为来自身份不明的开发者”，点旁边的 **仍要打开**，输入开机密码或按一下 Touch ID 即可。

**方式二：用终端一行命令剥掉隔离标签（治“已损坏”百试百灵）**

如果系统直接报“已损坏”，设置里往往连“仍要打开”的按钮都不给。这时候打开自带的“终端（Terminal）”，完整粘贴下面这行命令并回车：

```bash
sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"
```

这里有两个新手常卡住的小细节提醒一下：
- 敲完回车后终端会提示 `Password:`，这时候**盲打你的 Mac 开机密码**。屏幕上不会显示任何星号或圆点，这是 Unix/macOS 终端的正常安全设计，别以为键盘坏了，输完直接按回车就行。
- 如果命令执行完没有任何输出，直接跳回下一行提示符，就代表剥离成功了。再去“应用程序”里双击 Clash Verge，就能丝滑启动。

如果你升级到了较新的 macOS（如 Sequoia 及之后的版本），首次启动时系统可能会弹窗询问“是否允许 Clash Verge 查找本地网络上的设备”，点**允许**即可，否则后面局域网共享或本地回环通信可能会受限。

## 三、导入订阅、自动更新与菜单栏日常习惯

软件打开以后，别急着一通乱点，先把订阅和日常习惯理顺，后面能省掉一大半麻烦。

### 1. 导入订阅与设置 1440 分钟自动更新

去你购买的机场后台复制“Clash 订阅链接”（一般是一串带 `https://` 的长网址），切回 Clash Verge Rev 左侧的 **订阅（Profiles）** 栏，粘贴进顶部的输入框，点 **导入（Import）**。几秒钟后下方会出现对应的配置卡片，单击选中它让它生效。

紧接着，**右键这张订阅卡片 → 编辑信息（Edit Info）**，把“更新间隔（Update Interval）”填成 `1440`（单位是分钟，也就是每 24 小时自动静默拉取一次最新节点）。机场偶尔会因为晚高峰波动或线路维护更换入口 IP，开了自动更新，你不用每次连不上才想起来手动点刷新。关于订阅链接本身是怎么运作的、怎么排查拉取失败，可以看站内这篇[《订阅链接导入与自动更新教程》](/subscription/import-and-update/)。

### 2. 切记选“规则模式”，别一上来就开“全局”

切到左侧 **代理（Proxies）** 栏，顶部有三个模式按钮：规则（Rule）、全局（Global）、直连（Direct）。**日常 99% 的时间请锁定在“规则（Rule）”模式。**

这是我亲眼见过不少 Mac 新手交过的昂贵学费：刚装好软件顺手点成了“全局模式”，结果当晚 MacBook 放在桌上充电，后台的 iCloud 照片图库同步、微信电脑版备份、App Store 更新全走了海外节点。一觉醒来，一个月 50G 的流量直接蒸发了大半，还顺带把国内网银和企业微信搞得卡顿异常。如果对分流逻辑还不太熟，建议花五分钟看一眼[《Clash 代理模式与规则分流详解》](/clash/proxy-modes-and-rules/)。

节点选择上，选完规则模式后，点一下节点组右上角的测速图标（延迟测试），挑一个延迟低（比如香港、日本、新加坡 30ms–100ms 左右）且实际打开网页顺畅的节点。记住，测速数字只代表握手快慢，真遇到晚高峰 9 点看 1080P 转圈，果断换个备用地区节点，比盯着最低数字死磕管用得多。

### 3. Mac 菜单栏与开机自启的顺手配置

Mac 用户的强迫症通常集中在“程序坞（Dock）别太乱”和“开机别弹窗糊脸”。打开 Clash Verge Rev 左侧的 **设置（Settings）**：

- 打开 **开机自启（Auto Launch）** 和 **静默启动（Silent Start）**。这样每次重启 Mac，它只会在屏幕最顶部的菜单栏里默默出现一个小图标，不会弹出大窗口打断你干活。
- 如果你想让界面更像原生软件，可以把顶部菜单栏图标的右键菜单用起来：平时切节点、临时开关“系统代理”、或者一键切换规则/直连，点一下顶部小图标就能搞定，压根不需要反复切回主窗口。

## 四、macOS 系统代理 vs TUN 虚拟网卡：终端、Homebrew 与 AI 编程工具怎么走代理？

用 Mac 的人里，有相当大一部分是写代码的、做设计的，或者天天离不开终端和 AI 编程工具。你很快就会撞上 macOS 上最经典的墙：**为什么 Safari、Chrome、Telegram 都飞快，一打开 iTerm2 敲 `brew update`、`git clone`、`uv pip install` 或者打开 Cursor / Claude Code，就卡死不动甚至报 `Connection reset by peer`？**

原因其实很直白：Clash Verge Rev 默认打开的 **系统代理（System Proxy）**，本质上只是去改了 macOS“系统设置 → 网络 → 代理”里的 HTTP/HTTPS/SOCKS 端口（默认通常是 `127.0.0.1:7897`）。浏览器和遵循苹果 `CFNetwork` 框架的图形化软件会乖乖读取这个设置；但终端里的命令行工具、Go/Rust/Python 进程、Docker 以及部分 Electron/CLI 工具，压根不理会 macOS 的图形化代理开关，直接裸连外网，自然就超时了。

要彻底解决这个问题，Mac 上有两条非常成熟的路线，按你的使用习惯二选一即可：

### 方案 A：安装 Service Mode 并开启 TUN 虚拟网卡（省心兜底）

如果你懒得折腾环境变量，想让整台 Mac 上几乎所有软件——不管是终端、`brew`、Git、Cursor、还是那些不认系统代理的冷门桌面应用——全部按 Clash 规则自动分流，直接上 **TUN 模式**。

1. 打开 Clash Verge Rev 的 **设置（Settings）**。
2. 找到 **服务模式（Service Mode）**，点旁边的齿轮或安装按钮，选择 **Install（安装）**。macOS 会弹窗让你输入开机密码或按 Touch ID 授权，因为创建虚拟网卡需要 root 级系统辅助服务权限。
3. 等右侧小盾牌图标变成绿色（代表服务运行中），再回到设置页打开 **虚拟网卡模式（TUN Mode）** 开关。
4. 进阶小调优：点进 TUN 模式的设置项，把网络栈（Stack）优先设为 `system`（如果遇到极少数旧版 macOS 或特定网络环境断流，再切 `gvisor` 对比）；确认打开了 **自动设置全局路由（Auto Route）** 和 **自动检测出口网卡（Auto Detect Interface）**。
5. 打开系统自带终端，敲一行命令验货：

```bash
curl -I https://www.google.com
```

如果两秒内返回 `HTTP/2 200`（或者 `301/302`），而不是卡着不动，就说明 TUN 已经稳稳接管终端流量了。

### 方案 B：不开 TUN，用 `~/.zshrc` 写快捷代理函数（开发者最爱）

有些老手（包括我自己）平时不太喜欢一直开着 TUN——一来多了一层虚拟网卡，MacBook 合盖休眠唤醒时偶尔要重新拉起；二来连公司内网 VPN、局域网测试机或者传 AirDrop 时，关掉 TUN 反而更清爽。

这种情况下，日常只开 **系统代理**，终端需要走代理时用快捷键/命令按需开启，体验其实非常舒服。打开终端执行 `nano ~/.zshrc`（或用 VS Code / Cursor 打开 `~/.zshrc`），把下面这段函数粘到文件末尾（注意把 `7897` 换成你 Clash Verge Rev 设置里实际显示的混合端口，默认就是 `7897`）：

```bash
# Clash 终端代理快捷开关（默认端口 7897，按实际设置修改）
proxy_on() {
  export http_proxy="http://127.0.0.1:7897"
  export https_proxy="http://127.0.0.1:7897"
  export all_proxy="socks5://127.0.0.1:7897"
  export HTTP_PROXY="$http_proxy"
  export HTTPS_PROXY="$https_proxy"
  export ALL_PROXY="$all_proxy"
  export no_proxy="localhost,127.0.0.1,::1,.local,192.168.0.0/16,10.0.0.0/8"
  export NO_PROXY="$no_proxy"
  echo "终端代理已开启 -> 127.0.0.1:7897"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY no_proxy NO_PROXY
  echo "终端代理已关闭"
}

proxy_status() {
  echo "HTTP_PROXY=$HTTP_PROXY"
  echo "ALL_PROXY=$ALL_PROXY"
  echo "NO_PROXY=$NO_PROXY"
}
```

保存后执行一次 `source ~/.zshrc` 让它生效。以后在终端里需要 `brew install`、`git clone` 或者跑 Python/Node 脚本拉海外依赖时，顺手敲一句 `proxy_on`，干完活敲一句 `proxy_off`，干净利落。

> **千万别漏掉 `NO_PROXY` 那两行！** 很多教程只让你配 `http_proxy` 和 `https_proxy`，结果你本地一跑 `localhost:3000` 前端调试、调用本地 Ollama 大模型、或者连本地数据库/Docker API 时，请求全被绕进代理端口里报错 `502 Bad Gateway`。把 `localhost,127.0.0.1,::1,.local` 写进 `NO_PROXY`，能避开 90% 的本地开发怪病。

另外提一句 **Docker Desktop / OrbStack** 和 **Cursor / Claude Code**：
- Docker Desktop 拉镜像超时，可以去 Docker Desktop 的 `Settings → Resources → Proxies` 手动填入 `http://127.0.0.1:7897`，或者直接用更轻快的 OrbStack（它默认就能很好地跟随 macOS 系统代理）。
- 如果你在用 Cursor、Claude Code、Codex CLI 这类 AI 编程工具时遇到登录回调失败、模型流式输出中断或者地区风控弹窗，除了开 TUN 或配环境变量，还需要把 AI 相关域名固定分流到干净的美国/日本/新加坡节点。这部分踩坑细节非常多，建议直接参考站内的专项指南[《Cursor / Claude Code / Codex CLI 代理配置避坑指南》](/ai-streaming/cursor-claude-code-cli-proxy-guide/)，以及想自己微调分流规则时翻一下[《Clash YAML 配置文件基础入门》](/subscription/yaml-basics/)。

## 五、Mac 专属 5 个高频暗坑排查（照着查 3 分钟定位）

很多时候网络出毛病，真不是机场跑路了，而是 macOS 自己把状态卡死在半路上了。下面这五个坑，用 Mac 超过半年几乎人人都遇过至少两次：

### 坑 1：MacBook 合盖休眠唤醒后，图标亮着却全网转圈

这是 MacBook 用户投诉最多的现象：晚上没关机直接合盖，第二天打开屏幕，Wi-Fi 连着，Clash Verge Rev 也没退出，但浏览器无论打开国内还是国外网页都死活加载不出来。

原因在于 macOS 深度休眠（Power Nap / 睡眠断网）之后，物理网卡重新拿到 IP，但虚拟网卡 `utun` 里的旧路由表或者系统本地 DNS 缓存还停留在昨晚的状态，造成“假死”。

**快速救活三步曲**：
1. 点顶部菜单栏的 Clash 图标，把 **TUN 模式** 关掉停两秒再重新打开；如果只开了系统代理，同样开关一次“系统代理”。
2. 还没恢复，直接重启一下 Clash Verge Rev（注意是右键彻底退出再重开，不是点左上角小红点隐藏窗口）。
3. 如果只有个别域名打不开，打开终端清一下 macOS 的 DNS 缓存：

```bash
sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder
```

如果每次合盖必现这个问题，可以试试把 TUN 的协议栈在 `system` 和 `gvisor` 之间切换测试，往往换一个栈就老实了。更底层的 DNS 污染与 Fake-IP 机制，可以结合[《Clash DNS 问题排查指南》](/troubleshooting/dns-issues-guide/)一起看。

### 坑 2：Safari 慢到怀疑人生，Chrome 却飞快（iCloud 专用代理冲突）

不少开了 iCloud+ 付费会员的 Mac 用户会遇到一个极度分裂的现象：同一台电脑、同一个 Clash 节点，Chrome 打开网页秒开，但苹果自带的 Safari 慢得像拨号上网，甚至某些网站直接提示无法建立安全连接。

罪魁祸首八成是苹果自带的 **iCloud 专用代理（Private Relay）**。它本质上是苹果自家的加密转发通道，当你同时开着 Clash 时，Safari 的流量会被两层代理互相拉扯，轻则延迟翻倍，重则直接握手失败。

**解决办法**：打开 **系统设置 → 顶部点你的 Apple ID 头像 → iCloud → 专用代理**，直接关掉；如果你只在外面连公共 Wi-Fi 时想用它，也可以去 **系统设置 → 网络 → Wi-Fi → 当前网络“详细信息”** 里，只针对家里或公司的 Wi-Fi 关掉“限制 IP 地址跟踪”。

### 坑 3：开了 TUN 模式，AirDrop（隔空投送）、接力或局域网 NAS 失灵

苹果全家桶最爽的功能就是手机拍张图直接隔空投送到 Mac，或者 iPhone 复制一段字在 Mac 上直接 `Cmd+V` 粘贴。但有些同学打开 TUN 模式之后，突然发现 AirDrop 搜不到设备了，连家里的群晖 NAS（比如 `192.168.1.100` 或 `nas.local`）也打不开了。

这是因为隔空投送、接力（Handoff）和局域网设备发现高度依赖本地局域网直连、Bonjour/mDNS 以及 `.local` 域名。如果配置里的规则或 Fake-IP 把私有网段或 `.local` 给吞了，本地通信就会哑火。

**解决办法**：
- 在 Clash Verge Rev 的 TUN 设置里，确认勾选了跳过局域网/私有网段，或者检查你的订阅配置里 `fake-ip-filter` 是否包含 `*.local`、`*.lan`、苹果相关本地发现域名。
- 在规则模式下，确保 `GEOIP,PRIVATE,DIRECT` 或 `IP-CIDR,192.168.0.0/16,DIRECT` 这类局域网直连规则排在靠前的位置。
- 遇到急着传几个 G 视频素材的时候，最干脆的土办法就是点顶部菜单栏临时关掉 TUN 开关，传完再点开，两秒钟的事。

### 坑 4：公司 Wi-Fi、酒店或校园网弹不出登录认证页

带着 MacBook 去星巴克、住酒店，或者连高校校园网、公司访客 Wi-Fi 时，经常会遇到连上 Wi-Fi 却死活弹不出那个“输入手机号/学号登录”的认证网页（Captive Portal），浏览器一直在原地转圈报错。

原理很简单：认证页需要你先用明文 HTTP 访问一个未加密地址，让路由器把你劫持到登录页面。但你开着 Clash 系统代理或 TUN，所有请求都被劫持进了本地代理核心，根本过不了路由器的认证门禁，自然就陷入死循环了。

**解决办法**：连公共 Wi-Fi 或校园网前，**先点顶部菜单栏把“系统代理”和“TUN 模式”都关掉**；等认证页面弹出并登录成功、能正常打开百度了，再把代理开回来。如果平时经常在校园网环境切换，也可以把认证网关 IP（如 `10.x.x.x`、`172.16.x.x`）提前放进直连规则。

### 坑 5：客户端闪退或强杀进程后，国内网页全部打不开（系统代理残留）

虽然 macOS 上这毛病比 Windows 少见，但一旦遇上同样让人抓狂：某次 Clash Verge Rev 异常卡死，你用活动监视器强制退出，或者直接重启了电脑，结果发现哪怕把软件关了，微信、百度、淘宝全打不开了。

这就是经典的**系统代理残留**——软件没来得及走正常退出流程，系统网络设置里还死死挂着 `127.0.0.1:7897`，而 `7897` 端口现在根本没人监听，所有流量全撞墙了。

**图形化清理**：打开 **系统设置 → 网络 → Wi-Fi（或以太网）→ 当前网络的“详细信息”→ 左侧选“代理”**，把里面的 **网页代理（HTTP）**、**安全网页代理（HTTPS）**、**SOCKS 代理** 三个开关全部拨到关闭，点“好”保存，国内网页立刻秒开。

**终端一键清理（适合懒得点菜单的同学）**：

```bash
networksetup -setwebproxystate "Wi-Fi" off
networksetup -setsecurewebproxystate "Wi-Fi" off
networksetup -setsocksfirewallproxystate "Wi-Fi" off
```

（如果你是用网线接 Mac mini 或扩展坞，把上面命令里的 `"Wi-Fi"` 换成你的有线网卡名称，比如 `"Ethernet"` 或 `"USB 10/100/1000 LAN"`，可以用 `networksetup -listallnetworkservices` 先查准确名称。）

如果按上面五条查完依然连不上，可以把排查范围扩大到节点本身、时间同步和订阅过期，对照[《Clash 无法连接与打不开网页完整排查清单》](/troubleshooting/clash-cannot-connect/)逐项过一遍，基本没有查不出来的毛病。

## 六、Mac + iPhone 双设备共用一条订阅：流量怎么算、2026 机场怎么配最省钱？

在苹果生态里，绝大多数人手里都不是只有一台 Mac，而是 **MacBook / Mac mini + iPhone（有时还带一台 iPad）** 的组合。新手最容易问的一个问题是：“我买一条机场订阅，Mac 和 iPhone 能不能同时用？要不要买两份？”

**完全不用买两份！** 正规机场的订阅链接几乎都支持多设备同时在线（常规套餐一般给 3–5 台甚至不限设备数，只按总流量计费）。你只需要在 Mac 上装 Clash Verge Rev，在 iPhone 上用美区 Apple ID 装一个 Shadowrocket（小火箭）或者 Stash，把同一条订阅链接导入进去，两台设备就能共用一个流量池（iPhone 端的安装和美区账号避坑可以看[《iOS Clash 与代理客户端上手指南》](/clients/ios-clash-guide/)）。

### 算一笔真实流量账：你每个月到底需要多少 G？

很多人买套餐容易两个极端：要么贪便宜买了个 20G 小包，结果半个月就见底；要么被焦虑营销忽悠买了 500G 豪华版，每个月连 60G 都用不完。按 Mac + iPhone 双设备日常使用习惯，我帮你粗算一笔账：

- **纯文字办公 / 查文档 / GitHub / AI 对话（ChatGPT、Claude、Cursor）**：极其省流量，哪怕天天重度写代码，一个月通常也就 **15G–35G**。
- **加上日常刷 X（Twitter）、Instagram、YouTube 1080P**：每天看一小时高清视频大约吃掉 1.5G–2G，一个月下来基本落在 **60G–100G** 之间。
- **重度 4K 视频、Netflix / Disney+ 追剧、或者频繁拉大型 Docker 镜像 / HuggingFace 模型**：那 100G 只是起步，最好直接选 100G–120G 以上的大流量档，或者配一条主用 + 一条备用。

### 2026 年搭配 Mac 的 6 家实测机场怎么挑？

选机场别光看首页广告词，把**折前月费、每月流量、折合每 100G 成本**和**优惠码**摆在桌面上比，谁最划算一眼就看明白了（以下价格与流量均为各家基础入门档位，按本站 2026 综合推荐顺序整理）：

| 排名 | 品牌名称 | 折前入门月费 | 每月流量 | 专属优惠码 | 更适合哪类 Mac 用户 |
|---|---|---|---|---|---|
| **#1** | [光年梯](/brands/guangnianti/) | 18 元/月 | 120G/月 | `GNT80` | **Mac + iPhone 主力首选**。同样 18 元档直接给到 120G，折算每 100G 成本最低，看高清视频加写代码都宽裕 |
| **#2** | [极连云](/brands/jilianyun/) | 18 元/月 | 100G/月 | `JLY888` | **均衡稳健型主力**。18 元给 100G 刚好卡在双设备甜点区，适合对晚高峰稳定性和日常办公流畅度有要求的用户 |
| **#3** | [快狸](/brands/kuaili/) | 15 元/月 | 50G/月 | `kl888` | **轻度查资料 / 低门槛入门**。15 元起手压力小，平时主要刷网页、用 AI 对话、少看 4K 视频的 MacBook 用户很合适 |
| **#4** | [速界](/brands/sujie/) | 15 元/月 | 50G/月 | `sujie888` | **轻度尝鲜或第二条备用线**。同样 15 元 50G 档位，老手很喜欢拿它配在 Clash Verge Rev 里当主力的应急备用订阅 |
| **#5** | [边缘节点](/brands/bianyuan/) | 25 元/月 | 100G/月 | `xk808` | **进阶开发与稳定办公向**。月门槛稍高一点，但适合预算更宽裕、看重长期线路品质与多场景兼容的桌面重度用户 |
| **#6** | [可信云](/brands/kexinyun/) | 15 元/月 | 60G/月 | `kxy80` | **15 元档里的多流量选项**。同样 15 元入门价比 50G 档多出 10G 余量，预算卡得紧又怕刚好超流量的同学可以优先看它 |

这里顺手分享一个老玩家才懂的小策略：**千万别一开始就冲年付。** 不管哪家机场，哪怕口碑再稳，第一次入手一律先买一个月（顺手把上面的优惠码填上省点奶茶钱）。在你的 Mac 上用满一周，专门挑**晚上 8 点到 11 点**这段全网最堵的时间，测测你本地的电信、联通或移动宽带连上去刷 YouTube、拉 GitHub、开 Cursor 到底稳不稳。用得顺手再续季度或半年，不顺手随时换一家，试错成本也就十几块钱。

想把这 6 家机场的套餐细节、折算单价和适用场景放在一起横着对比，可以直接去[《2026 机场综合推荐榜》](/recommend/)和[《机场参数横向对比页》](/compare/)慢慢挑。

## 七、给 Mac 新手的一张 5 分钟落地清单

如果你刚才一口气看下来觉得信息有点密，照着下面这六步走一遍，五分钟就能把 Mac 端配置成一套几乎不用操心的长期环境：

1. 点左上角苹果图标看芯片，Apple M 系列下 `aarch64.dmg`，老 Intel 下 `x64.dmg`，**只从官方 GitHub Releases 下载** Clash Verge Rev。
2. 拖进“应用程序”后，如果弹窗报“已损坏”，终端跑一遍 `sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"` 直接放行。
3. 导入机场订阅链接，右键订阅卡片把自动更新间隔改成 `1440` 分钟，代理模式锁死在 **规则（Rule）**。
4. 在设置里打开 **开机自启** 和 **静默启动**，平时只通过顶部菜单栏图标切节点和看状态。
5. 普通网页浏览开 **系统代理** 即可；写代码、跑 `brew` / `git` / Cursor，要么安装 Service Mode 开 **TUN 模式**，要么把带 `NO_PROXY` 的 `proxy_on` / `proxy_off` 写进 `~/.zshrc`。
6. 遇到合盖唤醒断流、Safari 龟速或 AirDrop 搜不到设备，先按本文第五节的排查顺序——重切 TUN / 关 iCloud 专用代理 / 放行局域网或清理残留代理——基本三分钟内就能自己搞定。

把这套习惯养成以后，你在 macOS 上几乎可以忘掉“代理软件”的存在，它就像系统自带的网络组件一样安静地待在菜单栏里，该直连的国内站点全速直连，该走海外的开发工具和流媒体丝滑放行，这才是 Mac 原本该有的省心体验。
