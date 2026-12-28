import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { me } from '../data';
import { go } from '../router';
import { floors } from './floors';
import Rider from './Rider';
import Scene from './Scene';
import { Sky } from './sky';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
// The top bar shows the floors a recruiter wants first. The full list is in the directory.
const quick = ['about', 'faze', 'open-source', 'projects', 'skills', 'contact'];
const stops = [{ id: 'roof', number: 'R', name: 'Roof' }, ...floors];
const jobs = ['faze', 'gofr', 'burgan', 'ubg']; // all four count as "Work"
let kept = 0; // where the lift was when the visitor stepped out to another page

export default function Tower() {
  const sky = useRef<HTMLCanvasElement>(null);
  const lift = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDialogElement>(null);
  const ride = useRef(0);
  const [at, setAt] = useState(0);
  const [wear, setWear] = useState(0); // changes when the lift has stopped, so you see it as the doors open

  const top = (i: number) => (i ? document.getElementById(stops[i].id)!.getBoundingClientRect().top + scrollY - 56 : 0);

  /** The lift eases out, crosses the floors and eases in. It never takes longer than two seconds. */
  const take = (i: number) => {
    cancelAnimationFrame(ride.current);
    list.current?.close();
    history.replaceState(null, '', i ? `/#${stops[i].id}` : '/');
    if (still) return window.scrollTo(0, top(i));
    const from = scrollY, far = Math.abs(top(i) - from), time = Math.min(1900, 550 + far * 0.24);
    let t0 = 0;
    const step = (now: number) => {
      t0 ||= now;
      const p = Math.min(1, (now - t0) / time), e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      window.scrollTo(0, from + (top(i) - from) * e);
      if (p < 1) ride.current = requestAnimationFrame(step);
    };
    ride.current = requestAnimationFrame(step);
  };
  const press = (i: number) => (e: MouseEvent) => { e.preventDefault(); take(i); };

  useLayoutEffect(() => {
    document.title = `${me.name}, ${me.role}`;
    const start = stops.findIndex((s) => `#${s.id}` === location.hash);
    window.scrollTo(0, kept || (start > 0 ? top(start) : 0));
    if (kept || start < 1) return () => { kept = scrollY; };
    // Fonts and the GitHub list can still move the floors. Stay on the right one until the visitor scrolls.
    const settle = new ResizeObserver(() => window.scrollTo(0, top(start)));
    const free = () => settle.disconnect();
    settle.observe(document.querySelector('.tower')!);
    const timer = setTimeout(free, 3000);
    for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, free, { passive: true, once: true });
    return () => {
      kept = scrollY;
      free();
      clearTimeout(timer);
      for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) removeEventListener(e, free);
    };
  }, []);

  useEffect(() => {
    let halt = 0, shown = 0;
    const move = () => {
      if (!document.getElementById('roof')) return; // already on the next page
      if (lift.current) lift.current.dataset.moving = 'yes';
      clearTimeout(halt);
      halt = window.setTimeout(() => { 
        if (lift.current) lift.current.dataset.moving = 'no';
        setWear(shown);
        // Keep the address on the floor you are looking at, so a reload or a shared link lands there.
        if (location.pathname === '/') history.replaceState(null, '', shown ? `/#${stops[shown].id}` : '/');
      }, 160);
      const mid = innerHeight * 0.5;
      let i = 0;
      floors.forEach((f, k) => { if (document.getElementById(f.id)!.getBoundingClientRect().top < mid) i = k + 1; });
      if (i !== shown) { shown = i; setAt(i); }
    };
    const stop = () => cancelAnimationFrame(ride.current);
    move();
    addEventListener('scroll', move, { passive: true });
    for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, stop, { passive: true });
    return () => { stop(); clearTimeout(halt); removeEventListener('scroll', move); for (const e of ['wheel', 'touchstart', 'keydown']) removeEventListener(e, stop); };
  }, []);

  useEffect(() => {
    const s = new Sky(sky.current!);
    let ready = false, roof = true, width = 0;
    // On narrow screens the tower hides the city, so it only needs to move on the roof.
    const play = () => s.run(ready && !still && !document.hidden && (roof || innerWidth > 1300));
    const fit = () => {
      if (!ready || (innerWidth === width && matchMedia('(pointer: coarse)').matches)) return;
      width = innerWidth;
      s.resize();
      play();
    };
    const eye = new IntersectionObserver(([e]) => { roof = e.isIntersecting; play(); });
    let alive = true;
    s.load().then(() => { if (alive) { ready = true; fit(); eye.observe(document.getElementById('roof')!); } });
    addEventListener('resize', fit);
    document.addEventListener('visibilitychange', play);
    return () => { alive = false; s.run(false); eye.disconnect(); removeEventListener('resize', fit); document.removeEventListener('visibilitychange', play); };
  }, []);

  return (
    <>
      <canvas ref={sky} className="sky" aria-hidden="true" />
      <header className="bar">
        <a className="brand" href="/" onClick={press(0)}>{me.name}</a>
        <nav aria-label="Main floors">{quick.map((id) => { const i = stops.findIndex((s) => s.id === id); return <a key={id} href={`/#${id}`} onClick={press(i)} aria-current={at === i || (id === 'faze' && jobs.includes(stops[at].id)) ? 'location' : undefined}>{id === 'faze' ? 'Work' : stops[i].name}</a>; })}</nav>
        <a className="cv" href="/resume" onClick={go}>Résumé</a>
      </header>
      <main className="tower">
        <section id="roof" className="roof">
          <div className="neon">
            <h1>{me.name}</h1>
            <p>{me.role}, {me.place}</p>
          </div>
          <div className="pitch">
            <p>{me.intro}</p>
            <div className="row"><button className="key go" onClick={() => take(1)}>Take the lift down</button><a className="key" href="/#contact" onClick={press(stops.findIndex((s) => s.id === 'contact'))}>Contact me</a></div>
          </div>
        </section>
        <div className="shaft">
          <div className="lift" ref={lift} data-moving="no">
            <output>{stops[at].number}</output>
            <div className="car"><Rider floor={wear} /><i className="door" /><i className="door" /></div>
          </div>
        </div>
        <div className="floors">
          {floors.map((f) => (
            <section key={f.id} id={f.id} className="floor" data-room={f.room} aria-labelledby={`${f.id}-title`}>
              <div className="inside">
                <h2 id={`${f.id}-title`}><span aria-hidden="true">{f.number}</span>{f.title}</h2>
                <f.body />
              </div>
              <Scene room={f.room} wood={f.wood} />
            </section>
          ))}
        </div>
      </main>
      <nav className="panel" data-roof={!at} aria-label="Lift controls">
        <button onClick={() => take(Math.max(0, at - 1))} disabled={!at} aria-label="Up one floor">▲</button>
        <button className="which" onClick={() => list.current?.showModal()} aria-haspopup="dialog"><Rider floor={at} /><b>{stops[at].number}</b><span>{stops[at].name}</span></button>
        <button onClick={() => take(Math.min(stops.length - 1, at + 1))} disabled={at === stops.length - 1} aria-label="Down one floor">▼</button>
      </nav>
      <dialog ref={list} className="directory" aria-label="All floors" onClick={(e) => e.target === e.currentTarget && list.current?.close()}>
        <ol>{stops.map((s, i) => <li key={s.id}><button onClick={() => take(i)} aria-current={at === i ? 'location' : undefined}><b>{s.number}</b>{s.name}</button></li>)}</ol>
      </dialog>
    </>
  );
}
