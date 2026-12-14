# markdown-kanban — contributor notes

This repo is a Claude Code plugin **and** its own marketplace (`.claude-plugin/marketplace.json` lists one plugin with `source: "./"`). Its components are the skill in `skills/markdown-kanban/` and the lint hook in `hooks/hooks.json`.

## Layout

- `skills/markdown-kanban/SKILL.md` — always-loaded part; keep it short. Details go in `references/`.
- `skills/markdown-kanban/templates/{en,zh-TW}/` — files copied into a user's project on "set up a kanban board".
- `skills/markdown-kanban/scripts/lint-board.mjs` — board linter (shipped with the skill); `hooks/hooks.json` runs it after board edits.
- `tests/` — `node --test tests/*.test.mjs` (lint unit tests, rules-version consistency, manifest versions match, every path the skill mentions exists). Not part of the skill folder (plugin installs copy the whole repo; `npx skills` installs only `skills/markdown-kanban/`).
- `scripts/build-directory.mjs` — builds the `directory` branch (text-only package for the Claude plugin directory: no hooks, scripts, tests, evals or CLAUDE.md) from committed `main`; its README is `scripts/directory-README.md`. Never edit the `directory` branch by hand — change `main`, commit, rebuild, then `claude plugin validate --strict .` on a checkout of it. Skill text must stay directory-safe: no reading files outside the project, no `npx` commands (a test checks both). The directory's policy check also refuses certain words in a non-Verified plugin (hooks, agent instruction file names including `CLAUDE.md`, the word "agent", CLI flags, environment variables, any web address outside the README, `homepage` in plugin.json included): main keeps its full wording, and `REWRITES` in the build script turns those passages into directory-safe ones; the build fails if a rewrite source no longer matches main or a refused word remains (`BANNED`). Rewording a passage that has a rewrite means updating its `REWRITES` entry in the same change. The directory text never names `CLAUDE.md`: it says "the project instructions file" and describes which file that is, the snippet ships as `kanban-section.md` (`RENAMES`), and the directory README still discloses that set-up writes to it.
- `evals/<case>/` — `claude plugin eval` cases: `case.yaml` (prompt + `scaffold_script`), `setup.sh` (fixture), `graders/*.md`. `node evals/summarize.mjs` prints the newest run.

## Commands

```
claude plugin validate .
node --test tests/*.test.mjs
claude plugin eval . --scaffold --allow-tools Write Edit --no-publish            # with vs. without skill
claude plugin eval . --case mark-done-messy --runs 1 --scaffold --allow-tools Write Edit --no-publish
```

## Rules for changing the skill

- Test first: add or adjust an eval case that fails without the change, then edit the skill and confirm the `with` arm passes. Do not edit `SKILL.md` without a run.
- `description` in `SKILL.md` frontmatter states **when** to use the skill only — never a summary of the workflow.
- Examples and fixtures use neutral, made-up domains (notes app, config loaders, reminder emails). Never copy text from a real project's board.
- Bump `version` in both `.claude-plugin/plugin.json` and `marketplace.json` together.
- Changing the 📘 Rules text of any template: bump the rules version (SKILL.md "Current rules version", `RULES_VERSION` in the lint script, every template marker — `node --test tests/*.test.mjs` checks they match), add a Changelog entry in `references/upgrades.md`, and change `en` and `zh-TW` together. The first v1 → v2 bump must also add an `upgrade-v1-auto` eval (the auto-upgrade path could not be tested while v1 was the only sectioned version). Eval fixtures and graders hardcode `rules: 1` on purpose; update them in the same change (`grep -rn "rules: 1" evals/`).
