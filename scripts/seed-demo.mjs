#!/usr/bin/env node
/*
 * Darsly demo data seeder + end-to-end API check.
 *
 * Talks to the REAL API only (the same endpoints the frontend uses), so it also verifies the backend rules
 * while it creates the data: users, instructors, courses, modules, lessons, quizzes, assignments,
 * enrollments, progress, quiz attempts, submissions and grades.
 *
 * Usage (Node 18+, no dependencies):
 *   node seed-demo.mjs
 *
 * Optional environment variables:
 *   API_URL         default http://localhost:5224
 *   DEMO_PASSWORD   password of every demo account, default Darsly@Demo2026 (it is public by design)
 *   ADMIN_EMAIL / ADMIN_PASSWORD   the seeded admin; enables the admin checks
 *   DEMO_ADMIN=1    also create demo-admin@example.com (needs the admin credentials)
 *   THUMB_BASE      base URL of the course thumbnails, for example http://localhost:5173/thumbnails
 *                   (the PNG files <course key>.png are served by the frontend from public/thumbnails)
 *
 * Run it on a fresh database. Existing courses (same title and owner) are skipped, but their student
 * activity is not repeated.
 */

const BASE = (process.env.API_URL || 'http://localhost:5224').replace(/\/+$/, '');
const PASSWORD = process.env.DEMO_PASSWORD || 'Darsly@Demo2026';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || '';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const MAKE_DEMO_ADMIN = process.env.DEMO_ADMIN === '1';
const THUMB_BASE = (process.env.THUMB_BASE || '').replace(/\/+$/, '');

// ---------------------------------------------------------------- helpers

const results = [];
const counters = {
  users: 0,
  courses: 0,
  lessons: 0,
  quizzes: 0,
  questions: 0,
  assignments: 0,
  enrollments: 0,
  lessonCompletions: 0,
  attempts: 0,
  submissions: 0,
  grades: 0,
};

