import { HTML_CSS } from './style.js';
import { HTML_JS } from './script.js';
import { buildPrefsBootScript } from './prefs.js';

// 导出页脚生成函数
export function generateFooter(githubURL, blogURL, blogName) {
    const currentYear = new Date().getFullYear();
    const startYear = 2025;
    const yearText = currentYear === startYear 
        ? `Copyright © ${startYear}`
        : `Copyright © ${startYear}-${currentYear}`;
    
    return `
        <div class="footer">
            <p><span>${yearText} Yutian81</span><span>|</span>
                <a href="${githubURL}" target="_blank"><i class="fab fa-github"></i> Github</a><span>|</span>
                <a href="${blogURL}" target="_blank"><i class="fas fa-blog"></i> ${blogName}</a>
            </p>
        </div>
    `;
}

export function HTML_TEMPLATE (siteName, siteIcon, bgimgURL, githubURL, blogURL, blogName, isAdmin = true) {
    const footerHTML = generateFooter(githubURL, blogURL, blogName);
    const prefsBoot = buildPrefsBootScript();
    
    return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${siteName}</title>
    <link id="faviconLink" rel="icon" href="${siteIcon}" type="image/png">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" />
    <script>${prefsBoot}</script>
    <style>
        ${HTML_CSS}
    </style>
</head>
<body>
    <script>
        // 注入前端运行模式：本部署仅使用管理模式，isAdmin 默认为 true
        const IS_ADMIN = ${isAdmin};
    </script>

    <div class="header">
        <h1 id="siteTitle"><i class="fas fa-clock"></i> ${siteName}</h1>
        <div class="action-buttons">
            <button id="settingsBtn" class="action-btn settings-btn"><i class="fas fa-sliders-h"></i> 设置</button>
            <button id="addDomainBtn" class="action-btn add-btn"><i class="fas fa-plus"></i> 添加域名</button>
            <button id="selectAllBtn" class="action-btn select-btn"><i class="fas fa-check-square"></i> 全选</button>
            <button id="batchDeleteBtn" class="action-btn del-btn"><i class="fas fa-trash"></i> 删除</button>
            <button id="exportDataBtn" class="action-btn export-btn"><i class="fas fa-download"></i> 导出数据</button>
            <button id="importDataBtn" class="action-btn import-btn"><i class="fas fa-upload"></i> 导入数据</button>
            <input type="file" id="importFileInput" accept=".json" style="display: none;">
            <button id="logoutBtn" class="action-btn logout-btn"><i class="fas fa-sign-out-alt"></i> 退出</button>
        </div>
    </div>

    <div id="domainFormModal" class="modal">
        <div class="modal-content">
            <span class="close-btn">&times;</span>
            <h2>添加/编辑域名</h2>
            <form id="domainForm">
                <input type="hidden" id="editOriginalDomain">
                <label for="domain"><i class="fa fa-globe"></i> 域名</label>
                <input type="text" id="domain" placeholder="例如: example.com 或 example.com.cn" required>

                <div id="domainFillWarning" class="form-warning"></div>

                <label for="registrationDate"><i class="fa fa-calendar"></i> 注册时间 (YYYY-MM-DD)</label>
                <input type="date" id="registrationDate" required>

                <label for="renewalPeriod"><i class="fas fa-history"></i> 续费周期 (可选)</label>
                <div class="renewal-group">
                    <input type="number" id="renewalPeriod" min="1" max="100" placeholder="例如: 1, 填写后会自动计算到期时间" value="">
                    <select id="renewalUnit">
                        <option value="year">年</option>
                        <option value="month">月</option>
                    </select>
                </div>

                <label for="expirationDate"><i class="fa fa-calendar"></i> 到期时间 (YYYY-MM-DD)</label>
                <input type="date" id="expirationDate" required>

                <div class="permanent-checkbox">
                    <label>
                        <input type="checkbox" id="isPermanent"> 
                        <span>永久域名（无到期时间）</span>
                    </label>
                </div>

                <label for="system"><i class="fa fa-registered"></i> 注册商名称</label>
                <div class="autocomplete-field">
                    <input type="text" id="system" placeholder="例如: cloudflare" autocomplete="off">
                    <i class="fas fa-chevron-down autocomplete-arrow"></i>
                    <div class="autocomplete-dropdown" id="systemDropdown"></div>
                </div>

                <label for="systemURL"><i class="fa fa-link"></i> 注册商地址</label>
                <div class="autocomplete-field">
                    <input type="url" id="systemURL" placeholder="例如: https://dash.cloudflare.com" autocomplete="off">
                    <i class="fas fa-chevron-down autocomplete-arrow"></i>
                    <div class="autocomplete-dropdown" id="systemURLDropdown"></div>
                </div>

                <label for="registerAccount"><i class="fa fa-user"></i> 注册账号 (可选)</label>
                <div class="autocomplete-field">
                    <input type="text" id="registerAccount" placeholder="例如: admin@example.com" autocomplete="off">
                    <i class="fas fa-chevron-down autocomplete-arrow"></i>
                    <div class="autocomplete-dropdown" id="registerAccountDropdown"></div>
                </div>

                <label for="groups"><i class="fa fa-tags"></i> 分组 (可选)</label>
                <div class="groups-field">
                    <div class="groups-tag-list" id="groupsTagList"></div>
                    <div class="groups-input-wrap">
                        <input type="text" id="groupsInput" placeholder="输入分组名称或选择已有分组" autocomplete="off">
                        <i class="fas fa-chevron-down groups-arrow"></i>
                        <div class="autocomplete-dropdown" id="groupsDropdown"></div>
                    </div>
                    <input type="hidden" id="groups" value="">
                </div>

                <label for="alertDays"><i class="fas fa-bell"></i> 提醒节点（剩余天数，可选）</label>
                <input type="text" id="alertDays" placeholder="留空仅用全局；填写的节点与全局合并，如 180,90" autocomplete="off">
                <small class="field-hint">不同注册商的免费续期窗口不同，可在这里单独设定；填写的节点会与全局 ALERT_DAYS 合并生效。</small>

                <label for="note"><i class="fas fa-comment-dots"></i> 备注（可选）</label>
                <input type="text" id="note" maxlength="200" placeholder="例如：免费续期窗口 90 天，到期前 30 天可操作" autocomplete="off">

                <button type="submit"><i class="fa fa-save"></i> 保存</button>
            </form>
        </div>
    </div>

    <div id="renewOverlay" class="toast-overlay" style="display:none;">
        <div class="toast-card">
            <div class="toast-icon"><i class="fas fa-sync-alt" style="color:#186db3;"></i></div>
            <div class="renew-line">
                <span id="renewDomainName">example.com</span>
                <span>&nbsp;续费时长</span>
            </div>
            <div class="renew-line">
                <input type="number" id="renewDuration" min="1" value="1">
                <select id="renewUnitSelect">
                    <option value="year">年</option>
                    <option value="month">月</option>
                </select>
            </div>
            <div class="toast-actions">
                <button class="toast-btn toast-btn-cancel" id="renewCancelBtn">取消</button>
                <button class="toast-btn toast-btn-primary" id="renewConfirmBtn">确定</button>
            </div>
        </div>
    </div>

    <div id="settingsModal" class="modal">
        <div class="modal-content settings-content">
            <span class="close-btn" id="settingsCloseBtn">&times;</span>
            <h2><i class="fas fa-sliders-h"></i> 个性化设置</h2>

            <div class="settings-tabs" id="settingsTabs">
                <button type="button" class="settings-tab active" data-panel="appearance"><i class="fas fa-palette"></i> 外观</button>
                <button type="button" class="settings-tab" data-panel="background"><i class="fas fa-image"></i> 背景</button>
                <button type="button" class="settings-tab" data-panel="list"><i class="fas fa-list"></i> 列表</button>
                <button type="button" class="settings-tab" data-panel="site"><i class="fas fa-server"></i> 站点</button>
            </div>

            <div class="settings-body">
                <section class="settings-panel active" data-panel="appearance">
                    <div class="settings-row">
                        <label for="setTheme">主题模式</label>
                        <select id="setTheme">
                            <option value="light">浅色</option>
                            <option value="dark">深色</option>
                            <option value="system">跟随系统</option>
                        </select>
                    </div>
                    <div class="settings-row">
                        <label>主题色</label>
                        <div class="color-swatches" id="setAccentSwatches">
                            <button type="button" class="swatch" data-color="#186db3" style="--sw:#186db3" title="默认蓝"></button>
                            <button type="button" class="swatch" data-color="#0f9b8e" style="--sw:#0f9b8e" title="青绿"></button>
                            <button type="button" class="swatch" data-color="#7c3aed" style="--sw:#7c3aed" title="紫"></button>
                            <button type="button" class="swatch" data-color="#e11d48" style="--sw:#e11d48" title="玫红"></button>
                            <button type="button" class="swatch" data-color="#ea580c" style="--sw:#ea580c" title="橙"></button>
                            <button type="button" class="swatch" data-color="#16a34a" style="--sw:#16a34a" title="绿"></button>
                            <input type="color" id="setAccent" value="#186db3" title="自定义主题色">
                        </div>
                    </div>
                    <div class="settings-row">
                        <label for="setFontSize">界面字号 <span class="settings-value" id="setFontSizeValue">16px</span></label>
                        <input type="range" id="setFontSize" min="13" max="18" step="1" value="16">
                    </div>
                    <div class="settings-row">
                        <label for="setDensity">卡片密度</label>
                        <select id="setDensity">
                            <option value="comfortable">舒适</option>
                            <option value="compact">紧凑</option>
                        </select>
                    </div>
                    <div class="settings-row">
                        <label for="setCardOpacity">卡片不透明度 <span class="settings-value" id="setCardOpacityValue">30%</span></label>
                        <input type="range" id="setCardOpacity" min="30" max="100" step="5" value="30">
                    </div>
                    <div class="settings-row settings-row-inline">
                        <label for="setBlur">毛玻璃效果</label>
                        <label class="switch"><input type="checkbox" id="setBlur" checked><span class="switch-track"></span></label>
                    </div>
                    <details class="settings-advanced">
                        <summary>高级：自定义 CSS</summary>
                        <textarea id="setCustomCss" rows="6" placeholder=".domain-card { border-radius: 12px; }"></textarea>
                        <p class="settings-hint">只在本浏览器生效。写错可能导致页面异常，可用“恢复默认”清空。</p>
                    </details>
                </section>

                <section class="settings-panel" data-panel="background">
                    <div class="settings-row">
                        <label for="setBgMode">背景模式</label>
                        <select id="setBgMode">
                            <option value="default">站点默认背景图</option>
                            <option value="color">纯色（推荐阅读）</option>
                            <option value="image">自定义图片</option>
                        </select>
                    </div>
                    <div class="settings-row">
                        <label>纯色背景</label>
                        <div class="color-swatches" id="setBgColorSwatches">
                            <button type="button" class="swatch" data-color="#e9eceb" style="--sw:#e9eceb" title="浅灰"></button>
                            <button type="button" class="swatch" data-color="#ffffff" style="--sw:#ffffff" title="纯白"></button>
                            <button type="button" class="swatch" data-color="#f6f2e8" style="--sw:#f6f2e8" title="米白"></button>
                            <button type="button" class="swatch" data-color="#e8f1f8" style="--sw:#e8f1f8" title="浅蓝"></button>
                            <button type="button" class="swatch" data-color="#eaf3ec" style="--sw:#eaf3ec" title="浅绿"></button>
                            <button type="button" class="swatch" data-color="#2b2f36" style="--sw:#2b2f36" title="深灰"></button>
                            <input type="color" id="setBgColor" value="#e9eceb" title="自定义背景色">
                        </div>
                    </div>
                    <div class="settings-row">
                        <label for="setBgImage">自定义图片地址</label>
                        <input type="url" id="setBgImage" placeholder="https://example.com/bg.webp">
                    </div>
                    <div class="settings-row">
                        <label for="setOverlay">背景遮罩浓度 <span class="settings-value" id="setOverlayValue">30%</span></label>
                        <input type="range" id="setOverlay" min="0" max="80" step="5" value="30">
                        <p class="settings-hint">在背景图上叠一层白色（深色主题为黑色）遮罩，浓度越高文字越清晰。</p>
                    </div>
                </section>

                <section class="settings-panel" data-panel="list">
                    <div class="settings-row">
                        <label for="setPageSize">每页条数</label>
                        <select id="setPageSize">
                            <option value="12">12</option>
                            <option value="24">24</option>
                            <option value="48">48</option>
                            <option value="96">96</option>
                        </select>
                    </div>
                    <div class="settings-row">
                        <label for="setSortBy">默认排序</label>
                        <select id="setSortBy">
                            <option value="expiry">到期优先</option>
                            <option value="domain">域名 A-Z</option>
                            <option value="system">按注册商</option>
                        </select>
                    </div>
                    <div class="settings-row">
                        <label for="setDefaultGroup">默认分组</label>
                        <select id="setDefaultGroup">
                            <option value="全部">全部</option>
                            <option value="一级域名">一级域名</option>
                            <option value="二级域名">二级域名</option>
                            <option value="未分组">未分组</option>
                            <option value="永久域名">永久域名</option>
                        </select>
                    </div>
                    <div class="settings-row">
                        <label for="setAlertDays">临期高亮天数</label>
                        <input type="number" id="setAlertDays" min="1" max="365" step="1" value="30">
                        <p class="settings-hint">仅影响本页面的“将到期”标记，不影响 Telegram 的提醒节奏。</p>
                    </div>
                    <div class="settings-row settings-row-inline">
                        <label for="setShowSummary">显示顶部概览卡</label>
                        <label class="switch"><input type="checkbox" id="setShowSummary" checked><span class="switch-track"></span></label>
                    </div>
                    <div class="settings-row settings-row-inline">
                        <label for="setShowPermanent">显示永久域名</label>
                        <label class="switch"><input type="checkbox" id="setShowPermanent" checked><span class="switch-track"></span></label>
                    </div>
                </section>

                <section class="settings-panel" data-panel="site">
                    <p class="settings-hint">站点设置保存在 KV，对所有访问者生效；保存成功后页面会自动刷新。</p>
                    <div class="settings-row">
                        <label for="setSiteName">站点名称</label>
                        <input type="text" id="setSiteName" maxlength="60">
                    </div>
                    <div class="settings-row">
                        <label for="setSiteIcon">站点图标地址</label>
                        <input type="url" id="setSiteIcon" placeholder="https://...">
                    </div>
                    <div class="settings-row">
                        <label for="setSiteBgimg">默认背景图地址</label>
                        <input type="url" id="setSiteBgimg" placeholder="https://...">
                    </div>
                    <div class="settings-row">
                        <label for="setSiteGithub">页脚 GitHub 地址</label>
                        <input type="url" id="setSiteGithub" placeholder="https://github.com/...">
                    </div>
                    <div class="settings-row">
                        <label for="setSiteBlog">页脚博客地址</label>
                        <input type="url" id="setSiteBlog" placeholder="https://...">
                    </div>
                    <div class="settings-row">
                        <label for="setSiteBlogName">页脚博客名称</label>
                        <input type="text" id="setSiteBlogName" maxlength="40">
                    </div>
                </section>
            </div>

            <div class="settings-actions">
                <button type="button" class="settings-reset" id="settingsResetBtn"><i class="fas fa-undo"></i> 恢复默认</button>
                <div class="settings-actions-right">
                    <button type="button" class="settings-cancel" id="settingsCancelBtn">取消</button>
                    <button type="button" class="settings-save" id="settingsSaveBtn"><i class="fas fa-save"></i> 保存</button>
                </div>
            </div>
        </div>
    </div>

    <div id="summary" class="summary-container"></div>

    <div class="controls-container">
        <div id="groupTabs" class="tabs-container">
            <button class="tab-btn active" data-group="全部">全部</button>
            <button class="tab-btn" data-group="一级域名">一级域名</button>
            <button class="tab-btn" data-group="二级域名">二级域名</button>
            <button class="tab-btn" data-group="未分组">未分组</button>
        </div>
        <div class="search-container">
            <i class="fas fa-search"></i>
            <input type="text" id="searchBox" placeholder="支持全文模糊搜索">
        </div>
    </div>

    <div id="domainList" class="domain-grid"></div>
    <div id="pagination" class="pagination"></div>
    <div id="footer">${footerHTML}</div>

    <script>${HTML_JS}</script>
</body>
</html>
    `;
}
