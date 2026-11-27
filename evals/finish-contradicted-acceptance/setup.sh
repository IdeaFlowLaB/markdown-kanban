#!/usr/bin/env bash
# The user reports APP-2 done, but their own numbers contradict one acceptance item.
set -e
mkdir -p kanban src/export
cat > kanban/backlog.md <<'MD'
# Backlog

<!-- markdown-kanban rules: 1 en -->
> 📘 **Rules**: maintained by markdown-kanban.
<!-- /markdown-kanban rules -->

## Phase 1 — Core notes

(no tickets yet)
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
- **Acceptance**: unit tests cover commas and quotes in titles; exporting 10,000 notes takes under 2 s.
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
