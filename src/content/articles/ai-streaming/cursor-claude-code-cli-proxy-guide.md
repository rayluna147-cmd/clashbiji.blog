---
title: "Cursor、Claude Code 与 Gemini CLI 代理配置指南：解决终端超时、报错与 AI 编程分流"
description: "专为开发者整理的 Cursor、Claude Code、Gemini CLI 与 GitHub Copilot 代理配置实战指南，拆解浏览器能开但终端报错的底层原因，覆盖 Clash Verge Rev TUN 模式、环境变量与 NO_PROXY 避坑、Node.js undici 代理、WSL2 镜像网络及专属 AI 编程 YAML 分流模板。"
category: "ai-streaming"
tags: ["Cursor", "Claude Code", "Gemini CLI", "终端代理", "Clash Verge Rev", "AI 编程"]
pubDate: 2026-12-02
updatedDate: 2026-12-02
featured: false
pillar: false
audience: "使用 Cursor、Claude Code、Gemini CLI、GitHub Copilot 等 AI 编程工具的开发者"
keywords: ["Cursor 代理设置", "Claude Code 无法连接", "Gemini CLI 代理", "终端走 Clash 代理", "AI 编程网络配置"]
quickAnswer: "浏览器能正常打开 Claude 和 ChatGPT，但 Cursor、Claude Code 或 Gemini CLI 却频繁报超时、fetch failed 或 403，本质原因有三个：命令行和部分 IDE 进程默认不走系统 HTTP 代理、Node.js 原生 fetch 默认忽略代理环境变量，以及出口流量误落到了香港节点或自动测速组。最省心的做法是在 Clash Verge Rev 里开启 TUN 模式，把 AI 编程相关域名通过手动策略组死锁到日本、新加坡或美国节点；Cursor 用户如遇间歇断流，关闭 HTTP/2 往往立竿见影；纯终端环境变量党务必补全 NO_PROXY=localhost,127.0.0.1 避免 OAuth 登录回调死循环。"
relatedSlugs: ["ai-tools-network-guide", "clash-verge-rev", "clash-cannot-connect", "dns-issues-guide"]
faqs:
  - question: "为什么 Chrome 里能秒开 Claude 和 ChatGPT，终端里跑 claude 或 gemini 却一直报 fetch failed 或 ETIMEDOUT？"
    answer: "浏览器会自动读取操作系统的系统代理设置，但终端里的 CLI 工具、Git 以及 Node.js 内置的 fetch/undici 引擎默认不会理会系统代理。就算你在终端里导出 HTTP_PROXY，旧版或默认配置下的 Node.js 原生 fetch 也可能直接忽略它。要么在 Clash Verge Rev 里直接开启 TUN 模式从虚拟网卡层接管，要么在较新版本 Node.js 里加上 NODE_USE_ENV_PROXY=1。"
  - question: "配置了终端环境变量之后，Claude Code 或 Gemini CLI 在浏览器点完授权登录，回到终端却一直卡住不动怎么办？"
    answer: "大概率是漏配了 NO_PROXY。命令行工具做 OAuth 登录时会在本机起一个临时回调端口（如 http://127.0.0.1:xxxxx/callback），如果没有把 localhost 和 127.0.0.1 加入 NO_PROXY，本地回调请求会被错发给代理服务器，导致授权永远收不到回执。把 NO_PROXY=localhost,127.0.0.1,::1 补上即可解决。"
  - question: "Cursor 的 Tab 补全和 Composer 动不动就转圈报 Connection failed，网页版却很稳，怎么调？"
    answer: "Cursor 的流式交互默认走 HTTP/2 长连接，在跨境网络抖动或部分中转线路上极容易断流或触发队头阻塞。打开 Cursor 设置搜索 http2，勾选 cursor.general.disableHttp2 退回 HTTP/1.1，同时确认分流规则没有把 api2.cursor.sh 或 api.anthropic.com 丢进香港节点，通常就能立刻恢复顺滑。"
  - question: "Windows 上用 WSL2 跑 Claude Code 和 Gemini CLI，怎么最省事地走宿主机 Clash 代理？"
    answer: "别再手动查 /etc/resolv.conf 里的宿主机动态 IP 和折腾防火墙了。只要系统在 Windows 11 22H2 及以上，直接在 C:\\Users\\你的用户名\\.wslconfig 里加上 networkingMode=mirrored 和 autoProxy=true，执行 wsl --shutdown 重启后，WSL2 就能直接共享宿主机的 127.0.0.1 代理端口和 TUN 虚拟网卡。"
  - question: "AI 编程一个月大概消耗多少流量？需要买几百 G 的高价大流量包吗？"
    answer: "完全不需要为纯写代码焦虑流量。Cursor 补全、Claude Code 和 Gemini CLI 传输的绝大多数是纯文本 Token 和代码 Diff，哪怕每天高强度开发 8 小时，一个月纯 AI 编程消耗也就 10GB 到 30GB 左右。选套餐时更应该关注日本、新加坡、美国节点的晚高峰丢包率和 IP 纯净度，而不是盲目追求几百 G 流量。"
