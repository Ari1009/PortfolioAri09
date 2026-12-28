// Me, drawn pixel by pixel, in four outfits.
import { canvas, type Sprite } from './sprites';

export const HERO = { w: 40, h: 50 };

type Box = (color: string, x: number, y: number, w?: number, h?: number) => void;
/** Three tones of one cloth: lit, plain and in shadow. */
type Cloth = [light: string, base: string, dark: string];

interface Outfit {
  name: string; glasses: boolean; top: Cloth; pants: Cloth;
  /** Shorts show the shin, with a sock below it. */
  shorts?: { sock: Cloth };
  shoe: string; sole: string;
  /** Collars, prints and bags, on top of the plain shirt. */
  detail: (box: Box) => void;
}

const LINE = '#0b0a14', SKIN = '#f6cfae', SHADE = '#dca583', SKINS: Cloth = ['#ffe0c6', SKIN, SHADE];

export const outfits: Outfit[] = [
  {
    // Blue polo and dark jeans
    name: 'polo', glasses: true, top: ['#5c7dff', '#2f55e6', '#1f3cb4'], pants: ['#4a5688', '#343d68', '#252c4e'], shoe: '#f7f7fc', sole: '#c3c7dc',
    detail: (box) => {
      box('#1f3cb4', 16, 21, 3, 2); box('#1f3cb4', 23, 21, 3, 2); box('#ffffff', 16, 22, 2); box('#ffffff', 24, 22, 2);
      box('#1f3cb4', 20, 24, 2, 5); box('#ffffff', 21, 25); box('#ffffff', 21, 27);
      box('#ffffff', 24, 26, 2); box('#5a3d28', 14, 34, 13); box('#ffc21a', 20, 34, 2);
    },
  },
  {
    // Football kit: the only one with shorts
    name: 'jersey', glasses: false, top: ['#63a8ff', '#2f7bf0', '#1d57bd'], pants: ['#2c3c8c', '#1b2766', '#121a48'], shorts: { sock: ['#63a8ff', '#2f7bf0', '#1d57bd'] }, shoe: '#d7f04a', sole: '#8ea325',
    detail: (box) => {
      box('#121a48', 17, 21, 8); box('#121a48', 18, 22, 5);
      box('#121a48', 14, 23, 2, 11); box('#1b2766', 25, 23, 2, 11);
      box('#d7f04a', 16, 24, 1, 10); box('#d7f04a', 24, 24, 1, 10);
      box('#ffffff', 18, 26); box('#ffffff', 19, 25, 1, 7); box('#ffffff', 21, 25, 3, 7); box('#2f7bf0', 22, 26, 1, 5);
    },
  },
  {
    // Grey tee, sand trousers and an olive bag across the chest
    name: 'trip', glasses: true, top: ['#dfe3f2', '#b9bfd8', '#8f96b6'], pants: ['#d9bf93', '#b99c6c', '#92784e'], shoe: '#6a4a34', sole: '#e9dcc4',
    detail: (box) => {
      box('#8f96b6', 17, 21, 7);
      for (let i = 0; i < 11; i++) box('#4b5a2c', 14 + i, 22 + i, 2, 2);
      box(LINE, 21, 29, 7, 7); box('#7c8f4a', 22, 30, 5, 5); box('#5d6d35', 22, 33, 5, 2); box('#d9c36a', 23, 32, 3);
    },
  },
  {
    // Black tee with a print, charcoal trousers
    name: 'night', glasses: true, top: ['#4b4966', '#302e44', '#1f1d2f'], pants: ['#5b5f7c', '#43465f', '#303247'], shoe: '#f7f7fc', sole: '#ff3fa4',
    detail: (box) => {
      box('#1f1d2f', 17, 21, 7);
      box('#ff3fa4', 17, 25, 7, 5); box('#ffc21a', 19, 26, 3, 3); box('#0a0720', 17, 28, 7); box('#19d3b8', 17, 29, 7);
      box('#c9cbe0', 14, 34, 13); box('#ffffff', 20, 34, 2);
    },
  },
];

