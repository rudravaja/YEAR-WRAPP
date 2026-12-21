import * as THREE from 'three';
import { PHOTO_STORY_DATA } from '../data/photoStoryData';

const INK = '#24232B';
const SLATE = '#5A5A6B';
const MUTED = '#696979';
const LAVENDER = '#A78BFA';
const LAVENDER_SOFT = 'rgba(167, 139, 250, 0.16)';
const PINK = '#F5B8D0';
const PINK_SOFT = 'rgba(245, 184, 208, 0.24)';
const MINT_SOFT = 'rgba(167, 220, 203, 0.24)';
const CREAM_SOFT = 'rgba(255, 240, 194, 0.58)';

const FONT_HEAD = '"Space Grotesk", "Plus Jakarta Sans", sans-serif';
const FONT_BODY = '"DM Sans", Inter, sans-serif';
const FONT_LABEL = '"Plus Jakarta Sans", "Space Grotesk", sans-serif';
const FONT_MONO = '"JetBrains Mono", monospace';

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

export function createGalleryCoverTexture(year: number): THREE.CanvasTexture {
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
  ctx.strokeStyle = LAVENDER;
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
  tex.anisotropy = 8;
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
  tex.anisotropy = 8;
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
  ctx.fillStyle = '#ecd194';
  ctx.font = `700 28px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`MY PHOTO COLLECTION · ${year}`, 0, 0);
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
  ctx.font = `700 16px ${FONT_LABEL}`;
  const w = ctx.measureText(text).width + 26;
  roundBox(ctx, x, y, w, 32, 999, bg, border, 1.5);
  ctx.fillStyle = fg;
  ctx.fillText(text, x + 13, y + 22);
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
  tag: string,
  tagBg: string,
  tagFg: string
) {
  roundBox(ctx, x, y, w, h, 18, '#FFFFFF', 'rgba(36, 35, 43, 0.12)', 1.5);
  const imgH = h - 104;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 12, w - 24, imgH, 12);
  ctx.clip();
  if (img && img.complete && img.naturalWidth > 0) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const bw = w - 24;
    const scale = Math.max(bw / iw, imgH / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(img, x + 12 + (bw - dw) / 2, y + 12 + (imgH - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = LAVENDER_SOFT;
    ctx.fillRect(x + 12, y + 12, w - 24, imgH);
  }
  ctx.restore();

  // High-contrast solid frosted pill so text is always crisp over dark or bright photos
  drawPill(ctx, x + 22, y + 22, tag, 'rgba(255, 253, 248, 0.96)', tagFg, tagBg);
  ctx.fillStyle = INK;
  ctx.font = `700 24px ${FONT_HEAD}`;
  ctx.fillText(title, x + 16, y + imgH + 46);
  ctx.fillStyle = '#3A3947';
  ctx.font = `500 19px ${FONT_BODY}`;
  ctx.fillText(caption.slice(0, 68) + (caption.length > 68 ? '…' : ''), x + 16, y + imgH + 78);
}

const GALLERY_PAGE_META: Record<number, { chapter: string; title: string }> = {
  1: { chapter: 'PROLOGUE', title: 'MY MARVEL COLLECTION' },
  2: { chapter: 'AVENGERS · EARTH-616', title: 'SPIDER-MAN & IRON MAN' },
  3: { chapter: 'GUARDIANS · COSMOS', title: 'GROOT & GALAXY HEROES' },
  4: { chapter: 'ORIGINS · MULTIVERSE', title: 'COMICS & LEGENDS' },
  5: { chapter: 'DOOMSDAY & ASGARD', title: 'DOCTOR DOOM & THOR' },
  6: { chapter: 'MULTIVERSE & ANIME', title: 'LOKI & BLACK CLOVER' },
  7: { chapter: 'SCRAPBOOK', title: 'MARVEL CONTACT SHEET' },
  8: { chapter: 'INDEX', title: 'CHARACTER ARCHIVE' },
};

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
  bg.addColorStop(0, '#FFFDF8');
  bg.addColorStop(1, '#F5EFE2');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(36, 35, 43, 0.04)';
  for (let gx = 40; gx < canvas.width - 30; gx += 28) {
    for (let gy = 40; gy < canvas.height - 30; gy += 28) {
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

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

  const leftPad = isLeft ? 74 : 102;
  const rightPad = isLeft ? 102 : 74;
  const contentW = canvas.width - leftPad - rightPad;

  const meta = GALLERY_PAGE_META[pageNumber] || { chapter: 'GALLERY', title: 'COLLECTION' };
  drawPill(ctx, leftPad, 76, meta.chapter, LAVENDER_SOFT, '#5B3CC4');
  ctx.textAlign = 'right';
  ctx.fillStyle = MUTED;
  ctx.font = `700 18px ${FONT_MONO}`;
  ctx.fillText(`// ${year}`, canvas.width - rightPad, 98);
  ctx.textAlign = 'left';

  ctx.fillStyle = INK;
  ctx.font = `700 48px ${FONT_HEAD}`;
  ctx.fillText(meta.title, leftPad, 168);

  ctx.fillStyle = LAVENDER;
  ctx.fillRect(leftPad, 192, 64, 4);
  ctx.fillStyle = PINK;
  ctx.fillRect(leftPad + 70, 192, 28, 4);

  const photos = PHOTO_STORY_DATA.photos;
  const y = 242;

  if (pageNumber === 1) {
    roundBox(ctx, leftPad, y, contentW, 210, 20, CREAM_SOFT, 'rgba(167, 139, 250, 0.35)', 1.5);
    ctx.fillStyle = INK;
    ctx.font = `700 32px ${FONT_HEAD}`;
    ctx.fillText('A Marvel Character Archive', leftPad + 28, y + 66);
    ctx.fillStyle = SLATE;
    ctx.font = `500 22px ${FONT_BODY}`;
    ctx.fillText('Ten iconic heroes, comic origins & multiverse captures.', leftPad + 28, y + 118);
    ctx.fillStyle = '#5B3CC4';
    ctx.font = `600 18px ${FONT_MONO}`;
    ctx.fillText('TURN THE PAGE TO EXPLORE ALL 10 PHOTOGRAPHS →', leftPad + 28, y + 172);

    drawPhotoSlot(
      ctx,
      featuredCoverImg || galleryImages?.[0],
      leftPad,
      y + 244,
      contentW,
      780,
      "Black Panther (T'Challa)",
      'Vibranium-weave suit glowing with kinetic energy from Wakanda.',
      'WAKANDA · KING',
      PINK_SOFT,
      '#9D2E5D'
    );
  } else if (pageNumber >= 2 && pageNumber <= 6) {
    const pairs: Record<number, [number, number]> = {
      2: [0, 1], // Spider-Man & Iron Man
      3: [2, 3], // Baby Groot & Guardians
      4: [4, 5], // Marvel Comics & Multiverse Legends
      5: [6, 7], // Heroic Sentinel & Avengers Assemble
      6: [8, 9], // Street Mural & Thor Stormbreaker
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
      `${p1.category} · ${p1.dateLabel}`,
      LAVENDER_SOFT,
      '#5B3CC4'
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
      `${p2.category} · ${p2.dateLabel}`,
      MINT_SOFT,
      '#1E6B52'
    );
  } else if (pageNumber === 7) {
    const colW = (contentW - 24) / 2;
    const cardH = 560;
    const indices = [3, 8, 9, 5];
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
        p.category,
        slotIdx % 2 === 0 ? PINK_SOFT : LAVENDER_SOFT,
        INK
      );
    });
  } else if (pageNumber === 8) {
    roundBox(ctx, leftPad, y, contentW, 1180, 22, '#FFFFFF', 'rgba(167, 139, 250, 0.3)', 1.5);
    let ry = y + 60;
    photos.forEach((p, idx) => {
      drawPill(ctx, leftPad + 28, ry - 22, String(idx + 1).padStart(2, '0'), LAVENDER_SOFT, '#5B3CC4');
      ctx.fillStyle = INK;
      ctx.font = `700 24px ${FONT_HEAD}`;
      ctx.fillText(p.title, leftPad + 98, ry);
      ctx.textAlign = 'right';
      ctx.fillStyle = MUTED;
      ctx.font = `600 17px ${FONT_MONO}`;
      ctx.fillText(`${p.category} · ${p.dateLabel}`, canvas.width - rightPad - 28, ry);
      ctx.textAlign = 'left';
      ctx.fillStyle = SLATE;
      ctx.font = `500 18px ${FONT_BODY}`;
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
  tex.anisotropy = 8;
  return tex;
}