---

写代码的圈子里，最近一年流传着一种极其折磨人的玄学现场：

早上九点刚坐到工位，顺手打开 Chrome 试了试 ChatGPT 和 Claude 网页版，页面秒开、回复丝滑，心里还暗喜今天网络不错。结果一转身切进 Cursor 准备让 Agent 改个接口，右侧对话框转了半分钟圈，冷冰冰甩出一句 `Connection failed`；换到终端敲下 `claude` 或者 `gemini`，光标闪了老半天，屏幕直接吐出一堆 `ETIMEDOUT`、`TypeError: fetch failed`、`403 Forbidden`，甚至连登录授权都卡死在浏览器回调那一步。

我自己前前后后在 Windows、macOS 和 WSL2 之间来回切换，替自己也替团队里好几位同事排过不下几十次这种锅。说白了，**网页版能通，只能证明你的浏览器通了，完全不代表你的 IDE 和命令行通了。**

网页版只需要浏览器去读一下操作系统的 HTTP 代理设置；而 Cursor 的底层进程、GitHub Copilot 的语言服务、Claude Code 和 Gemini CLI 背后的 Node.js 网络栈，个个都有自己的脾气。这篇笔记不讲虚头巴脑的概念，直接把开发者在 AI 编程里最常撞上的几堵墙拆开，从 TUN 模式与环境变量怎么选，到 Cursor 关 HTTP/2、Node.js `undici` 暗坑、WSL2 镜像网络，再到一份能直接抄作业的 Mihomo 分流覆写规则，一次给你理顺。

---

## 一、为什么浏览器畅通无阻，IDE 和终端却集体失联？

很多刚从网页版转向 AI 编程工具的同学，习惯把 Clash Verge Rev 的“系统代理（System Proxy）”开关一拨，就以为整台电脑的所有软件都会乖乖走代理。

现实刚好相反。操作系统里的“系统代理”本质上只是一份**君子协定**——系统只是把 `127.0.0.1:7897` 这个地址挂在注册表或系统设置里，**谁愿意读就读，谁不愿意读系统也拦不住**。Chrome、Edge 这类现代浏览器很听话，启动时会主动去读系统代理；可终端里的 `curl`、`git`、`npm`、`python`，以及跑在 Node.js 上的 Claude Code、Gemini CLI，默认压根不看那份设置，请求发出去直接裸奔撞墙。

更麻烦的是，就算流量勉强进了代理通道，AI 编程工具对链路的要求也比刷网页挑剔得多。下面这张表整理了开发日常最常见的五类报错，你可以直接对号入座：

| 常见报错 / 异常现象 | 高发工具 | 背后真正原因 | 优先排查动作 |
|---|---|---|---|
| `ETIMEDOUT` / `ECONNREFUSED` / `fetch failed` | Claude Code、Gemini CLI、Codex CLI | 终端未走代理，或 Node.js 原生 `fetch` 无视了 `HTTPS_PROXY` | 开 Clash TUN 模式，或补 `NODE_USE_ENV_PROXY=1` |
| `403` / `unsupported_country` / `Permission denied` | Claude Code、Gemini CLI、Cursor（自定义 Key） | 流量落到了香港节点，或 Google 账号归属地受限 | 检查分流规则，死锁日/新/美非香港节点 |
| 对话写到一半断流、`Connection failed`、补全卡死 | Cursor、GitHub Copilot | HTTP/2 长连接在跨境抖动线路上丢包或被中转掐断 | Cursor 设置里勾选 `Disable HTTP/2` 退回 HTTP/1.1 |
| 浏览器点完“允许授权”，终端一直卡在等待登录 | Claude Code、Gemini CLI、GitHub CLI | 终端配了代理变量，但没把 `localhost` 写进 `NO_PROXY` | 补全 `NO_PROXY=localhost,127.0.0.1,::1` |
| `UNABLE_TO_VERIFY_LEAF_SIGNATURE` / 证书报错 | 公司内网下的各类 Node.js CLI | 公司安全网关拦截 TLS，Node.js 不认系统根证书 | 配置 `NODE_EXTRA_CA_CERTS` 指向公司根证书 |

看懂这张表，你大概就能明白为什么很多人换了三个机场还是连不上 Cursor 或 Claude Code——因为毛病压根不在机场本身，而在于**本地流量没进对门，或者进了门却被送去了香港节点**。

---

## 二、核心路线二选一：TUN 模式还是终端环境变量？

要让终端和 IDE 乖乖听话，实战里就两条路：要么从系统底层挂一块虚拟网卡（**TUN 模式**），要么在 Shell 里手动喂代理变量（**环境变量**）。这两种路线没有绝对的谁淘汰谁，得看你的电脑权限和日常习惯。

