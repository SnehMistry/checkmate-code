/* HTML & CSS — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('htmlcss', 1, {
    title: 'Control the board',
    lessons: [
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

### Units
«px» (fixed), «rem» (relative to the root font size — good for accessibility), «%», «vw/vh» (viewport), «ch» (character width).`,
        m: ['Forgetting that padding and border add to the width (without border-box).', 'Vertical margins collapsing between blocks and surprising you.', 'Using px for font sizes everywhere — rem respects the user\'s settings.'],
        s: 'Boxes have content, padding, border and margin; box-sizing: border-box makes sizing predictable; know block vs inline and relative units.',
        q: [
          { k: 'mc', q: 'With content-box sizing, width 100px + padding 10px + border 2px gives a total width of…', o: ['124px', '100px', '112px', '120px'], a: 0, e: '100 + 2×10 + 2×2 = 124.' },
          { k: 'mc', q: 'Which layer is outside the border?', o: ['Margin', 'Padding', 'Content', 'Outline only'], a: 0, e: 'Margin separates the box from others.' },
          { k: 'fill', q: 'Make width include padding and border.', code: '* { box-sizing: ___; }', a: ['border-box'], e: 'border-box.' }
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
          { k: 'fill', q: 'Turn a container into a flex container.', code: '.row { display: ___; }', a: ['flex'], e: 'display: flex.' }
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
          { k: 'mc', q: 'What does aspect-ratio: 1 do?', o: ['Keeps the element square', 'Sets the width to 1px', 'Hides overflow', 'Rotates it'], a: 0, e: 'Width and height stay equal.' }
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
      { k: 'mc', q: 'An «fr» unit is…', o: ['A fraction of the free space in a grid', 'A frame', 'A font size', 'A French pixel'], a: 0, e: 'Grid-only unit.' }
    ]
  });
})();