const face: Record<string, string> = { h: '#1f1c2c', H: '#4a4668', d: '#14121e', s: SKIN, l: '#ffe0c6', S: SHADE, w: '#ffffff', e: '#1c1624', f: '#c39a55', m: '#b9675a', b: '#f0b096' };
const hair = [
  '......h...hh...h....',
  '...hh.hhhhhhh.hh....',
  '..hhhhhhHHhhhhhhhh..',
  '.hhhHHHhhhhhHHhhhhh.',
  '.hhHHhhhhhhHHHhhhhh.',
  'hhhHhhhhhhhhhhhhhhhh',
  'hhhhhhhhhhhhhhhhhHhh',
  '.hhhhhhhhhhhhhhhhhhd',
  'hhhhhhhdhhhhdhhhhhh.',
  '.hhhhdhslhhslhhdhhh.',
  '.dhhdhsslhsslshhshd.',
  '..hhhssllssllsshsh..',
];
const eyes = {
  specs: ['..SsffffffsffffffS..', '..Ssfwweefsfwweefs..', '..SSfwweefsfwweefS..', '...sffffffsffffffs..'],
  plain: ['..Sssddddsssddddss..', '..Ssswweessswweess..', '..SSswweessswweesS..', '...sssssssssssssss..'],
};
const jaw = ['...sbbssssSsssbbs...', '...Sssssssssmsss....', '....SsssmmmmsssS....', '......SSssssSS......'];

/** Draws one part of the body and puts a dark line around it, so an arm stays visible in front of the shirt. */
function part(ctx: CanvasRenderingContext2D, paint: (box: Box) => void) {
  const { w, h } = HERO, cells = new Map<number, string>();
  paint((color, x, y, bw = 1, bh = 1) => {
    for (let j = y; j < y + bh; j++) for (let i = x; i < x + bw; i++) if (i >= 0 && j >= 0 && i < w && j < h) cells.set(j * w + i, color);
  });
  ctx.fillStyle = LINE;
  for (const at of cells.keys()) {
    const x = at % w, y = Math.floor(at / w);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!cells.has((y + b) * w + x + a)) ctx.fillRect(x + a, y + b, 1, 1);
  }
  for (const [at, color] of cells) { ctx.fillStyle = color; ctx.fillRect(at % w, Math.floor(at / w), 1, 1); }
}

/** Two bones with a joint between them. Returns where it ends. `cloth` says what covers it at a point from 0 to 1. */
function limb(box: Box, x: number, y: number, a: number, b: number, len: number, width: number, cloth: (t: number) => Cloth) {
  const kx = x + Math.sin(a) * len, ky = y + Math.cos(a) * len, fx = kx + Math.sin(b) * len, fy = ky + Math.cos(b) * len;
  for (let i = 0; i <= 28; i++) {
    const t = i / 28, [light, base, dark] = cloth(t);
    const px = Math.round(t < 0.5 ? x + (kx - x) * t * 2 : kx + (fx - kx) * (t - 0.5) * 2), py = Math.round(t < 0.5 ? y + (ky - y) * t * 2 : ky + (fy - ky) * (t - 0.5) * 2);
    box(base, px, py, width); box(light, px + width - 2, py); box(dark, px, py);
  }
  return [Math.round(fx), Math.round(fy)];
}