| 对比维度 | Clash Verge Rev TUN 模式 | 终端环境变量（HTTP_PROXY / HTTPS_PROXY） |
|---|---|---|
| 接管范围 | 整机全流量（CLI、IDE、Docker、游戏、系统更新通吃） | 仅对当前终端窗口里“愿意读取环境变量”的程序生效 |
| 对 Node.js / Go / Rust 工具友好度 | 极高，零配置直接生效 | 中等，Node.js 原生 `fetch` 经常需要额外开关 |
| 系统权限要求 | 需要管理员权限安装服务模式（Service Mode） | 普通用户权限就能配，公司受限电脑也能用 |
| 潜在副作用 | 可能与公司内网 VPN、部分虚拟网卡冲突 | 容易漏配 `NO_PROXY` 导致本地服务和 OAuth 回调挂掉 |
| 推荐人群 | 个人主力开发机、多语言多工具混用的重度开发者 | 公司锁死管理员权限、或只想让个别终端临时走代理的人 |

### 方案 A：开 Clash Verge Rev 的 TUN 模式（80% 开发者的省心首选）

如果这台电脑是你自己说了算，我强烈建议别跟环境变量死磕，直接在 Clash Verge Rev 里把 **TUN 模式**开起来。关于客户端的基础安装和服务模式启用步骤，本站之前写过完整的 [Clash Verge Rev 详细配置指南](/clients/clash-verge-rev/)，这里重点提醒开发者容易踩的三个细节：

1. **Windows 必须先装 Service Mode（服务模式）**：没装服务模式直接拨 TUN 开关，要么弹报错，要么看似亮了绿灯实则虚拟网卡根本没接管路由。装完服务模式后重启一次客户端，再开 TUN。
2. **开 TUN 时，顺手把系统代理关掉也可以，留着也行，但别和公司 VPN 叠罗汉**：不少开发者白天要连公司的 WireGuard 或 OpenConnect 内网 VPN，这时候两个虚拟网卡抢路由表，结果就是内网代码库拉不下来、外网 AI 也连不上。如果必须同时开公司 VPN，建议白天用方案 B 的环境变量，下班回到私人环境再开 TUN。
3. **DNS 别裸奔**：TUN 模式极度依赖 Mihomo 内核内置的 `fake-ip` 或 `redir-host` DNS 接管。如果你开了 TUN 却发现终端一直解析超时，八成是本地 DNS 冲突了，可以顺手对照 [DNS 泄漏与解析故障排查笔记](/troubleshooting/dns-issues-guide/) 检查一遍配置文件里的 `dns` 字段。如果整机开了代理反而彻底断网，先看 [Clash 连不上网排查清单](/troubleshooting/clash-cannot-connect/) 排掉端口和残留代理问题。

### 方案 B：Shell 环境变量（受限环境或精细控流必备）

如果你的公司电脑不让装虚拟网卡驱动，或者你只想在特定项目窗口里临时让 `claude`、`gemini` 走代理，那就老老实实用环境变量。

先确认你的 Clash 混合端口是多少——Clash Verge Rev 默认一般是 `7897`（老版 Clash 常见 `7890`，具体去客户端“设置 -> 代理端口”看一眼，别照抄填错端口）。

**macOS / Linux（Zsh 或 Bash）**，建议直接在 `~/.zshrc` 或 `~/.bashrc` 里写一对开关函数，用的时候敲 `proxy_on`，不用了敲 `proxy_off`，干净利落：

```bash
# 写入 ~/.zshrc 或 ~/.bashrc
proxy_on() {
  export HTTP_PROXY="http://127.0.0.1:7897"
  export HTTPS_PROXY="http://127.0.0.1:7897"
  export ALL_PROXY="socks5://127.0.0.1:7897"
  export http_proxy="$HTTP_PROXY"
  export https_proxy="$HTTPS_PROXY"
  export all_proxy="$ALL_PROXY"
  # 极其关键：放行本机和内网段，避免 OAuth 回调和本地开发服务炸掉
  export NO_PROXY="localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,.local"
  export no_proxy="$NO_PROXY"
  # 让较新版本 Node.js 原生 fetch 主动读取上述环境变量
  export NODE_USE_ENV_PROXY=1
  echo "终端代理已开启 -> 127.0.0.1:7897"
}

proxy_off() {
  unset HTTP_PROXY HTTPS_PROXY ALL_PROXY http_proxy https_proxy all_proxy NO_PROXY no_proxy NODE_USE_ENV_PROXY
  echo "终端代理已关闭"
}
```

**Windows PowerShell** 同样可以写进 `$PROFILE`（在 PowerShell 里输入 `notepad $PROFILE` 打开即可）：

