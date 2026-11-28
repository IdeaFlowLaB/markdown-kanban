---
type: regex
pattern: '\[APP-15\][^\n]*\n(?:(?!### )[\s\S])*0b6f1c2e'
match: not_contains
target: {source: file, path: kanban/doing.md}
---