function draw(o: Outfit, phase: number | null, jump = false, breathe = 0): Sprite {
  const [c, ctx] = canvas(HERO.w, HERO.h);
  const run = phase !== null, swing = run ? Math.sin(phase) : 0, lift = run ? Math.cos(phase) : 0;
  const bob = run ? Math.round(Math.abs(Math.cos(phase))) : breathe;

  const leg = (s: number, up: number, far: boolean) => part(ctx, (box) => {
    const a = jump ? 0.9 * s : run ? 0.8 * s : far ? 0.1 : -0.06;
    const bend = jump ? 1.1 : run ? Math.max(0, up) * 1.4 + 0.1 : 0;
    const [light, base, dark] = o.pants, pants: Cloth = far ? [base, dark, dark] : [light, base, dark];
    const [x, y] = limb(box, far ? 21 : 15, 34, a, a - bend, 6, 5, (t) => (!o.shorts || t < 0.46 ? pants : t < 0.66 ? SKINS : o.shorts.sock));
    box(o.shoe, x, y + 1, 6, 2); box(o.shoe, x, y, 4); box(o.sole, x, y + 3, 7);
  });
  const arm = (x: number, a: number, b: number, far: boolean) => part(ctx, (box) => {
    const [light, base, dark] = o.top, sleeve: Cloth = far ? [base, dark, dark] : [light, base, dark];
    const [hx, hy] = limb(box, x, 23 + bob, a, b, 5, 4, (t) => (t < 0.42 ? sleeve : SKINS));
    box(SKIN, hx, hy, 4, 3); box(SHADE, hx, hy + 2, 3);
  });

  const moving = run || jump;
  arm(25, moving ? -swing * 1.1 + 0.3 : 0.12, moving ? -swing * 1.1 + 1.5 : 0.12, true);
  leg(-swing, -lift, true);
  leg(swing || (jump ? 0.7 : 0), lift, false);
  part(ctx, (put) => {
    const box: Box = (color, x, y, w, h) => put(color, x, y + bob, w, h);
    const [light, base, dark] = o.top;
    box(base, 14, 22, 13, 13); box(base, 16, 21, 9);
    box(dark, 14, 24, 2, 11); box(light, 25, 23, 1, 9); box(dark, 16, 33, 9);
    o.detail(box);
    box(SHADE, 18, 19, 5, 3); box(SKIN, 19, 21, 3, 2);
  });
  part(ctx, (box) => [...hair, ...(o.glasses ? eyes.specs : eyes.plain), ...jaw].forEach((row, j) => [...row].forEach((ch, i) => { if (face[ch]) box(face[ch], 11 + i, 1 + j + bob); })));
  arm(11, run ? swing * 1.2 : jump ? -1.2 : -0.1, run ? swing * 1.2 + 1.3 : jump ? -1.8 : 0.05, false);
  return c;
}

export const heroRun = (o: number) => Array.from({ length: 8 }, (_, i) => draw(outfits[o], (i / 8) * Math.PI * 2));
export const heroIdle = (o: number) => [draw(outfits[o], null, false, 0), draw(outfits[o], null, false, 1)];
export const heroJump = (o: number) => draw(outfits[o], null, true);

const ragged = Array.from({ length: HERO.w }, (_, i) => Math.abs(Math.sin(i * 12.9) * 43758.5) % 1);

/** The new outfit sweeps up over the old one, with a line of sparks where they meet. p goes from 0 to 1. */
export function change(ctx: CanvasRenderingContext2D, from: Sprite, to: Sprite, p: number, x = 0, y = 0) {
  const s = to.width / HERO.w;
  for (let c = 0; c < HERO.w; c++) {
    const cut = Math.max(0, Math.min(HERO.h, Math.round(HERO.h + 2 - p * (HERO.h + 10) + ragged[c] * 8)));
    if (cut > 0) ctx.drawImage(from, c * s, 0, s, cut * s, x + c * s, y, s, cut * s);
    if (cut < HERO.h) ctx.drawImage(to, c * s, cut * s, s, (HERO.h - cut) * s, x + c * s, y + cut * s, s, (HERO.h - cut) * s);
    if (cut > 0 && cut < HERO.h && c > 8 && c < 32) {
      ctx.fillStyle = c % 3 ? '#a8f5ff' : '#ffffff';
      ctx.fillRect(x + c * s, y + cut * s, s, s);
      if (c % 2) { ctx.fillStyle = '#19d3b8'; ctx.fillRect(x + c * s, y + (cut - 2 - Math.floor(ragged[c] * 3)) * s, s, s); }
    }
  }
}

