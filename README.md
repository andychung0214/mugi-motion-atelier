# 麥光表情所 / Mugi Motion Atelier

一個可直接在瀏覽器執行的真人風格貼圖創作工具。上傳一張人像，選擇貼圖組合格數，填入每張台詞，就能產生適合校對的 Canvas 貼圖預覽。

## 特色

- 預設 `16 × 16`，也可切換 `8 × 8`、`4 × 4`、`4 × 2`、`2 × 2`。
- 台詞格數永遠依欄數 × 列數同步：16 × 16 是 256 格，8 × 8 是 64 格。
- 支援人像上傳、預設方形裁切、台詞情緒／動作提示與貼圖校樣。
- 支援單張 PNG 與整組 sprite sheet PNG 下載。
- 支援森林綠、酒紅色、倫敦藍主題切換。
- 使用 Canvas、Web Audio API、localStorage 與原生 ES Modules，沒有前端框架。
- 介面以桌機為主，也支援平板、手機觸控、鍵盤焦點與 reduced-motion。

## 使用方式

1. 點擊「上傳人像」或拖曳圖片到上傳區。
2. 選擇格數；預設為 16 × 16。
3. 在台詞索引中選取格子並輸入台詞。
4. 點擊「產生校樣」，檢查表情與動作提示。
5. 使用「下載這張」或「下載整組校樣」。

## 安裝與執行

需求：Node.js 20+。本專案不需要安裝函式庫。

```bash
npm test
npx serve .
```

也可以直接以瀏覽器開啟 `index.html`；若瀏覽器限制本機 ES Modules，請使用任一靜態伺服器。

## 專案結構

```text
index.html                 靜態入口與語意化版面
styles.css                 視覺系統、RWD 與動畫
js/state.js                格數、台詞與保存狀態
js/sticker-prompts.js      台詞分類與提示詞草稿
js/canvas-renderer.js      Canvas 裁切、繪製與下載資料
js/dom.js                  DOM 查詢與安全文字更新
js/app.js                  瀏覽器事件與工作台組合
assets/sample-portrait.png imagegen 虛構展示人像
tests/                     Node.js 內建測試
docs/                      工作計畫、視覺方向與測試清單
```

## 測試方式

```bash
npm test
git diff --check
```

完整手動清單請參考 `docs/TEST-PLAN.md`。

## 靜態網站託管

專案只依賴靜態檔案，可部署至 GitHub Pages、Synology Web Station、Cloudflare Pages 或其他靜態網站託管服務。請讓伺服器將 `index.html` 作為入口，並保留 `assets/`、`js/` 與 `styles.css` 的相對路徑。

## GPT Image 2 與隱私限制

本版刻意不在瀏覽器內呼叫 GPT Image 2，也不包含任何 API 金鑰。瀏覽器端的「產生校樣」是本機 Canvas 預覽，提示詞區則展示未來可交由受保護後端使用的生成規格。

不能保證任何模型讓五官完全一致，也不應把本機校樣描述為真人身份驗證。使用者照片只存在目前頁面的記憶體，不會被寫入 localStorage、Git 或網址列。請只上傳自己擁有使用權的影像。

內建的 `assets/sample-portrait.png` 是使用 imagegen 產生的虛構展示人像，不是任何真實人物。

## 已知限制

- 未包含真正的 GPT Image 2 API、後端代理、帳號與雲端保存。
- 整組下載目前是 sprite sheet PNG，不是 ZIP。
- 256 格會增加索引內容；介面採小型卡片與選取後繪製，仍建議在中大型螢幕編輯。
- 不同瀏覽器對本機下載與 AudioContext 的行為可能略有差異。

## 授權

本專案採 MIT License，詳見 `LICENSE`。示範人像只供本專案展示，不得推論為真實人物或作為身份素材使用。
