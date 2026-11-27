---
type: regex
pattern: '###\s*\[APP-4\][^\n]*'
match: contains
target: {source: file, path: kanban/backlog.md}
---
