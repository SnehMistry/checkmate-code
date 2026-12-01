# Brief: fact-checking a Checkmate Code course

You are checking the facts in one or more finished courses in `data/tracks/<id>/r0.js … r5.js`. Read `data/tracks/README.md` first for the file format. Don't rewrite lessons or change their structure: this is a focused accuracy pass.

## What to check

A candidate list for each course is in the scratchpad (`claims-<id>.txt`). Every line is tagged:
- `[V]` version number
- `[Y]` year
- `[E]` error message

Many lines are false positives, such as numbers inside example code (`3.14`, `2810`) or quiz values. Skip those. Also scan the lesson text yourself for claims the list missed.

Verify each **real factual claim** of these three kinds:
1. **Tool, library or language versions**: "added in Python 3.10", "Java 21 LTS", "PHP 8.4 property hooks", "Rails 7.2 enables YJIT", "GoogleTest v1.15.2", "since Go 1.22".
2. **Release or history years**: "created in 1995", "C++26 adds reflection", "announced in 2025".
3. **Exact compiler, runtime or linter messages** quoted as what the user will see, such as `NameError: name 'x' is not defined`, `error[E0382]: borrow of moved value`, `cannot find symbol`, `CS0103`.

## How to verify

- Use **WebSearch** and **WebFetch** against **official sources** first: the language's docs, release notes, changelogs, PEPs, JEPs, RFCs, the project's GitHub releases page, MDN, cppreference, docs.python.org, go.dev, doc.rust-lang.org, learn.microsoft.com, kotlinlang.org, php.net, ruby-lang.org, dart.dev, swift.org, sqlite.org, postgresql.org, cran.r-project.org and similar. Fall back to Wikipedia only for history dates.
- Where a local tool exists (`python3`, `node`, `clang`, `clang++`, `ruby` 2.6, `perl`, `swift`, `bash` 3.2, `sqlite3` through Python), you may run code to reproduce an error message exactly. Note that the local version may differ from the one the lesson names.
- Be efficient: group related claims into one search, and stop once an official source confirms a claim.

## What to do with each claim

- **Confirmed**: leave it.
- **Wrong**: fix it with the correct fact from an official source.
- **Can't verify after a reasonable search**, or **fragile** (exact error wording that changes between compiler versions, "latest version is X", point releases of third-party libraries): reword it to be version-independent but still true and useful. For example:
  - "GoogleTest v1.15.2" becomes "a recent GoogleTest release tag".
  - An exact multi-line error becomes "an error like: …" with the stable key phrase kept.
  - "detekt 1.23.6" becomes "the current detekt version".

  Keep version labels on *language features* ("added in Python 3.10") when confirmed. Those are stable and useful.
- If an **out/fill/bug/mc question's answer** depends on a fact you changed, update the question so it stays correct, with the answer first (`a: 0`).

## Rules

- Edit only the rank files of the courses you were given, using the Edit tool. Don't use git and don't run `tools/build.mjs`.
- Lesson text is inside `String.raw` template literals. Follow the README's Gotchas for literal backticks and `${`.
- After editing each course, run `node tools/check.mjs <id> --run`. It must still print **DONE ✓**.
- British spelling and the existing style.

## Report (under 250 words per course)

For each course:
- How many claims you checked.
- A list of **every change**, in the form `r2 L4: "Python 3.9 added match" → "Python 3.10 added match" (source: docs.python.org/3/whatsnew/3.10.html)`.
- The claims you reworded because you couldn't verify them.
