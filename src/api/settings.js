// src/api/settings.js

import { getSiteSettings, normalizeSiteSettings } from '../utils.js';

const NO_STORE = { 'Cache-Control': 'no-store' };

function json(body, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json;charset=UTF-8', ...NO_STORE }
    });
}

// GET 读取站点设置；PUT 覆盖保存（仅管理员，由 index.js 的鉴权保证）
export async function onRequest(context) {
    const { request, env } = context;

    if (request.method === 'GET') {
        return json(await getSiteSettings(env));
    }

    if (request.method !== 'PUT') {
        return json({ error: 'Method Not Allowed' }, 405);
    }

    let payload;
    try {
        payload = await request.json();
    } catch {
        return json({ error: 'Invalid JSON body' }, 400);
    }

    const { settings, error } = normalizeSiteSettings(payload);
    if (error) return json({ error }, 400);

    if (!env.DOMAIN_KV) {
        return json({ error: '未配置 KV 命名空间 DOMAIN_KV' }, 500);
    }

    await env.DOMAIN_KV.put('SITE_SETTINGS', JSON.stringify(settings));
    return json(settings);
}
