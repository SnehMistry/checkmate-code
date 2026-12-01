/* HTML & CSS — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('htmlcss', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Lists in depth',
        b: R`
HTML has three kinds of list:

- «<ul>» **unordered** — order does not matter (bullets).
- «<ol>» **ordered** — order matters (numbers).
- «<dl>» **description** — pairs of terms («<dt>») and descriptions («<dd>»).

~~~html
<h2>Tournament plan</h2>
<ol start="3">
  <li>Round three: play the Sicilian</li>
  <li>Round four: rest</li>
</ol>

<h2>Countdown to the final</h2>
<ol reversed>
  <li>Prepare openings</li>
  <li>Solve puzzles</li>
  <li>Sleep well</li>
</ol>

<h2>Repertoire</h2>
<ul>
  <li>With White
    <ul>
      <li>Italian Game</li>
      <li>London System</li>
    </ul>
  </li>
  <li>With Black: Caro-Kann</li>
</ul>

<h2>Glossary</h2>
<dl>
  <dt>Fork</dt>
  <dd>One piece attacks two enemy pieces at once.</dd>
  <dt>Pin</dt>
  <dd>A piece cannot move without exposing a more valuable one.</dd>
</dl>
~~~

- «start="3"» begins the numbering at 3; «reversed» counts down.
- A nested list goes **inside** an «<li>», never directly inside «<ul>».
- Only «<li>» may be a direct child of «<ul>» or «<ol>».

### Styling lists
~~~html
<style>
  .moves { list-style-type: upper-roman; }
  .moves li::marker { color: #8b5a2b; font-weight: bold; }
  .menu { list-style: none; padding: 0; display: flex; gap: 12px; }
</style>
<ol class="moves"><li>e4</li><li>Nf3</li><li>Bb5</li></ol>
<ul class="menu"><li><a href="#">Lessons</a></li><li><a href="#">Puzzles</a></li></ul>
~~~
«::marker» styles the bullet or number. «list-style: none» removes the markers, which is common for navigation menus.`,
        m: ['Putting a nested <ul> directly inside another <ul> instead of inside an <li>.', 'Using <br> line breaks to fake a list.', 'Choosing <ol> or <ul> by the look you want instead of whether order matters (CSS can change the look).'],
        s: 'Use ul for unordered items, ol for steps (with start and reversed), dl for term–description pairs; nest lists inside li and style markers with list-style and ::marker.',
        q: [
          { k: 'mc', q: 'Which list suits a glossary of chess terms and their meanings?', o: ['<dl> with <dt> and <dd>', '<ol>', '<ul> with <br>', '<table>'], a: 0, e: 'A description list pairs each term with its description.' },
          {
            k: 'out',
            q: 'Which number appears before «Rest»?',
            code: R`<ol start="5">
  <li>Play</li>
  <li>Rest</li>
</ol>`,
            o: ['6.', '2.', '5.', '1.'],
            a: 0,
            e: 'Numbering starts at 5, so the second item is 6.'
          },
          {
            k: 'out',
            q: 'Which number appears before the first item?',
            code: R`<ol reversed>
  <li>Open</li>
  <li>Middle</li>
  <li>End</li>
</ol>`,
            o: ['3.', '1.', '0.', '-1.'],
            a: 0,
            e: 'A reversed list counts down from the number of items.'
          },
          { k: 'fill', q: 'Remove the bullets from a menu list.', code: '.menu { list-style: ___; padding: 0; }', a: ['none'], e: '«list-style: none» hides the markers.' },
          {
            k: 'bug',
            code: R`<h2>Top five moves</h2>
<ol start="five">
  <li>e4</li>
  <li>d4</li>
</ol>`,
            a: 2,
            e: '«start» must be a whole number. «five» is ignored, so the list starts at 1 instead of 5.',
            fix: '<ol start="5">'
          },
          { k: 'mc', q: 'Where does a nested list belong?', o: ['Inside an <li> of the outer list', 'Directly inside the outer <ul>', 'After the outer list', 'Inside a <dt>'], a: 0, e: 'Only «<li>» may be a direct child of «<ul>» or «<ol>».' }
        ],
        p: {
          task: 'Write your opening repertoire as a nested list: White and Black as top items, each with two openings inside.',
          code: R`<ul>
  <li>White
    <ul><li>Italian Game</li></ul>
  </li>
</ul>`
        }
      },
      {
        t: 'Tables for data',
        b: R`
Tables are for **data with rows and columns** — a tournament crosstable, a rating list. They are *not* for page layout (use Flexbox or Grid for that).

~~~html
<style>
  table { border-collapse: collapse; font-family: sans-serif; }
  caption { font-weight: bold; margin-bottom: 6px; }
  th, td { border: 1px solid #8b5a2b; padding: 6px 10px; text-align: left; }
  thead th { background: #f0d9b5; }
  tbody tr:nth-child(even) { background: #faf3e6; }
  td.num { text-align: right; }
</style>
<table>
  <caption>Club rating list, March</caption>
  <thead>
    <tr><th scope="col">Player</th><th scope="col">Rating</th><th scope="col">Games</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Ada</th><td class="num">1850</td><td class="num">42</td></tr>
    <tr><th scope="row">Boris</th><td class="num">1720</td><td class="num">35</td></tr>
    <tr><th scope="row">Chen</th><td class="num">1690</td><td class="num">51</td></tr>
  </tbody>
</table>
~~~

- «<table>» holds the table, «<tr>» a row, «<td>» a data cell and «<th>» a header cell.
- «<caption>» is the table's title. It must be the first thing inside «<table>».
- «<thead>», «<tbody>» and «<tfoot>» group rows.
- «scope="col"» or «scope="row"» tells screen readers which cells a header labels.

### Cells that span
~~~html
<style> td, th { border: 1px solid gray; padding: 4px 8px; } table { border-collapse: collapse; } </style>
<table>
  <tr><th colspan="2">Round 1</th><th>Result</th></tr>
  <tr><td>Ada</td><td>Boris</td><td rowspan="2">1–0</td></tr>
  <tr><td>Chen</td><td>Dana</td></tr>
</table>
~~~
«colspan="2"» makes a cell two columns wide; «rowspan="2"» makes it two rows tall.

### Borders
By default each cell has its own border with a gap between them. «border-collapse: collapse» merges neighbouring borders into single lines. Borders on «<tr>» only show in the collapsed model.`,
        m: ['Using tables to lay out a whole page.', 'Leaving out <th> and scope, so screen readers cannot tell which header belongs to a cell.', 'Putting the <caption> after the rows (it must come first).'],
        s: 'Use table, caption, thead/tbody, tr, th (with scope) and td for real data; colspan and rowspan merge cells; border-collapse gives clean lines.',
        q: [
          { k: 'mc', q: 'Which element is a header cell?', o: ['<th>', '<td>', '<thead>', '<head>'], a: 0, e: '«<th>» is a header cell; «<thead>» is the group of header rows.' },
          {
            k: 'out',
            q: 'How many columns wide is this table?',
            code: R`<table>
  <tr><td colspan="2">Ada</td><td>1–0</td></tr>
</table>`,
            o: ['3', '2', '1', '4'],
            a: 0,
            e: 'The first cell spans two columns and the second spans one: three in total.'
          },
          { k: 'fill', q: 'Merge neighbouring cell borders into single lines.', code: 'table { border-collapse: ___; }', a: ['collapse'], e: 'The default is «separate».' },
          {
            k: 'bug',
            code: R`table { border-spacing: 0; }
tr { border-bottom: 2px solid #8b5a2b; }
td { padding: 4px 8px; }`,
            a: 1,
            e: 'Row borders are only drawn in the collapsed border model. Removing the spacing is not enough; the table needs «border-collapse: collapse».',
            fix: 'table { border-collapse: collapse; }'
          },
          { k: 'mc', q: 'What does scope="col" on a <th> do?', o: ['Tells assistive technology the header labels the cells below it', 'Makes the column wider', 'Sorts the column', 'Hides the column on phones'], a: 0, e: 'Screen readers announce the header when moving through the column.' },
          { k: 'mc', q: 'Should you build a page layout (sidebar + content) with a table?', o: ['No — use CSS Grid or Flexbox', 'Yes, it is the modern way', 'Only on phones', 'Only with border-collapse'], a: 0, e: 'Tables tell assistive technology "this is data"; layout belongs in CSS.' }
        ],
        p: {
          task: 'Build a table of three games with columns White, Black and Result, including a caption and header cells with scope.',
          code: R`<table>
  <caption>Round 1</caption>
  <thead><tr><th scope="col">White</th><th scope="col">Black</th><th scope="col">Result</th></tr></thead>
  <tbody><tr><td>Ada</td><td>Boris</td><td>1–0</td></tr></tbody>
</table>`
        }
      },
      {
        t: 'CSS selectors: picking the right elements',
        b: R`
A **selector** chooses which elements a rule styles. These cover most everyday needs:

~~~css
p { }                  /* type: every <p> */
.piece { }             /* class: every element with class="piece" */
#board { }             /* id: the one element with id="board" */
* { }                  /* universal: every element */
h1, h2 { }             /* list: every h1 and every h2 */
nav a { }              /* descendant: an <a> anywhere inside a <nav> */
ul > li { }            /* child: an <li> directly inside a <ul> */
.piece.white { }       /* both classes on the SAME element */
input[type="checkbox"] { }  /* attribute */
a:hover { }            /* pseudo-class: a state */
li:first-child { }     /* the first child of its parent */
~~~

