/* TypeScript — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('typescript', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Advanced types: mapped and conditional',
        b: R`
### keyof and indexed access
~~~typescript
interface Player { name: string; rating: number }
type Keys = keyof Player;          // "name" | "rating"
type R = Player["rating"];         // number
~~~

### Mapped types
~~~typescript
type Optional<T> = { [K in keyof T]?: T[K] };       // like Partial
type Flags<T> = { [K in keyof T]: boolean };
type Getters<T> = { [K in keyof T as ${"`"}get${"${"}Capitalize<string & K>}${"`"}]: () => T[K] };
~~~

### Conditional types and infer
~~~typescript
type IsString<T> = T extends string ? true : false;
type A = IsString<"e4">;   // true

type ElementOf<T> = T extends (infer U)[] ? U : never;
type M = ElementOf<string[]>;   // string

type Awaited2<T> = T extends Promise<infer V> ? V : T;
~~~

### satisfies
«satisfies» checks a value against a type *without* widening it:
~~~typescript
const values = { pawn: 1, rook: 5 } satisfies Record<string, number>;
values.rook;   // still known exactly
~~~`,
        m: ['Writing clever types nobody else can maintain.', 'Confusing «extends» in generics (constraint) with «extends» in conditional types (test).', 'Using these tools when a simple interface would do.'],
        s: 'keyof, indexed access, mapped and conditional types (with infer) let you derive types from other types; «satisfies» checks without widening.',
        q: [
          { k: 'mc', q: 'What is «keyof { a: 1; b: 2 }»?', o: ['"a" | "b"', '1 | 2', 'string', 'object'], a: 0, e: 'keyof gives the union of property names.' },
          { k: 'mc', q: 'What does «infer U» do inside a conditional type?', o: ['Captures part of a type into a new type variable', 'Imports a type', 'Runs code', 'Creates a union'], a: 0, e: 'infer extracts a type from a matched pattern.' },
          { k: 'mc', q: 'What is ElementOf<number[]> using the definition above?', o: ['number', 'number[]', 'never', 'unknown'], a: 0, e: 'number[] matches (infer U)[] with U = number.' },
          {
            k: 'out',
            code: R`const values = { pawn: 1, knight: 3, rook: 5 } satisfies Record<string, number>;
const keys = Object.keys(values) as (keyof typeof values)[];
console.log(keys.join(","), values.rook);`,
            o: ['pawn,knight,rook 5', 'pawn,knight,rook undefined', '1,3,5 5', 'rook 5'],
            a: 0,
            e: '«satisfies» and «as» only affect types; at runtime this is an ordinary object.'
          },
          { k: 'fill', q: 'Get the union of Player\'s property names.', code: R`interface Player { name: string; rating: number }
type Keys = ___ Player;`, a: ['keyof'], e: '«keyof Player» is "name" | "rating".' },
          {
            k: 'bug',
            code: R`type Flags<T> = { [K in keyof T]: boolean };
interface Settings { sound: string; theme: string }
const f: Flags<Settings> = { sound: true, theme: "dark" };`,
            a: 3,
            e: 'The mapped type turns every property into a boolean, so "dark" is not allowed.',
            fix: 'const f: Flags<Settings> = { sound: true, theme: false };'
          }
        ],
        p: { task: 'Write a mapped type «Nullable<T>» that allows null for every property.' }
      },
      {
        t: 'Generics in depth: constraints, defaults and keyof',
        b: R`
Generics let a function or type work with many types while keeping the exact relationships between them. At Queen level you combine them with «keyof», defaults and constraints.

### Linking a key to its value type
~~~typescript
function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const game = { white: "Ada", moves: 42 };
const w = getProp(game, "white");   // string
const m = getProp(game, "moves");   // number
// getProp(game, "black");
// ❌ Argument of type '"black"' is not assignable to parameter of type '"white" | "moves"'.
~~~
«K extends keyof T» means "K must be one of T's property names", and «T[K]» is the type stored under that key.

### Default type parameters
~~~typescript
interface ApiResponse<T, E = string> {
  data?: T;
  error?: E;
}
const ok: ApiResponse<number> = { data: 1500 };                          // E is string
const failed: ApiResponse<number, { code: number }> = { error: { code: 404 } };

function makePair<A, B = A>(a: A, b: B): [A, B] {
  return [a, b];
}
const pair = makePair("e4", "e5");   // [string, string]
~~~

### const type parameters
Since TypeScript 5.0, «const» on a type parameter asks for the most precise (literal, readonly) inference:
~~~typescript
function asTuple<const T extends readonly unknown[]>(xs: T): T {
  return xs;
}
const t = asTuple(["e4", 1]);   // readonly ["e4", 1]
~~~

### Rules of thumb
- A type parameter should appear at least twice (for example in a parameter and the return type); otherwise you probably do not need it.
- Let inference work; pass explicit arguments like «new Stack<string>()» only when there is nothing to infer from.
- Constrain as little as needed so the function stays reusable.`,
        m: ['Adding a type parameter that is used only once, which adds noise without safety.', 'Using «string» for a key parameter instead of «keyof T», losing the link to the value type.', 'Reaching for «any» inside generic code instead of a proper constraint.'],
        s: '«K extends keyof T» with «T[K]» ties keys to their value types; default type parameters reduce boilerplate; «const» type parameters infer literal tuples. Use generics to express real relationships between inputs and outputs.',
        p: { task: 'Write a generic «sortBy<T, K extends keyof T>(items: T[], key: K): T[]» that returns a sorted copy, and use it to sort players by rating and by name.' },
        q: [
          {
            k: 'out',
            code: R`interface Player { name: string; rating: number }
function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map(i => i[key]);
}
const ps: Player[] = [{ name: "Ada", rating: 1850 }, { name: "Boris", rating: 1720 }];
console.log(pluck(ps, "rating").join(" "), pluck(ps, "name")[1]);`,
            o: ['1850 1720 Boris', '1850 1720 Ada', 'Ada Boris 1720', '1850,1720 Boris'],
            a: 0,
            e: '«pluck» collects one property from each item; index 1 of the names is "Boris".'
          },
          { k: 'mc', q: 'What does «K extends keyof T» guarantee?', o: ['K is one of T\'s property names', 'K is a subclass of T', 'K is a string of any value', 'K has the same type as T'], a: 0, e: 'keyof T is the union of T\'s keys; K must be assignable to it.' },
          { k: 'mc', q: 'Given «interface Box<T = string> { value: T }», what is «Box»?', o: ['«Box<string>»', '«Box<unknown>»', '«Box<any>»', 'An error'], a: 0, e: 'The default type is used when no argument is given.' },
          { k: 'fill', q: 'Return the type stored under the key.', code: R`function getProp<T, K extends keyof T>(obj: T, key: K): T[___] {
  return obj[key];
}`, a: ['K'], e: '«T[K]» is an indexed access type.' },
          {
            k: 'bug',
            code: R`function longest<T>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}`,
            a: 1,
            e: 'An unconstrained T might have no «length»; add a constraint.',
            fix: 'function longest<T extends { length: number }>(a: T, b: T): T {'
          }
        ]
      },
      {
        t: 'The event loop, Promises and async/await in depth',
        b: R`
JavaScript (and so TypeScript) runs your code on **one main thread**. It stays responsive thanks to the **event loop**:
1. Run the current synchronous code until the call stack is empty.
2. Run all **microtasks** — mostly Promise callbacks and the code after «await».
3. Take the next **task** (a timer, an I/O callback, a click) and repeat.

~~~typescript
console.log("1 sync");
setTimeout(() => console.log("4 timeout"), 0);
Promise.resolve().then(() => console.log("3 microtask"));
console.log("2 sync");
// 1 sync, 2 sync, 3 microtask, 4 timeout
~~~
Even a 0 ms timer waits until the microtasks are done.

### Typing Promises
~~~typescript
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function countdown(): Promise<string> {
  for (let i = 3; i > 0; i--) {
    console.log(i);
    await delay(100);
  }
  return "Go!";
}
countdown().then(msg => console.log(msg));   // 3, 2, 1, Go!
~~~
- «Promise.all» waits for all and rejects on the first failure; its result is a typed tuple.
- «Promise.allSettled» waits for all and never rejects; each result says «fulfilled» or «rejected».
- «Promise.race» settles with the first to finish; «Promise.any» with the first success.
- The utility type «Awaited<T>» unwraps a Promise type: «Awaited<Promise<number>>» is «number».

### Floating promises
Calling an async function without «await» (or «.then»/«.catch») starts it but ignores its result and errors. An unhandled rejection crashes modern Node.js. The typescript-eslint rule «no-floating-promises» catches this.`,
        m: ['Forgetting «await», so code continues before the work is done.', 'Using «forEach» with an async callback and expecting it to wait — use «for...of» with await, or «Promise.all».', 'Leaving promises without error handling, leading to unhandled rejections.'],
        s: 'The event loop runs synchronous code, then microtasks (Promise callbacks), then the next task such as a timer. Type async results as «Promise<T>», combine them with all/allSettled/race/any, and never leave promises floating.',
        p: { task: 'Predict, then run, the output order of a program that mixes two console.logs, a setTimeout and two chained «.then» callbacks.' },
        q: [
          {
            k: 'out',
            code: R`console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve().then(() => console.log("C"));
console.log("D");`,
            o: ['A\nD\nC\nB', 'A\nB\nC\nD', 'A\nD\nB\nC', 'A\nC\nD\nB'],
            a: 0,
            e: 'Synchronous logs first (A, D), then the microtask (C), then the timer task (B).'
          },
          { k: 'mc', q: 'What is the type of «Promise.all([Promise.resolve(1), Promise.resolve("x")])»?', o: ['Promise<[number, string]>', 'Promise<(number | string)[]>', '[number, string]', 'Promise<any>'], a: 0, e: 'Promise.all preserves each position\'s type in a tuple.' },
          { k: 'mc', q: 'How does «Promise.allSettled» differ from «Promise.all»?', o: ['It waits for every promise and never rejects', 'It runs promises one after another', 'It returns only the first result', 'It cancels slow promises'], a: 0, e: 'Each result reports fulfilled or rejected.' },
          { k: 'fill', q: 'Unwrap the Promise type.', code: 'type N = ___<Promise<number>>;   // number', a: ['Awaited'], e: '«Awaited<T>» gives the resolved value type.' },
          {
            k: 'bug',
            code: R`function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
async function run() {
  delay(1000);
  console.log("one second later");
}`,
            a: 5,
            e: 'Without «await» the message prints immediately, not after the delay.',
            fix: '  await delay(1000);'
          }
        ]
      },
      {
        t: 'Async concurrency and performance',
        b: R`
TypeScript code runs as JavaScript, so performance and concurrency follow JavaScript rules: one main thread, an event loop, Promises, and Workers for parallel work.

~~~typescript
async function fetchAll(ids: number[]): Promise<string[]> {
  const results = await Promise.all(ids.map(async id => {
    const r = await fetch("/api/game/" + id);
    return r.text();
  }));
  return results;
}
~~~

### Limit concurrency
~~~typescript
async function mapLimit<T, R>(items: T[], limit: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: limit }, async () => {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx]!);
    }
  });
  await Promise.all(workers);
  return out;
}
~~~

### Compiler performance
Huge codebases can make «tsc» slow: use project references, «skipLibCheck», incremental builds, and avoid extremely deep conditional types. Tools like esbuild or SWC strip types very fast for development.`,
        m: ['Firing thousands of requests at once — limit concurrency.', 'Thinking types make code faster at runtime — they do not.', 'Very deep recursive types that slow the editor.'],
        s: 'Runtime performance = JavaScript performance. Use Promise.all with concurrency limits, Workers for CPU work, and incremental builds for compiler speed.',
        q: [
          { k: 'mc', q: 'Do TypeScript types make the program run faster?', o: ['No — they are erased', 'Yes, always', 'Only in Node', 'Only with strict'], a: 0, e: 'Types do not exist at runtime.' },
          { k: 'mc', q: 'Why limit concurrency when calling an API?', o: ['To avoid overloading servers and hitting rate limits', 'Promises require it', 'It makes types simpler', 'To use more memory'], a: 0, e: 'Unbounded parallelism can overwhelm services.' },
          { k: 'mc', q: 'Which tool is commonly used to strip types very quickly?', o: ['esbuild', 'ESLint', 'Prettier', 'npm audit'], a: 0, e: 'esbuild (and SWC) transpile without full type-checking.' },
          {
            k: 'out',
            code: R`async function square(n: number): Promise<number> {
  return n * n;
}
const results = await Promise.all([1, 2, 3].map(square));
console.log(results.join(" "));`,
            o: ['1 4 9', '1 2 3', '[object Promise]', '9 4 1'],
            a: 0,
            e: 'Promise.all keeps the original order of results.'
          },
          { k: 'fill', q: 'Wait for both promises at once.', code: 'const [a, b] = await Promise.___([Promise.resolve(1), Promise.resolve(2)]);', a: ['all'], e: '«Promise.all» resolves to an array of all the results.' },
          {
            k: 'bug',
            code: R`async function timeIt(fn: () => Promise<void>): Promise<number> {
  const start = performance.now();
  fn();
  return performance.now() - start;
}`,
            a: 3,
            e: 'Without «await», the timer stops before the async work has finished.',
            fix: '  await fn();'
          }
        ],
        p: { task: 'Explain in one sentence why «mapLimit» never runs more than «limit» tasks at a time.' }
      },
      {
        t: 'Worker threads and parallel work',
        b: R`
async/await gives you **concurrency** (juggling many waiting tasks), but all your JavaScript still runs on one thread. CPU-heavy work — searching a chess position to depth 20, resizing images — blocks that thread, and nothing else can happen until it finishes.

~~~typescript
setTimeout(() => console.log("timer"), 0);
let sum = 0;
for (let i = 0; i < 50_000_000; i++) sum += i;   // the thread is busy…
console.log("sum ready");                         // …so this prints first
// sum ready
// timer
~~~

For real **parallelism**, Node.js has **worker threads** (browsers have Web Workers). Each worker runs its own JavaScript with its own memory, and you talk to it with messages.

~~~typescript
// main.ts
import { Worker } from "node:worker_threads";

function runSearch(depth: number): Promise<number> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./search-worker.js", import.meta.url), { workerData: depth });
    worker.on("message", resolve);
    worker.on("error", reject);
  });
}
console.log("positions:", await runSearch(5));
~~~

~~~typescript
// search-worker.ts (compiled to search-worker.js)
import { parentPort, workerData } from "node:worker_threads";

function countPositions(depth: number): number {
  return depth === 0 ? 1 : 20 * countPositions(depth - 1);   // pretend 20 moves each time
}
parentPort?.postMessage(countPositions(workerData as number));
~~~

### Things to know
- Messages are **copied** (the structured clone algorithm), so sending huge objects is not free. «ArrayBuffer»s can be transferred instead of copied.
- «SharedArrayBuffer» with «Atomics» lets threads share raw memory — powerful but tricky.
- «workerData» and message payloads are typed «any»: validate or cast them carefully, and share a TypeScript type for the message format.
- Creating a worker costs time and memory. For many small jobs use a pool of workers (the Piscina library is a popular choice).`,
        m: ['Using workers for I/O-bound work like HTTP requests — async/await already handles that.', 'Sending very large objects back and forth and losing the speed-up to copying.', 'Forgetting to handle the worker\'s «error» event, so failures vanish silently.'],
        s: 'Async code is concurrent but single-threaded; CPU-heavy work blocks the event loop. Worker threads run code in parallel and communicate by copying messages; share memory only with SharedArrayBuffer and Atomics.',
        p: { task: 'Move a slow function (for example, counting primes below 5 million) into a worker thread and show that a «setInterval» on the main thread keeps ticking while it runs.' },
        q: [
          { k: 'mc', q: 'Why move CPU-heavy work into a worker thread?', o: ['So it does not block the main thread\'s event loop', 'Because async functions cannot do maths', 'To make the types stricter', 'Workers use less memory'], a: 0, e: 'A busy main thread cannot handle timers, requests or UI events.' },
          { k: 'mc', q: 'How do workers usually exchange data?', o: ['By copying messages with postMessage', 'By sharing all variables automatically', 'Through global variables', 'Through the file system only'], a: 0, e: 'Messages are structured-cloned; only SharedArrayBuffer is shared.' },
          {
            k: 'out',
            code: R`setTimeout(() => console.log("timer"), 0);
let sum = 0;
for (let i = 0; i < 1_000_000; i++) sum += i;
console.log("sum ready");`,
            o: ['sum ready\ntimer', 'timer\nsum ready', 'sum ready', 'timer'],
            a: 0,
            e: 'The timer callback cannot run until the synchronous loop has finished.'
          },
          { k: 'fill', q: 'Import the class used to start a worker thread.', code: 'import { ___ } from "node:worker_threads";', a: ['Worker'], e: '«new Worker(file)» starts a thread.' },
          {
            k: 'bug',
            code: R`import { parentPort } from "node:worker_threads";
const result = 6 * 7;
parentPort.postMessage(result);`,
            a: 3,
            e: '«parentPort» is «MessagePort | null» (it is null on the main thread), so strict mode makes you handle null.',
            fix: 'parentPort?.postMessage(result);'
          }
        ]
      },
      {
        t: 'Memory, garbage collection and leaks',
        b: R`
You never free memory by hand in TypeScript. The JavaScript engine's **garbage collector** (GC) finds objects that nothing can reach any more and reclaims them. Your job is to avoid keeping things reachable by accident.

### Values and references
~~~typescript
const a = { square: "e4" };
const b = a;             // b points at the same object
b.square = "d4";
console.log(a.square);   // d4

let n = 5;
let m = n;               // numbers (and other primitives) are copied
m = 6;
console.log(n);          // 5
~~~
Objects, arrays, Maps and functions are shared by reference. Spreading («{ ...obj }») makes a **shallow** copy; «structuredClone(obj)» makes a deep one.

### Common leaks
- Caches and Maps that only ever grow.
- Event listeners and timers that are never removed.
- Closures that capture large objects and live forever.

~~~typescript
// ❌ Leak risk: this cache grows with every new position
const cache = new Map<string, number[]>();
function legalMoves(fen: string): number[] {
  let moves = cache.get(fen);
  if (!moves) {
    moves = [];   // imagine expensive work here
    cache.set(fen, moves);
  }
  return moves;
}

// ✅ WeakMap: an entry disappears once its key object is no longer used elsewhere
interface Position { fen: string }
const analysis = new WeakMap<Position, number>();
function evaluate(p: Position): number {
  const known = analysis.get(p);
  if (known !== undefined) return known;
  const score = p.fen.length % 7;   // stand-in for real work
  analysis.set(p, score);
  return score;
}
~~~
For caches keyed by strings, set a size limit and remove the oldest entries (an LRU cache).

### Measuring
«process.memoryUsage().heapUsed» shows current heap use. For real investigations, take **heap snapshots** in Chrome DevTools (via «node --inspect») and compare them. «--max-old-space-size» raises Node's heap limit, but it hides a leak rather than fixing it.`,
        m: ['Assuming a spread makes a deep copy — nested arrays and objects are still shared.', 'Adding event listeners on every call without ever removing them.', 'Raising the heap limit instead of finding the leak.'],
        s: 'Primitives are copied, objects are shared by reference. The GC frees unreachable objects, so leaks come from things that stay reachable: growing maps, forgotten listeners and timers. Use WeakMap, size limits and heap snapshots.',
        p: { task: 'Write a «subscribe(fn)» function that returns an «unsubscribe» function, and show with a counter that listeners are really removed.' },
        q: [
          {
            k: 'out',
            code: R`const original = { moves: ["e4"] };
const shallow = { ...original };
shallow.moves.push("e5");
console.log(original.moves.length);`,
            o: ['2', '1', '0', 'undefined'],
            a: 0,
            e: 'The spread copies the outer object only; both share the same «moves» array.'
          },
          { k: 'mc', q: 'When can the garbage collector reclaim an object?', o: ['When nothing reachable refers to it any more', 'As soon as a function returns', 'Only when you call «delete»', 'Every 60 seconds no matter what'], a: 0, e: 'Reachability decides; a reference from a global map keeps an object alive.' },
          { k: 'mc', q: 'What is the advantage of a WeakMap for caching data about objects?', o: ['Entries do not keep their key objects alive', 'It is faster to iterate', 'It can use strings as keys', 'It has a size property'], a: 0, e: 'Weakly held keys let the GC collect unused objects.' },
          { k: 'fill', q: 'Make a deep copy of the object.', code: R`const original = { moves: ["e4"] };
const deep = ___(original);`, a: ['structuredClone'], e: '«structuredClone» copies nested objects and arrays too.' },
          {
            k: 'bug',
            code: R`const listeners: (() => void)[] = [];
function subscribe(fn: () => void): () => void {
  listeners.push(fn);
  return () => listeners.push(fn);
}`,
            a: 4,
            e: 'The "unsubscribe" function adds the listener again instead of removing it, so the list keeps growing.',
            fix: '  return () => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); };'
          }
        ]
      },
      {
        t: 'Design patterns and architecture',
        b: R`
### Make illegal states unrepresentable
~~~typescript
type GameState =
  | { status: "waiting" }
  | { status: "playing"; turn: "w" | "b"; moves: string[] }
  | { status: "finished"; result: "1-0" | "0-1" | "1/2-1/2" };
~~~
A finished game cannot accidentally have a «turn», because the type will not allow it.

### Branded types
~~~typescript
type PlayerId = string & { readonly __brand: "PlayerId" };
type GameId = string & { readonly __brand: "GameId" };
function loadGame(id: GameId) { /* ... */ }
// loadGame(playerId);  // ❌ cannot mix them up
~~~

