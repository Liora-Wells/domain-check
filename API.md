# API 接口

## BASE_URL

```
https://your-domain-check.workers.dev
```

## 通用错误响应

| 状态码 | 含义 |
|--------|------|
| `302` | 未通过认证，重定向到 `/login` |
| `401` | 令牌校验失败（仅当配置了 `CRON_TOKEN` 时用于 `/cron`） |
| `429` | 触发限流或登录失败锁定；响应头 `Retry-After` 给出需要等待的秒数 |

> 登录连续失败会按 IP 锁定（默认 5 次 / 15 分钟），详见 README「防暴力破解与限流」。

## GET /api/config —— 获取项目全局配置

> 站点名称、图标、背景图与页脚链接若已在面板「站点设置」中保存，将优先返回 KV 中的值，其次才是环境变量默认值。该接口返回 `Cache-Control: no-store`，修改后刷新即生效。

- 请求示例（无需鉴权）

```bash
curl -X GET https://your-domain-check.workers.dev/api/config
```

- 返回示例

```json
{
  "siteName": "域名到期监控",
  "siteIcon": "https://pan.811520.xyz/icon/domain-check.png",
  "bgimgURL": "https://pan.811520.xyz/icon/bg_light.webp",
  "githubURL": "https://github.com/yutian81/domain-check",
  "blogURL": "https://blog.811520.xyz/post/2025/04/domain-autocheck/",
  "blogName": "QingYun Blog",
  "days": 30
}
```

## GET /api/settings —— 获取站点设置

- 请求示例（需要鉴权）

```bash
curl -X GET https://your-domain-check.workers.dev/api/settings \
     -H "Cookie: auth=<PASSWORD>"
```

- 返回示例

```json
{
  "siteName": "域名到期监控",
  "siteIcon": "https://pan.811520.xyz/icon/domain-check.png",
  "bgimgURL": "https://pan.811520.xyz/icon/bg_light.webp",
  "githubURL": "https://github.com/yutian81/domain-check",
  "blogURL": "https://blog.notett.com",
  "blogName": "QingYun Blog"
}
```

## PUT /api/settings —— 保存站点设置

- 请求示例（需要鉴权，请求体为 JSON）

```bash
curl -X PUT https://your-domain-check.workers.dev/api/settings \
     -H "Cookie: auth=<PASSWORD>" \
     -H "Content-Type: application/json" \
     -d '{
       "siteName": "我的域名面板",
       "siteIcon": "https://example.com/icon.png",
       "bgimgURL": "https://example.com/bg.webp",
       "githubURL": "https://github.com/example",
       "blogURL": "https://blog.example.com",
       "blogName": "Example Blog"
     }'
```

- 字段约束：6 个字段均必填；`siteName`、`blogName` 最长 40 个字符；4 个链接必须是 http(s) 地址
- 成功返回保存后的设置对象；字段非法返回 `400` 与 `{ "error": "..." }`

## GET 或 POST /cron —— 手动检查域名到期情况

- 请求示例（默认无需鉴权）

```
curl -X GET https://your-domain-check.workers.dev/cron
# 或
curl -X POST https://your-domain-check.workers.dev/cron
```

> 🔐 **可选令牌保护**：若配置了环境变量 `CRON_TOKEN`，则调用时必须携带令牌，否则返回 `401`。
>
> ```bash
> curl -X GET "https://your-domain-check.workers.dev/cron?token=<CRON_TOKEN>"
> # 或使用请求头
> curl -X GET https://your-domain-check.workers.dev/cron -H "X-Cron-Token: <CRON_TOKEN>"
> ```
>
> 未配置 `CRON_TOKEN` 时保持免鉴权行为（即上面的默认用法）。
> 定时任务（Cloudflare Cron Triggers）不经过 HTTP，不受此项影响。

- 补发参数：`?force=1` 会忽略「今天已提醒」的去重标记，强制重新推送本轮命中的域名。

```bash
curl -X GET "https://your-domain-check.workers.dev/cron?force=1&token=<CRON_TOKEN>"
```

- 返回示例

```json
{
  "success": true,
  "message": "2 个域名即将到期，已推送 2 条",
  "expiringCount": 2,
  "notifiedCount": 2,
  "domains": [
    {
      "domain": "example1.com",
      "expirationDate": "2025-01-01",
      "daysRemaining": 15,
      "notified": true,
      // ... 其他域名信息；未推送时 notified 为 false，reason 说明原因
    },
    // ...
  ]
}
```

## GET /api/domains —— 获取所有域名列表

