import * as THREE from 'three';
import { PassportData, evaluateAchievements } from '../data/passportSchema';
import { PHOTO_STORY_DATA } from '../data/photoStoryData';

export const FEATURED_PHOTO_UV = {
  uMin: 136 / 1200,
  uMax: 1092 / 1200,
  vMin: 1 - 1036 / 1600,
  vMax: 1 - 434 / 1600,
};

function drawBookclothBase(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Deep charcoal-obsidian leather/linen gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#191716');
  grad.addColorStop(0.5, '#12100f');
  grad.addColorStop(1, '#0b0a09');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle woven linen/leather grain
  ctx.fillStyle = 'rgba(255, 255, 255, 0.018)';
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1);
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  for (let x = 0; x < w; x += 4) {
    ctx.fillRect(x, 0, 1, h);
  }
}

function drawSpiralPunchHoles(ctx: CanvasRenderingContext2D, x: number, h: number, count = 16) {
  // Cover height = 4.33, spiral Y = +/-1.80 -> margin = (2.165 - 1.80) / 4.33 = 0.0843
  const startY = Math.round(h * 0.0843);
  const endY = h - startY;
  const step = (endY - startY) / (count - 1);

  for (let i = 0; i < count; i++) {
    const y = startY + i * step;
    // Hole shadow / dark cutout
    ctx.fillStyle = '#060504';
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fill();

    // Subtle metallic eyelet rim
    ctx.strokeStyle = 'rgba(212, 175, 99, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawCornerBrackets(ctx: CanvasRenderingContext2D, w: number, h: number, pad: number) {
  const len = 54;
  ctx.strokeStyle = '#d4af63';
  ctx.lineWidth = 4;

  // Top-left
  ctx.beginPath();
  ctx.moveTo(pad, pad + len);
  ctx.lineTo(pad, pad);
  ctx.lineTo(pad + len, pad);
  ctx.stroke();

  // Top-right
  ctx.beginPath();
  ctx.moveTo(w - pad - len, pad);
  ctx.lineTo(w - pad, pad);
  ctx.lineTo(w - pad, pad + len);
  ctx.stroke();

  // Bottom-left
  ctx.beginPath();
  ctx.moveTo(pad, h - pad - len);
  ctx.lineTo(pad, h - pad);
  ctx.lineTo(pad + len, h - pad);
  ctx.stroke();

  // Bottom-right
  ctx.beginPath();
  ctx.moveTo(w - pad - len, h - pad);
  ctx.lineTo(w - pad, h - pad);
  ctx.lineTo(w - pad, h - pad - len);
  ctx.stroke();
}

export function createFrontCoverTexture(data: PassportData): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1360;
  const ctx = canvas.getContext('2d')!;

  drawBookclothBase(ctx, canvas.width, canvas.height);

  // Spiral binding punch holes along left edge (x = 0.1331 / 3.24 * 1024 = 42px)
  drawSpiralPunchHoles(ctx, 42, canvas.height, 16);

  // Embossed double gold frame (shifted slightly right for spiral margin)
  ctx.strokeStyle = 'rgba(212, 175, 99, 0.52)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(78, 56, canvas.width - 142, canvas.height - 112);

  ctx.strokeStyle = 'rgba(212, 175, 99, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(92, 70, canvas.width - 170, canvas.height - 140);

  drawCornerBrackets(ctx, canvas.width, canvas.height, 48);

  // Metallic gold gradient for embossed typography
  const goldGrad = ctx.createLinearGradient(220, 260, 800, 960);
  goldGrad.addColorStop(0, '#f3dfa8');
  goldGrad.addColorStop(0.45, '#d4af63');
  goldGrad.addColorStop(0.8, '#a6833c');
  goldGrad.addColorStop(1, '#e7cb83');

  // Top Edition Label
  ctx.fillStyle = 'rgba(212, 175, 99, 0.85)';
  ctx.font = '600 22px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`EDITION  ·  ${data.year}`, canvas.width / 2, 165);

  // Passport Geometric Crest
  const cx = canvas.width / 2;
  const cy = 415;
  ctx.save();
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 108, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 90, 0, Math.PI * 2);
  ctx.stroke();

  // Compass / Starburst lines
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const r1 = i % 2 === 0 ? 22 : 38;
    const r2 = i % 2 === 0 ? 78 : 60;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
    ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.fillStyle = goldGrad;
  ctx.fill();
  ctx.restore();

  // Main Embossed Title
  ctx.fillStyle = goldGrad;
  ctx.font = '600 72px "Cormorant Garamond", Georgia, serif';
  ctx.fillText("THE MAKER'S", cx, 650);
  ctx.fillText('DIARY', cx, 732);

  // Divider line
  ctx.strokeStyle = 'rgba(212, 175, 99, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 110, 778);
  ctx.lineTo(cx + 110, 778);
  ctx.stroke();

  // Subtitle
  ctx.fillStyle = 'rgba(236, 209, 148, 0.85)';
  ctx.font = 'italic 400 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('My year in creation.', cx, 838);

  // Bearer Name Plate
  ctx.fillStyle = 'rgba(212, 175, 99, 0.65)';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('ISSUED TO', cx, 1080);

  ctx.fillStyle = '#f3e5c0';
  ctx.font = '600 40px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(data.profile.name.toUpperCase(), cx, 1132);

  ctx.fillStyle = 'rgba(212, 175, 99, 0.55)';
  ctx.font = '400 17px "JetBrains Mono", monospace';
  ctx.fillText(data.profile.passportId, cx, 1185);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createBackCoverTexture(data: PassportData): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1360;
  const ctx = canvas.getContext('2d')!;

  drawBookclothBase(ctx, canvas.width, canvas.height);
  drawSpiralPunchHoles(ctx, canvas.width - 42, canvas.height, 16);

  ctx.strokeStyle = 'rgba(212, 175, 99, 0.42)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, canvas.width - 134, canvas.height - 112);
  drawCornerBrackets(ctx, canvas.width, canvas.height, 64);

  const cx = canvas.width / 2;
  const cy = canvas.height / 2 - 40;

  ctx.strokeStyle = 'rgba(212, 175, 99, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 62, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#d4af63';
  ctx.font = '600 28px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(data.year), cx, cy + 10);

  ctx.fillStyle = 'rgba(212, 175, 99, 0.72)';
  ctx.font = '400 20px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('THIS IS JUST THE BEGINNING.', cx, cy + 125);

  ctx.fillStyle = 'rgba(212, 175, 99, 0.45)';
  ctx.font = '400 16px "JetBrains Mono", monospace';
  ctx.fillText(`${data.profile.passportId}  ·  ARCHIVAL EDITION`, cx, canvas.height - 120);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createSpineTexture(year: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 1360;
  const ctx = canvas.getContext('2d')!;

  drawBookclothBase(ctx, canvas.width, canvas.height);

  // Rounded shading
  const shade = ctx.createLinearGradient(0, 0, canvas.width, 0);
  shade.addColorStop(0, 'rgba(0,0,0,0.45)');
  shade.addColorStop(0.5, 'rgba(255,255,255,0.06)');
  shade.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Embossed gold spine ribs
  const ribs = [140, 165, 1195, 1220];
  ctx.fillStyle = '#d4af63';
  for (const y of ribs) {
    ctx.fillRect(16, y, canvas.width - 32, 4);
  }

  // Vertical spine text
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#e5c67e';
  ctx.font = '600 32px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`THE MAKER'S DIARY  ·  ${year}`, 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPaperEdgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#e5dac3';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Fine paper sheet striations
  for (let x = 0; x < canvas.width; x += 3) {
    ctx.fillStyle = x % 6 === 0 ? 'rgba(130, 110, 82, 0.22)' : 'rgba(255, 252, 244, 0.25)';
    ctx.fillRect(x, 0, 1, canvas.height);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const PAGE_TITLES: Record<number, { chapter: string; title: string }> = {
  1: { chapter: 'CHAPTER I', title: "THE MAKER'S DIARY" },
  2: { chapter: 'CHAPTER II', title: 'YOUR YEAR AT A GLANCE' },
  3: { chapter: 'CHAPTER III', title: 'YOUR CREATIVE IDENTITY' },
  4: { chapter: 'CHAPTER IV', title: 'PROJECT COLLECTION' },
  5: { chapter: 'CHAPTER V', title: 'YOUR BIGGEST SHIPMENTS' },
  6: { chapter: 'CHAPTER VI', title: 'YOUR PROMPT JOURNEY' },
  7: { chapter: 'CHAPTER VII', title: 'YOUR BUILDING TIMELINE' },
  8: { chapter: 'CHAPTER VIII', title: 'YOUR FAVORITE TOOLS' },
  9: { chapter: 'CHAPTER IX', title: 'YOUR ACHIEVEMENTS' },
  10: { chapter: 'CHAPTER X', title: 'THE HIGHLIGHT OF YOUR YEAR' },
  11: { chapter: 'CHAPTER XI', title: "WHAT'S NEXT?" },
  12: { chapter: 'MARVEL UNIVERSE', title: 'THE MARVEL ARCHIVE' },
};

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4
): number {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  let curY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
      lines++;
      if (lines >= maxLines - 1) {
        // Last allowed line
        const remaining = [line, ...words.slice(i + 1)].join(' ');
        let clipped = remaining;
        while (ctx.measureText(clipped + '…').width > maxWidth && clipped.length > 4) {
          clipped = clipped.slice(0, -1);
        }
        ctx.fillText(clipped === remaining ? remaining : `${clipped}…`, x, curY);
        return curY + lineHeight;
      }
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

function formatTokensShort(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(1)}K`;
  return val.toLocaleString();
}

