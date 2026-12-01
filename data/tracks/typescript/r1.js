/* TypeScript — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('typescript', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Conditions: if, else and comparisons',
        b: R`
Programs make decisions with «if». The condition inside the brackets must be true or false — a **boolean**.

~~~typescript
const rating = 1720;
if (rating >= 2000) {
  console.log("Expert");
} else if (rating >= 1600) {
  console.log("Club player");
} else {
  console.log("Beginner");
}
// prints: Club player
~~~

### Comparison and logic operators
- «===» equal, «!==» not equal (always use these, not «==» and «!=», which convert types first).
- «<», «<=», «>», «>=».
- «&&» (and), «||» (or), «!» (not).

~~~typescript
const inCheck = true;
const hasMoves = false;
const status = inCheck && !hasMoves ? "checkmate" : "keep playing";
console.log(status);   // checkmate
~~~
The «condition ? a : b» form is the **ternary operator**: a tiny if/else that produces a value.

### TypeScript spots impossible comparisons
~~~typescript
const moveCount: number = 12;
// if (moveCount === "12") {}
// ❌ This comparison appears to be unintentional because the types 'number' and 'string' have no overlap.
~~~

### Truthy and falsy
«0», «""», «null», «undefined» and «NaN» count as false in a condition; almost everything else counts as true. Be careful: «if (score)» is false when the score is 0!`,
        m: ['Using «=» (assignment) instead of «===» (comparison) in a condition.', 'Using «==», which converts types and gives surprises like «0 == ""» being true.', 'Writing «if (count)» when 0 is a valid value — compare explicitly with «count !== undefined».'],
        s: '«if», «else if» and «else» choose between paths; compare with «===» and «!==», combine with «&&», «||» and «!», and use the ternary for small choices. TypeScript reports comparisons that can never be true.',
        p: { task: 'Write a function that takes a rating and returns "Beginner", "Club", "Master" or "Grandmaster" using if/else if/else.' },
        q: [
          { k: 'mc', q: 'Which operator checks equality without converting types?', o: ['«===»', '«==»', '«=»', '«=>»'], a: 0, e: '«===» is strict equality; «=» is assignment.' },
          { k: 'mc', q: 'What does TypeScript say about «const r: number = 5; if (r === "5") {}»?', o: ['Error: the types number and string have no overlap', 'Nothing, it is true', 'Nothing, it is false', 'It converts "5" to 5'], a: 0, e: 'Comparing values whose types can never match is reported as unintentional.' },
          {
            k: 'out',
            code: R`const score = 7;
if (score > 10) {
  console.log("high");
} else if (score > 5) {
  console.log("medium");
} else {
  console.log("low");
}`,
            o: ['medium', 'high', 'low', 'medium\nlow'],
            a: 0,
            e: '7 is not above 10 but is above 5, so only the second branch runs.'
          },
          { k: 'fill', q: 'Complete the ternary operator.', code: R`const rating: number = 2600;
const label = rating >= 2500 ___ "GM" : "player";`, a: ['?'], e: 'The ternary is «condition ? valueIfTrue : valueIfFalse».' },
          {
            k: 'bug',
            code: R`const moves: number = 3;
if (moves = 0) {
  console.log("No moves yet");
}`,
            a: 2,
            e: 'A single «=» tries to assign 0 to a constant. Comparison needs «===».',
            fix: 'if (moves === 0) {'
          }
        ]
      },
      {
        t: 'Narrowing: conditions with types',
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
        m: ['Using «==» instead of «===».', 'Accessing a property that only exists on one union member without narrowing.', 'Using the non-null assertion «!» to hide a real null problem.'],
        s: 'Narrow unions with typeof, instanceof, «in» and tag fields; discriminated unions plus switch make complex data safe.',
        q: [
          { k: 'mc', q: 'Inside «if (typeof x === "number")», x is…', o: ['number', 'string | number', 'unknown', 'any'], a: 0, e: 'The typeof check narrows the union.' },
          { k: 'mc', q: 'In a discriminated union, the shared field (like «kind») is called…', o: ['the discriminant / tag', 'the generic', 'the decorator', 'the prototype'], a: 0, e: 'It tells TypeScript which variant you have.' },
          {
            k: 'bug',
            code: R`function len(x: string | string[] | null) {
  if (x === null) return 0;
  return x.length;
}
const n: string = len("abc");`,
            a: 5,
            e: 'len returns a number, but it is assigned to a string variable.',
            fix: 'const n: number = len("abc");'
          },
          {
            k: 'out',
            code: R`function describe(x: string | number): string {
  if (typeof x === "string") return x.toUpperCase();
  return x.toFixed(1);
}
console.log(describe("e4"), describe(3));`,
            o: ['E4 3.0', 'e4 3', 'E4 3', 'E4 3.00'],
            a: 0,
            e: 'The string branch upper-cases "e4"; the number branch formats 3 with one decimal place.'
          },
          { k: 'fill', q: 'Fall back to "Unknown" when the city is missing.', code: R`const address: { city?: string } = {};
const city = address.city ___ "Unknown";`, a: ['??', '||'], e: '«??» (nullish coalescing) uses the right side when the left is null or undefined.' }
        ],
        p: { task: 'Write «area(shape)» for a union of { kind: "square"; size: number } and { kind: "circle"; r: number }.' }
      },
      {
        t: 'Loops and typed arrays',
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
        m: ['Using «for...in» on arrays (it yields string keys).', 'Mutating arrays you meant to keep constant — use «readonly».', 'Indexing a Record and assuming the key exists (enable «noUncheckedIndexedAccess» for extra safety).'],
        s: 'Loop variables are typed automatically; map/filter keep types; «readonly» and «as const» protect data; «Record» types dictionaries.',
        q: [
          { k: 'mc', q: 'What is the type of «[1, 2, 3].map(n => n + "")»?', o: ['string[]', 'number[]', 'any[]', '(string | number)[]'], a: 0, e: 'The callback returns strings.' },
          { k: 'mc', q: 'What does «as const» do to an array literal?', o: ['Makes it a readonly tuple of literal types', 'Makes it const at runtime only', 'Converts it to a Set', 'Nothing'], a: 0, e: 'It freezes the literal types for the compiler.' },
          { k: 'fill', q: 'Type an object mapping piece names to values.', code: 'const v: ___<string, number> = { rook: 5 };', a: ['Record'], e: 'Record<K, V> describes a dictionary.' },
          {
            k: 'out',
            code: R`const ratings: number[] = [1500, 1720, 1610];
const strong = ratings.filter(r => r > 1600);
console.log(strong.length, strong[0]);`,
            o: ['2 1720', '1 1720', '2 1610', '3 1500'],
            a: 0,
            e: '1720 and 1610 pass the filter, in their original order.'
          },
          {
            k: 'bug',
            code: R`const FILES = ["a", "b", "c"] as const;
type FileLetter = typeof FILES[number];
const f: FileLetter = "d";`,
            a: 3,
            e: 'FileLetter is "a" | "b" | "c", so "d" is not allowed.',
            fix: 'const f: FileLetter = "c";'
          }
        ],
        p: { task: 'Use «as const» to create the 8 files and derive a FileLetter type from it.' }
      },
      {
        t: 'while loops, break and continue',
        b: R`
A «for...of» loop walks through a collection. When you do not know in advance how many steps you need, use «while»: it repeats as long as its condition is true.

~~~typescript
let pawns = 8;
let turn = 0;
while (pawns > 5) {
  pawns--;          // lose a pawn
  turn++;
}
console.log(turn, pawns);   // 3 5
~~~

### The classic counting loop
~~~typescript
for (let i = 1; i <= 3; i++) {
  console.log("Round " + i);
}
// Round 1
// Round 2
// Round 3
~~~
The three parts are: start («let i = 1»), keep going while («i <= 3»), and step («i++»).

### break and continue
- «break» leaves the loop immediately.
- «continue» skips the rest of this pass and moves on to the next one.

~~~typescript
const moves = ["e4", "e5", "Qh5", "Nc6", "Bc4", "Nf6", "Qxf7#"];
for (const m of moves) {
  if (!m.includes("x")) continue;   // skip quiet moves
  console.log("Capture:", m);
  if (m.endsWith("#")) break;       // stop at checkmate
}
// Capture: Qxf7#
~~~

### do...while
«do { … } while (condition);» checks the condition *after* the body, so the body always runs at least once — handy for "ask until the answer is valid".

A loop whose condition never becomes false is an **infinite loop**. Make sure something inside the loop moves you towards the exit.`,
        m: ['Forgetting to update the loop variable, causing an infinite loop.', 'Off-by-one errors: «i <= arr.length» reads one past the end.', 'Using «break» when you meant «continue» (or the other way round).'],
        s: '«while» repeats while a condition holds; the counting «for» has start, condition and step; «break» exits a loop and «continue» skips to the next pass; «do...while» always runs once.',
        p: { task: 'Start with 1 grain of rice on square 1 and double it on each square. Use a while loop to find the first square that holds more than 1000 grains.' },
        q: [
          {
            k: 'out',
            code: R`let n = 1;
let steps = 0;
while (n < 20) {
  n *= 3;
  steps++;
}
console.log(steps, n);`,
            o: ['3 27', '2 9', '3 9', '4 81'],
            a: 0,
            e: 'n goes 1 → 3 → 9 → 27; after three steps 27 is no longer below 20.'
          },
          { k: 'mc', q: 'What does «continue» do inside a loop?', o: ['Skips the rest of this pass and starts the next one', 'Leaves the loop', 'Restarts the loop from the beginning', 'Pauses the program'], a: 0, e: '«break» leaves; «continue» skips ahead.' },
          { k: 'mc', q: 'How many times does the body of a «do...while» loop run at minimum?', o: ['Once', 'Zero times', 'Twice', 'It depends on the type'], a: 0, e: 'The condition is checked after the body.' },
          { k: 'fill', q: 'Stop the loop as soon as e8 is reached.', code: R`for (const sq of ["e1", "e8", "h8"]) {
  if (sq === "e8") ___;
  console.log(sq);
}`, a: ['break'], e: '«break» exits the loop immediately.' },
          {
            k: 'bug',
            code: R`const files = ["a", "b", "c"];
for (let i = 0; i <= files.length; i++) {
  console.log(files[i].toUpperCase());
}`,
            a: 2,
            e: 'With «<=» the loop reads «files[3]», which is undefined, and crashes. Use «<».',
            fix: 'for (let i = 0; i < files.length; i++) {'
          }
        ]
      },
      {
        t: 'Typed functions',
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
        m: ['Leaving parameters untyped (implicitly «any») — turn on «noImplicitAny» (part of strict).', 'Putting optional parameters before required ones.', 'Returning different types from different branches by accident — annotate the return type.'],
        s: 'Annotate parameters and (usually) return types; use optional «?», defaults and rest parameters; describe callbacks with function types.',
        q: [
          { k: 'mc', q: 'Which parameter is optional?', o: ['«title?: string»', '«title: string?»', '«?title: string»', '«title: optional string»'], a: 0, e: 'The ? goes after the name.' },
          { k: 'mc', q: 'What is the type of «(a: number) => a > 0»?', o: ['(a: number) => boolean', '(a: number) => number', 'boolean', 'Function'], a: 0, e: 'Comparisons return boolean.' },
          {
            k: 'bug',
            code: R`function area(w: number, h: number): number {
  if (w < 0) return "invalid";
  return w * h;
}`,
            a: 2,
            e: 'The function promises a number but returns a string on line 2.',
            fix: '  if (w < 0) return 0;'
          },
          {
            k: 'out',
            code: R`function greet(name: string, title?: string): string {
  return title ? title + " " + name : name;
}
const add = (a: number, b: number = 10): number => a + b;
console.log(greet("Carlsen", "GM"), greet("Ada"), add(5));`,
            o: ['GM Carlsen Ada 15', 'GM Carlsen undefined Ada 15', 'Carlsen GM Ada 15', 'GM Carlsen Ada 5'],
            a: 0,
            e: 'The missing title is undefined (falsy), and b defaults to 10.'
          },
          { k: 'fill', q: 'Collect any number of arguments into an array (a rest parameter).', code: R`function sum(___nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0);
}
console.log(sum(1, 2, 3));`, a: ['...'], e: 'A rest parameter is written with three dots.' }
        ],
        p: { task: 'Type a function «applyTwice(fn, x)» where fn takes and returns a number.' }
      },
      {
        t: 'Scope and closures',
        b: R`
**Scope** is the part of the program where a name can be used. «let» and «const» are **block-scoped**: they live only inside the nearest pair of curly braces.

~~~typescript
const board = "standard";          // module scope: visible below
function play() {
  const opening = "London";        // function scope
  if (opening.length > 3) {
    const note = "solid";          // block scope: only inside these braces
    console.log(board, opening, note);
  }
  // console.log(note);  // ❌ Cannot find name 'note'.
}
play();   // standard London solid
~~~

### Shadowing
An inner variable with the same name hides (shadows) the outer one inside its block. It is legal but often confusing, so choose different names.

### Closures
A function remembers the variables that were in scope where it was **created**, even after the outer function has finished. This is called a **closure**.

~~~typescript
function makeCounter() {
  let count = 0;
  return () => {
    count++;
    return count;
  };
}
const nextMove = makeCounter();
nextMove();
nextMove();
console.log(nextMove());   // 3
~~~
Each call to «makeCounter» creates a fresh «count», so two counters never interfere — like two separate chess clocks.

TypeScript infers the return type of «makeCounter» as «() => number» without any annotation.`,
        m: ['Trying to use a block-scoped variable outside its braces.', 'Shadowing an outer variable by accident and changing the wrong one.', 'Expecting two closures from separate calls to share the same variable.'],
        s: '«let» and «const» are visible only inside their block. Inner names can shadow outer ones. A closure is a function that keeps access to the variables around it when it was created.',
        p: { task: 'Write «makeClock(seconds)» that returns a function; each call subtracts 10 seconds and returns the time left, never going below 0.' },
        q: [
          {
            k: 'out',
            code: R`function makeAdder(step: number) {
  return (x: number) => x + step;
}
const addTen = makeAdder(10);
console.log(addTen(5), makeAdder(1)(1));`,
            o: ['15 2', '15 11', '5 1', '10 2'],
            a: 0,
            e: '«addTen» remembers step = 10, so 5 + 10 = 15; a new adder with step 1 gives 1 + 1 = 2.'
          },
          { k: 'mc', q: 'Where can a «const» declared inside an «if» block be used?', o: ['Only inside that block', 'Anywhere in the function', 'Anywhere in the file', 'Only after the if statement'], a: 0, e: '«let» and «const» are block-scoped.' },
          {
            k: 'out',
            code: R`let piece = "rook";
{
  let piece = "bishop";
  console.log(piece);
}
console.log(piece);`,
            o: ['bishop\nrook', 'bishop\nbishop', 'rook\nrook', 'rook\nbishop'],
            a: 0,
            e: 'The inner «piece» shadows the outer one only inside the braces.'
          },
          { k: 'fill', q: 'Use the remembered variable from the outer function.', code: R`function multiplier(factor: number) {
  return (n: number) => n * ___;
}`, a: ['factor'], e: 'The inner arrow function closes over «factor».' },
          {
            k: 'bug',
            code: R`function makeCounter() {
  const count = 0;
  return () => {
    count++;
    return count;
  };
}`,
            a: 2,
            e: 'The closure changes «count», so it must be declared with «let».',
            fix: '  let count = 0;'
          }
        ]
      },
      {
        t: 'Maps and Sets',
        b: R`
Arrays keep things in order. Two other built-in collections are often a better fit:
- A **Map** stores key → value pairs, like a scoresheet of players and points.
- A **Set** stores unique values, like the squares a knight has already visited.

### Map
~~~typescript
const values = new Map<string, number>();
values.set("pawn", 1);
values.set("knight", 3);
values.set("rook", 5);
console.log(values.get("rook"));   // 5
console.log(values.has("king"));   // false
console.log(values.size);          // 3
for (const [piece, v] of values) {
  console.log(piece, v);           // in insertion order
}
~~~
«get» returns «number | undefined», because the key might be missing. TypeScript makes you handle that, for example with «?? 0».

### Set
~~~typescript
const visited = new Set<string>();
visited.add("e4");
visited.add("d4");
visited.add("e4");                 // duplicates are ignored
console.log(visited.size);         // 2
const unique = [...new Set(["a", "b", "a", "c"])];
console.log(unique.join(""));      // abc
~~~

### Map or plain object?
A «Record<string, number>» object is fine for fixed keys known in advance. Choose a Map when keys are added and removed while the program runs, when keys are not strings, or when you need «size» and reliable insertion order.`,
        m: ['Using «map[key]» instead of «map.get(key)» — square brackets do not read Map entries.', 'Forgetting that «get» may return undefined.', 'Putting arrays or objects in a Set and expecting equal-looking ones to be merged — they are compared by identity.'],
        s: 'Map holds typed key/value pairs with «set», «get», «has», «delete» and «size»; Set holds unique values with «add» and «has». Both iterate in insertion order.',
        p: { task: 'Given a list of moves like ["Nf3", "Nc6", "Nf3"], count how many times each move appears using a Map<string, number>, then print each move and its count.' },
        q: [
          { k: 'mc', q: 'For «const m = new Map<string, number>()», what is the type of «m.get("rook")»?', o: ['number | undefined', 'number', 'string', 'any'], a: 0, e: 'The key may be missing, so undefined is possible.' },
          { k: 'mc', q: 'What happens when you add a value to a Set that already contains it?', o: ['Nothing — the Set stays the same', 'It is stored twice', 'An error is thrown', 'The old value is removed'], a: 0, e: 'Sets keep only unique values.' },
          {
            k: 'out',
            code: R`const s = new Set<number>([3, 1, 3, 2, 1]);
console.log(s.size, s.has(2));`,
            o: ['3 true', '5 true', '3 false', '4 true'],
            a: 0,
            e: 'Only 3, 1 and 2 are unique, and 2 is among them.'
          },
          { k: 'fill', q: 'Create an empty typed dictionary of player ratings.', code: 'const ratings = new ___<string, number>();', a: ['Map'], e: '«Map<K, V>» is the built-in key/value collection.' },
          {
            k: 'bug',
            code: R`const count = new Map<string, number>();
for (const piece of ["pawn", "pawn", "rook"]) {
  count.set(piece, count.get(piece) + 1);
}`,
            a: 3,
            e: '«count.get(piece)» may be undefined (the first time), so TypeScript rejects «+ 1». Provide a default.',
            fix: '  count.set(piece, (count.get(piece) ?? 0) + 1);'
          }
        ]
      },
      {
        t: 'Solving small problems step by step',
        b: R`
Knowing the syntax is like knowing how the pieces move. Solving problems is the actual game. A simple routine helps:

1. **Understand** the problem. Work through two or three small examples by hand.
2. **Plan** in plain words: "go through each piece, add its value".
3. **Write the types first** — the function's inputs and output.
4. **Code** the plan.
5. **Test** normal cases *and* edge cases: an empty list, one item, unusual input.

### Example: material count
~~~typescript
// Problem: given the captured pieces, how much material was won?
const VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };

function material(captured: string[]): number {
  let total = 0;
  for (const piece of captured) {
    total += VALUES[piece] ?? 0;
  }
  return total;
}
console.log(material(["p", "n", "p"]));   // 5
console.log(material([]));                // 0  (edge case)
~~~

### Example: light or dark square?
~~~typescript
// Problem: is a square such as "e4" light or dark?
function squareColour(square: string): "light" | "dark" {
  const file = square.charCodeAt(0) - "a".charCodeAt(0) + 1;   // a=1 … h=8
  const rank = Number(square[1]);
  return (file + rank) % 2 === 0 ? "dark" : "light";
}
console.log(squareColour("a1"));   // dark
console.log(squareColour("e4"));   // light
~~~
Notice the return type «"light" | "dark"»: it documents exactly what the function can answer, and TypeScript checks every branch.

### When you are stuck
Print intermediate values with «console.log», solve a smaller version of the problem first, or explain the code line by line to a friend (or a rubber duck).`,
        m: ['Starting to type before understanding the problem.', 'Only testing the "happy path" and forgetting empty or unusual input.', 'Writing one huge function instead of small, named steps.'],
        s: 'Understand with examples, plan in words, write the types, code it, then test normal and edge cases. Small functions with precise return types are easier to get right.',
        p: { task: 'Write «countChecks(moves: string[]): number» that counts moves ending in "+", and test it with an empty list and a list with no checks.' },
        q: [
          {
            k: 'out',
            code: R`function countChecks(moves: string[]): number {
  let n = 0;
  for (const m of moves) {
    if (m.endsWith("+")) n++;
  }
  return n;
}
console.log(countChecks(["e4", "Bb5+", "c6", "Qa4+", "b5"]));`,
            o: ['2', '5', '1', '0'],
            a: 0,
            e: 'Only "Bb5+" and "Qa4+" end with a plus sign.'
          },
          { k: 'mc', q: 'What is a good first step when facing a new problem?', o: ['Work through a few small examples by hand', 'Start typing code immediately', 'Search for a library', 'Make everything «any»'], a: 0, e: 'Examples show you what the program really has to do.' },
          { k: 'mc', q: 'Why test a function with an empty list?', o: ['It is an edge case that often breaks code', 'Empty lists are faster', 'TypeScript requires it', 'It never matters'], a: 0, e: 'Edge cases like empty input reveal hidden assumptions.' },
          { k: 'fill', q: 'Find the highest rating in one line.', code: R`const ratings = [1500, 1720, 1610];
const best = Math.___(...ratings);`, a: ['max'], e: '«Math.max» returns the largest of its arguments.' },
          {
            k: 'bug',
            code: R`function maxRating(ratings: number[]): number {
  let best = 0;
  for (const r of ratings) {
    if (r < best) best = r;
  }
  return best;
}`,
            a: 4,
            e: 'The comparison is backwards, so «best» never grows. Keep the larger value.',
            fix: '    if (r > best) best = r;'
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`const a: number = 0;
console.log(a ? "yes" : "no", a === 0 && "zero");`,
        o: ['no zero', 'yes zero', 'no true', 'no false'],
        a: 0,
        e: '0 is falsy, so the ternary picks "no"; «a === 0» is true, so «&&» returns its right side, "zero".'
      },
      { k: 'mc', q: 'Which check narrows «{ swim(): void } | { fly(): void }» to the swimming type?', o: ['«"swim" in animal»', '«typeof animal === "swim"»', '«animal instanceof swim»', '«animal.swim === true»'], a: 0, e: 'The «in» operator narrows by property name.' },
      {
        k: 'out',
        code: R`const words = ["Nf3", "d5", "g3"];
console.log(words.map(w => w.length).join("-"));`,
        o: ['3-2-2', '322', '3,2,2', 'Nf3-d5-g3'],
        a: 0,
        e: '«map» turns each move into its length; «join("-")» glues them with dashes.'
      },
      {
        k: 'bug',
        code: R`let count = 0;
while (count < 3) {
  console.log(count);
  count--;
}`,
        a: 4,
        e: 'Counting down means «count» never reaches 3, so the loop never ends.',
        fix: '  count++;'
      },
      { k: 'fill', q: 'Complete the function type.', code: 'type Evaluator = (fen: string) ___ number;', a: ['=>'], e: 'Function types use an arrow before the return type.' },
      {
        k: 'out',
        code: R`function counter() {
  let n = 0;
  return () => ++n;
}
const a = counter();
const b = counter();
a(); a();
console.log(a(), b());`,
        o: ['3 1', '3 4', '1 1', '2 1'],
        a: 0,
        e: 'Each call to «counter» makes its own «n»; «a» has been called three times, «b» once.'
      },
      { k: 'mc', q: 'Which built-in collection automatically ignores duplicate values?', o: ['Set', 'Map', 'Array', 'Record'], a: 0, e: 'A Set stores each value at most once.' },
      { k: 'fill', q: 'Check whether the square has been visited.', code: R`const seen = new Set<string>(["e4"]);
console.log(seen.___("e4"));`, a: ['has'], e: '«has» returns true if the value is in the Set.' },
      {
        k: 'bug',
        code: R`const pieces = new Map<string, number>();
pieces.set("rook", 5);
console.log(pieces["rook"]);`,
        a: 3,
        e: 'Map entries are read with «get»; square brackets look for an ordinary property (a type error in strict mode).',
        fix: 'console.log(pieces.get("rook"));'
      },
      { k: 'mc', q: 'Which statement leaves a loop immediately?', o: ['break', 'continue', 'return false', 'skip'], a: 0, e: '«break» exits the nearest loop.' },
      {
        k: 'out',
        code: R`const moves = ["e4", "e5", "Nf3", "Nc6"];
let white = 0;
for (let i = 0; i < moves.length; i += 2) white++;
console.log(white);`,
        o: ['2', '4', '1', '3'],
        a: 0,
        e: 'The loop visits indexes 0 and 2 — the moves White played.'
      },
      { k: 'mc', q: 'A function should return the highest rating in a list. Which input is the most important edge case to test?', o: ['An empty list', 'A list of two equal numbers', 'A list sorted in order', 'A list of positive numbers'], a: 0, e: 'An empty list has no highest value; decide and test what the function should do.' },
      { k: 'mc', q: 'Which strict-mode option reports untyped parameters?', o: ['noImplicitAny', 'allowJs', 'esModuleInterop', 'skipLibCheck'], a: 0, e: 'noImplicitAny forbids implicit any.' },
      { k: 'mc', q: 'How do you narrow a «Date | string» to Date?', o: ['«x instanceof Date»', '«typeof x === "date"»', '«x is Date»', '«x as Date» always'], a: 0, e: 'instanceof checks the class.' }
    ]
  });
})();
