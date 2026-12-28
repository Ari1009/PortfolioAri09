// All the small art is typed out here, one letter per pixel.

export type Sprite = HTMLCanvasElement;

const colors: Record<string, string> = {
  k: '#120b22', h: '#33204a', H: '#54357a', s: '#d99a6c', S: '#b87650', w: '#ffffff', e: '#120b22',
  t: '#19d3b8', T: '#0c8f86', d: '#075e61', p: '#33407f', P: '#222b5c', r: '#ff5a4d', o: '#ffc21a', O: '#d98a0b', y: '#fff3a8',
  b: '#3f8fc0', B: '#a8e1f5', g: '#2c3150', G: '#4a5180', n: '#7a4a2b', N: '#55301b', l: '#3fa34d', L: '#23703a',
};

export function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function plot(ctx: CanvasRenderingContext2D, rows: string[], x = 0, y = 0) {
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (colors[ch]) {
      ctx.fillStyle = colors[ch];
      ctx.fillRect(x + i, y + j, 1, 1);
    }
  }));
}

export function sprite(rows: string[]): Sprite {
  const [c, ctx] = canvas(Math.max(...rows.map((r) => r.length)), rows.length);
  plot(ctx, rows);
  return c;
}

const head = [
  '.....kkkkkk.....',
  '...kkhhhhhhkk...',
  '..khhHHhhhhhhk..',
  '..khHhhhhhhhhhk.',
  '.khhhhhhhhhhhhk.',
  '.khhhhhhhhshhhk.',
  '.khrrhhhssssshk.',
  '.kroorhssesesk..',
  '.kroorsssesesk..',
  '..krrssssssssk..',
  '...kksssssSkk...',
  '.....kkSSkk.....',
];
const body = [
  '....kttttTk.....',
  '...kTtttttTk....',
  '...kTttttwTk....',
  '...kTttttttk....',
  '...kTttttttk....',
  '...kTTttttTk....',
  '....kdddddk.....',
];

export const HERO = { w: 24, h: 30 };

function limb(ctx: CanvasRenderingContext2D, x: number, y: number, a: number, b: number, len: number, main: string, end: string) {
  // Two bones drawn pixel by pixel, two pixels thick.
  const kx = x + Math.sin(a) * len, ky = y + Math.cos(a) * len;
  const fx = kx + Math.sin(b) * len, fy = ky + Math.cos(b) * len;
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const px = t < 0.5 ? x + (kx - x) * t * 2 : kx + (fx - kx) * (t - 0.5) * 2;
    const py = t < 0.5 ? y + (ky - y) * t * 2 : ky + (fy - ky) * (t - 0.5) * 2;
    ctx.fillStyle = colors[main];
    ctx.fillRect(Math.round(px), Math.round(py), 2, 2);
  }
  ctx.fillStyle = colors[end];
  ctx.fillRect(Math.round(fx), Math.round(fy) + 1, end === 'w' ? 4 : 2, 2);
}

function hero(phase: number | null, jump = false, breathe = 0): Sprite {
  const [c, ctx] = canvas(HERO.w, HERO.h);
  const run = phase !== null;
  const swing = run ? Math.sin(phase) : 0;
  const bob = run ? Math.round(Math.abs(Math.cos(phase))) : breathe;
  const leg = (s: number, lift: number, color: string) => {
    const a = jump ? 0.9 * s : 0.85 * s;
    const bend = jump ? 1.1 : run ? Math.max(0, lift) * 1.5 + 0.1 : 0;
    limb(ctx, 10 + (color === 'P' ? -1 : 1), 20 + (run ? bob : 0), a, a - bend, 3.2, color, 'w');
  };
  const lift = run ? Math.cos(phase) : 0;
  limb(ctx, 12, 14 + bob, run || jump ? -swing * 1.1 + 0.3 : 0.1, run || jump ? -swing * 1.1 + 1.5 : 0.25, 2.6, 'd', 'S');
  leg(-swing, -lift, 'P');
  leg(swing || (jump ? 0.7 : 0), lift, 'p');
  plot(ctx, body, 3, 12 + bob);
  plot(ctx, head, 3, bob);
  limb(ctx, 9, 14 + bob, run ? swing * 1.2 : jump ? -1.2 : 0, run ? swing * 1.2 + 1.3 : jump ? -1.8 : 0.2, 2.8, 'T', 's');
  return c;
}

export const heroRun = () => Array.from({ length: 8 }, (_, i) => hero((i / 8) * Math.PI * 2));
export const heroIdle = () => [hero(null, false, 0), hero(null, false, 1)];
export const heroJump = () => hero(null, true);

export function cab(wheel: number): Sprite {
  const [c, x] = canvas(62, 28);
  const box = (color: string, a: number, b: number, w: number, h: number) => { x.fillStyle = colors[color]; x.fillRect(a, b, w, h); };
  box('k', 15, 2, 28, 1); box('k', 12, 3, 34, 3); box('k', 9, 6, 41, 6); box('k', 1, 11, 58, 12); box('k', 0, 13, 61, 8);
  box('k', 24, 0, 11, 2); box('y', 25, 0, 9, 2);
  box('o', 15, 3, 28, 2); box('o', 12, 5, 34, 1);
  box('B', 13, 6, 14, 6); box('B', 30, 6, 13, 6); box('w', 15, 6, 3, 6); box('w', 32, 6, 3, 6); box('b', 43, 7, 4, 5);
  box('o', 2, 12, 56, 9); box('O', 2, 18, 56, 3); box('y', 2, 12, 56, 1);
  for (let i = 0; i < 28; i++) box(i % 2 ? 'k' : 'w', 2 + i * 2, 15 + (i % 2), 2, 1), box(i % 2 ? 'w' : 'k', 2 + i * 2, 16, 2, 1);
  box('k', 28, 12, 1, 8); box('y', 57, 13, 3, 4); box('r', 1, 13, 2, 4); box('g', 1, 20, 59, 2);
  for (const w of [9, 43]) {
    box('k', w, 18, 11, 9); box('k', w + 1, 17, 9, 11); box('G', w + 3, 20, 5, 5);
    box('w', w + (wheel % 2 ? 5 : 3), wheel % 2 ? 20 : 22, wheel % 2 ? 1 : 5, wheel % 2 ? 5 : 1);
  }
  return c;
}

