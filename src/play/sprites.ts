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
