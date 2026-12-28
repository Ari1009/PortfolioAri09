import { bmw } from '../play/me';

export type Room = 'flat' | 'office' | 'control' | 'workshop' | 'vault' | 'papers' | 'belt' | 'arcade' | 'servers' | 'studio' | 'lobby' | 'basement';
export const ROOM_H = 84;
const FLOOR = 78;

type Box = (color: string, x: number, y: number, w: number, h: number) => void;
interface Scene { box: Box; ctx: CanvasRenderingContext2D; w: number; t: number }

const rand = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
const every = (w: number, step: number, draw: (x: number, i: number) => void) => { for (let i = 0; i * step < w; i++) draw(i * step, i); };

function plant({ box }: Scene, x: number) {
  box('#7a3b2a', x + 3, FLOOR - 9, 9, 9); box('#9c5038', x + 2, FLOOR - 10, 11, 3);
  for (const [a, h] of [[0, 9], [3, 15], [6, 19], [9, 14], [12, 8]]) { box('#0f5a3c', x + a, FLOOR - 10 - h, 3, h); box('#2fa565', x + a, FLOOR - 10 - h, 1, h - 2); }
}
function lamp({ box }: Scene, x: number, color: string) {
  box('#05060f', x, 0, 1, 10); box('#10142e', x - 7, 10, 15, 3); box(color, x - 6, 13, 13, 1);
}
function screen({ box, t }: Scene, x: number, y: number, w: number, h: number, seed: number, on = '#19d3b8') {
  box('#05060f', x, y, w, h); box('#0d1a3f', x + 1, y + 1, w - 2, h - 2);
  for (let i = 0; i * 3 + 4 < h; i++) box(i % 3 ? '#3f5fc0' : on, x + 3, y + 3 + i * 3, 2 + Math.floor(rand(seed + i + Math.floor(t * 1.5)) * (w - 8)), 1);
}