export const coins = () => [
  sprite(['..kkkkk..', '.koooook.', 'koyyoooOk', 'koyoooOOk', 'koyoooOOk', 'koyoooOOk', 'koooooOOk', '.koOOOOk.', '..kkkkk..']),
  sprite(['...kkk...', '..kooOk..', '..kyoOk..', '..kyoOk..', '..kyoOk..', '..kyoOk..', '..kooOk..', '..koOOk..', '...kkk...']),
  sprite(['....k....', '...koOk..', '...koOk..', '...koOk..', '...koOk..', '...koOk..', '...koOk..', '...koOk..', '....k....']),
];

export const palm = () => {
  const [c, x] = canvas(44, 66);
  for (let i = 0; i < 46; i++) {
    const px = Math.round(20 + Math.sin(i / 22) * 5);
    x.fillStyle = colors.k; x.fillRect(px - 1, 65 - i, 6, 1);
    x.fillStyle = i % 5 < 2 ? '#7d2f4a' : '#5b1f3f'; x.fillRect(px, 65 - i, 4, 1);
  }
  for (const [dx, drop] of [[-1, 0.9], [-0.95, 0.35], [-0.5, -0.1], [0.5, -0.1], [0.95, 0.35], [1, 0.9]]) {
    for (let i = 0; i < 20; i++) {
      const px = 25 + dx * i, py = 18 + drop * i * 0.4 + (i * i) / 34 - Math.sin(i / 6) * 5;
      x.fillStyle = '#2a0f33'; x.fillRect(Math.round(px) - 1, Math.round(py), 3, 4 - (i >> 3));
      x.fillStyle = i % 3 ? '#8a2f55' : '#c04a5c'; x.fillRect(Math.round(px), Math.round(py), 2, 2);
    }
  }
  return c;
};

/** A stone or metal pillar that hides the seam between two worlds. */
export const gate = (dark: string, mid: string, light: string, glow: string) => {
  const h = 260;
  const [c, x] = canvas(34, h);
  x.fillStyle = '#05060f'; x.fillRect(0, 0, 34, h);
  x.fillStyle = dark; x.fillRect(2, 0, 30, h);
  for (let y = 0; y < h; y += 12) {
    x.fillStyle = mid; x.fillRect(3, y + 1, (y / 12) % 2 ? 12 : 18, 10); x.fillRect((y / 12) % 2 ? 17 : 23, y + 1, (y / 12) % 2 ? 14 : 8, 10);
    x.fillStyle = light; x.fillRect(3, y + 1, (y / 12) % 2 ? 12 : 18, 1); x.fillRect((y / 12) % 2 ? 17 : 23, y + 1, (y / 12) % 2 ? 14 : 8, 1);
  }
  x.fillStyle = '#05060f'; x.fillRect(11, h - 96, 12, 34);
  x.fillStyle = glow; x.fillRect(13, h - 94, 8, 30);
  return c;
};

export const flag = (wave: number) => {
  const [c, x] = canvas(40, 74);
  x.fillStyle = colors.k; x.fillRect(4, 0, 5, 74);
  x.fillStyle = colors.B; x.fillRect(5, 1, 2, 73);
  x.fillStyle = colors.b; x.fillRect(7, 1, 1, 73);
  x.fillStyle = colors.o; x.fillRect(4, 0, 5, 3);
  for (let i = 0; i < 28; i++) {
    const y = 6 + Math.round(Math.sin(i / 5 + wave) * 1.6);
    x.fillStyle = colors.T; x.fillRect(9 + i, y, 1, 18);
    x.fillStyle = colors.t; x.fillRect(9 + i, y, 1, 14);
  }
  x.fillStyle = colors.w;
  for (const [a, b, w, h] of [[16, 10, 2, 7], [22, 10, 2, 7], [18, 9, 4, 1], [18, 13, 4, 1]]) x.fillRect(a, b, w, h);
  return c;
};

/** A small flying car, with a light trail behind it. */
export const flyer = (body: string, light: string) => {
  const [c, x] = canvas(34, 7);
  const box = (color: string, a: number, b: number, w: number, h: number) => { x.fillStyle = color; x.fillRect(a, b, w, h); };
  for (let i = 0; i < 16; i++) { x.globalAlpha = i / 18; box(light, i, 4, 1, 1); }
  x.globalAlpha = 1;
  box('#05060f', 16, 1, 17, 5); box(body, 17, 3, 15, 2); box(body, 20, 1, 8, 2); box('#a8e1f5', 23, 1, 4, 2);
  box(light, 16, 3, 1, 2); box('#fff3a8', 32, 3, 1, 1); box(light, 19, 6, 3, 1); box(light, 27, 6, 3, 1);
  return c;
};
