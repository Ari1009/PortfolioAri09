import type { ReactNode } from 'react';
import celestial from '../art/celestial.webp';
import flora from '../art/flora.webp';
import ice from '../art/ice.webp';
import noir from '../art/noir.webp';
import sketch from '../art/sketch.webp';
import witch from '../art/witch.webp';
import { cncf, education, faze, flows, gofr, internships, me, projects, recentPulls, skills, wins, type Job } from '../data';
import { TripGps, Cookies, LoadTest, Migrate, PayOnce, Scan } from '../demos';
import { go } from '../router';
import { usePulls } from '../usePulls';
import { ProjectCards, PullList } from '../details';
import { face } from './hero';
import type { Room } from './rooms';

export interface Floor { id: string; number: string; name: string; title: string; room: Room; wood: [string, string]; body: (p: { ride: (id: string) => void }) => ReactNode }

export const Out = ({ href, children }: { href: string; children: ReactNode }) => <a className="key" href={href} target="_blank" rel="noreferrer">{children}</a>;
const Points = ({ list }: { list: string[] }) => <ul className="list">{list.map((p) => <li key={p}>{p}</li>)}</ul>;
const Monitor = ({ title, text, children }: { title: string; text: string; children: ReactNode }) => (
  <article className="monitor"><h3>{title}</h3><p>{text}</p>{children}</article>
);
const Role = ({ job }: { job: Job }) => <p className="role"><strong>{job.role}</strong><span>{job.place}</span><span>{job.dates}</span></p>;

function About() {
  const rows: [string, ReactNode][] = [['Lives in', me.place], ['Speaks', me.speaks], ['Off duty', me.offline]];
  return (
    <div className="about">
      <article className="badge">
        <header><span>Resident</span><span>No. 010</span></header>
        <img src={face()} alt="Pixel portrait of Arihant" width="96" height="96" />
        <h3>{me.name}</h3><p>{me.role} at Faze</p>
        <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </article>
      <div className="stack">
        <article className="diploma"><p>{education.dates}</p><h3>{education.degree}</h3><p>{education.school}</p></article>
        <ul className="medals"><li><i /><span>Contributor to major open-source projects like Meshery, GoFr and Vitess</span></li>{wins.map((w) => <li key={w}><i /><span>{w}</span></li>)}</ul>
      </div>
    </div>
  );
}

const work: [floor: string, job: Job][] = [['faze', faze], ['burgan', internships[0]], ['ubg', internships[1]]];

const Entry = ({ job: j, children }: { job: Job; children: ReactNode }) => (
  <li>
    <p className="when">{j.dates}<span>{j.place}</span></p>
    <div><h3>{j.org}</h3><p className="as">{j.role}</p><p>{j.best}</p></div>
    {children}
  </li>
);
const ToFloor = ({ floor, job, ride }: { floor: string; job: Job; ride: (id: string) => void }) => (
  <a className="key" href={`/#${floor}`} aria-label={`More about ${job.org}`} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); ride(floor); }}>Details</a>
);

/** Every job on one screen, newest first. Each one leads to its own floor. */
const Work = ({ ride }: { ride: (id: string) => void }) => (
  <ol className="jobs">{work.map(([floor, j]) => <Entry key={floor} job={j}><ToFloor floor={floor} job={j} ride={ride} /></Entry>)}</ol>
);

const Faze = () => (
  <>
    <Role job={faze} />
    <p className="lead">I own the backend of a cab and hotel-transport platform: booking, pricing, cars and billing. It’s written in Go and PostgreSQL and runs on AWS. Try three of the problems I solved:</p>
    <div className="wall three">
      <Monitor title="Never charge twice" text="The app, Razorpay and a recovery job can all report the same payment. The database lets only the first one charge."><PayOnce /></Monitor>
      <Monitor title="Measure the real distance" text="Missing GPS readings were filled with guessed routes, which made three trips look 10.5% longer. After my fix, replaying them came within 1%."><TripGps /></Monitor>
      <Monitor title="Handle a rush" text="I simulated 1,000 trips at once on my laptop, sending 11,000 locations a second through the real tracking code."><LoadTest /></Monitor>
    </div>
    <Points list={[faze.points[5], faze.points[2], faze.points[6], faze.points[7]]} />
    <a className="key go" href="/break" onClick={go}>Try to break it on a real database</a>
  </>
);

const Side = ({ job, title, text, children }: { job: Job; title: string; text: string; children: ReactNode }) => (
  <div className="side"><div><Role job={job} /><p className="lead">{job.what}</p><Points list={job.points} /></div><Monitor title={title} text={text}>{children}</Monitor></div>
);

function OpenSource({ ride }: { ride: (id: string) => void }) {
  const { pulls, live } = usePulls();
  return (
    <>
      <p className="lead">I fix and improve software that other teams build on, in projects like Meshery, PipeCD, GoFr and Vitess.</p>
      <ol className="jobs">
        <Entry job={cncf}><a className="key" href={recentPulls} target="_blank" rel="noreferrer" aria-label="Meshery and PipeCD pull requests on GitHub">See the code</a></Entry>
        <Entry job={gofr}><ToFloor floor="gofr" job={gofr} ride={ride} /></Entry>
      </ol>
      <p className="live" data-live={live}><i />{live ? 'Live from GitHub. New pull requests appear here by themselves.' : 'Saved list. The latest one loads when GitHub answers.'}</p>
      <PullList pulls={pulls.slice(0, 6)} />
      <a className="key" href="/open-source" onClick={go}>See all {pulls.length}</a>
    </>
  );
}

