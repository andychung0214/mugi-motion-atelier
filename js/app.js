import { getElements, setText } from './dom.js';
import {
  STORAGE_KEY,
  createInitialState,
  restoreState,
  serializeState,
  setGenerated,
  setGridPreset,
  setPhoto,
  setSelectedIndex,
  setTheme,
  updateCaption,
} from './state.js';
import { buildGenerationPrompt, deriveStickerDirection } from './sticker-prompts.js';
import { drawSticker, drawStickerSheet, getStickerFilename } from './canvas-renderer.js';

const DEMO_PHOTO = './assets/sample-portrait.png';
const elements = getElements();
let state = loadState();
let photoImage = new Image();
let statusTimer = 0;

function loadState() {
  try {
    return restoreState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return createInitialState();
  }
}

function saveState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeState(state)));
  } catch {
    // 私人圖片不會寫入保存資料；瀏覽器拒絕保存時不阻塞編輯流程。
  }
}

function setStatus(message) {
  setText(elements.liveStatus, message);
  elements.liveStatus.classList.add('is-visible');
  window.clearTimeout(statusTimer);
  statusTimer = window.setTimeout(() => elements.liveStatus.classList.remove('is-visible'), 3200);
}

function getAccentColor() {
  return getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#2F6B56';
}

function getSelectedDirection() {
  return deriveStickerDirection(state.captions[state.selectedIndex] ?? '');
}

function renderCaptionGrid() {
  elements.captionGrid.replaceChildren();
  elements.captionGrid.style.setProperty('--grid-columns', String(state.columns));
  const fragment = document.createDocumentFragment();
  state.captions.forEach((caption, index) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'caption-tile';
    tile.dataset.index = String(index);
    tile.setAttribute('aria-pressed', String(index === state.selectedIndex));
    tile.setAttribute('aria-label', `第 ${index + 1} 格，${caption || '尚未填入台詞'}`);
    tile.innerHTML = `<span class="tile-index">${String(index + 1).padStart(2, '0')}</span><span class="tile-text"></span>`;
    tile.querySelector('.tile-text').textContent = caption || '未填台詞';
    fragment.append(tile);
  });
  elements.captionGrid.append(fragment);
}

function updateSelectedTile() {
  const tile = elements.captionGrid.querySelector(`[data-index="${state.selectedIndex}"]`);
  if (!tile) return;
  const caption = state.captions[state.selectedIndex] || '';
  tile.querySelector('.tile-text').textContent = caption || '未填台詞';
  tile.setAttribute('aria-label', `第 ${state.selectedIndex + 1} 格，${caption || '尚未填入台詞'}`);
}

function renderControls() {
  const total = state.captions.length;
  const filled = state.captions.filter((caption) => caption.trim()).length;
  const caption = state.captions[state.selectedIndex] ?? '';
  const direction = getSelectedDirection();
  const label = `${state.label} ／ ${total} 格`;
  setText(elements.gridSummary, label);
  setText(elements.stageGridLabel, state.label);
  setText(elements.captionSummary, `已填 ${filled} 格`);
  setText(elements.captionProgress, '');
  elements.captionProgress.style.width = `${total ? (filled / total) * 100 : 0}%`;
  setText(elements.previewIndex, String(state.selectedIndex + 1).padStart(2, '0'));
  setText(elements.editorIndex, String(state.selectedIndex + 1).padStart(2, '0'));
  setText(elements.characterCount, String(Array.from(caption).length));
  setText(elements.directionCopy, `${direction.gesture} · ${direction.mood}`);
  setText(elements.stageState.querySelector('span'), state.generated ? '本機校樣已更新' : '等待產生你的校樣');
  elements.stageState.classList.toggle('is-ready', state.generated);
  elements.gridSelect.value = state.gridKey;
  if (document.activeElement !== elements.captionInput) elements.captionInput.value = caption;
  elements.captionInput.setAttribute('aria-label', `第 ${state.selectedIndex + 1} 格貼圖台詞`);
  elements.downloadSingle.disabled = !photoImage.naturalWidth;
  elements.downloadSheet.disabled = !photoImage.naturalWidth;
  document.body.dataset.theme = state.theme;
  document.querySelectorAll('.theme-swatch[data-theme]').forEach((button) => {
    const active = button.dataset.theme === state.theme;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function renderPreview() {
  drawSticker(elements.stickerCanvas, {
    image: elements.photoPreview,
    caption: state.captions[state.selectedIndex] ?? '',
    index: state.selectedIndex,
    accentColor: getAccentColor(),
  });
}

function renderPrompt() {
  const direction = getSelectedDirection();
  elements.promptPreview.textContent = buildGenerationPrompt({
    caption: state.captions[state.selectedIndex] ?? '',
    direction,
    gridLabel: state.label,
  });
}

function renderAll({ rebuildGrid = true } = {}) {
  if (rebuildGrid) renderCaptionGrid();
  renderControls();
  renderPreview();
  renderPrompt();
}

function playClick(frequency = 440) {
  if (!window.AudioContext && !window.webkitAudioContext) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.05, context.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.12);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.13);
    oscillator.addEventListener('ended', () => context.close(), { once: true });
  } catch {
    // 音效被瀏覽器封鎖時，主要編輯流程仍可使用。
  }
}

function finishPhotoLoad(image, url, label, revokeUrl = false) {
  photoImage = image;
  elements.photoPreview.src = url;
  setText(elements.photoFileLabel, label);
  state = setPhoto(state, { name: label });
  saveState();
  renderAll({ rebuildGrid: false });
  setStatus(`已載入 ${label}，裁切舞台已更新。`);
  if (revokeUrl) URL.revokeObjectURL(url);
}

