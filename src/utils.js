// src/utils.js

// 从环境变量读取配置
export function getConfig(env) {
    return {
        siteName: env.SITENAME || "域名到期监控",
        siteIcon: env.ICON || 'https://pan.811520.xyz/icon/domain-check.png',
        bgimgURL: env.BGIMG || 'https://pan.811520.xyz/icon/bg_light.webp',
        githubURL: env.GITHUB_URL || 'https://github.com/yutian81/domain-check',
        blogURL: env.BLOG_URL || 'https://blog.notett.com/post/2025/11/251118-domain-check/',
        blogName: env.BLOG_NAME || 'QingYun Blog',
        password: env.PASSWORD || "123123",
        days: Number(env.DAYS || 30), // 用于前端即将到期判断
        tgid: env.TGID || env.TG_CHAT_ID,
        tgtoken: env.TGTOKEN || env.TG_BOT_TOKEN,
        // 通知增强：项目名与面板地址，用于区分同一账号下的多个部署
        // PROJECT_NAME 完全可选：留空时通知里不显示项目行，只保留管理面板入口
        projectName: String(env.PROJECT_NAME || '').trim(),
        siteUrl: normalizeUrl(env.SITE_URL),
        // 提醒节奏：只在指定剩余天数推送，避免 30 天内每条定时任务都刷屏
        alertDays: parseAlertDays(env.ALERT_DAYS),
        // 过期后仍每天提醒的天数（0 表示过期后不再提醒）
        alertExpiredDays: Math.max(0, Number(env.ALERT_EXPIRED_DAYS ?? 3) || 0),
        // 汇总模式：多个域名合并为一条消息，适合项目多、域名多的场景
        alertDigest: /^(1|true|yes|on)$/i.test(String(env.ALERT_DIGEST || '')),
        // 限流与登录锁定（详见 README「防暴力破解与限流」）
        loginMaxAttempts: Number(env.LOGIN_MAX_ATTEMPTS || 5),   // 失败几次后锁定该 IP
        loginLockSeconds: Number(env.LOGIN_LOCK_SECONDS || 900), // 锁定时长（秒），默认 15 分钟
        whoisRateLimit: Number(env.WHOIS_RATE_LIMIT || 20),      // 每窗口内 /api/whois 次数上限
        cronRateLimit: Number(env.CRON_RATE_LIMIT || 10),        // 每窗口内 /cron 次数上限
        rateLimitWindowSeconds: Number(env.RATE_LIMIT_WINDOW || 60)
    };
}

// 去掉末尾斜杠，非法地址返回空串
export function normalizeUrl(value) {
    const url = String(value || '').trim();
    if (!url) return '';
    return isValidHttpUrl(url) ? url.replace(/\/+$/, '') : '';
}

