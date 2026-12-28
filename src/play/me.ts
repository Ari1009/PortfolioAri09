// Me, one letter per pixel, in four outfits.
import { canvas, type Sprite } from './sprites';

export const HERO = { w: 24, h: 30 };

interface Outfit { name: string; glasses: boolean; body: string[]; sleeve: string; cuff: string; leg: string; shin: string; shoe: string; colors: Record<string, string> }

const SKIN = '#f2c6a3', SHADE = '#d79f7c';
const face: Record<string, string> = { k: '#0b0a14', h: '#211e2e', H: '#454160', s: SKIN, S: SHADE, m: '#c07f6c', w: '#ffffff', e: '#17131f', f: '#a4865a' };

export const outfits: Outfit[] = [
  {
    name: 'polo', glasses: true, sleeve: '#1c39b8', cuff: SKIN, leg: '#3b4160', shin: '#3b4160', shoe: '#f4f4fa',
    body: ['....kwbbwTk', '...kTtwwttTk', '...kTttwttTk', '...kTtttttTk', '...kTtttttTk', '...kTTtttTTk', '....kpppppk'],
    colors: { t: '#2f55e6', T: '#1c39b8', b: '#142a8c', p: '#2b304a' },
  },
  {
    name: 'jersey', glasses: false, sleeve: '#2f7bf0', cuff: '#1a2f86', leg: '#17225c', shin: SKIN, shoe: '#f4f4fa',
    body: ['....knnnnTk', '...kTtnnttTk', '...kTntntyTk', '...kTntnttTk', '...kTntnttTk', '...kTtttttTk', '....kpppppk'],
    colors: { t: '#3f8cff', T: '#2563d6', n: '#142566', y: '#d7f04a', p: '#17225c' },
  },
  {
    name: 'beach', glasses: true, sleeve: '#8e92b4', cuff: SKIN, leg: '#30384f', shin: SKIN, shoe: '#eadfcb',
    body: ['....kvnnnTk', '...kTvttttTk', '...kTtvgttTk', '...kTttvttTk', '...kTttvvvvk', '...kTtvvyvVk', '....kpvvvvk'],
    colors: { t: '#a9adcc', T: '#8186aa', n: '#262c52', g: '#4b5078', v: '#6b7a45', V: '#4b5730', y: '#2c331c', p: '#30384f' },
  },
  {
    name: 'night', glasses: true, sleeve: '#2b2a3a', cuff: SKIN, leg: '#2e2f42', shin: '#383a50', shoe: '#0f0e18',
    body: ['....kwwwwTk', '...kTtwtttTk', '...kTggggtTk', '...kTtttttTk', '...kTtttttTk', '...kTTtttTTk', '....kpppppk'],
    colors: { t: '#34334a', T: '#252437', g: '#d5d5e6', p: '#2e2f42' },
  },
];

const hair = [
  '.....kk.kkk.k...',
  '...kkhhkhhhkhk..',
  '..khhHhhhhHhhhk.',
  '.khhHHhhhhhHHhk.',
  '.khhHhhhhhhhhhhk',
  'khhhhhhhhhhhhhk.',
  '.khhhhhhshhhhhk.',
  '.khhhhssssshshk.',
];
const plain = ['.khhSswesswesk..', '..khSsssssSssk..'];
const specs = ['.khhffweffwefk..', '..khSsfffsfffk..'];
const chin = ['...kSsssmmssk...', '....kkSssssk....'];

function plot(ctx: CanvasRenderingContext2D, rows: string[], x: number, y: number, colors: Record<string, string>) {
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (colors[ch]) { ctx.fillStyle = colors[ch]; ctx.fillRect(x + i, y + j, 1, 1); }
  }));
}

/** An arm or a leg: two bones, two pixels thick, with a hand or a shoe at the end. */
function limb(ctx: CanvasRenderingContext2D, x: number, y: number, a: number, b: number, len: number, upper: string, lower: string, end: string, shoe = false) {
  const kx = x + Math.sin(a) * len, ky = y + Math.cos(a) * len;
  const fx = kx + Math.sin(b) * len, fy = ky + Math.cos(b) * len;
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    ctx.fillStyle = t < 0.58 ? upper : lower;
    ctx.fillRect(Math.round(t < 0.5 ? x + (kx - x) * t * 2 : kx + (fx - kx) * (t - 0.5) * 2), Math.round(t < 0.5 ? y + (ky - y) * t * 2 : ky + (fy - ky) * (t - 0.5) * 2), 2, 2);
  }
  ctx.fillStyle = end;
  ctx.fillRect(Math.round(fx), Math.round(fy) + 1, shoe ? 4 : 2, 2);
}

function draw(o: Outfit, phase: number | null, jump = false, breathe = 0): Sprite {
  const [c, ctx] = canvas(HERO.w, HERO.h);
  const run = phase !== null, swing = run ? Math.sin(phase) : 0, lift = run ? Math.cos(phase) : 0;
  const bob = run ? Math.round(Math.abs(Math.cos(phase))) : breathe;
  const leg = (s: number, up: number, far: boolean) => {
    const a = jump ? 0.9 * s : run ? 0.85 * s : far ? 0.12 : -0.05;
    const bend = jump ? 1.1 : run ? Math.max(0, up) * 1.5 + 0.1 : 0;
    limb(ctx, far ? 11 : 9, 19 + (run ? bob : 0), a, a - bend, 3.6, o.leg, o.shin, o.shoe, true);
  };
  const arms = run || jump;
  limb(ctx, 13, 14 + bob, arms ? -swing * 1.1 + 0.3 : 0.1, arms ? -swing * 1.1 + 1.5 : 0.1, 2.6, o.sleeve, o.cuff, SHADE);
  leg(-swing, -lift, true);
  leg(swing || (jump ? 0.7 : 0), lift, false);
  plot(ctx, o.body, 3, 12 + bob, { ...face, ...o.colors });
  plot(ctx, [...hair, ...(o.glasses ? specs : plain), ...chin], 3, bob, face);
  limb(ctx, 7, 14 + bob, run ? swing * 1.2 : jump ? -1.2 : -0.15, run ? swing * 1.2 + 1.3 : jump ? -1.8 : 0, 2.8, o.sleeve, o.cuff, SKIN);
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
    if (cut > 0 && cut < HERO.h && c > 4 && c < 18) {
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
