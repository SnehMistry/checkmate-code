/* TypeScript — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('typescript', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Tooling and best practices',
        b: R`
- **strict: true** always; consider «noUncheckedIndexedAccess» and «exactOptionalPropertyTypes».
- **typescript-eslint** for linting, **Prettier** for formatting.
- Run «tsc --noEmit» in CI to type-check without building.
- Prefer inference for locals; annotate public function signatures.
- Avoid «any»; when unavoidable, isolate it and leave a comment.
- Prefer «unknown» + validation (e.g. Zod) at boundaries.
- Keep types close to the code that uses them; export shared domain types from one module.

~~~bash
npm install --save-dev typescript typescript-eslint eslint prettier
npx tsc --noEmit
~~~

### Migrating JavaScript
Rename files one at a time, enable «allowJs» and «checkJs», and fix errors gradually. You can also add types with JSDoc comments without renaming files.`,
        m: ['Sprinkling «as any» to make errors disappear.', 'Not type-checking in CI.', 'Huge «types.ts» files that every module imports.'],
        s: 'Strict mode, typescript-eslint, Prettier, «tsc --noEmit» in CI, minimal any, and validation at the edges make up professional TypeScript.',
        q: [
          { k: 'mc', q: 'Which command type-checks without writing output files?', o: ['«tsc --noEmit»', '«tsc --watch»', '«tsc --init»', '«npm run build»'], a: 0, e: '--noEmit only checks.' },
          { k: 'mc', q: 'How can you add types to a JS file without renaming it?', o: ['JSDoc comments with checkJs', 'Adding .d.ts to its name', 'It is impossible', 'Using eval'], a: 0, e: 'TypeScript reads JSDoc annotations.' },
          { k: 'mc', q: 'Where should «unknown» data be validated?', o: ['At boundaries (APIs, files, user input)', 'Inside every function', 'Never', 'Only in tests'], a: 0, e: 'Validate once at the edge, then trust the types.' }
        ],
        p: { task: 'Write a checklist of five tsconfig/CI settings you would use in a new professional project.' }
      },
      {
        t: 'Code review and shipping',
        b: R`
### Reviewing TypeScript
- Are types accurate, or are there sneaky «as» casts and «any»?
- Do unions model the real states?
- Are external inputs validated?
- Is the public API typed clearly (names, return types, docs)?
- Would a discriminated union replace a pile of optional fields?

### Shipping a library
~~~text
{
  "name": "@you/elo",
  "version": "1.0.0",
  "type": "module",
  "exports": { ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" } },
  "files": ["dist"],
  "scripts": { "build": "tsc", "test": "vitest run" }
}
~~~
Emit declarations («"declaration": true»), follow semantic versioning (breaking type changes are breaking changes!) and publish with «npm publish».

### Project idea
Build a typed PGN (chess game notation) parser library with tests and publish it — or a full-stack app with shared types between a React front-end and a Node API.`,
        m: ['Shipping a library without its «.d.ts» files.', 'Making breaking type changes in a minor version.', 'Approving PRs that silence the compiler with casts.'],
        s: 'Review types as carefully as logic, ship declarations with libraries, and respect semver for type changes.',
        q: [
          { k: 'mc', q: 'Changing a function\'s parameter type from string to number in a library is…', o: ['A breaking change (major version)', 'A patch', 'Not a change', 'A minor feature'], a: 0, e: 'Callers\' code would stop compiling.' },
          { k: 'mc', q: 'Which tsconfig option generates .d.ts files?', o: ['declaration', 'sourceMap', 'strict', 'noEmit'], a: 0, e: 'declaration: true emits declaration files.' },
          { k: 'mc', q: 'A PR adds «data as any as Player». A good review asks…', o: ['Can we validate the data instead of casting?', 'Can we add more any?', 'Nothing — it compiles', 'Why use TypeScript?'], a: 0, e: 'Double casts hide real risks.' }
        ],
        p: { task: 'Sketch the public API (function names and types) of a small «elo» library.' }
      },
      {
        t: 'Interview preparation',
        b: R`
Frequently asked TypeScript questions:
- «interface» vs «type»?
- «any» vs «unknown» vs «never»?
- What are generics and constraints?
- What is structural typing? (Types are compatible if their shapes match, not their names.)
- How do discriminated unions and exhaustive checks work?
- Implement «MyPartial<T>», «MyPick<T, K>» or «MyReturnType<T>».

~~~typescript
type MyPick<T, K extends keyof T> = { [P in K]: T[P] };
type MyReturnType<F> = F extends (...args: any[]) => infer R ? R : never;

function assertNever(x: never): never {
  throw new Error("Unexpected: " + JSON.stringify(x));
}
~~~

### Structural typing example
~~~typescript
interface Named { name: string }
const engine = { name: "Stockfish", depth: 30 };
const n: Named = engine;   // ✅ it has a name, so it fits
~~~

Practise explaining trade-offs out loud, and solve coding problems with fully typed signatures.`,
        m: ['Saying TypeScript checks types at runtime.', 'Confusing nominal and structural typing.', 'Forgetting the «never» exhaustive-check trick.'],
        s: 'Know interface vs type, any/unknown/never, generics, structural typing, utility types and exhaustive checks — and practise explaining them.',
        q: [
          { k: 'mc', q: 'TypeScript\'s type system is mainly…', o: ['Structural', 'Nominal', 'Dynamic', 'Duck-free'], a: 0, e: 'Compatibility is based on shape.' },
          { k: 'mc', q: 'What is «MyReturnType<() => boolean>»?', o: ['boolean', 'void', '() => boolean', 'never'], a: 0, e: 'infer R captures the return type.' },
          { k: 'mc', q: 'Which type has no possible values?', o: ['never', 'unknown', 'void', 'null'], a: 0, e: 'never is the empty type.' }
        ],
        p: { task: 'Implement «MyReadonly<T>» as a mapped type and explain it out loud.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Is «{ name: "x", extra: 1 }» (stored in a variable) assignable to «{ name: string }»?', o: ['Yes — structural typing', 'No — extra property', 'Only with as', 'Only in loose mode'], a: 0, e: 'Excess-property checks apply only to fresh object literals.' },
      { k: 'mc', q: 'What does «assertNever» help with?', o: ['Exhaustive switch checks', 'Runtime speed', 'Formatting', 'Imports'], a: 0, e: 'If a case is missed, the argument is not never and compilation fails.' }
    ]
  });
})();
