# Courses (tracks)

Every full course lives in its own folder:

```
data/tracks/<id>/
  r0.js   Pawn    — absolute beginner
  r1.js   Knight  — basics
  r2.js   Bishop  — intermediate
  r3.js   Rook    — advanced
  r4.js   Queen   — expert
  r5.js   King    — professional
  meta.js           GENERATED (lesson titles for the roadmap)
data/tracks/manifest.js   GENERATED (which languages have courses, lesson counts)
data/search-index.js      GENERATED (titles for the search box; loaded only when search opens)
```

`<id>` is the language's id in `data/catalog.js`. The site loads `meta.js` when the language page opens, and one `rN.js` file only when a lesson or exam of that rank opens, so the homepage stays fast no matter how many courses exist.

After editing any rank file:

```bash
node tools/build.mjs              # regenerate meta.js, manifest.js, search-index.js
node tools/check.mjs <id> --run   # validate the course; --run also executes code to verify predicted outputs
```

## The standard every course meets

`tools/check.mjs <id>` enforces it:

- 6 ranks, **8+ lessons per rank** (48+ lessons).
- Every lesson has an explanation, **2+ code examples** in a `~~~<id>` fence, **2+ common mistakes**, a summary, a practice task, and a **quiz of 5+ questions** using at least two question types.
- Every rank has **12+ exam questions** of its own. The Checkmate Exam shows 20: all its own questions (up to 20), topped up with questions from that rank's lessons.
- Every rank uses all four question types somewhere.
- Answer indexes and bug-line numbers are valid, options are unique, and fill-in code has exactly one `___`.

## Rank file format

```js
/* Python — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;            // keeps "\n" inside code exactly as written
  CC.registerRank('python', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Loops: for and while',               // lesson title (unique within the course)
        b: R`Lesson body in mini-markdown…`,     // explanation + 2+ code examples
        m: ['Common mistake 1', 'Common mistake 2'],
        s: 'One-paragraph summary.',
        p: { task: 'Practice task', code: R`optional starter code` },
        q: [ /* 5+ questions */ ]
      }
    ],
    exam: [ /* 12+ extra questions */ ]
  });
})();
```

## Question kinds

- `{ k: 'mc', q: 'Question?', o: ['right', 'wrong', 'wrong', 'wrong'], a: 0, e: 'Why.' }` — multiple choice.
- `{ k: 'out', code: R`…`, o: ['output', …], a: 0, e: 'Why.' }` — predict the output. The code must be a complete runnable snippet: `tools/check.mjs --run` executes it for Python, JavaScript, TypeScript, SQL, C, C++, Ruby, Perl, Swift and Bash, and compares against `o[a]`. Multi-line output uses `\n` inside a normal quoted string. SQL output is one row per line, values separated by one space, `NULL` for null, and whole-number REAL values without `.0` (`79`, not `79.0`) — exactly what the site's table shows.
- `{ k: 'fill', q: 'Instruction.', code: R`… ___ …`, a: ['accepted', 'answers'], e: 'Why.' }` — fill in the blank (one `___`). The answer is checked ignoring case and surrounding spaces.
- `{ k: 'bug', code: R`…`, a: 3, e: 'Why.', fix: 'corrected line' }` — find the bug; `a` is the 1-based line number.

Write the correct option first (`a: 0`). The quiz shuffles options on screen.

## Mini-markdown

- `## Heading`, `### Subheading`, `**bold**`, `*italic*`, `[link](https://…)`, `- bullets`, `1. numbered`.
- `«inline code»` — guillemets, never backticks.
- Code fences use tildes: `~~~python` … `~~~`. Use the course id as the fence language (`~~~swift`, `~~~fsharp`, `~~~brainfuck`); use `~~~bash` for terminal commands and `~~~text` for output. Add ` norun` (`~~~javascript norun`) to hide the Run button on browser-runnable code that should not run (DOM, network, `input()` in loops).
- No tables (the renderer has none) — use lists.

## Gotchas

- Inside `R\`…\`` a backtick ends the string and `${` starts a substitution. Write a literal backtick as `${"`"}` and a literal `${` as `${"${"}`.
- Do not change the order of existing lessons in a rank lightly: saved progress is stored by position (`python/1/3`).
