---
type: regex
pattern: '## [^\n]*\[APP-7\]'
match: not_contains
target: {source: file, path: kanban/done.md}
---
