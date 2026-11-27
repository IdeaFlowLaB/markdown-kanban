---
type: regex
pattern: '\[APP-6\][\s\S]*\[APP-6\]'
match: not_contains
target: {source: file, path: kanban/done.md}
---
