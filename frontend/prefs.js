// frontend/prefs.js
// 首屏偏好引导脚本：在 <head> 中先于样式执行，避免默认背景/主题闪一下再跳变。
// 真正的偏好读写与设置面板逻辑在 frontend/script.js 中。

export const PREFS_KEY = 'dc_prefs_v1';
export const SITE_BG_CACHE_KEY = 'dc_site_bg';
export const DEFAULT_BG = 'https://pan.811520.xyz/icon/bg_light.webp';

export function buildPrefsBootScript() {
    return [
        '(function(){',
        'try{',
        "var KEY='dc_prefs_v1',SITE_KEY='dc_site_bg',DEFAULT_BG='" + DEFAULT_BG + "';",
        "var p={};try{p=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){p={};}",
        'var root=document.documentElement;',
        'function clamp(n,a,b){n=Number(n);if(!isFinite(n))n=a;return Math.min(b,Math.max(a,n));}',
        "function hex2rgb(h){h=String(h||'').replace('#','');if(h.length===3){h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];}if(!/^[0-9a-fA-F]{6}$/.test(h))return null;return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}",
        "function shade(h,p){var c=hex2rgb(h);if(!c)return h;function f(v){v=Math.round(v);return ('0'+Math.max(0,Math.min(255,v)).toString(16)).slice(-2);}return '#'+f(c[0]+(255-c[0])*p)+f(c[1]+(255-c[1])*p)+f(c[2]+(255-c[2])*p);}",
        'function lum(h){var c=hex2rgb(h);return c?(0.2126*c[0]+0.7152*c[1]+0.0722*c[2])/255:0.9;}',
        "var accent=/^#[0-9a-fA-F]{6}$/.test(p.accent||'')?p.accent:'#186db3';",
        "var theme=p.theme==='dark'||p.theme==='light'?p.theme:(p.theme==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):'light');",
        "var mode=p.bgMode==='color'||p.bgMode==='image'?p.bgMode:'default';",
        'root.dataset.theme=theme;',
        'root.dataset.bgMode=mode;',
        "root.dataset.density=p.density==='compact'?'compact':'comfortable';",
        "root.dataset.blur=p.blur===false?'off':'on';",
        'root.style.fontSize=clamp(p.fontSize||16,13,18)+' + "'px'" + ';',
        "var siteBg='';try{siteBg=localStorage.getItem(SITE_KEY)||'';}catch(e){}if(!siteBg)siteBg=DEFAULT_BG;",
        "var bgColor=/^#[0-9a-fA-F]{6}$/.test(p.bgColor||'')?p.bgColor:'#e9eceb';",
        "var img='';if(mode==='image'){img=String(p.bgImage||'');}else if(mode==='default'){img=siteBg;}",
        "img=String(img).replace(/[\"'\\r\\n]/g,'');",
        "if(img){root.style.setProperty('--bg-image','url('+JSON.stringify(img)+')');}else{root.style.setProperty('--bg-image','none');}",
        "root.style.setProperty('--bg-color',mode==='color'?bgColor:(theme==='dark'?'#14171b':'#e9eceb'));",
        "var ov=mode==='color'?0:clamp(p.overlay,0,80)/100;",
        "root.style.setProperty('--bg-overlay',ov>0?(theme==='dark'?'rgba(0,0,0,'+ov+')':'rgba(255,255,255,'+ov+')'):'transparent');",
        "var headerText,headerShadow;",
        "if(img){headerText='#ffffff';headerShadow='2px 2px 4px rgba(0,0,0,.6)';}else{var darkBase=lum(bgColor)<0.55;headerText=darkBase?'#f5f7fa':'#1f2d3d';headerShadow=darkBase?'1px 1px 3px rgba(0,0,0,.5)':'none';}",
        "if(theme==='dark'){headerText='#f2f4f7';headerShadow=headerShadow==='none'?'1px 1px 3px rgba(0,0,0,.5)':headerShadow;}",
        "root.style.setProperty('--header-text',headerText);",
        "root.style.setProperty('--header-shadow',headerShadow);",
        "var dark=theme==='dark';var op=clamp(p.cardOpacity,30,100)/100;var cardBase=dark?'28,32,38':'255,255,255';var cardA=dark?Math.max(op,0.55):op;",
        "root.style.setProperty('--card-bg','rgba('+cardBase+','+cardA.toFixed(2)+')');",
        "root.style.setProperty('--card-blur',p.blur===false?'none':'blur(10px)');",
        "root.style.setProperty('--panel-bg',dark?'rgba(30,35,42,.95)':'rgba(255,255,255,.92)');",
        "root.style.setProperty('--input-bg',dark?'#1c2128':'#ffffff');",
        "root.style.setProperty('--hover-bg',dark?'rgba(255,255,255,.08)':'#e8f0fe');",
        "if(dark){accent=shade(accent,0.38);}",
        'var c=hex2rgb(accent)||[24,109,179];',
        "root.style.setProperty('--primary',accent);",
        "root.style.setProperty('--primary-hover',shade(accent,dark?0.15:-0.25));",
        "root.style.setProperty('--primary-bg-light','rgba('+c.join(',')+',.2)');",
        "root.style.setProperty('--primary-border','rgba('+c.join(',')+',.35)');",
        '}catch(e){}})();',
    ].join('\n');
}