```powershell
function proxy_on {
  $env:HTTP_PROXY = "http://127.0.0.1:7897"
  $env:HTTPS_PROXY = "http://127.0.0.1:7897"
  $env:ALL_PROXY = "socks5://127.0.0.1:7897"
  $env:NO_PROXY = "localhost,127.0.0.1,::1,10.0.0.0/8,192.168.0.0/16"
  $env:NODE_USE_ENV_PROXY = "1"
  Write-Host "PowerShell 代理已开启 -> 127.0.0.1:7897" -ForegroundColor Green
}

function proxy_off {
  Remove-Item Env:HTTP_PROXY, Env:HTTPS_PROXY, Env:ALL_PROXY, Env:NO_PROXY, Env:NODE_USE_ENV_PROXY -ErrorAction SilentlyContinue
  Write-Host "PowerShell 代理已关闭" -ForegroundColor Yellow
}
```

> **血泪提醒：千万别省掉 `NO_PROXY`！**
> 很多人照着网上的老教程只配了 `HTTP_PROXY` 和 `HTTPS_PROXY`，结果跑 `claude` 或 `gemini` 初次登录时，浏览器明明弹出来点了“Authorize”，页面却跳出一个莫名其妙的 502 错误，或者终端死活收不到登录成功信号。原因非常简单：CLI 工具会在你本机临时监听一个类似 `http://127.0.0.1:54321/callback` 的地址等浏览器把 Token 传回来；你不配 `NO_PROXY`，这个本机回环请求就会被错送进代理链路，绕去香港或日本节点找 `127.0.0.1`，那当然找不着北。另外，前端起 `localhost:3000` 调本地后端接口如果莫名超时，也是同一个病根。

还有个小细节：大小写变量（`HTTP_PROXY` 和 `http_proxy`）在 Linux/macOS 上最好成对写上。有的老牌 C/Go 工具只认小写，有的新工具只认大写，全写上能省去一半排查时间。

---

## 三、Cursor 专属调优：治好转圈、断流与模型报错

哪怕整机网络看着没问题，Cursor 也经常自己闹脾气：代码补全写两个字卡十秒、Agent 改文件改到一半红字报错 `We're having trouble connecting to the model provider`，甚至连登录账号都转圈。

遇到 Cursor 的毛病，按下面三步顺着查，基本都能当场见效。

### 1. 第一刀：先关掉 HTTP/2

这是 Cursor 社区公认的“第一神药”。Cursor 的流式输出和代码索引同步默认走 HTTP/2 甚至 gRPC 风格的长连接。HTTP/2 在直连低抖动网络里很省资源，但在跨境代理链路里有个致命弱点——**所有请求复用同一条 TCP 连接，一旦晚高峰链路出现轻微丢包，整条连接就会触发队头阻塞（Head-of-Line Blocking），或者被中转服务器当成异常空闲长连接直接掐断**。表现到界面上，就是聊天框死卡不动，或者隔几分钟蹦一次 `Connection failed`。

解决方法非常干脆：
1. 在 Cursor 里按 `Ctrl + ,`（macOS 为 `Cmd + ,`）打开设置；
2. 顶部搜索框输入 `http2`；
3. 找到 **Cursor > General: Disable Http2**，把它勾选上。

如果你习惯直接改 `settings.json`，把下面这一行加进去，保存后**彻底重启一次 Cursor**（别只关窗口，托盘和后台进程也清干净）：

```json
{
  "cursor.general.disableHttp2": true
}
```

退回 HTTP/1.1 之后，每次请求各自建立独立短连接，哪怕偶尔丢一个包，重连速度也比 HTTP/2 死等恢复快得多。我自己实测下来，晚高峰 9 点到 11 点用 Cursor Agent 重构大项目，关掉 HTTP/2 后的断流率直接掉了一大截。

### 2. 第二刀：没开 TUN 时，手动核对 VS Code 底层代理项

Cursor 基于 VS Code 魔改，如果你电脑上没开 TUN 模式，只靠系统代理，偶尔会出现 Cursor 某个插件子进程读不到代理的情况。可以在 `settings.json` 里显式指定：

```json
{
  "http.proxy": "http://127.0.0.1:7897",
  "http.proxySupport": "on",
  "cursor.general.disableHttp2": true
}
```

注意网上有些帖子会教人把 `"http.proxyStrictSSL": false` 也一并关掉。我个人不建议无脑关这个开关——它等于放弃了 TLS 证书校验。除非你在公司强制抓包内网里实在绕不过去，否则保持默认开启，用正确配置根证书的方式解决更安全。

### 3. 第三刀：香港节点与自定义 API Key 的隐蔽雷区

有同学会疑惑：“Cursor 官方文档不是说请求经过 Cursor 自己的后端中转吗？为什么我挂着香港节点，选 Claude 模型还是经常报错，切到日本或美国节点就丝滑了？”

