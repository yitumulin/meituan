import {
  Activity,
  Award,
  Bell,
  Brain,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleCheckBig,
  Clock,
  Crown,
  Dumbbell,
  Flame,
  Footprints,
  HeartPulse,
  Home,
  Medal,
  MessageCircle,
  Play,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  Trophy,
  UploadCloud,
  UserRound,
  Users,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";

type TabId =
  | "home"
  | "tasks"
  | "checkin"
  | "team"
  | "rank"
  | "achievements"
  | "profile";

type WorkoutTask = {
  id: string;
  title: string;
  scene: string;
  duration: number;
  calories: number;
  points: number;
  difficulty: "轻量" | "标准" | "挑战";
  reason: string;
  tags: string[];
};

type TeamMember = {
  name: string;
  role: string;
  contribution: number;
  streak: number;
  status: "已打卡" | "待提醒" | "冲刺中";
};

type LeaderboardItem = {
  name: string;
  score: number;
  trend: string;
  team?: string;
};

type Achievement = {
  id: string;
  title: string;
  desc: string;
  progress: number;
  target: number;
  icon: "flame" | "team" | "trophy" | "target" | "shield" | "spark";
};

type CheckinState = {
  hasCheckedIn: boolean;
  selectedTaskId: string;
  score: number;
  streak: number;
  teamScore: number;
  completedCount: number;
};

const navItems: Array<{ id: TabId; label: string; Icon: typeof Home }> = [
  { id: "home", label: "总览", Icon: Home },
  { id: "tasks", label: "任务", Icon: Dumbbell },
  { id: "checkin", label: "打卡", Icon: CircleCheckBig },
  { id: "team", label: "战队", Icon: Users },
  { id: "rank", label: "榜单", Icon: Trophy },
  { id: "achievements", label: "成就", Icon: Medal },
  { id: "profile", label: "我的", Icon: UserRound },
];

const tasks: WorkoutTask[] = [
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

const teamMembers: TeamMember[] = [
  { name: "你", role: "队长", contribution: 1280, streak: 6, status: "冲刺中" },
  { name: "林同学", role: "晨跑搭子", contribution: 1160, streak: 9, status: "已打卡" },
  { name: "周同学", role: "力量担当", contribution: 980, streak: 4, status: "待提醒" },
  { name: "陈同学", role: "羽球搭子", contribution: 920, streak: 5, status: "已打卡" },
];

const personalRank: LeaderboardItem[] = [
  { name: "林同学", score: 1460, trend: "+180", team: "西区三舍" },
  { name: "你", score: 1280, trend: "+140", team: "西区三舍" },
  { name: "许同学", score: 1210, trend: "+95", team: "经管一班" },
  { name: "陈同学", score: 1180, trend: "+110", team: "西区三舍" },
  { name: "吴同学", score: 1090, trend: "+70", team: "软件二班" },
];

const teamRank: LeaderboardItem[] = [
  { name: "经管一班", score: 8950, trend: "+860" },
  { name: "西区三舍", score: 8420, trend: "+720" },
  { name: "软件二班", score: 8110, trend: "+690" },
  { name: "羽球社A队", score: 7720, trend: "+610" },
];

const achievements: Achievement[] = [
  {
    id: "first-checkin",
    title: "今日开局",
    desc: "完成一次运动打卡",
    progress: 0,
    target: 1,
    icon: "flame",
  },
  {
    id: "seven-streak",
    title: "七日不断电",
    desc: "连续运动 7 天",
    progress: 6,
    target: 7,
    icon: "target",
  },
  {
    id: "team-boost",
    title: "战队贡献者",
    desc: "为战队贡献 8500 分",
    progress: 8420,
    target: 8500,
    icon: "team",
  },
  {
    id: "social-push",
    title: "拉满气氛",
    desc: "提醒 3 位队友完成运动",
    progress: 2,
    target: 3,
    icon: "spark",
  },
  {
    id: "top-three",
    title: "冲进前三",
    desc: "战队进入校园周榜前三",
    progress: 2,
    target: 3,
    icon: "trophy",
  },
  {
    id: "healthy-semester",
    title: "健康学期",
    desc: "本月累计运动 18 次",
    progress: 13,
    target: 18,
    icon: "shield",
  },
];

const iconMap = {
  flame: Flame,
  team: Users,
  trophy: Trophy,
  target: Target,
  shield: ShieldCheck,
  spark: Sparkles,
};

function App() {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [toast, setToast] = useState("AI已为你安排今日任务，完成后可帮助战队冲进前三。");
  const [checkin, setCheckin] = useState<CheckinState>({
    hasCheckedIn: false,
    selectedTaskId: "morning-run",
    score: 1280,
    streak: 6,
    teamScore: 8420,
    completedCount: 13,
  });

  const selectedTask = tasks.find((task) => task.id === checkin.selectedTaskId) ?? tasks[0];

  const currentAchievements = useMemo(() => {
    return achievements.map((item) => {
      if (item.id === "first-checkin") {
        return { ...item, progress: checkin.hasCheckedIn ? 1 : 0 };
      }
      if (item.id === "seven-streak") {
        return { ...item, progress: checkin.streak };
      }
      if (item.id === "team-boost") {
        return { ...item, progress: checkin.teamScore };
      }
      if (item.id === "healthy-semester") {
        return { ...item, progress: checkin.completedCount };
      }
      return item;
    });
  }, [checkin]);

  const rankedPersonal = useMemo(() => {
    return personalRank
      .map((item) => (item.name === "你" ? { ...item, score: checkin.score, trend: checkin.hasCheckedIn ? "+220" : item.trend } : item))
      .sort((a, b) => b.score - a.score);
  }, [checkin.score, checkin.hasCheckedIn]);

  const rankedTeams = useMemo(() => {
    return teamRank
      .map((item) =>
        item.name === "西区三舍"
          ? { ...item, score: checkin.teamScore, trend: checkin.hasCheckedIn ? "+820" : item.trend }
          : item,
      )
      .sort((a, b) => b.score - a.score);
  }, [checkin.teamScore, checkin.hasCheckedIn]);

  function completeCheckin(task = selectedTask) {
    if (checkin.hasCheckedIn) {
      setToast("今日已完成打卡，继续运动会计入额外训练记录。");
      return;
    }

    setCheckin((current) => ({
      ...current,
      hasCheckedIn: true,
      selectedTaskId: task.id,
      score: current.score + task.points,
      streak: current.streak + 1,
      teamScore: current.teamScore + task.points + 40,
      completedCount: current.completedCount + 1,
    }));
    setToast(`打卡成功：${task.title}，个人 +${task.points} 分，战队贡献 +${task.points + 40} 分。`);
  }

  function remindMember(name: string) {
    setToast(`已向${name}发送战队提醒：今晚一起把周赛进度补满。`);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="主导航">
        <div className="brand-mark">
          <span>燃</span>
        </div>
        <nav className="nav-list">
          {navItems.map(({ id, label, Icon }) => (
            <button
              className={`nav-item ${activeTab === id ? "active" : ""}`}
              key={id}
              onClick={() => setActiveTab(id)}
              title={label}
              type="button"
            >
              <Icon size={20} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">校园战队PK运动激励工具</p>
            <h1>燃动校园</h1>
          </div>
          <div className="top-actions">
            <div className="status-pill">
              <Flame size={17} />
              连续 {checkin.streak} 天
            </div>
            <button className="ghost-button" type="button" onClick={() => setActiveTab("profile")}>
              <Share2 size={17} />
              作品说明
            </button>
          </div>
        </header>

        <div className="toast" role="status">
          <Sparkles size={18} />
          <span>{toast}</span>
        </div>

        {activeTab === "home" && (
          <HomePage
            checkin={checkin}
            selectedTask={selectedTask}
            setActiveTab={setActiveTab}
            completeCheckin={completeCheckin}
            rankedTeams={rankedTeams}
          />
        )}
        {activeTab === "tasks" && (
          <TasksPage
            selectedTaskId={checkin.selectedTaskId}
            onSelect={(taskId) => {
              setCheckin((current) => ({ ...current, selectedTaskId: taskId }));
              setToast("AI任务已切换，可直接进入打卡页完成。");
            }}
            onCheckin={(task) => {
              setCheckin((current) => ({ ...current, selectedTaskId: task.id }));
              setActiveTab("checkin");
            }}
          />
        )}
        {activeTab === "checkin" && (
          <CheckinPage
            checkin={checkin}
            selectedTask={selectedTask}
            setSelectedTask={(taskId) => setCheckin((current) => ({ ...current, selectedTaskId: taskId }))}
            completeCheckin={completeCheckin}
          />
        )}
        {activeTab === "team" && (
          <TeamPage checkin={checkin} remindMember={remindMember} rankedTeams={rankedTeams} />
        )}
        {activeTab === "rank" && (
          <RankPage personalRank={rankedPersonal} teamRank={rankedTeams} />
        )}
        {activeTab === "achievements" && <AchievementsPage achievements={currentAchievements} />}
        {activeTab === "profile" && <ProfilePage checkin={checkin} setActiveTab={setActiveTab} />}
      </main>

      <nav className="mobile-nav" aria-label="移动端导航">
        {navItems.map(({ id, label, Icon }) => (
          <button
            className={activeTab === id ? "active" : ""}
            key={id}
            onClick={() => setActiveTab(id)}
            type="button"
          >
            <Icon size={19} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

function HomePage({
  checkin,
  selectedTask,
  setActiveTab,
  completeCheckin,
  rankedTeams,
}: {
  checkin: CheckinState;
  selectedTask: WorkoutTask;
  setActiveTab: (tab: TabId) => void;
  completeCheckin: () => void;
  rankedTeams: LeaderboardItem[];
}) {
  const teamPosition = rankedTeams.findIndex((team) => team.name === "西区三舍") + 1;

  return (
    <section className="page-grid">
      <div className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">今日运动作战室</p>
          <h2>{checkin.hasCheckedIn ? "今日已为战队贡献一波分数" : "离战队前三还差一次有效打卡"}</h2>
          <p>
            AI把运动拆成低压力任务，并用战队PK、连续天数和徽章反馈，把“想运动”变成“今天就完成”。
          </p>
          <div className="button-row">
            <button className="primary-button" type="button" onClick={completeCheckin}>
              <Play size={18} />
              {checkin.hasCheckedIn ? "查看今日战果" : "快捷完成打卡"}
            </button>
            <button className="secondary-button" type="button" onClick={() => setActiveTab("tasks")}>
              <Brain size={18} />
              查看AI任务
            </button>
          </div>
        </div>
        <div className="phone-preview" aria-label="运动数据预览">
          <div className="phone-topline">
            <span>西区三舍</span>
            <strong>周赛 #{teamPosition}</strong>
          </div>
          <div className="progress-ring">
            <span>{Math.min(100, Math.round((checkin.teamScore / 9000) * 100))}%</span>
          </div>
          <p>本周战队目标 9000 分</p>
        </div>
      </div>

      <div className="metric-grid">
        <MetricCard icon={<Zap size={22} />} label="个人积分" value={checkin.score.toLocaleString()} detail="校园个人榜实时计算" />
        <MetricCard icon={<Flame size={22} />} label="连续天数" value={`${checkin.streak} 天`} detail="第 7 天可解锁徽章" />
        <MetricCard icon={<Users size={22} />} label="战队贡献" value={checkin.teamScore.toLocaleString()} detail="周赛目标 9000 分" />
        <MetricCard icon={<CalendarDays size={22} />} label="本月完成" value={`${checkin.completedCount} 次`} detail="健康学期进度 72%" />
      </div>

      <div className="content-columns">
        <section className="panel">
          <PanelHeader icon={<Brain size={20} />} title="AI推荐任务" action="按时间、体能和战队缺口生成" />
          <TaskSummary task={selectedTask} />
          <button className="wide-button" type="button" onClick={() => setActiveTab("checkin")}>
            去打卡
            <ChevronRight size={18} />
          </button>
        </section>

        <section className="panel">
          <PanelHeader icon={<Trophy size={20} />} title="战队周赛" action="宿舍 / 班级 / 社团均可组队" />
          <div className="team-progress">
            <div>
              <span>西区三舍</span>
              <strong>{checkin.teamScore.toLocaleString()} / 9000</strong>
            </div>
            <div className="bar">
              <span style={{ width: `${Math.min(100, (checkin.teamScore / 9000) * 100)}%` }} />
            </div>
          </div>
          <div className="mini-rank">
            {rankedTeams.slice(0, 3).map((team, index) => (
              <div className={team.name === "西区三舍" ? "highlight-row" : ""} key={team.name}>
                <span>#{index + 1}</span>
                <strong>{team.name}</strong>
                <em>{team.score}</em>
              </div>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}

function TasksPage({
  selectedTaskId,
  onSelect,
  onCheckin,
}: {
  selectedTaskId: string;
  onSelect: (taskId: string) => void;
  onCheckin: (task: WorkoutTask) => void;
}) {
  return (
    <section className="page-stack">
      <SectionIntro
        icon={<Brain size={24} />}
        title="AI运动任务板"
        desc="结合课程时间、地点成本、当前连续天数和战队排名，把运动拆成今天更容易完成的任务。"
      />
      <div className="task-grid">
        {tasks.map((task) => (
          <article className={`task-card ${selectedTaskId === task.id ? "selected" : ""}`} key={task.id}>
            <div className="task-head">
              <span className={`difficulty ${task.difficulty}`}>{task.difficulty}</span>
              <strong>+{task.points} 分</strong>
            </div>
            <h3>{task.title}</h3>
            <p>{task.reason}</p>
            <div className="task-meta">
              <span>
                <Clock size={15} />
                {task.duration} 分钟
              </span>
              <span>
                <Activity size={15} />
                {task.calories} 千卡
              </span>
              <span>
                <Footprints size={15} />
                {task.scene}
              </span>
            </div>
            <div className="tag-row">
              {task.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
            <div className="button-row compact">
              <button className="secondary-button" type="button" onClick={() => onSelect(task.id)}>
                设为今日任务
              </button>
              <button className="primary-button" type="button" onClick={() => onCheckin(task)}>
                去打卡
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function CheckinPage({
  checkin,
  selectedTask,
  setSelectedTask,
  completeCheckin,
}: {
  checkin: CheckinState;
  selectedTask: WorkoutTask;
  setSelectedTask: (taskId: string) => void;
  completeCheckin: () => void;
}) {
  return (
    <section className="page-stack">
      <SectionIntro
        icon={<CheckCircle2 size={24} />}
        title="运动打卡"
        desc="模拟真实产品中的轻量打卡流程：选择任务、确认运动证据、立即获得个人与战队反馈。"
      />
      <div className="checkin-layout">
        <section className="panel">
          <PanelHeader icon={<Target size={20} />} title="选择今日任务" action="支持运动前切换" />
          <div className="radio-list">
            {tasks.map((task) => (
              <button
                className={selectedTask.id === task.id ? "radio-card active" : "radio-card"}
                key={task.id}
                type="button"
                onClick={() => setSelectedTask(task.id)}
              >
                <span>{task.title}</span>
                <strong>+{task.points}</strong>
              </button>
            ))}
          </div>
        </section>

        <section className="panel checkin-card">
          <PanelHeader icon={<UploadCloud size={20} />} title="打卡确认" action="原型中使用模拟上传" />
          <div className="upload-zone">
            <HeartPulse size={42} />
            <strong>{selectedTask.title}</strong>
            <span>
              {selectedTask.duration} 分钟 · {selectedTask.calories} 千卡 · {selectedTask.scene}
            </span>
          </div>
          <div className="reward-strip">
            <div>
              <span>个人积分</span>
              <strong>+{selectedTask.points}</strong>
            </div>
            <div>
              <span>战队贡献</span>
              <strong>+{selectedTask.points + 40}</strong>
            </div>
            <div>
              <span>连续天数</span>
              <strong>{checkin.hasCheckedIn ? checkin.streak : checkin.streak + 1} 天</strong>
            </div>
          </div>
          <button className="primary-button large" type="button" onClick={completeCheckin}>
            <CircleCheckBig size={20} />
            {checkin.hasCheckedIn ? "今日已打卡" : "确认完成打卡"}
          </button>
        </section>
      </div>
    </section>
  );
}

function TeamPage({
  checkin,
  remindMember,
  rankedTeams,
}: {
  checkin: CheckinState;
  remindMember: (name: string) => void;
  rankedTeams: LeaderboardItem[];
}) {
  const position = rankedTeams.findIndex((team) => team.name === "西区三舍") + 1;

  return (
    <section className="page-stack">
      <SectionIntro
        icon={<Users size={24} />}
        title="西区三舍战队"
        desc="把宿舍、班级或社团关系转化为运动动力，用队友提醒、贡献值和周赛目标制造持续参与感。"
      />
      <div className="team-hero">
        <div>
          <p className="eyebrow">本周校园战队榜</p>
          <h2>当前第 {position} 名</h2>
          <p>距离 9000 分目标还差 {Math.max(0, 9000 - checkin.teamScore)} 分。</p>
        </div>
        <div className="team-badge">
          <Crown size={38} />
          <span>{checkin.teamScore.toLocaleString()}</span>
        </div>
      </div>
      <div className="member-grid">
        {teamMembers.map((member) => {
          const contribution = member.name === "你" ? checkin.score : member.contribution;
          const status = member.name === "你" && checkin.hasCheckedIn ? "已打卡" : member.status;
          return (
            <article className="member-card" key={member.name}>
              <div className="avatar">{member.name.slice(0, 1)}</div>
              <div>
                <h3>{member.name}</h3>
                <p>{member.role}</p>
              </div>
              <div className="member-stats">
                <span>{contribution} 分</span>
                <span>连续 {member.name === "你" ? checkin.streak : member.streak} 天</span>
              </div>
              <button
                className={status === "待提醒" ? "primary-button slim" : "secondary-button slim"}
                type="button"
                onClick={() => remindMember(member.name)}
              >
                <Bell size={16} />
                {status}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function RankPage({
  personalRank,
  teamRank,
}: {
  personalRank: LeaderboardItem[];
  teamRank: LeaderboardItem[];
}) {
  return (
    <section className="page-stack">
      <SectionIntro
        icon={<Trophy size={24} />}
        title="校园排行榜"
        desc="个人榜满足成就反馈，战队榜强化群体压力和荣誉感，帮助学生从短期热情走向稳定习惯。"
      />
      <div className="rank-layout">
        <RankList title="个人周榜" items={personalRank} />
        <RankList title="战队周榜" items={teamRank} />
      </div>
    </section>
  );
}

function AchievementsPage({ achievements }: { achievements: Achievement[] }) {
  return (
    <section className="page-stack">
      <SectionIntro
        icon={<Medal size={24} />}
        title="成就系统"
        desc="成就不是单纯装饰，而是把“坚持”“社交”“阶段目标”拆成可见里程碑，给用户持续反馈。"
      />
      <div className="achievement-grid">
        {achievements.map((achievement) => {
          const Icon = iconMap[achievement.icon];
          const percent = Math.min(100, Math.round((achievement.progress / achievement.target) * 100));
          const unlocked = achievement.progress >= achievement.target;
          return (
            <article className={`achievement-card ${unlocked ? "unlocked" : ""}`} key={achievement.id}>
              <div className="achievement-icon">
                <Icon size={28} />
              </div>
              <h3>{achievement.title}</h3>
              <p>{achievement.desc}</p>
              <div className="bar">
                <span style={{ width: `${percent}%` }} />
              </div>
              <strong>
                {unlocked ? "已解锁" : `${achievement.progress} / ${achievement.target}`}
              </strong>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function ProfilePage({
  checkin,
  setActiveTab,
}: {
  checkin: CheckinState;
  setActiveTab: (tab: TabId) => void;
}) {
  return (
    <section className="page-stack">
      <SectionIntro
        icon={<UserRound size={24} />}
        title="我的运动画像"
        desc="个人页集中展示目标、偏好、历史数据和作品设计说明，方便评审快速理解产品完整度。"
      />
      <div className="profile-layout">
        <section className="panel profile-card">
          <div className="profile-avatar">你</div>
          <h2>校园运动玩家</h2>
          <p>西区三舍 · 目标：每周运动 4 次</p>
          <div className="profile-stats">
            <span>{checkin.score} 分</span>
            <span>{checkin.streak} 天连续</span>
            <span>{checkin.completedCount} 次/月</span>
          </div>
        </section>
        <section className="panel">
          <PanelHeader icon={<Settings size={20} />} title="运动偏好" action="用于AI生成任务" />
          <div className="preference-list">
            <span>偏好时段：晚饭后 / 课间</span>
            <span>运动地点：操场、宿舍、体育馆</span>
            <span>激励方式：战队排名、徽章、队友提醒</span>
            <span>风险控制：低门槛任务优先，避免计划中断</span>
          </div>
        </section>
        <section className="panel submission-panel">
          <PanelHeader icon={<Award size={20} />} title="作品说明" action="面向美团AI编程考察" />
          <p>
            本作品用一个可交互网页原型呈现“游戏化运动激励工具”的产品结构：AI任务降低开始成本，社交战队制造外部动力，积分和成就提供即时反馈。
          </p>
          <div className="button-row">
            <button className="primary-button" type="button" onClick={() => setActiveTab("checkin")}>
              体验核心打卡闭环
            </button>
            <button className="secondary-button" type="button" onClick={() => setActiveTab("achievements")}>
              查看成就设计
            </button>
          </div>
        </section>
      </div>
    </section>
  );
}

function MetricCard({
  icon,
  label,
  value,
  detail,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <article className="metric-card">
      <div className="metric-icon">{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  );
}

function PanelHeader({
  icon,
  title,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  action: string;
}) {
  return (
    <div className="panel-header">
      <div>
        {icon}
        <h2>{title}</h2>
      </div>
      <span>{action}</span>
    </div>
  );
}

function SectionIntro({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <header className="section-intro">
      <div className="section-icon">{icon}</div>
      <div>
        <p className="eyebrow">功能模块</p>
        <h2>{title}</h2>
        <p>{desc}</p>
      </div>
    </header>
  );
}

function TaskSummary({ task }: { task: WorkoutTask }) {
  return (
    <article className="task-summary">
      <div className="task-head">
        <span className={`difficulty ${task.difficulty}`}>{task.difficulty}</span>
        <strong>+{task.points} 分</strong>
      </div>
      <h3>{task.title}</h3>
      <p>{task.reason}</p>
      <div className="task-meta">
        <span>
          <Timer size={15} />
          {task.duration} 分钟
        </span>
        <span>
          <Activity size={15} />
          {task.calories} 千卡
        </span>
      </div>
    </article>
  );
}

function RankList({ title, items }: { title: string; items: LeaderboardItem[] }) {
  return (
    <section className="panel">
      <PanelHeader icon={<Trophy size={20} />} title={title} action="实时模拟排名" />
      <div className="rank-list">
        {items.map((item, index) => (
          <div className={item.name === "你" || item.name === "西区三舍" ? "rank-row mine" : "rank-row"} key={item.name}>
            <span className="rank-number">#{index + 1}</span>
            <div>
              <strong>{item.name}</strong>
              {item.team && <small>{item.team}</small>}
            </div>
            <em>{item.score}</em>
            <span className="trend">{item.trend}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default App;
