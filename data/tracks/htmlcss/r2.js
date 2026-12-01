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

### Div soup versus meaning
Both of these *look* the same once styled, but only the second one tells the browser what it is:

~~~html
<!-- Div soup: no meaning, no keyboard support -->
<div class="btn" onclick="alert('Resigned')">Resign</div>

<!-- Semantic: focusable, works with Enter and Space, announced as a button -->
<button type="button" onclick="alert('Resigned')">Resign</button>

<p>Next round: <time datetime="2026-05-02T10:00">2 May at 10am</time></p>
<p>Press <kbd>Ctrl</kbd> + <kbd>Z</kbd> to take back a move.</p>
~~~
Press Tab in the preview: the focus skips the div and lands on the button.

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
          { k: 'mc', q: 'What alt text should a purely decorative image have?', o: ['alt="" (empty)', 'alt="image"', 'No alt attribute', 'alt="decoration.png"'], a: 0, e: 'Empty alt tells screen readers to skip it.' },
          { k: 'fill', q: 'Give a date a machine-readable value.', code: '<___ datetime="2026-05-02">2 May</time>', a: ['time'], e: '«<time datetime="...">» lets software read the date exactly.' },
          {
            k: 'bug',
            code: R`<header>
  <h1>Chess Club</h1>
</header>
<div class="button" onclick="startGame()">New game</div>
<main>...</main>`,
            a: 4,
            e: 'A clickable div cannot be reached with Tab or pressed with Enter, and screen readers do not announce it as a button.',
            fix: '<button type="button" onclick="startGame()">New game</button>'
          }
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

### Labels with for and id
Instead of wrapping, you can connect a label to an input elsewhere. The «for» value must match the input's «id» exactly:

~~~html
<form action="/search" method="get">
  <label for="opening">Search openings</label>
  <input id="opening" name="q" type="search" autocomplete="off">
  <label for="notes">Notes</label>
  <textarea id="notes" name="notes" rows="3"></textarea>
  <button type="submit">Search</button>
  <button type="reset">Clear</button>
</form>
~~~
Clicking a connected label focuses its input — a bigger target for fingers and mice.

- Every input needs a **label** — wrapping the input or using «for» + «id».
- Input types («email», «number», «date», «tel») give the right keyboard on phones and built-in validation.
- «required», «min», «max», «minlength» and «pattern» validate before submit.
- Only fields with a «name» are sent when the form submits.
- Always validate again on the **server** — browser checks can be bypassed.`,
        m: ['Inputs with only a placeholder and no label.', 'Trusting client-side validation alone.', 'Using type=text for everything.'],
        s: 'Forms use labelled inputs, the right input types, fieldset/legend for groups, and built-in validation (backed up on the server).',
        q: [
          { k: 'mc', q: 'Why is a placeholder not a replacement for a label?', o: ['It disappears when typing and is often not read as a label', 'Placeholders are invalid HTML', 'Labels are faster', 'It is red'], a: 0, e: 'Always use a visible label.' },
          { k: 'mc', q: 'Which attribute makes a field mandatory?', o: ['required', 'mandatory', 'must', 'validate'], a: 0, e: 'required.' },
          { k: 'fill', q: 'Use the input type that brings up an email keyboard.', code: '<input type="___" name="email">', a: ['email'], e: 'type="email".' },
          {
            k: 'bug',
            code: R`<form>
  <label for="player">Player name</label>
  <input id="player-name" name="player">
  <button>Save</button>
</form>`,
            a: 3,
            e: 'The label points to id «player», but the input\'s id is «player-name». They are not connected, so screen readers do not read the label and clicking it does nothing.',
            fix: '  <input id="player" name="player">'
          },
          {
            k: 'out',
            q: 'The user clicks Blitz and then Rapid. How many of these radio buttons are checked?',
            code: R`<input type="radio" name="tc" value="blitz"> Blitz
<input type="radio" name="tc" value="rapid"> Rapid
<input type="radio" name="tc" value="classical"> Classical`,
            o: ['1', '2', '3', '0'],
            a: 0,
            e: 'Radio buttons with the same name form a group, and only one in a group can be checked.'
          },
          { k: 'fill', q: 'Give a group of radio buttons a caption.', code: '<fieldset>\n  <___>Colour</legend>\n  ...\n</fieldset>', a: ['legend'], e: '«<legend>» is the caption of a «<fieldset>» and is read before each option.' }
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
        t: 'CSS units: px, em, rem, %, vw and more',
        b: R`
