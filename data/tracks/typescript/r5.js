/* TypeScript — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('typescript', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Tooling and best practices',
        b: R`
- **strict: true** always; consider «noUncheckedIndexedAccess» and «exactOptionalPropertyTypes».
- **typescript-eslint** for linting, **Prettier** for formatting.
- Run «tsc --noEmit» in CI to type-check without building.
- Prefer inference for locals; annotate public function signatures.
- Avoid «any»; when unavoidable, isolate it and leave a comment.
- Prefer «unknown» + validation (e.g. Zod) at boundaries.
- Keep types close to the code that uses them; export shared domain types from one module.

~~~typescript
// Annotate the public signature; let inference handle the locals
export function averageRating(ratings: readonly number[]): number {
  const total = ratings.reduce((sum, r) => sum + r, 0);   // inferred: number
  return ratings.length === 0 ? 0 : total / ratings.length;
}
~~~

~~~typescript
// With "noUncheckedIndexedAccess": true, indexing may return undefined
const openings = ["Sicilian", "French"];
const first = openings[0];               // string | undefined
console.log(first?.toUpperCase() ?? "none");
~~~

~~~bash
npm install --save-dev typescript typescript-eslint eslint prettier
npx tsc --noEmit
~~~

### Migrating JavaScript
Rename files one at a time, enable «allowJs» and «checkJs», and fix errors gradually. You can also add types with JSDoc comments without renaming files.`,
        m: ['Sprinkling «as any» to make errors disappear.', 'Not type-checking in CI.', 'Huge «types.ts» files that every module imports.'],
        s: 'Strict mode, typescript-eslint, Prettier, «tsc --noEmit» in CI, minimal any, and validation at the edges make up professional TypeScript.',
        q: [
          { k: 'mc', q: 'Which command type-checks without writing output files?', o: ['«tsc --noEmit»', '«tsc --watch»', '«tsc --init»', '«npm run build»'], a: 0, e: '--noEmit only checks.' },
          { k: 'mc', q: 'How can you add types to a JS file without renaming it?', o: ['JSDoc comments with checkJs', 'Adding .d.ts to its name', 'It is impossible', 'Using eval'], a: 0, e: 'TypeScript reads JSDoc annotations.' },
          { k: 'mc', q: 'Where should «unknown» data be validated?', o: ['At boundaries (APIs, files, user input)', 'Inside every function', 'Never', 'Only in tests'], a: 0, e: 'Validate once at the edge, then trust the types.' },
          {
            k: 'out',
            code: R`function averageRating(ratings: readonly number[]): number {
  const total = ratings.reduce((sum, r) => sum + r, 0);
  return ratings.length === 0 ? 0 : total / ratings.length;
}
console.log(averageRating([1500, 1700]), averageRating([]));`,
            o: ['1600 0', '1600 NaN', '3200 0', '1600 undefined'],
            a: 0,
            e: 'The empty list is handled explicitly, avoiding 0 / 0 = NaN.'
          },
          { k: 'fill', q: 'Mark a line where a type error is expected (for example in a type test). The comment fails if there is no error.', code: R`// @ts-___
const n: number = "not a number";`, a: ['expect-error'], e: '«// @ts-expect-error» is safer than «@ts-ignore» because it complains when the error disappears.' },
          {
            k: 'bug',
            code: R`function label(rating: number | undefined): string {
  return "Rating: " + rating.toFixed(0);
}`,
            a: 2,
            e: '«rating» may be undefined, so strict mode rejects calling a method on it.',
            fix: '  return "Rating: " + (rating?.toFixed(0) ?? "unrated");'
          }
        ],
        p: { task: 'Write a checklist of five tsconfig/CI settings you would use in a new professional project.' }
      },
      {
        t: 'Linting, formatting and CI',
        b: R`
The compiler checks types. Two more tools keep a codebase healthy:
- A **linter** (ESLint with **typescript-eslint**) finds suspicious code that still compiles: unused variables, forgotten awaits, «==» comparisons.
- A **formatter** (**Prettier**) rewrites layout — spaces, quotes, line breaks — so nobody argues about style in code review.

### Setting up ESLint
~~~typescript
// eslint.config.mjs
import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
);
~~~
The «recommendedTypeChecked» configurations go further by using type information, which enables rules such as «no-floating-promises».

### What a linter catches
~~~typescript
async function saveGame(id: string): Promise<void> {
  console.log("saving", id);
}
function onFinish(id: string): void {
  saveGame(id);   // ⚠ no-floating-promises: the promise and its errors are ignored
}
const temp = 5;   // ⚠ no-unused-vars
~~~
All of this compiles, yet each line hides a possible bug.

### Prettier
~~~bash
npx prettier --write .    # format every file
npx prettier --check .    # report unformatted files without changing them (for CI)
~~~

### Continuous integration
CI runs your checks on every push and pull request, so broken code never reaches the main branch. A GitHub Actions workflow («.github/workflows/ci.yml»):

~~~text
name: CI
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npx tsc --noEmit
      - run: npx eslint .
      - run: npx prettier --check .
      - run: npx vitest run
~~~
Make the checks required before merging, and run the same commands locally (for example in an «npm run check» script) so CI holds no surprises.`,
        m: ['Letting ESLint and Prettier fight over formatting — let Prettier own layout and keep ESLint for code quality.', 'Running «prettier --write» in CI, which changes files nobody commits; use «--check».', 'Disabling lint rules across the whole project to silence one warning.'],
        s: 'typescript-eslint finds suspicious code that compiles, Prettier formats it consistently, and CI (for example GitHub Actions) runs «tsc --noEmit», ESLint, Prettier and tests on every change.',
        p: { task: 'Add ESLint with typescript-eslint, Prettier and a GitHub Actions workflow to one of your projects, then open a pull request with a deliberate floating promise and watch CI catch it.' },
        q: [
          { k: 'mc', q: 'How do Prettier and ESLint divide the work?', o: ['Prettier handles formatting; ESLint finds suspicious code', 'Prettier type-checks; ESLint formats', 'Both only check types', 'They do exactly the same thing'], a: 0, e: 'Formatting and code-quality rules are separate concerns.' },
          { k: 'mc', q: 'Why use «prettier --check» rather than «--write» in CI?', o: ['CI should report problems, not silently rewrite files', '«--write» is slower', '«--check» also runs tests', '«--write» is not allowed on Linux'], a: 0, e: 'The developer fixes formatting locally and commits it.' },
          {
            k: 'out',
            code: R`const moves: unknown = 0;
console.log(moves == "", moves === "");`,
            o: ['true false', 'false false', 'true true', 'false true'],
            a: 0,
            e: '«==» converts types, so 0 == "" is true; «===» does not. This is why linters push you towards «===».'
          },
          { k: 'fill', q: 'Format every file in the project in place.', code: 'npx prettier ___ .', a: ['--write', '-w'], e: '«--write» rewrites files; «--check» only reports.' },
          {
            k: 'bug',
            code: R`async function save(): Promise<void> {}
async function finish() {
  save();
  console.log("saved");
}`,
            a: 3,
            e: 'The promise is left floating: "saved" prints before saving finishes, and errors are lost.',
            fix: '  await save();'
          }
        ]
      },
      {
        t: 'Code review and shipping',
        b: R`
### Reviewing TypeScript
- Are types accurate, or are there sneaky «as» casts and «any»?
- Do unions model the real states?
- Are external inputs validated?
- Is the public API typed clearly (names, return types, docs)?
- Would a discriminated union replace a pile of optional fields?

~~~typescript
interface Player { name: string; rating: number }
function isPlayer(x: unknown): x is Player {
  return typeof x === "object" && x !== null && "name" in x && "rating" in x &&
    typeof x.name === "string" && typeof x.rating === "number";
}
const body = '{"name":"Ada","rating":1850}';

// Before review: a cast hides a possibly bad value
const risky = JSON.parse(body) as Player;

// After review: validated at the boundary
const parsed: unknown = JSON.parse(body);
if (!isPlayer(parsed)) throw new Error("Invalid player payload");
const checked: Player = parsed;
~~~

### A clear public API
~~~typescript
// src/index.ts — the public API of the @you/elo package
export interface RatingChange { before: number; after: number; delta: number }

export function newRating(rating: number, opponent: number, score: 0 | 0.5 | 1, k = 20): RatingChange {
  const expected = 1 / (1 + 10 ** ((opponent - rating) / 400));
  const after = Math.round(rating + k * (score - expected));
  return { before: rating, after, delta: after - rating };
}
~~~

### Shipping a library
~~~text
{
  "name": "@you/elo",
  "version": "1.0.0",
  "type": "module",
  "exports": { ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" } },
  "files": ["dist"],
  "scripts": { "build": "tsc", "test": "vitest run" }
}
~~~
Emit declarations («"declaration": true»), follow semantic versioning (breaking type changes are breaking changes!) and publish with «npm publish».

### Project idea
Build a typed PGN (chess game notation) parser library with tests and publish it — or a full-stack app with shared types between a React front-end and a Node API.`,
        m: ['Shipping a library without its «.d.ts» files.', 'Making breaking type changes in a minor version.', 'Approving PRs that silence the compiler with casts.'],
        s: 'Review types as carefully as logic, ship declarations with libraries, and respect semver for type changes.',
        q: [
          { k: 'mc', q: 'Changing a function\'s parameter type from string to number in a library is…', o: ['A breaking change (major version)', 'A patch', 'Not a change', 'A minor feature'], a: 0, e: 'Callers\' code would stop compiling.' },
          { k: 'mc', q: 'Which tsconfig option generates .d.ts files?', o: ['declaration', 'sourceMap', 'strict', 'noEmit'], a: 0, e: 'declaration: true emits declaration files.' },
          { k: 'mc', q: 'A PR adds «data as any as Player». A good review asks…', o: ['Can we validate the data instead of casting?', 'Can we add more any?', 'Nothing — it compiles', 'Why use TypeScript?'], a: 0, e: 'Double casts hide real risks.' },
          {
            k: 'out',
            code: R`function newRating(rating: number, opponent: number, score: 0 | 0.5 | 1, k = 20): number {
  const expected = 1 / (1 + 10 ** ((opponent - rating) / 400));
  return Math.round(rating + k * (score - expected));
}
console.log(newRating(1500, 1500, 1), newRating(1500, 1500, 0.5));`,
            o: ['1510 1500', '1520 1500', '1510 1510', '1500 1500'],
            a: 0,
            e: 'Equal ratings give an expected score of 0.5: a win adds 20 × 0.5 = 10, a draw adds nothing.'
          },
          { k: 'fill', q: 'Compile and also emit .d.ts declaration files.', code: 'npx tsc ___', a: ['--declaration', '-d'], e: '«--declaration» (or «"declaration": true») writes type declarations next to the JavaScript.' },
          {
            k: 'bug',
            code: R`export function newRating(rating: number, score: 0 | 0.5 | 1): number {
  return rating + 20 * (score - 0.5);
}
newRating(1500, 2);`,
            a: 4,
            e: 'The score type only allows 0, 0.5 or 1; the public API protects callers from impossible results.',
            fix: 'newRating(1500, 1);'
          }
        ],
        p: { task: 'Sketch the public API (function names and types) of a small «elo» library.' }
      },
      {
        t: 'Security in TypeScript applications',
        b: R`
Types make code safer, but they are **not security**. Attackers send whatever bytes they like, and the types are gone at runtime. Treat every input from outside — requests, files, URLs, environment — as hostile until checked.

### Validate at the boundary
~~~typescript
import { z } from "zod";

const MoveRequest = z.object({
  gameId: z.string().uuid(),
  move: z.string().regex(/^[a-h][1-8][a-h][1-8][qrbn]?$/),
});
type MoveRequest = z.infer<typeof MoveRequest>;

function handle(body: unknown): MoveRequest {
  return MoveRequest.parse(body);   // throws a ZodError on bad input
}
~~~
One schema gives you both the runtime check and the TypeScript type.

### Classic attacks and their fixes
- **SQL injection**: never build queries by joining strings with user text. Use parameterised queries, such as «db.query("SELECT * FROM players WHERE name = $1", [name])», or a query builder or ORM.
- **Cross-site scripting (XSS)**: never put user text into «innerHTML». Use «textContent», or a framework like React that escapes text for you.
- **Prototype pollution**: merging untrusted JSON into objects can overwrite «__proto__». Validate first, or use a «Map» for user-controlled keys.
- **Secrets in code**: API keys belong in environment variables or a secrets manager, never in the repository.

~~~typescript
function welcome(el: HTMLElement, playerName: string): void {
  // el.innerHTML = "Welcome " + playerName;   // ❌ "<img src=x onerror=…>" would run
  el.textContent = "Welcome " + playerName;    // ✅ shown as plain text
}

const apiKey = process.env.ENGINE_API_KEY;     // ✅ the secret comes from the environment
if (!apiKey) throw new Error("ENGINE_API_KEY is not set");
~~~

### Your dependencies are your code too
- Run «npm audit» to list known vulnerabilities, and keep packages updated (Dependabot or Renovate can open the pull requests).
- Commit the lockfile and use «npm ci» so you install exactly what you reviewed.
- Prefer well-maintained packages and be wary of typo-squatted names.
- Never use «eval» or «new Function» on user input.`,
        m: ['Assuming a TypeScript type on a request body means the data was checked.', 'Building SQL or HTML by concatenating user input.', 'Committing «.env» files or API keys to the repository.'],
        s: 'Types vanish at runtime, so validate untrusted input with a schema, use parameterised queries and «textContent», keep secrets in the environment, and audit and pin your dependencies.',
        p: { task: 'Write a Zod schema for a "create game" request (two player names of 1–30 characters and a time control in minutes from 1 to 180) and a handler that returns a friendly error message when validation fails.' },
        q: [
          { k: 'mc', q: 'Do TypeScript types protect a server from malicious request bodies?', o: ['No — types are erased; you must validate at runtime', 'Yes, always', 'Only in strict mode', 'Only with interfaces'], a: 0, e: 'The compiler never sees the data that arrives at runtime.' },
          { k: 'mc', q: 'What is the standard defence against SQL injection?', o: ['Parameterised queries', 'Using longer table names', 'Typing the query as string', 'Minifying the code'], a: 0, e: 'The database receives values separately from the SQL text.' },
          {
            k: 'out',
            code: R`function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
console.log(escapeHtml("<b>Ada & Bo</b>"));`,
            o: ['&lt;b&gt;Ada &amp; Bo&lt;/b&gt;', '<b>Ada & Bo</b>', '&lt;b&gt;Ada & Bo&lt;/b&gt;', 'Ada & Bo'],
            a: 0,
            e: 'The ampersand is escaped first, then the angle brackets, so the text can no longer form HTML tags.'
          },
          { k: 'fill', q: 'Show the user\'s name as plain text, never as HTML.', code: R`declare const el: HTMLElement;
declare const userName: string;
el.___ = userName;`, a: ['textContent', 'innerText'], e: '«textContent» never parses HTML.' },
          {
            k: 'bug',
            code: R`const apiKey: string = "sk-live-123456";
export async function analyse(fen: string): Promise<Response> {
  return fetch("https://engine.example.com/analyse", { method: "POST", headers: { Authorization: apiKey }, body: fen });
}`,
            a: 1,
            e: 'A secret key is hard-coded in the source and will end up in version control. Read it from the environment.',
            fix: 'const apiKey: string = process.env.ENGINE_API_KEY ?? "";'
          }
        ]
      },
      {
        t: 'Building and deploying TypeScript apps',
        b: R`
Production servers run JavaScript, so shipping TypeScript means: check, build, then run the output.

### Build options
- **tsc** compiles «src» to «dist»; then «node dist/server.js». Simple and common for Node services.
- **esbuild** (or tsup, built on it) bundles everything into one fast file.
- **Vite** builds front-end apps (React, Vue, Svelte) for the browser.
Whatever you use for building, keep «tsc --noEmit» in CI as the type-checker.

### Configuration from the environment
~~~typescript
// src/config.ts — read and check configuration once at start-up
const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port <= 0) {
  throw new Error("PORT must be a positive integer");
}
export const config = {
  port,
  production: process.env.NODE_ENV === "production",
} as const;
~~~
Failing fast at start-up beats a mysterious crash at 3 a.m.

### A tiny server with a health check
~~~typescript
// src/server.ts — only Node's standard library
import { createServer } from "node:http";
import { config } from "./config.js";

const server = createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  res.writeHead(404).end();
});
server.listen(config.port, () => console.log("listening on " + config.port));

process.on("SIGTERM", () => server.close(() => process.exit(0)));   // graceful shutdown
~~~

### Containers
~~~text
FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
CMD ["node", "dist/server.js"]
~~~
The **multi-stage** build compiles in the first image and copies only the output and production dependencies into the second, small image. The same container runs on most cloud platforms; serverless platforms and front-end hosts accept the built output directly.`,
        m: ['Running the TypeScript compiler or tsx on the production server instead of shipping built JavaScript.', 'Reading «process.env» all over the code instead of validating it once in a config module.', 'Shipping devDependencies and source files in the production image.'],
        s: 'Build with tsc, esbuild or Vite, keep «tsc --noEmit» in CI, validate configuration from the environment at start-up, add a health check and graceful shutdown, and use a multi-stage Docker build for small images.',
        p: { task: 'Containerise the tiny server above with a multi-stage Dockerfile, run it with «PORT=8080», and check that «/health» answers.' },
        q: [
          { k: 'mc', q: 'What normally runs on a production Node.js server?', o: ['The compiled JavaScript output', 'The .ts files through the type-checker', 'The tsconfig.json file', 'The test files'], a: 0, e: 'Type-checking happens in CI; production runs the build output.' },
          { k: 'mc', q: 'Why use a multi-stage Docker build?', o: ['The final image contains only the built output and production dependencies', 'It type-checks faster', 'Docker requires two stages', 'It encrypts the code'], a: 0, e: 'Build tools stay in the first stage, keeping the runtime image small.' },
          {
            k: 'out',
            code: R`const env: Record<string, string | undefined> = { PORT: "8080" };
const port = Number(env.PORT ?? 3000);
const debug = env.DEBUG === "true";
console.log(port, debug);`,
            o: ['8080 false', '3000 false', '8080 undefined', '"8080" false'],
            a: 0,
            e: 'PORT is set, so it is converted to 8080; DEBUG is missing, so the comparison is false.'
          },
          { k: 'fill', q: 'Install only production dependencies.', code: 'npm ci --omit=___', a: ['dev'], e: '«--omit=dev» skips devDependencies.' },
          {
            k: 'bug',
            code: R`const port: number = process.env.PORT ?? 3000;
console.log("listening on", port);`,
            a: 1,
            e: 'Environment variables are strings, so the value may be a string. Convert it with «Number».',
            fix: 'const port: number = Number(process.env.PORT ?? 3000);'
          }
        ]
      },
      {
        t: 'The TypeScript ecosystem and community',
        b: R`
TypeScript was created at Microsoft by Anders Hejlsberg (who also designed C#) and released in 2012. It is open source, developed in the open on GitHub, and ships a new version every few months. Today it is one of the most used languages in the world and the default choice for serious JavaScript work.

### Where you will meet it
- **Front-end**: React (with «.tsx» files), Angular (TypeScript by default), Vue, Svelte, and frameworks like Next.js.
- **Back-end**: Node.js with Express, Fastify or NestJS.
- **Runtimes**: Deno and Bun run «.ts» files directly; recent Node.js strips types natively.
- **Tooling**: VS Code itself is written in TypeScript.

~~~typescript norun
// Square.tsx — a typed React component
type SquareProps = { name: string; dark: boolean; onPick: (name: string) => void };

export function Square({ name, dark, onPick }: SquareProps) {
  return (
    <button className={dark ? "dark" : "light"} onClick={() => onPick(name)}>
      {name}
    </button>
  );
}
~~~

~~~typescript
// runtimes.ts — runs unchanged with «deno run runtimes.ts», «bun runtimes.ts» or a recent «node runtimes.ts»
const runtimes: readonly string[] = ["Node.js", "Deno", "Bun"];
for (const r of runtimes) console.log(r + " can run this file");
~~~

### Types for everything
**DefinitelyTyped** is a huge community repository of type definitions for JavaScript libraries, published as «@types/…» packages. Many libraries now ship their own types. Type-first libraries such as Zod (validation), tRPC (type-safe APIs) and Prisma (databases) build on TypeScript's inference.

### What is next
Microsoft announced in 2025 that the compiler was being ported to Go, and TypeScript 7.0 (July 2026) shipped that native compiler: full builds are often about 10 times faster. There is also a TC39 proposal ("type annotations") to let JavaScript engines ignore type syntax natively.

### Joining in
Read the official Handbook and release notes, follow the TypeScript blog, ask good questions with a minimal Playground link, and contribute types to DefinitelyTyped or fixes to libraries you use.`,
        m: ['Assuming every npm package ships types — check, or install «@types/<name>».', 'Thinking TypeScript only matters for front-end work; it is just as common on servers.', 'Staying on an old compiler version and missing years of improvements.'],
        s: 'TypeScript (Microsoft, 2012) powers front-end frameworks, Node back-ends and tools like VS Code; Deno and Bun run it directly; DefinitelyTyped supplies types; TypeScript 7 brought a much faster native Go compiler. Learn from the Handbook and contribute back.',
        p: { task: 'Pick a small JavaScript library you like, check whether it ships types or has an «@types» package, and write a short typed example that uses it.' },
        q: [
          { k: 'mc', q: 'Who designed TypeScript?', o: ['Anders Hejlsberg at Microsoft', 'Brendan Eich at Netscape', 'Guido van Rossum', 'Ryan Dahl'], a: 0, e: 'Hejlsberg also designed C# and Turbo Pascal.' },
          { k: 'mc', q: 'What is DefinitelyTyped?', o: ['The community repository behind the @types packages', 'A TypeScript compiler written in Rust', 'A test framework', 'A code formatter'], a: 0, e: 'It hosts type definitions for thousands of JavaScript libraries.' },
          {
            k: 'out',
            code: R`const runtimes = ["Node.js", "Deno", "Bun"] as const;
console.log(runtimes.length, runtimes.at(-1));`,
            o: ['3 Bun', '3 Node.js', '2 Bun', '3 undefined'],
            a: 0,
            e: '«at(-1)» returns the last element.'
          },
          { k: 'fill', q: 'React components written in TypeScript live in files with which extension?', code: 'Square.___', a: ['tsx'], e: '«.tsx» files allow JSX syntax.' },
          {
            k: 'bug',
            code: R`type SquareProps = { name: string; dark: boolean };
function label(props: SquareProps): string {
  return props.name + (props.dark ? " (dark)" : "");
}
label({ name: "e4", dark: "no" });`,
            a: 5,
            e: '«dark» must be a boolean, not a string.',
            fix: 'label({ name: "e4", dark: false });'
          }
        ]
      },
      {
        t: 'Interview preparation',
        b: R`
Frequently asked TypeScript questions:
- «interface» vs «type»?
- «any» vs «unknown» vs «never»?
- What are generics and constraints?
- What is structural typing? (Types are compatible if their shapes match, not their names.)
- How do discriminated unions and exhaustive checks work?
- Implement «MyPartial<T>», «MyPick<T, K>» or «MyReturnType<T>».

~~~typescript
type MyPick<T, K extends keyof T> = { [P in K]: T[P] };
type MyReturnType<F> = F extends (...args: any[]) => infer R ? R : never;

function assertNever(x: never): never {
  throw new Error("Unexpected: " + JSON.stringify(x));
}
~~~

### Structural typing example
~~~typescript
interface Named { name: string }
const engine = { name: "Stockfish", depth: 30 };
const n: Named = engine;   // ✅ it has a name, so it fits
~~~

Practise explaining trade-offs out loud, and solve coding problems with fully typed signatures.`,
        m: ['Saying TypeScript checks types at runtime.', 'Confusing nominal and structural typing.', 'Forgetting the «never» exhaustive-check trick.'],
        s: 'Know interface vs type, any/unknown/never, generics, structural typing, utility types and exhaustive checks — and practise explaining them.',
        q: [
          { k: 'mc', q: 'TypeScript\'s type system is mainly…', o: ['Structural', 'Nominal', 'Dynamic', 'Duck-free'], a: 0, e: 'Compatibility is based on shape.' },
          { k: 'mc', q: 'What is «MyReturnType<() => boolean>»?', o: ['boolean', 'void', '() => boolean', 'never'], a: 0, e: 'infer R captures the return type.' },
          { k: 'mc', q: 'Which type has no possible values?', o: ['never', 'unknown', 'void', 'null'], a: 0, e: 'never is the empty type.' },
          {
            k: 'out',
            code: R`function assertNever(x: never): never {
  throw new Error("Unexpected: " + JSON.stringify(x));
}
type Piece = "pawn" | "rook";
function value(p: Piece): number {
  switch (p) {
    case "pawn": return 1;
    case "rook": return 5;
    default: return assertNever(p);
  }
}
console.log(value("rook") - value("pawn"));`,
            o: ['4', '6', '-4', 'Error: Unexpected: "rook"'],
            a: 0,
            e: 'Both cases are handled, so assertNever is never called: 5 - 1 = 4.'
          },
          { k: 'fill', q: 'Implement «MyPartial» by making every property optional.', code: 'type MyPartial<T> = { [K in keyof T]___: T[K] };', a: ['?'], e: 'The «?» modifier in a mapped type makes each property optional.' },
          {
            k: 'bug',
            code: R`type MyPick<T, K extends keyof T> = { [P in K]: T[P] };
interface Player { name: string; rating: number }
type NameOnly = MyPick<Player, "nickname">;`,
            a: 3,
            e: '"nickname" is not a key of Player, so the constraint «K extends keyof T» rejects it.',
            fix: 'type NameOnly = MyPick<Player, "name">;'
          }
        ],
        p: { task: 'Implement «MyReadonly<T>» as a mapped type and explain it out loud.' }
      },
      {
        t: 'Capstone: a typed chess move validator',
        b: R`
Time to put everything together. Build a small, well-typed library and command-line tool that answers: "Can this piece move from here to there?"

### Step 1: model and parse
~~~typescript
type PieceType = "K" | "Q" | "R" | "B" | "N";
type Square = { file: number; rank: number };   // 0-based: a1 is { file: 0, rank: 0 }

function parseSquare(text: string): Square {
  const m = /^([a-h])([1-8])$/.exec(text);
  if (!m) throw new Error("Invalid square: " + text);
  return { file: m[1].charCodeAt(0) - 97, rank: Number(m[2]) - 1 };
}
~~~
Using numbers inside and letters only at the edges keeps the maths simple.

### Step 2: movement rules (empty board)
~~~typescript
type PieceType = "K" | "Q" | "R" | "B" | "N";
type Square = { file: number; rank: number };

function canMove(piece: PieceType, from: Square, to: Square): boolean {
  const df = Math.abs(to.file - from.file);
  const dr = Math.abs(to.rank - from.rank);
  if (df === 0 && dr === 0) return false;
  switch (piece) {
    case "K": return df <= 1 && dr <= 1;
    case "Q": return df === dr || df === 0 || dr === 0;
    case "R": return df === 0 || dr === 0;
    case "B": return df === dr;
    case "N": return df * dr === 2;
  }
}
console.log(canMove("N", { file: 6, rank: 0 }, { file: 5, rank: 2 }));   // true  (g1 to f3)
console.log(canMove("B", { file: 2, rank: 0 }, { file: 2, rank: 3 }));   // false (c1 to c4)
~~~
Because the switch covers every «PieceType», TypeScript knows the function always returns. Add a pawn later and the compiler shows you every place to update.

### Milestones
1. Parse squares and pieces, with Vitest tests using «it.each».
2. Movement rules on an empty board (above).
3. A «Board» type holding pieces; block sliding pieces that hit another piece.
4. A CLI: «node dist/cli.js N g1 f3» prints «legal» or «illegal», with friendly errors.
5. Strict tsconfig, ESLint, Prettier and a GitHub Actions workflow.
6. A README, declaration files and (optionally) publishing to npm.

### Stretch goals
Parse FEN strings, detect check, generate all legal moves, or put a React front-end on it with shared types. Keep each step small, tested and committed — like a good game, win it one move at a time.`,
        m: ['Trying to build everything (check, castling, en passant) before the basics work.', 'Mixing parsing, rules and printing in one function, which makes testing hard.', 'Skipping tests because "the types already check it" — types cannot know the rules of chess.'],
        s: 'The capstone combines precise types, parsing at the edges, pure rule functions, exhaustive switches, tests, a CLI, linting and CI into one shippable project. Build it in small, tested milestones.',
        p: { task: 'Complete milestones 1 and 2: implement «parseSquare» and «canMove» with full types, then write at least ten Vitest cases covering every piece and an invalid square.', code: R`type PieceType = "K" | "Q" | "R" | "B" | "N";
type Square = { file: number; rank: number };

export function parseSquare(text: string): Square {
  // your code here
  throw new Error("not implemented");
}` },
        q: [
          {
            k: 'out',
            code: R`function knightMove(df: number, dr: number): boolean {
  return Math.abs(df * dr) === 2;
}
console.log(knightMove(1, 2), knightMove(2, 2), knightMove(-2, 1));`,
            o: ['true false true', 'true true true', 'true false false', 'false false true'],
            a: 0,
            e: 'A knight move changes one coordinate by 1 and the other by 2, so the product is ±2.'
          },
          { k: 'mc', q: 'What is the best first milestone for the capstone?', o: ['A small typed core (such as parseSquare) with tests', 'A full graphical interface', 'Publishing to npm', 'Supporting every chess variant'], a: 0, e: 'Start small and solid, then build on it.' },
          { k: 'mc', q: 'Why store squares as 0-based numbers internally?', o: ['File and rank differences become simple arithmetic', 'TypeScript cannot store letters', 'It uses less disk space', 'Chess rules require it'], a: 0, e: 'Distances like df and dr are just subtractions.' },
          { k: 'fill', q: 'Run the regular expression and get the captured groups.', code: R`const text = "e4";
const m = /^([a-h])([1-8])$/.___(text);`, a: ['exec'], e: '«RegExp.prototype.exec» returns the match array or null.' },
          {
            k: 'bug',
            code: R`function bishopCanMove(df: number, dr: number): boolean {
  if (df === 0 && dr === 0) return false;
  return df === dr;
}
console.log(bishopCanMove(2, -2));`,
            a: 3,
            e: 'Differences can be negative; a diagonal move needs equal absolute values.',
            fix: '  return Math.abs(df) === Math.abs(dr);'
          }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'With «noUncheckedIndexedAccess» on, what is the type of «arr[0]» for «arr: string[]»?', o: ['string | undefined', 'string', 'never', 'any'], a: 0, e: 'The option reminds you that an index may be out of range.' },
      {
        k: 'out',
        code: R`const config = { strict: true, target: "ES2022" } as const;
const flags = Object.entries(config).map(([k, v]) => k + "=" + v);
console.log(flags.join(";"));`,
        o: ['strict=true;target=ES2022', 'strict;target', 'true;ES2022', 'strict=true,target=ES2022'],
        a: 0,
        e: '«Object.entries» gives [key, value] pairs in insertion order.'
      },
      { k: 'fill', q: 'Run the linter over the whole project.', code: 'npx ___ .', a: ['eslint'], e: 'ESLint with typescript-eslint is the standard TypeScript linter.' },
      {
        k: 'bug',
        code: R`function greet(el: HTMLElement, user: string): void {
  el.innerHTML = "Hello, " + user;
}`,
        a: 2,
        e: 'Putting user text into innerHTML allows cross-site scripting. Use textContent.',
        fix: '  el.textContent = "Hello, " + user;'
      },
      { k: 'mc', q: 'A library adds a new optional parameter to a function. Under semantic versioning this is…', o: ['A minor release', 'A major release', 'Not worth a release', 'A breaking change'], a: 0, e: 'Existing callers still compile, so it is a backwards-compatible feature.' },
      {
        k: 'out',
        code: R`const env: Record<string, string | undefined> = { NODE_ENV: "production" };
const isProd = env.NODE_ENV === "production";
const level = isProd ? "warn" : "debug";
console.log(level, env.LOG_LEVEL ?? "default");`,
        o: ['warn default', 'debug default', 'warn undefined', 'warn production'],
        a: 0,
        e: 'NODE_ENV is "production", and LOG_LEVEL is missing so «??» supplies "default".'
      },
      { k: 'mc', q: 'Which of these can run a .ts file directly without a separate compile step?', o: ['Deno', 'A web browser', 'The Java Virtual Machine', 'Python'], a: 0, e: 'Deno (and Bun, and recent Node.js) understand TypeScript files.' },
      { k: 'fill', q: 'Capture the return type in a conditional type.', code: 'type MyReturnType<F> = F extends (...args: any[]) => ___ R ? R : never;', a: ['infer'], e: '«infer R» names the type found in that position.' },
      {
        k: 'out',
        code: R`interface Named { name: string }
function hello(x: Named): string { return "Hi " + x.name; }
const engine = { name: "Stockfish", depth: 30 };
console.log(hello(engine));`,
        o: ['Hi Stockfish', 'Hi undefined', 'Hi [object Object]', 'Hi Stockfish 30'],
        a: 0,
        e: 'Structural typing accepts any object that has a string «name».'
      },
      {
        k: 'bug',
        code: R`function parseSquare(text: string): { file: number; rank: number } {
  const m = /^([a-h])([1-8])$/.exec(text);
  if (!m) throw new Error("Invalid square");
  return { file: m[1].charCodeAt(0) - 97, rank: m[2] - 1 };
}`,
        a: 4,
        e: 'A captured group is a string; TypeScript forbids subtracting from it. Convert with Number.',
        fix: '  return { file: m[1].charCodeAt(0) - 97, rank: Number(m[2]) - 1 };'
      },
      { k: 'mc', q: 'A pull request turns off «strict» so the build passes. What is the best review response?', o: ['Ask for the type errors to be fixed instead', 'Approve — the build is green', 'Ask to also turn off ESLint', 'Ask to add more «any»'], a: 0, e: 'Turning off strict hides real bugs across the whole project.' },
      { k: 'mc', q: 'What does «npm audit» do?', o: ['Reports known vulnerabilities in installed dependencies', 'Type-checks the project', 'Formats package.json', 'Publishes the package'], a: 0, e: 'It checks your dependency tree against a vulnerability database.' },
      { k: 'mc', q: 'Is «{ name: "x", extra: 1 }» (stored in a variable) assignable to «{ name: string }»?', o: ['Yes — structural typing', 'No — extra property', 'Only with as', 'Only in loose mode'], a: 0, e: 'Excess-property checks apply only to fresh object literals.' },
      { k: 'mc', q: 'What does «assertNever» help with?', o: ['Exhaustive switch checks', 'Runtime speed', 'Formatting', 'Imports'], a: 0, e: 'If a case is missed, the argument is not never and compilation fails.' }
    ]
  });
})();
