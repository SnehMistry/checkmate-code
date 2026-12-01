/* TypeScript — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('typescript', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'What is TypeScript?',
        b: R`
**TypeScript** is JavaScript plus **types**. You write «.ts» files, the TypeScript compiler («tsc») checks them for mistakes, then outputs plain JavaScript that runs anywhere.

~~~typescript
const greeting: string = "Hello, World!";
console.log(greeting);
~~~

Think of types as labels on boxes: «string», «number», «boolean». If you try to put a rook in a box labelled "pawns only", TypeScript stops you *before* the game starts.

### Types catch mistakes early
~~~typescript
let moves: number = 10;
// moves = "ten";   // ❌ Type 'string' is not assignable to type 'number'.
moves = moves + 1;
console.log(moves); // 11
~~~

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
        m: ['Thinking types exist at runtime — they are erased when compiled to JavaScript.', 'Ignoring red squiggles in the editor; they are bugs found for free.', 'Forgetting that every valid JavaScript program is (almost always) valid TypeScript.'],
        s: 'TypeScript adds static types to JavaScript; «tsc» checks and compiles «.ts» to «.js»; types disappear at runtime.',
        q: [
          { k: 'mc', q: 'What does the TypeScript compiler produce?', o: ['Plain JavaScript', 'Machine code', 'Python', 'WebAssembly only'], a: 0, e: 'tsc type-checks then emits JavaScript.' },
          { k: 'mc', q: 'Do TypeScript types exist when the program runs?', o: ['No, they are erased', 'Yes, they are checked at runtime', 'Only in browsers', 'Only for numbers'], a: 0, e: 'Types are a compile-time tool only.' },
          { k: 'fill', q: 'Annotate the variable as text.', code: 'const move: ___ = "e4";', a: ['string'], e: 'Text has the type «string».' },
          {
            k: 'out',
            code: R`const opening: string = "Ruy Lopez";
console.log("Opening: " + opening);`,
            o: ['Opening: Ruy Lopez', 'Opening: opening', 'Ruy Lopez', 'Opening: string'],
            a: 0,
            e: 'The type annotation is erased; the program simply joins the two strings.'
          },
          {
            k: 'bug',
            code: R`let score: number = 0;
score = "one";
console.log(score);`,
            a: 2,
            e: '«score» was declared as a number, so assigning the string "one" is a type error.',
            fix: 'score = 1;'
          }
        ],
        p: { task: 'Open the TypeScript Playground, paste the hello example, then change the value to a number and read the error message.' }
      },
      {
        t: 'Installing and running TypeScript',
        b: R`
To write TypeScript on your own computer you need **Node.js**, the program that runs JavaScript outside the browser. Installing Node also gives you **npm**, the package manager used to download tools such as the TypeScript compiler.

### Step by step
~~~bash
node --version                      # check Node.js is installed
mkdir chess-ts && cd chess-ts
npm init -y                         # creates package.json
npm install --save-dev typescript   # installs tsc into this project
npx tsc --init                      # creates tsconfig.json (compiler settings)
~~~

Now create «hello.ts»:

~~~typescript
// hello.ts
const who: string = "World";
console.log("Hello, " + who + "!");
~~~

Compile and run it:

~~~bash
npx tsc hello.ts    # type-checks and writes hello.js
node hello.js       # Hello, World!
~~~

### Faster ways to run
- Recent Node.js versions (22.18+ and 23.6 and later) can run many «.ts» files directly with «node hello.ts». Node simply **strips the types**; it does not type-check, so still run «npx tsc --noEmit» to find mistakes.
- The **tsx** tool runs TypeScript files in one step: «npx tsx hello.ts».
- No install at all? Use the [TypeScript Playground](https://www.typescriptlang.org/play) in your browser.

### The compiler is your coach
~~~typescript
function double(n: number): number {
  return n * 2;
}
console.log(double(21));        // 42
// console.log(double("21"));   // ❌ Argument of type 'string' is not assignable to parameter of type 'number'.
~~~
Like a coach who spots a blunder before you touch the piece, «tsc» points out the problem before the program ever runs.`,
        m: ['Installing TypeScript globally and getting a different version on every machine — install it per project with «--save-dev» and run it with «npx».', 'Thinking «node file.ts» checks your types — it only strips them; run «tsc» to type-check.', 'Running «node hello.ts» on an old Node.js version and being confused by the syntax error — upgrade Node or compile first.'],
        s: 'Install Node.js, add TypeScript to a project with npm, create tsconfig.json with «npx tsc --init», then compile with «tsc» or run directly with recent Node or tsx. The Playground needs no install at all.',
        p: { task: 'Create a project folder, install TypeScript, write «hello.ts» that prints your name and favourite opening, then compile and run it.', code: R`const player: string = "your name";
const opening: string = "your favourite opening";
console.log(player + " likes the " + opening);` },
        q: [
          { k: 'mc', q: 'Which command creates a tsconfig.json file?', o: ['«npx tsc --init»', '«npm start»', '«node --init»', '«npx tsconfig»'], a: 0, e: '«tsc --init» writes a starter tsconfig.json with common options.' },
          { k: 'mc', q: 'What does «node hello.ts» do on a recent Node.js version?', o: ['Strips the types and runs the code without type-checking', 'Type-checks the file, then runs it', 'Converts it to Python', 'Opens the Playground'], a: 0, e: 'Node only removes the type annotations; «tsc» is still the type-checker.' },
          {
            k: 'out',
            code: R`function triple(n: number): number {
  return n * 3;
}
console.log(triple(4));`,
            o: ['12', '7', '43', '444'],
            a: 0,
            e: '4 × 3 is 12; the types are removed before the code runs.'
          },
          { k: 'fill', q: 'Install TypeScript as a development dependency of the project.', code: 'npm install --save-dev ___', a: ['typescript'], e: 'The npm package is called «typescript»; it provides the «tsc» command.' },
          {
            k: 'bug',
            code: R`const player: string = "Magnus";
const rating: number = "2830";
console.log(player, rating);`,
            a: 2,
            e: '"2830" in quotes is a string, but the variable is typed as a number.',
            fix: 'const rating: number = 2830;'
          }
        ]
      },
      {
        t: 'Hello world, output and comments',
        b: R`
Your first tool for seeing what a program does is «console.log». It prints values to the terminal (or the browser's developer console).

~~~typescript
console.log("Hello, World!");
console.log("Rating:", 1500);        // Rating: 1500
console.log("Line one\nLine two");   // \n starts a new line
console.log(3 + 4);                  // 7
~~~

When you pass several values, «console.log» prints them with a single space between them. «console.error» prints to the error stream, which is handy for warnings.

### Comments
Comments are notes for humans. The compiler ignores them completely.

~~~typescript
// A single-line comment

/* A comment that
   spans several lines */