function check(name, condition, detail = '') {
  const ok = Boolean(condition);
  results.push({ name, ok, detail });
  const suffix = ok || !detail ? '' : `  -> ${detail}`;
  console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${name}${suffix}`);
}

function step(title) {
  console.log(`\n=== ${title} ===`);
}

async function call(method, path, { token, body, query } = {}) {
  const url = new URL(`${BASE}/api${path}`);
  for (const [key, value] of Object.entries(query || {})) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  }
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(30000),
    });
  } catch (error) {
    throw new Error(`Cannot reach the API at ${BASE} (${error.cause?.code || error.message}). Is it running?`);
  }
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: response.status, ok: response.ok, data, raw: text };
}

async function must(method, path, options = {}) {
  const response = await call(method, path, options);
  if (!response.ok) {
    throw new Error(`${method} ${path} -> ${response.status} ${response.raw.slice(0, 400)}`);
  }
  return response.data;
}

const daysFromNow = (days) => new Date(Date.now() + days * 86400000).toISOString();
const fence = '`'.repeat(3);
const md = (heading, paragraph, bullets = [], code) =>
  [
    `## ${heading}`,
    '',
    paragraph,
    ...(bullets.length ? ['', ...bullets.map((item) => `- ${item}`)] : []),
    ...(code ? ['', `${fence}${code.lang}`, code.src, fence] : []),
  ].join('\n');

const T = (title, minutes, body) => ({ type: 'Text', title, minutes, content: body });
const V = (title, minutes, videoId) => ({ type: 'Video', title, minutes, videoId });
const L = (title, minutes, url) => ({ type: 'Link', title, minutes, url });

// ---------------------------------------------------------------- accounts

const PEOPLE = {
  // instructors
  demoI: { fullName: 'Demo Instructor', email: 'demo-instructor@example.com', instructor: true },
  mariam: { fullName: 'Mariam Fathy', email: 'mariam.fathy@example.com', instructor: true },
  ahmed: { fullName: 'Ahmed Nabil', email: 'ahmed.nabil@example.com', instructor: true },
  // students
  demo: { fullName: 'Demo Student', email: 'demo@example.com' },
  sara: { fullName: 'Sara Ahmed', email: 'sara.ahmed@example.com' },
  omar: { fullName: 'Omar Hassan', email: 'omar.hassan@example.com' },
  nour: { fullName: 'Nour Ali', email: 'nour.ali@example.com' },
  youssef: { fullName: 'Youssef Khaled', email: 'youssef.khaled@example.com' },
  mona: { fullName: 'Mona Ibrahim', email: 'mona.ibrahim@example.com' },
  karim: { fullName: 'Karim Adel', email: 'karim.adel@example.com' },
  laila: { fullName: 'Laila Mostafa', email: 'laila.mostafa@example.com' },
};

async function ensureUser(person) {
  const body = {
    fullName: person.fullName,
    email: person.email,
    password: PASSWORD,
    registerAsInstructor: Boolean(person.instructor),
  };
  let response = await call('POST', '/auth/register', { body });
  if (response.status === 201) {
    counters.users++;
  } else if (response.status === 409) {
    response = await call('POST', '/auth/login', { body: { email: person.email, password: PASSWORD } });
    if (response.status !== 200) {
      throw new Error(`${person.email} already exists but login failed (${response.status}): the password is different or the account is deactivated. Use a fresh database or the same DEMO_PASSWORD.`);
    }
  } else {
    throw new Error(`register ${person.email} -> ${response.status} ${response.raw.slice(0, 300)}`);
  }
  const expectedRole = person.instructor ? 'Instructor' : 'Student';
  check(`account ${person.email} has role ${expectedRole}`, response.data.user.role === expectedRole, response.data.user.role);
  return { ...person, token: response.data.accessToken, id: response.data.user.id };
}

// ---------------------------------------------------------------- course catalogue

const VIDEO = {
  html: 'UB1O30fR-EE', // HTML Crash Course (Traversy Media)
  css: 'r1xBCi5SOjw', // CSS Crash Course Tutorial (freeCodeCamp)
  jsCrash: 'hdI2bqOjy3c', // JavaScript Crash Course For Beginners (Traversy Media)
  js: 'PkZNo7MFNFg', // Learn JavaScript - Full Course for Beginners (freeCodeCamp)
  react: 'DLX62G4lc44', // Learn React JS - Full Course for Beginners (freeCodeCamp)
  reactProject: 'W4M-g9wsEC4', // React project tutorial: AI code explainer (freeCodeCamp)
  flexbox: 'JJSoEo8JSnc', // Flexbox CSS in 20 Minutes (Traversy Media)
  responsiveGrid: 'moBhzSC455oQ', // Build a Responsive Grid CSS Website (Traversy Media)
  python: 'rfscVS0vtbw', // Learn Python - Full Course for Beginners (freeCodeCamp)
  pandas: 'b2mLDkMSyn4', // Data Analysis with Python, part 4: tabular data with pandas (freeCodeCamp)
  sql: 'HXV3zeQKqGY', // SQL Tutorial - Full Database Course for Beginners (freeCodeCamp)
  ux: 'ONrvf5bjsF8', // UI UX Tutorial For Beginners (Intellipaat)
  figma: 'mT_Jjn8RJdo', // Learn Figma for UI/UX Design (freeCodeCamp)
  git: 'RGOj5yH7evk', // Git and GitHub for Beginners - Crash Course (freeCodeCamp)
  gitWorkflows: 'mAFoROnOfHs', // Git & GitHub Crash Course for Beginners (freeCodeCamp)
};

// question tuple: [type, text, points, options (null for TrueFalse), correct (index array, or boolean for TrueFalse)]
const COURSES = [
  {
    key: 'web',
    owner: 'demoI',
    title: 'Introduction to Web Development',
    category: 'Web Development',
    level: 'Beginner',
    description: 'Learn how web pages are built with HTML, CSS and a little JavaScript, step by step.',
    modules: [
      {
        title: 'Getting started',
        lessons: [
          V('HTML crash course', 60, VIDEO.html),
          T(
            'How browsers work',
            8,
            md('How browsers work', 'A browser downloads HTML, builds a page structure and paints it on the screen.', [
              'The server sends HTML, CSS and JavaScript files',
              'The browser parses HTML into the DOM tree',
              'CSS rules decide how each element looks',
            ]),
          ),
          L('MDN: Learn web development', 5, 'https://developer.mozilla.org/en-US/docs/Learn_web_development'),
        ],
      },
      {
        title: 'Styling and behaviour',
        lessons: [
          T(
            'CSS basics',
            12,
            md('CSS basics', 'CSS describes the look of HTML elements with selectors and declarations.', [], {
              lang: 'css',
              src: '.card {\n  padding: 16px;\n  border-radius: 12px;\n}',
            }),
          ),
          V('CSS crash course', 24, VIDEO.css),
          T(
            'Layouts with Flexbox',
            12,
            md('Flexbox', 'Flexbox arranges items in a row or a column and controls spacing between them.', [
              'display: flex turns a container into a flex container',
              'justify-content aligns items on the main axis',
              'align-items aligns items on the cross axis',
            ]),
          ),
          V('JavaScript crash course', 100, VIDEO.jsCrash),
        ],
      },
    ],
    quiz: {
      title: 'Web basics quiz',
      maxAttempts: 3,
      questions: [
        ['SingleChoice', 'Which HTML tag creates the main heading of a page?', 1, ['<h1>', '<p>', '<title>', '<div>'], [0]],
        ['MultipleChoice', 'Which of these are valid CSS selectors?', 2, ['.card', '#main', 'div > p', '<body>'], [0, 1, 2]],
        ['TrueFalse', 'CSS controls how HTML elements look.', 1, null, true],
      ],
    },
    assignments: [
      {
        title: 'Build your first web page',
        instructions: 'Create a simple HTML page about yourself with a heading, a paragraph and one link. Share a link or paste the code.',
        dueDays: 14,
        maxScore: 100,
      },
      {
        title: 'Write a README',
        instructions: 'Write a short README that explains what your page is about and how to open it.',
        dueDays: -3,
        maxScore: 50,
      },
    ],
    publish: true,
  },
  {
    key: 'js',
    owner: 'demoI',
    title: 'JavaScript Essentials',
    category: 'Programming',
    level: 'Beginner',
    description: 'Master variables, functions, arrays and objects, the core of the JavaScript language.',
    modules: [
      {
        title: 'Language basics',
        lessons: [
          V('JavaScript full course for beginners', 200, VIDEO.js),
          T(
            'Variables and types',
            9,
            md('Variables and types', 'Use const by default and let when a value must change.', [], {
              lang: 'js',
              src: "const name = 'Darsly';\nlet visits = 0;\nvisits += 1;",
            }),
          ),
          T(
            'Functions',
            10,
            md('Functions', 'Functions group reusable logic. Arrow functions are short and common.', [], {
              lang: 'js',
              src: 'const add = (a, b) => a + b;\nconsole.log(add(2, 3));',
            }),
          ),
        ],
      },
      {
        title: 'Working with data',
        lessons: [
          T(
            'Arrays and objects',
            12,
            md('Arrays and objects', 'Arrays hold ordered lists and objects hold named values.', [
              'map transforms every item',
              'filter keeps the items that match',
              'Object keys are strings',
            ]),
          ),
          T('Loops and conditions', 10, md('Loops and conditions', 'Use if for decisions and for...of to walk through lists.')),
          L('MDN: JavaScript guide', 6, 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide'),
          V('JavaScript crash course (practice)', 100, VIDEO.jsCrash),
        ],
      },
    ],
    quiz: {
      title: 'JavaScript fundamentals quiz',
      maxAttempts: 3,
      questions: [
        ['SingleChoice', 'Which keyword declares a variable that cannot be reassigned?', 1, ['const', 'let', 'var', 'static'], [0]],
        ['MultipleChoice', 'Which of these are JavaScript data types?', 2, ['string', 'number', 'boolean', 'character'], [0, 1, 2]],
        ['TrueFalse', 'JavaScript and Java are the same language.', 1, null, false],
      ],
    },
    assignments: [
      {
        title: 'Build a to-do list',
        instructions: 'Write a small script that stores tasks in an array, adds new tasks and removes finished ones.',
        dueDays: 10,
        maxScore: 100,
      },
    ],
    publish: true,
  },
  {
    key: 'react',
    owner: 'demoI',
    title: 'Advanced React Patterns',
    category: 'Web Development',
    level: 'Advanced',
    description: 'Compose components, write custom hooks and keep large React apps fast and maintainable.',
    modules: [
      {
        title: 'Component design',
        lessons: [
          V('React course for beginners (reference)', 305, VIDEO.react),
          T('Composition over inheritance', 10, md('Composition', 'Build complex screens by combining small components with children and props.')),
          T(
            'Custom hooks',
            14,
            md('Custom hooks', 'A custom hook is a function that starts with use and can call other hooks.', [], {
              lang: 'js',
              src: 'function useToggle(initial = false) {\n  const [on, setOn] = useState(initial);\n  return [on, () => setOn((v) => !v)];\n}',
            }),
          ),
        ],
      },
      {
        title: 'State and performance',
        lessons: [
          T('Context vs state libraries', 11, md('Context', 'Context shares values without prop drilling. For heavy updates consider a dedicated state library.')),
          L('React docs: Learn', 8, 'https://react.dev/learn'),
          V('React project: AI code explainer', 60, VIDEO.reactProject),
          T('Memoization in practice', 12, md('Memoization', 'React.memo, useMemo and useCallback avoid repeated work, but measure before optimizing.')),
        ],
      },
    ],
    quiz: {
      title: 'React patterns quiz',
      maxAttempts: 3,
      questions: [
        [
          'SingleChoice',
          'What is a custom hook?',
          1,
          ['A function that starts with use and can call other hooks', 'A class component', 'A CSS framework', 'A build tool'],
          [0],
        ],
        ['MultipleChoice', 'Which techniques help avoid unnecessary re-renders?', 2, ['React.memo', 'useMemo', 'useCallback', 'Inline styles'], [0, 1, 2]],
        ['TrueFalse', 'The same state should be copied into many components to keep them independent.', 1, null, false],
      ],
    },
    assignments: [
      {
        title: 'Refactor a component',
        instructions: 'Take a long component, split it into smaller ones and extract one custom hook. Describe what you changed.',
        dueDays: 21,
        maxScore: 100,
      },
    ],
    publish: true,
  },
  {
    key: 'rwd',
    owner: 'demoI',
    title: 'Responsive Web Design',
    category: 'Web Development',
    level: 'Intermediate',
    description: 'Make layouts that look great on phones, tablets and desktops using modern CSS.',
    modules: [
      {
        title: 'Fluid layouts',
        lessons: [
          V('Flexbox in 20 minutes', 20, VIDEO.flexbox),
          T('Mobile-first thinking', 8, md('Mobile first', 'Start with the small screen, then add styles for larger screens.')),
          T(
            'Media queries',
            10,
            md('Media queries', 'Media queries apply styles only when a condition is true.', [], {
              lang: 'css',
              src: '@media (min-width: 768px) {\n  .grid { grid-template-columns: 1fr 1fr; }\n}',
            }),
          ),
          T('CSS Grid essentials', 12, md('CSS Grid', 'Grid places items in rows and columns with simple, powerful rules.')),
        ],
      },
      {
        title: 'Polish',
        lessons: [
          V('Build a responsive grid website', 60, VIDEO.responsiveGrid),
          T('Images and typography', 9, md('Images and type', 'Use max-width: 100% for images and relative units for text.')),
          L('MDN: Responsive design', 6, 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design'),
        ],
      },
    ],
    quiz: {
      title: 'Responsive design quiz',
      maxAttempts: 3,
      questions: [
        ['SingleChoice', 'Which meta tag makes a page scale correctly on phones?', 1, ['viewport', 'charset', 'description', 'robots'], [0]],
        ['MultipleChoice', 'Which of these units are relative?', 2, ['rem', 'em', '%', 'px'], [0, 1, 2]],
        ['TrueFalse', 'Mobile-first means writing the styles for small screens first.', 1, null, true],
      ],
    },
    assignments: [
      {
        title: 'Make a landing page responsive',
        instructions: 'Take a fixed-width landing page and make it work at 390px, 768px and 1280px. Share a link or describe your approach.',
        dueDays: 12,
        maxScore: 100,
      },
    ],
    publish: true,
  },
  {
    key: 'py',
    owner: 'mariam',
    title: 'Python for Automation',
    category: 'Programming',
    level: 'Beginner',
    description: 'Use Python to automate everyday tasks like renaming files and reading spreadsheets.',
    modules: [
      {
        title: 'Python basics',
        lessons: [
          V('Python full course for beginners', 271, VIDEO.python),
          T(
            'Files and folders',
            10,
            md('Files and folders', 'The pathlib module makes working with paths simple and safe.', [], {
              lang: 'python',
              src: 'from pathlib import Path\n\nfor file in Path(".").glob("*.txt"):\n    print(file.name)',
            }),
          ),
          T('Working with spreadsheets', 12, md('Spreadsheets', 'Libraries like openpyxl read and write Excel files from Python.')),
        ],
      },
      {
        title: 'Running scripts',
        lessons: [
          T('Scheduling scripts', 9, md('Scheduling', 'Use Task Scheduler on Windows or cron on Linux to run scripts automatically.')),
          L('Python tutorial', 7, 'https://docs.python.org/3/tutorial/index.html'),
        ],
      },
    ],
    quiz: {
      title: 'Python basics quiz',
      maxAttempts: 3,
      questions: [
        ['SingleChoice', 'Which function reads user input in Python 3?', 1, ['input()', 'read()', 'scan()', 'get()'], [0]],
        ['MultipleChoice', 'Which of these are built-in Python data types?', 2, ['list', 'dict', 'tuple', 'array'], [0, 1, 2]],
        ['TrueFalse', 'Python uses indentation to define code blocks.', 1, null, true],
      ],
    },
    assignments: [
      {
        title: 'Rename files in bulk',
        instructions: 'Write a script that renames all .txt files in a folder by adding today\'s date as a prefix.',
        dueDays: 9,
        maxScore: 100,
      },
    ],
    publish: true,
  },
  {
    key: 'data',
    owner: 'mariam',
    title: 'Data Analysis with Python',
    category: 'Data',
    level: 'Intermediate',
    description: 'Clean, explore and summarise real datasets with pandas and simple charts.',
    modules: [
      {
        title: 'Pandas basics',
        lessons: [
          V('Analysing tabular data with pandas', 124, VIDEO.pandas),
          T('DataFrames', 12, md('DataFrames', 'A DataFrame is a table with labeled rows and columns.', [], { lang: 'python', src: 'import pandas as pd\n\ndf = pd.read_csv("sales.csv")\nprint(df.head())' })),
          T('Cleaning data', 11, md('Cleaning data', 'Handle missing values and duplicates before analysing.', ['dropna removes rows with missing values', 'fillna replaces them', 'drop_duplicates removes repeated rows'])),
          L('pandas: Getting started', 6, 'https://pandas.pydata.org/docs/getting_started/index.html'),
        ],
      },
      {
        title: 'Insight',
        lessons: [
          T('Grouping and aggregation', 12, md('GroupBy', 'groupby splits data by a key and applies a summary like sum or mean.')),
          T('Visualising results', 10, md('Charts', 'A simple bar or line chart often explains a result better than a table.')),
        ],
      },
    ],
    quiz: {
      title: 'Data analysis quiz',
      maxAttempts: 3,
      questions: [
        ['SingleChoice', 'Which pandas object is a two-dimensional table?', 1, ['DataFrame', 'Series', 'Array', 'Tensor'], [0]],
        ['MultipleChoice', 'Which methods help with missing values?', 2, ['dropna', 'fillna', 'isna', 'plot'], [0, 1, 2]],
        ['TrueFalse', 'groupby combines rows that share the same key.', 1, null, true],
      ],
    },
    assignments: [
      {
        title: 'Analyse a CSV file',
        instructions: 'Pick any CSV file, clean it and answer two questions with groupby. Share your notebook link or summary.',
        dueDays: 16,
        maxScore: 100,
      },
    ],
    publish: true,
  },
  {
    key: 'sql',
    owner: 'mariam',
    title: 'SQL Fundamentals',
    category: 'Data',
    level: 'Beginner',
    description: 'Query relational databases confidently with SELECT, JOIN and GROUP BY.',
    modules: [
      {
        title: 'Querying',
        lessons: [
          V('SQL full course for beginners', 240, VIDEO.sql),
          T('SELECT and WHERE', 10, md('SELECT and WHERE', 'SELECT chooses columns and WHERE filters rows.', [], { lang: 'sql', src: "SELECT name, price\nFROM products\nWHERE price > 20;" })),
          T('Sorting and limiting', 8, md('ORDER BY and LIMIT', 'Sort results with ORDER BY and keep only the first rows with LIMIT.')),
        ],
      },
      {
        title: 'Combining data',
        lessons: [
          T('JOINs explained', 12, md('JOINs', 'A JOIN combines rows from two tables that share a key.', ['INNER keeps matching rows', 'LEFT keeps all rows from the left table'])),
          T('GROUP BY', 10, md('GROUP BY', 'GROUP BY groups rows so you can count or sum them.')),
          L('SQL reference', 5, 'https://www.w3schools.com/sql/default.asp'),
        ],
      },
    ],
    quiz: {
      title: 'SQL basics quiz',
      maxAttempts: 3,
      questions: [
        ['SingleChoice', 'Which clause filters rows?', 1, ['WHERE', 'ORDER BY', 'GROUP BY', 'LIMIT'], [0]],
        ['MultipleChoice', 'Which of these are types of JOIN?', 2, ['INNER', 'LEFT', 'RIGHT', 'UPSIDE'], [0, 1, 2]],
        ['TrueFalse', 'SELECT * returns all columns.', 1, null, true],
      ],
    },
    assignments: [
      {
        title: 'Write five queries',
        instructions: 'Write five queries on a sample database: one filter, one sort, one join, one group and one of your choice.',
        dueDays: 8,
        maxScore: 100,
      },
    ],
    publish: true,
  },
  {
    key: 'ux',
    owner: 'ahmed',
    title: 'UI/UX Design Basics',
    category: 'Design',
    level: 'Beginner',
    description: 'Understand users, create clear layouts and test your designs before building them.',
    modules: [
      {
        title: 'Principles',
        lessons: [
          V('UI/UX tutorial for beginners', 126, VIDEO.ux),
          T('What is UX?', 7, md('What is UX?', 'User experience is how a person feels while using a product, from the first click to the goal.')),
          T('Visual hierarchy', 9, md('Visual hierarchy', 'Size, contrast and spacing tell users what to look at first.', ['Larger elements attract attention', 'High contrast guides the eye', 'White space groups related items'])),
          L('Nielsen: 10 usability heuristics', 8, 'https://www.nngroup.com/articles/ten-usability-heuristics/'),
        ],
      },
      {
        title: 'Process',
        lessons: [
          V('Figma for UI/UX design', 360, VIDEO.figma),
          T('Wireframes', 10, md('Wireframes', 'A wireframe is a quick black-and-white sketch of a screen layout.')),
          T('Usability testing', 11, md('Usability testing', 'Watch real people use your design and note where they hesitate.')),
        ],
      },
    ],
    quiz: {
      title: 'Design basics quiz',
      maxAttempts: 3,
      questions: [
        ['SingleChoice', 'What does UX stand for?', 1, ['User Experience', 'User Extension', 'Unified Exchange', 'Universal Index'], [0]],
        ['MultipleChoice', 'Which of these are part of visual hierarchy?', 2, ['Size', 'Contrast', 'Spacing', 'Random colors'], [0, 1, 2]],
        ['TrueFalse', 'Usability testing should happen only after launch.', 1, null, false],
      ],
    },
    assignments: [
      {
        title: 'Design a login screen',
        instructions: 'Sketch a login screen for a mobile app. Explain two decisions you made about hierarchy and spacing.',
        dueDays: 11,
        maxScore: 100,
      },
    ],
    publish: true,
  },
  {
    key: 'git',
    owner: 'ahmed',
    title: 'Git and GitHub for Teams',
    category: 'Programming',
    level: 'Beginner',
    description: 'Work together on code with commits, branches, pull requests and clean history.',
    modules: [
      {
        title: 'Git basics',
        lessons: [
          V('Git and GitHub crash course', 68, VIDEO.git),
          T('Commits and history', 9, md('Commits', 'A commit is a saved snapshot with a message that explains why it changed.', [], { lang: 'bash', src: 'git add .\ngit commit -m "feat: add login form"' })),
          T('Branches', 10, md('Branches', 'Branches let you work on a feature without touching the main code.')),
          L('Pro Git book', 6, 'https://git-scm.com/book/en/v2'),
        ],
      },
      {
        title: 'Collaboration',
        lessons: [
          V('Git and GitHub: real-world workflows', 60, VIDEO.gitWorkflows),
          T('Pull requests', 9, md('Pull requests', 'A pull request lets teammates review and discuss changes before merging.')),
          T('Resolving conflicts', 10, md('Conflicts', 'A conflict happens when two branches change the same lines. Edit the file, keep the right parts and commit.')),
        ],
      },
    ],
    quiz: {
      title: 'Git workflow quiz',
      maxAttempts: 1,
      questions: [
        ['SingleChoice', 'Which command records changes in the repository history?', 1, ['git commit', 'git clone', 'git remote', 'git init'], [0]],
        ['MultipleChoice', 'Which commands create or switch branches?', 2, ['git branch', 'git checkout', 'git switch', 'git merge-base'], [0, 1, 2]],
        ['TrueFalse', 'A pull request lets teammates review changes before merging.', 1, null, true],
      ],
    },
    assignments: [
      {
        title: 'Open a pull request',
        instructions: 'Fork a practice repository, change one file on a new branch and open a pull request. Share the link.',
        dueDays: 7,
        maxScore: 100,
      },
    ],
    publish: true,
  },
  {
    key: 'legacy',
    owner: 'demoI',
    title: 'Legacy HTML Tutorial',
    category: 'Web Development',
    level: 'Beginner',
    description: 'An older tutorial that is unpublished later to demonstrate the unavailable state.',
    modules: [{ title: 'Basics', lessons: [T('Tags and attributes', 6, md('Tags', 'HTML uses tags to describe content.')), T('Links and images', 6, md('Links', 'Use a for links and img for images.'))] }],
    publish: true,
  },
  {
    key: 'draftNode',
    owner: 'demoI',
    title: 'Node.js APIs (draft)',
    category: 'Programming',
    level: 'Intermediate',
    description: 'A draft course about building REST APIs with Node.js, not published yet.',
    modules: [{ title: 'Getting started', lessons: [T('Setting up Node', 8, md('Setup', 'Install Node and create your first server.')), T('Routing', 10, md('Routing', 'Routes map URLs to handlers.'))] }],
    publish: false,
  },
  {
    key: 'draftMl',
    owner: 'mariam',
    title: 'Machine Learning Intro (draft)',
    category: 'Data',
    level: 'Advanced',
    description: 'A draft introduction to machine learning concepts, not published yet.',
    modules: [{ title: 'Foundations', lessons: [T('What is ML?', 9, md('What is ML?', 'Models learn patterns from data.')), T('Training and testing', 11, md('Training', 'Split data to measure how well a model generalises.'))] }],
    publish: false,
  },
];

// ---------------------------------------------------------------- building courses

async function listInstructorCourses(token) {
  const all = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await must('GET', '/instructor/courses', { token, query: { page, pageSize: 50 } });
    all.push(...result.items);
    totalPages = result.totalPages;
    page += 1;
  } while (page <= totalPages);
  return all;
}

async function videoIsAvailable(videoId) {
  try {
    const response = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}&format=json`,
      { signal: AbortSignal.timeout(8000) },
    );
    return response.ok;
  } catch {
    return true; // offline or blocked: do not judge
  }
}

async function prepareLesson(lesson) {
  if (lesson.type !== 'Video') return lesson;
  if (await videoIsAvailable(lesson.videoId)) return lesson;
  console.log(`  warning: video ${lesson.videoId} is not available, using a text lesson instead (${lesson.title})`);
  return T(lesson.title, lesson.minutes, md(lesson.title, 'The video for this lesson is not available right now. Read the topic notes and continue to the next lesson.'));
}

async function createLesson(token, moduleId, lesson) {
  const body = { title: lesson.title, type: lesson.type, durationMinutes: lesson.minutes };
  if (lesson.type === 'Video') body.videoUrl = `https://www.youtube.com/watch?v=${lesson.videoId}`;
  if (lesson.type === 'Text') body.content = lesson.content;
  if (lesson.type === 'Link') body.externalUrl = lesson.url;
  return must('POST', `/instructor/modules/${moduleId}/lessons`, { token, body });
}

function questionBody(tuple) {
  const [type, text, points, options, correct] = tuple;
  if (type === 'TrueFalse') {
    return {
      text,
      type,
      points,
      options: [
        { text: 'True', isCorrect: correct === true },
        { text: 'False', isCorrect: correct === false },
      ],
    };
  }
  return { text, type, points, options: options.map((optionText, index) => ({ text: optionText, isCorrect: correct.includes(index) })) };
}

async function buildCourse(def, people, existingByOwner) {
  const owner = people[def.owner];
  const existing = existingByOwner[owner.email].find((course) => course.title === def.title);
  if (existing) {
    console.log(`  exists, skipped: ${def.title}`);
    return { ...def, id: existing.id, slug: existing.slug, existing: true, lessonIds: [], assignmentIds: [] };
  }

  const course = await must('POST', '/instructor/courses', {
    token: owner.token,
    body: { title: def.title, description: def.description, category: def.category, level: def.level, thumbnailUrl: THUMB_BASE ? `${THUMB_BASE}/${def.key}.png` : null },
  });
  counters.courses++;

  const lessonIds = [];
  for (const mod of def.modules) {
    const created = await must('POST', `/instructor/courses/${course.id}/modules`, { token: owner.token, body: { title: mod.title } });
    for (const raw of mod.lessons) {
      const lesson = await createLesson(owner.token, created.id, await prepareLesson(raw));
      lessonIds.push(lesson.id);
      counters.lessons++;
    }
  }

  let quizId = null;
  if (def.quiz) {
    const quiz = await must('POST', `/instructor/courses/${course.id}/quizzes`, {
      token: owner.token,
      body: {
        title: def.quiz.title,
        description: 'Check what you learned in this course.',
        moduleId: null,
        passingScorePercent: 60,
        maxAttempts: def.quiz.maxAttempts,
      },
    });
    quizId = quiz.id;
    counters.quizzes++;
    for (const tuple of def.quiz.questions) {
      await must('POST', `/instructor/quizzes/${quizId}/questions`, { token: owner.token, body: questionBody(tuple) });
      counters.questions++;
    }
    await must('POST', `/instructor/quizzes/${quizId}/publish`, { token: owner.token });
  }

  const assignmentIds = [];
  let pastDueSupported = true;
  for (const a of def.assignments || []) {
    const payload = { title: a.title, instructions: a.instructions, dueDate: daysFromNow(a.dueDays), maxScore: a.maxScore, moduleId: null };
    let created = await call('POST', `/instructor/courses/${course.id}/assignments`, { token: owner.token, body: payload });
    if (created.status === 400 && a.dueDays < 0) {
      console.log(`  warning: the API rejected a past due date for "${a.title}", using a future date (late submissions will not be demonstrated)`);
      pastDueSupported = false;
      created = await call('POST', `/instructor/courses/${course.id}/assignments`, { token: owner.token, body: { ...payload, dueDate: daysFromNow(1) } });
    }
    if (created.status !== 201) {
      throw new Error(`POST assignment "${a.title}" -> ${created.status} ${created.raw.slice(0, 300)}`);
    }
    await must('POST', `/instructor/assignments/${created.data.id}/publish`, { token: owner.token });
    assignmentIds.push(created.data.id);
    counters.assignments++;
  }

  if (def.publish) await must('POST', `/instructor/courses/${course.id}/publish`, { token: owner.token });
  console.log(`  created: ${def.title} (${lessonIds.length} lessons${quizId ? ', quiz' : ''}${assignmentIds.length ? `, ${assignmentIds.length} assignment(s)` : ''}${def.publish ? '' : ', draft'})`);
  return { ...def, id: course.id, slug: course.slug, existing: false, lessonIds, quizId, assignmentIds, pastDueSupported };
}

// ---------------------------------------------------------------- student activity

// quiz: pass | retry (fail then pass) | partial (50%) | fail (0%) | open (left unsubmitted) | null
// assignment: 'graded:<score>' | 'submitted' | 'late' | null
const PLAN = [
  { s: 'demo', c: 'js', lessons: 'all', quiz: 'pass', assignment: 'graded:92' },
  { s: 'demo', c: 'web', lessons: 3, quiz: 'retry', assignment: 'submitted' },
  { s: 'demo', c: 'py', lessons: 2, quiz: null, assignment: null },
  { s: 'demo', c: 'sql', lessons: 'all', quiz: 'pass', assignment: 'graded:88' },
  { s: 'demo', c: 'react', lessons: 1, quiz: 'open', assignment: null },
  { s: 'demo', c: 'ux', lessons: 0, quiz: null, assignment: null },
  { s: 'demo', c: 'legacy', lessons: 1, quiz: null, assignment: null },
  { s: 'sara', c: 'web', lessons: 'all', quiz: 'pass', assignment: 'graded:95' },
  { s: 'sara', c: 'js', lessons: 'all', quiz: 'pass', assignment: 'graded:78' },
  { s: 'sara', c: 'rwd', lessons: 4, quiz: 'partial', assignment: 'submitted' },
  { s: 'sara', c: 'data', lessons: 3, quiz: null, assignment: null },
  { s: 'omar', c: 'web', lessons: 4, quiz: 'partial', assignment: 'graded:60' },
  { s: 'omar', c: 'py', lessons: 'all', quiz: 'pass', assignment: 'graded:85' },
  { s: 'omar', c: 'sql', lessons: 3, quiz: 'fail', assignment: null },
  { s: 'omar', c: 'git', lessons: 'all', quiz: 'pass', assignment: 'graded:90' },
  { s: 'nour', c: 'js', lessons: 5, quiz: 'pass', assignment: 'graded:81' },
  { s: 'nour', c: 'react', lessons: 2, quiz: null, assignment: 'submitted' },
  { s: 'nour', c: 'ux', lessons: 'all', quiz: 'pass', assignment: 'graded:97' },
  { s: 'nour', c: 'web', lessons: 1, quiz: null, assignment: null },
  { s: 'youssef', c: 'py', lessons: 3, quiz: null, assignment: 'submitted' },
  { s: 'youssef', c: 'data', lessons: 'all', quiz: 'pass', assignment: 'graded:74' },
  { s: 'youssef', c: 'sql', lessons: 'all', quiz: 'retry', assignment: 'graded:90' },
  { s: 'mona', c: 'rwd', lessons: 'all', quiz: 'pass', assignment: 'graded:99' },
  { s: 'mona', c: 'web', lessons: 'all', quiz: 'pass', assignment: 'submitted' },
  { s: 'mona', c: 'git', lessons: 2, quiz: 'fail', assignment: null },
  { s: 'karim', c: 'js', lessons: 2, quiz: null, assignment: null },
  { s: 'karim', c: 'ux', lessons: 3, quiz: 'partial', assignment: null },
  { s: 'karim', c: 'web', lessons: 2, quiz: null, assignment: 'late' },
  { s: 'laila', c: 'py', lessons: 1, quiz: null, assignment: null },
  { s: 'laila', c: 'git', lessons: 'all', quiz: 'pass', assignment: 'graded:100' },
  { s: 'laila', c: 'data', lessons: 'all', quiz: 'pass', assignment: 'graded:86' },
];

function feedbackFor(score) {
  if (score >= 90) return 'Excellent work: clear, complete and well organised.';
  if (score >= 75) return 'Good job. A few small improvements are possible, see the notes in the lesson.';
  return 'A good start, but it needs more detail. Review the lesson and try to explain your steps.';
}

function buildAnswers(start, spec, mode) {
  return start.questions.map((question) => {
    const tuple = spec.find((item) => item[1] === question.text);
    const correctTexts = tuple[0] === 'TrueFalse' ? [tuple[4] ? 'True' : 'False'] : tuple[4].map((index) => tuple[3][index]);
    const right = question.options.filter((option) => correctTexts.includes(option.text)).map((option) => option.id);
    const wrong = question.options.filter((option) => !correctTexts.includes(option.text)).map((option) => option.id);
    let selected;
    if (mode === 'pass') selected = right;
    else if (mode === 'fail') selected = [wrong[0]];
    else selected = question.type === 'MultipleChoice' ? [wrong[0]] : right; // partial
    return { questionId: question.id, selectedOptionIds: selected };
  });
}

async function attemptQuiz(student, model, mode) {
  const startResponse = await call('POST', `/quizzes/${model.quizId}/attempts`, { token: student.token });
  if (![200, 201].includes(startResponse.status)) {
    throw new Error(`start attempt ${student.email}/${model.key} -> ${startResponse.status} ${startResponse.raw.slice(0, 300)}`);
  }
  const start = startResponse.data;
  counters.attempts++;
  check(`quiz questions for ${student.email}/${model.key} never contain isCorrect`, !startResponse.raw.includes('isCorrect'));
  if (mode === 'open') {
    const again = await call('POST', `/quizzes/${model.quizId}/attempts`, { token: student.token });
    check(`starting again resumes the same open attempt (${model.key})`, again.status === 200 && again.data.resumed === true && again.data.attemptId === start.attemptId, `${again.status}`);
    return null;
  }
  const result = await must('POST', `/attempts/${start.attemptId}/submit`, {
    token: student.token,
    body: { answers: buildAnswers(start, model.quiz.questions, mode) },
  });
  const expected = { pass: 100, partial: 50, fail: 0 }[mode];
  check(`quiz ${mode} score is ${expected}% (${student.email}/${model.key})`, result.scorePercent === expected, `got ${result.scorePercent}`);
  check(`quiz ${mode} passed flag is ${mode === 'pass'} (${student.email}/${model.key})`, result.passed === (mode === 'pass'));
  if (mode === 'pass' && student.email === 'demo@example.com') {
    const second = await call('POST', `/attempts/${start.attemptId}/submit`, { token: student.token, body: { answers: [] } });
    check('a submitted attempt cannot be submitted again (409)', second.status === 409, `${second.status}`);
  }
  return result;
}

async function studentWork(student, entry, model, gradeQueue) {
  const enroll = await call('POST', `/courses/${model.id}/enroll`, { token: student.token });
  check(`${student.email} enrolled in ${model.key} (201)`, enroll.status === 201, `${enroll.status}`);
  counters.enrollments++;

  const total = model.lessonIds.length;
  const done = entry.lessons === 'all' ? total : Math.min(entry.lessons, total);
  let progress = null;
  for (let index = 0; index < done; index++) {
    progress = await must('POST', `/lessons/${model.lessonIds[index]}/complete`, { token: student.token });
    counters.lessonCompletions++;
  }
  if (progress) {
    const expected = (done / total) * 100;
    check(`progress ${student.email}/${model.key}: ${done}/${total} lessons`, Math.abs(progress.progressPercent - expected) <= 1, `got ${progress.progressPercent}`);
    if (done === total) {
      const enrollments = await must('GET', '/me/enrollments', { token: student.token });
      const row = enrollments.find((item) => item.courseId === model.id);
      check(`completed course has completedAt (${student.email}/${model.key})`, row && row.completedAt, JSON.stringify(row));
    }
  }

  if (entry.quiz && model.quizId) {
    if (entry.quiz === 'retry') {
      await attemptQuiz(student, model, 'fail');
      await attemptQuiz(student, model, 'pass');
    } else {
      await attemptQuiz(student, model, entry.quiz);
    }
    if (model.key === 'git' && entry.quiz === 'fail') {
      const blocked = await call('POST', `/quizzes/${model.quizId}/attempts`, { token: student.token });
      check('no attempts left returns 409 when maxAttempts is used up', blocked.status === 409, `${blocked.status}`);
    }
  }

  if (entry.assignment) {
    const targetIndex = entry.assignment === 'late' ? 1 : 0;
    const assignmentId = model.assignmentIds[targetIndex];
    const handle = student.email.split('@')[0].replace(/[^a-z0-9]/gi, '');
    const body =
      entry.assignment === 'late'
        ? { textContent: 'Here is my README, sorry for the delay.', linkUrl: null }
        : { textContent: `My solution for "${model.title}". I split the work into small steps and tested each one.`, linkUrl: counters.submissions % 2 === 0 ? `https://github.com/${handle}/${model.slug}` : null };
    const submit = await call('POST', `/assignments/${assignmentId}/submission`, { token: student.token, body });
    check(`${student.email} submitted ${model.key} assignment (201)`, submit.status === 201, `${submit.status} ${submit.raw.slice(0, 200)}`);
    counters.submissions++;
    if (entry.assignment === 'late' && model.pastDueSupported) {
      check('late submission is flagged isLate', submit.data && submit.data.isLate === true, JSON.stringify(submit.data));
    }
    if (entry.assignment.startsWith('graded:')) {
      gradeQueue.push({ model, assignmentId, student, score: Number(entry.assignment.split(':')[1]) });
    }
  }
}

// ---------------------------------------------------------------- main

async function main() {
  console.log(`Darsly demo seeder, API: ${BASE}`);
  const health = await call('GET', '/health');
  if (health.status !== 200) throw new Error(`GET /health -> ${health.status}`);

  step('1. Accounts');
  const people = {};
  for (const [key, person] of Object.entries(PEOPLE)) people[key] = await ensureUser(person);

  step('2. Courses, content, quizzes and assignments (instructors)');
  const existingByOwner = {};
  for (const key of ['demoI', 'mariam', 'ahmed']) existingByOwner[people[key].email] = await listInstructorCourses(people[key].token);
  const models = {};
  for (const def of COURSES) models[def.key] = await buildCourse(def, people, existingByOwner);

  step('3. Students: enrollments, progress, quizzes, assignments');
  const gradeQueue = [];
  for (const entry of PLAN) {
    const model = models[entry.c];
    if (model.existing) {
      console.log(`  skipped (course already existed): ${entry.s} / ${entry.c}`);
      continue;
    }
    await studentWork(people[entry.s], entry, model, gradeQueue);
  }

  step('4. Instructors grade the graded submissions');
  const submissionCache = {};
  for (const item of gradeQueue) {
    const owner = people[item.model.owner];
    if (!submissionCache[item.assignmentId]) {
      submissionCache[item.assignmentId] = await must('GET', `/instructor/assignments/${item.assignmentId}/submissions`, { token: owner.token });
    }
    const row = submissionCache[item.assignmentId].find((submission) => submission.email === item.student.email);
    if (!row) {
      check(`submission of ${item.student.email} is listed for grading`, false);
      continue;
    }
    const graded = await call('PUT', `/instructor/submissions/${row.submissionId}/grade`, {
      token: owner.token,
      body: { score: item.score, feedback: feedbackFor(item.score) },
    });
    check(`graded ${item.student.email}/${item.model.key} with ${item.score}`, graded.status === 200 && graded.data.score === item.score, `${graded.status}`);
    counters.grades++;
  }

  step('5. Legacy course is unpublished while a student is enrolled');
  const legacy = models.legacy;
  if (!legacy.existing) {
    await must('POST', `/instructor/courses/${legacy.id}/unpublish`, { token: people.demoI.token });
    const enrollments = await must('GET', '/me/enrollments', { token: people.demo.token });
    const row = enrollments.find((item) => item.courseId === legacy.id);
    check('unpublished course shows isAvailable=false for the enrolled student', row && row.isAvailable === false, JSON.stringify(row));
    const learn = await call('GET', `/courses/${legacy.id}/learn`, { token: people.demo.token });
    check('learn endpoint returns 404 for an unpublished course', learn.status === 404, `${learn.status}`);
  }

  step('6. Student and instructor views');
  const dashboard = await must('GET', '/me/dashboard', { token: people.demo.token });
  check('demo dashboard has enrollments', dashboard.enrolledCount >= 5, `enrolledCount=${dashboard.enrolledCount}`);
  check('demo dashboard has a continue-learning target', Boolean(dashboard.continueLearning));
  check('demo dashboard lists upcoming assignments', dashboard.upcomingAssignments.length >= 1);
  check('demo dashboard lists recent quiz results', dashboard.recentQuizResults.length >= 2, `${dashboard.recentQuizResults.length}`);
  const grades = await must('GET', '/me/grades', { token: people.demo.token });
  check('demo grades include graded assignments', grades.assignments.filter((a) => a.score !== null).length >= 2);
  check('demo grades include quiz results', grades.quizzes.length >= 2);
  if (!models.web.existing) {
    const students = await must('GET', `/instructor/courses/${models.web.id}/students`, { token: people.demoI.token });
    check('instructor sees the students of a course with progress', students.totalCount >= 5 && students.items.every((s) => typeof s.progressPercent === 'number'), `${students.totalCount}`);
    const results = await must('GET', `/instructor/quizzes/${models.web.quizId}/results`, { token: people.demoI.token });
    check('instructor sees quiz results', results.length >= 3, `${results.length}`);
  }

  step('7. Catalog');
  const page1 = await must('GET', '/courses', { query: { pageSize: 6 } });
  check('catalog is paged (more than one page)', page1.totalPages >= 2, `${page1.totalPages}`);
  const search = await must('GET', '/courses', { query: { search: 'python' } });
  check('catalog search finds Python courses', search.items.length >= 2, `${search.items.length}`);
  const byLevel = await must('GET', '/courses', { query: { level: 'Advanced' } });
  check('catalog level filter works', byLevel.items.length >= 1 && byLevel.items.every((c) => c.level === 'Advanced'));
  const categories = await must('GET', '/courses/categories');
  check('categories list includes Data, Design, Programming, Web Development', ['Data', 'Design', 'Programming', 'Web Development'].every((c) => categories.includes(c)), JSON.stringify(categories));
  const draftBySlug = await call('GET', `/courses/${models.draftNode.slug}`);
  check('draft course is not visible in the public catalog (404)', draftBySlug.status === 404, `${draftBySlug.status}`);

  step('8. Rules and permissions');
  const bad = await call('POST', '/auth/register', { body: { fullName: 'A', email: 'not-an-email', password: '123' } });
  check('register with invalid data returns 400 with field errors', bad.status === 400 && bad.data.errors && Object.keys(bad.data.errors).length >= 3, `${bad.status}`);
  const duplicate = await call('POST', '/auth/register', { body: { fullName: 'Demo Student', email: 'demo@example.com', password: PASSWORD, registerAsInstructor: false } });
  check('duplicate email returns 409', duplicate.status === 409, `${duplicate.status}`);
  const wrong = await call('POST', '/auth/login', { body: { email: 'demo@example.com', password: 'wrong-password-123' } });
  check('wrong password returns 401', wrong.status === 401, `${wrong.status}`);
  check('protected endpoint without token returns 401', (await call('GET', '/me/dashboard')).status === 401);
  check('student cannot call instructor endpoints (403)', (await call('GET', '/instructor/courses', { token: people.demo.token })).status === 403);
  check('instructor cannot enroll (403)', (await call('POST', `/courses/${models.js.id}/enroll`, { token: people.demoI.token })).status === 403);
  check('another instructor cannot edit a course (404)', (await call('PUT', `/instructor/courses/${models.web.id}`, { token: people.mariam.token, body: { title: 'Hacked title', description: 'Trying to edit a course I do not own.', category: 'Programming', level: 'Beginner', thumbnailUrl: null } })).status === 404);
  check('non-enrolled student cannot open the learn view (403)', (await call('GET', `/courses/${models.rwd.id}/learn`, { token: people.laila.token })).status === 403);
  check('published course cannot be deleted (409)', (await call('DELETE', `/instructor/courses/${models.js.id}`, { token: people.demoI.token })).status === 409);

  const temp = await must('POST', '/instructor/courses', {
    token: people.demoI.token,
    body: { title: 'Temporary empty course', description: 'Used only to test the publish rule.', category: 'Programming', level: 'Beginner', thumbnailUrl: null },
  });
  check('an empty course cannot be published (409)', (await call('POST', `/instructor/courses/${temp.id}/publish`, { token: people.demoI.token })).status === 409);
  const tempModule = await must('POST', `/instructor/courses/${temp.id}/modules`, { token: people.demoI.token, body: { title: 'Temp module' } });
  const badLesson = await call('POST', `/instructor/modules/${tempModule.id}/lessons`, { token: people.demoI.token, body: { title: 'Bad video', type: 'Video', videoUrl: 'https://example.com/video.mp4', durationMinutes: 5 } });
  check('non-YouTube video link is rejected (400)', badLesson.status === 400, `${badLesson.status}`);
  check('empty course can be deleted (204)', (await call('DELETE', `/instructor/courses/${temp.id}`, { token: people.demoI.token })).status === 204);

  if (!models.web.existing) {
    const quizSettings = { title: 'Web basics quiz', description: 'Check what you learned in this course.', moduleId: null, passingScorePercent: 60, maxAttempts: 3 };
    const lockedPassMark = await call('PUT', `/instructor/quizzes/${models.web.quizId}`, { token: people.demoI.token, body: { ...quizSettings, passingScorePercent: 70 } });
    check('changing the pass mark of a quiz with attempts is locked (409)', lockedPassMark.status === 409, `${lockedPassMark.status}`);
    const sameSettings = await call('PUT', `/instructor/quizzes/${models.web.quizId}`, { token: people.demoI.token, body: quizSettings });
    check('editing other settings of a quiz with attempts is allowed (200)', sameSettings.status === 200, `${sameSettings.status}`);
    const lockedQuestion = await call('POST', `/instructor/quizzes/${models.web.quizId}/questions`, {
      token: people.demoI.token,
      body: { text: 'A new question after attempts exist', type: 'TrueFalse', points: 1, options: [{ text: 'True', isCorrect: true }, { text: 'False', isCorrect: false }] },
    });
    check('adding a question to a quiz with attempts is locked (409)', lockedQuestion.status === 409, `${lockedQuestion.status}`);
    const lockedDelete = await call('DELETE', `/instructor/quizzes/${models.web.quizId}`, { token: people.demoI.token });
    check('deleting a quiz with attempts is locked (409)', lockedDelete.status === 409, `${lockedDelete.status}`);
    const badQuestion = await call('POST', `/instructor/quizzes/${models.js.quizId}/questions`, {
      token: people.demoI.token,
      body: { text: 'Question without a correct answer', type: 'SingleChoice', points: 1, options: [{ text: 'A', isCorrect: false }, { text: 'B', isCorrect: false }] },
    });
    check('question without a correct option is rejected (400 or locked 409)', [400, 409].includes(badQuestion.status), `${badQuestion.status}`);

    const saraWeb = gradeQueue.find((item) => item.model.key === 'web' && item.student.email === 'sara.ahmed@example.com');
    if (saraWeb) {
      const resubmit = await call('POST', `/assignments/${saraWeb.assignmentId}/submission`, { token: saraWeb.student.token, body: { textContent: 'Trying to change a graded answer', linkUrl: null } });
      check('graded submission cannot be changed (409)', resubmit.status === 409, `${resubmit.status}`);
    }
    const demoWebSubmission = await call('POST', `/assignments/${models.web.assignmentIds[0]}/submission`, { token: people.demo.token, body: { textContent: 'Updated answer before grading.', linkUrl: null } });
    check('resubmitting before grading is accepted (200)', demoWebSubmission.status === 200, `${demoWebSubmission.status}`);
    const rows = submissionCache[models.web.assignmentIds[0]] || (await must('GET', `/instructor/assignments/${models.web.assignmentIds[0]}/submissions`, { token: people.demoI.token }));
    const pending = rows.find((row) => row.email === 'demo@example.com');
    if (pending) {
      const tooHigh = await call('PUT', `/instructor/submissions/${pending.submissionId}/grade`, { token: people.demoI.token, body: { score: 101, feedback: null } });
      check('score above maxScore is rejected (400)', tooHigh.status === 400, `${tooHigh.status}`);
    }
  }

  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    await adminSteps(people);
  } else {
    step('9. Admin checks skipped (set ADMIN_EMAIL and ADMIN_PASSWORD to run them)');
  }

  printSummary();
}

async function adminSteps(people) {
  step('9. Admin checks');
  const login = await call('POST', '/auth/login', { body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } });
  if (login.status !== 200) {
    check('admin login', false, `${login.status}`);
    return;
  }
  const token = login.data.accessToken;
  const adminId = login.data.user.id;
  check('admin account has role Admin', login.data.user.role === 'Admin');

  const adminStats = await must('GET', '/admin/stats', { token });
  check('admin stats show users and published courses', adminStats.totalUsers >= 11 && adminStats.publishedCourses >= 9, JSON.stringify({ users: adminStats.totalUsers, published: adminStats.publishedCourses }));
  check('admin stats list top courses', Array.isArray(adminStats.topCourses) && adminStats.topCourses.length >= 3);
  const instructors = await must('GET', '/admin/users', { token, query: { role: 'Instructor' } });
  check('admin can filter users by role', instructors.totalCount >= 3 && instructors.items.every((u) => u.role === 'Instructor'));
  const published = await must('GET', '/admin/courses', { token, query: { status: 'published' } });
  check('admin can list published courses', published.totalCount >= 9, `${published.totalCount}`);
  const ownRole = await call('PUT', `/admin/users/${adminId}/role`, { token, body: { role: 'Student' } });
  check('admin cannot change their own role (409)', ownRole.status === 409, `${ownRole.status}`);

  const inactive = await ensureUser({ fullName: 'Inactive User', email: 'inactive.user@example.com' });
  const deactivate = await call('PUT', `/admin/users/${inactive.id}/active`, { token, body: { isActive: false } });
  check('admin can deactivate a user', deactivate.status === 200 && deactivate.data.isActive === false, `${deactivate.status}`);
  const blockedLogin = await call('POST', '/auth/login', { body: { email: inactive.email, password: PASSWORD } });
  check('a deactivated user cannot log in (403)', blockedLogin.status === 403, `${blockedLogin.status}`);

  const roleTest = await ensureUser({ fullName: 'Role Test', email: 'role.test@example.com' });
  const promote = await call('PUT', `/admin/users/${roleTest.id}/role`, { token, body: { role: 'Instructor' } });
  check('admin can change a role', promote.status === 200 && promote.data.role === 'Instructor', `${promote.status}`);
  check('the old token of a user whose role changed is rejected (401)', (await call('GET', '/auth/me', { token: roleTest.token })).status === 401);
  await call('PUT', `/admin/users/${roleTest.id}/role`, { token, body: { role: 'Student' } });

  const tempCourse = await must('POST', '/instructor/courses', {
    token: people.demoI.token,
    body: { title: 'Temporary admin test course', description: 'Created only to test admin unpublish.', category: 'Programming', level: 'Beginner', thumbnailUrl: null },
  });
  const tempModule = await must('POST', `/instructor/courses/${tempCourse.id}/modules`, { token: people.demoI.token, body: { title: 'Module' } });
  await createLesson(people.demoI.token, tempModule.id, T('Lesson', 5, md('Lesson', 'Temporary lesson.')));
  await must('POST', `/instructor/courses/${tempCourse.id}/publish`, { token: people.demoI.token });
  const unpublished = await call('POST', `/admin/courses/${tempCourse.id}/unpublish`, { token });
  check('admin can unpublish a course', unpublished.status === 200 && unpublished.data.isPublished === false, `${unpublished.status}`);
  await call('DELETE', `/instructor/courses/${tempCourse.id}`, { token: people.demoI.token });

  if (MAKE_DEMO_ADMIN) {
    const demoAdmin = await ensureUser({ fullName: 'Demo Admin', email: 'demo-admin@example.com' });
    await call('PUT', `/admin/users/${demoAdmin.id}/role`, { token, body: { role: 'Admin' } });
    const relogin = await call('POST', '/auth/login', { body: { email: demoAdmin.email, password: PASSWORD } });
    check('demo-admin@example.com is an Admin', relogin.status === 200 && relogin.data.user.role === 'Admin', `${relogin.status}`);
  }
}