### Dependency injection with interfaces
~~~typescript
interface GameRepo { save(g: GameState): Promise<void> }
class GameService {
  constructor(private repo: GameRepo) {}
  async finish(result: "1-0" | "0-1" | "1/2-1/2") {
    await this.repo.save({ status: "finished", result });
  }
}
// In tests: new GameService({ save: async () => {} })
~~~

### Architecture
Share types between front-end and back-end (a «types» package or tRPC/OpenAPI generation), keep domain logic framework-free, and validate at the edges.`,
        m: ['Optional fields everywhere instead of discriminated unions.', 'Mixing up IDs of different entities because they are all plain strings.', 'Classes that create their own dependencies, making testing hard.'],
        s: 'Model states with discriminated unions, brand IDs, inject dependencies through interfaces, and share types across the stack.',
        q: [
          { k: 'mc', q: 'What does "make illegal states unrepresentable" mean?', o: ['Design types so invalid combinations cannot compile', 'Throw errors everywhere', 'Use any to avoid errors', 'Write more comments'], a: 0, e: 'Types prevent nonsense states.' },
          { k: 'mc', q: 'Branded types help you…', o: ['Avoid mixing values with the same base type', 'Run faster', 'Style the UI', 'Encrypt IDs'], a: 0, e: 'A PlayerId cannot be passed where a GameId is required.' },
          { k: 'mc', q: 'Injecting a GameRepo interface makes GameService…', o: ['Easy to test with a fake repo', 'Slower', 'Impossible to compile', 'Global'], a: 0, e: 'You can swap implementations.' },
          {
            k: 'out',
            code: R`type State =
  | { status: "playing"; turn: "w" | "b" }
  | { status: "finished"; result: string };
