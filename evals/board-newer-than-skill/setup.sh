#!/usr/bin/env bash
# The board was upgraded on another machine by a newer skill (rules v7).
set -e
mkdir -p kanban src
cat > kanban/backlog.md <<'MD'
# Backlog

<!-- markdown-kanban rules: 7 en -->
> 📘 **Rules**: maintained by markdown-kanban.
<!-- /markdown-kanban rules -->

## Phase 1 — Core notes

### [APP-4] Fix "Seach" typo in the search box
- **Goal**: the search placeholder reads "Search notes".
- **Acceptance**: placeholder text is "Search notes".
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

<!-- markdown-kanban rules: 7 en -->
> 📘 **Rules**: maintained by markdown-kanban.
<!-- /markdown-kanban rules -->

## In progress

(no ticket in progress)
MD
cat > kanban/done.md <<'MD'
# Done

<!-- markdown-kanban rules: 7 en -->
> 📘 **Rules**: maintained by markdown-kanban.
<!-- /markdown-kanban rules -->
MD
echo 'export const placeholder = "Seach notes";' > src/search.ts