// The first one stands in the middle, bigger than the other two.
const best = ['caffeinosine', 'rowlaw', 'frontdesk'].map((id) => projects.find((p) => p.id === id)!);
const Projects = () => (
  <>
    <ProjectCards list={best} best />
    <a className="key go" href="/projects" onClick={go}>See all {projects.length} projects</a>
  </>
);

const Skills = () => (
  <>
    <dl className="racks">{Object.entries(skills).map(([k, v]) => <div key={k}><dt>{k}</dt>{v.map((s) => <dd key={s}>{s}</dd>)}</div>)}</dl>
    <article className="monitor flows">
      <h3>How my AI projects work</h3>
      {flows.map((f) => (
        <div key={f.id}>
          <a href={`/projects/${f.id}`} onClick={go}>{f.name}</a>
          <ol>{f.steps.map((step, i) => <li key={step} style={{ animationDelay: `${i * 0.9}s` }}>{step}</li>)}</ol>
        </div>
      ))}
    </article>
  </>
);

const Studio = () => (
  <>
    <p className="lead">I draw when I’m not coding. The full gallery is laid out like a manga.</p>
    <div className="frames">{[{ src: flora, name: 'Flora', w: 315, h: 420 }, { src: celestial, name: 'Celestial', w: 420, h: 420 }, { src: sketch, name: 'Sketch', w: 329, h: 420 }, { src: ice, name: 'Ice', w: 420, h: 420 }, { src: witch, name: 'Witch', w: 297, h: 420 }, { src: noir, name: 'Spider-Man Noir', w: 503, h: 420 }].map(({ src, name, w, h }) => <img key={name} style={{ flexGrow: w / h }} src={src} width={w} height={h} alt={`${name}, a drawing by Arihant`} loading="lazy" decoding="async" />)}</div>
    <Out href="https://sumistration.vercel.app">Visit the gallery</Out>
  </>
);

const Contact = () => (
  <>
    <p className="lead">Hiring, or have something to build? Email is the fastest way to reach me.</p>
    <a className="mail" href={`mailto:${me.email}`}>{me.email}</a>
    <div className="row"><Out href={me.blog}>Blog</Out><Out href={me.linkedin}>LinkedIn</Out><Out href={me.github}>GitHub</Out><Out href={me.leetcode}>LeetCode</Out><a className="key" href="/resume" onClick={go}>Résumé</a></div>
  </>
);

const Basement = () => (
  <>
    <p className="lead">You found the basement. The same story is here as a side-scroller: run, jump, collect skills and drive a BMW.</p>
    <a className="key go" href="/game" onClick={go}>Play the game</a>
  </>
);

export const floors: Floor[] = [
  { id: 'about', number: '10', name: 'About', title: 'My place', room: 'flat', wood: ['#5b2a4a', '#8a4a6d'], body: About },
  { id: 'work', number: '9', name: 'Work', title: 'Work experience', room: 'office', wood: ['#123f66', '#4fb3ff'], body: Work },
  { id: 'faze', number: '8', name: 'Faze', title: 'Faze', room: 'control', wood: ['#122a6b', '#3f5fc0'], body: Faze },
  { id: 'burgan', number: '7', name: 'Burgan Bank', title: 'Burgan Bank', room: 'vault', wood: ['#5a4413', '#c9a23a'], body: () => <Side job={internships[0]} title="Who agreed to what?" text="A small copy of the consent system."><Cookies /></Side> },
  { id: 'ubg', number: '6', name: 'United Business Group', title: 'United Business Group', room: 'papers', wood: ['#5b2616', '#c96a45'], body: () => <Side job={internships[1]} title="Paper in, records out" text="What OCR does, on a made-up invoice."><Scan /></Side> },
  { id: 'open-source', number: '5', name: 'Open source', title: 'Open source', room: 'belt', wood: ['#2d1c80', '#6a53e0'], body: OpenSource },
  { id: 'gofr', number: '4', name: 'GoFr', title: 'GoFr', room: 'workshop', wood: ['#0a4a52', '#19d3b8'], body: () => <Side job={gofr} title="Safe to run twice" text="Press it, then press it again. Nothing is applied a second time."><Migrate /></Side> },
  { id: 'projects', number: '3', name: 'Projects', title: 'Projects', room: 'arcade', wood: ['#5b1a6b', '#ff3fa4'], body: Projects },
  { id: 'skills', number: '2', name: 'Skills', title: 'Skills', room: 'servers', wood: ['#1d3a55', '#a8e1f5'], body: Skills },
  { id: 'art', number: '1', name: 'Art', title: 'Studio', room: 'studio', wood: ['#a8744a', '#d9a574'], body: Studio },
  { id: 'contact', number: 'G', name: 'Contact', title: 'Say hello', room: 'lobby', wood: ['#8a5a2a', '#ffc21a'], body: Contact },
  { id: 'arcade', number: 'B', name: 'Game', title: 'Basement', room: 'basement', wood: ['#1c1560', '#ff3fa4'], body: Basement },
];
