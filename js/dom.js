export function getElements(root = document) {
  const ids = [
    'photo-input',
    'photo-dropzone',
    'photo-preview',
    'photo-file-label',
    'reset-photo',
    'grid-select',
    'grid-summary',
    'stage-grid-label',
    'caption-summary',
    'caption-progress',
    'sticker-canvas',
    'preview-card',
    'preview-index',
    'stage-state',
    'caption-input',
    'editor-index',
    'character-count',
    'direction-copy',
    'next-caption',
    'generate-button',
    'download-single',
    'download-sheet',
    'caption-grid',
    'prompt-preview',
    'copy-prompt',
    'live-status',
  ];
  return Object.fromEntries(ids.map((id) => [id.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()), root.getElementById(id)]));
}

export function setText(element, text) {
  if (element) element.textContent = text;
}
