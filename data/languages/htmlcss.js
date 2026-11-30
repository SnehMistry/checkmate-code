/* HTML & CSS — full track. Examples marked ~~~html run in a sandboxed live preview. */
(function () {
  var R = String.raw;
  CC.registerTrack({
    id: 'htmlcss', name: 'HTML & CSS', lang: 'html',
    ranks: [
      /* ============ ♙ PAWN ============ */
      { title: 'First moves', lessons: [
        { t: 'Your first web page',
          b: R`
**HTML** (HyperText Markup Language) describes the *structure* of a page: headings, paragraphs, images, links. **CSS** (Cascading Style Sheets) describes how it *looks*. Together with JavaScript they build every website.

HTML is made of **elements**, written with **tags**:

~~~html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>My Chess Page</title>
  </head>
  <body>
    <h1>Hello, World!</h1>
    <p>Every grandmaster was once a pawn.</p>
  </body>
</html>
~~~
Press **▶ Run** to see it in the live preview.

- «<h1>» opens an element and «</h1>» closes it.
- «<head>» holds information *about* the page (title, character set).
- «<body>» holds what you see.
- «lang="en"» is an **attribute**: extra information inside the opening tag.

### Try it on your computer
Save the code as «index.html» and double-click it — your browser opens it. No installation needed!`,
          m: ["Forgetting to close tags like </p>.", "Leaving out <!doctype html>, which can put browsers into old 'quirks mode'.", "Missing the viewport meta tag, so the page looks tiny on phones."],
          s: "HTML structures content with elements and attributes; a page has a head (information) and a body (content).",
          q: [
            { k: 'mc', q: 'Which part of the page holds the visible content?', o: ['<body>', '<head>', '<title>', '<meta>'], a: 0, e: 'The head holds metadata; the body holds content.' },
            { k: 'fill', q: 'Close the paragraph.', code: R`<p>Castle early.___`, a: ['</p>'], e: 'Closing tags start with a slash.' },
            { k: 'bug', code: R`<!doctype html>
<html lang="en">
<head><title>Chess</title></head>
<body>
<h1>Openings</h2>
</body>
</html>`, a: 5, e: 'An <h1> must be closed with </h1>, not </h2>.', fix: '<h1>Openings</h1>' }
          ],
          p: { task: 'Make a page with your name as a heading and a paragraph about your favourite chess piece.', code: R`<h1>Your Name</h1>
<p>My favourite piece is the knight because it can jump.</p>` } },

        { t: 'Text, links and images',
          b: R`
~~~html
<h1>Chess Basics</h1>
<h2>The pieces</h2>
<p>The <strong>queen</strong> is the most powerful piece.
   The <em>knight</em> moves in an L shape.</p>

<ul>
  <li>Pawn — 1 point</li>
  <li>Knight — 3 points</li>
  <li>Rook — 5 points</li>
</ul>

<ol>
  <li>Control the centre</li>
  <li>Develop your pieces</li>
  <li>Castle early</li>
</ol>

<p>Read the <a href="https://en.wikipedia.org/wiki/Rules_of_chess" target="_blank" rel="noopener">rules of chess</a>.</p>

<img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/ChessSet.jpg/320px-ChessSet.jpg"
     alt="A wooden chess set in the starting position" width="320" height="213">
~~~

- Headings go from «<h1>» (most important) to «<h6>». Use one «<h1>» per page and don't skip levels.
- «<strong>» means important, «<em>» means emphasis.
- «<ul>» is a bulleted list, «<ol>» is a numbered list, «<li>» is a list item.
- «<a href="...">» makes a link.
- «<img>» needs **alt text**, which describes the image for screen-reader users and appears if the image fails to load.`,
          m: ["Missing alt text on images.", "Picking heading levels for their size instead of their meaning (use CSS for size).", "Link text like 'click here' — describe the destination instead."],
          s: "Use headings, paragraphs, strong/em, lists, links (a href) and images (img with alt) to structure content.",
          q: [
            { k: 'mc', q: 'What is the alt attribute on an image for?', o: ['Describing the image for people who cannot see it', 'Making it load faster', 'Adding a border', 'Setting the file type'], a: 0, e: 'Screen readers read alt text aloud.' },
            { k: 'mc', q: 'Which element makes a numbered list?', o: ['<ol>', '<ul>', '<li>', '<nl>'], a: 0, e: 'ol = ordered list.' },
            { k: 'fill', q: 'Make a link to example.com.', code: R`<a ___="https://example.com">Example</a>`, a: ['href'], e: 'href = hypertext reference.' }
          ],
          p: { task: 'Create a list of the six chess pieces with their values, and a link to a chess website.', code: R`<h2>Piece values</h2>
<ul>
  <li>Pawn: 1</li>
</ul>` } },

        { t: 'Styling with CSS',
          b: R`
CSS **rules** pick elements with a **selector** and set **properties**:

~~~html
<style>
  body {
    font-family: Georgia, serif;
    background: #f4ecd8;
    color: #2b1d0e;
  }
  h1 {
    color: #8b5a2b;
    text-align: center;
  }
  .highlight {               /* class selector */
    background: gold;
    padding: 2px 6px;
    border-radius: 4px;
  }
  #best-move {               /* id selector */
    font-weight: bold;
  }
</style>

<h1>Opening Tips</h1>
<p>Play <span class="highlight">e4</span> or <span class="highlight">d4</span>.</p>
<p id="best-move">Best move: Nf3</p>
~~~

### Where to put CSS
1. Best: a separate file linked in the head — «<link rel="stylesheet" href="styles.css">».
2. A «<style>» element (as above).
3. Inline «style="..."» attributes — avoid them except for quick tests.

### Colours
Names («gold»), hex («#8b5a2b»), «rgb(139 90 43)» or «hsl(30 52% 36%)». Check **contrast** so text is readable — WCAG asks for at least 4.5:1 for normal text.`,
          m: ["Forgetting the semicolon between properties.", "Using IDs for styling everything (classes are reusable).", "Low-contrast text colours."],
          s: "CSS rules are selector { property: value; }. Use classes for reusable styles, put CSS in a separate file, and keep contrast high.",
          q: [
            { k: 'mc', q: 'Which selector targets elements with class="tip"?', o: ['.tip', '#tip', 'tip', '*tip'], a: 0, e: 'A dot selects a class; # selects an id.' },
            { k: 'bug', code: R`h1 {
  color: navy
  font-size: 2rem;
}`, a: 2, e: 'The semicolon after «navy» is missing, so the browser cannot read the next declaration.', fix: '  color: navy;' },
            { k: 'mc', q: 'What is the minimum WCAG contrast ratio for normal text?', o: ['4.5:1', '2:1', '10:1', '1:1'], a: 0, e: 'Level AA asks for 4.5:1.' }
          ],
          p: { task: 'Style a heading and two paragraphs using a dark wood background and ivory text.', code: R`<style>
  body { background: #3b2416; color: #f5ecd9; font-family: sans-serif; }
</style>
<h1>My Club</h1>
<p>We meet every Friday.</p>` } }
      ], exam: [
        { k: 'mc', q: 'Which tag gives the browser tab its text?', o: ['<title>', '<h1>', '<header>', '<tab>'], a: 0, e: 'The title lives in the head.' },
        { k: 'mc', q: 'What does CSS stand for?', o: ['Cascading Style Sheets', 'Computer Style System', 'Creative Styling Syntax', 'Colour Style Sheets'], a: 0, e: 'Cascading Style Sheets.' }
      ]},

      /* ============ ♘ KNIGHT ============ */
      { title: 'Control the board', lessons: [
        { t: 'The box model',
          b: R`
Every element is a **box** with four layers: content, padding, border, margin.

~~~html
<style>
  .card {
    width: 220px;
    padding: 16px;          /* space inside the border */
    border: 4px solid #8b5a2b;
    margin: 24px;           /* space outside the border */
    background: #f4ecd8;
  }
  .card.border-box { box-sizing: border-box; }
</style>
<div class="card">content-box: total width = 220 + 32 + 8 = 260px</div>
<div class="card border-box">border-box: total width = 220px</div>
~~~

Most developers add this at the top of every stylesheet, so widths include padding and border:
~~~css
*, *::before, *::after { box-sizing: border-box; }
~~~

### Block vs inline
- **Block** elements («div», «p», «h1») start on a new line and fill the width.
- **Inline** elements («span», «a», «strong») sit inside text.
- «display: inline-block» flows like text but accepts width and height.

### Units
«px» (fixed), «rem» (relative to the root font size — good for accessibility), «%», «vw/vh» (viewport), «ch» (character width).`,
          m: ["Forgetting that padding and border add to the width (without border-box).", "Vertical margins collapsing between blocks and surprising you.", "Using px for font sizes everywhere — rem respects the user's settings."],
          s: "Boxes have content, padding, border and margin; box-sizing: border-box makes sizing predictable; know block vs inline and relative units.",
          q: [
            { k: 'mc', q: 'With content-box sizing, width 100px + padding 10px + border 2px gives a total width of…', o: ['124px', '100px', '112px', '120px'], a: 0, e: '100 + 2×10 + 2×2 = 124.' },
            { k: 'mc', q: 'Which layer is outside the border?', o: ['Margin', 'Padding', 'Content', 'Outline only'], a: 0, e: 'Margin separates the box from others.' },
            { k: 'fill', q: 'Make width include padding and border.', code: R`* { box-sizing: ___; }`, a: ['border-box'], e: 'border-box.' }
          ],
          p: { task: 'Make three cards (Pawn, Rook, Queen) that each have padding, a border and margin.', code: R`<style>
  *, *::before, *::after { box-sizing: border-box; }
  .card { border: 2px solid #8b5a2b; padding: 12px; margin: 8px; width: 160px; }
</style>
<div class="card">♙ Pawn</div>` } },

        { t: 'Flexbox',
          b: R`
**Flexbox** arranges items in a row or a column and shares out the space.

~~~html
<style>
  .bar {
    display: flex;
    justify-content: space-between;   /* main axis */
    align-items: center;               /* cross axis */
    gap: 12px;
    padding: 12px;
    background: #2b1d0e;
    color: #f5ecd9;
    font-family: sans-serif;
  }
  .bar nav { display: flex; gap: 16px; }
  .grow { flex: 1; }                   /* take the remaining space */
  .pieces { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  .pieces span { font-size: 2rem; }
</style>
<div class="bar">
  <strong>♔ Club</strong>
  <span class="grow"></span>
  <nav><a style="color:gold" href="#">Lessons</a><a style="color:gold" href="#">Puzzles</a></nav>
</div>
<div class="pieces"><span>♔</span><span>♕</span><span>♖</span><span>♗</span><span>♘</span><span>♙</span></div>
~~~

### Key properties
- On the container: «display: flex», «flex-direction: row | column», «justify-content», «align-items», «flex-wrap», «gap».
- On the items: «flex: 1» (grow), «flex-shrink», «flex-basis», «align-self», «order».

Centring something in both directions:
~~~css
.center { display: flex; justify-content: center; align-items: center; }
~~~`,
          m: ["Putting display:flex on the items instead of the container.", "Mixing up justify-content (main axis) and align-items (cross axis).", "Using margins for spacing when gap is simpler."],
          s: "Flexbox lays out items along one axis; justify-content handles the main axis, align-items the cross axis, gap the spacing, flex: 1 the growth.",
          q: [
            { k: 'mc', q: 'With flex-direction: row, justify-content aligns items…', o: ['Horizontally', 'Vertically', 'Diagonally', 'Not at all'], a: 0, e: 'Row means the main axis is horizontal.' },
            { k: 'mc', q: 'Which property adds space between flex items?', o: ['gap', 'space', 'margin-flex', 'padding-items'], a: 0, e: 'gap works in flexbox and grid.' },
            { k: 'fill', q: 'Turn a container into a flex container.', code: R`.row { display: ___; }`, a: ['flex'], e: 'display: flex.' }
          ],
          p: { task: 'Build a centred "Play now" button inside a 200px-tall banner using flexbox.', code: R`<style>
  .banner { height: 200px; background: #3b2416; display: flex; justify-content: center; align-items: center; }
  button { font-size: 1.2rem; padding: 10px 20px; }
</style>
<div class="banner"><button>Play now</button></div>` } },

        { t: 'CSS Grid — build a chessboard',
          b: R`
**Grid** lays things out in rows *and* columns at once — perfect for a chessboard!

~~~html
<style>
  .board {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    width: min(320px, 100%);
    aspect-ratio: 1;
    border: 6px solid #5a3a1e;
  }
  .board div { background: #f0d9b5; }
  .board div:nth-child(16n + 2),  .board div:nth-child(16n + 4),
  .board div:nth-child(16n + 6),  .board div:nth-child(16n + 8),
  .board div:nth-child(16n + 9),  .board div:nth-child(16n + 11),
  .board div:nth-child(16n + 13), .board div:nth-child(16n + 15) { background: #b58863; }
</style>
<div class="board" id="b"></div>
<script>
  const b = document.getElementById('b');
  for (let i = 0; i < 64; i++) b.appendChild(document.createElement('div'));
</script>
~~~

«1fr» means "one fraction of the free space". «repeat(8, 1fr)» makes 8 equal columns.

### Named areas for page layouts
~~~css
.page {
  display: grid;
  grid-template-columns: 220px 1fr;
  grid-template-areas:
    "header header"
    "sidebar main"
    "footer footer";
  gap: 16px;
}
header { grid-area: header; }
aside  { grid-area: sidebar; }
main   { grid-area: main; }
footer { grid-area: footer; }
~~~
Use **Flexbox** for one direction (a navigation bar) and **Grid** for two (a board or a page layout).`,
          m: ["Using grid for a simple row of buttons (flexbox is simpler).", "Fixed pixel columns that break on small screens.", "Forgetting that grid-template-areas must form rectangles."],
          s: "Grid defines rows and columns with grid-template-columns, fr units, repeat() and named areas — ideal for boards and page layouts.",
          q: [
            { k: 'mc', q: 'What does «repeat(8, 1fr)» create?', o: ['8 equal columns', '8 rows of 1px', '1 column 8 times wider', 'An error'], a: 0, e: 'Eight columns, each one fraction of the space.' },
            { k: 'mc', q: 'Which layout tool is best for a two-dimensional chessboard?', o: ['CSS Grid', 'Floats', 'Tables for layout', 'position: absolute on every square'], a: 0, e: 'Grid handles rows and columns together.' },
            { k: 'mc', q: 'What does aspect-ratio: 1 do?', o: ['Keeps the element square', 'Sets the width to 1px', 'Hides overflow', 'Rotates it'], a: 0, e: 'Width and height stay equal.' }
          ],
          p: { task: 'Change the board colours to green and cream, and add a ♔ in one square.', code: R`<style>
  .board { display: grid; grid-template-columns: repeat(8, 1fr); width: 240px; aspect-ratio: 1; }
  .board div { background: #eeeed2; display: grid; place-items: center; font-size: 22px; }
  .board div.dark { background: #769656; }
</style>
<div class="board" id="b"></div>
<script>
  const b = document.getElementById('b');
  for (let i = 0; i < 64; i++) {
    const sq = document.createElement('div');
    if ((Math.floor(i / 8) + i) % 2) sq.className = 'dark';
    if (i === 60) sq.textContent = '♔';
    b.appendChild(sq);
  }
</script>` } }
      ], exam: [
        { k: 'mc', q: 'Which axis does align-items control in a row flexbox?', o: ['The vertical (cross) axis', 'The horizontal axis', 'Both', 'Neither'], a: 0, e: 'align-items works on the cross axis.' },
        { k: 'mc', q: 'An «fr» unit is…', o: ['A fraction of the free space in a grid', 'A frame', 'A font size', 'A French pixel'], a: 0, e: 'Grid-only unit.' }
      ]},

      /* ============ ♗ BISHOP ============ */
      { title: 'Long diagonals', lessons: [
        { t: 'Semantic HTML and accessibility',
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
          m: ["<div onclick> instead of <button> (not keyboard accessible).", "Removing focus outlines.", "Skipping heading levels for visual size."],
          s: "Use semantic elements (header, nav, main, article, section, aside, footer, button) and follow accessibility basics: alt text, headings, focus, keyboard use.",
          q: [
            { k: 'mc', q: 'Why use <button> instead of a clickable <div>?', o: ['Buttons work with keyboard and screen readers automatically', 'Divs cannot have colour', 'Buttons load faster', 'Divs are deprecated'], a: 0, e: 'Native elements bring accessibility for free.' },
            { k: 'mc', q: 'How many <main> elements should a page normally have?', o: ['One', 'Zero', 'One per section', 'As many as you like'], a: 0, e: 'One visible main per page.' },
            { k: 'mc', q: 'What alt text should a purely decorative image have?', o: ['alt="" (empty)', 'alt="image"', 'No alt attribute', 'alt="decoration.png"'], a: 0, e: 'Empty alt tells screen readers to skip it.' }
          ],
          p: { task: 'Rewrite a page that uses only <div>s with header, nav, main, article and footer.', code: R`<header><h1>Chess Club</h1></header>
<main>
  <article><h2>News</h2><p>Spring tournament on Saturday!</p></article>
</main>
<footer>Contact us</footer>` } },

        { t: 'Forms',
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
          m: ["Inputs with only a placeholder and no label.", "Trusting client-side validation alone.", "Using type=text for everything."],
          s: "Forms use labelled inputs, the right input types, fieldset/legend for groups, and built-in validation (backed up on the server).",
          q: [
            { k: 'mc', q: 'Why is a placeholder not a replacement for a label?', o: ['It disappears when typing and is often not read as a label', 'Placeholders are invalid HTML', 'Labels are faster', 'It is red'], a: 0, e: 'Always use a visible label.' },
            { k: 'mc', q: 'Which attribute makes a field mandatory?', o: ['required', 'mandatory', 'must', 'validate'], a: 0, e: 'required.' },
            { k: 'fill', q: 'Use the input type that brings up an email keyboard.', code: R`<input type="___" name="email">`, a: ['email'], e: 'type="email".' }
          ],
          p: { task: 'Build a "Report a game" form with a date, a result select (1-0, 0-1, ½-½) and a submit button.', code: R`<form>
  <label>Date <input type="date" required></label>
  <button>Send</button>
</form>` } },

        { t: 'Responsive design',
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
          m: ["Fixed widths in px that cause sideways scrolling on phones.", "Forgetting the viewport meta tag.", "Hiding important content on mobile."],
          s: "Use the viewport tag, fluid grids (auto-fill/minmax), clamp(), media queries written mobile-first, flexible images, and user-preference queries.",
          q: [
            { k: 'mc', q: '"Mobile-first" CSS means…', o: ['Base styles for small screens, then min-width media queries', 'Only supporting phones', 'Building an app first', 'Using max-width queries only'], a: 0, e: 'Enhance upwards for larger screens.' },
            { k: 'mc', q: 'What does clamp(1rem, 3vw, 2rem) do?', o: ['Scales with the viewport but stays between 1rem and 2rem', 'Always 3vw', 'Always 1rem', 'Hides the element'], a: 0, e: 'clamp(min, preferred, max).' },
            { k: 'mc', q: 'Which media query detects users who prefer less animation?', o: ['prefers-reduced-motion: reduce', 'max-motion: 0', 'animation: none', 'motion-safe'], a: 0, e: 'Respect it by reducing animations.' }
          ],
          p: { task: 'Make a two-column layout that becomes one column below 600px.', code: R`<style>
  .wrap { display: grid; gap: 12px; }
  @media (min-width: 600px) { .wrap { grid-template-columns: 1fr 1fr; } }
  .wrap div { background: #f0d9b5; padding: 20px; }
</style>
<div class="wrap"><div>Openings</div><div>Endgames</div></div>` } }
      ], exam: [
        { k: 'mc', q: 'Which element should wrap the page\'s primary navigation links?', o: ['<nav>', '<menu-bar>', '<div class="nav">', '<links>'], a: 0, e: '<nav> is the semantic element.' },
        { k: 'mc', q: 'Is browser form validation enough to keep data safe?', o: ['No — always validate on the server too', 'Yes', 'Only with HTTPS', 'Only for email fields'], a: 0, e: 'Users can bypass the browser.' }
      ]},

      /* ============ ♖ ROOK ============ */
      { title: 'Open files', lessons: [
        { t: 'Selectors, specificity and the cascade',
          b: R`
When several rules style the same element, the browser decides using:
1. **Importance** («!important» — use rarely).
2. **Specificity** — how specific the selector is.
3. **Source order** — later rules win ties.

Specificity is counted as (IDs, classes/attributes/pseudo-classes, elements):
- «p» → (0,0,1)
- «.move» → (0,1,0)
- «nav .move:hover» → (0,2,1)
- «#board» → (1,0,0)

~~~html
<style>
  p { color: gray; }
  .tip { color: green; }
  p.tip { color: blue; }        /* more specific than .tip */
  li:nth-child(odd) { background: #f0d9b5; }
  a[target="_blank"]::after { content: " ↗"; }
  input:focus-visible { outline: 3px solid gold; }
  .board > .square { border: 1px solid #0002; }   /* direct children only */
  h2 + p { font-style: italic; }                  /* paragraph right after an h2 */
  .card:has(img) { border: 2px solid #8b5a2b; }   /* parent selector */
</style>
<p class="tip">Which colour am I? (blue)</p>
<ul><li>a</li><li>b</li><li>c</li></ul>
<a href="https://example.com" target="_blank" rel="noopener">External link</a>
<h2>Heading</h2><p>Italic because it follows an h2.</p>
~~~

### Pseudo-classes and pseudo-elements
«:hover», «:focus-visible», «:nth-child()», «:not()», «:has()» select **states**; «::before», «::after», «::first-letter» create **parts**.

### Inheritance
Text properties like «color» and «font-family» pass down to children; box properties like «border» do not.`,
          m: ["Fighting specificity wars with !important.", "Over-qualified selectors like div#main ul li a.", "Styling by ID, which makes rules hard to override."],
          s: "The cascade picks a winner by importance, specificity and order; keep selectors short and class-based; use pseudo-classes for states.",
          q: [
            { k: 'mc', q: 'Which selector has the highest specificity?', o: ['#board', '.square.dark', 'div p span', 'a:hover'], a: 0, e: 'One ID (1,0,0) beats any number of classes.' },
            { k: 'mc', q: 'Two rules have equal specificity. Which wins?', o: ['The one that comes later', 'The first one', 'Neither', 'The shorter one'], a: 0, e: 'Source order breaks ties.' },
            { k: 'mc', q: 'What does «.board > .square» select?', o: ['.square elements that are direct children of .board', 'All .square descendants at any depth', 'The next sibling', 'The parent'], a: 0, e: '> is the child combinator.' }
          ],
          p: { task: 'Highlight every second row of a table with :nth-child and add a gold outline on focus to links.', code: R`<style>
  tr:nth-child(even) { background: #f0d9b5; }
  a:focus-visible { outline: 3px solid gold; }
</style>
<table><tr><td>Ada</td><td>2810</td></tr><tr><td>Boris</td><td>2765</td></tr><tr><td>Chen</td><td>2742</td></tr></table>
<a href="#">Focus me with Tab</a>` } },

        { t: 'Custom properties and theming',
          b: R`
**CSS custom properties** (variables) make designs consistent and easy to change — this very website uses them for its dark and light themes!

~~~html
<style>
  :root {
    --wood: #8b5a2b;
    --ivory: #f5ecd9;
    --ebony: #1b140e;
    --gold: #d4a64a;
    --radius: 10px;
    --space: 12px;
  }
  [data-theme="dark"] {
    --ivory: #1b140e;
    --ebony: #f5ecd9;
  }
  body { background: var(--ivory); color: var(--ebony); font-family: sans-serif; padding: var(--space); }
  .btn {
    background: var(--wood);
    color: white;
    border: 2px solid var(--gold);
    border-radius: var(--radius);
    padding: calc(var(--space) / 2) var(--space);
  }
</style>
<p>Toggle the theme:</p>
<button class="btn" onclick="document.body.dataset.theme = document.body.dataset.theme === 'dark' ? '' : 'dark'">Switch theme</button>
~~~

- Define with «--name: value;», use with «var(--name, fallback)».
- Variables **cascade and inherit**, so you can override them on any element.
- Combine with «calc()» for spacing scales.
- Follow the system theme with «@media (prefers-color-scheme: dark)».`,
          m: ["Forgetting the two dashes (--).", "Hard-coding colours in many places instead of using tokens.", "Theme colours with poor contrast in one of the modes."],
          s: "Custom properties (--name / var()) create design tokens that cascade, enabling themes and consistent spacing with calc().",
          q: [
            { k: 'fill', q: 'Use the --gold variable.', code: R`color: ___(--gold);`, a: ['var'], e: 'var(--gold).' },
            { k: 'mc', q: 'Where are global variables usually declared?', o: [':root', 'body only', 'html::before', '@import'], a: 0, e: ':root is the html element with high specificity.' },
            { k: 'mc', q: 'What does var(--size, 16px) do if --size is undefined?', o: ['Uses 16px', 'Crashes', 'Uses 0', 'Uses inherit'], a: 0, e: 'The second argument is a fallback.' }
          ],
          p: { task: 'Create a --square-light and --square-dark variable and use them to style two squares.', code: R`<style>
  :root { --square-light: #f0d9b5; --square-dark: #b58863; }
  .sq { width: 60px; height: 60px; display: inline-block; }
  .l { background: var(--square-light); } .d { background: var(--square-dark); }
</style>
<span class="sq l"></span><span class="sq d"></span>` } },

        { t: 'Transitions and animations',
          b: R`
~~~html
<style>
  .piece {
    font-size: 3rem;
    display: inline-block;
    transition: transform 0.3s ease, color 0.3s;
    cursor: pointer;
  }
  .piece:hover { transform: translateY(-8px) scale(1.15); color: #d4a64a; }

  @keyframes promote {
    0%   { transform: scale(1); }
    50%  { transform: scale(1.5) rotate(10deg); }
    100% { transform: scale(1); }
  }
  .promote { display: inline-block; font-size: 3rem; animation: promote 1.5s ease-in-out infinite; }

  @media (prefers-reduced-motion: reduce) {
    .piece, .promote { transition: none; animation: none; }
  }
</style>
<span class="piece">♘</span>
<span class="piece">♗</span>
<span class="promote">♕</span>
~~~

- **Transitions** animate between two states (like hover).
- **Keyframe animations** run through several steps on their own.
- Animate «transform» and «opacity» — they are cheap for the browser. Animating «width», «top» or «margin» causes layout work and jank.
- Always respect **prefers-reduced-motion**: some people get dizzy or sick from motion.`,
          m: ["Animating layout properties (width, top) instead of transform.", "Ignoring prefers-reduced-motion.", "Endless distracting animations near text."],
          s: "Use transitions for state changes and @keyframes for sequences; animate transform/opacity; switch off motion for users who ask.",
          q: [
            { k: 'mc', q: 'Which properties are cheapest to animate?', o: ['transform and opacity', 'width and height', 'margin and padding', 'top and left'], a: 0, e: 'They avoid layout recalculation.' },
            { k: 'mc', q: 'A transition needs…', o: ['A property change, like on :hover', 'A @keyframes rule', 'JavaScript', 'An SVG'], a: 0, e: 'Transitions animate between states.' },
            { k: 'fill', q: 'Define an animation named slide.', code: R`@___ slide { from { opacity: 0; } to { opacity: 1; } }`, a: ['keyframes'], e: '@keyframes.' }
          ],
          p: { task: 'Make a pawn ♙ slide up 100px when you hover over its square.', code: R`<style>
  .sq { width: 80px; height: 200px; background: #f0d9b5; display: flex; align-items: flex-end; justify-content: center; font-size: 3rem; }
  .sq span { transition: transform .6s; }
  .sq:hover span { transform: translateY(-100px); }
</style>
<div class="sq"><span>♙</span></div>` } }
      ], exam: [
        { k: 'mc', q: 'What is the specificity of «.nav a:hover»?', o: ['(0,2,1)', '(0,1,1)', '(1,0,1)', '(0,3,0)'], a: 0, e: 'One class + one pseudo-class = 2, one element = 1.' },
        { k: 'mc', q: 'Do custom properties inherit?', o: ['Yes', 'No', 'Only colours', 'Only in :root'], a: 0, e: 'They cascade like other inherited properties.' }
      ]},

      /* ============ ♕ QUEEN ============ */
      { title: 'Command the centre', lessons: [
        { t: 'Performance on the web',
          b: R`
Fast pages keep visitors. Google measures **Core Web Vitals**:
- **LCP** (Largest Contentful Paint) — how fast the main content appears (aim < 2.5s).
- **INP** (Interaction to Next Paint) — how quickly the page reacts (aim < 200ms).
- **CLS** (Cumulative Layout Shift) — how much things jump around (aim < 0.1).

### Quick wins
~~~html
<!-- Give images dimensions so layout does not jump (CLS) -->
<img src="board.webp" alt="Final position" width="640" height="640" loading="lazy" decoding="async">

<!-- Responsive images -->
<img src="hero-800.webp"
     srcset="hero-400.webp 400w, hero-800.webp 800w, hero-1600.webp 1600w"
     sizes="(max-width: 600px) 100vw, 800px"
     alt="A chessboard at sunset">

<!-- Load scripts without blocking rendering -->
<script src="app.js" defer></script>

<!-- Connect early to font servers -->
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
~~~
- Modern formats: WebP/AVIF images, WOFF2 fonts with «font-display: swap».
- Minify and compress (gzip/Brotli) CSS and JS.
- Lazy-load below-the-fold images and heavy features (this site loads Python only when you press Run!).
- Measure with **Lighthouse** and **PageSpeed Insights**.`,
          m: ["Huge uncompressed images.", "Images without width/height causing layout shift.", "Render-blocking scripts in the head without defer."],
          s: "Optimise for LCP, INP and CLS: sized and lazy images, srcset, defer scripts, modern formats, compression and lazy-loading; measure with Lighthouse.",
          q: [
            { k: 'mc', q: 'Which metric measures layout jumping?', o: ['CLS', 'LCP', 'INP', 'TTFB'], a: 0, e: 'Cumulative Layout Shift.' },
            { k: 'mc', q: 'What does the defer attribute do on a script?', o: ['Downloads in parallel and runs after HTML parsing', 'Never runs the script', 'Runs it first', 'Makes it async and unordered'], a: 0, e: 'Deferred scripts keep order and do not block parsing.' },
            { k: 'fill', q: 'Load an image only when it nears the viewport.', code: R`<img src="a.webp" alt="..." loading="___">`, a: ['lazy'], e: 'loading="lazy".' }
          ],
          p: { task: 'Run Lighthouse (Chrome DevTools → Lighthouse) on any website and list its three biggest suggestions.' } },

        { t: 'Modern CSS architecture',
          b: R`
Big projects need CSS that stays organised.

### Naming: BEM
**Block__Element--Modifier**:
~~~css
.card { }
.card__title { }
.card--featured { }
~~~

### Cascade layers
~~~css
@layer reset, base, components, utilities;
@layer components { .btn { padding: 8px 16px; } }
@layer utilities  { .mt-0 { margin-top: 0; } }   /* later layer wins */
~~~

### Container queries
Style a component based on *its container's* size, not the screen:
~~~html
<style>
  .widget { container-type: inline-size; border: 2px solid #8b5a2b; padding: 8px; resize: horizontal; overflow: auto; }
  .info { display: grid; gap: 8px; }
  @container (min-width: 400px) { .info { grid-template-columns: 80px 1fr; } }
</style>
<div class="widget"><div class="info"><div style="font-size:3rem">♕</div><p>Drag the corner to resize me. Above 400px wide, I become two columns.</p></div></div>
~~~

### Other approaches
- **Utility-first** (Tailwind CSS): small classes like «flex gap-4».
- **CSS Modules** / scoped styles in frameworks.
- Native **CSS nesting**: «.card { & h2 { margin: 0; } }».
- Logical properties («margin-inline», «padding-block») support right-to-left languages.`,
          m: ["Global styles leaking into unrelated components.", "Deep nesting producing very specific selectors.", "Mixing many naming conventions."],
          s: "Organise CSS with naming conventions (BEM), cascade layers, container queries, nesting, logical properties and design tokens.",
          q: [
            { k: 'mc', q: 'Container queries respond to…', o: ['The size of an ancestor container', 'The screen size only', 'The user\'s location', 'The time of day'], a: 0, e: 'Components become portable.' },
            { k: 'mc', q: 'In BEM, «.card__title» is…', o: ['An element of the card block', 'A modifier', 'A layer', 'An ID'], a: 0, e: 'Double underscore = element.' },
            { k: 'mc', q: 'With @layer reset, base, utilities; which layer wins conflicts?', o: ['utilities (declared last)', 'reset', 'base', 'Whichever has more rules'], a: 0, e: 'Later layers take precedence.' }
          ],
          p: { task: 'Write BEM classes for a "player-card" with a name element and a "champion" modifier.' } },

        { t: 'Advanced accessibility and SEO',
          b: R`
### ARIA in practice
~~~html
<button aria-expanded="false" aria-controls="menu" id="tg">Menu</button>
<ul id="menu" hidden><li><a href="#">Lessons</a></li></ul>
<p aria-live="polite" id="status"></p>
<script>
  const tg = document.getElementById('tg'), menu = document.getElementById('menu');
  tg.onclick = () => {
    const open = tg.getAttribute('aria-expanded') === 'true';
    tg.setAttribute('aria-expanded', String(!open));
    menu.hidden = open;
    document.getElementById('status').textContent = open ? 'Menu closed' : 'Menu opened';
  };
</script>
~~~
- «aria-expanded» tells screen readers whether something is open.
- «aria-live» announces changing messages (scores, errors).
- «aria-label» names icon-only buttons.
- Add a **skip link** at the top: «<a href="#main" class="skip">Skip to content</a>».

### SEO basics
- A unique, descriptive «<title>» and «<meta name="description">» on every page.
- One clear «<h1>» and logical headings.
- Descriptive link text and alt text.
- Open Graph tags («og:title», «og:image») for nice link previews.
- Structured data (JSON-LD) for events, articles or courses.
- Fast, mobile-friendly pages rank better.`,
          m: ["Adding role=\"button\" to a div instead of using <button>.", "Using aria-label on non-interactive elements expecting it to be read.", "Same title on every page."],
          s: "Use ARIA states (expanded, live, label) only where HTML falls short, add skip links, and support SEO with titles, descriptions, headings and structured data.",
          q: [
            { k: 'mc', q: 'Which attribute announces dynamic text changes?', o: ['aria-live', 'aria-hidden', 'role="img"', 'tabindex'], a: 0, e: 'Live regions are read automatically.' },
            { k: 'mc', q: 'What is a skip link for?', o: ['Letting keyboard users jump past navigation to the main content', 'Skipping ads', 'Hiding content', 'Faster loading'], a: 0, e: 'A key accessibility pattern.' },
            { k: 'mc', q: 'Which tag controls the snippet text search engines often show?', o: ['<meta name="description">', '<h6>', '<footer>', '<meta charset>'], a: 0, e: 'Plus the title.' }
          ],
          p: { task: 'Add a skip link, a meta description and Open Graph title to a page skeleton.' } }
      ], exam: [
        { k: 'mc', q: 'LCP measures…', o: ['When the largest content element is painted', 'Layout shifts', 'Input delay', 'Server time'], a: 0, e: 'Largest Contentful Paint.' },
        { k: 'mc', q: 'aria-expanded belongs on…', o: ['The control that opens/closes the content', 'The hidden content', 'The body', 'Every link'], a: 0, e: 'It describes the button\'s state.' }
      ]},

      /* ============ ♔ KING ============ */
      { title: 'Rule the board', lessons: [
        { t: 'Best practices, tools and validation',
          b: R`
- **Validate** HTML with the [W3C validator](https://validator.w3.org/).
- **Format** with Prettier; lint CSS with **Stylelint**.
- Test accessibility with **axe DevTools**, Lighthouse and real keyboard/screen-reader testing.
- Use browser **DevTools**: inspect elements, edit CSS live, emulate phones, check contrast.
- Check browser support on **caniuse.com** and MDN.
- Keep a consistent design system: tokens for colours, spacing, type scale.
- Progressive enhancement: the core content works without JavaScript.

~~~text
A healthy project:
index.html
css/
  reset.css
  tokens.css     (variables)
  base.css       (elements)
  components.css (buttons, cards)
img/
~~~`,
          m: ["Never validating HTML.", "Testing only in one browser.", "Copy-pasting magic numbers instead of tokens."],
          s: "Validate, format and lint; test accessibility with tools and people; use DevTools, caniuse and MDN; keep tokens and progressive enhancement.",
          q: [
            { k: 'mc', q: 'Which site shows browser support tables for web features?', o: ['caniuse.com', 'validator.w3.org', 'npmjs.com', 'pypi.org'], a: 0, e: 'Can I use…?' },
            { k: 'mc', q: 'Which tool lints CSS?', o: ['Stylelint', 'ESLint only', 'Pylint', 'rustfmt'], a: 0, e: 'Stylelint.' },
            { k: 'mc', q: '"Progressive enhancement" means…', o: ['Core content works everywhere; extras are layered on', 'Adding features every day', 'Only supporting new browsers', 'Using frameworks'], a: 0, e: 'Start with a solid base.' }
          ],
          p: { task: 'Validate one of your pages with the W3C validator and fix every error.' } },

        { t: 'Shipping a website for free',
          b: R`
Static sites (HTML, CSS, JS files) can be hosted free:
- **GitHub Pages** — push to a repository, enable Pages (this site lives there!).
- **Netlify** / **Cloudflare Pages** / **Vercel** — connect a repository, auto-deploy on every push.

### GitHub Pages in five steps
1. Create a repository on GitHub.
2. Add your «index.html» (and other files) and push.
3. Settings → Pages → Source: *Deploy from a branch* → «main» / «/ (root)».
4. Wait a minute.
5. Visit «https://<username>.github.io/<repo>/».

### Before you ship
- Relative links («css/style.css», not «/css/style.css») work in sub-folders.
- A custom «404.html».
- A favicon, title and description on every page.
- Compressed images.
- HTTPS (automatic on these hosts).

### Project idea
Build a personal "chess portfolio" site: an About page, a CSS Grid board showing your favourite game's final position, a responsive gallery of puzzles, a contact form (using a service like Formspree), dark/light themes with custom properties — and publish it on GitHub Pages.`,
          m: ["Root-absolute links breaking on GitHub Pages project sites.", "Forgetting to commit images.", "Case-sensitive filenames (Logo.png vs logo.png) breaking on Linux servers."],
          s: "Host static sites free on GitHub Pages, Netlify or Cloudflare Pages; use relative links, a 404 page, favicons and compressed assets.",
          q: [
            { k: 'mc', q: 'Why can «/css/style.css» break on a GitHub Pages project site?', o: ['The site lives in a /repo/ sub-folder, so root links point to the wrong place', 'CSS is not allowed', 'GitHub blocks slashes', 'It needs HTTPS'], a: 0, e: 'Use relative paths like css/style.css.' },
            { k: 'mc', q: 'What URL does a GitHub Pages project site use?', o: ['https://username.github.io/repo/', 'https://github.com/repo.html', 'https://pages.com/username', 'http://localhost'], a: 0, e: 'username.github.io/repository.' },
            { k: 'mc', q: 'Which filename does GitHub Pages show for missing pages?', o: ['404.html', 'error.html', 'missing.html', 'notfound.txt'], a: 0, e: 'A custom 404.html at the root.' }
          ],
          p: { task: 'Publish a one-page site on GitHub Pages and share the link with a friend.' } },

        { t: 'Interview preparation',
          b: R`
Front-end interview topics for HTML & CSS:
- Semantic HTML and why it matters.
- The box model and box-sizing.
- Specificity and the cascade.
- Flexbox vs Grid — when to use which.
- position: static, relative, absolute, fixed, sticky.
- Responsive design strategies; mobile-first.
- Accessibility: keyboard, screen readers, contrast, ARIA rules.
- Performance: critical rendering path, Core Web Vitals.

~~~html
<style>
  .wrap { position: relative; height: 140px; background: #f0d9b5; overflow: auto; font-family: sans-serif; }
  .badge { position: absolute; top: 8px; right: 8px; background: gold; padding: 2px 8px; }
  .sticky { position: sticky; top: 0; background: #5a3a1e; color: white; padding: 4px; }
</style>
<div class="wrap">
  <div class="sticky">Sticky header (scroll inside the box)</div>
  <span class="badge">GM</span>
  <p>1. e4 e5</p><p>2. Nf3 Nc6</p><p>3. Bb5 a6</p><p>4. Ba4 Nf6</p><p>5. O-O Be7</p>
</div>
~~~
«absolute» positions relative to the nearest positioned ancestor; «sticky» acts relative until it reaches its offset, then sticks.

Practise by rebuilding small parts of sites you like — a pricing card, a navbar, a modal — from scratch.`,
          m: ["Using absolute positioning for whole layouts.", "Not knowing why an absolute element jumps (missing positioned parent).", "Forgetting accessibility in answers."],
          s: "Know semantics, the box model, specificity, Flexbox vs Grid, positioning, responsive design, accessibility and performance.",
          q: [
            { k: 'mc', q: 'An absolutely positioned element is placed relative to…', o: ['Its nearest positioned ancestor', 'Always the page', 'Its previous sibling', 'The mouse'], a: 0, e: 'An ancestor with position other than static.' },
            { k: 'mc', q: 'Which position value scrolls normally then sticks at an offset?', o: ['sticky', 'fixed', 'absolute', 'relative'], a: 0, e: 'position: sticky with top: 0.' },
            { k: 'mc', q: 'When is Flexbox usually the better choice than Grid?', o: ['Laying items out in a single row or column', 'A full page layout', 'A chessboard', 'Never'], a: 0, e: 'One-dimensional layouts.' }
          ],
          p: { task: 'Rebuild a simple navigation bar from a site you like using Flexbox, semantic HTML and visible focus styles.' } }
      ], exam: [
        { k: 'mc', q: 'Which tool checks a page for accessibility problems automatically?', o: ['axe DevTools', 'Prettier', 'Git', 'npm'], a: 0, e: 'axe (and Lighthouse) catch many issues — but not all.' },
        { k: 'mc', q: 'position: fixed positions an element relative to…', o: ['The viewport', 'Its parent', 'The document top only when scrolled', 'The nearest flex container'], a: 0, e: 'It stays put while scrolling.' }
      ]}
    ]
  });
})();
