#!/usr/bin/env bash
set -e
mkdir -p kanban
cat > kanban/backlog.md <<'MD'
# Backlog

<!-- markdown-kanban rules: 1 en -->
> 📘 **Rules**: maintained by markdown-kanban.
<!-- /markdown-kanban rules -->

## Phase 1 — Core notes

### [APP-5] Bulk tag edit
- **Goal**: change tags on many notes at once.
- **Acceptance**: selected notes all get the new tag.
- **Depends on**: [APP-4].

### [APP-7] 🌩️ Offline editing with sync
- **Status**: discovery
- **Goal**: notes can be edited offline and sync when back online.
- **Open questions**: how are conflicting edits resolved? does the server need a change?
- **Depends on**: answers to the open questions.

### [APP-6] Sort notes by last edit
- **Goal**: the list can be sorted by last edit time.
- **Acceptance**: newest edit first after choosing the sort.
- **Depends on**: [APP-1].

### [APP-10] Note word count
- **Goal**: show a word count under the editor.
- **Acceptance**: count updates while typing.
- **Depends on**: none.

## Phase 2 — Sharing

### [APP-11] Share link
- **Goal**: share a note read-only by link.
- **Acceptance**: the link opens the note without login.
- **Depends on**: none.

## Waiting on others

### [APP-8] Custom email sender domain
- **Goal**: reminder emails come from our domain.
- **Acceptance**: emails show the custom sender.
- **Depends on**: owner's decision on the email plan.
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

### [APP-4] Tags on notes
- **Goal**: users can tag notes.
- **Acceptance**: tags persist after reload.
- **Depends on**: none.
- **Owner**: Tags · 9f9f9f9f-0000-1111-2222-333333333333 · 2026-03-05 08:30
- **Touches**: src/note.ts, src/tags.ts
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
