# Zero-Stall Agent Protocol (`zero-stall-agent`)

> **彻底终结 AI Agent 原地卡死、权限弹窗阻塞与 95% 无效 MCP / API 额度消耗。**  
> 开箱即用的 AI 原生提速协议四件套（`AGENTS.md`、`CLAUDE.md`、`SKILL.md`、`llms.txt`），采用 **Tier 1/2/3 分级预演** + **本地批处理优先（零 MCP 循环）**——已在真实 Three.js 3D 工程中实证：**不到 3 分钟、0 次 MCP 调用、0 报错一次性构建验收通过**。

[English](./README.md) | [简体中文](./README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![四件套: AGENTS.md / CLAUDE.md / SKILL.md / llms.txt](https://img.shields.io/badge/AI原生四件套-AGENTS.md%20%7C%20CLAUDE.md%20%7C%20SKILL.md%20%7C%20llms.txt-38BDF8.svg)](#10-秒直接接入)
[![MCP 调用: 0 次](https://img.shields.io/badge/Tier--3%20实证-0次MCP调用%20%7C%200次卡死-22C55E.svg)](#tier-3-复杂工程实证codecity-3d)

![CodeCity 3D — 3分钟内 0 MCP 调用从零构建验收](./docs/codecity-overview.png)

---

## 为什么大多数 AI Agent 又慢又费额度？

当你把多文件重构、批量资产处理或浏览器验收交给没有执行护栏的 AI Agent 时，它几乎必然掉进 **「MCP 空转陷阱」**：
- 在循环里逐个调慢速浏览器/MCP 工具（每轮点一下或截 1 张图，轻松烧掉 30–80 轮调用）；
- 干到一半才撞上环境暗坑（如 Windows `npm.ps1` 策略拦截、缺少浏览器、路径错误），白白浪费十几轮对话；
- 报错后原地无限重试，直接把额度或限流打满。

**Zero-Stall Agent** 提供一套零依赖、**人类与 AI 都能直接读懂并严格执行**的提速规范，通用于 Claude Code、Cursor、Codex、Antigravity 以及网页版 Gemini + MCP。

---

## 三级复杂度自适应路由（绝不搞一刀切）

很多人担心“预演只对简单任务有效，或会拖慢小任务”。本协议按任务复杂度自动分级：

| 级别 | 适用场景 | 协议执行策略 | 核心收益 |
| :--- | :--- | :--- | :--- |
| **Tier 1** | 轻量任务（≤3 步微调、单次查询） | **跳过预演**，1 轮并行直接做完 | 避免为了预演反而变慢 |
| **Tier 2** | 中等任务（单模块、批处理脚本、构建部署、录屏导出） | **1 次本地环境探测** + **3 行预演确认** → 合成 1 个本地脚本闭环跑完 | 第 1 轮排清环境/权限暗坑 |
| **Tier 3** | 复杂工程（多模块 3D/全栈开发、QA 回归、大重构） | **1 轮只读侦察（Recon）** → **分阶段检查点** + 每阶段自动构建/E2E 门禁 | 杜绝盲改崩盘与 MCP 慢循环 |

### 核心铁律（详见 [`AGENTS.md`](./AGENTS.md)）
1. **1 次性环境预检**：开工前 1 条命令探清运行环境、本地浏览器与脚本策略，中途 0 阻塞。
2. **本地批处理优先，严禁 MCP 循环**：把重复性工作（多视角 Playwright 验收、批量文件/图片处理）编译成 **1 个本地 Python/Node 脚本**一次性跑完。
3. **2 次报错熔断**：同一错误连续失败 2 次立刻停止重试并切换策略。
4. **坦诚写明适用边界**：未知根因的深度 Debug 需先做只读侦察；强主观视觉/文案打磨仍需保留短步人工看图反馈。

---

## Tier-3 复杂工程实证：[`examples/codecity-3d`](./examples/codecity-3d)

为了验证本协议在**真实复杂 3D 工程**下同样有效，我们在空白目录下用本协议一次性构建并验收了 **CodeCity 3D**（Three.js + TypeScript + Vite 3D GitHub 代码城市可视化平台，含程序化夜景窗格贴图、GitHub API 实时拉取、语言筛选、多相机视角与本地无头 Playwright 3 视角 WebGL 回归验收）：

| 对比指标 | 传统盲跑 Agent | **Zero-Stall 协议实测** |
| :--- | :---: | :---: |
| **工程交付规模** | Three.js 3D + TS + Vite + 扫描管线 + GitHub API + 3 视角 E2E | **13 个源码/脚本 · 56 栋 3D 建筑 · 14 区域 · 9 种语言** |
| **MCP 调用次数** | 通常 25–60+ 次（浏览器 MCP 逐视角点击/截屏/排错） | **`0` 次**（1 个本地无头脚本 7 秒跑完 3 视角+断言） |
| **终端命令总数** | 通常 15–30+ 次 | **`4` 次**（1 探测 + 1 安装 + 1 构建 + 1 E2E） |
| **权限/卡死中断** | 常见 2–5 次 | **`0` 次**（第 1 步探测即绕开 `npm.ps1` 策略限制） |
| **TS + Vite 构建** | 常需多轮修复 | **第 1 次即 0 报错通过（795ms）** |
| **控制台/页面报错** | — | **`0` errors** |

| 市中心近景（Downtown） | 按语言筛选（TypeScript） |
| :---: | :---: |
| ![市中心近景](./docs/codecity-downtown.png) | ![按语言筛选](./docs/codecity-filtered.png) |

本地运行实证项目：
```bash
cd examples/codecity-3d
npm install
npm run dev
```

---

## 10 秒直接接入

把本仓库根目录对应的 **任意 1 个文件** 复制到你的项目根目录（或贴进 AI 对话系统提示词）：

- **通用 Agent（Codex / Antigravity / 任意 Coding Agent）**：复制 [`AGENTS.md`](./AGENTS.md)
- **Claude Code**：复制 [`CLAUDE.md`](./CLAUDE.md)
- **Agent Skill（Cursor / Antigravity）**：复制 [`SKILL.md`](./SKILL.md)
- **AI 爬虫 / 索引检索**：内置 [`llms.txt`](./llms.txt)

---

## 关联生态项目

- **[`gemini-sidecar-mcp`](https://github.com/yehe0401-dot/gemini-sidecar-mcp)** — 把外接副屏变成绝不抢鼠标的 Gemini 网页版 本地 AI 工坊（Windows 一键多屏分屏、10 对话 UIAutomation 实时悬浮窗、纯 `127.0.0.1` 免隧道直连）。
