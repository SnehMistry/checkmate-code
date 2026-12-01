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

### Shallow and deep copies
Spread only copies the top level. Nested arrays and objects are still shared. «structuredClone» makes a full (deep) copy:

~~~javascript
const original = { name: "Ada", ratings: [2800] };
const shallow = { ...original };
const deep = structuredClone(original);
shallow.ratings.push(2810);   // also changes original.ratings!
deep.ratings.push(9999);      // completely separate
console.log(original.ratings, deep.ratings); // [ 2800, 2810 ] [ 2800, 9999 ]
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
          { k: 'fill', q: 'Fill the blank to read «city» safely even if «player.address» is undefined.', code: 'const city = player.address___city;', a: ['?.'], e: 'Optional chaining «?.» returns undefined instead of throwing.' },
          { k: 'mc', q: 'When is a Map a better choice than a plain object?', o: ['When keys are not strings or you add and remove keys often', 'When you need JSON output directly', 'When you have exactly one key', 'Never: they are identical'], a: 0, e: 'Maps accept any key type, keep insertion order, have «.size» and are built for frequent changes.' },
          {
            k: 'bug',
            code: R`const seen = new Set();
seen.add("e4");
seen.add("e4");
console.log(seen.length); // expected 1`,
            a: 4,
            e: 'Sets have no «length» property (it is undefined). Use «size».',
            fix: 'console.log(seen.size);'
          }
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
        t: 'Strings and regular expressions',
        b: R`
A **regular expression** (regex) is a small pattern language for searching text. It is written between slashes: «/pattern/flags».

Useful pieces:
- «[a-h]» any one character from a to h; «\d» a digit; «\s» a space; «.» any character.
- «+» one or more, «*» zero or more, «?» optional, «{4}» exactly four.
- «^» start of the text and «$» end of the text.
- Flags: «g» (global: all matches), «i» (ignore case).

~~~javascript
const square = /^[a-h][1-8]$/;
console.log(square.test("e4"), square.test("i9"));  // true false

const pgn = "1. e4 e5 2. Nf3 Nc6 3. Bb5";
console.log(pgn.match(/\d+\./g));                 // [ "1.", "2.", "3." ]
console.log(pgn.replace(/\d+\.\s/g, ""));         // e4 e5 Nf3 Nc6 Bb5
console.log("E4".match(/e4/i) !== null);          // true (ignore case)
~~~

### Capturing parts
Parentheses **capture** parts of a match. Named groups «(?<name>…)» make the result easier to read:

~~~javascript
const m = "Nf3".match(/^([KQRBN]?)([a-h])([1-8])$/);
console.log(m[1], m[2], m[3]);                    // N f 3

const date = "2024-03-15".match(/(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})/);
console.log(date.groups.year, date.groups.month); // 2024 03

for (const hit of "a1 h8 z9 c3".matchAll(/([a-h])([1-8])/g)) {
  console.log(hit[0], "is on file", hit[1]);
}
~~~

### When not to use regex
Plain string methods («includes», «startsWith», «split») are easier to read for simple jobs. Reach for a regex when the pattern really has rules. Never try to parse HTML with one.`,
        m: ['Forgetting «^» and «$», so «/[a-h][1-8]/» also matches inside "e45".', 'Forgetting the «g» flag and only replacing the first match.', 'Not escaping special characters: to match a real dot write «\\.».'],
        s: 'Regular expressions describe text patterns. Use «test» to check, «match»/«matchAll» to find, and «replace» to change. Anchor with «^»/«$», capture with parentheses, and use the «g» and «i» flags.',
        q: [
          { k: 'out', code: 'console.log(/^[a-h][1-8]$/.test("h9"), /^\\d+$/.test("42"));', o: ['false true', 'true true', 'false false', 'true false'], a: 0, e: '9 is not in 1-8, so h9 fails; "42" is one or more digits.' },
          { k: 'mc', q: 'What does the «g» flag do?', o: ['Finds every match instead of only the first', 'Ignores upper and lower case', 'Makes the pattern faster', 'Matches across lines only'], a: 0, e: 'g stands for global.' },
          { k: 'fill', q: 'Fill in the flag so every dash is replaced.', code: 'console.log("a-b-c".replace(/-/___, "+")); // a+b+c', a: ['g'], e: 'Without g only the first dash would change.' },
          { k: 'mc', q: 'What does «\\d» match?', o: ['One digit, 0 to 9', 'The letter d', 'Any character', 'A decimal number like 3.5'], a: 0, e: '\\d is the digit class.' },
          {
            k: 'bug',
            code: R`const isSquare = s => /[a-h][1-8]/.test(s);
console.log(isSquare("e45")); // expected false`,
            a: 1,
            e: 'Without anchors the pattern finds "e4" inside "e45". Add ^ and $ so the whole string must match.',
            fix: 'const isSquare = s => /^[a-h][1-8]$/.test(s);'
          }
        ],
        p: {
          task: 'Pull every capture (moves with an «x», like «Bxe5») out of a list of moves using a regex with the g flag.',
          code: R`const moves = "e4 d5 exd5 Qxd5 Nc3 Qa5 Bc4 Nf6";
const captures = moves.match(/\b[KQRBN]?[a-h]?x[a-h][1-8]\b/g);
console.log(captures.join(", "));`
        }
      },
      {
        t: 'JSON and data formats',
        b: R`
**JSON** (JavaScript Object Notation) is the most common format for sending and saving data. It looks like JavaScript, with stricter rules:

- Keys and strings use **double quotes**.
- Values can be strings, numbers, true/false, null, arrays and objects only.
- No trailing commas, no comments, no functions, no «undefined».

~~~javascript
const game = { white: "Ada", black: "Bo", moves: ["e4", "e5"], result: null };
const text = JSON.stringify(game);
console.log(text);
console.log(JSON.stringify({ a: 1, b: [1, 2] }, null, 2)); // pretty, 2-space indent

const back = JSON.parse(text);
console.log(back.moves[1], typeof text, typeof back);       // e5 string object
~~~

### What gets lost
~~~javascript
const data = { n: undefined, f() {}, when: new Date(0) };
console.log(JSON.stringify(data));  // {"when":"1970-01-01T00:00:00.000Z"}
try {
  JSON.parse("{name: 'Ada'}");      // not valid JSON
} catch (e) {
  console.log(e.name);              // SyntaxError
}
~~~

Undefined values and functions vanish, and dates become strings. When you parse, you get the string back, so convert it with «new Date(text)».

### CSV: comma-separated values
Spreadsheets export CSV: one record per line, values separated by commas. Simple files can be read with «split»:

~~~javascript
const csv = "name,rating\nAda,1850\nBo,1420";
const [header, ...rows] = csv.split("\n");
const keys = header.split(",");
const players = rows.map(line => {
  const cells = line.split(",");
  return { [keys[0]]: cells[0], [keys[1]]: Number(cells[1]) };
});
console.log(players[1].name, players[1].rating + 1); // Bo 1421
~~~

Real CSV can contain quoted commas, so use a tested library (such as Papa Parse) for files you did not write yourself.`,
        m: ['Writing JSON with single quotes or trailing commas: «JSON.parse» throws a SyntaxError.', 'Calling «JSON.parse» on text you do not control without try/catch.', 'Expecting dates to come back as Date objects after a JSON round-trip.'],
        s: '«JSON.stringify» turns data into text and «JSON.parse» turns it back. JSON needs double quotes and allows only plain data. Wrap parsing in try/catch, and remember that dates become strings.',
        q: [
          { k: 'out', code: 'console.log(JSON.stringify({ x: 1, y: "a", z: undefined }));', o: ['{"x":1,"y":"a"}', '{"x":1,"y":"a","z":undefined}', "{x:1,y:'a'}", '{"x":1,"y":"a","z":null}'], a: 0, e: 'Properties whose value is undefined are left out of JSON.' },
          { k: 'mc', q: 'Which is valid JSON?', o: ['«{"a": 1}»', "«{'a': 1}»", '«{a: 1}»', '«{"a": 1,}»'], a: 0, e: 'JSON requires double-quoted keys and forbids trailing commas.' },
          { k: 'fill', q: 'Fill in the method that turns JSON text back into data.', code: 'const game = JSON.___(text);', a: ['parse'], e: '«JSON.parse» reads JSON text.' },
          { k: 'out', code: 'console.log(JSON.parse("[1, 2, 3]").length + 1);', o: ['4', '3', '10', 'NaN'], a: 0, e: 'Parsing gives a real array of length 3; 3 + 1 = 4.' },
          {
            k: 'bug',
            code: R`const saved = '{"moves": ["e4", "e5"]}';
const data = JSON.stringify(saved);
console.log(data.moves.length);`,
            a: 2,
            e: 'The text needs to be parsed, not stringified again. data is a string, so data.moves is undefined and .length throws.',
            fix: 'const data = JSON.parse(saved);'
          }
        ],
        p: {
          task: 'Save a list of games as pretty JSON text, parse it back, and print how many games White won.',
          code: R`const games = [{ result: "1-0" }, { result: "0-1" }, { result: "1-0" }];
const text = JSON.stringify(games, null, 2);
console.log(text);
const loaded = JSON.parse(text);
console.log(loaded.filter(g => g.result === "1-0").length);`
        }
      },
      {
        t: 'Built-in tools: Date, Intl and more',
        b: R`
JavaScript comes with a **standard library**: built-in objects you can use without installing anything. You have met «Math», «JSON», «Map» and «Set». Here are more.

### Date
A «Date» stores a moment in time as milliseconds since 1 January 1970 (UTC).

~~~javascript
const d = new Date("2024-03-15T12:30:00Z");
console.log(d.toISOString());                     // 2024-03-15T12:30:00.000Z
console.log(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); // 2024 2 15
const nextDay = new Date(d.getTime() + 24 * 60 * 60 * 1000);
console.log(nextDay.toISOString().slice(0, 10)); // 2024-03-16
console.log(typeof Date.now());                  // number
~~~

Watch out: **months start at 0**, so March is 2. Methods without «UTC» in their name («getHours») use the computer's own time zone, so they can differ between machines.

### Intl: formatting for people
«Intl» formats numbers, money and dates the way each country expects:

~~~javascript
console.log(new Intl.NumberFormat("en-GB").format(1234567.5)); // 1,234,567.5
console.log(new Intl.NumberFormat("de-DE").format(1234567.5)); // 1.234.567,5
const pounds = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
console.log(pounds.format(25));                                // £25.00
const when = new Date(Date.UTC(2024, 6, 20));
console.log(when.toLocaleDateString("en-GB", { timeZone: "UTC" })); // 20/07/2024
~~~

### Handy helpers
~~~javascript
console.log(Array.from({ length: 4 }, (_, i) => i * 2)); // [ 0, 2, 4, 6 ]
console.log(Object.fromEntries([["a", 1], ["b", 2]]));   // { a: 1, b: 2 }
console.log(Number.parseFloat("2.5kg"), Number.isNaN(NaN)); // 2.5 true
console.log(typeof crypto.randomUUID());                  // string (a random id)
~~~

For serious date work across time zones, a new built-in called **Temporal** is arriving in browsers; until it is everywhere, many teams use a library such as date-fns.`,
        m: ['Forgetting that months are 0-based: «new Date(2024, 1, 1)» is 1 February.', 'Building dates from local-time getters and getting different results on a server in another time zone.', 'Formatting numbers by hand instead of using «Intl.NumberFormat».'],
        s: 'The standard library includes Date (milliseconds since 1970, 0-based months), Intl for locale-aware formatting, and helpers such as «Array.from», «Object.fromEntries» and «crypto.randomUUID».',
        q: [
          { k: 'out', code: 'console.log(new Date(Date.UTC(2024, 0, 31)).getUTCMonth());', o: ['0', '1', '31', '12'], a: 0, e: 'Month 0 is January, and getUTCMonth also counts from 0.' },
          { k: 'mc', q: 'What does «Date.now()» return?', o: ['Milliseconds since 1 January 1970 UTC', 'A Date object', 'A string like "2024-03-15"', 'Seconds since midnight'], a: 0, e: 'Date.now() returns a plain number of milliseconds.' },
          { k: 'fill', q: 'Fill in the Intl constructor that formats numbers.', code: 'console.log(new Intl.___("en-GB").format(1000)); // 1,000', a: ['NumberFormat'], e: '«Intl.NumberFormat» formats numbers for a locale.' },
          { k: 'out', code: 'console.log(Array.from({ length: 3 }, (_, i) => i + 1).join("-"));', o: ['1-2-3', '0-1-2', '1,2,3', '3'], a: 0, e: 'Array.from calls the function with indexes 0, 1, 2, giving 1, 2, 3.' },
          {
            k: 'bug',
            code: R`// Christmas Day 2024
const xmas = new Date(Date.UTC(2024, 12, 25));
console.log(xmas.toISOString().slice(0, 10)); // expected 2024-12-25`,
            a: 2,
            e: 'Months are 0-based, so 12 rolls over into January 2025. December is 11.',
            fix: 'const xmas = new Date(Date.UTC(2024, 11, 25));'
          }
        ],
        p: {
          task: 'A tournament starts on 2024-07-20 (UTC) and has one round per day for 5 days. Print each round\'s date in ISO format (YYYY-MM-DD).',
          code: R`const start = Date.UTC(2024, 6, 20);
const day = 24 * 60 * 60 * 1000;
for (let r = 0; r < 5; r++) {
  console.log("Round", r + 1, new Date(start + r * day).toISOString().slice(0, 10));
}`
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
          { k: 'mc', q: 'Which statement pauses execution in DevTools?', o: ['«debugger;»', '«pause;»', '«stop();»', '«break;»'], a: 0, e: 'The debugger statement acts as a breakpoint when DevTools is open.' },
          { k: 'fill', q: 'Fill in the blank to raise a proper error object.', code: 'throw new ___("Illegal move");', a: ['Error', 'RangeError', 'TypeError'], e: '«throw new Error(message)» creates an error with a message and a stack trace.' },
          {
            k: 'bug',
            code: R`function load(text) {
  try {
    return JSON.parse(text);
  } catch (e) {
  }
}
console.log(load("{bad json"));`,
            a: 5,
            e: 'The empty catch swallows the error silently and the function returns undefined. At least log or rethrow it.',
            fix: '    console.log("Could not parse:", e.message); return null;'
          }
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
        t: 'Debugging tools and techniques',
        b: R`
A **bug** is code that does something different from what you meant. Debugging is detective work: gather clues, form a theory, test it.

### A plan that works
1. **Reproduce** the bug reliably.
2. **Narrow it down**: which line first produces a wrong value?
3. **Explain** it out loud (to a friend or a rubber duck). Saying it often reveals the mistake.
4. **Fix** it, then check the original problem is really gone.

### Print debugging
Printing values with labels is the quickest clue:

~~~javascript
function average(nums) {
  let total = 0;
  for (let i = 1; i < nums.length; i++) {   // suspicious: starts at 1
    total += nums[i];
    console.log({ i, total });              // label each value
  }
  return total / nums.length;
}
console.log(average([4, 6, 8])); // expected 6, got 4.666666666666667
~~~

Writing «{ i, total }» prints both names and values together, so you never confuse which number is which.

### Console power tools
These are best seen in the browser DevTools console or in Node.js:

~~~javascript norun
const moves = [{ n: 1, white: "e4", black: "e5" }, { n: 2, white: "Nf3", black: "Nc6" }];
console.table(moves);                 // a neat table of rows and columns
console.group("Move 1");              // indent the next lines
console.log("White: e4");
console.groupEnd();
console.assert(moves.length === 3, "expected 3 moves"); // prints only if false
console.count("move");                // move: 1
console.trace("how did we get here?");// shows the call stack
~~~

### Breakpoints
A **breakpoint** pauses the program on a line so you can inspect every variable. In the browser, open DevTools, go to **Sources**, and click a line number (or put «debugger;» in your code). Then:
- **Step over** runs the next line; **step into** enters a function call.
- The **Scope** panel shows current variables, and **Watch** tracks expressions you choose.
- Right-click a line number for a **conditional breakpoint** that pauses only when, say, «i === 50».

In Node.js the same tools work through Chrome or VS Code:

~~~bash
node --inspect-brk game.js   # then open chrome://inspect in Chrome
node inspect game.js         # a simple debugger right in the terminal
~~~`,
        m: ['Changing several things at once, so you do not know which change fixed it.', 'Leaving debugging «console.log» lines in finished code.', 'Assuming you know a value instead of printing or inspecting it.'],
        s: 'Reproduce, narrow down, explain, fix. Use labelled «console.log», console.table/assert/count/trace, and breakpoints in DevTools or VS Code (with «node --inspect» for Node.js).',
        q: [
          { k: 'mc', q: 'Which console method shows an array of objects as rows and columns?', o: ['«console.table»', '«console.group»', '«console.count»', '«console.trace»'], a: 0, e: 'console.table prints tabular data.' },
          { k: 'out', code: R`const moves = 12;
const time = 300;
console.log({ moves, time });`, o: ['{ moves: 12, time: 300 }', '12 300', '[ 12, 300 ]', 'moves time'], a: 0, e: 'Shorthand properties build an object whose keys are the variable names, which makes a handy labelled printout.' },
          { k: 'fill', q: 'Fill in the console method that prints a message only when a condition is false.', code: 'console.___(score >= 0, "score went negative!");', a: ['assert'], e: '«console.assert» stays silent when the condition is true.' },
          { k: 'mc', q: 'What is a conditional breakpoint?', o: ['A breakpoint that pauses only when an expression is true', 'A breakpoint inside an if statement', 'An error thrown by a condition', 'A breakpoint that runs once'], a: 0, e: 'It lets you pause on the 500th loop round without stepping through 499 others.' },
          {
            k: 'bug',
            code: R`function average(nums) {
  let total = 0;
  for (let i = 1; i < nums.length; i++) total += nums[i];
  return total / nums.length;
}
console.log(average([4, 6, 8])); // expected 6`,
            a: 3,
            e: 'The loop starts at index 1, so the first number is never added.',
            fix: '  for (let i = 0; i < nums.length; i++) total += nums[i];'
          }
        ],
        p: {
          task: 'This function should count the pieces worth 3 points, but prints the wrong number. Add labelled logging, find the bug, and fix it.',
          code: R`const values = { pawn: 1, knight: 3, bishop: 3, rook: 5 };
function countMinor(pieces) {
  let count = 0;
  for (const p of pieces) {
    if (values[p] = 3) count++;
  }
  return count;
}
console.log(countMinor(["pawn", "knight", "rook", "bishop"])); // expected 2`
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
          },
          { k: 'fill', q: 'Fill in the keyword that pauses this async function until the promise settles.', code: 'const data = ___ loadGame(42);', a: ['await'], e: '«await» unwraps a promise inside an async function.' },
          { k: 'out', code: R`async function f() { return 7; }
f().then(v => console.log("got", v));
console.log("first");`, o: ['first\ngot 7', 'got 7\nfirst', 'first\ngot [object Promise]', 'got 7'], a: 0, e: 'The .then callback runs later, after the synchronous «first» line.' }
        ],
        p: {
          task: 'Simulate two engines thinking for different times and print both moves when both are done.',
          code: R`const think = (move, ms) => new Promise(r => setTimeout(() => r(move), ms));
const [w, b] = await Promise.all([think("e4", 300), think("c5", 150)]);
console.log("White:", w, "Black:", b);`
        }
      },
      {
        t: 'Files and data in Node.js',
        b: R`
Browsers cannot read your files freely (for good security reasons). **Node.js** can, through its built-in «fs» (file system) module. None of the file examples below run in this site's runner, so try them on your computer.

### Reading and writing text files
~~~javascript norun
// games.mjs  (the .mjs ending lets Node use import)
import { readFile, writeFile } from "node:fs/promises";

const text = await readFile("games.txt", "utf8");   // the whole file as a string
const lines = text.split("\n").filter(line => line.trim() !== "");
console.log("Games in file:", lines.length);

await writeFile("summary.txt", "Total games: " + lines.length + "\n");
~~~

«node:fs/promises» gives async functions you can «await». The «"utf8"» argument says "give me text", otherwise you get raw bytes (a Buffer).

### JSON files and missing files
~~~javascript norun
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const file = path.join("data", "players.json");    // data/players.json (or data\players.json on Windows)
let players = [];
try {
  players = JSON.parse(await readFile(file, "utf8"));
} catch (err) {
  if (err.code === "ENOENT") console.log("No file yet, starting fresh");
  else throw err;                                   // a real problem: let it crash
}
players.push({ name: "Ada", rating: 1850 });
await writeFile(file, JSON.stringify(players, null, 2));
~~~

«ENOENT» is the error code for "no such file or directory". «path.join» builds paths that work on every operating system.

### The logic is just JavaScript
Once a file is read it is only a string, so you can practise the processing part anywhere:

~~~javascript
const fileText = "white,black,result\nAda,Bo,1-0\nCy,Ada,1/2-1/2\nBo,Cy,0-1";
const rows = fileText.split("\n").slice(1).map(l => l.split(","));
const draws = rows.filter(r => r[2] === "1/2-1/2").length;
console.log("Rows:", rows.length, "Draws:", draws); // Rows: 3 Draws: 1
~~~

### Other places data lives
- In the browser, «localStorage» keeps small strings, and the user can pick a file with «<input type="file">».
- For very large files, Node's **streams** («fs.createReadStream») read a piece at a time instead of loading everything into memory.`,
        m: ['Forgetting «await» before «readFile», so you get a Promise instead of the text.', 'Leaving out «"utf8"» and getting a Buffer of bytes instead of a string.', 'Building paths with «+ "/" +» instead of «path.join», which breaks on Windows.'],
        s: 'Node.js reads and writes files with «node:fs/promises» («readFile», «writeFile»). Pass «"utf8"» for text, handle the «ENOENT» error for missing files, build paths with «path.join», and use streams for huge files.',
        q: [
          { k: 'mc', q: 'Which built-in module gives promise-based file functions in Node.js?', o: ['«node:fs/promises»', '«node:http»', '«node:files»', '«window.fs»'], a: 0, e: 'fs/promises exports readFile, writeFile and friends as async functions.' },
          { k: 'fill', q: 'Fill in the encoding so the file is read as text.', code: 'const text = await readFile("moves.txt", "___");', a: ['utf8', 'utf-8'], e: 'With an encoding, readFile returns a string; without one it returns a Buffer.' },
          { k: 'mc', q: 'What does the error code «ENOENT» mean?', o: ['The file or directory does not exist', 'Permission denied', 'The disk is full', 'The JSON is invalid'], a: 0, e: 'ENOENT means "error: no entry", that is, nothing at that path.' },
          { k: 'out', code: R`const fileText = "e4 e5\nNf3 Nc6\nBb5 a6";
const lines = fileText.split("\n");
console.log(lines.length, lines[2].split(" ")[1]);`, o: ['3 a6', '3 Bb5', '6 a6', '2 a6'], a: 0, e: 'There are 3 lines; the third is "Bb5 a6" and its second word is a6.' },
          {
            k: 'bug',
            code: R`import { readFile } from "node:fs/promises";
const text = readFile("games.json", "utf8");
const games = JSON.parse(text);
console.log(games.length);`,
            a: 2,
            e: 'readFile returns a Promise. Without await, JSON.parse receives a Promise object instead of the text.',
            fix: 'const text = await readFile("games.json", "utf8");'
          }
        ],
        p: {
          task: 'On your computer, write a Node.js script that reads «moves.txt» (one move per line), counts the captures (moves containing «x»), and writes the count to «captures.txt». Handle a missing file politely.',
          code: R`const { readFile, writeFile } = await import("node:fs/promises");
try {
  const moves = (await readFile("moves.txt", "utf8")).split("\n").filter(Boolean);
  const captures = moves.filter(m => m.includes("x")).length;
  await writeFile("captures.txt", String(captures));
  console.log("Captures:", captures);
} catch (err) {
  console.log(err.code === "ENOENT" ? "moves.txt not found" : err.message);
}`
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
      { k: 'mc', q: 'What does an «async» function always return?', o: ['A Promise', 'undefined', 'A callback', 'A string'], a: 0, e: 'async functions wrap their return value in a Promise.' },
      { k: 'out', code: R`const m = new Map();
m.set("e4", 1).set("d4", 2).set("e4", 3);
console.log(m.size, m.get("e4"));`, o: ['2 3', '3 3', '2 1', '3 1'], a: 0, e: 'Setting an existing key replaces its value, so there are still 2 keys and e4 now holds 3.' },
      { k: 'out', code: 'console.log("Qxd5 Nxe4 Bb5".match(/x/g).length);', o: ['2', '1', '3', 'true'], a: 0, e: 'With the g flag, match returns every x: there are two.' },
      { k: 'mc', q: 'Which regex matches a whole string that is exactly four digits?', o: ['«/^\\d{4}$/»', '«/\\d{4}/»', '«/^d{4}$/»', '«/[0-4]/»'], a: 0, e: 'Anchors make it the whole string, \\d is a digit, {4} means exactly four.' },
      { k: 'out', code: 'console.log(JSON.stringify([1, "two", null]));', o: ['[1,"two",null]', '[ 1, "two", null ]', '1,two,', "[1,'two',null]"], a: 0, e: 'JSON uses double quotes and no spaces by default.' },
      { k: 'fill', q: 'Fill in the method that turns an object into JSON text.', code: 'localStorage.setItem("game", JSON.___(game));', a: ['stringify'], e: '«JSON.stringify» produces a JSON string.' },
      { k: 'out', code: R`const d = new Date(Date.UTC(2024, 1, 28));
const next = new Date(d.getTime() + 86400000);
console.log(next.getUTCDate());`, o: ['29', '1', '28', '30'], a: 0, e: 'Month 1 is February; 2024 is a leap year, so the day after the 28th is the 29th.' },
      {
        k: 'bug',
        code: R`function parseMove(text) {
  if (!/^[a-h][1-8]$/.test(text)) {
    throw "bad move: " + text;
  }
  return text;
}`,
        a: 3,
        e: 'Throwing a plain string loses the stack trace and the name. Throw an Error object.',
        fix: '    throw new Error("bad move: " + text);'
      },
      { k: 'mc', q: 'You want the program to pause on line 40 only when «i === 99». What do you use?', o: ['A conditional breakpoint', 'console.table', 'An empty catch block', 'JSON.parse'], a: 0, e: 'A conditional breakpoint pauses only when its expression is true.' },
      { k: 'out', code: R`try {
  JSON.parse("{'a': 1}");
  console.log("ok");
} catch (e) {
  console.log(e.name);
} finally {
  console.log("end");
}`, o: ['SyntaxError\nend', 'ok\nend', 'SyntaxError', 'TypeError\nend'], a: 0, e: 'Single quotes are not valid JSON, so parse throws a SyntaxError; finally always runs.' },
      { k: 'fill', q: 'Fill in the method that runs two promises at the same time and waits for both.', code: 'const [a, b] = await Promise.___([loadWhite(), loadBlack()]);', a: ['all', 'allSettled'], e: '«Promise.all» waits for every promise and gives the results in order.' },
      {
        k: 'bug',
        code: R`async function getPlayer(id) {
  const res = await fetch("/api/players/" + id);
  if (res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}`,
        a: 3,
        e: 'The check is reversed: it throws for every successful response and lets 404 and 500 responses through.',
        fix: '  if (!res.ok) throw new Error("HTTP " + res.status);'
      },
      { k: 'mc', q: 'In Node.js, which function joins folder and file names safely on every operating system?', o: ['«path.join»', '«fs.join»', '«String.join»', '«process.join»'], a: 0, e: 'path.join uses the right separator for the system.' }
    ]
  });
})();
