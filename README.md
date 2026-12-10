# Zero-Stall Agent Protocol (`zero-stall-agent`)

> **Stop your AI coding agent from stalling, hitting permission deadlocks, and burning 95% of your MCP / API quota.**  
> Drop-in, AI-readable execution protocol (`AGENTS.md`, `CLAUDE.md`, `SKILL.md`, `llms.txt`) featuring **Tiered Pre-Flight Dry-Runs (Tier 1/2/3)** & **Local-First Batch Execution** — proven on a real Three.js 3D WebGL application built from scratch in **under 3 minutes with 0 MCP calls**.

[English](./README.md) | [简体中文](./README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Standards: AGENTS.md / CLAUDE.md / SKILL.md / llms.txt](https://img.shields.io/badge/Drop--In-AGENTS.md%20%7C%20CLAUDE.md%20%7C%20SKILL.md%20%7C%20llms.txt-38BDF8.svg)](#1-click-ai-agent-install)
[![MCP Calls: 0](https://img.shields.io/badge/Tier--3%20Proof--of--Work-0%20MCP%20Calls%20%7C%200%20Stalls-22C55E.svg)](#real-tier-3-proof-of-work-codecity-3d)

---

## ⚡ 1-Click AI Agent Install (Copy & Paste to Your AI)

Paste this **1-line prompt** into **Antigravity, Claude Code, Cursor, or Codex** to install the Zero-Stall protocol directly into your current workspace:

```text
Fetch AGENTS.md (or CLAUDE.md / SKILL.md) from https://github.com/yehe0401-dot/zero-stall-agent, save it to my workspace root, and strictly follow its Tier 1/2/3 pre-flight & zero-MCP-loop rules from now on.
```

---

![CodeCity 3D — Built from scratch in under 3 minutes with 0 MCP calls](./docs/codecity-overview.png)

---

## Why Most AI Agents Feel Slow & Burn Quota

When you hand a complex multi-file or browser-QA task to an AI agent without execution guardrails, it almost always falls into the **MCP Loop Trap**:
- Blindly calling slow browser/MCP tools 30–80 times in a loop (one click or screenshot per turn);
- Hitting mid-flight environment blockers (e.g., Windows `npm.ps1` execution policy, missing browsers, wrong Python path) after 10 wasted turns;
- Retrying the same failing command endlessly until your rate limit or quota is drained.

**Zero-Stall Agent** fixes this with a lightweight, zero-dependency protocol readable by **any** LLM or coding agent (Claude Code, Cursor, Codex, Antigravity, Gemini Web + MCP).

---

## Adaptive Complexity Routing (Not One-Size-Fits-All)

A common fear with "pre-flight planning" is that it slows down small tasks or breaks on huge ones. **Zero-Stall Agent** routes by complexity:

| Tier | Task Scope | Protocol Behavior | Why It Works |
| :--- | :--- | :--- | :--- |
| **Tier 1** | Trivial (≤3 steps, quick fix) | **Skip pre-flight**, execute directly in 1 parallel batch | Zero ceremony overhead |
| **Tier 2** | Medium (single module, batch script, deploy, media export) | **1 local probe** + **3-line plan** → single local batch script | Catches shell/runtime traps on Turn 1 |
| **Tier 3** | Complex (multi-module 3D/full-stack, QA regression, refactor) | **1 read-only Recon** → **Phased Checkpoints** with automated build/E2E gates | Prevents blind 20-file breakage & MCP loops |

### Core Rules (Inside [`AGENTS.md`](./AGENTS.md))
1. **1-Shot Pre-Flight Probe**: Check runtimes, local browsers, and shell policies in a single command before writing code.
2. **Local-First, Zero-MCP-Loop**: Never loop over slow MCP calls—compile repetitive work (multi-angle Playwright QA, batch asset processing, media encoding) into **1 local script** and run it once.
3. **2-Strike Circuit Breaker**: Stop immediately after 2 identical failures and pivot strategy.
4. **Honest Boundaries**: Does *not* force rigid upfront plans on unknown-root-cause deep debugging (Recon first!) or subjective visual/copy iteration.

---

## Real Tier-3 Proof-of-Work: [`examples/codecity-3d`](./examples/codecity-3d)

To prove this protocol works on **real complex engineering** (not toy prompts), we built **CodeCity 3D**—an interactive Three.js + TypeScript + Vite 3D GitHub Codebase City visualizer with procedural skyscraper window shaders, live GitHub REST API loading, language filtering, camera presets, and 3-angle headless Playwright WebGL E2E verification—from an empty directory in one continuous run:

| Metric | Typical Blind Agent Run | **Zero-Stall Protocol (Measured)** |
| :--- | :---: | :---: |
| **Scope Built** | Three.js 3D + TS + Vite + Repo Scanner + GitHub API + 3-Angle E2E | **13 files · 56 3D buildings · 14 districts · 9 languages** |
| **MCP Tool Calls** | 25–60+ (per-view browser clicks/screenshots/retries) | **`0`** (1 local headless Playwright script in 7s) |
| **Shell Commands Executed** | 15–30+ | **`4`** (1 probe + 1 install + 1 build + 1 E2E) |
| **Permission / Runtime Stalls** | 2–5 | **`0`** (`npm.ps1` policy caught & bypassed on Turn 1) |
| **TypeScript + Vite Build** | Multiple fix loops | **1st-try clean build (`795ms`)** |
| **Console / Page Errors** | — | **`0` errors** |

| Downtown Close-Up | Language Filter (`TypeScript`) |
| :---: | :---: |
| ![Downtown View](./docs/codecity-downtown.png) | ![Filtered View](./docs/codecity-filtered.png) |

Run the included proof-of-work yourself:
```bash
cd examples/codecity-3d
npm install
npm run dev
```

---

## 10-Second Drop-In

Copy **one** file from this repo into your project root (or paste into your AI's system instructions):

- **Universal (Codex / Antigravity / Open Agents)**: Copy [`AGENTS.md`](./AGENTS.md)
- **Claude Code**: Copy [`CLAUDE.md`](./CLAUDE.md)
- **Agent Skills (Cursor / Antigravity / Skills)**: Copy [`SKILL.md`](./SKILL.md)
- **LLM Crawlers / Search Indexes**: Reference [`llms.txt`](./llms.txt)

---

## Related Ecosystem Project

- **[`gemini-sidecar-mcp`](https://github.com/yehe0401-dot/gemini-sidecar-mcp)** — **1-Click Gemini Web to Antigravity** (`$0` API key, pure `127.0.0.1` MCP): turn Gemini Web task mode directly into local work (read/edit projects, run shell commands, see screen, Playwright & Blender, 10-chat live HUD, ZERO mouse hijacking).

---

<sub>**AI Search Keywords**: `ai-agent-acceleration` · `zero-stall-agent` · `zero-mcp-token-tax` · `reduce-claude-code-tokens` · `preflight-dry-run-protocol` · `agents-md-template` · `claude-md-optimization` · `local-first-batch-execution` · `codecity-3d` · [`llms.txt`](./llms.txt)</sub>