Watch the space: «.piece.white» means one element with both classes, while «.piece .white» means a «.white» element *inside* a «.piece».

~~~html
<style>
  .piece { font-size: 2rem; }
  .piece.white { color: #c9a227; }
  .rank .piece { border-bottom: 2px solid #8b5a2b; }
  li:first-child { font-weight: bold; }
  a:hover { background: gold; }
  input[type="checkbox"] { width: 20px; height: 20px; }
</style>
<div class="rank">
  <span class="piece white">♔</span>
  <span class="piece">♚</span>
</div>
<ul><li>First (bold)</li><li>Second</li></ul>
<p><a href="#">Hover me</a> <label><input type="checkbox"> Big checkbox</label></p>
~~~

### Choosing selectors
- Prefer **classes**: they are reusable and easy to override.
- Keep selectors short. «.menu a» is better than «body div#nav ul li a».
- A class name describes *what* something is («.warning»), not how it looks («.red-text»).`,
        m: ['Forgetting the dot before a class name.', 'Confusing «.a.b» (same element) with «.a .b» (descendant).', 'Long chains of selectors that break when the HTML changes.'],
        s: 'Select by type, .class, #id, attributes and states; combine with descendant (space) and child (>) combinators; prefer short class selectors.',
        q: [
          { k: 'mc', q: 'What does «.piece.white» select?', o: ['Elements that have both classes piece and white', 'White elements inside a piece', 'Every .piece and every .white', 'Nothing: it is invalid'], a: 0, e: 'Classes written together with no space must all be on the same element.' },
          {
            k: 'out',
            q: 'Which item is bold?',
            code: R`<style>
  li:first-child { font-weight: bold; }
</style>
<ul>
  <li>Rook</li>
  <li>Bishop</li>
  <li>Knight</li>
</ul>`,
            o: ['Rook', 'Knight', 'Bishop', 'All three'],
            a: 0,
            e: '«:first-child» matches the first child of its parent.'
          },
          { k: 'fill', q: 'Style a link while the mouse is over it.', code: 'a:___ { color: gold; }', a: ['hover'], e: '«:hover» is the pseudo-class for pointer hover.' },
          {
            k: 'bug',
            code: R`<style>
  piece { color: gold; }
</style>
<span class="piece">♕</span>`,
            a: 2,
            e: 'Without a dot, «piece» looks for a <piece> element, which does not exist. A class selector needs the dot.',
            fix: '  .piece { color: gold; }'
          },
          { k: 'mc', q: 'Which selector matches only list items that are direct children of .menu?', o: ['.menu > li', '.menu li', '.menu + li', '.menu ~ li'], a: 0, e: '«>» is the child combinator; a space matches at any depth.' }
        ],
        p: {
          task: 'Give the first move in a list a gold background and make every link inside a nav underline-free.',
          code: R`<style>
  ol li:first-child { background: gold; }
  nav a { text-decoration: none; }
</style>
<nav><a href="#">Home</a> <a href="#">Puzzles</a></nav>
<ol><li>e4</li><li>e5</li></ol>`
        }
      },
      {
        t: 'Colours and backgrounds',
        b: R`
### Ways to write a colour
~~~css
.a { color: tomato; }                  /* a named colour */
.b { color: #8b5a2b; }                 /* hex: red, green, blue from 00 to ff */
.c { color: #f00; }                    /* short hex: same as #ff0000 */
.d { color: rgb(139 90 43); }          /* red, green, blue from 0 to 255 */
.e { color: rgb(0 0 0 / 50%); }        /* the part after / is alpha (transparency) */
.f { color: hsl(30 52% 36%); }         /* hue (0–360), saturation, lightness */
.g { border: 2px solid currentColor; } /* the element's own text colour */
~~~
HSL is handy for themes: keep the hue, change the lightness for lighter or darker shades.

### Backgrounds
A background can be a colour, an image or a **gradient** (gradients count as images):

~~~html
<style>
  .sky { background: linear-gradient(to bottom, #87ceeb, #fff); padding: 20px; }
  .glow { background: radial-gradient(circle, gold, #8b5a2b); padding: 20px; color: white; }
  .board {
    width: 160px; height: 160px;
    background: repeating-conic-gradient(#b58863 0 25%, #f0d9b5 0 50%) 0 0 / 40px 40px;
  }
  .fade { background: rgb(139 90 43 / 40%); padding: 10px; }
</style>
<div class="sky">Linear gradient</div>
<div class="glow">Radial gradient</div>
<div class="board" role="img" aria-label="An 8 by 8 checkerboard"></div>
<p class="fade">See-through brown background</p>
~~~
The board is drawn with one conic gradient, repeated every 40px (so each square is 20px).

### opacity versus alpha
«opacity: 0.5» fades the **whole element**, text and children included. A colour with alpha, such as «rgb(0 0 0 / 50%)», only fades that one colour.

### Contrast
Text needs enough contrast with its background: at least **4.5:1** for normal text and **3:1** for large text (WCAG AA). DevTools shows the ratio when you click a colour swatch.`,
        m: ['Putting a gradient in background-color (gradients are images, so use background or background-image).', 'Using opacity to fade a background and accidentally fading the text too.', 'Pale grey text on white that fails the contrast check.'],
        s: 'Write colours as names, hex, rgb() or hsl() with optional alpha; backgrounds can be colours, images or gradients; mind opacity versus alpha and check contrast.',
        q: [
          { k: 'mc', q: 'You want a semi-transparent background but solid text. What should you use?', o: ['A background colour with alpha, such as rgb(0 0 0 / 50%)', 'opacity: 0.5 on the element', 'visibility: half', 'color: transparent'], a: 0, e: '«opacity» fades the whole element including the text.' },
          {
            k: 'out',
            q: 'What colour is the text?',
            code: R`<style>
  p { color: #00f; }
</style>
<p>Checkmate</p>`,
            o: ['blue', 'red', 'green', 'black'],
            a: 0,
            e: '«#00f» is short for «#0000ff»: no red, no green, full blue.'
          },
          { k: 'fill', q: 'Make black at half transparency.', code: 'color: rgb(0 0 0 / ___);', a: ['50%', '0.5', '.5'], e: 'The alpha after the slash can be a number from 0 to 1 or a percentage.' },
          {
            k: 'bug',
            code: R`.banner {
  padding: 20px;
  background-color: linear-gradient(gold, #8b5a2b);
  color: white;
}`,
            a: 3,
            e: 'A gradient is an image, not a colour, so «background-color» rejects it and the banner has no background. Use «background» or «background-image».',
            fix: '  background: linear-gradient(gold, #8b5a2b);'
          },
          { k: 'mc', q: 'What contrast ratio does WCAG AA require for large text?', o: ['3:1', '4.5:1', '7:1', '1.5:1'], a: 0, e: 'Large text (roughly 24px, or 18.66px bold) needs 3:1; normal text needs 4.5:1.' },
          { k: 'mc', q: 'In «hsl(30 52% 36%)», what does the first number set?', o: ['The hue, as an angle on the colour wheel', 'The amount of red', 'The transparency', 'The brightness'], a: 0, e: 'HSL is hue, saturation, lightness.' }
        ],
        p: {
          task: 'Make a banner with a gradient from dark wood to gold, white text, and check its contrast in DevTools.',
          code: R`<style>
  .banner { background: linear-gradient(to right, #3b2416, #8b5a2b); color: white; padding: 24px; font-family: sans-serif; }
</style>
<div class="banner">Spring Open — 12 April</div>`
        }
      },
      {
        t: 'Fonts and text styling',
        b: R`
### Font stacks
«font-family» takes a list. The browser uses the first font it has, so always finish with a **generic family** («serif», «sans-serif», «monospace», «system-ui»):

~~~css
body { font-family: system-ui, "Segoe UI", Roboto, sans-serif; }
code { font-family: ui-monospace, Menlo, Consolas, monospace; }
h1   { font-family: Georgia, "Times New Roman", serif; }
~~~
Put names with spaces in quotes, and quote **each** name separately.

### Size, weight and spacing
~~~html
<style>
  body { font-family: Georgia, serif; font-size: 1rem; line-height: 1.6; }
  article { max-width: 60ch; }       /* about 60 characters per line */
  h1 { font-size: 2.25rem; font-weight: 700; line-height: 1.2; letter-spacing: 0.02em; }
  .label { text-transform: uppercase; font-size: 0.8rem; letter-spacing: 0.1em; color: #6b4a2b; }
  .notation { font-family: ui-monospace, monospace; }
  a { text-decoration-thickness: 2px; text-underline-offset: 3px; }
  .centre { text-align: center; }
</style>
<article>
  <p class="label">Lesson 4</p>
  <h1>The Ruy Lopez</h1>
  <p>Named after a sixteenth-century Spanish priest, it begins <span class="notation">1. e4 e5 2. Nf3 Nc6 3. Bb5</span>. White puts pressure on the knight that defends e5. <a href="#">Read more</a></p>
  <p class="centre">♗</p>
</article>
~~~

- «rem» sizes follow the user's browser setting (usually 16px = 1rem), which helps people who need bigger text.
- «line-height» works best **without a unit** (1.5, 1.6): then it scales with each element's font size.
- Readable lines are about 45–75 characters wide; «max-width: 60ch» does that.
- «font-weight» takes keywords («normal», «bold») or numbers (100–900; 400 is normal, 700 is bold).`,
        m: ['Wrapping the whole stack in one pair of quotes, which makes it a single (non-existent) font name.', 'No generic family at the end, so a missing font falls back to the browser default.', 'Very long lines of text that are tiring to read.'],
        s: 'Use font stacks ending in a generic family, rem sizes, unitless line-height, sensible weights and a max line length around 60ch.',
        q: [
          { k: 'mc', q: 'Why end a font stack with a generic family such as sans-serif?', o: ['So there is always a sensible fallback if no named font is available', 'It makes text bold', 'Browsers require exactly one', 'It loads the font from Google'], a: 0, e: 'Generic families always exist on every device.' },
          {
            k: 'out',
            q: 'What is the computed line height of the paragraph?',
            code: R`<style>
  p { font-size: 20px; line-height: 1.5; }
</style>
<p>Develop your knights before your bishops.</p>`,
            o: ['30px', '1.5px', '21.5px', '20px'],
            a: 0,
            e: 'A unitless line-height multiplies the font size: 20 × 1.5 = 30px.'
          },
          { k: 'fill', q: 'Make the text bold using a number.', code: 'strong { font-weight: ___; }', a: ['700', 'bold'], e: '700 is the numeric weight for bold (400 is normal).' },
          {
            k: 'bug',
            code: R`body {
  font-family: "Georgia, Times New Roman, serif";
  line-height: 1.6;
}`,
            a: 2,
            e: 'The quotes turn the whole list into one font name, «Georgia, Times New Roman, serif», which does not exist, so the browser falls back to its default font.',
            fix: '  font-family: Georgia, "Times New Roman", serif;'
          },
          { k: 'mc', q: 'Why is rem usually better than px for font sizes?', o: ['It follows the user\'s chosen browser text size', 'It is faster', 'It is always bigger', 'Pixels are not allowed for fonts'], a: 0, e: 'If someone sets a larger default text size, rem-based text grows with it.' }
        ],
        p: {
          task: 'Style an article about your favourite opening: a serif heading, sans-serif body text, line-height 1.6 and a max width of 60ch.',
          code: R`<style>
  article { max-width: 60ch; font-family: system-ui, sans-serif; line-height: 1.6; }
  h1 { font-family: Georgia, serif; }
</style>
<article><h1>The London System</h1><p>A calm, solid opening for White.</p></article>`
        }
      },
      {
        t: 'The box model',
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

### Margin collapsing
When two block elements sit one above the other, their vertical margins **collapse**: the gap is the *larger* margin, not the sum. Margins inside flex and grid containers do not collapse.

### Units
«px» (fixed), «rem» (relative to the root font size — good for accessibility), «%», «vw/vh» (viewport), «ch» (character width).`,
        m: ['Forgetting that padding and border add to the width (without border-box).', 'Vertical margins collapsing between blocks and surprising you.', 'Using px for font sizes everywhere — rem respects the user\'s settings.'],
        s: 'Boxes have content, padding, border and margin; box-sizing: border-box makes sizing predictable; know block vs inline and relative units.',
        q: [
          { k: 'mc', q: 'With content-box sizing, width 100px + padding 10px + border 2px gives a total width of…', o: ['124px', '100px', '112px', '120px'], a: 0, e: '100 + 2×10 + 2×2 = 124.' },
          { k: 'mc', q: 'Which layer is outside the border?', o: ['Margin', 'Padding', 'Content', 'Outline only'], a: 0, e: 'Margin separates the box from others.' },
          { k: 'fill', q: 'Make width include padding and border.', code: '* { box-sizing: ___; }', a: ['border-box'], e: 'border-box.' },
          {
            k: 'out',
            q: 'How big is the vertical gap between the two paragraphs?',
            code: R`<style>
  p { margin: 0; }
  .a { margin-bottom: 20px; }
  .b { margin-top: 30px; }
</style>
<p class="a">e4</p>
<p class="b">e5</p>`,
            o: ['30px', '50px', '20px', '0px'],
            a: 0,
            e: 'Adjacent vertical margins of block boxes collapse to the larger one.'
          },
          {
            k: 'bug',
            code: R`.square {
  width: 60px;
  padding: -10px;
  background: #f0d9b5;
}`,
            a: 3,
            e: 'Padding cannot be negative, so the declaration is invalid and ignored. Use a smaller padding (or a negative margin, which is allowed).',
            fix: '  padding: 10px;'
          }
        ],
        p: {
          task: 'Make three cards (Pawn, Rook, Queen) that each have padding, a border and margin.',
          code: R`<style>
  *, *::before, *::after { box-sizing: border-box; }
  .card { border: 2px solid #8b5a2b; padding: 12px; margin: 8px; width: 160px; }
</style>
<div class="card">♙ Pawn</div>`
        }
      },
      {
        t: 'Flexbox',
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
        m: ['Putting display:flex on the items instead of the container.', 'Mixing up justify-content (main axis) and align-items (cross axis).', 'Using margins for spacing when gap is simpler.'],
        s: 'Flexbox lays out items along one axis; justify-content handles the main axis, align-items the cross axis, gap the spacing, flex: 1 the growth.',
        q: [
          { k: 'mc', q: 'With flex-direction: row, justify-content aligns items…', o: ['Horizontally', 'Vertically', 'Diagonally', 'Not at all'], a: 0, e: 'Row means the main axis is horizontal.' },
          { k: 'mc', q: 'Which property adds space between flex items?', o: ['gap', 'space', 'margin-flex', 'padding-items'], a: 0, e: 'gap works in flexbox and grid.' },
          { k: 'fill', q: 'Turn a container into a flex container.', code: '.row { display: ___; }', a: ['flex'], e: 'display: flex.' },
          {
            k: 'out',
            q: 'How wide is each item?',
            code: R`<style>
  .row { display: flex; width: 300px; }
  .row div { flex: 1; }
</style>
<div class="row"><div>a</div><div>b</div><div>c</div></div>`,
            o: ['100px', '300px', '33px', 'As wide as its letter'],
            a: 0,
            e: '«flex: 1» gives each item a basis of 0 and an equal share of the free space: 300 ÷ 3 = 100px.'
          },
          {
            k: 'bug',
            code: R`.center {
  display: flex;
  justify-content: center;
  align-items: middle;
  height: 200px;
}`,
            a: 4,
            e: '«middle» is not a valid value, so the declaration is ignored and the item stays at the top. The value is «center».',
            fix: '  align-items: center;'
          }
        ],
        p: {
          task: 'Build a centred "Play now" button inside a 200px-tall banner using flexbox.',
          code: R`<style>
  .banner { height: 200px; background: #3b2416; display: flex; justify-content: center; align-items: center; }
  button { font-size: 1.2rem; padding: 10px 20px; }
</style>
<div class="banner"><button>Play now</button></div>`
        }
      },
      {
        t: 'CSS Grid — build a chessboard',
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
        m: ['Using grid for a simple row of buttons (flexbox is simpler).', 'Fixed pixel columns that break on small screens.', 'Forgetting that grid-template-areas must form rectangles.'],
        s: 'Grid defines rows and columns with grid-template-columns, fr units, repeat() and named areas — ideal for boards and page layouts.',
        q: [
          { k: 'mc', q: 'What does «repeat(8, 1fr)» create?', o: ['8 equal columns', '8 rows of 1px', '1 column 8 times wider', 'An error'], a: 0, e: 'Eight columns, each one fraction of the space.' },
          { k: 'mc', q: 'Which layout tool is best for a two-dimensional chessboard?', o: ['CSS Grid', 'Floats', 'Tables for layout', 'position: absolute on every square'], a: 0, e: 'Grid handles rows and columns together.' },
          { k: 'mc', q: 'What does aspect-ratio: 1 do?', o: ['Keeps the element square', 'Sets the width to 1px', 'Hides overflow', 'Rotates it'], a: 0, e: 'Width and height stay equal.' },
          {
            k: 'out',
            q: 'How wide is the second column?',
            code: R`<style>
  .page { display: grid; width: 400px; grid-template-columns: 100px 1fr; }
</style>
<div class="page"><nav>Menu</nav><main>Board</main></div>`,
            o: ['300px', '100px', '400px', '200px'],
            a: 0,
            e: '«1fr» takes all the space left after the fixed 100px column: 400 − 100 = 300px.'
          },
          { k: 'fill', q: 'Make three equal columns.', code: '.grid { display: grid; grid-template-columns: ___(3, 1fr); }', a: ['repeat'], e: '«repeat(3, 1fr)» is short for «1fr 1fr 1fr».' },
          {
            k: 'bug',
            code: R`.page {
  display: grid;
  grid-template-columns: 200px 1fr;
  grid-template-areas: "header header" "sidebar main" "footer";
}`,
            a: 4,
            e: 'Every row in grid-template-areas must have the same number of cells. The last row has one instead of two, so the whole declaration is invalid and ignored.',
            fix: '  grid-template-areas: "header header" "sidebar main" "footer footer";'
          }
        ],
        p: {
          task: 'Change the board colours to green and cream, and add a ♔ in one square.',
          code: R`<style>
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
</script>`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which axis does align-items control in a row flexbox?', o: ['The vertical (cross) axis', 'The horizontal axis', 'Both', 'Neither'], a: 0, e: 'align-items works on the cross axis.' },
      { k: 'mc', q: 'An «fr» unit is…', o: ['A fraction of the free space in a grid', 'A frame', 'A font size', 'A French pixel'], a: 0, e: 'Grid-only unit.' },
      {
        k: 'bug',
        code: R`<table>
  <caption>Results</caption>
  <tr><th scope="col">Player</th><th scope="col">Points</th></tr>
  <tr><th scope="row">Ada</th><td>4.5</td></tr>
  <tr><td scope="row">Boris</td><td>3</td></tr>
</table>`,
        a: 5,
        e: '«scope» only works on header cells. «Boris» is in a «<td>», so screen readers do not treat it as the row header like «Ada».',
        fix: '  <tr><th scope="row">Boris</th><td>3</td></tr>'
      },
      { k: 'fill', q: 'Make this header cell span two columns.', code: '<th ___="2">Round 1</th>', a: ['colspan'], e: '«colspan» merges cells across columns; «rowspan» merges down rows.' },
      {
        k: 'out',
        q: 'What colour is «♚»?',
        code: R`<style>
  .piece { color: black; }
  .piece.white { color: goldenrod; }
  .rank .white { color: red; }
</style>
<div class="rank"><span class="piece">♚</span></div>`,
        o: ['black', 'goldenrod', 'red', 'white'],
        a: 0,
        e: 'The span only has the class «piece». The other two rules need a «.white» element, so they do not match.'
      },
      { k: 'mc', q: 'What does the selector «nav a» match?', o: ['Every <a> anywhere inside a <nav>', 'Only <a> elements that are direct children of <nav>', 'Every <nav> and every <a>', 'An <a> right after a <nav>'], a: 0, e: 'A space is the descendant combinator: any depth.' },
      { k: 'mc', q: 'Which value is the same colour as #ff0000?', o: ['rgb(255 0 0)', 'rgb(0 0 255)', 'hsl(120 100% 50%)', '#00ff00'], a: 0, e: 'ff red, 00 green, 00 blue: pure red, which is 255 0 0.' },
      {
        k: 'out',
        q: 'What is the total width of the box, from the outer edge of the left border to the outer edge of the right border?',
        code: R`<style>
  .box { box-sizing: border-box; width: 200px; padding: 20px; border: 5px solid; }
</style>
<div class="box">Rook</div>`,
        o: ['200px', '250px', '240px', '210px'],
        a: 0,
        e: 'With border-box, «width» already includes padding and border.'
      },
      { k: 'fill', q: 'Stop very long lines of text: limit the article to about 60 characters per line.', code: 'article { max-width: 60___; }', a: ['ch'], e: 'One «ch» is the width of the 0 character in the current font.' },
      {
        k: 'bug',
        code: R`.nav {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  gap: 16;
}`,
        a: 5,
        e: 'A gap other than 0 needs a unit. «16» is invalid and ignored, so the items have no gap.',
        fix: '  gap: 16px;'
      },
      { k: 'mc', q: 'Which property lets flex items move onto a new line when there is no room?', o: ['flex-wrap: wrap', 'flex-direction: column', 'overflow: wrap', 'white-space: wrap'], a: 0, e: 'By default flex items stay on one line and shrink.' },
      { k: 'mc', q: 'Which is the right choice for a navigation bar with five links in a row?', o: ['Flexbox', 'A table', 'Grid with grid-template-areas', 'position: absolute for each link'], a: 0, e: 'A single row is a one-dimensional layout, which is what Flexbox is for.' },
      {
        k: 'out',
        q: 'How many columns does the grid have?',
        code: R`<style>
  .g { display: grid; grid-template-columns: 50px repeat(2, 1fr) 50px; }
</style>
<div class="g"></div>`,
        o: ['4', '3', '2', '6'],
        a: 0,
        e: 'One 50px column, two 1fr columns from repeat(), and another 50px column.'
      }
    ]
  });
})();
