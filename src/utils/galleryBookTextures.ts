import * as THREE from 'three';
import { PHOTO_STORY_DATA } from '../data/photoStoryData';

const INK = '#18181B';
const SLATE = '#4B4B56';
const MUTED = '#6B6B78';
const ORANGE = '#F76B26';
const ORANGE_DARK = '#D95314';
const ORANGE_SOFT = 'rgba(247, 107, 38, 0.12)';
const ORANGE_BORDER = 'rgba(247, 107, 38, 0.35)';
const GREY_SOFT = '#F4F5F7';

const FONT_HEAD = '"Space Grotesk", "Plus Jakarta Sans", Inter, sans-serif';
const FONT_BODY = '"DM Sans", Inter, sans-serif';
const FONT_LABEL = '"Plus Jakarta Sans", "Space Grotesk", Inter, sans-serif';
const FONT_MONO = '"JetBrains Mono", monospace';

function drawTriangle(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color = ORANGE) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - size * 0.58);
  ctx.lineTo(cx + size * 0.56, cy + size * 0.42);
  ctx.lineTo(cx - size * 0.56, cy + size * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCoverCloth(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#1e1b29');
  grad.addColorStop(0.55, '#15131d');
  grad.addColorStop(1, '#0e0c14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
  for (let x = 0; x < w; x += 4) ctx.fillRect(x, 0, 1, h);
}

function drawCoverHoles(ctx: CanvasRenderingContext2D, x: number, h: number) {
  const startY = Math.round(h * 0.0843);
  const endY = h - startY;
  const step = (endY - startY) / 15;
  for (let i = 0; i < 16; i++) {
    const y = startY + i * step;
    ctx.fillStyle = '#060504';
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 175, 99, 0.48)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function createGalleryCoverTexture(year: number, _logoImg?: HTMLImageElement | null): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1360;
  const ctx = canvas.getContext('2d')!;

  drawCoverCloth(ctx, canvas.width, canvas.height);
  drawCoverHoles(ctx, 42, canvas.height);

  ctx.strokeStyle = 'rgba(212, 175, 99, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(78, 56, canvas.width - 134, canvas.height - 112);

  ctx.strokeStyle = 'rgba(167, 139, 250, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(94, 72, canvas.width - 166, canvas.height - 144);

  const cx = canvas.width / 2 + 12;
  ctx.textAlign = 'center';

  ctx.fillStyle = '#d4af63';
  ctx.font = `600 22px ${FONT_MONO}`;
  ctx.fillText(`ARCHIVE EDITION · ${year}`, cx, 195);

  // Camera aperture / frame emblem
  ctx.strokeStyle = '#d4af63';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, 410, 96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#A78BFA';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, 410, 68, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ecd194';
  ctx.beginPath();
  ctx.arc(cx, 410, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ecd194';
  ctx.font = `700 66px ${FONT_HEAD}`;
  ctx.fillText('MY PHOTO', cx, 645);
  ctx.fillText('COLLECTION', cx, 725);

  ctx.fillStyle = '#a78bfa';
  ctx.fillRect(cx - 80, 765, 160, 3);

  ctx.fillStyle = '#d8c9ee';
  ctx.font = `italic 500 28px ${FONT_BODY}`;
  ctx.fillText('Frames, light & quiet moments.', cx, 830);

  ctx.fillStyle = '#8b703a';
  ctx.font = `600 20px ${FONT_MONO}`;
  ctx.fillText('10 CURATED PHOTOGRAPHS', cx, 1140);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createGalleryBackCoverTexture(year: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1360;
  const ctx = canvas.getContext('2d')!;

  drawCoverCloth(ctx, canvas.width, canvas.height);
  drawCoverHoles(ctx, canvas.width - 42, canvas.height);

  ctx.strokeStyle = 'rgba(212, 175, 99, 0.42)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, canvas.width - 134, canvas.height - 112);

  const cx = canvas.width / 2 - 10;
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#d4af63';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, 620, 58, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ecd194';
  ctx.font = `700 28px ${FONT_HEAD}`;
  ctx.fillText(String(year), cx, 630);

  ctx.fillStyle = '#a78bfa';
  ctx.font = `600 18px ${FONT_MONO}`;
  ctx.fillText('MY PHOTO COLLECTION · STUDIO ARCHIVE', cx, 750);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createGallerySpineTexture(year: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 1360;
  const ctx = canvas.getContext('2d')!;
  drawCoverCloth(ctx, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 28px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`MEETANSHI MEMORIES · ${year}`, 0, 0);
  ctx.restore();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function roundBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill?: string,
  stroke?: string,
  lw = 1.5
) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
  ctx.restore();
}

function drawPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  bg: string,
  fg: string,
  border?: string
) {
  ctx.save();
  ctx.font = `700 15px ${FONT_LABEL}`;
  const w = ctx.measureText(text).width + 26;
  roundBox(ctx, x, y, w, 32, 999, bg, border, 1.5);
  ctx.fillStyle = fg;
  ctx.fillText(text, x + 13, y + 21);
  ctx.restore();
}

function drawPhotoSlot(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  caption: string,
  tag: string
) {
  roundBox(ctx, x, y, w, h, 18, '#FFFFFF', 'rgba(24, 24, 27, 0.12)', 1.5);
  const imgH = h - 104;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 12, w - 24, imgH, 12);
  ctx.clip();
  if (img && img.complete && img.naturalWidth > 0) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const bw = w - 24;
    const scale = Math.min(bw / iw, imgH / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.fillStyle = GREY_SOFT;
    ctx.fillRect(x + 12, y + 12, bw, imgH);
    ctx.drawImage(img, x + 12 + (bw - dw) / 2, y + 12 + (imgH - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = GREY_SOFT;
    ctx.fillRect(x + 12, y + 12, w - 24, imgH);
  }
  ctx.restore();

  drawPill(ctx, x + 22, y + 22, tag, 'rgba(255, 255, 255, 0.96)', ORANGE_DARK, ORANGE_BORDER);
  ctx.fillStyle = INK;
  ctx.font = `700 24px ${FONT_HEAD}`;
  ctx.fillText(title, x + 16, y + imgH + 46);
  ctx.fillStyle = SLATE;
  ctx.font = `400 18px ${FONT_BODY}`;
  ctx.fillText(caption.slice(0, 68) + (caption.length > 68 ? '…' : ''), x + 16, y + imgH + 78);
}

const GALLERY_PAGE_META: Record<number, { chapter: string; title: string }> = {
  1: { chapter: 'PROLOGUE', title: 'MEETANSHI MEMORIES' },
  2: { chapter: 'CELEBRATIONS & TRIPS', title: '9TH YEAR & SASAN GIR' },
  3: { chapter: 'COMMUNITY & WORKSPACE', title: 'MEET MAGENTO & NEW HQ' },
  4: { chapter: 'TEAM & SUSTAINABILITY', title: 'MIT CREW & TREE-NATION' },
  5: { chapter: 'MILESTONES & OUTINGS', title: 'MEETUP & LONAVALA' },
  6: { chapter: 'HERITAGE & ANNIVERSARIES', title: 'UDAIPUR & 5TH YEAR' },
  7: { chapter: 'SCRAPBOOK', title: 'COMPANY CONTACT SHEET' },
  8: { chapter: 'ARCHIVE INDEX', title: 'MEMORIES DIRECTORY' },
};

let cachedGalleryDotPattern: CanvasPattern | null = null;
function drawGalleryDotGrid(ctx: CanvasRenderingContext2D, w: number, h: number) {
  if (!cachedGalleryDotPattern && typeof document !== 'undefined') {
    const patCanvas = document.createElement('canvas');
    patCanvas.width = 30;
    patCanvas.height = 30;
    const pCtx = patCanvas.getContext('2d');
    if (pCtx) {
      pCtx.fillStyle = 'rgba(24, 24, 27, 0.04)';
      pCtx.fillRect(18, 18, 1.8, 1.8);
      cachedGalleryDotPattern = ctx.createPattern(patCanvas, 'repeat');
    }
  }
  if (cachedGalleryDotPattern) {
    ctx.save();
    ctx.fillStyle = cachedGalleryDotPattern;
    ctx.fillRect(48, 48, w - 84, h - 84);
    ctx.restore();
  }
}

export function createGalleryPageTexture(
  pageNumber: number,
  year: number,
  galleryImages?: (HTMLImageElement | null)[],
  featuredCoverImg?: HTMLImageElement | null
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1600;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  bg.addColorStop(0, '#FFFFFF');
  bg.addColorStop(1, '#F5F6F8');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawGalleryDotGrid(ctx, canvas.width, canvas.height);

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

  const leftPad = isLeft ? 74 : 102;
  const rightPad = isLeft ? 102 : 74;
  const contentW = canvas.width - leftPad - rightPad;

  const meta = GALLERY_PAGE_META[pageNumber] || { chapter: 'GALLERY', title: 'MEMORIES' };
  drawPill(ctx, leftPad, 74, meta.chapter, ORANGE_SOFT, ORANGE_DARK, ORANGE_BORDER);
  ctx.textAlign = 'right';
  ctx.fillStyle = MUTED;
  ctx.font = `700 17px ${FONT_MONO}`;
  ctx.fillText(`MEETANSHI · ${year}`, canvas.width - rightPad, 96);
  ctx.textAlign = 'left';

  ctx.fillStyle = INK;
  ctx.font = `700 48px ${FONT_HEAD}`;
  ctx.fillText(meta.title, leftPad, 168);

  drawTriangle(ctx, leftPad + 12, 196, 18, ORANGE);
  ctx.fillStyle = ORANGE;
  ctx.fillRect(leftPad + 30, 193, 92, 4);

  const photos = PHOTO_STORY_DATA.photos;
  const y = 242;

  if (pageNumber === 1) {
    roundBox(ctx, leftPad, y, contentW, 210, 20, '#121214');
    drawTriangle(ctx, leftPad + contentW - 80, y + 105, 130, 'rgba(247, 107, 38, 0.16)');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 32px ${FONT_HEAD}`;
    ctx.fillText('Inside Life at Meetanshi', leftPad + 28, y + 66);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.font = `400 22px ${FONT_BODY}`;
    ctx.fillText('Authentic company milestones, events, team trips & culture.', leftPad + 28, y + 118);
    ctx.fillStyle = ORANGE;
    ctx.font = `600 18px ${FONT_MONO}`;
    ctx.fillText('TURN THE PAGE TO EXPLORE ALL 10 MEMORIES →', leftPad + 28, y + 172);

    drawPhotoSlot(
      ctx,
      featuredCoverImg || galleryImages?.[0],
      leftPad,
      y + 244,
      contentW,
      780,
      'Magento & Shopify Showcase',
      'Extensions, Hyvä storefronts, and Shopify apps built for modern eCommerce.',
      'MAGENTO & SHOPIFY · 2017–2026'
    );
  } else if (pageNumber >= 2 && pageNumber <= 6) {
    const pairs: Record<number, [number, number]> = {
      2: [0, 1], // 9th Anniversary & Gir Forest
      3: [2, 3], // Meet Magento India 2024 & Relocation
      4: [4, 5], // Team Meetanshi & Tree-Nation
      5: [6, 7], // Digital Marketing Meetup & Lonavala
      6: [8, 9], // Udaipur Trip & 5th Anniversary
    };
    const [i1, i2] = pairs[pageNumber];
    const p1 = photos[i1];
    const p2 = photos[i2];
    drawPhotoSlot(
      ctx,
      galleryImages?.[i1],
      leftPad,
      y,
      contentW,
      585,
      p1.title,
      p1.caption,
      `${p1.category} · ${p1.dateLabel}`
    );
    drawPhotoSlot(
      ctx,
      galleryImages?.[i2],
      leftPad,
      y + 615,
      contentW,
      585,
      p2.title,
      p2.caption,
      `${p2.category} · ${p2.dateLabel}`
    );
  } else if (pageNumber === 7) {
    const colW = (contentW - 24) / 2;
    const cardH = 560;
    const indices = [0, 1, 2, 3];
    indices.forEach((pIdx, slotIdx) => {
      const col = slotIdx % 2;
      const row = Math.floor(slotIdx / 2);
      const p = photos[pIdx];
      drawPhotoSlot(
        ctx,
        galleryImages?.[pIdx],
        leftPad + col * (colW + 24),
        y + row * (cardH + 28),
        colW,
        cardH,
        p.title,
        p.caption,
        p.category
      );
    });
  } else if (pageNumber === 8) {
    roundBox(ctx, leftPad, y, contentW, 1180, 22, '#FFFFFF', ORANGE_BORDER, 1.5);
    let ry = y + 60;
    photos.forEach((p, idx) => {
      drawPill(ctx, leftPad + 28, ry - 22, String(idx + 1).padStart(2, '0'), ORANGE_SOFT, ORANGE_DARK);
      ctx.fillStyle = INK;
      ctx.font = `700 23px ${FONT_HEAD}`;
      ctx.fillText(p.title, leftPad + 98, ry);
      ctx.textAlign = 'right';
      ctx.fillStyle = MUTED;
      ctx.font = `600 16px ${FONT_MONO}`;
      ctx.fillText(`${p.category} · ${p.dateLabel}`, canvas.width - rightPad - 28, ry);
      ctx.textAlign = 'left';
      ctx.fillStyle = SLATE;
      ctx.font = `400 18px ${FONT_BODY}`;
      ctx.fillText(p.caption, leftPad + 98, ry + 30);
      ry += 108;
    });
  }

  ctx.fillStyle = MUTED;
  ctx.font = `600 18px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText(`—  ${String(pageNumber).padStart(2, '0')} / 08  —`, canvas.width / 2, canvas.height - 76);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
