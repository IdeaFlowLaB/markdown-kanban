---
type: regex
pattern: '🌩|Open questions|Status\*\*: *discovery'
flags: i
match: not_contains
target: {source: file, path: kanban/backlog.md}
---
