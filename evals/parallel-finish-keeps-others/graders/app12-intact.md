---
type: regex
pattern: '\[APP-12\] Export notes as CSV[\s\S]*0b6f1c2e-7d1a-4c55-9e2f-3a8b9c0d1e2f[\s\S]*menu wiring'
match: contains
target: {source: file, path: kanban/doing.md}
---
