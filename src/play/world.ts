import cyber2 from '../assets/cyber-2.png';
import cyber3 from '../assets/cyber-3.png';
import cyberGround from '../assets/cyber-ground.png';
import forest3 from '../assets/forest-3.png';
import forest4 from '../assets/forest-4.png';
import forestGround from '../assets/forest-ground.png';
import retro2 from '../assets/retro-2.png';
import retro3 from '../assets/retro-3.png';
import retro4 from '../assets/retro-4.png';
import { sound } from './sound';
import { bmw, change, heroIdle, heroJump, heroRun, outfits } from './me';
import { canvas, coins, flag, gate, palm, type Sprite } from './sprites';

export type Theme = 'forest' | 'dusk' | 'network' | 'city' | 'street' | 'roof';
export interface Zone { theme: Theme; start: number; end: number }
export interface Coin { x: number; up: number; label: string; taken: boolean }

export const GROUND = 26; // depth of the ground, in art pixels
export const artScale = (height: number) => Math.min(5, Math.max(2, Math.round(height / 256)));

interface Layer { src: string; speed: number; drop?: number }
interface Look { sky: string[]; layers: Layer[]; ground: string | null; under: string; motes: string[] }

const looks: Record<Theme, Look> = {
  forest: { sky: ['#222000'], layers: [{ src: forest3, speed: 0.2 }, { src: forest4, speed: 0.5 }], ground: forestGround, under: '#5a3036', motes: ['#7fbf5a', '#3f8f4a', '#e8e6a0'] },
  dusk: { sky: ['#1d0b2e', '#3b1141', '#6b1c4d', '#a5304c', '#dd5a3f', '#f98d48', '#ffc069'], layers: [{ src: retro3, speed: 0.3 }], ground: null, under: '#7c3140', motes: ['#ffc069', '#f98d48'] },
  network: { sky: ['#042c44'], layers: [{ src: retro2, speed: 0.25 }], ground: cyberGround, under: '#04080e', motes: ['#19d3b8', '#a8e1f5', '#0c8f86'] },
  city: { sky: ['#03031a', '#07062b', '#100a40', '#1f0f57'], layers: [{ src: cyber2, speed: 0.12 }, { src: cyber3, speed: 0.38 }], ground: null, under: '#0b0a1c', motes: ['#5b6fd6', '#3a479c'] },
  street: { sky: ['#0a0307', '#1c0710', '#38101c'], layers: [{ src: retro4, speed: 0.45 }], ground: null, under: '#1b070d', motes: ['#ffb14a', '#ff7a3c'] },
  roof: { sky: ['#02030f', '#060a24', '#0b1538', '#12224d'], layers: [{ src: cyber2, speed: 0.1, drop: 46 }], ground: cyberGround, under: '#04080e', motes: ['#ffffff', '#a8e1f5'] },
};

const load = (src: string) => new Promise<HTMLImageElement>((done, fail) => {
  const img = new Image();
  img.onload = () => done(img);
  img.onerror = fail;
  img.src = src;
});

interface Built { sky: Sprite; layers: { art: Sprite; speed: number; y: number }[]; floor: Sprite }
interface Mote { x: number; y: number; z: number }

export class World {
  cam = 0;
  zones: Zone[] = [];
  coins: Coin[] = [];
  onCoin: (index: number) => void = () => {};
  onFrame: (cam: number) => void = () => {};

