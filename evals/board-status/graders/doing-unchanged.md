---
type: regex
pattern: '\[APP-401\][\s\S]*\[APP-402\]'
match: contains
target: {source: file, path: kanban/doing.md}
---
