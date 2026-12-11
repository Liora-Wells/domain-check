export const HTML_JS = `
// 00-prefs.js — 本地个性化偏好（localStorage）
const PREFS_KEY = 'dc_prefs_v1';
const SITE_BG_CACHE_KEY = 'dc_site_bg';
const DEFAULT_BG = 'https://pan.811520.xyz/icon/bg_light.webp';
const DEFAULT_PREFS = {
    theme: 'light',
    accent: '#186db3',
    fontSize: 16,
    density: 'comfortable',
    cardOpacity: 30,
    blur: true,
    bgMode: 'default',
    bgColor: '#e9eceb',
    bgImage: '',
    overlay: 30,
    pageSize: 12,
    sortBy: 'expiry',
    defaultGroup: '全部',
    alertDays: 30,
    showSummary: true,
    showPermanent: true,
    customCss: ''
};
let prefs = Object.assign({}, DEFAULT_PREFS);

// 卡片内容可能来自 WHOIS 或用户输入，统一转义后再拼 HTML
function escapeHtml(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function safeUrl(url) {
    const value = String(url || '').trim();
    return value.indexOf('http://') === 0 || value.indexOf('https://') === 0;
}

// 域名自定义提醒节点：数组或逗号字符串统一成表单展示值
function formatAlertDays(value) {
    if (Array.isArray(value)) {
        return value.map(function (n) { return Number(n); }).filter(function (n) { return n >= 0; }).join(', ');
    }
    return String(value == null ? '' : value).trim();
}

// 前端“将到期”高亮：域名自定义节点的最大值优先，否则用个人偏好/全局阈值
function resolveHighlightDays(domainAlertDays) {
    const list = Array.isArray(domainAlertDays)
        ? domainAlertDays
        : String(domainAlertDays == null ? '' : domainAlertDays).replace(/，/g, ',').split(',');
    const days = list.map(function (n) { return Number(String(n).trim()); })
        .filter(function (n) { return isFinite(n) && n >= 0; });
    if (days.length > 0) return Math.max.apply(null, days);
    return Number(prefs.alertDays) || globalConfig.daysThreshold || 30;
}

function loadPrefs() {
    let raw = {};
    try { raw = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {}; } catch (e) { raw = {}; }
    prefs = Object.assign({}, DEFAULT_PREFS, raw);
    prefs.pageSize = [12, 24, 48, 96].indexOf(Number(prefs.pageSize)) >= 0 ? Number(prefs.pageSize) : 12;
    prefs.fontSize = Math.min(18, Math.max(13, Number(prefs.fontSize) || 16));
    prefs.cardOpacity = Math.min(100, Math.max(30, Number(prefs.cardOpacity) || 30));
    prefs.overlay = Math.min(80, Math.max(0, Number(prefs.overlay) || 0));
    prefs.alertDays = Math.min(365, Math.max(1, Number(prefs.alertDays) || 30));
    if (!/^#[0-9a-fA-F]{6}$/.test(prefs.accent || '')) prefs.accent = DEFAULT_PREFS.accent;
    if (!/^#[0-9a-fA-F]{6}$/.test(prefs.bgColor || '')) prefs.bgColor = DEFAULT_PREFS.bgColor;
    if (['light', 'dark', 'system'].indexOf(prefs.theme) < 0) prefs.theme = 'light';
    if (['default', 'color', 'image'].indexOf(prefs.bgMode) < 0) prefs.bgMode = 'default';
    if (prefs.density !== 'compact') prefs.density = 'comfortable';
    prefs.blur = prefs.blur !== false;
    prefs.showSummary = prefs.showSummary !== false;
    prefs.showPermanent = prefs.showPermanent !== false;
    prefs.sortBy = ['expiry', 'domain', 'system'].indexOf(prefs.sortBy) >= 0 ? prefs.sortBy : 'expiry';
    prefs.defaultGroup = prefs.defaultGroup || '全部';
    prefs.customCss = String(prefs.customCss || '');
    ITEMS_PER_PAGE = prefs.pageSize;
}

function savePrefs(next) {
    prefs = Object.assign({}, DEFAULT_PREFS, prefs, next || {});
    prefs.pageSize = [12, 24, 48, 96].indexOf(Number(prefs.pageSize)) >= 0 ? Number(prefs.pageSize) : 12;
    prefs.fontSize = Math.min(18, Math.max(13, Number(prefs.fontSize) || 16));
    prefs.cardOpacity = Math.min(100, Math.max(30, Number(prefs.cardOpacity) || 30));
    prefs.overlay = Math.min(80, Math.max(0, Number(prefs.overlay) || 0));
    prefs.alertDays = Math.min(365, Math.max(1, Number(prefs.alertDays) || 30));
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) { }
    ITEMS_PER_PAGE = prefs.pageSize;
}

function resolveTheme() {
    if (prefs.theme === 'system' && window.matchMedia) {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return prefs.theme === 'dark' ? 'dark' : 'light';
}

function hexToRgb(hex) {
    let h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function shadeHex(hex, p) {
    const c = hexToRgb(hex);
    if (!c) return hex;
    const f = (v) => {
        const n = Math.round(v);
        return ('0' + Math.max(0, Math.min(255, n)).toString(16)).slice(-2);
    };
    return '#' + f(c[0] + (255 - c[0]) * p) + f(c[1] + (255 - c[1]) * p) + f(c[2] + (255 - c[2]) * p);
}

function luminance(hex) {
    const c = hexToRgb(hex);
    return c ? (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255 : 0.9;
}

function getSiteBg() {
    try { return localStorage.getItem(SITE_BG_CACHE_KEY) || DEFAULT_BG; } catch (e) { return DEFAULT_BG; }
}

function setSiteBg(url) {
    try {
        if (url && (url.startsWith('http://') || url.startsWith('https://'))) localStorage.setItem(SITE_BG_CACHE_KEY, url);
    } catch (e) { }
}

function applyCustomCss() {
    let el = document.getElementById('dcCustomCss');
    if (!el) {
        el = document.createElement('style');
        el.id = 'dcCustomCss';
        document.head.appendChild(el);
    }
    el.textContent = prefs.customCss || '';
}

function applyPrefs() {
    const root = document.documentElement;
    const theme = resolveTheme();
    const dark = theme === 'dark';
    root.dataset.theme = theme;
    root.dataset.density = prefs.density;
    root.dataset.bgMode = prefs.bgMode;
    root.dataset.blur = prefs.blur ? 'on' : 'off';
    root.style.fontSize = prefs.fontSize + 'px';

    const bgColor = prefs.bgMode === 'color' ? prefs.bgColor : (dark ? '#14171b' : '#e9eceb');
    let img = '';
    if (prefs.bgMode === 'image') img = prefs.bgImage || '';
    else if (prefs.bgMode === 'default') img = getSiteBg();
    img = String(img).replace(/["']/g, '');
    root.style.setProperty('--bg-image', img ? 'url("' + img + '")' : 'none');
    root.style.setProperty('--bg-color', bgColor);
    const ov = prefs.bgMode === 'color' ? 0 : prefs.overlay / 100;
    root.style.setProperty('--bg-overlay', ov > 0 ? (dark ? 'rgba(0,0,0,' + ov + ')' : 'rgba(255,255,255,' + ov + ')') : 'transparent');

    let headerText = '';
    let headerShadow = '';
    if (img) {
        headerText = '#ffffff';
        headerShadow = '2px 2px 4px rgba(0,0,0,.6)';
    } else {
        const darkBase = luminance(bgColor) < 0.55;
        headerText = darkBase ? '#f5f7fa' : '#1f2d3d';
        headerShadow = darkBase ? '1px 1px 3px rgba(0,0,0,.5)' : 'none';
    }
    if (dark) {
        headerText = '#f2f4f7';
        if (headerShadow === 'none') headerShadow = '1px 1px 3px rgba(0,0,0,.5)';
    }
    root.style.setProperty('--header-text', headerText);
    root.style.setProperty('--header-shadow', headerShadow);

    const op = prefs.cardOpacity / 100;
    const cardBase = dark ? '28,32,38' : '255,255,255';
    const cardA = dark ? Math.max(op, 0.55) : op;
    root.style.setProperty('--card-bg', 'rgba(' + cardBase + ',' + cardA.toFixed(2) + ')');
    root.style.setProperty('--card-blur', prefs.blur ? 'blur(10px)' : 'none');
    root.style.setProperty('--panel-bg', dark ? 'rgba(30,35,42,.95)' : 'rgba(255,255,255,.92)');
    root.style.setProperty('--input-bg', dark ? '#1c2128' : '#ffffff');
    root.style.setProperty('--hover-bg', dark ? 'rgba(255,255,255,.08)' : '#e8f0fe');
    // 深色背景上提亮品牌色，避免默认深蓝标题与按钮文字发暗
    const accent = dark ? shadeHex(prefs.accent, 0.38) : prefs.accent;
    const rgb = hexToRgb(accent) || [24, 109, 179];
    root.style.setProperty('--primary', accent);
    root.style.setProperty('--primary-hover', shadeHex(accent, dark ? 0.15 : -0.25));
    root.style.setProperty('--primary-bg-light', 'rgba(' + rgb.join(',') + ',.2)');
    root.style.setProperty('--primary-border', 'rgba(' + rgb.join(',') + ',.35)');
    applyCustomCss();

    const summaryEl = document.getElementById('summary');
    if (summaryEl) summaryEl.style.display = prefs.showSummary ? '' : 'none';
}

function markSwatch(wrap, color) {
    if (!wrap) return;
    wrap.querySelectorAll('.swatch').forEach((sw) => {
        sw.classList.toggle('active', String(sw.dataset.color).toLowerCase() === String(color).toLowerCase());
    });
}

// 07-settings.js — 个性化设置面板
function fillSettingsForm() {
    const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (el.type === 'checkbox') el.checked = !!val;
        else el.value = val;
    };
    const text = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };
    setVal('setTheme', prefs.theme);
    setVal('setAccent', prefs.accent);
    setVal('setFontSize', prefs.fontSize);
    setVal('setDensity', prefs.density);
    setVal('setCardOpacity', prefs.cardOpacity);
    setVal('setBlur', prefs.blur);
    setVal('setCustomCss', prefs.customCss);
    setVal('setBgMode', prefs.bgMode);
    setVal('setBgColor', prefs.bgColor);
    setVal('setBgImage', prefs.bgImage);
    setVal('setOverlay', prefs.overlay);
    setVal('setPageSize', prefs.pageSize);
    setVal('setSortBy', prefs.sortBy);
    setVal('setDefaultGroup', prefs.defaultGroup);
    setVal('setAlertDays', prefs.alertDays);
    setVal('setShowSummary', prefs.showSummary);
    setVal('setShowPermanent', prefs.showPermanent);
    text('setFontSizeValue', prefs.fontSize + 'px');
    text('setCardOpacityValue', prefs.cardOpacity + '%');
    text('setOverlayValue', prefs.overlay + '%');
    markSwatch(document.getElementById('setAccentSwatches'), prefs.accent);
    markSwatch(document.getElementById('setBgColorSwatches'), prefs.bgColor);
    setVal('setSiteName', globalConfig.siteName || '');
    setVal('setSiteIcon', globalConfig.siteIcon || '');
    setVal('setSiteBgimg', globalConfig.bgimgURL || '');
    setVal('setSiteGithub', globalConfig.githubURL || '');
    setVal('setSiteBlog', globalConfig.blogURL || '');
    setVal('setSiteBlogName', globalConfig.blogName || '');
}

function readSettingsForm() {
    const val = (id) => {
        const el = document.getElementById(id);
        return el ? String(el.value || '').trim() : '';
    };
    const checked = (id) => {
        const el = document.getElementById(id);
        return el ? !!el.checked : false;
    };
    return {
        prefs: {
            theme: val('setTheme') || 'light',
            accent: val('setAccent') || DEFAULT_PREFS.accent,
            fontSize: Number(val('setFontSize')) || 16,
            density: val('setDensity') === 'compact' ? 'compact' : 'comfortable',
            cardOpacity: Number(val('setCardOpacity')) || 30,
            blur: checked('setBlur'),
            bgMode: val('setBgMode') || 'default',
            bgColor: val('setBgColor') || DEFAULT_PREFS.bgColor,
            bgImage: val('setBgImage'),
            overlay: Number(val('setOverlay')) || 0,
            pageSize: Number(val('setPageSize')) || 12,
            sortBy: val('setSortBy') || 'expiry',
            defaultGroup: val('setDefaultGroup') || '全部',
            alertDays: Number(val('setAlertDays')) || 30,
            showSummary: checked('setShowSummary'),
            showPermanent: checked('setShowPermanent'),
            customCss: val('setCustomCss')
        },
        site: {
            siteName: val('setSiteName'),
            siteIcon: val('setSiteIcon'),
            bgimgURL: val('setSiteBgimg'),
            githubURL: val('setSiteGithub'),
            blogURL: val('setSiteBlog'),
            blogName: val('setSiteBlogName')
        }
    };
}

function openSettings() {
    fillSettingsForm();
    const modal = document.getElementById('settingsModal');
    if (modal) modal.style.display = 'block';
}

function closeSettings() {
    const modal = document.getElementById('settingsModal');
    if (modal) modal.style.display = 'none';
}

async function resetSettings() {
    if (!(await showConfirm('恢复默认设置？本地偏好将被清空，页面会刷新。'))) return;
    try {
        localStorage.removeItem(PREFS_KEY);
        localStorage.removeItem(SITE_BG_CACHE_KEY);
    } catch (e) { }
    window.location.reload();
}

async function saveSettingsFromForm() {
    const form = readSettingsForm();
    let siteChanged = false;
    ['siteName', 'siteIcon', 'bgimgURL', 'githubURL', 'blogURL', 'blogName'].forEach((key) => {
        if ((form.site[key] || '') !== String(globalConfig[key] || '')) siteChanged = true;
    });
    savePrefs(form.prefs);
    applyPrefs();
    if (IS_ADMIN && siteChanged) {
        try {
            const res = await fetch('/api/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form.site)
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || '站点设置保存失败');
            }
            showSuccess('设置已保存，正在刷新页面…');
            setTimeout(() => window.location.reload(), 800);
            return;
        } catch (e) {
            showError('保存失败: ' + e.message);
            return;
        }
    }
    closeSettings();
    allDomains = sortDomains(allDomains);
    currentPage = 1;
    applyFiltersAndSearch();
    showSuccess('设置已保存');
}

function initSettingsUI() {
    const modal = document.getElementById('settingsModal');
    if (!modal) return;
    const btn = document.getElementById('settingsBtn');
    if (btn) btn.addEventListener('click', openSettings);
    const closeBtn = document.getElementById('settingsCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeSettings);
    const cancelBtn = document.getElementById('settingsCancelBtn');
    if (cancelBtn) cancelBtn.addEventListener('click', closeSettings);
    const saveBtn = document.getElementById('settingsSaveBtn');
    if (saveBtn) saveBtn.addEventListener('click', saveSettingsFromForm);
    const resetBtn = document.getElementById('settingsResetBtn');
    if (resetBtn) resetBtn.addEventListener('click', resetSettings);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeSettings(); });

    const tabs = modal.querySelectorAll('.settings-tab');
    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            tabs.forEach((t) => t.classList.remove('active'));
            tab.classList.add('active');
            modal.querySelectorAll('.settings-panel').forEach((p) => {
                p.classList.toggle('active', p.dataset.panel === tab.dataset.panel);
            });
        });
    });
    if (!IS_ADMIN) {
        const siteTab = modal.querySelector('.settings-tab[data-panel="site"]');
        if (siteTab) siteTab.style.display = 'none';
    }

    [['setAccentSwatches', 'setAccent'], ['setBgColorSwatches', 'setBgColor']].forEach((pair) => {
        const wrap = document.getElementById(pair[0]);
        const input = document.getElementById(pair[1]);
        if (!wrap || !input) return;
        wrap.querySelectorAll('.swatch').forEach((sw) => {
            sw.addEventListener('click', () => {
                input.value = sw.dataset.color;
                markSwatch(wrap, sw.dataset.color);
            });
        });
        input.addEventListener('input', () => markSwatch(wrap, input.value));
    });

    [['setFontSize', 'setFontSizeValue', 'px'], ['setCardOpacity', 'setCardOpacityValue', '%'], ['setOverlay', 'setOverlayValue', '%']].forEach((pair) => {
        const el = document.getElementById(pair[0]);
        if (!el) return;
        el.addEventListener('input', () => {
            const out = document.getElementById(pair[1]);
            if (out) out.textContent = el.value + pair[2];
        });
    });

    if (window.matchMedia) {
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = () => { if (prefs.theme === 'system') applyPrefs(); };
        if (mq.addEventListener) mq.addEventListener('change', onChange);
        else if (mq.addListener) mq.addListener(onChange);
    }
}

// 00-config.js — 常量和全局变量

const DOMAINS_API = '/api/domains';
const CONFIG_API = '/api/config';
let ITEMS_PER_PAGE = 12; // 每页条数，可由个性化设置覆盖
let allDomains = []; // 存储所有域名数据
let currentFilteredDomains = []; // 存储当前过滤和搜索后的数据
let currentPage = 1; // 默认显示第一页
let currentGroup = '全部'; // 默认激活的分组
let currentSearchTerm = ''; // 搜索框默认为空
let currentStatusFilter = ''; // 概览信息卡默认为空
let globalConfig = { daysThreshold: 30 }; // 默认30天内为将到期
let lastOperatedDomain = null; // 存储最近操作的域名，用于临时置顶

// 01-utils.js — 工具函数

// 格式化日期为 YYYY-MM-DD
function formatDate(date) {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    return [year, month, day].join('-');
}

// 简单的域名格式验证
function isValidDomainFormat(domain) {
    const domainRegex = /^(?!-)(?!.*--)([a-zA-Z0-9-]{1,63}\\.)+[a-zA-Z]{2,}$/;
    return domainRegex.test(domain.toLowerCase());
}

// 判断是一级域名还是二级域名
function getDomainLevel(domain) {
    const parts = domain.split('.');
    if (parts.length <= 2) return '一级域名';
    return '二级域名';
}
function isPrimaryDomain(domain) {
    return getDomainLevel(domain) === '一级域名';
}

// 公开模式：用 ***** 隐藏域名前缀，只保留 TLD
function maskDomain(domain) {
    const parts = domain.split('.');
    if (parts.length < 2) return domain;
    // parts = ['sub', 'example', 'com'] → masked = ['*****', '*****'], tld = 'com'
    // parts = ['example', 'com'] → masked = ['*****'], tld = 'com'
    // parts = ['example', 'com', 'ua'] → masked = ['*****', '*****'], tld = 'ua'
    const tld = parts.pop();
    const masked = parts.map(() => '*****');
    return [...masked, tld].join('.');
}

// 公开模式：隐藏注册账号
function maskAccount(account) {
    if (!account) return '';
    return '***********';
}

// 自动计算域名到期日期
function calculateExpirationDate() {
    const registrationDateEl = document.getElementById('registrationDate');
    const renewalPeriodEl = document.getElementById('renewalPeriod');
    const renewalUnitEl = document.getElementById('renewalUnit');
    const expirationDateEl = document.getElementById('expirationDate');
    const regDateStr = registrationDateEl.value;
    const period = parseInt(renewalPeriodEl.value);
    const unit = renewalUnitEl.value;

    // 只有注册日期、续费周期数值和单位都有效时才计算
    if (regDateStr && period > 0 && unit) {
        const regDate = new Date(regDateStr);
        let calculatedExpirationDate = new Date(regDateStr);

        if (unit === 'year') {
            calculatedExpirationDate.setFullYear(regDate.getFullYear() + period);
        } else if (unit === 'month') {
            calculatedExpirationDate.setMonth(regDate.getMonth() + period);
        }
        // 格式化日期为 YYYY-MM-DD
        expirationDateEl.value = formatDate(calculatedExpirationDate);
    }
}

// 获取域名状态信息
function getDomainStatus(expirationDateStr, isPermanent, domainAlertDays) {
    if (isPermanent === true) {
        return { statusText: '永久', status: 'permanent', daysRemaining: 'N/A' };
    }
    
    if (!expirationDateStr) {
        return { statusText: '信息缺失', status: 'unknown', daysRemaining: 'N/A' };
    }
    
    const now = new Date();
    const todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const expirationTime = Date.parse(expirationDateStr);
    if (isNaN(expirationTime)) {
        return { statusText: '日期格式错误', status: 'unknown', daysRemaining: 'N/A' };
    }
    
    const timeDiff = expirationTime - todayUTC;
    const daysRemaining = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
    let statusText = '正常';
    let status = 'normal';

    if (daysRemaining <= 0) {
        statusText = '已到期';
        status = 'expired';
    } else if (daysRemaining <= resolveHighlightDays(domainAlertDays)) {
        statusText = '将到期';
        status = 'expiring';
    }

    return { statusText, status, daysRemaining };
}

// 07-modal.js — 精美模态提示框（替代 browser alert/confirm）

// 全局唯一的提示框容器
let modalToast = null;

function ensureContainer() {
    if (modalToast) return;
    modalToast = document.createElement('div');
    modalToast.id = 'customToastContainer';
    modalToast.innerHTML = \`
    <div id="toastOverlay" class="toast-overlay" style="display:none;">
        <div class="toast-card">
            <div class="toast-icon" id="toastIcon"><i class="fas fa-info-circle"></i></div>
            <div class="toast-message" id="toastMessage"></div>
            <div class="toast-actions" id="toastActions">
                <button class="toast-btn toast-btn-primary" id="toastOkBtn">确定</button>
            </div>
        </div>
    </div>\`;
    document.body.appendChild(modalToast);
}

function getOverlay() {
    ensureContainer();
    return document.getElementById('toastOverlay');
}

function showModal(type, message) {
    return new Promise((resolve) => {
        const overlay = getOverlay();
        const icon = document.getElementById('toastIcon');
        const msg = document.getElementById('toastMessage');
        const actions = document.getElementById('toastActions');

        msg.textContent = message;
        actions.innerHTML = '';

        if (type === 'alert') {
            icon.innerHTML = '<i class="fas fa-info-circle" style="color:#186db3;"></i>';
            actions.innerHTML = '<button class="toast-btn toast-btn-primary" id="toastOkBtn">确定</button>';
            const btn = document.getElementById('toastOkBtn');
            btn.onclick = () => { overlay.style.display = 'none'; resolve(); };
        } else if (type === 'confirm') {
            icon.innerHTML = '<i class="fas fa-exclamation-triangle" style="color:#f39c12;"></i>';
            actions.innerHTML = \`
                <button class="toast-btn toast-btn-cancel" id="toastCancelBtn">取消</button>
                <button class="toast-btn toast-btn-primary" id="toastConfirmBtn">确定</button>\`;
            document.getElementById('toastCancelBtn').onclick = () => { overlay.style.display = 'none'; resolve(false); };
            document.getElementById('toastConfirmBtn').onclick = () => { overlay.style.display = 'none'; resolve(true); };
        } else if (type === 'error') {
            icon.innerHTML = '<i class="fas fa-times-circle" style="color:#e74c3c;"></i>';
            actions.innerHTML = '<button class="toast-btn toast-btn-primary" id="toastOkBtn">确定</button>';
            const btn = document.getElementById('toastOkBtn');
            btn.onclick = () => { overlay.style.display = 'none'; resolve(); };
        } else if (type === 'success') {
            icon.innerHTML = '<i class="fas fa-check-circle" style="color:#27ae60;"></i>';
            actions.innerHTML = '<button class="toast-btn toast-btn-primary" id="toastOkBtn">确定</button>';
            const btn = document.getElementById('toastOkBtn');
            btn.onclick = () => { overlay.style.display = 'none'; resolve(); };
        }

        overlay.style.display = 'flex';

        // 点击遮罩层不关闭（必须点按钮）
        overlay.onclick = (e) => {
            if (e.target === overlay) return;
        };
    });
}

// 公开 API
function showAlert(message) { return showModal('alert', message); }
function showConfirm(message) { return showModal('confirm', message); }
function showError(message) { return showModal('error', message); }
function showSuccess(message) { return showModal('success', message); }

// 02-api.js — 数据操作函数

// 异步获取全局配置
async function fetchConfig() {
    try {
        const response = await fetch(CONFIG_API);
        if (response.ok) {
            const config = await response.json();
            globalConfig = {
                ...globalConfig,
                ...config,
                daysThreshold: config.days || globalConfig.daysThreshold
            };
        }
    } catch (error) {
        console.error('获取配置信息失败:', error);
    }
}

// 导出数据: GET /api/domains
async function exportData() {
    try {
        const response = await fetch(DOMAINS_API);
        if (!response.ok) throw new Error('获取数据失败');

        const data = await response.json();
        const jsonString = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const date = new Date().toISOString().split('T')[0];
        a.download = \`domain_list_backup_\${date}.json\`;
        
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showSuccess('域名数据已成功导出为 JSON 文件！');
    } catch (error) {
        console.error('导出数据失败:', error);
        showError('导出数据失败: ' + error.message);
    }
}

// 导入数据: PUT /api/domains
function importData() {
    const fileInput = document.getElementById('importFileInput');
    if (!fileInput) return;
    fileInput.click();
    
    fileInput.onchange = async (event) => {
        const file = event.target.files[0];
        if (!file) return;
        if (!(await showConfirm(\`确定要导入文件 \${file.name} 吗？\\n警告: 这将替换所有现有域名数据!\`))) {
            fileInput.value = '';
            return;
        }

        try {
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    const jsonContent = e.target.result;
                    const domainsToImport = JSON.parse(jsonContent);
                    if (!Array.isArray(domainsToImport)) { throw new Error('JSON 文件格式错误，须为域名数组'); }

                    const response = await fetch(DOMAINS_API, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(domainsToImport),
                    });

                    if (!response.ok) {
                        const errorData = await response.json().catch(() => ({ error: '服务器错误' }));
                        throw new Error(errorData.error || response.statusText);
                    }
                    
                    const result = await response.json();
                    showSuccess(\`数据导入成功！共导入 \${result.count} 个域名\`);
                    await fetchDomains();
                } catch (jsonError) {
                    console.error('导入文件处理失败:', jsonError);
                    showError('导入文件处理失败: ' + jsonError.message);
                } finally {
                    fileInput.value = '';
                }
            };
            reader.readAsText(file);
        } catch (error) {
            console.error('读取文件失败:', error);
            showError('读取文件失败: ' + error.message);
            fileInput.value = '';
        }
    };
}

// 续费域名: PATCH /api/domains
async function renewDomain(domain, duration, unit) {
    try {
        const response = await fetch(DOMAINS_API, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ domain, duration, unit }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: '续费失败' }));
            throw new Error(errorData.error || response.statusText);
        }

        return await response.json();
    } catch (error) {
        console.error('续费失败:', error);
        throw error;
    }
}

// 批量删除选中的域名
async function batchDeleteDomains(domains) {
    if (!domains || domains.length === 0) {
        showAlert('请先勾选要删除的域名');
        return;
    }
    if (!(await showConfirm(\`确定要删除选中的 \${domains.length} 个域名吗？\`))) return;

    try {
        const response = await fetch(DOMAINS_API, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(domains),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: '删除失败' }));
            throw new Error(errorData.error || response.statusText);
        }

        const result = await response.json();
        showSuccess(\`成功删除 \${result.deletedCount || domains.length} 个域名\`);
        currentPage = 1;
        await fetchDomains();
    } catch (error) {
        console.error('批量删除失败:', error);
        showError('批量删除失败: ' + error.message);
    }
}
// 域名排序逻辑
function sortDomains(domains) {
    const mode = prefs.sortBy || 'expiry';
    return domains.sort((a, b) => {
        if (lastOperatedDomain) {
            if (a.domain === lastOperatedDomain) return -1;
            if (b.domain === lastOperatedDomain) return 1;
        }
        if (mode === 'domain') { return a.domain.localeCompare(b.domain); }
        if (mode === 'system') {
            const sa = a.system || '';
            const sb = b.system || '';
            if (sa !== sb) return sa.localeCompare(sb);
            return a.domain.localeCompare(b.domain);
        }
        const isPermanentA = a.isPermanent || false;
        const isPermanentB = b.isPermanent || false;
        const statusA = getDomainStatus(a.expirationDate, isPermanentA, a.alertDays).statusText;
        const statusB = getDomainStatus(b.expirationDate, isPermanentB, b.alertDays).statusText;
        const getStatusPriority = (status) => {
            if (status === '已到期') return 1;
            if (status === '将到期') return 2;
            if (status === '正常') return 3;
            if (status === '永久') return 4;
            return 5;
        };
        const priorityA = getStatusPriority(statusA);
        const priorityB = getStatusPriority(statusB);
        if (priorityA !== priorityB) { return priorityA - priorityB; }
        if (priorityA === 3) {
            const isPrimaryA = isPrimaryDomain(a.domain);
            const isPrimaryB = isPrimaryDomain(b.domain);
            if (isPrimaryA && !isPrimaryB) return -1;
            if (!isPrimaryA && isPrimaryB) return 1;
        }
        const systemA = a.system || '';
        const systemB = b.system || '';
        return systemA.localeCompare(systemB);
    });
}

function resetFiltersAndRender() {
    lastOperatedDomain = null;
    currentStatusFilter = '';
    // 默认分组可能已被删除：不在当前分组集合里时回退到「全部」，避免列表空白
    const preferredGroup = prefs.defaultGroup || '全部';
    const availableGroups = new Set(['全部', '一级域名', '二级域名', '未分组', '永久域名']);
    allDomains.forEach(d => (d.groups || '').split(',').map(g => g.trim()).filter(Boolean).forEach(g => availableGroups.add(g)));
    currentGroup = availableGroups.has(preferredGroup) ? preferredGroup : '全部';
    currentPage = 1;
    renderGroupTabs();
    applyFiltersAndSearch();
}

// 公开页面使用服务端注入的 INITIAL_DOMAINS（已脱敏），不调用 API
async function fetchDomains() {
    // 管理页面：通过 API 获取原始数据
    try {
        const response = await fetch(DOMAINS_API);
        if (!response.ok) throw new Error('获取域名失败');
        const data = await response.json();

        allDomains = sortDomains(data.map(d => ({ ...d })));
        resetFiltersAndRender();
    } catch (error) {
        console.error('获取域名失败:', error);
        showError('无法加载域名数据，请检查 API 连接或登录状态');
    }
}

// 提交 (添加/编辑) 域名
async function submitDomainForm(e) {
    e.preventDefault();
    const modal = document.getElementById('domainFormModal');
    const domainValue = document.getElementById('domain').value.trim();
    
    if (!isValidDomainFormat(domainValue)) {
        showAlert('请输入有效的域名格式，例如: example.com 或 sub.example.com');
        return;
    }
    
    const isPrimary = isPrimaryDomain(domainValue);
    const isPermanent = document.getElementById('isPermanent') ? document.getElementById('isPermanent').checked || false : false;
    let newDomainData = {
        originalDomain: document.getElementById('editOriginalDomain').value || domainValue,
        domain: domainValue,
        registrationDate: document.getElementById('registrationDate').value,
        system: document.getElementById('system').value,
        systemURL: document.getElementById('systemURL').value,
        registerAccount: document.getElementById('registerAccount').value,
        alertDays: document.getElementById('alertDays').value,
        note: document.getElementById('note').value,
        groups: document.getElementById('groups').value,
        renewalPeriod: document.getElementById('renewalPeriod').value ? parseInt(document.getElementById('renewalPeriod').value) : null,
        renewalUnit: document.getElementById('renewalUnit').value || null,
        isPermanent: isPermanent,
    };
    
    if (!isPermanent) {
        newDomainData.expirationDate = document.getElementById('expirationDate').value;
    } else {
        delete newDomainData.expirationDate;
    }
    
    if (isPrimary) {
        ['registrationDate', 'expirationDate', 'system', 'systemURL'].forEach(key => {
            if (!newDomainData[key]) { newDomainData[key] = ""; }
        });
    }

    try {
        const response = await fetch(DOMAINS_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newDomainData),
        });

        let responseData = {};
        try {
            responseData = await response.json();
        } catch (e) {
        }
        
        if (response.status === 409) { throw new Error('域名已存在，请勿重复添加'); }
        if (response.status === 422) { throw new Error(responseData.error || '信息不完整，请检查必填项'); }
        if (!response.ok) { throw new Error(responseData.error || response.statusText || '保存失败'); }
        
        modal.style.display = 'none';
        showSuccess(\`域名 \${newDomainData.domain} 保存成功！\`);
        lastOperatedDomain = newDomainData.domain;
        await fetchDomains();
    } catch (error) {
        console.error('保存域名失败:', error);
        showError('保存域名失败: ' + error.message);
    }
}

// 删除域名
async function deleteDomain(domain) {
    const domainsToDelete = [domain]; 

    try {
        const response = await fetch(DOMAINS_API, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(domainsToDelete), 
        });

        let responseData = {};
        try {
            responseData = await response.json();
        } catch (e) {
        }

        if (response.status === 404) {
             showAlert(\`域名 \${domain} 未找到或已被删除\`);
        } else if (!response.ok) {
            throw new Error(responseData.error || response.statusText || '删除失败');
        }
        
        const deletedCount = responseData.deletedCount || domainsToDelete.length;
        showSuccess(\`域名 \${domain} 已删除！\`);

        currentPage = 1;
        await fetchDomains();
    } catch (error) {
        console.error('删除域名失败:', error);
        showError('删除域名失败: ' + error.message);
    }
}

// 03-ui.js — 渲染函数

// 渲染域名信息概览
function renderSummary(domainsList) {
    const summaryEl = document.getElementById('summary');
    if (!summaryEl) return;
    if (!prefs.showSummary) { summaryEl.style.display = 'none'; return; }
    summaryEl.style.display = '';

    const total = domainsList.length;
    let normalCount = 0;
    let expiringCount = 0;
    let expiredCount = 0;

    let permanentCount = 0;

    domainsList.forEach(domain => {
        const isPermanent = domain.isPermanent || false;
        const { statusText } = getDomainStatus(domain.expirationDate, isPermanent, domain.alertDays);
        if (statusText === '正常') {
            normalCount++;
        } else if (statusText === '将到期') {
            expiringCount++;
        } else if (statusText === '已到期') {
            expiredCount++;
        } else if (statusText === '永久') {
            permanentCount++;
        }
    }); 

    const usableCount = normalCount + expiringCount;

    summaryEl.innerHTML = \`
        <div class="summary-card \${currentStatusFilter === '全部' ? 'active' : ''}" data-filter="全部">
            <h3><i class="fa fa-list-ol"></i> 全部</h3>
            <p>\${total}</p>
        </div>
        <div class="summary-card \${currentStatusFilter === '正常' ? 'active' : ''}" data-filter="正常">
            <h3><i class="fa fa-check"></i> 正常</h3>
            <p>\${usableCount}</p>
        </div>
        <div class="summary-card \${currentStatusFilter === '将到期' ? 'active' : ''}" data-filter="将到期">
            <h3><i class="fa fa-exclamation-triangle"></i> 将到期</h3>
            <p>\${expiringCount}</p>
        </div>
        <div class="summary-card \${currentStatusFilter === '已到期' ? 'active' : ''}" data-filter="已到期">
            <h3><i class="fa fa-times"></i> 已到期</h3>
            <p>\${expiredCount}</p>
        </div>
        <div class="summary-card \${currentStatusFilter === '永久' ? 'active' : ''}" data-filter="永久">
            <h3><i class="fa fa-infinity"></i> 永久</h3>
            <p>\${permanentCount}</p>
        </div>
    \`;

    summaryEl.querySelectorAll('.summary-card').forEach(card => {
        card.addEventListener('click', handleSummaryClick);
    });
}

// 渲染分组标签
function renderGroupTags(groupsStr) {
    if (!groupsStr) return '<span class="group-tag tag-ungrouped">未分组</span>';
    const tags = groupsStr.split(',').map(g => g.trim()).filter(g => g).map(g =>
        \`<span class="group-tag">\${g}</span>\`
    ).join('');
    return \`<span class="group-tags-container">\${tags}</span>\`;
}

// 渲染分组标签
function renderGroupTabs() {
    const tabsEl = document.getElementById('groupTabs');
    const existingGroups = ['全部', '一级域名', '二级域名', '未分组', '永久域名'];
    const customGroups = new Set();
    
    allDomains.forEach(d => {
        const groups = (d.groups || '').split(',').map(g => g.trim()).filter(g => g);
        groups.forEach(g => customGroups.add(g));
    });

    let html = '';
    existingGroups.forEach(g => {
        html += \`<button class="tab-btn \${currentGroup === g ? 'active' : ''}" data-group="\${g}">\${g}</button>\`;
    });

    customGroups.forEach(g => {
        if (!existingGroups.includes(g)) {
             html += \`<button class="tab-btn \${currentGroup === g ? 'active' : ''}" data-group="\${g}">\${g}</button>\`;
        }
    });

    tabsEl.innerHTML = html;
}

// 生成单个域名卡片的 HTML
function createDomainCard(info) {
    const isPermanent = info.isPermanent || false;
    const { statusText, status, daysRemaining } = getDomainStatus(info.expirationDate, isPermanent, info.alertDays);
    const registrationDate = new Date(info.registrationDate);
    const expirationDate = new Date(info.expirationDate);
    const today = new Date();
    
    let progressPercentage = 0;
    let totalDays = 0;
    let daysElapsed = 0;
    let remainingText = daysRemaining;
    let elapsedText = 'N/A';
    let progressPercentText = 'N/A';
    let permanentBadge = '';

    if (isPermanent) {
        permanentBadge = '<span class="card-permanent-badge"><i class="fa fa-infinity"></i> 永久</span>';
        remainingText = '永久';
        elapsedText = 'N/A';
        progressPercentText = '永久';
    } else if (info.registrationDate && info.expirationDate) {
         totalDays = (expirationDate - registrationDate) / (1000 * 60 * 60 * 24);
         daysElapsed = (today - registrationDate) / (1000 * 60 * 60 * 24);
         progressPercentage = Math.min(100, Math.max(0, (daysElapsed / totalDays) * 100));
         progressPercentText = progressPercentage.toFixed(1) + '%';
         const elapsedDays = Math.floor(daysElapsed);
         elapsedText = elapsedDays > 0 ? elapsedDays + ' 天' : '0 天';
         remainingText = daysRemaining > 0 ? daysRemaining + ' 天' : '已到期';
         if (daysRemaining <= 0) { elapsedText = Math.floor(totalDays) + ' 天'; }
    } else {
        progressPercentage = 0;
        remainingText = 'N/A';
        elapsedText = 'N/A';
        progressPercentText = 'N/A';
    }

    const checkboxHTML = \`<input type="checkbox" class="card-checkbox" data-domain="\${info.domain}">\`;
    const renewIcon = isPermanent ? '' : \`<i class="fas fa-sync-alt card-action-icon renew-icon" data-domain="\${info.domain}" title="续期"></i>\`;
    const actionsHTML = \`
        <div class="card-actions">
            \${checkboxHTML}
            <div class="card-action-icons">
                <i class="fas fa-copy card-action-icon copy-icon" data-domain="\${info.domain}" title="克隆此卡片"></i>
                \${renewIcon}
                <i class="fas fa-edit card-action-icon edit-icon" data-domain="\${info.domain}" title="编辑"></i>
                <i class="fas fa-trash-alt card-action-icon delete-icon" data-domain="\${info.domain}" title="删除"></i>
            </div>
        </div>\`;

    const cardDomain = escapeHtml(info.domain);
    const cardSystem = escapeHtml(info.system || 'N/A');
    const cardSystemHref = safeUrl(info.systemURL) ? escapeHtml(info.systemURL) : '';
    const cardSystemHTML = cardSystemHref
        ? '<a href="' + cardSystemHref + '" target="_blank" rel="noopener" title="点击直达">' + cardSystem + '</a>'
        : cardSystem;
    const cardAccount = escapeHtml(info.registerAccount || 'N/A');
    const cardNote = info.note ? escapeHtml(info.note) : '';
    const cardAlertDays = formatAlertDays(info.alertDays);

    var html = '';
    html += '<div class="domain-card" data-status="' + status + '">';
    html += '<div class="card-header">';
    html += '<span class="card-domain" data-domain="' + cardDomain + '" title="点击即可复制">' + cardDomain + '</span>';
    html += '<div class="card-header-right">';
    if (!isPermanent) {
        html += '<span class="card-status">' + statusText + '</span>';
    }
    html += permanentBadge;
    html += '</div></div>';
    html += '<div class="card-info">';
    html += '<p><strong><i class="fa fa-registered"></i> 注册商： </strong> ' + cardSystemHTML + '</p>';
    html += '<p><strong><i class="fa fa-user"></i> 注册账号： </strong> ' + cardAccount + '</p>';
    html += '<p><strong><i class="fa fa-calendar"></i> 注册时间： </strong> ' + (info.registrationDate || 'N/A') + '</p>';
    if (isPermanent) {
        html += '<p><strong><i class="fa fa-calendar"></i> 到期时间： </strong> <span class="status-text-strong">永久</span></p>';
    } else {
        html += '<p><strong><i class="fa fa-calendar"></i> 到期时间： </strong> ' + (info.expirationDate || 'N/A') + '</p>';
    }
    if (cardAlertDays) html += '<p><strong><i class="fas fa-bell"></i> 提醒节点： </strong> ' + escapeHtml(cardAlertDays) + ' 天</p>';
    if (cardNote) html += '<p class="card-note"><strong><i class="fas fa-comment-dots"></i> 备注： </strong> ' + cardNote + '</p>';
    html += '<p>' + renderGroupTags(info.groups) + '</p>';
    html += '</div>';
    html += '<div class="card-footer">';
    if (!isPermanent) {
        html += '<div class="progress-bar-container"><div class="progress-bar" style="width: ' + progressPercentage + '%;"></div><span class="progress-percent-display">' + progressPercentText + '</span></div>';
        html += '<div class="progress-text">已使用 ' + elapsedText + ' | 剩余 ' + remainingText + '</div>';
    } else {
        html += '<div class="progress-bar-container"><div class="progress-bar" style="width: 100%;"></div><span class="progress-percent-display">永久</span></div>';
        html += '<div class="progress-text progress-text-permanent"><i class="fa fa-infinity"></i> 永久域名</div>';
    }
    html += actionsHTML;
    html += '</div></div>';
    return html;
}

// 渲染当前页的域名卡片
function renderDomainCards() {
    const listEl = document.getElementById('domainList');
    const pageSize = Math.max(1, Number(prefs.pageSize) || ITEMS_PER_PAGE);
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const domainsToRender = currentFilteredDomains.slice(start, end);

    if (domainsToRender.length === 0) {
        listEl.innerHTML = '<p style="text-align: center; font-size: 1rem; color: var(--text-secondary);">没有符合条件的域名记录</p>';
    } else {
        listEl.innerHTML = domainsToRender.map(createDomainCard).join('');
    }

    // 绑定卡片交互事件
    // 复制事件（点击域名复制）
    listEl.querySelectorAll('.card-domain').forEach(el => {
        el.addEventListener('click', (e) => {
            navigator.clipboard.writeText(e.target.dataset.domain);
            showAlert(\`已复制域名: \${e.target.dataset.domain}\`);
        });
    });

    // 编辑事件
    listEl.querySelectorAll('.edit-icon').forEach(el => {
        el.addEventListener('click', (e) => {
            const domain = e.target.dataset.domain;
            const domainInfo = allDomains.find(d => d.domain === domain);
            if (domainInfo) openDomainForm(domainInfo);
        });
    });

    // 续期事件
    listEl.querySelectorAll('.renew-icon').forEach(el => {
        el.addEventListener('click', (e) => {
            const domain = e.target.dataset.domain;
            const domainInfo = allDomains.find(d => d.domain === domain);
            if (domainInfo) openRenewModal(domainInfo);
        });
    });

    // 复制新建事件（用该卡片信息预填充表单）
    listEl.querySelectorAll('.copy-icon').forEach(el => {
        el.addEventListener('click', (e) => {
            const domain = e.target.dataset.domain;
            const domainInfo = allDomains.find(d => d.domain === domain);
            if (domainInfo) openDomainFormWithCopy(domainInfo);
        });
    });

    // 删除事件
    listEl.querySelectorAll('.delete-icon').forEach(el => {
        el.addEventListener('click', async (e) => {
            const domain = e.target.dataset.domain;
            if (await showConfirm(\`确定要删除域名 \${domain} 吗？\`)) {
                await deleteDomain(domain);
            }
        });
    });

    renderPagination();
}

// 渲染分页控件
function renderPagination() {
    const paginationEl = document.getElementById('pagination');
    const pageSize = Math.max(1, Number(prefs.pageSize) || ITEMS_PER_PAGE);
    const totalPages = Math.ceil(currentFilteredDomains.length / pageSize);
    if (totalPages <= 1) { paginationEl.innerHTML = ''; return; }

    let html = '';
    html += \`<button class="page-btn" \${currentPage === 1 ? 'disabled' : ''} data-page="\${currentPage - 1}"><i class="fas fa-arrow-left"></i></button>\`;
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);
    if (startPage > 1) {
        html += \`<button class="page-btn" data-page="1">1</button>\`;
        if (startPage > 2) html += \`<span class="page-dots">...</span>\`;
    }
    for (let i = startPage; i <= endPage; i++) {
        html += \`<button class="page-btn \${currentPage === i ? 'active' : ''}" data-page="\${i}">\${i}</button>\`;
    }
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) html += \`<span class="page-dots">...</span>\`;
        html += \`<button class="page-btn" data-page="\${totalPages}">\${totalPages}</button>\`;
    }
    html += \`<button class="page-btn" \${currentPage === totalPages ? 'disabled' : ''} data-page="\${currentPage + 1}"><i class="fas fa-arrow-right"></i></button>\`;

    paginationEl.innerHTML = html;
    paginationEl.querySelectorAll('.page-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const target = e.target.closest('.page-btn');
            if (!target) return;
            const page = parseInt(target.dataset.page);
            if (page && page >= 1 && page <= totalPages) {
                currentPage = page;
                renderDomainCards();
            }
        });
    });
}

// 04-form.js — 表单逻辑

// 打开添加/编辑表单
function openDomainForm(domainInfo = null) {
    const modal = document.getElementById('domainFormModal');
    if (!modal) return;
    const form = document.getElementById('domainForm');
    const title = modal.querySelector('h2');
    const warningEl = document.getElementById('domainFillWarning');
    const renewalPeriodEl = document.getElementById('renewalPeriod');
    const renewalUnitEl = document.getElementById('renewalUnit');
    const expirationDateEl = document.getElementById('expirationDate');
    const isPermanentCheckbox = document.getElementById('isPermanent');
    form.reset();
    if (isPermanentCheckbox) isPermanentCheckbox.checked = false;

    if (warningEl) { warningEl.style.display = 'none'; }
    
    if (domainInfo) {
        title.textContent = '编辑域名';
        document.getElementById('editOriginalDomain').value = domainInfo.domain;
        document.getElementById('domain').value = domainInfo.domain;
        document.getElementById('registrationDate').value = domainInfo.registrationDate || '';
        document.getElementById('expirationDate').value = domainInfo.expirationDate || '';
        document.getElementById('system').value = domainInfo.system || '';
        document.getElementById('systemURL').value = domainInfo.systemURL || '';
        document.getElementById('registerAccount').value = domainInfo.registerAccount || '';
        document.getElementById('alertDays').value = formatAlertDays(domainInfo.alertDays);
        document.getElementById('note').value = domainInfo.note || '';
        initGroupsTags(domainInfo.groups || '');
        renewalPeriodEl.value = domainInfo.renewalPeriod || '';
        renewalUnitEl.value = domainInfo.renewalUnit || 'year';
        document.getElementById('domain').disabled = false;
        
        if (domainInfo.isPermanent) {
            if (isPermanentCheckbox) isPermanentCheckbox.checked = true;
            if (expirationDateEl) expirationDateEl.style.display = 'none';
            const renewalGroup = document.querySelector('.renewal-group');
            if (renewalGroup) renewalGroup.style.display = 'none';
        }
    } else {
        title.textContent = '添加域名';
        document.getElementById('editOriginalDomain').value = '';
        document.getElementById('domain').disabled = false;
        renewalPeriodEl.value = '';
        renewalUnitEl.value = 'year';
        expirationDateEl.value = '';
        initGroupsTags('');
    }
    
    updateFormRequiredStatus(document.getElementById('domain').value); 
    if (domainInfo && domainInfo.renewalPeriod && domainInfo.renewalUnit) { calculateExpirationDate(); }
    modal.style.display = 'block';
}

// 以某个域名卡片的信息预填充添加表单（用于克隆新建）
function openDomainFormWithCopy(domainInfo) {
    const modal = document.getElementById('domainFormModal');
    if (!modal) return;
    const form = document.getElementById('domainForm');
    const title = modal.querySelector('h2');
    const warningEl = document.getElementById('domainFillWarning');
    form.reset();

    if (warningEl) { warningEl.style.display = 'none'; }

    // 克隆信息，但域名留空（新建模式）
    title.textContent = '克隆域名';
    document.getElementById('editOriginalDomain').value = '';
    document.getElementById('domain').value = '';
    document.getElementById('domain').disabled = false;
    document.getElementById('registrationDate').value = domainInfo.registrationDate || '';
    document.getElementById('expirationDate').value = domainInfo.expirationDate || '';
    document.getElementById('system').value = domainInfo.system || '';
    document.getElementById('systemURL').value = domainInfo.systemURL || '';
    document.getElementById('registerAccount').value = domainInfo.registerAccount || '';
    initGroupsTags(domainInfo.groups || '');

    // 续费周期信息
    const renewalPeriodEl = document.getElementById('renewalPeriod');
    const renewalUnitEl = document.getElementById('renewalUnit');
    renewalPeriodEl.value = domainInfo.renewalPeriod || '';
    renewalUnitEl.value = domainInfo.renewalUnit || 'year';

    // 聚焦到域名输入框
    document.getElementById('domain').focus();
    updateFormRequiredStatus(''); // 空域名状态下更新提示
    modal.style.display = 'block';
}

// 动态切换表单必填项的提示
function updateFormRequiredStatus(domainValue) {
    const domainValueTrimmed = domainValue.trim();
    const isPrimary = isPrimaryDomain(domainValueTrimmed);
    const requiredFields = ['registrationDate', 'expirationDate', 'system', 'systemURL'];
    const warningEl = document.getElementById('domainFillWarning');
    const originalDomain = document.getElementById('editOriginalDomain').value;
    const domainExists = allDomains.some(d => d.domain === domainValueTrimmed && d.domain !== originalDomain);
    const isPermanent = document.getElementById('isPermanent') ? document.getElementById('isPermanent').checked : false;

    if (isPermanent) {
        const expirationDateEl = document.getElementById('expirationDate');
        if (expirationDateEl) {
            expirationDateEl.style.display = 'none';
        }
        requiredFields.forEach(id => {
            const el = document.getElementById(id);
            if (el) { el.required = false; }
        });
        if (warningEl) {
            warningEl.textContent = '永久域名无需填写到期时间';
            warningEl.style.color = '#2ecc71';
            warningEl.style.display = 'block';
        }
        return;
    }

    const expirationDateEl = document.getElementById('expirationDate');
    if (expirationDateEl) {
        expirationDateEl.style.display = 'block';
    }

    if (!domainValueTrimmed) {
        if (warningEl) { warningEl.style.display = 'none'; }
        requiredFields.forEach(id => {
            const el = document.getElementById(id);
            if (el) { el.required = true; el.placeholder = '二级域名必填'; }
        });
        return;
    }
    
    if (domainExists) {
        if (warningEl) {
            warningEl.textContent = '域名已存在，请勿重复添加';
            warningEl.style.color = '#e74c3c'; 
            warningEl.style.display = 'block';
        }
        requiredFields.forEach(id => {
            const el = document.getElementById(id);
            if (el) { el.required = false; el.placeholder = '已存在，无需填写'; }
        });
        return; 
    }

    if (warningEl) { warningEl.style.display = 'block'; }
    if (isPrimary) {
        if (warningEl) {
            warningEl.textContent = '检测为一级域名，可不填写日期和注册商，将使用 WHOIS API 自动获取';
            warningEl.style.color = '#f39c12';
        }
        requiredFields.forEach(id => {
            const el = document.getElementById(id);
            if (el) { el.required = false; el.placeholder = '一级域名可留空'; }
        });
    } else {
        if (warningEl) {
            warningEl.textContent = '检测为二级域名，日期和注册商为必填项, 无法使用 WHOIS API 自动获取';
            warningEl.style.color = '#e74c3c';
        }
        requiredFields.forEach(id => {
            const el = document.getElementById(id);
            if (el) { el.required = true; el.placeholder = '二级域名必填'; }
        });
    }
}

// ===== 分组标签管理 =====

// 获取所有已有分组（去重）
function getAllExistingGroups() {
    const groups = new Set();
    allDomains.forEach(d => {
        (d.groups || '').split(',').map(g => g.trim()).filter(g => g).forEach(g => groups.add(g));
    });
    return Array.from(groups).sort();
}

// 获取当前已选标签
function getCurrentGroupTags() {
    return Array.from(document.querySelectorAll('#groupsTagList .group-tag')).map(t => t.dataset.group);
}

// 更新隐藏 input
function updateGroupsHiddenInput() {
    const tags = getCurrentGroupTags();
    document.getElementById('groups').value = tags.join(', ');
}

// 添加一个分组标签
function addGroupTag(name) {
    name = name.trim();
    if (!name) return;
    const current = getCurrentGroupTags();
    if (current.includes(name)) return;

    const tagList = document.getElementById('groupsTagList');
    const tag = document.createElement('span');
    tag.className = 'group-tag';
    tag.dataset.group = name;
    tag.innerHTML = \`\${name}<span class="group-tag-remove" data-group="\${name}">&times;</span>\`;
    tagList.appendChild(tag);

    tag.querySelector('.group-tag-remove').addEventListener('click', () => removeGroupTag(name));
    tagList.classList.add('has-tags');
    updateGroupsHiddenInput();
}

// 删除一个分组标签
function removeGroupTag(name) {
    const tag = document.querySelector(\`#groupsTagList .group-tag[data-group="\${name}"]\`);
    if (tag) tag.remove();
    const tagList = document.getElementById('groupsTagList');
    if (!tagList.querySelector('.group-tag')) tagList.classList.remove('has-tags');
    updateGroupsHiddenInput();
}

// 初始化分组标签
function initGroupsTags(groupsStr) {
    const tagList = document.getElementById('groupsTagList');
    tagList.innerHTML = '';
    tagList.classList.remove('has-tags');
    if (groupsStr) {
        groupsStr.split(',').map(g => g.trim()).filter(g => g).forEach(g => addGroupTag(g));
    }
    updateGroupsHiddenInput();
}

// 显示分组下拉列表
function showGroupsDropdown(filter) {
    const dropdown = document.getElementById('groupsDropdown');
    const allGroups = getAllExistingGroups();
    const currentTags = getCurrentGroupTags();
    const filtered = filter
        ? allGroups.filter(g => g.includes(filter) && !currentTags.includes(g))
        : allGroups.filter(g => !currentTags.includes(g));

    if (filtered.length === 0) {
        dropdown.style.display = 'none';
        return;
    }

    dropdown.innerHTML = filtered.map(g =>
        \`<div class="autocomplete-dropdown-item" data-group="\${g}">\${g}</div>\`
    ).join('');
    dropdown.style.display = 'block';
}

// 隐藏分组下拉列表
function hideGroupsDropdown() {
    document.getElementById('groupsDropdown').style.display = 'none';
}

// ===== 注册商下拉 =====

// 获取所有已有注册商名称
function getAllExistingSystems() {
    const systems = new Set();
    allDomains.forEach(d => {
        if (d.system) systems.add(d.system);
    });
    return Array.from(systems).sort();
}

// 获取所有已有注册商地址
function getAllExistingSystemURLs() {
    const urls = new Set();
    allDomains.forEach(d => {
        if (d.systemURL) urls.add(d.systemURL);
    });
    return Array.from(urls).sort();
}

// 获取所有已有注册账号
function getAllExistingRegisterAccounts() {
    const accounts = new Set();
    allDomains.forEach(d => {
        if (d.registerAccount) accounts.add(d.registerAccount);
    });
    return Array.from(accounts).sort();
}

// 显示注册商下拉
function showAutocompleteDropdown(inputId, dropdownId, dataFn) {
    const input = document.getElementById(inputId);
    const dropdown = document.getElementById(dropdownId);
    const allItems = dataFn();
    const filter = input.value.toLowerCase();
    const filtered = filter
        ? allItems.filter(item => item.toLowerCase().includes(filter))
        : allItems;

    if (filtered.length === 0) {
        dropdown.style.display = 'none';
        return;
    }

    dropdown.innerHTML = filtered.map(item =>
        \`<div class="autocomplete-dropdown-item" data-value="\${item}">\${item}</div>\`
    ).join('');
    dropdown.style.display = 'block';
}

// 隐藏注册商下拉
function hideAutocompleteDropdown(dropdownId) {
    document.getElementById(dropdownId).style.display = 'none';
}

// 08-renewal.js — 续费模态框逻辑

// 打开续费模态框
function openRenewModal(domainInfo) {
    const overlay = document.getElementById('renewOverlay');
    if (!overlay) return;

    // 设置域名显示
    document.getElementById('renewDomainName').textContent = domainInfo.domain;

    // 默认值：续费1年
    document.getElementById('renewDuration').value = 1;
    document.getElementById('renewUnitSelect').value = 'year';

    // 存储当前操作的域名数据
    overlay.dataset.domain = domainInfo.domain;

    overlay.style.display = 'flex';
}

// 关闭续费模态框
function closeRenewModal() {
    const overlay = document.getElementById('renewOverlay');
    if (overlay) overlay.style.display = 'none';
}

// 提交续费
async function submitRenew() {
    const overlay = document.getElementById('renewOverlay');
    const domain = overlay.dataset.domain;
    const duration = parseInt(document.getElementById('renewDuration').value);
    const unit = document.getElementById('renewUnitSelect').value;

    if (!domain) return;

    if (!duration || duration < 1) {
        showAlert('请输入有效的续费时长');
        return;
    }

    try {
        const result = await renewDomain(domain, duration, unit);
        closeRenewModal();

        const unitLabel = unit === 'year' ? '年' : '月';
        showSuccess(\`\${domain} 已续费\${duration}\${unitLabel}\\n到期时间：\${result.newExpirationDate}\`);

        lastOperatedDomain = domain;
        await fetchDomains();
    } catch (error) {
        showError('续费失败: ' + error.message);
    }
}

// 05-filters.js — 分组、搜索过滤、状态筛选

function applyFiltersAndSearch() {
    const commonFilters = (domain) => {
        const domainGroups = (domain.groups || '').split(',').map(g => g.trim()).filter(g => g);
        const domainLevel = getDomainLevel(domain.domain);
        const isPermanent = domain.isPermanent || false;
        let groupMatch = true;

        if (currentGroup === '一级域名') {
            groupMatch = domainLevel === '一级域名';
        } else if (currentGroup === '二级域名') {
            groupMatch = domainLevel === '二级域名';
        } else if (currentGroup === '未分组') {
            groupMatch = domainGroups.length === 0;
        } else if (currentGroup === '永久域名') {
            groupMatch = isPermanent;
        } else if (currentGroup !== '全部') {
            groupMatch = domainGroups.includes(currentGroup);
        }
        if (!groupMatch) return false;

        // 搜索过滤
        const searchTerm = currentSearchTerm.toLowerCase();
        if (searchTerm) {
            return (
                domain.domain.toLowerCase().includes(searchTerm) || // 域名
                (domain.system || '').toLowerCase().includes(searchTerm) || // 注册商
                (domain.registerAccount || '').toLowerCase().includes(searchTerm) || // 注册账号
                (domain.groups || '').toLowerCase().includes(searchTerm) || // 分组
                (isPermanent ? '永久'.includes(searchTerm) : false)
            );
        }
        return true;
    };
    
    // 计算 domainsForSummary
    const domainsForSummary = allDomains.filter(commonFilters);
    renderSummary(domainsForSummary);

    // 计算 currentFilteredDomains
    currentFilteredDomains = domainsForSummary.filter(domain => {
        const isPermanent = domain.isPermanent || false;
        const { statusText } = getDomainStatus(domain.expirationDate, isPermanent, domain.alertDays);
        if (!prefs.showPermanent && isPermanent) { return false; }
        if (currentStatusFilter === '' || currentStatusFilter === '全部') { return true; }
        if (isPermanent) {
            if (currentStatusFilter === '永久') { return true; }
            return false;
        }
        
        if (currentStatusFilter === '正常') {
            return (statusText === '正常' || statusText === '将到期');
        } else {
            return (statusText === currentStatusFilter);
        }
    });

    renderDomainCards();
}

// 处理概览卡片点击事件
function handleSummaryClick(e) {
    const clickedCard = e.currentTarget;
    const filterValue = clickedCard.dataset.filter;

    // 移除所有卡片的 active 状态
    document.querySelectorAll('#summary .summary-card').forEach(card => {
        card.classList.remove('active');
    });

    clickedCard.classList.add('active'); // 为当前点击的卡片添加 active 状态
    currentStatusFilter = filterValue; // 更新状态筛选变量
    currentGroup = '全部'; // 将分组筛选重置为"全部"

    // 移除分组标签的 active 状态
    document.querySelectorAll('#groupTabs .tab-btn').forEach(tab => {
        tab.classList.remove('active');
    });
    // 重新激活 "全部" 标签
    const allTab = document.querySelector('#groupTabs .tab-btn[data-group="全部"]');
    if (allTab) { allTab.classList.add('active'); }

    currentPage = 1; // 重置页码并应用新的筛选
    applyFiltersAndSearch();
}

// 处理分组标签点击事件
function handleTabClick(e) {
    const clickedTab = e.target;
    if (!clickedTab.classList.contains('tab-btn')) {
        return;
    }

    // 移除所有标签的 active 类
    const allTabs = document.querySelectorAll('#groupTabs .tab-btn');
    allTabs.forEach(tab => {
        tab.classList.remove('active');
    });

    // 为当前点击的标签添加 active 类
    clickedTab.classList.add('active');

    // 清除概览卡片的筛选状态
    currentStatusFilter = '';
    const allSummaryCards = document.querySelectorAll('#summary .summary-card');
    allSummaryCards.forEach(card => {
        card.classList.remove('active');
    });

    // 更新全局变量并应用筛选
    currentGroup = clickedTab.dataset.group;
    currentPage = 1; // 切换分组后回到第一页
    applyFiltersAndSearch();
}

// 06-init.js — 事件监听和初始化


function handlePermanentDomainChange(isPermanent) {
    const expirationDateEl = document.getElementById('expirationDate');
    const renewalPeriodEl = document.getElementById('renewalPeriod');
    const renewalUnitEl = document.getElementById('renewalUnit');
    const warningEl = document.getElementById('domainFillWarning');
    
    if (isPermanent) {
        if (expirationDateEl) {
            expirationDateEl.style.display = 'none';
        }
        if (renewalPeriodEl) renewalPeriodEl.value = '';
        if (renewalUnitEl) renewalUnitEl.value = 'year';
        const renewalGroup = document.querySelector('.renewal-group');
        if (renewalGroup) {
            renewalGroup.style.display = 'none';
        }
        if (warningEl) {
            warningEl.textContent = '永久域名无需填写到期时间';
            warningEl.style.color = '#2ecc71';
            warningEl.style.display = 'block';
        }
        updateFormRequiredStatus(document.getElementById('domain').value);
    } else {
        if (expirationDateEl) {
            expirationDateEl.style.display = 'block';
        }
        const renewalGroup = document.querySelector('.renewal-group');
        if (renewalGroup) {
            renewalGroup.style.display = 'flex';
        }
        updateFormRequiredStatus(document.getElementById('domain').value);
    }
}

window.addEventListener('load', async () => {
    loadPrefs();
    applyPrefs();
    initSettingsUI();
    await fetchConfig();
    setSiteBg(globalConfig.bgimgURL);
    applyPrefs();
    await fetchDomains();

    if (IS_ADMIN) {
        // 管理模式：绑定管理按钮事件
        document.getElementById('addDomainBtn').addEventListener('click', () => openDomainForm());
        document.getElementById('exportDataBtn').addEventListener('click', exportData);
        document.getElementById('importDataBtn').addEventListener('click', importData);

        // 全选按钮：勾选/取消当前页面所有可见卡片
        document.getElementById('selectAllBtn').addEventListener('click', () => {
            const checkboxes = document.querySelectorAll('#domainList .card-checkbox');
            const allChecked = Array.from(checkboxes).every(cb => cb.checked);
            checkboxes.forEach(cb => cb.checked = !allChecked);
        });

        // 批量删除按钮
        document.getElementById('batchDeleteBtn').addEventListener('click', () => {
            const checked = document.querySelectorAll('#domainList .card-checkbox:checked');
            const domains = Array.from(checked).map(cb => cb.dataset.domain);
            batchDeleteDomains(domains);
        });

            // 永久域名复选框事件
        const isPermanentCheckbox = document.getElementById('isPermanent');
        if (isPermanentCheckbox) {
            isPermanentCheckbox.addEventListener('change', function() {
                handlePermanentDomainChange(this.checked);
            });
        }

        // 注册时间/续费周期 自动计算到期时间
        const registrationDateEl = document.getElementById('registrationDate');
        const renewalPeriodEl = document.getElementById('renewalPeriod');
        const renewalUnitEl = document.getElementById('renewalUnit');
        const domainEl = document.getElementById('domain');
        const calculationElements = [registrationDateEl, renewalPeriodEl, renewalUnitEl];
        calculationElements.forEach(el => {
            if (el) {
                el.addEventListener('change', calculateExpirationDate);
                el.addEventListener('input', calculateExpirationDate);
            }
        });
        if (domainEl) {
            domainEl.addEventListener('input', (e) => {
                updateFormRequiredStatus(e.target.value);
            });
        }
    // 退出登录按钮
        document.getElementById('logoutBtn').addEventListener('click', () => {
            window.location.href = '/logout';
        });

        // 模态框事件
        const modal = document.getElementById('domainFormModal');
        if (modal) {
            modal.querySelector('.close-btn').addEventListener('click', () => modal.style.display = 'none');
            window.addEventListener('click', (event) => {
                if (event.target === modal) { modal.style.display = 'none'; }
            });
            document.getElementById('domainForm').addEventListener('submit', submitDomainForm);
        }

        // 续费弹窗事件
        const renewOverlay = document.getElementById('renewOverlay');
        if (renewOverlay) {
            document.getElementById('renewCancelBtn').addEventListener('click', closeRenewModal);
            document.getElementById('renewConfirmBtn').addEventListener('click', submitRenew);
            renewOverlay.addEventListener('click', (event) => {
                if (event.target === renewOverlay) closeRenewModal();
            });
        }

        // 分组标签输入事件
        const groupsInput = document.getElementById('groupsInput');
        if (groupsInput) {
            groupsInput.addEventListener('focus', () => {
                showGroupsDropdown(groupsInput.value);
            });
            groupsInput.addEventListener('input', (e) => {
                showGroupsDropdown(e.target.value);
            });
            groupsInput.addEventListener('keydown', (e) => {
                if (e.key === ' ' || e.key === ',') {
                    e.preventDefault();
                    const val = e.target.value.replace(/,/g, '').trim();
                    if (val) {
                        addGroupTag(val);
                        e.target.value = '';
                        hideGroupsDropdown();
                    }
                }
                if (e.key === 'Enter') {
                    const val = e.target.value.trim();
                    if (val) {
                        e.preventDefault();
                        addGroupTag(val);
                        e.target.value = '';
                        hideGroupsDropdown();
                    }
                }
                if (e.key === 'Backspace' && !e.target.value) {
                    const tags = getCurrentGroupTags();
                    if (tags.length > 0) removeGroupTag(tags[tags.length - 1]);
                }
            });
            groupsInput.addEventListener('blur', () => {
                setTimeout(hideGroupsDropdown, 200);
            });
            // 点击下拉选项
            document.getElementById('groupsDropdown').addEventListener('click', (e) => {
                const item = e.target.closest('.autocomplete-dropdown-item');
                if (item) {
                    addGroupTag(item.dataset.group);
                    groupsInput.value = '';
                    hideGroupsDropdown();
                    groupsInput.focus();
                }
            });
        }

        // 注册商名称下拉事件
        const systemInput = document.getElementById('system');
        if (systemInput) {
            systemInput.addEventListener('focus', () => showAutocompleteDropdown('system', 'systemDropdown', getAllExistingSystems));
            systemInput.addEventListener('input', () => showAutocompleteDropdown('system', 'systemDropdown', getAllExistingSystems));
            systemInput.addEventListener('blur', () => setTimeout(() => hideAutocompleteDropdown('systemDropdown'), 200));
            document.getElementById('systemDropdown').addEventListener('click', (e) => {
                const item = e.target.closest('.autocomplete-dropdown-item');
                if (item) {
                    systemInput.value = item.dataset.value;
                    hideAutocompleteDropdown('systemDropdown');
                    systemInput.focus();
                }
            });
        }

        // 注册商地址下拉事件
        const systemURLInput = document.getElementById('systemURL');
        if (systemURLInput) {
            systemURLInput.addEventListener('focus', () => showAutocompleteDropdown('systemURL', 'systemURLDropdown', getAllExistingSystemURLs));
            systemURLInput.addEventListener('input', () => showAutocompleteDropdown('systemURL', 'systemURLDropdown', getAllExistingSystemURLs));
            systemURLInput.addEventListener('blur', () => setTimeout(() => hideAutocompleteDropdown('systemURLDropdown'), 200));
            document.getElementById('systemURLDropdown').addEventListener('click', (e) => {
                const item = e.target.closest('.autocomplete-dropdown-item');
                if (item) {
                    systemURLInput.value = item.dataset.value;
                    hideAutocompleteDropdown('systemURLDropdown');
                    systemURLInput.focus();
                }
            });
        }

        // 注册账号下拉事件
        const registerAccountInput = document.getElementById('registerAccount');
        if (registerAccountInput) {
            registerAccountInput.addEventListener('focus', () => showAutocompleteDropdown('registerAccount', 'registerAccountDropdown', getAllExistingRegisterAccounts));
            registerAccountInput.addEventListener('input', () => showAutocompleteDropdown('registerAccount', 'registerAccountDropdown', getAllExistingRegisterAccounts));
            registerAccountInput.addEventListener('blur', () => setTimeout(() => hideAutocompleteDropdown('registerAccountDropdown'), 200));
            document.getElementById('registerAccountDropdown').addEventListener('click', (e) => {
                const item = e.target.closest('.autocomplete-dropdown-item');
                if (item) {
                    registerAccountInput.value = item.dataset.value;
                    hideAutocompleteDropdown('registerAccountDropdown');
                    registerAccountInput.focus();
                }
            });
        }

    } else {
        // 公开模式：登录按钮跳转 /admin
        document.getElementById('loginBtn').addEventListener('click', () => {
            window.location.href = '/admin';
        });
    }

    // 公共事件：搜索框（两种模式都有）
    const searchBox = document.getElementById('searchBox');
    if (searchBox) {
        let searchTimeout;
        searchBox.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                currentSearchTerm = e.target.value.trim();
                currentPage = 1;
                applyFiltersAndSearch();
            }, 300);
        });
    }

    // 公共事件：分组标签（两种模式都有）
    const groupTabs = document.getElementById('groupTabs');
    if (groupTabs) {
        groupTabs.addEventListener('click', handleTabClick);
    }
});

`;
