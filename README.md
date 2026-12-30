# arihant pal, portfolio

My portfolio is a tower. You start on the roof and take the lift down, and every floor is a different part of my work.

Live at https://ari1009.vercel.app

![The roof of the tower](docs/home.png)

## Floors

| Floor | What is there |
|---|---|
| R | Roof |
| 9 | About me |
| 8 | Faze |
| 7 | GoFr |
| 6 | Burgan Bank |
| 5 | United Business Group |
| 4 | Open source, live from GitHub |
| 3 | My best projects, with a page for all of them |
| 2 | Skills |
| 1 | My art |
| G | Contact |
| B | The same story as a side-scrolling game |

`/break` lets visitors send requests that break a backend, then switch the protection on. It runs a real Postgres in the browser ([PGlite](https://pglite.dev)).

`/resume` has my work on one page. Its download button gives `public/Arihant-Pal-Resume.pdf`; replace that file to update it.

## Run it

```
npm install
npm run dev
```

## Where things are

- `src/data.ts` has every fact on the site. Edit this to change the content.
- `src/tower` has the lift, the floors and the drawn rooms.
- `src/usePulls.ts` loads my pull requests from GitHub and keeps them for an hour. If GitHub doesn't answer, `src/pulls.json` is shown.
- `src/lab` is the page that breaks. The SQL it shows is the SQL it runs.
- `src/play` is the game. It only loads when you open it.

Built with React, TypeScript, Vite and canvas.
