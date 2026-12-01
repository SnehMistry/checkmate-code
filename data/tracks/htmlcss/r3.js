/* HTML & CSS — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('htmlcss', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Selectors, specificity and the cascade',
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
        m: ['Fighting specificity wars with !important.', 'Over-qualified selectors like div#main ul li a.', 'Styling by ID, which makes rules hard to override.'],
        s: 'The cascade picks a winner by importance, specificity and order; keep selectors short and class-based; use pseudo-classes for states.',
        q: [
          { k: 'mc', q: 'Which selector has the highest specificity?', o: ['#board', '.square.dark', 'div p span', 'a:hover'], a: 0, e: 'One ID (1,0,0) beats any number of classes.' },
          { k: 'mc', q: 'Two rules have equal specificity. Which wins?', o: ['The one that comes later', 'The first one', 'Neither', 'The shorter one'], a: 0, e: 'Source order breaks ties.' },
          { k: 'mc', q: 'What does «.board > .square» select?', o: ['.square elements that are direct children of .board', 'All .square descendants at any depth', 'The next sibling', 'The parent'], a: 0, e: '> is the child combinator.' }
        ],
        p: {
          task: 'Highlight every second row of a table with :nth-child and add a gold outline on focus to links.',
          code: R`<style>
  tr:nth-child(even) { background: #f0d9b5; }
  a:focus-visible { outline: 3px solid gold; }
</style>
<table><tr><td>Ada</td><td>2810</td></tr><tr><td>Boris</td><td>2765</td></tr><tr><td>Chen</td><td>2742</td></tr></table>
<a href="#">Focus me with Tab</a>`
        }
      },
      {
        t: 'Custom properties and theming',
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
        m: ['Forgetting the two dashes (--).', 'Hard-coding colours in many places instead of using tokens.', 'Theme colours with poor contrast in one of the modes.'],
        s: 'Custom properties (--name / var()) create design tokens that cascade, enabling themes and consistent spacing with calc().',
        q: [
          { k: 'fill', q: 'Use the --gold variable.', code: 'color: ___(--gold);', a: ['var'], e: 'var(--gold).' },
          { k: 'mc', q: 'Where are global variables usually declared?', o: [':root', 'body only', 'html::before', '@import'], a: 0, e: ':root is the html element with high specificity.' },
          { k: 'mc', q: 'What does var(--size, 16px) do if --size is undefined?', o: ['Uses 16px', 'Crashes', 'Uses 0', 'Uses inherit'], a: 0, e: 'The second argument is a fallback.' }
        ],
        p: {
          task: 'Create a --square-light and --square-dark variable and use them to style two squares.',
          code: R`<style>
  :root { --square-light: #f0d9b5; --square-dark: #b58863; }
  .sq { width: 60px; height: 60px; display: inline-block; }
  .l { background: var(--square-light); } .d { background: var(--square-dark); }
</style>
<span class="sq l"></span><span class="sq d"></span>`
        }
      },
      {
        t: 'Transitions and animations',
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
        m: ['Animating layout properties (width, top) instead of transform.', 'Ignoring prefers-reduced-motion.', 'Endless distracting animations near text.'],
        s: 'Use transitions for state changes and @keyframes for sequences; animate transform/opacity; switch off motion for users who ask.',
        q: [
          { k: 'mc', q: 'Which properties are cheapest to animate?', o: ['transform and opacity', 'width and height', 'margin and padding', 'top and left'], a: 0, e: 'They avoid layout recalculation.' },
          { k: 'mc', q: 'A transition needs…', o: ['A property change, like on :hover', 'A @keyframes rule', 'JavaScript', 'An SVG'], a: 0, e: 'Transitions animate between states.' },
          { k: 'fill', q: 'Define an animation named slide.', code: '@___ slide { from { opacity: 0; } to { opacity: 1; } }', a: ['keyframes'], e: '@keyframes.' }
        ],
        p: {
          task: 'Make a pawn ♙ slide up 100px when you hover over its square.',
          code: R`<style>
  .sq { width: 80px; height: 200px; background: #f0d9b5; display: flex; align-items: flex-end; justify-content: center; font-size: 3rem; }
  .sq span { transition: transform .6s; }
  .sq:hover span { transform: translateY(-100px); }
</style>
<div class="sq"><span>♙</span></div>`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'What is the specificity of «.nav a:hover»?', o: ['(0,2,1)', '(0,1,1)', '(1,0,1)', '(0,3,0)'], a: 0, e: 'One class + one pseudo-class = 2, one element = 1.' },
      { k: 'mc', q: 'Do custom properties inherit?', o: ['Yes', 'No', 'Only colours', 'Only in :root'], a: 0, e: 'They cascade like other inherited properties.' }
    ]
  });
})();