function loadPhoto(url, label, revokeUrl = false) {
  const image = new Image();
  image.decoding = 'async';
  image.onload = () => finishPhotoLoad(image, url, label, revokeUrl);
  image.onerror = () => {
    if (revokeUrl) URL.revokeObjectURL(url);
    setStatus('圖片無法解碼，請改用 PNG、JPG 或 WEBP。');
  };
  image.src = url;
}

function handlePhotoFile(file) {
  if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    setStatus('請選擇 PNG、JPG 或 WEBP 圖片。');
    return;
  }
  const url = URL.createObjectURL(file);
  loadPhoto(url, file.name, true);
}

function downloadCanvas(canvas, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function downloadSingle() {
  if (!photoImage.naturalWidth) {
    setStatus('請先放入一張可讀取的人像。');
    return;
  }
  drawSticker(elements.stickerCanvas, {
    image: elements.photoPreview,
    caption: state.captions[state.selectedIndex] ?? '',
    index: state.selectedIndex,
    accentColor: getAccentColor(),
    size: 720,
  });
  downloadCanvas(elements.stickerCanvas, getStickerFilename(state.selectedIndex, state.captions[state.selectedIndex]));
  setStatus(`已準備第 ${state.selectedIndex + 1} 張 PNG。`);
}

function downloadSheet() {
  if (!photoImage.naturalWidth) {
    setStatus('請先放入一張可讀取的人像。');
    return;
  }
  const sheet = document.createElement('canvas');
  drawStickerSheet(sheet, {
    image: elements.photoPreview,
    captions: state.captions,
    columns: state.columns,
    rows: state.rows,
    cellSize: state.columns >= 16 ? 128 : 176,
    accentColor: getAccentColor(),
  });
  downloadCanvas(sheet, `mugi-motion-${state.gridKey}-proof-sheet.png`);
  setStatus(`已準備 ${state.captions.length} 格整組校樣 PNG。`);
}

function handleGenerate() {
  if (!photoImage.naturalWidth) {
    setStatus('請先放入一張可讀取的人像。');
    return;
  }
  elements.generateButton.disabled = true;
  elements.generateButton.classList.add('is-working');
  setText(elements.generateButton.querySelector('span:nth-child(2)'), '正在整理校樣…');
  elements.previewCard.classList.add('is-generating');
  setStatus(`正在整理 ${state.label} 的台詞與表情提示…`);
  window.setTimeout(() => {
    state = setGenerated(state, true);
    saveState();
    renderAll({ rebuildGrid: false });
    elements.generateButton.disabled = false;
    elements.generateButton.classList.remove('is-working');
    setText(elements.generateButton.querySelector('span:nth-child(2)'), '產生貼圖校樣');
    elements.previewCard.classList.remove('is-generating');
    playClick(660);
    setStatus(`完成：第 ${state.selectedIndex + 1} 格本機校樣已更新。`);
  }, 720);
}

elements.photoInput.addEventListener('change', (event) => handlePhotoFile(event.target.files?.[0]));
elements.photoDropzone.addEventListener('dragover', (event) => {
  event.preventDefault();
  elements.photoDropzone.classList.add('is-dragging');
});
elements.photoDropzone.addEventListener('dragleave', () => elements.photoDropzone.classList.remove('is-dragging'));
elements.photoDropzone.addEventListener('drop', (event) => {
  event.preventDefault();
  elements.photoDropzone.classList.remove('is-dragging');
  handlePhotoFile(event.dataTransfer.files?.[0]);
});
elements.resetPhoto.addEventListener('click', () => {
  loadPhoto(DEMO_PHOTO, 'sample-portrait.png');
  playClick(360);
});
elements.gridSelect.addEventListener('change', (event) => {
  state = setGridPreset(state, event.target.value);
  saveState();
  renderAll();
  playClick(520);
  setStatus(`已切換為 ${state.label}，現在有 ${state.captions.length} 個台詞格。`);
});
elements.captionGrid.addEventListener('click', (event) => {
  const tile = event.target.closest('.caption-tile');
  if (!tile) return;
  state = setSelectedIndex(state, Number(tile.dataset.index));
  renderAll();
  playClick(420);
});
elements.captionInput.addEventListener('input', (event) => {
  state = updateCaption(state, state.selectedIndex, event.target.value);
  saveState();
  renderControls();
  renderPreview();
  renderPrompt();
  updateSelectedTile();
});
elements.nextCaption.addEventListener('click', () => {
  state = setSelectedIndex(state, (state.selectedIndex + 1) % state.captions.length);
  renderAll();
  elements.captionInput.focus();
});
elements.generateButton.addEventListener('click', handleGenerate);
elements.downloadSingle.addEventListener('click', downloadSingle);
elements.downloadSheet.addEventListener('click', downloadSheet);
elements.copyPrompt.addEventListener('click', async () => {
  const text = elements.promptPreview.textContent;
  try {
    await navigator.clipboard.writeText(text);
    setStatus('提示詞已複製到剪貼簿。');
  } catch {
    setStatus('目前瀏覽器不允許自動複製，請直接選取提示詞。');
  }
});
document.querySelectorAll('.theme-swatch[data-theme]').forEach((button) => {
  button.addEventListener('click', () => {
    state = setTheme(state, button.dataset.theme);
    saveState();
    renderAll({ rebuildGrid: false });
    playClick(300);
    setStatus(`已換成${button.textContent.trim()}主題。`);
  });
});

window.__MUGI_MOTION__ = {
  getState: () => ({ ...state, photo: null }),
  render: renderAll,
};

elements.photoPreview.src = DEMO_PHOTO;
loadPhoto(DEMO_PHOTO, 'sample-portrait.png');
renderAll();
