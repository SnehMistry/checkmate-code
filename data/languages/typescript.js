/* TypeScript — full track (quiz-based; the compiler is too large to bundle for free in the browser). */
(function () {
  var R = String.raw;
  CC.registerTrack({
    id: 'typescript', name: 'TypeScript', lang: 'typescript',
    ranks: [
      /* ============ ♙ PAWN ============ */
      { title: 'First moves', lessons: [
        { t: 'What is TypeScript?',
          b: R`
**TypeScript** is JavaScript plus **types**. You write «.ts» files, the TypeScript compiler («tsc») checks them for mistakes, then outputs plain JavaScript that runs anywhere.

~~~typescript
const greeting: string = "Hello, World!";
console.log(greeting);
~~~

Think of types as labels on boxes: «string», «number», «boolean». If you try to put a rook in a box labelled "pawns only", TypeScript stops you *before* the game starts.

### Running TypeScript
~~~bash
npm install --save-dev typescript
npx tsc --init          # creates tsconfig.json
npx tsc hello.ts        # compiles to hello.js
node hello.js
~~~
Or paste code into the free [TypeScript Playground](https://www.typescriptlang.org/play). Modern Node.js versions can also run many «.ts» files directly by stripping the types.

### Why it is so popular
Editors use types to autocomplete, refactor safely and show errors as you type. Large teams (and large codebases) find it much easier to change code safely.`,
          m: ["Thinking types exist at runtime — they are erased when compiled to JavaScript.", "Ignoring red squiggles in the editor; they are bugs found for free.", "Forgetting that every valid JavaScript program is (almost always) valid TypeScript."],
          s: "TypeScript adds static types to JavaScript; «tsc» checks and compiles «.ts» to «.js»; types disappear at runtime.",
          q: [
            { k: 'mc', q: 'What does the TypeScript compiler produce?', o: ['Plain JavaScript', 'Machine code', 'Python', 'WebAssembly only'], a: 0, e: 'tsc type-checks then emits JavaScript.' },
            { k: 'mc', q: 'Do TypeScript types exist when the program runs?', o: ['No, they are erased', 'Yes, they are checked at runtime', 'Only in browsers', 'Only for numbers'], a: 0, e: 'Types are a compile-time tool only.' },
            { k: 'fill', q: 'Annotate the variable as text.', code: R`const move: ___ = "e4";`, a: ['string'], e: 'Text has the type «string».' }
          ],
          p: { task: 'Open the TypeScript Playground, paste the hello example, then change the value to a number and read the error message.' } },

        { t: 'Basic types and inference',
          b: R`
~~~typescript
let player: string = "Ada";
let rating: number = 1450;
let isChampion: boolean = false;
let moves: string[] = ["e4", "e5"];
let square: [string, number] = ["e", 4];   // tuple

// Type inference: TypeScript works out the type for you
let opening = "Sicilian";   // inferred as string
// opening = 5;             // ❌ Type 'number' is not assignable to type 'string'.
~~~

### Special types
- «any» — turns off checking (avoid it).
- «unknown» — "could be anything", but you must check before using it (safe).
- «null» and «undefined» — with «strict» mode on, you must handle them explicitly.
- «never» — a value that can never happen (e.g. a function that always throws).

### Literal and union types
~~~typescript
type Color = "white" | "black";
let toMove: Color = "white";
// toMove = "red";   // ❌ not one of the allowed values

let id: string | number = 42;
id = "player-42";    // ✅ both allowed
~~~`,
          m: ["Using «any» to silence errors — you lose all protection.", "Annotating everything when inference already knows the type.", "Turning off «strict» mode — keep it on in new projects."],
          s: "Core types: string, number, boolean, arrays, tuples. Let inference work, prefer «unknown» to «any», and use unions and literal types to model choices.",
          q: [
            { k: 'mc', q: 'What type does TypeScript infer for «let x = 10»?', o: ['number', 'any', '10', 'int'], a: 0, e: 'With «let», the literal widens to number.' },
            { k: 'mc', q: 'Which type forces you to check a value before using it?', o: ['unknown', 'any', 'never', 'void'], a: 0, e: 'unknown is the type-safe counterpart of any.' },
            { k: 'bug', code: R`type Piece = "pawn" | "rook";
let p: Piece = "pawn";
p = "dragon";`, a: 3, e: '"dragon" is not part of the Piece union.', fix: 'p = "rook";' }
          ],
          p: { task: 'Write a type «Result» that can only be "1-0", "0-1" or "1/2-1/2", and a variable of that type.' } },

        { t: 'Operators, strings and template types',
          b: R`
TypeScript uses all of JavaScript's operators and string methods — but now the editor knows what methods exist on each value.

~~~typescript
const name: string = "queen";
console.log(name.toUpperCase());   // ✅ autocompleted
// name.toFixed(2);                // ❌ Property 'toFixed' does not exist on type 'string'.

const total: number = 7 / 2;       // 3.5
const whole = Math.floor(total);   // 3
~~~

### Template literals and template literal types
~~~typescript
type File = "a" | "b" | "c";
type Rank = 1 | 2 | 3;
type Square = ` + '`${File}${Rank}`' + R`;   // "a1" | "a2" | ... | "c3"

const s: Square = "b2";    // ✅
// const t: Square = "d9"; // ❌
~~~

### Type assertions
Sometimes you know more than the compiler: «const el = document.getElementById("board") as HTMLCanvasElement;». Use sparingly — an assertion is a promise you must keep.`,
          m: ["Using «as» to force a type that is wrong — the compiler trusts you and the bug appears at runtime.", "Calling number methods on strings and vice versa.", "Forgetting «Math.floor» when you need whole numbers."],
          s: "Operators work like JavaScript, but methods are type-checked. Template literal types can generate string unions; assertions with «as» should be rare.",
          q: [
            { k: 'mc', q: 'What happens with «const n: number = "5" * 2;»?', o: ['Compile error: the left side must be a number', 'n is 10', 'n is "52"', 'Runtime error only'], a: 0, e: 'TypeScript forbids arithmetic on strings even though JavaScript would coerce.' },
            { k: 'mc', q: 'What does «as» do?', o: ['Tells the compiler to treat a value as a type', 'Converts the value at runtime', 'Creates a copy', 'Imports a module'], a: 0, e: 'Assertions only affect type checking.' },
            { k: 'fill', q: 'A function that returns nothing has return type…', code: R`function log(msg: string): ___ { console.log(msg); }`, a: ['void'], e: 'void means no useful return value.' }
          ],
          p: { task: 'Create a template literal type for all 64 squares using File = "a" | … | "h" and Rank = 1 | … | 8.' } }
      ], exam: [
        { k: 'mc', q: 'Which is the safest choice for a value of unknown shape from JSON?', o: ['unknown', 'any', 'never', 'object as any'], a: 0, e: 'unknown forces checks before use.' },
        { k: 'mc', q: 'Which declares an array of numbers?', o: ['«number[]»', '«[number]»', '«array<num>»', '«numbers»'], a: 0, e: '«number[]» (or «Array<number>»).' }
      ]},

      /* ============ ♘ KNIGHT ============ */
      { title: 'Control the board', lessons: [
        { t: 'Narrowing: conditions with types',
          b: R`
When a value could be several types, «if» checks **narrow** it:

~~~typescript
function describe(x: string | number) {
  if (typeof x === "string") {
    return x.toUpperCase();   // here x is string
  }
  return x.toFixed(1);        // here x is number
}
~~~

### Discriminated unions
Give each variant a common "tag" field:

~~~typescript
type Move =
  | { kind: "normal"; from: string; to: string }
  | { kind: "castle"; side: "king" | "queen" }
  | { kind: "promote"; to: string; piece: "Q" | "R" | "B" | "N" };

function notation(m: Move): string {
  switch (m.kind) {
    case "normal":  return m.from + "-" + m.to;
    case "castle":  return m.side === "king" ? "O-O" : "O-O-O";
    case "promote": return m.to + "=" + m.piece;
  }
}
~~~
If you add a new kind and forget a case, TypeScript can warn you — especially with an exhaustive check using «never».

### Optional chaining and nullish coalescing
~~~typescript
const city = player.address?.city ?? "Unknown";
~~~`,
          m: ["Using «==» instead of «===».", "Accessing a property that only exists on one union member without narrowing.", "Using the non-null assertion «!» to hide a real null problem."],
          s: "Narrow unions with typeof, instanceof, «in» and tag fields; discriminated unions plus switch make complex data safe.",
          q: [
            { k: 'mc', q: 'Inside «if (typeof x === "number")», x is…', o: ['number', 'string | number', 'unknown', 'any'], a: 0, e: 'The typeof check narrows the union.' },
            { k: 'mc', q: 'In a discriminated union, the shared field (like «kind») is called…', o: ['the discriminant / tag', 'the generic', 'the decorator', 'the prototype'], a: 0, e: 'It tells TypeScript which variant you have.' },
            { k: 'bug', code: R`function len(x: string | string[] | null) {
  if (x === null) return 0;
  return x.length;
}
const n: string = len("abc");`, a: 5, e: 'len returns a number, but it is assigned to a string variable.', fix: 'const n: number = len("abc");' }
          ],
          p: { task: 'Write «area(shape)» for a union of { kind: "square"; size: number } and { kind: "circle"; r: number }.' } },

        { t: 'Loops and typed arrays',
          b: R`
Loops are the same as in JavaScript — but the loop variable gets a type automatically.

~~~typescript
const ratings: number[] = [1500, 1720, 1610];
let total = 0;
for (const r of ratings) {   // r: number
  total += r;
}
const avg = total / ratings.length;

const names = ["Ada", "Boris"];               // string[]
const upper = names.map(n => n.toUpperCase()); // string[]
const strong = ratings.filter(r => r > 1600);  // number[]
~~~

### readonly
~~~typescript
const files: readonly string[] = ["a", "b", "c"];
// files.push("d");  // ❌ Property 'push' does not exist on type 'readonly string[]'.
const FILES = ["a", "b", "c"] as const;  // readonly ["a", "b", "c"]
type FileLetter = typeof FILES[number]; // "a" | "b" | "c"
~~~

### Records
«Record<K, V>» types an object used as a dictionary:
~~~typescript
const values: Record<string, number> = { pawn: 1, rook: 5 };
~~~`,
          m: ["Using «for...in» on arrays (it yields string keys).", "Mutating arrays you meant to keep constant — use «readonly».", "Indexing a Record and assuming the key exists (enable «noUncheckedIndexedAccess» for extra safety)."],
          s: "Loop variables are typed automatically; map/filter keep types; «readonly» and «as const» protect data; «Record» types dictionaries.",
          q: [
            { k: 'mc', q: 'What is the type of «[1, 2, 3].map(n => n + "")»?', o: ['string[]', 'number[]', 'any[]', '(string | number)[]'], a: 0, e: 'The callback returns strings.' },
            { k: 'mc', q: 'What does «as const» do to an array literal?', o: ['Makes it a readonly tuple of literal types', 'Makes it const at runtime only', 'Converts it to a Set', 'Nothing'], a: 0, e: 'It freezes the literal types for the compiler.' },
            { k: 'fill', q: 'Type an object mapping piece names to values.', code: R`const v: ___<string, number> = { rook: 5 };`, a: ['Record'], e: 'Record<K, V> describes a dictionary.' }
          ],
          p: { task: 'Use «as const» to create the 8 files and derive a FileLetter type from it.' } },

        { t: 'Typed functions',
          b: R`
~~~typescript
function pieceValue(piece: string): number {
  const values: Record<string, number> = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9 };
  return values[piece] ?? 0;
}

const add = (a: number, b: number = 10): number => a + b;   // default
function greet(name: string, title?: string): string {     // optional
  return title ? title + " " + name : name;
}
function sum(...nums: number[]): number {                   // rest
  return nums.reduce((a, b) => a + b, 0);
}
~~~

### Function types
~~~typescript
type Evaluator = (fen: string) => number;
const naive: Evaluator = fen => fen.length;
~~~

### Overloads (briefly)
You can declare several call signatures for one function when the return type depends on the input — but unions or generics are usually simpler.`,
          m: ["Leaving parameters untyped (implicitly «any») — turn on «noImplicitAny» (part of strict).", "Putting optional parameters before required ones.", "Returning different types from different branches by accident — annotate the return type."],
          s: "Annotate parameters and (usually) return types; use optional «?», defaults and rest parameters; describe callbacks with function types.",
          q: [
            { k: 'mc', q: 'Which parameter is optional?', o: ['«title?: string»', '«title: string?»', '«?title: string»', '«title: optional string»'], a: 0, e: 'The ? goes after the name.' },
            { k: 'mc', q: 'What is the type of «(a: number) => a > 0»?', o: ['(a: number) => boolean', '(a: number) => number', 'boolean', 'Function'], a: 0, e: 'Comparisons return boolean.' },
            { k: 'bug', code: R`function area(w: number, h: number): number {
  if (w < 0) return "invalid";
  return w * h;
}`, a: 2, e: 'The function promises a number but returns a string on line 2.', fix: '  if (w < 0) return 0;' }
          ],
          p: { task: 'Type a function «applyTwice(fn, x)» where fn takes and returns a number.' } }
      ], exam: [
        { k: 'mc', q: 'Which strict-mode option reports untyped parameters?', o: ['noImplicitAny', 'allowJs', 'esModuleInterop', 'skipLibCheck'], a: 0, e: 'noImplicitAny forbids implicit any.' },
        { k: 'mc', q: 'How do you narrow a «Date | string» to Date?', o: ['«x instanceof Date»', '«typeof x === "date"»', '«x is Date»', '«x as Date» always'], a: 0, e: 'instanceof checks the class.' }
      ]},

      /* ============ ♗ BISHOP ============ */
      { title: 'Long diagonals', lessons: [
        { t: 'Interfaces and object types',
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
          m: ["Duplicating similar interfaces instead of using Pick/Omit.", "Excess property errors surprise beginners: object literals must not have unknown extra fields.", "Forgetting that «readonly» is shallow."],
          s: "Describe object shapes with interfaces or type aliases, mark optional and readonly fields, and reuse shapes with utility types.",
          q: [
            { k: 'mc', q: 'What does «Partial<Player>» do?', o: ['Makes every field optional', 'Removes all fields', 'Makes fields readonly', 'Picks the first field'], a: 0, e: 'Partial marks all properties as optional.' },
            { k: 'mc', q: 'Which keyword prevents a property from being reassigned?', o: ['readonly', 'const', 'final', 'static'], a: 0, e: 'readonly applies to properties.' },
            { k: 'fill', q: 'Create a type with every Player field except id.', code: R`type NewPlayer = ___<Player, "id">;`, a: ['Omit'], e: 'Omit removes keys.' }
          ],
          p: { task: 'Define an interface «Game» (white, black, result, moves: string[]) and a function that returns the number of moves.' } },

        { t: 'Errors and runtime validation',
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
          m: ["Trusting that «JSON.parse» returns the shape you expect.", "Casting with «as Player» instead of checking.", "Assuming «e» in a catch block is an Error."],
          s: "Types do not exist at runtime: validate external data with type guards or schema libraries, and narrow «unknown» errors.",
          q: [
            { k: 'mc', q: 'What does the return type «x is Player» mean?', o: ['It is a type guard that narrows x when true', 'It converts x to a Player', 'It throws if x is not a Player', 'It is a comment'], a: 0, e: 'User-defined type guards narrow the argument.' },
            { k: 'mc', q: 'In strict mode, what is the type of «e» in «catch (e)»?', o: ['unknown', 'Error', 'any', 'string'], a: 0, e: 'useUnknownInCatchVariables is part of strict.' },
            { k: 'mc', q: 'Why validate API responses at runtime?', o: ['Types are erased, so the compiler cannot see real data', 'TypeScript requires it to compile', 'It speeds up fetch', 'Browsers demand it'], a: 0, e: 'Only runtime checks can verify outside data.' }
          ],
          p: { task: 'Write a type guard «isSquare(s: string): s is Square» using a regular expression.' } },

        { t: 'Async code, files and modules',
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
          m: ["Forgetting that async functions return «Promise<T>», not «T».", "Missing «@types/...» packages, which leads to 'any' everywhere.", "Using «as» on fetched JSON without validation."],
          s: "Type async functions as «Promise<T>», use Node's typed «fs/promises», install @types packages, and use «import type» for type-only imports.",
          q: [
            { k: 'mc', q: 'What is the return type of an async function that returns a number?', o: ['Promise<number>', 'number', 'async number', 'Future<number>'], a: 0, e: 'async always wraps in a Promise.' },
            { k: 'mc', q: 'What does «import type» do?', o: ['Imports only types, erased from the JS output', 'Imports a class', 'Imports a JSON file', 'Imports at runtime only'], a: 0, e: 'Type-only imports leave no trace in compiled JS.' },
            { k: 'fill', q: 'Which package provides types for Node.js?', code: R`npm install --save-dev ___`, a: ['@types/node'], e: 'DefinitelyTyped publishes @types/node.' }
          ],
          p: { task: 'Write the ELO expected-score function with full types and a test call.' } }
      ], exam: [
        { k: 'mc', q: 'Which utility type picks only some keys?', o: ['Pick', 'Omit', 'Partial', 'Record'], a: 0, e: 'Pick<T, K>.' },
        { k: 'mc', q: 'A value from «JSON.parse» should be typed as…', o: ['unknown, then validated', 'any forever', 'never', 'string'], a: 0, e: 'Treat outside data as unknown.' }
      ]},

      /* ============ ♖ ROOK ============ */
      { title: 'Open files', lessons: [
        { t: 'Classes and generics',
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
          m: ["Using «any[]» instead of a generic «T[]».", "Over-complicated generics that nobody can read.", "Forgetting «abstract» methods must be implemented by subclasses."],
          s: "Classes support access modifiers, abstract members and interfaces; generics write reusable, type-safe code with constraints via «extends».",
          q: [
            { k: 'mc', q: 'What is «T» in «function first<T>(x: T[])»?', o: ['A type parameter', 'A variable', 'A class', 'The return value'], a: 0, e: 'Generics take types as parameters.' },
            { k: 'mc', q: 'Which modifier allows access from subclasses but not outside?', o: ['protected', 'private', 'public', 'readonly'], a: 0, e: 'protected members are visible to subclasses.' },
            { k: 'fill', q: 'Constrain T to things with a length.', code: R`function f<T ___ { length: number }>(x: T) {}`, a: ['extends'], e: 'Constraints use extends.' }
          ],
          p: { task: 'Write a generic «Queue<T>» class with enqueue, dequeue and size.' } },

        { t: 'Modules, config and testing',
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

### Testing
Vitest and Jest work with TypeScript directly:

~~~typescript
import { describe, it, expect } from "vitest";
import { expected } from "./rating";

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
          m: ["Turning off «strict» to get rid of errors.", "Committing the compiled «dist» folder by accident.", "Tests that only check types compile, not behaviour."],
          s: "Configure tsconfig with strict on, rely on .d.ts files for library types, and test with Vitest or Jest.",
          q: [
            { k: 'mc', q: 'What does a «.d.ts» file contain?', o: ['Type declarations only', 'Compiled JavaScript', 'Test data', 'CSS'], a: 0, e: 'Declaration files describe shapes, not behaviour.' },
            { k: 'mc', q: 'Which option should almost always be true in new projects?', o: ['strict', 'allowJs', 'noEmit', 'sourceMap'], a: 0, e: 'strict enables the most valuable checks.' },
            { k: 'mc', q: 'For equal ratings, what is the ELO expected score?', o: ['0.5', '1', '0', '400'], a: 0, e: '1 / (1 + 10^0) = 0.5.' }
          ],
          p: { task: 'Write two Vitest tests for a «pieceValue» function.' } },

        { t: 'Algorithms with types',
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
          m: ["Sorting numbers with «.sort()» and no compare function.", "Using arrays as Set keys — arrays compare by identity; convert to strings.", "Recursion without a base case."],
          s: "Typed algorithms document themselves; BFS finds shortest paths; generics like groupBy stay reusable.",
          q: [
            { k: 'mc', q: 'Which search finds the fewest knight moves between squares?', o: ['Breadth-first search', 'Depth-first search', 'Binary search', 'Bubble sort'], a: 0, e: 'BFS explores by distance, so the first hit is the shortest path.' },
            { k: 'mc', q: 'Why use «s.join()» as a Set key instead of the array?', o: ['Arrays are compared by reference, strings by value', 'Sets cannot hold arrays', 'It is faster to type', 'TypeScript requires it'], a: 0, e: 'Two equal arrays are different objects.' },
            { k: 'mc', q: 'What is the minimum number of knight moves from a1 to b3?', o: ['1', '2', '3', '0'], a: 0, e: 'a1 to b3 is a single L-shaped jump.' }
          ],
          p: { task: 'Use the BFS function to compute the knight distance from a1 to h8 (answer: 6).' } }
      ], exam: [
        { k: 'mc', q: 'What does «K extends PropertyKey» allow?', o: ['string, number or symbol keys', 'only strings', 'any object', 'only numbers'], a: 0, e: 'PropertyKey = string | number | symbol.' },
        { k: 'mc', q: 'An abstract method must be…', o: ['implemented in subclasses', 'static', 'private', 'async'], a: 0, e: 'Abstract members have no body.' }
      ]},

      /* ============ ♕ QUEEN ============ */
      { title: 'Command the centre', lessons: [
        { t: 'Advanced types: mapped and conditional',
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
type Getters<T> = { [K in keyof T as ` + '`get${Capitalize<string & K>}`' + R`]: () => T[K] };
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
          m: ["Writing clever types nobody else can maintain.", "Confusing «extends» in generics (constraint) with «extends» in conditional types (test).", "Using these tools when a simple interface would do."],
          s: "keyof, indexed access, mapped and conditional types (with infer) let you derive types from other types; «satisfies» checks without widening.",
          q: [
            { k: 'mc', q: 'What is «keyof { a: 1; b: 2 }»?', o: ['"a" | "b"', '1 | 2', 'string', 'object'], a: 0, e: 'keyof gives the union of property names.' },
            { k: 'mc', q: 'What does «infer U» do inside a conditional type?', o: ['Captures part of a type into a new type variable', 'Imports a type', 'Runs code', 'Creates a union'], a: 0, e: 'infer extracts a type from a matched pattern.' },
            { k: 'mc', q: 'What is ElementOf<number[]> using the definition above?', o: ['number', 'number[]', 'never', 'unknown'], a: 0, e: 'number[] matches (infer U)[] with U = number.' }
          ],
          p: { task: 'Write a mapped type «Nullable<T>» that allows null for every property.' } },

        { t: 'Async concurrency and performance',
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
          m: ["Firing thousands of requests at once — limit concurrency.", "Thinking types make code faster at runtime — they do not.", "Very deep recursive types that slow the editor."],
          s: "Runtime performance = JavaScript performance. Use Promise.all with concurrency limits, Workers for CPU work, and incremental builds for compiler speed.",
          q: [
            { k: 'mc', q: 'Do TypeScript types make the program run faster?', o: ['No — they are erased', 'Yes, always', 'Only in Node', 'Only with strict'], a: 0, e: 'Types do not exist at runtime.' },
            { k: 'mc', q: 'Why limit concurrency when calling an API?', o: ['To avoid overloading servers and hitting rate limits', 'Promises require it', 'It makes types simpler', 'To use more memory'], a: 0, e: 'Unbounded parallelism can overwhelm services.' },
            { k: 'mc', q: 'Which tool is commonly used to strip types very quickly?', o: ['esbuild', 'ESLint', 'Prettier', 'npm audit'], a: 0, e: 'esbuild (and SWC) transpile without full type-checking.' }
          ],
          p: { task: 'Explain in one sentence why «mapLimit» never runs more than «limit» tasks at a time.' } },

        { t: 'Design patterns and architecture',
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
          m: ["Optional fields everywhere instead of discriminated unions.", "Mixing up IDs of different entities because they are all plain strings.", "Classes that create their own dependencies, making testing hard."],
          s: "Model states with discriminated unions, brand IDs, inject dependencies through interfaces, and share types across the stack.",
          q: [
            { k: 'mc', q: 'What does "make illegal states unrepresentable" mean?', o: ['Design types so invalid combinations cannot compile', 'Throw errors everywhere', 'Use any to avoid errors', 'Write more comments'], a: 0, e: 'Types prevent nonsense states.' },
            { k: 'mc', q: 'Branded types help you…', o: ['Avoid mixing values with the same base type', 'Run faster', 'Style the UI', 'Encrypt IDs'], a: 0, e: 'A PlayerId cannot be passed where a GameId is required.' },
            { k: 'mc', q: 'Injecting a GameRepo interface makes GameService…', o: ['Easy to test with a fake repo', 'Slower', 'Impossible to compile', 'Global'], a: 0, e: 'You can swap implementations.' }
          ],
          p: { task: 'Model a chess clock state as a discriminated union: "stopped", "running" (who, remaining ms) and "flagged" (who).' } }
      ], exam: [
        { k: 'mc', q: 'What does «satisfies» do?', o: ['Checks a value against a type without changing its inferred type', 'Casts the value', 'Validates at runtime', 'Exports the type'], a: 0, e: 'satisfies keeps precise inference.' },
        { k: 'mc', q: 'Which construct evaluates «T extends U ? X : Y»?', o: ['A conditional type', 'A mapped type', 'A generic constraint', 'A type guard'], a: 0, e: 'That is the conditional type syntax.' }
      ]},

      /* ============ ♔ KING ============ */
      { title: 'Rule the board', lessons: [
        { t: 'Tooling and best practices',
          b: R`
- **strict: true** always; consider «noUncheckedIndexedAccess» and «exactOptionalPropertyTypes».
- **typescript-eslint** for linting, **Prettier** for formatting.
- Run «tsc --noEmit» in CI to type-check without building.
- Prefer inference for locals; annotate public function signatures.
- Avoid «any»; when unavoidable, isolate it and leave a comment.
- Prefer «unknown» + validation (e.g. Zod) at boundaries.
- Keep types close to the code that uses them; export shared domain types from one module.

~~~bash
npm install --save-dev typescript typescript-eslint eslint prettier
npx tsc --noEmit
~~~

### Migrating JavaScript
Rename files one at a time, enable «allowJs» and «checkJs», and fix errors gradually. You can also add types with JSDoc comments without renaming files.`,
          m: ["Sprinkling «as any» to make errors disappear.", "Not type-checking in CI.", "Huge «types.ts» files that every module imports."],
          s: "Strict mode, typescript-eslint, Prettier, «tsc --noEmit» in CI, minimal any, and validation at the edges make up professional TypeScript.",
          q: [
            { k: 'mc', q: 'Which command type-checks without writing output files?', o: ['«tsc --noEmit»', '«tsc --watch»', '«tsc --init»', '«npm run build»'], a: 0, e: '--noEmit only checks.' },
            { k: 'mc', q: 'How can you add types to a JS file without renaming it?', o: ['JSDoc comments with checkJs', 'Adding .d.ts to its name', 'It is impossible', 'Using eval'], a: 0, e: 'TypeScript reads JSDoc annotations.' },
            { k: 'mc', q: 'Where should «unknown» data be validated?', o: ['At boundaries (APIs, files, user input)', 'Inside every function', 'Never', 'Only in tests'], a: 0, e: 'Validate once at the edge, then trust the types.' }
          ],
          p: { task: 'Write a checklist of five tsconfig/CI settings you would use in a new professional project.' } },

        { t: 'Code review and shipping',
          b: R`
### Reviewing TypeScript
- Are types accurate, or are there sneaky «as» casts and «any»?
- Do unions model the real states?
- Are external inputs validated?
- Is the public API typed clearly (names, return types, docs)?
- Would a discriminated union replace a pile of optional fields?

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
          m: ["Shipping a library without its «.d.ts» files.", "Making breaking type changes in a minor version.", "Approving PRs that silence the compiler with casts."],
          s: "Review types as carefully as logic, ship declarations with libraries, and respect semver for type changes.",
          q: [
            { k: 'mc', q: 'Changing a function\'s parameter type from string to number in a library is…', o: ['A breaking change (major version)', 'A patch', 'Not a change', 'A minor feature'], a: 0, e: 'Callers\' code would stop compiling.' },
            { k: 'mc', q: 'Which tsconfig option generates .d.ts files?', o: ['declaration', 'sourceMap', 'strict', 'noEmit'], a: 0, e: 'declaration: true emits declaration files.' },
            { k: 'mc', q: 'A PR adds «data as any as Player». A good review asks…', o: ['Can we validate the data instead of casting?', 'Can we add more any?', 'Nothing — it compiles', 'Why use TypeScript?'], a: 0, e: 'Double casts hide real risks.' }
          ],
          p: { task: 'Sketch the public API (function names and types) of a small «elo» library.' } },

        { t: 'Interview preparation',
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
          m: ["Saying TypeScript checks types at runtime.", "Confusing nominal and structural typing.", "Forgetting the «never» exhaustive-check trick."],
          s: "Know interface vs type, any/unknown/never, generics, structural typing, utility types and exhaustive checks — and practise explaining them.",
          q: [
            { k: 'mc', q: 'TypeScript\'s type system is mainly…', o: ['Structural', 'Nominal', 'Dynamic', 'Duck-free'], a: 0, e: 'Compatibility is based on shape.' },
            { k: 'mc', q: 'What is «MyReturnType<() => boolean>»?', o: ['boolean', 'void', '() => boolean', 'never'], a: 0, e: 'infer R captures the return type.' },
            { k: 'mc', q: 'Which type has no possible values?', o: ['never', 'unknown', 'void', 'null'], a: 0, e: 'never is the empty type.' }
          ],
          p: { task: 'Implement «MyReadonly<T>» as a mapped type and explain it out loud.' } }
      ], exam: [
        { k: 'mc', q: 'Is «{ name: "x", extra: 1 }» (stored in a variable) assignable to «{ name: string }»?', o: ['Yes — structural typing', 'No — extra property', 'Only with as', 'Only in loose mode'], a: 0, e: 'Excess-property checks apply only to fresh object literals.' },
        { k: 'mc', q: 'What does «assertNever» help with?', o: ['Exhaustive switch checks', 'Runtime speed', 'Formatting', 'Imports'], a: 0, e: 'If a case is missed, the argument is not never and compilation fails.' }
      ]}
    ]
  });
})();
