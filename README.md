# ♞ Checkmate Code

**Every grandmaster was once a pawn.**

Checkmate Code is a free, chess-themed academy for learning programming languages. Climb from **Pawn** to **King** with lessons, quizzes, live coding and Checkmate Exams. You don't need an account, there are no ads, and there's nothing to install.

## What's inside

- **80 language profiles** grouped into families. Each profile has its uses, year, creator, paradigm, difficulty, a Hello World and links to try it.
- **12 full tracks**: Python, JavaScript, TypeScript, Java, C, C++, C#, Go, Rust, SQL, HTML & CSS and Kotlin. Each track has 6 ranks and 18 lessons, with common mistakes, summaries and practice tasks.
- **4 quiz types**: multiple choice, predict-the-output, fill-in-the-blank and find-the-bug. Answers are marked with chess notation (`!!` / `??`).
- **Checkmate Exams**: score 80% to promote to the next rank and earn a badge.
- **Live coding in the browser**:
  - JavaScript runs natively in a Web Worker.
  - Python runs on [Pyodide](https://pyodide.org/), loaded only when you press Run.
  - SQL runs on [sql.js](https://sql.js.org/) against a practice chess-club database.
  - HTML/CSS shows in a sandboxed preview.
- **ELO rating** that starts at 800 and moves with every answer, plus a rating history graph.
- **Daily puzzle**: "White to move: fix the bug in 1 move."
- A **"Which language should I learn?"** quiz.
- **Profile page** with badges and progress export, import and reset. Progress is stored only in your browser (localStorage).
- Dark "ebony" and light "ivory board" themes, a responsive layout and keyboard support. All animations respect `prefers-reduced-motion`.

## Run it locally

It's a static site: plain HTML, CSS and JavaScript with no build step.

```bash
git clone https://github.com/SnehMistry/checkmate-code.git
cd checkmate-code
python3 -m http.server 8000
# open http://localhost:8000
```

## Project layout

```
index.html              the app shell
404.html                "Illegal move!" page for GitHub Pages
css/styles.css          design system (tokens, themes, components)
js/core.js              storage, markdown, highlighter, ELO, track loader
js/runners.js           JavaScript / Python / SQL / HTML runners
js/hero.js              animated homepage board
js/quiz.js              quiz & exam engine
js/views.js             every page
js/app.js               router, theme toggle, celebrations
data/catalog.js         the 80 language profiles
data/puzzles.js         daily bug-fix puzzles
data/languages/*.js     one file per full track
```

## Contributing

Corrections and new content are very welcome.

- **Fix or add a lesson:** edit the track file in `data/languages/`. The format is documented in [`data/languages/README.md`](data/languages/README.md).
- **Add a language profile:** add an entry to `CC.CATALOG` in `data/catalog.js`.
- **Add a full track:** create `data/languages/<id>.js` and set `track: true` on the catalog entry.
- **Add a puzzle:** append to `CC.PUZZLES` in `data/puzzles.js`.

Please keep content original, accurate and beginner-friendly. Test your change with `python3 -m http.server` and check that the browser console shows no errors.

## Credits

All lessons, quizzes and puzzles are original. Python in the browser is powered by Pyodide and SQL by sql.js, both loaded from jsDelivr. Fonts are Playfair Display, Manrope and JetBrains Mono (Google Fonts).

## License

MIT. Use it, learn from it, build on it.