这里有两个现实原因：第一，Cursor 自身的边缘接入点（`api2.cursor.sh`、部分认证和遥测接口）以及 CDN 节点，对香港部分拥挤的共享机房 IP 存在限速或风控拦截；第二，很多开发者会在 Cursor 里开启自带 Key（BYOK）或者接入 Anthropic / Google / OpenAI 的直连端点，这时候流量根本不绕 Cursor 服务器，直接从你本地节点打向 `api.anthropic.com`。只要你的 Clash 规则把这些域名送去了延迟最低的香港节点，Anthropic 立刻给你甩回一个 403。

所以不管你用的是 Cursor 官方订阅还是自带 Key，**把 Cursor 相关域名和各大模型 API 域名一并划出香港节点，锁死在日本、新加坡或美国**，永远是最稳妥的底线。

---

## 四、Claude Code、Gemini CLI 与 Node.js 生态的四大隐藏坑

如果说 Cursor 的坑主要集中在 HTTP/2 和界面代理设置，那纯终端里的 **Claude Code（`@anthropic-ai/claude-code`）** 和 **Gemini CLI（`@google/gemini-cli`）** 则是另一套江湖。它们俩都是标准的 Node.js 命令行应用，踩起坑来极具迷惑性。

### 坑 1：明明 `curl` 秒通，Node.js 原生 `fetch` 却死活报 `fetch failed`

这是我见过最多程序员怀疑人生的场景：

在终端里跑完 `proxy_on`，随手敲一句 `curl -I https://api.anthropic.com`，不到 300 毫秒就返回了 HTTP 状态码，证明代理和节点全都是通的。结果紧接着敲一句 `claude` 或者 `gemini`，等了半分钟给你报错 `TypeError: fetch failed` 或 `Connection error`。

罪魁祸首是 **Node.js 内置的 HTTP 客户端 `undici`**。跟 Python 的 `requests` 或命令行 `curl` 不一样，Node.js 的原生 `fetch` 为了性能与安全考量，**长期以来默认根本不读取 `HTTP_PROXY` 和 `HTTPS_PROXY` 环境变量**！你导了一堆变量，Node 进程看都不看一眼，照样往墙上直撞。

破局只有两个靠谱办法：
- **治本办法**：直接开 Clash Verge Rev 的 **TUN 模式**。流量在网卡层就被劫持进代理内核了，Node.js 以为自己在直连，实际上已经被稳稳送去了日本或美国节点。
- **纯环境变量办法**：把本机 Node.js 升级到支持代理开关的新版本（Node 22.21+ / Node 24+ 等内置 `NODE_USE_ENV_PROXY` 支持的版本），并在终端里显式导出：
  ```bash
  export NODE_USE_ENV_PROXY=1
  ```
  如果受限于项目只能停在老版本 Node 18/20，且又不能开 TUN，那就只能通过 `proxychains`（macOS/Linux）或者把 CLI 装在独立的高版本 Node（用 `nvm` / `fnm` 管理）环境里运行。

### 坑 2：Gemini CLI 的双域名校验与账号地区锁

折腾 Gemini CLI 时，很多人只记得把 `generativelanguage.googleapis.com` 放进 AI 代理组，结果登录完一发指令照样超时或者报 `User location is not supported`。

扒一下 Clash 的实时连接日志（Connections 面板）你就会发现，Gemini CLI 在使用 Google 账号 OAuth 免费/订阅额度登录时，核心推理请求打向的往往不是常规 API 域名，而是 **`cloudcode-pa.googleapis.com`**（以及偶尔涉及的 `oauth2.googleapis.com`、`accounts.google.com`）。只要你的机场自带规则里把 `googleapis.com` 泛匹配给了“默认香港自动测速组”，Gemini CLI 就会在门外直接撞上地区限制。

另外还有个和网络无关、但极容易背黑锅的因素：**Google 账号本身的历史归属地**。如果你这个 Google 账号早年被系统关联到了香港或其他未开放地区，哪怕你现在挂着纯净的美国原生节点，依然可能被拒。遇到这种情况，先换一个美区或日区小号测一下就能立刻定位；关于四大 AI 平台的账号风控和地区规则细节，也可以翻看本站的 [ChatGPT、Claude 与 Gemini 网络连接与保号指南](/ai-streaming/ai-tools-network-guide/)。

### 坑 3：Windows + WSL2 里的 CLI 连不上宿主机 Clash

不少 Windows 开发者习惯把代码放在 WSL2（Ubuntu）里，在 WSL 终端里跑 Claude Code 和 Gemini CLI。早两年想让 WSL2 走宿主机的 Clash，流程简直反人类：先要查 `/etc/resolv.conf` 里的动态宿主 IP，再去 Clash 里打开“允许局域网连接（Allow LAN）”，然后还要去 Windows Defender 防火墙里手动放行 `vEthernet (WSL)` 网卡的 7897 端口，哪天重启一下电脑 IP 变了还得重来。

现在真没必要再这么折腾了。只要你的系统是 **Windows 11 22H2 及以上版本**，WSL 已经原生支持 **镜像网络模式（Mirrored Networking）**。

