import { useEffect, useState } from 'react';
import saved from './pulls.json';

export interface Pull { repo: string; id: number; what: string; link: string; merged: boolean; date: string }
interface Raw { repo: string; id: number; title: string; merged: boolean; date: string }

const MINUTE = 60_000, DAY = 86_400_000;
const url = 'https://api.github.com/search/issues?q=author:Ari1009+type:pr+-user:Ari1009&sort=created&per_page=100';
// Practice repositories from my first months on GitHub.
const practice = ['zero-to-mastery', 'GDSC-SGGSCC', 'ossamamehmood', 'WeBeginners-Community', 'fineanmol', 'EddieHubCommunity', 'Decoders-explore', 'sulakshanachetry', 'tsparticles'];
// Clearer wording for some of them. Anything new uses its title from GitHub.
const wording: Record<string, string> = {
  'gofr-dev/gofr#2051': 'Added Elasticsearch migrations to this Go framework',
  'meshery/meshery#26995': 'Adapter results are saved even with no event stream open',
  'meshery/meshery#26919': 'Deleted Secret values are now cleared from the database',
  'CCExtractor/ccextractor#1721': 'Fixed the 16-bit sequence in the MCC caption encoder',
  'stdlib-js/stdlib#6527': 'Accessor array support in a statistics package',
  'vitessio/vitess#16038': 'Clearer test failures across the Go tests',
  'oppia/oppia#20540': 'Clicking a page number now opens that page',
  'oppia/oppia#20351': 'Fixed the length limit in the feedback form',
  'internetarchive/openlibrary#7729': 'Simpler sign-up with one password field',
  'pinterest/querybook#1466': 'Pinned NumPy so a new version can’t break the app',
  'pinterest/querybook#1472': 'Fixed a link in the documentation',
};

const tidy = (list: Raw[]): Pull[] => list
  .map((p) => ({
    repo: p.repo, id: p.id, merged: p.merged, date: p.date, link: `https://github.com/${p.repo}/pull/${p.id}`,
    what: wording[`${p.repo}#${p.id}`] ?? p.title.replace(/^(\[[^\]]+\]|\w+(\([^)]*\))?:)\s*/, '').trim(),
  }))
  // An old pull request nobody has reviewed in half a year isn't news.
  .filter((p) => p.merged || Date.now() - Date.parse(p.date) < 180 * DAY)
  .sort((a, b) => b.date.localeCompare(a.date));

let asked: Promise<Pull[] | null> | null = null;

async function ask(): Promise<Pull[] | null> {
  try {
    const kept = JSON.parse(localStorage.getItem('pulls') ?? 'null');
    if (kept && Date.now() - kept.at < 15 * MINUTE) return tidy(kept.list);
  } catch { /* no storage: ask GitHub */ }
  try {
    // GitHub sends 100 at a time, and never more than 1,000.
    const items: any[] = [];
    for (let page = 1, total = 1; items.length < total && page <= 10; page++) {
      const res = await fetch(`${url}&page=${page}`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) return null;
      const part = await res.json();
      if (!part.items.length) break;
      items.push(...part.items);
      total = part.total_count;
    }
    const list: Raw[] = items.map((i: any) => ({
      repo: i.repository_url.split('/repos/')[1], id: i.number, title: i.title, state: i.state,
      merged: !!i.pull_request?.merged_at, date: (i.pull_request?.merged_at ?? i.created_at).slice(0, 10),
    })).filter((p: Raw & { state: string }) => (p.merged || p.state === 'open') && !practice.includes(p.repo.split('/')[0]));
    if (!list.length) return null;
    try { localStorage.setItem('pulls', JSON.stringify({ at: Date.now(), list })); } catch { /* fine without it */ }
    return tidy(list);
  } catch {
    return null;
  }
}

/** My pull requests, straight from GitHub. Until it answers, or if it can't, the saved list is shown. */
export function usePulls() {
  const [state, setState] = useState<{ pulls: Pull[]; live: boolean }>(() => ({ pulls: tidy(saved), live: false }));
  useEffect(() => {
    let here = true;
    (asked ??= ask()).then((pulls) => { if (here && pulls) setState({ pulls, live: true }); });
    return () => { here = false; };
  }, []);
  return state;
}
