# 燃动校园

美团校招 AI 编程考察作品：校园战队 PK 式游戏化运动激励工具。

## 作品说明

核心闭环：

AI 生成运动任务 -> 学生完成打卡 -> 获得积分/连续天数/战队贡献 -> 解锁成就 -> 参与宿舍/班级排行榜 -> 队友提醒继续运动。

## 本地预览

当前根目录 `index.html` 是免构建静态入口，可直接用任意静态服务器预览：

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

然后打开：

```text
http://127.0.0.1:4173/
```

## React/Vite 源码

`src/App.tsx` 保留了 React + Vite + TypeScript 版本源码。若网络允许安装依赖，可运行：

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd run build
```

## 部署

项目包含 `vercel.json`，默认跳过 install/build，直接按静态站部署根目录，避免本地 npm 网络限制影响提交链接。
