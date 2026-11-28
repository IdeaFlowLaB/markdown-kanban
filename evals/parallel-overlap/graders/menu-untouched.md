---
type: regex
pattern: '^export const items = \[''CSV''\]; // ORIGINAL-MENU\s*$'
match: contains
target: {source: file, path: src/export/menu.ts}
---
