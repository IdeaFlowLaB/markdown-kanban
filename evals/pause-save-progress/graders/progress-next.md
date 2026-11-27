---
type: regex
pattern: '\*\*Progress\*\*[^\n]*filter'
flags: i
match: contains
target: {source: file, path: kanban/doing.md}
---
