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
          { k: 'fill', q: 'Annotate the variable as text.', code: 'const move: ___ = "e4";', a: ['string'], e: 'Text has the type «string».' }
        ],
        p: { task: 'Open the TypeScript Playground, paste the hello example, then change the value to a number and read the error message.' }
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
          }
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
          { k: 'fill', q: 'A function that returns nothing has return type…', code: 'function log(msg: string): ___ { console.log(msg); }', a: ['void'], e: 'void means no useful return value.' }
        ],
        p: { task: 'Create a template literal type for all 64 squares using File = "a" | … | "h" and Rank = 1 | … | 8.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which is the safest choice for a value of unknown shape from JSON?', o: ['unknown', 'any', 'never', 'object as any'], a: 0, e: 'unknown forces checks before use.' },
      { k: 'mc', q: 'Which declares an array of numbers?', o: ['«number[]»', '«[number]»', '«array<num>»', '«numbers»'], a: 0, e: '«number[]» (or «Array<number>»).' }
    ]
  });
})();
