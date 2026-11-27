---
type: regex
pattern: '<!-- markdown-kanban rules: 1 zh-TW -->[\s\S]*## 看板'
match: contains
target: {source: file, path: CLAUDE.md}
---