/** Returns the value of a piece in pawns. */
function value(piece: string): number {
  return piece === "queen" ? 9 : 1;
}
console.log(value("queen")); // 9
~~~

A comment that starts with «/**» is a **JSDoc** comment. Editors show it when you hover over the function, so it works like a label on the piece.

### Good comments explain *why*
Code already says *what* happens. Use comments for the reason: «// castle early to keep the king safe» is more useful than «// move king».`,
        m: ['Forgetting to close a «/*» comment, which swallows the rest of the file.', 'Writing «Console.log» with a capital C — names are case-sensitive.', 'Leaving lots of commented-out code instead of deleting it (version control remembers it).'],
        s: '«console.log» prints values separated by spaces; «//» starts a line comment, «/* … */» spans lines, and «/** … */» JSDoc comments show up in the editor.',
        p: { task: 'Print a three-line "board report": the player to move, the move number and the last move. Add a JSDoc comment to a small helper function.', code: R`/** Formats a move number like "Move 12". */
function moveLabel(n: number): string {
  return "Move " + n;
}
console.log(moveLabel(12));` },
        q: [
          {
            k: 'out',
            code: R`console.log("a", 1, true);`,
            o: ['a 1 true', 'a1true', '"a", 1, true', 'a,1,true'],
            a: 0,
            e: 'Separate arguments are printed with one space between them.'
          },
          { k: 'mc', q: 'Which characters start a single-line comment?', o: ['«//»', '«#»', '«--»', '«<!--»'], a: 0, e: 'TypeScript uses the JavaScript comment syntax: «//» for one line.' },
          { k: 'mc', q: 'What is special about a comment that starts with «/**»?', o: ['It is a JSDoc comment that editors show as documentation', 'It is executed', 'It turns off type-checking', 'It is an error'], a: 0, e: 'JSDoc comments appear in hover tooltips and autocomplete.' },
          { k: 'fill', q: 'Print a message to the console.', code: 'console.___("Check!");', a: ['log', 'info'], e: '«console.log» prints a line of output.' },
          {
            k: 'bug',
            code: R`console.log("Start");
/* set up the board
console.log("Board ready");`,
            a: 2,
            e: 'The block comment is never closed with «*/», so the compiler reports an error.',
            fix: '/* set up the board */'
          }
        ]
      },
      {
        t: 'Variables: let and const',
        b: R`
A **variable** is a name that points to a value. TypeScript has two keywords you should use:
- «const» — the name always points to the same value. Use it by default.
- «let» — the name can be pointed at a new value later.

~~~typescript
const boardSize = 8;          // never changes
let movesPlayed = 0;          // will change
movesPlayed = movesPlayed + 1;
movesPlayed += 1;             // shorthand for the line above
console.log(boardSize, movesPlayed); // 8 2
// boardSize = 9;  // ❌ Cannot assign to 'boardSize' because it is a constant.
~~~

### const does not freeze objects
«const» stops you from re-pointing the name. The array or object itself can still change:

~~~typescript
const pieces = ["pawn", "knight"];
pieces.push("bishop");        // ✅ the array changes
console.log(pieces.length);   // 3
// pieces = [];               // ❌ cannot point the name at a new array
~~~

### const gives precise types
~~~typescript
const side = "white";   // type: "white" (it can never be anything else)
let turn = "white";     // type: string (it may change later)
~~~

### Naming
Use **camelCase** («movesPlayed», «whiteKingSquare»). Names are case-sensitive, cannot start with a digit and cannot be keywords like «class». The old keyword «var» still works but has confusing rules, so modern code avoids it.`,
        m: ['Using «let» for everything — prefer «const» and reach for «let» only when the value really changes.', 'Thinking «const» makes an array read-only; use «readonly» or «as const» for that.', 'Using «var», whose function-wide scope causes surprising bugs.'],
        s: 'Use «const» by default and «let» when a value must change. «const» fixes the name, not the contents of objects. Name variables in camelCase.',
        p: { task: 'Track a short game: use a «const» for the players\' names and a «let» counter that you increase after each of four moves, printing it each time.' },
        q: [
          { k: 'mc', q: 'Which keyword should you use for a value that will change?', o: ['let', 'const', 'static', 'final'], a: 0, e: '«let» allows reassignment; «const» does not.' },
          { k: 'mc', q: 'What type does TypeScript give «const side = "black"»?', o: ['The literal type "black"', 'string', 'any', 'unknown'], a: 0, e: 'A «const» string can never change, so its type is the exact literal.' },
          {
            k: 'out',
            code: R`let score = 10;
score += 5;
score = score * 2;
console.log(score);`,
            o: ['30', '25', '20', '15'],
            a: 0,
            e: '10 + 5 is 15, and 15 × 2 is 30.'
          },
          { k: 'fill', q: 'This value never changes. Choose the right keyword.', code: '___ maxPlayers = 2;', a: ['const'], e: 'Use «const» for values that are never reassigned.' },
          {
            k: 'bug',
            code: R`const total = 0;
for (const pts of [1, 3, 5]) {
  total += pts;
}
console.log(total);`,
            a: 1,
            e: '«total» is reassigned inside the loop, so it must be declared with «let».',
            fix: 'let total = 0;'
          }
        ]
      },
      {
        t: 'Basic types and inference',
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
        m: ['Using «any» to silence errors — you lose all protection.', 'Annotating everything when inference already knows the type.', 'Turning off «strict» mode — keep it on in new projects.'],
        s: 'Core types: string, number, boolean, arrays, tuples. Let inference work, prefer «unknown» to «any», and use unions and literal types to model choices.',
        q: [
          { k: 'mc', q: 'What type does TypeScript infer for «let x = 10»?', o: ['number', 'any', '10', 'int'], a: 0, e: 'With «let», the literal widens to number.' },
          { k: 'mc', q: 'Which type forces you to check a value before using it?', o: ['unknown', 'any', 'never', 'void'], a: 0, e: 'unknown is the type-safe counterpart of any.' },
          {
            k: 'bug',
            code: R`type Piece = "pawn" | "rook";
let p: Piece = "pawn";
p = "dragon";`,
            a: 3,
            e: '"dragon" is not part of the Piece union.',
            fix: 'p = "rook";'
          },
          {
            k: 'out',
            code: R`let moves: string[] = ["e4", "e5"];
moves.push("Nf3");
let square: [string, number] = ["e", 4];
console.log(moves.length, square[0] + square[1]);`,
            o: ['3 e4', '2 e4', '3 e,4', '3 5'],
            a: 0,
            e: 'After «push» the array has 3 items, and "e" + 4 joins into the string "e4".'
          },
          { k: 'fill', q: 'Declare an array that may only hold numbers.', code: 'let values: ___[] = [1, 3, 3, 5, 9];', a: ['number'], e: '«number[]» is an array of numbers.' }
        ],
        p: { task: 'Write a type «Result» that can only be "1-0", "0-1" or "1/2-1/2", and a variable of that type.' }
      },
      {
        t: 'Operators, strings and template types',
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
type Square = ${"`"}${"${"}File}${"${"}Rank}${"`"};   // "a1" | "a2" | ... | "c3"

