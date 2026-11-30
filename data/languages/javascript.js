/* JavaScript — full track. Code examples run in a Web Worker (no DOM), so DOM examples are marked norun. */
(function () {
  var R = String.raw;
  CC.registerTrack({
    id: 'javascript', name: 'JavaScript', lang: 'javascript',
    ranks: [
      /* ============ ♙ PAWN ============ */
      { title: 'First moves', lessons: [
        { t: 'What is code? Your first JavaScript',
          b: R`
A **program** is a list of instructions. JavaScript was created in 1995 to make web pages interactive, and today it runs in every browser and (with Node.js) on servers too.

«console.log()» prints a value to the **console** — a text panel developers use to see what their code is doing.

~~~javascript
console.log("Hello, World!");
console.log("Every grandmaster was once a pawn.");
// Two slashes start a comment. JavaScript ignores it.
console.log(2 + 3); // 5
/* Multi-line
   comments look like this */
~~~

Press **▶ Run**. In any browser you can also open the real console with F12 (or ⌥⌘J on a Mac) and type code there.

Statements usually end with a semicolon «;». JavaScript can often add them automatically, but writing them is clearer.`,
          m: ["Forgetting quotes around text: «console.log(Hello)» looks for a variable named Hello.", "Writing «Console.log» — JavaScript is case-sensitive.", "Missing the closing parenthesis or quote."],
          s: "Programs are instructions run in order. «console.log()» prints values; «//» and «/* */» are comments.",
          q: [
            { k: 'out', code: R`console.log("e4");
console.log(4 + 4);`, o: ['e4\n8', 'e4 8', '"e4"\n4 + 4', 'Error'], a: 0, e: 'Each console.log prints on its own line; 4 + 4 is evaluated to 8.' },
            { k: 'mc', q: 'Where does «console.log» output appear in a browser?', o: ['In the developer console', 'On the page as a heading', 'In a popup', 'In the address bar'], a: 0, e: 'console.log writes to the developer tools console, not the page.' },
            { k: 'fill', q: 'Complete the line to print «Check!».', code: R`console.___("Check!");`, a: ['log'], e: '«console.log» prints a value.' }
          ],
          p: { task: 'Print your name and your favourite piece on two lines.', code: R`console.log("Your name");
console.log("Bishop");` } },

        { t: 'Variables and types',
          b: R`
Variables are named boxes. Modern JavaScript uses «let» (can change) and «const» (cannot be reassigned). Avoid the old «var».

~~~javascript
const player = "Ada";     // string
let rating = 1450;        // number (JS has one number type for ints and decimals)
const isChampion = false; // boolean
let nextOpponent;         // undefined (no value yet)
const coach = null;       // null (intentionally empty)

rating = rating + 25;
console.log(player, rating);
console.log(typeof rating, typeof player, typeof isChampion);
~~~

### Naming
Use «camelCase»: «bestMove», «whiteRating». Names can contain letters, digits, «_» and «$», but cannot start with a digit.

### Type conversion
~~~javascript
console.log(Number("42") + 1);   // 43
console.log(String(42) + 1);     // "421"
console.log("5" * 2);            // 10  (JS converts automatically… sometimes)
console.log("5" + 2);            // "52" (+ with a string joins text!)
~~~`,
          m: ["Using «const» for a value you later reassign — that throws a TypeError.", "Forgetting that «\"5\" + 2» is «\"52\"», not 7.", "Using «var», which has confusing scope rules."],
          s: "Use «const» by default and «let» when the value changes. Main types: string, number, boolean, undefined, null (plus object, bigint, symbol).",
          q: [
            { k: 'out', code: R`let a = "3";
console.log(a + 1, a * 1 + 1);`, o: ['31 4', '4 4', '31 31', 'Error'], a: 0, e: '"3" + 1 joins to "31"; "3" * 1 converts to 3, plus 1 is 4.' },
            { k: 'mc', q: 'What does «typeof 3.5» return?', o: ['"number"', '"float"', '"decimal"', '"int"'], a: 0, e: 'JavaScript has a single number type.' },
            { k: 'bug', code: R`const moves = 10;
moves = moves + 1;
console.log(moves);`, a: 2, e: 'A const cannot be reassigned. Declare it with «let».', fix: 'let moves = 10;  (on line 1)' }
          ],
          p: { task: 'Store a piece name and its value, then print a sentence joining both.', code: R`const piece = "rook";
const value = 5;
console.log("A " + piece + " is worth " + value + " points");` } },

        { t: 'Operators and template literals',
          b: R`
~~~javascript
console.log(7 + 2, 7 - 2, 7 * 2, 7 / 2); // 9 5 14 3.5
console.log(7 % 2);                      // 1 (remainder)
console.log(2 ** 10);                    // 1024
console.log(Math.floor(7 / 2));          // 3
let score = 10;
score += 5;                              // same as score = score + 5
score++;                                 // add one
console.log(score);                      // 16
~~~

### Strings
~~~javascript
const piece = "queen";
console.log(piece.toUpperCase(), piece.length, piece[0]);
console.log(piece.includes("ee"), piece.slice(1, 3));
~~~

### Template literals
Backtick strings let you insert values with dollar-brace:
` + "\n~~~javascript\nconst name = \"Ada\";\nconst rating = 1500;\nconsole.log(`${name} is rated ${rating}. Next goal: ${rating + 100}`);\n~~~\n" + R`
Template literals can also span multiple lines — much nicer than joining strings with «+».`,
          m: ["Expecting «7 / 2» to be 3 — use «Math.floor» for whole numbers.", "Using normal quotes with dollar-brace placeholders: only backtick strings fill them in.", "Confusing «=» (assign), «==» (loose compare) and «===» (strict compare)."],
          s: "Arithmetic: + - * / % **. Shortcuts: += and ++. Strings have .length, .toUpperCase(), .slice(). Template literals use backticks.",
          q: [
            { k: 'out', code: R`let x = 5;
x += 3;
x++;
console.log(x % 4);`, o: ['1', '9', '0', '2'], a: 0, e: '5 + 3 = 8, ++ makes 9, 9 % 4 = 1.' },
            { k: 'out', code: R`console.log("knight".slice(0, 2).toUpperCase());`, o: ['KN', 'kn', 'NI', 'KNIGHT'], a: 0, e: 'slice(0, 2) gives "kn", then toUpperCase gives "KN".' },
            { k: 'mc', q: 'Which string fills in dollar-brace placeholders?', o: ['A backtick (template) string', 'A double-quoted string', 'A single-quoted string', 'All of them'], a: 0, e: 'Only template literals (backticks) interpolate.' }
          ],
          p: { task: 'A game lasted 95 minutes. Print it as hours and minutes using / and %.', code: R`const total = 95;
const hours = Math.floor(total / 60);
const minutes = total % 60;
console.log(hours + "h " + minutes + "m");` } }
      ], exam: [
        { k: 'mc', q: 'Which keyword should you use by default for variables that never get reassigned?', o: ['«const»', '«var»', '«let»', '«static»'], a: 0, e: 'const signals the binding will not change.' },
        { k: 'out', code: R`console.log(typeof null, typeof undefined);`, o: ['object undefined', 'null undefined', 'object object', 'undefined undefined'], a: 0, e: 'typeof null is "object" — a famous historical quirk.' }
      ]},

      /* ============ ♘ KNIGHT ============ */
      { title: 'Control the board', lessons: [
        { t: 'Conditions and equality',
          b: R`
~~~javascript
const rating = 1350;
if (rating >= 2000) {
  console.log("Expert");
} else if (rating >= 1200) {
  console.log("Club player");
} else {
  console.log("Beginner");
}
~~~

### Always use ===
«===» compares value *and* type. «==» converts types first, which causes surprises:

~~~javascript
console.log(0 == "", 0 === "");       // true false
console.log(null == undefined);       // true
console.log("1" === 1);               // false
~~~

### Logic, truthiness and shortcuts
«&&» (and), «||» (or), «!» (not). Values like «0», «""», «null», «undefined», «NaN» and «false» are **falsy**; everything else is truthy.

~~~javascript
const name = "";
console.log(name || "Anonymous");     // fallback for any falsy value
console.log(name ?? "Anonymous");     // ?? only falls back for null/undefined -> ""
const inCheck = true;
console.log(inCheck ? "Move the king!" : "Develop pieces");
~~~

### switch
~~~javascript
const piece = "N";
switch (piece) {
  case "N": console.log("Knight"); break;
  case "B": console.log("Bishop"); break;
  default: console.log("Other");
}
~~~`,
          m: ["Using «==» instead of «===».", "Forgetting «break» in a switch, so execution falls through to the next case.", "Using «||» for defaults when 0 or \"\" are valid values — use «??»."],
          s: "Use if / else if / else, prefer «===», know truthy/falsy values, and use «??» or the ternary «? :» for short decisions.",
          q: [
            { k: 'out', code: R`console.log(0 || "x", 0 ?? "x");`, o: ['x 0', 'x x', '0 0', '0 x'], a: 0, e: '0 is falsy so || picks "x"; ?? only replaces null/undefined, so it keeps 0.' },
            { k: 'mc', q: 'What is «"5" === 5»?', o: ['false', 'true', 'undefined', 'Error'], a: 0, e: 'Strict equality also compares types: string vs number.' },
            { k: 'bug', code: R`const p = "B";
switch (p) {
  case "B": console.log("Bishop");
  case "R": console.log("Rook"); break;
}`, a: 3, e: 'Without «break» after the Bishop case, it falls through and also prints Rook.', fix: '  case "B": console.log("Bishop"); break;' }
          ],
          p: { task: 'Given a material difference number, log "Winning", "Equal" or "Losing" using a ternary or if/else.', code: R`const material = -2;
const status = material > 0 ? "Winning" : material === 0 ? "Equal" : "Losing";
console.log(status);` } },

        { t: 'Loops',
          b: R`
~~~javascript
for (let i = 1; i <= 3; i++) {
  console.log("Move " + i);
}

const pieces = ["pawn", "knight", "bishop"];
for (const p of pieces) {         // for...of: values
  console.log(p);
}

const ratings = { ada: 2810, boris: 2765 };
for (const name in ratings) {     // for...in: object keys
  console.log(name, ratings[name]);
}

let clock = 3;
while (clock > 0) {
  console.log(clock + "…");
  clock--;
}
~~~

«break» exits a loop; «continue» skips to the next round.

### Array methods: loops without loops
~~~javascript
const scores = [3, 7, 1, 9];
scores.forEach((s, i) => console.log(i, s));
console.log(scores.map(s => s * 2));          // [6, 14, 2, 18]
console.log(scores.filter(s => s > 2));       // [3, 7, 9]
console.log(scores.reduce((a, b) => a + b, 0)); // 20
~~~`,
          m: ["Using «for...in» on arrays — it gives index strings, not values. Use «for...of».", "Infinite while loops that never change their condition.", "Off-by-one errors: «i <= arr.length» goes one past the end."],
          s: "Use classic for loops for counting, for...of for array values, for...in for object keys, and map/filter/reduce to transform arrays.",
          q: [
            { k: 'out', code: R`const out = [];
for (let i = 0; i < 5; i++) {
  if (i === 1) continue;
  if (i === 4) break;
  out.push(i);
}
console.log(out);`, o: ['[ 0, 2, 3 ]', '[ 0, 1, 2, 3 ]', '[ 0, 2, 3, 4 ]', '[ 2, 3 ]'], a: 0, e: '1 is skipped, the loop stops at 4, leaving 0, 2, 3.' },
            { k: 'out', code: R`console.log([1, 2, 3].map(n => n * n).filter(n => n > 1));`, o: ['[ 4, 9 ]', '[ 1, 4, 9 ]', '[ 2, 3 ]', '[ 9 ]'], a: 0, e: 'Squares are 1, 4, 9; keeping those > 1 leaves 4 and 9.' },
            { k: 'fill', q: 'Fill the blank to loop over the values of an array.', code: R`for (const move ___ moves) { console.log(move); }`, a: ['of'], e: 'for...of iterates values.' }
          ],
          p: { task: 'Print the squares a1…h1 using a loop over the string "abcdefgh".', code: R`for (const file of "abcdefgh") {
  console.log(file + "1");
}` } },

        { t: 'Functions and arrow functions',
          b: R`
~~~javascript
function pieceValue(piece) {
  const values = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9 };
  return values[piece] ?? 0;
}
console.log(pieceValue("rook"));   // 5

// Arrow functions: short syntax
const double = n => n * 2;
const add = (a, b = 10) => a + b;  // default parameter
console.log(double(4), add(5), add(5, 1));

// Rest parameters collect extras
const total = (...nums) => nums.reduce((a, b) => a + b, 0);
console.log(total(1, 2, 3));       // 6
~~~

### Functions are values
You can store functions in variables, pass them to other functions and return them — this is what makes «map» and «filter» work.

### Scope and closures
Variables declared with «let»/«const» live inside their «{ }» block. A function remembers the variables around it where it was created — a **closure**:

~~~javascript
function makeCounter() {
  let count = 0;
  return () => ++count;
}
const next = makeCounter();
console.log(next(), next(), next()); // 1 2 3
~~~`,
          m: ["Forgetting «return» — the function returns «undefined».", "Arrow functions with braces need an explicit return: «x => { x * 2 }» returns undefined.", "Calling a function expression before it is defined (only function declarations are hoisted)."],
          s: "Declare functions with «function» or arrows, use defaults and rest parameters, and remember closures capture their surrounding variables.",
          q: [
            { k: 'out', code: R`const f = x => { x * 2 };
console.log(f(3));`, o: ['undefined', '6', '3', 'Error'], a: 0, e: 'With braces, an arrow function needs an explicit «return».' },
            { k: 'out', code: R`function outer() {
  let n = 5;
  return () => n + 1;
}
console.log(outer()());`, o: ['6', '5', 'undefined', 'Error'], a: 0, e: 'The returned arrow closes over n = 5 and returns 6.' },
            { k: 'bug', code: R`function square(n) {
  n * n;
}
console.log(square(4));`, a: 2, e: 'The result is computed but not returned.', fix: '  return n * n;' }
          ],
          p: { task: 'Write «isLightSquare(file, rank)» (a=1) that returns true for light squares. a1 is dark.', code: R`const isLightSquare = (file, rank) => (file + rank) % 2 === 1;
console.log(isLightSquare(1, 1), isLightSquare(8, 1));` } }
      ], exam: [
        { k: 'out', code: R`console.log([5, 1, 4].reduce((acc, n) => acc + n, 10));`, o: ['20', '10', '514', '15'], a: 0, e: 'Starting at 10, add 5, 1, 4 = 20.' },
        { k: 'mc', q: 'Which value is truthy?', o: ['«"0"»', '«0»', '«""»', '«null»'], a: 0, e: 'A non-empty string — even "0" — is truthy.' }
      ]},

      /* ============ ♗ BISHOP ============ */
      { title: 'Long diagonals', lessons: [
        { t: 'Arrays, objects, Maps and Sets',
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
          m: ["Copying with «=» — both names point to the same object. Use spread «{...obj}» or «structuredClone» for a copy.", "Comparing objects or arrays with «===» — it compares identity, not contents.", "Reading a property of «undefined» (use optional chaining «obj?.prop»)."],
          s: "Arrays hold ordered lists, objects hold named properties, Map and Set handle keyed and unique data. Destructuring and spread make copying and unpacking easy.",
          q: [
            { k: 'out', code: R`const a = [1, 2];
const b = a;
b.push(3);
console.log(a.length);`, o: ['3', '2', 'undefined', 'Error'], a: 0, e: 'b and a refer to the same array.' },
            { k: 'out', code: R`console.log([1, 2] === [1, 2]);`, o: ['false', 'true', 'undefined', 'Error'], a: 0, e: 'Two separate arrays are different objects.' },
            { k: 'fill', q: 'Fill the blank to read «city» safely even if «player.address» is undefined.', code: R`const city = player.address___city;`, a: ['?.'], e: 'Optional chaining «?.» returns undefined instead of throwing.' }
          ],
          p: { task: 'Count how many times each opening move appears using a Map.', code: R`const moves = ["e4", "d4", "e4", "c4", "e4"];
const counts = new Map();
for (const m of moves) counts.set(m, (counts.get(m) ?? 0) + 1);
console.log(counts);` } },

        { t: 'Errors and debugging',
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
          m: ["Throwing strings instead of Error objects — you lose the stack trace.", "Empty catch blocks that hide problems.", "Forgetting that errors in async code need «await» inside try or a «.catch()»."],
          s: "Use «throw new Error()», handle with try / catch / finally, create custom error classes, and debug with breakpoints.",
          q: [
            { k: 'out', code: R`try {
  null.length;
} catch (e) {
  console.log(e.name);
}`, o: ['TypeError', 'ReferenceError', 'SyntaxError', 'null'], a: 0, e: 'Reading a property of null is a TypeError.' },
            { k: 'mc', q: 'When does a «finally» block run?', o: ['Always, after try/catch', 'Only on errors', 'Only without errors', 'Never in functions'], a: 0, e: 'finally always runs, error or not.' },
            { k: 'mc', q: 'Which statement pauses execution in DevTools?', o: ['«debugger;»', '«pause;»', '«stop();»', '«break;»'], a: 0, e: 'The debugger statement acts as a breakpoint when DevTools is open.' }
          ],
          p: { task: 'Write «safeDivide(a, b)» that throws a RangeError when b is 0, and call it inside try/catch.', code: R`function safeDivide(a, b) {
  if (b === 0) throw new RangeError("Cannot divide by zero");
  return a / b;
}
try { console.log(safeDivide(9, 3)); console.log(safeDivide(1, 0)); }
catch (e) { console.log(e.name + ": " + e.message); }` } },

        { t: 'Async JavaScript: promises and fetch',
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
          m: ["Forgetting «await», so you get a Promise instead of the value.", "Not checking «res.ok» — fetch does not throw on 404 or 500.", "Awaiting things one by one when they could run in parallel with Promise.all."],
          s: "Promises represent future values; async/await makes them readable; fetch loads data; Promise.all runs tasks in parallel.",
          q: [
            { k: 'out', code: R`console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");`, o: ['A\nC\nB', 'A\nB\nC', 'B\nA\nC', 'C\nA\nB'], a: 0, e: 'Timer callbacks run after the current code finishes, even with 0 ms.' },
            { k: 'mc', q: 'Does «fetch» throw an error for a 404 response?', o: ['No — check «res.ok»', 'Yes, always', 'Only in Node.js', 'Only for JSON'], a: 0, e: 'fetch only rejects on network failure; HTTP errors resolve normally.' },
            { k: 'bug', code: R`async function load() {
  const res = await fetch("/moves.json");
  const data = res.json();
  console.log(data.length);
}`, a: 3, e: 'res.json() returns a Promise — it must be awaited.', fix: '  const data = await res.json();' }
          ],
          p: { task: 'Simulate two engines thinking for different times and print both moves when both are done.', code: R`const think = (move, ms) => new Promise(r => setTimeout(() => r(move), ms));
const [w, b] = await Promise.all([think("e4", 300), think("c5", 150)]);
console.log("White:", w, "Black:", b);` } }
      ], exam: [
        { k: 'out', code: R`const { a, ...rest } = { a: 1, b: 2, c: 3 };
console.log(Object.keys(rest).length);`, o: ['2', '3', '1', '0'], a: 0, e: 'rest collects b and c.' },
        { k: 'mc', q: 'What does an «async» function always return?', o: ['A Promise', 'undefined', 'A callback', 'A string'], a: 0, e: 'async functions wrap their return value in a Promise.' }
      ]},

      /* ============ ♖ ROOK ============ */
      { title: 'Open files', lessons: [
        { t: 'Classes, prototypes and this',
          b: R`
~~~javascript
class Piece {
  #captured = false;                 // private field
  constructor(name, value) {
    this.name = name;
    this.value = value;
  }
  describe() { return this.name + " (" + this.value + ")"; }
  capture() { this.#captured = true; }
  get isCaptured() { return this.#captured; }
  static fromLetter(l) { return new Piece({ N: "Knight", B: "Bishop" }[l], 3); }
}

class Queen extends Piece {
  constructor() { super("Queen", 9); }
  describe() { return "♛ " + super.describe(); }
}

const q = new Queen();
q.capture();
console.log(q.describe(), q.isCaptured, Piece.fromLetter("N").describe());
~~~

Under the hood, classes use **prototypes**: objects inherit from other objects.

### The «this» trap
«this» depends on *how* a function is called. Arrow functions do not have their own «this»; they use the surrounding one:

~~~javascript
const board = {
  name: "Board",
  regular() { return this.name; },
  later() { return [1].map(() => this.name); } // arrow keeps 'this'
};
console.log(board.regular(), board.later());
~~~

### Functional style
JavaScript is multi-paradigm: you can also build programs from small pure functions and immutable data, which often makes testing easier.`,
          m: ["Forgetting «new» when creating an instance.", "Losing «this» when passing a method as a callback (use an arrow or «.bind(this)»).", "Calling «super» after using «this» in a subclass constructor — super must come first."],
          s: "Classes support constructors, methods, getters, static members, private «#fields» and inheritance via «extends»/«super». Arrow functions keep the outer «this».",
          q: [
            { k: 'out', code: R`class A { hi() { return "A"; } }
class B extends A { hi() { return "B" + super.hi(); } }
console.log(new B().hi());`, o: ['BA', 'B', 'AB', 'A'], a: 0, e: 'B.hi adds "B" before the parent result.' },
            { k: 'mc', q: 'What marks a private class field?', o: ['«#name»', '«_name»', '«private name»', '«$name»'], a: 0, e: '«#» fields are truly private in JavaScript classes.' },
            { k: 'fill', q: 'Fill in the keyword to call the parent constructor.', code: R`class Rook extends Piece {
  constructor() { ___("Rook", 5); }
}`, a: ['super'], e: 'super(...) runs the parent constructor.' }
          ],
          p: { task: 'Create a «Player» class with a name, a rating (default 800) and a «win()» method that adds 10.', code: R`class Player {
  constructor(name, rating = 800) { this.name = name; this.rating = rating; }
  win() { this.rating += 10; return this; }
}
console.log(new Player("Ada").win().win().rating);` } },

        { t: 'Modules, npm and testing',
          b: R`
**ES modules** split code into files that «export» and «import» values:

~~~javascript norun
// board.js
export const SIZE = 8;
export function emptyBoard() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
}
export default class Game {}

// main.js
import Game, { SIZE, emptyBoard } from "./board.js";
~~~

In a browser use «<script type="module" src="main.js">». In Node.js, set «"type": "module"» in «package.json».

### npm
«npm» installs packages from the world's largest code registry:
~~~bash
npm init -y
npm install chess.js
npm install --save-dev vitest
npx vitest
~~~

### Testing
Test runners such as **Vitest**, **Jest** or Node's built-in «node:test» run your test files:

~~~javascript norun
import { test } from "node:test";
import assert from "node:assert/strict";
import { pieceValue } from "./pieces.js";

test("rook is worth 5", () => {
  assert.equal(pieceValue("rook"), 5);
});
~~~

The idea is simple — here it is without a framework:
~~~javascript
const pieceValue = p => ({ pawn: 1, rook: 5 })[p] ?? 0;
console.assert(pieceValue("rook") === 5, "rook should be 5");
console.assert(pieceValue("dragon") === 0, "unknown should be 0");
console.log("tests finished");
~~~`,
          m: ["Mixing CommonJS «require» and ES «import» in the same file.", "Committing the «node_modules» folder — add it to .gitignore.", "Forgetting the «.js» extension in browser module imports."],
          s: "Use export/import for modules, npm for packages, and a test runner (Vitest, Jest or node:test) with assertions.",
          q: [
            { k: 'mc', q: 'How do you import a default export named Game?', o: ['«import Game from "./game.js"»', '«import { default } from "./game.js"»', '«require Game»', '«include "./game.js"»'], a: 0, e: 'Default exports are imported without braces.' },
            { k: 'mc', q: 'Which folder should be in .gitignore for npm projects?', o: ['node_modules', 'src', 'tests', 'public'], a: 0, e: 'node_modules can be reinstalled from package.json.' },
            { k: 'fill', q: 'Make a function available to other modules.', code: R`___ function castle() {}`, a: ['export'], e: 'The export keyword exposes it.' }
          ],
          p: { task: 'Write «isValidSquare(s)» and three console.assert tests.', code: R`const isValidSquare = s => /^[a-h][1-8]$/.test(s);
console.assert(isValidSquare("e4"));
console.assert(!isValidSquare("z9"));
console.assert(!isValidSquare("e10"));
console.log("all assertions ran");` } },

        { t: 'Algorithms and Big-O',
          b: R`
Big-O describes how work grows with input size: O(1) constant, O(log n), O(n), O(n log n), O(n²).

### Binary search (O(log n))
~~~javascript
function binarySearch(arr, target) {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}
console.log(binarySearch([800, 1200, 1500, 1800, 2100], 1800)); // 3
~~~

### Sorting gotcha
«Array.prototype.sort()» compares items as *strings* unless you give a compare function:

~~~javascript
console.log([10, 9, 1].sort());                 // [1, 10, 9] !
console.log([10, 9, 1].sort((a, b) => a - b));  // [1, 9, 10]
const players = [{ n: "Ada", r: 2810 }, { n: "Boris", r: 2765 }];
console.log(players.toSorted((a, b) => a.r - b.r).map(p => p.n));
~~~

### Use the right structure
Checking «array.includes(x)» is O(n); «set.has(x)» is O(1) on average. Replacing nested loops with a Set or Map is the most common optimisation.`,
          m: ["Calling «.sort()» on numbers without a compare function.", "Forgetting that «.sort()» mutates the array (use «toSorted» for a copy).", "Nested loops over large arrays when a Map would do."],
          s: "Know your Big-O, use binary search on sorted data, always pass a compare function to sort numbers, and prefer Set/Map lookups.",
          q: [
            { k: 'out', code: R`console.log([3, 20, 100].sort());`, o: ['[ 100, 20, 3 ]', '[ 3, 20, 100 ]', '[ 100, 3, 20 ]', '[ 20, 3, 100 ]'], a: 0, e: 'As strings, "100" < "20" < "3".' },
            { k: 'mc', q: 'Average Big-O of «set.has(x)»?', o: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], a: 0, e: 'Sets are hash-based.' },
            { k: 'mc', q: 'Binary search on 1,000,000 sorted items needs at most about…', o: ['20 comparisons', '1,000 comparisons', '500,000 comparisons', '1,000,000 comparisons'], a: 0, e: 'log₂(1,000,000) ≈ 20.' }
          ],
          p: { task: 'Return true if any two numbers sum to the target in O(n) using a Set.', code: R`function hasPair(nums, target) {
  const seen = new Set();
  for (const n of nums) {
    if (seen.has(target - n)) return true;
    seen.add(n);
  }
  return false;
}
console.log(hasPair([3, 9, 4, 7], 11), hasPair([1, 2], 9));` } }
      ], exam: [
        { k: 'out', code: R`const o = { n: "x", f() { return () => this.n; } };
console.log(o.f()());`, o: ['x', 'undefined', 'Error', 'f'], a: 0, e: 'The arrow uses the «this» of f, which is o.' },
        { k: 'mc', q: 'What does «toSorted()» do differently from «sort()»?', o: ['Returns a new sorted array without changing the original', 'Sorts in reverse', 'Sorts only numbers', 'Nothing'], a: 0, e: 'toSorted is non-mutating.' }
      ]},

      /* ============ ♕ QUEEN ============ */
      { title: 'Command the centre', lessons: [
        { t: 'Performance in the browser',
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
          m: ["Optimising code that is not the bottleneck.", "Running heavy loops on the main thread, freezing the page — use a Web Worker.", "Adding a huge library for one small feature."],
          s: "Measure with DevTools, ship less JS, lazy-load, debounce frequent events, use Workers for heavy work, and watch Core Web Vitals.",
          q: [
            { k: 'mc', q: 'What does debouncing do?', o: ['Runs a function only after events stop for a while', 'Runs it twice', 'Runs it in another thread', 'Caches its result forever'], a: 0, e: 'Debounce waits for a pause before running.' },
            { k: 'mc', q: 'Which tool keeps heavy calculations from freezing the UI?', o: ['A Web Worker', 'setTimeout(…, 0)', 'console.time', 'localStorage'], a: 0, e: 'Workers run code on a separate thread.' },
            { k: 'mc', q: 'Which Core Web Vital measures visual stability?', o: ['CLS', 'LCP', 'INP', 'TTFB'], a: 0, e: 'Cumulative Layout Shift.' }
          ],
          p: { task: 'Write a memoised Fibonacci with a Map and compare speed for fib(35).', code: R`const memo = new Map();
function fib(n) {
  if (n < 2) return n;
  if (memo.has(n)) return memo.get(n);
  const v = fib(n - 1) + fib(n - 2);
  memo.set(n, v);
  return v;
}
console.time("fib");
console.log(fib(90));
console.timeEnd("fib");` } },

        { t: 'The event loop and concurrency',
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
          m: ["Assuming «setTimeout(fn, 0)» runs immediately — it waits for the current task and all microtasks.", "Blocking the event loop with long synchronous loops.", "Unhandled promise rejections — always «await» in try/catch or add «.catch()»."],
          s: "One thread + event loop. Microtasks (promises) run before macrotasks (timers). Use Promise.all/race/allSettled and Workers for real parallelism.",
          q: [
            { k: 'out', code: R`setTimeout(() => console.log("T"), 0);
Promise.resolve().then(() => console.log("P"));
console.log("S");`, o: ['S\nP\nT', 'T\nP\nS', 'S\nT\nP', 'P\nS\nT'], a: 0, e: 'Synchronous first, then microtasks (promises), then timers.' },
            { k: 'mc', q: 'Which method waits for every promise even if some reject?', o: ['Promise.allSettled', 'Promise.all', 'Promise.race', 'Promise.any'], a: 0, e: 'allSettled reports every outcome.' },
            { k: 'mc', q: 'What cancels an in-flight fetch?', o: ['AbortController', 'clearTimeout', 'Promise.cancel', 'break'], a: 0, e: 'Pass controller.signal to fetch and call controller.abort().' }
          ],
          p: { task: 'Build a «withTimeout(promise, ms)» helper using Promise.race.', code: R`const withTimeout = (p, ms) => Promise.race([
  p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))
]);
const slow = new Promise(r => setTimeout(() => r("done"), 500));
try { console.log(await withTimeout(slow, 100)); } catch (e) { console.log(e.message); }` } },

        { t: 'Design patterns and architecture',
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
          m: ["Spreading state across many global variables.", "Mixing fetch calls into rendering code.", "Forgetting to remove event listeners, causing memory leaks."],
          s: "Observer, factory and module patterns organise behaviour; keep state centralised, logic pure, and side effects at the edges.",
          q: [
            { k: 'out', code: R`function counter() { let n = 0; return { inc: () => ++n }; }
const a = counter(), b = counter();
a.inc(); a.inc(); b.inc();
console.log(a.inc(), b.inc());`, o: ['3 2', '4 4', '2 1', '3 3'], a: 0, e: 'Each factory call has its own private n.' },
            { k: 'mc', q: 'The observer pattern is best for…', o: ['Notifying many listeners about events', 'Sorting arrays', 'Parsing JSON', 'Encrypting data'], a: 0, e: 'Observers subscribe to events and get notified.' },
            { k: 'mc', q: 'Why keep calculations as pure functions?', o: ['They are easy to test and reason about', 'They run on the GPU', 'They use less memory always', 'They cannot have bugs'], a: 0, e: 'Same input, same output, no side effects.' }
          ],
          p: { task: 'Extend the Emitter with an «off(evt, fn)» method that removes a listener.', code: R`class Emitter {
  #h = {};
  on(e, fn) { (this.#h[e] ??= []).push(fn); }
  off(e, fn) { this.#h[e] = (this.#h[e] ?? []).filter(f => f !== fn); }
  emit(e, d) { (this.#h[e] ?? []).forEach(f => f(d)); }
}
const em = new Emitter();
const log = m => console.log("move", m);
em.on("move", log); em.emit("move", "e4");
em.off("move", log); em.emit("move", "e5");` } }
      ], exam: [
        { k: 'out', code: R`const x = {};
(x.list ??= []).push(1);
(x.list ??= []).push(2);
console.log(x.list);`, o: ['[ 1, 2 ]', '[ 2 ]', '[ 1 ]', 'Error'], a: 0, e: '??= only assigns when list is null/undefined, so the same array is reused.' },
        { k: 'mc', q: 'Which runs first: a resolved promise\'s .then callback or a 0ms setTimeout?', o: ['The promise callback', 'The timeout', 'Random', 'They run together'], a: 0, e: 'Microtasks run before macrotasks.' }
      ]},

      /* ============ ♔ KING ============ */
      { title: 'Rule the board', lessons: [
        { t: 'Tooling and best practices',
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
          m: ["Using «innerHTML» with user-provided text (XSS risk).", "Ignoring linter warnings.", "Installing dozens of tiny dependencies for trivial tasks."],
          s: "Lint, format and type-check automatically; write small functions; escape user input; keep dependencies lean and audited.",
          q: [
            { k: 'mc', q: 'Which is safest for displaying user-typed text?', o: ['«el.textContent = text»', '«el.innerHTML = text»', '«document.write(text)»', '«eval(text)»'], a: 0, e: 'textContent never parses HTML, preventing XSS.' },
            { k: 'mc', q: 'What does Prettier do?', o: ['Formats code consistently', 'Finds logic bugs', 'Minifies images', 'Runs tests'], a: 0, e: 'Prettier is an opinionated formatter.' },
            { k: 'mc', q: 'Which file locks exact dependency versions in npm?', o: ['package-lock.json', 'README.md', '.gitignore', 'index.js'], a: 0, e: 'The lockfile makes installs reproducible.' }
          ],
          p: { task: 'Write an «escapeHTML(str)» function that replaces & < > " and \' with HTML entities.', code: R`const escapeHTML = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
console.log(escapeHTML('<img src=x onerror="alert(1)">'));` } },

        { t: 'Code review and shipping',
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
          m: ["Pull requests with thousands of lines.", "Skipping tests because 'it works on my machine'.", "Deploying without checking the production build locally."],
          s: "Small PRs, automated CI, thoughtful reviews and simple free hosting let you ship confidently.",
          q: [
            { k: 'mc', q: 'What is the main purpose of CI?', o: ['Automatically test and build every change', 'Write code for you', 'Host your website', 'Speed up the browser'], a: 0, e: 'CI catches problems before merging.' },
            { k: 'mc', q: 'Which command installs exactly what the lockfile says (good for CI)?', o: ['«npm ci»', '«npm update»', '«npm audit»', '«npm start»'], a: 0, e: 'npm ci does a clean, reproducible install.' },
            { k: 'mc', q: 'Which is a good review comment?', o: ['"This uses innerHTML with user input — could we use textContent to avoid XSS?"', '"Ugh."', '"Rewrite all of it."', '"Fine" without reading'], a: 0, e: 'Specific, explained and constructive.' }
          ],
          p: { task: 'Plan a chess-clock project: list its features, the first three tests, and where you will deploy it.' } },

        { t: 'Interview preparation',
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
          m: ["Memorising answers without understanding them.", "Not testing your solution with edge cases (empty array, nested arrays).", "Going silent while thinking."],
          s: "Know closures, this, the event loop, equality, prototypes and async; practise common utilities; communicate your approach.",
          q: [
            { k: 'out', code: R`for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);`, o: ['3\n3\n3', '0\n1\n2', '2\n2\n2', 'undefined'], a: 0, e: 'var is function-scoped: all callbacks share one i, which is 3 when they run. «let» would give 0 1 2.' },
            { k: 'mc', q: 'What is the "temporal dead zone"?', o: ['The time before a let/const is initialised when accessing it throws', 'A garbage-collection pause', 'Time spent waiting for fetch', 'A CSS animation phase'], a: 0, e: 'Accessing let/const before its declaration line throws a ReferenceError.' },
            { k: 'out', code: R`console.log([1, [2, [3]]].flat());`, o: ['[ 1, 2, [ 3 ] ]', '[ 1, 2, 3 ]', '[ 1, [ 2, [ 3 ] ] ]', 'Error'], a: 0, e: 'flat() defaults to depth 1.' }
          ],
          p: { task: 'Implement «groupBy(arr, fn)» returning an object of arrays (e.g. group players by country).', code: R`const groupBy = (arr, fn) => arr.reduce((acc, x) => ((acc[fn(x)] ??= []).push(x), acc), {});
console.log(groupBy([{ n: "Ada", c: "NO" }, { n: "Bo", c: "US" }, { n: "Cy", c: "NO" }], p => p.c));` } }
      ], exam: [
        { k: 'mc', q: 'Which tool finds likely bugs and bad patterns in JS?', o: ['ESLint', 'Prettier', 'npm', 'Vite'], a: 0, e: 'ESLint is a linter.' },
        { k: 'out', code: R`let x = 1;
{ let x = 2; }
console.log(x);`, o: ['1', '2', 'undefined', 'Error'], a: 0, e: 'The inner let creates a separate block-scoped variable.' }
      ]}
    ]
  });
})();