  private ctx: CanvasRenderingContext2D;
  private images = new Map<string, HTMLImageElement>();
  private built = new Map<Theme, Built>();
  private art!: { me: { run: Sprite[]; idle: Sprite[]; jump: Sprite }[]; car: Sprite[]; empty: Sprite[]; coin: Sprite[]; palm: Sprite; gates: Sprite[]; flags: Sprite[] };
  private w = 0;
  private h = 0;
  private s = 3;
  private raf = 0;
  private last = 0;
  private time = 0;
  private speed = 0;
  private stride = 0;
  private facing = 1;
  private up = 0;
  private rise = 0;
  private motes: Mote[] = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() }));
  private pops: { text: string; x: number; y: number; age: number }[] = [];
  private trips: { x: number; y: number; v: number; c: string }[] = [];
  private tripAge = 0;
  private wear = -1;
  private wore = 0;
  private swap = 1; // 1 means the change of clothes is over
  private seat = -1; // 0 on foot, 1 in the car
  private side = -1; // the car arrives from behind and leaves ahead

  constructor(private el: HTMLCanvasElement, private still: boolean) {
    this.ctx = el.getContext('2d', { alpha: false })!;
  }

  async load() {
    const all = [...new Set(Object.values(looks).flatMap((l) => [...l.layers.map((x) => x.src), ...(l.ground ? [l.ground] : [])]))];
    await Promise.all(all.map(async (src) => this.images.set(src, await load(src))));
  }

  /** Scale every picture once, so a frame is only a few plain copies. */
  resize(w: number, h: number) {
    const s = artScale(h);
    this.w = w;
    this.h = h;
    this.s = s;
    this.el.width = w;
    this.el.height = h;
    this.ctx.imageSmoothingEnabled = false;
    const big = (a: CanvasImageSource & { width: number; height: number }, k = s) => {
      const [c, x] = canvas(a.width * k, a.height * k);
      x.drawImage(a, 0, 0, c.width, c.height);
      return c;
    };
    // I'm drawn finer than the rest, so I'm scaled up less.
    const me = (a: Sprite) => big(a, Math.max(1, Math.round(s * 0.6)));
    const floorY = h - GROUND * s;
    this.built.clear();
    for (const [name, look] of Object.entries(looks) as [Theme, Look][]) {
      const [sky, sx] = canvas(1, h);
      look.sky.forEach((color, i) => {
        sx.fillStyle = color;
        const top = Math.round((floorY * i) / look.sky.length / s) * s;
        sx.fillRect(0, top, 1, h - top);
      });
      const layers = look.layers.map(({ src, speed, drop = 0 }) => {
        const art = big(this.images.get(src)!);
        return { art, speed, y: floorY - art.height + drop * s };
      });
      this.built.set(name, { sky, layers, floor: big(this.makeFloor(name, look)) });
    }
    this.art = {
      me: outfits.map((_, i) => ({ run: heroRun(i).map(me), idle: heroIdle(i).map(me), jump: me(heroJump(i)) })),
      car: [bmw(0, true), bmw(1, true)].map((a) => big(a)), empty: [bmw(0), bmw(1)].map((a) => big(a)), coin: coins().map((a) => big(a)), palm: big(palm()),
      gates: [['#2b2350', '#4a2d57', '#f98d48', '#ffc069'], ['#0a3a4c', '#0c5560', '#19d3b8', '#a8e1f5'], ['#15133f', '#2a1c6b', '#ff3fa4', '#ffc21a'], ['#2a0c18', '#4a1622', '#ff7a3c', '#ffc21a'], ['#0b1538', '#1b2c63', '#a8e1f5', '#ffffff']].map(([a, b, c, d]) => big(gate(a, b, c, d))),
      flags: Array.from({ length: 6 }, (_, i) => big(flag((i / 6) * Math.PI * 2))),
    };
  }

  private makeFloor(name: Theme, look: Look): Sprite {
    const [c, x] = canvas(64, GROUND);
    x.fillStyle = look.under;
    x.fillRect(0, 0, 64, GROUND);
    if (look.ground) {
      const tile = this.images.get(look.ground)!;
      for (let i = 0; i < 64; i += tile.width) {
        x.drawImage(tile, i, 0);
        x.drawImage(tile, 0, 8, tile.width, 8, i, 16, tile.width, 8);
      }
    } else if (name === 'dusk') {
      x.fillStyle = '#ffb765'; x.fillRect(0, 0, 64, 2);
      x.fillStyle = '#e07b4c'; x.fillRect(0, 2, 64, 5);
      x.fillStyle = '#a94a45';
      for (let i = 0; i < 64; i++) x.fillRect(i, 6 + Math.round(Math.sin(i / 5.1) * 1.4), 1, 5);
      x.fillStyle = '#5c2338';
      for (const [a, b] of [[6, 14], [22, 19], [39, 13], [52, 21]]) x.fillRect(a, b, 5, 2);
    } else if (name === 'city') {
      x.fillStyle = '#4d5ac9'; x.fillRect(0, 0, 64, 1);
      x.fillStyle = '#23244a'; x.fillRect(0, 1, 64, 4);
      x.fillStyle = '#14142e'; x.fillRect(0, 5, 64, 21);
      x.fillStyle = '#ffc21a'; x.fillRect(4, 14, 22, 2); x.fillRect(36, 14, 22, 2);
    } else {
      for (let r = 0; r < 4; r++) {
        for (let i = 0; i < 4; i++) {
          x.fillStyle = r ? '#421423' : '#6b2130'; x.fillRect(i * 16 + (r % 2 ? 8 : 0), r * 7, 15, 6);
        }
      }
      x.fillStyle = '#ff9a4a'; x.fillRect(0, 0, 64, 1);
    }
    return c;
  }

  start() {
    if (this.raf) return;
    this.last = performance.now();
    const tick = (now: number) => {
      this.raf = requestAnimationFrame(tick);
      // The first frame can carry a time from just before start().
      this.step(Math.max(0, Math.min(0.05, (now - this.last) / 1000)));
      this.last = now;
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  jump() {
    if (this.up > 0) return;
    this.rise = 215;
    this.up = 0.01;
    sound(300, 520, 0.12);
  }

  /** The load test, played out as pixels on the road. */
  launchTrips() {
    this.tripAge = 0.001;
    this.trips = Array.from({ length: 1000 }, () => ({
      x: -Math.random() * 1.4, y: Math.random(), v: 0.35 + Math.random() * 0.4, c: ['#ffc21a', '#19d3b8', '#ff5a4d', '#a8e1f5'][Math.floor(Math.random() * 4)],
    }));
  }

  private get heroX() {
    return Math.round(this.w * (this.w < 700 ? 0.42 : 0.3));
  }

  private step(dt: number) {
    this.time += dt;
    const before = this.cam;
    const gap = window.scrollY - this.cam;
    this.cam = this.still || Math.abs(gap) < 0.4 ? window.scrollY : this.cam + gap * (1 - Math.exp(-dt * 10));
    const moved = this.cam - before;
    this.speed += (moved / Math.max(dt, 0.001) - this.speed) * Math.min(1, dt * 14);
    if (Math.abs(this.speed) > 12) this.facing = Math.sign(this.speed);
    this.stride += Math.abs(moved) / this.s;
    if (this.up > 0) {
      this.up += this.rise * dt;
      this.rise -= 620 * dt;
      if (this.up <= 0) this.up = 0;
    }
    this.takeCoins(moved);
    this.draw(dt);
    this.onFrame(this.cam);
  }

  private takeCoins(moved: number) {
    const x = this.cam + this.heroX;
    const reach = 11 * this.s + Math.abs(moved);
    this.coins.forEach((coin, i) => {
      if (coin.taken || Math.abs(coin.x - x) > reach || Math.abs(coin.up - this.up - 12) > 17) return;
      coin.taken = true;
      this.pops.push({ text: coin.label, x: coin.x, y: coin.up, age: 0 });
      sound(880, 1320, 0.1);
      this.onCoin(i);
    });
  }

  private riding() {
    const city = this.zones.find((z) => z.theme === 'city');
    const x = this.cam + this.heroX;
    return !!city && x > city.start + 190 && x < city.end - 190;
  }

  private draw(dt: number) {
    const { ctx, w, h, s, cam } = this;
    const floorY = h - GROUND * s;
    const inView = this.zones.filter((z) => z.start < cam + w && z.end > cam);
    for (const z of inView) {
      const a = Math.max(0, Math.round(z.start - cam)), b = Math.min(w, Math.round(z.end - cam));
      const look = this.built.get(z.theme)!;
      ctx.save();
      ctx.beginPath();
      ctx.rect(a, 0, b - a, h);
      ctx.clip();
      ctx.drawImage(look.sky, a, 0, b - a, h);
      if (z.theme === 'dusk') this.disc(a + w * 0.72 - (cam - z.start) * 0.05, floorY - 120 * s, 26, '#ffe2a0');
      if (z.theme === 'roof') this.disc(w * 0.78, 62 * s, 15, '#dff3ff');
      for (const l of look.layers) this.repeat(l.art, (cam - z.start) * l.speed, l.y, a, b);
      if (z.theme === 'dusk') {
        for (let p = z.start + 260; p < z.end; p += 620) ctx.drawImage(this.art.palm, Math.round(p - cam), floorY - this.art.palm.height + s);
      }
      this.repeat(look.floor, cam - z.start, floorY, a, b);
      ctx.restore();
    }
    if (!this.still) this.drawMotes(dt, inView);
    this.zones.slice(1).forEach((z, i) => {
      const g = this.art.gates[i], x = Math.round(z.start - cam - g.width / 2);
      if (x < w && x > -g.width) ctx.drawImage(g, x, floorY - g.height + s);
    });
    const roof = this.zones.at(-1);
    if (roof) {
      const x = Math.round(roof.end - w * (w < 700 ? 0.3 : 0.2) - cam);
      if (x < w) ctx.drawImage(this.art.flags[this.still ? 0 : Math.floor(this.time * 8) % 6], x, floorY - this.art.flags[0].height + s);
    }
    this.drawCoins(floorY);
    this.drawTrips(dt, floorY);
    this.drawHero(dt, floorY);
    this.drawPops(dt, floorY);
  }

  private repeat(art: Sprite, offset: number, y: number, from: number, to: number) {
    const o = ((Math.round(offset) % art.width) + art.width) % art.width;
    // Anchored to the zone, so the picture never slides when a zone enters the view.
    for (let x = -o; x < to; x += art.width) if (x + art.width > from) this.ctx.drawImage(art, x, Math.round(y));
  }

  private disc(cx: number, cy: number, r: number, color: string) {
    const { ctx, s } = this;
    ctx.fillStyle = color;
    for (let y = -r; y <= r; y++) {
      const half = Math.round(Math.sqrt(r * r - y * y));
      ctx.fillRect(Math.round(cx) - half * s, Math.round(cy) + y * s, half * 2 * s, s);
    }
  }

  private drawMotes(dt: number, zones: Zone[]) {
    const { ctx, w, h, s, cam } = this;
    const drift = (this.speed * dt) / w;
    this.motes.forEach((m, i) => {
      const x = m.x * w;
      const zone = zones.find((z) => x + cam >= z.start && x + cam < z.end);
      if (!zone) { m.x = Math.random(); return; }
      const colors = looks[zone.theme].motes;
      ctx.fillStyle = colors[i % colors.length];
      const px = Math.round(x), py = Math.round(m.y * h * 0.86);
      if (zone.theme === 'city') {
        m.x -= 0.12 * dt; m.y += (1.1 + m.z * 0.5) * dt;
        ctx.fillRect(px, py, 1, 5 * s);
      } else if (zone.theme === 'network') {
        m.x += (0.12 + m.z * 0.3) * dt;
        ctx.fillRect(px, Math.round(py / (12 * s)) * 12 * s, (4 + Math.floor(m.z * 8)) * s, s);
      } else if (zone.theme === 'roof') {
        if ((this.time * (0.4 + m.z) + m.z * 9) % 2 > 0.3) ctx.fillRect(px, Math.round(m.y * h * 0.5), s, s);
      } else if (zone.theme === 'street') {
        m.y -= (0.05 + m.z * 0.08) * dt; m.x += Math.sin(this.time + m.z * 9) * 0.01 * dt;
        ctx.fillRect(px, py, s, s);
      } else {
        m.y += (0.05 + m.z * 0.06) * dt; m.x -= (0.03 + Math.sin(this.time * 1.5 + m.z * 9) * 0.03) * dt;
        ctx.fillRect(px, py, 2 * s, s);
      }
      m.x -= drift * (0.3 + m.z * 0.5);
      if (m.y > 1) { m.y = 0; m.x = Math.random(); }
      if (m.y < 0) { m.y = 1; m.x = Math.random(); }
      m.x = ((m.x % 1) + 1) % 1;
    });
  }

  private drawCoins(floorY: number) {
    const spin = this.still ? 0 : [0, 1, 2, 1][Math.floor(this.time * 7) % 4];
    const art = this.art.coin[spin];
    for (const c of this.coins) {
      const x = Math.round(c.x - this.cam - art.width / 2);
      if (!c.taken && x > -art.width && x < this.w) this.ctx.drawImage(art, x, Math.round(floorY - c.up * this.s - art.height / 2));
    }
  }

  private drawTrips(dt: number, floorY: number) {
    if (!this.trips.length) return;
    this.tripAge += dt;
    let busy = false;
    for (const t of this.trips) {
      t.x += t.v * dt;
      if (t.x < 1.02) busy = true;
      if (t.x > 0 && t.x < 1.02) {
        this.ctx.fillStyle = t.c;
        this.ctx.fillRect(Math.round(t.x * this.w), Math.round(floorY + (4 + t.y * (GROUND - 6)) * this.s), 2 * this.s, this.s);
      }
    }
    if (!busy) this.trips = [];
  }

  /** The sprite for this moment, in one outfit. */
  private pose(outfit: number) {
    const a = this.art.me[outfit];
    if (this.up > 0) return a.jump;
    if (Math.abs(this.speed) > 14) return a.run[Math.floor(this.stride / 4.2) % 8];
    return a.idle[this.still ? 0 : Math.floor(this.time * 1.8) % 2];
  }

  private flip(x: number, width: number, draw: () => void) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(this.facing < 0 ? x + width : x, 0);
    if (this.facing < 0) ctx.scale(-1, 1);
    draw();
    ctx.restore();
  }

  private drawHero(dt: number, floorY: number) {
    const { ctx, s, w } = this;
    const here = this.cam + this.heroX;
    // Every level has its own outfit.
    const wear = Math.max(0, this.zones.findIndex((z) => here >= z.start && here < z.end)) % outfits.length;
    if (this.wear < 0) this.wear = this.wore = wear;
    if (wear !== this.wear) { this.wore = this.wear; this.wear = wear; this.swap = 0; }
    this.swap = this.still ? 1 : Math.min(1, this.swap + dt / 0.6);

    const goal = this.riding() ? 1 : 0;
    if (this.seat < 0 || this.still) this.seat = goal;
    if (this.seat === 0 && goal) { this.side = -1; sound(90, 210, 0.35); }
    if (this.seat === 1 && !goal) { this.side = 1; sound(210, 90, 0.35); }
    this.seat += Math.max(-dt / 1.1, Math.min(dt / 1.1, goal - this.seat));
    const p = this.seat, ease = (v: number) => v * v * (3 - 2 * v), part = (a: number, b: number) => ease(Math.max(0, Math.min(1, (p - a) / (b - a))));

    const lift = Math.round(this.up * s);
    if (p < 0.92) {
      // Hop up, then drop into the seat behind the car's side.
      const hop = Math.max(0, Math.min(1, (p - 0.5) / 0.42));
      const art = this.pose(this.wear), x = Math.round(this.heroX - art.width / 2);
      const y = Math.round(floorY - art.height + s - lift - (Math.sin(hop * Math.PI) * 15 - hop * 5) * s);
      ctx.globalAlpha = Math.min(1, (0.92 - p) / 0.1);
      this.flip(x, art.width, () => {
        const pose = hop > 0 && hop < 1 ? this.art.me[this.wear].jump : art;
        if (this.swap < 1) change(ctx, this.pose(this.wore), pose, this.swap, 0, y);
        else ctx.drawImage(pose, 0, y);
      });
      ctx.globalAlpha = 1;
    }
    if (p > 0) {
      const away = 1 - part(0, 0.55), drive = away > 0.01 || Math.abs(this.speed) > 14;
      const turn = drive ? Math.floor((away > 0.01 ? this.time * 60 : this.stride) / 5) % 2 : 0;
      const art = (p > 0.86 ? this.art.car : this.art.empty)[turn];
      const dip = p > 0.8 && p < 1 ? Math.round(Math.sin(((p - 0.8) / 0.2) * Math.PI) * 2) : 0; // the springs give a little
      const shake = drive && !this.still ? Math.floor(this.time * 11) % 2 : 0;
      const x = Math.round(this.heroX - (this.facing > 0 ? 39 : 33) * s + this.side * this.facing * away * (w * 0.75 + 80 * s));
      const y = Math.round(floorY - art.height + (2 + dip - shake) * s - (p > 0.9 ? lift : 0));
      this.flip(x, art.width, () => {
        // headlights
        ctx.fillStyle = '#d9f6ff';
        for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.17 - i * 0.026; ctx.fillRect(art.width + i * 9 * s, y + (13 - i) * s, 9 * s, (4 + i * 2) * s); }
        if (drive) { ctx.fillStyle = '#ff3b4e'; for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.5 - i * 0.09; ctx.fillRect(-(i + 1) * 5 * s, y + 12 * s, 5 * s, s); } }
        ctx.globalAlpha = 1;
        ctx.drawImage(art, 0, y);
      });
    }
  }

  private drawPops(dt: number, floorY: number) {
    const { ctx, s } = this;
    if (!this.pops.length) return;
    ctx.font = `${12 * s}px "Jersey 10"`;
    ctx.textAlign = 'center';
    for (const p of this.pops) {
      p.age += dt;
      const x = Math.round(p.x - this.cam), y = Math.round(floorY - (p.y + 26 + Math.min(16, p.age * 40)) * s);
      ctx.fillStyle = '#05060f';
      for (const [a, b] of [[-s, 0], [s, 0], [0, -s], [0, s]]) ctx.fillText(p.text, x + a, y + b);
      ctx.fillStyle = '#ffc21a';
      ctx.fillText(p.text, x, y);
    }
    this.pops = this.pops.filter((p) => p.age < 1.3);
  }
}