/** A closer look, for the badge. */
export function portrait(): Sprite {
  const [c, x] = canvas(32, 32);
  const box = (color: string, a: number, b: number, w = 1, h = 1) => { x.fillStyle = color; x.fillRect(a, b, w, h); };
  box('#5aa9ff', 0, 0, 32, 32); box('#3f8cf0', 0, 20, 32, 12);
  // shirt
  box('#0b0a14', 4, 28, 24, 4); box('#0b0a14', 7, 26, 18, 3); box('#2f55e6', 5, 29, 22, 3); box('#2f55e6', 8, 27, 16, 3); box('#1c39b8', 5, 30, 3, 2); box('#1c39b8', 24, 30, 3, 2);
  // neck and collar
  box(SHADE, 13, 23, 7, 5); box(SKIN, 14, 26, 5, 3); box('#1c39b8', 10, 26, 3, 3); box('#1c39b8', 20, 26, 3, 3); box('#ffffff', 12, 27, 1, 3); box('#ffffff', 20, 27, 1, 3); box('#ffffff', 13, 29, 2, 1); box('#ffffff', 18, 29, 2, 1);
  // face and ears
  box('#0b0a14', 8, 10, 17, 12); box('#0b0a14', 9, 21, 15, 2); box('#0b0a14', 11, 23, 11, 1); box('#0b0a14', 6, 14, 3, 5); box('#0b0a14', 24, 14, 3, 5);
  box(SHADE, 7, 15, 2, 3); box(SHADE, 24, 15, 2, 3);
  box(SKIN, 9, 10, 15, 11); box(SKIN, 10, 21, 13, 1); box(SKIN, 12, 22, 9, 1); box(SHADE, 9, 18, 1, 3); box(SHADE, 10, 21, 2, 1); box(SHADE, 21, 21, 2, 1); box(SHADE, 12, 22, 9, 1);
  // hair, with a messy fringe
  const h = '#1b1826', hi = '#454160';
  box(h, 9, 1, 13, 2); box(h, 7, 2, 18, 3); box(h, 6, 4, 20, 5); box(h, 5, 7, 4, 7); box(h, 24, 6, 3, 8); box(h, 6, 13, 3, 2); box(h, 24, 13, 2, 2);
  box(h, 8, 8, 17, 3); box(h, 12, 0, 3); box(h, 18, 0, 4); box(h, 5, 5); box(h, 26, 3); box(h, 4, 9); box(h, 27, 8);
  for (const [a, b, l] of [[9, 11, 3], [10, 11, 2], [12, 11, 1], [13, 11, 3], [14, 11, 2], [16, 11, 1], [17, 11, 2], [18, 11, 3], [19, 11, 1], [21, 11, 2], [22, 11, 3], [23, 11, 2]]) box(h, a, b, 1, l);
  for (const [a, b, w] of [[9, 3, 4], [8, 4, 2], [15, 2, 4], [20, 4, 3], [8, 6, 1], [12, 6, 3], [18, 7, 3], [23, 7, 1], [11, 9, 2]]) box(hi, a, b, w);
  // eyes, glasses, nose, mouth
  const f = '#a4865a';
  for (const a of [10, 17]) { box('#eef6fb', a + 1, 16, 4, 2); box('#17131f', a + 2, 16, 2, 2); box('#ffffff', a + 2, 16); box(f, a, 15, 6); box(f, a, 18, 6); box(f, a, 16, 1, 2); box(f, a + 5, 16, 1, 2); }
  box(f, 16, 16); box(f, 8, 16, 2); box(f, 23, 16, 2);
  box(SHADE, 16, 18, 1, 2); box(SHADE, 15, 19, 1); box('#b8705f', 14, 21, 5); box('#d98f7d', 15, 22, 3);
  return c;
}

