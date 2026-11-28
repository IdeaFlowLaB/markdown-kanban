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

(no ticket in progress)