function printSummary() {
  const failed = results.filter((item) => !item.ok);
  console.log('\n==================== SUMMARY ====================');
  console.log(
    `Created: ${counters.users} users, ${counters.courses} courses, ${counters.lessons} lessons, ${counters.quizzes} quizzes (${counters.questions} questions), ${counters.assignments} assignments`,
  );
  console.log(
    `Activity: ${counters.enrollments} enrollments, ${counters.lessonCompletions} completed lessons, ${counters.attempts} quiz attempts, ${counters.submissions} submissions, ${counters.grades} grades`,
  );
  console.log(`Checks: ${results.length - failed.length} passed, ${failed.length} failed`);
  if (failed.length) {
    console.log('\nFailed checks:');
    for (const item of failed) console.log(`  - ${item.name}${item.detail ? `  -> ${item.detail}` : ''}`);
  }
  console.log('\nDemo accounts (all use the same password):');
  console.log(`  Password: ${PASSWORD}`);
  console.log('  | Role       | Email                          |');
  console.log('  | Student    | demo@example.com               |');
  console.log('  | Instructor | demo-instructor@example.com    |');
  if (MAKE_DEMO_ADMIN) console.log('  | Admin      | demo-admin@example.com         |');
  console.log('  Other students: sara.ahmed, omar.hassan, nour.ali, youssef.khaled, mona.ibrahim, karim.adel, laila.mostafa @example.com');
  console.log('  Other instructors: mariam.fathy, ahmed.nabil @example.com');
  process.exitCode = failed.length ? 1 : 0;
}

main().catch((error) => {
  console.error(`\nSeeder stopped: ${error.message}`);
  if (results.length) {
    const failed = results.filter((item) => !item.ok).length;
    console.error(`(${results.length - failed} checks passed and ${failed} failed before it stopped)`);
  }
  process.exitCode = 1;
});