const s: Square = "b2";    // ✅
// const t: Square = "d9"; // ❌
~~~

### Type assertions
Sometimes you know more than the compiler: «const el = document.getElementById("board") as HTMLCanvasElement;». Use sparingly — an assertion is a promise you must keep.`,
        m: ['Using «as» to force a type that is wrong — the compiler trusts you and the bug appears at runtime.', 'Calling number methods on strings and vice versa.', 'Forgetting «Math.floor» when you need whole numbers.'],
        s: 'Operators work like JavaScript, but methods are type-checked. Template literal types can generate string unions; assertions with «as» should be rare.',
        q: [
          { k: 'mc', q: 'What happens with «const n: number = "5" * 2;»?', o: ['Compile error: the left side must be a number', 'n is 10', 'n is "52"', 'Runtime error only'], a: 0, e: 'TypeScript forbids arithmetic on strings even though JavaScript would coerce.' },
          { k: 'mc', q: 'What does «as» do?', o: ['Tells the compiler to treat a value as a type', 'Converts the value at runtime', 'Creates a copy', 'Imports a module'], a: 0, e: 'Assertions only affect type checking.' },
          { k: 'fill', q: 'A function that returns nothing has return type…', code: 'function log(msg: string): ___ { console.log(msg); }', a: ['void'], e: 'void means no useful return value.' },
          {
            k: 'out',
            code: R`const piece = "knight";
