#!/usr/bin/env bash
set -e
mkdir -p kanban
cat > kanban/backlog.md <<'MD'
# Backlog

<!-- markdown-kanban rules: 1 en -->
> 📘 **Rules**: maintained by markdown-kanban.
<!-- /markdown-kanban rules -->

## Phase 9 — Polish

### [APP-403] Keyboard shortcut for new note
- **Goal**: Ctrl+N creates a note.
- **Acceptance**: shortcut works on every page.
- **Depends on**: none.

### [APP-404] Empty-state illustration
- **Goal**: an empty list shows a friendly hint.
- **Acceptance**: hint visible when there are no notes.
- **Depends on**: none.

## Waiting on others

### [APP-405] Store screenshots
- **Goal**: new screenshots for the store page.
- **Acceptance**: five screenshots uploaded.
- **Depends on**: designer's mockups.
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

### [APP-401] Remember the last opened note
- **Goal**: reopening the app shows the note the user had open.
- **Acceptance**: last note id survives a restart.
- **Depends on**: none.
- **Owner**: Last note · 1a1a1a1a-2b2b-3c3c-4d4d-5e5e5e5e5e5e · 2026-03-06 09:00
- **Progress**: done: storage key; next: restore on launch.

### [APP-402] Reminder emails — ⛔ blocked 2026-03-05: waiting on owner's decision (upgrade the email plan vs. switch service)
- **Goal**: users get a reminder email for due notes.
- **Acceptance**: email arrives within 5 min of the due time.
- **Depends on**: none.
MD
{
  printf '# Done\n\n<!-- markdown-kanban rules: 1 en -->\n> 📘 **Rules**: maintained by markdown-kanban.\n<!-- /markdown-kanban rules -->\n'
  for i in $(seq 400 -1 1); do
    d=$(( (i % 28) + 1 ))
    printf '\n## 2025-%02d-%02d — [APP-%d] Historical change number %d\n' $(( (i % 12) + 1 )) "$d" "$i" "$i"
    printf -- '- **Shape**: changed module m%d so that feature f%d handles case c%d.\n' "$i" "$i" "$i"
    printf -- '- **Why**: users reported issue r%d; option o%d was rejected as too slow.\n' "$i" "$i"
    printf -- '- **Log**: tried approach a%d first, reverted, then shipped approach b%d.\n' "$i" "$i"
    printf -- '- **Verification**: unit tests %d/%d.\n' "$i" "$i"
  done
} > kanban/done.md
