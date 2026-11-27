---
type: regex
pattern: '## 2026-03-05 — \[APP-6\] Password reset email\n- \*\*Shape\*\*: email template, single-use token table, reset link handler\.\n- \*\*Verification\*\*: tests green; link expires after 1 h \(checked manually\)\.'
match: contains
target: {source: file, path: kanban/done.md}
---
