# Brief for writing a Checkmate Code course

You are writing (or expanding) **one language's full course** for Checkmate Code, a free chess-themed site that teaches programming from absolute beginner (♙ Pawn) to professional (♔ King). Readers range from curious 10-year-olds (early ranks) to developers preparing for jobs (late ranks).

Project root: the folder containing `index.html`. Read these first:
1. `data/tracks/README.md` — the file format, question kinds, mini-markdown and **the standard**. Follow it exactly.
2. One existing rank file for style, e.g. `data/tracks/python/r0.js` (and the target language's existing files, if any).
3. The language's entry in `data/catalog.js` (its id, name, summary, hello world).

## What to produce

Six files: `data/tracks/<id>/r0.js` … `r5.js`. Each calls `CC.registerRank('<id>', <rank>, {...})`.

**Edit only those six files.** Don't run `tools/build.mjs`, don't touch other files, don't use git. The maintainer integrates your work.

## The standard (`node tools/check.mjs <id> --run` enforces it)

- **8 lessons per rank** (48 total). Lesson titles are unique within the course.
- **Each lesson**:
  - An explanation in simple, friendly language.
  - **At least 2 code examples** in `~~~<id>` fences (use the course id as the fence language, e.g. `~~~swift`). Use `~~~bash` for terminal commands and `~~~text` for program output.
  - `m`: 2–4 common mistakes.
  - `s`: a one-paragraph summary.
  - `p`: a practice task (with starter `code` when useful).
  - `q`: **5 or more questions** mixing at least two kinds.
- **Each rank**: `exam` holds **12–15 questions of its own**, new and not copies of lesson questions. They cover all 8 lessons of the rank and include all four kinds (`mc`, `out`, `fill`, `bug`).
- Every rank uses all four question kinds. Aim for roughly 2 `mc`, 1 `out`, 1 `fill` and 1 `bug` per lesson where the language allows.

## Rank themes (adapt honestly to the language)

- **r0 ♙ Pawn — First moves.** What this language is and where it's used today; installing it or using an online playground; hello world; values, variables, types; operators; text; input/output; comments; reading error messages.
- **r1 ♘ Knight — Control the board.** Conditions; loops; functions/procedures; scope; the basic collections; simple problem solving.
- **r2 ♗ Bishop — Long diagonals.** Core data structures; error handling; files and data formats; modules/imports; the standard library; debugging basics.
- **r3 ♖ Rook — Open files.** The language's main paradigm in depth (OOP, functional, logic, …); its package manager and project structure; testing; classic algorithms and complexity.
- **r4 ♕ Queen — Command the centre.** Performance and profiling; memory model; concurrency/parallelism (if the language has it); advanced language features; design patterns and architecture; real debugging tools.
- **r5 ♔ King — Rule the board.** Professional practice: style guides, linters, formatters, CI; code review; security; packaging, deployment and shipping; the ecosystem and community; interview-style questions; a capstone project idea.

**Rare, historic or esoteric languages** (Brainf*ck, Whitespace, COBOL, Simula, Logo, …) still get all six ranks. At Queen and King, focus on what mastery honestly means for that language: deep internals, clever techniques, its history, and how its ideas live on in modern languages. **Be honest about where (or whether) it's used today.** Never pretend there's a job market that doesn't exist.

**Domain-specific languages** (SQL, GraphQL, Cypher, SPARQL, jq, XQuery, Verilog, VHDL, MATLAB, SAS, …): adapt the themes to the language's world. For example, query optimisation instead of threads, and simulation and synthesis for hardware languages.

## Accuracy rules (most important)

- **Every code example must be correct** for a current, widely used version of the language. If a comment says `// prints 5`, it must print 5.
- **Never invent** library names, functions, flags, tools or facts. If you're not sure something exists, leave it out or choose something you're sure of.
- `out` (predict-the-output) code must be a **complete, standalone, deterministic snippet**: no randomness, time, network, user input or unspecified ordering (e.g. hash-map iteration order). Keep printed values simple. The checker **executes** these for Python, JavaScript, TypeScript, SQL, C, C++, Ruby, Perl, Swift and Bash, and fails on any mismatch.
  - **Python:** the site runs Python 3.12 (Pyodide). Don't use 3.13+ features.
  - **JavaScript:** the code runs inside an async function; `console.log` output is compared Node-style. Prefer printing strings and numbers.
  - **C / C++:** a snippet without `main` is wrapped in `int main(){…}` with the common headers. Include `main` yourself when you define functions.
  - **SQL:** runs against the practice database shown in `js/runners.js` (`CC.SQL_SEED`: players, games, openings). The expected output format is one row per line with values separated by a single space (NULL as `NULL`).
- If a toolchain for your language exists locally (`python3`, `node`, `clang`/`clang++`, `ruby`, `perl`, `swift`, or `python3 -c "import sqlite3"`), **run your code examples** to confirm the outputs you state.
- For languages you can't run, keep `out` questions to small programs whose output you're certain of, and double-check them by reasoning line by line.
- `bug` questions: exactly one line is wrong, `a` is its 1-based line number, and `fix` shows the corrected line. The bug must be a real error (won't compile, crashes or gives a wrong result), not a style preference.
- `fill` questions: one `___`; list every reasonable correct answer in `a`.
- `mc` questions: one clearly correct option first (`a: 0`, since options are shuffled on screen) and three plausible wrong ones.
- Every question has a short `e` explanation of why the answer is right.

## Style

- Short sentences and plain words. Explain jargon the first time it appears. Use occasional chess comparisons, lightly.
- British spelling (colour, practise as a verb, behaviour), matching the existing site.
- Inline code uses «guillemets», never backticks. No markdown tables. Headings use `###` inside lessons.
- Real tooling by name: the official package manager, formatter, linter, test framework and debugger that the community actually uses.
- Original writing only: don't copy text from documentation or tutorials.

## Expanding an existing course

Some languages already have 3 lessons per rank. For those:
- **Keep every existing lesson** with the same title and content. Fix anything factually wrong, and add a second code example where one is missing.
- Add questions to each existing lesson so it has 5 or more.
- **Insert 5 new lessons per rank** so the rank has 8 that flow in a sensible order. Existing lessons should keep their relative order; insert new lessons where they belong.
- Grow each rank's `exam` from 2 questions to 12–15.

## Workflow

Work **one rank at a time**: write `r0.js`, run the checker, fix it, then move on to `r1.js`, and so on. The checker reports "needs exactly 6 rank files" until all six exist; ignore that until the end. Large files are fine. If a file is too large to write comfortably, write the first half of the lessons with Write, then add the rest with Edit.

```bash
node tools/check.mjs <id> --run
```

You're done when it prints **`0 errors, 0 gaps below standard → DONE ✓`**. Also read the warnings section and fix real problems (backticks, tables, duplicate questions).

## Final report (keep it under 150 words)

- Lessons per rank and total questions.
- How many `out` answers were verified by running code.
- Anything you were unsure of, or checked by reasoning only.
