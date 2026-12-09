---
name: zero-stall-agent
description: Accelerate AI coding & desktop agents and eliminate MCP token burn via Tiered Pre-Flight Dry-Runs (Tier 1/2/3), local-first batch scripting, 2-strike loop circuit breakers, and zero-PII release gates.
---

# Zero-Stall Agent Skill

Load and apply these rules whenever executing multi-step engineering, automation, asset batching, or browser QA tasks:

1. **Pre-Flight Probe (1 Shot)**:
   - On Tier 2/3 tasks, run **1** batched command to inspect local runtimes (`node`, `python`, `git`, `gh`, local Playwright browsers, shell execution policies) so you never stall mid-flight on missing binaries or blocked scripts (e.g., Windows `npm.ps1` vs `npm.cmd`).
2. **Adaptive Tiering**:
   - **Tier 1 (≤3 steps)**: Direct parallel execution (zero overhead).
   - **Tier 2 (single module/script)**: 1 probe + 3-line plan → single-pass execution.
   - **Tier 3 (complex engineering)**: 1 Recon pass → phased checkpoints with deterministic automated gates (`tsc`, `build`, headless E2E script).
3. **Compile Loops into Local Scripts**:
   - Replace N slow MCP calls (e.g., 30 Playwright MCP clicks/screenshots or 50 per-file tool calls) with **1 local Python/Node script** executed once.
4. **2-Strike Circuit Breaker**:
   - After 2 identical consecutive errors, halt retries, inspect root cause, and switch strategy.
5. **Release & Privacy Gate**:
   - Before any public commit/push, run an automated regex scan for personal paths, usernames, emails, and secrets, and visually verify any public screenshots/GIFs.
