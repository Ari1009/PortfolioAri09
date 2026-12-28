import { useEffect, useRef, useState } from 'react';
import { sound } from './sound';

const senders = ['App', 'Razorpay', 'Recovery'];

/** Three systems report the same payment. Only the first one may capture it. */
export function PayOnce() {
  const [order, setOrder] = useState<number[]>([]);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const send = () => {
    timers.current.forEach(clearTimeout);
    setOrder([]);
    const race = [0, 1, 2].sort(() => Math.random() - 0.5);
    timers.current = race.map((who, i) => window.setTimeout(() => {
      setOrder((o) => [...o, who]);
      if (i) sound(160, 120, 0.1);
      else sound(660, 990, 0.14);
    }, 350 + i * 550));
  };

  return (
    <div className="g-demo">
      <ul className="g-race" aria-live="polite">
        {senders.map((name, i) => {
          const place = order.indexOf(i);
          return (
            <li key={name} data-state={place < 0 ? 'idle' : place === 0 ? 'won' : 'late'}>
              <span>{name}</span><i /><b>{place < 0 ? 'ready' : place === 0 ? 'charged' : 'already paid'}</b>
            </li>
          );
        })}
      </ul>
      <button className="g-key" onClick={send}>Pay from all three</button>
    </div>
  );
}

const road = 'M6 62 H52 V22 H104 V50 H150 V14 H194';
const noisy = 'M6 62 L18 55 L27 69 L38 58 L52 66 L46 48 L60 39 L50 24 L66 14 L79 29 L92 16 L108 27 L98 41 L113 53 L126 42 L139 57 L154 47 L143 31 L156 20 L148 8 L166 20 L180 7 L194 14';

export function CleanGps() {
  const [clean, setClean] = useState(false);
  return (
    <div className="g-demo">
      <svg className="g-map" viewBox="0 0 200 76" shapeRendering="crispEdges" role="img" aria-label={clean ? 'The cleaned path follows the road' : 'The raw GPS path jumps around the road'}>
        <path d={road} stroke="#2a3470" strokeWidth="9" fill="none" />
        <path d={clean ? road : noisy} stroke={clean ? '#19d3b8' : '#ff5a4d'} strokeWidth="2.4" strokeDasharray="5 3" fill="none" className="g-trace" key={String(clean)} />
      </svg>
      <div className="g-row">
        <button className="g-key" onClick={() => { setClean(!clean); sound(clean ? 300 : 500, clean ? 200 : 900, 0.12); }}>{clean ? 'Show raw GPS' : 'Clean the GPS'}</button>
        <strong className={clean ? 'good' : 'bad'}>{clean ? 'Under 1% off' : '10.5% off'}</strong>
      </div>
    </div>
  );
}

export function LoadTest({ launch }: { launch: () => void }) {
  const [trips, setTrips] = useState(0);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const go = () => {
    launch();
    sound(200, 900, 0.3);
    cancelAnimationFrame(raf.current);
    const t0 = performance.now();
    const count = (now: number) => {
      const t = Math.min(1, (now - t0) / 1600);
      setTrips(Math.round(t * 1000));
      if (t < 1) raf.current = requestAnimationFrame(count);
    };
    raf.current = requestAnimationFrame(count);
  };
  return (
    <div className="g-demo">
      <dl className="score">
        <div><dt>Trips at once</dt><dd>{(trips || 1000).toLocaleString('en')}</dd></div>
        <div><dt>Locations a second</dt><dd>{(trips ? trips * 11 : 11000).toLocaleString('en')}</dd></div>
        <div><dt>95% saved within</dt><dd>75 ms</dd></div>
        <div><dt>Failed</dt><dd>0</dd></div>
      </dl>
      <button className="g-key" onClick={go}>Launch 1,000 trips</button>
    </div>
  );
}
