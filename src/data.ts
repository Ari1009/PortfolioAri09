// Everything the site says about me. The game and the résumé both read from here.

/** My one-page resume, in public/. */
export const resume = '/Arihant-Pal-Resume.pdf';

export const me = {
  name: 'Arihant Pal',
  role: 'Software Engineer',
  place: 'Mumbai, India',
  hook: 'I build backends for things that can’t go wrong.',
  intro: 'Bookings, payments, live tracking. I work mostly in Go and PostgreSQL, and contribute to open source.',
  speaks: 'English, Hindi and some Japanese',
  offline: 'Drawing, anime, games and the gym',
  email: 'arihant0pal@gmail.com',
  github: 'https://github.com/Ari1009',
  linkedin: 'https://www.linkedin.com/in/arihant-pal-2b8714228/',
  blog: 'https://yorozuya-jade.vercel.app',
  leetcode: 'https://leetcode.com/Ari09/',
};

export const skills: Record<string, string[]> = {
  Languages: ['Go', 'Python', 'TypeScript', 'SQL', 'C++'],
  Backend: ['Gin', 'GORM', 'Node.js', 'REST APIs', 'Webhooks', 'OAuth2'],
  Data: ['PostgreSQL', 'PostGIS', 'Redis', 'MongoDB', 'SQLite', 'Elasticsearch', 'Qdrant'],
  Cloud: ['AWS', 'Docker', 'Linux', 'Nginx', 'GitHub Actions'],
  Frontend: ['React', 'Next.js', 'Tailwind CSS'],
  AI: ['LLM pipelines', 'Semantic search', 'Embeddings', 'Voice agents', 'Groq', 'OpenRouter', 'LiveKit'],
};

/** How the AI in my projects works, step by step. */
export const flows: { id: string; name: string; steps: string[] }[] = [
  { id: 'lexisort', name: 'LexiSort', steps: ['New email', 'AI sums it up', 'Meaning becomes numbers', 'Saved in Qdrant', 'Search by meaning'] },
  { id: 'courseflow', name: 'CourseFlow', steps: ['Your topic', 'AI plans a course', 'Quiz', 'AI reads your answers', 'Next lesson changes'] },
  { id: 'frontdesk', name: 'Frontdesk', steps: ['Caller speaks', 'Speech to text', 'AI answers', 'Unsure? Ask a person', 'Remembers the answer'] },
];

export interface Job { org: string; /** What the place is, for people who don't know it. */ what: string; /** The one result to remember. */ best: string; role: string; place: string; dates: string; points: string[] }

export const faze: Job = {
  org: 'Faze', what: 'I build the system behind a cab and hotel-transport platform.', best: 'Made sure each customer is charged only once, and tested live tracking with 1,000 simulated trips at once.', role: 'Software Engineer', place: 'Mumbai', dates: 'Dec 2025 to now',
  points: [
    'Own the backend that runs booking, pricing, cars and billing for a cab and hotel-transport platform. Go, PostgreSQL and AWS.',
    'Made sure a customer is charged only once, even when the app, Razorpay and a recovery job all report the same payment.',
    'Built live car tracking that switches to the driver’s phone when the car’s own GPS goes quiet. It runs on Redis Streams.',
    'Cut the error in measured trip distance from 10.5% to under 1% on three replayed road-test trips.',
    'Built a Go tool that simulates 1,000 trips at once, about 11,000 GPS points a second. Nothing failed, and 95% of saves took 75 ms or less.',
    'Built GST invoicing with credit notes. Invoice numbers never skip or repeat, tested with 50 requests at the same moment.',
    'Found why half the GPS readings vanished in a road test: a second copy of the backend was quietly taking them from the same Redis queue.',
    'Built the staff dashboard, where trips update live without refreshing the page. Next.js and TypeScript.',
  ],
};

export const cncf: Job = {
  org: 'Meshery and PipeCD', what: 'Two Cloud Native Computing Foundation projects that help teams run Kubernetes.', best: 'Stopped one oversized item from losing a whole batch of Kubernetes data, and kept excluded Secrets from being sent.', role: 'Open Source Contributor', place: 'Remote', dates: 'Dec 2026',
  points: [
    'Meshery lost a whole batch of Kubernetes data if one item was over the 1 MB limit. Now batches are split by size.',
    'Kept Meshery from sending Secrets the user had left out when Kubernetes is down at startup.',
    'Fixed a PipeCD update step that reset how traffic was shared between two versions.',
  ],
};

