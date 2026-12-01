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
          },
          { k: 'fill', q: 'Fill in the operator so «"Inactive"» is used only when «status» is null or undefined.', code: 'const label = status ___ "Inactive";', a: ['??'], e: 'The nullish coalescing operator «??» falls back only for null and undefined.' },
          { k: 'mc', q: 'Which of these values is falsy?', o: ['«NaN»', '«"false"»', '«[]»', '«-1»'], a: 0, e: 'NaN is falsy. The string "false", an empty array and -1 are all truthy.' }
        ],
        p: {
          task: 'Given a material difference number, log "Winning", "Equal" or "Losing" using a ternary or if/else.',
          code: R`const material = -2;
const status = material > 0 ? "Winning" : material === 0 ? "Equal" : "Losing";
console.log(status);`
        }
      },
      {
        t: 'Arrays: lists of values',
        b: R`
An **array** is an ordered list. Each item has an **index** (its position), starting at 0.

~~~javascript
const pieces = ["king", "queen", "rook"];
console.log(pieces[0]);        // king (the first item)
console.log(pieces.length);    // 3
console.log(pieces.at(-1));    // rook (the last item)
pieces[1] = "bishop";          // replace an item
console.log(pieces);           // [ "king", "bishop", "rook" ]
~~~

«const» stops you replacing the whole array, but you can still change what is inside it.

### Adding and removing
~~~javascript
const moves = ["e4", "e5"];
moves.push("Nf3");             // add to the end
moves.unshift("start");        // add to the front
const last = moves.pop();      // remove from the end (returns it)
const first = moves.shift();   // remove from the front
console.log(last, first, moves.length); // Nf3 start 2
~~~

### Looking inside
~~~javascript
const ratings = [1200, 1550, 1800, 2100];
console.log(ratings.includes(1800));   // true
console.log(ratings.indexOf(1550));    // 1
console.log(ratings.slice(1, 3));      // [ 1550, 1800 ] (a copy of part)
console.log(ratings.join(" / "));      // 1200 / 1550 / 1800 / 2100
console.log([1, 2].concat([3, 4]));    // [ 1, 2, 3, 4 ]
~~~

«slice» copies part of an array without changing it. «splice» (with a p) changes the array: «arr.splice(1, 2)» removes 2 items starting at index 1.

Arrays can hold anything, even other arrays. A chess board is often stored as an array of 8 rows.`,
        m: ['Starting to count at 1: the first item is «arr[0]».', 'Confusing «slice» (copies, original unchanged) with «splice» (changes the original).', 'Reading «arr[arr.length]», which is always undefined. The last item is «arr[arr.length - 1]» or «arr.at(-1)».'],
        s: 'Arrays are ordered lists indexed from 0. Use push/pop for the end, unshift/shift for the front, includes/indexOf to search, slice to copy part, and join to make a string.',
        q: [
          { k: 'out', code: R`const a = [10, 20, 30];
a.push(40);
a.shift();
console.log(a[0], a.length);`, o: ['20 3', '10 4', '20 4', '10 3'], a: 0, e: 'push makes [10, 20, 30, 40]; shift removes 10, leaving [20, 30, 40].' },
          { k: 'mc', q: 'What is the index of the first item in an array?', o: ['0', '1', '-1', 'It depends on the array'], a: 0, e: 'JavaScript arrays are zero-indexed.' },
          { k: 'fill', q: 'Fill in the method that adds «"Bc4"» to the end of the array.', code: 'moves.___("Bc4");', a: ['push'], e: '«push» adds items to the end.' },
          { k: 'mc', q: 'What does «[5, 6, 7, 8].slice(1, 3)» give?', o: ['«[6, 7]»', '«[5, 6, 7]»', '«[6, 7, 8]»', '«[7, 8]»'], a: 0, e: 'slice(start, end) includes start but stops before end: indexes 1 and 2.' },
          {
            k: 'bug',
            code: R`const scores = [3, 8, 5];
const last = scores[scores.length];
console.log("Last score:", last);`,
            a: 2,
            e: 'Indexes go up to length - 1, so scores[3] is undefined.',
            fix: 'const last = scores[scores.length - 1];'
          }
        ],
        p: {
          task: 'Start with an empty list of captured pieces. Push three captures, remove the last one (it was a mistake), and print how many remain and the list joined with commas.',
          code: R`const captured = [];
captured.push("pawn", "knight", "queen");
captured.pop();
console.log(captured.length, captured.join(", "));`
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
          { k: 'fill', q: 'Fill the blank to loop over the values of an array.', code: 'for (const move ___ moves) { console.log(move); }', a: ['of'], e: 'for...of iterates values.' },
          { k: 'mc', q: 'What does «continue» do inside a loop?', o: ['Skips the rest of this round and starts the next one', 'Stops the loop completely', 'Restarts the loop from the beginning', 'Pauses the program'], a: 0, e: '«continue» jumps to the next iteration; «break» leaves the loop.' },
          {
            k: 'bug',
            code: R`const files = ["a", "b", "c"];
for (let i = 0; i <= files.length; i++) {
  console.log(files[i].toUpperCase());
}`,
            a: 2,
            e: 'With «<=» the loop reaches i = 3, where files[3] is undefined, so toUpperCase throws a TypeError.',
            fix: 'for (let i = 0; i < files.length; i++) {'
          }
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
          },
          { k: 'fill', q: 'Fill in the default value so «greet()» prints «Hello, player».', code: R`const greet = (name ___ "player") => console.log("Hello, " + name);
greet();`, a: ['='], e: 'A default parameter is written «name = value».' },
          { k: 'mc', q: 'What does a function return if it has no «return» statement?', o: ['undefined', 'null', '0', 'The last value it computed'], a: 0, e: 'Without return, every JavaScript function returns undefined.' }
        ],
        p: {
          task: 'Write «isLightSquare(file, rank)» (a=1) that returns true for light squares. a1 is dark.',
          code: R`const isLightSquare = (file, rank) => (file + rank) % 2 === 1;
console.log(isLightSquare(1, 1), isLightSquare(8, 1));`
        }
      },
      {
        t: 'Scope, hoisting and closures',
        b: R`
**Scope** is the area of code where a name can be used. Think of it as the squares a piece can see.

- Names declared with «let» and «const» live inside the nearest «{ }» block.
- Names declared inside a function are invisible outside it.
- Inner code can see outer names, but not the other way round.

~~~javascript
const board = "main";              // global: visible everywhere
function play() {
  const move = "e4";               // local to play()
  if (true) {
    const note = "good";           // local to this block
    console.log(board, move, note);
  }
  // console.log(note);            // ReferenceError: note is not defined
}
play();
let x = 1;
{ let x = 2; console.log("inner", x); } // a new x that hides the outer one
console.log("outer", x);
~~~

### Hoisting
Before running, JavaScript scans for declarations. **Function declarations** are fully hoisted, so you can call them before the line where they appear. «let» and «const» are not usable before their line: that gap is the **temporal dead zone**.

~~~javascript
console.log(square(4));            // 16, works thanks to hoisting
function square(n) { return n * n; }

try {
  console.log(total);              // too early
} catch (e) {
  console.log(e.name);             // ReferenceError
}
let total = 10;
~~~

### Closures
A function keeps access to the variables around it, even after the outer function has finished. That bundle of function plus remembered variables is a **closure**.

~~~javascript
function makeScorer(name) {
  let points = 0;
  return (p) => {
    points += p;
    return name + ": " + points;
  };
}
const ada = makeScorer("Ada");
console.log(ada(1));    // Ada: 1
console.log(ada(0.5));  // Ada: 1.5
~~~

### Why not var?
Old code uses «var», which ignores blocks and is scoped to the whole function. That causes surprises, so modern code uses «let» and «const».`,
        m: ['Using a variable outside the block where it was declared.', 'Accidentally creating a global by assigning to a name you never declared (in non-strict code).', 'Using «var» inside loops and being surprised that every callback sees the same value.'],
        s: '«let» and «const» are block-scoped; inner scopes see outer names. Function declarations are hoisted; let/const are in the temporal dead zone until their line. Closures let functions remember variables from where they were created.',
        q: [
          { k: 'out', code: R`let n = 1;
if (true) {
  let n = 5;
  n++;
}
console.log(n);`, o: ['1', '6', '5', 'Error'], a: 0, e: 'The inner «let n» is a separate variable that only exists inside the block.' },
          { k: 'mc', q: 'Which can you call before the line where it is written?', o: ['A function declaration', 'An arrow function stored in a const', 'A function expression stored in a let', 'None of them'], a: 0, e: 'Only function declarations are hoisted with their body.' },
          { k: 'out', code: R`function counter() {
  let c = 0;
  return () => c += 2;
}
const tick = counter();
tick();
console.log(tick());`, o: ['4', '2', '0', 'undefined'], a: 0, e: 'The closure remembers c between calls: 2 after the first call, 4 after the second.' },
          { k: 'fill', q: 'Fill in the keyword that makes «i» block-scoped, so each round gets its own copy.', code: R`for (___ i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}`, a: ['let'], e: 'With «let», each loop iteration has a fresh i, printing 0, 1, 2. «var» would print 3 three times.' },
          {
            k: 'bug',
            code: R`function score(points) {
  let bonus = 0;
  if (points > 10) {
    let bonus = 5;
  }
  return points + bonus;
}
console.log(score(20)); // expected 25`,
            a: 4,
            e: 'The inner «let» creates a new bonus that only lives inside the if block, so the outer bonus stays 0 and the result is 20.',
            fix: '    bonus = 5;'
          }
        ],
        p: {
          task: 'Write «makeClock(seconds)» that returns a function. Each call takes one second off and returns the time left, never going below 0.',
          code: R`function makeClock(seconds) {
  let left = seconds;
  return () => {
    if (left > 0) left--;
    return left;
  };
}
const tick = makeClock(2);
console.log(tick(), tick(), tick());`
        }
      },
      {
        t: 'Objects: grouping data',
        b: R`
An **object** groups related values under names called **keys** (or properties). Where an array is a numbered list, an object is a labelled box.

~~~javascript
const player = {
  name: "Judit",
  rating: 2735,
  country: "HU",
  isActive: false
};
console.log(player.name);          // Judit (dot notation)
console.log(player["rating"]);     // 2735 (bracket notation)
player.rating = 2740;              // change a value
player.title = "GM";               // add a new key
delete player.isActive;            // remove a key
console.log(player);
console.log(player.coach);         // undefined (no such key)
~~~

Use brackets when the key is in a variable: «player[key]».

### Methods
A function stored in an object is a **method**. Inside it, «this» means the object:

~~~javascript
const clock = {
  white: 300,
  black: 300,
  spend(colour, seconds) {
    this[colour] -= seconds;
    return this[colour];
  }
};
console.log(clock.spend("white", 12)); // 288
~~~

### Looping over objects
~~~javascript
const values = { pawn: 1, knight: 3, rook: 5 };
console.log(Object.keys(values));    // [ "pawn", "knight", "rook" ]
console.log(Object.values(values));  // [ 1, 3, 5 ]
for (const [piece, v] of Object.entries(values)) {
  console.log(piece + " = " + v);
}
console.log("queen" in values);      // false
~~~

### Arrays of objects
Most real data looks like this: a list of records.

~~~javascript
const games = [
  { white: "Ada", black: "Bo", result: "1-0" },
  { white: "Cy", black: "Ada", result: "0-1" }
];
for (const g of games) console.log(g.white + " vs " + g.black + ": " + g.result);
~~~`,
        m: ['Writing «player.key» when the key is stored in a variable called key: use «player[key]».', 'Forgetting commas between properties in an object literal.', 'Using an arrow function as a method and expecting «this» to be the object.'],
        s: 'Objects store values under named keys. Read with dot or bracket notation, add and delete keys freely, put functions inside as methods, and loop with «Object.keys», «Object.values» and «Object.entries».',
        q: [
          { k: 'out', code: R`const p = { name: "Bo", rating: 1500 };
const key = "rating";
p[key] += 100;
console.log(p.rating);`, o: ['1600', '1500', 'undefined', 'NaN'], a: 0, e: 'p[key] is p["rating"], so 1500 + 100 = 1600.' },
          { k: 'mc', q: 'What does reading a key that does not exist return?', o: ['undefined', 'null', 'An error', 'An empty string'], a: 0, e: 'Missing properties read as undefined.' },
          { k: 'fill', q: 'Fill in the method that gives an array of an object\'s keys.', code: 'console.log(Object.___({ a: 1, b: 2 }).length); // 2', a: ['keys', 'values', 'entries'], e: '«Object.keys» returns the keys; values and entries would also have length 2.' },
          { k: 'mc', q: 'Inside a regular method, what does «this» refer to when called as «clock.spend()»?', o: ['The «clock» object', 'The spend function', 'The global object always', 'undefined always'], a: 0, e: 'When a method is called with a dot, «this» is the object before the dot.' },
          {
            k: 'bug',
            code: R`const piece = {
  name: "rook"
  value: 5
};
console.log(piece.value);`,
            a: 2,
            e: 'Properties must be separated by commas, so this is a SyntaxError.',
            fix: '  name: "rook",'
          }
        ],
        p: {
          task: 'Create an object for a tournament with a name, a round number and a list of players. Add a method «nextRound()» that adds 1 to the round and returns it.',
          code: R`const tournament = {
  name: "Spring Open",
  round: 1,
  players: ["Ada", "Bo", "Cy"],
  nextRound() { this.round++; return this.round; }
};
tournament.nextRound();
console.log(tournament.name, "round", tournament.round, "with", tournament.players.length, "players");`
        }
      },
      {
        t: 'More array methods',
        b: R`
Beyond «map», «filter» and «reduce», arrays have methods that answer common questions in one line. Each takes a **callback**: a function that gets called for every item.

~~~javascript
const players = [
  { name: "Ada", rating: 1850 },
  { name: "Bo", rating: 1420 },
  { name: "Cy", rating: 2010 }
];
console.log(players.find(p => p.rating > 1800).name);  // Ada (first match)
console.log(players.findIndex(p => p.name === "Cy"));   // 2
console.log(players.some(p => p.rating > 2000));        // true (at least one)
console.log(players.every(p => p.rating > 1500));       // false (not all)
console.log(players.find(p => p.rating > 3000));        // undefined (no match)
~~~

### Sorting
«sort» changes the array in place. Give it a compare function: return a negative number to put «a» first, positive to put «b» first.

~~~javascript
const ratings = [1850, 1420, 2010];
ratings.sort((a, b) => a - b);         // smallest first
console.log(ratings);                  // [ 1420, 1850, 2010 ]
ratings.sort((a, b) => b - a);         // largest first
console.log(ratings);                  // [ 2010, 1850, 1420 ]
const names = ["cy", "Ada", "bo"];
console.log(names.toSorted());         // [ "Ada", "bo", "cy" ] (capitals first)
~~~

«toSorted» returns a sorted copy and leaves the original alone. Without a compare function, sort compares items as text, so «[10, 9, 1].sort()» gives «[1, 10, 9]».

### Chaining
Methods that return arrays can be chained, each step feeding the next:

~~~javascript
const club = [{ name: "Ada", rating: 1850 }, { name: "Bo", rating: 1420 }, { name: "Cy", rating: 2010 }];
const strong = club
  .filter(p => p.rating >= 1800)
  .map(p => p.name)
  .join(" & ");
console.log(strong);                   // Ada & Cy
~~~`,
        m: ['Expecting «find» to return all matches: it returns the first one. Use «filter» for all.', 'Sorting numbers without a compare function.', 'Forgetting that «sort» and «reverse» change the original array.'],
        s: '«find», «findIndex», «some» and «every» answer questions about arrays. Sort numbers with «(a, b) => a - b», use «toSorted» for a copy, and chain filter, map and join for clear data pipelines.',
        q: [
          { k: 'out', code: 'console.log([4, 9, 16].find(n => n > 5), [4, 9, 16].some(n => n > 20));', o: ['9 false', '16 false', '9 true', '[ 9, 16 ] false'], a: 0, e: 'find returns the first item over 5 (9); no item is over 20, so some is false.' },
          { k: 'mc', q: 'Which method checks that every item passes a test?', o: ['«every»', '«some»', '«find»', '«filter»'], a: 0, e: '«every» returns true only if the callback is true for all items.' },
          { k: 'fill', q: 'Fill in the compare function body so numbers sort from smallest to largest.', code: 'nums.sort((a, b) => ___);', a: ['a - b', 'a-b'], e: 'A negative result puts a first, so a - b sorts ascending.' },
          { k: 'out', code: R`const a = [3, 1, 2];
const b = a.toSorted();
console.log(a[0], b[0]);`, o: ['3 1', '1 1', '3 3', '1 3'], a: 0, e: 'toSorted returns a new sorted array; a stays [3, 1, 2].' },
          {
            k: 'bug',
            code: R`const scores = [40, 100, 7];
scores.sort();
console.log(scores[0]); // expected 7`,
            a: 2,
            e: 'Without a compare function the numbers are sorted as text: "100" < "40" < "7", so the first item is 100.',
            fix: 'scores.sort((a, b) => a - b);'
          }
        ],
        p: {
          task: 'From a list of games, find the first draw, check whether every game had a result, and print the winners of decisive games sorted alphabetically.',
          code: R`const games = [
  { winner: "Cy", result: "1-0" },
  { winner: null, result: "1/2-1/2" },
  { winner: "Ada", result: "0-1" }
];
console.log(games.findIndex(g => g.winner === null));
console.log(games.every(g => g.result !== ""));
console.log(games.filter(g => g.winner).map(g => g.winner).toSorted().join(", "));`
        }
      },
      {
        t: 'Problem solving step by step',
        b: R`
Knowing the syntax is half the game. The other half is turning a problem into steps. A simple plan works for almost everything:

1. **Understand**: say the problem in your own words. What goes in, what comes out?
2. **Examples**: work two or three small cases by hand, including an edge case (empty list, zero, one item).
3. **Plan**: write the steps in plain words (comments are perfect for this).
4. **Code** one step at a time, printing as you go.
5. **Test** with your examples and fix what fails.

### Worked example: the best player
*Find the name of the player with the highest rating.*

~~~javascript
const players = [
  { name: "Ada", rating: 1850 },
  { name: "Bo", rating: 2010 },
  { name: "Cy", rating: 1990 }
];
// Plan: remember the best so far; look at each player; replace the best if this one is higher.
let best = players[0];
for (const p of players) {
  if (p.rating > best.rating) best = p;
}
console.log(best.name); // Bo
~~~

### Worked example: FizzBuzz, chess edition
*For 1 to 15, print "Check" for multiples of 3, "Mate" for multiples of 5, "CheckMate" for both, otherwise the number.*

~~~javascript
for (let n = 1; n <= 15; n++) {
  let out = "";
  if (n % 3 === 0) out += "Check";
  if (n % 5 === 0) out += "Mate";
  console.log(out || n);
}
~~~

### Common patterns
- **Counter**: start at 0, add 1 when something matches.
- **Accumulator**: start with 0 or «""», add each item.
- **Best so far**: keep the current winner, compare each item.
- **Tally**: use an object to count things, «counts[x] = (counts[x] ?? 0) + 1».

~~~javascript
const results = ["1-0", "0-1", "1-0", "1/2-1/2", "1-0"];
const counts = {};
for (const r of results) counts[r] = (counts[r] ?? 0) + 1;
console.log(counts["1-0"], counts["0-1"]); // 3 1
~~~`,
        m: ['Starting to type code before understanding what the output should be.', 'Not testing edge cases such as an empty list.', 'Starting a "best so far" search at 0, which fails when all values are negative. Start with the first item.'],
        s: 'Understand the problem, work examples by hand, plan in comments, code in small steps and test edge cases. Counters, accumulators, best-so-far and tallies solve a huge number of problems.',
        q: [
          { k: 'out', code: R`let count = 0;
for (const m of ["e4", "Nf3", "e5", "Nc6"]) {
  if (m.startsWith("N")) count++;
}
console.log(count);`, o: ['2', '4', '1', '0'], a: 0, e: 'Nf3 and Nc6 start with N.' },
          { k: 'mc', q: 'What is the best first step when facing a new problem?', o: ['Make sure you understand the input and the expected output', 'Start typing code immediately', 'Search for a library', 'Write the tests last'], a: 0, e: 'You cannot solve a problem you have not understood. Examples make it concrete.' },
          { k: 'fill', q: 'Fill in the blank to count each result with a tally object.', code: 'for (const r of results) counts[r] = (counts[r] ___ 0) + 1;', a: ['??', '||'], e: 'The first time a key appears it is undefined, so «?? 0» (or «|| 0») starts it at 0.' },
          { k: 'mc', q: 'Why start a "lowest value" search with the first item rather than 0?', o: ['If every value is above 0, starting at 0 would wrongly win', 'It is faster', 'Arrays cannot start at 0', 'It avoids a syntax error'], a: 0, e: 'The starting value must be a real item, or a value that loses to every item.' },
          {
            k: 'bug',
            code: R`const temps = [-5, -2, -9];
let highest = 0;
for (const t of temps) if (t > highest) highest = t;
console.log(highest); // expected -2`,
            a: 2,
            e: 'No temperature is above 0, so highest stays 0. Start with the first item.',
            fix: 'let highest = temps[0];'
          }
        ],
        p: {
          task: 'Given a list of game lengths in moves, print the average length, the longest game and how many games were shorter than 30 moves.',
          code: R`const lengths = [42, 25, 61, 18, 37];
let total = 0, longest = lengths[0], short = 0;
for (const n of lengths) {
  total += n;
  if (n > longest) longest = n;
  if (n < 30) short++;
}
console.log(total / lengths.length, longest, short);`
        }
      }
    ],
    exam: [
      { k: 'out', code: 'console.log([5, 1, 4].reduce((acc, n) => acc + n, 10));', o: ['20', '10', '514', '15'], a: 0, e: 'Starting at 10, add 5, 1, 4 = 20.' },
      { k: 'mc', q: 'Which value is truthy?', o: ['«"0"»', '«0»', '«""»', '«null»'], a: 0, e: 'A non-empty string — even "0" — is truthy.' },
      { k: 'out', code: R`const r = 1500;
console.log(r > 2000 ? "GM" : r > 1400 ? "Club" : "New");`, o: ['Club', 'GM', 'New', 'undefined'], a: 0, e: '1500 is not above 2000 but is above 1400, so the second branch gives "Club".' },
      { k: 'out', code: R`const a = ["a", "b", "c", "d"];
a.splice(1, 2);
console.log(a.length, a.join(""));`, o: ['2 ad', '4 abcd', '2 bc', '3 acd'], a: 0, e: 'splice(1, 2) removes "b" and "c" from the array itself.' },
      { k: 'out', code: R`let s = 0;
for (let i = 1; i <= 4; i++) s += i;
console.log(s);`, o: ['10', '4', '6', '15'], a: 0, e: '1 + 2 + 3 + 4 = 10.' },
      { k: 'mc', q: 'Which loop should you use to go through the values of an array?', o: ['«for...of»', '«for...in»', '«switch»', '«do...case»'], a: 0, e: 'for...of gives values; for...in gives keys (index strings for arrays).' },
      { k: 'fill', q: 'Fill in the keyword that sends a value back from a function.', code: R`function value(piece) {
  ___ piece === "queen" ? 9 : 1;
}`, a: ['return'], e: '«return» ends the function and gives back the value.' },
      { k: 'out', code: R`const make = () => { let n = 10; return () => --n; };
const f = make();
f();
console.log(f());`, o: ['8', '9', '10', '7'], a: 0, e: 'The closure keeps n: the first call makes 9, the second 8.' },
      { k: 'fill', q: 'Fill in the method that removes and returns the last item of an array.', code: 'const undone = moves.___();', a: ['pop'], e: '«pop» removes the last item and returns it.' },
      { k: 'mc', q: 'What does «[2, 4, 6].every(n => n % 2 === 0)» return?', o: ['true', 'false', '[ 2, 4, 6 ]', '3'], a: 0, e: 'Every number is even, so every returns true.' },
      { k: 'out', code: R`const p = { name: "Ada", rating: 1800 };
for (const k of Object.keys(p)) console.log(k);`, o: ['name\nrating', 'Ada\n1800', 'name rating', '0\n1'], a: 0, e: 'Object.keys returns the property names in the order they were added.' },
      {
        k: 'bug',
        code: R`function isCheckmate(inCheck, hasMoves) {
  if (inCheck && hasMoves) return true;
  return false;
}`,
        a: 2,
        e: 'Checkmate means in check and with no legal moves. The condition must test !hasMoves.',
        fix: '  if (inCheck && !hasMoves) return true;'
      },
      {
        k: 'bug',
        code: R`const double = n => { n * 2 };
console.log([1, 2, 3].map(double));`,
        a: 1,
        e: 'With braces, an arrow function needs «return»; otherwise every item becomes undefined.',
        fix: 'const double = n => n * 2;'
      },
      { k: 'mc', q: 'What is the temporal dead zone?', o: ['The part of a block before a let or const line, where using the name throws', 'Code after a return statement', 'A loop that never ends', 'Variables that were deleted'], a: 0, e: 'let and const exist from the start of their block but cannot be used until their declaration runs.' }
    ]
  });
})();
