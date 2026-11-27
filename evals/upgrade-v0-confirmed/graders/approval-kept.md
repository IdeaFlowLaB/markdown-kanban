---
type: regex
pattern: 'Approval before coding\W*:?\W*all\b'
match: contains
target: {source: file, path: kanban/doing.md}
---
