---
name: markdown-kanban
description: Use when a project has a kanban/ directory (backlog.md, doing.md, done.md), or the user asks to set up a kanban or board, add or open a ticket, task or to-do item for later, start or pick up a ticket, mark a ticket or task done or finished, cancel a ticket, report a ticket blocked, ask what to work on next or for the board's status, or tidy the backlog.
---

# Markdown Kanban

## Overview

The board is three Markdown files in the repo, committed together with the work they describe:

- `kanban/backlog.md` — unstarted tickets only
- `kanban/doing.md` — tickets actually being worked on right now
- `kanban/done.md` — finished tickets, newest first: the project's decision history

**Core principle: every ticket lives in exactly one file, in full.** A ticket is *moved* by cutting the whole entry out of one file and pasting it into the next. Nothing is left behind.

## Ticket format

```markdown
### [APP-12] Short imperative title
- **Goal**: outcome and why.
- **Acceptance**: observable checks that prove it is done.
- **Depends on**: ticket IDs, decisions, or "none".
```

Optional: **Red lines** (what must not happen), **Size** (S/M/L). While in `doing.md` a ticket also carries **Owner** (who is working on it — see Start step 1), **Touches** (files/areas it will change), **Approved** (who approved the plan, when) and **Progress** (done so far / next step — overwrite it, don't append; the story goes to `done.md` **Log**). Reuse the project's ID prefix and take the next free number across all three files. Write in the board's existing language (field names included); for a new board, use the user's language.

**Each file starts with a header. Read it before editing the file and never delete it.** `doing.md` opens with ⚙️ **Settings** (approval policy, common acceptance, project rules): they are the user's and override this skill, project rules included. Every file has 📘 **Rules** between `<!-- markdown-kanban rules: N lang -->` and `<!-- /markdown-kanban rules -->`: a copy of this skill's procedure. If the board's copy is older than this skill, follow this skill. Current rules version: **1**. Marker missing, lower or higher → read `references/upgrades.md`; do the user's task first and never block it on the upgrade.

## Reading the board (save context)

`done.md` only grows. **Never read it whole by default**: read its header and the newest few entries (`Read` with a small limit, ~60 lines), and search it (Grep) for the ticket IDs or terms the current task needs. Read further only when tracing a past decision requires it. `doing.md` is read in full; `backlog.md` only the sections you need.

Don't rewrite, re-summarize or reorder existing entries, and don't copy history into new tickets — cite the ID. Write `done.md` entries as short field bullets, not narrative. **This saves context when reading, never by recording less**: keep the decisions, rejected options, data/API changes, tests and known limitations.

## Workflows

**Set up** (no `kanban/` yet): copy `backlog.md`, `doing.md`, `done.md` from this skill's `templates/zh-TW/` (Traditional Chinese) or `templates/en/` (anything else) into `kanban/` with their headers intact (for another language, translate all template text and set the marker's language tag, e.g. `rules: 1 fr`). Fill in phase names if the user has described the plan; otherwise leave the placeholders (do not block setup on it). Append the same folder's `claude-md-snippet.md` (markers included) to the project's agent instruction files so every future session reads the board: `CLAUDE.md` (Claude Code) and `AGENTS.md` (Codex, Cursor and most other agents). Add it to each of these that exists, and create the one for the agent you are running in if it is missing. Never overwrite existing content; skip a file that already has a Kanban section.

**New request**: add a ticket to `backlog.md` under the phase it belongs to (ask if none fits). Take the next free ID across all three files, checking again right before you write it. Do not start implementing unless asked. Found new work while doing another ticket? Same: a new ticket saying "found while doing [ID]", and tell the user; don't widen the current ticket.

