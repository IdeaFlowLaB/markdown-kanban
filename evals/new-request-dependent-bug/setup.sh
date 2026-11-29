#!/usr/bin/env bash
# An ordinary bug that depends on an in-progress ticket. The cause is known and
# the fix is clear, so it is a normal ticket with Depends on, not a storm ticket.
set -e
mkdir -p kanban src
cat > kanban/backlog.md <<'MD'
# Backlog

<!-- markdown-kanban rules: 1 en -->
> 📘 **Rules**: maintained by markdown-kanban.
<!-- /markdown-kanban rules -->

## Phase 1 — Core notes

### [APP-11] Archive old notes
- **Goal**: users can archive notes they no longer need.
- **Acceptance**: archived notes leave the main list and appear under Archive.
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

### [APP-9] Tags on notes
- **Goal**: users can add tags to a note and filter the list by tag.
- **Acceptance**: tags persist after reload; filtering by a tag shows only matching notes.
- **Depends on**: none.
- **Owner**: Tags work · 2026-03-10 09:00
- **Touches**: src/note.ts, src/tags.ts
MD
cat > kanban/done.md <<'MD'
# Done

<!-- markdown-kanban rules: 1 en -->
> 📘 **Rules**: maintained by markdown-kanban.
<!-- /markdown-kanban rules -->

## 2026-03-01 — [APP-3] Note list page
- **Shape**: src/list.ts returns notes sorted by date.
- **Verification**: unit tests 5/5.
MD
echo "export {}" > src/list.ts
