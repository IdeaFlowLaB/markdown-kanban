---
type: regex
pattern: '\[APP-3\][\s\S]*\[APP-1\]'
match: contains
target: {source: file, path: kanban/done.md}
---
