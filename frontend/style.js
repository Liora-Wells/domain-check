export const HTML_CSS = `

html {
    background-color: var(--bg-color);
    font-size: 16px;
}

body {
    color: var(--text-color);
    min-height: 100vh;
    background-color: transparent;
}

body::before {
    content: "";
    position: fixed;
    inset: 0;
    z-index: -2;
    background-image: var(--bg-image);
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
}

body::after {
    content: "";
    position: fixed;
    inset: 0;
    z-index: -1;
    background: var(--bg-overlay);
    pointer-events: none;
}

* {
    font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, 
                 "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", 
                 sans-serif;
}

:root {
    --primary: #186db3;
    --primary-hover: #1c5a8a;
    --primary-bg-light: rgba(24, 109, 179, 0.20);
    --danger: #e74c3c;
    --danger-hover: #c0392b;
    --text-color: #333;
    --text-secondary: #555;
    --border-color: #ccc;
    --primary-border: rgba(24, 109, 179, 0.35);
    --on-primary: #ffffff;
    --warning: #b06a00;
    --bg-color: #e9eceb;
    --bg-image: none;
    --bg-overlay: transparent;
    --header-text: #1f2d3d;
    --header-shadow: none;
    --card-bg: rgba(255, 255, 255, 0.3);
    --card-blur: blur(10px);
    --panel-bg: rgba(255, 255, 255, 0.92);
    --input-bg: #ffffff;
    --hover-bg: #e8f0fe;
}

/* 顶部标题和操作按钮 */
.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 30px 0 0 0;
    max-width: 1200px;
    margin: 0 auto;
    color: var(--header-text);
}
.header h1 {
    color: var(--header-text);
    text-shadow: var(--header-shadow);
    display: flex;
    align-items: center;
    gap: 8px;
}
#siteTitle { margin: 0; }
.action-buttons {
    display: flex;
    gap: 10px;
    align-items: center;
    flex-wrap: wrap;
}
.action-btn {
    padding: 10px 15px;
    border-radius: 8px;
    border: none;
    cursor: pointer;
    box-shadow: 2px 4px 4px rgba(0,0,0,0.2);
    transition: background-color 0.3s;
}
.export-btn, .import-btn { background-color: #1eaf5b; color: white; }
.export-btn:hover, .import-btn:hover { background-color: #1c914d; }
.add-btn { background-color: var(--primary); color: var(--on-primary); }
.add-btn:hover { background-color: var(--primary-hover); }
.login-btn { background-color: var(--primary); color: var(--on-primary); }
.login-btn:hover { background-color: var(--primary-hover); }
.logout-btn { background-color: var(--danger); color: white; }
.logout-btn:hover { background-color: var(--danger-hover); }
.select-btn { background-color: #8e44ad; color: white; }
.select-btn:hover { background-color: #7d3c9a; }
.del-btn { background-color: var(--danger); color: white; }
.del-btn:hover { background-color: var(--danger-hover); }

/* 概览卡片样式 */
.summary-container {
    display: flex;
    justify-content: space-around;
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px 0;
    gap: 15px;
}
.summary-card {
    background-color: var(--card-bg);
    backdrop-filter: var(--card-blur);
    -webkit-backdrop-filter: var(--card-blur);
    border-left: 5px solid var(--color);
    padding: 15px 20px;
    border-radius: 8px;
    text-align: center;
    flex-grow: 1;
    box-shadow: 2px 4px 4px rgba(0,0,0,0.2);
    transition: transform 0.3s, box-shadow 0.3s;
    cursor: pointer;
}
.summary-card.active {
    background-color: var(--color-bg);
    color: var(--on-color);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    box-shadow: 2px 4px 4px rgba(0,0,0,0.2);
    transition: all 0.3s ease;
}
.summary-card:hover { transform: translateY(-3px); box-shadow: 0 0 8px rgba(0,0,0,0.25); }
.summary-card[data-filter="全部"] { --color: #186db3; --color-text: #186db3; --color-bg: #186db3; --on-color: #ffffff; }
.summary-card[data-filter="正常"] { --color: #1dab58; --color-text: #127a3d; --color-bg: #127a3d; --on-color: #ffffff; }
.summary-card[data-filter="将到期"] { --color: #f39c12; --color-text: #8a5a00; --color-bg: #b06a00; --on-color: #ffffff; }
.summary-card[data-filter="已到期"] { --color: #e74c3c; --color-text: #b02a1c; --color-bg: #b02a1c; --on-color: #ffffff; }
.summary-card[data-filter="永久"] { --color: #27ae60; --color-text: #177a43; --color-bg: #177a43; --on-color: #ffffff; }
.summary-card h3 { margin: 0 0 5px 0; font-size: 1.1rem; color: var(--color-text); }
.summary-card.active h3 { color: var(--on-color); }
.summary-card p { margin: 0; font-size: 2rem; font-weight: bold; color: var(--color-text); }
.summary-card.active p { color: var(--on-color); }

/* 控制区分组标签和搜索 */
.controls-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px 20px;
    border-radius: 8px;
    max-width: 1160px;
    margin: 0 auto;
    background-color: var(--card-bg);
    backdrop-filter: var(--card-blur);
    -webkit-backdrop-filter: var(--card-blur);
    box-shadow: 2px 4px 4px rgba(0,0,0,0.2);
    margin-bottom: 20px;
}
.tabs-container {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
}
.tab-btn {
    padding: 8px 15px;
    background-color: var(--card-bg);
    backdrop-filter: var(--card-blur);
    -webkit-backdrop-filter: var(--card-blur);
    cursor: pointer;
    border-radius: 8px;
    transition: background-color 0.3s, border-color 0.3s;
    border: none;
}
.tab-btn.active { background-color: var(--primary); color: var(--on-primary); }
.search-container {
    display: flex;
    align-items: center;
    border: 1px solid var(--border-color);
    border-radius: 8px;
    background-color: var(--card-bg);
    backdrop-filter: var(--card-blur);
    -webkit-backdrop-filter: var(--card-blur);
    padding: 5px 10px;
}
#searchBox {
    border: none;
    outline: none;
    padding: 5px;
    font-size: 1rem;
    color: var(--text-color);
    background-color: transparent;
}

/* 域名卡片网格 */
.domain-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    max-width: 1200px;
    margin: 0 auto;
    gap: 20px;
    padding: 0 0 20px 0;
}
.domain-card {
    background-color: var(--card-bg);
    backdrop-filter: var(--card-blur);
    -webkit-backdrop-filter: var(--card-blur);
    padding: 20px;
    border-radius: 8px;
    box-shadow: 2px 4px 4px rgba(0,0,0,0.2);
    transition: transform 0.3s, box-shadow 0.3s;
    display: flex;
    flex-direction: column;
    position: relative;
}
.domain-card:hover { transform: translateY(-3px); box-shadow: 0 0 8px rgba(0,0,0,0.25); }
.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
    border-bottom: 2px solid var(--primary-border);
    padding-bottom: 10px;
}
.card-domain {
    font-size: 1.1rem;
    font-weight: bold;
    color: var(--primary);
    cursor: pointer;
    word-break: break-all;
    transition: color 0.3s ease;
}
.card-domain:hover { color: var(--primary-hover); }
.card-domain-masked {
    font-size: 1.1rem;
    font-weight: bold;
    color: var(--text-secondary);
    word-break: break-all;
}
.card-status {
    padding: 4px 8px;
    margin-left: 8px;
    border-radius: 50px;
    color: #0b1116;
    font-size: 0.8rem;
    line-height: 0.95;
    background-color: var(--status-color);
}
.group-tag {
    display: inline-block;
    padding: 2px 7px;
    margin: 1px 2px;
    border-radius: 50px;
    color: var(--primary-hover);
    font-size: 0.72rem;
    line-height: 1.4;
    background-color: var(--primary-bg-light);
    white-space: nowrap;
}
.group-tag.tag-ungrouped {
    background-color: rgba(150, 150, 150, 0.25);
    color: var(--text-secondary);
}
.group-tags-container {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 2px;
}
.card-info p {
    margin: 5px 0;
    font-size: 0.8rem;
}
.card-info strong {
    color: var(--text-color);
    font-weight: normal;
}
.card-info a {
    color: inherit;
    text-decoration: none;
}
.card-info a:hover {
    text-decoration: underline;
}
.card-info p.card-note {
    color: var(--text-secondary);
    font-size: 0.75rem;
    white-space: pre-wrap;
    word-break: break-word;
}
.modal-content small.field-hint {
    display: block;
    margin: 2px 0 8px;
    color: var(--text-secondary);
    font-size: 0.72rem;
    font-weight: normal;
}
.card-footer {
    margin-top: auto;
    padding-top: 8px;
}
.progress-bar-container {
    background-color: var(--card-bg);
    border-radius: 5px;
    overflow: hidden;
    height: 15px;
    position: relative;
}
.progress-bar {
    height: 100%;
    background-color: var(--status-color);
    transition: width 0.5s ease;
}
.progress-percent-display {
    position: absolute;
    right: 5px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 0.75rem;
    color: var(--text-color);
    background: var(--card-bg);
    border-radius: 4px;
    padding: 0 4px;
    line-height: 1.4;
    z-index: 2;
}
.progress-text {
    font-size: 0.8rem;
    text-align: center;
    margin-top: 5px;
    font-weight: bold;
    color: var(--status-text, var(--text-secondary));
}
.progress-text-permanent { color: var(--status-text); font-weight: bold; }
.status-text-strong { color: var(--status-text, var(--text-color)); font-weight: bold; }

/* 卡片操作按钮区域 */
.card-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 10px;
}
.card-action-icons {
    display: flex;
    gap: 8px;
}
.card-action-icon {
    cursor: pointer;
    font-size: 1rem;
    padding: 4px 6px;
    border-radius: 4px;
    transition: background-color 0.2s, color 0.2s;
}
.card-action-icon:hover {
    background-color: rgba(0,0,0,0.1);
}
.card-checkbox {
    width: 18px;
    height: 18px;
    cursor: pointer;
    accent-color: var(--primary);
    flex-shrink: 0;
}
.edit-icon { color: var(--primary); }
.edit-icon:hover { color: var(--primary-hover); }
.renew-icon { color: #27ae60; }
html[data-theme="dark"] .renew-icon { color: #3ddc84; }
html[data-theme="dark"] .renew-icon:hover { color: #5ce89b; }
.renew-icon:hover { color: #1e8449; }
.delete-icon { color: var(--danger); }
.delete-icon:hover { color: var(--danger-hover); }
.copy-icon { color: #8e44ad; }
html[data-theme="dark"] .copy-icon { color: #c39bd3; }
html[data-theme="dark"] .copy-icon:hover { color: #d7b9e4; }
.copy-icon:hover { color: #7d3c9a; }

.card-permanent-badge {
    padding: 4px 8px;
    margin-left: 8px;
    border-radius: 50px;
    color: #0b1116;
    font-size: 0.8rem;
    line-height: 0.95;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-weight: 500;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    transition: background-color 0.3s, transform 0.2s;
    background: var(--status-color, #27ae60);
}

.card-permanent-badge:hover {
    opacity: 0.9;
    transform: translateY(-1px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}
.card-permanent-badge i {
    font-size: 0.9em;
}

.permanent-checkbox {
    margin: 10px 0;
    padding: 10px;
    background-color: var(--primary-bg-light);
    border-radius: 8px;
    border: 1px solid var(--primary-border);
}

.permanent-checkbox label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: normal;
    font-size: 0.9rem;
    color: var(--text-color);
}

.permanent-checkbox input[type="checkbox"] {
    width: 18px;
    height: 18px;
    cursor: pointer;
    accent-color: var(--primary);
}

/* 分页样式 */
.pagination {
    display: flex;
    justify-content: center;
    align-items: center;
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px 0;
}
.page-btn {
    background-color: var(--card-bg);
    backdrop-filter: var(--card-blur);
    -webkit-backdrop-filter: var(--card-blur);
    padding: 8px 12px;
    margin: 0 4px;
    cursor: pointer;
    color: var(--text-color);
    border-radius: 8px;
}
.page-btn:disabled { color: var(--text-secondary); cursor: default; }
.page-btn.active {
    background-color: var(--primary);
    color: var(--on-primary);
}
.page-dots {
    padding: 8px 6px;
    color: var(--text-secondary);
    font-size: 1.2rem;
}

/* Modal 样式 */
.modal {
    position: fixed;
    z-index: 1000;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    overflow: auto;
    background-color: rgba(0,0,0,0.4);
    display: none;
}
.modal-content {
    color: var(--text-color);
    background: var(--panel-bg);
    backdrop-filter: var(--card-blur);
    -webkit-backdrop-filter: var(--card-blur);
    margin: 5% auto;
    padding: 20px;
    border: 1px solid var(--border-color);
    width: 80%;
    max-width: 500px;
    border-radius: 8px;
    position: relative;
}
.close-btn {
    color: var(--text-secondary);
    float: right;
    font-size: 28px;
    font-weight: bold;
}
.close-btn:hover,
.close-btn:focus {
    color: var(--text-color);
    text-decoration: none;
    cursor: pointer;
}
.modal-content label { display: block; margin-top: 5px; font-weight: bold; }
.modal-content input[type="text"],
.modal-content input[type="date"],
.modal-content input[type="url"],
.modal-content input[type="number"],
.renewal-group input[type="number"],
.renewal-group select {
    width: 100%;
    padding: 10px;
    margin: 5px 0 15px 0;
    display: inline-block;
    border: 1px solid var(--border-color);
    border-radius: 8px;
    box-sizing: border-box;
    background-color: var(--input-bg);
    color: var(--text-color);
}
.renewal-group { display: flex; gap: 10px; }
.renewal-group input[type="number"] { flex-grow: 1; }
.renewal-group select { width: 120px; flex-shrink: 0; cursor: pointer; }
.form-warning {
    font-size: 0.85rem;
    color: var(--warning);
    margin-bottom: 10px;
    min-height: 18px;
}

/* 分组标签选择器 */
.groups-field {
    margin: 5px 0 15px 0;
}
.groups-tag-list {
    display: none;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 6px;
    min-height: 0;
}
.groups-tag-list.has-tags {
    display: flex;
    margin-bottom: 6px;
}
.groups-tag-list .group-tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 6px 2px 8px;
    margin: 0;
    font-size: 0.75rem;
    background-color: var(--primary-bg-light);
    border-radius: 50px;
    color: var(--primary-hover);
    line-height: 1.5;
}
.group-tag-remove {
    cursor: pointer;
    font-size: 0.85rem;
    line-height: 1;
    opacity: 0.8;
    transition: opacity 0.2s;
}
.group-tag-remove:hover {
    opacity: 1;
}
.groups-input-wrap {
    position: relative;
}
.groups-input-wrap input[type="text"] {
    width: 100%;
    padding: 8px 10px;
    margin: 0;
    border: 1px solid var(--border-color);
    border-radius: 6px;
    font-size: 0.9rem;
    box-sizing: border-box;
    outline: none;
    background-color: var(--input-bg);
    color: var(--text-color);
}
.groups-input-wrap input[type="text"]:focus {
    border-color: var(--primary);
}
.groups-arrow, .autocomplete-arrow {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none;
    color: var(--text-secondary);
    font-size: 0.7rem;
}

/* 注册商下拉选择器 */
.autocomplete-field {
    position: relative;
    margin: 5px 0 15px 0;
}
.autocomplete-field input[type="text"],
.autocomplete-field input[type="url"] {
    width: 100%;
    padding: 10px 30px 10px 10px !important;
    margin: 0 !important;
    box-sizing: border-box;
}
.autocomplete-dropdown {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    max-height: 160px;
    overflow-y: auto;
    background: var(--panel-bg);
    border: 1px solid var(--border-color);
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.12);
    z-index: 10;
}
.autocomplete-dropdown-item {
    padding: 6px 12px;
    cursor: pointer;
    font-size: 0.85rem;
    color: var(--text-color);
    line-height: 1.3;
    transition: background-color 0.15s;
}
.autocomplete-dropdown-item:hover {
    background-color: var(--hover-bg);
    color: var(--primary);
}

.modal-content button[type="submit"] {
    background-color: var(--primary);
    font-size: 16px;
    color: white;
    padding: 10px 20px;
    margin: 8px 0;
    border: none;
    cursor: pointer;
    width: 100%;
    border-radius: 8px;
}

.footer {
    background-color: transparent;
    color: var(--text-color);
    font-size: 0.8rem;
    width: 100%;
    text-align: center;
    padding: 10px 0;
    margin-bottom: 20px;
}
.footer p {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 8px;
    margin: 0;
}
.footer a {
    color: var(--text-color);
    text-decoration: none;
    transition: color 0.3s ease;
    white-space: nowrap;
}
.footer a:hover {
    color: var(--primary);
}

/* --- 自定义提示框（替换 alert/confirm） --- */
.toast-overlay {
    display: none;
    position: fixed;
    z-index: 2000;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0,0,0,0.35);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    justify-content: center;
    align-items: center;
}
.toast-card {
    background: var(--panel-bg);
    backdrop-filter: var(--card-blur);
    -webkit-backdrop-filter: var(--card-blur);
    border: 1px solid var(--border-color);
    border-radius: 8px;
    padding: 30px 35px 25px;
    max-width: 400px;
    width: 85%;
    text-align: center;
    box-shadow: 0 8px 32px rgba(0,0,0,0.18);
    animation: toastFadeIn 0.25s ease;
}
@keyframes toastFadeIn {
    from { opacity: 0; transform: scale(0.92) translateY(10px); }
    to { opacity: 1; transform: scale(1) translateY(0); }
}
.toast-icon {
    font-size: 3rem;
    margin-bottom: 12px;
    line-height: 1;
}
.toast-message {
    font-size: 1rem;
    color: var(--text-color);
    margin-bottom: 20px;
    line-height: 2;
    word-break: break-word;
    white-space: pre-line;
}
.toast-actions {
    display: flex;
    gap: 12px;
    justify-content: center;
}
.toast-btn {
    padding: 10px 28px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-size: 0.95rem;
    font-weight: 600;
    transition: background-color 0.2s, transform 0.1s;
}
.toast-btn:active {
    transform: scale(0.97);
}
.toast-btn-primary {
    background-color: var(--primary);
    color: white;
}
.toast-btn-primary:hover {
    background-color: var(--primary-hover);
}
.toast-btn-cancel {
    background-color: var(--hover-bg);
    color: var(--text-secondary);
}
.toast-btn-cancel:hover {
    background-color: var(--border-color);
}

/* 续费弹窗两行布局 */
.renew-line {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    margin-bottom: 16px;
    flex-wrap: wrap;
    font-size: 1rem;
    color: var(--text-color);
}
.renew-line:last-child {
    margin-bottom: 20px;
}
.renew-line #renewDomainName {
    font-weight: bold;
}
.renew-line input[type="number"] {
    width: 160px;
    padding: 6px 8px;
    border: 1px solid var(--border-color);
    border-radius: 6px;
    font-size: 0.95rem;
    text-align: center;
    background-color: var(--input-bg);
    color: var(--text-color);
}
.renew-line select {
    width: 80px;
    padding: 6px 8px;
    border: 1px solid var(--border-color);
    border-radius: 6px;
    font-size: 0.95rem;
    cursor: pointer;
    background-color: var(--input-bg);
    color: var(--text-color);
}

/* --- 主题与阅读密度 --- */
html[data-theme="dark"] {
    --text-color: #e6e9ee;
    --text-secondary: #a8b0ba;
    --border-color: #3a414b;
    --danger-hover: #ff6b5a;
    --on-primary: #0b1116;
    --warning: #ffc978;
}
html[data-theme="dark"] .summary-card h3,
html[data-theme="dark"] .summary-card p { text-shadow: none; }
html[data-theme="dark"] .card-action-icon:hover { background-color: rgba(255, 255, 255, 0.12); }
html[data-theme="dark"] .group-tag.tag-ungrouped { background-color: rgba(255, 255, 255, 0.12); }
html[data-theme="dark"] .card-permanent-badge { box-shadow: none; }
html[data-theme="dark"] .modal-content,
html[data-theme="dark"] .toast-card { border-color: rgba(255, 255, 255, 0.12); }
html[data-theme="dark"] .summary-card[data-filter="全部"] { --color: #4aa3e0; --color-text: #6cb8ee; --color-bg: #4aa3e0; --on-color: #0b1116; }
html[data-theme="dark"] .summary-card[data-filter="正常"] { --color: #3ddc84; --color-text: #5ce89b; --color-bg: #3ddc84; --on-color: #0b1116; }
html[data-theme="dark"] .summary-card[data-filter="将到期"] { --color: #ffb547; --color-text: #ffc978; --color-bg: #ffb547; --on-color: #0b1116; }
html[data-theme="dark"] .summary-card[data-filter="已到期"] { --color: #ff6b5a; --color-text: #ff9385; --color-bg: #ff6b5a; --on-color: #0b1116; }
html[data-theme="dark"] .summary-card[data-filter="永久"] { --color: #34d17a; --color-text: #5ce89b; --color-bg: #34d17a; --on-color: #0b1116; }

/* 域名状态色板：同一状态在浅色与深色下各有一套文字色 */
.domain-card[data-status="normal"] { --status-color: #2ecc71; --status-text: #177a43; }
.domain-card[data-status="expiring"] { --status-color: #f39c12; --status-text: #8a5a00; }
.domain-card[data-status="expired"] { --status-color: #e74c3c; --status-text: #b02a1c; }
.domain-card[data-status="permanent"] { --status-color: #27ae60; --status-text: #177a43; }
.domain-card[data-status="unknown"] { --status-color: #95a5a6; --status-text: #566366; }
html[data-theme="dark"] .domain-card[data-status="normal"] { --status-color: #3ddc84; --status-text: #5ce89b; }
html[data-theme="dark"] .domain-card[data-status="expiring"] { --status-color: #ffb547; --status-text: #ffc978; }
html[data-theme="dark"] .domain-card[data-status="expired"] { --status-color: #ff6b5a; --status-text: #ff9385; }
html[data-theme="dark"] .domain-card[data-status="permanent"] { --status-color: #34d17a; --status-text: #5ce89b; }
html[data-theme="dark"] .domain-card[data-status="unknown"] { --status-color: #a3b1b3; --status-text: #c2cbcd; }

html[data-density="compact"] .domain-card { padding: 12px 14px; }
html[data-density="compact"] .domain-grid { gap: 12px; }
html[data-density="compact"] .card-info p { margin: 3px 0; font-size: 0.75rem; }
html[data-density="compact"] .card-header { margin-bottom: 8px; padding-bottom: 6px; }
html[data-density="compact"] .card-footer { padding-top: 4px; }
html[data-density="compact"] .summary-card { padding: 10px 14px; }
html[data-density="compact"] .summary-card p { font-size: 1.6rem; }

/* --- 个性化设置面板 --- */
.settings-content { max-width: 620px; }
.settings-content h2 { margin: 0 0 16px; color: var(--text-color); font-size: 1.25rem; }
.settings-tabs {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    border-bottom: 1px solid var(--border-color);
    padding-bottom: 10px;
    margin-bottom: 14px;
}
.settings-tab {
    background: transparent;
    border: none;
    padding: 7px 12px;
    border-radius: 6px;
    cursor: pointer;
    color: var(--text-secondary);
    font-size: 0.88rem;
    transition: background-color 0.2s, color 0.2s;
}
.settings-tab:hover { background: var(--hover-bg); color: var(--primary); }
.settings-tab.active { background: var(--primary); color: var(--on-primary); }
.settings-body { max-height: min(58vh, 520px); overflow-y: auto; padding-right: 4px; }
.settings-panel { display: none; }
.settings-panel.active { display: block; }
.settings-row { margin-bottom: 15px; }
.settings-content .settings-row > label {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 0 0 6px 0;
    font-weight: 600;
    font-size: 0.88rem;
    color: var(--text-color);
}
.settings-row-inline { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.settings-row-inline > label:first-child { margin-bottom: 0; }
.settings-value { font-weight: normal; color: var(--primary); font-size: 0.82rem; }
.settings-content select,
.settings-content input[type="text"],
.settings-content input[type="url"],
.settings-content input[type="number"],
.settings-content textarea {
    width: 100%;
    padding: 8px 10px;
    border: 1px solid var(--border-color);
    border-radius: 6px;
    box-sizing: border-box;
    background-color: var(--input-bg);
    color: var(--text-color);
    font-size: 0.9rem;
    font-family: inherit;
}
.settings-content textarea {
    resize: vertical;
    margin-top: 8px;
    font-family: ui-monospace, Consolas, monospace;
    font-size: 0.8rem;
    line-height: 1.5;
}
.settings-content input[type="range"] { width: 100%; margin: 0; accent-color: var(--primary); }
.settings-content input[type="color"] {
    width: 34px;
    height: 30px;
    padding: 0;
    border: 1px solid var(--border-color);
    border-radius: 6px;
    background: none;
    cursor: pointer;
}
.color-swatches { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.swatch {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.8);
    box-shadow: 0 0 0 1px var(--border-color);
    background: var(--sw);
    cursor: pointer;
    padding: 0;
    transition: transform 0.15s, box-shadow 0.15s;
}
.swatch:hover { transform: scale(1.1); }
.swatch.active { box-shadow: 0 0 0 2px var(--primary); transform: scale(1.12); }
.settings-hint { margin: 6px 0 0; font-size: 0.75rem; color: var(--text-secondary); line-height: 1.5; }
.settings-advanced { margin-top: 8px; border-top: 1px dashed var(--border-color); padding-top: 10px; }
.settings-advanced summary { cursor: pointer; font-size: 0.85rem; color: var(--text-secondary); }
.settings-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-top: 16px;
    border-top: 1px solid var(--border-color);
    padding-top: 14px;
}
.settings-actions-right { display: flex; gap: 10px; }
.settings-reset, .settings-cancel, .settings-save {
    padding: 8px 16px;
    border-radius: 6px;
    border: none;
    cursor: pointer;
    font-size: 0.88rem;
    transition: background-color 0.2s;
}
.settings-reset { background: transparent; color: var(--text-secondary); }
.settings-reset:hover { color: var(--danger); }
.settings-cancel { background: var(--hover-bg); color: var(--text-color); }
.settings-save { background: var(--primary); color: var(--on-primary); }
.settings-save:hover { background: var(--primary-hover); }
.settings-btn { background-color: var(--primary); color: var(--on-primary); }
.settings-btn:hover { background-color: var(--primary-hover); }

/* 开关 */
.settings-content .switch {
    position: relative;
    display: inline-block;
    width: 44px;
    height: 24px;
    margin: 0;
    flex-shrink: 0;
    font-weight: normal;
}
.switch input { opacity: 0; width: 0; height: 0; }
.switch-track {
    position: absolute;
    inset: 0;
    background: var(--border-color);
    border-radius: 24px;
    transition: background-color 0.2s;
    cursor: pointer;
}
.switch-track::before {
    content: "";
    position: absolute;
    width: 18px;
    height: 18px;
    left: 3px;
    top: 3px;
    background: #fff;
    border-radius: 50%;
    transition: transform 0.2s;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
}
.switch input:checked + .switch-track { background: var(--primary); }
.switch input:checked + .switch-track::before { transform: translateX(20px); }
.switch input:focus-visible + .switch-track { outline: 2px solid var(--primary); outline-offset: 2px; }

@media (max-width: 768px) {
    .modal-content.settings-content { width: 94%; margin: 4% auto; }
    .settings-body { max-height: 62vh; }
    .settings-content h2 { font-size: 1.1rem; }
}

/* --- 移动端优化 --- */
@media (max-width: 768px) {
    .header, .summary-container, .controls-container, .domain-grid, .pagination { max-width: 95%; margin: 0 auto; }
    .header { flex-direction: column; }
    .header h1 { font-size: 1.8rem; margin-bottom: 10px; }
    .action-buttons { width: 100%; margin-top: 10px; justify-content: center; }
    .action-btn { flex-grow: 1; text-align: center; font-size: 0.85rem; padding: 8px 10px; }

    .summary-container { flex-direction: column; padding: 12px 0; gap: 10px; }
    .summary-card { padding: 10px 15px; }
    .summary-card p { font-size: 1.5rem; }

    .controls-container { flex-direction: column; padding: 12px 0; margin-bottom: 12px; }
    .tabs-container { width: auto; padding: 0 12px; margin: 0; justify-content: center; }
    .tab-btn { flex-grow: 1; font-size: 0.9rem; }
    .search-container { width: auto; align-self: stretch; margin: 10px 12px 0 12px; padding: 5px 12px; }

    .domain-grid { grid-template-columns: repeat(auto-fill, minmax(95%, 1fr));  gap: 12px; }
    .card-header { align-items: flex-start; gap: 5px; }
    .card-status { align-self: flex-start; }
    .card-permanent-badge { align-self: flex-start; margin-top: 2px; }

    .modal-content { margin: 6% auto; padding: 15px; }
    .toast-card { margin: 20px; padding: 15px; }

    .footer p { font-size: 0.7rem; gap: 6px; }
}
`;