import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GRID_PRESETS,
  createInitialState,
  setGridPreset,
  updateCaption,
  serializeState,
  restoreState,
} from '../js/state.js';

test('預設狀態為 16 × 16 且建立 256 個台詞格', () => {
  const state = createInitialState();
  assert.equal(state.gridKey, '16x16');
  assert.equal(state.columns * state.rows, 256);
  assert.equal(state.captions.length, 256);
});

test('切換到 8 × 8 時建立 64 個台詞格', () => {
  const next = setGridPreset(createInitialState(), '8x8');
  assert.equal(next.captions.length, 64);
  assert.equal(next.columns * next.rows, 64);
});

test('所有格數預設的台詞數量都等於欄數乘列數', () => {
  for (const preset of GRID_PRESETS) {
    const next = setGridPreset(createInitialState(), preset.key);
    assert.equal(next.captions.length, preset.columns * preset.rows);
  }
});

test('切換格數保留既有台詞並補上空白格', () => {
  const seeded = updateCaption(createInitialState(), 0, '早安');
  const next = setGridPreset(seeded, '8x8');
  assert.equal(next.captions[0], '早安');
  assert.equal(next.captions[63], '');
});

test('台詞會去除前後空白並限制在 18 個字元內', () => {
  const next = updateCaption(createInitialState(), 0, '  這是一段很長很長很長的測試台詞，請縮短  ');
  assert.equal(next.captions[0].length, 18);
  assert.equal(next.captions[0].startsWith(' '), false);
});

test('狀態序列化不包含原始圖片資料', () => {
  const state = { ...createInitialState(), photo: { src: 'blob:private-photo' } };
  const payload = serializeState(state);
  assert.equal(payload.photo, undefined);
  assert.equal(payload.gridKey, '16x16');
});

test('狀態序列化不包含暫時的選取索引', () => {
  const payload = serializeState({ ...createInitialState(), selectedIndex: 7 });
  assert.equal(payload.selectedIndex, undefined);
  assert.equal(restoreState('{"gridKey":"8x8","selectedIndex":7}').selectedIndex, 0);
});

test('無效保存內容會回到安全的預設狀態', () => {
  const state = restoreState('{"gridKey":"not-real","captions":"private"}');
  assert.equal(state.gridKey, '16x16');
  assert.equal(state.captions.length, 256);
});
