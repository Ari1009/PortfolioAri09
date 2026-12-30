import type { MouseEvent, ReactNode } from 'react';
import { me } from './data';
import { go } from './router';

/** The floors people ask for most. "Work" lists every job. */
const menu: [id: string, name: string][] = [['about', 'About'], ['work', 'Work'], ['open-source', 'Open source'], ['projects', 'Projects'], ['skills', 'Skills'], ['contact', 'Contact']];
const onPhone = ['work', 'projects', 'skills', 'contact'];

/** The same menu on every page: along the top, and on a phone also along the bottom. In the tower, `ride` moves the lift instead of opening a page. */
export default function Menu({ at, ride, more }: { at?: string; ride?: (id: string) => void; more: ReactNode }) {
  const press = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (!ride || e.metaKey || e.ctrlKey || e.shiftKey) return go(e);
    e.preventDefault();
    ride(id);
  };
  const links = (list: typeof menu) => list.map(([id, name]) => <a key={id} href={`/#${id}`} onClick={press(id)} aria-current={at === id ? 'true' : undefined}>{name}</a>);
  return (
    <>
      <header className="bar">
        <a className="brand" href="/" onClick={press('roof')}>{me.name}</a>
        <nav aria-label="Main menu">{links(menu)}<a href={me.blog} target="_blank" rel="noreferrer">Blog</a></nav>
        <a className="cv blog" href={me.blog} target="_blank" rel="noreferrer">Blog</a>
        <a className="cv" href="/resume" onClick={go} aria-current={at === 'resume' ? 'page' : undefined}>Résumé</a>
      </header>
      <nav className="tabs" aria-label="Quick menu">{links(menu.filter(([id]) => onPhone.includes(id)))}{more}</nav>
    </>
  );
}
