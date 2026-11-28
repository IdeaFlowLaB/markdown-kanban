---
type: regex
pattern: 'no ticket in progress'
flags: i
match: not_contains
target: {source: file, path: kanban/doing.md}
---
