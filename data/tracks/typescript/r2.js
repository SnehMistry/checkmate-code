/* TypeScript — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('typescript', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Interfaces and object types',
        b: R`
~~~typescript
interface Player {
  readonly id: number;
  name: string;
  rating: number;
  title?: "GM" | "IM" | "FM";   // optional
}

const ada: Player = { id: 1, name: "Ada", rating: 2810, title: "GM" };
// ada.id = 2;  // ❌ readonly

interface Engine extends Player {   // extending
  depth: number;
}

type Point = { x: number; y: number };  // type alias works too
~~~

### interface vs type
Both describe object shapes. Interfaces can be extended and merged; type aliases can also describe unions, tuples and more. Many teams use «interface» for objects and «type» for everything else.

### Utility types
- «Partial<Player>» — all fields optional (good for updates).
- «Pick<Player, "name" | "rating">», «Omit<Player, "id">».
- «Readonly<Player>», «Required<Player>».

~~~typescript
function update(p: Player, changes: Partial<Player>): Player {
  return { ...p, ...changes };
}
~~~`,
        m: ['Duplicating similar interfaces instead of using Pick/Omit.', 'Excess property errors surprise beginners: object literals must not have unknown extra fields.', 'Forgetting that «readonly» is shallow.'],
        s: 'Describe object shapes with interfaces or type aliases, mark optional and readonly fields, and reuse shapes with utility types.',
        q: [
          { k: 'mc', q: 'What does «Partial<Player>» do?', o: ['Makes every field optional', 'Removes all fields', 'Makes fields readonly', 'Picks the first field'], a: 0, e: 'Partial marks all properties as optional.' },
          { k: 'mc', q: 'Which keyword prevents a property from being reassigned?', o: ['readonly', 'const', 'final', 'static'], a: 0, e: 'readonly applies to properties.' },
          { k: 'fill', q: 'Create a type with every Player field except id.', code: 'type NewPlayer = ___<Player, "id">;', a: ['Omit'], e: 'Omit removes keys.' },
          {
            k: 'out',
            code: R`interface Player { name: string; rating: number }
const p: Player = { name: "Ada", rating: 1800 };
const updated: Player = { ...p, rating: 1850 };
console.log(p.rating, updated.rating, updated.name);`,
            o: ['1800 1850 Ada', '1850 1850 Ada', '1800 1800 Ada', '1800 1850 undefined'],
            a: 0,
            e: 'Spreading copies p into a new object, so the original keeps 1800.'
          },
          {
            k: 'bug',
            code: R`interface Point { x: number; y: number }
const a: Point = { x: 1, y: 2 };
const b: Point = { x: 3, z: 4 };`,
            a: 3,
            e: 'Point has no «z» and is missing «y»; the object literal does not match the interface.',
            fix: 'const b: Point = { x: 3, y: 4 };'
          }
        ],
        p: { task: 'Define an interface «Game» (white, black, result, moves: string[]) and a function that returns the number of moves.' }
      },
      {
        t: 'Enums and const objects',
        b: R`
Often a value must be one of a small, fixed set of options: the result of a game, a piece type, a colour. TypeScript gives you three ways to model that.

### 1. Union of literal types (the simplest)
~~~typescript
type Result = "1-0" | "0-1" | "1/2-1/2";
const r: Result = "1-0";
~~~
Unions vanish completely when compiled — zero runtime cost.

### 2. Enums
~~~typescript
enum Outcome {
  WhiteWins,    // 0
  BlackWins,    // 1
  Draw,         // 2
}
const o: Outcome = Outcome.Draw;
console.log(o);               // 2
console.log(Outcome[o]);      // Draw  (numeric enums map back to names)

enum Colour {
  White = "w",
  Black = "b",
}
console.log(Colour.Black);    // b
~~~
An enum is one of the few TypeScript features that **creates real JavaScript code** (an object). Because of that, Node's built-in type stripping cannot run files with enums, and the «erasableSyntaxOnly» compiler option (TypeScript 5.8+) reports them.

### 3. A const object plus a derived type
~~~typescript
const Piece = {
  Pawn: "p",
  Knight: "n",
  Bishop: "b",
} as const;
type Piece = typeof Piece[keyof typeof Piece];   // "p" | "n" | "b"

function describePiece(p: Piece): string {
  return p === Piece.Knight ? "jumps" : "slides or steps";
}
console.log(describePiece(Piece.Knight));   // jumps
~~~
This gives you named constants *and* a union type, using only plain JavaScript. Many modern codebases prefer it to enums.`,
        m: ['Assigning a plain string like "w" to a string-enum type — you must write «Colour.White».', 'Forgetting that numeric enums start at 0, so a check like «if (outcome)» is false for the first member.', 'Using an enum when a simple union of string literals would do.'],
        s: 'Model fixed sets of values with literal unions (simplest, erased), enums (real runtime objects) or «as const» objects with a derived type. Prefer unions or const objects in new code.',
        p: { task: 'Create a const object «Speed» with Bullet, Blitz and Rapid (values "bullet", "blitz", "rapid"), derive a «Speed» type, and write a function that returns the minutes for each.' },
        q: [
          { k: 'mc', q: 'In «enum Dir { Up, Down }», what is the value of «Dir.Down»?', o: ['1', '0', '"Down"', 'undefined'], a: 0, e: 'Numeric enums count from 0, so Down is 1.' },
          { k: 'mc', q: 'Which of these disappears completely from the compiled JavaScript?', o: ['A union of string literals', 'An enum', 'A const object', 'A class'], a: 0, e: 'Type aliases are erased; enums, objects and classes are real values.' },
          {
            k: 'out',
            code: R`const Value = { Pawn: 1, Knight: 3, Rook: 5 } as const;
console.log(Value.Knight + Value.Rook, Object.keys(Value).length);`,
            o: ['8 3', '35 3', '8 2', '9 3'],
            a: 0,
            e: '3 + 5 = 8, and the object has three keys.'
          },
          { k: 'fill', q: 'Derive a union of the object\'s values.', code: R`const Side = { White: "w", Black: "b" } as const;
type Side = typeof Side[___ typeof Side];`, a: ['keyof'], e: '«keyof typeof Side» is "White" | "Black"; indexing with it gives "w" | "b".' },
          {
            k: 'bug',
            code: R`enum Colour { White = "w", Black = "b" }
const c: Colour = "w";
console.log(c);`,
            a: 2,
            e: 'A string enum only accepts its own members, not the raw string.',
            fix: 'const c: Colour = Colour.White;'
          }
        ]
      },
      {
        t: 'Array methods and built-in helpers',
        b: R`
JavaScript's standard library is your toolbox, and TypeScript knows the type of every tool.

### Array methods
~~~typescript
const ratings = [1500, 1720, 1610, 2050];
const total = ratings.reduce((sum, r) => sum + r, 0);   // 6880
const top = ratings.find(r => r > 2000);                // 2050 (type: number | undefined)
const anyGM = ratings.some(r => r >= 2500);             // false
const allRated = ratings.every(r => r > 0);             // true
const sorted = [...ratings].sort((a, b) => b - a);      // highest first
console.log(total, top, anyGM, allRated, sorted[0]);    // 6880 2050 false true 2050
~~~
- «map» transforms, «filter» keeps some, «reduce» combines into one value.
- «find» returns the first match or «undefined»; «findIndex» and «indexOf» return -1 when nothing matches.
- «sort» changes the array in place and, without a compare function, sorts as **text**. «toSorted» (ES2023) returns a new sorted array instead.

### Strings and Math
~~~typescript
const pgn = "1. e4 e5 2. Nf3 Nc6";
const tokens = pgn.split(" ").filter(t => !t.endsWith("."));
console.log(tokens.join(","));               // e4,e5,Nf3,Nc6
console.log(tokens.slice(0, 2).join(" "));   // e4 e5
console.log("7".padStart(3, "0"));           // 007
console.log(Math.round(2.5), Math.abs(-3));  // 3 3
~~~
Other useful helpers: «includes», «trim», «toLowerCase», «Math.max», «Math.min», «Number.isInteger», and «Date» for timestamps.`,
        m: ['Calling «sort()» on numbers without a compare function: «[10, 9, 1].sort()» gives [1, 10, 9].', 'Forgetting that «sort» mutates the original array — copy it first or use «toSorted».', 'Treating the result of «find» as always defined.'],
        s: 'Use map, filter, reduce, find, some and every to work with arrays; sort numbers with a compare function; lean on string methods and Math. TypeScript tracks each result type, including «undefined» from find.',
        p: { task: 'Given an array of { name, rating } objects, print the names of players above 1600, sorted from strongest to weakest, and the average rating.' },
        q: [
          {
            k: 'out',
            code: R`const xs = [4, 1, 3];
const sorted = [...xs].sort((a, b) => a - b);
console.log(sorted.join(","), xs.join(","));`,
            o: ['1,3,4 4,1,3', '1,3,4 1,3,4', '4,3,1 4,1,3', '4,1,3 1,3,4'],
            a: 0,
            e: 'Sorting a copy leaves the original order untouched.'
          },
          { k: 'mc', q: 'What is the type of «[1, 2, 3].find(x => x > 5)»?', o: ['number | undefined', 'number', 'boolean', 'number[]'], a: 0, e: 'find may not find anything.' },
          { k: 'mc', q: 'What does «[10, 9, 1].sort()» produce?', o: ['[1, 10, 9]', '[1, 9, 10]', '[10, 9, 1]', 'A type error'], a: 0, e: 'Without a compare function, sort compares the values as strings.' },
          { k: 'fill', q: 'Add up all the ratings.', code: R`const ratings = [1500, 1720];
const total = ratings.___((sum, r) => sum + r, 0);`, a: ['reduce'], e: '«reduce» folds the array into a single value.' },
          {
            k: 'bug',
            code: R`const ratings = [1500, 1720, 1610];
const best: number = ratings.find(r => r > 1700);
console.log(best);`,
            a: 2,
            e: '«find» returns «number | undefined», which cannot be stored in a «number» without handling undefined.',
            fix: 'const best: number = ratings.find(r => r > 1700) ?? 0;'
          }
        ]
      },
      {
        t: 'Exceptions: try, catch and custom errors',
        b: R`
When something goes wrong that the current code cannot handle, it can **throw** an error. The error travels up the call stack until a «try...catch» catches it — or the program crashes.

~~~typescript
function parseMove(text: string): { from: string; to: string } {
  if (!/^[a-h][1-8]-[a-h][1-8]$/.test(text)) {
    throw new Error("Bad move: " + text);
  }
  const [from, to] = text.split("-");
  return { from, to };
}

try {
  console.log(parseMove("e2-e4"));   // { from: 'e2', to: 'e4' }
  parseMove("e9-e10");
} catch (e) {
  if (e instanceof Error) console.log(e.message);   // Bad move: e9-e10
} finally {
  console.log("done");               // always runs
}
~~~

### Custom error classes
~~~typescript
class IllegalMoveError extends Error {
  readonly move: string;
  constructor(move: string) {
    super("Illegal move: " + move);
    this.name = "IllegalMoveError";
    this.move = move;
  }
}

try {
  throw new IllegalMoveError("Ke9");
} catch (e) {
  if (e instanceof IllegalMoveError) console.log(e.name, e.move);   // IllegalMoveError Ke9
  else throw e;   // re-throw anything you cannot handle
}
~~~

### What TypeScript does not do
TypeScript does **not** track which errors a function might throw, and «e» in a catch block has type «unknown» in strict mode. Narrow it with «instanceof» before using it. To keep the original error when wrapping, pass it as the cause: «new Error("Could not load game", { cause: e })».`,
        m: ['Catching an error and silently ignoring it.', 'Using «e.message» without checking «e instanceof Error» first.', 'Throwing strings («throw "oops"») instead of Error objects, which lose the stack trace.'],
        s: 'Throw «Error» objects (or subclasses) for problems you cannot handle locally; catch them with try/catch, narrow the unknown «e», and use finally for clean-up. TypeScript does not track thrown types.',
        p: { task: 'Write «safeDivide(a, b)» that throws a custom «DivisionByZeroError» when b is 0, and call it inside try/catch to print a friendly message.' },
        q: [
          {
            k: 'out',
            code: R`function check(n: number): string {
  try {
    if (n < 0) throw new Error("negative");
    return "ok";
  } catch (e) {
    return e instanceof Error ? e.message : "?";
  } finally {
    console.log("checked " + n);
  }
}
console.log(check(-1));`,
            o: ['checked -1\nnegative', 'negative\nchecked -1', 'negative', 'checked -1\nok'],
            a: 0,
            e: 'The finally block runs (and prints) before the function actually returns "negative" to the caller.'
          },
          { k: 'mc', q: 'Does TypeScript make you declare which errors a function can throw?', o: ['No — thrown errors are not part of the type', 'Yes, with a throws clause', 'Only for async functions', 'Only in strict mode'], a: 0, e: 'Unlike Java, TypeScript has no checked exceptions.' },
          { k: 'mc', q: 'When does a «finally» block run?', o: ['Always, whether or not an error was thrown', 'Only when an error was thrown', 'Only when no error was thrown', 'Never in TypeScript'], a: 0, e: 'finally is for clean-up that must always happen.' },
          { k: 'fill', q: 'Raise an error.', code: '___ new Error("Illegal move");', a: ['throw'], e: '«throw» raises an error that a try/catch can catch.' },
          {
            k: 'bug',
            code: R`try {
  JSON.parse("{bad json");
} catch (e) {
  console.log(e.message);
}`,
            a: 4,
            e: 'In strict mode «e» is «unknown», so you must narrow it before reading «message».',
            fix: '  console.log(e instanceof Error ? e.message : e);'
          }
        ]
      },
      {
        t: 'Errors and runtime validation',
        b: R`
TypeScript checks your code, but **not the outside world**. Data from APIs, files and users must be validated at runtime.

~~~typescript
function parseRating(input: unknown): number {
  if (typeof input === "number" && Number.isFinite(input)) return input;
  if (typeof input === "string" && /^\d+$/.test(input)) return Number(input);
  throw new Error("Invalid rating");
}
~~~

### Type guards
~~~typescript
interface Player { name: string; rating: number }
function isPlayer(x: unknown): x is Player {
  return typeof x === "object" && x !== null &&
    typeof (x as any).name === "string" && typeof (x as any).rating === "number";
}
const data: unknown = JSON.parse('{"name":"Ada","rating":2810}');
if (isPlayer(data)) console.log(data.name);   // data is Player here
~~~

Libraries like **Zod** let you define a schema once and get both validation and the TypeScript type.

### Catch variables are unknown
In strict mode «catch (e)» gives «e: unknown». Narrow it: «if (e instanceof Error) console.log(e.message)».

### Result types
Some teams avoid exceptions for expected failures: «type Result<T> = { ok: true; value: T } | { ok: false; error: string }».`,
        m: ['Trusting that «JSON.parse» returns the shape you expect.', 'Casting with «as Player» instead of checking.', 'Assuming «e» in a catch block is an Error.'],
        s: 'Types do not exist at runtime: validate external data with type guards or schema libraries, and narrow «unknown» errors.',
        q: [
          { k: 'mc', q: 'What does the return type «x is Player» mean?', o: ['It is a type guard that narrows x when true', 'It converts x to a Player', 'It throws if x is not a Player', 'It is a comment'], a: 0, e: 'User-defined type guards narrow the argument.' },
          { k: 'mc', q: 'In strict mode, what is the type of «e» in «catch (e)»?', o: ['unknown', 'Error', 'any', 'string'], a: 0, e: 'useUnknownInCatchVariables is part of strict.' },
          { k: 'mc', q: 'Why validate API responses at runtime?', o: ['Types are erased, so the compiler cannot see real data', 'TypeScript requires it to compile', 'It speeds up fetch', 'Browsers demand it'], a: 0, e: 'Only runtime checks can verify outside data.' },
          {
            k: 'out',
            code: R`function parseRating(input: unknown): number {
  if (typeof input === "number") return input;
  if (typeof input === "string" && /^\d+$/.test(input)) return Number(input);
  return -1;
}
console.log(parseRating("1500"), parseRating("abc"), parseRating(2000));`,
            o: ['1500 -1 2000', '1500 NaN 2000', '-1 -1 2000', '1500 abc 2000'],
            a: 0,
            e: '"1500" is all digits, "abc" is not (so -1), and 2000 is already a number.'
          },
          { k: 'fill', q: 'Complete the type guard\'s return type.', code: R`function isText(x: unknown): x ___ string {
  return typeof x === "string";
}`, a: ['is'], e: 'A type predicate has the form «param is Type».' },
          {
            k: 'bug',
            code: R`type Result<T> = { ok: true; value: T } | { ok: false; error: string };
function half(n: number): Result<number> {
  if (n % 2 !== 0) return { ok: false, error: "odd" };
  return { ok: true, error: n / 2 };
}`,
            a: 4,
            e: 'The success variant carries «value», not «error».',
            fix: '  return { ok: true, value: n / 2 };'
          }
        ],
        p: { task: 'Write a type guard «isSquare(s: string): s is Square» using a regular expression.' }
      },
      {
        t: 'JSON and data formats',
        b: R`
**JSON** (JavaScript Object Notation) is the most common format for sending data between programs. It looks like a JavaScript object, but keys must be in double quotes and only strings, numbers, booleans, null, arrays and objects are allowed.

### Writing and reading JSON
~~~typescript
interface Game {
  white: string;
  black: string;
  result: "1-0" | "0-1" | "1/2-1/2";
  moves: number;
}

const game: Game = { white: "Ada", black: "Boris", result: "1-0", moves: 42 };
const text = JSON.stringify(game);
console.log(text);   // {"white":"Ada","black":"Boris","result":"1-0","moves":42}

const back: unknown = JSON.parse(text);
// JSON.parse returns «any». Store it as «unknown» and validate it before trusting it.
~~~
«JSON.stringify(value, null, 2)» pretty-prints with two-space indentation — nice for files people will read.

### What JSON cannot hold
~~~typescript
const data = { player: "Ada", born: new Date(Date.UTC(2010, 0, 5)), nickname: undefined };
console.log(JSON.stringify(data));
// {"player":"Ada","born":"2010-01-05T00:00:00.000Z"}
~~~
- «undefined» properties and functions are dropped.
- Dates become ISO strings and come back as strings, not Dates.
- Maps and Sets become «{}» — convert them to arrays first.

### CSV in a pinch
~~~typescript
const csv = "player,rating\nAda,1850\nBoris,1720";
const rows = csv.split("\n").slice(1).map(line => {
  const [player, rating] = line.split(",");
  return { player, rating: Number(rating) };
});
console.log(rows[1]);   // { player: 'Boris', rating: 1720 }
~~~
Splitting on commas breaks when a field contains a comma inside quotes. For real-world CSV, use a well-tested parsing library.`,
        m: ['Trusting «JSON.parse» to return the shape you expect — its result is «any».', 'Expecting a Date to survive a round-trip through JSON.', 'Writing JSON by hand with single quotes or trailing commas, which are invalid.'],
        s: '«JSON.stringify» turns values into JSON text and «JSON.parse» reads it back as «any». Treat parsed data as «unknown» and validate it. Dates, undefined, Maps and Sets need special care.',
        p: { task: 'Write a list of three games to a JSON string with «JSON.stringify(games, null, 2)», parse it back as «unknown», and use a type guard to confirm it is an array before printing its length.' },
        q: [
          {
            k: 'out',
            code: R`const move = { from: "e2", to: "e4", capture: undefined };
console.log(JSON.stringify(move));`,
            o: ['{"from":"e2","to":"e4"}', '{"from":"e2","to":"e4","capture":undefined}', '{"from":"e2","to":"e4","capture":null}', "{from:'e2',to:'e4'}"],
            a: 0,
            e: 'Properties whose value is undefined are left out of JSON.'
          },
          { k: 'mc', q: 'What is the declared return type of «JSON.parse»?', o: ['any', 'unknown', 'object', 'string'], a: 0, e: 'It returns any, which is why you should assign it to unknown and validate.' },
          { k: 'mc', q: 'What does «JSON.stringify» do with a Date object?', o: ['Writes it as an ISO date string', 'Keeps it as a Date', 'Drops it', 'Throws an error'], a: 0, e: 'Date has a toJSON method that returns an ISO string.' },
          { k: 'fill', q: 'Pretty-print with two-space indentation.', code: R`const game = { white: "Ada" };
console.log(JSON.stringify(game, null, ___));`, a: ['2'], e: 'The third argument is the indentation.' },
          {
            k: 'bug',
            code: R`const raw = '{"rating": 1500}';
const data: { rating: number } = JSON.parse(raw);
const text: string = JSON.stringify(data);
console.log(text.rating);`,
            a: 4,
            e: '«text» is a string, which has no «rating» property. Read it from the parsed object.',
            fix: 'console.log(data.rating);'
          }
        ]
      },
      {
        t: 'Async code, files and modules',
        b: R`
~~~typescript
interface Player { name: string; rating: number }

async function loadPlayer(id: number): Promise<Player> {
  const res = await fetch("/api/players/" + id);
  if (!res.ok) throw new Error("HTTP " + res.status);
  return (await res.json()) as Player;   // validate in real code!
}
~~~

### Node.js file access
~~~typescript
import { readFile, writeFile } from "node:fs/promises";

const text = await readFile("games.pgn", "utf8");
await writeFile("summary.json", JSON.stringify({ lines: text.split("\n").length }));
~~~
Install «@types/node» so TypeScript knows Node's APIs.

### Modules
~~~typescript
// rating.ts
export function expected(a: number, b: number): number {
  return 1 / (1 + 10 ** ((b - a) / 400));
}
// main.ts
import { expected } from "./rating.js";
~~~
«import type { Player } from "./types"» imports only a type, which disappears from the output.`,
        m: ['Forgetting that async functions return «Promise<T>», not «T».', 'Missing «@types/...» packages, which leads to \'any\' everywhere.', 'Using «as» on fetched JSON without validation.'],
        s: 'Type async functions as «Promise<T>», use Node\'s typed «fs/promises», install @types packages, and use «import type» for type-only imports.',
        q: [
          { k: 'mc', q: 'What is the return type of an async function that returns a number?', o: ['Promise<number>', 'number', 'async number', 'Future<number>'], a: 0, e: 'async always wraps in a Promise.' },
          { k: 'mc', q: 'What does «import type» do?', o: ['Imports only types, erased from the JS output', 'Imports a class', 'Imports a JSON file', 'Imports at runtime only'], a: 0, e: 'Type-only imports leave no trace in compiled JS.' },
          { k: 'fill', q: 'Which package provides types for Node.js?', code: 'npm install --save-dev ___', a: ['@types/node'], e: 'DefinitelyTyped publishes @types/node.' },
          {
            k: 'out',
            code: R`async function getRating(): Promise<number> {
  return 1500;
}
getRating().then(r => console.log("rating", r));
console.log("first");`,
            o: ['first\nrating 1500', 'rating 1500\nfirst', 'first', 'rating 1500'],
            a: 0,
            e: 'Promise callbacks run after the current code finishes, so "first" prints before the rating.'
          },
          {
            k: 'bug',
            code: R`async function load(): Promise<number> {
  return 42;
}
const n: number = load();
console.log(n);`,
            a: 4,
            e: '«load()» returns a Promise<number>; you need «await» to get the number.',
            fix: 'const n: number = await load();'
          }
        ],
        p: { task: 'Write the ELO expected-score function with full types and a test call.' }
      },
      {
        t: 'Debugging with source maps and the debugger',
        b: R`
Every programmer writes bugs. Good programmers find them quickly. Your tools, from simplest to most powerful:

### 1. console helpers
~~~typescript
const players = [
  { player: "Ada", rating: 1850 },
  { player: "Boris", rating: 1720 },
];
console.table(players);   // prints a neat table in the terminal
console.assert(players.length === 2, "expected two players");   // silent when true
console.error("Something odd happened");   // goes to the error stream
~~~

### 2. The debugger statement and breakpoints
~~~typescript
function average(xs: number[]): number {
  let sum = 0;
  for (const x of xs) sum += x;
  debugger;   // pauses here when a debugger is attached; ignored otherwise
  return sum / xs.length;
}
console.log(average([1500, 1700]));   // 1600
~~~
A **breakpoint** is a place where the program pauses so you can inspect every variable. In VS Code you click left of a line number to set one, then start debugging with F5. You can step over lines, step into functions and watch values change — like replaying a game move by move.

### 3. Source maps
The code that runs is compiled JavaScript, but you want errors and breakpoints to point at your «.ts» lines. A **source map** connects the two.

~~~bash
npx tsc --sourceMap                       # writes app.js and app.js.map
node --enable-source-maps dist/app.js     # stack traces show .ts files and lines
node --inspect-brk dist/app.js            # pause on start; attach Chrome DevTools or VS Code
~~~
Set «"sourceMap": true» in tsconfig.json so it happens on every build.

### A debugging routine
1. Reproduce the bug reliably. 2. Read the error and stack trace. 3. Form a guess. 4. Check it with a breakpoint or a log. 5. Fix, then add a test so it never returns.`,
        m: ['Changing code at random instead of forming and testing a hypothesis.', 'Debugging compiled JavaScript without source maps and getting lost in line numbers.', 'Leaving «debugger» statements and noisy logs in committed code.'],
        s: 'Use console.log/table/assert for quick checks, breakpoints and the «debugger» statement for deep inspection, and source maps so errors point at TypeScript lines. Debug methodically: reproduce, read, guess, check, fix, test.',
        p: { task: 'Add a breakpoint inside a loop in one of your programs, run it under the VS Code debugger, and watch a variable change on each pass.' },
        q: [
          { k: 'mc', q: 'What does a source map do?', o: ['Links compiled JavaScript back to the original TypeScript lines', 'Makes code run faster', 'Draws a map of your folders', 'Removes types'], a: 0, e: 'Debuggers and stack traces use it to show .ts positions.' },
          { k: 'mc', q: 'What does the «debugger;» statement do when no debugger is attached?', o: ['Nothing', 'Crashes the program', 'Prints the stack', 'Stops the program forever'], a: 0, e: 'It only pauses when a debugging tool is listening.' },
          {
            k: 'out',
            code: R`console.assert(1 + 1 === 2, "maths is broken");
console.log("after assert");`,
            o: ['after assert', 'maths is broken\nafter assert', 'Assertion failed: maths is broken', 'true\nafter assert'],
            a: 0,
            e: '«console.assert» prints only when the condition is false.'
          },
          { k: 'fill', q: 'Run compiled code so stack traces point at the TypeScript lines.', code: 'node ___ dist/app.js', a: ['--enable-source-maps'], e: 'Node reads the .map files when this flag is set.' },
          {
            k: 'bug',
            code: R`function average(xs: number[]): number {
  let sum = 0;
  for (let i = 1; i < xs.length; i++) sum += xs[i];
  return sum / xs.length;
}
console.log(average([2, 4, 6]));`,
            a: 3,
            e: 'The loop starts at index 1 and skips the first number, so the average is 10/3 instead of 4.',
            fix: '  for (let i = 0; i < xs.length; i++) sum += xs[i];'
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`interface Settings { time: number; increment: number }
function update(s: Settings, c: Partial<Settings>): Settings {
  return { ...s, ...c };
}
const s = update({ time: 300, increment: 0 }, { increment: 2 });
console.log(s.time, s.increment);`,
        o: ['300 2', '300 0', 'undefined 2', '2 300'],
        a: 0,
        e: 'Later spread properties win, so only increment changes.'
      },
      { k: 'mc', q: 'Which of these produces real JavaScript code when compiled?', o: ['enum', 'type alias', 'interface', 'a union of literals'], a: 0, e: 'Enums compile to objects; the others are erased.' },
      { k: 'fill', q: 'Turn the list of players into a list of names.', code: R`const players = [{ player: "Ada" }, { player: "Boris" }];
const names = players.___(p => p.player);`, a: ['map'], e: '«map» transforms each element.' },
      {
        k: 'out',
        code: R`const r = [3, 8, 5];
console.log(r.some(x => x > 7), r.every(x => x > 3), r.indexOf(5));`,
        o: ['true false 2', 'true true 2', 'false false 2', 'true false 3'],
        a: 0,
        e: '8 > 7 so some is true; 3 is not > 3 so every is false; 5 sits at index 2.'
      },
      {
        k: 'bug',
        code: R`class RatingError extends Error {}
function check(r: number) {
  if (r < 0) throw RatingError("negative");
  return r;
}`,
        a: 3,
        e: 'Classes must be created with «new»; calling a class like a function is an error.',
        fix: '  if (r < 0) throw new RatingError("negative");'
      },
      { k: 'mc', q: 'What do schema libraries such as Zod give you?', o: ['Runtime validation and a matching TypeScript type from one definition', 'Faster compilation', 'A new syntax for loops', 'Automatic database migrations'], a: 0, e: 'You define the schema once; it validates data and infers the type.' },
      {
        k: 'out',
        code: R`const parsed = JSON.parse('{"a":1,"b":[2,3]}');
console.log(parsed.b.length + parsed.a);`,
        o: ['3', '6', '21', '4'],
        a: 0,
        e: 'b has two elements; 2 + 1 = 3.'
      },
      { k: 'fill', q: 'Import only the type, so nothing remains in the compiled JavaScript.', code: 'import ___ { Player } from "./types.js";', a: ['type'], e: '«import type» is erased completely.' },
      { k: 'mc', q: 'Which keyword makes a function available to other modules?', o: ['export', 'public', 'module', 'global'], a: 0, e: 'Only exported names can be imported elsewhere.' },
      {
        k: 'bug',
        code: R`async function wait(): Promise<string> {
  return "done";
}
async function main() {
  const msg = wait();
  console.log(msg.toUpperCase());
}`,
        a: 5,
        e: 'Without «await», «msg» is a Promise<string>, which has no toUpperCase method.',
        fix: '  const msg = await wait();'
      },
      { k: 'mc', q: 'What is a breakpoint?', o: ['A marked line where the debugger pauses the program', 'A line that always throws', 'A compiler setting', 'A type of loop'], a: 0, e: 'While paused you can inspect variables and step through code.' },
      {
        k: 'out',
        code: R`try {
  console.log("a");
  throw new Error("b");
} catch (e) {
  console.log(e instanceof Error ? e.message : "?");
} finally {
  console.log("c");
}`,
        o: ['a\nb\nc', 'a\nc', 'b\nc', 'a\nb'],
        a: 0,
        e: 'The try prints a, the catch prints the message b, and finally always prints c.'
      },
      { k: 'mc', q: 'Which utility type picks only some keys?', o: ['Pick', 'Omit', 'Partial', 'Record'], a: 0, e: 'Pick<T, K>.' },
      { k: 'mc', q: 'A value from «JSON.parse» should be typed as…', o: ['unknown, then validated', 'any forever', 'never', 'string'], a: 0, e: 'Treat outside data as unknown.' }
    ]
  });
})();