// Gen-Z Editorial + Minimal Scrapbook Design System
const GENZ = {
  bgTop: '#FFFDF8',
  bgBottom: '#F5EFE2',
  ink: '#24232B',
  slate: '#5A5A6B',
  muted: '#696979',
  lavender: '#A78BFA',
  lavenderSoft: 'rgba(167, 139, 250, 0.14)',
  lavenderBorder: 'rgba(167, 139, 250, 0.42)',
  pink: '#F5B8D0',
  pinkSoft: 'rgba(245, 184, 208, 0.22)',
  mint: '#A7DCCB',
  mintSoft: 'rgba(167, 220, 203, 0.24)',
  cream: '#FFF0C2',
  creamSoft: 'rgba(255, 240, 194, 0.55)',
  gold: '#8B703A',
  cardBg: 'rgba(255, 255, 255, 0.84)',
  cardBorder: 'rgba(36, 35, 43, 0.10)',
  fontHead: '"Space Grotesk", "Plus Jakarta Sans", sans-serif',
  fontBody: '"DM Sans", Inter, sans-serif',
  fontLabel: '"Plus Jakarta Sans", "Space Grotesk", sans-serif',
  fontMono: '"JetBrains Mono", monospace',
};

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill?: string,
  stroke?: string,
  lineWidth = 2,
  shadow = false
) {
  ctx.save();
  if (shadow) {
    ctx.shadowColor = 'rgba(36, 35, 43, 0.07)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 6;
  }
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.shadowColor = 'transparent';
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

function drawPillBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  bg: string,
  fg: string,
  border?: string
): number {
  ctx.save();
  ctx.font = `700 16px ${GENZ.fontLabel}`;
  const tw = ctx.measureText(text).width;
  const pw = tw + 28;
  const ph = 32;
  drawRoundRect(ctx, x, y, pw, ph, 999, bg, border, 1.5, false);
  ctx.fillStyle = fg;
  ctx.textAlign = 'left';
  ctx.fillText(text, x + 14, y + 22);
  ctx.restore();
  return pw;
}

