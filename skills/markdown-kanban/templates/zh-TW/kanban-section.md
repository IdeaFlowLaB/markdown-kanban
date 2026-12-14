<!-- markdown-kanban rules: 1 zh-TW -->
## 看板（markdown-kanban）

- 看板：`kanban/{backlog,doing,done}.md`——看板的變更和它描述的工作一起 commit，commit 訊息要帶票號（例如 `[APP-12]`），格式照專案原本的慣例。每個檔案開頭都有自己的設定和規則，請先讀。預設不要整份讀 `done.md`：讀開頭和最新幾筆，再用票號搜尋就夠了。
- 開始工作前，先讀 `kanban/doing.md`，照它的開工儀式和核准設定做。新需求先寫成票放進 `kanban/backlog.md`（大的拆成子票）。
- 每張完成的票：把整張票剪到 `done.md`（不用刪除線、不留標記）；`doing.md` 只留真的在進行的票——不寫「已移至 done.md」之類的回顧行；`backlog.md` 只留還沒開工的票。
<!-- /markdown-kanban rules -->
