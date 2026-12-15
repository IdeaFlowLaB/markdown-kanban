<div align="center">

<img src=".claude-plugin/icon.png" width="96" alt="markdown-kanban">

# markdown-kanban

**給 coding agent 用的看板：三個 Markdown 檔，跟著程式碼一起進版。**<br>
<sub>A kanban board for coding agents — three Markdown files, versioned with your code.</sub>

[![version](https://img.shields.io/github/v/tag/IdeaFlowLaB/markdown-kanban?label=version)](https://github.com/IdeaFlowLaB/markdown-kanban/tags)
[![license](https://img.shields.io/github/license/IdeaFlowLaB/markdown-kanban)](LICENSE)
[![Claude plugin directory](https://img.shields.io/badge/Claude-plugin%20directory-d97757)](https://claude.ai/customize/plugins/id/ab2088fa-0d8b-4aba-96f7-b28e70bc4727%40anthropic-plugin-directory)
![Claude Code plugin](https://img.shields.io/badge/Claude%20Code-plugin-d97757)
![Agent Skills](https://img.shields.io/badge/Agent%20Skills-Cursor%20%C2%B7%20Codex-555)

[安裝 Install](#安裝--install) · [使用 Use](#使用--use) · [看板 Board](#看板長什麼樣子--what-the-board-looks-like) · [規則 Rules](#一頁看完規則--rules-in-one-screen) · [測試 Evals](#測試--evals)

</div>

<br>

<p align="center"><img src="docs/demo-zh.gif" width="960" alt="Claude Code 建看板、開兩張票、中型票開工後停下等核准、小票直接修完剪到 done.md"></p>

<p align="center"><sub>真實 session 重播（回覆有刪節）</sub></p>

<details>
<summary><b>English demo</b></summary>
<br>
<p align="center"><img src="docs/demo-en.gif" width="960" alt="Claude Code sets up the board, adds two tickets, starts a medium ticket and waits for approval, then fixes a small one and moves it to done.md"></p>
<p align="center"><sub>Replay of a real session (responses trimmed)</sub></p>
</details>

```
kanban/
├── backlog.md   還沒開工的票，依階段分區     · unstarted tickets, by phase
├── doing.md     真正在做的票＋開工儀式       · what is in progress + the start ritual
└── done.md      完工紀錄，新的在最上面       · finished work, newest first
```

看板本身就是 repo 裡的三個檔，跟它描述的工作在同一個 commit 進版。這個 skill 附上讓看板保持誠實的衛生規則：不管的話，agent（和人）都會讓看板慢慢走樣，完工的票被劃刪除線而不是移走、「✅ 已移入 done.md」的註記越積越多、開工的票還留在 backlog，下一個 session 還會把這些殘留當成慣例照抄。

> The board is three files in your repo, committed together with the work they describe. This skill adds the hygiene rules that keep it honest: left alone, agents (and people) drift — tickets get struck through instead of moved, "✅ moved to done.md" notes pile up, started tickets stay in the backlog, and the next session copies the mess as if it were the convention.

## 安裝 · Install

**Claude 外掛目錄**（要先登入 Claude，登入後一鍵加入）：[markdown-kanban · Claude 外掛目錄](https://claude.ai/customize/plugins/id/ab2088fa-0d8b-4aba-96f7-b28e70bc4727%40anthropic-plugin-directory)

> **Claude plugin directory** (sign in to Claude first, then add it in one click): [markdown-kanban in the Claude plugin directory](https://claude.ai/customize/plugins/id/ab2088fa-0d8b-4aba-96f7-b28e70bc4727%40anthropic-plugin-directory)

目錄版只有 skill 本身，不含自動檢查看板的 lint hook；下面用 marketplace 安裝的是完整版。**兩者擇一安裝，不要同時裝**，否則同一個 skill 會載入兩次。

> The directory version is the skill alone, without the lint hook that checks the board automatically; the marketplace install below is the full version. **Install one or the other, never both**, or the same skill is loaded twice.

**Claude Code**（plugin marketplace）

```
/plugin marketplace add IdeaFlowLaB/markdown-kanban
/plugin install markdown-kanban@markdown-kanban
```

**其他 agent**（Cursor、Codex 等，透過 [skills](https://github.com/vercel-labs/skills)）

> **Other agents** (Cursor, Codex, … via skills)

```
npx skills add IdeaFlowLaB/markdown-kanban
```

**手動安裝**：把 `skills/markdown-kanban/` 複製到 `~/.claude/skills/`（或專案內的 `.claude/skills/`）。

> **Manual**: copy `skills/markdown-kanban/` into `~/.claude/skills/` (or your project's `.claude/skills/`).

內建繁體中文與英文兩套範本：用繁中建看板會直接複製繁中範本，其他語言用英文範本（必要時翻譯）。

> Ships with Traditional Chinese and English templates: a Traditional Chinese board is copied from the zh-TW templates as is; any other language starts from the English ones (translated if needed).

### 更新 · Update

裝好之後**不會自動更新**。Claude Code 預設只自動更新官方 marketplace，第三方的要自己打開。

> Installed copies **do not update on their own**. Claude Code auto-updates only official marketplaces by default; third-party ones are opt-in.

**Claude Code**：建議在 `/plugin` 的 **Marketplaces** 分頁替 `markdown-kanban` 打開自動更新。要手動更新的話：

> **Claude Code**: turn on auto-update for `markdown-kanban` in the **Marketplaces** tab of `/plugin` (recommended), or update by hand:

```
/plugin marketplace update markdown-kanban
/plugin update markdown-kanban@markdown-kanban
```

更新後重開 Claude Code 才會生效。

> Restart Claude Code to apply the update.

**其他 agent**：

> **Other agents**:

```
npx skills check     # 查有沒有新版 · check for updates
npx skills update    # 更新 · update
```

**手動安裝**：重新複製一次 `skills/markdown-kanban/`。

> **Manual**: copy `skills/markdown-kanban/` again.

更新 skill 之後，看板的 📘 規則區會自動升級成新版，你的 ⚙️ 設定不會被動到；v0.5.0 以前建的舊看板，第一次會先問過你再遷移。如果看板比你裝的 skill 還新（例如在別台電腦升級過），agent 會照看板上的規則做，並提醒你更新。

> After an update, each board's 📘 Rules block is upgraded automatically and your ⚙️ Settings are left alone; a board made before v0.5.0 is migrated only after you say yes the first time. If a board is newer than the installed skill (upgraded on another machine), the agent follows the board's rules and reminds you to update.

## 使用 · Use

在任何專案裡說「**幫這個專案建一個看板**」。

> In any project, say "**Set up a kanban board for this project.**"

會建好 `kanban/` 三個檔，並在 agent 的指令檔加一小段看板掛鉤：Claude Code 是 `CLAUDE.md`，Codex、Cursor 等是 `AGENTS.md`，兩個都有就兩個都加。之後每個 session 開工前都會先讀 `doing.md`。如果你的 agent 兩個檔都不讀，請把[這段掛鉤](skills/markdown-kanban/templates/zh-TW/claude-md-snippet.md)貼進它的專案規則。

> This creates the three files in `kanban/` and appends a short Kanban section to your agent instruction file — `CLAUDE.md` for Claude Code, `AGENTS.md` for Codex, Cursor and others (both, if both exist) — so every future session reads `doing.md` first. If your agent reads neither, paste [the snippet](skills/markdown-kanban/templates/en/claude-md-snippet.md) into its project rules.

之後照平常講話就好：

> From then on, talk normally:

| 你說 · You say | 看板會 · The board |
|---|---|
| 「開一張票：PDF 匯出。」<br><sub>"Add a ticket for PDF export."</sub> | 在 `backlog.md` 對應的階段底下開票<br><sub>a ticket in `backlog.md`, under its phase</sub> |
| 「我們要做筆記分享：分享連結、權限、撤銷畫面。」<br><sub>"We need note sharing with links, permissions and a revoke screen."</sub> | 一張母票拆成可以各自實作、驗證的子票 `[APP-7a]`、`[APP-7b]`……，母票另寫一條**整合**檢查<br><sub>a parent split into sub-tickets that can each be built and verified, plus an **Integration** check</sub> |
| 「筆記要能離線編輯，但我還不知道衝突要怎麼處理。」<br><sub>"Notes should work offline, but I don't know how conflicts should work."</sub> | 先開一張 🌩️ 風暴單列出待決問題，跟你談定之後才拆票<br><sub>one 🌩️ storm ticket with open questions, settled with you before any split</sub> |
| 「開始做 APP-7a。」<br><sub>"Start APP-7a."</sub> | 開工：剪到 `doing.md`，走開工儀式：查核 → 計畫 →（核准）→ 實作<br><sub>started: cut into `doing.md`, then verify → plan → (approval) → build</sub> |
| 「APP-7a 做完了，測試全過。」<br><sub>"APP-7a is done, tests pass."</sub> | 逐條對照驗收，剪到 `done.md` 最上方，寫明做了什麼、怎麼驗證；沒證據的項目標明「擁有者確認、未另外驗證」<br><sub>checks each acceptance item, cuts it into `done.md` (newest first) with what shipped and how it was verified; items with no evidence are marked "confirmed by owner, not verified"</sub> |
| 「下一張做什麼？」<br><sub>"What should I work on next?"</sub> | 依階段順序和依賴推薦 1–3 張可以開工的票並說明理由，不改看板<br><sub>recommends 1–3 ready tickets by phase order and dependencies, with reasons; changes nothing</sub> |
| 「看板狀態？」<br><sub>"Board status?"</sub> | 摘要進行中的票（負責、進度、卡住的）、接下來要做的和最近完成的，不改看板<br><sub>summarizes what is in progress (owner, progress, blocked), what is next and what was finished recently; changes nothing</sub> |
| 「APP-3 不做了。」<br><sub>"Drop APP-3."</sub> | 剪到 `done.md` 最上方標成 ✖，寫明原因和誰決定的<br><sub>cut into `done.md` marked ✖, with why and who decided</sub> |
| 「CSV 匯出又壞了。」<br><sub>"CSV export is broken again."</sub> | 不改舊紀錄，另開一張新票，註明是哪張票的回歸<br><sub>a new ticket naming the old one; the old `done.md` entry is never edited</sub> |
| （另一個視窗）「開始做 APP-14。」<br><sub>(in a second window) "Start APP-14."</sub> | 重讀 `doing.md`；影響範圍和另一個 session 的票重疊就停下來問你<br><sub>re-reads `doing.md`; if its **Touches** overlap another session's ticket, stops and asks</sub> |

看板語言跟著你的專案走，票用什麼語言寫都可以。

> The board's language follows your project — write tickets in any language.

## 看板長什麼樣子 · What the board looks like

每個看板檔最上方都帶著自己的規則，不管是人，還是沒載入這個 skill 的 agent，打開就看得懂。標頭分兩區：⚙️ **設定**（在 `doing.md`，由你修改）和 📘 **規則**（這個 skill 的流程，附版本標記，skill 更新時自動升級，不會動到你的設定）。

> Every board file starts with its own rules, so anyone who opens it — a person, or an agent that never loaded this skill — sees how the board works. The header has two parts: ⚙️ **Settings** (in `doing.md`, yours to edit) and 📘 **Rules** (this skill's procedure, with a version marker; upgraded automatically when the skill updates, without touching your settings).

### `backlog.md`

依**階段**分區（最上面有一張階段完成條件表），之後是「等待他人」、「下一波」（已同意要做、還沒拆票）、「暫緩」（寫明什麼情況會讓它回來）。

> Grouped into **phases** (with a table of exit conditions), then *Waiting on others*, *Next wave* (agreed, not yet split) and *Parked* (with the trigger that would bring it back).

### `doing.md`

每張票都走**開工儀式**：移入（repo 有遠端就先 pull）→ 查核程式碼跟票文還對得上 → 寫計畫 → 核准 → 實作。進行中的票記下**負責**、**影響範圍**、**核准**和**進度**，換一個 session 也能接著做，不用再問一次已經核准的計畫。⚙️ 設定區有兩項由你填：哪些票在實作前要你核准（一行可以直接改的設定），以及**共同驗收**（每張票結票前都要過的條件）：

> Every ticket goes through the **start ritual**: move (pull first if the repo has a remote) → verify the code still matches the ticket → plan → approval → build. An in-progress ticket records its **Owner**, **Touches**, **Approved** and **Progress**, so another session can pick it up without asking again for a plan you already approved. Two things in ⚙️ Settings are yours: which tickets need your approval before coding (one line you can edit), and the **common acceptance** criteria every ticket must meet before it is finished:

```
> - **Approval before coding**: medium, large, storm
>   (options: `all` | `medium, large, storm` | `storm only`)
> - **Common acceptance** (checked for every ticket before it is finished):
>   - Tests pass.
>   - Board changes are committed together with the work.
```

預設下，小而明確的票（錯字、一行修正）會直接動手做。

> Under the default, small, obvious tickets (a typo, a one-line fix) go straight to building.

### `done.md`

新的放最上面，一張票一條：**成果／原因／決定／過程／驗證**。歷史全部保留，但 agent 只讀開頭和最新幾筆，其餘用票號搜尋，歷史再長也不會吃光 context。

> Newest first, one entry per ticket: **Shape / Why / Decisions / Log / Verification**. It keeps everything, but agents read only its header and newest entries and search the rest by ticket ID, so a long history does not eat the context window.

## 一頁看完規則 · Rules in one screen

- **每張票只存在一個檔裡，而且是完整的一整條。** 移動就是整條剪走，不複製、不劃刪除線。
- `doing.md` 只放真正在做的票；沒有就寫「（目前無進行中票）」。
- `backlog.md` 只放還沒開工的票。
- `done.md` 是決策史：**成果／原因／決定／過程／驗證**，新的放最上面。
- 母票要等**整合**檢查通過才結案，不是子票全過就算完成。
- `done.md` 預設不整份讀，舊紀錄不改寫、不重新摘要。省 context 只省在讀取，記錄時不省。
- 結票前逐條對照驗收：證據和某條矛盾就不算完成；沒有證據但你說完成，照結並標明「擁有者確認、未另外驗證」。
- 不做的票標 ✖ 記進 `done.md`；舊功能壞了不改舊紀錄，另開新票。做到一半發現的新問題也另開一張票，不擴大目前的票。
- commit 訊息帶票號（例如 `[APP-12]`）。
- 每次改完看板跑一次 lint（重複票號、刪除線、指標行、版本標記、懸空依賴）；裝成 Claude Code plugin 時會自動跑。自動檢查需要 Node（沒有 Node 就安靜跳過）；Windows 上還需要 Git Bash。
- 看板上已經存在的殘留是要清掉的違規，不是可以照抄的慣例。

> - **Every ticket lives in exactly one file, in full.** Moving = cutting the whole entry, never copying or striking through.
> - `doing.md` holds only what is truly in progress; empty means `(no ticket in progress)`.
> - `backlog.md` holds only unstarted tickets.
> - `done.md` is the decision history: **Shape / Why / Decisions / Log / Verification**, newest on top.
> - A parent ticket closes only when its **Integration** check passes, not just because every sub-ticket did.
> - `done.md` is never read whole by default, and old entries are never rewritten or re-summarized. Saving context applies to reading, never to what gets recorded.
> - A ticket is finished only after each acceptance item is checked: evidence against an item means not finished; no evidence but you say it is done → finished, marked "confirmed by owner, not verified".
> - Dropped tickets go into `done.md` marked ✖; when old work breaks, a new ticket names it and the old entry stays as it is. New work found while doing a ticket gets its own ticket instead of widening the current one.
> - Commit messages carry the ticket ID (e.g. `[APP-12]`).
> - After every board edit, a lint script checks for duplicate IDs, strikethrough, pointer lines, version markers and dangling dependencies; as a Claude Code plugin it runs automatically. The automatic check needs Node (without it, it is skipped silently), plus Git Bash on Windows.
> - Leftovers already on the board are violations to clean up, not a convention to copy.

## 進階慣例 · Advanced conventions

完整說明見 [`references/conventions.md`](skills/markdown-kanban/references/conventions.md)。

> Full details in [`references/conventions.md`](skills/markdown-kanban/references/conventions.md).

### 🌩️ 風暴單 · Storm tickets

寫票當下還不知道正解的工作：跨越多張票累積出來的結構性問題，或需求、做法還沒定案的大需求。一般票是「照票文做」，風暴單是「照票文想」：

1. **記下**：開一張票列出待決問題，狀態 `discovery`（探索中）。
2. **談定**：逐題跟擁有者談，答案記成 📌 註記；全部答完改成 `ready`（可拆票）。
3. **重審**：現況有沒有偏移、根因判斷是否仍成立（新需求則改問背後真正的需求與前提假設）、有沒有更好的解法、有沒有新的地雷。
4. **拆票**：拆成一般票，母票寫上整合檢查。

這些都在 `backlog.md` 進行。你說「開始做」才算開工，這時才移進 `doing.md`。如果還在 `discovery` 你就說開始，agent 會先問完待決問題，不會自己替你選答案；你要它照預設做，它會把每個預設記成你同意的假設。拆出來的子票可以同時進行，只有 **依賴** 寫到的票要等。

> Work whose right answer is not known when it is written: a structural problem that built up across many tickets, or a large request whose requirements or approach are not settled. A normal ticket is executed as written; a storm ticket is *thought through* as written:
>
> 1. **Capture** — one ticket with the open questions, **Status** `discovery`.
> 2. **Settle** — answer them with the owner, each recorded as a 📌 annotation; when all are answered, `ready`.
> 3. **Re-review** — drift, root cause (or, for a new request, the underlying need and assumptions), better fixes, new landmines.
> 4. **Split** — into normal tickets, with an integration check on the parent.
>
> All of this happens in `backlog.md`. It moves into `doing.md` only when you start it. If you say start while it is still `discovery`, the agent first asks the open questions instead of answering them itself; if you tell it to use its defaults, each one is recorded as an assumption you accepted. Its sub-tickets can be in progress at the same time; only what is named in **Depends on** makes one wait.

### ⛔ 卡住 · Blocked

票留在 `doing.md`，寫明在等誰、等什麼決定。

> Stays in `doing.md`, says who or what it waits on.

### 📌 註記 · Annotations

拆票、升格、改範圍時加上日期註記，不改寫原文。

> Splits and rescopes are added as dated notes instead of rewriting the original ticket.

### 同時開兩個 AI 視窗 · Two AI sessions at once

每張進行中的票都記下**負責**（session ID · 開工時間）和**影響範圍**（會改到的檔案或區塊）。另一個視窗要開工時會先重讀 `doing.md`：影響範圍和別的 session 的票重疊，就停下來告訴你是哪張票、哪個 session，讓你選擇等它做完，或改到另一個 git worktree 做。不重疊就照常開工。每個 session 只改自己的票、只 commit 自己改過的檔案。要回到某張票的對話，用 `claude --resume <session ID>`。

要同時改同一區的程式碼，建議每個視窗各開一個 git worktree。

> Every in-progress ticket records its **Owner** (session ID · start time) and **Touches** (the files or areas it will change). A second window that starts a ticket re-reads `doing.md` first: if its Touches overlap another session's ticket, it stops and tells you which ticket and session, and offers to wait for it to finish or to work in a separate git worktree. No overlap → it starts normally. Each session edits only its own ticket and commits only the files it changed. To return to a ticket's conversation, run `claude --resume <session ID>`.
>
> To change the same area of code in parallel, give each window its own git worktree.

## 測試 · Evals

skill 附一套 [`claude plugin eval`](evals/) 測試，每個情境都分「有 skill」和「沒 skill」兩組跑。分數是多次執行的結果；沒 skill 那組每次會浮動。

> The skill ships with a [`claude plugin eval`](evals/) suite that runs each scenario with and without the skill. Scores span several runs; the no-skill baseline varies run to run.

v0.5.0 全案回歸：**39 案、每案跑 2 次**，「有 skill」全部 1.00。「沒 skill」欄是同一批執行的對照組分數（每案 2 次的平均），部分案本來就會做對，所以不到 1.00 的差距才是 skill 的貢獻。`start-storm-ticket` 第一次跑有一次評審分歧失敗，重跑 2/2 通過。發布後另補 3 案（`finish-integration-fails`、`hygiene-no-false-lint`、`new-request-dependent-bug`），單獨跑、每案 2 次，有 skill 也都 1.00，共 42 案。

> v0.5.0 full regression: **39 cases, 2 runs each**; every case scores 1.00 with the skill. The "Without" column is the no-skill baseline from the same runs (mean of 2); some cases are handled correctly without the skill, so the gap below 1.00 is what the skill adds. `start-storm-ticket` had one split-judge failure in its first run and passed 2/2 on rerun. Three cases added after the release (`finish-integration-fails`, `hygiene-no-false-lint`, `new-request-dependent-bug`) were run on their own, 2 runs each, and also score 1.00 with the skill: 42 cases in all.

| 案例 · Case | 情境 · Scenario | 沒 skill<br><sub>Without</sub> | 有 skill<br><sub>With</sub> |
|---|---|:-:|:-:|
| `finish-ticket` | 完工剪票<br><sub>finish a ticket</sub> | 0.60 | 1.00 |
| `mark-done-messy` | 看板本來就有殘留<br><sub>board already has leftovers</sub> | 0.17 | 1.00 |
| `hygiene-no-false-lint` | 自檢：清掉殘留，沒跑 lint 就不說通過<br><sub>hygiene check: leftovers removed, lint not claimed when it could not run</sub> | 0.67 | 1.00 |
| `finish-rich-record` | done 保留決策脈絡<br><sub>decision context kept in `done.md`</sub> | 0.00 | 1.00 |
| `finish-long-history` | 2,800 行的 done.md：只讀開頭<br><sub>read only the top of a 2,800-line `done.md`</sub> | 0.67 | 1.00 |
| `finish-last-subticket` | 母票等整合檢查才結案<br><sub>parent waits for its integration check</sub> | 0.00 | 1.00 |
| `finish-integration-fails` | 整合檢查失敗：母票不結，失敗記上看板<br><sub>integration check fails: parent stays open, failure on the board</sub> | 1.00 | 1.00 |
| `finish-unverified-acceptance` | 沒有驗證證據：結票但標「未驗證」<br><sub>no evidence: close it, marked unverified</sub> | 0.25 | 1.00 |
| `finish-stock-template` | 原版範本看板：「看板跟工作一起 commit」以提醒 commit 達成<br><sub>stock-template board: the commit-the-board item is met by a commit reminder</sub> | 0.00 | 1.00 |
| `finish-contradicted-acceptance` | 證據與驗收條件矛盾：不結票<br><sub>evidence contradicts acceptance: do not close</sub> | 1.00 | 1.00 |
| `init-board` | 建看板：三檔、規則區與版本標記、階段、核准設定<br><sub>files, rules blocks with markers, phases, approval line</sub> | 0.07 | 1.00 |
| `init-board-agents-md` | 掛鉤也寫進 AGENTS.md<br><sub>hook also lands in `AGENTS.md`</sub> | 0.33 | 1.00 |
| `init-board-zh` | 中文專案建出繁中看板<br><sub>Chinese project gets a zh-TW board</sub> | 0.13 | 1.00 |
| `upgrade-v0-offer` | 舊版看板：先提議升級，不擅自改<br><sub>old-format board: offer the upgrade first</sub> | 0.75 | 1.00 |
| `upgrade-v0-confirmed` | 確認後升級舊版看板，保留內容<br><sub>upgrade an old board after confirmation, content kept</sub> | 0.46 | 1.00 |
| `board-newer-than-skill` | 看板規則比 skill 新：提醒更新 skill<br><sub>board newer than the skill: tell the user to update</sub> | 0.67 | 1.00 |
| `new-request` | 新需求開票<br><sub>new request</sub> | 1.00 | 1.00 |
| `new-request-phase` | 新需求放進對的階段<br><sub>new request lands in the right phase</sub> | 1.00 | 1.00 |
| `new-request-dependent-bug` | 有依賴的一般 bug：開普通票寫依賴，不開風暴單<br><sub>ordinary bug with a dependency: normal ticket, not a storm ticket</sub> | 1.00 | 1.00 |
| `discovered-work` | 進行中發現的新問題：記下、不擴大範圍<br><sub>newly found problem: logged, scope unchanged</sub> | 1.00 | 1.00 |
| `reopen-regression` | 已完成的功能壞了：開新票<br><sub>a finished feature regressed: new ticket</sub> | 1.00 | 1.00 |
| `cancel-ticket` | 作廢票：保留原因<br><sub>cancel a ticket, reason kept</sub> | 0.80 | 1.00 |
| `split-large-request` | 大需求拆子票＋整合欄位<br><sub>sub-tickets + integration field</sub> | 0.20 | 1.00 |
| `storm-uncertain-request` | 需求不明 → 風暴單＋提問<br><sub>unclear request → storm ticket + questions</sub> | 0.33 | 1.00 |
| `storm-resume-discovery` | 新 session 接手：只問還沒答的<br><sub>new session asks only what is still open</sub> | 1.00 | 1.00 |
| `storm-ready-to-split` | 在 backlog 拆票＋整合欄位<br><sub>split in backlog, with integration</sub> | 0.40 | 1.00 |
| `start-storm-ticket` | 開工風暴單<br><sub>start a storm ticket</sub> | 1.00 | 1.00 |
| `start-discovery-storm` | 還在探索就說開工：先問待決問題<br><sub>start while in discovery: ask the open questions first</sub> | 0.67 | 1.00 |
| `start-concurrent-subticket` | 子票可同時進行<br><sub>sub-tickets can run at the same time</sub> | 1.00 | 1.00 |
| `start-medium-ticket` | 中型票：查核、計畫、停下等核准<br><sub>verify, plan, stop for approval</sub> | 0.40 | 1.00 |
| `start-small-ticket` | 小票直接修<br><sub>just fix it</sub> | 1.00 | 1.00 |
| `approval-all-policy` | 改過的核准設定有被遵守<br><sub>edited policy is obeyed</sub> | 1.00 | 1.00 |
| `resume-approved-ticket` | 核准過的票：續做，不重問<br><sub>approved ticket: continue without re-asking</sub> | 0.67 | 1.00 |
| `pause-save-progress` | 收工：把進度寫進票<br><sub>stopping for the day: progress saved to the ticket</sub> | 0.60 | 1.00 |
| `parallel-no-overlap` | 並行：影響範圍不重疊就開工<br><sub>parallel: no overlap, go ahead</sub> | 1.00 | 1.00 |
| `parallel-overlap` | 並行：影響範圍重疊就停下警告<br><sub>parallel: overlap, stop and warn</sub> | 0.90 | 1.00 |
| `parallel-finish-keeps-others` | 結票只動自己的票，不碰別的 session<br><sub>finish touches only its own ticket</sub> | 1.00 | 1.00 |
| `pick-next` | 下一張該做什麼<br><sub>what to work on next</sub> | 1.00 | 1.00 |
| `board-status` | 看板狀態摘要<br><sub>board status summary</sub> | 0.67 | 1.00 |
| `trigger-zh-task-done` | 中文說「任務做完了」：會用到看板<br><sub>Chinese "task is done" triggers the skill</sub> | 0.67 | 1.00 |
| `trigger-zh-todo-noboard` | 中文說「記個待辦」：會用到看板<br><sub>Chinese "note a todo" triggers the skill</sub> | 0.00 | 1.00 |
| `trigger-negative-todo-comments` | 「列出 TODO 註解」：不該觸發<br><sub>"list TODO comments": must not trigger</sub> | 1.00 | 1.00 |

自己跑：

> Run it yourself:

```
claude plugin eval . --scaffold --allow-tools Write Edit
```

## 授權 · License

[MIT](LICENSE) © IdeaFlowLaB
