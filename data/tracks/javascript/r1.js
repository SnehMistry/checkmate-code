/* JavaScript — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('javascript', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Conditions and equality',
        b: R`
~~~javascript
const rating = 1350;
if (rating >= 2000) {
  console.log("Expert");
} else if (rating >= 1200) {
  console.log("Club player");
} else {
  console.log("Beginner");
}
~~~

### Always use ===
«===» compares value *and* type. «==» converts types first, which causes surprises:

~~~javascript
console.log(0 == "", 0 === "");       // true false
console.log(null == undefined);       // true
console.log("1" === 1);               // false
~~~

### Logic, truthiness and shortcuts
«&&» (and), «||» (or), «!» (not). Values like «0», «""», «null», «undefined», «NaN» and «false» are **falsy**; everything else is truthy.

~~~javascript
const name = "";
console.log(name || "Anonymous");     // fallback for any falsy value
console.log(name ?? "Anonymous");     // ?? only falls back for null/undefined -> ""
const inCheck = true;
console.log(inCheck ? "Move the king!" : "Develop pieces");
~~~

### switch
~~~javascript
const piece = "N";
switch (piece) {
  case "N": console.log("Knight"); break;
  case "B": console.log("Bishop"); break;
  default: console.log("Other");
}
~~~`,
        m: ['Using «==» instead of «===».', 'Forgetting «break» in a switch, so execution falls through to the next case.', 'Using «||» for defaults when 0 or "" are valid values — use «??».'],
        s: 'Use if / else if / else, prefer «===», know truthy/falsy values, and use «??» or the ternary «? :» for short decisions.',
        q: [
          { k: 'out', code: 'console.log(0 || "x", 0 ?? "x");', o: ['x 0', 'x x', '0 0', '0 x'], a: 0, e: '0 is falsy so || picks "x"; ?? only replaces null/undefined, so it keeps 0.' },
          { k: 'mc', q: 'What is «"5" === 5»?', o: ['false', 'true', 'undefined', 'Error'], a: 0, e: 'Strict equality also compares types: string vs number.' },
          {
            k: 'bug',
            code: R`const p = "B";
switch (p) {
  case "B": console.log("Bishop");
  case "R": console.log("Rook"); break;
}`,
            a: 3,
            e: 'Without «break» after the Bishop case, it falls through and also prints Rook.',
            fix: '  case "B": console.log("Bishop"); break;'
          }
        ],
        p: {
          task: 'Given a material difference number, log "Winning", "Equal" or "Losing" using a ternary or if/else.',
          code: R`const material = -2;
const status = material > 0 ? "Winning" : material === 0 ? "Equal" : "Losing";
console.log(status);`
        }
      },
      {
        t: 'Loops',
        b: R`
~~~javascript
for (let i = 1; i <= 3; i++) {
  console.log("Move " + i);
}

const pieces = ["pawn", "knight", "bishop"];
for (const p of pieces) {         // for...of: values
  console.log(p);
}

const ratings = { ada: 2810, boris: 2765 };
for (const name in ratings) {     // for...in: object keys
  console.log(name, ratings[name]);
}

let clock = 3;
while (clock > 0) {
  console.log(clock + "…");
  clock--;
}
~~~

«break» exits a loop; «continue» skips to the next round.

### Array methods: loops without loops
~~~javascript
const scores = [3, 7, 1, 9];
scores.forEach((s, i) => console.log(i, s));
console.log(scores.map(s => s * 2));          // [6, 14, 2, 18]
console.log(scores.filter(s => s > 2));       // [3, 7, 9]
console.log(scores.reduce((a, b) => a + b, 0)); // 20
~~~`,
        m: ['Using «for...in» on arrays — it gives index strings, not values. Use «for...of».', 'Infinite while loops that never change their condition.', 'Off-by-one errors: «i <= arr.length» goes one past the end.'],
        s: 'Use classic for loops for counting, for...of for array values, for...in for object keys, and map/filter/reduce to transform arrays.',
        q: [
          {
            k: 'out',
            code: R`const out = [];
for (let i = 0; i < 5; i++) {
  if (i === 1) continue;
  if (i === 4) break;
  out.push(i);
}
console.log(out);`,
            o: ['[ 0, 2, 3 ]', '[ 0, 1, 2, 3 ]', '[ 0, 2, 3, 4 ]', '[ 2, 3 ]'],
            a: 0,
            e: '1 is skipped, the loop stops at 4, leaving 0, 2, 3.'
          },
          { k: 'out', code: 'console.log([1, 2, 3].map(n => n * n).filter(n => n > 1));', o: ['[ 4, 9 ]', '[ 1, 4, 9 ]', '[ 2, 3 ]', '[ 9 ]'], a: 0, e: 'Squares are 1, 4, 9; keeping those > 1 leaves 4 and 9.' },
          { k: 'fill', q: 'Fill the blank to loop over the values of an array.', code: 'for (const move ___ moves) { console.log(move); }', a: ['of'], e: 'for...of iterates values.' }
        ],
        p: {
          task: 'Print the squares a1…h1 using a loop over the string "abcdefgh".',
          code: R`for (const file of "abcdefgh") {
  console.log(file + "1");
}`
        }
      },
      {
        t: 'Functions and arrow functions',
        b: R`
~~~javascript
function pieceValue(piece) {
  const values = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9 };
  return values[piece] ?? 0;
}
console.log(pieceValue("rook"));   // 5

// Arrow functions: short syntax
const double = n => n * 2;
const add = (a, b = 10) => a + b;  // default parameter
console.log(double(4), add(5), add(5, 1));

// Rest parameters collect extras
const total = (...nums) => nums.reduce((a, b) => a + b, 0);
console.log(total(1, 2, 3));       // 6
~~~

### Functions are values
You can store functions in variables, pass them to other functions and return them — this is what makes «map» and «filter» work.

### Scope and closures
Variables declared with «let»/«const» live inside their «{ }» block. A function remembers the variables around it where it was created — a **closure**:

~~~javascript
function makeCounter() {
  let count = 0;
  return () => ++count;
}
const next = makeCounter();
console.log(next(), next(), next()); // 1 2 3
~~~`,
        m: ['Forgetting «return» — the function returns «undefined».', 'Arrow functions with braces need an explicit return: «x => { x * 2 }» returns undefined.', 'Calling a function expression before it is defined (only function declarations are hoisted).'],
        s: 'Declare functions with «function» or arrows, use defaults and rest parameters, and remember closures capture their surrounding variables.',
        q: [
          {
            k: 'out',
            code: R`const f = x => { x * 2 };
console.log(f(3));`,
            o: ['undefined', '6', '3', 'Error'],
            a: 0,
            e: 'With braces, an arrow function needs an explicit «return».'
          },
          {
            k: 'out',
            code: R`function outer() {
  let n = 5;
  return () => n + 1;
}
console.log(outer()());`,
            o: ['6', '5', 'undefined', 'Error'],
            a: 0,
            e: 'The returned arrow closes over n = 5 and returns 6.'
          },
          {
            k: 'bug',
            code: R`function square(n) {
  n * n;
}
console.log(square(4));`,
            a: 2,
            e: 'The result is computed but not returned.',
            fix: '  return n * n;'
          }
        ],
        p: {
          task: 'Write «isLightSquare(file, rank)» (a=1) that returns true for light squares. a1 is dark.',
          code: R`const isLightSquare = (file, rank) => (file + rank) % 2 === 1;
console.log(isLightSquare(1, 1), isLightSquare(8, 1));`
        }
      }
    ],
    exam: [
      { k: 'out', code: 'console.log([5, 1, 4].reduce((acc, n) => acc + n, 10));', o: ['20', '10', '514', '15'], a: 0, e: 'Starting at 10, add 5, 1, 4 = 20.' },
      { k: 'mc', q: 'Which value is truthy?', o: ['«"0"»', '«0»', '«""»', '«null»'], a: 0, e: 'A non-empty string — even "0" — is truthy.' }
    ]
  });
})();
