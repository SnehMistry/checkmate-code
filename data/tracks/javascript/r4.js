/* JavaScript — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('javascript', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Performance in the browser',
        b: R`
Measure before you optimise: «performance.now()», «console.time()», and the **Performance** tab in DevTools.

~~~javascript
console.time("sum");
let s = 0;
for (let i = 0; i < 5_000_000; i++) s += i;
console.timeEnd("sum");
~~~

### Web performance essentials
- **Ship less JavaScript**: split code and lazy-load what is not needed yet with «import()». (This site loads Python only when you press Run!)
- **Avoid layout thrashing**: batch DOM reads, then DOM writes.
- **Debounce** handlers that fire rapidly (typing, scrolling):

~~~javascript
function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}
const search = debounce(q => console.log("searching", q), 200);
search("r"); search("ru"); search("rust"); // only "rust" is searched
~~~

- **Measure Core Web Vitals**: LCP (loading), INP (responsiveness), CLS (visual stability).
- Use **requestAnimationFrame** for animations, and CSS transforms instead of changing «top/left».
- **Memoise** expensive pure functions with a Map cache.`,
        m: ['Optimising code that is not the bottleneck.', 'Running heavy loops on the main thread, freezing the page — use a Web Worker.', 'Adding a huge library for one small feature.'],
        s: 'Measure with DevTools, ship less JS, lazy-load, debounce frequent events, use Workers for heavy work, and watch Core Web Vitals.',
        q: [
          { k: 'mc', q: 'What does debouncing do?', o: ['Runs a function only after events stop for a while', 'Runs it twice', 'Runs it in another thread', 'Caches its result forever'], a: 0, e: 'Debounce waits for a pause before running.' },
          { k: 'mc', q: 'Which tool keeps heavy calculations from freezing the UI?', o: ['A Web Worker', 'setTimeout(…, 0)', 'console.time', 'localStorage'], a: 0, e: 'Workers run code on a separate thread.' },
          { k: 'mc', q: 'Which Core Web Vital measures visual stability?', o: ['CLS', 'LCP', 'INP', 'TTFB'], a: 0, e: 'Cumulative Layout Shift.' }
        ],
        p: {
          task: 'Write a memoised Fibonacci with a Map and compare speed for fib(35).',
          code: R`const memo = new Map();
function fib(n) {
  if (n < 2) return n;
  if (memo.has(n)) return memo.get(n);
  const v = fib(n - 1) + fib(n - 2);
  memo.set(n, v);
  return v;
}
console.time("fib");
console.log(fib(90));
console.timeEnd("fib");`
        }
      },
      {
        t: 'The event loop and concurrency',
        b: R`
JavaScript has **one main thread** and an **event loop**. The loop takes the next task from a queue, runs it to completion, then repeats. Promise callbacks (**microtasks**) run before the next timer (**macrotask**).

~~~javascript
console.log("1 sync");
setTimeout(() => console.log("4 timer (macrotask)"), 0);
Promise.resolve().then(() => console.log("3 promise (microtask)"));
console.log("2 sync");
~~~

### Patterns for concurrency
~~~javascript
const sleep = (v, ms) => new Promise(r => setTimeout(() => r(v), ms));

// race: first to finish wins (useful for timeouts)
console.log(await Promise.race([sleep("engine", 300), sleep("timeout", 100)]));

// allSettled: wait for all, even if some fail
const res = await Promise.allSettled([sleep(1, 50), Promise.reject(new Error("x"))]);
console.log(res.map(r => r.status));
~~~

### Real parallelism
**Web Workers** (browser) and **worker_threads** (Node.js) run code on other threads, communicating through messages. Use «AbortController» to cancel fetches.`,
        m: ['Assuming «setTimeout(fn, 0)» runs immediately — it waits for the current task and all microtasks.', 'Blocking the event loop with long synchronous loops.', 'Unhandled promise rejections — always «await» in try/catch or add «.catch()».'],
        s: 'One thread + event loop. Microtasks (promises) run before macrotasks (timers). Use Promise.all/race/allSettled and Workers for real parallelism.',
        q: [
          {
            k: 'out',
            code: R`setTimeout(() => console.log("T"), 0);
Promise.resolve().then(() => console.log("P"));
console.log("S");`,
            o: ['S\nP\nT', 'T\nP\nS', 'S\nT\nP', 'P\nS\nT'],
            a: 0,
            e: 'Synchronous first, then microtasks (promises), then timers.'
          },
          { k: 'mc', q: 'Which method waits for every promise even if some reject?', o: ['Promise.allSettled', 'Promise.all', 'Promise.race', 'Promise.any'], a: 0, e: 'allSettled reports every outcome.' },
          { k: 'mc', q: 'What cancels an in-flight fetch?', o: ['AbortController', 'clearTimeout', 'Promise.cancel', 'break'], a: 0, e: 'Pass controller.signal to fetch and call controller.abort().' }
        ],
        p: {
          task: 'Build a «withTimeout(promise, ms)» helper using Promise.race.',
          code: R`const withTimeout = (p, ms) => Promise.race([
  p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))
]);
const slow = new Promise(r => setTimeout(() => r("done"), 500));
try { console.log(await withTimeout(slow, 100)); } catch (e) { console.log(e.message); }`
        }
      },
      {
        t: 'Design patterns and architecture',
        b: R`
### Observer (events)
~~~javascript
class Emitter {
  #handlers = {};
  on(evt, fn) { (this.#handlers[evt] ??= []).push(fn); }
  emit(evt, data) { (this.#handlers[evt] ?? []).forEach(fn => fn(data)); }
}
const game = new Emitter();
game.on("move", m => console.log("Board updated:", m));
game.on("move", m => console.log("Clock switched after", m));
game.emit("move", "e4");
~~~

### Module / factory
~~~javascript
function createClock(seconds) {
  let left = seconds;                       // private via closure
  return { tick: () => --left, remaining: () => left };
}
const c = createClock(60);
c.tick(); c.tick();
console.log(c.remaining()); // 58
~~~

### Architecture
- Keep **state** in one place and derive the UI from it (the idea behind React, Vue and Svelte).
- Separate **pure logic** (rules, calculations) from **side effects** (DOM, network, storage).
- On the server (Node.js), organise by feature: routes → services → data access.
- Validate data at the edges (user input, API responses).`,
        m: ['Spreading state across many global variables.', 'Mixing fetch calls into rendering code.', 'Forgetting to remove event listeners, causing memory leaks.'],
        s: 'Observer, factory and module patterns organise behaviour; keep state centralised, logic pure, and side effects at the edges.',
        q: [
          {
            k: 'out',
            code: R`function counter() { let n = 0; return { inc: () => ++n }; }
const a = counter(), b = counter();
a.inc(); a.inc(); b.inc();
console.log(a.inc(), b.inc());`,
            o: ['3 2', '4 4', '2 1', '3 3'],
            a: 0,
            e: 'Each factory call has its own private n.'
          },
          { k: 'mc', q: 'The observer pattern is best for…', o: ['Notifying many listeners about events', 'Sorting arrays', 'Parsing JSON', 'Encrypting data'], a: 0, e: 'Observers subscribe to events and get notified.' },
          { k: 'mc', q: 'Why keep calculations as pure functions?', o: ['They are easy to test and reason about', 'They run on the GPU', 'They use less memory always', 'They cannot have bugs'], a: 0, e: 'Same input, same output, no side effects.' }
        ],
        p: {
          task: 'Extend the Emitter with an «off(evt, fn)» method that removes a listener.',
          code: R`class Emitter {
  #h = {};
  on(e, fn) { (this.#h[e] ??= []).push(fn); }
  off(e, fn) { this.#h[e] = (this.#h[e] ?? []).filter(f => f !== fn); }
  emit(e, d) { (this.#h[e] ?? []).forEach(f => f(d)); }
}
const em = new Emitter();
const log = m => console.log("move", m);
em.on("move", log); em.emit("move", "e4");
em.off("move", log); em.emit("move", "e5");`
        }
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`const x = {};
(x.list ??= []).push(1);
(x.list ??= []).push(2);
console.log(x.list);`,
        o: ['[ 1, 2 ]', '[ 2 ]', '[ 1 ]', 'Error'],
        a: 0,
        e: '??= only assigns when list is null/undefined, so the same array is reused.'
      },
      { k: 'mc', q: 'Which runs first: a resolved promise\'s .then callback or a 0ms setTimeout?', o: ['The promise callback', 'The timeout', 'Random', 'They run together'], a: 0, e: 'Microtasks run before macrotasks.' }
    ]
  });
})();
