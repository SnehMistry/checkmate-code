/* TypeScript — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('typescript', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Advanced types: mapped and conditional',
        b: R`
### keyof and indexed access
~~~typescript
interface Player { name: string; rating: number }
type Keys = keyof Player;          // "name" | "rating"
type R = Player["rating"];         // number
~~~

### Mapped types
~~~typescript
type Optional<T> = { [K in keyof T]?: T[K] };       // like Partial
type Flags<T> = { [K in keyof T]: boolean };
type Getters<T> = { [K in keyof T as ${"`"}get${"${"}Capitalize<string & K>}${"`"}]: () => T[K] };
~~~

### Conditional types and infer
~~~typescript
type IsString<T> = T extends string ? true : false;
type A = IsString<"e4">;   // true

type ElementOf<T> = T extends (infer U)[] ? U : never;
type M = ElementOf<string[]>;   // string

type Awaited2<T> = T extends Promise<infer V> ? V : T;
~~~

### satisfies
«satisfies» checks a value against a type *without* widening it:
~~~typescript
const values = { pawn: 1, rook: 5 } satisfies Record<string, number>;
values.rook;   // still known exactly
~~~`,
        m: ['Writing clever types nobody else can maintain.', 'Confusing «extends» in generics (constraint) with «extends» in conditional types (test).', 'Using these tools when a simple interface would do.'],
        s: 'keyof, indexed access, mapped and conditional types (with infer) let you derive types from other types; «satisfies» checks without widening.',
        q: [
          { k: 'mc', q: 'What is «keyof { a: 1; b: 2 }»?', o: ['"a" | "b"', '1 | 2', 'string', 'object'], a: 0, e: 'keyof gives the union of property names.' },
          { k: 'mc', q: 'What does «infer U» do inside a conditional type?', o: ['Captures part of a type into a new type variable', 'Imports a type', 'Runs code', 'Creates a union'], a: 0, e: 'infer extracts a type from a matched pattern.' },
          { k: 'mc', q: 'What is ElementOf<number[]> using the definition above?', o: ['number', 'number[]', 'never', 'unknown'], a: 0, e: 'number[] matches (infer U)[] with U = number.' }
        ],
        p: { task: 'Write a mapped type «Nullable<T>» that allows null for every property.' }
      },
      {
        t: 'Async concurrency and performance',
        b: R`
TypeScript code runs as JavaScript, so performance and concurrency follow JavaScript rules: one main thread, an event loop, Promises, and Workers for parallel work.

~~~typescript
async function fetchAll(ids: number[]): Promise<string[]> {
  const results = await Promise.all(ids.map(async id => {
    const r = await fetch("/api/game/" + id);
    return r.text();
  }));
  return results;
}
~~~

### Limit concurrency
~~~typescript
async function mapLimit<T, R>(items: T[], limit: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: limit }, async () => {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx]!);
    }
  });
  await Promise.all(workers);
  return out;
}
~~~

### Compiler performance
Huge codebases can make «tsc» slow: use project references, «skipLibCheck», incremental builds, and avoid extremely deep conditional types. Tools like esbuild or SWC strip types very fast for development.`,
        m: ['Firing thousands of requests at once — limit concurrency.', 'Thinking types make code faster at runtime — they do not.', 'Very deep recursive types that slow the editor.'],
        s: 'Runtime performance = JavaScript performance. Use Promise.all with concurrency limits, Workers for CPU work, and incremental builds for compiler speed.',
        q: [
          { k: 'mc', q: 'Do TypeScript types make the program run faster?', o: ['No — they are erased', 'Yes, always', 'Only in Node', 'Only with strict'], a: 0, e: 'Types do not exist at runtime.' },
          { k: 'mc', q: 'Why limit concurrency when calling an API?', o: ['To avoid overloading servers and hitting rate limits', 'Promises require it', 'It makes types simpler', 'To use more memory'], a: 0, e: 'Unbounded parallelism can overwhelm services.' },
          { k: 'mc', q: 'Which tool is commonly used to strip types very quickly?', o: ['esbuild', 'ESLint', 'Prettier', 'npm audit'], a: 0, e: 'esbuild (and SWC) transpile without full type-checking.' }
        ],
        p: { task: 'Explain in one sentence why «mapLimit» never runs more than «limit» tasks at a time.' }
      },
      {
        t: 'Design patterns and architecture',
        b: R`
### Make illegal states unrepresentable
~~~typescript
type GameState =
  | { status: "waiting" }
  | { status: "playing"; turn: "w" | "b"; moves: string[] }
  | { status: "finished"; result: "1-0" | "0-1" | "1/2-1/2" };
~~~
A finished game cannot accidentally have a «turn», because the type will not allow it.

### Branded types
~~~typescript
type PlayerId = string & { readonly __brand: "PlayerId" };
type GameId = string & { readonly __brand: "GameId" };
function loadGame(id: GameId) { /* ... */ }
// loadGame(playerId);  // ❌ cannot mix them up
~~~

### Dependency injection with interfaces
~~~typescript
interface GameRepo { save(g: GameState): Promise<void> }
class GameService {
  constructor(private repo: GameRepo) {}
  async finish(result: "1-0" | "0-1" | "1/2-1/2") {
    await this.repo.save({ status: "finished", result });
  }
}
// In tests: new GameService({ save: async () => {} })
~~~

### Architecture
Share types between front-end and back-end (a «types» package or tRPC/OpenAPI generation), keep domain logic framework-free, and validate at the edges.`,
        m: ['Optional fields everywhere instead of discriminated unions.', 'Mixing up IDs of different entities because they are all plain strings.', 'Classes that create their own dependencies, making testing hard.'],
        s: 'Model states with discriminated unions, brand IDs, inject dependencies through interfaces, and share types across the stack.',
        q: [
          { k: 'mc', q: 'What does "make illegal states unrepresentable" mean?', o: ['Design types so invalid combinations cannot compile', 'Throw errors everywhere', 'Use any to avoid errors', 'Write more comments'], a: 0, e: 'Types prevent nonsense states.' },
          { k: 'mc', q: 'Branded types help you…', o: ['Avoid mixing values with the same base type', 'Run faster', 'Style the UI', 'Encrypt IDs'], a: 0, e: 'A PlayerId cannot be passed where a GameId is required.' },
          { k: 'mc', q: 'Injecting a GameRepo interface makes GameService…', o: ['Easy to test with a fake repo', 'Slower', 'Impossible to compile', 'Global'], a: 0, e: 'You can swap implementations.' }
        ],
        p: { task: 'Model a chess clock state as a discriminated union: "stopped", "running" (who, remaining ms) and "flagged" (who).' }
      }
    ],
    exam: [
      { k: 'mc', q: 'What does «satisfies» do?', o: ['Checks a value against a type without changing its inferred type', 'Casts the value', 'Validates at runtime', 'Exports the type'], a: 0, e: 'satisfies keeps precise inference.' },
      { k: 'mc', q: 'Which construct evaluates «T extends U ? X : Y»?', o: ['A conditional type', 'A mapped type', 'A generic constraint', 'A type guard'], a: 0, e: 'That is the conditional type syntax.' }
    ]
  });
})();
