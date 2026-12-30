# TankTrouble Maps — Local Room & Maze Manager

[![Version](https://img.shields.io/badge/version-3.1.0-blue)](https://github.com/L-Shy-P/TankTrouble-Maps)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)

为 **TankTrouble** 带来**原版会员级本地开房配置**、**多只虚拟 Laika AI（最多 8 辆坦克，支持局内即时增删）**、**经典生存 / 死亡竞赛模式**、**全年主题地图**、**12 种语言实时翻译（含在线与本地配置页）**以及**无限本地自定义地图库（支持仅本地禁用/启用开关）**。

Fork 自并致谢 [TankTroubleMazeImportExport](https://github.com/invincibletanktrouble/TankTroubleMazeImportExport)（by Invincible）。

> **Repository:** [L-Shy-P/TankTrouble-Maps](https://github.com/L-Shy-P/TankTrouble-Maps)
> **Languages (Room Config & Blueprint Panel):** English (`en`) · 简体中文 (`zh`) · 日本語 (`ja`) · 한국어 (`ko`) · Русский (`ru`) · العربية (`ar`) · Français (`fr`) · Español (`es`) · Deutsch (`de`) · Português (`pt`) · Tiếng Việt (`vi`) · বাংলা (`bn`)
> **Languages (Maze Vault):** `en` · `zh` · `vi` · `ru`

---

## 中文介绍

### 核心功能 (v3.1.0)

1. **原版 UI 本地开房配置 & 小屏适配**
   - 点击 **Local game** 直接通过原版 `OverlayManager` 弹出 TankTrouble 原生配置页面，**100% 沿用原版按钮、复选框与透明布局**（兼容原版纯白背景及第三方皮肤）。
   - 非会员也可解锁全部房间选项：模式（`经典生存` / `死亡竞赛`）、最大坦克数量（`2–8`，对称模式自动限制为 `4`）、毒雾、全部 8 种武器道具、随机/主题/自定义地图。
   - 移除在线专用的 **排位赛（Ranked）** 选项（本地固定 `ranked: false`）。
   - **完整的按钮变灰与上限约束**：根据真人/游客数量、对称模式（上限 4）、死亡竞赛（最低 3 人）、随机地图必选条件，实时把不可选的房间人数与 AI 数量置灰并自动修正当前选中值。
   - **小屏笔记本防遮挡**：自动检测底部 `#playerPanel` 高度，当视口较矮时抬高大厅的 `Local game`（及上方 `Random` / `New game`）按钮，避免被玩家坦克挡住无法点击；同时放大悬浮球与抽屉字体，小屏清晰可读。
2. **独立「显示翻译」开关（本地 + 在线配置页通用）**
   - 配置页新增独立原生复选框 **`显示翻译`（默认开启）**，支持在 **本地与在线** 的 `NewGameOverlay` 中实时切换 **12 种语言** 与原版英文。
   - 优化中文术语：`地雷`、`毒雾`、`死亡竞赛`、`排位赛`。
3. **多只虚拟 Laika AI（局内即时生效，严防泄漏）**
   - 最多支持 **7 只额外虚拟 Laika 机器人**（`__tt_local_ai_2`..`__tt_local_ai_8`），与原版 Laika（炮塔 = 车身、同色系亮履带、`frontAccessory: '7'`）保持一致的相对配色比例。
   - 即使本地已有 **3 名真人玩家**，只要房间仍有 AI 槽位，底部 **`+`** 按钮依然保留并显示原生 **`添加 AI (Laika)`**；在 `TankInfoBox` 中点击本地 AI 可直接使用原生 **`踢出 AI`**。
   - **局内添加即刻进场**：回合进行中点击 `+ AI` 会立即激活并生成坦克，无需等待下一局。
   - **严格本地隔离 + 弱网兜底**：链式拦截 `window.fetch`，所有虚拟 AI 请求完全本地处理、绝不发往服务器；`getAIs` 与真实 Laika 信息支持 2.5s 超时与离线兜底。
   - 修复原版 `Mt.removeAllAIManagers()` 的遍历删漏 Bug，以及本地房踢光 AI 后的提前解散问题。
4. **可拖动蓝图悬浮球（集中管理所有设置）**
   - 统一收拢为单个可拖动、记忆位置、支持深浅主题切换的 **蓝图悬浮球**。
   - 大厅与局内均可随时切换：12 种语言、面板深浅主题、全年主题地图模式（标准 / 万圣节 / 圣诞节 / 随机）、本地地图池分组与管理弹窗，以及局内 AI 列表管理与重新配置房间；在大厅时抽屉内提供 **打开本地房间** 快捷入口。
5. **无限本地自定义地图库（保留完整原版功能）**
   - 保留分享码（`TTMAZE1:...`）、JSON 批量导入导出、PNG 预览导出、自动分组、换色、镜像/旋转/随机生成等全部功能。
   - 新增 **仅本地禁用/启用**（`localDisabled`）开关，支持筛选与批量开关，且不影响在线模式或备份导入导出。
   - 完整移植 `dt.analyse(data)` 校验地图可玩性，连续局防重复，并强制 `mazeId: null` 防止对本地地图发起在线投票请求。
6. **本地 Classic / Deathmatch 完整规则**
   - **经典生存（Classic）**：60s 毒雾倒计时、Terminator/Dominator 计分。
   - **死亡竞赛（Deathmatch）**：60s 倒计时（`TIMER_COUNTDOWN`）、仅击杀计分、1s → 4s `SPAWN` 重生区（踢人同步取消并销毁重生区）、30s 毒雾、平局进入加时赛（`OVERTIME_COUNT_UP`）。

### 安装方式 (Chrome / Edge / Firefox)

1. 下载本仓库（Clone 或 Download ZIP 并解压）。
2. **Chrome / Edge**：打开 `chrome://extensions`（或 `edge://extensions`），开启右上角 **开发者模式**，点击 **加载已解压的扩展程序**，选择本文件夹。
3. **Firefox**：打开 `about:debugging#/runtime/this-firefox`，点击 **临时载入附加组件**，选择 `manifest.json`。
4. 刷新 `https://tanktrouble.com/` 即可使用。

---

## English Overview

**TankTrouble Maps (Local Room & Maze Manager)** brings TankTrouble's native premium **New Game** configuration overlay into **Local mode**, adds **up to 7 virtual Laika AI bots** with instant mid-round spawning and strict network isolation, translates **both Local and Online** room config overlays into **12 languages** (with an independent **Show translation** toggle), and builds on [TankTroubleMazeImportExport](https://github.com/invincibletanktrouble/TankTroubleMazeImportExport) with per-map **Local ON/OFF** toggles.

### Highlights
- **100% Native UI & Laptop Viewport Fix:** Native `.buttonGroup` AI selector, native checkboxes, zero intrusive dark cards, larger readable Blueprint drawer typography (`14px+`), and automatic Lobby button lift so `#playerPanel` never covers **Local game** on smaller laptop screens.
- **Complete Grey-Out & Clamping Logic:** Dynamically disables invalid max-tank counts (respecting human/guest count, Symmetric cap of 4, Deathmatch min of 3), disables invalid AI counts (`roomMax - humans`), clamps out-of-range selections, and locks `Random` maze when both `Custom` and `Themed` are unchecked.
- **Independent Translation Toggle:** **`Show translation`** (ON by default) works live in **both Local and Online** room configuration overlays across all 12 languages.
- **Consolidated Blueprint Floating Ball:** Single draggable button housing Language, Theme, Year-round Seasonal Mazes, Local Custom Map Pool manager, Lobby quick-open, and In-game AI roster controls.
- **Relative Laika Palettes:** All 7 virtual Laikas preserve original Laika's exact contrast ratio (`turret === base`, lighter metallic treads, `frontAccessory: '7'`).
- **Offline & Poor-Network Resilient:** 2.5s `AbortController` timeout fallback for `getAIs` and real Laika details; zero virtual AI IDs ever leak to the server.

### Installation
1. Clone or download this repository.
2. Open `chrome://extensions` (or `edge://extensions`), enable **Developer mode**, click **Load unpacked**, and select the folder.
3. Refresh `https://tanktrouble.com/` and click **Local game** (or open the Blueprint floating ball).

---

## Credits & License

- Upstream Maze Import/Export vault by [Invincible](https://github.com/invincibletanktrouble/TankTroubleMazeImportExport).
- Local Room Manager, Virtual Laika AI system, Deathmatch mode, 12-language overlay translation, and small-screen layout fixes by [L_Shy_P](https://github.com/L-Shy-P/TankTrouble-Maps).
- Licensed under the [MIT License](./LICENSE).
