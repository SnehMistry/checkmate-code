/* TypeScript — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('typescript', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Classes and generics',
        b: R`
~~~typescript
abstract class Piece {
  constructor(public readonly color: "w" | "b", protected value: number) {}
  abstract symbol(): string;
  worth(): number { return this.value; }
}

class Rook extends Piece {
  constructor(color: "w" | "b") { super(color, 5); }
  symbol() { return this.color === "w" ? "♖" : "♜"; }
}

interface Movable { moveTo(square: string): void }
class Knight extends Piece implements Movable {
  constructor(color: "w" | "b") { super(color, 3); }
  symbol() { return "♞"; }
  moveTo(square: string) { console.log("Knight to", square); }
}
~~~
Parameter properties («public readonly color») declare and assign a field in one go.

### Generics: types with parameters
~~~typescript
function first<T>(items: T[]): T | undefined {
  return items[0];
}
const m = first(["e4", "d4"]);   // string | undefined
const n = first([1, 2]);         // number | undefined

class Stack<T> {
  private items: T[] = [];
  push(x: T) { this.items.push(x); }
  pop(): T | undefined { return this.items.pop(); }
}
const undo = new Stack<string>();

function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;   // constraint
}
~~~`,
        m: ['Using «any[]» instead of a generic «T[]».', 'Over-complicated generics that nobody can read.', 'Forgetting «abstract» methods must be implemented by subclasses.'],
        s: 'Classes support access modifiers, abstract members and interfaces; generics write reusable, type-safe code with constraints via «extends».',
        q: [
          { k: 'mc', q: 'What is «T» in «function first<T>(x: T[])»?', o: ['A type parameter', 'A variable', 'A class', 'The return value'], a: 0, e: 'Generics take types as parameters.' },
          { k: 'mc', q: 'Which modifier allows access from subclasses but not outside?', o: ['protected', 'private', 'public', 'readonly'], a: 0, e: 'protected members are visible to subclasses.' },
          { k: 'fill', q: 'Constrain T to things with a length.', code: 'function f<T ___ { length: number }>(x: T) {}', a: ['extends'], e: 'Constraints use extends.' },
          {
            k: 'out',
            code: R`class Stack<T> {
  private items: T[] = [];
  push(x: T): void { this.items.push(x); }
  pop(): T | undefined { return this.items.pop(); }
  get size(): number { return this.items.length; }
}
const s = new Stack<string>();
s.push("e4"); s.push("e5"); s.push("Nf3");
s.pop();
console.log(s.size, s.pop());`,
            o: ['2 e5', '3 Nf3', '2 Nf3', '1 e5'],
            a: 0,
            e: 'The first pop removes "Nf3" leaving two items; the second pop returns "e5" (size is read before it).'
          },
          {
            k: 'bug',
            code: R`abstract class Piece {
  abstract symbol(): string;
}
class Bishop extends Piece {
  symbl() { return "♝"; }
}`,
            a: 5,
            e: 'The misspelt method means Bishop never implements the abstract «symbol» method.',
            fix: '  symbol() { return "♝"; }'
          }
        ],
        p: { task: 'Write a generic «Queue<T>» class with enqueue, dequeue and size.' }
      },
      {
        t: 'Class features: private fields, getters and static members',
        b: R`
Classes have more tools than fields and methods. These help you hide details and expose a clean surface — the way a chess clock shows the time but hides its wiring.

~~~typescript
class Clock {
  static readonly DEFAULT_SECONDS = 300;   // belongs to the class, not to each clock
  #remaining: number;                      // truly private, even at runtime
  private moves = 0;                       // private to the type checker only

  constructor(seconds: number = Clock.DEFAULT_SECONDS) {
    this.#remaining = seconds;
  }
  get remaining(): number {                // a getter: read it like a property
    return this.#remaining;
  }
  tick(seconds: number): void {
    this.#remaining = Math.max(0, this.#remaining - seconds);
    this.moves++;
  }
}
const c = new Clock();
c.tick(20);
console.log(c.remaining, Clock.DEFAULT_SECONDS);   // 280 300
// c.#remaining = 999;   // ❌ not accessible outside the class
~~~

### private vs #private
- «private» is checked only by TypeScript; in the compiled JavaScript the field is an ordinary property.
- «#name» is a JavaScript private field: it cannot be reached from outside, even at runtime.

### Inheritance and override
~~~typescript
class Piece {
  constructor(readonly symbol: string) {}
  describe(): string { return "piece " + this.symbol; }
}
class Queen extends Piece {
  constructor() { super("Q"); }
  override describe(): string {
    return super.describe() + " (worth 9)";
  }
}
console.log(new Queen().describe());   // piece Q (worth 9)
~~~
The «override» keyword says "I mean to replace a parent method". With the «noImplicitOverride» option, TypeScript insists on it, which catches typos in method names. Setters («set name(v) {…}») pair with getters to validate values as they are assigned.`,
        m: ['Accessing a static member through «this» inside an instance method — use the class name.', 'Assuming «private» hides data at runtime; use «#fields» if that matters.', 'Adding getters and setters for every field "just because" — plain public fields are fine when no logic is needed.'],
        s: 'Use «static» for class-level values, «#fields» or «private» to hide state, getters and setters for computed or validated properties, and «override» to make method replacement explicit.',
        p: { task: 'Write a «Scoreboard» class with a private map of player scores, an «add(player, points)» method, a «leader» getter, and a static «MAX_PLAYERS» constant.' },
        q: [
          {
            k: 'out',
            code: R`class Counter {
  static created = 0;
  #count = 0;
  constructor() { Counter.created++; }
  get value(): number { return this.#count; }
  inc(): this { this.#count++; return this; }
}
const a = new Counter().inc().inc();
new Counter();
console.log(a.value, Counter.created);`,
            o: ['2 2', '2 1', '1 2', '0 2'],
            a: 0,
            e: '«a» was incremented twice, and two Counter objects were created in total.'
          },
          { k: 'mc', q: 'What is the difference between «private x» and «#x»?', o: ['«#x» is also private at runtime; «private» is only checked by TypeScript', 'There is no difference', '«private» is faster', '«#x» can be read from outside'], a: 0, e: '#fields are a JavaScript feature enforced by the engine.' },
          { k: 'mc', q: 'A «static» member belongs to…', o: ['the class itself', 'each instance', 'the parent class only', 'the module'], a: 0, e: 'You access it as «ClassName.member».' },
          { k: 'fill', q: 'Make «area» readable like a property.', code: R`class Rect {
  constructor(private w: number, private h: number) {}
  ___ area(): number { return this.w * this.h; }
}`, a: ['get'], e: 'A getter is declared with «get».' },
          {
            k: 'bug',
            code: R`class Board {
  static size = 8;
  squares(): number {
    return this.size * this.size;
  }
}`,
            a: 4,
            e: '«size» is static, so it lives on «Board», not on «this».',
            fix: '    return Board.size * Board.size;'
          }
        ]
      },
      {
        t: 'Functional programming in TypeScript',
        b: R`
TypeScript supports a **functional** style alongside classes. The key ideas:
- **Pure functions**: the same input always gives the same output, with no side effects (no printing, no changing outside variables).
- **Immutability**: create new values instead of changing old ones.
- **Higher-order functions**: functions that take or return other functions, like «map» and «filter».

~~~typescript
type Move = { readonly from: string; readonly to: string };

const toText = (m: Move): string => m.from + m.to;   // pure

const moves: readonly Move[] = [
  { from: "e2", to: "e4" },
  { from: "g1", to: "f3" },
];
const added = [...moves, { from: "f1", to: "c4" }];  // a new array; «moves» is untouched
console.log(added.map(toText).join(" "));   // e2e4 g1f3 f1c4
console.log(moves.length);                  // 2
~~~

### Composing functions
~~~typescript
const compose = <A, B, C>(f: (b: B) => C, g: (a: A) => B) => (x: A): C => f(g(x));

const double = (n: number) => n * 2;
const label = (n: number) => "Score: " + n;
const doubledLabel = compose(label, double);
console.log(doubledLabel(21));   // Score: 42
~~~
Generics keep the types flowing: TypeScript knows «doubledLabel» takes a number and returns a string.

### Why bother?
Pure functions are easy to test (no setup), easy to reason about, and safe to reuse. «readonly» arrays and properties, «Readonly<T>» and «as const» let the compiler enforce immutability. A practical rule: keep a pure core of logic and push side effects (files, network, printing) to the edges.`,
        m: ['Mutating an argument inside a function that looks pure.', 'Thinking «const» makes an object immutable — it only fixes the variable.', 'Building long chains of clever one-liners that are hard to read; name the steps.'],
        s: 'Write pure functions, avoid mutation with spreads and «readonly», and build behaviour from small higher-order functions. TypeScript\'s generics and readonly types keep this style safe.',
        p: { task: 'Write a pure function «applyMove(board: readonly string[], from: number, to: number): string[]» that returns a new board array without changing the original.' },
        q: [
          {
            k: 'out',
            code: R`const pipeline = [(n: number) => n + 1, (n: number) => n * 10];
const result = pipeline.reduce((acc, fn) => fn(acc), 4);
console.log(result);`,
            o: ['50', '41', '14', '45'],
            a: 0,
            e: '4 + 1 = 5, then 5 × 10 = 50.'
          },
          { k: 'mc', q: 'Which best describes a pure function?', o: ['Same input gives same output, with no side effects', 'A function with no parameters', 'A function written in a class', 'A function that never returns'], a: 0, e: 'Purity means predictable and side-effect free.' },
          { k: 'mc', q: 'What does the type «readonly number[]» prevent?', o: ['Calling mutating methods like push or assigning to indexes', 'Reading the elements', 'Using map and filter', 'Passing it to functions'], a: 0, e: 'Readonly arrays have no mutating methods in their type.' },
          { k: 'fill', q: 'Complete the type of the function parameter.', code: R`function twice(f: (n: number) => ___, x: number): number {
  return f(f(x));
}`, a: ['number'], e: '«f» takes a number and must return a number so it can be applied again.' },
          {
            k: 'bug',
            code: R`function addMove(moves: readonly string[], m: string): readonly string[] {
  const copy = moves;
  copy.push(m);
  return copy;
}`,
            a: 2,
            e: '«copy» is the same readonly array, so «push» is not allowed. Make a real copy.',
            fix: '  const copy = [...moves];'
          }
        ]
      },
      {
        t: 'npm, packages and project layout',
        b: R`
Real projects use other people's code (packages) and need a clear folder structure. **npm** (installed with Node.js) manages both. pnpm and Yarn are popular alternatives that use the same «package.json».

### package.json
~~~text
{
  "name": "chess-tools",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "build": "tsc",
    "test": "vitest run",
    "start": "node dist/index.js"
  },
  "dependencies": { "zod": "^3.23.8" },
  "devDependencies": { "typescript": "^5.6.3", "vitest": "^2.1.4", "@types/node": "^22.9.0" }
}
~~~
- **dependencies** are needed when the program runs; **devDependencies** only while developing (compiler, test runner, type packages).
- «^5.6.3» means "5.6.3 or any later 5.x version".
- **package-lock.json** records the exact versions installed. Commit it so everyone gets the same tree; «npm ci» installs exactly that.
- Run scripts with «npm run build» or «npm test».

### A typical layout
~~~text
chess-tools/
  package.json
  tsconfig.json
  src/
    index.ts        entry point
    rating.ts
    board.ts
  test/
    rating.test.ts
  dist/             compiled output (not committed)
~~~

### Modules inside the project
~~~typescript
// src/rating.ts
export function expectedScore(a: number, b: number): number {
  return 1 / (1 + 10 ** ((b - a) / 400));
}
~~~

~~~typescript
// src/index.ts
import { expectedScore } from "./rating.js";
console.log(expectedScore(1600, 1600).toFixed(2));   // 0.50
~~~
With «"module": "NodeNext"», relative imports use the «.js» extension of the *compiled* file, even though the source file is «rating.ts».`,
        m: ['Putting the compiler or test runner in «dependencies» instead of «devDependencies».', 'Not committing package-lock.json, so builds differ between machines.', 'Committing «node_modules» or «dist» — list them in .gitignore.'],
        s: 'package.json lists dependencies, devDependencies and scripts; the lockfile pins exact versions; keep sources in «src», tests in «test» and compiled output in «dist». With NodeNext, import «./file.js».',
        p: { task: 'Create a project with «npm init -y», add TypeScript and Vitest as dev dependencies, a «build» and «test» script, and a «src/index.ts» that imports a function from «src/rating.ts».' },
        q: [
          { k: 'mc', q: 'Where should «typescript» and «vitest» usually be listed?', o: ['devDependencies', 'dependencies', 'peerDependencies', 'scripts'], a: 0, e: 'They are needed to build and test, not to run the shipped program.' },
          { k: 'mc', q: 'What does the version range «^5.6.3» allow?', o: ['5.6.3 or any later 5.x version', 'Exactly 5.6.3', 'Any version at all', 'Only 5.6.x patches'], a: 0, e: 'The caret allows minor and patch updates within the same major version.' },
          {
            k: 'out',
            code: R`const version = "5.6.3";
const [major, minor] = version.split(".").map(Number);
console.log(major, minor + 1);`,
            o: ['5 7', '5 6', '5.6 7', '5 61'],
            a: 0,
            e: 'After «map(Number)» the parts are numbers, so 6 + 1 is 7.'
          },
          { k: 'fill', q: 'Run the "build" script from package.json.', code: 'npm run ___', a: ['build'], e: '«npm run <name>» runs a script.' },
          {
            k: 'bug',
            code: R`// src/index.ts, compiled with "module": "NodeNext" in an ES module package
import { expectedScore } from "./rating";
console.log(expectedScore(1500, 1500));`,
            a: 2,
            e: 'In NodeNext ES modules, relative imports need an explicit file extension: the compiled «.js» name.',
            fix: 'import { expectedScore } from "./rating.js";'
          }
        ]
      },
      {
        t: 'Modules, config and testing',
        b: R`
### tsconfig.json essentials
~~~text
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "strict": true,
    "outDir": "dist",
    "noUncheckedIndexedAccess": true
  },
  "include": ["src"]
}
~~~

### Declaration files
«.d.ts» files describe the types of JavaScript code. Libraries ship them so TypeScript users get autocomplete.

~~~typescript
// elo.d.ts — describes a plain JavaScript module for TypeScript users
export declare function expected(a: number, b: number): number;
export declare const K_FACTOR: number;
~~~

### Testing
Vitest and Jest work with TypeScript directly:

~~~typescript
import { describe, it, expect } from "vitest";
import { expected } from "./rating.js";

describe("expected score", () => {
  it("is 0.5 for equal ratings", () => {
    expect(expected(1500, 1500)).toBe(0.5);
  });
  it("favours the stronger player", () => {
    expect(expected(1800, 1400)).toBeGreaterThan(0.9);
  });
});
~~~

You can even test types: «expectTypeOf(first([1])).toEqualTypeOf<number | undefined>()».`,
        m: ['Turning off «strict» to get rid of errors.', 'Committing the compiled «dist» folder by accident.', 'Tests that only check types compile, not behaviour.'],
        s: 'Configure tsconfig with strict on, rely on .d.ts files for library types, and test with Vitest or Jest.',
        q: [
          { k: 'mc', q: 'What does a «.d.ts» file contain?', o: ['Type declarations only', 'Compiled JavaScript', 'Test data', 'CSS'], a: 0, e: 'Declaration files describe shapes, not behaviour.' },
          { k: 'mc', q: 'Which option should almost always be true in new projects?', o: ['strict', 'allowJs', 'noEmit', 'sourceMap'], a: 0, e: 'strict enables the most valuable checks.' },
          { k: 'mc', q: 'For equal ratings, what is the ELO expected score?', o: ['0.5', '1', '0', '400'], a: 0, e: '1 / (1 + 10^0) = 0.5.' },
          { k: 'fill', q: 'Check that a number equals exactly 0.5.', code: 'expect(expected(1500, 1500)).___(0.5);', a: ['toBe', 'toEqual', 'toStrictEqual'], e: '«toBe» compares primitive values exactly.' },
          {
            k: 'bug',
            code: R`import { it, expect } from "vitest";
function add(a: number, b: number) { return a + b; }
it("adds two numbers", () => {
  expect(add(2, 2)).toBe(5);
});`,
            a: 4,
            e: 'The test expects the wrong value, so it fails even though «add» is correct.',
            fix: '  expect(add(2, 2)).toBe(4);'
          }
        ],
        p: { task: 'Write two Vitest tests for a «pieceValue» function.' }
      },
      {
        t: 'Testing in depth with Vitest',
        b: R`
Types catch one kind of mistake; tests catch the rest. **Vitest** is a fast test runner that understands TypeScript out of the box (Jest is the other common choice). Test files usually end in «.test.ts».

### Many cases, one test
~~~typescript
import { describe, it, expect } from "vitest";
import { squareColour } from "./board.js";

describe("squareColour", () => {
  it.each([
    ["a1", "dark"],
    ["h1", "light"],
    ["e4", "light"],
    ["d4", "dark"],
  ])("%s is %s", (square, colour) => {
    expect(squareColour(square)).toBe(colour);
  });

  it("rejects squares off the board", () => {
    expect(() => squareColour("z9")).toThrow("Invalid square");
  });
});
~~~
Note the arrow function in the last test: «toThrow» needs a function to call, so the error happens *inside* «expect».

### Mocks
A **mock** is a fake function that records how it was called. Use one to test code that talks to the outside world without really sending anything.

~~~typescript
import { it, expect, vi } from "vitest";

interface Notifier { send(msg: string): void }
function announceResult(n: Notifier, result: string): void {
  n.send("Game over: " + result);
}

it("sends the result", () => {
  const send = vi.fn();
  announceResult({ send }, "1-0");
  expect(send).toHaveBeenCalledWith("Game over: 1-0");
  expect(send).toHaveBeenCalledTimes(1);
});
~~~

### Running tests
~~~bash
npx vitest          # watch mode: re-runs on every save
npx vitest run      # run once (use this in CI)
~~~

### Good habits
- **Arrange, act, assert**: set up, do one thing, check the result.
- Use «toBe» for numbers and strings, «toEqual» for objects and arrays (it compares contents).
- Test behaviour, not private details, so you can refactor freely.
- Writing the test first (**test-driven development**) helps you design clear APIs.`,
        m: ['Using «toBe» on objects, which compares identity, not contents — use «toEqual».', 'Writing «expect(fn()).toThrow()», which throws before expect can catch it.', 'Tests that depend on each other or on the order they run in.'],
        s: 'Vitest runs «.test.ts» files with describe/it/expect; «it.each» covers many cases, «vi.fn()» creates mocks, «toEqual» compares contents and «toThrow» needs a function. Run «vitest run» in CI.',
        p: { task: 'Write Vitest tests for «pieceValue(piece)» with «it.each» covering all six pieces, plus a test that an unknown piece throws.' },
        q: [
          { k: 'mc', q: 'What does «vi.fn()» create?', o: ['A mock function that records its calls', 'A new test file', 'A real network request', 'A type definition'], a: 0, e: 'You can then assert how the mock was called.' },
          { k: 'mc', q: 'What is «it.each» for?', o: ['Running the same test with several sets of inputs', 'Running every test file', 'Looping inside production code', 'Skipping a test'], a: 0, e: 'It turns a table of cases into separate tests.' },
          {
            k: 'out',
            code: R`function assertEqual(actual: unknown, expected: unknown, label: string): void {
  console.log((actual === expected ? "PASS " : "FAIL ") + label);
}
assertEqual(2 + 2, 4, "adds");
assertEqual("e4".length, 3, "length");`,
            o: ['PASS adds\nFAIL length', 'PASS adds\nPASS length', 'FAIL adds\nFAIL length', 'PASS adds'],
            a: 0,
            e: '"e4" has length 2, not 3, so the second check fails.'
          },
          { k: 'fill', q: 'Assert that parsing bad input throws.', code: 'expect(() => parse("??")).___("Invalid");', a: ['toThrow', 'toThrowError'], e: '«toThrow» calls the function and checks the error message.' },
          {
            k: 'bug',
            code: R`it("throws on bad input", () => {
  expect(parseMove("zz")).toThrow();
});`,
            a: 2,
            e: '«parseMove» runs (and throws) before «expect» is called. Wrap it in a function.',
            fix: '  expect(() => parseMove("zz")).toThrow();'
          }
        ]
      },
      {
        t: 'Algorithms with types',
        b: R`
Types make algorithms self-documenting:

~~~typescript
function binarySearch(arr: readonly number[], target: number): number {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const v = arr[mid]!;          // ! because noUncheckedIndexedAccess
    if (v === target) return mid;
    if (v < target) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}

function groupBy<T, K extends PropertyKey>(items: T[], key: (t: T) => K): Record<K, T[]> {
  const out = {} as Record<K, T[]>;
  for (const it of items) (out[key(it)] ??= []).push(it);
  return out;
}
~~~

### Graphs: knight moves with BFS
Breadth-first search finds the fewest moves for a knight between two squares:

~~~typescript
type Sq = [number, number];
function knightDistance(from: Sq, to: Sq): number {
  const jumps: Sq[] = [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
  const seen = new Set([from.join()]);
  let frontier: Sq[] = [from];
  for (let d = 0; frontier.length; d++) {
    const next: Sq[] = [];
    for (const [f, r] of frontier) {
      if (f === to[0] && r === to[1]) return d;
      for (const [df, dr] of jumps) {
        const s: Sq = [f + df, r + dr];
        if (s[0] < 0 || s[0] > 7 || s[1] < 0 || s[1] > 7 || seen.has(s.join())) continue;
        seen.add(s.join()); next.push(s);
      }
    }
    frontier = next;
  }
  return -1;
}
~~~`,
        m: ['Sorting numbers with «.sort()» and no compare function.', 'Using arrays as Set keys — arrays compare by identity; convert to strings.', 'Recursion without a base case.'],
        s: 'Typed algorithms document themselves; BFS finds shortest paths; generics like groupBy stay reusable.',
        q: [
          { k: 'mc', q: 'Which search finds the fewest knight moves between squares?', o: ['Breadth-first search', 'Depth-first search', 'Binary search', 'Bubble sort'], a: 0, e: 'BFS explores by distance, so the first hit is the shortest path.' },
          { k: 'mc', q: 'Why use «s.join()» as a Set key instead of the array?', o: ['Arrays are compared by reference, strings by value', 'Sets cannot hold arrays', 'It is faster to type', 'TypeScript requires it'], a: 0, e: 'Two equal arrays are different objects.' },
          { k: 'mc', q: 'What is the minimum number of knight moves from a1 to b3?', o: ['1', '2', '3', '0'], a: 0, e: 'a1 to b3 is a single L-shaped jump.' },
          {
            k: 'out',
            code: R`function binarySearch(arr: readonly number[], target: number): number {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}
console.log(binarySearch([2, 5, 8, 13, 21], 13), binarySearch([2, 5, 8], 4));`,
            o: ['3 -1', '4 -1', '3 0', '13 -1'],
            a: 0,
            e: '13 is at index 3; 4 is not in the array, so -1.'
          },
          { k: 'fill', q: 'Sort numbers in ascending order.', code: R`const nums = [3, 10, 2];
const sorted = [...nums].sort((a, b) => a ___ b);`, a: ['-'], e: 'A negative result puts a first, so «a - b» sorts ascending.' },
          {
            k: 'bug',
            code: R`function factorial(n: number): number {
  if (n === 0) return 0;
  return n * factorial(n - 1);
}
console.log(factorial(5));`,
            a: 2,
            e: 'The base case must return 1; returning 0 makes every result 0.',
            fix: '  if (n === 0) return 1;'
          }
        ],
        p: { task: 'Use the BFS function to compute the knight distance from a1 to h8 (answer: 6).' }
      },
      {
        t: 'Big O and sorting algorithms',
        b: R`
**Big O notation** describes how the work an algorithm does grows as the input grows. It ignores small details and keeps the shape:
- **O(1)** — constant: reading «arr[5]», «map.get(key)», «set.has(x)».
- **O(log n)** — halving each step: binary search.
- **O(n)** — one pass: «arr.includes(x)», summing a list.
- **O(n log n)** — good general sorting, such as merge sort or the built-in «sort».
- **O(n²)** — a loop inside a loop over the same data: comparing every pair.

Doubling the input doubles O(n) work but quadruples O(n²) work. On a big dataset that is the difference between a blitz game and a correspondence game.

### Insertion sort — O(n²), simple
~~~typescript
function insertionSort(xs: number[]): number[] {
  const a = [...xs];
  for (let i = 1; i < a.length; i++) {
    const v = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > v) {
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = v;
  }
  return a;
}
console.log(insertionSort([5, 2, 9, 1]).join(" "));   // 1 2 5 9
~~~

### Merge sort — O(n log n), generic
~~~typescript
function mergeSort<T>(xs: readonly T[], cmp: (a: T, b: T) => number): T[] {
  if (xs.length <= 1) return [...xs];
  const mid = Math.floor(xs.length / 2);
  const left = mergeSort(xs.slice(0, mid), cmp);
  const right = mergeSort(xs.slice(mid), cmp);
  const out: T[] = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    out.push(cmp(left[i], right[j]) <= 0 ? left[i++] : right[j++]);
  }
  return out.concat(left.slice(i), right.slice(j));
}
const byRating = mergeSort([{ n: "A", r: 1800 }, { n: "B", r: 1500 }], (a, b) => a.r - b.r);
console.log(byRating[0].n);   // B
~~~
The generic «T» and the compare function make it work for any data, fully typed.

### In practice
Use the built-in «sort» (O(n log n), and stable since ES2019) with a compare function. Big wins usually come from choosing the right structure: replacing repeated «array.includes» (O(n)) with a «Set» (O(1) on average) turns an O(n²) loop into O(n).`,
        m: ['Calling «includes» or «find» inside a loop over a large array, creating hidden O(n²) work.', 'Optimising tiny inputs where Big O does not matter — measure first.', 'Forgetting that recursion depth and extra arrays cost memory too.'],
        s: 'Big O describes growth: O(1), O(log n), O(n), O(n log n), O(n²). Insertion sort is simple but O(n²); merge sort and the built-in sort are O(n log n). Picking the right data structure is often the biggest win.',
        p: { task: 'Write a function that reports whether an array has any duplicate, first with two nested loops (O(n²)) and then with a Set (O(n)). Time both on an array of 20,000 numbers.' },
        q: [
          { k: 'mc', q: 'What is the time complexity of binary search on a sorted array?', o: ['O(log n)', 'O(n)', 'O(n²)', 'O(1)'], a: 0, e: 'It halves the search range each step.' },
          { k: 'mc', q: 'Two nested loops that each go over all n items are…', o: ['O(n²)', 'O(n)', 'O(log n)', 'O(2n)'], a: 0, e: 'n × n steps.' },
          {
            k: 'out',
            code: R`let steps = 0;
for (let n = 64; n > 1; n = Math.floor(n / 2)) steps++;
console.log(steps);`,
            o: ['6', '64', '32', '7'],
            a: 0,
            e: '64 → 32 → 16 → 8 → 4 → 2 → 1 is six halvings: log₂ 64 = 6.'
          },
          { k: 'fill', q: 'Choose the structure with O(1) average membership checks.', code: 'const seen = new ___<string>();', a: ['Set', 'Map'], e: '«Set.has» is constant time on average, unlike «Array.includes».' },
          {
            k: 'bug',
            code: R`function sumPairs(xs: number[]): number {
  let total = 0;
  for (let i = 0; i < xs.length; i++)
    for (let j = i + 1; j < xs.length; i++)
      total += xs[i] * xs[j];
  return total;
}`,
            a: 4,
            e: 'The inner loop increments «i» instead of «j», so it never ends properly.',
            fix: '    for (let j = i + 1; j < xs.length; j++)'
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`abstract class Shape {
  abstract area(): number;
  describe(): string { return "area " + this.area(); }
}
class Square extends Shape {
  side: number;
  constructor(side: number) { super(); this.side = side; }
  area(): number { return this.side * this.side; }
}
console.log(new Square(3).describe());`,
        o: ['area 9', 'area 6', 'area undefined', 'area 3'],
        a: 0,
        e: 'The base method calls the subclass\'s «area», which returns 3 × 3.'
      },
      { k: 'fill', q: 'Declare the type parameter.', code: R`function last<___>(xs: T[]): T | undefined {
  return xs[xs.length - 1];
}`, a: ['T'], e: 'The type parameter list names T before it is used.' },
      {
        k: 'bug',
        code: R`class Piece {
  constructor(readonly value: number) {}
}
class Rook extends Piece {
  constructor() { super(); }
}`,
        a: 5,
        e: 'The parent constructor needs a «value» argument.',
        fix: '  constructor() { super(5); }'
      },
      { k: 'mc', q: 'Which array method changes the original array?', o: ['sort', 'map', 'filter', 'slice'], a: 0, e: 'sort works in place; the others return new arrays.' },
      {
        k: 'out',
        code: R`const words = ["rook", "pawn", "king"];
const result = words.filter(w => w !== "pawn").map(w => w[0].toUpperCase()).join("");
console.log(result, words.length);`,
        o: ['RK 3', 'RPK 3', 'RK 2', 'rk 3'],
        a: 0,
        e: '"pawn" is filtered out, the first letters are upper-cased, and the original array is unchanged.'
      },
      { k: 'mc', q: 'What does «npm ci» do?', o: ['Installs exactly the versions in package-lock.json, starting clean', 'Publishes the package', 'Runs the tests', 'Upgrades every dependency'], a: 0, e: 'It is the reproducible install used in CI.' },
      { k: 'fill', q: 'Add Vitest as a development-only dependency.', code: 'npm install --save-___ vitest', a: ['dev'], e: '«--save-dev» records it under devDependencies.' },
      { k: 'mc', q: 'Which tsconfig option sets the folder for compiled JavaScript?', o: ['outDir', 'rootDir', 'include', 'baseUrl'], a: 0, e: 'outDir is where tsc writes its output.' },
      {
        k: 'out',
        code: R`const nums = [5, 3, 8, 1];
let swaps = 0;
for (let i = 0; i < nums.length; i++) {
  for (let j = 0; j < nums.length - 1 - i; j++) {
    if (nums[j] > nums[j + 1]) {
      const t = nums[j]; nums[j] = nums[j + 1]; nums[j + 1] = t;
      swaps++;
    }
  }
}
console.log(nums.join(","), swaps);`,
        o: ['1,3,5,8 4', '1,3,5,8 3', '1,3,5,8 6', '8,5,3,1 4'],
        a: 0,
        e: 'Bubble sort swaps each out-of-order pair once: (5,3), (8,1), (5,1), (3,1).'
      },
      { k: 'mc', q: 'In testing, what is a mock?', o: ['A fake stand-in that records how it was used', 'A test that always passes', 'A slow integration test', 'A compiler warning'], a: 0, e: 'Mocks replace real dependencies such as network calls.' },
      {
        k: 'bug',
        code: R`import { it, expect } from "vitest";
it("copies the position", () => {
  const pos = { file: "e", rank: 4 };
  expect({ ...pos }).toBe(pos);
});`,
        a: 4,
        e: 'The copy is a different object, so «toBe» (identity) fails; compare contents with «toEqual».',
        fix: '  expect({ ...pos }).toEqual(pos);'
      },
      { k: 'mc', q: 'What is the time complexity of «arr.includes(x)» on an array of n items?', o: ['O(n)', 'O(1)', 'O(log n)', 'O(n²)'], a: 0, e: 'It may have to check every element.' },
      { k: 'mc', q: 'What does «K extends PropertyKey» allow?', o: ['string, number or symbol keys', 'only strings', 'any object', 'only numbers'], a: 0, e: 'PropertyKey = string | number | symbol.' },
      { k: 'mc', q: 'An abstract method must be…', o: ['implemented in subclasses', 'static', 'private', 'async'], a: 0, e: 'Abstract members have no body.' }
    ]
  });
})();