// 只允许 http(s)，避免 javascript: 之类的地址进入 TG 的链接/按钮
export function isValidHttpUrl(value) {
    try {
        const url = new URL(String(value || '').trim());
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}

// 解析 ALERT_DAYS，如 "30,14,7,3,1,0"；非法或为空时回退默认值
export function parseAlertDays(value, fallback = [30, 14, 7, 3, 1, 0]) {
    if (value === undefined || value === null || String(value).trim() === '') return fallback;
    const days = String(value)
        .split(',')
        .map(item => Number(item.trim()))
        .filter(item => Number.isInteger(item) && item >= 0);
    return days.length > 0 ? [...new Set(days)].sort((a, b) => b - a) : fallback;
}

// 单个域名的提醒节点：接受数组或逗号分隔字符串，返回去重降序的整数；空值返回 [] 表示沿用全局
export function parseDomainAlertDays(value) {
    const raw = Array.isArray(value) ? value.join(',') : value;
    if (raw === undefined || raw === null || String(raw).trim() === '') return [];
    const days = String(raw)
        .split(/[,，\s]+/)
        .map(item => Number(item.trim()))
        .filter(item => Number.isInteger(item) && item >= 0 && item <= 3650);
    return [...new Set(days)].sort((a, b) => b - a);
}

// 域名备注最大长度
export const DOMAIN_NOTE_MAX = 200;

// 格式化日期为北京时间 YYYY-MM-DD
export function formatDateToBeijing(dateStr) {
    const date = new Date(dateStr);
    const beijingTime = new Date(date.getTime() + 8 * 60 * 60 * 1000);
    return beijingTime.toISOString().split('T')[0];
}

// 当前北京时间的日期字符串 YYYY-MM-DD，避免 UTC 与北京时间跨日导致剩余天数差一天
export function beijingDateStr(date = new Date()) {
    return new Date(date.getTime() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// 把各种日期值统一成 YYYY-MM-DD，无法解析时返回 null
export function parseDateOnly(value) {
    const raw = String(value || '').trim();
    if (!raw) return null;
    const matched = raw.match(/^(\d{4}-\d{2}-\d{2})/);
    const iso = matched ? matched[1] : null;
    const timestamp = Date.parse(iso ? iso + 'T00:00:00Z' : raw);
    if (Number.isNaN(timestamp)) return null;
    return new Date(timestamp).toISOString().slice(0, 10);
}

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

// 2027-01-01 -> 2027-01-01（周五）
export function formatDateCN(value) {
    const iso = parseDateOnly(value);
    if (!iso) return 'N/A';
    const weekday = WEEKDAYS[new Date(iso + 'T00:00:00Z').getUTCDay()];
    return iso + '（' + weekday + '）';
}

// TG 使用 HTML parse_mode，域名/账号/分组里的特殊字符必须转义
export function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// 站点级个性化设置：KV 键与文本长度上限
const SITE_SETTINGS_KEY = 'SITE_SETTINGS';
const SITE_TEXT_LIMITS = { siteName: 40, blogName: 40 };

// 读取站点设置：KV 优先，缺失/非法字段回退环境变量默认值
export async function getSiteSettings(env) {
    const defaults = getConfig(env);
    const result = {
        siteName: defaults.siteName,
        siteIcon: defaults.siteIcon,
        bgimgURL: defaults.bgimgURL,
        githubURL: defaults.githubURL,
        blogURL: defaults.blogURL,
        blogName: defaults.blogName,
    };
    if (!env.DOMAIN_KV) return result;
    let stored = null;
    try {
        stored = await env.DOMAIN_KV.get(SITE_SETTINGS_KEY, { type: 'json' });
    } catch (error) {
        console.error('读取站点设置失败:', error);
        return result;
    }
    if (!stored || typeof stored !== 'object') return result;
    Object.keys(SITE_TEXT_LIMITS).forEach((key) => {
        const value = String(stored[key] ?? '').trim();
        if (value && value.length <= SITE_TEXT_LIMITS[key]) result[key] = value;
    });
    ['siteIcon', 'bgimgURL', 'githubURL', 'blogURL'].forEach((key) => {
        const value = String(stored[key] ?? '').trim();
        if (isValidHttpUrl(value)) result[key] = value;
    });
    return result;
}

// 校验前端提交的站点设置，返回 { settings } 或 { error }
export function normalizeSiteSettings(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
        return { error: '请求体必须是 JSON 对象' };
    }
    const settings = {
        siteName: String(input.siteName ?? '').trim(),
        siteIcon: String(input.siteIcon ?? '').trim(),
        bgimgURL: String(input.bgimgURL ?? '').trim(),
        githubURL: String(input.githubURL ?? '').trim(),
        blogURL: String(input.blogURL ?? '').trim(),
        blogName: String(input.blogName ?? '').trim(),
    };
    for (const key of ['siteName', 'blogName']) {
        if (!settings[key]) return { error: key + ' 不能为空' };
        if (settings[key].length > SITE_TEXT_LIMITS[key]) {
            return { error: key + ' 最长 ' + SITE_TEXT_LIMITS[key] + ' 个字符' };
        }
    }
    for (const key of ['siteIcon', 'bgimgURL', 'githubURL', 'blogURL']) {
        if (!isValidHttpUrl(settings[key])) return { error: key + ' 必须是 http(s) 地址' };
    }
    return { settings };
}

// 判断是否为一级域名（返回布尔值）
export function isPrimaryDomain(domain) {
    const parts = domain.split('.');
    return parts.length <= 2;
}

// TG通知函数：返回 { ok, description }，方便调用方判断是否真的发送成功
export async function sendtgMessage(message, tgid, tgtoken, options = {}) {
    if (!tgid || !tgtoken) return { ok: false, skipped: true, description: '未配置 TGID / TGTOKEN' };
    const url = `https://api.telegram.org/bot${tgtoken}/sendMessage`;
    const params = {
        chat_id: tgid,
        text: message,
        parse_mode: "HTML",
        disable_web_page_preview: true,
        ...options
    };
    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(params),
        });
        let data = null;
        try {
            data = await res.json();
        } catch {
            data = null;
        }
        // fetch 不会因为 4xx/5xx 抛错，必须显式检查 Telegram 的 ok 字段
        if (!res.ok || !data || data.ok !== true) {
            const description = data && data.description ? data.description : 'HTTP ' + res.status;
            console.error('Telegram 消息推送失败:', description);
            return { ok: false, status: res.status, description };
        }
        return { ok: true };
    } catch (error) {
        console.error('Telegram 消息推送失败:', error);
        return { ok: false, description: error.message };
    }
}
