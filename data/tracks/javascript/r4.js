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
          { k: 'mc', q: 'Which Core Web Vital measures visual stability?', o: ['CLS', 'LCP', 'INP', 'TTFB'], a: 0, e: 'Cumulative Layout Shift.' },
          { k: 'fill', q: 'Fill in the method that returns a high-resolution timestamp in milliseconds.', code: R`const t0 = performance.___();
work();
console.log(performance.now() - t0, "ms");`, a: ['now'], e: '«performance.now()» is more precise than Date.now() and never jumps backwards.' },
          {
            k: 'bug',
            code: R`function debounce(fn, ms) {
  let t;
  return (...args) => { t = setTimeout(() => fn(...args), ms); };
}`,
            a: 3,
            e: 'Without clearing the previous timer, every call still runs, just later. Debouncing must cancel the pending call first.',
            fix: '  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };'
          }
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
        t: 'Memory and garbage collection',
        b: R`
You never free memory by hand in JavaScript. The engine's **garbage collector** (GC) does it: from time to time it finds objects that nothing can reach any more and frees them.

### Values and references
Primitives (numbers, strings, booleans) are copied. Objects and arrays live in a memory area called the **heap**, and variables hold a **reference** (an arrow) to them.

~~~javascript
let a = { n: 1 };
let b = a;            // both arrows point to the same object
b.n = 2;
a = { n: 3 };         // a now points to a brand-new object
console.log(a.n, b.n); // 3 2

let game = { moves: new Array(1000).fill("e4") };
const archive = [game];
game = null;           // still reachable through archive, so it stays
console.log(archive[0].moves.length); // 1000
archive.length = 0;    // now unreachable: the GC may free it
~~~

Modern engines (V8 in Chrome and Node.js) use **mark-and-sweep**: start from the roots (globals, the current call stack), mark everything reachable, and sweep away the rest. Young objects are collected often and cheaply, because most objects die young.

### Weak references
A «WeakMap» holds its keys **weakly**: if the key object is not used anywhere else, the entry disappears with it. Perfect for attaching extra data to objects you do not own.

~~~javascript
const views = new WeakMap();
let board = { id: 1 };
views.set(board, 3);
console.log(views.get(board), views.has(board)); // 3 true
board = null;   // the entry can now be collected automatically
try {
  views.set("id", 1);  // keys must be objects
} catch (e) {
  console.log(e.name); // TypeError
}
~~~

«WeakSet» and «WeakRef» work on the same idea. WeakMaps cannot be looped over, because entries may vanish at any time.

### Classic memory leaks
A **leak** is memory that stays reachable even though you no longer need it:

~~~javascript norun
const cache = new Map();                       // 1. a cache that only ever grows
function getPosition(id) {
  if (!cache.has(id)) cache.set(id, loadHugePosition(id));
  return cache.get(id);
}
const timer = setInterval(updateClock, 1000);   // 2. a timer that is never cleared
window.addEventListener("resize", onResize);    // 3. a listener never removed
// fix: limit the cache size, clearInterval(timer), removeEventListener(...)
~~~

Find leaks in Chrome DevTools: **Memory** panel, take a heap snapshot, use the app, take another and compare. In Node.js, «process.memoryUsage().heapUsed» shows how much heap is in use.`,
        m: ['Thinking «obj = null» deletes the object: it only removes one reference.', 'Caches that grow forever. Add a size limit or use a WeakMap.', 'Timers and event listeners that are never cleared, keeping big objects alive.'],
        s: 'The garbage collector frees objects that are no longer reachable. Variables hold references to objects. Leaks come from forgotten references: growing caches, timers and listeners. WeakMap and WeakSet hold keys without keeping them alive.',
        q: [
          { k: 'out', code: R`let x = { hp: 10 };
const y = x;
x = null;
console.log(y.hp);`, o: ['10', 'null', 'undefined', 'Error'], a: 0, e: 'Setting x to null removes one reference; y still points to the object.' },
          { k: 'mc', q: 'When can the garbage collector free an object?', o: ['When nothing reachable refers to it any more', 'As soon as a function returns', 'When you call delete on a variable', 'Only when the page reloads'], a: 0, e: 'Reachability decides: unreachable objects can be collected.' },
          { k: 'fill', q: 'Fill in the collection whose object keys do not stop them being garbage collected.', code: 'const extraData = new ___();', a: ['WeakMap'], e: 'A WeakMap holds its keys weakly.' },
          { k: 'mc', q: 'Which is a typical memory leak?', o: ['A setInterval that is never cleared and keeps big data alive', 'A local variable inside a function', 'A const number', 'A for loop with 1,000 rounds'], a: 0, e: 'The interval callback (and everything it references) stays reachable forever.' },
          {
            k: 'bug',
            code: R`const timer = setInterval(updateClock, 1000);
stopButton.addEventListener("click", () => {
  clearInterval(stopButton);
});`,
            a: 3,
            e: 'clearInterval needs the id returned by setInterval, not the button. The clock keeps running and its memory is never released.',
            fix: '  clearInterval(timer);'
          }
        ],
        p: {
          task: 'Write a small cache that keeps at most 3 entries, removing the oldest when full (a Map remembers insertion order).',
          code: R`function makeCache(limit) {
  const map = new Map();
  return {
    set(k, v) {
      map.delete(k);
      map.set(k, v);
      if (map.size > limit) map.delete(map.keys().next().value);
    },
    keys: () => [...map.keys()].join(",")
  };
}
const c = makeCache(3);
["a", "b", "c", "d"].forEach((k, i) => c.set(k, i));
console.log(c.keys());`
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
          { k: 'mc', q: 'What cancels an in-flight fetch?', o: ['AbortController', 'clearTimeout', 'Promise.cancel', 'break'], a: 0, e: 'Pass controller.signal to fetch and call controller.abort().' },
          { k: 'fill', q: 'Fill in the Promise method that settles as soon as the first promise settles.', code: 'const winner = await Promise.___([engineA(), engineB()]);', a: ['race'], e: '«Promise.race» follows whichever promise settles first.' },
          {
            k: 'bug',
            code: R`async function loadAll(ids) {
  const results = [];
  ids.forEach(async id => results.push(await load(id)));
  return results;
}`,
            a: 3,
            e: 'forEach does not wait for async callbacks, so the function returns an empty array before anything loads.',
            fix: '  for (const id of ids) results.push(await load(id));'
          }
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
        t: 'Workers and parallel JavaScript',
        b: R`
The event loop gives you **concurrency** (many tasks taking turns), but only one thread runs your code. For heavy CPU work such as a chess engine searching millions of positions, you want **parallelism**: code really running at the same time on another CPU core.

### Web Workers (browsers)
A worker runs a separate script on its own thread. It has no access to the page (no «document»), and it talks to the page only by **messages**.

~~~javascript norun
// main.js (the page)
const engine = new Worker("engine.js", { type: "module" });
engine.postMessage({ fen: "startpos", depth: 4 });
engine.onmessage = (e) => console.log("Best move:", e.data.best);

// engine.js (the worker)
onmessage = (e) => {
  const best = search(e.data.fen, e.data.depth); // slow, but the page stays smooth
  postMessage({ best });
};
~~~

This site runs your code in a Web Worker too: that is why an infinite loop can be stopped without freezing the page.

### Messages are copied
«postMessage» copies data with the **structured clone** algorithm, the same one «structuredClone» uses. Functions cannot be cloned:

~~~javascript
const position = { fen: "startpos", history: new Map([[1, "e4"]]) };
const copy = structuredClone(position);   // what the worker would receive
copy.history.set(2, "e5");
console.log(position.history.size, copy.history.size); // 1 2
try {
  structuredClone({ evaluate() {} });
} catch (e) {
  console.log(e.name);                    // DataCloneError
}
~~~

Large binary data (an «ArrayBuffer») can be **transferred** instead of copied: «worker.postMessage(buf, [buf])». Ownership moves to the worker and the sender can no longer use it.

### Node.js: worker_threads
~~~javascript norun
// count.mjs
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

if (isMainThread) {
  const w = new Worker(new URL(import.meta.url), { workerData: 30_000_000 });
  w.on("message", (sum) => console.log("Sum:", sum));
} else {
  let sum = 0;
  for (let i = 0; i < workerData; i++) sum += i;
  parentPort.postMessage(sum);
}
~~~

### Shared memory
«SharedArrayBuffer» lets threads share the same bytes, and «Atomics» makes updates safe. It is powerful but tricky (and browsers require special security headers for it), so prefer plain messages unless you measure a real need.`,
        m: ['Using a worker for small tasks: starting one and copying data costs more than it saves.', 'Trying to touch «document» or «window» inside a worker.', 'Sending objects with functions or class methods through postMessage and expecting them to survive.'],
        s: 'Workers give real parallelism: Web Workers in browsers and worker_threads in Node.js. They share nothing by default and communicate with postMessage, which copies data with structured clone (or transfers buffers).',
        q: [
          { k: 'mc', q: 'What can a Web Worker NOT do?', o: ['Change the page\'s DOM directly', 'Run a long loop', 'Send messages', 'Use Math and JSON'], a: 0, e: 'Workers have no document; they ask the page to update it by sending a message.' },
          { k: 'out', code: R`const a = { list: [1, 2] };
const b = structuredClone(a);
b.list.push(3);
console.log(a.list.length, b.list.length);`, o: ['2 3', '3 3', '2 2', '3 2'], a: 0, e: 'structuredClone makes a deep copy, so the original list is untouched.' },
          { k: 'fill', q: 'Fill in the method the page uses to send data to a worker.', code: 'engine.___({ fen: "startpos" });', a: ['postMessage'], e: 'Pages and workers talk with postMessage and the message event.' },
          { k: 'mc', q: 'Which Node.js module provides threads?', o: ['«node:worker_threads»', '«node:cluster_threads»', '«node:parallel»', '«node:fs»'], a: 0, e: 'worker_threads runs JavaScript on other threads inside one process.' },
          {
            k: 'bug',
            code: R`// main.js
const worker = new Worker("engine.js");
worker.onmessage = e => console.log("best:", e.data);
worker.postMessage({ fen: "startpos" });
// engine.js
onmessage = e => { const best = search(e.data.fen); return best; };`,
            a: 6,
            e: 'Returning a value from onmessage sends nothing. The worker must post the result back.',
            fix: 'onmessage = e => { const best = search(e.data.fen); postMessage(best); };'
          }
        ],
        p: {
          task: 'Plan a worker for a "count legal moves" feature: write the message format both ways, and use structuredClone to check your message data can be sent.',
          code: R`const request = { type: "count", fen: "startpos", depth: 2 };
const reply = { type: "result", nodes: 400, ms: 3 };
console.log(structuredClone(request).type, structuredClone(reply).nodes);`
        }
      },
      {
        t: 'Iterators and generators',
        b: R`
«for...of» and spread «...» work on any **iterable**: an object with a «Symbol.iterator» method that returns an **iterator**. An iterator has a «next()» method that returns «{ value, done }».

### Generators
A **generator function** («function*») makes iterators easy. «yield» hands out a value and pauses the function until the next value is asked for.

~~~javascript
function* firstMoves() {
  yield "e4";
  yield "d4";
  yield "c4";
}
const it = firstMoves();
console.log(it.next().value, it.next().value); // e4 d4
console.log([...firstMoves()].length);        // 3

function* squares() {
  for (const f of "abcdefgh") {
    for (let r = 1; r <= 8; r++) yield f + r;
  }
}
console.log([...squares()].length);            // 64
~~~

### Lazy and infinite
A generator only does work when asked, so it can even describe an endless sequence:

~~~javascript
function* naturals() {
  let n = 1;
  while (true) yield n++;
}
function* take(iterable, k) {
  for (const x of iterable) {
    if (k-- <= 0) return;
    yield x;
  }
}
console.log([...take(naturals(), 5)]); // [ 1, 2, 3, 4, 5 ]
~~~

### Making your own classes iterable
~~~javascript
class MoveList {
  #moves = [];
  add(m) { this.#moves.push(m); return this; }
  *[Symbol.iterator]() { yield* this.#moves; }   // yield* hands over to another iterable
}
const list = new MoveList().add("e4").add("e5").add("Nf3");
for (const m of list) console.log(m);
console.log([...list].join(" "));                 // e4 e5 Nf3
~~~

### Async generators
«async function*» can «await» between values, and «for await...of» consumes them. They suit streams of data such as pages of results from an API.

~~~javascript
async function* ticks(n) {
  for (let i = 1; i <= n; i++) {
    await new Promise(r => setTimeout(r, 50));
    yield i;
  }
}
for await (const t of ticks(3)) console.log("tick", t);
~~~`,
        m: ['Forgetting the «*» in «function*», so «yield» is a syntax error.', 'Spreading an infinite generator («[...naturals()]»), which never finishes.', 'Expecting to restart a used iterator: once done, call the generator again for a fresh one.'],
        s: 'Iterables have «Symbol.iterator»; iterators have «next()». Generators («function*» with «yield») create lazy, even infinite, sequences. Use «yield*» to delegate and «for await» with async generators.',
        q: [
          { k: 'out', code: R`function* g() {
  yield 1;
  yield 2;
}
const it = g();
it.next();
console.log(it.next().value, it.next().done);`, o: ['2 true', '1 false', '2 false', 'undefined true'], a: 0, e: 'The second next() gives 2; the third finds no more yields, so done is true.' },
          { k: 'mc', q: 'What does «yield» do inside a generator?', o: ['Gives a value out and pauses until the next request', 'Ends the generator forever', 'Throws an error', 'Waits for a promise'], a: 0, e: 'The generator resumes right after the yield when next() is called again.' },
          { k: 'fill', q: 'Fill in the symbol that turns this into a generator function.', code: R`function___ countdown(n) {
  while (n > 0) yield n--;
}`, a: ['*'], e: 'Generator functions are written «function*».' },
          { k: 'out', code: R`function* evens() { for (let n = 0; ; n += 2) yield n; }
const out = [];
for (const e of evens()) {
  if (e > 6) break;
  out.push(e);
}
console.log(out.join(" "));`, o: ['0 2 4 6', '2 4 6', '0 2 4 6 8', 'It never ends'], a: 0, e: 'The infinite generator is safe because break stops asking for values after 6.' },
          {
            k: 'bug',
            code: R`class Squad {
  #members = ["Ada", "Bo"];
  [Symbol.iterator]() { yield* this.#members; }
}
console.log([...new Squad()]);`,
            a: 3,
            e: 'yield is only allowed in a generator. The method needs a «*» in front.',
            fix: '  *[Symbol.iterator]() { yield* this.#members; }'
          }
        ],
        p: {
          task: 'Write a generator «fileSquares(file)» that yields the 8 squares of a file, and a generator «diagonal()» that yields a1, b2, … h8.',
          code: R`function* fileSquares(file) {
  for (let r = 1; r <= 8; r++) yield file + r;
}
function* diagonal() {
  const files = "abcdefgh";
  for (let i = 0; i < 8; i++) yield files[i] + (i + 1);
}
console.log([...fileSquares("e")].join(" "));
console.log([...diagonal()].join(" "));`
        }
      },
      {
        t: 'Proxies, Reflect and symbols',
        b: R`
**Metaprogramming** means code that changes how other code behaves. JavaScript has three main tools for it.

### Symbols
A «Symbol» is a unique value, often used as a property key that cannot clash with other keys. Symbol keys are skipped by «Object.keys» and «JSON.stringify».

~~~javascript
const id = Symbol("id");
const piece = { name: "rook", [id]: 42 };
console.log(piece[id], Object.keys(piece).length);   // 42 1
console.log(JSON.stringify(piece));                  // {"name":"rook"}
console.log(Symbol("x") === Symbol("x"));            // false: every symbol is unique
console.log(Symbol.for("app") === Symbol.for("app")); // true: a shared registry

const clock = {
  seconds: 95,
  [Symbol.toPrimitive](hint) {                       // a "well-known" symbol
    if (hint === "number") return this.seconds;
    return Math.floor(this.seconds / 60) + ":" + String(this.seconds % 60).padStart(2, "0");
  }
};
console.log(+clock, String(clock));                  // 95 1:35
~~~

«Symbol.iterator» (from the last lesson) is another well-known symbol: the language looks it up to decide how «for...of» works.

### Proxy and Reflect
A «Proxy» wraps an object and lets you intercept operations with **traps** such as «get», «set», «has» and «deleteProperty». «Reflect» has a matching method for each trap that performs the normal behaviour.

~~~javascript
const board = new Proxy({}, {
  get(target, square) {
    return Reflect.get(target, square) ?? "empty";
  },
  set(target, square, piece) {
    if (!/^[a-h][1-8]$/.test(square)) throw new RangeError("bad square " + square);
    return Reflect.set(target, square, piece);
  }
});
board.e1 = "K";
console.log(board.e1, board.e4);   // K empty
try {
  board.z9 = "Q";
} catch (e) {
  console.log(e.message);          // bad square z9
}
~~~

Real uses: validation, default values, logging access, and **reactivity**: Vue 3 wraps your state in proxies so it knows when to redraw the page.

Proxies are slower than plain objects, so keep them out of hot loops.`,
        m: ['Forgetting that a «set» trap must return true, or strict-mode code throws a TypeError.', 'Using «target.key» instead of «target[key]» inside a trap.', 'Expecting symbol-keyed properties to appear in JSON or Object.keys.'],
        s: 'Symbols are unique keys; well-known symbols such as «Symbol.iterator» and «Symbol.toPrimitive» hook into the language. A Proxy intercepts operations with traps, and Reflect performs the default behaviour.',
        q: [
          { k: 'out', code: R`const s = Symbol("secret");
const o = { a: 1, [s]: 2 };
console.log(JSON.stringify(o), o[s]);`, o: ['{"a":1} 2', '{"a":1,"secret":2} 2', '{"a":1} undefined', '{} 2'], a: 0, e: 'Symbol keys are ignored by JSON.stringify but can still be read directly.' },
          { k: 'mc', q: 'Which Proxy trap runs when you read a property?', o: ['«get»', '«set»', '«has»', '«apply»'], a: 0, e: 'get intercepts property reads; set intercepts writes; has intercepts the «in» operator.' },
          { k: 'fill', q: 'Fill in the Reflect method that performs a normal property assignment.', code: R`set(target, key, value) {
  console.log("writing", key);
  return Reflect.___(target, key, value);
}`, a: ['set'], e: 'Reflect.set does the default assignment and returns true on success.' },
          { k: 'mc', q: 'What is «Symbol("a") === Symbol("a")»?', o: ['false', 'true', 'undefined', 'It throws'], a: 0, e: 'Each call to Symbol() creates a new unique value; the text is only a description.' },
          {
            k: 'bug',
            code: R`const safe = new Proxy({ e1: "K" }, {
  get(target, key) {
    return key in target ? target.key : "empty";
  }
});
console.log(safe.e1); // expected K`,
            a: 3,
            e: '«target.key» reads a property literally named "key". Use brackets to read the property whose name is in key.',
            fix: '    return key in target ? target[key] : "empty";'
          }
        ],
        p: {
          task: 'Create a Proxy that logs every property read of a player object and counts how many reads happened.',
          code: R`let reads = 0;
const player = new Proxy({ name: "Ada", rating: 1850 }, {
  get(target, key, receiver) {
    reads++;
    return Reflect.get(target, key, receiver);
  }
});
console.log(player.name, player.rating, player.name);
console.log("reads:", reads);`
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
          { k: 'mc', q: 'Why keep calculations as pure functions?', o: ['They are easy to test and reason about', 'They run on the GPU', 'They use less memory always', 'They cannot have bugs'], a: 0, e: 'Same input, same output, no side effects.' },
          { k: 'fill', q: 'Fill in the operator that creates the handler list only if it does not exist yet.', code: '(this.handlers[evt] ___ []).push(fn);', a: ['??='], e: '«??=» assigns only when the left side is null or undefined.' },
          {
            k: 'bug',
            code: R`class Emitter {
  #h = {};
  on(evt, fn) { (this.#h[evt] ??= []).push(fn); }
  emit(evt, data) { (this.#h[evt] ?? []).forEach(fn => fn()); }
}`,
            a: 4,
            e: 'The listeners are called without the event data, so they all receive undefined.',
            fix: '  emit(evt, data) { (this.#h[evt] ?? []).forEach(fn => fn(data)); }'
          }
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
      },
      {
        t: 'Profiling and real debugging tools',
        b: R`
At this level, debugging means using the professional tools: profilers, the inspector, source maps and production error reports.

### Measuring inside your code
The User Timing API puts your own labels into DevTools' Performance timeline:

~~~javascript
performance.mark("search-start");
let total = 0;
for (let i = 0; i < 1e6; i++) total += Math.sqrt(i);
performance.mark("search-end");
const m = performance.measure("search", "search-start", "search-end");
console.log(m.name, m.duration >= 0);   // search true
~~~

A small helper times any function, async or not:

~~~javascript
async function timed(label, fn) {
  const t0 = performance.now();
  const result = await fn();
  console.log(label, "took", (performance.now() - t0).toFixed(1), "ms");
  return result;
}
const sorted = await timed("sort 100k", () =>
  Array.from({ length: 100_000 }, (_, i) => (i * 7919) % 100_000).sort((a, b) => a - b));
console.log(sorted[0], sorted.at(-1));  // 0 99999
~~~

### Browser DevTools
- **Performance** panel: record, then read the **flame chart**. Wide bars are functions that took long; red corners mark **long tasks** (over 50 ms) that make the page feel stuck.
- **Memory** panel: heap snapshots and allocation timelines find leaks.
- **Lighthouse**: an automatic report on loading speed, accessibility and best practices.
- **Sources**: breakpoints, «logpoints» (log without editing code), and "pause on exceptions".

### Node.js tools
~~~bash
node --inspect server.js        # attach Chrome DevTools or VS Code
node --inspect-brk server.js    # same, but pause on the first line
node --cpu-prof app.js          # write a .cpuprofile you can open in DevTools
node --heap-prof app.js         # write a heap allocation profile
~~~

### Source maps
Shipped code is usually bundled and minified, so error lines point into unreadable files. A **source map** («.map» file) links them back to your original source, and DevTools uses it automatically.

### Errors in production
You cannot attach a debugger to every user's browser, so capture errors and send them somewhere you can see them (services like Sentry do this):

~~~javascript norun
window.addEventListener("error", (e) => report(e.error));
window.addEventListener("unhandledrejection", (e) => report(e.reason));
// Node.js
process.on("unhandledRejection", (reason) => { report(reason); process.exitCode = 1; });
~~~`,
        m: ['Guessing at performance problems instead of recording a profile.', 'Profiling a development build: production builds behave differently.', 'Shipping without source maps (or making them public when the source should stay private).'],
        s: 'Mark and measure with the User Timing API, read flame charts in the Performance panel, find leaks with heap snapshots, use «node --inspect» and «--cpu-prof» for Node.js, rely on source maps, and report production errors.',
        q: [
          { k: 'mc', q: 'In a flame chart, what does a very wide bar mean?', o: ['That function (and what it called) took a long time', 'The function was called many times per second', 'The function threw an error', 'The function used a lot of memory'], a: 0, e: 'The horizontal axis is time, so width shows duration.' },
          { k: 'out', code: R`const m = performance.measure("load");
console.log(m.name, typeof m.duration);`, o: ['load number', 'load undefined', 'undefined number', 'load string'], a: 0, e: 'measure returns an entry with the name you gave and a numeric duration in milliseconds.' },
          { k: 'fill', q: 'Fill in the flag that starts Node.js with the debugger inspector enabled.', code: 'node --___ server.js', a: ['inspect', 'inspect-brk'], e: '«--inspect» opens a debugging port that Chrome DevTools or VS Code can attach to.' },
          { k: 'mc', q: 'What is a source map for?', o: ['Mapping minified code back to the original source lines', 'Listing every file on the server', 'Making code run faster', 'Compressing images'], a: 0, e: 'Source maps let error stacks and debuggers show your real code.' },
          {
            k: 'bug',
            code: R`const t0 = performance.now();
loadGames();   // async: returns a promise
const ms = performance.now() - t0;
console.log("load took", ms, "ms");`,
            a: 2,
            e: 'Without await, the timer stops immediately, measuring only how long it took to start the work.',
            fix: 'await loadGames();'
          }
        ],
        p: {
          task: 'Compare two ways of checking whether moves were already seen (array includes vs Set has) using performance marks and measures.',
          code: R`const moves = Array.from({ length: 5000 }, (_, i) => "m" + i);
const set = new Set(moves);
performance.mark("a");
let hits = 0;
for (const m of moves) if (moves.includes(m)) hits++;
performance.mark("b");
for (const m of moves) if (set.has(m)) hits++;
performance.mark("c");
console.log("array:", performance.measure("array", "a", "b").duration.toFixed(1), "ms");
console.log("set:", performance.measure("set", "b", "c").duration.toFixed(1), "ms", hits);`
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
      { k: 'mc', q: 'Which runs first: a resolved promise\'s .then callback or a 0ms setTimeout?', o: ['The promise callback', 'The timeout', 'Random', 'They run together'], a: 0, e: 'Microtasks run before macrotasks.' },
      { k: 'out', code: R`const memo = new Map();
let calls = 0;
function slowSquare(n) {
  if (memo.has(n)) return memo.get(n);
  calls++;
  memo.set(n, n * n);
  return n * n;
}
slowSquare(4); slowSquare(4); slowSquare(5);
console.log(calls);`, o: ['2', '3', '1', '0'], a: 0, e: 'The second call with 4 is answered from the cache, so only 4 and 5 are computed.' },
      { k: 'mc', q: 'Which Core Web Vital measures how quickly the page responds to clicks and key presses?', o: ['INP', 'CLS', 'LCP', 'FPS'], a: 0, e: 'Interaction to Next Paint measures responsiveness.' },
      { k: 'out', code: R`let a = [1, 2];
let b = a;
a = [...a, 3];
console.log(a.length, b.length);`, o: ['3 2', '3 3', '2 2', '2 3'], a: 0, e: 'Spreading creates a new array for a; b still refers to the old one.' },
      { k: 'fill', q: 'Fill in the collection that can store extra data for DOM nodes without keeping removed nodes alive.', code: 'const tooltips = new ___();', a: ['WeakMap'], e: 'WeakMap keys do not prevent garbage collection.' },
      { k: 'out', code: R`console.log("A");
queueMicrotask(() => console.log("B"));
setTimeout(() => console.log("C"), 0);
await null;
console.log("D");`, o: ['A\nB\nD\nC', 'A\nD\nB\nC', 'A\nB\nC\nD', 'A\nC\nB\nD'], a: 0, e: 'B is queued as a microtask first; «await null» resumes as a later microtask, so D prints next; the timer C waits for all microtasks.' },
      { k: 'mc', q: 'Why move a chess engine search into a Web Worker?', o: ['So the long computation does not freeze the page', 'Because workers can edit the DOM faster', 'To share variables with the page', 'Because workers do not need messages'], a: 0, e: 'Workers run on another thread, keeping the main thread free for the UI.' },
      { k: 'out', code: R`function* ids() { let i = 0; while (true) yield ++i; }
const gen = ids();
gen.next(); gen.next();
console.log(gen.next().value);`, o: ['3', '1', '2', 'undefined'], a: 0, e: 'Each next() resumes the generator; the third call yields 3.' },
      { k: 'fill', q: 'Fill in the well-known symbol that makes an object work with for...of.', code: 'class Board { *[Symbol.___]() { yield* this.squares; } }', a: ['iterator'], e: '«Symbol.iterator» is the method for...of looks for.' },
      {
        k: 'bug',
        code: R`const logged = new Proxy({}, {
  set(target, key, value) {
    console.log("set", key);
    target[key] = value;
  }
});`,
        a: 4,
        e: 'A set trap must return true to report success; returning undefined makes assignments throw a TypeError in strict-mode code (including modules).',
        fix: '    return Reflect.set(target, key, value);'
      },
      { k: 'mc', q: 'Which pattern lets one object notify many listeners when something happens?', o: ['Observer', 'Singleton', 'Factory', 'Adapter'], a: 0, e: 'Listeners subscribe and the subject emits events to all of them.' },
      {
        k: 'bug',
        code: R`async function fetchBoth() {
  const white = await loadPlayer("w");
  const black = await loadPlayer("b");
  return Promise.all[white, black];
}`,
        a: 4,
        e: '«Promise.all[...]» reads a property instead of calling the function, so it returns undefined.',
        fix: '  return Promise.all([white, black]);'
      },
      { k: 'mc', q: 'Which Node.js flag writes a CPU profile you can open in DevTools?', o: ['«--cpu-prof»', '«--watch»', '«--test»', '«--version»'], a: 0, e: '--cpu-prof saves a .cpuprofile file when the process exits.' }
    ]
  });
})();