- 请求示例（需要鉴权）

```bash
curl -X GET https://your-domain-check.workers/api/domains \
     -H "Cookie: auth=<PASSWORD>"
```

- 返回示例

```json
[
  {
    "domain": "site-a.com",
    "registrationDate": "2022-10-01",
    "expirationDate": "2025-10-01",
    "system": "Cloudflare",
    "systemURL": "https://cloudflare.com",
    "registerAccount": "admin@site-a.com",
    "groups": "主要",
    "alertDays": [180, 90, 30],
    "note": "免费续期窗口 180 天，到期前 90 天可操作"
  },
  {
    "domain": "backup-b.net",
    "registrationDate": "2023-01-15",
    "expirationDate": "2026-01-15",
    "system": "Aliyun",
    "systemURL": "https://aliyun.com",
    "registerAccount": "backup@b.net",
    "groups": "备份, 测试"
  }
]
```

## POST /api/domains —— 添加或编辑域名

- 请求示例（需要鉴权）

```bash
curl -X POST https://your-domain-check.workers.dev/api/domains \
     -H "Content-Type: application/json" \
     -H "Cookie: auth=<PASSWORD>" \
     -d '{
            "domain": "new-domain.com",
            "registrationDate": "2023-08-08",
            "expirationDate": "2026-08-08",
            "system": "GoDaddy",
            "systemURL": "https://godaddy.com",
            "registerAccount": "contact@new-domain.com",
            "groups": "新购",
            "alertDays": "180,90,30",
            "note": "免费续期窗口 180 天，到期前 90 天可操作"
          }'

> 可选字段：
>
> - `alertDays`：该域名专属提醒节点（剩余天数），支持数组或逗号分隔字符串如 `"180,90,30"`；会与全局 `ALERT_DAYS` 合并（并集）生效，留空则仅用全局
> - `note`：备注，最长 200 字符；保存后显示在域名卡片，并随 Telegram 到期通知一并发送
```

- 返回示例

```json
{
  "success": true, 
  "domain": "example.com"
}
```

## PUT /api/domains —— 批量更新域名列表（用于编辑）

- 请求示例

```bash
curl -X PUT https://your-domain-check.workers.dev/api/domains \
     -H "Content-Type: application/json" \
     -H "Cookie: auth=<PASSWORD>" \
     -d '[
            { "domain": "site-a.com", "expirationDate": "2025-10-01", "groups": "主要" },
            { "domain": "site-c-new.net", "expirationDate": "2026-08-08", "groups": "次要" }
         ]'
```


- 返回示例

```json
{
  "success": true, 
  "count": 2
}
```

## DELETE /api/domains —— 删除域名

- 请求示例：删除单个域名

```bash
curl -X DELETE https://your-domain-check.workers.dev/api/domains \
     -H "Content-Type: application/json" \
     -H "Cookie: auth=<PASSWORD>" \
     -d '{ "domain": "domain-to-delete.com" }'
```

- 返回示例：删除单个域名

```json
{
  "success": true, 
  "message": "域名 domain-to-delete.com 已删除"
}
```

- 请求示例：删除多个域名

```bash
curl -X DELETE https://your-domain-check.workers.dev/api/domains \
     -H "Content-Type: application/json" \
     -H "Cookie: auth=<PASSWORD>" \
     -d '["domain-to-delete-1.com", "domain-to-delete-2.net", "domain-to-delete-3.io"]'
```

- 返回示例：删除多个域名

```json
{
  "success": true,
  "message": "成功删除 2 个域名。",
  "deletedCount": 2
}
```

## GET /api/whois —— whois查询（仅支持一级域名）

- 请求示例（无需鉴权）

```bash
curl -X GET https://your-domain-check.workers/api/whois/<要查询的域名>
```

- 返回示例

```json
{
  "success": true,
  "data": {
    "domain": "github.com",
    "creationDate": "2007-10-09T18:20:50Z",
    "updatedDate": "2024-09-07T09:16:32Z",
    "expiryDate": "2026-10-09T18:20:50Z",
    "registrar": "MarkMonitor",
    "registrarUrl": "http://www.markmonitor.com",
    "nameServers": [
      "dns1.p08.nsone.net",
      "dns2.p08.nsone.net",
      "dns3.p08.nsone.net",
      "dns4.p08.nsone.net",
      "ns-1283.awsdns-32.org",
      "ns-1707.awsdns-21.co.uk",
      "ns-421.awsdns-52.com",
      "ns-520.awsdns-01.net"
    ]
  }
}
```
