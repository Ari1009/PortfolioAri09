// Three things that go wrong in real backends. The page shows this SQL, and the worker runs the same lines.

export type CaseId = 'pay' | 'invoice' | 'crash';

interface Way { setup: string; steps: string[] }

export interface Case {
  id: CaseId; name: string; button: string; story: string;
  /** One name per request, shown on its lamp. */
  who: string[];
  off: Way; on: Way; why: string; check: string;
  read: [title: string, href: string];
}

const blog = 'https://yorozuya-jade.vercel.app/articles/';
const count = (n: number) => Array.from({ length: n }, (_, i) => String(i + 1));

export const cases: Case[] = [
  {
    id: 'pay', name: 'Charge twice', button: 'Send the payment', who: ['App', 'Razorpay', 'Recovery job'],
    story: 'One customer pays ₹500 once. The app, Razorpay and a recovery job all report it, almost at the same moment.',
    off: {
      setup: 'CREATE TABLE payments (id int GENERATED ALWAYS AS IDENTITY, booking int NOT NULL, amount int NOT NULL)',
      steps: ['SELECT count(*)::int AS paid FROM payments WHERE booking = $1', 'INSERT INTO payments (booking, amount) VALUES ($1, 500)'],
    },
    on: {
      setup: 'CREATE TABLE payments (id int GENERATED ALWAYS AS IDENTITY, booking int NOT NULL UNIQUE, amount int NOT NULL)',
      steps: ['INSERT INTO payments (booking, amount) VALUES ($1, 500)\nON CONFLICT (booking) DO NOTHING RETURNING id'],
    },
    why: 'Looking first and saving after leaves a gap, and everyone who looks during that gap sees “not paid yet”. With UNIQUE there is no gap. The database itself lets only one in.',
    check: 'SELECT count(*)::int AS charges, sum(amount)::int AS rupees_taken FROM payments',
    read: ['How to charge a customer only once', `${blog}charge-once`],
  },
  {
    id: 'invoice', name: 'Mix up invoices', button: 'Send 50 requests', who: count(50),
    story: 'Fifty customers need an invoice at once. Tax invoices need numbers that never repeat and never skip. Five of the requests fail on purpose.',
    off: {
      setup: 'CREATE TABLE invoices (number int NOT NULL, customer text NOT NULL)',
      steps: ['SELECT coalesce(max(number), 0) + 1 AS next FROM invoices', 'INSERT INTO invoices (number, customer) VALUES ($1, $2)'],
    },
    on: {
      setup: 'CREATE TABLE invoices (number int NOT NULL UNIQUE, customer text NOT NULL);\nCREATE TABLE counter (last int NOT NULL);\nINSERT INTO counter VALUES (0)',
      steps: ['WITH n AS (UPDATE counter SET last = last + 1 RETURNING last)\nINSERT INTO invoices (number, customer) SELECT last, $1 FROM n\nRETURNING number'],
    },
    why: 'Taking the number and saving the invoice happen in one step. Everyone else waits their turn, and if the invoice fails, the number goes back too.',
    check: 'SELECT count(*)::int AS invoices, count(DISTINCT number)::int AS different_numbers, max(number) AS last_number FROM invoices',
    read: ['One room, two guests, and a slow page', `${blog}one-room-two-guests`],
  },
  {
    id: 'crash', name: 'Crash halfway', button: 'Send 10 bookings', who: count(10),
    story: 'Each booking saves two things: the booking, and a message for the driver. The server dies between the two, three times out of ten.',
    off: {
      setup: 'CREATE TABLE bookings (id int PRIMARY KEY);\nCREATE TABLE messages (booking int NOT NULL)',
      steps: ['INSERT INTO bookings VALUES ($1)', 'INSERT INTO messages VALUES ($1)'],
    },
    on: {
      setup: 'CREATE TABLE bookings (id int PRIMARY KEY);\nCREATE TABLE messages (booking int NOT NULL)',
      steps: ['BEGIN', 'INSERT INTO bookings VALUES ($1)', 'INSERT INTO messages VALUES ($1)', 'COMMIT'],
    },
    why: 'Inside a transaction, both are saved or neither is. A customer who gets an error can try again. A customer with a booking and no driver finds out on the street.',
    check: 'SELECT count(*)::int AS bookings, count(m.booking)::int AS drivers_told FROM bookings b LEFT JOIN messages m ON m.booking = b.id',
    read: ['The order was saved, but nobody was told', `${blog}save-first-send-later`],
  },
];

/** What happened to one request. */
export type Lamp = 'wait' | 'busy' | 'saved' | 'refused' | 'wrong';
export type Ask = { id: CaseId; safe: boolean };
export type News =
  | { kind: 'ready' }
  | { kind: 'lamp'; i: number; lamp: Lamp; note: string }
  | { kind: 'end'; row: Record<string, number>; good: boolean; verdict: string; lamps: Lamp[] }
  | { kind: 'error'; text: string };
