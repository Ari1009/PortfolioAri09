import { useEffect, useState, type MouseEvent } from 'react';

const changed = 'pagechange';
const here = () => location.pathname.replace(/\/+$/, '') || '/';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DOORS = 260;

/** The current page. The lift doors close first, then the page changes behind them. */
export function usePath() {
  const [path, setPath] = useState(here);
  const [doors, setDoors] = useState<'open' | 'shut'>('open');
  useEffect(() => {
    let timer = 0;
    const read = () => {
      clearTimeout(timer);
      if (still) return setPath(here());
      setDoors('shut');
      timer = window.setTimeout(() => { setPath(here()); setDoors('open'); }, DOORS);
    };
    let last = here();
    const back = () => { if (here() !== last) { last = here(); read(); } };
    const push = () => { last = here(); read(); };
    addEventListener('popstate', back);
    addEventListener(changed, push);
    return () => { clearTimeout(timer); removeEventListener('popstate', back); removeEventListener(changed, push); };
  }, []);
  return { path, doors };
}

/** Use on a normal link. New tabs and middle clicks still work as usual. */
export const go = (e: MouseEvent<HTMLAnchorElement>) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
  e.preventDefault();
  const { pathname, hash } = e.currentTarget;
  const same = pathname === here();
  history.pushState(null, '', pathname + hash);
  if (!same) dispatchEvent(new Event(changed));
};
