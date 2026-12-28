import type { ReactNode } from 'react';
import { allPulls, education, faze, gofr, internships, me, projects, wins, type Job, type Project } from '../data';
import type { Pull } from '../usePulls';
import { CleanGps, LoadTest, PayOnce } from './demos';
import type { Theme } from './world';

const shots = import.meta.glob<string>('../shots/*.webp', { eager: true, import: 'default', query: '?url' });

export interface Stop { key: string; kind: 'title' | 'sign' | 'wide'; body: ReactNode }
export interface Level { theme: Theme; name: string; stops: Stop[] }
export interface Actions { start: () => void; resume: () => void; launch: () => void }

const touch = window.matchMedia('(pointer: coarse)').matches;

const Out = ({ href, children }: { href: string; children: ReactNode }) => <a className="g-key" href={href} target="_blank" rel="noreferrer">{children}</a>;

const intro = (n: number, name: string, text: ReactNode): Stop => ({
  key: `level-${n}`, kind: 'title', body: <><p className="level">Level {n}</p><h2>{name}</h2><p className="g-lead">{text}</p></>,
});

const job = (j: Job): Stop => ({
  key: j.org, kind: 'sign',
  body: <><h3>{j.org}</h3><p className="g-meta">{j.role}, {j.dates}</p><ul className="g-list">{j.points.map((p) => <li key={p}>{p}</li>)}</ul></>,
});

const pullSign = (title: string, list: Pull[], more?: ReactNode): Stop => ({
  key: title, kind: 'sign',
  body: <><h3>{title}</h3><ul className="g-pulls">{list.map((p) => <li key={p.link}><a href={p.link} target="_blank" rel="noreferrer"><b>{p.repo.split('/')[1]}</b> {p.what}</a></li>)}</ul>{more}</>,
});

const project = (p: Project): Stop => ({
  key: p.id, kind: 'wide',
  body: (
    <article className="project">
      <div className="screen">
        <img src={shots[`../shots/${p.id}.webp`]} alt={`${p.name} on screen`} width="640" height="360" loading="lazy" decoding="async" />
      </div>
      <div>
        <h3>{p.name}</h3><p className="g-meta">{p.kind}</p><p>{p.about}</p><p className="tech">{p.tech.join(', ')}</p>
        <div className="g-row">{p.links.map(([label, href]) => <Out key={href} href={href}>{label}</Out>)}</div>
      </div>
    </article>
  ),
});

export const buildLevels = (act: Actions, pulls: Pull[]): Level[] => [
  {
    theme: 'forest', name: 'College',
    stops: [
      {
        key: 'hello', kind: 'wide',
        body: (
          <div className="hello">
            <h1>{me.name}</h1>
            <p className="g-big">{me.role}, {me.place}</p>
            <p>{me.intro}</p>
            <div className="g-row"><button className="g-key g-go" onClick={act.start}>Start</button><button className="g-key plain" onClick={act.resume}>Leave the game</button></div>
            <p className="hint">{touch ? 'Swipe, or tap Next, to run.' : 'Scroll or hold the arrow keys to run. Space jumps.'}</p>
          </div>
        ),
      },
      { key: 'edu', kind: 'sign', body: <><h3>NIT Silchar</h3><p className="g-meta">{education.dates}</p><p>{education.degree} at the {education.school}.</p><p>The coins along the way are the tools I work with. Grab a few.</p></> },
      { key: 'wins', kind: 'sign', body: <><h3>Trophies</h3><ul className="g-list trophies">{wins.map((w) => <li key={w}>{w}</li>)}</ul><Out href={me.leetcode}>LeetCode profile</Out></> },
    ],
  },
  { theme: 'dusk', name: 'Kuwait', stops: [intro(2, 'Kuwait', 'Two internships, one summer and one winter.'), ...[...internships].reverse().map(job)] },
  {
    theme: 'network', name: 'Open source',
    stops: [
      intro(3, 'Open source', 'Fixes and features in projects other people depend on.'),
      job(gofr),
      pullSign('Merged', pulls.filter((p) => p.merged).slice(0, 4)),
      pullSign('Also merged', pulls.filter((p) => p.merged).slice(4, 8)),
      pullSign('Waiting for review', pulls.filter((p) => !p.merged).slice(0, 4), <Out href={allPulls}>All merged work</Out>),
    ],
  },
  {
    theme: 'city', name: 'Faze',
    stops: [
      intro(4, 'Faze', <>Software Engineer, {faze.dates}. I own the Go and PostgreSQL backend of a cab and hotel-transport platform. Hop in.</>),
      { key: 'pay', kind: 'sign', body: <><h3>Never charge twice</h3><p>The app, a webhook and a recovery job can all report one payment. Row locks let only the first through.</p><PayOnce /></> },
      { key: 'gps', kind: 'sign', body: <><h3>Bill the real distance</h3><p>Slow polling and dropped readings made trips look longer. I replayed three road tests and fixed both.</p><CleanGps /></> },
      { key: 'load', kind: 'sign', body: <><h3>A thousand cabs</h3><p>I wrote a Go tool that drives simulated trips through the real tracking code, on my laptop.</p><LoadTest launch={act.launch} /></> },
      {
        key: 'more', kind: 'sign',
        body: <><h3>Also shipped</h3><ul className="g-list"><li>GST e-invoicing with gap-free numbers, tested with 50 parallel requests.</li><li>Tracking that switches to the driver’s phone when the car’s GPS goes stale.</li><li>Found a second Redis consumer eating half the GPS readings.</li><li>150+ database migrations and the Next.js staff dashboard.</li></ul></>,
      },
    ],
  },
  { theme: 'street', name: 'Projects', stops: [intro(5, 'Project street', 'One client’s shop and four of my own.'), ...projects.slice(0, 5).map(project)] },
  {
    theme: 'roof', name: 'Contact',
    stops: [{
      key: 'contact', kind: 'wide',
      body: (
        <div className="hello">
          <h2>You made it!</h2>
          <p>Hiring, or have something to build? Write to me.</p>
          <p><a className="g-mail" href={`mailto:${me.email}`}>{me.email}</a></p>
          <div className="g-row"><Out href={me.linkedin}>LinkedIn</Out><Out href={me.github}>GitHub</Out><button className="g-key plain" onClick={act.resume}>Résumé</button></div>
        </div>
      ),
    }],
  },
];
