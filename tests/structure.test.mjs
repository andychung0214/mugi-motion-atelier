import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const app = await readFile(new URL('../js/app.js', import.meta.url), 'utf8');

test('首頁包含貼圖工坊的主要 landmark', () => {
  for (const landmark of ['header', 'main', 'section', 'footer']) {
    assert.match(html, new RegExp(`<${landmark}\\b`));
  }
});

test('首頁包含上傳、格數、台詞、產生與下載控制項', () => {
  for (const id of ['photo-input', 'grid-select', 'caption-grid', 'generate-button', 'download-sheet', 'live-status']) {
    assert.match(html, new RegExp(`id=["']${id}["']`));
  }
});

test('首頁使用原生 ES module 與可縮放的圖片預覽', () => {
  assert.match(html, /type=["']module["']/);
  assert.match(html, /id=["']photo-preview["']/);
  assert.match(html, /alt=["'][^"']+["']/);
});

test('主題事件不會把 body 誤當成主題按鈕', () => {
  assert.doesNotMatch(app, /querySelectorAll\('\[data-theme\]'\)/);
  assert.match(app, /querySelectorAll\('\.theme-swatch\[data-theme\]'\)/);
});