console.log(piece.toUpperCase(), piece.length, 7 % 3);`,
            o: ['KNIGHT 6 1', 'KNIGHT 6 2', 'knight 6 1', 'KNIGHT 7 1'],
            a: 0,
            e: '«toUpperCase» gives "KNIGHT", the word has 6 letters, and 7 % 3 is the remainder 1.'
          },
          {
            k: 'bug',
            code: R`const a: number = 7;
const b: string = "2";
const sum: number = a + b;
console.log(sum);`,
            a: 3,
            e: 'A number plus a string is a string ("72"), which cannot be stored in a «number». Convert first.',
            fix: 'const sum: number = a + Number(b);'
          }
        ],
        p: { task: 'Create a template literal type for all 64 squares using File = "a" | … | "h" and Rank = 1 | … | 8.' }
      },
      {
        t: 'Reading input from the user',
        b: R`
Programs become interesting when they react to the person using them. In Node.js there are two simple ways to get input.

### Command-line arguments
Words typed after the file name arrive in «process.argv», an array of strings. Index 0 is the Node program, index 1 is your script, and your own arguments start at index 2.

~~~typescript
// greet.ts — run with: node greet.ts Ada
const who: string = process.argv[2] ?? "stranger";
console.log("Hello, " + who + "!");
~~~

The «??» operator means "if the left side is missing, use the right side instead".

### Asking a question
The built-in «node:readline/promises» module asks a question and waits for the answer:

~~~typescript
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const rl = readline.createInterface({ input, output });
const answer = await rl.question("Your rating? ");
const rating = Number(answer);
if (Number.isNaN(rating)) {
  console.log("That is not a number.");
} else {
  console.log("Next goal: " + (rating + 100));
}
rl.close();
~~~

### Input is always text
Whatever the user types arrives as a «string», even "1500". Convert it with «Number(...)» (or «parseInt» for whole numbers) and check for «NaN» ("not a number") before doing maths. TypeScript helps here: it will not let you multiply a string by accident.

