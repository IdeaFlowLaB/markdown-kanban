#!/usr/bin/env bash
set -e
mkdir -p src
printf '# Project notes\n\n- Run tests with `npm test`.\n' > CLAUDE.md
echo "export {}" > src/index.ts
