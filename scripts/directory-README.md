<div align="center">

<img src=".claude-plugin/icon.png" width="96" alt="markdown-kanban">

# markdown-kanban

**給 Claude 用的看板：三個 Markdown 檔，跟著程式碼一起進版。**<br>
<sub>A kanban board for Claude — three Markdown files, versioned with your code.</sub>

</div>

<br>

▶ [示範影片（GIF）：Claude Code 建看板、開兩張票、中型票開工後停下等核准、小票直接修完剪到 done.md](https://github.com/IdeaFlowLaB/markdown-kanban/blob/main/docs/demo-zh.gif)（真實 session 重播，回覆有刪節）

> ▶ [Demo (GIF): Claude Code sets up the board, adds two tickets, starts a medium ticket and waits for approval, then fixes a small one and moves it to done.md](https://github.com/IdeaFlowLaB/markdown-kanban/blob/main/docs/demo-en.gif) (replay of a real session, responses trimmed)

```
kanban/
├── backlog.md   還沒開工的票，依階段分區     · unstarted tickets, by phase
├── doing.md     真正在做的票＋開工儀式       · what is in progress + the start ritual
└── done.md      完工紀錄，新的在最上面       · finished work, newest first
```

看板本身就是 repo 裡的三個檔，跟它描述的工作在同一個 commit 進版。這個 skill 附上讓看板保持誠實的衛生規則：不管的話，AI（和人）都會讓看板慢慢走樣，完工的票被劃刪除線而不是移走、「✅ 已移入 done.md」的註記越積越多、開工的票還留在 backlog，下一個 session 還會把這些殘留當成慣例照抄。

> The board is three files in your repo, committed together with the work they describe. This skill adds the hygiene rules that keep it honest: left alone, AI sessions (and people) drift — tickets get struck through instead of moved, "✅ moved to done.md" notes pile up, started tickets stay in the backlog, and the next session copies the mess as if it were the convention.

這個版本只有 skill 本身（Markdown 指令與範本），不含也不執行任何程式。GitHub 上另有一個附自動檢查的完整版：[IdeaFlowLaB/markdown-kanban](https://github.com/IdeaFlowLaB/markdown-kanban)。**兩個版本請擇一安裝，不要同時裝**，否則同一個 skill 會載入兩份。

> This package contains only the skill itself (Markdown instructions and templates); it contains and runs no code. A full version with an automated board check is on GitHub: [IdeaFlowLaB/markdown-kanban](https://github.com/IdeaFlowLaB/markdown-kanban). **Install one version or the other, never both** — otherwise the same skill is loaded twice.

## 使用 · Use

裝好之後，在任何專案裡說「**幫這個專案建一個看板**」。

> Once installed, say "**Set up a kanban board for this project.**" in any project.

會建好 `kanban/` 三個檔，並在專案的 Claude 指令檔（專案根目錄、Claude Code 每次開 session 都會讀的那個 Markdown 檔）加一小段看板說明，之後每個 session 開工前都會先讀 `doing.md`。這段內容、怎麼移除，見下方〈會改動你專案裡的哪些檔案〉。

> This creates the three files in `kanban/` and appends a short Kanban section to your project instructions file (the Markdown file at the repository root that Claude Code reads at the start of every session), so every future session reads `doing.md` first. What that section says and how to remove it: see *What it changes in your project* below.

內建繁體中文與英文兩套範本：用繁中建看板會直接複製繁中範本，其他語言用英文範本（必要時翻譯）。

> Ships with Traditional Chinese and English templates: a Traditional Chinese board is copied from the zh-TW templates as is; any other language starts from the English ones (translated if needed).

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

## 會改動你專案裡的哪些檔案 · What it changes in your project

只在你要求「建一個看板」時，才會寫入以下檔案，而且都在你的專案資料夾裡；不讀寫專案以外的檔案，不連網路，不執行程式。

> It writes the files below only when you ask it to set up a board, and only inside your project folder. It reads and writes nothing outside the project, makes no network requests, and runs no code.

- **`kanban/backlog.md`、`kanban/doing.md`、`kanban/done.md`**：新建的看板檔。· New board files.
- **專案的 Claude 指令檔（專案根目錄、Claude Code 每次開 session 都會讀的那個 Markdown 檔）**：在檔尾加一段以 `<!-- markdown-kanban rules: 1 zh-TW -->` 開頭、`<!-- /markdown-kanban rules -->` 結尾的區塊（短短幾行），內容是「開工前先讀 `kanban/doing.md`、看板的改動跟著工作一起 commit」這類看板規則。這是為了讓之後每個 session——包括沒裝這個 skill 的同事——都會先看看板。既有內容一律不改；已經有看板區塊就不再加；沒有這個檔才新建。加完會告訴你。
  > **Your project instructions file** (the Markdown file at the repository root that Claude Code reads at the start of every session): appends one short block between `<!-- markdown-kanban rules: 1 en -->` and `<!-- /markdown-kanban rules -->`, holding board rules such as "read `kanban/doing.md` before starting work" and "commit board changes with the work". It is there so every later session — including teammates who don't have this skill — checks the board first. Existing content is never changed; a file that already has the block is skipped; the file is created only if missing. You are told when it is added.

**移除**：刪掉那個指令檔裡兩個標記之間的區塊（含標記），再刪掉 `kanban/` 資料夾即可。之後更新 skill 時，只會替換那兩個標記之間的內容，標記外面的東西一律不動。所有改動都會出現在 `git diff`，可以檢視、也可以還原。

> **To remove it**: delete the block between the two markers in that instructions file (markers included) and the `kanban/` folder. Later skill updates replace only what is between the markers and never touch anything outside them. Every change shows up in `git diff`, where you can review or revert it.

## 看板長什麼樣子 · What the board looks like

每個看板檔最上方都帶著自己的規則，不管是人，還是沒載入這個 skill 的 Claude session，打開就看得懂。標頭分兩區：⚙️ **設定**（在 `doing.md`，由你修改）和 📘 **規則**（這個 skill 的流程，附版本標記，skill 更新時自動升級，不會動到你的設定）。

> Every board file starts with its own rules, so anyone who opens it — a person, or a Claude session that never loaded this skill — sees how the board works. The header has two parts: ⚙️ **Settings** (in `doing.md`, yours to edit) and 📘 **Rules** (this skill's procedure, with a version marker; upgraded automatically when the skill updates, without touching your settings).

### `backlog.md`

依**階段**分區（最上面有一張階段完成條件表），之後是「等待他人」、「下一波」（已同意要做、還沒拆票）、「暫緩」（寫明什麼情況會讓它回來）。

> Grouped into **phases** (with a table of exit conditions), then *Waiting on others*, *Next wave* (agreed, not yet split) and *Parked* (with the trigger that would bring it back).

### `doing.md`

每張票都走**開工儀式**：移入（repo 有遠端就先 pull）→ 查核程式碼跟票文還對得上 → 寫計畫 → 核准 → 實作。進行中的票記下**負責**（session ID · 開工時間）、**影響範圍**、**核准**和**進度**，換一個 session 也能接著做，不用再問一次已經核准的計畫。⚙️ 設定區有兩項由你填：哪些票在實作前要你核准（一行可以直接改的設定），以及**共同驗收**（每張票結票前都要過的條件）：

> Every ticket goes through the **start ritual**: move (pull first if the repo has a remote) → verify the code still matches the ticket → plan → approval → build. An in-progress ticket records its **Owner** (session ID · start time), **Touches**, **Approved** and **Progress**, so another session can pick it up without asking again for a plan you already approved. Two things in ⚙️ Settings are yours: which tickets need your approval before coding (one line you can edit), and the **common acceptance** criteria every ticket must meet before it is finished:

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

新的放最上面，一張票一條：**成果／原因／決定／過程／驗證**。歷史全部保留，但 Claude 只讀開頭和最新幾筆，其餘用票號搜尋，歷史再長也不會吃光 context。

> Newest first, one entry per ticket: **Shape / Why / Decisions / Log / Verification**. It keeps everything, but Claude reads only its header and newest entries and search the rest by ticket ID, so a long history does not eat the context window.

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
- 每次改完看板都做一次自檢：沒有刪除線、沒有「已移入」指標行、每張票只在一個檔裡、標頭都還在。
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
> - After every board edit, a self-check: no strikethrough, no "moved to" pointer lines, every ticket in exactly one file, headers intact.
> - Leftovers already on the board are violations to clean up, not a convention to copy.

## 進階慣例 · Advanced conventions

完整說明見 [`references/conventions.md`](skills/markdown-kanban/references/conventions.md)：🌩️ 風暴單（需求或做法還沒定案的工作，先談定再拆票）、⛔ 卡住、📌 註記，以及同時開兩個 AI 視窗時的規則（[`references/parallel.md`](skills/markdown-kanban/references/parallel.md)）。

> Full details in [`references/conventions.md`](skills/markdown-kanban/references/conventions.md): 🌩️ storm tickets (work whose requirements or approach are not settled — settled with you before any split), ⛔ blocked, 📌 annotations, and the rules for two AI sessions at once ([`references/parallel.md`](skills/markdown-kanban/references/parallel.md)).

## 更新 · Update

依你的安裝方式更新 skill，更新後開一個新的 session。看板的 📘 規則區會自動升級成新版，你的 ⚙️ 設定不會被動到；如果看板比你裝的 skill 還新（例如在別台電腦升級過），Claude 會照看板上的規則做，並提醒你更新。

> Update the skill the same way you installed it, then start a new session. Each board's 📘 Rules block is upgraded automatically and your ⚙️ Settings are left alone; if a board is newer than the installed skill (upgraded on another machine), Claude follows the board's rules and reminds you to update.

## 回報問題 · Issues

問題或建議請開在 GitHub Issues：https://github.com/IdeaFlowLaB/markdown-kanban/issues

> Questions and bug reports: https://github.com/IdeaFlowLaB/markdown-kanban/issues

## 授權 · License

MIT — 見 [LICENSE](LICENSE)。

> MIT — see [LICENSE](LICENSE).
