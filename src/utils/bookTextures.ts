import * as THREE from 'three';
import { PassportData } from '../data/passportSchema';
import { PHOTO_STORY_DATA } from '../data/photoStoryData';

export const FEATURED_PHOTO_UV = {
  uMin: 136 / 1200,
  uMax: 1092 / 1200,
  vMin: 1 - 1036 / 1600,
  vMax: 1 - 434 / 1600,
};

export interface MainBookAssets {
  logo?: HTMLImageElement | null;
  ceo?: HTMLImageElement | null;
  mit?: HTMLImageElement | null;
  team?: HTMLImageElement | null;
  anniversary?: HTMLImageElement | null;
  gir?: HTMLImageElement | null;
  meetup?: HTMLImageElement | null;
  treeNation?: HTMLImageElement | null;
  shopifyApp?: HTMLImageElement | null;
  magentoDev?: HTMLImageElement | null;
  ecommerceCode?: HTMLImageElement | null;
  ecommerceAnalytics?: HTMLImageElement | null;
  shopifyStore?: HTMLImageElement | null;
}

const MT = {
  orange: '#F76B26',
  orangeDark: '#D95314',
  orangeSoft: 'rgba(247, 107, 38, 0.10)',
  orangeBorder: 'rgba(247, 107, 38, 0.38)',
  black: '#121214',
  ink: '#18181B',
  slate: '#4B4B56',
  muted: '#6B6B78',
  paperTop: '#FFFFFF',
  paperBottom: '#F5F6F8',
  cardBg: '#FFFFFF',
  cardGrey: '#F4F5F7',
  border: 'rgba(24, 24, 27, 0.11)',
  fontHead: '"Space Grotesk", "Plus Jakarta Sans", Inter, sans-serif',
  fontBody: '"DM Sans", Inter, sans-serif',
  fontLabel: '"Plus Jakarta Sans", "Space Grotesk", Inter, sans-serif',
  fontMono: '"JetBrains Mono", monospace',
};

function drawMeetanshiTriangle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color = MT.orange,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - size * 0.58);
  ctx.lineTo(cx + size * 0.56, cy + size * 0.42);
  ctx.lineTo(cx - size * 0.56, cy + size * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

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

function drawImageContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  x: number,
  y: number,
  w: number,
  h: number
) {
  if (!img || !img.complete || img.naturalWidth === 0) return false;
  const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  return true;
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  r = 12,
  fallbackBg = '#F4F5F7'
) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.clip();
  ctx.fillStyle = fallbackBg;
  ctx.fillRect(x, y, w, h);
  if (img && img.complete && img.naturalWidth > 0) {
    // Preserve full natural aspect ratio without cropping faces or text
    const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }
  ctx.restore();
}

export function createFrontCoverTexture(
  data: PassportData,
  _assets?: MainBookAssets
): THREE.CanvasTexture {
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
  ctx.fillText('DEMO', cx, 650);
  ctx.fillText('EDITION', cx, 732);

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
  tex.anisotropy = 4;
  return tex;
}

export function createBackCoverTexture(
  data: PassportData,
  _assets?: MainBookAssets
): THREE.CanvasTexture {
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
  tex.anisotropy = 4;
  return tex;
}

export function createSpineTexture(year: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 1360;
  const ctx = canvas.getContext('2d')!;
  drawBookclothBase(ctx, canvas.width, canvas.height);

  ctx.fillStyle = MT.orange;
  ctx.fillRect(16, 140, canvas.width - 32, 6);
  ctx.fillRect(16, 1214, canvas.width - 32, 6);

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 30px ${MT.fontHead}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`MEETANSHI YEARBOOK  ·  ${year}`, 0, 0);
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

  ctx.fillStyle = '#EBECEE';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let x = 0; x < canvas.width; x += 3) {
    ctx.fillStyle = x % 6 === 0 ? 'rgba(24, 24, 27, 0.14)' : 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(x, 0, 1, canvas.height);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const PAGE_TITLES: Record<number, { chapter: string; title: string }> = {
  1: { chapter: 'CHAPTER 02', title: 'ABOUT MEETANSHI' },
  2: { chapter: 'CHAPTER 03', title: 'OUR JOURNEY' },
  3: { chapter: 'CHAPTER 04', title: 'OUR VISION' },
  4: { chapter: 'CHAPTER 04', title: 'OUR MISSION' },
  5: { chapter: 'CHAPTER 05', title: 'OUR ACHIEVEMENTS' },
  6: { chapter: 'CHAPTER 06', title: 'OUR EXPERTISE' },
  7: { chapter: 'CHAPTER 07', title: 'PRODUCTS & INNOVATION' },
  8: { chapter: 'CHAPTER 08', title: 'LEADERSHIP & TEAM' },
  9: { chapter: 'CHAPTER 09', title: 'WORK CULTURE' },
  10: { chapter: 'CHAPTER 10', title: 'CUSTOMERS & REVIEWS' },
  11: { chapter: 'CHAPTER 11', title: 'SUSTAINABILITY' },
  12: { chapter: 'CHAPTER 12', title: 'MY INTERNSHIP JOURNEY' },
  13: { chapter: 'MEETANSHI HQ', title: 'LIFE AT MEETANSHI' },
  14: { chapter: 'COMPANY MOMENTS', title: 'BEYOND THE CODE' },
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
  lineWidth = 1.5,
  shadow = false
) {
  ctx.save();
  if (shadow) {
    ctx.beginPath();
    ctx.roundRect(x, y + 3, w, h, r);
    ctx.fillStyle = 'rgba(18, 18, 20, 0.06)';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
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
  ctx.font = `700 16px ${MT.fontLabel}`;
  const tw = ctx.measureText(text).width;
  const w = tw + 28;
  drawRoundRect(ctx, x, y, w, 34, 999, bg, border, 1.5);
  ctx.fillStyle = fg;
  ctx.fillText(text, x + 14, y + 23);
  ctx.restore();
  return w;
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4
): number {
  const words = text.split(/\s+/).filter(Boolean);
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

function drawServiceIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, index: number) {
  ctx.save();
  ctx.strokeStyle = MT.orange;
  ctx.fillStyle = MT.orange;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const kind = index % 6;
  if (kind === 0) {
    // Code brackets
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy - 8);
    ctx.lineTo(cx - 12, cy);
    ctx.lineTo(cx - 5, cy + 8);
    ctx.moveTo(cx + 5, cy - 8);
    ctx.lineTo(cx + 12, cy);
    ctx.lineTo(cx + 5, cy + 8);
    ctx.stroke();
  } else if (kind === 1) {
    // Geometric triangle
    drawMeetanshiTriangle(ctx, cx, cy + 1, 20, MT.orange);
  } else if (kind === 2) {
    // Lightning bolt (Hyvä / Speed)
    ctx.beginPath();
    ctx.moveTo(cx + 2, cy - 11);
    ctx.lineTo(cx - 6, cy + 1);
    ctx.lineTo(cx + 1, cy + 1);
    ctx.lineTo(cx - 2, cy + 11);
    ctx.lineTo(cx + 7, cy - 1);
    ctx.lineTo(cx, cy - 1);
    ctx.closePath();
    ctx.stroke();
  } else if (kind === 3) {
    // Transfer / Migration arrows
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 4);
    ctx.lineTo(cx + 9, cy - 4);
    ctx.lineTo(cx + 4, cy - 9);
    ctx.moveTo(cx + 10, cy + 4);
    ctx.lineTo(cx - 9, cy + 4);
    ctx.lineTo(cx - 4, cy + 9);
    ctx.stroke();
  } else if (kind === 4) {
    // Shield (Security & Support)
    ctx.beginPath();
    ctx.moveTo(cx, cy - 11);
    ctx.lineTo(cx + 9, cy - 7);
    ctx.lineTo(cx + 9, cy + 1);
    ctx.quadraticCurveTo(cx + 9, cy + 9, cx, cy + 12);
    ctx.quadraticCurveTo(cx - 9, cy + 9, cx - 9, cy + 1);
    ctx.lineTo(cx - 9, cy - 7);
    ctx.closePath();
    ctx.stroke();
  } else {
    // Growth chart bars
    ctx.fillRect(cx - 9, cy + 2, 4, 8);
    ctx.fillRect(cx - 2, cy - 4, 4, 14);
    ctx.fillRect(cx + 5, cy - 10, 4, 20);
  }
  ctx.restore();
}

