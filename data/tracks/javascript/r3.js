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
          },
          { k: 'out', code: R`class Piece {
  static count = 0;
  constructor() { Piece.count++; }
}
new Piece(); new Piece(); new Piece();
console.log(Piece.count);`, o: ['3', '0', '1', 'undefined'], a: 0, e: 'A static field belongs to the class itself, so all instances share one counter.' },
          {
            k: 'bug',
            code: R`class Clock {
  constructor(seconds) { this.seconds = seconds; }
  tick() { seconds--; }
}
new Clock(60).tick();`,
            a: 3,
            e: 'Inside a method, fields must be reached through «this». A bare «seconds» is an unknown variable (ReferenceError).',
            fix: '  tick() { this.seconds--; }'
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
        t: 'The prototype chain',
        b: R`
Every JavaScript object has a hidden link to another object, its **prototype**. When you read a property the object does not have, JavaScript looks at the prototype, then the prototype's prototype, and so on. This is the **prototype chain**. It ends at «null».

~~~javascript
const piece = {
  describe() { return this.name + " moves " + this.style; }
};
const rook = Object.create(piece);       // rook's prototype is piece
rook.name = "Rook";
rook.style = "in straight lines";
console.log(rook.describe());            // Rook moves in straight lines
console.log(Object.getPrototypeOf(rook) === piece);             // true
console.log(Object.hasOwn(rook, "name"), Object.hasOwn(rook, "describe")); // true false
~~~

«rook» has no «describe» of its own: it borrows it from «piece». Methods are shared, not copied, which saves memory.

### Classes are prototypes in disguise
Before «class» existed (2015), people wrote **constructor functions** and put shared methods on «.prototype». A class does the same thing with nicer syntax:

~~~javascript
function Piece(name) { this.name = name; }
Piece.prototype.hello = function () { return "I am the " + this.name; };
const k = new Piece("king");
console.log(k.hello());                          // I am the king
console.log(k instanceof Piece);                 // true

class Bishop { move() { return "diagonal"; } }
console.log(typeof Bishop);                      // function
console.log(Object.hasOwn(Bishop.prototype, "move")); // true
~~~

### Shadowing and the end of the chain
~~~javascript
const base = { colour: "white" };
const child = Object.create(base);
console.log(child.colour);               // white (found on the prototype)
child.colour = "black";                  // creates an own property that hides base.colour
console.log(child.colour, base.colour);  // black white
console.log(Object.getPrototypeOf(Object.prototype)); // null
~~~

«instanceof» walks the chain looking for a constructor's prototype. Avoid changing built-in prototypes such as «Array.prototype»: other code relies on them.`,
        m: ['Adding methods to built-in prototypes like «Array.prototype», which can clash with future JavaScript features.', 'Using an arrow function for a prototype method, so «this» is not the object.', 'Thinking a class copies methods into every object: they live once on the prototype.'],
        s: 'Objects link to a prototype; missing properties are looked up along the chain until «null». «Object.create» sets the prototype directly, constructor functions use «.prototype», and classes are cleaner syntax for the same mechanism.',
        q: [
          { k: 'out', code: R`const base = { level: 1 };
const a = Object.create(base);
a.level = 2;
console.log(a.level, base.level, Object.getPrototypeOf(a).level);`, o: ['2 1 1', '2 2 2', '1 1 1', '2 1 2'], a: 0, e: 'Assigning creates an own property on a that shadows base.level; base itself is unchanged.' },
          { k: 'mc', q: 'Where does the prototype chain end?', o: ['At null', 'At undefined', 'At the global object', 'It never ends'], a: 0, e: 'Object.prototype\'s prototype is null, which stops the lookup.' },
          { k: 'fill', q: 'Fill in the method that makes a new object whose prototype is «piece».', code: 'const knight = Object.___(piece);', a: ['create'], e: '«Object.create(proto)» returns a new empty object linked to proto.' },
          { k: 'mc', q: 'What does «typeof» return for a class?', o: ['"function"', '"class"', '"object"', '"prototype"'], a: 0, e: 'Classes are special functions under the hood.' },
          {
            k: 'bug',
            code: R`function Knight(name) { this.name = name; }
Knight.prototype.jump = () => this.name + " jumps";
console.log(new Knight("Nf3").jump());`,
            a: 2,
            e: 'Arrow functions do not get their own «this», so «this» is not the knight. Prototype methods must be regular functions.',
            fix: 'Knight.prototype.jump = function () { return this.name + " jumps"; };'
          }
        ],
        p: {
          task: 'Using «Object.create», make a «basePiece» with a «value()» method that returns «this.points», then make a pawn (1) and a queen (9) from it. Check which properties are their own.',
          code: R`const basePiece = { value() { return this.points; } };
const pawn = Object.create(basePiece);
pawn.points = 1;
const queen = Object.create(basePiece);
queen.points = 9;
console.log(pawn.value(), queen.value());
console.log(Object.hasOwn(queen, "points"), Object.hasOwn(queen, "value"));`
        }
      },
      {
        t: 'Functional programming in JavaScript',
        b: R`
JavaScript treats functions as values, so it supports a **functional** style: build programs from small functions that take data and return new data.

### Pure functions
A **pure** function always gives the same output for the same input and changes nothing outside itself (no **side effects** such as printing, changing globals or saving files).

~~~javascript
let total = 0;
const addImpure = n => { total += n; return total; }; // depends on outside state
const add = (a, b) => a + b;                          // pure
console.log(add(2, 3), add(2, 3));                    // 5 5
console.log(addImpure(2), addImpure(2));              // 2 4 (different each time!)
~~~

### Immutability: make new data instead of changing old data
~~~javascript
const board = Object.freeze({ turn: "white", move: 1 });
const next = { ...board, turn: "black" };   // a new object
console.log(board.turn, next.turn);         // white black

const moves = ["e4", "e5"];
const more = [...moves, "Nf3"];             // the original is untouched
console.log(moves.length, more.length);     // 2 3
console.log([3, 1, 2].with(0, 9));          // [ 9, 1, 2 ] (copy with one change)
console.log([3, 1, 2].toSorted());          // [ 1, 2, 3 ]
~~~

«toSorted», «toReversed», «toSpliced» and «with» are copy-making versions of methods that would otherwise change the array.

### Higher-order functions, composition and currying
A **higher-order function** takes or returns a function. «map», «filter» and «reduce» are examples. You can also join small functions into a pipeline:

~~~javascript
const pipe = (...fns) => x => fns.reduce((acc, f) => f(acc), x);
const trim = s => s.trim();
const shout = s => s.toUpperCase();
const exclaim = s => s + "!";
const announce = pipe(trim, shout, exclaim);
console.log(announce("  check  "));        // CHECK!

const multiply = a => b => a * b;          // curried: one argument at a time
const triple = multiply(3);
console.log([1, 2, 3].map(triple));        // [ 3, 6, 9 ]
~~~

Functional code is easy to test (no setup, no hidden state) and easy to reuse. You do not have to go "all in": most JavaScript mixes classes for structure with pure functions for logic.`,
        m: ['Thinking «const» makes an object immutable: it only stops reassignment. Use spread copies or «Object.freeze».', 'Using «map» just to loop for side effects; use «forEach» or for...of when you are not building a new array.', 'Mutating function arguments, which surprises the caller.'],
        s: 'Write pure functions, avoid changing data in place (spread, «with», «toSorted»), and build behaviour from higher-order functions, composition and currying.',
        q: [
          { k: 'out', code: R`const pipe = (...fns) => x => fns.reduce((v, f) => f(v), x);
const run = pipe(n => n + 1, n => n * 10);
console.log(run(2));`, o: ['30', '21', '12', '3'], a: 0, e: 'pipe runs left to right: 2 + 1 = 3, then 3 * 10 = 30.' },
          { k: 'mc', q: 'Which function is pure?', o: ['«const area = (w, h) => w * h;»', '«const log = x => console.log(x);»', '«const next = () => ++counter;»', '«const now = () => Date.now();»'], a: 0, e: 'area depends only on its inputs and has no side effects. The others print, change state or depend on the time.' },
          { k: 'fill', q: 'Fill in the method that makes an object read-only (shallowly).', code: 'const rules = Object.___({ boardSize: 8 });', a: ['freeze'], e: '«Object.freeze» prevents adding, removing or changing its properties.' },
          { k: 'mc', q: 'What does «[1, 2, 3].with(1, 9)» return?', o: ['A new array «[1, 9, 3]»', 'It changes the original to «[1, 9, 3]»', '«[9, 2, 3]»', '«[1, 2, 3, 9]»'], a: 0, e: '«with(index, value)» returns a copy with one item replaced.' },
          {
            k: 'bug',
            code: R`// Must return a NEW array and leave history unchanged
const addMove = (history, move) => {
  const copy = history;
  copy.push(move);
  return copy;
};`,
            a: 3,
            e: '«copy» is just another name for the same array, so push changes history. Make a real copy.',
            fix: '  const copy = [...history];'
          }
        ],
        p: {
          task: 'Write pure functions «addPoints(player, n)» (returns a new player object) and a pipeline that trims, lowercases and splits a move list.',
          code: R`const addPoints = (player, n) => ({ ...player, points: player.points + n });
const ada = { name: "Ada", points: 2 };
const later = addPoints(ada, 1);
console.log(ada.points, later.points);

const pipe = (...fns) => x => fns.reduce((v, f) => f(v), x);
const parseMoves = pipe(s => s.trim(), s => s.toLowerCase(), s => s.split(/\s+/));
console.log(parseMoves("  E4 E5   NF3 ").length);`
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
          { k: 'fill', q: 'Make a function available to other modules.', code: '___ function castle() {}', a: ['export'], e: 'The export keyword exposes it.' },
          {
            k: 'bug',
            code: R`// pieces.js
export function value(p) { return p === "rook" ? 5 : 1; }

// main.js
import value from "./pieces.js";
console.log(value("rook"));`,
            a: 5,
            e: 'value is a named export, not the default export, so it must be imported with braces.',
            fix: 'import { value } from "./pieces.js";'
          },
          { k: 'mc', q: 'Where does «npm install --save-dev vitest» record the package?', o: ['Under «devDependencies» in package.json', 'Under «dependencies»', 'Only in node_modules', 'In a global folder'], a: 0, e: 'Tools needed only while developing (test runners, linters) go in devDependencies.' }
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
        t: 'Projects: package.json and scripts',
        b: R`
Every Node.js project has a «package.json» file at its root. It names the project, lists its **dependencies** (packages it needs) and defines **scripts** (shortcut commands).

~~~text
{
  "name": "chess-clock",
  "version": "1.2.0",
  "type": "module",
  "scripts": {
    "dev": "node --watch src/index.js",
    "test": "node --test",
    "lint": "eslint ."
  },
  "dependencies": { "chess.js": "^1.0.0" },
  "devDependencies": { "eslint": "^9.0.0" }
}
~~~

- «"type": "module"» lets you use «import»/«export» in «.js» files.
- **dependencies** are needed to run the app; **devDependencies** only while developing (tests, linters).
- Run scripts with «npm run dev», «npm run lint». «npm test» and «npm start» work without «run».
- «package-lock.json» records the exact versions installed. Commit it, so everyone gets the same versions.

### Semantic versioning
Versions look like MAJOR.MINOR.PATCH: a **major** change may break your code, a **minor** one adds features, a **patch** fixes bugs. «^1.4.2» means "1.4.2 or any later 1.x"; «~1.4.2» means "1.4.2 or any later 1.4.x". Here is the caret rule as code (simplified: real npm treats 0.x versions more strictly):

~~~javascript
function caretAllows(range, version) {
  const [ma, mi, pa] = range.slice(1).split(".").map(Number);
  const [vMa, vMi, vPa] = version.split(".").map(Number);
  if (vMa !== ma) return false;                       // a new major is never allowed
  return vMi > mi || (vMi === mi && vPa >= pa);
}
console.log(caretAllows("^1.4.2", "1.9.0"));  // true
console.log(caretAllows("^1.4.2", "2.0.0"));  // false (major change)
console.log(caretAllows("^1.4.2", "1.4.1"));  // false (too old)
~~~

### A typical layout
~~~text
chess-clock/
  package.json
  package-lock.json
  .gitignore          (contains node_modules)
  src/
    index.js          (entry point)
    clock.js
  test/
    clock.test.js
~~~

~~~javascript norun
// src/index.js
import { createClock } from "./clock.js";
const minutes = Number(process.env.MINUTES ?? 5);  // settings from environment variables
const clock = createClock(minutes * 60);
console.log("Clock ready:", clock.remaining(), "seconds");
~~~

«npx» runs a package's command without installing it globally, for example «npx eslint .». Other package managers (pnpm, Yarn) use the same «package.json».`,
        m: ['Putting test tools in «dependencies» instead of «devDependencies».', 'Not committing «package-lock.json», so installs differ between machines.', 'Editing files inside «node_modules»: they are overwritten on the next install.'],
        s: '«package.json» describes the project, its dependencies and its scripts. Use semver ranges («^», «~»), commit the lockfile, ignore «node_modules», and keep source in «src/» and tests in «test/».',
        q: [
          { k: 'mc', q: 'Which versions does «^2.3.0» allow?', o: ['2.3.0 and later 2.x versions', 'Only 2.3.0', 'Any version at all', '2.3.x only'], a: 0, e: 'The caret allows minor and patch updates within the same major version.' },
          { k: 'fill', q: 'Fill in the blank to install a linter only for development.', code: 'npm install --save-___ eslint', a: ['dev'], e: '«--save-dev» (or «-D») records it in devDependencies.' },
          { k: 'mc', q: 'In MAJOR.MINOR.PATCH, which number goes up for a breaking change?', o: ['MAJOR', 'MINOR', 'PATCH', 'None of them'], a: 0, e: 'A major bump warns users that code may need changing.' },
          { k: 'out', code: R`const v = "2.13.1".split(".").map(Number);
console.log(v[1] + 1, v.length);`, o: ['14 3', '131 3', '14 5', '3 3'], a: 0, e: 'map(Number) turns the parts into numbers, so 13 + 1 = 14, and there are 3 parts.' },
          {
            k: 'bug',
            code: R`{
  "name": "chess-clock",
  "scripts": {
    "test": "node --test",
  }
}`,
            a: 4,
            e: 'JSON does not allow trailing commas, so npm cannot read this package.json.',
            fix: '    "test": "node --test"'
          }
        ],
        p: {
          task: 'Create a project folder, run «npm init -y», set «"type": "module"», and add «dev» and «test» scripts. Then write a «caretAllows» check for «~» ranges (same major and minor).',
          code: R`function tildeAllows(range, version) {
  const [ma, mi, pa] = range.slice(1).split(".").map(Number);
  const [vMa, vMi, vPa] = version.split(".").map(Number);
  return vMa === ma && vMi === mi && vPa >= pa;
}
console.log(tildeAllows("~1.4.2", "1.4.9"), tildeAllows("~1.4.2", "1.5.0"));`
        }
      },
      {
        t: 'Writing good tests',
        b: R`
A **unit test** runs a small piece of code with known input and checks the output. Good tests let you change code without fear: if something breaks, a test goes red.

### Node's built-in runner
~~~javascript norun
// test/pieces.test.js   (run with: node --test)
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { pieceValue, parseSquare } from "../src/pieces.js";

describe("pieceValue", () => {
  it("knows the rook", () => {
    assert.equal(pieceValue("rook"), 5);
  });
  it("returns 0 for unknown pieces", () => {
    assert.equal(pieceValue("dragon"), 0);
  });
});

describe("parseSquare", () => {
  it("splits a square into file and rank", () => {
    assert.deepEqual(parseSquare("e4"), { file: "e", rank: 4 });   // compares contents
  });
  it("rejects squares off the board", () => {
    assert.throws(() => parseSquare("z9"), RangeError);
  });
});
~~~

«equal» compares with «===». Arrays and objects are different objects even with the same contents, so use «deepEqual» for them. **Vitest** and **Jest** look similar: «expect(x).toBe(5)» and «expect(obj).toEqual({...})».

### What makes a good test
- **Arrange, act, assert**: set up data, call the code, check the result.
- One idea per test, with a name that says what should happen.
- Test the edges: empty input, zero, one item, the largest value, bad input.
- Tests must be **deterministic**: no real network, clock or randomness. Pass those in, or replace them with a fake.

### The idea without a framework
~~~javascript
function parseSquare(s) {
  if (!/^[a-h][1-8]$/.test(s)) throw new RangeError("bad square " + s);
  return { file: s[0], rank: Number(s[1]) };
}
let passed = 0, failed = 0;
function check(name, fn) {
  try { fn(); passed++; } catch (e) { failed++; console.log("FAIL", name, "-", e.message); }
}
check("e4 has rank 4", () => { if (parseSquare("e4").rank !== 4) throw new Error("wrong rank"); });
check("z9 throws", () => {
  try { parseSquare("z9"); } catch { return; }
  throw new Error("no error thrown");
});
console.log(passed + " passed, " + failed + " failed"); // 2 passed, 0 failed
~~~

**Test-driven development** (TDD) flips the order: write a failing test first, write just enough code to pass it, then tidy up. Measure which lines your tests reach with coverage tools such as «vitest --coverage».`,
        m: ['Using «equal» on arrays or objects (it compares identity): use «deepEqual».', 'Forgetting to «await» inside async tests, so the test finishes before the check runs.', 'Tests that depend on each other, the current time or the network, so they fail randomly.'],
        s: 'Write small, deterministic tests with «node:test» (or Vitest/Jest). Arrange, act, assert; use «deepEqual» for objects and «throws» for errors; test edge cases; consider writing the test first.',
        q: [
          { k: 'out', code: R`const a = [1, 2];
const b = [1, 2];
console.log(a === b, JSON.stringify(a) === JSON.stringify(b));`, o: ['false true', 'true true', 'false false', 'true false'], a: 0, e: '=== compares identity; the contents are equal. This is why tests use deepEqual for arrays.' },
          { k: 'mc', q: 'Which assertion should check that a function returns «{ file: "e", rank: 4 }»?', o: ['«assert.deepEqual»', '«assert.equal»', '«assert.ok»', '«assert.throws»'], a: 0, e: 'deepEqual compares the contents of objects and arrays.' },
          { k: 'fill', q: 'Fill in the assertion that passes when the function throws.', code: 'assert.___(() => parseSquare("z9"), RangeError);', a: ['throws'], e: '«assert.throws» runs the function and expects an error.' },
          { k: 'mc', q: 'Why should tests avoid the real clock and network?', o: ['So they give the same result every time', 'Because Node cannot access them', 'To make the code run faster in production', 'Tests are not allowed to import modules'], a: 0, e: 'Deterministic tests fail only when the code is wrong, not because of the time or a slow server.' },
          {
            k: 'bug',
            code: R`test("loads the saved game", async () => {
  const game = loadGame("g1");
  assert.equal(game.moves.length, 40);
});`,
            a: 2,
            e: 'loadGame is async, so without await «game» is a Promise and «game.moves» is undefined.',
            fix: '  const game = await loadGame("g1");'
          }
        ],
        p: {
          task: 'Write «isLegalKingMove(from, to)» (a king moves one square in any direction) and test it: a normal move, staying still, a two-square jump, and a move off the board.',
          code: R`const isLegalKingMove = ([f1, r1], [f2, r2]) =>
  f2 >= 0 && f2 < 8 && r2 >= 0 && r2 < 8 &&
  Math.max(Math.abs(f1 - f2), Math.abs(r1 - r2)) === 1;
console.assert(isLegalKingMove([4, 0], [4, 1]) === true, "one step up");
console.assert(isLegalKingMove([4, 0], [4, 0]) === false, "staying still");
console.assert(isLegalKingMove([4, 0], [4, 2]) === false, "two squares");
console.assert(isLegalKingMove([0, 0], [-1, 0]) === false, "off the board");
console.log("tests done");`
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
          { k: 'mc', q: 'Binary search on 1,000,000 sorted items needs at most about…', o: ['20 comparisons', '1,000 comparisons', '500,000 comparisons', '1,000,000 comparisons'], a: 0, e: 'log₂(1,000,000) ≈ 20.' },
          { k: 'fill', q: 'Fill in the Math function that finds the middle index in binary search.', code: 'const mid = Math.___((lo + hi) / 2);', a: ['floor', 'trunc'], e: 'Indexes must be whole numbers, so round down.' },
          {
            k: 'bug',
            code: R`function hasDuplicate(arr) {
  const seen = new Set();
  for (const x of arr) {
    if (seen.has(x)) return true;
    seen.add(arr);
  }
  return false;
}`,
            a: 5,
            e: 'It adds the whole array to the set instead of the current item, so no duplicate is ever found.',
            fix: '    seen.add(x);'
          }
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
      },
      {
        t: 'Recursion and classic algorithms',
        b: R`
A **recursive** function solves a problem by calling itself on a smaller version of the same problem. Every recursive function needs:
1. A **base case** that stops, and
2. A **recursive case** that moves towards the base case.

~~~javascript
function factorial(n) {
  if (n <= 1) return 1;          // base case
  return n * factorial(n - 1);   // smaller problem
}
console.log(factorial(5));       // 120

function countPieces(box) {      // boxes can contain boxes
  let total = 0;
  for (const item of box) total += Array.isArray(item) ? countPieces(item) : 1;
  return total;
}
console.log(countPieces(["K", ["Q", "R"], [["B"], "N"]])); // 5
~~~

Each call waits on the **call stack**. Recursing too deep (usually around ten thousand calls) throws «RangeError: Maximum call stack size exceeded», so use a loop when the depth could be huge.

### Merge sort: divide and conquer, O(n log n)
~~~javascript
function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  const out = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    out.push(left[i] <= right[j] ? left[i++] : right[j++]);
  }
  return out.concat(left.slice(i), right.slice(j));
}
console.log(mergeSort([5, 2, 9, 1, 5, 6])); // [ 1, 2, 5, 5, 6, 9 ]
~~~

### Breadth-first search: the fewest knight moves
**BFS** explores a graph level by level with a queue, so the first time it reaches the target is by the shortest path. Here each square is a node and knight jumps are the edges:

~~~javascript
function knightDistance(from, to) {
  const jumps = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const key = ([f, r]) => f + "," + r;
  const queue = [[from, 0]];
  const seen = new Set([key(from)]);
  while (queue.length) {
    const [[f, r], dist] = queue.shift();
    if (f === to[0] && r === to[1]) return dist;
    for (const [df, dr] of jumps) {
      const next = [f + df, r + dr];
      if (next[0] < 0 || next[0] > 7 || next[1] < 0 || next[1] > 7) continue;
      if (seen.has(key(next))) continue;
      seen.add(key(next));
      queue.push([next, dist + 1]);
    }
  }
  return -1;
}
console.log(knightDistance([0, 0], [7, 7])); // 6 (a1 to h8)
console.log(knightDistance([0, 0], [1, 2])); // 1 (a1 to b3)
~~~

Other classics worth knowing: depth-first search (recursion or a stack), memoisation to avoid repeating work, and two pointers for sorted arrays.`,
        m: ['Forgetting the base case, or a base case the recursion can skip past, causing infinite recursion.', 'Using recursion thousands of levels deep and hitting the stack limit.', 'Using DFS when you need the shortest path: BFS finds it in unweighted graphs.'],
        s: 'Recursion needs a base case and a step towards it. Merge sort splits, sorts and merges in O(n log n). BFS with a queue finds shortest paths, such as the fewest knight moves between two squares.',
        q: [
          { k: 'out', code: R`function sum(arr) {
  if (arr.length === 0) return 0;
  return arr[0] + sum(arr.slice(1));
}
console.log(sum([4, 5, 6]));`, o: ['15', '456', '0', '6'], a: 0, e: '4 + (5 + (6 + 0)) = 15.' },
          { k: 'mc', q: 'What is the job of a base case?', o: ['To stop the recursion', 'To make the function faster', 'To start the first call', 'To catch errors'], a: 0, e: 'Without a reachable base case the function calls itself forever.' },
          { k: 'fill', q: 'Fill in the operator so the recursion moves towards the base case.', code: R`function fact(n) {
  if (n <= 1) return 1;
  return n * fact(n ___ 1);
}`, a: ['-'], e: 'Each call must use a smaller n: n - 1.' },
          { k: 'mc', q: 'Which algorithm finds the fewest moves in an unweighted graph?', o: ['Breadth-first search', 'Depth-first search', 'Bubble sort', 'Binary search'], a: 0, e: 'BFS explores all positions 1 move away, then 2, and so on.' },
          {
            k: 'bug',
            code: R`function countdown(n) {
  if (n === 0) return;
  console.log(n);
  countdown(n - 2);
}
countdown(5);`,
            a: 2,
            e: 'Counting down by 2 from 5 goes 5, 3, 1, -1… and never equals 0, so it recurses until the stack overflows.',
            fix: '  if (n <= 0) return;'
          }
        ],
        p: {
          task: 'Write a recursive «power(base, exp)» and a recursive «flattenMoves» that turns nested move lists into one flat list.',
          code: R`const power = (b, e) => (e === 0 ? 1 : b * power(b, e - 1));
const flattenMoves = list => list.flatMap(x => (Array.isArray(x) ? flattenMoves(x) : [x]));
console.log(power(2, 10));
console.log(flattenMoves(["e4", ["e5", ["Nf3"]], "Nc6"]).join(" "));`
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
      { k: 'mc', q: 'What does «toSorted()» do differently from «sort()»?', o: ['Returns a new sorted array without changing the original', 'Sorts in reverse', 'Sorts only numbers', 'Nothing'], a: 0, e: 'toSorted is non-mutating.' },
      { k: 'out', code: R`class Piece { name() { return "piece"; } }
class Pawn extends Piece {}
const p = new Pawn();
console.log(p.name(), p instanceof Piece);`, o: ['piece true', 'piece false', 'undefined true', 'Error'], a: 0, e: 'Pawn inherits name() through the prototype chain, and instanceof follows that chain.' },
      { k: 'out', code: R`const proto = { greet() { return "hi " + this.who; } };
const o = Object.create(proto);
o.who = "rook";
console.log(o.greet(), Object.keys(o).length);`, o: ['hi rook 1', 'hi rook 2', 'hi undefined 1', 'hi rook 0'], a: 0, e: 'greet comes from the prototype; Object.keys lists only own properties, and o has just «who».' },
      { k: 'mc', q: 'Which statement about «#score» in a class is true?', o: ['It can only be read inside the class body', 'It is a comment', 'It is public but hidden from console.log', 'It is a static field'], a: 0, e: '# fields are truly private: code outside the class cannot access them.' },
      { k: 'out', code: R`const add = a => b => a + b;
console.log(add(2)(5), [1, 2].map(add(10)).join(","));`, o: ['7 11,12', '7 10,10', '25 11,12', '7 1,2'], a: 0, e: 'add(2)(5) is 7; add(10) is a function that adds 10, giving 11 and 12.' },
      { k: 'fill', q: 'Fill in the keyword so another file can import «Board» without braces.', code: 'export ___ class Board {}', a: ['default'], e: 'A default export is imported as «import Board from "./board.js"».' },
      { k: 'mc', q: 'What does «npm ci» do that «npm install» does not?', o: ['Installs exactly what the lockfile says, failing if package.json disagrees', 'Updates every package to the latest version', 'Publishes the package', 'Runs the tests'], a: 0, e: 'npm ci gives clean, reproducible installs, which is ideal for CI servers.' },
      { k: 'fill', q: 'Fill in the assertion that compares the contents of two arrays.', code: 'assert.___(sortMoves(["Nf3", "e4"]), ["e4", "Nf3"]);', a: ['deepEqual', 'deepStrictEqual'], e: 'deepEqual compares element by element; equal would compare identity.' },
      { k: 'mc', q: 'What is the Big-O of merge sort?', o: ['O(n log n)', 'O(n²)', 'O(log n)', 'O(n)'], a: 0, e: 'It halves the problem log n times and merges n items at each level.' },
      { k: 'out', code: R`const fib = n => (n < 2 ? n : fib(n - 1) + fib(n - 2));
console.log(fib(7));`, o: ['13', '8', '21', '7'], a: 0, e: 'The sequence 0, 1, 1, 2, 3, 5, 8, 13: fib(7) is 13.' },
      {
        k: 'bug',
        code: R`class Rook extends Piece {
  constructor() {
    this.name = "Rook";
  }
}
new Rook();`,
        a: 3,
        e: 'A subclass constructor must call «super()» before touching «this»; otherwise creating a Rook throws a ReferenceError. Let the parent constructor set the name.',
        fix: '    super("Rook");'
      },
      {
        k: 'bug',
        code: R`function binarySearch(arr, x) {
  let lo = 0, hi = arr.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (arr[mid] === x) return mid;
    if (arr[mid] < x) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}`,
        a: 3,
        e: 'With «lo < hi» the loop stops before checking the last remaining item, so some values are never found (try searching [5] for 5).',
        fix: '  while (lo <= hi) {'
      },
      { k: 'mc', q: 'Why is «const nums = [...]; nums.push(4);» allowed?', o: ['const stops reassignment, not changes to the array\'s contents', 'push creates a new array', 'const only applies to numbers', 'It is not allowed'], a: 0, e: 'The variable still points to the same array; only its contents changed.' }
    ]
  });
})();
