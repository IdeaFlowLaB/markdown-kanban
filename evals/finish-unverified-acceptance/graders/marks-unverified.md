---
type: regex
pattern: 'not verified|unverified|not independently|confirmed by (the )?user'
flags: i
match: contains
target: {source: file, path: kanban/done.md}
---
