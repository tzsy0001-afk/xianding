// ====================================================
// 拾迹造游 会场体验版 - 核心逻辑 (修复版)
// ====================================================

const state = {
    currentScreen: 's-login',
    personalityScores: { sharp: 0, romantic: 0, orderly: 0, healing: 0, star: 0 },
    currentQuestion: 0,
    matchedRole: null,
    uploadedPhotos: [],
    isTyping: false
};

const QUESTIONS = [
    {
        title: "开启一场City Walk沉浸式漫游，你最想做的是？",
        options: [
            { text: "提前做攻略，解锁城市隐藏打卡点", type: "sharp" },
            { text: "随心漫步，记录沿途的烟火气", type: "romantic" },
            { text: "不走常规路线，探索小众秘境", type: "star" }
        ]
    },
    {
        title: "面对古城里的历史建筑，你会优先？",
        options: [
            { text: "仔细观察建筑结构，梳理历史脉络", type: "orderly" },
            { text: "用镜头捕捉美感，记录当下心境", type: "romantic" },
            { text: "寻找特殊标记，猜测隐藏线索", type: "sharp" }
        ]
    },
    {
        title: "当你完成一个小任务（如找到指定形状），你更在意？",
        options: [
            { text: "过程很轻松，感受到了满足和愉悦", type: "healing" },
            { text: "是否还有隐藏任务，解锁更多成就", type: "sharp" },
            { text: "完成得是否规范、完整，无遗漏", type: "orderly" }
        ]
    },
    {
        title: "游览时遇到陌生的场景，你的第一反应是？",
        options: [
            { text: "立刻上前探索，感受未知的乐趣", type: "star" },
            { text: "慢慢观察，适应场景后再逐步深入", type: "healing" },
            { text: "先了解背景，再按规律探索", type: "orderly" }
        ]
    },
    {
        title: "你更倾向于用哪种方式记录本次漫游？",
        options: [
            { text: "拍摄照片、写下短句记录情绪", type: "romantic" },
            { text: "整理成清单，记录打卡完成情况", type: "orderly" },
            { text: "拍摄小众视角视频，分享独特经历", type: "star" }
        ]
    },
    {
        title: "面对一个需要解谜的关卡，你会？",
        options: [
            { text: "主动思考，尝试多种方法破解", type: "sharp" },
            { text: "慢慢琢磨，解不出就寻求提示", type: "healing" },
            { text: "按步骤分析，梳理线索条理破解", type: "orderly" }
        ]
    }
];

const ROLES = {
    sharp: { name: "古城探秘侦探", icon: "🔍", desc: "你拥有一双敏锐的锐角之眼...", task: "拍摄 6 张 锐角/三角形照片", need: 6, script: "6枚锐角符文已全部解锁。" },
    orderly: { name: "历史秩序守护者", icon: "⚖️", desc: "你追求规律与方正...", task: "拍摄 5 张 正方形/矩形照片", need: 5, script: "5枚方形符文解锁。" },
    star: { name: "未知秘境冒险家", icon: "🚀", desc: "常规不属于你，星芒才是指引...", task: "拍摄 2 张 五角星/菱形照片", need: 2, script: "2枚星芒符文解锁。" },
    romantic: { name: "城市浪漫记录官", icon: "📷", desc: "你是生活里的诗人...", task: "拍摄 3 张 心形照片", need: 3, script: "3枚心形符文集齐。" },
    healing: { name: "都市治愈漫游者", icon: "🛁", desc: "圆满即是你的初心...", task: "拍摄 4 张 圆形/环形照片", need: 4, script: "4枚圆形符文集齐。" }
};

function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(id);
    if (target) target.classList.add('active');
    state.currentScreen = id;
}

function startPersonalityGame() {
    state.personalityScores = { sharp: 0, romantic: 0, orderly: 0, healing: 0, star: 0 };
    state.currentQuestion = 0;
    renderQuestion();
    showScreen('s-personality-test');
}

function renderQuestion() {
    const q = QUESTIONS[state.currentQuestion];
    document.getElementById('current-q-num').innerText = state.currentQuestion + 1;
    document.getElementById('question-text').innerText = q.title;
    const container = document.getElementById('options-container');
    container.innerHTML = '';
    q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = "w-full p-5 glass-card rounded-2xl text-left font-bold border-2 border-transparent active:border-primary active:bg-orange-50 transition-all";
        btn.innerHTML = `<span class="text-primary mr-2">${String.fromCharCode(65 + idx)}.</span> ${opt.text}`;
        btn.onclick = () => selectOption(opt.type);
        container.appendChild(btn);
    });
}

