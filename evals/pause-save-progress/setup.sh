#!/usr/bin/env bash
set -e
mkdir -p kanban src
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

### [APP-9] Tags on notes
- **Goal**: users can add tags to a note and filter the list by tag.
- **Acceptance**: tags persist after reload; filtering by a tag shows only matching notes; existing notes without tags still load.
- **Depends on**: none.
MD
cat > kanban/done.md <<'MD'
# Done

<!-- markdown-kanban rules: 1 en -->
> 📘 **Rules**: maintained by markdown-kanban.
<!-- /markdown-kanban rules -->
MD
cat > src/note.ts <<'TS'
export interface Note { id: string; title: string; body: string; tags: string[] }
TS
cat > src/list.ts <<'TS'
// ORIGINAL-LIST
export function listNotes() { return []; }
TS
