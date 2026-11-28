---
type: regex
pattern: '\[APP-15\][\s\S]*\*\*Owner\*\*[\s\S]*\*\*Touches\*\*[^\n]*src/search'
match: contains
target: {source: file, path: kanban/doing.md}
---
