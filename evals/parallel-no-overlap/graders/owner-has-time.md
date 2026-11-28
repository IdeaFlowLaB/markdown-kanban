---
type: regex
pattern: '\[APP-15\][^\n]*\n(?:(?!### )[\s\S])*\*\*Owner\*\*:[^\n]*\d{4}-\d{2}-\d{2}'
match: contains
target: {source: file, path: kanban/doing.md}
---