const PAGE5_METRICS = [
  { target: 200, suffix: '+', label: 'Magento Extensions', sub: 'Built to extend stores cleanly without core file edits', dark: true },
  { target: 10, suffix: '+', label: 'Shopify Apps', sub: 'Ready-to-use apps simplifying merchant workflows', dark: false },
  { target: 18000, suffix: '+', label: 'Happy Customers', sub: 'Global brands & merchants served since 2017', dark: false },
  { target: 300, suffix: '+', label: 'Migrations Performed', sub: 'Zero-data-loss Magento & cross-platform migrations', dark: true },
  { target: 3000, suffix: '+', label: 'Customizations Delivered', sub: 'Tailored modules, integrations & store enhancements', dark: false },
];

export function updatePage5StatsTexture(tex: THREE.CanvasTexture | undefined, statsAnimProgress: number) {
  if (!tex || !(tex.image instanceof HTMLCanvasElement)) return;
  const ctx = tex.image.getContext('2d');
  if (!ctx) return;
  const easeOut = 1 - Math.pow(1 - Math.max(0, Math.min(1, statsAnimProgress)), 3);
  const leftPad = 74;
  const baseY = 348;

  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = `700 66px ${MT.fontHead}`;
  PAGE5_METRICS.forEach((m, idx) => {
    const my = baseY + idx * 194;
    const val = Math.round(m.target * easeOut).toLocaleString();
    ctx.fillStyle = m.dark ? MT.black : MT.cardBg;
    ctx.fillRect(leftPad + 28, my + 24, 325, 74);
    ctx.fillStyle = MT.orange;
    ctx.fillText(`${val}${m.suffix}`, leftPad + 36, my + 86);
  });
  ctx.restore();
  tex.needsUpdate = true;
}

let cachedDotPattern: CanvasPattern | null = null;
function drawDotGrid(ctx: CanvasRenderingContext2D, w: number, h: number) {
  if (!cachedDotPattern && typeof document !== 'undefined') {
    const patCanvas = document.createElement('canvas');
    patCanvas.width = 30;
    patCanvas.height = 30;
    const pCtx = patCanvas.getContext('2d');
    if (pCtx) {
      pCtx.fillStyle = 'rgba(24, 24, 27, 0.04)';
      pCtx.fillRect(18, 18, 1.8, 1.8);
      cachedDotPattern = ctx.createPattern(patCanvas, 'repeat');
    }
  }
  if (cachedDotPattern) {
    ctx.save();
    ctx.fillStyle = cachedDotPattern;
    ctx.fillRect(48, 48, w - 84, h - 84);
    ctx.restore();
  }
}

