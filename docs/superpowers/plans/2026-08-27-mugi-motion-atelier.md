# Mugi Motion Atelier Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 建立一個可直接在瀏覽器執行的真人風格貼圖創作工具，支援 `16 × 16` 預設格數、其他格數切換、台詞同步、Canvas 校樣、下載與靜態部署。

**Architecture:** 以原生 ES Modules 將狀態、提示詞推導、Canvas 繪製、DOM 查詢與事件控制分離。核心邏輯保持純函式，讓 Node.js 內建測試 runner 可在不啟動瀏覽器的情況下驗證；瀏覽器層只負責檔案、Canvas、localStorage、下載與無障礙更新。

**Tech Stack:** HTML5、CSS3、Vanilla JavaScript、原生 ES Modules、Canvas API、Web Audio API、localStorage、Node.js `node:test`。

**Spec:** `docs/superpowers/specs/2026-08-27-mugi-motion-atelier-design.md`

## Global Constraints

- 不使用 React、Angular、Vue、TypeScript、後端服務或大型遊戲引擎。
- 預設格數為 `16 × 16`，台詞數量必須等於欄數 × 列數。
- 只能使用虛構展示人像；不能把使用者私人照片寫入版本控制。
- 不在前端寫死 GPT Image 2 金鑰；本版只輸出提示詞草稿與本機 Canvas 校樣。
- UI、文件與註解使用繁體中文，並遵守專案名詞翻譯規範。
- 所有完成宣告前必須先執行自動化測試與瀏覽器驗證。

---

### Task 1: 建立專案骨架與交付文件

**Files:**
- Create: `index.html`
- Create: `package.json`
- Create: `.gitignore`
- Create: `LICENSE`
- Create: `CONTRIBUTING.md`
- Create: `README.md`
- Create: `docs/PLAN.md`
- Create: `docs/ART-DIRECTION.md`
- Create: `docs/TEST-PLAN.md`

**Interfaces:**
- Produces a static-site entry point at `index.html` and the `npm test` command.

- [ ] **Step 1: 建立首頁骨架與測試指令**

  `package.json` 的 scripts 必須包含：

  ```json
  { "scripts": { "test": "node --test tests/*.test.mjs" } }
  ```

- [ ] **Step 2: 撰寫專案文件**

  README 必須包含介紹、特色、操作方式、安裝與執行、專案結構、測試、靜態託管、已知限制與授權；三份 docs 必須分別描述里程碑／設計／測試清單。

- [ ] **Step 3: 驗證骨架**

  Run: `npm test`

  Expected: 命令可執行；尚未加入測試時允許顯示 0 tests，但不得有找不到 package.json 的錯誤。

### Task 2: 以 TDD 建立格數、狀態與提示詞核心

**Files:**
- Create: `tests/state.test.mjs`
- Create: `tests/sticker-prompts.test.mjs`
- Create: `js/state.js`
- Create: `js/sticker-prompts.js`

**Interfaces:**
- `createInitialState()` → state with `gridKey`, `columns`, `rows`, `captions`, `theme`, `photo`.
- `setGridPreset(state, gridKey)` → new state whose `captions.length === columns * rows`.
- `updateCaption(state, index, text)` → new state with trimmed, bounded caption.
- `serializeState(state)` / `restoreState(raw)` → safe localStorage payload helpers.
- `deriveStickerDirection(text)` → `{ mood, gesture, accent }`.
- `buildGenerationPrompt({ caption, direction, gridLabel })` → prompt string with explicit identity-preservation limitation.

- [ ] **Step 1: 先寫會失敗的格數測試**

  ```js
  test('切換到 8 × 8 時建立 64 個台詞格', () => {
    const next = setGridPreset(createInitialState(), '8x8');
    assert.equal(next.captions.length, 64);
    assert.equal(next.columns * next.rows, 64);
  });
  ```

- [ ] **Step 2: 執行測試確認因函式不存在而失敗**

  Run: `node --test tests/state.test.mjs`

  Expected: FAIL，原因是 `js/state.js` 尚未提供函式。

- [ ] **Step 3: 寫最小狀態實作**

  以固定 `GRID_PRESETS` 陣列實作 `16x16`、`8x8`、`4x4`、`4x2`、`2x2`，切換時保留既有台詞前綴並補空字串。

- [ ] **Step 4: 先寫會失敗的提示詞測試，再實作**

  ```js
  test('台詞會推導出動作並出現在提示詞草稿', () => {
    const direction = deriveStickerDirection('收到，謝謝！');
    assert.equal(direction.gesture, '點頭致意');
    assert.match(buildGenerationPrompt({ caption: '收到，謝謝！', direction, gridLabel: '8 × 8' }), /收到，謝謝！/);
  });
  ```

  先執行：`node --test tests/sticker-prompts.test.mjs`，確認預期失敗，再實作規則與安全輸出。

- [ ] **Step 5: 執行核心測試確認通過**

  Run: `npm test`

  Expected: 所有狀態、格數、台詞長度、復原與提示詞測試通過。

### Task 3: 建立 Canvas 繪製與下載所需的純函式

**Files:**
- Create: `tests/canvas-renderer.test.mjs`
- Create: `js/canvas-renderer.js`

**Interfaces:**
- `fitCover(sourceWidth, sourceHeight, targetWidth, targetHeight)` → crop rectangle.
- `drawSticker(ctx, options)` → draws paper background, image crop, caption and accent marks.
- `drawStickerSheet(canvas, options)` → draws a bounded preview sheet and returns canvas.
- `getStickerFilename(index, caption)` → safe filename.

