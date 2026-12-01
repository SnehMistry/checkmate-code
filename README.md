# ♞ Checkmate Code

**Every grandmaster was once a pawn.**

Checkmate Code is a free, chess-themed academy for learning programming languages. Climb from **Pawn** to **King** with lessons, quizzes, live coding and Checkmate Exams. You don't need an account, there are no ads, and there's nothing to install.

## What's inside

- **80 language profiles** grouped into families. Each profile has its uses, year, creator, paradigm, difficulty, a Hello World and links to try it.
- **Full Pawn-to-King courses**: 6 ranks per language, from absolute beginner to professional. Every lesson has an explanation, code examples, common mistakes, a summary, a practice task and a quiz. (Courses are being expanded to 8 lessons per rank for every language in the catalog.)
- **Easy to get around**: five clear menu items, "Continue where you left off", breadcrumbs, previous/next lesson buttons, progress bars, and a search box (press `/`) that finds languages and lessons.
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
data/tracks/<id>/r0-r5.js  one file per rank of each course (loaded only when needed)
data/tracks/<id>/meta.js   generated: lesson titles for the roadmap
data/tracks/manifest.js    generated: which languages have courses
data/search-index.js       generated: lesson titles for search (loaded when search opens)
tools/build.mjs            regenerates the three generated files
tools/check.mjs            validates courses (and runs code to verify answers with --run)
```

The site has no build step. `tools/build.mjs` only refreshes a few small index files, which are committed like everything else.

## Contributing

Corrections and new content are very welcome.

- **Fix or add a lesson:** edit the rank file in `data/tracks/<id>/`, then run `node tools/build.mjs` and `node tools/check.mjs <id> --run`. The format and the course standard are documented in [`data/tracks/README.md`](data/tracks/README.md).
- **Add a language profile:** add an entry to `CC.CATALOG` in `data/catalog.js`.
- **Add a full course:** create `data/tracks/<id>/r0.js` … `r5.js` and run `node tools/build.mjs`.
- **Add a puzzle:** append to `CC.PUZZLES` in `data/puzzles.js`.

Please keep content original, accurate and beginner-friendly. Test your change with `python3 -m http.server` and check that the browser console shows no errors.

## Credits

All lessons, quizzes and puzzles are original. Python in the browser is powered by Pyodide and SQL by sql.js, both loaded from jsDelivr. Fonts are Playfair Display, Manrope and JetBrains Mono (Google Fonts).

## License

MIT. Use it, learn from it, build on it.
