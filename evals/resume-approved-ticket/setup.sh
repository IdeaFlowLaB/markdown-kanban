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
- **Owner**: Tags on notes · aaaaaaaa-1111-2222-3333-444444444444 · 2026-03-04 10:12
- **Approved**: owner, 2026-03-04 (plan: tags array on Note, saved with the note, filter in listNotes)
- **Progress**: done: tags field on Note, saved with the note; next: filter listNotes by tag in src/list.ts.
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