CSS lengths come in two families.

**Absolute**: «px» is the everyday one. (A CSS pixel is not always one screen pixel; on sharp phone screens it may be two or three.)

**Relative** — measured against something else:
- «em» — the element's own font size (or the parent's, when used for font-size).
- «rem» — the **root** («<html>») font size, usually 16px.
- «%» — usually a share of the parent's size.
- «vw» / «vh» — 1% of the viewport width / height.
- «dvh» — 1% of the *dynamic* viewport height, which follows mobile address bars as they appear and disappear.
- «ch» — the width of the «0» character.
- «fr» — a share of free space, in grid only.

### em compounds, rem does not
~~~html
<style>
  .em  { font-size: 1.5em; }
  .rem { font-size: 1.5rem; }
  div { border-left: 4px solid #b58863; padding-left: 8px; margin: 4px 0; font-family: sans-serif; }
</style>
<div class="em">1.5em = 24px
  <div class="em">1.5em of 24px = 36px
    <div class="em">1.5em of 36px = 54px</div>
  </div>
</div>
<div class="rem">1.5rem = 24px
  <div class="rem">still 24px
    <div class="rem">still 24px</div>
  </div>
</div>
~~~
That is why «rem» is the safe choice for font sizes, while «em» is great for padding that should grow with its own text (like a button).

### Doing maths: calc(), min(), max() and clamp()
~~~css
.sidebar { width: calc(100% - 240px); }        /* spaces around + and - are required */
.board   { width: min(480px, 90vw); }          /* the smaller of the two */
.hero    { min-height: max(300px, 50vh); }     /* the larger of the two */
h1       { font-size: clamp(1.5rem, 4vw, 3rem); } /* fluid, but between limits */
.screen  { min-height: 100dvh; }               /* fills the visible phone screen */
.button  { padding: 0.5em 1em; }               /* grows with the button's font size */
~~~
All of these work in every current browser.`,
        m: ['Nesting em font sizes and getting text that grows out of control.', 'Writing calc(100%-20px) without spaces around the minus, which is invalid.', 'Using 100vh for a full-screen section on phones, where the address bar hides part of it (100dvh fixes this).'],
        s: 'Use px for fine details, rem for font sizes, em for spacing that follows the text, % and viewport units for fluid sizes, and calc/min/max/clamp to combine them.',
        q: [
          { k: 'mc', q: 'With the default root size of 16px, how big is 2rem?', o: ['32px', '16px', '2px', 'It depends on the parent'], a: 0, e: 'rem multiplies the root font size: 2 × 16 = 32px.' },
          {
            k: 'out',
            q: 'The root font size is 16px. What is the font size of the inner span?',
            code: R`<style>
  .big { font-size: 2em; }
</style>
<p class="big">Check <span class="big">mate</span></p>`,
            o: ['64px', '32px', '16px', '48px'],
            a: 0,
            e: 'The paragraph is 2 × 16 = 32px; the span is 2em of its parent: 2 × 32 = 64px. em compounds.'
          },
          {
            k: 'bug',
            code: R`.main {
  width: calc(100%-260px);
  margin-left: 260px;
}`,
            a: 2,
            e: 'Inside calc(), + and - need spaces around them. «100%-260px» is invalid, so the width is ignored.',
            fix: '  width: calc(100% - 260px);'
          },
          { k: 'fill', q: 'Pick the smaller of 480px and 90% of the viewport width.', code: '.board { width: ___(480px, 90vw); }', a: ['min'], e: '«min()» returns the smallest value, so the board never overflows small screens.' },
          { k: 'mc', q: 'Which unit follows a phone\'s visible height as the address bar appears and disappears?', o: ['dvh', 'vh', 'rem', 'ch'], a: 0, e: '«dvh» is the dynamic viewport height. Classic «vh» uses the largest possible height.' }
        ],
        p: {
          task: 'Make a heading that is fluid between 1.5rem and 3rem, and a board that is never wider than 400px or 90vw.',
          code: R`<style>
  h1 { font-size: clamp(1.5rem, 5vw, 3rem); }
  .board { width: min(400px, 90vw); aspect-ratio: 1; background: #b58863; }
</style>
<h1>Fluid heading</h1>
<div class="board"></div>`
        }
      },
      {
        t: 'Positioning: relative, absolute, fixed and sticky',
        b: R`
The «position» property takes an element out of (or nudges it within) the normal flow of the page.

- «static» — the default: the element sits in the normal flow.
- «relative» — stays in the flow, but «top»/«left» nudge it visually. It also becomes an anchor for absolute children.
- «absolute» — leaves the flow completely and is placed relative to the **nearest positioned ancestor** (any ancestor whose position is not static).
- «fixed» — placed relative to the **viewport**, so it stays put while you scroll.
- «sticky» — scrolls normally until it reaches its «top» (or other) offset, then sticks.

~~~html
<style>
  .card { position: relative; width: 200px; padding: 16px; background: #f0d9b5; font-family: sans-serif; }
  .badge { position: absolute; top: -10px; right: -10px; background: gold; border-radius: 50%; width: 32px; height: 32px; display: grid; place-items: center; }
  .nudge { position: relative; left: 20px; color: #8b5a2b; }
</style>
<div class="card">
  <span class="badge">GM</span>
  <p>Magnus has a badge pinned to his card's corner.</p>
  <p class="nudge">I am nudged 20px right, but my space stays behind.</p>
</div>
~~~

### Sticky headers and full overlays
~~~html
<style>
  .list { height: 160px; overflow: auto; border: 2px solid #8b5a2b; font-family: sans-serif; }
  .list h3 { position: sticky; top: 0; margin: 0; background: #5a3a1e; color: white; padding: 4px 8px; }
  .list p { margin: 0; padding: 6px 8px; }
  .frame { position: relative; height: 80px; background: #b58863; margin-top: 12px; }
  .overlay { position: absolute; inset: 0; background: rgb(0 0 0 / 50%); color: white; display: grid; place-items: center; }
</style>
<div class="list">
  <h3>White openings</h3><p>Italian</p><p>Ruy Lopez</p><p>London</p>
  <h3>Black openings</h3><p>Sicilian</p><p>French</p><p>Caro-Kann</p>
</div>
<div class="frame"><div class="overlay">Game paused</div></div>
~~~
«inset: 0» is short for «top: 0; right: 0; bottom: 0; left: 0», so the overlay covers its positioned parent.

Positioning is for small things — badges, tooltips, overlays, sticky headers. Lay out whole pages with Flexbox and Grid.`,
        m: ['Forgetting position: relative on the parent, so an absolute child is placed against the whole page.', 'position: sticky with no top value, which never sticks.', 'Building a whole layout with absolute positioning, which breaks on other screen sizes.'],
        s: 'relative nudges and anchors, absolute places against the nearest positioned ancestor, fixed sticks to the viewport, sticky sticks after scrolling to its offset; inset: 0 covers the parent.',
        q: [
          { k: 'mc', q: 'An element has position: absolute. What happens to the space it used to take?', o: ['It disappears; other content moves up into it', 'It stays empty', 'It doubles', 'Nothing changes'], a: 0, e: 'Absolute elements are removed from the normal flow. (Relative ones keep their space.)' },
          {
            k: 'out',
            q: 'Where does the box appear compared with its normal place?',
            code: R`<style>
  .move { position: relative; top: 10px; left: 20px; }
</style>
<div class="move">♘</div>`,
            o: ['10px lower and 20px to the right', '10px higher and 20px to the left', '20px lower and 10px to the right', 'In the top-left corner of the page'],
            a: 0,
            e: '«top: 10px» pushes the box down from its top edge and «left: 20px» pushes it right.'
          },
          { k: 'fill', q: 'Make the header stick to the top once you scroll to it.', code: 'header { position: ___; top: 0; }', a: ['sticky'], e: '«sticky» behaves like relative until the offset is reached.' },
          {
            k: 'bug',
            code: R`.table-head {
  position: sticky;
  background: white;
  z-index: 1;
}`,
            a: 2,
            e: 'A sticky element needs an offset such as «top: 0». Without one it behaves like relative and never sticks.',
            fix: '  position: sticky; top: 0;'
          },
          { k: 'mc', q: 'Which value keeps a chat button in the same corner of the screen while the page scrolls?', o: ['fixed', 'relative', 'static', 'sticky'], a: 0, e: '«fixed» positions against the viewport.' },
          { k: 'mc', q: 'What does «inset: 0» do on an absolutely positioned element?', o: ['Stretches it to cover its positioned ancestor', 'Removes its padding', 'Centres its text', 'Hides it'], a: 0, e: 'It sets top, right, bottom and left to 0 at once.' }
        ],
        p: {
          task: 'Put a "NEW" ribbon in the top-right corner of a puzzle card using relative and absolute positioning.',
          code: R`<style>
  .card { position: relative; width: 220px; height: 120px; background: #f0d9b5; }
  .ribbon { position: absolute; top: 8px; right: 8px; background: crimson; color: white; padding: 2px 6px; }
</style>
<div class="card"><span class="ribbon">NEW</span>Mate in 2</div>`
        }
      },
      {
        t: 'Stacking and overflow: z-index, overflow and text-overflow',
        b: R`
### Who is on top?
When boxes overlap, later elements paint over earlier ones. «z-index» changes that, but **only on positioned elements** (and on flex or grid items). A higher number comes to the front.

~~~html
<style>
  .stack { position: relative; height: 120px; font-family: sans-serif; }
  .stack div { position: absolute; width: 100px; height: 80px; padding: 6px; color: white; }
  .a { background: #8b5a2b; top: 0;    left: 0;    z-index: 2; }
  .b { background: #3b2416; top: 30px; left: 50px; z-index: 1; }
</style>
<div class="stack">
  <div class="a">A (z 2)</div>
  <div class="b">B (z 1)</div>
</div>
~~~
B comes later in the HTML, but A has the higher z-index, so A is in front.

### Stacking contexts
Some properties create a **stacking context**, a sealed group: «z-index» on a positioned element, «opacity» below 1, «transform», «filter» and a few others. Children can never escape their group, so a child with «z-index: 9999» stays behind anything that is in front of its parent. When "z-index does nothing", this is usually why.

### Too much content: overflow
~~~html
<style>
  .moves { height: 90px; width: 220px; overflow: auto; border: 2px solid #8b5a2b; font-family: monospace; }
  .name { width: 160px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; border: 1px dashed gray; }
  .url { width: 160px; overflow-wrap: anywhere; border: 1px dashed gray; }
</style>
<div class="moves">1. e4 e5<br>2. Nf3 Nc6<br>3. Bb5 a6<br>4. Ba4 Nf6<br>5. O-O Be7<br>6. Re1 b5</div>
<p class="name">Grandmaster Alexandra Kosteniuk</p>
<p class="url">https://example.com/a/very/long/link/to/a/game</p>
~~~
- «overflow: visible» (default) lets content spill out; «hidden» clips it; «auto» adds scroll bars only when needed; «scroll» always shows them.
- «text-overflow: ellipsis» shows «…», but needs «white-space: nowrap» and «overflow: hidden» too.
- «overflow-wrap: anywhere» lets long words and links break instead of overflowing.`,
        m: ['Setting z-index on a static element and wondering why nothing changes.', 'Raising z-index higher and higher when the real problem is a parent\'s stacking context.', 'Using overflow: hidden to hide a layout bug, which can cut off focus outlines and content.'],
        s: 'z-index orders positioned (or flex/grid) elements inside their stacking context; opacity, transform and z-index create sealed contexts. Control spills with overflow, text-overflow and overflow-wrap.',
        q: [
          { k: 'mc', q: 'Why might z-index: 9999 on a child still leave it behind another element?', o: ['Its parent forms a stacking context that sits lower', 'z-index has a maximum of 1000', 'Children cannot have z-index', 'Browsers ignore large numbers'], a: 0, e: 'A child is sealed inside its parent\'s stacking context.' },
          {
            k: 'out',
            q: 'Which box appears in front where they overlap?',
            code: R`<style>
  div { position: absolute; width: 80px; height: 80px; }
  .x { background: navy; z-index: 3; }
  .y { background: gold; left: 40px; z-index: 1; }
</style>
<div class="x"></div>
<div class="y"></div>`,
            o: ['The navy box', 'The gold box', 'Neither: they mix colours', 'Whichever was clicked last'],
            a: 0,
            e: 'Both are positioned, so z-index applies, and 3 is higher than 1.'
          },
          {
            k: 'bug',
            code: R`.menu {
  background: white;
  z-index: 10;
  box-shadow: 0 4px 8px rgb(0 0 0 / 20%);
}`,
            a: 3,
            e: 'z-index has no effect on a static element (unless it is a flex or grid item). Give the menu a position such as relative.',
            fix: '  position: relative; z-index: 10;'
          },
          { k: 'fill', q: 'Show "…" when a single line of text is too long.', code: '.name { white-space: nowrap; overflow: hidden; text-overflow: ___; }', a: ['ellipsis'], e: 'All three declarations are needed for the ellipsis to appear.' },
          { k: 'mc', q: 'Which overflow value adds a scroll bar only when the content does not fit?', o: ['auto', 'scroll', 'visible', 'clip'], a: 0, e: '«scroll» always shows scroll bars; «auto» shows them when needed.' }
        ],
        p: {
          task: 'Make a move list that scrolls inside a 150px-tall box, and give long player names an ellipsis.',
          code: R`<style>
  .moves { height: 150px; overflow: auto; border: 1px solid #8b5a2b; }
  .player { width: 140px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
<p class="player">Grandmaster Hikaru Nakamura</p>
<div class="moves">1. d4 d5<br>2. c4 e6<br>3. Nc3 Nf6</div>`
        }
      },
      {
        t: 'Layout patterns with Flexbox and Grid',
        b: R`
Most pages are built from a handful of patterns. Learn these and you can build almost anything.

### 1. Page with a footer that stays at the bottom
~~~html
<style>
  body { margin: 0; font-family: sans-serif; }
  .page { min-height: 100dvh; display: grid; grid-template-rows: auto 1fr auto; }
  header, footer { background: #3b2416; color: #f5ecd9; padding: 12px; }
  main { padding: 12px; }
</style>
<div class="page">
  <header>♔ Chess Club</header>
  <main>Short content — the footer still sits at the bottom of the screen.</main>
  <footer>© 2026</footer>
</div>
~~~
The middle row is «1fr», so it takes all the spare height.

### 2. A navigation bar with one item pushed to the end
~~~html
<style>
  .nav { display: flex; gap: 12px; align-items: center; padding: 8px; background: #f0d9b5; font-family: sans-serif; }
  .nav .login { margin-left: auto; }   /* eats all free space on its left */
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; margin-top: 12px; }
  .cards div { background: #b58863; color: white; padding: 16px; text-align: center; }
  .centre { display: grid; place-items: center; height: 100px; background: #5a3a1e; color: white; margin-top: 12px; }
</style>
<nav class="nav"><a href="#">Home</a><a href="#">Puzzles</a><a class="login" href="#">Log in</a></nav>
<div class="cards"><div>♔</div><div>♕</div><div>♖</div></div>
<div class="centre">Perfectly centred</div>
~~~

### The patterns
- **Sticky footer**: grid rows «auto 1fr auto» with «min-height: 100dvh».
- **Push to the end**: «margin-left: auto» on a flex item.
- **Responsive cards with no media query**: «repeat(auto-fit, minmax(120px, 1fr))». With «auto-fit», empty tracks collapse so a few cards stretch to fill the row; «auto-fill» keeps empty tracks.
- **Centre anything**: «display: grid; place-items: center».
- **Sidebar that wraps**: a flex row where the sidebar has «flex: 1 1 200px» and the main area «flex: 3 1 400px», with «flex-wrap: wrap».`,
        m: ['Giving the main area a fixed height instead of letting a 1fr row stretch.', 'Writing minmax() with only one value.', 'Reaching for media queries when auto-fit and minmax already adapt.'],
        s: 'Know the core patterns: auto 1fr auto rows for a sticky footer, margin-left: auto to push flex items, auto-fit + minmax for responsive cards, place-items: center for centring.',
        q: [
          { k: 'mc', q: 'In a flex row, what does margin-left: auto on the last item do?', o: ['Pushes it to the far right', 'Centres it', 'Removes its margin', 'Moves it to a new line'], a: 0, e: 'An auto margin takes up all the free space on that side.' },
          {
            k: 'out',
            q: 'The page is 800px tall. Which part grows to fill the spare height?',
            code: R`<style>
  .page { min-height: 800px; display: grid; grid-template-rows: auto 1fr auto; }
</style>
<div class="page">
  <header>Header</header>
  <main>Main</main>
  <footer>Footer</footer>
</div>`,
            o: ['main', 'header', 'footer', 'All three equally'],
            a: 0,
            e: 'The header and footer rows are «auto» (as tall as their content); the middle row is «1fr» and takes the rest.'
          },
          { k: 'fill', q: 'Centre a child both ways with grid.', code: '.box { display: grid; place-items: ___; }', a: ['center'], e: '«place-items» sets align-items and justify-items together.' },
          {
            k: 'bug',
            code: R`.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px));
  gap: 12px;
}`,
            a: 3,
            e: '«minmax()» needs two values, a minimum and a maximum. With one value the declaration is invalid and the cards stack in a single column.',
            fix: '  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));'
          },
          { k: 'mc', q: 'With only two cards in a wide container, how does auto-fit differ from auto-fill?', o: ['auto-fit collapses empty tracks so the two cards stretch; auto-fill keeps empty tracks', 'They are identical', 'auto-fill stretches the cards; auto-fit does not', 'auto-fit only works with flexbox'], a: 0, e: 'Both create as many tracks as fit, but auto-fit collapses the empty ones.' }
        ],
        p: {
          task: 'Build a page with a header, a main area of responsive puzzle cards (auto-fit + minmax) and a footer that stays at the bottom.',
          code: R`<style>
  body { margin: 0; }
  .page { min-height: 100dvh; display: grid; grid-template-rows: auto 1fr auto; }
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; padding: 10px; }
</style>
<div class="page"><header>Puzzles</header><main class="cards"><div>Mate in 1</div><div>Mate in 2</div></main><footer>©</footer></div>`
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

### Mobile-first in practice
Write the phone layout with no media query, then *add* to it as the screen grows:

~~~css
.layout { display: grid; gap: 16px; }          /* phones: one column */

@media (min-width: 600px) {                     /* tablets */
  .layout { grid-template-columns: 1fr 1fr; }
}

@media (min-width: 1000px) {                    /* desktops */
  .layout { grid-template-columns: 220px 1fr 220px; }
}

img { max-width: 100%; height: auto; }          /* images never overflow */
~~~
Newer browsers also accept the range syntax «@media (width >= 600px)», which has been supported everywhere since 2023.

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
          { k: 'mc', q: 'Which media query detects users who prefer less animation?', o: ['prefers-reduced-motion: reduce', 'max-motion: 0', 'animation: none', 'motion-safe'], a: 0, e: 'Respect it by reducing animations.' },
          {
            k: 'out',
            q: 'The viewport is 700px wide. What colour is the heading?',
            code: R`<style>
  h1 { color: black; }
  @media (min-width: 600px) { h1 { color: green; } }
  @media (min-width: 900px) { h1 { color: purple; } }
</style>
<h1>Puzzle of the day</h1>`,
            o: ['green', 'purple', 'black', 'green and purple'],
            a: 0,
            e: '700px matches the 600px query but not the 900px one.'
          },
          {
            k: 'bug',
            code: R`.layout { display: grid; }
@media min-width: 600px {
  .layout { grid-template-columns: 1fr 1fr; }
}`,
            a: 2,
            e: 'A media feature must be wrapped in parentheses. Without them the query is invalid and the two-column layout never applies.',
            fix: '@media (min-width: 600px) {'
          },
          { k: 'fill', q: 'Stop images from ever being wider than their container.', code: 'img { ___: 100%; height: auto; }', a: ['max-width'], e: '«max-width: 100%» lets images shrink but never grow past their container.' }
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
      },
      {
        t: 'Debugging layouts',
        b: R`
When a layout misbehaves, investigate like a detective rather than guessing.

### Step 1: see the boxes
In DevTools, elements with «display: grid» or «flex» get a small **grid** or **flex** badge in the Elements panel. Click it to draw the lines, tracks and gaps over the page. The **Computed** tab shows the final size of every box, and the **Layout** pane lists all grids and flex containers.

### Step 2: find what is too wide
A page that scrolls sideways on phones has an element wider than the screen. Common culprits: a fixed width, a big image, a long word or link, or «width: 100%» plus padding without border-box.

~~~html
<style>
  .wrap { width: 260px; border: 3px solid #8b5a2b; font-family: sans-serif; }
  .bad  { width: 100%; padding: 20px; background: #f0d9b5; }                          /* 300px: overflows */
  .good { width: 100%; padding: 20px; background: #b58863; box-sizing: border-box; }  /* 260px: fits */
</style>
<div class="wrap">
  <div class="bad">Too wide</div>
  <div class="good">Fits</div>
</div>
~~~

### Step 3: the flex item that will not shrink
Flex items will not shrink below their content's width by default («min-width: auto»). A long URL or a wide table inside a flex item pushes the whole row wider. The fix is «min-width: 0» on that item:

~~~html
<style>
  .row { display: flex; width: 280px; gap: 8px; border: 2px dashed gray; font-family: sans-serif; }
  .side { flex: 0 0 80px; background: #f0d9b5; }
  .main { flex: 1; min-width: 0; background: #faf3e6; }   /* remove min-width: 0 to see the overflow */
  .main pre { overflow: auto; margin: 0; }
</style>
<div class="row">
  <div class="side">Menu</div>
  <div class="main"><pre>1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7</pre></div>
</div>
~~~

### More habits
- Toggle declarations on and off with the checkboxes in the Styles pane.
- Force states such as «:hover» or «:focus» with the **:hov** button.
- Add «outline: 2px solid red» to suspects; outlines take no space.
- Change one thing at a time, and undo it if it did not help.`,
        m: ['Changing many properties at once, so you never learn which one mattered.', 'Fixing sideways scrolling with overflow-x: hidden on the body instead of finding the wide element.', 'Not knowing that flex items refuse to shrink below their content (min-width: auto).'],
        s: 'Use DevTools grid/flex overlays and the Computed tab, hunt down elements wider than the screen, remember min-width: 0 for flex items, and change one thing at a time.',
        q: [
          { k: 'mc', q: 'A page scrolls sideways on phones. What is the most likely cause?', o: ['An element is wider than the viewport', 'The font is too small', 'Too many colours', 'A missing title'], a: 0, e: 'Something with a fixed width, a big image or a long word overflows.' },
          {
            k: 'out',
            q: 'How wide is the child, from border edge to border edge?',
            code: R`<style>
  .wrap { width: 300px; }
  .child { width: 100%; padding: 20px; }
</style>
<div class="wrap"><div class="child">Board</div></div>`,
            o: ['340px', '300px', '320px', '260px'],
            a: 0,
            e: 'With the default content-box, padding is added: 300 + 20 + 20 = 340px, so it overflows its parent.'
          },
          { k: 'fill', q: 'Let this flex item shrink below the width of its long content.', code: '.main { flex: 1; min-width: ___; }', a: ['0', '0px'], e: 'Flex items default to «min-width: auto», which stops them shrinking below their content.' },
          {
            k: 'bug',
            code: R`.article {
  max-width: 60ch;
}
.article img {
  width: 900px;
}`,
            a: 5,
            e: 'A fixed 900px image is wider than any phone screen, so the page scrolls sideways. Let it shrink with its container.',
            fix: '  max-width: 100%; height: auto;'
          },
          { k: 'mc', q: 'How do you check how a button looks on hover without keeping the mouse over it?', o: ['Force the :hover state with the :hov button in DevTools', 'Take a screenshot', 'Add !important', 'Reload the page'], a: 0, e: 'DevTools can force :hover, :focus, :active and other states.' }
        ],
        p: {
          task: 'Open DevTools on the "Layout patterns" lesson preview, turn on the grid overlay for the cards, and remove min-width: 0 in this lesson\'s example to watch the overflow appear.',
          code: R`<style>
  .row { display: flex; width: 280px; }
  .main { flex: 1; min-width: 0; }
</style>
<div class="row"><div>Menu</div><div class="main">https://example.com/a/really/long/link/that/does/not/break</div></div>`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which element should wrap the page\'s primary navigation links?', o: ['<nav>', '<menu-bar>', '<div class="nav">', '<links>'], a: 0, e: '<nav> is the semantic element.' },
      { k: 'mc', q: 'Is browser form validation enough to keep data safe?', o: ['No — always validate on the server too', 'Yes', 'Only with HTTPS', 'Only for email fields'], a: 0, e: 'Users can bypass the browser.' },
      {
        k: 'bug',
        code: R`<form>
  <label for="rating">Rating</label>
  <input id="rating" type="number" min="100" max="3000">
  <button>Save</button>
</form>`,
        a: 3,
        e: 'The input has no «name», so its value is never sent when the form submits.',
        fix: '  <input id="rating" name="rating" type="number" min="100" max="3000">'
      },
      { k: 'mc', q: 'Which element is for self-contained content that makes sense on its own, such as a blog post or a game report?', o: ['<article>', '<aside>', '<div>', '<span>'], a: 0, e: 'An article could be shared or syndicated by itself.' },
      {
        k: 'out',
        q: 'The root font size is 16px. What is the font size of «b»?',
        code: R`<style>
  .a { font-size: 1.25rem; }
  .b { font-size: 2rem; }
</style>
<div class="a">a <div class="b">b</div></div>`,
        o: ['32px', '40px', '20px', '16px'],
        a: 0,
        e: 'rem always uses the root size, whatever the parent is: 2 × 16 = 32px.'
      },
      { k: 'fill', q: 'Subtract 2rem from the full width.', code: '.main { width: ___(100% - 2rem); }', a: ['calc'], e: '«calc()» can mix units such as % and rem.' },
      { k: 'mc', q: 'An absolutely positioned badge appears in the corner of the whole page instead of its card. What is missing?', o: ['position: relative on the card', 'z-index on the badge', 'display: flex on the card', 'overflow: hidden on the body'], a: 0, e: 'Without a positioned ancestor, absolute elements use the initial containing block (the page).' },
      {
        k: 'out',
        q: 'Which box is in front where they overlap?',
        code: R`<style>
  .p { position: relative; }
  .one { position: absolute; background: red; width: 50px; height: 50px; }
  .two { position: absolute; background: blue; width: 50px; height: 50px; top: 20px; }
</style>
<div class="p">
  <div class="one"></div>
  <div class="two"></div>
</div>`,
        o: ['The blue box', 'The red box', 'Neither: they mix', 'It depends on the browser'],
        a: 0,
        e: 'With no z-index, positioned elements paint in source order, so the later blue box is on top.'
      },
      {
        k: 'bug',
        code: R`.name {
  width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
}`,
        a: 2,
        e: 'The text wraps onto several lines, so it never overflows sideways and no «…» appears. It needs «white-space: nowrap» as well.',
        fix: '  width: 150px; white-space: nowrap;'
      },
      { k: 'fill', q: 'Let each card be at least 180px wide and fill as many columns as fit.', code: 'grid-template-columns: repeat(auto-fit, ___(180px, 1fr));', a: ['minmax'], e: '«minmax(180px, 1fr)» sets the minimum and maximum size of each track.' },
      { k: 'mc', q: 'Where do media queries usually go in a mobile-first stylesheet?', o: ['After the base styles, using min-width', 'Before the base styles, using max-width', 'Only in the HTML', 'In a separate JavaScript file'], a: 0, e: 'Base styles serve phones; min-width queries add layout for wider screens.' },
      {
        k: 'out',
        q: 'The viewport is 500px wide. How many columns does the layout have?',
        code: R`<style>
  .layout { display: grid; grid-template-columns: 1fr; }
  @media (min-width: 600px) { .layout { grid-template-columns: 1fr 1fr; } }
  @media (min-width: 1000px) { .layout { grid-template-columns: 1fr 1fr 1fr; } }
</style>
<div class="layout"></div>`,
        o: ['1', '2', '3', '0'],
        a: 0,
        e: '500px is below both breakpoints, so only the base one-column rule applies.'
      },
      { k: 'mc', q: 'In DevTools, how do you see the lines and gaps of a CSS grid?', o: ['Click the grid badge next to the element in the Elements panel', 'Open the Network panel', 'Print the page', 'Add border: 1px to the body'], a: 0, e: 'The grid overlay draws the tracks, gaps and line numbers.' }
    ]
  });
})();
