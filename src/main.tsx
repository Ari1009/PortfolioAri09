import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import '@fontsource/jersey-10/latin-400.css';
import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { projects } from './data';
import { Lost, OpenSourcePage, ProjectPage, ProjectsPage } from './details';
import './index.css';
import Resume from './Resume';
import { usePath } from './router';
import Tower from './tower/Tower';

const Game = lazy(() => import('./play/Game'));
const Lab = lazy(() => import('./lab/Lab'));

function Page({ path }: { path: string }) {
  const id = path.match(/^\/projects\/(\w+)$/)?.[1];
  if (path === '/') return <Tower />;
  if (path === '/resume') return <Resume />;
  if (path === '/open-source') return <OpenSourcePage />;
  if (path === '/projects') return <ProjectsPage />;
  if (path === '/break') return <Suspense fallback={<p className="loading">Loading</p>}><Lab /></Suspense>;
  if (path === '/game') return <Suspense fallback={<p className="loading">Loading the game</p>}><Game leave={() => { history.pushState(null, '', '/#arcade'); dispatchEvent(new Event('pagechange')); }} /></Suspense>;
  if (id && projects.some((p) => p.id === id)) return <ProjectPage key={id} id={id} />;
  return <Lost />;
}

function App() {
  const { path, doors } = usePath();
  return <><Page path={path} /><div className="doors" data-state={doors} aria-hidden="true"><i /><i /></div></>;
}

history.scrollRestoration = 'manual';
createRoot(document.getElementById('root')!).render(<App />);
