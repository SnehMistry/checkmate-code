/* JavaScript — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('javascript', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Arrays, objects, Maps and Sets',
        b: R`
~~~javascript
const moves = ["e4", "e5"];
moves.push("Nf3");                 // add to end
console.log(moves.at(-1), moves.length, moves.indexOf("e5"));

const player = { name: "Ada", rating: 2810, titles: ["GM"] };
player.country = "NO";             // add a property
console.log(player.name, player["rating"]);

// Destructuring and spread
const { name, rating } = player;
const [first, ...rest] = moves;
const copy = { ...player, rating: 2820 };   // shallow copy with a change
console.log(name, rating, first, rest, copy.rating, player.rating);

// Map: any key type, keeps insertion order
const elo = new Map([["ada", 2810]]);
elo.set("boris", 2765);
console.log(elo.get("boris"), elo.has("chen"), elo.size);

// Set: unique values
const captured = new Set(["pawn", "pawn", "rook"]);
console.log([...captured]);
~~~

### JSON
«JSON.stringify(obj)» turns data into text; «JSON.parse(text)» turns it back. Great for saving or sending data.`,
        m: ['Copying with «=» — both names point to the same object. Use spread «{...obj}» or «structuredClone» for a copy.', 'Comparing objects or arrays with «===» — it compares identity, not contents.', 'Reading a property of «undefined» (use optional chaining «obj?.prop»).'],
        s: 'Arrays hold ordered lists, objects hold named properties, Map and Set handle keyed and unique data. Destructuring and spread make copying and unpacking easy.',
        q: [
          {
            k: 'out',
            code: R`const a = [1, 2];
const b = a;
b.push(3);
console.log(a.length);`,
            o: ['3', '2', 'undefined', 'Error'],
            a: 0,
            e: 'b and a refer to the same array.'
          },
          { k: 'out', code: 'console.log([1, 2] === [1, 2]);', o: ['false', 'true', 'undefined', 'Error'], a: 0, e: 'Two separate arrays are different objects.' },
          { k: 'fill', q: 'Fill the blank to read «city» safely even if «player.address» is undefined.', code: 'const city = player.address___city;', a: ['?.'], e: 'Optional chaining «?.» returns undefined instead of throwing.' }
        ],
        p: {
          task: 'Count how many times each opening move appears using a Map.',
          code: R`const moves = ["e4", "d4", "e4", "c4", "e4"];
const counts = new Map();
for (const m of moves) counts.set(m, (counts.get(m) ?? 0) + 1);
console.log(counts);`
        }
      },
      {
        t: 'Errors and debugging',
        b: R`
~~~javascript
function parseRating(text) {
  const n = Number(text);
  if (Number.isNaN(n)) {
    throw new Error("Not a number: " + text);
  }
  return n;
}

try {
  console.log(parseRating("1500"));
  console.log(parseRating("abc"));
} catch (err) {
  console.log("Caught:", err.message);
} finally {
  console.log("done");
}
~~~

### Error types
«TypeError» (wrong type, e.g. calling undefined), «ReferenceError» (unknown variable), «SyntaxError», «RangeError». You can create your own:

~~~javascript
class IllegalMoveError extends Error {
  constructor(move) {
    super("Illegal move: " + move);
    this.name = "IllegalMoveError";
  }
}
try { throw new IllegalMoveError("Ke9"); }
catch (e) { console.log(e.name, "-", e.message, e instanceof IllegalMoveError); }
~~~

### Debugging
Use «console.log», «console.table» and the browser debugger: add the «debugger;» statement or click a line number in DevTools to set a breakpoint, then step through.`,
        m: ['Throwing strings instead of Error objects — you lose the stack trace.', 'Empty catch blocks that hide problems.', 'Forgetting that errors in async code need «await» inside try or a «.catch()».'],
        s: 'Use «throw new Error()», handle with try / catch / finally, create custom error classes, and debug with breakpoints.',
        q: [
          {
            k: 'out',
            code: R`try {
  null.length;
} catch (e) {
  console.log(e.name);
}`,
            o: ['TypeError', 'ReferenceError', 'SyntaxError', 'null'],
            a: 0,
            e: 'Reading a property of null is a TypeError.'
          },
          { k: 'mc', q: 'When does a «finally» block run?', o: ['Always, after try/catch', 'Only on errors', 'Only without errors', 'Never in functions'], a: 0, e: 'finally always runs, error or not.' },
          { k: 'mc', q: 'Which statement pauses execution in DevTools?', o: ['«debugger;»', '«pause;»', '«stop();»', '«break;»'], a: 0, e: 'The debugger statement acts as a breakpoint when DevTools is open.' }
        ],
        p: {
          task: 'Write «safeDivide(a, b)» that throws a RangeError when b is 0, and call it inside try/catch.',
          code: R`function safeDivide(a, b) {
  if (b === 0) throw new RangeError("Cannot divide by zero");
  return a / b;
}
try { console.log(safeDivide(9, 3)); console.log(safeDivide(1, 0)); }
catch (e) { console.log(e.name + ": " + e.message); }`
        }
      },
      {
        t: 'Async JavaScript: promises and fetch',
        b: R`
JavaScript runs one thing at a time, but it never sits idle waiting. Slow work (network, timers) happens in the background, and a **Promise** represents its future result.

~~~javascript
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function play() {
  console.log("Thinking…");
  await wait(300);          // pause this function, not the whole program
  console.log("e4!");
}
play();
console.log("Clock is running"); // prints before "e4!"
~~~

### fetch: getting data from the internet
~~~javascript norun
async function loadPlayer(id) {
  try {
    const res = await fetch("https://api.example.com/players/" + id);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    console.log(data.name);
  } catch (err) {
    console.log("Could not load:", err.message);
  }
}
~~~

### Doing things in parallel
~~~javascript
const slow = (v, ms) => new Promise(r => setTimeout(() => r(v), ms));
const results = await Promise.all([slow("a", 200), slow("b", 100)]);
console.log(results); // [ "a", "b" ] after ~200ms total
~~~

### Storing data in the browser
«localStorage.setItem("key", JSON.stringify(data))» saves text that survives reloads. (This very site saves your progress that way!)`,
        m: ['Forgetting «await», so you get a Promise instead of the value.', 'Not checking «res.ok» — fetch does not throw on 404 or 500.', 'Awaiting things one by one when they could run in parallel with Promise.all.'],
        s: 'Promises represent future values; async/await makes them readable; fetch loads data; Promise.all runs tasks in parallel.',
        q: [
          {
            k: 'out',
            code: R`console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");`,
            o: ['A\nC\nB', 'A\nB\nC', 'B\nA\nC', 'C\nA\nB'],
            a: 0,
            e: 'Timer callbacks run after the current code finishes, even with 0 ms.'
          },
          { k: 'mc', q: 'Does «fetch» throw an error for a 404 response?', o: ['No — check «res.ok»', 'Yes, always', 'Only in Node.js', 'Only for JSON'], a: 0, e: 'fetch only rejects on network failure; HTTP errors resolve normally.' },
          {
            k: 'bug',
            code: R`async function load() {
  const res = await fetch("/moves.json");
  const data = res.json();
  console.log(data.length);
}`,
            a: 3,
            e: 'res.json() returns a Promise — it must be awaited.',
            fix: '  const data = await res.json();'
          }
        ],
        p: {
          task: 'Simulate two engines thinking for different times and print both moves when both are done.',
          code: R`const think = (move, ms) => new Promise(r => setTimeout(() => r(move), ms));
const [w, b] = await Promise.all([think("e4", 300), think("c5", 150)]);
console.log("White:", w, "Black:", b);`
        }
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`const { a, ...rest } = { a: 1, b: 2, c: 3 };
console.log(Object.keys(rest).length);`,
        o: ['2', '3', '1', '0'],
        a: 0,
        e: 'rest collects b and c.'
      },
      { k: 'mc', q: 'What does an «async» function always return?', o: ['A Promise', 'undefined', 'A callback', 'A string'], a: 0, e: 'async functions wrap their return value in a Promise.' }
    ]
  });
})();
