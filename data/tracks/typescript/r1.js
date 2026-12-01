/* TypeScript — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('typescript', 1, {
    title: 'Control the board',
    lessons: [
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
          }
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
          { k: 'fill', q: 'Type an object mapping piece names to values.', code: 'const v: ___<string, number> = { rook: 5 };', a: ['Record'], e: 'Record<K, V> describes a dictionary.' }
        ],
        p: { task: 'Use «as const» to create the 8 files and derive a FileLetter type from it.' }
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
          }
        ],
        p: { task: 'Type a function «applyTwice(fn, x)» where fn takes and returns a number.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which strict-mode option reports untyped parameters?', o: ['noImplicitAny', 'allowJs', 'esModuleInterop', 'skipLibCheck'], a: 0, e: 'noImplicitAny forbids implicit any.' },
      { k: 'mc', q: 'How do you narrow a «Date | string» to Date?', o: ['«x instanceof Date»', '«typeof x === "date"»', '«x is Date»', '«x as Date» always'], a: 0, e: 'instanceof checks the class.' }
    ]
  });
})();
