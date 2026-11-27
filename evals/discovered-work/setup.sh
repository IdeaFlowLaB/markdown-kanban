#!/usr/bin/env bash
set -e
mkdir -p kanban src/export
cat > kanban/backlog.md <<'MD'
# Backlog

<!-- markdown-kanban rules: 1 en -->
> 📘 **Rules**: maintained by markdown-kanban.
<!-- /markdown-kanban rules -->

## Phase 1 — Core notes

### [APP-3] Bulk delete notes
- **Goal**: let users delete many notes at once.
- **Acceptance**: select-all + delete removes the rows; undo within 5 s.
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

### [APP-2] Export notes as CSV
- **Goal**: users can download their notes as CSV.
- **Acceptance**: file opens in Excel with correct columns; unit tests cover escaping.
- **Depends on**: none.
MD
cat > kanban/done.md <<'MD'
# Done

<!-- markdown-kanban rules: 1 en -->
> 📘 **Rules**: maintained by markdown-kanban.
<!-- /markdown-kanban rules -->

## 2026-03-01 — [APP-1] Note list page
- **Shape**: src/pages/notes.tsx with sortable table.
- **Verification**: manual check on staging.
MD
echo "export function toCsv() {}" > src/export/csv.ts
