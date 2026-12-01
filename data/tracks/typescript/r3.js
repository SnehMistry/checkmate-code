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
          { k: 'fill', q: 'Constrain T to things with a length.', code: 'function f<T ___ { length: number }>(x: T) {}', a: ['extends'], e: 'Constraints use extends.' }
        ],
        p: { task: 'Write a generic «Queue<T>» class with enqueue, dequeue and size.' }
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
        m: ['Turning off «strict» to get rid of errors.', 'Committing the compiled «dist» folder by accident.', 'Tests that only check types compile, not behaviour.'],
        s: 'Configure tsconfig with strict on, rely on .d.ts files for library types, and test with Vitest or Jest.',
        q: [
          { k: 'mc', q: 'What does a «.d.ts» file contain?', o: ['Type declarations only', 'Compiled JavaScript', 'Test data', 'CSS'], a: 0, e: 'Declaration files describe shapes, not behaviour.' },
          { k: 'mc', q: 'Which option should almost always be true in new projects?', o: ['strict', 'allowJs', 'noEmit', 'sourceMap'], a: 0, e: 'strict enables the most valuable checks.' },
          { k: 'mc', q: 'For equal ratings, what is the ELO expected score?', o: ['0.5', '1', '0', '400'], a: 0, e: '1 / (1 + 10^0) = 0.5.' }
        ],
        p: { task: 'Write two Vitest tests for a «pieceValue» function.' }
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
          { k: 'mc', q: 'What is the minimum number of knight moves from a1 to b3?', o: ['1', '2', '3', '0'], a: 0, e: 'a1 to b3 is a single L-shaped jump.' }
        ],
        p: { task: 'Use the BFS function to compute the knight distance from a1 to h8 (answer: 6).' }
      }
    ],
    exam: [
      { k: 'mc', q: 'What does «K extends PropertyKey» allow?', o: ['string, number or symbol keys', 'only strings', 'any object', 'only numbers'], a: 0, e: 'PropertyKey = string | number | symbol.' },
      { k: 'mc', q: 'An abstract method must be…', o: ['implemented in subclasses', 'static', 'private', 'async'], a: 0, e: 'Abstract members have no body.' }
    ]
  });
})();
