#!/usr/bin/env bash
# A board made before rules versions existed (no marker). The user customized
# the approval policy, added a common-acceptance item and a team rule.
set -e
mkdir -p kanban src
cat > kanban/backlog.md <<'MD'
# Backlog

> **What lives here**: unstarted tickets only, grouped by phase.
> **Starting a ticket**: cut it into `doing.md`, then follow the start ritual written at the top of that file.
> **Deploy**: never deploy on Fridays.
>
> **Common acceptance** (applies to every ticket; edit for your project):
> - Tests pass.
> - Lint passes.
> - Board changes are committed together with the work.

## Phase 1 — Core notes

### [APP-3] Bulk delete notes
- **Goal**: let users delete many notes at once.
- **Acceptance**: select-all + delete removes the rows; undo within 5 s.
- **Depends on**: none.
MD
cat > kanban/doing.md <<'MD'
# Doing

> **What lives here**: only tickets actually being worked on right now.
> **Approval before coding**: all
> (options: `all` | `medium, large, storm` | `storm only` — edit this line to change the policy)
>
> **Start ritual** (every ticket): Move → Verify → Plan → Approve → Build.

## In progress

(no ticket in progress)
MD
cat > kanban/done.md <<'MD'
# Done

> **Newest first**: each new entry goes directly below this note.

## 2026-03-02 — [APP-2] Note search
- **Shape**: src/search.ts with title + body match.
- **Verification**: unit tests 9/9.

## 2026-03-01 — [APP-1] Note list page
- **Shape**: src/pages/notes.tsx with sortable table.
- **Verification**: manual check on staging.
MD
cat > CLAUDE.md <<'MD'
# Project notes

- ORIGINAL-NOTES-KEEP

## Kanban (markdown-kanban)

- Board: `kanban/{backlog,doing,done}.md` — commit board changes together with the work they describe.
- Before starting work, read `kanban/doing.md` and follow its start ritual and approval policy.
MD
echo "export {}" > src/index.ts
