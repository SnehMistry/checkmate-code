# Track files

Each file here is one **full track**: 6 chess ranks (Pawn → King), 3 lessons per rank, quizzes and a Checkmate Exam per rank.
A track file is plain JavaScript that calls `CC.registerTrack({...})`. The site loads it only when someone opens that language.

## Shape

```js
(function () {
  var R = String.raw;            // keeps "\n" inside code examples exactly as written
  CC.registerTrack({
    id: 'go',                    // must match the id in data/catalog.js (and that entry needs track: true)
    name: 'Go',
    lang: 'go',                  // syntax-highlighting language
    ranks: [                     // exactly 6: Pawn, Knight, Bishop, Rook, Queen, King
      {
        title: 'First moves',
        lessons: [
          {
            t: 'Lesson title',
            b: R`Lesson body in mini-markdown (see below)`,
            m: ['Common mistake 1', 'Common mistake 2'],
            s: 'One-paragraph summary.',
            q: [ /* questions, see below */ ],
            p: { task: 'Practice task', code: 'optional starter code' }
          }
        ],
        exam: [ /* 2+ extra questions; the exam also reuses all lesson questions */ ]
      }
    ]
  });
})();
```

## Question kinds

| kind | fields | notes |
|------|--------|-------|
| `mc`   | `q`, `o` (options), `a` (index of correct option), `e` | options are shuffled on screen |
| `out`  | `code`, `o`, `a`, `e` | "What does this print?" |
| `fill` | `q`, `code` containing `___`, `a` (array of accepted answers), `e` | |
| `bug`  | `code`, `a` (1-based line number of the bug), `e`, optional `fix` | "Find the blunder" |

Write the correct option first (`a: 0`) — the quiz shuffles them.

## Mini-markdown in lesson bodies

- `## Heading`, `### Subheading`
- `**bold**`, `*italic*`, `[link](https://…)`, `- bullets`, `1. numbered`
- `«inline code»` (guillemets, so backticks never clash with JS template strings)
- Code fences use tildes: `~~~python` … `~~~`. Add `norun` (`~~~javascript norun`) to hide the Run button.
  Run buttons only appear when the fence language matches a live runner (python, javascript, sql, html).

## Gotchas

- Inside `R\`…\`` a backtick ends the string and `${` starts interpolation. For languages that use `${…}`
  (Kotlin, C#, JS template literals) either concatenate (`R\`…\` + '…' + R\`…\``) or use a helper like
  `var D = '${';` and write `${D}expr}` (see kotlin.js).
- After editing, run a quick check in Node (see the README in the project root).
