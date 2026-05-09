const tabs = [
  ["home", "总览", "首"],
  ["tasks", "任务", "任"],
  ["checkin", "打卡", "打"],
  ["team", "战队", "队"],
  ["rank", "榜单", "榜"],
  ["achievements", "成就", "章"],
  ["profile", "我的", "我"],
];

const tasks = [
  {
    id: "morning-run",
    title: "晨跑唤醒 2 公里",
    scene: "操场 / 校园绿道",
    duration: 18,
    calories: 140,
    points: 80,
    difficulty: "标准",
    reason: "你最近晚间运动较多，AI建议今天用低强度晨跑提高连续性。",
    tags: ["有氧", "可组队", "低门槛"],
  },
  {
    id: "dorm-core",
    title: "宿舍核心燃脂 12 分钟",
    scene: "宿舍 / 空教室",
    duration: 12,
    calories: 90,
    points: 60,
    difficulty: "轻量",
    reason: "适合课间碎片时间，不依赖器械，降低今天放弃运动的概率。",
    tags: ["碎片时间", "无器械", "安静"],
  },
  {
    id: "team-badminton",
    title: "战队羽毛球双打",
    scene: "体育馆",
    duration: 35,
    calories: 210,
    points: 110,
    difficulty: "挑战",
    reason: "你的战队本周差 320 分进入前三，组队运动可获得额外贡献。",
    tags: ["社交", "团队加成", "周赛"],
  },
  {
    id: "stretch-reset",
    title: "久坐恢复拉伸",
    scene: "图书馆外 / 宿舍",
    duration: 8,
    calories: 35,
    points: 35,
    difficulty: "轻量",
    reason: "检测到今天课程密集，安排恢复任务避免计划中断。",
    tags: ["恢复", "低压力", "连续天数保护"],
  },
];

const members = [
  ["你", "队长", 1280, 6, "冲刺中"],
  ["林同学", "晨跑搭子", 1160, 9, "已打卡"],
  ["周同学", "力量担当", 980, 4, "待提醒"],
  ["陈同学", "羽球搭子", 920, 5, "已打卡"],
];

const basePersonalRank = [
  ["林同学", 1460, "+180", "西区三舍"],
  ["你", 1280, "+140", "西区三舍"],
  ["许同学", 1210, "+95", "经管一班"],
  ["陈同学", 1180, "+110", "西区三舍"],
  ["吴同学", 1090, "+70", "软件二班"],
];

const baseTeamRank = [
  ["经管一班", 8950, "+860"],
  ["西区三舍", 8420, "+720"],
  ["软件二班", 8110, "+690"],
  ["羽球社A队", 7720, "+610"],
];

const baseAchievements = [
  ["first-checkin", "今日开局", "完成一次运动打卡", 0, 1, "燃"],
  ["seven-streak", "七日不断电", "连续运动 7 天", 6, 7, "连"],
  ["team-boost", "战队贡献者", "为战队贡献 8500 分", 8420, 8500, "队"],
  ["social-push", "拉满气氛", "提醒 3 位队友完成运动", 2, 3, "社"],
  ["top-three", "冲进前三", "战队进入校园周榜前三", 2, 3, "冠"],
  ["healthy-semester", "健康学期", "本月累计运动 18 次", 13, 18, "健"],
];

let state = {
  activeTab: "home",
  toast: "AI已为你安排今日任务，完成后可帮助战队冲进前三。",
  hasCheckedIn: false,
  selectedTaskId: "morning-run",
  score: 1280,
  streak: 6,
  teamScore: 8420,
  completedCount: 13,
};

const root = document.getElementById("root");

function selectedTask() {
  return tasks.find((task) => task.id === state.selectedTaskId) || tasks[0];
}

function personalRank() {
  return basePersonalRank
    .map((item) => (item[0] === "你" ? ["你", state.score, state.hasCheckedIn ? "+220" : item[2], item[3]] : item))
    .sort((a, b) => b[1] - a[1]);
}

function teamRank() {
  return baseTeamRank
    .map((item) => (item[0] === "西区三舍" ? ["西区三舍", state.teamScore, state.hasCheckedIn ? "+820" : item[2]] : item))
    .sort((a, b) => b[1] - a[1]);
}

function achievements() {
  return baseAchievements.map((item) => {
    if (item[0] === "first-checkin") return [...item.slice(0, 3), state.hasCheckedIn ? 1 : 0, item[4], item[5]];
    if (item[0] === "seven-streak") return [...item.slice(0, 3), state.streak, item[4], item[5]];
    if (item[0] === "team-boost") return [...item.slice(0, 3), state.teamScore, item[4], item[5]];
    if (item[0] === "healthy-semester") return [...item.slice(0, 3), state.completedCount, item[4], item[5]];
    return item;
  });
}

