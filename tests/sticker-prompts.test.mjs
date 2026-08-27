import test from 'node:test';
import assert from 'node:assert/strict';
import { deriveStickerDirection, buildGenerationPrompt } from '../js/sticker-prompts.js';

test('收到台詞會推導出點頭致意動作', () => {
  const direction = deriveStickerDirection('收到，謝謝！');
  assert.equal(direction.gesture, '點頭致意');
  assert.equal(direction.mood, '溫柔開心');
});

test('辛苦了台詞會推導出加油動作', () => {
  const direction = deriveStickerDirection('今天辛苦了');
  assert.equal(direction.gesture, '雙手比出加油手勢');
});

test('空白台詞仍有中性的安全預設', () => {
  const direction = deriveStickerDirection('');
  assert.equal(direction.gesture, '自然看向鏡頭');
  assert.equal(direction.mood, '自然');
});

test('提示詞會包含台詞、格數與不保證聲明', () => {
  const direction = deriveStickerDirection('收到，謝謝！');
  const prompt = buildGenerationPrompt({ caption: '收到，謝謝！', direction, gridLabel: '8 × 8' });
  assert.match(prompt, /收到，謝謝！/);
  assert.match(prompt, /8 × 8/);
  assert.match(prompt, /不保證五官完全一致/);
});