function drawWashiTape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  angleDeg: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.globalAlpha = 0.78;
  ctx.fillStyle = color;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  // Subtle diagonal stripe pattern
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 2;
  for (let sx = -w / 2 + 6; sx < w / 2 - 4; sx += 12) {
    ctx.beginPath();
    ctx.moveTo(sx, -h / 2);
    ctx.lineTo(sx + 6, h / 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSparkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.quadraticCurveTo(cx + size * 0.18, cy - size * 0.18, cx + size, cy);
  ctx.quadraticCurveTo(cx + size * 0.18, cy + size * 0.18, cx, cy + size);
  ctx.quadraticCurveTo(cx - size * 0.18, cy + size * 0.18, cx - size, cy);
  ctx.quadraticCurveTo(cx - size * 0.18, cy - size * 0.18, cx, cy - size);
  ctx.fill();
  ctx.restore();
}

function drawSmileySticker(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string,
  stroke = GENZ.ink
) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Eyes
  ctx.fillStyle = stroke;
  ctx.beginPath();
  ctx.arc(cx - r * 0.3, cy - r * 0.15, r * 0.11, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.3, cy - r * 0.15, r * 0.11, 0, Math.PI * 2);
  ctx.fill();
  // Smile
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.05, r * 0.45, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawFlowerSticker(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  petalColor: string,
  centerColor: string
) {
  ctx.save();
  ctx.fillStyle = petalColor;
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * r * 0.56, cy + Math.sin(a) * r * 0.56, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHeartSticker(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size * 0.9, -size * 0.35, -size * 0.5, -size, 0, -size * 0.35);
  ctx.bezierCurveTo(size * 0.5, -size, size * 0.9, -size * 0.35, 0, size * 0.35);
  ctx.fill();
  ctx.restore();
}

function drawDoodleArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.stroke();
  const angle = Math.atan2(y2 - cy, x2 - cx);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 11 * Math.cos(angle - 0.5), y2 - 11 * Math.sin(angle - 0.5));
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 11 * Math.cos(angle + 0.5), y2 - 11 * Math.sin(angle + 0.5));
  ctx.stroke();
  ctx.restore();
}

/**
 * Renders a crisp high-DPI canvas representation of any page (1..12)
 * directly onto the 3D spiral book pages.
 */
