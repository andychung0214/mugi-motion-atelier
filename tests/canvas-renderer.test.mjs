import test from 'node:test';
import assert from 'node:assert/strict';
import { fitCover, getStickerFilename, calculateSheetLayout } from '../js/canvas-renderer.js';

test('fitCover 會回傳置中的正方形裁切區', () => {
  assert.deepEqual(fitCover(1600, 900, 1, 1), { sx: 350, sy: 0, sw: 900, sh: 900 });
});

test('fitCover 會處理直向圖片並保持 target 比例', () => {
  assert.deepEqual(fitCover(900, 1600, 4, 3), { sx: 0, sy: 462.5, sw: 900, sh: 675 });
});

test('檔名會移除危險字元並保留貼圖索引', () => {
  assert.equal(getStickerFilename(3, '../收到：謝謝！'), 'sticker-04-收到-謝謝.png');
});

test('sprite sheet 會依格數回傳合理的畫布配置', () => {
  assert.deepEqual(calculateSheetLayout(8, 8, 96), { width: 768, height: 768, cellSize: 96 });
});
