/* JavaScript — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('javascript', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Classes, prototypes and this',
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
        m: ['Forgetting «new» when creating an instance.', 'Losing «this» when passing a method as a callback (use an arrow or «.bind(this)»).', 'Calling «super» after using «this» in a subclass constructor — super must come first.'],
        s: 'Classes support constructors, methods, getters, static members, private «#fields» and inheritance via «extends»/«super». Arrow functions keep the outer «this».',
        q: [
          {
            k: 'out',
            code: R`class A { hi() { return "A"; } }
class B extends A { hi() { return "B" + super.hi(); } }
console.log(new B().hi());`,
            o: ['BA', 'B', 'AB', 'A'],
            a: 0,
            e: 'B.hi adds "B" before the parent result.'
          },
          { k: 'mc', q: 'What marks a private class field?', o: ['«#name»', '«_name»', '«private name»', '«$name»'], a: 0, e: '«#» fields are truly private in JavaScript classes.' },
          {
            k: 'fill',
            q: 'Fill in the keyword to call the parent constructor.',
            code: R`class Rook extends Piece {
  constructor() { ___("Rook", 5); }
}`,
            a: ['super'],
            e: 'super(...) runs the parent constructor.'
          }
        ],
        p: {
          task: 'Create a «Player» class with a name, a rating (default 800) and a «win()» method that adds 10.',
          code: R`class Player {
  constructor(name, rating = 800) { this.name = name; this.rating = rating; }
  win() { this.rating += 10; return this; }
}
console.log(new Player("Ada").win().win().rating);`
        }
      },
      {
        t: 'Modules, npm and testing',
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
        m: ['Mixing CommonJS «require» and ES «import» in the same file.', 'Committing the «node_modules» folder — add it to .gitignore.', 'Forgetting the «.js» extension in browser module imports.'],
        s: 'Use export/import for modules, npm for packages, and a test runner (Vitest, Jest or node:test) with assertions.',
        q: [
          { k: 'mc', q: 'How do you import a default export named Game?', o: ['«import Game from "./game.js"»', '«import { default } from "./game.js"»', '«require Game»', '«include "./game.js"»'], a: 0, e: 'Default exports are imported without braces.' },
          { k: 'mc', q: 'Which folder should be in .gitignore for npm projects?', o: ['node_modules', 'src', 'tests', 'public'], a: 0, e: 'node_modules can be reinstalled from package.json.' },
          { k: 'fill', q: 'Make a function available to other modules.', code: '___ function castle() {}', a: ['export'], e: 'The export keyword exposes it.' }
        ],
        p: {
          task: 'Write «isValidSquare(s)» and three console.assert tests.',
          code: R`const isValidSquare = s => /^[a-h][1-8]$/.test(s);
console.assert(isValidSquare("e4"));
console.assert(!isValidSquare("z9"));
console.assert(!isValidSquare("e10"));
console.log("all assertions ran");`
        }
      },
      {
        t: 'Algorithms and Big-O',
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
        m: ['Calling «.sort()» on numbers without a compare function.', 'Forgetting that «.sort()» mutates the array (use «toSorted» for a copy).', 'Nested loops over large arrays when a Map would do.'],
        s: 'Know your Big-O, use binary search on sorted data, always pass a compare function to sort numbers, and prefer Set/Map lookups.',
        q: [
          { k: 'out', code: 'console.log([3, 20, 100].sort());', o: ['[ 100, 20, 3 ]', '[ 3, 20, 100 ]', '[ 100, 3, 20 ]', '[ 20, 3, 100 ]'], a: 0, e: 'As strings, "100" < "20" < "3".' },
          { k: 'mc', q: 'Average Big-O of «set.has(x)»?', o: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], a: 0, e: 'Sets are hash-based.' },
          { k: 'mc', q: 'Binary search on 1,000,000 sorted items needs at most about…', o: ['20 comparisons', '1,000 comparisons', '500,000 comparisons', '1,000,000 comparisons'], a: 0, e: 'log₂(1,000,000) ≈ 20.' }
        ],
        p: {
          task: 'Return true if any two numbers sum to the target in O(n) using a Set.',
          code: R`function hasPair(nums, target) {
  const seen = new Set();
  for (const n of nums) {
    if (seen.has(target - n)) return true;
    seen.add(n);
  }
  return false;
}
console.log(hasPair([3, 9, 4, 7], 11), hasPair([1, 2], 9));`
        }
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`const o = { n: "x", f() { return () => this.n; } };
console.log(o.f()());`,
        o: ['x', 'undefined', 'Error', 'f'],
        a: 0,
        e: 'The arrow uses the «this» of f, which is o.'
      },
      { k: 'mc', q: 'What does «toSorted()» do differently from «sort()»?', o: ['Returns a new sorted array without changing the original', 'Sorts in reverse', 'Sorts only numbers', 'Nothing'], a: 0, e: 'toSorted is non-mutating.' }
    ]
  });
})();
