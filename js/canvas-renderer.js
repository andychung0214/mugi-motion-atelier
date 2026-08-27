const PAPER = '#F3EDE2';
const INK = '#17203B';
const MUTED = '#596174';

export function fitCover(sourceWidth, sourceHeight, targetWidth, targetHeight) {
  if (![sourceWidth, sourceHeight, targetWidth, targetHeight].every((value) => value > 0)) {
    return { sx: 0, sy: 0, sw: sourceWidth, sh: sourceHeight };
  }
  const sourceRatio = sourceWidth / sourceHeight;
  const targetRatio = targetWidth / targetHeight;
  if (sourceRatio > targetRatio) {
    const sw = sourceHeight * targetRatio;
    return { sx: (sourceWidth - sw) / 2, sy: 0, sw, sh: sourceHeight };
  }
  const sh = sourceWidth / targetRatio;
  return { sx: 0, sy: (sourceHeight - sh) / 2, sw: sourceWidth, sh };
}

export function calculateSheetLayout(columns, rows, cellSize = 160) {
  const safeColumns = Math.max(1, Math.floor(Number(columns) || 1));
  const safeRows = Math.max(1, Math.floor(Number(rows) || 1));
  const safeCellSize = Math.max(48, Math.floor(Number(cellSize) || 160));
  return { width: safeColumns * safeCellSize, height: safeRows * safeCellSize, cellSize: safeCellSize };
}

export function getStickerFilename(index, caption = '') {
  const safeIndex = String(Math.max(0, Number(index) || 0) + 1).padStart(2, '0');
  const safeCaption = String(caption)
    .replace(/\.\./g, '')
    .replace(/[\\/:*?"<>|：；，。！？、]/g, '-')
    .replace(/^-+/g, '')
    .replace(/-+/g, '-')
    .replace(/-+$/g, '')
    .trim()
    .slice(0, 24) || 'untitled';
  return `sticker-${safeIndex}-${safeCaption}.png`;
}

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function wrapCaption(ctx, caption, maxWidth) {
  const characters = Array.from(String(caption || ''));
  const lines = [];
  let line = '';
  for (const character of characters) {
    const next = line + character;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = character;
    } else {
      line = next;
    }
  }
  if (line || !lines.length) lines.push(line || '未填台詞');
  return lines.slice(0, 2);
}

function drawPlaceholder(ctx, x, y, width, height) {
  ctx.save();
  ctx.fillStyle = '#D8DED5';
  ctx.beginPath();
  ctx.arc(x + width / 2, y + height * 0.38, width * 0.17, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + width / 2, y + height * 0.72, width * 0.27, height * 0.2, 0, Math.PI, 0);
  ctx.fill();
  ctx.restore();
}

function drawStickerAt(ctx, options) {
  const {
    x,
    y,
    width,
    height,
    image = null,
    caption = '',
    index = 0,
    accentColor = '#FF5A36',
  } = options;
  const padding = Math.max(8, width * 0.045);
  ctx.save();
  ctx.fillStyle = PAPER;
  ctx.fillRect(x, y, width, height);

  ctx.globalAlpha = 0.12;
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, width / 180);
  for (let stripe = -height; stripe < width + height; stripe += Math.max(14, width / 9)) {
    ctx.beginPath();
    ctx.moveTo(x + stripe, y);
    ctx.lineTo(x + stripe + height, y + height);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const imageArea = { x: x + padding, y: y + padding, width: width - padding * 2, height: height * 0.74 };
  if (image && (image.naturalWidth || image.width) && (image.naturalHeight || image.height)) {
    const sourceWidth = image.naturalWidth || image.width;
    const sourceHeight = image.naturalHeight || image.height;
    const crop = fitCover(sourceWidth, sourceHeight, imageArea.width, imageArea.height);
    ctx.drawImage(image, crop.sx, crop.sy, crop.sw, crop.sh, imageArea.x, imageArea.y, imageArea.width, imageArea.height);
  } else {
    drawPlaceholder(ctx, imageArea.x, imageArea.y, imageArea.width, imageArea.height);
  }

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = Math.max(1.5, width / 80);
  ctx.beginPath();
  ctx.moveTo(x + padding, y + padding);
  ctx.lineTo(x + padding + width * 0.11, y + padding);
  ctx.moveTo(x + padding, y + padding);
  ctx.lineTo(x + padding, y + padding + height * 0.08);
  ctx.stroke();

  const labelHeight = Math.max(24, height * 0.17);
  const labelY = y + height - padding - labelHeight;
  ctx.fillStyle = '#FFFFFF';
  roundedRect(ctx, x + padding * 1.25, labelY, width - padding * 2.5, labelHeight, Math.max(5, width * 0.025));
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, width / 180);
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.font = `700 ${Math.max(11, width * 0.065)}px "Noto Sans TC", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = wrapCaption(ctx, caption, width - padding * 3);
  const lineHeight = Math.max(14, width * 0.08);
  lines.forEach((line, lineIndex) => {
    ctx.fillText(line, x + width / 2, labelY + labelHeight / 2 + (lineIndex - (lines.length - 1) / 2) * lineHeight);
  });

  ctx.fillStyle = MUTED;
  ctx.font = `${Math.max(8, width * 0.032)}px ui-monospace, monospace`;
  ctx.textAlign = 'left';
  ctx.fillText(`#${String(index + 1).padStart(2, '0')}`, x + padding, y + height - Math.max(4, padding * 0.35));
  ctx.restore();
}

export function drawSticker(canvas, options = {}) {
  const size = Math.max(240, Math.floor(Number(options.size) || 720));
  canvas.width = size;
  canvas.height = size;
  drawStickerAt(canvas.getContext('2d'), { ...options, x: 0, y: 0, width: size, height: size });
  return canvas;
}

export function drawStickerSheet(canvas, options = {}) {
  const layout = calculateSheetLayout(options.columns, options.rows, options.cellSize);
  canvas.width = layout.width;
  canvas.height = layout.height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#E2D8CA';
  ctx.fillRect(0, 0, layout.width, layout.height);
  const total = layout.width / layout.cellSize * (layout.height / layout.cellSize);
  for (let index = 0; index < total; index += 1) {
    const x = (index % options.columns) * layout.cellSize;
    const y = Math.floor(index / options.columns) * layout.cellSize;
    drawStickerAt(ctx, {
      x,
      y,
      width: layout.cellSize,
      height: layout.cellSize,
      image: options.image,
      caption: options.captions?.[index] ?? '',
      index,
      accentColor: options.accentColor,
    });
  }
  return canvas;
}
