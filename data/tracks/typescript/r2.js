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
          { k: 'fill', q: 'Create a type with every Player field except id.', code: 'type NewPlayer = ___<Player, "id">;', a: ['Omit'], e: 'Omit removes keys.' }
        ],
        p: { task: 'Define an interface «Game» (white, black, result, moves: string[]) and a function that returns the number of moves.' }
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
          { k: 'mc', q: 'Why validate API responses at runtime?', o: ['Types are erased, so the compiler cannot see real data', 'TypeScript requires it to compile', 'It speeds up fetch', 'Browsers demand it'], a: 0, e: 'Only runtime checks can verify outside data.' }
        ],
        p: { task: 'Write a type guard «isSquare(s: string): s is Square» using a regular expression.' }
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
          { k: 'fill', q: 'Which package provides types for Node.js?', code: 'npm install --save-dev ___', a: ['@types/node'], e: 'DefinitelyTyped publishes @types/node.' }
        ],
        p: { task: 'Write the ELO expected-score function with full types and a test call.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which utility type picks only some keys?', o: ['Pick', 'Omit', 'Partial', 'Record'], a: 0, e: 'Pick<T, K>.' },
      { k: 'mc', q: 'A value from «JSON.parse» should be typed as…', o: ['unknown, then validated', 'any forever', 'never', 'string'], a: 0, e: 'Treat outside data as unknown.' }
    ]
  });
})();