const scenes: Record<Room, (s: Scene) => void> = {
  flat(s) {
    const { box, w } = s;
    const x = w * 0.08;
    box('#05060f', x, 18, 50, 36); box('#141a55', x + 2, 20, 46, 32); // window with a view
    for (let i = 0; i < 8; i++) { const h = 8 + rand(i) * 18; box('#0a0d30', x + 3 + i * 5.6, 52 - h, 5, h); if (rand(i + 5) > 0.3) box('#ffc21a', x + 5 + i * 5.6, 48 - h / 2, 1, 1); }
    box('#05060f', x + 24, 18, 2, 36);
    const d = Math.max(x + 62, w * 0.36); // desk with a drawing tablet
    box('#05060f', d, 56, 76, 5); box('#8a4a6d', d, 56, 76, 2); box('#3a1a3d', d + 4, 61, 4, 17); box('#3a1a3d', d + 68, 61, 4, 17);
    screen(s, d + 8, 32, 32, 20, 3); box('#05060f', d + 21, 52, 6, 4);
    box('#0c102c', d + 46, 50, 22, 5); box('#ff7ac0', d + 48, 51, 14, 1); box('#e8f1ff', d + 62, 44, 2, 8);
    plant(s, d + 84);
    const b = d + 112; // bookshelf
    if (b + 46 < w) { box('#2a1233', b, 14, 46, 64); for (let r = 0; r < 4; r++) { box('#12071b', b + 2, 17 + r * 15, 42, 12); for (let i = 0; i < 9; i++) if (rand(r * 9 + i) > 0.15) box(['#ff5a4d', '#19d3b8', '#ffc21a', '#a8e1f5', '#ff7ac0'][Math.floor(rand(r * 7 + i) * 5)], b + 3 + i * 4.5, 20 + r * 15 + rand(i + r) * 3, 3, 9); } }
    if (b + 90 < w) { box('#2c3150', b + 62, 72, 18, 2); box('#05060f', b + 58, 67, 5, 11); box('#05060f', b + 79, 67, 5, 11); } // dumbbell
  },
  office(s) {
    const { box, w, t } = s;
    every(w, 92, (x, i) => {
      box('#07131f', x + 8, 16, 34, 26); box('#1b4f7d', x + 10, 18, 30, 22); // window blinds
      for (let r = 0; r < 5; r++) box('#2f79b5', x + 10, 20 + r * 4, 30, 1);
      box('#07131f', x + 6, 58, 66, 4); box('#4a84b5', x + 6, 58, 66, 1); box('#0a2238', x + 10, 62, 4, 16); box('#0a2238', x + 64, 62, 4, 16);
      screen(s, x + 14, 36, 30, 18, i * 13 + 5, i % 2 ? '#ffc21a' : '#19d3b8'); box('#07131f', x + 27, 54, 5, 4);
      box('#e8f1ff', x + 50, 53, 4, 5); if (Math.floor(t * 2 + i) % 3) box('#9fc4e6', x + 51 + (Math.floor(t * 2 + i) % 2), 49, 1, 3); // coffee
      if (i % 2) plant(s, x + 76);
    });
  },
  control(s) {
    const { box, w, t, ctx } = s;
    every(w, 27, (x, i) => { // server racks
      box('#050a24', x + 2, 8, 22, 70); box('#122a6b', x + 3, 9, 20, 1);
      for (let r = 0; r < 9; r++) { box('#0c1a4d', x + 4, 13 + r * 7, 18, 5); box(rand(i * 11 + r + Math.floor(t * 3)) > 0.4 ? '#19d3b8' : '#0c4a55', x + 6, 15 + r * 7, 2, 1); box(rand(i * 17 + r + Math.floor(t * 2)) > 0.6 ? '#ffc21a' : '#4a3a10', x + 10, 15 + r * 7, 2, 1); box('#1d3a86', x + 14, 15 + r * 7, 6, 1); }
    });
    const c = Math.min(w - 84, w * 0.6);
    box('#050a24', c - 8, 48, 92, 30); box('#ffc21a', c - 8, 76, 92, 2); // charging bay
    ctx.drawImage(car ??= bmw(0), Math.round(c), FLOOR - 25);
    box(Math.floor(t * 2) % 2 ? '#19d3b8' : '#0c5560', c + 76, 52, 4, 4);
    box('#05060f', w * 0.08, 58, 84, 4); screen(s, w * 0.08 + 6, 34, 34, 22, 9); screen(s, w * 0.08 + 44, 34, 34, 22, 21, '#ff5a4d'); box('#1d3a86', w * 0.08 + 6, 62, 4, 16); box('#1d3a86', w * 0.08 + 74, 62, 4, 16);
  },
  workshop(s) {
    const { box, w, t } = s;
    every(w, 40, (x) => { box('#04262e', x, 6, 38, 34); for (let i = 0; i < 6; i++) box('#0a4a52', x + 4 + i * 6, 10, 1, 26); });
    const tools = ['#a8e1f5', '#ffc21a', '#ff5a4d', '#a8e1f5'];
    every(w, 52, (x, i) => { box(tools[i % 4], x + 10, 14, 3, 16); box('#5b7f99', x + 8, 12, 7, 5); box('#ffc21a', x + 26, 14, 10, 3); box('#7a4a2b', x + 30, 17, 3, 14); });
    box('#05060f', w * 0.06, 54, w * 0.5, 5); box('#0f8f86', w * 0.06, 54, w * 0.5, 2); box('#063a42', w * 0.06 + 6, 59, 5, 19); box('#063a42', w * 0.56 - 12, 59, 5, 19);
    const arm = Math.sin(t * 1.4) * 14, a = w * 0.34; // robot arm
    box('#ff8a4a', a, 38, 6, 16); box('#ff8a4a', a + Math.min(0, arm), 34, Math.abs(arm) + 6, 5); box('#a8e1f5', a + arm + 1, 39, 3, 9); if (Math.floor(t * 6) % 3) box('#fff3a8', a + arm + 1, 49, 3, 3);
    for (let i = 0; i < 3; i++) { const g = w * 0.7 + i * 20, turn = Math.floor(t * 4 + i) % 2; box('#05060f', g, 52, 16, 16); box('#19d3b8', g + 2, 54, 12, 12); box('#063a42', g + 6, 58, 4, 4); if (turn) { box('#19d3b8', g + 7, 50, 2, 20); box('#19d3b8', g - 2, 59, 20, 2); } else { box('#19d3b8', g, 52, 3, 3); box('#19d3b8', g + 13, 52, 3, 3); box('#19d3b8', g, 65, 3, 3); box('#19d3b8', g + 13, 65, 3, 3); } box('#063a42', g + 6, 58, 4, 4); }
  },
  vault(s) {
    const { box, w, t, ctx } = s;
    every(w, 15, (x, i) => { for (let r = 0; r < 5; r++) { box('#0b3b30', x + 1, 6 + r * 14, 13, 12); box('#14604c', x + 1, 6 + r * 14, 13, 1); box((i * 5 + r) % 7 ? '#c9a23a' : '#ffe08a', x + 7, 11 + r * 14, 2, 2); } });
    const cx = Math.round(w * 0.68), cy = 42; // the vault door
    const ring = (r: number, c: string) => { for (let y = -r; y <= r; y++) { const h = Math.round(Math.sqrt(r * r - y * y)); box(c, cx - h, cy + y, h * 2, 1); } };
    ring(35, '#041a15'); ring(33, '#7d95a5'); ring(29, '#4b6070'); ring(24, '#93abba'); ring(13, '#4b6070');
    for (let i = 0; i < 12; i++) box('#041a15', cx + Math.cos((i / 12) * 6.283) * 28 - 1, cy + Math.sin((i / 12) * 6.283) * 28 - 1, 3, 3);
    ctx.fillStyle = '#ffc21a';
    for (let k = 0; k < 3; k++) for (let r = -11; r <= 11; r++) box('#ffc21a', cx + Math.cos(t * 0.6 + k * 1.047) * r - 1, cy + Math.sin(t * 0.6 + k * 1.047) * r - 1, 2, 2);
    const j = w * 0.16; // cookie jar
    box('#041a15', j - 6, 60, 46, 3); box('#0b3b30', j - 2, 63, 38, 15); box('#a8e1f5', j + 6, 38, 22, 22); box('#d9f4ff', j + 8, 40, 2, 16); box('#ff5a4d', j + 4, 34, 26, 5);
    for (let i = 0; i < 6; i++) { const x = j + 9 + (i % 3) * 6, y = 53 - (i / 3 | 0) * 6; box('#c98a45', x, y, 6, 5); box('#5b2f14', x + 1, y + 1, 1, 1); box('#5b2f14', x + 4, y + 3, 1, 1); }
  },
  papers(s) {
    const { box, w, t } = s;
    every(w * 0.42, 24, (x, i) => { box('#2a110c', x + 2, 24, 21, 54); for (let r = 0; r < 4; r++) { box('#9a4b32', x + 4, 26 + r * 13, 17, 11); box('#c96a45', x + 4, 26 + r * 13, 17, 1); box('#2a110c', x + 10, 31 + r * 13, 5, 2); } if (i % 2) box('#f3e4cf', x + 5, 20, 14, 4); });
    const m = w * 0.52, run = (t * 26) % 70; // scanner: paper in, data out
    box('#f3e4cf', m - 20 + Math.min(run, 32), 47, 14, 3);
    box('#1a0a12', m, 34, 50, 44); box('#54303a', m + 1, 35, 48, 6); box('#19d3b8', m + 4, 48, 42, 2); box(Math.floor(t * 5) % 2 ? '#19d3b8' : '#a8e1f5', m + 6 + ((t * 30) % 36), 47, 4, 4); box('#ff5a4d', m + 40, 37, 4, 2);
    for (let i = 0; i < 9; i++) { const x = m + 52 + ((t * 26 + i * 14) % Math.max(20, w - m - 52)); box(i % 2 ? '#19d3b8' : '#ffc21a', x, 45 + (i % 3) * 3, 5, 1); }
    for (let i = 0; i < 3; i++) { const x = w - 30, y = 62 - i * 15; box('#1a0a12', x, y, 24, 13); box('#ff8a4a', x + 2, y + 2, 20, 1); box(rand(i + Math.floor(t * 4)) > 0.5 ? '#ffc21a' : '#5b2f14', x + 4, y + 7, 3, 2); box('#54303a', x + 10, y + 7, 10, 2); }
  },
  belt(s) {
    const { box, w, t } = s;
    every(w, 60, (x) => { box('#130a3d', x + 6, 4, 46, 26); box('#2d1c80', x + 8, 6, 42, 1); box('#0b0528', x + 28, 4, 2, 26); });
    box('#05060f', 0, 62, w, 5); box('#3d2ba0', 0, 62, w, 1); every(w + 12, 12, (x) => box('#6a53e0', x - ((t * 14) % 12), 64, 6, 1)); every(w, 46, (x) => box('#130a3d', x + 16, 67, 6, 11));
    for (let i = 0; i < Math.ceil(w / 54) + 1; i++) { // crates, stamped as they pass the press
      const x = ((i * 54 - t * 14) % (w + 54) + w + 54) % (w + 54) - 30, done = x < w * 0.5;
      box('#4a2a16', x, 44, 22, 18); box('#c98a45', x + 1, 45, 20, 16); box('#8a5a2a', x + 1, 52, 20, 1); box('#8a5a2a', x + 7, 45, 1, 16); box('#8a5a2a', x + 14, 45, 1, 16);
      if (done) { box('#19d3b8', x + 6, 48, 10, 9); box('#063a42', x + 8, 52, 2, 2); box('#063a42', x + 10, 54, 1, 1); box('#063a42', x + 11, 50, 2, 4); } else box('#ffc21a', x + 8, 50, 6, 5);
    }
    const p = Math.max(0, Math.sin(t * 1.63)) * 9; box('#05060f', w * 0.5 - 4, 0, 8, 22 + p); box('#6a53e0', w * 0.5 - 12, 22 + p, 24, 8); box('#a8e1f5', w * 0.5 - 12, 29 + p, 24, 2);
  },
  arcade(s) {
    const { box, w, t } = s;
    every(w, 16, (x, i) => { box((i + Math.floor(t * 3)) % 3 ? '#4a1050' : '#ffc21a', x + 6, 6 + (i % 2) * 4, 3, 3); });
    every(w, 12, (x, i) => { box(i % 2 ? '#5b1a6b' : '#2a0b35', x, 72, 12, 6); });
    const c = w * 0.74; // claw machine
    box('#05060f', c, 18, 44, 56); box('#ff3fa4', c + 1, 19, 42, 9); box('#fff3a8', c + 8, 22, 28, 2); box('#1c1560', c + 3, 30, 38, 26); const k = Math.sin(t) * 13; box('#a8e1f5', c + 21 + k, 30, 1, 8); box('#a8e1f5', c + 19 + k, 38, 5, 2); for (let i = 0; i < 8; i++) box(['#ff5a4d', '#19d3b8', '#ffc21a'][i % 3], c + 5 + i * 4.4, 50 - (i % 2) * 3, 4, 5); box('#ff3fa4', c + 3, 57, 38, 14); box('#05060f', c + 28, 62, 9, 6);
    box('#05060f', w * 0.1, 40, 62, 34); box('#7a2f86', w * 0.1 + 2, 42, 58, 6); box('#ffc21a', w * 0.1 + 6, 52, 12, 14); box('#ff5a4d', w * 0.1 + 24, 52, 12, 14); box('#19d3b8', w * 0.1 + 42, 52, 12, 14); // prize counter
    box('#05060f', w * 0.44, 58, 20, 3); box('#ff3fa4', w * 0.44, 57, 20, 2); box('#a8e1f5', w * 0.44 + 9, 61, 2, 15);
  },
  servers(s) {
    const { box, w, t } = s;
    every(w, 34, (x, i) => { box('#0a1626', x, 0, 34, 78); box('#1d3a55', x + 4, 6, 26, 66); for (let r = 0; r < 8; r++) { box('#0a1626', x + 6, 9 + r * 8, 22, 6); for (let k = 0; k < 4; k++) box(rand(i * 31 + r * 5 + k + Math.floor(t * 4 + rand(r + i) * 5)) > 0.45 ? ['#19d3b8', '#a8e1f5', '#ffc21a', '#ff7ac0'][k] : '#16324a', x + 8 + k * 4, 11 + r * 8, 2, 2); } });
    for (let i = 0; i < 5; i++) { const y = 20 + Math.sin((t * 1.2) + i) * 2; box('#a8e1f5', w * 0.2 * i + 24, y + 54, 14, 1); }
    const r = ((t * 12) % (w + 30)) - 20; box('#dfe8fb', r, 62, 16, 12); box('#05060f', r + 3, 65, 10, 4); box('#19d3b8', r + (Math.floor(t * 2) % 2 ? 4 : 9), 66, 2, 2); box('#3f8fc0', r + 7, 57, 1, 5); box('#ff5a4d', r + 6, 55, 3, 2); box('#05060f', r + 1, 74, 4, 4); box('#05060f', r + 11, 74, 4, 4);
  },
  studio(s) {
    const { box, w, t } = s;
    const e = w * 0.12; // easel
    box('#8a5a2a', e + 4, 20, 2, 58); box('#8a5a2a', e + 34, 20, 2, 58); box('#8a5a2a', e, 58, 40, 3); box('#fffaf0', e + 3, 24, 34, 34); box('#33204a', e + 10, 30, 18, 12); box('#e8b48a', e + 13, 36, 12, 11); box('#05060f', e + 15, 40, 2, 2); box('#05060f', e + 21, 40, 2, 2); box('#19d3b8', e + 9, 49, 20, 9);
    box('#8a5a2a', w * 0.42, 60, 70, 3); box('#a8744a', w * 0.42 + 4, 63, 3, 15); box('#a8744a', w * 0.42 + 62, 63, 3, 15);
    ['#ff5a4d', '#19d3b8', '#ffc21a', '#3f8fc0', '#ff7ac0'].forEach((c, i) => { box('#fffaf0', w * 0.42 + 6 + i * 10, 53, 7, 7); box(c, w * 0.42 + 6 + i * 10, 53, 7, 3); });
    box('#5b4a3a', w * 0.42 + 57, 48, 9, 12); box('#e8b48a', w * 0.42 + 59, 40, 1, 8); box('#ff5a4d', w * 0.42 + 63, 38, 1, 10);
    const cx = w * 0.82, tail = Math.floor(t * 2) % 2; // the cat from Sumistration
    box('#05060f', cx, 62, 26, 16); box('#fffaf0', cx + 1, 63, 24, 14); box('#05060f', cx + 14, 50, 16, 15); box('#fffaf0', cx + 15, 52, 14, 12); box('#05060f', cx + 14, 47, 4, 5); box('#05060f', cx + 26, 47, 4, 5); box('#05060f', cx + 18, 56, 2, 3); box('#05060f', cx + 24, 56, 2, 3); box('#ff7ac0', cx + 21, 60, 2, 1); box('#05060f', cx - 5, tail ? 58 : 62, 6, 4); box('#05060f', cx - 6, tail ? 52 : 57, 3, 8);
  },
  lobby(s) {
    const { box, w, t, ctx } = s;
    const d = w * 0.68; // glass doors with the street outside
    box('#1c1206', d - 4, 10, 88, 68); box('#141a55', d, 14, 80, 64); every(80, 9, (x, i) => { const h = 16 + rand(i + 3) * 26; box('#0a0d30', d + x, 62 - h, 8, h); if (i % 2) box('#ff3fa4', d + x + 2, 50 - h / 2, 2, 2); }); box('#23244a', d, 62, 80, 16); box('#ffc21a', d + 6, 70, 12, 1); box('#ffc21a', d + 34, 70, 12, 1); box('#ffc21a', d + 60, 70, 12, 1);
    ctx.save(); ctx.beginPath(); ctx.rect(d, 14, 80, 64); ctx.clip(); ctx.drawImage(car ??= bmw(0), Math.round(d - 76 + ((t * 24) % 220)), 48); ctx.restore();
    box('#1c1206', d + 39, 14, 2, 64); box('#ffc21a', d + 35, 44, 2, 8); box('#ffc21a', d + 43, 44, 2, 8);
    const r = w * 0.2; // reception robot
    box('#a8e1f5', r + 24, 28, 20, 14); box('#05060f', r + 27, 32, 14, 6); box('#19d3b8', r + (Math.floor(t * 0.7) % 2 ? 29 : 31), 34, 3, 2); box('#19d3b8', r + (Math.floor(t * 0.7) % 2 ? 36 : 38), 34, 3, 2); box('#3f8fc0', r + 33, 23, 2, 5); box('#ff5a4d', r + 32, 21, 4, 3); box('#3f8fc0', r + 26, 42, 16, 12);
    const wave = Math.floor(t * 3) % 2; box('#a8e1f5', r + 46, wave ? 32 : 36, 4, 12);
    box('#1c1206', r - 6, 52, 86, 26); box('#c98a45', r - 6, 52, 86, 4); box('#8a5a2a', r - 2, 60, 78, 14); box('#ffc21a', r + 34, 48, 8, 4);
    plant(s, w * 0.04);
  },
  basement(s) {
    const { box, w, t } = s;
    every(w, 44, (x, i) => { box('#05060f', x + 4, 12, 34, 66); box(['#ff3fa4', '#19d3b8', '#ffc21a'][i % 3], x + 5, 13, 32, 9); box('#fff', x + 10, 16, 22, 2); box('#0d1a3f', x + 8, 26, 26, 20); const y = Math.floor((t * 5 + i * 3) % 14); box('#19d3b8', x + 11 + ((i * 7 + Math.floor(t * 4)) % 18), 28 + y, 3, 3); box('#ffc21a', x + 12 + Math.abs(Math.sin(t + i)) * 14, 42, 7, 2); box(['#8a1f5b', '#0c5560', '#8a5a06'][i % 3], x + 5, 48, 32, 8); box('#ff5a4d', x + 12, 50, 3, 3); box('#a8e1f5', x + 24, 50, 3, 3); box('#141a55', x + 7, 58, 28, 18); });
  },
};
let car: HTMLCanvasElement | undefined;

export function drawRoom(ctx: CanvasRenderingContext2D, room: Room, w: number, t: number, wood: [string, string]) {
  ctx.clearRect(0, 0, w, ROOM_H);
  const box: Box = (color, x, y, bw, bh) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.round(bw), Math.round(bh)); };
  const scene = { box, ctx, w, t };
  scenes[room](scene);
  if (room !== 'basement' && room !== 'servers') every(w, 130, (x) => lamp(scene, Math.round(x + 65), '#fff3a8'));
  box(wood[0], 0, FLOOR, w, ROOM_H - FLOOR);
  box(wood[1], 0, FLOOR, w, 1);
}