- [ ] **Step 1: 寫裁切與檔名測試並確認失敗**

  ```js
  test('fitCover 會回傳置中的正方形裁切區', () => {
    assert.deepEqual(fitCover(1600, 900, 1, 1), { sx: 350, sy: 0, sw: 900, sh: 900 });
  });
  ```

  Run: `node --test tests/canvas-renderer.test.mjs`; Expected: FAIL because the module is not implemented.

- [ ] **Step 2: 實作最小裁切、標籤與安全檔名函式**

- [ ] **Step 3: 執行 Canvas 核心測試**

  Run: `npm test`; Expected: PASS with no failures.

### Task 4: 建立工作台介面與視覺系統

**Files:**
- Modify: `index.html`
- Create: `styles.css`
- Create: `js/dom.js`

**Interfaces:**
- `getElements(root = document)` → named DOM references used by `app.js`.

- [ ] **Step 1: 建立語意化版面**

  包含 header、上傳區、格數選擇、裁切舞台、台詞索引、提示詞校樣、狀態列、產生與下載操作；所有互動控制具有 label 或可讀的 `aria-label`。

- [ ] **Step 2: 套用侘寂紙片工房 × 夜間編輯器**

  使用 CSS variables、桌機／平板／手機斷點、可見 focus ring、紙片錯位、裁切標記與 reduced-motion 規則；不使用遠端函式庫或必要的遠端字體。

- [ ] **Step 3: 執行靜態結構檢查**

  Run: `node --test tests/structure.test.mjs`; Expected: 主要 landmark、script module、必要控制項均存在。

### Task 5: 整合事件、圖片上傳、預覽與 localStorage

**Files:**
- Create: `tests/structure.test.mjs`
- Create: `js/app.js`
- Modify: `index.html`
- Modify: `styles.css`

**Interfaces:**
- `app.js` consumes all pure modules and owns browser-only effects.
- `window.__MUGI_MOTION__` exposes `{ state, render }` only in development-friendly builds for browser checks; it does not expose credentials.

- [ ] **Step 1: 先完成結構測試**

  斷言首頁包含 `#photo-input`、`#grid-select`、`#caption-grid`、`#generate-button`、`#download-sheet`、`#live-status`。

- [ ] **Step 2: 實作檔案上傳與安全圖片讀取**

  接受 image MIME type，利用 `URL.createObjectURL` 或 FileReader 載入圖片，錯誤寫入 `aria-live`，不儲存原始私人圖片到 localStorage。

- [ ] **Step 3: 實作格數同步與台詞索引**

  `change` 事件呼叫 `setGridPreset`；16 × 16 顯示 256 格，8 × 8 顯示 64 格；只在畫面中渲染可見縮圖數量，避免一次建立 256 個大型 Canvas。

- [ ] **Step 4: 實作產生、下載與提示詞校樣**

  產生按鈕以進度狀態更新 preview；單張下載呼叫 `drawSticker`，整組下載呼叫 `drawStickerSheet` 產生 sprite sheet。若未上傳圖片，按鈕保持停用並顯示下一步提示。

- [ ] **Step 5: 實作主題切換、音效與 localStorage**

  主題只保存 `forest`、`wine`、`london` 三個 key；音效使用短促 Web Audio API tone，若瀏覽器拒絕 AudioContext 不影響主要流程。

- [ ] **Step 6: 執行完整自動化測試**

  Run: `npm test`; Expected: PASS。

### Task 6: 整合 imagegen 示範素材並完成品質驗證

**Files:**
- Create: `assets/sample-portrait.png`
- Modify: `README.md`
- Modify: `docs/ART-DIRECTION.md`
- Modify: `docs/TEST-PLAN.md`

**Interfaces:**
- `index.html` uses only the committed fictional demo portrait as an optional initial preview.

- [ ] **Step 1: 將 imagegen 產出的虛構人像放入 assets**

  保留 prompt 記錄於 README，標示它是示範素材，不代表使用者照片或模型保證。

- [ ] **Step 2: 進行桌機瀏覽器驗證**

  啟動靜態伺服器，檢查上傳、切換 16 × 16／8 × 8、台詞輸入、產生、提示詞、下載與主題切換。

- [ ] **Step 3: 進行行動與無障礙驗證**

  驗證 390px、768px、1440px 寬度、鍵盤 tab 順序、focus ring、live status、reduced-motion。

### Task 7: Code review、提交與推送

**Files:**
- Modify: all project files only when review finds an actionable issue.

- [ ] **Step 1: 重新執行完整測試與 Git diff 檢查**

  Run: `npm test`; then `git diff --check`; Expected: exit code 0 and no whitespace errors.

- [ ] **Step 2: 執行 code review**

  Review scope: 格數與台詞同步、Canvas 下載、私人圖片處理、鍵盤操作、靜態託管相容性、金鑰未出現在程式碼。

- [ ] **Step 3: 建立初始提交**

  ```bash
  git add .
  git commit -m "feat: 建立麥光表情所貼圖工坊"
  ```

- [ ] **Step 4: 推送前顯示 remote、branch 與 commit**

  Run: `git remote -v; git symbolic-ref --short HEAD; git log -1 --oneline`，確認後執行：

  ```bash
  git push -u origin master
  ```
