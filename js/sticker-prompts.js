const DIRECTION_RULES = [
  { words: ['收到', '謝謝', '感謝'], mood: '溫柔開心', gesture: '點頭致意', accent: '薄荷綠' },
  { words: ['辛苦', '加油', '打氣'], mood: '溫暖鼓勵', gesture: '雙手比出加油手勢', accent: '朱紅' },
  { words: ['晚安', '睡覺', '好夢'], mood: '安靜放鬆', gesture: '雙手合十靠近臉頰', accent: '倫敦藍' },
  { words: ['恭喜', '太好了', '成功'], mood: '明亮雀躍', gesture: '雙手舉起歡呼', accent: '芥末黃' },
  { words: ['抱歉', '對不起', '不好意思'], mood: '真誠歉意', gesture: '微微鞠躬致歉', accent: '酒紅色' },
];

export function deriveStickerDirection(text = '') {
  const caption = String(text).trim();
  const rule = DIRECTION_RULES.find(({ words }) => words.some((word) => caption.includes(word)));
  return rule ?? { mood: '自然', gesture: '自然看向鏡頭', accent: '紙白' };
}

export function buildGenerationPrompt({ caption = '', direction = deriveStickerDirection(caption), gridLabel = '16 × 16' } = {}) {
  const safeCaption = String(caption).trim().slice(0, 18) || '（未填台詞）';
  return [
    '用途：真人風格貼圖校樣的 GPT Image 2 生成規格草稿。',
    `貼圖組合：${gridLabel}。`,
    `台詞（原文保留）：「${safeCaption}」。`,
    `表情：${direction.mood}；動作：${direction.gesture}。`,
    '人物：沿用使用者提供的人像作為參考，保留自然膚質、髮型與可辨識特徵；只改變表情、動作與服裝情境。',
    '畫面：紙白背景、墨藍輪廓、少量朱紅或薄荷綠手作標記，台詞清楚可讀。',
    '限制：不加入其他人物、品牌標誌、浮水印或多餘文字；此草稿不保證五官完全一致，正式 API 應由受保護後端執行。',
  ].join('\n');
}

export { DIRECTION_RULES };