export function createPageTexture(
  pageNumber: number,
  data: PassportData,
  galleryImages?: (HTMLImageElement | null)[]
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1600;
  const ctx = canvas.getContext('2d')!;

  // Warm off-white editorial paper
  const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  bg.addColorStop(0, GENZ.bgTop);
  bg.addColorStop(1, GENZ.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle scrapbook dot-grid texture
  ctx.fillStyle = 'rgba(36, 35, 43, 0.045)';
  for (let gx = 40; gx < canvas.width - 30; gx += 28) {
    for (let gy = 40; gy < canvas.height - 30; gy += 28) {
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

  // Subtle inner gutter shadow + spiral punch holes aligned with 3D rings (x = 0.139 -> 43px)
  const isLeft = pageNumber % 2 === 1;
  const punchX = isLeft ? canvas.width - 43 : 43;
  const startPunchY = 99;
  const endPunchY = canvas.height - 99;
  for (let i = 0; i < 16; i++) {
    const py = startPunchY + i * ((endPunchY - startPunchY) / 15);
    ctx.fillStyle = '#14110e';
    ctx.beginPath();
    ctx.arc(punchX, py, 9.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const gutter = isLeft
    ? ctx.createLinearGradient(canvas.width - 84, 0, canvas.width, 0)
    : ctx.createLinearGradient(0, 0, 84, 0);
  if (isLeft) {
    gutter.addColorStop(0, 'rgba(35,25,14,0)');
    gutter.addColorStop(1, 'rgba(35,25,14,0.2)');
    ctx.fillStyle = gutter;
    ctx.fillRect(canvas.width - 84, 0, 84, canvas.height);
  } else {
    gutter.addColorStop(0, 'rgba(35,25,14,0.2)');
    gutter.addColorStop(1, 'rgba(35,25,14,0)');
    ctx.fillStyle = gutter;
    ctx.fillRect(0, 0, 84, canvas.height);
  }

  const leftPad = isLeft ? 74 : 102;
  const rightPad = isLeft ? 102 : 74;
  const contentW = canvas.width - leftPad - rightPad;

  // Subtle editorial margin rule
  ctx.strokeStyle = 'rgba(36, 35, 43, 0.07)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 44, canvas.width - 96, canvas.height - 88);

  const meta = PAGE_TITLES[pageNumber] || { chapter: 'PASSPORT', title: 'PAGE' };

  // Chapter pill + Year badge
  drawPillBadge(ctx, leftPad, 76, meta.chapter, GENZ.lavenderSoft, '#5B3CC4', GENZ.lavenderBorder);
  ctx.textAlign = 'right';
  ctx.fillStyle = GENZ.muted;
  ctx.font = `700 18px ${GENZ.fontMono}`;
  ctx.fillText(`// ${data.year}`, canvas.width - rightPad, 98);
  ctx.textAlign = 'left';

  // Page Title (Space Grotesk, high-contrast charcoal)
  ctx.fillStyle = GENZ.ink;
  ctx.font = `700 50px ${GENZ.fontHead}`;
  ctx.fillText(meta.title, leftPad, 168);

  // Subtle pastel accent underline
  ctx.fillStyle = GENZ.lavender;
  ctx.fillRect(leftPad, 192, 64, 4);
  ctx.fillStyle = GENZ.pink;
  ctx.fillRect(leftPad + 70, 192, 28, 4);
  ctx.fillStyle = 'rgba(36, 35, 43, 0.08)';
  ctx.fillRect(leftPad + 104, 193, contentW - 104, 2);

  let y = 248;

  if (pageNumber === 1) {
    // Cover / Title Plate Page — Minimal Scrapbook Polaroid + Stickers
    const cx = leftPad + contentW / 2;

    // Subtle pastel emblem
    drawRoundRect(ctx, cx - 96, 280, 192, 192, 96, GENZ.creamSoft, GENZ.lavenderBorder, 2, false);
    ctx.strokeStyle = GENZ.gold;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, 376, 62, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 16, 376 + Math.sin(a) * 16);
      ctx.lineTo(cx + Math.cos(a) * 46, 376 + Math.sin(a) * 46);
      ctx.stroke();
    }
    drawSparkle(ctx, cx + 112, 298, 18, GENZ.lavender);
    drawSparkle(ctx, cx - 114, 444, 14, GENZ.pink);

    ctx.textAlign = 'center';
    ctx.fillStyle = GENZ.slate;
    ctx.font = `italic 500 36px ${GENZ.fontBody}`;
    ctx.fillText('My year in creation.', cx, 534);

    drawRoundRect(ctx, cx - 110, 568, 220, 44, 999, GENZ.pinkSoft, 'rgba(245, 184, 208, 0.7)', 1.5, false);
    ctx.fillStyle = GENZ.ink;
    ctx.font = `700 18px ${GENZ.fontLabel}`;
    ctx.fillText(`EDITION ${data.year}`, cx, 596);

    // Polaroid-style Holder Card with Washi Tape
    drawRoundRect(ctx, leftPad + 10, 684, contentW - 20, 330, 22, GENZ.cardBg, GENZ.cardBorder, 2, true);
    drawWashiTape(ctx, leftPad + 95, 684, 118, 28, -8, GENZ.lavender);
    drawWashiTape(ctx, canvas.width - rightPad - 95, 684, 118, 28, 7, GENZ.mint);

    ctx.fillStyle = GENZ.muted;
    ctx.font = `700 17px ${GENZ.fontLabel}`;
    ctx.fillText('PASSPORT HOLDER', cx, 748);

    ctx.fillStyle = GENZ.ink;
    ctx.font = `700 58px ${GENZ.fontHead}`;
    ctx.fillText(data.profile.name, cx, 826);

    ctx.fillStyle = GENZ.slate;
    ctx.font = `500 25px ${GENZ.fontBody}`;
    ctx.fillText(data.profile.role, cx, 882);

    ctx.fillStyle = '#5B3CC4';
    ctx.font = `600 20px ${GENZ.fontMono}`;
    ctx.fillText(`${data.profile.handle}  ·  ${data.profile.location}`, cx, 944);

    drawSmileySticker(ctx, canvas.width - rightPad - 46, 974, 24, GENZ.cream, GENZ.ink);
    drawHeartSticker(ctx, leftPad + 54, 976, 20, GENZ.pink);

    drawDoodleArrow(ctx, cx + 150, 1135, cx + 120, 1210, cx + 65, 1275, GENZ.lavender);
    ctx.fillStyle = GENZ.muted;
    ctx.font = `600 20px ${GENZ.fontMono}`;
    ctx.fillText(`NO. ${data.profile.passportId}`, cx, 1320);
    ctx.textAlign = 'left';
  } else if (pageNumber === 2) {
    ctx.fillStyle = GENZ.slate;
    ctx.font = `500 24px ${GENZ.fontBody}`;
    y = drawWrappedText(
      ctx,
      `Every number below captures a moment of curiosity, late-night iteration, and steady craft across ${data.year}.`,
      leftPad,
      y,
      contentW,
      35,
      2
    );
    y += 30;

    const metrics: [string, string, string, string, string][] = [
      ['APPS BUILT', String(data.stats.appsBuilt), 'Prototypes & releases', GENZ.lavenderSoft, '#5B3CC4'],
      ['APPS SHIPPED', String(data.stats.appsShipped), 'Published to users', GENZ.mintSoft, '#1E6B52'],
      ['PROMPTS WRITTEN', data.stats.promptsWritten.toLocaleString(), 'Creative iterations', GENZ.pinkSoft, '#9D2E5D'],
      ['TOKENS GENERATED', formatTokensShort(data.stats.tokensGenerated), 'Total model output', GENZ.creamSoft, '#7A5B14'],
      ['PROJECTS COMPLETED', String(data.stats.projectsCompleted), 'Finished milestones', GENZ.lavenderSoft, '#5B3CC4'],
      ['DAYS ACTIVE', String(data.stats.daysActive), `Best streak: ${data.stats.longestStreak}d`, GENZ.mintSoft, '#1E6B52'],
    ];

    const colW = (contentW - 28) / 2;
    const cardH = 272;
    metrics.forEach(([lbl, val, note, pillBg, pillFg], idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = leftPad + col * (colW + 28);
      const cy = y + row * (cardH + 26);

      drawRoundRect(ctx, cx, cy, colW, cardH, 20, GENZ.cardBg, GENZ.cardBorder, 1.5, true);
      drawPillBadge(ctx, cx + 22, cy + 22, lbl, pillBg, pillFg);

      ctx.fillStyle = GENZ.ink;
      ctx.font = `700 68px ${GENZ.fontHead}`;
      ctx.fillText(val, cx + 24, cy + 154);

      ctx.fillStyle = GENZ.slate;
      ctx.font = `500 22px ${GENZ.fontBody}`;
      ctx.fillText(note, cx + 24, cy + 222);

      if (idx === 1) drawSparkle(ctx, cx + colW - 32, cy + 36, 13, GENZ.lavender);
      if (idx === 5) drawHeartSticker(ctx, cx + colW - 34, cy + 38, 14, GENZ.pink);
    });
  } else if (pageNumber === 3) {
    // Creative Identity
    drawRoundRect(ctx, leftPad, y, contentW, 214, 22, GENZ.creamSoft, GENZ.lavenderBorder, 2, true);
    drawWashiTape(ctx, leftPad + contentW - 88, y, 108, 24, 6, GENZ.pink);

    drawPillBadge(ctx, leftPad + 26, y + 22, 'BUILDER ARCHETYPE', GENZ.cardBg, '#5B3CC4', GENZ.lavenderBorder);

    ctx.fillStyle = GENZ.ink;
    ctx.font = `700 44px ${GENZ.fontHead}`;
    ctx.fillText(data.identity.personality, leftPad + 26, y + 114);

    ctx.fillStyle = GENZ.slate;
    ctx.font = `500 23px ${GENZ.fontBody}`;
    drawWrappedText(ctx, data.identity.personalityTagline, leftPad + 26, y + 158, contentW - 52, 32, 2);

    y += 256;
    const rows = [
      ['MAIN CREATIVE STRENGTH', data.identity.creativeStrength],
      ['DEVELOPMENT STYLE', data.identity.developmentStyle],
      ['MOST ACTIVE CATEGORY', data.identity.topCategory],
      ['EARNED TITLE', data.identity.achievementTitle],
    ];
    rows.forEach(([lbl, val]) => {
      ctx.fillStyle = '#5B3CC4';
      ctx.font = `700 16px ${GENZ.fontLabel}`;
      ctx.fillText(lbl, leftPad, y);
      ctx.fillStyle = GENZ.ink;
      ctx.font = `600 25px ${GENZ.fontBody}`;
      y = drawWrappedText(ctx, val, leftPad, y + 34, contentW, 33, 2);
      ctx.strokeStyle = 'rgba(36, 35, 43, 0.08)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(leftPad, y + 8);
      ctx.lineTo(canvas.width - rightPad, y + 8);
      ctx.stroke();
      y += 38;
    });

    y += 16;
    const barColors = [GENZ.lavender, GENZ.pink, GENZ.mint, '#F4C46D'];
    data.identity.traits.forEach((tr, idx) => {
      ctx.fillStyle = GENZ.ink;
      ctx.font = `600 21px ${GENZ.fontBody}`;
      ctx.fillText(tr.label, leftPad, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = GENZ.slate;
      ctx.font = `700 19px ${GENZ.fontMono}`;
      ctx.fillText(`${tr.score}%`, canvas.width - rightPad, y);
      ctx.textAlign = 'left';

      drawRoundRect(ctx, leftPad, y + 12, contentW, 14, 999, 'rgba(36, 35, 43, 0.07)');
      drawRoundRect(
        ctx,
        leftPad,
        y + 12,
        Math.max(20, contentW * Math.min(1, tr.score / 100)),
        14,
        999,
        barColors[idx % barColors.length]
      );
      y += 56;
    });
  } else if (pageNumber === 4) {
    drawFlowerSticker(ctx, canvas.width - rightPad - 24, 152, 22, GENZ.pink, GENZ.cream);
    data.projects.slice(0, 5).forEach((p, idx) => {
      drawRoundRect(ctx, leftPad, y, contentW, 202, 18, GENZ.cardBg, GENZ.cardBorder, 1.5, true);
      const stripe = p.accentColor || (idx % 2 === 0 ? GENZ.lavender : GENZ.mint);
      drawRoundRect(ctx, leftPad + 12, y + 18, 8, 166, 999, stripe);

      ctx.fillStyle = GENZ.ink;
      ctx.font = `700 32px ${GENZ.fontHead}`;
      ctx.fillText(p.name, leftPad + 36, y + 52);

      const statusText = `${p.status.toUpperCase()} · ${p.createdAt}`;
      ctx.font = `700 15px ${GENZ.fontLabel}`;
      const sw = ctx.measureText(statusText).width + 24;
      drawRoundRect(
        ctx,
        canvas.width - rightPad - sw - 20,
        y + 24,
        sw,
        30,
        999,
        p.status === 'Shipped' ? GENZ.mintSoft : GENZ.lavenderSoft
      );
      ctx.textAlign = 'right';
      ctx.fillStyle = p.status === 'Shipped' ? '#1E6B52' : '#5B3CC4';
      ctx.fillText(statusText, canvas.width - rightPad - 32, y + 44);
      ctx.textAlign = 'left';

      ctx.fillStyle = GENZ.slate;
      ctx.font = `500 21px ${GENZ.fontBody}`;
      drawWrappedText(ctx, p.description, leftPad + 36, y + 94, contentW - 64, 29, 2);

      ctx.fillStyle = GENZ.muted;
      ctx.font = `600 16px ${GENZ.fontMono}`;
      ctx.fillText(p.technologies.slice(0, 4).join('  ·  '), leftPad + 36, y + 174);
      y += 222;
    });
  } else if (pageNumber === 5) {
    const shipments = data.projects.filter((p) => p.isMajorShipment || p.status === 'Shipped').slice(0, 3);
    ctx.fillStyle = GENZ.slate;
    ctx.font = `500 24px ${GENZ.fontBody}`;
    y = drawWrappedText(
      ctx,
      'The flagship releases that crossed the finish line and reached real people.',
      leftPad,
      y,
      contentW,
      35,
      2
    );
    y += 28;

    shipments.forEach((p, idx) => {
      drawRoundRect(ctx, leftPad, y, contentW, 308, 22, GENZ.cardBg, GENZ.cardBorder, 1.5, true);
      drawPillBadge(
        ctx,
        leftPad + 26,
        y + 22,
        `RELEASE 0${idx + 1} · ${p.createdAt.toUpperCase()}`,
        idx === 0 ? GENZ.lavenderSoft : idx === 1 ? GENZ.pinkSoft : GENZ.mintSoft,
        GENZ.ink
      );

      ctx.fillStyle = GENZ.ink;
      ctx.font = `700 40px ${GENZ.fontHead}`;
      ctx.fillText(p.name, leftPad + 26, y + 108);

      ctx.fillStyle = GENZ.slate;
      ctx.font = `500 23px ${GENZ.fontBody}`;
      drawWrappedText(ctx, p.description, leftPad + 26, y + 152, contentW - 52, 32, 3);

      if (p.impactMetric) {
        drawRoundRect(ctx, leftPad + 26, y + 236, contentW - 52, 46, 12, GENZ.creamSoft);
        ctx.fillStyle = GENZ.ink;
        ctx.font = `600 18px ${GENZ.fontMono}`;
        ctx.fillText(`★  ${p.impactMetric}`, leftPad + 42, y + 265);
      }
      if (idx === 0) drawSparkle(ctx, leftPad + contentW - 36, y + 38, 16, GENZ.lavender);
      y += 334;
    });
  } else if (pageNumber === 6) {
    const colW = (contentW - 24) / 2;
    [
      ['TOTAL PROMPTS', data.stats.promptsWritten.toLocaleString(), GENZ.lavenderSoft, '#5B3CC4'],
      ['PEAK MONTH', data.promptJourney.mostActiveMonth, GENZ.pinkSoft, '#9D2E5D'],
    ].forEach(([lbl, val, pillBg, pillFg], i) => {
      const cx = leftPad + i * (colW + 24);
      drawRoundRect(ctx, cx, y, colW, 156, 20, GENZ.cardBg, GENZ.cardBorder, 1.5, true);
      drawPillBadge(ctx, cx + 22, y + 20, lbl, pillBg, pillFg);
      ctx.fillStyle = GENZ.ink;
      ctx.font = `700 50px ${GENZ.fontHead}`;
      ctx.fillText(val, cx + 24, y + 124);
    });

    y += 206;
    ctx.fillStyle = '#5B3CC4';
    ctx.font = `700 17px ${GENZ.fontLabel}`;
    ctx.fillText('FREQUENTLY EXPLORED TOPICS', leftPad, y);
    y += 42;

    const maxTopic = Math.max(...data.promptJourney.topTopics.map((t) => t.count), 1);
    const topicColors = [GENZ.lavender, GENZ.mint, GENZ.pink, '#F4C46D', GENZ.lavender];
    data.promptJourney.topTopics.slice(0, 5).forEach((t, idx) => {
      ctx.fillStyle = GENZ.ink;
      ctx.font = `600 22px ${GENZ.fontBody}`;
      ctx.fillText(t.topic, leftPad, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = GENZ.slate;
      ctx.font = `700 19px ${GENZ.fontMono}`;
      ctx.fillText(String(t.count), canvas.width - rightPad, y);
      ctx.textAlign = 'left';

      drawRoundRect(ctx, leftPad, y + 12, contentW, 14, 999, 'rgba(36, 35, 43, 0.07)');
      drawRoundRect(
        ctx,
        leftPad,
        y + 12,
        Math.max(20, contentW * (t.count / maxTopic)),
        14,
        999,
        topicColors[idx % topicColors.length]
      );
      y += 66;
    });

    y += 26;
    ctx.fillStyle = '#5B3CC4';
    ctx.font = `700 17px ${GENZ.fontLabel}`;
    ctx.fillText('PROMPTING MILESTONES & PATTERNS', leftPad, y);
    y += 36;

    data.promptJourney.milestones.slice(0, 2).forEach((m, idx) => {
      drawRoundRect(ctx, leftPad, y, contentW, 92, 16, GENZ.cardBg, GENZ.cardBorder, 1.5, true);
      drawRoundRect(ctx, leftPad + 10, y + 14, 7, 64, 999, idx === 0 ? GENZ.lavender : GENZ.mint);

      ctx.fillStyle = GENZ.ink;
      ctx.font = `700 22px ${GENZ.fontBody}`;
      ctx.fillText(`${m.title}  (${m.date})`, leftPad + 30, y + 36);
      ctx.fillStyle = GENZ.slate;
      ctx.font = `500 20px ${GENZ.fontBody}`;
      ctx.fillText(m.detail, leftPad + 30, y + 70);
      y += 110;
    });
  } else if (pageNumber === 7) {
    // Monthly cadence bar chart
    drawRoundRect(ctx, leftPad, y, contentW, 236, 20, GENZ.cardBg, GENZ.cardBorder, 1.5, true);
    drawPillBadge(ctx, leftPad + 22, y + 18, `MONTHLY CADENCE (${data.year})`, GENZ.lavenderSoft, '#5B3CC4');

    const maxP = Math.max(...data.monthlyActivity.map((m) => m.prompts), 1);
    const barSlot = (contentW - 48) / data.monthlyActivity.length;
    data.monthlyActivity.forEach((m, idx) => {
      const bx = leftPad + 24 + idx * barSlot;
      const bh = Math.max(16, (m.prompts / maxP) * 114);
      const by = y + 190 - bh;
      drawRoundRect(
        ctx,
        bx + 5,
        by,
        barSlot - 12,
        bh,
        8,
        m.appsShipped > 0 ? GENZ.lavender : 'rgba(167, 139, 250, 0.34)'
      );
      ctx.fillStyle = GENZ.muted;
      ctx.font = `600 15px ${GENZ.fontMono}`;
      ctx.fillText(m.month.slice(0, 1), bx + barSlot * 0.34, y + 216);
    });

    y += 280;
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(leftPad + 12, y);
    ctx.lineTo(leftPad + 12, 1390);
    ctx.stroke();

    data.monthlyActivity
      .filter((m) => m.milestone || m.appsShipped > 0)
      .slice(0, 7)
      .forEach((m) => {
        ctx.fillStyle = m.appsShipped > 0 ? GENZ.lavender : GENZ.mint;
        ctx.beginPath();
        ctx.arc(leftPad + 12, y + 10, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#5B3CC4';
        ctx.font = `700 18px ${GENZ.fontMono}`;
        ctx.fillText(`${m.month.toUpperCase()} ${data.year}`, leftPad + 38, y + 16);

        ctx.textAlign = 'right';
        ctx.fillStyle = GENZ.muted;
        ctx.font = `600 17px ${GENZ.fontMono}`;
        ctx.fillText(`+${m.appsStarted} started · ${m.appsShipped} shipped`, canvas.width - rightPad, y + 16);
        ctx.textAlign = 'left';

        ctx.fillStyle = GENZ.ink;
        ctx.font = `600 24px ${GENZ.fontBody}`;
        ctx.fillText(m.milestone || 'Steady building & iteration', leftPad + 38, y + 52);
        y += 106;
      });
  } else if (pageNumber === 8) {
    ctx.fillStyle = GENZ.slate;
    ctx.font = `500 24px ${GENZ.fontBody}`;
    y = drawWrappedText(
      ctx,
      'The models, languages, and instruments that shaped your craft this year.',
      leftPad,
      y,
      contentW,
      35,
      2
    );
    y += 28;

    const toolColors = [GENZ.lavender, GENZ.mint, GENZ.pink, '#F4C46D', GENZ.lavender, GENZ.mint];
    data.tools.slice(0, 6).forEach((t, idx) => {
      drawRoundRect(ctx, leftPad, y, contentW, 154, 18, GENZ.cardBg, GENZ.cardBorder, 1.5, true);

      ctx.fillStyle = GENZ.ink;
      ctx.font = `700 27px ${GENZ.fontHead}`;
      ctx.fillText(t.name, leftPad + 24, y + 46);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#5B3CC4';
      ctx.font = `700 18px ${GENZ.fontMono}`;
      ctx.fillText(`${t.projectsCount} projects · ${t.usageScore}%`, canvas.width - rightPad - 24, y + 44);
      ctx.textAlign = 'left';

      drawRoundRect(ctx, leftPad + 24, y + 68, contentW - 48, 12, 999, 'rgba(36, 35, 43, 0.07)');
      drawRoundRect(
        ctx,
        leftPad + 24,
        y + 68,
        Math.max(20, (contentW - 48) * Math.min(1, t.usageScore / 100)),
        12,
        999,
        toolColors[idx % toolColors.length]
      );

      ctx.fillStyle = GENZ.slate;
      ctx.font = `500 21px ${GENZ.fontBody}`;
      ctx.fillText(t.note, leftPad + 24, y + 122);
      y += 174;
    });
  } else if (pageNumber === 9) {
    const stamps = evaluateAchievements(data);
    const earnedCount = stamps.filter((s) => s.earned).length;
    drawPillBadge(
      ctx,
      leftPad,
      y - 6,
      `PASSPORT STAMPS EARNED: ${earnedCount} / ${stamps.length}`,
      GENZ.creamSoft,
      GENZ.ink
    );
    drawSparkle(ctx, leftPad + 410, y + 10, 14, GENZ.lavender);
    y += 46;

    const colW = (contentW - 26) / 2;
    const cardH = 322;
    stamps.forEach((s, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = leftPad + col * (colW + 26);
      const cy = y + row * (cardH + 24);

      drawRoundRect(
        ctx,
        cx,
        cy,
        colW,
        cardH,
        20,
        s.earned ? GENZ.cardBg : 'rgba(36, 35, 43, 0.04)',
        s.earned ? GENZ.lavenderBorder : GENZ.cardBorder,
        s.earned ? 2 : 1.5,
        s.earned
      );

      drawPillBadge(
        ctx,
        cx + 20,
        cy + 20,
        `${s.stampCode} · ${s.earned ? 'EARNED' : 'LOCKED'}`,
        s.earned ? GENZ.mintSoft : 'rgba(36, 35, 43, 0.07)',
        s.earned ? '#1E6B52' : GENZ.muted
      );

      ctx.fillStyle = GENZ.ink;
      ctx.font = `700 29px ${GENZ.fontHead}`;
      drawWrappedText(ctx, s.title, cx + 22, cy + 94, colW - 44, 36, 2);

      ctx.fillStyle = GENZ.slate;
      ctx.font = `500 20px ${GENZ.fontBody}`;
      drawWrappedText(ctx, s.earned ? s.description : s.criteriaText, cx + 22, cy + 168, colW - 44, 28, 3);

      ctx.fillStyle = s.earned ? '#5B3CC4' : GENZ.muted;
      ctx.font = `600 16px ${GENZ.fontMono}`;
      ctx.fillText(s.progressLabel, cx + 22, cy + 290);
    });
  } else if (pageNumber === 10) {
    const hl = data.projects.find((p) => p.isHighlight) || data.projects[0];
    if (hl) {
      drawRoundRect(ctx, leftPad, y, contentW, 1080, 26, GENZ.cardBg, GENZ.lavenderBorder, 2, true);
      drawWashiTape(ctx, leftPad + 110, y, 128, 28, -6, GENZ.lavender);
      drawWashiTape(ctx, canvas.width - rightPad - 110, y, 128, 28, 6, GENZ.pink);
      drawFlowerSticker(ctx, canvas.width - rightPad - 48, y + 72, 22, GENZ.pink, GENZ.cream);

      drawPillBadge(
        ctx,
        leftPad + 40,
        y + 42,
        `DEFINING MILESTONE  ·  ${hl.createdAt.toUpperCase()}`,
        GENZ.lavenderSoft,
        '#5B3CC4'
      );

      ctx.fillStyle = GENZ.ink;
      ctx.font = `700 66px ${GENZ.fontHead}`;
      drawWrappedText(ctx, hl.name, leftPad + 40, y + 164, contentW - 80, 76, 2);

      ctx.fillStyle = GENZ.slate;
      ctx.font = `500 27px ${GENZ.fontBody}`;
      drawWrappedText(ctx, hl.description, leftPad + 40, y + 340, contentW - 80, 42, 5);

      if (hl.impactMetric) {
        drawRoundRect(ctx, leftPad + 40, y + 656, contentW - 80, 126, 18, GENZ.creamSoft);
        drawRoundRect(ctx, leftPad + 40, y + 656, 8, 126, 999, GENZ.lavender);
        ctx.fillStyle = '#5B3CC4';
        ctx.font = `700 17px ${GENZ.fontLabel}`;
        ctx.fillText('YEAR-END IMPACT', leftPad + 74, y + 702);
        ctx.fillStyle = GENZ.ink;
        ctx.font = `700 34px ${GENZ.fontHead}`;
        ctx.fillText(hl.impactMetric, leftPad + 74, y + 754);
      }

      ctx.fillStyle = GENZ.muted;
      ctx.font = `700 17px ${GENZ.fontLabel}`;
      ctx.fillText('BUILT WITH', leftPad + 40, y + 886);
      let tx = leftPad + 40;
      hl.technologies.slice(0, 4).forEach((tech, tidx) => {
        const pw = drawPillBadge(
          ctx,
          tx,
          y + 912,
          tech,
          tidx % 2 === 0 ? GENZ.mintSoft : GENZ.pinkSoft,
          GENZ.ink
        );
        tx += pw + 12;
      });
    }
  } else if (pageNumber === 11) {
    ctx.fillStyle = GENZ.slate;
    ctx.font = `500 24px ${GENZ.fontBody}`;
    y = drawWrappedText(
      ctx,
      `The horizon ahead for ${data.year + 1}: planned releases, craft targets, and new territory to explore.`,
      leftPad,
      y,
      contentW,
      35,
      2
    );
    y += 30;

    const goalColors = [GENZ.lavenderSoft, GENZ.pinkSoft, GENZ.mintSoft, GENZ.creamSoft];
    data.futureGoals.slice(0, 4).forEach((g, idx) => {
      drawRoundRect(ctx, leftPad, y, contentW, 250, 20, GENZ.cardBg, GENZ.cardBorder, 1.5, true);

      drawRoundRect(ctx, leftPad + 24, y + 24, 42, 42, 999, goalColors[idx % goalColors.length]);
      ctx.fillStyle = GENZ.ink;
      ctx.font = `700 18px ${GENZ.fontMono}`;
      ctx.fillText(`0${idx + 1}`, leftPad + 34, y + 51);

      ctx.fillStyle = '#5B3CC4';
      ctx.font = `700 17px ${GENZ.fontLabel}`;
      ctx.fillText(`${g.targetDate.toUpperCase()} · ${g.category}`, leftPad + 80, y + 51);

      ctx.fillStyle = GENZ.ink;
      ctx.font = `700 36px ${GENZ.fontHead}`;
      ctx.fillText(g.title, leftPad + 26, y + 110);

      ctx.fillStyle = GENZ.slate;
      ctx.font = `500 23px ${GENZ.fontBody}`;
      drawWrappedText(ctx, g.description, leftPad + 26, y + 154, contentW - 52, 32, 3);
      y += 276;
    });
  } else if (pageNumber === 12) {
    // Main Book Featured Photo Page: "A COLLECTION OF BEAUTIFUL MOMENTS" + "EXPLORE COLLECTION"
    drawPillBadge(
      ctx,
      leftPad,
      y - 12,
      'EXPLORE COLLECTION',
      GENZ.pinkSoft,
      '#9D2E5D',
      'rgba(245, 184, 208, 0.7)'
    );
    drawSparkle(ctx, leftPad + 250, y + 4, 15, GENZ.lavender);
    drawDoodleArrow(ctx, canvas.width - rightPad - 95, y + 10, canvas.width - rightPad - 45, y + 45, canvas.width - rightPad - 55, y + 120, GENZ.lavender);

    ctx.fillStyle = GENZ.ink;
    ctx.font = `700 28px ${GENZ.fontHead}`;
    ctx.fillText(PHOTO_STORY_DATA.title, leftPad, y + 54);

    ctx.fillStyle = GENZ.slate;
    ctx.font = `500 22px ${GENZ.fontBody}`;
    drawWrappedText(ctx, PHOTO_STORY_DATA.description, leftPad, y + 94, contentW, 31, 2);

    // Polaroid / Editorial Featured Photo Frame
    const frameX = leftPad + 16;
    const frameY = 416;
    const frameW = contentW - 32;
    const frameH = 710;
    drawRoundRect(ctx, frameX, frameY, frameW, frameH, 22, '#FFFFFF', GENZ.lavenderBorder, 2, true);
    drawWashiTape(ctx, frameX + 115, frameY, 130, 28, -7, GENZ.lavender);
    drawWashiTape(ctx, frameX + frameW - 115, frameY, 130, 28, 6, GENZ.mint);

    const imgX = 136;
    const imgY = 434;
    const imgW = 956;
    const imgH = 602;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(imgX, imgY, imgW, imgH, 14);
    ctx.clip();
    const featuredPhotoImg = galleryImages?.[0];
    if (featuredPhotoImg && featuredPhotoImg.complete && featuredPhotoImg.naturalWidth > 0) {
      const iw = featuredPhotoImg.naturalWidth;
      const ih = featuredPhotoImg.naturalHeight;
      const scale = Math.max(imgW / iw, imgH / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.drawImage(featuredPhotoImg, imgX + (imgW - dw) / 2, imgY + (imgH - dh) / 2, dw, dh);
    } else {
      const fb = ctx.createLinearGradient(imgX, imgY, imgX + imgW, imgY + imgH);
      fb.addColorStop(0, '#f9e2c4');
      fb.addColorStop(0.55, '#e5b887');
      fb.addColorStop(1, '#3c2f2f');
      ctx.fillStyle = fb;
      ctx.fillRect(imgX, imgY, imgW, imgH);
    }
    ctx.restore();

    const featured =
      PHOTO_STORY_DATA.photos.find((p) => p.id === PHOTO_STORY_DATA.featuredPhotoId) ||
      PHOTO_STORY_DATA.photos[0];

    ctx.fillStyle = GENZ.ink;
    ctx.font = `700 26px ${GENZ.fontHead}`;
    ctx.fillText(PHOTO_STORY_DATA.featuredCoverTitle || featured.title, imgX + 6, frameY + frameH - 32);

    drawPillBadge(
      ctx,
      imgX + imgW - 242,
      frameY + frameH - 56,
      'EXPLORE COLLECTION ↗',
      GENZ.lavenderSoft,
      '#5B3CC4',
      GENZ.lavenderBorder
    );

    drawFlowerSticker(ctx, leftPad + 44, 1270, 20, GENZ.pink, GENZ.cream);
    drawSmileySticker(ctx, canvas.width - rightPad - 44, 1270, 20, GENZ.cream, GENZ.ink);
    drawRoundRect(ctx, leftPad + 86, 1208, contentW - 172, 114, 18, GENZ.creamSoft, 'rgba(212, 175, 99, 0.35)', 1.5, false);
    ctx.fillStyle = GENZ.ink;
    ctx.font = `italic 500 22px ${GENZ.fontBody}`;
    ctx.textAlign = 'center';
    drawWrappedText(ctx, `“${PHOTO_STORY_DATA.quote}”`, leftPad + contentW / 2, 1256, contentW - 220, 32, 2);
    ctx.textAlign = 'left';
  }

  // Minimal editorial footer page number
  ctx.fillStyle = GENZ.muted;
  ctx.font = `600 18px ${GENZ.fontMono}`;
  ctx.textAlign = 'center';
  ctx.fillText(`—  ${String(pageNumber).padStart(2, '0')} / 12  —`, canvas.width / 2, canvas.height - 76);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