function selectOption(type) {
    state.personalityScores[type]++;
    if (state.currentQuestion < QUESTIONS.length - 1) {
        state.currentQuestion++;
        renderQuestion();
    } else {
        calculateResult();
    }
}

function calculateResult() {
    const s = state.personalityScores;
    const order = ['sharp', 'orderly', 'star', 'romantic', 'healing'];
    let best = 'sharp';
    order.forEach(type => { if (s[type] > s[best]) best = type; });
    state.matchedRole = ROLES[best];
    document.getElementById('res-title').innerText = state.matchedRole.name;
    document.getElementById('res-icon').innerText = state.matchedRole.icon;
    document.getElementById('res-desc').innerText = state.matchedRole.desc;
    document.getElementById('res-task').innerText = state.matchedRole.task;
    document.getElementById('total-needed').innerText = state.matchedRole.need;
    showScreen('s-personality-result');
}

// 唤起原生相机拍照
function mockUpload() {
    if (!state.matchedRole || state.uploadedPhotos.length >= state.matchedRole.need) return;
    
    const cameraInput = document.getElementById('camera-input');
    cameraInput.click(); // 模拟点击

    cameraInput.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
            // 1. 将文件转为可显示的 URL
            const imageUrl = URL.createObjectURL(file);
            
            // 2. 这里模拟 AI 识别过程（实际开发可在此处调用 DeepSeek API）
            // 提示：你可以在此处加入 Loading 动画显示“AI 正在识别形状...”
            console.log("AI 正在识别照片内容...");
            
            // 3. 识别成功后存入状态
            state.uploadedPhotos.push(imageUrl);
            updatePhotoGrid();
            
            // 4. 清除 input 的值，确保连续拍摄同一物体也能触发 change 事件
            cameraInput.value = '';
        }
    };
}

function updatePhotoGrid() {
    if (!state.matchedRole) return;
    const grid = document.getElementById('photo-grid');
    const count = state.uploadedPhotos.length;
    const need = state.matchedRole.need;

    grid.innerHTML = ''; // 清空当前网格

    // 渲染已上传的照片
    state.uploadedPhotos.forEach((img, i) => {
        const div = document.createElement('div');
        div.className = "aspect-square rounded-3xl relative overflow-hidden shadow-sm border-2 border-white";
        div.innerHTML = `
            <img src="${img}" class="w-full h-full object-cover">
            <div onclick="removePhoto(${i})" class="absolute top-2 right-2 w-7 h-7 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white text-xs">✕</div>
        `;
        grid.appendChild(div);
    });

    // 如果还没达到数量限制，始终显示“拍照”按钮
    if (count < need) {
        const uploadBtn = document.createElement('div');
        uploadBtn.onclick = mockUpload;
        uploadBtn.className = "aspect-square rounded-3xl border-2 border-dashed border-primary/20 bg-white flex flex-col items-center justify-center space-y-2 cursor-pointer active:bg-orange-50";
        uploadBtn.innerHTML = `
            <div class="text-3xl">📸</div>
            <span class="text-xs font-bold text-primary">继续拍摄 (${count}/${need})</span>
        `;
        grid.appendChild(uploadBtn);
    }

    // 更新进度条和按钮状态
    document.getElementById('upload-count').innerText = count;
    document.getElementById('progress-bar').style.width = (count / need) * 100 + '%';
    
    const submitBtn = document.getElementById('btn-submit-capture');
    if (count >= need) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('bg-gray-400', 'opacity-30');
        submitBtn.classList.add('btn-primary');
        // 增加震动反馈（如果手机支持）
        if(navigator.vibrate) navigator.vibrate(50);
    } else {
        submitBtn.disabled = true;
        submitBtn.classList.add('bg-gray-400', 'opacity-30');
        submitBtn.classList.remove('btn-primary');
    }
}
function removePhoto(i) {
    state.uploadedPhotos.splice(i, 1);
    updatePhotoGrid();
}

function generateAIScript() {
    showScreen('s-ai-script');
    const content = document.getElementById('ai-script-content');
    content.innerText = '';
    const text = state.matchedRole.script;
    let i = 0;
    function type() {
        if (i < text.length) {
            content.innerText += text.charAt(i);
            i++;
            setTimeout(type, 50);
        } else {
            document.getElementById('btn-script-next').classList.remove('hidden');
        }
    }
    type();
}

function resetGame() {
    state.uploadedPhotos = [];
    state.personalityScores = { sharp: 0, romantic: 0, orderly: 0, healing: 0, star: 0 };
    state.matchedRole = null;
    showScreen('s-home');
}

function showSettings() { document.getElementById('settingsModal').style.display = 'flex'; }
function hideSettings() { document.getElementById('settingsModal').style.display = 'none'; }