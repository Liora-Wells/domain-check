# 域名到期监控系统

**对原有的 [worker版](https://github.com/yutianqq/domain-check-pages/tree/old-worker) 进行模块化重构，kv作为数据储存，前端界面大升级，采用现代化卡片式布局**

基于 Cloudflare Worker 和 Worker KV 构建的域名到期监控仪表盘，支持自动 WHOIS 查询、分组管理、到期提醒等功能。

- 界面预览

<img width="1894" height="879" alt="image" src="https://b2qq.24811213.xyz/2025-11/1763455544-image.webp" />

## 功能特性

- ✅ **域名管理**：支持一级和二级域名的添加、编辑、删除
- 🔍 **WHOIS 自动查询**：一级域名自动获取注册和到期信息
- 📊 **可视化仪表盘**：域名状态概览、进度条、分组展示
- 🔐 **密码保护**：简单的访问控制机制
- 💾 **KV 存储**：使用 Cloudflare Workers KV 持久化数据
- 💾 **数据备份**：支持数据的导出和导入
- 📱 **Telegram 通知**：定时检查并推送即将到期提醒
- 🎨 **响应式设计**：支持移动端和桌面端访问
- 🎛 **个性化设置**：主题、背景、字号、密度、每页条数与站点信息均可在面板内调整

## 部署平台：Cloudflare Workers

> 放弃在CF网页管理后台直接链接仓库部署的方式  
> 这种方式对于kv空间绑定和定时触发器的设置完全依赖于 wrangler.toml  
> 如果 wrangler.toml 没有进行这些配置，则项目在重新部署后会丢失这些参数，导致kv空间绑定丢失以及定时器丢失  
> 这是CF worker 链接仓库部署一直以来的bug  
> **因此，项目部署方式改为 github action，以确保相关参数配置持久化**  
> 或者你也可以手动通过上传代码的方式部署到 CF worker  

### 前置条件
- 先给把本项目点个⭐，再 Fork，[点击直达](https://github.com/yutian81/domain-check/fork)
- 在 [Cloudflare](https://dash.cloudflare.com) 创建一个 KV 空间，名称随意，例如：`DOMAIN_KV`
- 创建完KV后，KV名称右侧有一串字符，就是KV的ID值，保存下来备用

### 设置仓库 action

- 点开仓库 `settings` → `Secrets and variables` → `Actions`
- 设置如下 `secrets`:
  - **CF_API_TOKEN**: 必须，需要 worker 和 kv 权限
  - **CF_KV_ID**: 必须，创建KV得到的ID值
  - **PASSWORD**: 必须，访问项目前端网页的密码，默认为 `123123`
    > ⚠️ 不设置时会使用公开的默认密码 `123123`，任何人都能登录并增删改你的数据。部署日志会给出显著警告，请务必设置。
  - **TGID**: 可选，tg机器人ID，用于发送tg通知
  - **TGTOKEN**: 可选，tg聊天ID或频道ID，用于发送tg通知
  - **CRON_TOKEN**: 可选，为 `/cron` 手动触发接口启用令牌保护；不设置则该接口保持免鉴权
- 转到 `variables` 选项卡，设置以下变量:
  - **CF_ACCOUNT_ID**: 必须，CF的账户ID，**是ID不是邮箱账号**
  - **CF_CRONS**: 可选，用于定时检查域名到期情况以发送tg通知

### 运行 action

- 点击仓库 `actions` → `all workerflows` → `自动部署到 CF worker`
- 点击 `run workflow`
- 等待 action 运行，查看运行日志，点击输出的 `worker 管理后台` 链接

### 设置 CF worker

- 进入 CF worker管理后台，给项目绑定一个自定义域名
- 在 worker 的环境变量中，还可设置以下可选变量

| 变量名 | 说明 | 默认值/示例值 | 必填 |
|--------|------|--------|------|
| `DAYS` | 到期提醒天数 | `30` | ❌ |
| `SITENAME` | 网站名称 | `域名到期监控` | ❌ |
| `PROJECT_NAME` | 可选，通知里显示的项目名；留空则不显示项目行 | （空） | ❌ |
| `SITE_URL` | 本项目面板地址，通知里作为「打开管理面板」链接和按钮 | `https://domain.example.com` | ❌ |
| `ALERT_DAYS` | 提前提醒的天数节点，逗号分隔，只在命中节点时推送 | `30,14,7,3,1,0` | ❌ |
| `ALERT_EXPIRED_DAYS` | 过期后继续每天提醒的天数，`0` 表示关闭 | `3` | ❌ |
| `ALERT_DIGEST` | 设为 `true` 时多个域名合并为一条汇总消息 | `false` | ❌ |
| `ICON` | 网站图标 | `https://example.com/icon.png` | ❌ |
| `BGIMG` | 背景图片 | `https://example.com/bg.png` | ❌ |
| `GITHUB_URL` | GitHub 链接 | `https://github.com/yutian81/domain-check` | ❌ |
| `BLOG_URL` | 博客链接 | `https://blog.notett.com` | ❌ |
| `BLOG_NAME` | 博客名称 | `QingYun Blog` | ❌ |

### 到期通知

通知模板会带上 `SITE_URL` 生成的管理面板链接与按钮；`PROJECT_NAME` 是可选的，配置后额外显示一行项目名，适合同一个 Telegram 里管理多个部署。只想看面板入口时留空即可。

- 只在 `ALERT_DAYS` 命中的天数推送（默认到期前 30/14/7/3/1/0 天），不再 30 天内每次 Cron 都刷屏。
- 同一域名同一天最多推送一次（KV 去重），Cron 每天跑两次也不会重复。
- 默认每个域名一条消息；域名多时设置 `ALERT_DIGEST=true` 合并为一条汇总。
- 过期后按 `ALERT_EXPIRED_DAYS` 继续提醒，避免过期当天之后静默。
- 消息里的域名、账号、分组都会做 HTML 转义；注册商地址非法时降级为纯文本，避免 Telegram 拒收。
- 需要补发时调用 `/cron?force=1`（配置了 `CRON_TOKEN` 时再加 `&token=xxx`）。

#### 按域名单独设置提醒节点与备注

不同注册商的免费续期窗口不同（有的 180 天、有的 90 天），只靠全局 `ALERT_DAYS` 可能错过最佳续期时机。每个域名都可以在添加/编辑表单里单独设置：

- **提醒节点**：该域名专属的剩余天数，逗号分隔（如 `180,90,30`）；填写的节点会与全局 `ALERT_DAYS` **合并（并集）**生效——例如只填 `180,90`，全局默认的 30/14/7/3/1/0 仍会照常提醒。命中节点当天由 Cron 推送一次，同样受「同一域名同一天最多一次」去重限制。
- **备注**：最长 200 字符，显示在域名卡片上，并随 Telegram 通知一并发送，适合记录「到期前多少天可免费续期」这类信息。

也可以通过 `POST /api/domains` 直接传 `alertDays`（数组或逗号字符串）与 `note` 字段，详见 `API.md`。

### 界面个性化设置

登录后点击右上角「⚙️ 设置」按钮，设置分为四个标签页：

- **外观**：浅色/深色主题、主题色、字号、卡片密度、卡片透明度、毛玻璃开关、自定义 CSS
- **背景**：站点默认图 / 纯色 / 自定义图片三种模式，附带纯色色板与背景遮罩强度
- **列表**：每页条数、默认排序、默认分组、前端临期高亮天数、概览卡与永久域名显隐
- **站点**：站点名称、图标、背景图、GitHub、博客链接与名称

前三个标签页是个人显示偏好，保存在浏览器 `localStorage`（键 `dc_prefs_v1`），换设备或换浏览器不会跟随；「站点」标签页写入 KV（键 `SITE_SETTINGS`），对所有访客生效，并覆盖 `SITENAME` / `ICON` / `BGIMG` / `GITHUB_URL` / `BLOG_URL` / `BLOG_NAME` 环境变量。偏好脚本放在 `<head>` 中先于样式执行，避免背景先闪默认图再跳变。

设置面板底部的「恢复默认」会清空本地偏好并刷新页面；站点设置需要在该标签页改回原值再保存。

### 防暴力破解与限流

项目内置两层防护，建议都开启。

#### 第一层：Cloudflare WAF 速率限制（推荐，免费版可用）

在请求到达 Worker 之前就在边缘拦掉，不消耗 Worker 配额。免费版可配 1 条规则，
因此把几个关键入口合并进同一条。

1. Cloudflare 控制台 → 选择你的域名 → **Security（安全性）→ WAF → Rate limiting rules**
2. 点击 **Create rule**，按下表填写：

| 字段 | 填写内容 |
|------|----------|
| Rule name | `登录与高开销接口限流` |
| If incoming requests match | Custom filter expression |
| 表达式 | `(http.request.uri.path eq "/login") or (starts_with(http.request.uri.path, "/api/whois/")) or (http.request.uri.path eq "/cron")` |
| When rate exceeds | `10` requests per `1` minute |
| Counting characteristics | `IP Address` |
| Then take action | `Block`，Duration `10` minutes |

> 如果被刷的只是首页，可以把表达式换成 `http.request.uri.path eq "/"`。

#### 第二层：Worker 内置（默认已开启，无需配置）

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `LOGIN_MAX_ATTEMPTS` | 连续密码错误多少次后锁定该 IP | `5` |
| `LOGIN_LOCK_SECONDS` | 锁定时长（秒） | `900`（15 分钟） |
| `WHOIS_RATE_LIMIT` | 每个窗口内 `/api/whois/*` 允许次数 | `20` |
| `CRON_RATE_LIMIT` | 每个窗口内 `/cron` 允许次数 | `10` |
| `RATE_LIMIT_WINDOW` | 限流窗口长度（秒） | `60` |

行为说明：

- 密码连续错误达阈值后，该 IP 被锁定并返回 `429`（带 `Retry-After` 头）；
  锁定期内即使密码正确也会被拒绝。
- **携带错误 `auth` Cookie 访问同样计入失败**（阈值放宽 3 倍，默认 15 次）。
  否则攻击者可以用 `Cookie: auth=<猜测值>` 完全绕开登录锁定。
- 匿名访问（不带 Cookie）不计入失败，正常访客不会被误锁。
- 登录成功后自动清空该 IP 的失败记录。

> ⚠️ **能力边界**：这一层基于 Workers KV，KV 是最终一致的，且同一个 key 每秒只允许
> 1 次写入。它能挡住常规的密码爆破与低频滥用，但**挡不住高速洪水攻击**——
> 那种情况请依赖上面的 WAF 规则。

## 本项目 API 接口

https://github.com/yutian81/domain-check/blob/main/API.md

---

## 感谢 YXVM 与 ZMTO 赞助免费服务器

<a href="https://yxvm.com/aff.php?aff=891">
  <img src="https://github.com/user-attachments/assets/33ad6d6e-e159-4840-b6a3-f1ea3faa9df9" width="48%">
</a>
<a href="https://console.zmto.com/?affid=1598">
  <img src="https://github.com/user-attachments/assets/02a0d439-0283-43fe-a028-1212412b324e" width="48%">
</a>
 
## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## ⭐ Star 星星走起
[![Star History Chart](https://api.star-history.com/svg?repos=yutian81/domain-check&type=date&legend=top-left)](https://www.star-history.com/#yutian81/domain-check&type=date&legend=top-left)
