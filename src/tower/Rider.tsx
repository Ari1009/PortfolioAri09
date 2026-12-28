import { useEffect, useRef } from 'react';
import { change, HERO, heroIdle, outfits } from '../play/me';
import type { Sprite } from '../play/sprites';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let sets: Sprite[][] | undefined;

/** Me in the lift. A new floor means a new outfit. */
export default function Rider({ floor }: { floor: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const worn = useRef(floor % outfits.length);
  useEffect(() => {
    const all = (sets ??= outfits.map((_, i) => heroIdle(i)));
    const ctx = ref.current!.getContext('2d')!;
    const from = worn.current, to = floor % outfits.length;
    let raf = 0, breath = 0, t0 = 0;
    const stand = () => { ctx.clearRect(0, 0, HERO.w, HERO.h); ctx.drawImage(all[to][breath], 0, 0); };
    const settle = () => { worn.current = to; stand(); };
    if (from === to || still) settle();
    else {
      const step = (now: number) => {
        t0 ||= now;
        const p = (now - t0) / 620;
        if (p >= 1) { raf = 0; return settle(); }
        ctx.clearRect(0, 0, HERO.w, HERO.h);
        change(ctx, all[from][0], all[to][0], p);
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }
    const timer = still ? 0 : window.setInterval(() => { breath ^= 1; if (!raf) stand(); }, 560);
    return () => { cancelAnimationFrame(raf); clearInterval(timer); worn.current = to; };
  }, [floor]);
  return <canvas ref={ref} className="rider" width={HERO.w} height={HERO.h} aria-hidden="true" />;
}
