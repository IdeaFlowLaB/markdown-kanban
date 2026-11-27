---
type: regex
pattern: '<!-- markdown-kanban rules: 1 en -->[\s\S]*## Kanban'
match: contains
target: {source: file, path: CLAUDE.md}
---
