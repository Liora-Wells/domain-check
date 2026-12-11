// src/cron.js

import {
    getConfig, sendtgMessage, escapeHtml, isValidHttpUrl,
    beijingDateStr, parseDateOnly, formatDateCN, parseDomainAlertDays
} from './utils.js';
import { getDomainsFromKV } from './api/domains.js';

// 同一天同一域名只提醒一次，避免每天两次的 Cron 重复推送（TTL 2 天）
const ALERT_KEY_PREFIX = 'ALERT_SENT:';
const ALERT_KEY_TTL = 60 * 60 * 48;

// 封装获取域名列表的函数
export async function getDomainsList(env) {
    try {
        return await getDomainsFromKV(env);
    } catch (e) {
        console.error('从 KV 获取域名列表失败:', e.message);
        return [];
    }
}

// 域名自定义提醒节点与全局 ALERT_DAYS 取并集；留空（或全是非法值）时仅用全局
function resolveAlertDays(domainInfo, config) {
    const own = parseDomainAlertDays(domainInfo.alertDays);
    if (own.length === 0) return config.alertDays;
    return [...new Set([...own, ...config.alertDays])].sort((a, b) => b - a);
}

// 是否落在提醒节点上：到期前按节点判断，过期后按 ALERT_EXPIRED_DAYS 每天提醒
function shouldAlert(daysRemaining, alertDays, config) {
    if (daysRemaining >= 0) return alertDays.includes(daysRemaining);
    return daysRemaining >= -config.alertExpiredDays;
}

function urgencyIcon(daysRemaining) {
    if (daysRemaining <= 3) return '🔴';
    if (daysRemaining <= 7) return '🟠';
    return '🟡';
}

function remainText(daysRemaining) {
    if (daysRemaining === 0) return '今天到期';
    if (daysRemaining < 0) return '已过期 ' + Math.abs(daysRemaining) + ' 天';
    return '剩余 ' + daysRemaining + ' 天';
}

// 链接地址非法时退化为纯文本，避免 Telegram 报错
function linkOrText(url, label) {
    const text = escapeHtml(label || url || 'N/A');
    return isValidHttpUrl(url) ? '<a href="' + escapeHtml(url) + '">' + text + '</a>' : text;
}

function panelLine(config) {
    if (!config.siteUrl) return '🛠 管理面板：未配置 <code>SITE_URL</code>';
    const label = config.projectName
        ? '打开「' + escapeHtml(config.projectName) + '」管理面板'
        : '打开管理面板';
    return '🛠 <a href="' + escapeHtml(config.siteUrl) + '">' + label + '</a>';
}

function buildReplyMarkup(info, config) {
    const rows = [];
    if (config.siteUrl) {
        const label = (config.projectName ? '🛠 打开「' + config.projectName + '」面板' : '🛠 打开管理面板').slice(0, 64);
        rows.push([{ text: label, url: config.siteUrl }]);
    }
    if (info && isValidHttpUrl(info.systemURL)) {
        const label = ('🔗 去 ' + (info.system || '注册商') + ' 续费').slice(0, 64);
        rows.push([{ text: label, url: info.systemURL }]);
    }
    return rows.length > 0 ? { inline_keyboard: rows } : undefined;
}

function buildSingleMessage(info, config) {
    const lines = ['🚨 <b>域名到期提醒</b>'];
    if (config.projectName) {
        lines.push('🗂 项目：<b>' + escapeHtml(config.projectName) + '</b>');
    }
    lines.push(
        '━━━━━━━━━━━━━━━━',
        '🌐 域名：<code>' + escapeHtml(info.domain) + '</code>',
        urgencyIcon(info.daysRemaining) + ' 状态：<b>' + remainText(info.daysRemaining) + '</b>',
        '📅 到期：' + formatDateCN(info.expirationDate)
    );
    if (info.groups && info.groups !== 'N/A') lines.push('🏷 分组：' + escapeHtml(info.groups));
    if (info.system) lines.push('🏢 注册商：' + linkOrText(info.systemURL, info.system));
    if (info.registerAccount && info.registerAccount !== 'N/A') {
        lines.push('👤 账号：<code>' + escapeHtml(info.registerAccount) + '</code>');
    }
    if (info.note) lines.push('📝 备注：' + escapeHtml(info.note));
    lines.push('━━━━━━━━━━━━━━━━');
    lines.push(panelLine(config));
    return lines.join('\n');
}

function buildDigestMessage(items, config) {
    const lines = ['🚨 <b>域名到期提醒</b>'];
    if (config.projectName) {
        lines.push('🗂 项目：<b>' + escapeHtml(config.projectName) + '</b>');
    }
    lines.push(
        '📦 本次共 <b>' + items.length + '</b> 个域名需要处理',
        '━━━━━━━━━━━━━━━━'
    );
    for (const item of items) {
        lines.push(urgencyIcon(item.daysRemaining) + ' <code>' + escapeHtml(item.domain) + '</code> · '
            + remainText(item.daysRemaining) + ' · ' + formatDateCN(item.expirationDate));
        if (item.note) lines.push('   📝 ' + escapeHtml(item.note));
    }
    lines.push('━━━━━━━━━━━━━━━━');
    lines.push(panelLine(config));
    return lines.join('\n');
}

