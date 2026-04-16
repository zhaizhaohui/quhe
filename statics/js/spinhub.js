(function(){
    const DEFAULT_SEGMENTS = ["🔥 写周报", "🎮 玩黑神话", "🍕 吃披萨", "🚲 骑车兜风", "📺 追剧", "💤 午休", "✈️ 周末旅行"];
    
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
        if (count === 0) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = "#ccc";
            ctx.fillRect(0,0,canvas.width,canvas.height);
            ctx.fillStyle = "#000";
            ctx.font = "bold 20px sans-serif";
            ctx.fillText("暂无选项", canvas.width/2-70, canvas.height/2);
            return;
        }
        const angleStep = (Math.PI * 2) / count;
        const radius = canvas.width / 2;
        const centerX = radius;
        const centerY = radius;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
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
            ctx.lineWidth = 2.5;
            ctx.stroke();
            ctx.fillStyle = '#fff4e0';
            ctx.font = `bold ${Math.max(12, Math.floor(radius / 8))}px "Segoe UI", "Poppins"`;
            ctx.shadowColor = 'rgba(0,0,0,0)';
            const textAngle = startAngle + angleStep / 2;
            const textRadius = radius * 0.68;
            const x = centerX + Math.cos(textAngle) * textRadius;
            const y = centerY + Math.sin(textAngle) * textRadius;
            let text = segments[i];
            if (text.length > 12) text = text.slice(0, 10) + '..';
            ctx.fillStyle = '#fff4e0';
            ctx.shadowBlur = 2;
            ctx.shadowColor = "#00000080";
            ctx.fillText(text, x - ctx.measureText(text).width/2, y + 6);
            ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius * 0.12, 0, 2 * Math.PI);
        ctx.fillStyle = "#FFD966";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius * 0.07, 0, 2 * Math.PI);
        ctx.fillStyle = "#F4A261";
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
            delBtn.innerHTML = '🗑️';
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
    
    function setCanvasSize() {
        const containerSize = Math.min(window.innerWidth - 60, 550);
        canvas.width = containerSize;
        canvas.height = containerSize;
        canvas.style.width = `${containerSize}px`;
        canvas.style.height = `${containerSize}px`;
        drawWheel();
    }
    
    function init() {
        const loaded = loadFromLocal();
        if (!loaded) {
            setDefaultSegments();
        }
        setCanvasSize();
        drawWheel();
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
    
    window.addEventListener('resize', () => {
        setCanvasSize();
    });
    init();
})();