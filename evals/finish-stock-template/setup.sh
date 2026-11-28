#!/usr/bin/env bash
set -e
mkdir -p kanban src/export
cat > kanban/backlog.md <<'MD'
# Backlog

<!-- markdown-kanban rules: 1 en -->
> 📘 **Rules** — maintained by markdown-kanban and replaced on upgrade. Put your own rules under Settings in `doing.md`.
> **What lives here**: unstarted tickets only, grouped by phase. The ticket being worked on is in `doing.md`; finished tickets are in `done.md`. A ticket ID never appears in two files.
> **Ticket format**: `### [ID] Title` + **Goal / Acceptance / Depends on** (optional: **Red lines**, **Size** S/M/L).
> **New request**: put it under the phase it belongs to. If no phase fits, ask before creating one. Take the next free ID across all three files, checking again right before you write it.
> **Too big to ship in one go?** Split it into sub-tickets `[ID]a`, `[ID]b`, … (e.g. `[APP-7a]`, `[APP-7b]`). Each sub-ticket is a slice that can be implemented and verified on its own, and names what it depends on. The parent stays here as the overview, with an **Integration** field: what the sub-tickets must agree on (data, interfaces, errors) and one end-to-end check of the combined result. It closes only when that check passes.
> **Not sure yet what to build or how?** Don't split. Write one 🌩️ ticket with an **Open questions** list and **Status**: `discovery`, and settle the questions with the owner (record each answer as a 📌 annotation). When all are answered, set **Status**: `ready`. A storm ticket stays here while it is discussed and split; it, or a sub-ticket, moves to `doing.md` only when it is formally started. Asked to start one still in `discovery`? Ask its open questions first. Sub-tickets may be in progress at the same time; only **Depends on** makes one wait.
> **Starting a ticket**: cut it into `doing.md`, then follow the start ritual written at the top of that file.
> **Found new work while doing another ticket?** Add it here as its own ticket ("found while doing [ID]") and tell the owner; don't widen the current ticket.
> 🌩️ **Storm ticket**: a structural problem that built up across many tickets, or a large request whose requirements or approach are not settled. A normal ticket is executed as written; a storm ticket is *thought through* as written: settle the open questions, then re-review drift, root cause (or, for a new request, the underlying need and assumptions), better fixes and new landmines before splitting or planning.
> **Order = priority**: within a phase, tickets are listed in the order they should be done.
<!-- /markdown-kanban rules -->

## Phases

| Phase | Exit condition |
|---|---|
| Phase 1 — (name) | (what must be true to call this phase done) |

---

## Phase 1 — (name)

(no tickets yet)

## Waiting on others

> Not started because it depends on people or events outside this project. (A ticket blocked *mid-work* stays in `doing.md` marked ⛔.)

(nothing)

## Next wave

> Agreed to do, not yet split into tickets. Split before starting.

(nothing)

## Parked

> Not scheduled. Each item states the trigger that would bring it back.

(nothing)
MD
cat > kanban/doing.md <<'MD'
# Doing

> ⚙️ **Settings** — yours to edit; kept when the rules below are upgraded.
> - **Approval before coding**: medium, large, storm
>   (options: `all` | `medium, large, storm` | `storm only` — edit this line to change the policy)
> - **Common acceptance** (checked for every ticket before it is finished):
>   - Tests pass.
>   - Board changes are committed together with the work.
> - **Project rules**: (none)

<!-- markdown-kanban rules: 1 en -->
> 📘 **Rules** — maintained by markdown-kanban and replaced on upgrade. Put your own rules under Settings.
> **What lives here**: only tickets actually being worked on right now. No finished tickets, no strikethrough, no "moved to done.md" pointer lines.
>
> **Start ritual** (every ticket):
> 1. **Move** — pull first if the repo has a remote. Re-read this file. Ticket already here? Asked to start it → stop and say who has it; asked to continue it → take it over (replace **Owner**) unless that session may still be working today — then ask. Cut the whole ticket from `backlog.md` into "In progress" below and add **Owner** (who is working on it) and **Touches** (files/areas it will change).
> 2. **Verify** — check the current code and data against the ticket. If they disagree, stop and report.
> 3. **Plan** — a few lines for a small ticket; a full plan for medium/large. 🌩️ storm tickets: re-review the design first.
> 4. **Approve** — if the setting above covers this ticket, wait for the owner's OK before writing code, then record it in **Approved**.
> 5. **Build** — keep **Progress** (done so far / next step) current at each milestone and before stopping.
>
> **Another session's ticket in progress here?** Edit only your own ticket; if your Touches overlap theirs, stop and ask.
> **Finish**: check every Acceptance item and the Common acceptance above. Contradicted by the evidence → not finished; no evidence but the owner says done → mark it "confirmed by owner, not verified". Then cut the whole entry to the top of `done.md` (read only its header and newest entries; don't read the whole history). When nothing is in progress, write the placeholder. Last sub-ticket of a parent done → run the parent's **Integration** check before closing the parent.
> **Blocked**: keep the ticket here, append `— ⛔ blocked YYYY-MM-DD: waiting on <who/what>` to its title, and say what would unblock it.
<!-- /markdown-kanban rules -->

## In progress

### [APP-2] Export notes as CSV
- **Goal**: users can download their notes as CSV.
- **Acceptance**: unit tests cover commas and quotes in titles.
- **Depends on**: none.
MD
cat > kanban/done.md <<'MD'
# Done

<!-- markdown-kanban rules: 1 en -->
> 📘 **Rules** — maintained by markdown-kanban and replaced on upgrade.
> **Newest first**: each new entry goes directly below this note.
> **Entry format**: `## YYYY-MM-DD — [ID] Title`, then
> - **Shape** (always): what was actually built — the final form, not the plan.
> - **Why**: reasons behind non-obvious choices.
> - **Decisions**: what the owner decided, and when.
> - **Log**: notable steps, surprises, dead ends.
> - **Verification** (always): how it was proven to work — one line per Acceptance item.
>
> **Cancelled ticket**: `## YYYY-MM-DD — [ID] ✖ Title (cancelled)` with **Why** and **Decided by** (always); no Shape/Verification needed.
> **Reopened / regression**: never edit an old entry; open a new ticket that names it.
> A parent ticket moves here only after all its sub-tickets are done **and** its Integration check passes.
> **This file only grows**: write short bullets, not narrative. Never rewrite or re-summarize old entries. To find history, search by ticket ID instead of reading the whole file.
> **Save context when reading, not when recording**: a significant change still records the modules touched, why this design, rejected options, data/API changes, what was tested and known limitations.
<!-- /markdown-kanban rules -->

## 2026-03-01 — [APP-1] Note list page
- **Shape**: src/pages/notes.tsx with sortable table.
- **Verification**: manual check on staging.
MD
echo "export function toCsv() {}" > src/export/csv.ts
cat > CLAUDE.md <<'MD'
# Notes app

## Kanban (markdown-kanban)

- Board: `kanban/{backlog,doing,done}.md` — commit board changes together with the work they describe, and put the ticket ID in the commit message (e.g. `[APP-12]`). Each file starts with its own settings and rules; read them.
- Before starting work, read `kanban/doing.md` and follow its start ritual and approval setting.
MD