/** The car: a white BMW with the three M stripes. */
export function bmw(wheel: number, driver = false): Sprite {
  const [c, x] = canvas(72, 26);
  const box = (color: string, a: number, b: number, w = 1, h = 1) => { x.fillStyle = color; x.fillRect(a, b, w, h); };
  const line = (points: [number, number][], at: number) => {
    const i = points.findIndex(([a]) => a >= at);
    if (i < 1) return points[Math.max(0, i)][1];
    const [a, b] = points[i - 1], [d, e] = points[i];
    return Math.round(b + ((e - b) * (at - a)) / (d - a));
  };
  const k = '#0b0a14', white = '#f3f6ff', grey = '#b9c3dc', dark = '#8a95b8';
  const glassTop: [number, number][] = [[13, 9], [21, 2], [26, 1], [37, 1], [41, 2], [52, 9]];
  for (let i = 13; i <= 52; i++) { const t = line(glassTop, i); box(k, i, t - 1 < 0 ? 0 : t - 1, 1, 11 - t); box(white, i, t, 1, 1); }
  for (let i = 18; i <= 48; i++) { const t = line(glassTop, i) + 2; if (t < 9) box(i < 32 ? '#26365f' : '#2f4478', i, t, 1, 9 - t); }
  box(k, 32, 2, 2, 8); box(k, 17, 7, 2, 2); // pillar, and the kink at the back window
  for (const a of [24, 39]) for (let i = 0; i < 5; i++) box('#6f8fd0', a + i - 2, 8 - i, 1, 1);
  if (driver) {
    box('#6d8ccf', 34, 3, 9, 6); box('#6d8ccf', 43, 5, 3, 4);
    box(k, 36, 2, 6, 3); box(k, 35, 3, 2, 5); box('#454160', 37, 3, 2); box(SKIN, 37, 5, 5, 3); box(SHADE, 38, 8, 3); box('#a4865a', 38, 6, 5); box('#17131f', 40, 6);
  }
  const top: [number, number][] = [[1, 11], [3, 9], [14, 9], [51, 9], [62, 11], [68, 13], [70, 15]];
  for (let i = 1; i <= 70; i++) { const t = line(top, i); box(k, i, t - 1, 1, 24 - t); box(white, i, t, 1, 21 - t); box(grey, i, 16, 1, 3); box(dark, i, 19, 1, 2); }
  box(k, 0, 11, 1, 9); box(k, 71, 14, 1, 7);
  box('#ffffff', 4, 10, 58); box(k, 33, 10, 1, 9); box(k, 18, 11, 1, 6); box(dark, 28, 12, 3); box(dark, 44, 12, 3);
  // M stripes along the side
  box('#4fb3ff', 20, 14, 32); box('#1d3f9e', 20, 15, 32); box('#e2363f', 20, 16, 32);
  box('#ff3b4e', 1, 11, 6, 2); box('#ff3b4e', 1, 12, 2, 3); box('#8f1a2b', 3, 13, 3);
  box(k, 61, 12, 6, 3); box('#c9f3ff', 62, 13, 2, 1); box('#ffffff', 65, 13, 2, 1);
  box(dark, 67, 14, 4, 6); box(k, 68, 15, 1, 4); box(k, 70, 15, 1, 4); // kidney grille
  box(k, 4, 21, 65, 1); box('#5a658c', 2, 20, 3); box('#ffffff', 47, 9, 4); box(k, 47, 10, 4); // sill and mirror
  for (const cx of [14, 57]) {
    for (let j = -6; j <= 6; j++) { const r = Math.round(Math.sqrt(38 - j * j)); if (r > 0) box(j < -5 ? k : k, cx - r, 19 + j, r * 2 + 1); }
    for (let j = -4; j <= 4; j++) { const r = Math.round(Math.sqrt(17 - j * j)); box('#5a6388', cx - r, 19 + j, r * 2 + 1); }
    box('#2f6fe8', cx + 2, 17, 2, 3);
    for (let i = -4; i <= 4; i++) { if (wheel % 2) { box('#dfe6fb', cx + i, 19); box('#dfe6fb', cx, 19 + i); } else { const d = Math.round(i * 0.75); box('#dfe6fb', cx + d, 19 + d); box('#dfe6fb', cx + d, 19 - d); } }
    box('#ffffff', cx, 19);
  }
  return c;
}