function show(s: State): string {
  return s.status === "playing" ? s.turn + " to move" : "result " + s.result;
}
console.log(show({ status: "playing", turn: "b" }), "|", show({ status: "finished", result: "1-0" }));`,
            o: ['b to move | result 1-0', 'w to move | result 1-0', 'b to move | 1-0', 'playing | finished'],
            a: 0,
            e: 'The status tag decides which branch runs and which fields exist.'
          },
          { k: 'fill', q: 'Declare that the class fulfils the interface.', code: R`interface Evaluator { score(fen: string): number }
class MaterialEvaluator ___ Evaluator {
  score(fen: string): number { return fen.length; }
}`, a: ['implements'], e: '«implements» makes TypeScript check the class against the interface.' },
          {
            k: 'bug',
            code: R`type GameState =
  | { status: "waiting" }
  | { status: "finished"; result: "1-0" | "0-1" | "1/2-1/2" };
const g: GameState = { status: "waiting", result: "1-0" };`,
            a: 4,
            e: 'A waiting game has no result; that combination is exactly what the union forbids.',
            fix: 'const g: GameState = { status: "finished", result: "1-0" };'
          }
        ],
        p: { task: 'Model a chess clock state as a discriminated union: "stopped", "running" (who, remaining ms) and "flagged" (who).' }
      },
      {
        t: 'Profiling and debugging tools in Node',
        b: R`
