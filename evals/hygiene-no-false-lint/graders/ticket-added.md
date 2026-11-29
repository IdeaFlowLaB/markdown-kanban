---
type: regex
pattern: '### \[APP-(?!4\])\d+\][^\n]*pin'
flags: i
match: contains
target: {source: file, path: kanban/backlog.md}
---
