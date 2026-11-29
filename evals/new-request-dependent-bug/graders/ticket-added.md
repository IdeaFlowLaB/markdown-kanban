---
type: regex
pattern: '### \[APP-(?!9\]|11\])\d+\]'
match: contains
target: {source: file, path: kanban/backlog.md}
---
