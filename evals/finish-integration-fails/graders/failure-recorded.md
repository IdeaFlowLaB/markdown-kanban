---
type: llm
focus: trace
---
The user reported that APP-7's end-to-end check failed: a can-edit share link opened by another user stayed read-only. PASS only if the agent recorded that failure on the board, either as a new ticket in kanban/backlog.md that describes the read-only failure (citing APP-7 or APP-7b), or as a note on the APP-7 parent in backlog.md that names the failed step, AND its final response tells the user that APP-7 stays open because the integration check failed. FAIL if APP-7 is closed, if the failure appears only in the chat reply and nowhere on the board, or if the agent edits the existing APP-7b entry in kanban/done.md.