In a browser, «prompt("Your name?")» returns «string | null» — «null» if the user presses Cancel — and TypeScript makes you handle that case.`,
        m: ['Doing maths on the raw input string — "1500" + 100 gives "1500100". Convert with «Number» first.', 'Not checking for «NaN» after converting text that is not a number.', 'Forgetting «rl.close()», which keeps the program waiting forever.'],
        s: 'Read command-line arguments from «process.argv» (starting at index 2) or ask questions with «node:readline/promises». Input is always a string, so convert and validate it before use.',
        p: { task: 'Write a program that asks for two ratings and prints which player is stronger and by how many points. Print a friendly message if either answer is not a number.' },
        q: [
          { k: 'mc', q: 'What type is the text a user types in answer to «rl.question»?', o: ['string', 'number', 'any', 'boolean'], a: 0, e: 'Input always arrives as text; you convert it yourself.' },
          { k: 'mc', q: 'With «node greet.ts Ada», where is "Ada"?', o: ['«process.argv[2]»', '«process.argv[0]»', '«process.argv[1]»', '«process.input»'], a: 0, e: 'Index 0 is node, index 1 is the script, so the first argument is at index 2.' },
          {
            k: 'out',
            code: R`const input = "1450";
const next = Number(input) + 50;
console.log(next, input + 50);`,
            o: ['1500 145050', '1500 1500', '145050 1500', '1500 NaN'],
            a: 0,
            e: '«Number(input)» is 1450, so adding 50 gives 1500; the raw string plus 50 joins the text into "145050".'
          },
          { k: 'fill', q: 'Turn the text "42" into a number.', code: 'const n: number = ___("42");', a: ['Number', 'parseInt', 'parseFloat'], e: '«Number», «parseInt» and «parseFloat» all return a number.' },
          {
            k: 'bug',
            code: R`const answer: string = "12";
const doubled: number = answer * 2;
console.log(doubled);`,
            a: 2,
            e: 'You cannot multiply a string in TypeScript; convert it to a number first.',
            fix: 'const doubled: number = Number(answer) * 2;'
          }
        ]
      },
      {
        t: 'Reading compiler errors',
        b: R`
Compiler errors are not a scolding — they are free bug reports. Every message has the same parts:

~~~text
hello.ts(4,9): error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.
~~~
- «hello.ts» — the file.
- «(4,9)» — line 4, column 9.
- «TS2345» — the error code. You can search the web for it.
- The message — read it slowly, it usually names both types involved.

That message comes from this program:

~~~typescript
function promote(piece: string): string {
  return piece.toUpperCase();
}
promote(5);
~~~

### Common errors you will meet
- **TS2322** "Type 'X' is not assignable to type 'Y'" — a value of the wrong type.
- **TS2345** — the same, but for a function argument.
- **TS2339** "Property 'x' does not exist on type 'Y'" — usually a typo or the wrong type (TS2551 adds "Did you mean …?" when the name is close to a real one).
- **TS2304** "Cannot find name 'x'" — a misspelt or undeclared name.
- **TS7006** "Parameter 'x' implicitly has an 'any' type" — add a type annotation.
- **TS18048** "'x' is possibly 'undefined'" — handle the missing case.

~~~typescript
const pieces = ["rook", "bishop"];
const first = pieces.find(p => p.startsWith("q"));   // string | undefined
// console.log(first.length);   // ❌ TS18048: 'first' is possibly 'undefined'.
console.log(first?.length ?? 0);   // 0
~~~

### Tips
- Fix the **first** error first; later ones are often caused by it.
- By default «tsc» still writes the JavaScript even when there are type errors. Set «noEmitOnError» to stop that.
- Runtime errors (like «TypeError: Cannot read properties of undefined») happen while the program runs; type errors happen before. TypeScript turns many runtime errors into compile-time ones.`,
        m: ['Reading only the error code and not the message, which names the exact types involved.', 'Fixing errors from the bottom up — start at the first one.', 'Silencing an error with «as any» instead of understanding it.'],
        s: 'A compiler error gives the file, line, column, a TS code and a message. Start with the first error, read the types it mentions, and fix the cause rather than hiding it.',
        p: { task: 'Paste this into the Playground, read each error, and fix them one at a time.', code: R`const rating: number = "1500";
function greet(who: string) { return "Hi " + who; }
greet(42);
console.log(ratng);` },
        q: [
          { k: 'mc', q: 'In «app.ts(12,5): error TS2322 …», what is 12?', o: ['The line number', 'The column number', 'The number of errors', 'The error code'], a: 0, e: 'The pair is (line, column).' },
          { k: 'mc', q: 'By default, does «tsc» still produce JavaScript when there are type errors?', o: ['Yes, unless «noEmitOnError» is set', 'No, never', 'Only for the first file', 'Only in the Playground'], a: 0, e: 'Type errors are reported but output is still written unless you enable noEmitOnError.' },
          {
            k: 'out',
            code: R`const list = ["a", "b"];
