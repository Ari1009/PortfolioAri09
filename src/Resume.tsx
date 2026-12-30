import { useLayoutEffect } from 'react';
import { allPulls, education, faze, gofr, internships, me, projects, resume, skills, wins } from './data';
import { usePulls } from './usePulls';
import Menu from './Menu';
import { go } from './router';

const Link = ({ href, children }: { href: string; children: string }) => <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{children}</a>;

export default function Resume() {
  const { pulls } = usePulls();
  useLayoutEffect(() => { document.title = `Résumé, ${me.name}`; window.scrollTo(0, 0); }, []);
  return (
    <>
    <Menu at="resume" more={<a href="/" onClick={go}>Home</a>} />
    <main className="resume">
      <header>
        <h1>{me.name}</h1>
        <p className="big">{me.role}, {me.place}</p>
        <p><strong>{me.hook}</strong> {me.intro}</p>
        <p className="links"><Link href={`mailto:${me.email}`}>{me.email}</Link><Link href={me.linkedin}>LinkedIn</Link><Link href={me.github}>GitHub</Link><Link href={me.blog}>Blog</Link><Link href={me.leetcode}>LeetCode</Link></p>
        <p className="row"><a className="key go" href={resume} download="Arihant-Pal-Resume.pdf">Download résumé</a></p>
      </header>
      <section>
        <h2>Work</h2>
        {[faze, gofr, ...internships].map((j) => (
          <article key={j.org}><h3>{j.org}</h3><p className="meta">{j.role}, {j.place}. {j.dates}</p><ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul></article>
        ))}
      </section>
      <section>
        <h2>Projects</h2>
        {projects.map((p) => (
          <article key={p.id}><h3>{p.name}</h3><p className="meta">{p.kind}. {p.tech.join(', ')}</p><p>{p.about}</p><ul>{p.built.slice(0, 2).map((b) => <li key={b}>{b}</li>)}</ul><p className="links"><a href={`/projects/${p.id}`} onClick={go}>See pictures</a>{p.links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</p></article>
        ))}
      </section>
      <section>
        <h2>Open source</h2>
        <ul>{pulls.slice(0, 10).map((p) => <li key={p.link}><Link href={p.link}>{p.repo.split('/')[1]}</Link>: {p.what}{p.merged ? '' : ' (waiting for review)'}</li>)}</ul>
        <p className="links"><Link href={allPulls}>All merged pull requests</Link></p>
      </section>
      <section><h2>Skills</h2><dl>{Object.entries(skills).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v.join(', ')}</dd></div>)}</dl></section>
      <section><h2>Education and awards</h2><p>{education.degree}, {education.school}, {education.dates}</p><ul>{wins.map((w) => <li key={w}>{w}</li>)}</ul></section>
    </main>
    </>
  );
}
