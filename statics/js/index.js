document.addEventListener('DOMContentLoaded', () => {
    // Toast 元素
    const toastElement = document.getElementById('customToast');
    const toastMessageSpan = document.getElementById('toastMessage');
    
    function showMessage(message, isError = false) {
        if (toastElement && toastMessageSpan) {
            toastMessageSpan.textContent = message || '✨ 趣味提示';
            toastElement.style.display = 'block';
            if (isError) {
                toastElement.style.background = '#dc2626';
            } else {
                toastElement.style.background = '#1e293b';
            }
            setTimeout(() => {
                toastElement.style.display = 'none';
                toastElement.style.background = '#1e293b';
            }, 2500);
        } else {
            console.log(message);
        }
    }

    let activeFunctions = [];
    let comingFunctions = [];

    async function loadData() {
        try {
            // 注意：路径相对于 HTML 文件（index.html 在根目录）
            const response = await fetch('./statics/js/data.json');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            activeFunctions = data.activeFunctions || [];
            comingFunctions = data.comingFunctions || [];
            renderCards();
        } catch (error) {
            console.error('加载JSON出错:', error);
            showMessage('⚠️ 无法加载 data.json，请检查文件路径', true);
            renderCards();
        }
    }

    // 处理卡片点击 - 支持页面跳转
    function handleCardClick(item, isComing = false) {
        if (isComing) {
            // 实验室功能：显示提示
            showMessage(`🔮 「${item.name}」 正在紧张开发中，敬请期待！\n${item.demoMessage || '更多惊喜在路上'}`);
        } else {
            // 正式功能：检查是否有跳转链接
            if (item.pageUrl && item.pageUrl !== '#' && item.pageUrl !== '') {
                // 有有效链接，执行跳转
                window.location.href = item.pageUrl;
            } else {
                // 没有链接时显示提示
                showMessage(item.demoMessage || `✨ 「${item.name}」 即将开放，请先配置 pageUrl 路径。`);
            }
        }
    }

    function escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function renderCards() {
        const functionsGrid = document.getElementById('functionsGrid');
        const comingGrid = document.getElementById('comingGrid');
        
        if (functionsGrid) {
            if (activeFunctions.length === 0) {
                functionsGrid.innerHTML = '<div class="col-12 text-center py-5">暂无功能数据</div>';
            } else {
                functionsGrid.innerHTML = '';
                activeFunctions.forEach(func => {
                    const col = document.createElement('div');
                    col.className = 'col-sm-6 col-lg-4';
                    col.innerHTML = `
                        <div class="func-card" data-id="${func.id}">
                            <h3>${escapeHtml(func.name)}</h3>
                            <p>${escapeHtml(func.description)}</p>
                            <div class="card-tag">
                                🏷️ ${escapeHtml(func.tag)}
                            </div>
                            <div class="card-action">
                                <span class="launch-link">
                                    体验小功能 →
                                </span>
                            </div>
                        </div>
                    `;
                    const cardDiv = col.querySelector('.func-card');
                    // 点击整张卡片跳转
                    cardDiv.addEventListener('click', (e) => {
                        e.stopPropagation();
                        handleCardClick(func, false);
                    });
                    functionsGrid.appendChild(col);
                });
            }
        }

        if (comingGrid) {
            if (comingFunctions.length === 0) {
                comingGrid.innerHTML = '<div class="col-12 text-center py-4 text-muted">✨ 实验室新玩具准备中...</div>';
            } else {
                comingGrid.innerHTML = '';
                comingFunctions.forEach(item => {
                    const col = document.createElement('div');
                    col.className = 'col-sm-6 col-lg-4';
                    col.innerHTML = `
                        <div class="func-card coming-card">
                            <h3>${escapeHtml(item.name)}</h3>
                            <p>${escapeHtml(item.description)}</p>
                            <div class="card-tag">
                                ⏰ ${escapeHtml(item.tag)}
                            </div>
                            <div class="card-action">
                                <span class="launch-link">
                                    即将开放 ⏳
                                </span>
                            </div>
                        </div>
                    `;
                    const cardDiv = col.querySelector('.func-card');
                    cardDiv.addEventListener('click', (e) => {
                        e.stopPropagation();
                        handleCardClick(item, true);
                    });
                    comingGrid.appendChild(col);
                });
            }
        }
    }

    // 导航事件绑定
    function bindEvents() {
        const navAll = document.getElementById('navAllFunctions');
        const navLab = document.getElementById('navLab');
        const navAbout = document.getElementById('navAbout');
        const footerAbout = document.getElementById('footerAbout');
        const footerFeedback = document.getElementById('footerFeedback');
        const socialTwitter = document.getElementById('socialTwitter');
        const socialGithub = document.getElementById('socialGithub');
        const socialMail = document.getElementById('socialMail');

        if (navAll) navAll.addEventListener('click', (e) => { e.preventDefault(); showMessage('🎉 所有趣味功能都在上方卡片中，点击即可体验！'); });
        if (navLab) navLab.addEventListener('click', (e) => { e.preventDefault(); document.getElementById('labSection')?.scrollIntoView({ behavior: 'smooth' }); });
        if (navAbout) navAbout.addEventListener('click', (e) => { e.preventDefault(); showMessage('🎯 趣味工坊：收集日常创意小工具，全端适配。'); });
        if (footerAbout) footerAbout.addEventListener('click', (e) => { e.preventDefault(); showMessage('📖 趣味工坊 v1.0 — 让网络多一点幽默和色彩。'); });
        if (footerFeedback) footerFeedback.addEventListener('click', (e) => { e.preventDefault(); showMessage('📧 欢迎反馈：xingzhebenhang@outlook.com'); });
        if (socialTwitter) socialTwitter.addEventListener('click', (e) => { e.preventDefault(); showMessage('🐦 Twitter 社区即将开放'); });
        if (socialGithub) socialGithub.addEventListener('click', (e) => { e.preventDefault(); showMessage('🐙 GitHub 开源仓库准备中'); });
        if (socialMail) socialMail.addEventListener('click', (e) => { e.preventDefault(); showMessage('📬 联系作者：xingzhebenhang@outlook.com'); });
    }

    loadData().then(() => bindEvents());
});