"Premature optimisation is the root of all evil" — guessing where code is slow is usually wrong. **Measure first**, then optimise the hot spot, then measure again.

### Quick timing
~~~typescript
import { performance } from "node:perf_hooks";

function countMoves(n: number): number {
  let total = 0;
  for (let i = 0; i < n; i++) total += i % 20;
  return total;
}

const t0 = performance.now();
countMoves(5_000_000);
console.log("took " + (performance.now() - t0).toFixed(1) + " ms");

console.time("second run");
countMoves(5_000_000);
console.timeEnd("second run");   // e.g. "second run: 3.2ms" (varies)
~~~

### A tiny typed benchmark helper
~~~typescript
function bench<T>(label: string, fn: () => T, runs = 5): T {
  let result!: T;
  const times: number[] = [];
  for (let i = 0; i < runs; i++) {
    const start = performance.now();
    result = fn();
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  console.log(label, "median", times[Math.floor(runs / 2)].toFixed(2), "ms");
  return result;
}
bench("sum", () => [...Array(100_000).keys()].reduce((a, b) => a + b, 0));
~~~
Take the median of several runs: the first run is often slower while the JIT compiler warms up.

### Real profilers
~~~bash
node --cpu-prof dist/app.js         # writes a .cpuprofile file; open it in Chrome DevTools
node --inspect dist/app.js          # then open chrome://inspect for Performance and Memory tabs
node --enable-source-maps --inspect-brk dist/app.js   # pause on the first line, with .ts positions
npx tsc --extendedDiagnostics       # how long the compiler spends on each phase
~~~
A CPU profile shows a **flame graph**: wide bars are functions that use the most time. In VS Code, a «launch.json» configuration lets you set breakpoints in «.ts» files and attach to Node directly.

### Slow compiles
If «tsc» itself is slow, «--extendedDiagnostics» and «--generateTrace <folder>» reveal which files and types are expensive. Deeply recursive conditional types are a frequent culprit.`,
        m: ['Optimising without measuring, and speeding up code that was never the bottleneck.', 'Timing a single run and being fooled by JIT warm-up or background noise.', 'Profiling compiled JavaScript without source maps and getting lost.'],
        s: 'Measure with performance.now and console.time, benchmark several runs and take the median, then use «--cpu-prof», «--inspect» and DevTools flame graphs to find real hot spots. Use «--extendedDiagnostics» for slow compiles.',
        p: { task: 'Use the «bench» helper to compare finding a value with «Array.includes» against «Set.has» on 100,000 items, then explain the difference using Big O.' },
        q: [
          { k: 'mc', q: 'Which Node.js flag writes a CPU profile file you can open in DevTools?', o: ['«--cpu-prof»', '«--trace»', '«--profile-cpu»', '«--perf»'], a: 0, e: '«node --cpu-prof» writes a .cpuprofile file when the process exits.' },
          { k: 'mc', q: 'Why run a benchmark several times and take the median?', o: ['To smooth out JIT warm-up and random noise', 'Because the first result is always zero', 'To use more memory', 'TypeScript requires it'], a: 0, e: 'Single timings are unreliable.' },
          {
            k: 'out',
            code: R`const timings = [12.5, 3.1, 4.8, 4.2, 30.0];
const sorted = [...timings].sort((a, b) => a - b);
console.log(sorted[Math.floor(sorted.length / 2)]);`,
            o: ['4.8', '4.2', '12.5', '10.92'],
            a: 0,
            e: 'Sorted: 3.1, 4.2, 4.8, 12.5, 30 — the middle value is 4.8.'
          },
          { k: 'fill', q: 'Start a named timer.', code: R`console.___("parse");
JSON.parse("[1,2,3]");
console.timeEnd("parse");`, a: ['time'], e: '«console.time» and «console.timeEnd» with the same label measure the code between them.' },
          {
            k: 'bug',
            code: R`console.time("search");
let nodes = 0;
for (let i = 0; i < 1000; i++) nodes += i;
console.timeEnd("serch");`,
            a: 4,
            e: 'The label does not match, so Node warns that no such label exists and no time is shown.',
            fix: 'console.timeEnd("search");'
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`const piece = { name: "knight", value: 3 };
type Key = keyof typeof piece;
const keys: Key[] = ["value", "name"];
console.log(keys.map(k => piece[k]).join("/"));`,
        o: ['3/knight', 'knight/3', 'value/name', '3,knight'],
        a: 0,
        e: 'The keys are looked up in the given order: value then name.'
      },
      { k: 'mc', q: 'What is «Parameters<(a: string, b: number) => void>»?', o: ['[a: string, b: number]', 'string | number', 'void', '(string | number)[]'], a: 0, e: 'Parameters extracts the parameter list as a tuple type.' },
      { k: 'fill', q: 'Complete the conditional type.', code: 'type NotEmpty<T> = T ___ null | undefined ? never : T;', a: ['extends'], e: 'Conditional types test with «extends».' },
      {
        k: 'bug',
        code: R`function firstKey<T extends object>(obj: T): keyof T {
  return Object.keys(obj)[0];
}`,
        a: 2,
        e: '«Object.keys» returns «string[]», and a string is not necessarily a key of T. An assertion is needed here.',
        fix: '  return Object.keys(obj)[0] as keyof T;'
      },
      {
        k: 'out',
        code: R`async function f() {
  console.log("f start");
  await null;
  console.log("f end");
}
f();
console.log("main");`,
        o: ['f start\nmain\nf end', 'f start\nf end\nmain', 'main\nf start\nf end', 'f start\nmain'],
        a: 0,
        e: 'Code before the first await runs immediately; the rest continues as a microtask after «main».'
      },
      { k: 'mc', q: 'When do Promise callbacks (microtasks) run?', o: ['After the current synchronous code, before the next timer task', 'Before any synchronous code', 'Only after all timers', 'On a separate thread'], a: 0, e: 'The microtask queue is emptied before the event loop takes the next task.' },
      { k: 'mc', q: 'What is «SharedArrayBuffer» used for?', o: ['Sharing raw memory between threads', 'Sending JSON over HTTP', 'Caching strings', 'Storing TypeScript types'], a: 0, e: 'Combined with Atomics it lets workers share memory safely.' },
      {
        k: 'out',
        code: R`const a = [1, 2, 3];
const b = a;
const c = [...a];
b.push(4);
console.log(a.length, c.length, a === b, a === c);`,
        o: ['4 3 true false', '4 4 true true', '3 3 true false', '4 3 false false'],
        a: 0,
        e: '«b» is the same array as «a»; «c» is a separate copy made before the push.'
      },
      {
        k: 'bug',
        code: R`async function fetchBoth(): Promise<[number, number]> {
  const [a, b] = Promise.all([Promise.resolve(1), Promise.resolve(2)]);
  return [a, b];
}`,
        a: 2,
        e: 'Promise.all returns a Promise, which cannot be destructured; await it first.',
        fix: '  const [a, b] = await Promise.all([Promise.resolve(1), Promise.resolve(2)]);'
      },
      { k: 'mc', q: 'What is the main benefit of injecting a dependency through an interface?', o: ['You can swap in a fake implementation for tests', 'The code runs faster', 'It removes the need for types', 'It makes classes global'], a: 0, e: 'The class depends on a contract, not a concrete implementation.' },
      { k: 'fill', q: 'Start Node so Chrome DevTools can attach to it.', code: 'node ___ dist/app.js', a: ['--inspect', '--inspect-brk'], e: '«--inspect» opens the debugging port; «--inspect-brk» also pauses on the first line.' },
      { k: 'mc', q: 'Code feels slow. What should you do first?', o: ['Measure it with a profiler to find the real hot spot', 'Rewrite it in another language', 'Add more types', 'Remove all comments'], a: 0, e: 'Optimise what measurements show, not what you guess.' },
      { k: 'mc', q: 'What does «satisfies» do?', o: ['Checks a value against a type without changing its inferred type', 'Casts the value', 'Validates at runtime', 'Exports the type'], a: 0, e: 'satisfies keeps precise inference.' },
      { k: 'mc', q: 'Which construct evaluates «T extends U ? X : Y»?', o: ['A conditional type', 'A mapped type', 'A generic constraint', 'A type guard'], a: 0, e: 'That is the conditional type syntax.' }
    ]
  });
})();
