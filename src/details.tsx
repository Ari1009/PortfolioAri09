import { useLayoutEffect, useRef, useState } from 'react';
import { allPulls, me, projects, type Project } from './data';
import { go } from './router';
import { usePulls, type Pull } from './usePulls';

const shots = import.meta.glob<string>('./shots/*.webp', { eager: true, import: 'default', query: '?url' });
const cards = import.meta.glob<string>('./cards/*.webp', { eager: true, import: 'default', query: '?url' });
const month = (d: string) => new Date(d).toLocaleDateString('en', { month: 'short', year: 'numeric' });

export const PullList = ({ pulls }: { pulls: Pull[] }) => (
  <ul className="pulls">
    {pulls.map((p) => <li key={p.link}><a href={p.link} target="_blank" rel="noreferrer"><b>{p.repo.split('/')[1]}</b><span>{p.what}<small>{month(p.date)}</small></span><em data-merged={p.merged}>{p.merged ? 'Merged' : 'In review'}</em></a></li>)}
  </ul>
);

export const ProjectCards = ({ list, best }: { list: Project[]; best?: boolean }) => (
  <ul className={best ? 'cabinets podium' : 'cabinets'}>
    {list.map((p) => (
      <li key={p.id}>
        <a href={`/projects/${p.id}`} onClick={go}>
          <b className="marquee">{p.name}</b>
          <span className="tube"><img src={cards[`./cards/${p.id}.webp`]} alt="" width="840" height="472" loading="lazy" decoding="async" /></span>
          <span className="about-it"><strong>{p.kind}</strong>{p.line}</span>
          <span className="deck" aria-hidden="true"><i /><i /><i /></span>
        </a>
      </li>
    ))}
  </ul>
);

export const ProjectsPage = () => (
  <Shell title="Projects" back="projects"><h1>Projects</h1><ProjectCards list={projects} /></Shell>
);

function Shell({ title, back, children }: { title: string; back: string; children: React.ReactNode }) {
  useLayoutEffect(() => { document.title = `${title}, ${me.name}`; window.scrollTo(0, 0); }, [title]);
  return (
    <>
      <header className="bar"><a className="brand" href="/" onClick={go}>{me.name}</a><a className="cv" href={`/#${back}`} onClick={go}>Back to the tower</a></header>
      <main className="detail">{children}</main>
    </>
  );
}

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Swipe the pictures, or press a small one below. */
function Gallery({ project: p }: { project: Project }) {
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const file = (i: number) => shots[`./shots/${p.id}${i ? `-${i + 1}` : ''}.webp`];
  const show = (i: number) => strip.current!.scrollTo({ left: i * strip.current!.clientWidth, behavior: still ? 'auto' : 'smooth' });
  return (
    <figure className="gallery">
      <div className="bigscreen" ref={strip} tabIndex={0} role="group" aria-label={`Pictures of ${p.name}`} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {p.shots.map((c, i) => <img key={c} src={file(i)} alt={`${p.name}: ${c}`} width="960" height="540" loading={i ? 'lazy' : undefined} />)}
      </div>
      <figcaption aria-live="polite">{p.shots[at]}{p.shots.length > 1 && <span>{at + 1} of {p.shots.length}</span>}</figcaption>
      {p.shots.length > 1 && <div className="thumbs">{p.shots.map((c, i) => <button key={c} onClick={() => show(i)} aria-label={c} aria-current={i === at}><img src={file(i)} alt="" width="160" height="90" /></button>)}</div>}
    </figure>
  );
}

export function ProjectPage({ id }: { id: string }) {
  const i = projects.findIndex((p) => p.id === id), p = projects[i], next = projects[(i + 1) % projects.length];
  return (
    <Shell title={p.name} back="projects">
      <h1>{p.name}</h1>
      <p className="role">{p.kind}</p>
      <div className="row">{p.links.map(([label, href], k) => <a key={href} className={k ? 'key' : 'key go'} href={href} target="_blank" rel="noreferrer">{label}</a>)}</div>
      <Gallery project={p} />
      {p.video && <section className="film"><h2>Watch it work</h2><video src={p.video[0]} poster={shots[`./shots/${p.id}.webp`]} controls preload="none" playsInline width="1600" height="900" /><p>{p.video[1]}</p></section>}
      <div className="columns">
        <section><h2>What it is</h2><p>{p.about}</p></section>
        <section><h2>The hard part</h2><p>{p.hard}</p></section>
      </div>
      <section><h2>How it’s built</h2><ul className="list">{p.built.map((b) => <li key={b}>{b}</li>)}</ul><ul className="parts">{p.tech.map((t) => <li key={t}>{t}</li>)}</ul></section>
      <a className="next" href={`/projects/${next.id}`} onClick={go}><span>Next project</span>{next.name}<i>►</i></a>
    </Shell>
  );
}

export function OpenSourcePage() {
  const { pulls, live } = usePulls();
  const years = [...new Set(pulls.map((p) => p.date.slice(0, 4)))];
  return (
    <Shell title="Open source" back="open-source">
      <h1>Open source</h1>
      <p className="live" data-live={live}><i />{live ? 'Live from GitHub. New pull requests appear here by themselves.' : 'Saved list. The latest one loads when GitHub answers.'}</p>
      {years.map((y) => <section key={y}><h2>{y}</h2><PullList pulls={pulls.filter((p) => p.date.startsWith(y))} /></section>)}
      <div className="row"><a className="key" href={allPulls} target="_blank" rel="noreferrer">Check them on GitHub</a></div>
    </Shell>
  );
}

export const Lost = () => (
  <Shell title="Wrong floor" back="roof"><h1>Wrong floor</h1><p className="lead">There’s no page at this address.</p><div className="row"><a className="key go" href="/" onClick={go}>Back to the tower</a></div></Shell>
);