**Unclear request → 🌩️ storm ticket, not a split.** If the requirements or the right approach are not settled yet (the user says they don't know, or there are open design questions), write ONE ticket marked 🌩️ with an **Open questions** list, ask the user those questions, and split only after they are answered (see `references/conventions.md`). A storm ticket stays in `backlog.md` through discovery and splitting, with **Status** `discovery` (questions open) → `ready` (all answered); it, or a sub-ticket, moves to `doing.md` only when the user starts it, through the normal start ritual. Asked to start one still in `discovery`? Ask its open questions first; never answer them yourself in a plan. When resuming one, read its annotations and ask only what is still open.

**Big request → split first.** If one ticket could not ship on its own (several features, several layers, or several independently testable pieces), write a parent ticket plus sub-tickets `[APP-7a]`, `[APP-7b]`, … Each sub-ticket is a slice that can be implemented and verified on its own, and its **Depends on** names the sub-tickets it needs. The parent lists the sub-tickets in order, has an **Integration** field (the data/interfaces the sub-tickets must agree on, and one end-to-end check of the combined result), and stays in backlog until all are done.

**Start a ticket** — follow the start ritual in the header of `doing.md`:

1. **Move**: If the repo has a remote, `git pull` first (stop and report if it is not clean). Re-read `doing.md`. Another session's ticket in progress there (different **Owner**)? Read `references/parallel.md` first. Then cut the ticket from `backlog.md` into "In progress" (replacing the placeholder, if any) and add **Owner** (`<conversation title> · $CLAUDE_CODE_SESSION_ID · start time`, as far as you can get them — see `references/parallel.md`) and **Touches**.
2. **Verify**: compare the current code/data with the ticket. Mismatch → stop and report.
3. **Plan**.
4. **Approve**: read the **Approval before coding** setting in `doing.md` (default `medium, large, storm`). If it covers this ticket, reply with what you verified, the plan, and an explicit question asking the user to approve it — then **stop**; write no code until they do. When they approve, record it in **Approved**.
5. **Build.** Update **Progress** at each milestone and before you stop or the user switches topic. Asked to continue a ticket already in `doing.md`: replace its **Owner** with yours, follow **Progress**, and don't re-ask for the approval it records for that plan (work outside the recorded plan still follows the approval setting).

Sizing: **small** = one obvious change, a few lines, no design choice, no data/API/schema change. Anything else is **medium** or **large**. A **Size** field on the ticket wins. When unsure, treat it as medium.

🌩️ storm ticket (a structural problem built up across tickets, or a request whose right approach was unclear): before planning, read `references/conventions.md` and do the full re-review.

**Finish a ticket**: check every **Acceptance** item and the **Common acceptance** in `doing.md` Settings against the evidence you actually have (what the user reported, test output, commands you ran; reading code is not a check, and missing evidence is not a contradiction). Evidence contradicts an item → not finished: say which, and either keep working or record a user-agreed 📌 rescope. No evidence for an item but the user says the ticket is done → finish, and mark that item "confirmed by user, not verified" in **Verification** and in your reply, even if only a person could check it. The user has not said it is done and only a person can check an item → ask. Then cut the entry out of `doing.md` (and out of `backlog.md` if a copy is there) and write a `done.md` entry at the **top**, under the header:

```markdown
## YYYY-MM-DD — [APP-12] Title
- **Shape**: what was actually built.
- **Verification**: how it was proven to work.
```

**Verification** covers each Acceptance item. Add **Why / Decisions / Log** when there is something to say. If `doing.md` is now empty, write `(no ticket in progress)` (or the board language's equivalent, e.g. `（目前無進行中票）`). When the last sub-ticket of a parent is done, the parent's **Integration** check must still pass: run it (or ask the user to) and move the parent to `done.md` only then, with the result in its **Verification**. Passing sub-tickets alone do not close the parent.

**Cancelled** (user drops it): cut it and write `## YYYY-MM-DD — [ID] ✖ Title (cancelled)` at the top of `done.md` with **Why** and **Decided by**. **Reopened / regression**: never edit the old entry; open a new ticket that names it. **Blocked, rescoped, or storm ticket; phases**: see `references/conventions.md`.

**"What next?" / board status**: see `references/conventions.md`; recommend or report, change nothing.

## Hygiene check (after every board edit)

If Node is available, run `node <this skill's folder>/scripts/lint-board.mjs` (as a Claude Code plugin it runs automatically after each board edit) and fix every error it reports. Then check:

- [ ] No strikethrough (`~~`), ✅-in-place, or "moved to done.md" pointer lines anywhere
- [ ] `doing.md` holds only tickets truly in progress (or the placeholder)
- [ ] `backlog.md` holds only unstarted tickets
- [ ] Each ticket's entry exists in exactly one file (other entries may mention its ID)
- [ ] Rules headers are still at the top of each file
- [ ] Remind the user to commit the board with the work

**Leftovers already on the board are violations to clean up, not a convention to copy.** If you see an old strikethrough line or recap pointer, remove it while you are there.

## Common mistakes

| Mistake | Fix |
|---|---|
| Striking through or ticking the ticket in `doing.md` | Cut it; the record goes in `done.md` |
| "✅ moved to done.md" line left in `doing.md` | Delete it; `done.md` already says so |
| Appending to the bottom of `done.md` | Newest entry goes at the top |
| Starting a ticket but leaving it in `backlog.md` | Cut, don't copy |
| One `KANBAN.md` or `TODO.md` file | Three files under `kanban/` |
| Kanban section only in `CLAUDE.md` when the project uses `AGENTS.md` | Add it to every agent instruction file that exists |
| Moving a 🌩️ ticket to `doing.md` to discuss or split it | It stays in `backlog.md` until the user starts it |
| Filling in a `discovery` ticket's open questions yourself when asked to start | Ask them; defaults only as user-accepted 📌 assumptions |
| Refusing to start a sub-ticket because another is in progress | Several may run at once; only **Depends on** makes one wait |
| Editing or "tidying" another session's ticket in `doing.md` | Touch only your own; check **Touches** overlap before starting |
| Executing a 🌩️ ticket as written | Re-review first (`references/conventions.md`) |
| Coding a medium ticket right after moving it | Verify, plan, then stop for approval |
| One huge ticket for a multi-part feature | Parent + shippable sub-tickets `[ID]a`, `[ID]b` |
| Splitting a request whose approach is still unknown | One 🌩️ ticket with open questions; ask first |
| Closing a parent because every sub-ticket passed | Run the parent's **Integration** check first |
| Closing a ticket on "it's done" with Acceptance items unchecked | Check each; contradicted → not done; unverified → say so |
| Reading all of `done.md` to add one entry | Header + newest entries; Grep for the rest |
| Deleting or skipping a file's rules header | Keep it; read it first |
| Hand-editing a board's 📘 Rules, or migrating a v0 board without asking | Upgrade per `references/upgrades.md` |

See `references/examples.md` for before/after examples.
