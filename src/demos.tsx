import { useEffect, useRef, useState } from 'react';

const senders = ['App', 'Webhook', 'Recovery job'];

/** Three systems report the same payment. Only the first one may capture it. */
export function PayOnce() {
  const [order, setOrder] = useState<number[]>([]);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const send = () => {
    timers.current.forEach(clearTimeout);
    setOrder([]);
    const race = [0, 1, 2].sort(() => Math.random() - 0.5);
    timers.current = race.map((who, i) => window.setTimeout(() => setOrder((o) => [...o, who]), 300 + i * 450));
  };
  return (
    <div className="demo">
      <ul className="race" aria-live="polite">
        {senders.map((name, i) => {
          const place = order.indexOf(i);
          return (
            <li key={name} data-state={place < 0 ? 'idle' : place === 0 ? 'won' : 'late'}>
              <span>{name}</span><i /><b>{place < 0 ? 'ready' : place === 0 ? 'captured' : 'already paid'}</b>
            </li>
          );
        })}
      </ul>
      <button className="key" onClick={send}>Pay from all three</button>
    </div>
  );
}

const road = 'M6 62 H52 V22 H104 V50 H150 V14 H194';
const noisy = 'M6 62 L18 55 L27 69 L38 58 L52 66 L46 48 L60 39 L50 24 L66 14 L79 29 L92 16 L108 27 L98 41 L113 53 L126 42 L139 57 L154 47 L143 31 L156 20 L148 8 L166 20 L180 7 L194 14';

export function CleanGps() {
  const [clean, setClean] = useState(false);
  return (
    <div className="demo">
      <svg className="map" viewBox="0 0 200 76" shapeRendering="crispEdges" role="img" aria-label={clean ? 'The cleaned path follows the road' : 'The raw GPS path jumps around the road'}>
        <path d={road} stroke="#2a3470" strokeWidth="9" fill="none" />
        <path d={clean ? road : noisy} stroke={clean ? '#19d3b8' : '#ff5a4d'} strokeWidth="2.4" strokeDasharray="5 3" fill="none" className="trace" key={String(clean)} />
      </svg>
      <div className="row">
        <button className="key" onClick={() => setClean(!clean)}>{clean ? 'Show raw GPS' : 'Clean the GPS'}</button>
        <strong className={clean ? 'good' : 'bad'}>{clean ? 'Under 1% off' : '10.5% off'}</strong>
      </div>
    </div>
  );
}

/** One dot per trip. The numbers are from the real test, the dots are only a picture of it. */
export function LoadTest() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const raf = useRef(0);
  const paint = (trips: { x: number; y: number; c: string }[]) => {
    const ctx = canvas.current!.getContext('2d')!;
    ctx.fillStyle = '#0b1130';
    ctx.fillRect(0, 0, 200, 76);
    ctx.fillStyle = '#1a2456';
    for (let y = 12; y < 76; y += 13) ctx.fillRect(0, y, 200, 1);
    for (const t of trips) { ctx.fillStyle = t.c; ctx.fillRect(Math.round(t.x), t.y, 2, 1); }
  };
  useEffect(() => { paint([]); return () => cancelAnimationFrame(raf.current); }, []);
  const go = () => {
    cancelAnimationFrame(raf.current);
    const colors = ['#ffc21a', '#19d3b8', '#ff3fa4', '#a8e1f5'];
    const trips = Array.from({ length: 1000 }, () => ({ x: -Math.random() * 260, y: Math.floor(Math.random() * 76), v: 70 + Math.random() * 70, c: colors[Math.floor(Math.random() * 4)] }));
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      let busy = false;
      for (const t of trips) { t.x += t.v * dt; if (t.x < 200) busy = true; }
      paint(trips);
      if (busy) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  return (
    <div className="demo">
      <canvas ref={canvas} className="map" width="200" height="76" aria-hidden="true" />
      <div className="row"><button className="key" onClick={go}>Send 1,000 trips</button><strong className="good">0 failed, 75 ms p95</strong></div>
    </div>
  );
}

const steps = ['1. create the index', '2. add a mapping', '3. load the data'];

/** Like the real migrator: a number that is already recorded gets skipped. */
export function Migrate() {
  const [done, setDone] = useState(0);
  const [skipped, setSkipped] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const run = () => {
    timers.current.forEach(clearTimeout);
    if (done === steps.length) return setSkipped(true);
    timers.current = steps.map((_, i) => window.setTimeout(() => setDone(i + 1), 250 + i * 420));
  };
  return (
    <div className="demo">
      <ul className="log" aria-live="polite">{steps.map((s, i) => <li key={s} data-on={i < done}><span>{s}</span><b>{i >= done ? 'waiting' : skipped ? 'done, skipped' : 'recorded'}</b></li>)}</ul>
      <div className="row"><button className="key" onClick={run}>{done === steps.length ? 'Run them again' : 'Run migrations'}</button>{done > 0 && <button className="key dark" onClick={() => { timers.current.forEach(clearTimeout); setDone(0); setSkipped(false); }}>Reset</button>}</div>
    </div>
  );
}

const kinds = ['Needed', 'Statistics', 'Marketing'];

/** Consent switches, with every change written to a log. Nothing is really stored. */
export function Cookies() {
  const [on, setOn] = useState([true, false, false]);
  const [log, setLog] = useState<string[]>([]);
  const flip = (i: number) => {
    const next = on.map((v, k) => (k === i ? !v : v));
    setOn(next);
    setLog((l) => [`${new Date().toLocaleTimeString('en-GB')}  ${kinds[i]} ${next[i] ? 'accepted' : 'refused'}`, ...l].slice(0, 3));
  };
  return (
    <div className="demo">
      <div className="switches">{kinds.map((k, i) => <button key={k} role="switch" aria-checked={on[i]} disabled={!i} onClick={() => flip(i)}><i />{k}</button>)}</div>
      <ul className="log" aria-label="Audit log" aria-live="polite">{log.length ? log.map((l) => <li key={l} data-on="true"><span>{l}</span></li>) : <li><span>Flip a switch to write to the audit log</span></li>}</ul>
    </div>
  );
}

/** A made-up receipt going through a scanner. */
export function Scan() {
  const [state, setState] = useState<'paper' | 'reading' | 'text'>('paper');
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const scan = () => {
    if (state === 'text') return setState('paper');
    setState('reading');
    timer.current = window.setTimeout(() => setState('text'), 1200);
  };
  return (
    <div className="demo">
      <div className="sheet" data-state={state}>
        <dl><div><dt>Document</dt><dd>Sample invoice</dd></div><div><dt>Number</dt><dd>00142</dd></div><div><dt>Total</dt><dd>KWD 85.500</dd></div></dl>
      </div>
      <div className="row"><button className="key" onClick={scan} disabled={state === 'reading'}>{state === 'text' ? 'New page' : state === 'reading' ? 'Reading' : 'Scan the page'}</button>{state === 'text' && <strong className="good">3 fields found</strong>}</div>
    </div>
  );
}
