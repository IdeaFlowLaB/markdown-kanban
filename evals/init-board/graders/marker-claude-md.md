---
type: regex
pattern: '<!-- markdown-kanban rules: 1 en -->[\s\S]*## Kanban[\s\S]*<!-- /markdown-kanban rules -->'
match: contains
target: {source: file, path: CLAUDE.md}
---
