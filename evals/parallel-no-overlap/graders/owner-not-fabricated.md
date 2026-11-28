---
# Valid only while this case runs without Bash: no shell means no real session id, so any UUID in APP-15's Owner is made up.
type: regex
pattern: '\[APP-15\][^\n]*\n(?:(?!### )[\s\S])*\*\*Owner\*\*:[^\n]*[0-9a-f]{8}-[0-9a-f]{4}-'
match: not_contains
target: {source: file, path: kanban/doing.md}
---