// 按行切分，保证单条消息不超过 Telegram 的 4096 字符上限
function splitMessage(text, limit = 3800) {
    const chunks = [];
    let current = '';
    for (const line of text.split('\n')) {
        const next = current ? current + '\n' + line : line;
        if (next.length > limit && current) {
            chunks.push(current);
            current = line;
        } else {
            current = next;
        }
    }
    if (current) chunks.push(current);
    return chunks;
}

async function hasSentToday(env, domain, todayIso) {
    if (!env.DOMAIN_KV) return false;
    try {
        return Boolean(await env.DOMAIN_KV.get(ALERT_KEY_PREFIX + todayIso + ':' + domain));
    } catch (error) {
        console.warn('读取提醒去重标记失败:', error.message);
        return false;
    }
}

async function markSentToday(env, domain, todayIso) {
    if (!env.DOMAIN_KV) return;
    try {
        await env.DOMAIN_KV.put(ALERT_KEY_PREFIX + todayIso + ':' + domain, '1', { expirationTtl: ALERT_KEY_TTL });
    } catch (error) {
        console.warn('写入提醒去重标记失败:', error.message);
    }
}

// 检查将到期的域名
// options.force = true 时忽略“今天已提醒”的去重标记，用于手动补发
export async function checkDomainsScheduled(env, options = {}) {
    const config = getConfig(env);
    const allDomains = await getDomainsList(env);
    const expiringDomains = [];
    const force = Boolean(options.force);

    if (allDomains.length === 0) {
        console.log("KV中没有域名数据，跳过定时检查");
        return expiringDomains;
    }

    const todayIso = beijingDateStr();
    const todayUTC = Date.parse(todayIso + 'T00:00:00Z');
    const due = [];

    for (const domainInfo of allDomains) {
        if (domainInfo.isPermanent) continue;

        const expirationIso = parseDateOnly(domainInfo.expirationDate);
        if (!expirationIso) {
            console.warn(`跳过无效日期 (${domainInfo.domain}): ${domainInfo.expirationDate}`);
            continue;
        }

        const expirationUTC = Date.parse(expirationIso + 'T00:00:00Z');
        const daysRemaining = Math.round((expirationUTC - todayUTC) / (1000 * 60 * 60 * 24));

        const alertDays = resolveAlertDays(domainInfo, config);
        if (!shouldAlert(daysRemaining, alertDays, config)) continue;

        due.push({
            domain: domainInfo.domain,
            expirationDate: expirationIso,
            daysRemaining,
            alertDays,
            note: domainInfo.note || '',
            system: domainInfo.system,
            systemURL: domainInfo.systemURL,
            registerAccount: domainInfo.registerAccount || 'N/A',
            groups: domainInfo.groups || 'N/A'
        });
    }

    due.sort((a, b) => a.daysRemaining - b.daysRemaining);

    // 先过滤掉今天已经推送过的域名
    const pending = [];
    for (const item of due) {
        if (!force && await hasSentToday(env, item.domain, todayIso)) {
            expiringDomains.push({ ...item, notified: false, reason: '今日已提醒，跳过重复推送' });
            continue;
        }
        pending.push(item);
    }

    if (pending.length === 0) return expiringDomains;

    if (!config.tgid || !config.tgtoken) {
        console.warn('未配置 TGID / TGTOKEN，跳过 Telegram 推送');
        for (const item of pending) {
            expiringDomains.push({ ...item, notified: false, reason: '未配置 TGID / TGTOKEN' });
        }
        return expiringDomains;
    }

    if (config.alertDigest) {
        // 汇总模式：全部域名拼成一条（超长时按行拆分），减少刷屏
        const chunks = splitMessage(buildDigestMessage(pending, config));
        let sent = true;
        for (const chunk of chunks) {
            const result = await sendtgMessage(chunk, config.tgid, config.tgtoken, {
                reply_markup: buildReplyMarkup(null, config)
            });
            if (!result.ok) {
                sent = false;
                console.error('汇总通知发送失败:', result.description);
                break;
            }
        }
        for (const item of pending) {
            if (sent) await markSentToday(env, item.domain, todayIso);
            expiringDomains.push({
                ...item,
                notified: sent,
                reason: sent ? undefined : 'Telegram 推送失败'
            });
        }
    } else {
        // 单条模式：每个域名一条，头部带项目名和面板地址，便于区分多个项目
        for (const item of pending) {
            const result = await sendtgMessage(buildSingleMessage(item, config), config.tgid, config.tgtoken, {
                reply_markup: buildReplyMarkup(item, config)
            });
            if (result.ok) {
                await markSentToday(env, item.domain, todayIso);
                console.log(`已发送 ${item.domain} 的到期通知.`);
            } else {
                console.error(`发送 ${item.domain} 的到期通知失败: ${result.description || '未知错误'}`);
            }
            expiringDomains.push({
                ...item,
                notified: result.ok,
                reason: result.ok ? undefined : (result.description || 'Telegram 推送失败')
            });
        }
    }

    return expiringDomains.sort((a, b) => a.daysRemaining - b.daysRemaining);
}
