# IndexNow 可选主动推送脚本说明

本目录提供面向 Bing / Yandex 等支持 IndexNow 协议的搜索引擎的可选 URL 推送脚本。

## 安全规范
- **切勿**将 IndexNow 密钥硬编码到脚本或提交到公开 GitHub 仓库。
- 上线前在 `public/<你的密钥>.txt` 放置与密钥同名的纯文本验证文件（文件内容仅为密钥本身），并通过环境变量 `INDEXNOW_KEY` 传入脚本。

## 使用方法（PowerShell）

```powershell
$env:INDEXNOW_KEY="your-secret-key"
# 自动读取线上 sitemap-0.xml 并提交全部规范 URL
python scripts/indexnow/submit-indexnow.py

# 或仅提交指定更新的 URL
python scripts/indexnow/submit-indexnow.py https://clashbiji.blog/guide/airport-proxy/
```

## 状态区分说明
1. **脚本执行成功**：本地网络请求完成。
2. **API 接受提交（HTTP 200/202）**：IndexNow 接口已接收 URL 通知。
3. **搜索引擎发现与抓取**：由搜索引擎调度器异步决定。
4. **正式收录与展示**：需在 Bing Webmaster Tools 中观察实际索引状态，API 接受提交不等于立即收录。
