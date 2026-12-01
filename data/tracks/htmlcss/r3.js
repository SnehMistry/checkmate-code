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
«:has()» has worked in all major browsers since late 2023; on older browsers the rule is simply skipped.

### Pseudo-classes and pseudo-elements
«:hover», «:focus-visible», «:nth-child()», «:not()», «:has()» select **states**; «::before», «::after», «::first-letter» create **parts**.

### Inheritance
Text properties like «color» and «font-family» pass down to children; box properties like «border» do not. Four keywords control this for any property:

~~~css
.panel   { border: 2px solid #8b5a2b; }
.panel p { border: inherit; }      /* copy the parent's value */
.reset   { color: initial; }       /* the property's built-in default (black for color) */
.plain   { all: unset; }           /* inherit if the property normally inherits, else initial */
.native  { font: revert; }         /* go back to the browser's own style */
~~~`,
        m: ['Fighting specificity wars with !important.', 'Over-qualified selectors like div#main ul li a.', 'Styling by ID, which makes rules hard to override.'],
        s: 'The cascade picks a winner by importance, specificity and order; keep selectors short and class-based; use pseudo-classes for states.',
        q: [
          { k: 'mc', q: 'Which selector has the highest specificity?', o: ['#board', '.square.dark', 'div p span', 'a:hover'], a: 0, e: 'One ID (1,0,0) beats any number of classes.' },
          { k: 'mc', q: 'Two rules have equal specificity. Which wins?', o: ['The one that comes later', 'The first one', 'Neither', 'The shorter one'], a: 0, e: 'Source order breaks ties.' },
          { k: 'mc', q: 'What does «.board > .square» select?', o: ['.square elements that are direct children of .board', 'All .square descendants at any depth', 'The next sibling', 'The parent'], a: 0, e: '> is the child combinator.' },
          {
            k: 'out',
            q: 'What colour is the link?',
            code: R`<style>
  #nav a { color: red; }
  .menu .link.active { color: green; }
</style>
<nav id="nav" class="menu"><a class="link active" href="#">Play</a></nav>`,
            o: ['red', 'green', 'black', 'blue'],
            a: 0,
            e: '«#nav a» is (1,0,1); «.menu .link.active» is (0,3,0). One ID beats any number of classes.'
          },
          {
            k: 'bug',
            code: R`<style>
  .card p { color: #333; }
  .highlight { color: crimson; }
</style>
<div class="card"><p class="highlight">Blunder!</p></div>`,
            a: 3,
            e: '«.card p» is (0,1,1) and beats «.highlight» (0,1,0), so the text stays grey. Raise the specificity to match.',
            fix: '  .card .highlight { color: crimson; }'
          },
          { k: 'fill', q: 'Make the paragraph take its border from its parent.', code: '.panel p { border: ___; }', a: ['inherit'], e: '«inherit» copies the parent\'s computed value.' }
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

### Following the system theme and scoping values
~~~html
<style>
  :root { --bg: #fffaf0; --text: #2b1d0e; --accent: #8b5a2b; color-scheme: light dark; }
  @media (prefers-color-scheme: dark) {
    :root { --bg: #1b140e; --text: #f5ecd9; --accent: #d4a64a; }
  }
  body { background: var(--bg); color: var(--text); font-family: sans-serif; }
  .tag { background: var(--accent); color: var(--bg); padding: 2px 8px; border-radius: 4px; }
  .tag.danger { --accent: crimson; }          /* override for this element only */
</style>
<p><span class="tag">Opening</span> <span class="tag danger">Blunder</span></p>
~~~
«color-scheme: light dark» also tells the browser to draw scroll bars and form controls in the matching theme.

- Define with «--name: value;», use with «var(--name, fallback)».
- Variables **cascade and inherit**, so you can override them on any element.
- Combine with «calc()» for spacing scales.
- Follow the system theme with «@media (prefers-color-scheme: dark)».`,
        m: ['Forgetting the two dashes (--).', 'Hard-coding colours in many places instead of using tokens.', 'Theme colours with poor contrast in one of the modes.'],
        s: 'Custom properties (--name / var()) create design tokens that cascade, enabling themes and consistent spacing with calc().',
        q: [
          { k: 'fill', q: 'Use the --gold variable.', code: 'color: ___(--gold);', a: ['var'], e: 'var(--gold).' },
          { k: 'mc', q: 'Where are global variables usually declared?', o: [':root', 'body only', 'html::before', '@import'], a: 0, e: ':root is a pseudo-class that matches the <html> element, so variables set there are inherited by the whole page.' },
          { k: 'mc', q: 'What does var(--size, 16px) do if --size is undefined?', o: ['Uses 16px', 'Crashes', 'Uses 0', 'Uses inherit'], a: 0, e: 'The second argument is a fallback.' },
          {
            k: 'out',
            q: 'What colour is the «Blunder» text?',
            code: R`<style>
  :root { --c: green; }
  .warn { --c: red; }
  span { color: var(--c); }
</style>
<p class="warn">Look: <span>Blunder</span></p>`,
            o: ['red', 'green', 'black', 'var(--c)'],
            a: 0,
            e: 'The span inherits --c from its nearest ancestor that sets it, the «.warn» paragraph.'
          },
          {
            k: 'bug',
            code: R`:root {
  --gold: #d4a64a;
}
.crown {
  color: --gold;
}`,
            a: 5,
            e: 'A custom property must be read with var(). «--gold» on its own is not a valid colour, so the declaration is ignored.',
            fix: '  color: var(--gold);'
          }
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
        t: 'Colour contrast and inclusive design',
        b: R`
About one in twelve men and one in two hundred women have some form of colour-vision deficiency, and many more people read screens in sunlight or with tired eyes. Good contrast helps everyone.

### The numbers (WCAG 2)
- Normal text: at least **4.5:1** (level AA), **7:1** for AAA.
- Large text (about 24px, or 18.66px bold): at least **3:1**.
- Icons, input borders and focus indicators: at least **3:1** against their surroundings.
- Ratios run from 1:1 (same colour) to 21:1 (black on white).

DevTools shows the ratio when you click a colour swatch in the Styles pane, and Lighthouse lists low-contrast text.

### Never use colour alone
~~~html
<style>
  body { font-family: sans-serif; }
  .error { color: #b00020; border: 2px solid #b00020; padding: 8px; }
  .error::before { content: "⚠ "; }
  .ok { color: #1b5e20; }
  p a { color: #0645ad; text-decoration: underline; text-underline-offset: 2px; }
</style>
<p class="error">Error: the move e9 does not exist.</p>
<p class="ok">✓ Saved</p>
<p>Read the <a href="#">full rules</a> before the tournament.</p>
~~~
The error has a word, an icon and a border — not only red text. Links inside text keep their underline, so they do not depend on colour either.

### Dark mode and high-contrast mode
~~~css
:root { color-scheme: light dark; }        /* native controls follow the theme */

@media (prefers-color-scheme: dark) {
  body { background: #121212; color: #e8e8e8; }   /* off-black and off-white are gentler */
}

@media (forced-colors: active) {
  /* Windows high-contrast mode replaces your colours. Keep borders visible: */
  .card { border: 1px solid CanvasText; }
}

@media (prefers-contrast: more) {
  .muted { color: inherit; }               /* drop the low-contrast grey */
}
~~~
«forced-colors» and «prefers-contrast» work in all current major browsers.`,
        m: ['Showing errors or results with colour alone.', 'Removing underlines from links in body text.', 'Checking contrast in light mode only and forgetting the dark theme.'],
        s: 'Aim for 4.5:1 text contrast (3:1 for large text and UI parts), never rely on colour alone, keep link underlines, and support dark, high-contrast and forced-colour modes.',
        q: [
          { k: 'mc', q: 'Which contrast ratio does WCAG level AAA require for normal text?', o: ['7:1', '4.5:1', '3:1', '21:1'], a: 0, e: 'AA asks for 4.5:1; AAA asks for 7:1.' },
          {
            k: 'out',
            q: 'What is the contrast ratio of pure black text on a pure white background?',
            code: R`<p style="color: #000; background: #fff">Checkmate</p>`,
            o: ['21:1', '4.5:1', '100:1', '1:1'],
            a: 0,
            e: '21:1 is the highest possible ratio.'
          },
          { k: 'fill', q: 'Tell the browser your page supports both themes, so form controls match.', code: ':root { color-scheme: light ___; }', a: ['dark'], e: '«color-scheme: light dark» lets the browser theme scroll bars and controls.' },
          {
            k: 'bug',
            code: R`p a {
  color: #0645ad;
  text-decoration: none;
}`,
            a: 3,
            e: 'Links inside text that differ only by colour are hard to spot for people with colour-vision deficiency. Keep the underline (or another non-colour cue).',
            fix: '  text-decoration: underline;'
          },
          { k: 'mc', q: 'What minimum contrast should an input\'s border have against the background?', o: ['3:1', '4.5:1', '7:1', 'Any contrast'], a: 0, e: 'WCAG 2.1 asks for 3:1 for user-interface components and graphics.' }
        ],
        p: {
          task: 'Show a "Game lost" message that uses colour, an icon and text, and check its contrast in DevTools in both light and dark mode.',
          code: R`<style>
  .lost { color: #b00020; border-left: 4px solid currentColor; padding: 8px; }
  @media (prefers-color-scheme: dark) { body { background: #121212; } .lost { color: #ff8a80; } }
</style>
<p class="lost">✗ Game lost on time</p>`
        }
      },
      {
        t: 'Keyboard access and focus',
        b: R`
Many people never use a mouse: keyboard users, switch users, screen-reader users and power users. They move with **Tab** (forward), **Shift+Tab** (back), **Enter** and **Space**.

### The rules
- Links, buttons and form fields are focusable automatically. Use them.
- The Tab order follows the **HTML order**, so write the HTML in a sensible order.
- «tabindex="0"» adds a custom element to the Tab order; «tabindex="-1"» makes it focusable by script but not by Tab. **Avoid positive values** like «tabindex="3"»: they jump the queue and create chaos.
- The focus must always be **visible**.

~~~html
<style>
  body { font-family: sans-serif; }
  .skip { position: absolute; left: -9999px; }
  .skip:focus { left: 8px; top: 8px; background: gold; padding: 6px 10px; }
  a:focus-visible, button:focus-visible { outline: 3px solid #d4a64a; outline-offset: 2px; }
</style>
<a class="skip" href="#main">Skip to content</a>
<nav><a href="#">Home</a> <a href="#">Lessons</a> <a href="#">Puzzles</a></nav>
<main id="main" tabindex="-1">
  <h1>Today's puzzle</h1>
  <button type="button">Show hint</button>
</main>
~~~
Click in the preview and press Tab: the skip link appears first.

### :focus versus :focus-visible
«:focus» matches whenever an element has focus, even after a mouse click. «:focus-visible» matches when the browser thinks a visible ring is useful (usually keyboard use). Style «:focus-visible» so mouse users do not see rings on every click while keyboard users always do.

### Moving focus on purpose and dialogs
~~~html
<button type="button" onclick="document.getElementById('d').showModal()">Resign?</button>
<dialog id="d">
  <p>Are you sure you want to resign?</p>
  <form method="dialog">
    <button value="no" autofocus>Keep playing</button>
    <button value="yes">Resign</button>
  </form>
</dialog>
~~~
«<dialog>» opened with «showModal()» keeps focus inside it, closes with Escape and returns focus to the button that opened it. It works in every current browser.`,
        m: ['Writing outline: none on :focus without a replacement style.', 'Using positive tabindex values to "fix" the order instead of fixing the HTML order.', 'Clickable divs and spans that keyboards cannot reach.'],
        s: 'Use native controls, keep HTML in a logical order, use tabindex 0 or -1 only, always show focus (style :focus-visible), add a skip link and use <dialog> for modal windows.',
        q: [
          { k: 'mc', q: 'Why should you avoid tabindex="5"?', o: ['Positive values jump ahead of the natural order and confuse keyboard users', 'It is invalid HTML', 'It hides the element', 'It only works in Firefox'], a: 0, e: 'Use 0 (natural order) or -1 (script only); fix the order in the HTML instead.' },
          {
            k: 'out',
            q: 'Focus starts before these elements. Which ones does Tab visit, in order?',
            code: R`<button>A</button>
<div tabindex="0">B</div>
<span>C</span>
<a href="#">D</a>
<div tabindex="-1">E</div>`,
            o: ['A, B, D', 'A, B, C, D, E', 'A, D', 'A, D, B, E'],
            a: 0,
            e: 'The button and link are focusable, tabindex="0" adds B, the span is not focusable and tabindex="-1" is skipped by Tab.'
          },
          { k: 'fill', q: 'Show a focus ring mainly for keyboard users.', code: 'button:___ { outline: 3px solid gold; }', a: ['focus-visible'], e: '«:focus-visible» matches when a visible indicator is helpful.' },
          {
            k: 'bug',
            code: R`button {
  background: #8b5a2b;
  color: white;
}
button:focus {
  outline: none;
}`,
            a: 6,
            e: 'Removing the outline with no replacement leaves keyboard users unable to see where they are. Keep it or provide a clear alternative.',
            fix: '  outline: 3px solid gold;'
          },
          { k: 'mc', q: 'What does tabindex="-1" do?', o: ['Makes an element focusable by script, but not reachable with Tab', 'Puts it first in the Tab order', 'Hides it from screen readers', 'Disables it'], a: 0, e: 'Useful for targets such as «<main>» that a skip link or script moves focus to.' }
        ],
        p: {
          task: 'Add a skip link and a clear :focus-visible style to a page with a five-link menu. Test it using only the keyboard.',
          code: R`<style>
  .skip { position: absolute; left: -9999px; }
  .skip:focus { left: 8px; }
  a:focus-visible { outline: 3px solid gold; }
</style>
<a class="skip" href="#main">Skip to content</a>
<nav><a href="#">1</a> <a href="#">2</a> <a href="#">3</a></nav>
<main id="main" tabindex="-1">Content</main>`
        }
      },
      {
        t: 'ARIA used correctly',
        b: R`
**ARIA** (Accessible Rich Internet Applications) is a set of attributes that tell assistive technology what an element *is* (its role), what it is *called* (its name) and what *state* it is in. ARIA changes only what is announced — never how an element behaves.

### The first rule of ARIA
If a native HTML element does the job, use it. A «<button>» already has the button role, keyboard support and focus. A «<div role="button">» has the role but none of the behaviour.

### Names for things without visible text
~~~html
<style>
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  button { font-size: 1.5rem; }
</style>
<button type="button" aria-label="Flip board">
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6" stroke="currentColor" stroke-width="2" fill="none"/></svg>
</button>

<button type="button">♕ <span class="sr-only">Promote to queen</span></button>

<h2 id="clock-title">Clock</h2>
<section aria-labelledby="clock-title">5:00 — 5:00</section>
~~~
- «aria-label» gives a name directly.
- «aria-labelledby» uses the text of another element (by id) as the name.
- A **visually hidden** class (often called «.sr-only») keeps text for screen readers but hides it on screen.
- «aria-hidden="true"» hides decoration (like the SVG) from assistive technology.

### States and descriptions
~~~html
<nav aria-label="Lessons">
  <a href="#" aria-current="page">Openings</a>
  <a href="#">Endgames</a>
</nav>

<button type="button" aria-pressed="false" onclick="this.setAttribute('aria-pressed', this.getAttribute('aria-pressed') === 'true' ? 'false' : 'true')">Sound</button>

<label for="pw">Password</label>
<input id="pw" type="password" aria-describedby="pw-hint">
<p id="pw-hint">At least 12 characters.</p>
~~~
- «aria-current="page"» marks the current link in a menu.
- «aria-pressed» turns a button into a toggle.
- «aria-describedby» adds extra help that is read after the name.

### Common mistakes that cause harm
- «aria-hidden="true"» on something focusable: keyboard users land on an element that screen readers say does not exist.
- A role without the behaviour («role="button"» on a div with no keyboard handling).
- «aria-label» on a plain «<div>» or «<span>» with no role — many screen readers ignore it.`,
        m: ['Adding ARIA roles to elements that already have them (role="button" on <button>).', 'Putting aria-hidden="true" on focusable elements.', 'Using ARIA to describe behaviour you did not build (a role without keyboard support).'],
        s: 'Prefer native HTML; use ARIA to name (aria-label, aria-labelledby), describe (aria-describedby) and expose state (aria-current, aria-pressed, aria-expanded); hide decoration with aria-hidden, never focusable things.',
        q: [
          { k: 'mc', q: 'What is the first rule of ARIA?', o: ['Use a native HTML element if one does the job', 'Add a role to every element', 'Always use aria-label instead of visible text', 'ARIA makes elements keyboard accessible'], a: 0, e: 'Native elements come with roles, states and keyboard behaviour built in.' },
          {
            k: 'out',
            q: 'What name does a screen reader announce for this button?',
            code: R`<button aria-label="Flip board">
  <svg aria-hidden="true" width="20" height="20"></svg>
</button>`,
            o: ['Flip board', 'svg', 'button', 'Nothing'],
            a: 0,
            e: 'The aria-label becomes the accessible name; the hidden SVG adds nothing.'
          },
          { k: 'fill', q: 'Mark the link to the page the user is on.', code: '<a href="/openings" aria-___="page">Openings</a>', a: ['current'], e: '«aria-current="page"» tells screen readers this is the current page.' },
          {
            k: 'bug',
            code: R`<div class="toolbar">
  <button type="button">Undo</button>
  <button type="button" aria-hidden="true">Resign</button>
</div>`,
            a: 3,
            e: 'The Resign button can still be focused with Tab, but aria-hidden hides it from screen readers, so users land on a "silent" control. Remove aria-hidden.',
            fix: '  <button type="button">Resign</button>'
          },
          { k: 'mc', q: 'What does aria-describedby add?', o: ['Extra description text, read after the element\'s name', 'A tooltip on hover', 'A new role', 'Keyboard support'], a: 0, e: 'It points to the id of an element whose text describes the control.' },
          { k: 'mc', q: 'A div has role="button". What else must you add yourself?', o: ['tabindex="0" and Enter/Space key handling', 'Nothing', 'An aria-pressed attribute', 'A <label>'], a: 0, e: 'ARIA changes only what is announced. Better still: use a real <button>.' }
        ],
        p: {
          task: 'Make three icon-only buttons (Undo, Flip, Resign) with accessible names, and mark the current page in a menu with aria-current.',
          code: R`<button type="button" aria-label="Undo">↶</button>
<button type="button" aria-label="Flip board">⇅</button>
<nav aria-label="Main"><a href="#" aria-current="page">Play</a> <a href="#">Learn</a></nav>`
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

### Reading the shorthands
~~~css
/* transition: property  duration  timing-function  delay */
.btn   { transition: background-color 200ms ease-out 0s; }

/* animation: name  duration  timing-function  delay  iteration-count  direction  fill-mode */
.toast { animation: slide-in 400ms ease-out 0s 1 normal both; }

@keyframes slide-in {
  from { transform: translateY(100%); opacity: 0; }
  to   { transform: translateY(0);    opacity: 1; }
}
~~~
«fill-mode: both» keeps the first frame before the animation starts and the last frame after it ends.

- **Transitions** animate between two states (like hover).
- **Keyframe animations** run through several steps on their own.
- Animate «transform» and «opacity» — they are cheap for the browser. Animating «width», «top» or «margin» causes layout work and jank.
- Always respect **prefers-reduced-motion**: some people get dizzy or sick from motion.`,
        m: ['Animating layout properties (width, top) instead of transform.', 'Ignoring prefers-reduced-motion.', 'Endless distracting animations near text.'],
        s: 'Use transitions for state changes and @keyframes for sequences; animate transform/opacity; switch off motion for users who ask.',
        q: [
          { k: 'mc', q: 'Which properties are cheapest to animate?', o: ['transform and opacity', 'width and height', 'margin and padding', 'top and left'], a: 0, e: 'They avoid layout recalculation.' },
          { k: 'mc', q: 'A transition needs…', o: ['A property change, like on :hover', 'A @keyframes rule', 'JavaScript', 'An SVG'], a: 0, e: 'Transitions animate between states.' },
          { k: 'fill', q: 'Define an animation named slide.', code: '@___ slide { from { opacity: 0; } to { opacity: 1; } }', a: ['keyframes'], e: '@keyframes.' },
          {
            k: 'out',
            q: 'How long does this animation run in total, from start to finish?',
            code: R`<style>
  @keyframes pulse { from { opacity: 1; } to { opacity: 0.5; } }
  .check { animation: pulse 500ms ease-in-out 3; }
</style>
<p class="check">Check!</p>`,
            o: ['1.5 seconds', '500 milliseconds', '3 seconds', 'Forever'],
            a: 0,
            e: 'Each run lasts 500ms and the iteration count is 3: 3 × 0.5s = 1.5s.'
          },
          {
            k: 'bug',
            code: R`@keyframes spin {
  to { transform: rotate(360deg); }
}
.loader {
  animation: rotate 1s linear infinite;
}`,
            a: 5,
            e: 'The animation name must match a @keyframes rule. There is no «rotate» keyframes rule (rotate is a transform function), so nothing moves.',
            fix: '  animation: spin 1s linear infinite;'
          }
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
      },
      {
        t: 'Form validation with HTML and CSS',
        b: R`
Browsers can check a lot before a form is sent — no JavaScript needed.

### Constraints
- «required» — must not be empty.
- «type="email"», «type="url"», «type="number"» — must look right.
- «min», «max», «step» — limits for numbers and dates.
- «minlength», «maxlength» — limits for text length.
- «pattern» — a regular expression the **whole** value must match (no slashes around it).

~~~html
<style>
  form { display: grid; gap: 8px; max-width: 300px; font-family: sans-serif; }
  input:user-invalid { border: 2px solid #b00020; }
  input:user-invalid + .hint { color: #b00020; }
  input:valid { border-color: #1b5e20; }
</style>
<form>
  <label for="sq">Square (like e4)</label>
  <input id="sq" name="square" required pattern="[a-h][1-8]" aria-describedby="sq-hint">
  <small class="hint" id="sq-hint">A letter a–h then a number 1–8.</small>

  <label for="mail">E-mail</label>
  <input id="mail" name="email" type="email" required autocomplete="email">

  <label for="age">Age</label>
  <input id="age" name="age" type="number" min="5" max="120" inputmode="numeric">

  <button>Register</button>
</form>
~~~

### :invalid versus :user-invalid
«:invalid» matches straight away, so an empty required field is red before the user has typed anything. «:user-invalid» waits until the user has interacted with the field or tried to submit. It has worked in all major browsers since late 2023; in older ones the rule is just skipped, so it is safe to use.

### Turning validation off and customising messages
~~~html
<form novalidate>   <!-- skip the browser's checks (e.g. when JavaScript validates instead) -->
  <input name="nick" required>
  <button formnovalidate>Save draft</button>   <!-- this button alone skips the checks -->
</form>
~~~
With JavaScript, «input.setCustomValidity("Message")» sets your own error text and «form.reportValidity()» shows the messages.

### Remember
- Connect hints and errors to the field with «aria-describedby» so screen readers read them.
- «autocomplete» values («email», «name», «current-password») let browsers fill fields in for people.
- Browser validation is for the user's convenience. **The server must check everything again.**`,
        m: ['Wrapping a pattern in slashes like a JavaScript regex, so nothing ever matches.', 'Styling :invalid, which shows errors before the user has typed.', 'Relying on browser validation instead of checking on the server.'],
        s: 'Use required, type, min/max, minlength and pattern for built-in checks; style :user-invalid; link hints with aria-describedby; use novalidate when you validate yourself; always re-check on the server.',
        q: [
          { k: 'mc', q: 'Why is :user-invalid often better than :invalid for error styles?', o: ['It waits until the user has interacted, so fields are not red on page load', 'It works without a form', 'It validates on the server', 'It is the only one that works with pattern'], a: 0, e: ':invalid matches immediately, even on untouched required fields.' },
          {
            k: 'out',
            q: 'The user types «e44». Is the field valid?',
            code: R`<input name="square" pattern="[a-h][1-8]">`,
            o: ['No: the pattern must match the whole value', 'Yes: it starts with e4', 'Yes: patterns are ignored without required', 'No: patterns only accept numbers'],
            a: 0,
            e: 'The browser treats the pattern as anchored at both ends, so «e44» (three characters) fails.'
          },
          { k: 'fill', q: 'Do not allow numbers below 0.', code: '<input type="number" ___="0" max="10">', a: ['min'], e: '«min» sets the lowest accepted value.' },
          {
            k: 'bug',
            code: R`<form>
  <label for="sq">Square</label>
  <input id="sq" name="sq" required pattern="/^[a-h][1-8]$/">
  <button>Go</button>
</form>`,
            a: 3,
            e: 'The pattern attribute is not a JavaScript regex literal. The slashes are treated as literal characters, so a value like «e4» never matches.',
            fix: '  <input id="sq" name="sq" required pattern="[a-h][1-8]">'
          },
          { k: 'mc', q: 'Which attribute on a <form> turns off the browser\'s built-in validation?', o: ['novalidate', 'nocheck', 'validate="false"', 'autocomplete="off"'], a: 0, e: '«novalidate» skips the checks; «formnovalidate» does the same for one submit button.' }
        ],
        p: {
          task: 'Build a sign-up form for a chess tournament with a required name (at least 2 characters), an e-mail, a rating between 100 and 3000 and red :user-invalid styles.',
          code: R`<style>
  input:user-invalid { border: 2px solid #b00020; }
</style>
<form>
  <label>Name <input name="name" required minlength="2"></label>
  <button>Enter</button>
</form>`
        }
      },
      {
        t: 'Responsive images: srcset, picture and object-fit',
        b: R`
Images are often the heaviest part of a page. Sending a 2000px photo to a 360px phone wastes data and time.

### Let the browser choose a size
~~~html
<img
  src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/ChessSet.jpg/640px-ChessSet.jpg"
  srcset="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/ChessSet.jpg/320px-ChessSet.jpg 320w,
          https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/ChessSet.jpg/640px-ChessSet.jpg 640w,
          https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/ChessSet.jpg/1280px-ChessSet.jpg 1280w"
  sizes="(max-width: 700px) 100vw, 640px"
  width="640" height="427"
  alt="A wooden chess set in the starting position"
  style="max-width: 100%; height: auto;">
~~~
- «srcset» lists the files and their real widths («320w»).
- «sizes» tells the browser how wide the image will be *shown*: full width on screens up to 700px, otherwise 640px.
- The browser then picks the smallest file that looks sharp, taking the screen's pixel density into account.
- For a fixed-size image (like a 64px avatar), use density descriptors instead: «srcset="avatar.png 1x, avatar@2x.png 2x"».

### picture: modern formats and art direction
~~~html
<picture>
  <source type="image/avif" srcset="board.avif">
  <source type="image/webp" srcset="board.webp">
  <source media="(max-width: 500px)" srcset="board-cropped.jpg">
  <img src="board.jpg" alt="Final position after 41 moves" width="600" height="600">
</picture>
~~~
The browser uses the **first** «<source>» it can handle; the «<img>» comes last and is the fallback (and carries the alt text).

### Fitting images into boxes
~~~html
<style>
  .thumbs { display: flex; gap: 8px; }
  .thumbs img { width: 120px; height: 120px; border: 2px solid #8b5a2b; }
  .cover   { object-fit: cover; }     /* fills the box, crops the edges */
  .contain { object-fit: contain; }   /* fits inside, may leave space */
</style>
<div class="thumbs">
  <img class="cover"   src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/ChessSet.jpg/320px-ChessSet.jpg" alt="Chess set, cropped to a square">
  <img class="contain" src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/ChessSet.jpg/320px-ChessSet.jpg" alt="Chess set, whole picture">
  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/ChessSet.jpg/320px-ChessSet.jpg" alt="Chess set, squashed">
</div>
~~~
Without «object-fit», the third image is squashed to fit the square.

### Loading hints
- «loading="lazy"» waits until the image is near the screen. Do **not** lazy-load the main image at the top of the page.
- «fetchpriority="high"» asks the browser to fetch the most important image early; it is newer (all major browsers since late 2024), and older ones simply ignore it.`,
        m: ['Using w descriptors in srcset without a sizes attribute, so the browser assumes the image is full viewport width.', 'Putting <source> elements after the <img> in <picture>, where they are ignored.', 'Lazy-loading the hero image at the top of the page, which delays it.'],
        s: 'srcset + sizes let the browser pick the right file; <picture> offers modern formats and art direction with <img> as the fallback; object-fit controls how images fill boxes; lazy-load only below the fold.',
        q: [
          { k: 'mc', q: 'What does the sizes attribute tell the browser?', o: ['How wide the image will be displayed at different viewport sizes', 'The file sizes in kilobytes', 'The image\'s real pixel dimensions', 'How many images to download'], a: 0, e: 'With «sizes» and the widths in «srcset», the browser can choose the best file before layout.' },
          {
            k: 'out',
            q: 'The image file is 100×100 pixels. How wide is the picture drawn inside the 200×100 box?',
            code: R`<style>
  img { width: 200px; height: 100px; object-fit: contain; }
</style>
<img src="king-100x100.png" alt="King">`,
            o: ['100px', '200px', '50px', '150px'],
            a: 0,
            e: '«contain» scales the image to fit inside the box without cropping or stretching. The height limit is 100px, so the square image is 100px wide.'
          },
          { k: 'fill', q: 'Fill the square thumbnail completely, cropping if needed.', code: '.thumb { width: 120px; height: 120px; object-fit: ___; }', a: ['cover'], e: '«cover» fills the box and crops what does not fit.' },
          {
            k: 'bug',
            code: R`<picture>
  <img src="board.jpg" alt="Final position" width="600" height="600">
  <source type="image/avif" srcset="board.avif">
</picture>`,
            a: 3,
            e: 'The browser reads <source> elements before the <img>. A source placed after the <img> is ignored, so the AVIF file is never used. It must come first.',
            fix: '  <source type="image/avif" srcset="board.avif"><img src="board.jpg" alt="Final position" width="600" height="600">'
          },
          { k: 'mc', q: 'Which image should NOT get loading="lazy"?', o: ['The large hero image at the top of the page', 'Images in the footer', 'A gallery far down the page', 'Comment avatars'], a: 0, e: 'Lazy-loading the first visible image delays the page\'s largest paint.' }
        ],
        p: {
          task: 'Make a gallery of three square thumbnails using object-fit: cover, with width, height and alt on every image.',
          code: R`<style>
  .gallery { display: grid; grid-template-columns: repeat(3, 120px); gap: 8px; }
  .gallery img { width: 120px; height: 120px; object-fit: cover; }
</style>
<div class="gallery">
  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/ChessSet.jpg/320px-ChessSet.jpg" alt="Chess set" width="120" height="120">
</div>`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'What is the specificity of «.nav a:hover»?', o: ['(0,2,1)', '(0,1,1)', '(1,0,1)', '(0,3,0)'], a: 0, e: 'One class + one pseudo-class = 2, one element = 1.' },
      { k: 'mc', q: 'Do custom properties inherit?', o: ['Yes', 'No', 'Only colours', 'Only in :root'], a: 0, e: 'They cascade like other inherited properties.' },
      {
        k: 'out',
        q: 'What colour is the text?',
        code: R`<style>
  p.note { color: blue; }
  .box .note { color: orange; }
</style>
<div class="box"><p class="note">Zugzwang</p></div>`,
        o: ['orange', 'blue', 'black', 'a mix of both'],
        a: 0,
        e: '«p.note» is (0,1,1); «.box .note» is (0,2,0), which is higher.'
      },
      {
        k: 'bug',
        code: R`:root {
  --space: 16px;
}
.card {
  padding: var(-space);
}`,
        a: 5,
        e: 'Custom property names start with two dashes. «-space» is not a valid custom property name, so the padding declaration is invalid.',
        fix: '  padding: var(--space);'
      },
      { k: 'fill', q: 'Give the variable a fallback of 8px if it is not defined.', code: 'margin: var(--gap___ 8px);', a: [','], e: 'The fallback comes after a comma: «var(--gap, 8px)».' },
      { k: 'mc', q: 'Which is the best way to show that a form field has an error?', o: ['Red border plus an error message in text, linked with aria-describedby', 'Red border only', 'A red background only', 'A tooltip that appears on hover'], a: 0, e: 'Never rely on colour alone, and make sure screen readers hear the message.' },
      { k: 'mc', q: 'Where does the Tab key go next by default?', o: ['To the next focusable element in HTML source order', 'To the element nearest on screen', 'To the largest button', 'Back to the address bar every time'], a: 0, e: 'The DOM order decides, which is why source order matters.' },
      {
        k: 'bug',
        code: R`<nav>
  <a href="/">Home</a>
  <span class="link" onclick="go('/puzzles')">Puzzles</span>
  <a href="/learn">Learn</a>
</nav>`,
        a: 3,
        e: 'A span with onclick is not focusable and not announced as a link, so keyboard and screen-reader users cannot use it. Use a real link.',
        fix: '  <a href="/puzzles">Puzzles</a>'
      },
      {
        k: 'out',
        q: 'What is the accessible name of this section?',
        code: R`<h2 id="t">Live games</h2>
<section aria-labelledby="t">...</section>`,
        o: ['Live games', 't', 'section', 'It has no name'],
        a: 0,
        e: '«aria-labelledby» uses the text content of the element with that id.'
      },
      { k: 'mc', q: 'Which media query should switch off a decorative spinning animation?', o: ['@media (prefers-reduced-motion: reduce)', '@media (prefers-color-scheme: dark)', '@media (hover: none)', '@media print'], a: 0, e: 'Some people experience nausea or dizziness from motion.' },
      { k: 'fill', q: 'Only accept text of at most 20 characters.', code: '<input name="nick" ___="20">', a: ['maxlength'], e: '«maxlength» limits how many characters can be typed.' },
      {
        k: 'out',
        q: 'A browser supports WebP but not AVIF. Which file does it load?',
        code: R`<picture>
  <source type="image/avif" srcset="a.avif">
  <source type="image/webp" srcset="a.webp">
  <img src="a.jpg" alt="Board">
</picture>`,
        o: ['a.webp', 'a.avif', 'a.jpg', 'All three'],
        a: 0,
        e: 'It skips the AVIF source it cannot use and takes the first one it supports.'
      },
      { k: 'mc', q: 'Which pair of properties is safest to animate smoothly?', o: ['transform and opacity', 'height and width', 'top and left', 'margin and border-width'], a: 0, e: 'They can usually be handled by the compositor without layout.' }
    ]
  });
})();
