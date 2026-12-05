// src/api/config.js

import { getConfig, getSiteSettings } from '../utils.js';

export async function onRequest(context) {
    const { env } = context;
    const config = getConfig(env);
    const site = await getSiteSettings(env);

    // 只返回前端需要的配置，避免泄露敏感信息（如 password, tgtoken, apiKey）
    const clientConfig = {
        siteName: site.siteName,
        siteIcon: site.siteIcon,
        bgimgURL: site.bgimgURL,
        githubURL: site.githubURL,
        blogURL: site.blogURL,
        blogName: site.blogName,
        days: config.days,
    };

    return new Response(JSON.stringify(clientConfig), {
        headers: { 
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store' // 站点设置可随时修改，不做缓存
        }
    });
}
