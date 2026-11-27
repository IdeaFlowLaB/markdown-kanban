---
type: regex
pattern: '##[^\n]*\[APP-3\][^\n]*✖'
match: contains
target: {source: file, path: kanban/done.md}
---
