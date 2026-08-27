export const STORAGE_KEY = 'mugi-motion-atelier-state';

export const GRID_PRESETS = Object.freeze([
  { key: '16x16', columns: 16, rows: 16, label: '16 × 16', count: 256 },
  { key: '8x8', columns: 8, rows: 8, label: '8 × 8', count: 64 },
  { key: '4x4', columns: 4, rows: 4, label: '4 × 4', count: 16 },
  { key: '4x2', columns: 4, rows: 2, label: '4 × 2', count: 8 },
  { key: '2x2', columns: 2, rows: 2, label: '2 × 2', count: 4 },
]);

const DEFAULT_CAPTIONS = Object.freeze([
  '早安',
  '收到，謝謝！',
  '今天辛苦了',
  '沒問題',
  '太好了！',
  '我來了',
  '晚安',
  '等等我',
]);

function getPreset(gridKey) {
  return GRID_PRESETS.find((preset) => preset.key === gridKey) ?? GRID_PRESETS[0];
}

function createCaptions(count, source = []) {
  return Array.from({ length: count }, (_, index) => String(source[index] ?? '').slice(0, 18));
}

export function createInitialState() {
  const preset = GRID_PRESETS[0];
  return {
    gridKey: preset.key,
    columns: preset.columns,
    rows: preset.rows,
    label: preset.label,
    captions: createCaptions(preset.count, DEFAULT_CAPTIONS),
    theme: 'forest',
    photo: null,
    selectedIndex: 0,
    generated: false,
  };
}

export function setGridPreset(state, gridKey) {
  const preset = getPreset(gridKey);
  return {
    ...state,
    gridKey: preset.key,
    columns: preset.columns,
    rows: preset.rows,
    label: preset.label,
    captions: createCaptions(preset.count, state.captions),
    selectedIndex: Math.min(state.selectedIndex ?? 0, preset.count - 1),
    generated: false,
  };
}

export function updateCaption(state, index, text) {
  if (!Number.isInteger(index) || index < 0 || index >= state.captions.length) return state;
  const captions = [...state.captions];
  captions[index] = Array.from(String(text ?? '').trim()).slice(0, 18).join('');
  return { ...state, captions, generated: false };
}

export function setTheme(state, theme) {
  const safeTheme = ['forest', 'wine', 'london'].includes(theme) ? theme : 'forest';
  return { ...state, theme: safeTheme };
}

export function setSelectedIndex(state, index) {
  const safeIndex = Math.max(0, Math.min(Number(index) || 0, state.captions.length - 1));
  return { ...state, selectedIndex: safeIndex };
}

export function setGenerated(state, generated = true) {
  return { ...state, generated: Boolean(generated) };
}

export function setPhoto(state, photo) {
  return { ...state, photo: photo ?? null, generated: false };
}

export function serializeState(state) {
  return {
    gridKey: state.gridKey,
    captions: state.captions.map((caption) => String(caption).slice(0, 18)),
    theme: state.theme,
  };
}

export function restoreState(raw) {
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!parsed || typeof parsed !== 'object') return createInitialState();
    const base = createInitialState();
    const restored = setGridPreset(base, parsed.gridKey);
    const captions = Array.isArray(parsed.captions)
      ? parsed.captions.map((caption) => String(caption ?? '').trim().slice(0, 18))
      : restored.captions;
    return {
      ...restored,
      captions: createCaptions(restored.captions.length, captions),
      theme: ['forest', 'wine', 'london'].includes(parsed.theme) ? parsed.theme : base.theme,
      selectedIndex: 0,
      photo: null,
      generated: false,
    };
  } catch {
    return createInitialState();
  }
}

export { getPreset };
