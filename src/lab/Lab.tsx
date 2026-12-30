import { useEffect, useRef, useState } from 'react';
import { Shell } from '../details';
import Scene from '../tower/Scene';
import { cases, type Ask, type Lamp, type News } from './cases';
import './lab.css';

type End = Extract<News, { kind: 'end' }>;
const wood: [string, string] = ['#122a6b', '#3f5fc0'];

export default function Lab() {
  const [at, setAt] = useState(0);
  const [safe, setSafe] = useState(false);
  const [state, setState] = useState<'idle' | 'starting' | 'running'>('idle');
  const [lamps, setLamps] = useState<{ lamp: Lamp; note: string }[]>([]);
  const [end, setEnd] = useState<End>();
  const [failed, setFailed] = useState('');
  const worker = useRef<Worker>(undefined);
  const c = cases[at], way = safe ? c.on : c.off;

  const drop = () => { worker.current?.terminate(); worker.current = undefined; };
  useEffect(() => drop, []);

  const clear = () => { setLamps([]); setEnd(undefined); setFailed(''); };
  const send = (protect = safe) => {
    clear();
    setSafe(protect);
    setLamps(c.who.map(() => ({ lamp: 'wait', note: '' })));
    setState(worker.current ? 'running' : 'starting');
    const w = (worker.current ??= new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }));
    const fail = (text: string) => { drop(); setLamps([]); setState('idle'); setFailed(text); };
    w.onerror = () => fail('Postgres could not start here. Check your connection and try again.');
    w.onmessage = ({ data }: MessageEvent<News>) => {
      if (data.kind === 'ready') setState('running');
      if (data.kind === 'lamp') setLamps((l) => l.map((x, i) => (i === data.i ? { lamp: data.lamp, note: data.note } : x)));
      if (data.kind === 'end') { setEnd(data); setState('idle'); }
      if (data.kind === 'error') fail(`That didn’t work: ${data.text}`);
    };
    w.postMessage({ id: c.id, safe: protect } satisfies Ask);
  };
  const busy = state !== 'idle';

  return (
    <Shell title="Try to break it" back="work">
      <h1>Try to break it</h1>
      <p className="lead">Three things that go wrong in real backends. Send the requests without protection and look at the damage. Then switch it on and try again.</p>
      <p className="live" data-live="true"><i />This is a real PostgreSQL, running in your browser.</p>
      <div className="lab">
        <div className="picks" role="group" aria-label="What to break">
          {cases.map((x, i) => <button key={x.id} aria-pressed={i === at} disabled={busy} onClick={() => { setAt(i); setSafe(false); clear(); }}>{x.name}</button>)}
        </div>
        <div className="bench">
          <p>{c.story}</p>
          <div className="controls">
            <div className="switches"><button role="switch" aria-checked={safe} disabled={busy} onClick={() => { setSafe(!safe); clear(); }}><i />Protection {safe ? 'on' : 'off'}</button></div>
            <button className="key go" disabled={busy} onClick={() => send()}>{state === 'starting' ? 'Starting Postgres' : busy ? 'Running' : c.button}</button>
          </div>
          {state === 'starting' && <p className="hint">The first time takes a few seconds, because your browser has to load a whole database.</p>}
          <ul className="lamps" data-many={c.who.length > 3}>
            {c.who.map((name, i) => <li key={name} data-lamp={lamps[i]?.lamp ?? 'wait'} title={lamps[i]?.note || undefined}><b>{name}</b>{c.who.length <= 3 && <span>{lamps[i]?.note || (lamps[i]?.lamp === 'busy' ? 'working' : 'ready')}</span>}</li>)}
          </ul>
          {c.who.length > 3 && <p className="legend"><span data-lamp="saved">Saved</span><span data-lamp="wrong">Saved wrong</span><span data-lamp="refused">Not saved</span></p>}
          <div className="result" aria-live="polite">
            {failed && <p className="bad">{failed}</p>}
            {end && (
              <div data-good={end.good}>
                <h2>{end.good ? 'It held' : 'It broke'}</h2>
                <p>{end.verdict}</p>
                <dl>{Object.entries(end.row).map(([k, v]) => <div key={k}><dt>{k.replaceAll('_', ' ')}</dt><dd>{v}</dd></div>)}</dl>
                {!end.good && <button className="key go" onClick={() => send(true)}>Switch protection on and try again</button>}
              </div>
            )}
          </div>
        </div>
        <figure>
          <figcaption>What runs, {safe ? 'with protection' : 'without protection'}</figcaption>
          <pre tabIndex={0}><code>{`${way.setup};\n\n-- for every request\n${way.steps.join(';\n')};`}</code></pre>
        </figure>
      </div>
      <div className="columns">
        <section><h2>Why it works</h2><p>{c.why}</p></section>
        <section><h2>Read more</h2><p>My blog has a post on this kind of problem, also with code you can run:</p><p><a href={c.read[1]} target="_blank" rel="noreferrer">{c.read[0]}</a></p></section>
      </div>
      <p className="hint">I wrote this small version for the page. It isn’t Faze’s code.</p>
      <Scene room="servers" wood={wood} />
    </Shell>
  );
}
