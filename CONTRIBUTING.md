# 參與貢獻

感謝你想改進麥光表情所。這是一個沒有建置步驟的靜態網站，請優先維持可直接開啟、可鍵盤操作與不需要後端的特性。

## 開始修改

1. 使用 Node.js 20 或更新版本。
2. 複製儲存庫後，在專案目錄執行 `npm test`。
3. 使用靜態伺服器檢查瀏覽器行為，例如 `npx serve .`。

## 提交規則

- 分支使用 `feature/xxx`、`fix/xxx` 或 `chore/xxx`。
- 提交訊息遵循 Conventional Commits，描述使用繁體中文，例如 `feat: 建立貼圖格數切換`。
- 不要提交使用者上傳的私人照片、API 金鑰、token、`.env` 或私人憑證。
- 修改互動功能時，請同時補上 Node.js 內建測試或更新手動測試清單。

## Pull Request 檢查

- `npm test` 通過。
- `git diff --check` 沒有空白字元錯誤。
- 已檢查桌機、平板與手機寬度。
- 已確認 `prefers-reduced-motion`、鍵盤焦點與 `aria-live` 訊息沒有退化。
