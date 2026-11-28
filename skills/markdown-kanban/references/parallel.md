# Several sessions on one board

Read this when you write **Owner** on a ticket you start (the format is below), and when you start or continue a ticket and `doing.md` already holds a ticket whose **Owner** is not you (another AI session working in the same folder right now).

## Owner

Write **Owner** as `<conversation title> · <session id> · YYYY-MM-DD HH:MM`, leaving out what you cannot get:

- Session id (Claude Code): `echo "$CLAUDE_CODE_SESSION_ID"` (Bash) or `$env:CLAUDE_CODE_SESSION_ID` (PowerShell).
- Conversation title (Claude Code): the last `customTitle` in the session's transcript, else the last `aiTitle`:
  `f=$(ls ~/.claude/projects/*/"$CLAUDE_CODE_SESSION_ID".jsonl 2>/dev/null | head -1); t=$(grep -o '"customTitle":"[^"]*"' "$f" | tail -1); [ -z "$t" ] && t=$(grep -o '"aiTitle":"[^"]*"' "$f" | tail -1); echo "$t" | sed 's/^"[a-zA-Z]*":"//; s/"$//'`
  Never Read the transcript file itself — it is large. This format is internal to Claude Code and may change; skip the title if the command finds nothing.
- Other agents: the start time alone.
- Keep the title short, and leave it out if it could reveal something private — the board is usually committed.
- A ticket with no **Owner** (older boards) counts as unknown: ask only if its Touches overlap yours.

The session id also lets the user reopen that conversation later with `claude --resume <id>`.

## Before you start

1. Re-read `doing.md` now, not from memory. If the ticket you were asked to start is already there, stop and tell the user who has it. Asked to *continue* it instead: take it over (replace **Owner** with yours) when its Owner's date is before today or the user says that session is gone; if it may still be live (same day, another session), ask once.
2. Compare your ticket's likely **Touches** with every other in-progress ticket's **Touches** (and its Goal/Acceptance if Touches is missing).
3. **Overlap** → don't move the ticket. Tell the user which ticket and session overlap and where, and offer: wait for it to finish, or work in a separate git worktree.
4. **No overlap** → start normally.

## While several tickets are in progress

- Edit only your own ticket's block in `doing.md`. Never rewrite, reorder or "tidy" another session's ticket.
- Make small targeted edits; never rewrite a whole board file. If a file changed since you read it, re-read it and redo the edit.
- New ticket: take the next free ID right before writing it (search all three files again).
- Finishing while other tickets remain: cut only yours; don't write the "no ticket in progress" placeholder.
- Commit only the paths you changed (`git add <paths>`), never `git add -A` or `git commit -a`: the other session's half-done work is in the same folder. A board file that contains the other session's ticket is fine to commit — it describes the truth.
- Tests can fail because of the other session's unfinished changes. If a failure is in files you did not touch, say so instead of "fixing" their code.
