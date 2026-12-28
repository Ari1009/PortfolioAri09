import cyber2 from '../assets/cyber-2.png';
import cyber3 from '../assets/cyber-3.png';
import { canvas, flyer, type Sprite } from '../play/sprites';

const bands = ['#02030f', '#060a24', '#0c0b38', '#180d4d', '#2a1160'];
const load = (src: string) => new Promise<HTMLImageElement>((done, fail) => {
  const img = new Image();
  img.onload = () => done(img);
  img.onerror = fail;
  img.src = src;
});

/** The city behind the tower. It rises past you as the lift goes down. */
export class Sky {
  private ctx: CanvasRenderingContext2D;
  private pictures: HTMLImageElement[] = [];
  private far!: Sprite;
  private near!: Sprite;
  private cars: Sprite[] = [];
  private s = 2;
  private raf = 0;
  private last = 0;
  private time = 0;
  private fleet = Array.from({ length: 6 }, (_, i) => ({ x: Math.random() * 1.3 - 0.15, y: [0.5, 0.62, 0.7, 0.56, 0.78, 0.45][i], v: (0.04 + Math.random() * 0.07) * (i % 2 ? 1 : -1), kind: i % 3 }));
  private stars = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random() * 0.55, z: Math.random() }));

  constructor(private el: HTMLCanvasElement) { this.ctx = el.getContext('2d', { alpha: false })!; }

  async load() { this.pictures = await Promise.all([load(cyber2), load(cyber3)]); }

  resize() {
    const w = (this.el.width = this.el.clientWidth), h = (this.el.height = this.el.clientHeight);
    this.s = w > 1700 && h > 900 ? 3 : 2;
    const big = (a: CanvasImageSource & { width: number; height: number }) => {
      const [c, x] = canvas(a.width * this.s, a.height * this.s);
      x.drawImage(a, 0, 0, c.width, c.height);
      return c;
    };
    [this.far, this.near] = this.pictures.map(big);
    this.cars = [flyer('#ff3fa4', '#ff8fd0'), flyer('#19d3b8', '#a8e1f5'), flyer('#ffc21a', '#ff9a4a')].map(big);
    this.draw(0);
  }

  run(yes: boolean) {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (!yes) return;
    this.last = performance.now();
    const tick = (now: number) => {
      this.raf = requestAnimationFrame(tick);
      this.draw(Math.max(0, Math.min(0.05, (now - this.last) / 1000)));
      this.last = now;
    };
    this.raf = requestAnimationFrame(tick);
  }

  private row(art: Sprite, y: number) {
    for (let x = 0; x < this.el.width; x += art.width) this.ctx.drawImage(art, x, Math.round(y));
  }

  private draw(dt: number) {
    const { ctx, s } = this, w = this.el.width, h = this.el.height;
    this.time += dt;
    const sunk = Math.min(1, window.scrollY / (h * 1.6));
    bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, Math.floor((h * i) / 5), w, Math.ceil(h / 5) + 1); });
    for (const t of this.stars) {
      if ((this.time * (0.3 + t.z) + t.z * 9) % 2 < 0.25) continue;
      ctx.fillStyle = t.z > 0.6 ? '#a8e1f5' : '#5b6fd6';
      ctx.fillRect(Math.round(t.x * w), Math.round(t.y * h), s, s);
    }
    this.row(this.far, h * (1.02 - sunk * 0.12) - this.far.height * 0.92);
    this.row(this.near, h * (1.3 - sunk * 0.34) - this.near.height * 0.86);
    for (const c of this.fleet) {
      c.x += c.v * dt;
      if (c.x > 1.15) c.x = -0.15;
      if (c.x < -0.15) c.x = 1.15;
      const art = this.cars[c.kind], x = Math.round(c.x * w), y = Math.round(c.y * h);
      ctx.save();
      if (c.v < 0) { ctx.translate(x + art.width, y); ctx.scale(-1, 1); } else ctx.translate(x, y);
      ctx.drawImage(art, 0, 0);
      ctx.restore();
    }
  }
}