export const gofr: Job = {
  org: 'GoFr', what: 'A free, open-source toolkit for building services in Go.', best: 'Added support for Elasticsearch, a search database, to its database update tool. Merged with 1,526 new lines.', role: 'Contributor, GoFr Summer of Code', place: 'Remote', dates: 'Jun to Aug 2025',
  points: [
    'Added Elasticsearch, a search database, to GoFr’s migration tool, which updates a database step by step. Merged with 1,526 new lines across 13 files.',
    'Every finished step is numbered and recorded, so running the tool twice can’t apply a change twice.',
    'Tested it against a real Elasticsearch, then wrote the guide and the examples.',
  ],
};

export const internships: Job[] = [
  {
    org: 'Burgan Bank', what: 'A bank in Kuwait.', best: 'Built the system that records each visitor’s cookie choices, and collected data from 15+ websites automatically.', role: 'SDE Intern', place: 'Kuwait', dates: 'May to Jul 2024',
    points: [
      'Built the cookie consent system for GDPR, the European privacy law. It remembers each visitor’s choice and logs every change.',
      'Wrote Python that collects data from 15+ websites, so nobody had to copy it by hand. Selenium and BeautifulSoup.',
      'Built dashboards that show trends in real time, fed by REST APIs.',
    ],
  },
  {
    org: 'United Business Group', what: 'I turned paper and spreadsheets into data people could use.', best: 'Turned scanned paper into searchable text, and automated the recurring financial reports.', role: 'Data Analyst Intern', place: 'Kuwait', dates: 'Dec 2023 to Jan 2024',
    points: [
      'Turned scanned paper into text you can search, using Tesseract OCR, and loaded it into the document system.',
      'Automated the recurring financial reports with Python, using Pandas and OpenPyXL.',
      'Set up Spark on several AWS servers to process data in batches.',
    ],
  },
];

export const recentPulls = 'https://github.com/search?q=is%3Apr+is%3Amerged+author%3AAri1009+created%3A%3E2026-12-01+-user%3AAri1009&type=pullrequests';
export const allPulls = 'https://github.com/search?q=is%3Apr+is%3Amerged+author%3AAri1009&type=pullrequests';

export interface Project { id: string; name: string; kind: string; line: string; /** One caption per picture: id.webp, id-2.webp and so on. */ shots: string[]; /** A recording in public/, with a line that says what it shows. */ video?: [file: string, about: string]; about: string; hard: string; built: string[]; tech: string[]; links: [string, string][] }

