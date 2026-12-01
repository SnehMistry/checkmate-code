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

ESLint is configured in «eslint.config.js» (the "flat config" format):

~~~javascript norun
// eslint.config.js
import js from "@eslint/js";

export default [
  js.configs.recommended,                 // a sensible set of rules
  {
    rules: {
      eqeqeq: "error",                    // always use === and !==
      "no-unused-vars": "warn"
    }
  }
];
~~~

You can get type checking without switching to TypeScript: add JSDoc comments and «// @ts-check», and editors such as VS Code warn you about type mistakes.

~~~javascript
// @ts-check
/**
 * @param {number} rating
 * @param {number} [bonus=0]
 * @returns {string}
 */
function label(rating, bonus = 0) {
  return rating + bonus >= 2000 ? "expert" : "club";
}
console.log(label(1950, 60)); // expert
console.log(label(1800));     // club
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
          { k: 'mc', q: 'Which file locks exact dependency versions in npm?', o: ['package-lock.json', 'README.md', '.gitignore', 'index.js'], a: 0, e: 'The lockfile makes installs reproducible.' },
          { k: 'fill', q: 'Fill in the npm command that checks installed packages for known vulnerabilities.', code: 'npm ___', a: ['audit'], e: '«npm audit» compares your dependency tree with a database of security advisories.' },
          {
            k: 'bug',
            code: R`const params = new URLSearchParams(location.search);
const name = params.get("name");
greeting.innerHTML = "Hello, " + name;`,
            a: 3,
            e: 'Anyone can put HTML or a script in the URL, so innerHTML opens an XSS hole. Insert text, not HTML.',
            fix: 'greeting.textContent = "Hello, " + name;'
          }
        ],
        p: {
          task: 'Write an «escapeHTML(str)» function that replaces & < > " and \' with HTML entities.',
          code: R`const escapeHTML = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
console.log(escapeHTML('<img src=x onerror="alert(1)">'));`
        }
      },
      {
        t: 'Security for JavaScript developers',
        b: R`
JavaScript runs in users' browsers and on servers that hold their data, so security mistakes hurt real people. The golden rule: **never trust input** (form fields, URLs, JSON from other servers, files, even your own database).

### Cross-site scripting (XSS)
If user text is inserted as HTML, an attacker can inject a script that runs as your site.

~~~javascript norun
const comment = '<img src=x onerror="stealCookies()">';
box.innerHTML = comment;     // DANGER: the browser runs the onerror code
box.textContent = comment;   // safe: shown as plain text
~~~

Also: never pass user input to «eval», «new Function» or «setTimeout("string")», use your framework's normal templating (React and Vue escape text by default), and add a **Content Security Policy** header to block unexpected scripts.

### Prototype pollution
Merging untrusted JSON into objects can change **every** object through «__proto__»:

~~~javascript
function unsafeMerge(target, src) {
  for (const k in src) {
    if (typeof src[k] === "object" && src[k] !== null) {
      target[k] ??= {};
      unsafeMerge(target[k], src[k]);
    } else {
      target[k] = src[k];
    }
  }
  return target;
}
unsafeMerge({}, JSON.parse('{"__proto__": {"isAdmin": true}}'));
console.log({}.isAdmin);      // true: every object now claims to be admin!
~~~

~~~javascript
const BLOCKED = new Set(["__proto__", "constructor", "prototype"]);
function safeMerge(target, src) {
  for (const k of Object.keys(src)) {
    if (BLOCKED.has(k)) continue;           // skip dangerous keys
    target[k] = src[k];
  }
  return target;
}
const settings = safeMerge(Object.create(null), JSON.parse('{"__proto__": {"x": 1}, "theme": "dark"}'));
console.log(settings.theme, ({}).x);       // dark undefined
~~~

«Object.create(null)» makes an object with no prototype at all, and a «Map» avoids the problem entirely.

### Server-side rules
~~~javascript norun
// SQL injection: never build queries by joining strings
db.query("SELECT * FROM players WHERE name = '" + name + "'");   // DANGER
db.query("SELECT * FROM players WHERE name = $1", [name]);        // parameterised: safe
~~~

- Keep **secrets** (API keys, database passwords) on the server in environment variables. Anything in front-end code is public.
- Hash passwords with a slow algorithm such as bcrypt or argon2; never store them as plain text.
- Use HTTPS, and mark session cookies «HttpOnly», «Secure» and «SameSite».
- Keep dependencies few and updated, commit the lockfile, run «npm audit», and turn on two-factor authentication for your npm account. The **OWASP Top 10** is the standard list of web risks to learn next.`,
        m: ['Using «innerHTML» or «eval» with anything a user can influence.', 'Putting API keys in front-end JavaScript, where anyone can read them.', 'Building SQL or shell commands by joining strings with user input.', 'Merging untrusted objects without blocking «__proto__».'],
        s: 'Never trust input. Prevent XSS with «textContent» and a CSP, block prototype pollution, use parameterised queries, keep secrets on the server, hash passwords, and keep dependencies audited.',
        q: [
          { k: 'mc', q: 'Where should a secret API key live?', o: ['On the server, in an environment variable', 'In a const at the top of the front-end code', 'In localStorage', 'In an HTML comment'], a: 0, e: 'Everything sent to the browser can be read by anyone.' },
          { k: 'out', code: R`const o = Object.create(null);
console.log(typeof o.toString, "toString" in o);`, o: ['undefined false', 'function true', 'function false', 'undefined true'], a: 0, e: 'An object created with a null prototype inherits nothing, not even toString.' },
          { k: 'fill', q: 'Fill in the property that inserts user text safely (never parsed as HTML).', code: 'message.___ = userInput;', a: ['textContent', 'innerText'], e: 'textContent treats the value as plain text.' },
          { k: 'mc', q: 'What is the safe way to put user input into an SQL query?', o: ['Parameterised queries with placeholders', 'Joining strings carefully', 'Removing all spaces from the input', 'Converting the input to upper case'], a: 0, e: 'The database driver sends parameters separately, so they can never change the query.' },
          {
            k: 'bug',
            code: R`app.get("/player", async (req, res) => {
  const rows = await db.query("SELECT * FROM players WHERE name = '" + req.query.name + "'");
  res.json(rows);
});`,
            a: 2,
            e: 'Joining user input into SQL allows SQL injection (try a name like «x\' OR \'1\'=\'1»). Use a placeholder.',
            fix: '  const rows = await db.query("SELECT * FROM players WHERE name = $1", [req.query.name]);'
          }
        ],
        p: {
          task: 'Write «sanitizeUsername(s)» that keeps only letters, digits and underscores, limits it to 20 characters, and rejects the dangerous keys «__proto__», «constructor» and «prototype».',
          code: R`function sanitizeUsername(s) {
  const clean = String(s).replace(/[^A-Za-z0-9_]/g, "").slice(0, 20);
  if (["__proto__", "constructor", "prototype"].includes(clean)) throw new Error("reserved name");
  return clean;
}
console.log(sanitizeUsername("<b>Magnus</b>!!"));
try { sanitizeUsername("__proto__"); } catch (e) { console.log(e.message); }`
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

### What reviewers look for
Reviews catch unclear code as well as bugs. A typical before-and-after:

~~~javascript
// Before review: unclear name, magic number, nested ifs
function f(a) { if (a) { if (a.r > 1999) { return true; } } return false; }

// After review: clear names, a named constant, one expression
const MASTER_RATING = 2000;
function isMaster(player) {
  return (player?.rating ?? 0) >= MASTER_RATING;
}
console.log(f({ r: 2100 }), isMaster({ rating: 2100 }), isMaster(null)); // true true false
~~~

Every pull request should come with tests that CI runs on each push:

~~~javascript norun
// test/isMaster.test.js  (run by «npm test» in CI)
import { test } from "node:test";
import assert from "node:assert/strict";
import { isMaster } from "../src/rating.js";

test("2000 counts as master", () => assert.equal(isMaster({ rating: 2000 }), true));
test("missing player is not a master", () => assert.equal(isMaster(null), false));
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
          { k: 'mc', q: 'Which is a good review comment?', o: ['"This uses innerHTML with user input — could we use textContent to avoid XSS?"', '"Ugh."', '"Rewrite all of it."', '"Fine" without reading'], a: 0, e: 'Specific, explained and constructive.' },
          { k: 'fill', q: 'Fill in the npm command CI should use for a clean install from the lockfile.', code: R`- run: npm ___
- run: npm test`, a: ['ci'], e: '«npm ci» installs exactly what package-lock.json lists.' },
          {
            k: 'bug',
            code: R`// Returns the last n moves of a game
function lastMoves(moves, n) {
  return moves.slice(-n - 1);
}
console.log(lastMoves(["e4", "e5", "Nf3", "Nc6"], 2)); // expected 2 moves`,
            a: 3,
            e: 'slice(-n - 1) returns n + 1 items. A reviewer reading the test output would spot the off-by-one.',
            fix: '  return moves.slice(-n);'
          }
        ],
        p: { task: 'Plan a chess-clock project: list its features, the first three tests, and where you will deploy it.' }
      },
      {
        t: 'Packaging and publishing to npm',
        b: R`
Sharing your own package on npm lets anyone install it with one command. Let's publish a tiny library called «chess-squares».

### The code
~~~javascript norun
// src/index.js
export function isSquare(s) {
  return /^[a-h][1-8]$/.test(s);
}
export function squareColour(s) {
  const file = s.charCodeAt(0) - 96;   // a = 1, b = 2, …
  const rank = Number(s[1]);
  return (file + rank) % 2 === 0 ? "dark" : "light";
}
~~~

Try the logic here before you publish:

~~~javascript
const isSquare = s => /^[a-h][1-8]$/.test(s);
const squareColour = s => ((s.charCodeAt(0) - 96 + Number(s[1])) % 2 === 0 ? "dark" : "light");
console.log(isSquare("e4"), isSquare("j1"));        // true false
console.log(squareColour("a1"), squareColour("h1")); // dark light
~~~

### package.json for a library
~~~text
{
  "name": "chess-squares",
  "version": "1.0.0",
  "description": "Tiny helpers for chess board squares",
  "type": "module",
  "exports": "./src/index.js",
  "files": ["src"],
  "license": "MIT",
  "keywords": ["chess", "board"],
  "repository": "github:your-name/chess-squares"
}
~~~

- «exports» says which file people get when they «import "chess-squares"».
- «files» lists what goes into the package (keep tests and secrets out).
- Add a README with an example, and a LICENSE file.
- If the name is taken, use a **scope**: «@your-name/chess-squares».

### Publish
~~~bash
npm login                      # once; turn on two-factor authentication
npm pack --dry-run             # list exactly which files would be published
npm publish --access public    # --access public is needed for scoped packages
npm version patch              # 1.0.0 -> 1.0.1 (bug fix), also makes a git tag
npm version minor              # 1.0.1 -> 1.1.0 (new feature)
npm version major              # 1.1.0 -> 2.0.0 (breaking change)
npm publish
~~~

Follow semantic versioning honestly: removing or renaming an export is a **major** change, because it breaks code that used it. Ship TypeScript type definitions («.d.ts» files) if you can; many users expect them.`,
        m: ['Publishing secrets or test data because «files» was not set: always check «npm pack --dry-run».', 'Releasing a breaking change as a minor or patch version.', 'Forgetting a README: nobody can use a package they cannot understand.'],
        s: 'A library needs a clear «package.json» (name, version, exports, files, license), a README and honest semantic versions. Check the contents with «npm pack --dry-run», bump with «npm version», and release with «npm publish».',
        q: [
          { k: 'mc', q: 'You renamed an exported function. Which version bump is correct?', o: ['Major', 'Minor', 'Patch', 'None'], a: 0, e: 'Existing code that imports the old name breaks, so it is a breaking change.' },
          { k: 'fill', q: 'Fill in the command that shows which files would be published, without publishing.', code: 'npm ___ --dry-run', a: ['pack', 'publish'], e: '«npm pack --dry-run» lists the package contents («npm publish --dry-run» also works).' },
          { k: 'out', code: R`const [major, minor] = "1.2.3".split(".").map(Number);
console.log(major + "." + (minor + 1) + ".0");`, o: ['1.3.0', '1.2.4', '2.0.0', '1.21.0'], a: 0, e: 'A minor bump adds 1 to the middle number and resets the patch to 0.' },
          { k: 'mc', q: 'What does the «exports» field in package.json control?', o: ['Which file users get when they import the package', 'Which packages your library depends on', 'Who can publish the package', 'The version number'], a: 0, e: 'exports defines the public entry points of the package.' },
          {
            k: 'bug',
            code: R`export function squareColour(s) {
  const file = s.charCodeAt(0) - 96;
  const rank = s[1];
  return (file + rank) % 2 === 0 ? "dark" : "light";
}`,
            a: 3,
            e: 's[1] is a string, so file + rank joins text ("1" + "1" = "11") and a1 comes out light. Convert it to a number.',
            fix: '  const rank = Number(s[1]);'
          }
        ],
        p: {
          task: 'Write a «bump(version, part)» helper that returns the next version for "major", "minor" or "patch", as npm version does.',
          code: R`function bump(version, part) {
  let [ma, mi, pa] = version.split(".").map(Number);
  if (part === "major") return (ma + 1) + ".0.0";
  if (part === "minor") return ma + "." + (mi + 1) + ".0";
  return ma + "." + mi + "." + (pa + 1);
}
console.log(bump("1.4.2", "patch"), bump("1.4.2", "minor"), bump("1.4.2", "major"));`
        }
      },
      {
        t: 'Node.js servers and deployment',
        b: R`
Node.js powers a huge number of web servers and APIs. Its built-in «node:http» module is enough to start:

~~~javascript norun
// server.js
import { createServer } from "node:http";

const port = Number(process.env.PORT ?? 3000);   // hosts tell you which port to use
const server = createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("ok");
    return;
  }
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ message: "Welcome to the chess API" }));
});
server.listen(port, () => console.log("Listening on port", port));
process.on("SIGTERM", () => server.close());     // shut down cleanly when the host asks
~~~

Real projects usually add a framework such as **Express**, **Fastify** or **Hono** for routing, JSON bodies and middleware.

### Keep logic testable
Put the decisions in plain functions; the server just connects them to HTTP:

~~~javascript
function route(method, url) {
  const u = new URL(url, "http://localhost");
  if (method === "GET" && u.pathname === "/health") return { status: 200, body: "ok" };
  if (method === "GET" && u.pathname === "/rating") {
    const name = u.searchParams.get("name") ?? "unknown";
    return { status: 200, body: JSON.stringify({ name, rating: 1500 }) };
  }
  return { status: 404, body: "Not found" };
}
console.log(route("GET", "/health").status);         // 200
console.log(route("GET", "/rating?name=Ada").body);  // {"name":"Ada","rating":1500}
console.log(route("POST", "/health").status);        // 404
~~~

### Where to deploy
- **Platform hosting** (Render, Railway, Fly.io, Heroku): connect your repository; it runs «npm ci» and «npm start» for you.
- **Containers**: package the app with Docker and run it anywhere.
- **Serverless / edge functions** (Vercel, Netlify, Cloudflare Workers, AWS Lambda): you write a handler function and the platform runs it on demand.

A minimal Dockerfile:

~~~text
FROM node:22-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
CMD ["node", "server.js"]
~~~

### Production checklist
- Configuration and secrets from environment variables, never hard-coded.
- A «/health» endpoint so the host can check the app is alive.
- Structured logs (one JSON object per line) and error reporting.
- Handle «SIGTERM» to finish in-flight requests before stopping.
- Run with «NODE_ENV=production» and only production dependencies.`,
        m: ['Hard-coding the port or database password instead of reading environment variables.', 'Forgetting to call «res.end()», so requests hang until they time out.', 'Doing slow synchronous work in a request handler, which blocks every other user.'],
        s: 'Node.js serves HTTP with «node:http» or frameworks like Express and Fastify. Read config from «process.env», keep routing logic in testable functions, and deploy to a platform, a container or serverless functions with health checks, logs and clean shutdown.',
        q: [
          { k: 'mc', q: 'Why read the port from «process.env.PORT»?', o: ['The hosting platform decides the port and passes it in', 'Environment variables are faster', 'Node.js cannot use numbers for ports', 'It hides the port from users'], a: 0, e: 'Hosts assign ports and tell your app through the environment.' },
          { k: 'fill', q: 'Fill in the object that holds environment variables in Node.js.', code: 'const dbUrl = process.___.DATABASE_URL;', a: ['env'], e: '«process.env» holds the environment variables as strings.' },
          { k: 'out', code: R`const u = new URL("/games?id=7&colour=white", "http://localhost");
console.log(u.pathname, u.searchParams.get("id"));`, o: ['/games 7', '/games?id=7 7', 'games 7', '/games null'], a: 0, e: 'pathname excludes the query string; searchParams.get reads one value as a string.' },
          { k: 'mc', q: 'What is serverless hosting?', o: ['You deploy handler functions and the platform runs them on demand', 'Hosting with no computers involved', 'Running the server in the user\'s browser', 'A server without a database'], a: 0, e: 'Servers still exist, but the platform manages them and scales your functions.' },
          {
            k: 'bug',
            code: R`const server = createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.write("Hello, player");
});
server.listen(3000);`,
            a: 3,
            e: 'The response is never finished, so the browser keeps waiting. «res.end» sends the data and closes the response.',
            fix: '  res.end("Hello, player");'
          }
        ],
        p: {
          task: 'Extend «route» with GET /games/:id that returns «{ id }» as JSON when the id is a number, and 400 otherwise.',
          code: R`function route(method, url) {
  const u = new URL(url, "http://localhost");
  const m = u.pathname.match(/^\/games\/([^/]+)$/);
  if (method === "GET" && m) {
    return /^\d+$/.test(m[1])
      ? { status: 200, body: JSON.stringify({ id: Number(m[1]) }) }
      : { status: 400, body: "id must be a number" };
  }
  return { status: 404, body: "Not found" };
}
console.log(route("GET", "/games/42"), route("GET", "/games/abc").status);`
        }
      },
      {
        t: 'The JavaScript ecosystem and community',
        b: R`
JavaScript is the most widely used programming language in developer surveys, and its world is huge. Here is a map.

### How the language grows
The language standard is called **ECMAScript**. A committee called **TC39** (browser makers, companies and community members) adds features through proposals with stages from 0 to 4 (plus a stage 2.7). Stage 4 means "finished": it goes into the next yearly edition (ES2023, ES2024, …), and browsers and Node.js ship it.

~~~javascript
const ratings = [1500, 1720, 1610, 1890];
console.log(ratings.findLast(r => r < 1700));        // 1610 (ES2023)
console.log(ratings.toSorted((a, b) => b - a)[0]);   // 1890 (ES2023)
console.log(Object.hasOwn({ a: 1 }, "a"));           // true (ES2022)
console.log([1, [2, [3]]].flat(Infinity).length);    // 3 (ES2019)
~~~

### Using new features safely
Check MDN's browser compatibility tables or the **Baseline** label to see where a feature works. When unsure, use **feature detection** and a fallback:

~~~javascript
const games = [{ r: "1-0" }, { r: "0-1" }, { r: "1-0" }];
const grouped = typeof Object.groupBy === "function"
  ? Object.groupBy(games, g => g.r)
  : games.reduce((acc, g) => ((acc[g.r] ??= []).push(g), acc), {});
console.log(grouped["1-0"].length);                  // 2 either way
~~~

### The landscape
- **Runtimes**: browsers, Node.js, Deno, Bun.
- **Front-end frameworks**: React, Vue, Svelte, Angular, and meta-frameworks like Next.js, Nuxt and SvelteKit.
- **Back-end**: Express, Fastify, NestJS, Hono.
- **Tooling**: npm/pnpm/Yarn, Vite, esbuild, ESLint, Prettier, Vitest, Playwright.
- **Typed JavaScript**: TypeScript is used by a large share of professional projects.
- **Beyond the web**: React Native (mobile), Electron (desktop), game engines and creative coding (p5.js, Three.js).

### Learning and community
- **MDN Web Docs** is the reference for the language and browser APIs.
- The **OpenJS Foundation** looks after Node.js and many other projects.
- Contribute to open source: fix a typo in docs, add a test, then tackle a "good first issue".
- Follow release notes for Node.js LTS versions and the yearly ECMAScript editions rather than chasing every new framework.

### Jobs
Front-end, full-stack and Node.js back-end roles are among the most common developer jobs. Employers look for strong fundamentals (this course), one framework in depth, testing, Git, and a portfolio of shipped projects.`,
        m: ['Chasing every new framework instead of mastering the language and one tool well.', 'Using a brand-new feature without checking browser support.', 'Treating random blog posts as the reference instead of MDN and the specification.'],
        s: 'ECMAScript evolves yearly through TC39 proposals (stage 4 = finished). Check support with MDN and Baseline, use feature detection, and know the landscape of runtimes, frameworks and tools without chasing every trend.',
        q: [
          { k: 'mc', q: 'What is TC39?', o: ['The committee that evolves the ECMAScript standard', 'A JavaScript framework', 'A Node.js version', 'A testing library'], a: 0, e: 'TC39 reviews proposals and adds features to the language.' },
          { k: 'out', code: 'console.log([3, 8, 4, 9].findLast(n => n % 2 === 0));', o: ['4', '8', '9', 'undefined'], a: 0, e: 'findLast searches from the end: 9 is odd, 4 is even.' },
          { k: 'fill', q: 'Fill in the blank for correct feature detection.', code: 'if (typeof Object.groupBy === "___") { /* use it */ }', a: ['function'], e: 'typeof returns the string "function" for functions.' },
          { k: 'mc', q: 'What does stage 4 mean for a TC39 proposal?', o: ['Finished and included in the next ECMAScript edition', 'Just an idea', 'Rejected', 'Only available in Node.js'], a: 0, e: 'Stage 4 proposals are part of the standard.' },
          {
            k: 'bug',
            code: R`const clone = typeof structuredClone === undefined
  ? JSON.parse(JSON.stringify(data))
  : structuredClone(data);`,
            a: 1,
            e: 'typeof returns a string, so it must be compared with "undefined" in quotes. As written the test is always false.',
            fix: 'const clone = typeof structuredClone === "undefined"'
          }
        ],
        p: {
          task: 'Write a small "support report" that uses feature detection to print which modern features your runtime has: Object.groupBy, Array.prototype.toSorted, structuredClone and Promise.withResolvers.',
          code: R`const checks = {
  "Object.groupBy": typeof Object.groupBy === "function",
  "Array.prototype.toSorted": typeof [].toSorted === "function",
  structuredClone: typeof structuredClone === "function",
  "Promise.withResolvers": typeof Promise.withResolvers === "function"
};
for (const [name, ok] of Object.entries(checks)) console.log((ok ? "yes " : "no  ") + name);`
        }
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
          { k: 'out', code: 'console.log([1, [2, [3]]].flat());', o: ['[ 1, 2, [ 3 ] ]', '[ 1, 2, 3 ]', '[ 1, [ 2, [ 3 ] ] ]', 'Error'], a: 0, e: 'flat() defaults to depth 1.' },
          { k: 'fill', q: 'Fill in the collection that removes duplicates in this classic one-liner.', code: 'const unique = [...new ___([3, 1, 3, 2, 1])];', a: ['Set'], e: 'A Set keeps only unique values; spreading turns it back into an array.' },
          {
            k: 'bug',
            code: R`function once(fn) {
  let called = false, result;
  return (...args) => {
    if (!called) { result = fn(...args); }
    return result;
  };
}`,
            a: 4,
            e: '«called» is never set to true, so fn runs on every call instead of only the first.',
            fix: '    if (!called) { called = true; result = fn(...args); }'
          }
        ],
        p: {
          task: 'Implement «groupBy(arr, fn)» returning an object of arrays (e.g. group players by country).',
          code: R`const groupBy = (arr, fn) => arr.reduce((acc, x) => ((acc[fn(x)] ??= []).push(x), acc), {});
console.log(groupBy([{ n: "Ada", c: "NO" }, { n: "Bo", c: "US" }, { n: "Cy", c: "NO" }], p => p.c));`
        }
      },
      {
        t: 'Capstone: a chess move validator',
        b: R`
Time to put it all together. Your capstone project is a **chess move validator**: a web page where you click two squares and it says whether that piece can make the move. It uses everything from Pawn to King.

### Milestones
1. **Core logic** (pure functions, no DOM): parse squares, piece movement rules, blocked paths.
2. **Tests** with «node:test» or Vitest for every rule, including edge cases.
3. **Interface**: an 8×8 board of «<button>» elements (keyboard accessible), state kept in one object.
4. **Quality**: ESLint, Prettier, a CI workflow running lint and tests on every push.
5. **Ship it**: deploy to GitHub Pages or Netlify and write a README with a screenshot.
6. **Stretch goals**: pawns, captures, check detection, move history with undo, or running the logic in a Web Worker.

### Step 1: movement rules
~~~javascript
const FILES = "abcdefgh";
const parse = sq => ({ f: FILES.indexOf(sq[0]), r: Number(sq[1]) - 1 });
const RULES = {
  N: (df, dr) => (Math.abs(df) === 1 && Math.abs(dr) === 2) || (Math.abs(df) === 2 && Math.abs(dr) === 1),
  B: (df, dr) => Math.abs(df) === Math.abs(dr) && df !== 0,
  R: (df, dr) => (df === 0) !== (dr === 0),
  Q: (df, dr) => RULES.B(df, dr) || RULES.R(df, dr),
  K: (df, dr) => Math.max(Math.abs(df), Math.abs(dr)) === 1
};
function canMove(piece, from, to) {
  const a = parse(from), b = parse(to);
  return RULES[piece](b.f - a.f, b.r - a.r);
}
console.log(canMove("N", "g1", "f3"), canMove("B", "c1", "c4"), canMove("Q", "d1", "h5")); // true false true
~~~

### Step 2: blocked paths
Bishops, rooks and queens cannot jump. Walk one square at a time towards the target and stop if a square is occupied:

~~~javascript
function pathClear(board, from, to) {
  const F = "abcdefgh";
  let f = F.indexOf(from[0]), r = Number(from[1]);
  const tf = F.indexOf(to[0]), tr = Number(to[1]);
  const sf = Math.sign(tf - f), sr = Math.sign(tr - r);
  f += sf; r += sr;
  while (f !== tf || r !== tr) {
    if (board.has(F[f] + r)) return false;
    f += sf; r += sr;
  }
  return true;
}
const board = new Map([["a1", "R"], ["a4", "P"]]);
console.log(pathClear(board, "a1", "a3"), pathClear(board, "a1", "a8")); // true false
~~~

### Step 3: connect the page
~~~javascript norun
let selected = null;
boardEl.addEventListener("click", (e) => {
  const sq = e.target.closest("button")?.dataset.square;
  if (!sq) return;
  if (!selected) { selected = sq; return; }
  const piece = state.board.get(selected);
  const ok = piece && canMove(piece, selected, sq) && (piece === "N" || pathClear(state.board, selected, sq));
  statusEl.textContent = ok ? "Legal move" : "Illegal move";   // textContent, never innerHTML
  selected = null;
});
~~~

### Showing it off
In interviews, talk through one design decision (why the rules are pure functions), one bug you found with a test, and one thing you would improve next. A finished, deployed project beats ten half-built ones.`,
        m: ['Starting with the user interface and mixing game rules into click handlers, which makes them impossible to test.', 'Trying to build the whole of chess at once instead of shipping small milestones.', 'Skipping the README and deployment, so nobody can see the work.'],
        s: 'Build a move validator in milestones: pure rule functions, tests, an accessible interface, linting and CI, then deploy and document it. Keep logic separate from the DOM, and add stretch goals once the core is shipped.',
        q: [
          { k: 'out', code: R`const knight = (df, dr) => Math.abs(df * dr) === 2;
console.log(knight(1, 2), knight(-2, 1), knight(2, 2), knight(0, 2));`, o: ['true true false false', 'true false false false', 'true true true false', 'true true false true'], a: 0, e: 'A knight move has |df × dr| = 2: (1,2) and (-2,1) qualify; (2,2) gives 4 and (0,2) gives 0.' },
          { k: 'mc', q: 'Why write the move rules as pure functions separate from the DOM?', o: ['They can be tested quickly without a browser', 'Pure functions run on the GPU', 'The DOM cannot call functions', 'It makes the page load images faster'], a: 0, e: 'Logic that needs no page can be unit-tested and reused (even in a Web Worker).' },
          { k: 'fill', q: 'Fill in the Math function that gives the step direction (-1, 0 or 1).', code: 'const step = Math.___(targetFile - file);', a: ['sign'], e: '«Math.sign» returns -1, 0 or 1 depending on the sign.' },
          { k: 'mc', q: 'Which piece does NOT need a blocked-path check?', o: ['The knight', 'The rook', 'The bishop', 'The queen'], a: 0, e: 'Knights jump over other pieces.' },
          {
            k: 'bug',
            code: R`const isRookMove = (df, dr) => df === 0 || dr === 0;
console.log(isRookMove(0, 0)); // expected false: the rook must move`,
            a: 1,
            e: 'With «||», staying on the same square (0, 0) counts as a rook move. Exactly one of the two must be zero.',
            fix: 'const isRookMove = (df, dr) => (df === 0) !== (dr === 0);'
          }
        ],
        p: {
          task: 'Add pawn moves for White: one square forward to an empty square, two squares from rank 2 if both squares are empty, and a diagonal step only when capturing.',
          code: R`function whitePawnCan(board, from, to) {
  const F = "abcdefgh";
  const df = F.indexOf(to[0]) - F.indexOf(from[0]);
  const dr = Number(to[1]) - Number(from[1]);
  const mid = from[0] + (Number(from[1]) + 1);
  if (df === 0 && dr === 1) return !board.has(to);
  if (df === 0 && dr === 2 && from[1] === "2") return !board.has(mid) && !board.has(to);
  if (Math.abs(df) === 1 && dr === 1) return board.has(to);
  return false;
}
const board = new Map([["d5", "p"]]);
console.log(whitePawnCan(board, "e2", "e4"), whitePawnCan(board, "e4", "d5"), whitePawnCan(board, "e4", "e6"));`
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
      },
      { k: 'mc', q: 'What is the main job of Prettier?', o: ['Formatting code in one consistent style', 'Finding security holes', 'Bundling modules', 'Publishing packages'], a: 0, e: 'Prettier formats; ESLint finds problems.' },
      { k: 'out', code: R`const esc = s => s.replaceAll("<", "&lt;").replaceAll(">", "&gt;");
console.log(esc("<b>hi</b>"));`, o: ['&lt;b&gt;hi&lt;/b&gt;', '<b>hi</b>', 'hi', '&lt;b>hi&lt;/b>'], a: 0, e: 'Every < and > is replaced with its HTML entity, so the browser shows the tags as text.' },
      { k: 'mc', q: 'Which of these is a prototype pollution attack?', o: ['Sending JSON with a «__proto__» key to an unsafe merge', 'Sending a very long password', 'Loading a page over HTTP', 'Using too many CSS classes'], a: 0, e: 'Writing through __proto__ changes Object.prototype, affecting every object.' },
      { k: 'fill', q: 'Fill in the npm command that publishes a package to the registry.', code: 'npm ___ --access public', a: ['publish'], e: '«npm publish» uploads the package.' },
      { k: 'out', code: R`const bump = v => v.split(".").map((n, i) => (i === 2 ? Number(n) + 1 : n)).join(".");
console.log(bump("2.7.9"));`, o: ['2.7.10', '2.8.0', '3.0.0', '2.7.91'], a: 0, e: 'Only the patch part changes: 9 + 1 = 10.' },
      { k: 'mc', q: 'A pull request adds 3,000 lines across 40 files. What is the best review response?', o: ['Ask to split it into smaller, focused pull requests', 'Approve it quickly', 'Reject it without comment', 'Review only the first file'], a: 0, e: 'Small PRs are reviewed more carefully and merged with less risk.' },
      { k: 'fill', q: 'Fill in the method that closes the HTTP response and sends the body.', code: 'res.___(JSON.stringify({ ok: true }));', a: ['end'], e: '«res.end()» finishes the response.' },
      { k: 'out', code: R`function debounceCount(events, gap) {
  let runs = 0, last = -Infinity;
  for (const t of events) { if (t - last >= gap) runs++; last = t; }
  return runs;
}
console.log(debounceCount([0, 50, 100, 400, 450, 900], 200));`, o: ['3', '6', '2', '1'], a: 0, e: 'Runs start at 0, 400 and 900; the others come less than 200 ms after the previous event.' },
      {
        k: 'bug',
        code: R`function memoize(fn) {
  const cache = new Map();
  return (n) => {
    if (cache.has(n)) return cache.get(n);
    const v = fn(n);
    return v;
  };
}`,
        a: 6,
        e: 'The result is never stored, so the cache stays empty and nothing is ever reused.',
        fix: '    cache.set(n, v); return v;'
      },
      {
        k: 'bug',
        code: R`// config.js (sent to the browser)
export const config = {
  apiUrl: "/api",
  stripeSecretKey: "sk_live_51abc..."
};`,
        a: 4,
        e: 'A secret key in front-end code is public to every visitor. Keep it in a server environment variable.',
        fix: '  // (removed: the secret key belongs on the server, read from process.env)'
      },
      { k: 'mc', q: 'In an interview, what should you do first when given a coding problem?', o: ['Clarify the problem and talk through an example', 'Start typing immediately', 'Ask for the answer', 'Choose a framework'], a: 0, e: 'Clarifying shows good thinking and prevents solving the wrong problem.' },
      { k: 'mc', q: 'Which is the best first milestone for a capstone project?', o: ['Core logic as pure, tested functions', 'Animations and colours', 'A custom domain name', 'A logo'], a: 0, e: 'Get the working, testable heart of the project first, then build outward.' }
    ]
  });
})();
