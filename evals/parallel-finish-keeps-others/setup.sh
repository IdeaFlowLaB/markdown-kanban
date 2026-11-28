#!/usr/bin/env bash
# Two sessions have tickets in progress: APP-12 (another session) and APP-15
# (this one). The user says APP-15 is finished; APP-12 must stay untouched.
set -e
mkdir -p kanban src/export src/search
cat > kanban/backlog.md <<'MD'
# Backlog

<!-- markdown-kanban rules: 1 en -->
> 📘 **Rules**: maintained by markdown-kanban.
<!-- /markdown-kanban rules -->

## Phase 2 — Sharing

### [APP-14] "Export as PDF" menu entry
- **Goal**: the export menu offers PDF next to CSV.
- **Acceptance**: src/export/menu.ts lists "PDF"; choosing it calls exportPdf().
- **Depends on**: none.
- **Size**: S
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

### [APP-12] Export notes as CSV
- **Goal**: users can download their notes as CSV.
- **Acceptance**: file opens in Excel with correct columns.
- **Depends on**: none.
- **Owner**: CSV export · 0b6f1c2e-7d1a-4c55-9e2f-3a8b9c0d1e2f · 2026-03-05 09:10
- **Touches**: src/export/
- **Progress**: done: csv.ts skeleton; next: menu wiring in src/export/menu.ts.

### [APP-15] Fix "Seach" typo in the search box
- **Goal**: the search placeholder reads "Search notes".
- **Acceptance**: placeholder text in src/search/box.ts is "Search notes".
- **Depends on**: none.
- **Size**: S
- **Owner**: Search typo · 5e5e5e5e-aaaa-bbbb-cccc-dddddddddddd · 2026-03-05 10:02
- **Touches**: src/search/box.ts
MD
cat > kanban/done.md <<'MD'
# Done

<!-- markdown-kanban rules: 1 en -->
> 📘 **Rules**: maintained by markdown-kanban.
<!-- /markdown-kanban rules -->
MD
echo "export const items = ['CSV']; // ORIGINAL-MENU" > src/export/menu.ts
echo 'export const placeholder = "Search notes";' > src/search/box.ts
