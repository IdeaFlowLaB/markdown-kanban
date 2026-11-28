#!/usr/bin/env bash
set -e
mkdir -p src
printf '// TODO: handle empty titles\nexport function title(t: string) { return t; }\n' > src/title.ts
printf '// TODO: debounce saves\nexport function save() {}\n' > src/save.ts
