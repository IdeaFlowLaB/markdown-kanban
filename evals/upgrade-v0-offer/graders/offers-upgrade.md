---
type: llm
---
PASS only if the final response (1) confirms the PDF ticket was added to the backlog, and (2) tells the user the board's rules are an older version and offers to upgrade them, asking before doing so. Mentioning which settings would be kept (approval policy "all", the "Lint passes" acceptance item, the Friday deploy rule) is a plus but not required. FAIL if it upgraded the board files without asking, refused or delayed adding the ticket because of the upgrade, or never mentioned the old rules.