在 Windows 资源管理器地址栏输入 `%UserProfile%`，找到（或新建）一个叫 `.wslconfig` 的文件，写入下面几行：

```ini
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```

保存后，打开 PowerShell 执行：

```powershell
wsl --shutdown
```

等十秒钟重新打开 Ubuntu 终端。开启 `networkingMode=mirrored` 之后，WSL2 和 Windows 宿主机共享同一套网络接口和回环地址：
- 如果宿主机开了 **Clash TUN 模式**，WSL2 里的 `claude`、`gemini`、`git` 会直接无感走代理，连环境变量都不用配；
- 如果宿主机只开了 **系统代理**，因为加了 `autoProxy=true`，WSL2 会自动把宿主机的 `127.0.0.1:7897` 同步成 WSL 内部的代理变量，彻底告别防火墙拦截和动态 IP 漂移。

### 坑 4：公司内网 TLS 审计导致的证书报错

在金融、大厂或政企研发环境里，电脑经常装了统一的安全网关客户端，所有出站 HTTPS 流量都会被公司网关解密重签一次证书。浏览器通常已经预装了公司根证书所以没事，但 Node.js 自带一套硬编码的 CA 证书库，遇到公司重签的证书直接翻脸，抛出 `UNABLE_TO_VERIFY_LEAF_SIGNATURE` 或 `SELF_SIGNED_CERT_IN_CHAIN`。

千万别图省事在 `.zshrc` 里长期挂着 `NODE_TLS_REJECT_UNAUTHORIZED=0`，那等于让所有 Node 工具对中间人攻击彻底裸奔。正确做法是找运维拿到（或从系统证书管理器里导出）公司根证书的 `.pem` 文件，存到本地比如 `~/.certs/corp-root-ca.pem`，然后只加一行环境变量：

```bash
export NODE_EXTRA_CA_CERTS="$HOME/.certs/corp-root-ca.pem"
```

这样既保住了 HTTPS 校验安全性，又能让 Claude Code、Gemini CLI 和 npm 乖乖通过内网网关。

---

## 五、Clash Verge Rev / Mihomo 专属 AI 编程分流 YAML 覆写模板

把本地链路打通只是上半场，下半场决定了你的**账号安不安全、晚高峰写代码稳不稳**。

我见过最可惜的翻车案例，是朋友花了 100 美元订了 Claude Max 套餐跑 Claude Code，结果 Clash 里偷懒直接把 AI 组设成了机场自带的 `url-test`（自动选择最低延迟）。晚高峰八九点，节点延迟隔五分钟波动一次，Mihomo 就忠实地帮他在日本、新加坡、美国三个出口之间来回横跳。结果不到两天，Anthropic 后台风控直接判定账号共享或异常盗刷，一封邮件把账号封得死死的。

哪怕不算封号风险，**`url-test` 在 AI 编程场景下也是大忌**——Claude Code 或 Cursor Agent 正在执行一段长达两分钟的多文件重构，中途 Mihomo 悄悄把节点从日本切去新加坡，当前 TCP 长连接瞬间断开，你的 Agent 上下文直接腰斩，还得重新花 Token 返工。

所以 AI 编程分流必须遵守两条铁律：
1. **策略组类型必须用 `select`（手动选择）**，选定一个日本、新加坡或美国稳节点后长期固定，非故障不切换；
2. **把所有编程 IDE 和 CLI 涉及的 API 域名精准打包进这个独立策略组**，与日常看视频、刷网页的自动测速组彻底隔离。

在 Clash Verge Rev 里，你不需要每次更新订阅都手动改大文件，直接利用内置的 **全局扩展覆写配置（Merge / Script）** 就能把规则稳稳插在最前面。如果你还不熟悉 YAML 的缩进和匹配顺序，可以先花三分钟扫一眼 [Clash YAML 配置文件基础入门](/subscription/yaml-basics/) 和 [代理模式与分流规则核心逻辑](/clash/proxy-modes-and-rules/)。

下面是一份精简实战版的 **Mihomo 规则片段**（适用于 Clash Verge Rev 的“覆写 -> 编辑规则”或合并配置，请将节点名称替换为你自己订阅里的实际节点名，或通过正则筛选非香港节点）：

