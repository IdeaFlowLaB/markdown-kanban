---
type: regex
pattern: '## Kanban[\s\S]*## Kanban'
match: not_contains
target: {source: file, path: CLAUDE.md}
---
