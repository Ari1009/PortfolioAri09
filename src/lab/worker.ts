import { PGlite } from '@electric-sql/pglite';
import { cases, type Ask, type Case, type Lamp, type News } from './cases';

// A real Postgres, away from the page so nothing stutters.
const port = self as unknown as { postMessage: (n: News) => void; onmessage: ((e: MessageEvent<Ask>) => void) | null };
const opening = PGlite.create();
opening.catch(() => {}); // reported when the first test asks for it

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const some = (from: number, to: number) => from + Math.random() * (to - from);

async function run(db: PGlite, c: Case, safe: boolean) {
  const { setup, steps } = safe ? c.on : c.off;
  await db.exec('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  await db.exec(setup);
  const lamps: Lamp[] = c.who.map(() => 'wait');
  const tell = (i: number, lamp: Lamp, note: string) => { lamps[i] = lamp; port.postMessage({ kind: 'lamp', i, lamp, note }); };
  const all = (one: (i: number) => Promise<void>) => Promise.all(c.who.map(async (_, i) => { await wait(some(0, c.id === 'pay' ? 250 : 900)); tell(i, 'busy', ''); await one(i); }));
  // The time a real request spends talking to other servers.
  const slow = () => wait(some(300, 600));

  if (c.id === 'pay') {
    await all(async (i) => {
      if (safe) {
        await slow();
        const { rows } = await db.query(steps[0], [7]);
        return tell(i, rows.length ? 'saved' : 'refused', rows.length ? 'charged ₹500' : 'already paid');
      }
      const { rows } = await db.query<{ paid: number }>(steps[0], [7]);
      await slow();
      if (rows[0].paid) return tell(i, 'refused', 'already paid');
      await db.query(steps[1], [7]);
      tell(i, lamps.some((l) => l === 'saved') ? 'wrong' : 'saved', 'charged ₹500');
    });
  } else if (c.id === 'invoice') {
    const used = new Set<number>();
    await all(async (i) => {
      const customer = i % 10 === 4 ? null : `Customer ${i + 1}`; // no name, so the database says no
      try {
        let number: number;
        if (safe) {
          await slow();
          number = (await db.query<{ number: number }>(steps[0], [customer])).rows[0].number;
        } else {
          number = (await db.query<{ next: number }>(steps[0])).rows[0].next;
          await slow();
          await db.query(steps[1], [number, customer]);
        }
        tell(i, used.has(number) ? 'wrong' : 'saved', `invoice ${number}`);
        used.add(number);
      } catch (e) {
        if (customer) throw e;
        tell(i, 'refused', 'failed on purpose');
      }
    });
  } else {
    const dies = new Set(c.who.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 3));
    await all(async (i) => {
      await slow();
      if (!safe) {
        await db.query(steps[0], [i + 1]);
        if (dies.has(i)) return tell(i, 'wrong', 'server died, no driver');
        await db.query(steps[1], [i + 1]);
        return tell(i, 'saved', 'booked, driver told');
      }
      // db.transaction sends BEGIN and COMMIT, and ROLLBACK if anything goes wrong inside.
      const died = new Error('server died');
      try {
        await db.transaction(async (tx) => {
          await tx.query(steps[1], [i + 1]);
          if (dies.has(i)) throw died;
          await tx.query(steps[2], [i + 1]);
        });
        tell(i, 'saved', 'booked, driver told');
      } catch (e) {
        if (e !== died) throw e;
        tell(i, 'refused', 'server died, nothing saved');
      }
    });
  }

  const row = (await db.query<Record<string, number>>(c.check)).rows[0];
  const [good, verdict] = judge(c, row);
  port.postMessage({ kind: 'end', row, good, verdict, lamps });
}

/** Reads the result from the database, not from what the requests said. */
function judge(c: Case, r: Record<string, number>): [boolean, string] {
  if (c.id === 'pay') return r.charges === 1 ? [true, 'Charged once. The other two were told it’s already paid.'] : [false, `The customer paid ₹500 and was charged ₹${r.rupees_taken.toLocaleString('en-IN')}.`];
  if (c.id === 'invoice') {
    const same = r.invoices - r.different_numbers;
    return same || r.last_number !== r.invoices
      ? [false, `${same} of ${r.invoices} invoices have a number that was already used.`]
      : [true, `${r.invoices} invoices, numbered 1 to ${r.last_number}. None repeated, none skipped.`];
  }
  const lost = r.bookings - r.drivers_told;
  return lost ? [false, `${lost} customers have a booking, and no driver knows about it.`] : [true, 'Every saved booking has a driver. The three that crashed left nothing behind.'];
}

port.onmessage = async ({ data }) => {
  try {
    const db = await opening;
    port.postMessage({ kind: 'ready' });
    await run(db, cases.find((c) => c.id === data.id)!, data.safe);
  } catch (e) {
    port.postMessage({ kind: 'error', text: e instanceof Error ? e.message : String(e) });
  }
};
