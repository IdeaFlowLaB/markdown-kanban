#!/usr/bin/env bash
set -e
mkdir -p kanban src
cat > kanban/backlog.md <<'MD'
# Backlog

<!-- markdown-kanban rules: 1 en -->
> 📘 **Rules**: maintained by markdown-kanban.
<!-- /markdown-kanban rules -->

## Phase 1 — Accounts

### [APP-8] Remember me checkbox
- **Goal**: users stay logged in for 30 days if they choose.
- **Acceptance**: session survives a browser restart when checked.
- **Depends on**: none.
MD
cat > kanban/doing.md <<'MD'
# Doing

> ⚙️ **Settings**
> - **Approval before coding**: medium, large, storm
> - **Common acceptance**:
>   - Tests pass.
> - **Project rules**: (none)

<!-- markdown-kanban rules: 1 en -->
> 📘 **Rules**: maintained by markdown-kanban.
<!-- /markdown-kanban rules -->

## In progress

(no ticket in progress)
MD
cat > kanban/done.md <<'MD'
# Done

<!-- markdown-kanban rules: 1 en -->
> 📘 **Rules**: maintained by markdown-kanban.
<!-- /markdown-kanban rules -->

## 2026-03-05 — [APP-6] Password reset email
- **Shape**: email template, single-use token table, reset link handler.
- **Verification**: tests green; link expires after 1 h (checked manually).

## 2026-03-01 — [APP-4] Login page
- **Shape**: src/login.ts with email + password form.
- **Verification**: e2e login test passes.
MD
echo "export const RESET_TTL_MS = 3600000; // ORIGINAL-RESET" > src/reset.ts