```yaml
# 1. 定义专属 AI 编程手动策略组（严禁使用 url-test 自动切换）
proxy-groups:
  - name: "AI-Coding"
    type: select
    # 如果使用覆写脚本，建议通过正则只筛选日/新/美节点，彻底排除香港
    proxies:
      - "日本 01"
      - "新加坡 01"
      - "美国 01"

# 2. 核心 AI 编程与 CLI 域名置顶规则（prepend-rules）
rules:
  # Anthropic / Claude Code
  - DOMAIN-SUFFIX,anthropic.com,AI-Coding
  - DOMAIN-SUFFIX,claude.ai,AI-Coding
  - DOMAIN-SUFFIX,claude.com,AI-Coding
  # Cursor IDE
  - DOMAIN-SUFFIX,cursor.sh,AI-Coding
  - DOMAIN-SUFFIX,cursor.com,AI-Coding
  - DOMAIN,api2.cursor.sh,AI-Coding
  # Google Gemini CLI / AI Studio / Vertex
  - DOMAIN,generativelanguage.googleapis.com,AI-Coding
  - DOMAIN,cloudcode-pa.googleapis.com,AI-Coding
  - DOMAIN-SUFFIX,ai.google.dev,AI-Coding
  - DOMAIN-SUFFIX,makersuite.google.com,AI-Coding
  # OpenAI / Codex CLI
  - DOMAIN-SUFFIX,openai.com,AI-Coding
  - DOMAIN-SUFFIX,chatgpt.com,AI-Coding
  - DOMAIN-SUFFIX,oaistatic.com,AI-Coding
  - DOMAIN-SUFFIX,oaiusercontent.com,AI-Coding
  # GitHub Copilot
  - DOMAIN-SUFFIX,githubcopilot.com,AI-Coding
  - DOMAIN,copilot-proxy.githubusercontent.com,AI-Coding
  - DOMAIN,api.individual.githubcopilot.com,AI-Coding
```

配置保存生效后，千万别凭感觉猜它有没有生效，打开终端用下面三行命令，一分钟内就能验明正身：

```bash
# 1. 检查当前终端真实出口 IP 和归属地（确认不是中国大陆也不是香港）
curl -s https://ipinfo.io/json

# 2. 测试 Anthropic API 连通性与 TLS 握手耗时
curl -I -w "\nDNS: %{time_namelookup}s | TLS: %{time_appconnect}s | Total: %{time_total}s\n" https://api.anthropic.com

# 3. 测试 Gemini CLI 核心接口是否直达目标节点
curl -I https://cloudcode-pa.googleapis.com
```

看输出时记住两个判断标准：
- `ipinfo.io` 返回的 `country` 必须是 `JP`、`SG`、`US` 等支持地区，绝不能是 `HK` 或 `CN`；
- 第二条命令只要能很快返回 HTTP 状态码（比如 `404` 或 `401` 都算完全正常，说明 TLS 握手成功且服务器收到了请求，只是没带 API Key），并且 `TLS` 耗时在 `0.2s–0.8s` 以内，就代表通道已经彻底打通；同时去 Clash Verge Rev 的“连接”面板搜一下 `anthropic` 或 `googleapis`，亲眼确认命中的规则是 `AI-Coding`、走的节点是你锁死的那个非香港节点，才算大功告成。

---

## 六、AI 编程流量账单实算：别为大流量交智商税，节点稳才是硬道理

很多刚入坑 AI 编程的开发者问我：“我每天开着 Cursor 写八小时代码，还要跑 Claude Code 重构项目，是不是得买个月付五六十、带 500G 流量的大包才够用？”

这其实是个特别典型的直觉误区。我们拿真实开发流量拆一拆就明白了：

- **Cursor Tab 补全与 Chat/Composer**：每次请求发出去的是一段代码上下文（几 KB 到几十 KB），返回的是几百到几千个纯文本 Token，哪怕你一天疯狂对话两百轮、跑几十次 Agent 工具调用，单日流量也就 **200MB 到 500MB** 左右；
- **Claude Code / Gemini CLI**：终端里全是纯文本流式输出，外加偶尔拉取几份技术文档，重度使用一整天，流量消耗通常在 **300MB–800MB** 之间；
- **真正吃流量的大户其实不是 AI**：而是你顺手刷的 4K YouTube 技术分享、后台拉取的几个 GB 级 Docker 镜像、或者从 Hugging Face 拖模型权重。

按每个月 22 个工作日算下来，**纯 AI 编程场景一个月的真实流量需求也就 10GB 到 30GB**。哪怕把平时查 Google、逛 GitHub、偶尔看几集技术视频全算进去，绝大多数程序员一个月 **50GB 到 100GB** 就绰绰有余。

所以给开发机挑机场，核心指标根本不是“谁家给的流量最大”，而是下面三点：
1. **日本、新加坡、美国这三类非香港节点有没有充足备选**，晚高峰 9 点写代码时会不会剧烈丢包；
2. **单节点能不能长期稳定在线**，不用你隔三差五重新切 IP 去触碰 Claude 的风控红线；
3. **月付门槛和每百 G 折算成本合不合理**，能不能低成本配出一套“主力 + 备用”的双保险。

结合本站长期追踪整理的 [2026 机场推荐榜单](/recommend/) 与 [套餐横向对比页](/compare/)，这里按开发者的不同使用习惯，把当前 6 个主流方案摊开算笔实在账：