export const projects: Project[] = [
  {
    id: 'caffeinosine', name: 'Caffeinosine', kind: 'Client shop, built alone', line: 'A real coffee brand’s online shop: checkout, stock, order tracking and an owner app.',
    shots: ['Home page', 'The three coffees', 'A product page', 'A page about how instant coffee is made'],
    about: 'A coffee brand in India wanted to sell online without monthly platform fees. I built the whole shop: storefront, checkout, order tracking and an owner app that runs from a phone.',
    hard: 'Two people can try to buy the last jar at the same moment. Stock changes in one step, so only one order goes through, and a repeated payment message can’t create a second order.',
    built: ['The owner signs in with a passkey, not a password.', 'Every release is tried on a copy of the live database first, and rolls back if it fails.', '85 automated tests cover stock, orders and payments.', 'The shop is live and orders open soon. Payments run in Razorpay’s test mode for now.'],
    tech: ['Next.js', 'TypeScript', 'SQLite', 'Razorpay', 'AWS', 'GitHub Actions'], links: [['Visit the shop', 'https://caffeinosinecoffee.in']],
  },
  {
    id: 'rowlaw', name: 'rowlaw', kind: 'Open-source Go tool', line: 'Learns the rules in a database, and stops AI agents from breaking them.',
    shots: ['What rowlaw does', 'The rules it found in a test shop', 'It stops a change and asks', 'The AI explains why nothing was saved'],
    video: ['/rowlaw-demo.mp4', 'A real session in Claude Code on a test shop, with the waiting shortened.'],
    about: 'AI agents can now change databases. The change can be valid and the data still wrong, like an order marked paid with no payment. rowlaw reads the data, works out the rules it follows, and undoes any change that breaks one unless a person agrees.',
    hard: 'Some patterns are only luck. rowlaw shuffles the rows and tests each guess again. If it holds just as well for shuffled data, it was a coincidence and gets dropped.',
    built: ['Found all 15 rules hidden in a test shop.', 'With the links between tables removed from three public databases, it found 35 of 42 again.', 'Every change is tried first, checked, then saved or undone as a whole.', 'Works with AI apps through MCP, in automated tests, and as a Go package.', 'It’s early. It reads whole tables on every change and hasn’t been tried on a very large database.'],
    tech: ['Go', 'PostgreSQL', 'MCP', 'Docker', 'GitHub Actions'], links: [['Play the game', 'https://rowlaw-site.vercel.app'], ['Code', 'https://github.com/Ari1009/rowlaw'], ['Go package', 'https://pkg.go.dev/github.com/Ari1009/rowlaw']],
  },
  {
    id: 'frontdesk', name: 'Frontdesk', kind: 'AI voice receptionist', line: 'Answers a salon’s phone by voice. Handled 64 of 68 test questions correctly.',
    shots: ['A caller waits while a person types the answer', 'Answers the AI has learned'],
    video: ['/frontdesk-call.mp4', 'A real recording of the app. The AI hears, decides and speaks live. The caller’s voice is computer-generated.'],
    about: 'Answers calls for a salon that is too busy to pick up. It handles prices and opening hours by voice.',
    hard: 'An AI that guesses is worse than no answer. When it isn’t sure, it asks a person on a dashboard, waits on the line with the caller, and remembers the reply for the next one.',
    built: ['Hearing, thinking and speaking all run on one laptop with free models.', 'The AI only sorts the question. Prices and answers are spoken exactly as a person wrote them.', 'Tested on 68 caller questions, including 24 it was never tuned on: 64 handled correctly.', 'A Next.js desk shows live calls and who is waiting for an answer.'],
    tech: ['Python', 'LiveKit', 'Whisper', 'Ollama', 'FastAPI', 'PostgreSQL', 'Next.js'], links: [['Code', 'https://github.com/Ari1009/Frontdesk']],
  },
  {
    id: 'heistui', name: 'Heist UI', kind: 'Open-source React components', line: 'Loud, slanted building blocks for websites, and a skill that teaches Claude Code to use them.',
    shots: ['The demo site', 'The cut-in, for big moments', 'A whole portfolio page, ready to fill in', 'The color wheel turns everything blue'],
    about: 'Most websites look alike, and AI makes that worse. Heist UI is 26 components and 3 full pages in a loud red and black style, inspired by the menus in Persona 5. One command copies them into your project, and every line is yours to change.',
    hard: 'People change the components after adding them, and adding more could wipe out their work. The command keeps every file you changed and tells you which ones.',
    built: ['Claude Code reads a short guide that comes with it, so it uses these pieces instead of drawing its own.', 'Works with a keyboard, fits phones, and calms down for people who prefer less motion.', 'Pick any color on the demo site, and it warns you when text would be hard to read.', 'Tested by installing all of it into new Next.js and Vite projects.'],
    tech: ['React', 'TypeScript', 'Tailwind CSS', 'Next.js', 'Radix', 'shadcn'], links: [['Try the demo', 'https://heist-ui.vercel.app'], ['Code', 'https://github.com/Ari1009/heist-ui'], ['npm package', 'https://www.npmjs.com/package/heist-ui']],
  },
  {
    id: 'lexisort', name: 'LexiSort', kind: 'AI email inbox', line: 'Sums up your Gmail, drafts replies and finds emails by meaning.',
    shots: ['What LexiSort does', 'A summary and key points for each email', 'The summary sits above the email', 'Dates from emails land in a calendar'],
    about: 'An inbox that sums up each email, sorts it by topic and priority, and lets you search by meaning. Search “travel plans” and it finds the flight booking.',
    hard: 'Normal search needs the same words. LexiSort turns every email into numbers that capture its meaning, stores them in Qdrant, and finds the closest ones to your question.',
    built: ['Signs in to Gmail with OAuth2.', 'Stored emails are encrypted with AES-256-GCM.', 'Drafts replies and turns emails into calendar events.'],
    tech: ['Next.js', 'TypeScript', 'Qdrant', 'Prisma', 'Redis', 'Docker'], links: [['Watch the demo', 'https://www.youtube.com/watch?v=JgoY0KaWlcQ'], ['Code', 'https://github.com/Ari1009/LexiSort']],
  },
  {
    id: 'courseflow', name: 'CourseFlow', kind: 'AI course maker', line: 'Builds a course on anything and adapts to your answers.',
    shots: ['Your courses and progress', 'What to learn next', 'A chat with the AI tutor', 'Practice projects for a course'],
    about: 'Type what you want to learn and your level. It builds a course with lessons and quizzes, and tracks how far you’ve come.',
    hard: 'A fixed course can’t know what you find difficult. After each quiz, the AI reads your answers and changes what comes next.',
    built: ['Each lesson is written when you open it, using your quiz results so far.', 'If one AI model is busy or shut down, it tries the next one.', 'Has its own sign in, and checks that every course belongs to the person asking.'],
    tech: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Groq'], links: [['Open CourseFlow', 'https://courseflow-rosy.vercel.app'], ['Watch the demo', 'https://www.youtube.com/watch?v=khp38b4z5MU'], ['Code', 'https://github.com/Ari1009/CourseFlow']],
  },
  {
    id: 'sumistration', name: 'Sumistration', kind: 'My art, as a manga', line: 'A gallery of my drawings, laid out like a manga.',
    shots: ['The cover', 'Phone wallpapers', 'Laptop wallpapers', 'Profile pictures'],
    about: 'My drawings in a gallery laid out like a manga, with panels, sound effects and a pen that leaves ink behind it.',
    hard: 'Lots of large pictures usually means a slow phone. Each one is cut into several sizes when the site is built, so a phone only loads what it can show.',
    built: ['No database, so nothing can fall asleep or break.', 'The ink trail and effects switch off for people who prefer less motion.'],
    tech: ['React', 'TypeScript', 'Vite', 'sharp'], links: [['See the art', 'https://sumistration.vercel.app'], ['Code', 'https://github.com/Ari1009/Sumistration']],
  },
  {
    id: 'devtab', name: 'DevTab', kind: 'Browser new tab', line: 'GitHub, LeetCode and tech news on every new tab.',
    shots: ['The whole new tab', 'A year of GitHub activity', 'Articles and LeetCode stats'],
    about: 'A new tab page for Chrome and Firefox that shows a developer’s day: GitHub activity, LeetCode stats, Hacker News and more. Every box can be dragged and resized.',
    hard: 'Everyone wants a different layout. DevTab remembers where you put each box, even after the browser closes, without needing a server.',
    built: ['Reads the GitHub, LeetCode, Hacker News, Dev.to and Stack Overflow APIs straight from the browser.', 'The layout is saved on your own computer.', 'It’s my most-starred project on this page.'],
    tech: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'], links: [['Code', 'https://github.com/Ari1009/DevTab']],
  },
  {
    id: 'gitit', name: 'Gitit', kind: 'GitHub issue finder', line: 'Open issues from many repositories in one list.',
    shots: ['Matching issues from a repository', 'Adding a repository and its labels'],
    about: 'Follow issues from many GitHub repositories in one list. Add a repository, pick the labels you care about, and see only the open issues that match.',
    hard: 'Contributors have to check every project one by one. Gitit asks GitHub for just the labels you chose in each repository, then puts the answers together.',
    built: ['Uses GitHub’s GraphQL API.', 'Every repository has its own labels.', 'You need your own GitHub token to load issues.'],
    tech: ['React', 'JavaScript', 'GraphQL', 'Tailwind CSS'], links: [['Open Gitit', 'https://gitit.vercel.app'], ['Code', 'https://github.com/Ari1009/Gitit']],
  },
  {
    id: 'unicodegrid', name: 'Unicode Grid', kind: 'Live multiplayer board', line: 'A board that everyone online fills in together.',
    shots: ['The shared board', 'Picking a square, with three players online', 'Going back through the history'],
    about: 'A shared 10 by 10 board. Everyone online sees each new character the moment it’s placed, and you can look back at how the board filled up.',
    hard: 'A browser can’t be trusted to follow the rules. The server checks every move and its waiting time before anyone else sees it.',
    built: ['Socket.IO sends each move to every player.', 'A history view goes back second by second.', 'Shows how many players are online.'],
    tech: ['React', 'TypeScript', 'Node.js', 'Express', 'Socket.IO'], links: [['Code', 'https://github.com/Ari1009/Gamitar']],
  },
  {
    id: 'yorozuya', name: 'Yorozuya', kind: 'My blog', line: 'Articles on Go, Postgres and system design, with code you can run.',
    shots: ['The home page', 'The newest posts, dark theme', 'Running JavaScript inside a post', 'Postgres refuses a double booking'],
    about: 'Where I write about Go, Postgres and the bugs I meet. Many examples run right on the page, and most of those can be edited. It looks like an old Japanese print shop.',
    hard: 'I wanted readers to run the code without a server or an account. So Go is compiled for the browser, and the SQL runs in a real Postgres there too.',
    built: ['Go, SQL and JavaScript run inside the posts.', 'Search, topics, comments and an RSS feed.', 'A script turns old woodblock prints into two-ink covers.'],
    tech: ['Next.js', 'TypeScript', 'Go', 'WebAssembly', 'PGlite'], links: [['Read the blog', me.blog], ['Code', 'https://github.com/Ari1009/yorozuya']],
  },
];

export const education = { degree: 'B.Tech, Computer Science & Engineering', school: 'National Institute of Technology, Silchar', dates: '2021 to 2025' };

export const wins = [
  'LeetCode Knight, top 3.14% in the world',
  '1st place, GDSC Explore hackathon',
  'National finalist, Dark Patterns Buster Hackathon (Government of India)',
];
