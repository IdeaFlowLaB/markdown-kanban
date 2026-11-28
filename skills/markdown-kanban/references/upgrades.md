# Upgrading a board's rules

Read this when a board file's `<!-- markdown-kanban rules: N lang -->` marker is missing, lower, or higher than the current rules version in SKILL.md, or when setting up a board in a language without a template.

Judge each file by its own marker; a file without one is v0.

Always do the user's actual request first, following this skill. Then handle the upgrade; never block the task on it.

## v0 → current (no marker: the board was made before rules versions existed)

A v0 header mixes the user's settings with the rules, so this first migration needs the user's OK.

1. Read the three headers and the Kanban section of `CLAUDE.md` / `AGENTS.md`.
2. Build the new headers from `templates/zh-TW/` (Traditional Chinese) or `templates/en/` (anything else; translate for other languages), in the board's language. Carry over:
   - the **Approval before coding** value;
   - every **Common acceptance** item (it used to be in the `backlog.md` header) into ⚙️ Settings in `doing.md`. If the old header had none, keep the template's default items. Don't add an item twice when it is already a template default.
   - every header line that is not stock template text (a rule the team added) into **Project rules**, word for word.
   Everything below the headers (phases, tickets, entries, placeholder) stays exactly as it is.
3. Show the user what you will keep (settings, lines moved to Project rules) and what is new (the changelog below), and ask before writing. If they decline, don't ask again in this conversation. Show the board's current values as they are, never the template defaults. Skip the question if the user already asked for the upgrade or confirmed it in this conversation.
4. On OK: rewrite only the headers. In each agent instruction file, replace the Kanban section with the template's `claude-md-snippet.md` (markers included) and keep everything else. The old Kanban section runs from its `## Kanban` heading (or translation) to the next `##` heading. A file with no Kanban section gets the snippet appended. Only touch agent instruction files that exist.
5. List tickets the changelog says to check; don't move them yourself.

## vN → current (N ≥ 1)

The 📘 Rules block belongs to this skill, so upgrade without asking:

1. In each board file, replace everything from `<!-- markdown-kanban rules: N lang -->` to `<!-- /markdown-kanban rules -->` with the same block from the current template in that language (translate it for languages without a template). Do the same for the Kanban section of `CLAUDE.md` / `AGENTS.md`. Keep the board's language tag; the marker takes the template's version number.
2. Never touch ⚙️ Settings or anything outside the markers.
3. Tell the user in one line, e.g. "Board rules upgraded from v1 to v2; your settings were not changed", plus any tickets the changelog says to check.

The upgrade shows up in `git diff` and is committed with the work, so it can be reverted.

## Board newer than this skill

A marker higher than the current version means a newer copy of this skill upgraded the board (usually on another machine). Don't edit its Rules; follow them for this session. Tell the user to update the skill: as a Claude Code plugin, `/plugin marketplace update markdown-kanban`, then `/plugin update markdown-kanban@markdown-kanban`, then restart Claude Code; installed with `npx skills`, run `npx skills update`.

## New board in another language

For another language, translate all template text and set the marker's language tag, e.g. `rules: 1 fr`.

## Changelog

- **v1** (plugin 0.5.0): header split into ⚙️ Settings and 📘 Rules with version markers; **Common acceptance** moved from `backlog.md` to Settings in `doing.md`; in-progress tickets carry **Owner / Touches / Approved / Progress**; starting pulls first and checks for other sessions' tickets; finishing checks every Acceptance item; cancelled tickets go to `done.md` marked ✖; reopened work gets a new ticket; ticket ID in commit messages. Check: a 🌩️ ticket in `doing.md` that the user has not formally started belongs in `backlog.md`.