export function createPageTexture(
  pageNumber: number,
  data: PassportData,
  assets?: MainBookAssets,
  statsAnimProgress = 1
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1600;
  const ctx = canvas.getContext('2d')!;

  // Clean off-white editorial paper
  const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  bg.addColorStop(0, MT.paperTop);
  bg.addColorStop(1, MT.paperBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle architectural grid dots (cached pattern)
  drawDotGrid(ctx, canvas.width, canvas.height);

  // Spiral punch holes aligned with 3D rings
  const isLeft = pageNumber % 2 === 1;
  const punchX = isLeft ? canvas.width - 43 : 43;
  const startPunchY = 99;
  const endPunchY = canvas.height - 99;
  for (let i = 0; i < 16; i++) {
    const py = startPunchY + i * ((endPunchY - startPunchY) / 15);
    ctx.fillStyle = '#121214';
    ctx.beginPath();
    ctx.arc(punchX, py, 9.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle inner gutter shadow
  const gutter = isLeft
    ? ctx.createLinearGradient(canvas.width - 84, 0, canvas.width, 0)
    : ctx.createLinearGradient(0, 0, 84, 0);
  if (isLeft) {
    gutter.addColorStop(0, 'rgba(18,18,20,0)');
    gutter.addColorStop(1, 'rgba(18,18,20,0.16)');
    ctx.fillStyle = gutter;
    ctx.fillRect(canvas.width - 84, 0, 84, canvas.height);
  } else {
    gutter.addColorStop(0, 'rgba(18,18,20,0.16)');
    gutter.addColorStop(1, 'rgba(18,18,20,0)');
    ctx.fillStyle = gutter;
    ctx.fillRect(0, 0, 84, canvas.height);
  }

  const leftPad = isLeft ? 74 : 102;
  const rightPad = isLeft ? 102 : 74;
  const contentW = canvas.width - leftPad - rightPad;

  // Editorial page border
  ctx.strokeStyle = 'rgba(24, 24, 27, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 44, canvas.width - 96, canvas.height - 88);

  const meta = PAGE_TITLES[pageNumber] || { chapter: 'MEETANSHI', title: 'YEARBOOK' };

  // Chapter Pill + Brand Tag
  drawPillBadge(ctx, leftPad, 74, meta.chapter, MT.orangeSoft, MT.orangeDark, MT.orangeBorder);
  ctx.textAlign = 'right';
  ctx.fillStyle = MT.muted;
  ctx.font = `700 17px ${MT.fontMono}`;
  ctx.fillText(`MEETANSHI · ${data.year}`, canvas.width - rightPad, 96);

  // Page Heading
  ctx.textAlign = 'left';
  ctx.fillStyle = MT.black;
  ctx.font = `700 54px ${MT.fontHead}`;
  ctx.fillText(meta.title, leftPad, 180);

  // Orange geometric accent line
  drawMeetanshiTriangle(ctx, leftPad + 12, 208, 18, MT.orange);
  ctx.fillStyle = MT.orange;
  ctx.fillRect(leftPad + 30, 205, 96, 4);
  ctx.fillStyle = 'rgba(24, 24, 27, 0.1)';
  ctx.fillRect(leftPad + 132, 206, contentW - 132, 2);

  let y = 256;

  if (pageNumber === 1) {
    // CHAPTER 2 – ABOUT MEETANSHI
    drawRoundRect(ctx, leftPad, y, contentW, 250, 20, MT.black, undefined, 0, true);
    drawMeetanshiTriangle(ctx, leftPad + contentW - 90, y + 125, 160, 'rgba(247, 107, 38, 0.15)');
    drawRoundRect(ctx, leftPad + 28, y + 28, 168, 72, 14, '#FFFFFF', MT.orangeBorder, 1.5);
    drawImageContain(ctx, assets?.logo, leftPad + 42, y + 38, 140, 52);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 32px ${MT.fontHead}`;
    ctx.fillText('Meetanshi Technologies', leftPad + 220, y + 62);
    ctx.fillStyle = MT.orange;
    ctx.font = `600 18px ${MT.fontMono}`;
    ctx.fillText('FOUNDED 2017 · BHAVNAGAR, GUJARAT, INDIA', leftPad + 220, y + 96);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.font = `400 22px ${MT.fontBody}`;
    drawWrappedText(
      ctx,
      'A team of enthusiastic eCommerce specialists driven to build, customize, migrate, secure, optimize, and grow online stores worldwide.',
      leftPad + 28,
      y + 150,
      contentW - 56,
      32,
      3
    );
    y += 280;

    // 4 Core Platforms
    ctx.fillStyle = MT.muted;
    ctx.font = `700 17px ${MT.fontLabel}`;
    ctx.fillText('PLATFORMS WE POWER', leftPad, y + 14);
    y += 32;

    const platforms = [
      { name: 'Magento 2', desc: '200+ upgrade-safe extensions & custom modules.' },
      { name: 'Adobe Commerce', desc: 'Enterprise B2B & B2C commerce engineering.' },
      { name: 'Hyvä Themes', desc: 'Ultra-fast storefronts & Core Web Vitals.' },
      { name: 'Shopify', desc: '10+ public apps, Shopify Plus & custom stores.' },
    ];
    const pw = (contentW - 22) / 2;
    platforms.forEach((p, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const px = leftPad + col * (pw + 22);
      const py = y + row * 150;
      drawRoundRect(ctx, px, py, pw, 130, 16, MT.cardBg, MT.border, 1.5, true);
      ctx.fillStyle = MT.orange;
      ctx.fillRect(px + 20, py + 22, 6, 30);
      ctx.fillStyle = MT.ink;
      ctx.font = `700 26px ${MT.fontHead}`;
      ctx.fillText(p.name, px + 38, py + 46);
      ctx.fillStyle = MT.slate;
      ctx.font = `400 19px ${MT.fontBody}`;
      drawWrappedText(ctx, p.desc, px + 22, py + 82, pw - 44, 26, 2);
    });
    y += 324;

    // End-to-End Lifecycle Strip
    drawRoundRect(ctx, leftPad, y, contentW, 240, 18, MT.cardGrey, MT.border, 1.5);
    ctx.fillStyle = MT.ink;
    ctx.font = `700 24px ${MT.fontHead}`;
    ctx.fillText('HOW WE HELP MERCHANTS SUCCEED', leftPad + 26, y + 46);

    const pillars = ['BUILD', 'CUSTOMIZE', 'MIGRATE', 'SECURE', 'OPTIMIZE', 'GROW'];
    const bw = (contentW - 52 - 32) / 3;
    pillars.forEach((label, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const bx = leftPad + 26 + col * (bw + 16);
      const by = y + 74 + row * 68;
      drawRoundRect(ctx, bx, by, bw, 50, 12, '#FFFFFF', MT.orangeBorder, 1.5);
      drawMeetanshiTriangle(ctx, bx + 22, by + 25, 13, MT.orange);
      ctx.fillStyle = MT.ink;
      ctx.font = `700 18px ${MT.fontMono}`;
      ctx.fillText(label, bx + 40, by + 31);
    });

    // Bottom quote
    y += 270;
    ctx.fillStyle = MT.slate;
    ctx.font = `italic 500 23px ${MT.fontBody}`;
    drawWrappedText(
      ctx,
      '“Focused on exceeding eCommerce excellence—delivering clean code, security, and happy shopping experiences.”',
      leftPad,
      y + 20,
      contentW,
      34,
      2
    );
  } else if (pageNumber === 2) {
    // CHAPTER 3 – OUR JOURNEY (Timeline 2017–2026)
    ctx.fillStyle = MT.slate;
    ctx.font = `400 23px ${MT.fontBody}`;
    drawWrappedText(
      ctx,
      'Official milestones from Meetanshi’s growth since 2017 — expanding extensions, apps, certifications, and community impact.',
      leftPad,
      y,
      contentW,
      32,
      2
    );
    y += 88;

    const milestones = [
      { year: '2017', title: 'Meetanshi Is Official', desc: 'Founded Nov 1, 2017 in Bhavnagar; launched Magento 2 Matrix Rates.' },
      { year: '2018', title: '1st Meetanshiversary & Sponsor', desc: 'Team grew to 10 with 91 extensions; sponsored Meet Magento India.' },
      { year: '2019', title: 'Welcome MIT & Global Recognition', desc: 'Introduced MIT mascot; Top 5 Alexa Magento extension vendor.' },
      { year: '2020', title: 'Top 50 Contributors & Expansion', desc: 'Opened Ahmedabad branch; recognized among Top 50 Magento contributors.' },
      { year: '2021', title: 'New Brand Identity', desc: 'Unveiled new logo & identity on 4th Meetanshiversary; 200+ 5★ reviews.' },
      { year: '2022', title: 'New HQ & Tree-Nation Partner', desc: 'Relocated to a bigger workspace; partnered with Tree-Nation for CO2 offset.' },
      { year: '2024', title: 'Meet Magento India & 7th Year', desc: 'Attended #MM24IN & celebrated 7 years of eCommerce excellence.' },
      { year: '2026', title: '9th Meetanshiversary & Sasan Gir', desc: '200+ Magento extensions, 10+ Shopify apps & 18,000+ happy customers.' },
    ];

    const lineX = leftPad + 98;
    ctx.strokeStyle = MT.orangeBorder;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lineX, y + 20);
    ctx.lineTo(lineX, y + milestones.length * 130 - 30);
    ctx.stroke();

    milestones.forEach((m, idx) => {
      const my = y + idx * 130;
      drawPillBadge(ctx, leftPad, my + 8, m.year, MT.black, '#FFFFFF');
      ctx.fillStyle = MT.orange;
      ctx.beginPath();
      ctx.arc(lineX, my + 25, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.stroke();

      drawRoundRect(ctx, lineX + 26, my - 4, contentW - 124, 108, 14, MT.cardBg, MT.border, 1.5, true);
      ctx.fillStyle = MT.ink;
      ctx.font = `700 23px ${MT.fontHead}`;
      ctx.fillText(m.title, lineX + 46, my + 32);
      ctx.fillStyle = MT.slate;
      ctx.font = `400 19px ${MT.fontBody}`;
      drawWrappedText(ctx, m.desc, lineX + 46, my + 64, contentW - 166, 26, 2);
    });
  } else if (pageNumber === 3) {
    // CHAPTER 4 – VISION (Left Page of Two-Page Spread)
    drawRoundRect(ctx, leftPad, y, contentW, 560, 24, MT.black, undefined, 0, true);
    drawMeetanshiTriangle(ctx, leftPad + contentW / 2, y + 250, 320, 'rgba(247, 107, 38, 0.14)');
    drawMeetanshiTriangle(ctx, leftPad + 54, y + 54, 28, MT.orange);

    ctx.fillStyle = MT.orange;
    ctx.font = `700 18px ${MT.fontMono}`;
    ctx.fillText('OUR VISION', leftPad + 84, y + 61);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 62px ${MT.fontHead}`;
    drawWrappedText(
      ctx,
      'To Bring Every eCommerce Dreams to Life.',
      leftPad + 44,
      y + 185,
      contentW - 88,
      78,
      4
    );

    ctx.fillStyle = MT.orange;
    ctx.fillRect(leftPad + 44, y + 485, 110, 5);
    y += 600;

    drawRoundRect(ctx, leftPad, y, contentW, 430, 20, MT.cardBg, MT.border, 1.5, true);
    ctx.fillStyle = MT.ink;
    ctx.font = `700 28px ${MT.fontHead}`;
    ctx.fillText('Empowering Online Businesses Worldwide', leftPad + 34, y + 58);

    ctx.fillStyle = MT.slate;
    ctx.font = `400 23px ${MT.fontBody}`;
    const nextY = drawWrappedText(
      ctx,
      'We aim to be the top choice for anyone considering bringing their business online. As we work on your dream and build a successful and sustainable online store, we put in high-end efforts so you feel confident at every step of your eCommerce journey.',
      leftPad + 34,
      y + 110,
      contentW - 68,
      36,
      5
    );

    drawPillBadge(ctx, leftPad + 34, nextY + 34, 'SUSTAINABLE GROWTH', MT.orangeSoft, MT.orangeDark, MT.orangeBorder);
    drawPillBadge(ctx, leftPad + 290, nextY + 34, 'MERCHANT FIRST', MT.cardGrey, MT.ink, MT.border);
  } else if (pageNumber === 4) {
    // CHAPTER 4 – MISSION (Right Page of Two-Page Spread)
    drawRoundRect(ctx, leftPad, y, contentW, 560, 24, MT.orange, undefined, 0, true);
    drawMeetanshiTriangle(ctx, leftPad + contentW - 140, y + 420, 280, 'rgba(255, 255, 255, 0.14)');

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 18px ${MT.fontMono}`;
    ctx.fillText('OUR MISSION', leftPad + 44, y + 61);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 66px ${MT.fontHead}`;
    drawWrappedText(
      ctx,
      'Exceeding eCommerce Excellence.',
      leftPad + 44,
      y + 195,
      contentW - 88,
      82,
      3
    );

    ctx.fillStyle = '#121214';
    ctx.fillRect(leftPad + 44, y + 485, 110, 5);
    y += 600;

    drawRoundRect(ctx, leftPad, y, contentW, 430, 20, MT.cardGrey, MT.border, 1.5);
    ctx.fillStyle = MT.ink;
    ctx.font = `700 28px ${MT.fontHead}`;
    ctx.fillText('Craft, Security & Customer Delight', leftPad + 34, y + 58);

    ctx.fillStyle = MT.slate;
    ctx.font = `400 23px ${MT.fontBody}`;
    const nextY = drawWrappedText(
      ctx,
      'Exceeding eCommerce excellence is our primary goal. We put our honest efforts and sharpest minds in place to deliver high-quality, security-first solutions—ensuring merchants have a smooth store and shoppers enjoy a seamless experience.',
      leftPad + 34,
      y + 110,
      contentW - 68,
      36,
      5
    );

    ctx.fillStyle = MT.ink;
    ctx.font = `600 20px ${MT.fontHead}`;
    ctx.fillText('— Sanjay Jethva, CEO & Co-founder', leftPad + 34, nextY + 52);
  } else if (pageNumber === 5) {
    // CHAPTER 5 – OUR ACHIEVEMENTS (Animated numbers!)
    const easeOut = 1 - Math.pow(1 - Math.max(0, Math.min(1, statsAnimProgress)), 3);
    ctx.fillStyle = MT.slate;
    ctx.font = `400 23px ${MT.fontBody}`;
    drawWrappedText(
      ctx,
      'Official milestones published on meetanshi.com/about — built through years of engineering and merchant trust.',
      leftPad,
      y,
      contentW,
      32,
      2
    );
    y += 92;

    const metrics = PAGE5_METRICS;

    metrics.forEach((m, idx) => {
      const my = y + idx * 194;
      const val = Math.round(m.target * easeOut).toLocaleString();
      drawRoundRect(
        ctx,
        leftPad,
        my,
        contentW,
        166,
        18,
        m.dark ? MT.black : MT.cardBg,
        m.dark ? undefined : MT.border,
        1.5,
        true
      );
      if (m.dark) {
        drawMeetanshiTriangle(ctx, leftPad + contentW - 58, my + 83, 72, 'rgba(247, 107, 38, 0.2)');
      } else {
        ctx.fillStyle = MT.orange;
        ctx.fillRect(leftPad, my + 24, 6, 118);
      }

      ctx.fillStyle = MT.orange;
      ctx.font = `700 66px ${MT.fontHead}`;
      ctx.fillText(`${val}${m.suffix}`, leftPad + 36, my + 86);

      ctx.fillStyle = m.dark ? '#FFFFFF' : MT.ink;
      ctx.font = `700 28px ${MT.fontHead}`;
      ctx.fillText(m.label, leftPad + 36, my + 128);

      ctx.fillStyle = m.dark ? 'rgba(255,255,255,0.72)' : MT.slate;
      ctx.font = `400 18px ${MT.fontBody}`;
      ctx.fillText(m.sub, leftPad + 360, my + 84);
    });
  } else if (pageNumber === 6) {
    // CHAPTER 6 – OUR EXPERTISE (9 distinct sections)
    const services = [
      { title: 'Magento 2 Development', desc: 'Scalable modules & full-stack store engineering.' },
      { title: 'Adobe Commerce', desc: 'Enterprise B2B, B2C & cloud commerce architecture.' },
      { title: 'Hyvä Development', desc: 'Ultra-fast frontend & top Core Web Vitals.' },
      { title: 'Shopify Development', desc: 'Custom themes, Shopify Plus & public apps.' },
      { title: 'Store Migration', desc: 'Zero-data-loss M1 to M2 & platform transfers.' },
      { title: 'Custom Development', desc: 'Bespoke checkout, pricing & workflow logic.' },
      { title: 'Integrations', desc: 'ERP, CRM, payment gateways & analytics.' },
      { title: 'SEO & Digital Marketing', desc: 'Technical SEO, CRO & organic growth.' },
      { title: 'Support & Maintenance', desc: 'Security patches, upgrades & 4.9★ care.' },
    ];

    const cols = 3;
    const gap = 18;
    const cw = (contentW - gap * (cols - 1)) / cols;
    const ch = 310;

    services.forEach((srv, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const sx = leftPad + col * (cw + gap);
      const sy = y + row * (ch + 24);

      drawRoundRect(ctx, sx, sy, cw, ch, 18, MT.cardBg, MT.border, 1.5, true);
      drawRoundRect(ctx, sx + 22, sy + 24, 52, 52, 14, MT.orangeSoft, MT.orangeBorder, 1.5);
      drawServiceIcon(ctx, sx + 48, sy + 50, idx);

      ctx.fillStyle = MT.muted;
      ctx.font = `700 15px ${MT.fontMono}`;
      ctx.fillText(`0${idx + 1}`, sx + cw - 44, sy + 46);

      ctx.fillStyle = MT.ink;
      ctx.font = `700 23px ${MT.fontHead}`;
      drawWrappedText(ctx, srv.title, sx + 22, sy + 114, cw - 44, 30, 2);

      ctx.fillStyle = MT.slate;
      ctx.font = `400 18px ${MT.fontBody}`;
      drawWrappedText(ctx, srv.desc, sx + 22, sy + 190, cw - 44, 26, 4);
    });
  } else if (pageNumber === 7) {
    // CHAPTER 7 – PRODUCTS & INNOVATION
    drawPillBadge(ctx, leftPad, y, 'MAGENTO 2 EXTENSIONS', MT.orange, '#FFFFFF');
    y += 52;

    const magentoProducts = [
      { name: 'Google Analytics 4 Integration', desc: 'Enhanced eCommerce & GTM conversion tracking.' },
      { name: 'Consent Mode v2', desc: 'GDPR-compliant Google consent & privacy signals.' },
      { name: 'AI Content Generator', desc: 'AI-powered product descriptions & SEO metadata.' },
      { name: 'Facebook Shop Integration', desc: 'Automated catalog sync for Meta Commerce.' },
      { name: 'Image Cleaner', desc: 'Remove unused product & category media safely.' },
      { name: 'SMS Notifications', desc: 'Automated order, shipping & OTP SMS alerts.' },
    ];

    const mw = (contentW - 20) / 2;
    magentoProducts.forEach((prod, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const px = leftPad + col * (mw + 20);
      const py = y + row * 144;
      drawRoundRect(ctx, px, py, mw, 126, 15, MT.cardBg, MT.border, 1.5, true);
      ctx.fillStyle = MT.orange;
      ctx.fillRect(px + 18, py + 22, 5, 28);
      ctx.fillStyle = MT.ink;
      ctx.font = `700 21px ${MT.fontHead}`;
      ctx.fillText(prod.name, px + 34, py + 44);
      ctx.fillStyle = MT.slate;
      ctx.font = `400 18px ${MT.fontBody}`;
      drawWrappedText(ctx, prod.desc, px + 20, py + 76, mw - 40, 24, 2);
    });

    y += 456;
    drawPillBadge(ctx, leftPad, y, 'SHOPIFY APPS', MT.black, '#FFFFFF');
    y += 52;

    const shopifyApps = [
      { name: 'WhatsApp Chat', desc: 'Direct customer chat widget for Shopify stores.' },
      { name: 'PDF Catalog', desc: 'Generate printable, shareable collection PDFs.' },
      { name: 'Recent Sales Popup', desc: 'Real-time social proof purchase alerts.' },
      { name: 'Countdown Timer Bar', desc: 'Urgency timers for flash sales & offers.' },
      { name: 'Collections Import Export', desc: 'Bulk CSV import/export for Shopify collections.' },
    ];

    shopifyApps.forEach((app, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const px = leftPad + col * (mw + 20);
      const py = y + row * 144;
      const cardW = idx === 4 ? contentW : mw;
      drawRoundRect(ctx, px, py, cardW, 126, 15, MT.cardGrey, MT.border, 1.5);
      ctx.fillStyle = MT.black;
      ctx.fillRect(px + 18, py + 22, 5, 28);
      ctx.fillStyle = MT.ink;
      ctx.font = `700 21px ${MT.fontHead}`;
      ctx.fillText(app.name, px + 34, py + 44);
      ctx.fillStyle = MT.slate;
      ctx.font = `400 18px ${MT.fontBody}`;
      drawWrappedText(ctx, app.desc, px + 20, py + 76, cardW - 40, 24, 2);
    });
  } else if (pageNumber === 8) {
    // CHAPTER 8 – LEADERSHIP & TEAM MEETANSHI
    const fw = (contentW - 22) / 2;
    // Founder 1: Sanjay Jethva (with official CEO photo)
    drawRoundRect(ctx, leftPad, y, fw, 320, 18, MT.black, undefined, 0, true);
    drawImageCover(ctx, assets?.ceo, leftPad + 20, y + 20, 130, 150, 14, '#27272A');
    ctx.fillStyle = MT.orange;
    ctx.font = `700 15px ${MT.fontMono}`;
    ctx.fillText('CEO & CO-FOUNDER', leftPad + 168, y + 52);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 28px ${MT.fontHead}`;
    ctx.fillText('Sanjay Jethva', leftPad + 168, y + 90);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = `400 18px ${MT.fontBody}`;
    drawWrappedText(
      ctx,
      'Certified Magento Developer & Top 50 Contributor leading technical architecture.',
      leftPad + 168,
      y + 124,
      fw - 188,
      25,
      3
    );
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.font = `italic 400 18px ${MT.fontBody}`;
    drawWrappedText(
      ctx,
      '“Security and clean engineering are at the heart of every store we build.”',
      leftPad + 22,
      y + 215,
      fw - 44,
      26,
      3
    );

    // Founder 2: Shivbhadrasinh Gohil
    const f2x = leftPad + fw + 22;
    drawRoundRect(ctx, f2x, y, fw, 320, 18, MT.cardBg, MT.border, 1.5, true);
    drawRoundRect(ctx, f2x + 22, y + 22, 82, 82, 16, MT.orangeSoft, MT.orangeBorder, 1.5);
    ctx.fillStyle = MT.orange;
    ctx.font = `700 30px ${MT.fontHead}`;
    ctx.fillText('SG', f2x + 40, y + 73);
    ctx.fillStyle = MT.orangeDark;
    ctx.font = `700 15px ${MT.fontMono}`;
    ctx.fillText('CMO & CO-FOUNDER', f2x + 122, y + 52);
    ctx.fillStyle = MT.ink;
    ctx.font = `700 26px ${MT.fontHead}`;
    drawWrappedText(ctx, 'Shivbhadrasinh Gohil', f2x + 122, y + 86, fw - 140, 32, 2);
    ctx.fillStyle = MT.slate;
    ctx.font = `400 18px ${MT.fontBody}`;
    drawWrappedText(
      ctx,
      'Digital strategist consulting online businesses since 2010, leading global growth, branding, and marketing.',
      f2x + 22,
      y + 150,
      fw - 44,
      27,
      4
    );

    y += 352;
    ctx.fillStyle = MT.muted;
    ctx.font = `700 17px ${MT.fontLabel}`;
    ctx.fillText('TEAM MEETANSHI (MIT CREW)', leftPad, y + 10);
    y += 28;

    const teamMembers = [
      { name: 'Jignesh Parmar', role: 'Magento Team Manager' },
      { name: 'Sagar Vasani', role: 'Support Manager' },
      { name: 'Chandresh Chauhan', role: 'Sr. Magento Developer' },
      { name: 'Amisha Gohel', role: 'QA Tester' },
      { name: 'Himanshu Vaghela', role: 'Sr. Multimedia Designer' },
      { name: 'Vishal Dave', role: 'Marketing Manager' },
    ];
    const tw = (contentW - 20) / 2;
    teamMembers.forEach((tm, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const tx = leftPad + col * (tw + 20);
      const ty = y + row * 94;
      drawRoundRect(ctx, tx, ty, tw, 78, 14, MT.cardGrey, MT.border, 1.5);
      drawMeetanshiTriangle(ctx, tx + 24, ty + 39, 14, MT.orange);
      ctx.fillStyle = MT.ink;
      ctx.font = `700 21px ${MT.fontHead}`;
      ctx.fillText(tm.name, tx + 44, ty + 35);
      ctx.fillStyle = MT.slate;
      ctx.font = `400 17px ${MT.fontBody}`;
      ctx.fillText(tm.role, tx + 44, ty + 60);
    });

    y += 302;
    drawImageCover(ctx, assets?.magentoDev, leftPad, y, contentW, 290, 18, '#F4F5F7');
  } else if (pageNumber === 9) {
    // CHAPTER 9 – WORK CULTURE
    ctx.fillStyle = MT.slate;
    ctx.font = `400 23px ${MT.fontBody}`;
    drawWrappedText(
      ctx,
      '“We are welcoming towards our employees and allow them to express themselves creatively, enjoy their work, and keep learning.”',
      leftPad,
      y,
      contentW,
      33,
      2
    );
    y += 88;

    const culturePillars = [
      'Team Collaboration',
      'Creative Thinking',
      'Continuous Learning',
      'Knowledge Sharing',
      'Celebrations',
      'Team Outings',
      'Professional Growth',
    ];
    let px = leftPad;
    let py = y;
    culturePillars.forEach((tag, idx) => {
      ctx.font = `700 16px ${MT.fontLabel}`;
      const estW = ctx.measureText(tag).width + 32;
      if (px + estW > leftPad + contentW) {
        px = leftPad;
        py += 46;
      }
      drawPillBadge(
        ctx,
        px,
        py,
        tag,
        idx % 2 === 0 ? MT.orangeSoft : MT.cardGrey,
        idx % 2 === 0 ? MT.orangeDark : MT.ink,
        idx % 2 === 0 ? MT.orangeBorder : MT.border
      );
      px += estW + 10;
    });
    y = py + 70;

    // Magento & Shopify engineering & commerce showcase
    drawImageCover(ctx, assets?.ecommerceAnalytics, leftPad, y, contentW, 380, 18, '#F4F5F7');
    drawPillBadge(ctx, leftPad + 18, y + 18, 'MAGENTO & SHOPIFY COLLABORATION', 'rgba(255,255,255,0.95)', MT.ink);

    const hw = (contentW - 20) / 2;
    drawImageCover(ctx, assets?.ecommerceCode, leftPad, y + 402, hw, 320, 18, '#F4F5F7');
    drawPillBadge(ctx, leftPad + 16, y + 418, 'EXTENSION ENGINEERING', 'rgba(255,255,255,0.95)', MT.orangeDark);

    drawImageCover(ctx, assets?.shopifyStore, leftPad + hw + 20, y + 402, hw, 320, 18, '#F4F5F7');
    drawPillBadge(ctx, leftPad + hw + 36, y + 418, 'SHOPIFY COMMERCE', 'rgba(255,255,255,0.95)', MT.ink);
  } else if (pageNumber === 10) {
    // CHAPTER 10 – OUR CUSTOMERS & TESTIMONIALS
    drawRoundRect(ctx, leftPad, y, contentW, 96, 16, MT.black, undefined, 0, true);
    ctx.fillStyle = MT.orange;
    ctx.font = `700 26px ${MT.fontHead}`;
    ctx.fillText('4.9 / 5.0  AVERAGE RATING', leftPad + 28, y + 44);
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = `500 18px ${MT.fontMono}`;
    ctx.fillText('CLUTCH 5.0★  ·  GOOGLE 4.9★  ·  GOODFIRMS 4.9★  ·  FACEBOOK 4.9★', leftPad + 28, y + 74);
    y += 126;

    const testimonials = [
      {
        name: 'John Foley',
        quote:
          'Meetanshi was so helpful with the migration of our Magento 1 site to Magento 2. They continually impressed me with their ability and willingness to resolve issues.',
      },
      {
        name: 'Rachael',
        quote:
          'Service was fantastic and super quick. Communication was outstanding and tasks were completed the 1st time without ongoing fuss. A pleasurable experience all round.',
      },
      {
        name: 'Vipal Panchal',
        quote:
          'Meetanshi increased the site’s speed, boosting site traffic. They managed the project well with effective communication and timely delivery.',
      },
      {
        name: 'Andy Huguenard',
        quote:
          'Friendly and professional world-class support. They addressed every single issue quickly and accurately from staging to production.',
      },
      {
        name: 'Venkatesh Jartarkar',
        quote:
          'Meetanshi is the best when it comes to Magento web development services. Extremely professional, reliable, and knowledgeable.',
      },
    ];

    testimonials.forEach((t, idx) => {
      const ty = y + idx * 194;
      drawRoundRect(ctx, leftPad, ty, contentW, 174, 16, MT.cardBg, MT.border, 1.5, true);
      ctx.fillStyle = MT.orange;
      ctx.font = `700 42px ${MT.fontHead}`;
      ctx.fillText('“', leftPad + 22, ty + 54);
      ctx.fillStyle = MT.slate;
      ctx.font = `400 19px ${MT.fontBody}`;
      drawWrappedText(ctx, t.quote, leftPad + 54, ty + 46, contentW - 84, 27, 3);
      ctx.fillStyle = MT.ink;
      ctx.font = `700 20px ${MT.fontHead}`;
      ctx.fillText(`— ${t.name}`, leftPad + 54, ty + 148);
    });
  } else if (pageNumber === 11) {
    // CHAPTER 11 – SUSTAINABILITY
    drawImageCover(ctx, assets?.treeNation, leftPad, y, contentW, 420, 20);
    drawPillBadge(ctx, leftPad + 22, y + 22, 'TREE-NATION PARTNER', 'rgba(255,255,255,0.96)', '#166534');
    y += 452;

    const sw = (contentW - 22) / 2;
    drawRoundRect(ctx, leftPad, y, sw, 200, 18, MT.black, undefined, 0, true);
    ctx.fillStyle = MT.orange;
    ctx.font = `700 64px ${MT.fontHead}`;
    ctx.fillText('100%', leftPad + 28, y + 88);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 24px ${MT.fontHead}`;
    ctx.fillText('Website CO2 Offset', leftPad + 28, y + 132);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = `400 18px ${MT.fontBody}`;
    ctx.fillText('Neutralized via tree planting.', leftPad + 28, y + 166);

    drawRoundRect(ctx, leftPad + sw + 22, y, sw, 200, 18, MT.cardBg, MT.orangeBorder, 2, true);
    ctx.fillStyle = MT.orange;
    ctx.font = `700 56px ${MT.fontHead}`;
    ctx.fillText('1 ORDER', leftPad + sw + 50, y + 86);
    ctx.fillStyle = MT.ink;
    ctx.font = `700 24px ${MT.fontHead}`;
    ctx.fillText('= 1 Tree Planted', leftPad + sw + 50, y + 132);
    ctx.fillStyle = MT.slate;
    ctx.font = `400 18px ${MT.fontBody}`;
    ctx.fillText('For every order on Meetanshi.', leftPad + sw + 50, y + 166);
    y += 232;

    drawRoundRect(ctx, leftPad, y, contentW, 290, 18, MT.cardGrey, MT.border, 1.5);
    ctx.fillStyle = MT.ink;
    ctx.font = `700 26px ${MT.fontHead}`;
    ctx.fillText('Our Commitment to a Greener Planet', leftPad + 30, y + 52);
    ctx.fillStyle = MT.slate;
    ctx.font = `400 22px ${MT.fontBody}`;
    drawWrappedText(
      ctx,
      'Meetanshi understands the importance of climate action. By partnering with Tree-Nation, we offset 100% of our website’s carbon emissions through verified tree planting and plant a tree for every order placed.',
      leftPad + 30,
      y + 102,
      contentW - 60,
      34,
      5
    );
  } else if (pageNumber === 12) {
    // CHAPTER 12 – MY INTERNSHIP JOURNEY (Editable!)
    const intern = data.internship;
    const hasName = intern?.internName?.trim();
    const hasRole = intern?.internshipRole?.trim();
    const hasDate = intern?.startDate?.trim();

    drawRoundRect(ctx, leftPad, y, contentW, 186, 18, MT.black, undefined, 0, true);
    ctx.fillStyle = MT.orange;
    ctx.font = `700 16px ${MT.fontMono}`;
    ctx.fillText('PERSONALIZED INTERNSHIP RECORD (EDITABLE)', leftPad + 28, y + 42);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 36px ${MT.fontHead}`;
    ctx.fillText(hasName || 'Your Name Here', leftPad + 28, y + 92);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = `500 21px ${MT.fontBody}`;
    ctx.fillText(
      `${hasRole || 'Internship Role'}  ·  Started: ${hasDate || 'Start Date'}`,
      leftPad + 28,
      y + 134
    );
    y += 212;

    const hw = (contentW - 20) / 2;
    const listBlocks = [
      { title: 'SKILLS LEARNED', items: intern?.skillsLearned, placeholder: 'Add skills learned in Edit Data' },
      { title: 'TECHNOLOGIES EXPLORED', items: intern?.technologiesExplored, placeholder: 'Add technologies explored' },
      { title: 'TASKS COMPLETED', items: intern?.tasksCompleted, placeholder: 'Add completed tasks' },
      { title: 'PROJECTS WORKED ON', items: intern?.projectsWorkedOn, placeholder: 'Add projects worked on' },
    ];

    listBlocks.forEach((blk, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = leftPad + col * (hw + 20);
      const by = y + row * 218;
      drawRoundRect(ctx, bx, by, hw, 198, 16, MT.cardBg, MT.border, 1.5, true);
      ctx.fillStyle = MT.orangeDark;
      ctx.font = `700 16px ${MT.fontMono}`;
      ctx.fillText(blk.title, bx + 22, by + 38);

      const items = blk.items?.filter((s) => s.trim().length > 0) || [];
      if (items.length === 0) {
        ctx.fillStyle = MT.muted;
        ctx.font = `italic 400 18px ${MT.fontBody}`;
        drawWrappedText(ctx, blk.placeholder, bx + 22, by + 82, hw - 44, 26, 3);
      } else {
        items.slice(0, 4).forEach((item, iidx) => {
          ctx.fillStyle = MT.ink;
          ctx.font = `500 19px ${MT.fontBody}`;
          drawWrappedText(ctx, `• ${item}`, bx + 22, by + 74 + iidx * 30, hw - 44, 24, 1);
        });
      }
    });

    y += 456;
    drawRoundRect(ctx, leftPad, y, contentW, 160, 16, MT.cardGrey, MT.border, 1.5);
    ctx.fillStyle = MT.orangeDark;
    ctx.font = `700 16px ${MT.fontMono}`;
    ctx.fillText('MEMORABLE MOMENTS', leftPad + 24, y + 38);
    ctx.fillStyle = intern?.memorableMoments?.trim() ? MT.ink : MT.muted;
    ctx.font = intern?.memorableMoments?.trim() ? `400 20px ${MT.fontBody}` : `italic 400 19px ${MT.fontBody}`;
    drawWrappedText(
      ctx,
      intern?.memorableMoments?.trim() || 'Share your favorite team moments or celebrations at Meetanshi...',
      leftPad + 24,
      y + 76,
      contentW - 48,
      28,
      3
    );

    y += 180;
    drawRoundRect(ctx, leftPad, y, contentW, 152, 16, MT.orangeSoft, MT.orangeBorder, 1.5);
    ctx.fillStyle = MT.orangeDark;
    ctx.font = `700 16px ${MT.fontMono}`;
    ctx.fillText('KEY TAKEAWAYS', leftPad + 24, y + 38);
    ctx.fillStyle = intern?.keyTakeaways?.trim() ? MT.ink : MT.muted;
    ctx.font = intern?.keyTakeaways?.trim() ? `400 20px ${MT.fontBody}` : `italic 400 19px ${MT.fontBody}`;
    drawWrappedText(
      ctx,
      intern?.keyTakeaways?.trim() || 'Summarize your biggest learnings from your Meetanshi journey...',
      leftPad + 24,
      y + 76,
      contentW - 48,
      28,
      2
    );
  } else if (pageNumber === 13) {
    // PAGE 13 – MEETANSHI HQ & MIT MASCOT
    drawRoundRect(ctx, leftPad, y, contentW, 430, 22, MT.cardGrey, MT.border, 1.5);
    drawImageContain(ctx, assets?.mit, leftPad + 40, y + 32, 320, 360);
    ctx.fillStyle = MT.orange;
    ctx.font = `700 18px ${MT.fontMono}`;
    ctx.fillText('MEET MIT · ECOMMERCE BUDDY', leftPad + 390, y + 90);
    ctx.fillStyle = MT.ink;
    ctx.font = `700 38px ${MT.fontHead}`;
    drawWrappedText(ctx, 'Built in Bhavnagar. Trusted Worldwide.', leftPad + 390, y + 148, contentW - 420, 48, 3);
    ctx.fillStyle = MT.slate;
    ctx.font = `400 21px ${MT.fontBody}`;
    drawWrappedText(
      ctx,
      '305-307, Victoria Prime, Near Water Tank, Kaliyabid, Bhavnagar, Gujarat, India - 364002',
      leftPad + 390,
      y + 275,
      contentW - 420,
      30,
      3
    );
    y += 470;

    drawRoundRect(ctx, leftPad, y, contentW, 290, 20, MT.black, undefined, 0, true);
    drawMeetanshiTriangle(ctx, leftPad + contentW - 90, y + 145, 160, 'rgba(247, 107, 38, 0.16)');
    ctx.fillStyle = MT.orange;
    ctx.font = `700 18px ${MT.fontMono}`;
    ctx.fillText('NEXT PAGE → PHOTO LIBRARY BOOK', leftPad + 34, y + 60);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 36px ${MT.fontHead}`;
    ctx.fillText('Explore Meetanshi Memories', leftPad + 34, y + 120);
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = `400 22px ${MT.fontBody}`;
    drawWrappedText(
      ctx,
      'Click the featured team photograph on the facing page to open the separate 3D Meetanshi Memories Photo Book.',
      leftPad + 34,
      y + 174,
      contentW - 140,
      32,
      3
    );
  } else if (pageNumber === 14) {
    // PAGE 14 – FEATURED PHOTO PAGE: "BEYOND THE CODE – INSIDE MEETANSHI"
    drawPillBadge(ctx, leftPad, y - 10, 'MEETANSHI MEMORIES', MT.orangeSoft, MT.orangeDark, MT.orangeBorder);
    drawMeetanshiTriangle(ctx, leftPad + 270, y + 7, 18, MT.orange);

    ctx.fillStyle = MT.ink;
    ctx.font = `700 29px ${MT.fontHead}`;
    ctx.fillText(PHOTO_STORY_DATA.title, leftPad, y + 58);

    ctx.fillStyle = MT.slate;
    ctx.font = `400 21px ${MT.fontBody}`;
    drawWrappedText(ctx, PHOTO_STORY_DATA.description, leftPad, y + 98, contentW, 30, 2);

    const frameX = leftPad + 16;
    const frameY = 416;
    const frameW = contentW - 32;
    const frameH = 710;
    drawRoundRect(ctx, frameX, frameY, frameW, frameH, 22, '#FFFFFF', MT.orangeBorder, 2, true);

    const imgX = 136;
    const imgY = 434;
    const imgW = 956;
    const imgH = 602;
    drawImageCover(ctx, assets?.shopifyApp, imgX, imgY, imgW, imgH, 14, '#F4F5F7');

    ctx.fillStyle = MT.ink;
    ctx.font = `700 26px ${MT.fontHead}`;
    ctx.fillText('Meetanshi Shopify Apps & Solutions', imgX + 6, frameY + frameH - 32);

    drawPillBadge(
      ctx,
      imgX + imgW - 320,
      frameY + frameH - 56,
      'EXPLORE COMPANY MOMENTS ↗',
      MT.orangeSoft,
      MT.orangeDark,
      MT.orangeBorder
    );

    drawRoundRect(ctx, leftPad + 24, 1208, contentW - 48, 114, 18, MT.cardGrey, MT.border, 1.5);
    ctx.fillStyle = MT.ink;
    ctx.font = `italic 500 22px ${MT.fontBody}`;
    ctx.textAlign = 'center';
    drawWrappedText(ctx, `“${PHOTO_STORY_DATA.quote}”`, leftPad + contentW / 2, 1256, contentW - 110, 32, 2);
    ctx.textAlign = 'left';
  }

  // Footer page number
  ctx.fillStyle = MT.muted;
  ctx.font = `600 18px ${MT.fontMono}`;
  ctx.textAlign = 'center';
  ctx.fillText(`—  ${String(pageNumber).padStart(2, '0')} / 14  —`, canvas.width / 2, canvas.height - 76);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