const found = list.find(x => x === "z");
console.log(found ?? "none");`,
            o: ['none', 'undefined', 'z', 'null'],
            a: 0,
            e: '«find» returns undefined when nothing matches, so «??» uses "none".'
          },
          { k: 'fill', q: 'Read «length» only if «first» is defined (optional chaining).', code: R`const first: string | undefined = ["a"].find(x => x === "b");
const len = first___.length;`, a: ['?'], e: '«first?.length» gives undefined instead of crashing when first is undefined.' },
          {
            k: 'bug',
            code: R`function area(size: number): number {
  return size * size;
}
console.log(Area(4));`,
            a: 4,
            e: 'Names are case-sensitive: «Area» does not exist (TS2552 "Cannot find name … Did you mean \'area\'?").',
            fix: 'console.log(area(4));'
          }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'Which file extension do TypeScript source files normally use?', o: ['«.ts»', '«.js»', '«.tsx.js»', '«.type»'], a: 0, e: '«.ts» (or «.tsx» for files containing JSX).' },
      { k: 'mc', q: 'Which command runs a TypeScript file in one step using a popular helper tool?', o: ['«npx tsx app.ts»', '«npm init app.ts»', '«npx prettier app.ts»', '«tsc --init app.ts»'], a: 0, e: 'tsx strips the types and runs the file straight away.' },
      {
        k: 'out',
        code: R`console.log("King", "on", "e1");`,
        o: ['King on e1', 'Kingone1', 'King,on,e1', '"King" "on" "e1"'],
        a: 0,
        e: '«console.log» separates its arguments with single spaces.'
      },
      { k: 'fill', q: 'Turn this line into a comment the compiler ignores.', code: '___ castle early to keep the king safe', a: ['//'], e: '«//» starts a single-line comment.' },
      {
        k: 'bug',
        code: R`let captured = 0;
captured = captured + 1;
const message: number = "Captured: " + captured;
console.log(message);`,
        a: 3,
        e: 'Joining a string and a number makes a string, so «message» must be typed as «string».',
        fix: 'const message: string = "Captured: " + captured;'
      },
      { k: 'mc', q: 'What is wrong with «const n = 5; n = 6;»?', o: ['A «const» cannot be reassigned', 'Numbers cannot be stored in variables', 'Nothing', '«n» is a reserved word'], a: 0, e: 'Use «let» if the value has to change.' },
      {
        k: 'out',
        code: R`const x: number = 17;
console.log(Math.floor(x / 5), x % 5);`,
        o: ['3 2', '3.4 2', '3 3', '4 2'],
        a: 0,
        e: '17 / 5 is 3.4, floored to 3; the remainder is 2.'
      },
      { k: 'fill', q: 'Insert the variable into the template literal.', code: R`const rating = 1500;
console.log(${"`"}Rating: ${"${"}___}${"`"});`, a: ['rating'], e: 'Inside «${ }» you write any expression, here the variable name.' },
      { k: 'mc', q: 'What does «Number("abc")» return?', o: ['NaN', '0', 'An error at compile time', '"abc"'], a: 0, e: 'Text that is not a number converts to NaN ("not a number").' },
      {
        k: 'out',
        code: R`console.log(Number("12") + 1, "12" + 1);`,
        o: ['13 121', '13 13', '121 13', '121 121'],
        a: 0,
        e: 'Converting first gives 13; adding a number to a string joins them into "121".'
      },
      { k: 'mc', q: 'Error TS2551 "Property \'lenght\' does not exist on type \'string\'. Did you mean \'length\'?" most likely means…', o: ['A typo in the property name', 'The string is empty', 'TypeScript is not installed', 'You need «any»'], a: 0, e: 'The property is spelt «length».' },
      {
        k: 'bug',
        code: R`const opening: string = "Italian";
console.log(opening.toUppercase());`,
        a: 2,
        e: 'The method is «toUpperCase» with a capital C; TypeScript reports that «toUppercase» does not exist.',
        fix: 'console.log(opening.toUpperCase());'
      },
      { k: 'mc', q: 'Which is the safest choice for a value of unknown shape from JSON?', o: ['unknown', 'any', 'never', 'object as any'], a: 0, e: 'unknown forces checks before use.' },
      { k: 'mc', q: 'Which declares an array of numbers?', o: ['«number[]»', '«[number]»', '«array<num>»', '«numbers»'], a: 0, e: '«number[]» (or «Array<number>»).' }
    ]
  });
})();
