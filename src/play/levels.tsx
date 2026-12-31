import type { ReactNode } from 'react';
import { allPulls, cncf, education, faze, gofr, internships, me, projects, wins, type Job, type Project } from '../data';
import type { Pull } from '../usePulls';
import { TripGps, LoadTest, PayOnce } from './demos';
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
            <p>{me.hook}</p>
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
      job(cncf),
      job(gofr),
      pullSign('Merged', pulls.filter((p) => p.merged).slice(0, 4)),
      pullSign('Also merged', pulls.filter((p) => p.merged).slice(4, 8)),
      pullSign('Waiting for review', pulls.filter((p) => !p.merged).slice(0, 4), <Out href={allPulls}>All merged work</Out>),
    ],
  },
  {
    theme: 'city', name: 'Faze',
    stops: [
      intro(4, 'Faze', <>Software Engineer, {faze.dates}. I own the backend of a cab and hotel-transport platform. Hop in.</>),
      { key: 'pay', kind: 'sign', body: <><h3>Never charge twice</h3><p>The app, Razorpay and a recovery job can all report the same payment. The database lets only the first one charge.</p><PayOnce /></> },
      { key: 'gps', kind: 'sign', body: <><h3>Measure the real distance</h3><p>Missing GPS readings were filled with guessed routes, which made three trips look 10.5% longer. After my fix, replaying them came within 1%.</p><TripGps /></> },
      { key: 'load', kind: 'sign', body: <><h3>Handle a rush</h3><p>I simulated 1,000 trips at once on my laptop, through the real tracking code.</p><LoadTest launch={act.launch} /></> },
      {
        key: 'more', kind: 'sign',
        body: <><h3>Also shipped</h3><ul className="g-list">{[faze.points[5], faze.points[2], faze.points[6], faze.points[7]].map((p) => <li key={p}>{p}</li>)}</ul></>,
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