function completeCheckin(task = selectedTask()) {
  if (state.hasCheckedIn) {
    state.toast = "今日已完成打卡，继续运动会计入额外训练记录。";
    render();
    return;
  }
  state.hasCheckedIn = true;
  state.selectedTaskId = task.id;
  state.score += task.points;
  state.streak += 1;
  state.teamScore += task.points + 40;
  state.completedCount += 1;
  state.toast = `打卡成功：${task.title}，个人 +${task.points} 分，战队贡献 +${task.points + 40} 分。`;
  render();
}

function setTab(tab) {
  state.activeTab = tab;
  render();
}

function metric(label, value, detail, icon) {
  return `<article class="metric-card"><div class="metric-icon mini-icon">${icon}</div><span>${label}</span><strong>${value}</strong><p>${detail}</p></article>`;
}

function panelHeader(icon, title, action) {
  return `<div class="panel-header"><div><span class="mini-icon small">${icon}</span><h2>${title}</h2></div><span>${action}</span></div>`;
}

function taskSummary(task) {
  return `<article class="task-summary">
    <div class="task-head"><span class="difficulty ${task.difficulty}">${task.difficulty}</span><strong>+${task.points} 分</strong></div>
    <h3>${task.title}</h3>
    <p>${task.reason}</p>
    <div class="task-meta"><span>${task.duration} 分钟</span><span>${task.calories} 千卡</span><span>${task.scene}</span></div>
  </article>`;
}

function sectionIntro(icon, title, desc) {
  return `<header class="section-intro"><div class="section-icon mini-icon">${icon}</div><div><p class="eyebrow">功能模块</p><h2>${title}</h2><p>${desc}</p></div></header>`;
}

