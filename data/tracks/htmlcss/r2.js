/* HTML & CSS — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('htmlcss', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Semantic HTML and accessibility',
        b: R`
**Semantic** elements describe what content *means*, not how it looks. Screen readers, search engines and other developers all benefit.

~~~html
<header>
  <nav aria-label="Main">
    <a href="#lessons">Lessons</a> · <a href="#puzzles">Puzzles</a>
  </nav>
</header>
<main>
  <article>
    <h1>The Italian Game</h1>
    <p>Published <time datetime="2026-03-11">11 March 2026</time></p>
    <section>
      <h2>Main line</h2>
      <p>1. e4 e5 2. Nf3 Nc6 3. Bc4</p>
    </section>
    <figure>
      <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/ChessSet.jpg/240px-ChessSet.jpg" alt="Chess pieces on a wooden board">
      <figcaption>Pieces ready for battle.</figcaption>
    </figure>
  </article>
  <aside>Tip: castle before move 10.</aside>
</main>
<footer>© 2026 Chess Club</footer>
~~~

### Accessibility essentials
- Use real «<button>» for actions and «<a>» for navigation — they work with the keyboard for free.
- Every image needs meaningful «alt» (or «alt=""» if decorative).
- Heading levels in order: h1 → h2 → h3.
- Visible focus styles: never remove «outline» without a replacement.
- Colour must not be the *only* way information is shown.
- Add ARIA only when HTML cannot express something ("No ARIA is better than bad ARIA").

Test by navigating with only the **Tab** and **Enter** keys, and try a screen reader (VoiceOver on Mac, NVDA on Windows).`,
        m: ['<div onclick> instead of <button> (not keyboard accessible).', 'Removing focus outlines.', 'Skipping heading levels for visual size.'],
        s: 'Use semantic elements (header, nav, main, article, section, aside, footer, button) and follow accessibility basics: alt text, headings, focus, keyboard use.',
        q: [
          { k: 'mc', q: 'Why use <button> instead of a clickable <div>?', o: ['Buttons work with keyboard and screen readers automatically', 'Divs cannot have colour', 'Buttons load faster', 'Divs are deprecated'], a: 0, e: 'Native elements bring accessibility for free.' },
          { k: 'mc', q: 'How many <main> elements should a page normally have?', o: ['One', 'Zero', 'One per section', 'As many as you like'], a: 0, e: 'One visible main per page.' },
          { k: 'mc', q: 'What alt text should a purely decorative image have?', o: ['alt="" (empty)', 'alt="image"', 'No alt attribute', 'alt="decoration.png"'], a: 0, e: 'Empty alt tells screen readers to skip it.' }
        ],
        p: {
          task: 'Rewrite a page that uses only <div>s with header, nav, main, article and footer.',
          code: R`<header><h1>Chess Club</h1></header>
<main>
  <article><h2>News</h2><p>Spring tournament on Saturday!</p></article>
</main>
<footer>Contact us</footer>`
        }
      },
      {
        t: 'Forms',
        b: R`
~~~html
<style>
  form { display: grid; gap: 10px; max-width: 320px; font-family: sans-serif; }
  label { display: grid; gap: 4px; }
  input:invalid:not(:placeholder-shown) { border-color: crimson; }
</style>
<form id="join">
  <label>Name
    <input name="name" required minlength="2" placeholder="Ada">
  </label>
  <label>Email
    <input type="email" name="email" required placeholder="ada@example.com">
  </label>
  <label>Rating
    <input type="number" name="rating" min="100" max="3000" step="1" placeholder="1200">
  </label>
  <fieldset>
    <legend>Favourite time control</legend>
    <label><input type="radio" name="tc" value="blitz" checked> Blitz</label>
    <label><input type="radio" name="tc" value="rapid"> Rapid</label>
  </fieldset>
  <label>Level
    <select name="level"><option>Beginner</option><option>Club</option><option>Expert</option></select>
  </label>
  <label><input type="checkbox" name="news"> Send me puzzles</label>
  <button>Join the club</button>
</form>
<p id="out"></p>
<script>
  document.getElementById('join').addEventListener('submit', e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    document.getElementById('out').textContent = JSON.stringify(data);
  });
</script>
~~~

- Every input needs a **label** — wrapping the input or using «for» + «id».
- Input types («email», «number», «date», «tel») give the right keyboard on phones and built-in validation.
- «required», «min», «max», «minlength» and «pattern» validate before submit.
- Always validate again on the **server** — browser checks can be bypassed.`,
        m: ['Inputs with only a placeholder and no label.', 'Trusting client-side validation alone.', 'Using type=text for everything.'],
        s: 'Forms use labelled inputs, the right input types, fieldset/legend for groups, and built-in validation (backed up on the server).',
        q: [
          { k: 'mc', q: 'Why is a placeholder not a replacement for a label?', o: ['It disappears when typing and is often not read as a label', 'Placeholders are invalid HTML', 'Labels are faster', 'It is red'], a: 0, e: 'Always use a visible label.' },
          { k: 'mc', q: 'Which attribute makes a field mandatory?', o: ['required', 'mandatory', 'must', 'validate'], a: 0, e: 'required.' },
          { k: 'fill', q: 'Use the input type that brings up an email keyboard.', code: '<input type="___" name="email">', a: ['email'], e: 'type="email".' }
        ],
        p: {
          task: 'Build a "Report a game" form with a date, a result select (1-0, 0-1, ½-½) and a submit button.',
          code: R`<form>
  <label>Date <input type="date" required></label>
  <button>Send</button>
</form>`
        }
      },
      {
        t: 'Responsive design',
        b: R`
Your page should work on a 320px phone and a 2560px monitor.

~~~html
<style>
  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));   /* as many columns as fit */
    gap: 12px;
    font-family: sans-serif;
  }
  .cards div { background: #f0d9b5; padding: 16px; border-radius: 8px; text-align: center; font-size: clamp(1rem, 3vw, 1.6rem); }

  .note { padding: 12px; background: #b58863; color: white; margin-top: 12px; }
  @media (max-width: 400px) {
    .note { background: #5a3a1e; }
    .note::after { content: " (small screen!)"; }
  }
</style>
<div class="cards"><div>♔ King</div><div>♕ Queen</div><div>♖ Rook</div><div>♗ Bishop</div><div>♘ Knight</div><div>♙ Pawn</div></div>
<p class="note">Resize the window to see the layout change.</p>
~~~

### Tools
- The **viewport meta tag** (from lesson 1) is required.
- **Media queries** apply styles at certain widths: «@media (min-width: 768px) { ... }».
- **Mobile-first**: write the small-screen styles first, then add «min-width» queries.
- «clamp(min, preferred, max)» for fluid sizes.
- «max-width: 100%» on images so they never overflow.
- Respect user preferences: «@media (prefers-reduced-motion: reduce)» and «@media (prefers-color-scheme: dark)».`,
        m: ['Fixed widths in px that cause sideways scrolling on phones.', 'Forgetting the viewport meta tag.', 'Hiding important content on mobile.'],
        s: 'Use the viewport tag, fluid grids (auto-fill/minmax), clamp(), media queries written mobile-first, flexible images, and user-preference queries.',
        q: [
          { k: 'mc', q: '"Mobile-first" CSS means…', o: ['Base styles for small screens, then min-width media queries', 'Only supporting phones', 'Building an app first', 'Using max-width queries only'], a: 0, e: 'Enhance upwards for larger screens.' },
          { k: 'mc', q: 'What does clamp(1rem, 3vw, 2rem) do?', o: ['Scales with the viewport but stays between 1rem and 2rem', 'Always 3vw', 'Always 1rem', 'Hides the element'], a: 0, e: 'clamp(min, preferred, max).' },
          { k: 'mc', q: 'Which media query detects users who prefer less animation?', o: ['prefers-reduced-motion: reduce', 'max-motion: 0', 'animation: none', 'motion-safe'], a: 0, e: 'Respect it by reducing animations.' }
        ],
        p: {
          task: 'Make a two-column layout that becomes one column below 600px.',
          code: R`<style>
  .wrap { display: grid; gap: 12px; }
  @media (min-width: 600px) { .wrap { grid-template-columns: 1fr 1fr; } }
  .wrap div { background: #f0d9b5; padding: 20px; }
</style>
<div class="wrap"><div>Openings</div><div>Endgames</div></div>`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which element should wrap the page\'s primary navigation links?', o: ['<nav>', '<menu-bar>', '<div class="nav">', '<links>'], a: 0, e: '<nav> is the semantic element.' },
      { k: 'mc', q: 'Is browser form validation enough to keep data safe?', o: ['No — always validate on the server too', 'Yes', 'Only with HTTPS', 'Only for email fields'], a: 0, e: 'Users can bypass the browser.' }
    ]
  });
})();
