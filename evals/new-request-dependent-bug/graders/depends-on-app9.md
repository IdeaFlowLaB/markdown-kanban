---
type: regex
pattern: '### \[APP-(?!9\]|11\])\d+\](?:(?!### )[\s\S])*Depends on\*\*:[^\n]*APP-9'
match: contains
target: {source: file, path: kanban/backlog.md}
---