function homePage() {
  const task = selectedTask();
  const teams = teamRank();
  const position = teams.findIndex((team) => team[0] === "西区三舍") + 1;
  const progress = Math.min(100, Math.round((state.teamScore / 9000) * 100));
  return `<section class="page-grid">
    <div class="hero-panel">
      <div class="hero-copy">
        <p class="eyebrow">今日运动作战室</p>
        <h2>${state.hasCheckedIn ? "今日已为战队贡献一波分数" : "离战队前三还差一次有效打卡"}</h2>
        <p>AI把运动拆成低压力任务，并用战队PK、连续天数和徽章反馈，把“想运动”变成“今天就完成”。</p>
        <div class="button-row">
          <button class="primary-button" data-action="complete" type="button">${state.hasCheckedIn ? "查看今日战果" : "快捷完成打卡"}</button>
          <button class="secondary-button" data-tab="tasks" type="button">查看AI任务</button>
        </div>
      </div>
      <div class="phone-preview" aria-label="运动数据预览">
        <div class="phone-topline"><span>西区三舍</span><strong>周赛 #${position}</strong></div>
        <div class="progress-ring" style="background: radial-gradient(circle at center, #fff 0 52%, transparent 54%), conic-gradient(var(--green) 0 ${progress}%, #e8eadf ${progress}% 100%);"><span>${progress}%</span></div>
        <p>本周战队目标 9000 分</p>
      </div>
    </div>
    <div class="metric-grid">
      ${metric("个人积分", state.score.toLocaleString(), "校园个人榜实时计算", "分")}
      ${metric("连续天数", `${state.streak} 天`, "第 7 天可解锁徽章", "火")}
      ${metric("战队贡献", state.teamScore.toLocaleString(), "周赛目标 9000 分", "队")}
      ${metric("本月完成", `${state.completedCount} 次`, "健康学期进度 72%", "月")}
    </div>
    <div class="content-columns">
      <section class="panel">${panelHeader("AI", "AI推荐任务", "按时间、体能和战队缺口生成")}${taskSummary(task)}<button class="wide-button" data-tab="checkin" type="button">去打卡</button></section>
      <section class="panel">${panelHeader("PK", "战队周赛", "宿舍 / 班级 / 社团均可组队")}
        <div class="team-progress"><div><span>西区三舍</span><strong>${state.teamScore.toLocaleString()} / 9000</strong></div><div class="bar"><span style="width:${Math.min(100, (state.teamScore / 9000) * 100)}%"></span></div></div>
        <div class="mini-rank">${teams.slice(0, 3).map((team, index) => `<div class="${team[0] === "西区三舍" ? "highlight-row" : ""}"><span>#${index + 1}</span><strong>${team[0]}</strong><em>${team[1]}</em></div>`).join("")}</div>
      </section>
    </div>
  </section>`;
}

function tasksPage() {
  return `<section class="page-stack">
    ${sectionIntro("AI", "AI运动任务板", "结合课程时间、地点成本、当前连续天数和战队排名，把运动拆成今天更容易完成的任务。")}
    <div class="task-grid">${tasks.map((task) => `<article class="task-card ${state.selectedTaskId === task.id ? "selected" : ""}">
      <div class="task-head"><span class="difficulty ${task.difficulty}">${task.difficulty}</span><strong>+${task.points} 分</strong></div>
      <h3>${task.title}</h3><p>${task.reason}</p>
      <div class="task-meta"><span>${task.duration} 分钟</span><span>${task.calories} 千卡</span><span>${task.scene}</span></div>
      <div class="tag-row">${task.tags.map((tag) => `<span>${tag}</span>`).join("")}</div>
      <div class="button-row compact"><button class="secondary-button" data-select-task="${task.id}" type="button">设为今日任务</button><button class="primary-button" data-check-task="${task.id}" type="button">去打卡</button></div>
    </article>`).join("")}</div>
  </section>`;
}

function checkinPage() {
  const task = selectedTask();
  return `<section class="page-stack">
    ${sectionIntro("打", "运动打卡", "模拟真实产品中的轻量打卡流程：选择任务、确认运动证据、立即获得个人与战队反馈。")}
    <div class="checkin-layout">
      <section class="panel">${panelHeader("选", "选择今日任务", "支持运动前切换")}<div class="radio-list">${tasks.map((item) => `<button class="${task.id === item.id ? "radio-card active" : "radio-card"}" data-select-task="${item.id}" type="button"><span>${item.title}</span><strong>+${item.points}</strong></button>`).join("")}</div></section>
      <section class="panel checkin-card">${panelHeader("证", "打卡确认", "原型中使用模拟上传")}
        <div class="upload-zone"><span class="mini-icon big">动</span><strong>${task.title}</strong><span>${task.duration} 分钟 · ${task.calories} 千卡 · ${task.scene}</span></div>
        <div class="reward-strip"><div><span>个人积分</span><strong>+${task.points}</strong></div><div><span>战队贡献</span><strong>+${task.points + 40}</strong></div><div><span>连续天数</span><strong>${state.hasCheckedIn ? state.streak : state.streak + 1} 天</strong></div></div>
        <button class="primary-button large" data-action="complete" type="button">${state.hasCheckedIn ? "今日已打卡" : "确认完成打卡"}</button>
      </section>
    </div>
  </section>`;
}

function teamPage() {
  const teams = teamRank();
  const position = teams.findIndex((team) => team[0] === "西区三舍") + 1;
  return `<section class="page-stack">
    ${sectionIntro("队", "西区三舍战队", "把宿舍、班级或社团关系转化为运动动力，用队友提醒、贡献值和周赛目标制造持续参与感。")}
    <div class="team-hero"><div><p class="eyebrow">本周校园战队榜</p><h2>当前第 ${position} 名</h2><p>距离 9000 分目标还差 ${Math.max(0, 9000 - state.teamScore)} 分。</p></div><div class="team-badge"><span>冠军冲刺</span><span>${state.teamScore.toLocaleString()}</span></div></div>
    <div class="member-grid">${members.map((member) => {
      const contribution = member[0] === "你" ? state.score : member[2];
      const streak = member[0] === "你" ? state.streak : member[3];
      const status = member[0] === "你" && state.hasCheckedIn ? "已打卡" : member[4];
      return `<article class="member-card"><div class="avatar">${member[0].slice(0, 1)}</div><div><h3>${member[0]}</h3><p>${member[1]}</p></div><div class="member-stats"><span>${contribution} 分</span><span>连续 ${streak} 天</span></div><button class="${status === "待提醒" ? "primary-button slim" : "secondary-button slim"}" data-remind="${member[0]}" type="button">${status}</button></article>`;
    }).join("")}</div>
  </section>`;
}

function rankList(title, items) {
  return `<section class="panel">${panelHeader("榜", title, "实时模拟排名")}<div class="rank-list">${items.map((item, index) => `<div class="${item[0] === "你" || item[0] === "西区三舍" ? "rank-row mine" : "rank-row"}"><span class="rank-number">#${index + 1}</span><div><strong>${item[0]}</strong>${item[3] ? `<small>${item[3]}</small>` : ""}</div><em>${item[1]}</em><span class="trend">${item[2]}</span></div>`).join("")}</div></section>`;
}

function rankPage() {
  return `<section class="page-stack">
    ${sectionIntro("榜", "校园排行榜", "个人榜满足成就反馈，战队榜强化群体压力和荣誉感，帮助学生从短期热情走向稳定习惯。")}
    <div class="rank-layout">${rankList("个人周榜", personalRank())}${rankList("战队周榜", teamRank())}</div>
  </section>`;
}

function achievementsPage() {
  return `<section class="page-stack">
    ${sectionIntro("章", "成就系统", "成就不是单纯装饰，而是把“坚持”“社交”“阶段目标”拆成可见里程碑，给用户持续反馈。")}
    <div class="achievement-grid">${achievements().map((item) => {
      const percent = Math.min(100, Math.round((item[3] / item[4]) * 100));
      const unlocked = item[3] >= item[4];
      return `<article class="achievement-card ${unlocked ? "unlocked" : ""}"><div class="achievement-icon mini-icon">${item[5]}</div><h3>${item[1]}</h3><p>${item[2]}</p><div class="bar"><span style="width:${percent}%"></span></div><strong>${unlocked ? "已解锁" : `${item[3]} / ${item[4]}`}</strong></article>`;
    }).join("")}</div>
  </section>`;
}

function profilePage() {
  return `<section class="page-stack">
    ${sectionIntro("我", "我的运动画像", "个人页集中展示目标、偏好、历史数据和作品设计说明，方便评审快速理解产品完整度。")}
    <div class="profile-layout">
      <section class="panel profile-card"><div class="profile-avatar">你</div><h2>校园运动玩家</h2><p>西区三舍 · 目标：每周运动 4 次</p><div class="profile-stats"><span>${state.score} 分</span><span>${state.streak} 天连续</span><span>${state.completedCount} 次/月</span></div></section>
      <section class="panel">${panelHeader("设", "运动偏好", "用于AI生成任务")}<div class="preference-list"><span>偏好时段：晚饭后 / 课间</span><span>运动地点：操场、宿舍、体育馆</span><span>激励方式：战队排名、徽章、队友提醒</span><span>风险控制：低门槛任务优先，避免计划中断</span></div></section>
      <section class="panel submission-panel">${panelHeader("作", "作品说明", "面向美团AI编程考察")}<p>本作品用一个可交互网页原型呈现“游戏化运动激励工具”的产品结构：AI任务降低开始成本，社交战队制造外部动力，积分和成就提供即时反馈。</p><div class="button-row"><button class="primary-button" data-tab="checkin" type="button">体验核心打卡闭环</button><button class="secondary-button" data-tab="achievements" type="button">查看成就设计</button></div></section>
    </div>
  </section>`;
}

function currentPage() {
  if (state.activeTab === "tasks") return tasksPage();
  if (state.activeTab === "checkin") return checkinPage();
  if (state.activeTab === "team") return teamPage();
  if (state.activeTab === "rank") return rankPage();
  if (state.activeTab === "achievements") return achievementsPage();
  if (state.activeTab === "profile") return profilePage();
  return homePage();
}

function render() {
  root.innerHTML = `<div class="app-shell">
    <aside class="sidebar" aria-label="主导航">
      <div class="brand-mark"><span>燃</span></div>
      <nav class="nav-list">${tabs.map(([id, label, icon]) => `<button class="nav-item ${state.activeTab === id ? "active" : ""}" data-tab="${id}" title="${label}" type="button"><span class="mini-icon small">${icon}</span><span>${label}</span></button>`).join("")}</nav>
    </aside>
    <main class="workspace">
      <header class="topbar"><div><p class="eyebrow">校园战队PK运动激励工具</p><h1>燃动校园</h1></div><div class="top-actions"><div class="status-pill">连续 ${state.streak} 天</div><button class="ghost-button" data-tab="profile" type="button">作品说明</button></div></header>
      <div class="toast" role="status"><span class="mini-icon small">AI</span><span>${state.toast}</span></div>
      ${currentPage()}
    </main>
    <nav class="mobile-nav" aria-label="移动端导航">${tabs.map(([id, label, icon]) => `<button class="${state.activeTab === id ? "active" : ""}" data-tab="${id}" type="button"><span class="mini-icon small">${icon}</span><span>${label}</span></button>`).join("")}</nav>
  </div>`;
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target) return;
  const tab = target.dataset.tab;
  const taskId = target.dataset.selectTask;
  const checkTaskId = target.dataset.checkTask;
  const remind = target.dataset.remind;

  if (tab) setTab(tab);
  if (taskId) {
    state.selectedTaskId = taskId;
    state.toast = "AI任务已切换，可直接进入打卡页完成。";
    render();
  }
  if (checkTaskId) {
    state.selectedTaskId = checkTaskId;
    state.activeTab = "checkin";
    render();
  }
  if (target.dataset.action === "complete") completeCheckin();
  if (remind) {
    state.toast = `已向${remind}发送战队提醒：今晚一起把周赛进度补满。`;
    render();
  }
});

render();
