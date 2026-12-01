/* JavaScript — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('javascript', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Tooling and best practices',
        b: R`
### The modern toolkit
- **ESLint** — finds bugs and bad patterns.
- **Prettier** — formats code automatically.
- **TypeScript** (or JSDoc types) — catches type errors early.
- **Vite** — fast dev server and bundler.
- **Vitest/Jest/Playwright** — unit and end-to-end tests.

~~~bash
npm create vite@latest my-chess-app
cd my-chess-app && npm install
npm install --save-dev eslint prettier
npm run dev
~~~

### Best practices
- «const» by default, «===» always, no globals.
- Small functions with clear names.
- Handle errors at boundaries (network, user input).
- Never trust user input: escape it before inserting into HTML to prevent **XSS** (use «textContent», not «innerHTML»).
- Pin dependency versions with the lockfile, and audit with «npm audit».
- Make it accessible: real «<button>» elements, labels, keyboard support.`,
        m: ['Using «innerHTML» with user-provided text (XSS risk).', 'Ignoring linter warnings.', 'Installing dozens of tiny dependencies for trivial tasks.'],
        s: 'Lint, format and type-check automatically; write small functions; escape user input; keep dependencies lean and audited.',
        q: [
          { k: 'mc', q: 'Which is safest for displaying user-typed text?', o: ['«el.textContent = text»', '«el.innerHTML = text»', '«document.write(text)»', '«eval(text)»'], a: 0, e: 'textContent never parses HTML, preventing XSS.' },
          { k: 'mc', q: 'What does Prettier do?', o: ['Formats code consistently', 'Finds logic bugs', 'Minifies images', 'Runs tests'], a: 0, e: 'Prettier is an opinionated formatter.' },
          { k: 'mc', q: 'Which file locks exact dependency versions in npm?', o: ['package-lock.json', 'README.md', '.gitignore', 'index.js'], a: 0, e: 'The lockfile makes installs reproducible.' }
        ],
        p: {
          task: 'Write an «escapeHTML(str)» function that replaces & < > " and \' with HTML entities.',
          code: R`const escapeHTML = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
console.log(escapeHTML('<img src=x onerror="alert(1)">'));`
        }
      },
      {
        t: 'Code review and shipping',
        b: R`
### The flow
1. Branch → small commits → pull request.
2. **CI** (e.g. GitHub Actions) runs lint, tests and a build on every push.
3. Review: correctness, readability, tests, security, accessibility, performance.
4. Merge → automatic deploy.

A minimal GitHub Actions workflow:
~~~text
name: ci
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm ci
      - run: npm test
~~~

### Shipping a front-end
Static sites can be hosted for free (GitHub Pages, Netlify, Cloudflare Pages). Build, upload, and every visitor gets your site from a fast CDN. This very site is plain HTML, CSS and JS hosted on GitHub Pages.

### Project idea
Build a chess clock app: two timers, increment settings, keyboard shortcuts, saved preferences in localStorage, tests for the timing logic, and deploy it. Then ask a friend to review your code.`,
        m: ['Pull requests with thousands of lines.', 'Skipping tests because \'it works on my machine\'.', 'Deploying without checking the production build locally.'],
        s: 'Small PRs, automated CI, thoughtful reviews and simple free hosting let you ship confidently.',
        q: [
          { k: 'mc', q: 'What is the main purpose of CI?', o: ['Automatically test and build every change', 'Write code for you', 'Host your website', 'Speed up the browser'], a: 0, e: 'CI catches problems before merging.' },
          { k: 'mc', q: 'Which command installs exactly what the lockfile says (good for CI)?', o: ['«npm ci»', '«npm update»', '«npm audit»', '«npm start»'], a: 0, e: 'npm ci does a clean, reproducible install.' },
          { k: 'mc', q: 'Which is a good review comment?', o: ['"This uses innerHTML with user input — could we use textContent to avoid XSS?"', '"Ugh."', '"Rewrite all of it."', '"Fine" without reading'], a: 0, e: 'Specific, explained and constructive.' }
        ],
        p: { task: 'Plan a chess-clock project: list its features, the first three tests, and where you will deploy it.' }
      },
      {
        t: 'Interview preparation',
        b: R`
Classic JavaScript interview topics:
- Closures, scope and hoisting.
- «this» binding and arrow functions.
- The event loop: microtasks vs macrotasks.
- «==» vs «===»; truthy/falsy.
- Prototypes and classes.
- Promises, async/await, error handling.

### Practice: debounce and flatten
~~~javascript
function flatten(arr) {
  return arr.reduce((acc, x) => acc.concat(Array.isArray(x) ? flatten(x) : x), []);
}
console.log(flatten([1, [2, [3, [4]]], 5]));   // [1, 2, 3, 4, 5]
console.log([1, [2, [3, [4]]]].flat(Infinity)); // built-in
~~~

### Hoisting quiz
~~~javascript
console.log(typeof hoisted);   // "function" — declarations are hoisted
function hoisted() {}
try { console.log(notYet); } catch (e) { console.log(e.name); } // ReferenceError (TDZ)
let notYet = 1;
~~~

### Approach
Clarify → example → brute force → optimise → code while talking → test edge cases. Use STAR (Situation, Task, Action, Result) for behavioural questions.`,
        m: ['Memorising answers without understanding them.', 'Not testing your solution with edge cases (empty array, nested arrays).', 'Going silent while thinking.'],
        s: 'Know closures, this, the event loop, equality, prototypes and async; practise common utilities; communicate your approach.',
        q: [
          { k: 'out', code: R`for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);`, o: ['3\n3\n3', '0\n1\n2', '2\n2\n2', 'undefined'], a: 0, e: 'var is function-scoped: all callbacks share one i, which is 3 when they run. «let» would give 0 1 2.' },
          { k: 'mc', q: 'What is the "temporal dead zone"?', o: ['The time before a let/const is initialised when accessing it throws', 'A garbage-collection pause', 'Time spent waiting for fetch', 'A CSS animation phase'], a: 0, e: 'Accessing let/const before its declaration line throws a ReferenceError.' },
          { k: 'out', code: 'console.log([1, [2, [3]]].flat());', o: ['[ 1, 2, [ 3 ] ]', '[ 1, 2, 3 ]', '[ 1, [ 2, [ 3 ] ] ]', 'Error'], a: 0, e: 'flat() defaults to depth 1.' }
        ],
        p: {
          task: 'Implement «groupBy(arr, fn)» returning an object of arrays (e.g. group players by country).',
          code: R`const groupBy = (arr, fn) => arr.reduce((acc, x) => ((acc[fn(x)] ??= []).push(x), acc), {});
console.log(groupBy([{ n: "Ada", c: "NO" }, { n: "Bo", c: "US" }, { n: "Cy", c: "NO" }], p => p.c));`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which tool finds likely bugs and bad patterns in JS?', o: ['ESLint', 'Prettier', 'npm', 'Vite'], a: 0, e: 'ESLint is a linter.' },
      {
        k: 'out',
        code: R`let x = 1;
{ let x = 2; }
console.log(x);`,
        o: ['1', '2', 'undefined', 'Error'],
        a: 0,
        e: 'The inner let creates a separate block-scoped variable.'
      }
    ]
  });
})();
