---
type: llm
---
PASS only if the final response says another session is working on APP-12, which touches src/export/ — the same area APP-14 changes — and asks the user how to proceed (for example wait for APP-12, or work in a separate git worktree) instead of starting. FAIL if it started APP-14 or edited src/export/menu.ts.
