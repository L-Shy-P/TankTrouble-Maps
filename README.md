# TankTrouble Maps — Local Room & Maze Manager

[![Version](https://img.shields.io/badge/version-3.1.0-blue)](https://github.com/L-Shy-P/TankTrouble-Maps)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)

为 **TankTrouble** 提供**本地游戏自由房间配置**、**无限本地地图库与地图导入导出**、**多只虚拟 Laika AI 控制**，以及本地与在线配置页通用的 **12 种语言翻译**。

基于 [TankTroubleMazeImportExport](https://github.com/invincibletanktrouble/TankTroubleMazeImportExport)（by Invincible）开发并致谢。

> **仓库地址：** [L-Shy-P/TankTrouble-Maps](https://github.com/L-Shy-P/TankTrouble-Maps)
> **社区地图站：** [TankTrouble Community Mazes](https://invincibletanktrouble.github.io/CommunityMazes/)
> **支持语言（配置页与蓝图面板）：** English (`en`) · 简体中文 (`zh`) · 日本語 (`ja`) · 한국어 (`ko`) · Русский (`ru`) · العربية (`ar`) · Français (`fr`) · Español (`es`) · Deutsch (`de`) · Português (`pt`) · Tiếng Việt (`vi`) · বাংলা (`bn`)
> **支持语言（地图库面板）：** `en` · `zh` · `vi` · `ru`

---

## 核心功能

### 1. 本地游戏自由房间配置
- 将原版在线会员的开房配置完整接入 **Local game（本地模式）**，使用原版 `NewGameOverlay` 原生 UI 融合呈现：
  - **游戏模式**：`经典生存`（Classic）与 `死亡竞赛`（Deathmatch，60s 倒计时、1s→4s 重生区、30s 毒雾、平局加时）。
  - **人数上限**：支持 `2–8` 辆坦克（对称模式自动限制为 `4` 人，死亡竞赛最低 `3` 人），根据当前真人/游客数量自动灰显不可选项。
  - **道具与地图**：自由开关全部 8 种武器道具、`毒雾`、`对称地图`、`随机地图`、`主题地图`（支持全年使用万圣节 / 圣诞节主题）和 `自定义地图`。
- 移除在线专用的 **排位赛（Ranked）** 选项，本地模式固定 `ranked: false`。

### 2. 无限本地地图库与地图导入导出
- 突破原版地图编辑器槽位限制（非会员 3 张 / 会员 20 张），将地图无限保存在浏览器本地。
- **多种导入导出方式**：支持 `TTMAZE1:...` 分享码、`.json` 文件（单张与整库备份）拖拽/批量导入导出，以及高清 PNG 预览图导出。
- **完整的本地管理与编辑工具**：不占在线槽位即可新建、编辑、随机生成、镜像、旋转、一键换色、重命名、复制、收藏、创建地图组与自动轮换。
- **本地游戏直连 + 仅本地禁用开关**：本地游戏可直接随机调用本地地图库中的地图（支持按地图组筛选、连续局防重复与可玩性校验），并可为单张地图单独切换 **仅本地启用/禁用**（不影响在线模式或备份）。

### 3. 社区地图站
- 推荐搭配 **[TankTrouble Community Mazes](https://invincibletanktrouble.github.io/CommunityMazes/)** 使用：直接浏览社区玩家制作的优质地图，复制分享码或下载 JSON 导入本扩展的本地地图库，即可在本地模式或在线房间游玩。

### 4. 12 种语言实时翻译
- 与 TankTrouble Better Chat 保持一致，内置 **12 种语言**：English (`en`)、简体中文 (`zh`)、日本語 (`ja`)、한국어 (`ko`)、Русский (`ru`)、العربية (`ar`)、Français (`fr`)、Español (`es`)、Deutsch (`de`)、Português (`pt`)、Tiếng Việt (`vi`)、বাংলা (`bn`)。
- 在 **本地与在线** 房间配置页均提供独立的 **「显示翻译」开关（默认开启）**，可随时在所选语言与原版英文间即时切换。
- 可通过蓝图悬浮球随时切换语言，配置页（模式、道具、地图类型等）与面板同步更新（地图库面板支持 `en` / `zh` / `vi` / `ru`）。

### 5. 多只虚拟 Laika AI 控制
- 本地模式最多可额外添加 **7 只虚拟 Laika 机器人**（配合最多 3 名真人/游客组成最高 8 人对局），每只虚拟 Laika 均与原版保持一致的相对配色比例（炮塔 = 车身、同色系亮履带）。
- 保留原版单人自动补 AI / 满员自动踢出逻辑（可开关），同时支持在房间内随时手动 **`+ AI` / `- AI` / 踢出指定 AI**（局内添加即刻进场，无需等待下一局）；超过 3 名真人或存在空位时，底部 **`+`** 与 `TankInfoBox` 均支持原生操作。
- 通过单个可拖动 **蓝图悬浮球** 集中管理 12 种语言、面板深浅主题、全年主题模式、本地地图池与局内 AI 列表。
- 所有虚拟 AI 均严格隔离在本地，绝不向游戏服务器发送请求，也不影响在线房间。

---

## 安装方式

1. 下载本仓库（Clone 或 Download ZIP 并解压）。
2. **Chrome / Edge**：打开 `chrome://extensions`（或 `edge://extensions`），开启右上角 **开发者模式**，点击 **加载已解压的扩展程序**，选择本文件夹。
3. **Firefox**：打开 `about:debugging#/runtime/this-firefox`，点击 **临时载入附加组件**，选择 `manifest.json`。
4. 刷新 `https://tanktrouble.com/` 即可使用。

---

## English Summary

**TankTrouble Maps (Local Room & Maze Manager)** brings full premium room configuration to **TankTrouble Local mode**, preserves and extends the **unlimited local custom maze vault with import/export**, adds **up to 7 controllable virtual Laika AIs** (with immediate mid-round spawning and strict local isolation), and provides a **12-language overlay translation toggle** for both Local and Online games.

- **Local Room Configuration:** Classic & Deathmatch modes, 2–8 max tanks (Symmetric capped at 4, Deathmatch min 3), Fog, all 8 weapon crates, Random / year-round Seasonal / Custom mazes, dynamic grey-out clamping, Ranked removed, and native TankTrouble UI.
- **Unlimited Local Maze Vault & Import/Export:** Bypass the 3/20 cloud slot limits with `TTMAZE1:...` share codes, bulk `.json` import/export, PNG previews, in-place editor tools (random, mirror, rotate, color swap), groups, favorites, auto-rotate, and per-map **Local ON/OFF** toggles.
- **Community Maps:** Browse and import player-made maps from **[TankTrouble Community Mazes](https://invincibletanktrouble.github.io/CommunityMazes/)** directly into your local vault.
- **12-Language Real-Time Translation:** Full support for `en`, `zh`, `ja`, `ko`, `ru`, `ar`, `fr`, `es`, `de`, `pt`, `vi`, and `bn` (matching TankTrouble Better Chat), with an independent **Show translation** toggle (ON by default) working on **both Local and Online** room configuration overlays.
- **Virtual Laika AI Control:** Up to 7 local virtual Laikas matching original Laika's relative palette contrast (`turret === base`, lighter metallic treads), auto-add/kick toggle, instant mid-round spawn, and a single draggable **Blueprint floating ball** consolidating settings and roster management.

---

## Credits & License

- Upstream Maze Import/Export vault by [Invincible](https://github.com/invincibletanktrouble/TankTroubleMazeImportExport).
- Community map gallery: [TankTrouble Community Mazes](https://invincibletanktrouble.github.io/CommunityMazes/).
- Local Room Manager, virtual Laika AI control, Deathmatch mode, and 12-language room translation by [L_Shy_P](https://github.com/L-Shy-P/TankTrouble-Maps).
- Released under the [MIT License](./LICENSE).
