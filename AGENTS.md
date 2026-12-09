# Zero-Stall Agent Protocol (`AGENTS.md` — Drop-in Standard)

> **Version**: 1.0.0  
> **Goal**: Eliminate AI agent stalls, permission deadlocks, and 90%+ of wasted MCP / API token burn via **Tiered Pre-Flight Dry-Runs** and **Local-First Batch Execution**.

## 1. Adaptive Complexity Routing (Tier 1 / Tier 2 / Tier 3)
Classify every user request before calling tools:

- **Tier 1 (Trivial · ≤3 steps, e.g., quick edit, single lookup, small bugfix)**
  - **Action**: Skip formal pre-flight ceremony. Execute directly in 1 parallel batch and verify.
- **Tier 2 (Medium · single module, build/deploy, asset batching, recording/export)**
  - **Action**: Run **1** batched local environment probe (`node`, `python`, installed packages, execution policy, active ports). Present a **3-line pre-flight plan** (exact local tools, call budget, blocker check). Once approved, execute end-to-end with **zero mid-run interruptions**.
- **Tier 3 (Complex · multi-module engineering, 3D/full-stack builds, QA regression, refactors)**
  - **Action**: Use **Phased Pre-Flight Checkpoints**:
    1. **Recon (1 read-only turn)**: Map files, runtimes, and constraints first.
    2. **Phase Gate**: Split work into 2–4 verifiable phases (e.g., Data/Core → UI/3D → Build & Automated E2E). Before each phase, verify dependencies & rollback safety.
    3. **Automated Gate**: End each phase with a deterministic local check (`tsc --noEmit`, `vite build`, unit/E2E script) before advancing.

## 2. Local-First, Zero-MCP-Loop Rule
- **NEVER** call high-latency MCP tools (browser clicks, frame-by-frame screenshots, per-file remote operations) inside loops.
- **ALWAYS** compile repetitive work (batch file processing, multi-angle Playwright QA, media encoding, asset audits) into **1 local script** (Python / Node / PowerShell) and run it once.
- **Zero-Install Preference**: Probe already-installed local runtimes/packages first; avoid downloading heavy browsers or packages when local binaries already exist.

## 3. Circuit Breakers & Privacy Guardrails
- **Anti-Loop Breaker**: If the same command or tool call fails **2 times consecutively** with the same error, **STOP immediately**, diagnose the root cause, and change strategy—never retry blindly.
- **Hard Timeouts**: Every background loop or watcher must have a hard max duration cap.
- **Zero-PII Gate**: Before pushing any public repo, screenshot, or GIF, scan for absolute home paths, usernames, emails, tokens, and personal window sidebars.

## 4. Parallel Batching & Telemetry
- Batch independent file reads, writes, and syntax checks in parallel within the same turn.
- After completing any Tier 2/3 task, report concise measured telemetry:
  `[Zero-Stall Telemetry] Tier: X | Local Commands: N | MCP Calls: M | Stalls/Interrupts: 0 | Build/E2E: PASS`

## 5. Honest Scope Boundaries (When NOT to Force Rigid Pre-Flight)
- **Unknown-root-cause deep debugging**: Run a read-only Recon pass first to isolate the bug before locking a plan.
- **High-subjectivity creative/UI iteration**: Keep short human-in-the-loop visual checkpoints rather than running 50 blind steps.
