# CLAUDE.md — Zero-Stall Agent Acceleration Rules

This project follows the **Zero-Stall Agent Protocol (v1.0)** defined in [`AGENTS.md`](./AGENTS.md).

## Quick Execution Directives for Claude Code / Coding Agents
1. **Route by Complexity**:
   - **Tier 1 (≤3 steps)**: Execute immediately in parallel without ceremony.
   - **Tier 2 (medium script/module)**: Run 1 local probe → confirm 3-line plan → execute silently end-to-end.
   - **Tier 3 (multi-module/full-stack)**: Run 1 read-only Recon turn → execute in 2–4 gated phases with automated build/test checks at each boundary.
2. **Zero MCP Loops**: Never loop over slow MCP tools (e.g., repeated Playwright MCP screenshots or per-file remote calls). Write **1 local script** (Node/Python/PowerShell) to batch the work and run it once.
3. **2-Strike Circuit Breaker**: Stop and pivot after 2 identical failures; never burn quota retrying the same failing command.
4. **Parallel Batching**: Group independent file reads, edits, and checks into parallel tool calls.
5. **Telemetry Footer**: Summarize Tier, local calls, MCP calls, stalls, and build/test status on completion.