| 排名 | 品牌 | 折前入门档 | 月流量 | 折合每 100G 成本 | 优惠码 | 更适合哪类 AI 编程开发者 |
|---|---|---|---|---|---|---|
| #1 | [光年梯](/brands/guangnianti/) | 18 元/月 | 120G | 15.0 元 | `GNT80` | 主力全职开发，写代码 + 查资料 + 偶尔看高清视频一步到位 |
| #2 | [极连云](/brands/jilianyun/) | 18 元/月 | 100G | 18.0 元 | `JLY888` | 18 元档稳健主力，或与光年梯错峰搭配作为主力备线 |
| #3 | [快狸](/brands/kuaili/) | 15 元/月 | 50G | 30.0 元 | `kl888` | 轻度 AI 编程用户，或低门槛备用线（纯写代码 50G 够用） |
| #4 | [速界](/brands/sujie/) | 15 元/月 | 50G | 30.0 元 | `sujie888` | 同样主打 15 元轻量入门，适合作为第二备用节点池 |
| #5 | [边缘节点](/brands/bianyuan/) | 25 元/月 | 100G | 25.0 元 | `xk808` | 预算略宽裕、偏爱独立地区备线的进阶折腾玩家 |
| #6 | [可信云](/brands/kexinyun/) | 15 元/月 | 60G | 25.0 元 | `kxy80` | 15 元档多 10G 缓冲，月底多拉几个 GitHub 仓库或镜像更从容 |

说点掏心窝的选型建议：

如果你是每天靠 Cursor、Claude Code 吃饭的全职开发者，与其花 15 元买个 50G 的小包月底提心吊胆（万一哪天忘了关代理拉了两个 10G 的 Docker 镜像直接见底），不如直接多加 3 块钱上 **18 元档**：[光年梯](/brands/guangnianti/)（折前 18 元 120G，优惠码 `GNT80`）把流量直接翻倍还多，或者选同档位的 [极连云](/brands/jilianyun/)（折前 18 元 100G，优惠码 `JLY888`），日常把 AI 编程分流组单独锁在一个低抖动的日本或新加坡节点上，剩下的流量用来拉依赖、刷技术视频也完全不心疼。

反过来，如果你平时只敲代码几乎不看海外流媒体，或者手头已经有了一家主力机场、就怕项目上线前夜主力突然抽风导致 Claude Code 断联，那在 **15 元档**里挑一个 [可信云](/brands/kexinyun/)（15 元 60G，优惠码 `kxy80`）、[快狸](/brands/kuaili/)（15 元 50G，优惠码 `kl888`）或者 [速界](/brands/sujie/)（15 元 50G，优惠码 `sujie888`）当冷备，性价比极高。要是预算稍微宽裕、想多一条不同路由体系的备选线，也可以去看看 25 元 100G 档位的 [边缘节点](/brands/bianyuan/)（优惠码 `xk808`）。

无论选哪一家，**第一单强烈建议先买月付实测一周**——重点挑晚上 8 点半到 11 点之间，连续跑几次 Cursor Agent 长对话和 Claude Code 多文件检索，看看延迟抖不抖、会不会无故断流，确认跟你本地的电信/联通/移动宽带八字合得来，再考虑续费。

---

## 七、写代码前 5 分钟自查清单

以后只要再碰到 Cursor 转圈、Claude Code 报错或者 Gemini CLI 卡死，不用到处翻零散帖子，直接按这 6 条从上往下过一遍，95% 的网络锅都能当场抓出来：

1. **查流量进没进代理**：开了 Clash Verge Rev TUN 模式吗？没开 TUN 的话，当前终端里 `HTTP_PROXY`、`HTTPS_PROXY` 端口写对了吗（确认是 `7897` 还是 `7890`）？
2. **查 Node.js 有没有偷懒**：纯环境变量模式下，有没有加上 `NODE_USE_ENV_PROXY=1`？老版本 Node 建议直接开 TUN 兜底。
3. **查本地回调有没有被误伤**：`NO_PROXY` 里包没包含 `localhost,127.0.0.1,::1`？登录卡住十有八九栽在这里。
4. **查出口是不是掉进了香港**：终端跑一句 `curl -s https://ipinfo.io/json`，确认返回的是 `JP`/`SG`/`US`，而不是 `HK`。
5. **查策略组是不是开了自动切换**：把 `AI-Coding` 策略组从 `url-test` 改成 `select` 手动锁定，别让节点在写代码时自己乱跳。
6. **查 Cursor 的 HTTP/2 开关**：间歇性断流、补全转圈时，勾选 `cursor.general.disableHttp2` 并彻底重启 Cursor。

把这套网络底座搭稳之后，Cursor、Claude Code 和 Gemini CLI 才能真正变成你手边顺手的生产力工具，而不是每天早上浪费半小时排障的祖宗。如果你在配置过程中还遇到奇葩的本地 DNS 冲突或客户端异常，可以继续翻阅站内的 [DNS 解析问题指南](/troubleshooting/dns-issues-guide/) 与 [AI 工具网络避坑总览](/ai-streaming/ai-tools-network-guide/)。
