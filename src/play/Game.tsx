import '@fontsource/vt323/latin-400.css';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { skills } from '../data';
import { sound, soundOn, toggleSound } from './sound';
import { World } from './world';
import { usePulls } from '../usePulls';
import './game.css';
import { buildLevels } from './levels';

const allSkills = Object.values(skills).flat();
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface Layout { width: number; stops: { x: number; w: number }[]; zones: { start: number; end: number }[] }

export default function Game({ leave }: { leave: () => void }) {
  const { pulls } = usePulls();
  const canvas = useRef<HTMLCanvasElement>(null);
  const signs = useRef<(HTMLElement | null)[]>([]);
  const marker = useRef<HTMLSpanElement>(null);
  const world = useRef<World | null>(null);
  const layout = useRef<Layout>({ width: 0, stops: [], zones: [] });
  const goal = useRef<number | null>(null);
  const pace = useRef(1150);
  const held = useRef(0);
  const taken = useRef(new Set<number>());
  const bag = useRef<HTMLDialogElement>(null);
  const [ready, setReady] = useState(false);
  const [height, setHeight] = useState(0);
  const [level, setLevel] = useState(0);
  const [found, setFound] = useState<ReadonlySet<number>>(new Set());
  const [loud, setLoud] = useState(false);

  const runTo = useCallback((x: number) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const to = Math.max(0, Math.min(max, x));
    if (still) window.scrollTo(0, to);
    else {
      goal.current = to;
      pace.current = Math.max(1150, Math.abs(to - window.scrollY) / 1.5); // far away means faster, never longer
    }
  }, []);
  const centre = (i: number) => {
    const s = layout.current.stops[i];
    return s.x - (innerWidth - s.w) / 2;
  };
  const next = useCallback((dir = 1) => {
    const all = layout.current.stops.map((_, i) => centre(i));
    const from = goal.current ?? window.scrollY;
    const to = dir > 0 ? all.find((x) => x > from + 40) : all.filter((x) => x < from - 40).at(-1);
    if (to !== undefined) runTo(to);
  }, [runTo]);

  const levels = useMemo(() => buildLevels({ start: () => next(), resume: leave, launch: () => world.current?.launchTrips() }, pulls), [next, leave, pulls]);
  const stops = useMemo(() => levels.flatMap((l, li) => l.stops.map((s, i) => ({ ...s, li, first: i === 0 }))), [levels]);

  const measure = useCallback(() => {
    const vw = canvas.current!.clientWidth, vh = canvas.current!.clientHeight;
    const wide = Math.min(660, vw - 36), sign = Math.min(430, vw - 36), title = Math.min(520, vw - 48);
    const gap = Math.max(76, vw * 0.13), edge = Math.max(130, vw * 0.2);
    const out: Layout = { width: 0, stops: [], zones: [] };
    let x = 0;
    levels.forEach((l, li) => {
      const start = x;
      l.stops.forEach((s, i) => {
        const w = s.kind === 'wide' ? wide : s.kind === 'sign' ? sign : title;
        x += i ? gap : li ? edge : (vw - w) / 2;
        out.stops.push({ x, w });
        x += w;
      });
      x += li === levels.length - 1 ? (vw - wide) / 2 : edge;
      out.zones.push({ start, end: x });
    });
    out.width = x;
    layout.current = out;
    out.stops.forEach((s, i) => signs.current[i]?.style.setProperty('width', `${s.w}px`));
    setHeight(x - vw + vh);

    const w = world.current!;
    w.resize(vw, vh);
    w.zones = out.zones.map((z, i) => ({ ...z, theme: levels[i].theme }));
    const from = vw * 0.95, step = (x - vw * 1.2 - from) / (allSkills.length - 1);
    w.coins = allSkills.map((label, i) => ({ x: from + step * i, up: i % 3 === 2 ? 44 : 10, label, taken: taken.current.has(i) }));
  }, [levels]);

  useLayoutEffect(() => {
    const w = new World(canvas.current!, still);
    world.current = w;
    let alive = true;
    let shown = -1;
    w.onCoin = (i) => { taken.current.add(i); setFound(new Set(taken.current)); };
    let last = performance.now();
    w.onFrame = (cam) => {
      const now = performance.now(), dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      if (held.current) window.scrollBy(0, held.current * 620 * dt);
      else if (goal.current !== null) {
        const left = goal.current - window.scrollY;
        const move = Math.sign(left) * Math.min(Math.abs(left), Math.max(90, Math.min(pace.current, Math.abs(left) * 3.2)) * dt);
        window.scrollTo(0, window.scrollY + move);
        if (Math.abs(left) < 1.5) goal.current = null;
      }
      const vw = innerWidth;
      layout.current.stops.forEach((s, i) => {
        const el = signs.current[i];
        if (!el) return;
        const x = Math.round(s.x - cam), near = x < vw + 80 && x > -s.w - 80;
        if (near) el.style.transform = `translate3d(${x}px,0,0)`;
        else if (el.dataset.near !== 'no') el.style.transform = 'translate3d(-200vw,0,0)';
        el.dataset.near = near ? 'yes' : 'no';
        if (near && x < vw * 0.8 && x > -s.w * 0.5 && !el.dataset.seen) el.dataset.seen = 'yes';
      });
      const mid = cam + vw * 0.5;
      const now2 = layout.current.zones.findIndex((z) => mid < z.end);
      const at = now2 < 0 ? levels.length - 1 : now2;
      const z = layout.current.zones[at];
      if (z && marker.current) marker.current.style.transform = `translateX(${((at + Math.min(1, (mid - z.start) / (z.end - z.start))) / levels.length) * marker.current.parentElement!.clientWidth}px)`;
      if (at !== shown) { shown = at; setLevel(at); }
    };
    Promise.all([w.load(), document.fonts.load('16px "Jersey 10"')]).then(() => {
      if (!alive) return;
      measure();
      setReady(true);
      w.start();
    });
    let size = `${innerWidth}`;
    const onResize = () => {
      // Phones change the height while the address bar slides away. Only a new width needs a new layout.
      const now = matchMedia('(pointer: coarse)').matches ? `${innerWidth}` : `${innerWidth}x${innerHeight}`;
      if (now === size || !w.zones.length) return;
      size = now;
      const at = window.scrollY / Math.max(1, layout.current.width);
      measure();
      requestAnimationFrame(() => window.scrollTo(0, at * layout.current.width));
    };
    const onHide = () => (document.hidden ? w.stop() : w.zones.length && w.start());
    addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onHide);
    return () => { alive = false; w.stop(); removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onHide); };
  }, [measure, levels.length]);

  useEffect(() => {
    const busy = (e: Event) => (e.target as HTMLElement).closest?.('button,a,dialog');
    const down = (e: KeyboardEvent) => {
      if (bag.current?.open || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      if (k === 'ArrowRight' || k === 'd') held.current = 1;
      else if (k === 'ArrowLeft' || k === 'a') held.current = -1;
      else if ((k === ' ' && !busy(e)) || k === 'ArrowUp' || k === 'w') world.current?.jump();
      else { if (['ArrowDown', 'PageDown', 'PageUp', 'Home', 'End'].includes(k)) goal.current = null; return; }
      goal.current = null;
      e.preventDefault();
    };
    const up = () => { held.current = 0; };
    const stop = () => { goal.current = null; };
    let tx = 0;
    const touchStart = (e: TouchEvent) => { tx = e.touches[0].clientX; stop(); };
    const touchMove = (e: TouchEvent) => { const x = e.touches[0].clientX; if (Math.abs(x - tx) > 2) window.scrollBy(0, (tx - x) * 1.6); tx = x; };
    const wheel = (e: WheelEvent) => { stop(); if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) window.scrollBy(0, e.deltaX); };
    addEventListener('keydown', down);
    addEventListener('keyup', up);
    addEventListener('blur', up);
    addEventListener('touchstart', touchStart, { passive: true });
    addEventListener('touchmove', touchMove, { passive: true });
    addEventListener('wheel', wheel, { passive: true });
    return () => {
      removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', up);
      removeEventListener('touchstart', touchStart); removeEventListener('touchmove', touchMove); removeEventListener('wheel', wheel);
    };
  }, []);

  return (
    <div className="play">
      <div style={{ height: height || '100vh' }} aria-hidden="true" />
      <main
        className="stage" data-ready={ready}
        // Let go of a button after a click, so Space jumps instead of pressing it again.
        onClick={(e) => { if (e.detail) (e.target as HTMLElement).closest('button')?.blur(); }}
      >
        <canvas ref={canvas} onPointerDown={(e) => e.pointerType === 'mouse' && world.current?.jump()} aria-hidden="true" />
        {stops.map((s, i) => (
          <section
            key={s.key} className={`stop ${s.kind}`} ref={(el) => { signs.current[i] = el; }}
            onFocus={(e) => { if (e.target.matches(':focus-visible')) runTo(centre(i)); }}
          >
            <div className="board">{s.body}</div>
          </section>
        ))}
        <nav className="hud" aria-label="Levels">
          <ol>
            {levels.map((l, i) => (
              <li key={l.name}>
                <button aria-current={level === i ? 'step' : undefined} onClick={() => { sound(400, 700, 0.1); runTo(centre(stops.findIndex((s) => s.li === i && s.first))); }}><span>{l.name}</span></button>
              </li>
            ))}
            <span className="marker" ref={marker} aria-hidden="true" />
          </ol>
          <button className="tool" onClick={() => bag.current?.showModal()} aria-label={`Skills, ${found.size} of ${allSkills.length} found`}><i className="g-coin" />{found.size}/{allSkills.length}</button>
          <button className="tool sound" aria-pressed={loud} onClick={() => { toggleSound(); setLoud(soundOn()); }}>Sound {loud ? 'on' : 'off'}</button>
          <button className="tool" onClick={leave}>Leave</button>
        </nav>
        <div className="pad">
          <button className="g-key" onClick={() => next(-1)} aria-label="Previous sign">◄</button>
          <button className="g-key jump" onClick={() => world.current?.jump()}>Jump</button>
          <button className="g-key g-go" onClick={() => next()}>Next ►</button>
        </div>
      </main>
      <dialog ref={bag} className="bag" onClick={(e) => e.target === e.currentTarget && bag.current?.close()} aria-labelledby="bag-title">
        <div>
          <h2 id="bag-title">Skill bag</h2>
          <p>{found.size === allSkills.length ? 'You found every coin.' : `Coins found: ${found.size} of ${allSkills.length}.`}</p>
          {Object.entries(skills).map(([group, items]) => (
            <section key={group}><h3>{group}</h3><ul>{items.map((s) => <li key={s} data-found={found.has(allSkills.indexOf(s))}>{s}</li>)}</ul></section>
          ))}
          <button className="g-key g-go" autoFocus onClick={() => bag.current?.close()}>Back to the game</button>
        </div>
      </dialog>
    </div>
  );
}
