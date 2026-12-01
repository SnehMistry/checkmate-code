/* JavaScript — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('javascript', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'What is code? Your first JavaScript',
        b: R`
A **program** is a list of instructions. JavaScript was created in 1995 to make web pages interactive, and today it runs in every browser and (with Node.js) on servers too.

«console.log()» prints a value to the **console** — a text panel developers use to see what their code is doing.

~~~javascript
console.log("Hello, World!");
console.log("Every grandmaster was once a pawn.");
// Two slashes start a comment. JavaScript ignores it.
console.log(2 + 3); // 5
/* Multi-line
   comments look like this */
~~~

Press **▶ Run**. In any browser you can also open the real console with F12 (or ⌥⌘J on a Mac) and type code there.

Statements usually end with a semicolon «;». JavaScript can often add them automatically, but writing them is clearer.`,
        m: ['Forgetting quotes around text: «console.log(Hello)» looks for a variable named Hello.', 'Writing «Console.log» — JavaScript is case-sensitive.', 'Missing the closing parenthesis or quote.'],
        s: 'Programs are instructions run in order. «console.log()» prints values; «//» and «/* */» are comments.',
        q: [
          {
            k: 'out',
            code: R`console.log("e4");
console.log(4 + 4);`,
            o: ['e4\n8', 'e4 8', '"e4"\n4 + 4', 'Error'],
            a: 0,
            e: 'Each console.log prints on its own line; 4 + 4 is evaluated to 8.'
          },
          { k: 'mc', q: 'Where does «console.log» output appear in a browser?', o: ['In the developer console', 'On the page as a heading', 'In a popup', 'In the address bar'], a: 0, e: 'console.log writes to the developer tools console, not the page.' },
          { k: 'fill', q: 'Complete the line to print «Check!».', code: 'console.___("Check!");', a: ['log'], e: '«console.log» prints a value.' }
        ],
        p: {
          task: 'Print your name and your favourite piece on two lines.',
          code: R`console.log("Your name");
console.log("Bishop");`
        }
      },
      {
        t: 'Variables and types',
        b: R`
Variables are named boxes. Modern JavaScript uses «let» (can change) and «const» (cannot be reassigned). Avoid the old «var».

~~~javascript
const player = "Ada";     // string
let rating = 1450;        // number (JS has one number type for ints and decimals)
const isChampion = false; // boolean
let nextOpponent;         // undefined (no value yet)
const coach = null;       // null (intentionally empty)

rating = rating + 25;
console.log(player, rating);
console.log(typeof rating, typeof player, typeof isChampion);
~~~

### Naming
Use «camelCase»: «bestMove», «whiteRating». Names can contain letters, digits, «_» and «$», but cannot start with a digit.

### Type conversion
~~~javascript
console.log(Number("42") + 1);   // 43
console.log(String(42) + 1);     // "421"
console.log("5" * 2);            // 10  (JS converts automatically… sometimes)
console.log("5" + 2);            // "52" (+ with a string joins text!)
~~~`,
        m: ['Using «const» for a value you later reassign — that throws a TypeError.', 'Forgetting that «"5" + 2» is «"52"», not 7.', 'Using «var», which has confusing scope rules.'],
        s: 'Use «const» by default and «let» when the value changes. Main types: string, number, boolean, undefined, null (plus object, bigint, symbol).',
        q: [
          {
            k: 'out',
            code: R`let a = "3";
console.log(a + 1, a * 1 + 1);`,
            o: ['31 4', '4 4', '31 31', 'Error'],
            a: 0,
            e: '"3" + 1 joins to "31"; "3" * 1 converts to 3, plus 1 is 4.'
          },
          { k: 'mc', q: 'What does «typeof 3.5» return?', o: ['"number"', '"float"', '"decimal"', '"int"'], a: 0, e: 'JavaScript has a single number type.' },
          {
            k: 'bug',
            code: R`const moves = 10;
moves = moves + 1;
console.log(moves);`,
            a: 2,
            e: 'A const cannot be reassigned. Declare it with «let».',
            fix: 'let moves = 10;  (on line 1)'
          }
        ],
        p: {
          task: 'Store a piece name and its value, then print a sentence joining both.',
          code: R`const piece = "rook";
const value = 5;
console.log("A " + piece + " is worth " + value + " points");`
        }
      },
      {
        t: 'Operators and template literals',
        b: R`
~~~javascript
console.log(7 + 2, 7 - 2, 7 * 2, 7 / 2); // 9 5 14 3.5
console.log(7 % 2);                      // 1 (remainder)
console.log(2 ** 10);                    // 1024
console.log(Math.floor(7 / 2));          // 3
let score = 10;
score += 5;                              // same as score = score + 5
score++;                                 // add one
console.log(score);                      // 16
~~~

### Strings
~~~javascript
const piece = "queen";
console.log(piece.toUpperCase(), piece.length, piece[0]);
console.log(piece.includes("ee"), piece.slice(1, 3));
~~~

### Template literals
Backtick strings let you insert values with dollar-brace:

~~~javascript
const name = "Ada";
const rating = 1500;
console.log(${"`"}${"${"}name} is rated ${"${"}rating}. Next goal: ${"${"}rating + 100}${"`"});
~~~

Template literals can also span multiple lines — much nicer than joining strings with «+».`,
        m: ['Expecting «7 / 2» to be 3 — use «Math.floor» for whole numbers.', 'Using normal quotes with dollar-brace placeholders: only backtick strings fill them in.', 'Confusing «=» (assign), «==» (loose compare) and «===» (strict compare).'],
        s: 'Arithmetic: + - * / % **. Shortcuts: += and ++. Strings have .length, .toUpperCase(), .slice(). Template literals use backticks.',
        q: [
          {
            k: 'out',
            code: R`let x = 5;
x += 3;
x++;
console.log(x % 4);`,
            o: ['1', '9', '0', '2'],
            a: 0,
            e: '5 + 3 = 8, ++ makes 9, 9 % 4 = 1.'
          },
          { k: 'out', code: 'console.log("knight".slice(0, 2).toUpperCase());', o: ['KN', 'kn', 'NI', 'KNIGHT'], a: 0, e: 'slice(0, 2) gives "kn", then toUpperCase gives "KN".' },
          { k: 'mc', q: 'Which string fills in dollar-brace placeholders?', o: ['A backtick (template) string', 'A double-quoted string', 'A single-quoted string', 'All of them'], a: 0, e: 'Only template literals (backticks) interpolate.' }
        ],
        p: {
          task: 'A game lasted 95 minutes. Print it as hours and minutes using / and %.',
          code: R`const total = 95;
const hours = Math.floor(total / 60);
const minutes = total % 60;
console.log(hours + "h " + minutes + "m");`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which keyword should you use by default for variables that never get reassigned?', o: ['«const»', '«var»', '«let»', '«static»'], a: 0, e: 'const signals the binding will not change.' },
      { k: 'out', code: 'console.log(typeof null, typeof undefined);', o: ['object undefined', 'null undefined', 'object object', 'undefined undefined'], a: 0, e: 'typeof null is "object" — a famous historical quirk.' }
    ]
  });
})();
