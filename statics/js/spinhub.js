(function(){
    const DEFAULT_SEGMENTS = ["🔥 写周报", "🎮 玩游戏", "🍥 吃火锅", "🚲 骑车兜风", "📺 追剧", "💤 睡觉", "✈️ 旅行"];
    
    let segments = [];
    let currentRotation = 0;
    let spinning = false;
    let animationId = null;
    let spinStartTime = 0;
    let spinDuration = 2000;
    let spinTargetRotation = 0;
    
    const canvas = document.getElementById('wheelCanvas');
    const ctx = canvas.getContext('2d');
    const staticResultDiv = document.getElementById('staticResultText');
    
    const colorPalette = [
        '#F94144', '#F9844A', '#F9C74F', '#90BE6D', '#43AA8B', '#4D908E',
        '#577590', '#9B5DE5', '#F15BB5', '#FEE440', '#00BBF9', '#00F5D4',
        '#E36414', '#9C89B8', '#70D6FF', '#FF70A6', '#FF9770', '#FFD670'
    ];
    
    function getSegmentColor(index) {
        return colorPalette[index % colorPalette.length];
    }
    
    function updateResultMessage(message) {
        if (staticResultDiv) {
            staticResultDiv.innerHTML = message;
            staticResultDiv.style.transform = 'scale(1.02)';
            setTimeout(() => { if(staticResultDiv) staticResultDiv.style.transform = ''; }, 200);
        }
    }
    
    function drawWheel() {
        if (!canvas || !ctx) return;
        const count = segments.length;
        // 使用 canvas 实际像素尺寸
        const w = canvas.width;
        const h = canvas.height;
        if (w === 0 || h === 0) return;
        
        if (count === 0) {
            ctx.clearRect(0, 0, w, h);
            ctx.fillStyle = "#ccc";
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = "#000";
            ctx.font = "bold " + Math.max(16, Math.floor(w/15)) + "px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("暂无选项", w/2, h/2);
            return;
        }
        
        const angleStep = (Math.PI * 2) / count;
        const radius = Math.min(w, h) / 2;
        const centerX = w / 2;
        const centerY = h / 2;
        
        ctx.clearRect(0, 0, w, h);
        
        for (let i = 0; i < count; i++) {
            const startAngle = i * angleStep + currentRotation * Math.PI / 180;
            const endAngle = (i + 1) * angleStep + currentRotation * Math.PI / 180;
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, endAngle);
            ctx.fillStyle = getSegmentColor(i);
            ctx.fill();
            ctx.save();
            ctx.shadowBlur = 0;
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = Math.max(2, radius / 80);
            ctx.stroke();
            ctx.fillStyle = '#fff4e0';
            const fontSize = Math.max(11, Math.floor(radius / 9));
            ctx.font = `bold ${fontSize}px "Segoe UI", "Poppins", sans-serif`;
            ctx.shadowColor = 'rgba(0,0,0,0)';
            const textAngle = startAngle + angleStep / 2;
            const textRadius = radius * 0.68;
            const x = centerX + Math.cos(textAngle) * textRadius;
            const y = centerY + Math.sin(textAngle) * textRadius;
            let text = segments[i];
            // 根据半径动态调整文字截断长度
            const maxChars = radius < 100 ? 6 : (radius < 150 ? 8 : 12);
            if (text.length > maxChars) text = text.slice(0, maxChars - 2) + '..';
            ctx.fillStyle = '#fff4e0';
            ctx.shadowBlur = 2;
            ctx.shadowColor = "#00000080";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(text, x, y);
            ctx.restore();
        }
        
        // 中心圆点
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius * 0.1, 0, 2 * Math.PI);
        ctx.fillStyle = "#FFD966";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius * 0.06, 0, 2 * Math.PI);
        ctx.fillStyle = "#F4A261";
        ctx.fill();
        
        // 添加小装饰
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius * 0.03, 0, 2 * Math.PI);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
    }
    
    function getCurrentWinIndex() {
        if (segments.length === 0) return -1;
        const angleStep = (Math.PI * 2) / segments.length;
        const pointerRadian = -Math.PI / 2;
        const rotationRad = (currentRotation * Math.PI) / 180;
        for (let i = 0; i < segments.length; i++) {
            let start = i * angleStep + rotationRad;
            let end = (i+1) * angleStep + rotationRad;
            let normPointer = ((pointerRadian % (2*Math.PI)) + 2*Math.PI) % (2*Math.PI);
            let normStart = ((start % (2*Math.PI)) + 2*Math.PI) % (2*Math.PI);
            let normEnd = ((end % (2*Math.PI)) + 2*Math.PI) % (2*Math.PI);
            if (normStart < normEnd) {
                if (normPointer >= normStart && normPointer < normEnd) return i;
            } else {
                if (normPointer >= normStart || normPointer < normEnd) return i;
            }
        }
        return 0;
    }
    
    function displayWinResult(segmentName) {
        updateResultMessage(`🎉 ${segmentName} 🎉`);
    }
    
    function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }
    
    function animateSpin(now) {
        const elapsed = now - spinStartTime;
        let t = Math.min(1, elapsed / spinDuration);
        const ease = easeOutCubic(t);
        const startRot = window._spinStartRotation;
        const newRotation = startRot + (spinTargetRotation - startRot) * ease;
        currentRotation = newRotation % 360;
        drawWheel();
        if (t < 1) {
            animationId = requestAnimationFrame(animateSpin);
        } else {
            currentRotation = spinTargetRotation % 360;
            drawWheel();
            spinning = false;
            const winIdx = getCurrentWinIndex();
            if(winIdx !== -1 && segments[winIdx]) {
                displayWinResult(segments[winIdx]);
            } else if(segments.length > 0) {
                displayWinResult(segments[0]);
            } else {
                updateResultMessage("请先自定义选项");
            }
            animationId = null;
        }
    }
    
    function startSpin() {
        if (spinning) {
            updateResultMessage("⏳ 正在飞转，别急~");
            return;
        }
        if (!segments.length) {
            updateResultMessage("⚠️ 请先点「自定义选项」添加转盘项");
            return;
        }
        updateResultMessage("🌀 天灵灵地灵灵 🌀");
        const extraRounds = 360 * 8 + Math.random() * 360 * 3;
        const newTotalRotation = currentRotation + extraRounds;
        window._spinStartRotation = currentRotation;
        spinTargetRotation = newTotalRotation;
        spinning = true;
        spinStartTime = performance.now();
        if (animationId) cancelAnimationFrame(animationId);
        animationId = requestAnimationFrame(animateSpin);
    }
    
    const STORAGE_KEY = "custom_wheel_segments_jiuwanle";
    
    function saveToLocal(segmentsData) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(segmentsData));
        } catch(e) {}
    }
    
    function loadFromLocal() {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            try {
                const arr = JSON.parse(raw);
                if (Array.isArray(arr) && arr.length > 0 && arr.every(item => typeof item === 'string' && item.trim() !== "")) {
                    segments = arr.map(s => s.trim());
                    return true;
                }
            } catch(e) {}
        }
        return false;
    }
    
    function setDefaultSegments() {
        segments = [...DEFAULT_SEGMENTS];
    }
    
    // 自定义弹窗逻辑
    const modal = document.getElementById('customModal');
    const modalList = document.getElementById('modalItemsList');
    const addNewBtn = document.getElementById('addNewItemBtn');
    const modalSaveBtn = document.getElementById('modalSaveBtn');
    const modalCancelBtn = document.getElementById('modalCancelBtn');
    const saveCheckbox = document.getElementById('saveToDeviceCheckbox');
    
    let tempSegments = [];
    
    function renderModalItems() {
        modalList.innerHTML = '';
        if (tempSegments.length === 0) {
            const emptyHint = document.createElement('div');
            emptyHint.textContent = "⚠️ 暂无选项，请添加至少2项";
            emptyHint.style.padding = "20px";
            emptyHint.style.textAlign = "center";
            emptyHint.style.color = "#e67e22";
            modalList.appendChild(emptyHint);
            return;
        }
        tempSegments.forEach((item, idx) => {
            const row = document.createElement('div');
            row.className = 'item-row';
            
            const input = document.createElement('input');
            input.type = 'text';
            input.value = item;
            input.placeholder = `选项 ${idx+1}`;
            input.addEventListener('change', (e) => {
                let newVal = e.target.value.trim();
                if (newVal === "") newVal = "未命名";
                tempSegments[idx] = newVal;
                renderModalItems();
            });
            
            const delBtn = document.createElement('button');
            delBtn.className = 'delete-icon-btn';
            delBtn.innerHTML = '🗑️ 删除';
            delBtn.addEventListener('click', () => {
                if (tempSegments.length <= 2) {
                    alert("至少保留2个选项，无法删除");
                    return;
                }
                tempSegments.splice(idx, 1);
                renderModalItems();
            });
            
            row.appendChild(input);
            row.appendChild(delBtn);
            modalList.appendChild(row);
        });
    }
    
    function openCustomModal() {
        tempSegments = [...segments];
        if(tempSegments.length === 0) tempSegments = [...DEFAULT_SEGMENTS];
        renderModalItems();
        saveCheckbox.checked = true;
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
    
    function closeModal() {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }
    
    function applyCustomAndSave() {
        let filtered = tempSegments.map(s => s.trim()).filter(s => s !== "");
        if (filtered.length < 2) {
            alert("至少需要2个有效选项！");
            return;
        }
        segments = filtered;
        if(spinning) {
            cancelAnimationFrame(animationId);
            spinning = false;
        }
        currentRotation = 0;
        drawWheel();
        if (saveCheckbox.checked) {
            saveToLocal(segments);
            updateResultMessage("✨ 转盘已更新 ✨");
        } else {
            updateResultMessage("✏️ 转盘已更新（未保存到设备）");
        }
        closeModal();
    }
    
    // 简介弹窗
    const infoModal = document.getElementById('infoModal');
    const openInfoBtn = document.getElementById('openInfoBtn');
    const closeInfoBtn = document.getElementById('closeInfoBtn');
    
    function openInfo() {
        infoModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
    function closeInfo() {
        infoModal.style.display = 'none';
        document.body.style.overflow = '';
    }
    
    // ========== 关键修复：确保 canvas 在任何设备上都保持正圆 ==========
    function setCanvasSize() {
        // 获取父容器实际可用宽度
        const wrapper = canvas.parentElement;
        const maxSize = Math.min(wrapper.clientWidth - 20, 550);
        // 关键：同时设置 canvas 的像素尺寸和 CSS 尺寸，且宽高相等
        canvas.width = maxSize;
        canvas.height = maxSize;
        canvas.style.width = `${maxSize}px`;
        canvas.style.height = `${maxSize}px`;
        drawWheel();
    }
    
    function init() {
        const loaded = loadFromLocal();
        if (!loaded) {
            setDefaultSegments();
        }
        setCanvasSize();
        updateResultMessage("🎲 纠结啥，转就完了！");
        
        document.getElementById('spinBtn').addEventListener('click', startSpin);
        document.getElementById('customizeBtn').addEventListener('click', openCustomModal);
        canvas.addEventListener('click', startSpin);
        modalCancelBtn.addEventListener('click', closeModal);
        modalSaveBtn.addEventListener('click', applyCustomAndSave);
        addNewBtn.addEventListener('click', () => {
            tempSegments.push("新选项✨");
            renderModalItems();
        });
        openInfoBtn.addEventListener('click', openInfo);
        closeInfoBtn.addEventListener('click', closeInfo);
        infoModal.addEventListener('click', (e) => {
            if (e.target === infoModal) closeInfo();
        });
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }
    
    // 监听窗口大小变化，重新设置 canvas 尺寸
    let resizeTimer;
    window.addEventListener('resize', () => {
        // 防抖处理
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            setCanvasSize();
        }, 100);
    });
    
    init();
})();