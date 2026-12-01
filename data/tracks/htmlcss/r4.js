/* HTML & CSS — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('htmlcss', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Performance on the web',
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

### Helping the most important content arrive first
~~~html
<head>
  <!-- Fetch the font the first screen needs as early as possible -->
  <link rel="preload" href="/fonts/club-serif.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/site.css">
</head>
<body>
  <!-- The hero image is the LCP element: never lazy, ask for it early -->
  <img src="hero.avif" alt="Players at the club championship" width="1200" height="600" fetchpriority="high">
</body>
~~~
CSS in the head is **render-blocking**: the browser waits for it before painting, which is why stylesheets should be small and few.

- Modern formats: WebP/AVIF images, WOFF2 fonts with «font-display: swap».
- Minify and compress (gzip/Brotli) CSS and JS.
- Lazy-load below-the-fold images and heavy features (this site loads Python only when you press Run!).
- Measure with **Lighthouse** and **PageSpeed Insights**. Lighthouse runs a lab test on your machine; PageSpeed Insights also shows field data from real Chrome users when a site has enough visitors.`,
        m: ['Huge uncompressed images.', 'Images without width/height causing layout shift.', 'Render-blocking scripts in the head without defer.'],
        s: 'Optimise for LCP, INP and CLS: sized and lazy images, srcset, defer scripts, modern formats, compression and lazy-loading; measure with Lighthouse.',
        q: [
          { k: 'mc', q: 'Which metric measures layout jumping?', o: ['CLS', 'LCP', 'INP', 'TTFB'], a: 0, e: 'Cumulative Layout Shift.' },
          { k: 'mc', q: 'What does the defer attribute do on a script?', o: ['Downloads in parallel and runs after HTML parsing', 'Never runs the script', 'Runs it first', 'Makes it async and unordered'], a: 0, e: 'Deferred scripts keep order and do not block parsing.' },
          { k: 'fill', q: 'Load an image only when it nears the viewport.', code: '<img src="a.webp" alt="..." loading="___">', a: ['lazy'], e: 'loading="lazy".' },
          {
            k: 'bug',
            code: R`<body>
  <header>Chess Club</header>
  <img src="hero.avif" alt="Club championship" width="1200" height="600" loading="lazy">
  <main>...</main>
</body>`,
            a: 3,
            e: 'The hero image at the top is the largest content on the first screen. Lazy-loading it delays it and worsens LCP. Load it eagerly (and optionally with high priority).',
            fix: '  <img src="hero.avif" alt="Club championship" width="1200" height="600" fetchpriority="high">'
          },
          { k: 'mc', q: 'What does PageSpeed Insights add that a local Lighthouse run does not?', o: ['Field data from real users\' visits (when available)', 'A code editor', 'Free hosting', 'Automatic fixes'], a: 0, e: 'Lighthouse is a lab test; field data shows what real visitors experience.' }
        ],
        p: { task: 'Run Lighthouse (Chrome DevTools → Lighthouse) on any website and list its three biggest suggestions.' }
      },
      {
        t: 'Rendering: reflow, repaint and compositing',
        b: R`
To understand performance, follow what the browser does to turn code into pixels — the **rendering pipeline**:

1. **Parse** HTML into the DOM and CSS into the CSSOM.
2. **Style**: work out which rules apply to each element.
3. **Layout** (also called **reflow**): calculate the size and position of every box.
4. **Paint**: fill in pixels — text, colours, borders, shadows.
5. **Composite**: stack the painted layers on screen, often on the GPU.

Changing a property re-runs the pipeline **from the step it affects**:
- «width», «height», «margin», «top», «font-size» → layout, paint and composite (most expensive).
- «color», «background-color», «box-shadow» → paint and composite.
- «transform» and «opacity» → usually composite only (cheapest).

~~~html
<style>
  .track { position: relative; height: 50px; background: #f0d9b5; margin-bottom: 8px; font-size: 2rem; }
  .slow { position: absolute; animation: by-left 2s infinite alternate; }
  .fast { animation: by-transform 2s infinite alternate; display: inline-block; }
  @keyframes by-left      { from { left: 0; }                  to { left: 200px; } }
  @keyframes by-transform { from { transform: translateX(0); } to { transform: translateX(200px); } }
</style>
<div class="track"><span class="slow">♘</span></div>   <!-- layout every frame -->
<div class="track"><span class="fast">♘</span></div>   <!-- composite only -->
~~~
Both look the same here, but on a busy page the first one can stutter. In Chrome DevTools, open **More tools → Rendering** and tick **Paint flashing** to see which areas repaint.

### Layout thrashing
Reading a layout value (like «offsetHeight») right after changing a style forces the browser to do layout *immediately*. Doing that in a loop is slow:

~~~html
<div class="sq">a</div><div class="sq">b</div><div class="sq">c</div>
<p id="out"></p>
<script>
  const squares = [...document.querySelectorAll('.sq')];
  // Slow pattern: write, read, write, read... forces layout each time
  // squares.forEach(s => { s.style.width = '50px'; console.log(s.offsetWidth); });

  // Better: read everything first, then write everything
  const widths = squares.map(s => s.offsetWidth);
  squares.forEach((s, i) => { s.style.width = (widths[i] / 2) + 'px'; });
  document.getElementById('out').textContent = 'Batched reads then writes.';
</script>
~~~

### Tools in CSS
~~~css
.piece-being-dragged { will-change: transform; }  /* hint: promote to its own layer — use sparingly */
.widget { contain: layout paint; }                /* changes inside cannot affect outside layout */
~~~
«will-change» costs memory, so add it only to elements that are about to animate. Measure first with the **Performance** panel.`,
        m: ['Animating left, top, width or height instead of transform.', 'Adding will-change to everything "just in case", which wastes memory.', 'Interleaving style writes and layout reads in JavaScript loops.'],
        s: 'The pipeline is style → layout → paint → composite; layout changes are the most expensive, transform and opacity the cheapest. Batch DOM reads and writes, use will-change sparingly, and measure with the Performance panel.',
        q: [
          { k: 'mc', q: 'In which order does the browser run these steps?', o: ['Style → Layout → Paint → Composite', 'Paint → Layout → Style → Composite', 'Layout → Style → Composite → Paint', 'Composite → Paint → Layout → Style'], a: 0, e: 'Each step needs the result of the one before.' },
          {
            k: 'out',
            q: 'How far does the space reserved for «♘» in the normal flow move?',
            code: R`<style>
  .n { display: inline-block; transform: translateX(100px); }
</style>
<p><span class="n">♘</span> follows.</p>`,
            o: ['0px — only the drawn image moves', '100px', '200px', 'It is removed from the flow'],
            a: 0,
            e: 'Transforms do not affect layout. The neighbouring text stays where it was; the knight is just drawn 100px to the right.'
          },
          { k: 'fill', q: 'Hint that an element is about to be moved with transforms.', code: '.dragging { will-change: ___; }', a: ['transform'], e: 'The browser may move it to its own layer in advance.' },
          {
            k: 'bug',
            code: R`@keyframes slide {
  to { left: 200px; }
}
.piece {
  animation: slide 1s ease-out forwards;
}`,
            a: 2,
            e: 'The piece is not positioned, so «left» has no effect and nothing moves. Animating «transform» works without positioning and avoids layout work too.',
            fix: '  to { transform: translateX(200px); }'
          },
          { k: 'mc', q: 'Which change usually triggers layout (reflow)?', o: ['Changing an element\'s width', 'Changing its opacity', 'Changing its transform', 'Changing nothing'], a: 0, e: 'Width changes can move every box after it, so layout must run again.' }
        ],
        p: {
          task: 'Turn on Paint flashing in DevTools (Rendering tab) and compare the two knights in this lesson\'s first example.',
          code: R`<style>
  .k { display: inline-block; font-size: 3rem; animation: hop 1s infinite alternate; }
  @keyframes hop { to { transform: translateY(-20px); } }
</style>
<span class="k">♞</span>`
        }
      },
      {
        t: 'Web fonts done well',
        b: R`
Custom fonts give a site character, but each one is a file the visitor must download.

### Loading your own font with @font-face
~~~css
@font-face {
  font-family: "Club Serif";
  src: url("/fonts/club-serif.woff2") format("woff2");
  font-weight: 400 700;          /* a variable font covering a range of weights */
  font-style: normal;
  font-display: swap;            /* show fallback text at once, swap when ready */
}

body { font-family: "Club Serif", Georgia, serif; }
~~~
- **WOFF2** is the format to use: compressed and supported everywhere.
- A **variable font** holds many weights (and sometimes widths) in one file.
- «font-display» decides what happens while the font downloads:
  - «swap» — show the fallback straight away, swap later (text is never invisible).
  - «optional» — use the font only if it arrives almost instantly; otherwise keep the fallback for this visit. No layout jump.
  - «block» — hide the text for a short time (up to about 3 seconds) while waiting.

### Using a hosted font
~~~html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700&display=swap">
<style>
  h1 { font-family: "Merriweather", Georgia, serif; font-weight: 700; }
  p  { font-family: system-ui, sans-serif; }
</style>
<h1>Grandmaster Openings</h1>
<p>Only the headings use a web font; body text uses the system font.</p>
~~~
Hosting fonts yourself avoids an extra connection to another server and keeps visitors' IP addresses away from third parties, which some privacy laws care about.

### Keeping fonts light
- Use as few families and weights as you can (each weight may be a separate file).
- **Subset** fonts to the characters you need. «unicode-range» in «@font-face» tells the browser to download a file only when the page uses those characters.
- Preload only the one or two fonts used on the first screen.
- The **system font stack** («system-ui, sans-serif») costs nothing at all.`,
        m: ['Loading five weights of three families "just in case".', 'Mismatching the family name between @font-face and font-family.', 'Using font-display: block for body text, which hides text on slow connections.'],
        s: 'Use WOFF2 (often variable) fonts via @font-face with font-display: swap or optional, subset them, preload only first-screen fonts, keep families few, and consider the free system font stack.',
        q: [
          { k: 'mc', q: 'Which font format should you serve today?', o: ['WOFF2', 'TTF only', 'EOT', 'SVG fonts'], a: 0, e: 'WOFF2 is compressed and supported by every current browser.' },
          { k: 'mc', q: 'What does font-display: swap do?', o: ['Shows fallback text immediately and switches when the font loads', 'Hides text until the font loads', 'Never loads the font', 'Swaps bold and italic'], a: 0, e: 'Text is readable at once; there may be a small visual change when the font arrives.' },
          { k: 'fill', q: 'Keep text visible while the font downloads.', code: '@font-face { font-family: "Club"; src: url(club.woff2) format("woff2"); font-display: ___; }', a: ['swap', 'optional', 'fallback'], e: '«swap», «fallback» and «optional» all show fallback text instead of invisible text.' },
          {
            k: 'bug',
            code: R`@font-face {
  font-family: "Club Serif";
  src: url("/fonts/club-serif.woff2") format("woff2");
  font-display: swap;
}
h1 { font-family: "ClubSerif", Georgia, serif; }`,
            a: 6,
            e: 'The name must match the @font-face family exactly. «ClubSerif» (no space) is a different, unknown font, so the heading falls back to Georgia.',
            fix: 'h1 { font-family: "Club Serif", Georgia, serif; }'
          },
          { k: 'mc', q: 'What does unicode-range in @font-face do?', o: ['Downloads that font file only if the page uses characters in the range', 'Limits how many characters can be typed', 'Changes the text encoding', 'Translates the text'], a: 0, e: 'It is how large fonts are split into subsets, for example Latin and Cyrillic.' }
        ],
        p: {
          task: 'Pick one Google Font for headings, load only the 700 weight with display=swap, and keep body text on the system font stack.',
          code: R`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Merriweather:wght@700&display=swap">
<style>
  h1 { font-family: "Merriweather", Georgia, serif; }
  body { font-family: system-ui, sans-serif; }
</style>
<h1>My Chess Blog</h1>
<p>Body text in the system font.</p>`
        }
      },
      {
        t: 'Modern CSS architecture',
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
Layer order beats specificity: a simple selector in a later layer wins over a very specific one in an earlier layer. Styles **not in any layer** beat all layered styles. Cascade layers have worked in all major browsers since 2022.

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
Container size queries have worked in all major browsers since 2023.

### Other approaches
- **Utility-first** (Tailwind CSS): small classes like «flex gap-4».
- **CSS Modules** / scoped styles in frameworks.
- Native **CSS nesting**: «.card { & h2 { margin: 0; } }».
- Logical properties («margin-inline», «padding-block») support right-to-left languages.`,
        m: ['Global styles leaking into unrelated components.', 'Deep nesting producing very specific selectors.', 'Mixing many naming conventions.'],
        s: 'Organise CSS with naming conventions (BEM), cascade layers, container queries, nesting, logical properties and design tokens.',
        q: [
          { k: 'mc', q: 'Container queries respond to…', o: ['The size of an ancestor container', 'The screen size only', 'The user\'s location', 'The time of day'], a: 0, e: 'Components become portable.' },
          { k: 'mc', q: 'In BEM, «.card__title» is…', o: ['An element of the card block', 'A modifier', 'A layer', 'An ID'], a: 0, e: 'Double underscore = element.' },
          { k: 'mc', q: 'With @layer reset, base, utilities; which layer wins conflicts?', o: ['utilities (declared last)', 'reset', 'base', 'Whichever has more rules'], a: 0, e: 'Later layers take precedence.' },
          {
            k: 'out',
            q: 'What colour is the paragraph?',
            code: R`<style>
  @layer base, components;
  @layer components { p { color: green; } }
  @layer base { #intro { color: red; } }
</style>
<p id="intro">Welcome</p>`,
            o: ['green', 'red', 'black', 'It depends on source order'],
            a: 0,
            e: 'Layer order is checked before specificity. «components» is declared after «base», so its plain «p» rule wins over the ID.'
          },
          {
            k: 'bug',
            code: R`@layer components, utilities;
@layer utilities { .mt-0 { margin-top: 0; } }
.card h2 { margin-top: 2rem; }`,
            a: 3,
            e: 'Unlayered styles beat every layer, so the utility «.mt-0» can never override this rule. Put component styles in their layer.',
            fix: '@layer components { .card h2 { margin-top: 2rem; } }'
          },
          { k: 'fill', q: 'Make this element a container for width-based container queries.', code: '.widget { container-type: ___; }', a: ['inline-size'], e: '«inline-size» measures the width (in horizontal writing).' }
        ],
        p: { task: 'Write BEM classes for a "player-card" with a name element and a "champion" modifier.' }
      },
      {
        t: 'Design systems and design tokens',
        b: R`
A **design system** is a shared set of decisions and building blocks — colours, spacing, type, components and the rules for using them — so that every page looks and behaves consistently. Well-known public examples include Google's Material Design and the UK government's GOV.UK Design System.

### Tokens in layers
**Design tokens** are named values. They are usually organised in three levels:

~~~css
:root {
  /* 1. Primitive tokens: the raw palette and scales */
  --brown-700: #5a3a1e;
  --brown-500: #8b5a2b;
  --gold-400:  #d4a64a;
  --ivory-50:  #fffaf0;
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px;  --space-4: 16px;  --space-6: 24px;
  --radius-2: 8px;
  --font-size-0: 1rem; --font-size-1: 1.25rem; --font-size-2: 1.563rem;  /* 1.25 type scale */

  /* 2. Semantic tokens: what a value is FOR */
  --color-surface: var(--ivory-50);
  --color-text: var(--brown-700);
  --color-action: var(--brown-500);
  --color-focus: var(--gold-400);

  /* 3. Component tokens: one component's choices */
  --button-bg: var(--color-action);
  --button-padding: var(--space-2) var(--space-4);
}
~~~
To build a dark theme you change the **semantic** layer only; components never know.

### A component built from tokens
~~~html
<style>
  :root { --color-action: #8b5a2b; --color-action-text: #fff; --color-danger: #b00020; --space-2: 8px; --space-4: 16px; --radius-2: 8px; --color-focus: #d4a64a; }
  .btn {
    background: var(--color-action); color: var(--color-action-text);
    padding: var(--space-2) var(--space-4); border: 0; border-radius: var(--radius-2);
    font: inherit; cursor: pointer;
  }
  .btn:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 2px; }
  .btn--danger { --color-action: var(--color-danger); }
  .btn--ghost  { background: transparent; color: var(--color-action); box-shadow: inset 0 0 0 2px currentColor; }
</style>
<button class="btn" type="button">Play</button>
<button class="btn btn--danger" type="button">Resign</button>
<button class="btn btn--ghost" type="button">Analyse</button>
~~~

### Beyond CSS
- Components are documented with examples and do/don't rules, often in **Storybook**, a tool for building and showing components in isolation.
- Tokens are often stored in JSON and turned into CSS, iOS and Android code by tools such as **Style Dictionary**.
- Accessibility (contrast, focus, sizes) is checked once in the system, then every product benefits.`,
        m: ['Using primitive tokens like --brown-500 directly in components, which makes theming hard.', 'Inventing one-off values ("margin: 13px") instead of using the spacing scale.', 'A design system with no documentation, so nobody knows which component to use.'],
        s: 'A design system shares tokens and components. Layer tokens as primitive → semantic → component, build components only from tokens, document them (e.g. in Storybook) and theme by changing the semantic layer.',
        q: [
          { k: 'mc', q: 'Why use a semantic token like --color-action instead of --brown-500 in a button?', o: ['You can retheme by changing what the semantic token points to, without touching components', 'It loads faster', 'Browsers require it', 'It avoids the need for colours'], a: 0, e: 'Semantic names describe purpose, so a theme swaps their values in one place.' },
          {
            k: 'out',
            q: 'What is the computed padding of the card?',
            code: R`<style>
  :root { --space: 4px; }
  .card { padding: calc(var(--space) * 3); }
</style>
<div class="card">Puzzle</div>`,
            o: ['12px', '4px', '43px', '7px'],
            a: 0,
            e: 'calc() multiplies the token: 4px × 3 = 12px.'
          },
          { k: 'fill', q: 'Use the spacing token for the gap.', code: '.stack { display: grid; gap: ___(--space-4); }', a: ['var'], e: 'Tokens are read with var().' },
          {
            k: 'bug',
            code: R`:root {
  --colour-action: #8b5a2b;
}
.btn {
  background: var(--color-action);
  color: white;
}`,
            a: 5,
            e: 'The token is defined as «--colour-action» but read as «--color-action». An undefined variable with no fallback makes the declaration invalid at computed time, so the button has no background.',
            fix: '  background: var(--colour-action);'
          },
          { k: 'mc', q: 'What is Storybook used for in a design system?', o: ['Building and documenting UI components in isolation', 'Hosting the website', 'Compressing images', 'Writing server code'], a: 0, e: 'It shows each component and its variants on its own page.' }
        ],
        p: {
          task: 'Define primitive and semantic colour tokens for a light theme, then add a dark theme by changing only the semantic tokens.',
          code: R`<style>
  :root { --ivory: #fffaf0; --ebony: #1b140e; --color-bg: var(--ivory); --color-text: var(--ebony); }
  [data-theme="dark"] { --color-bg: var(--ebony); --color-text: var(--ivory); }
  body { background: var(--color-bg); color: var(--color-text); }
</style>
<p>Themed with tokens.</p>`
        }
      },
      {
        t: 'Modern selectors: :is(), :where() and :has()',
        b: R`
### :is() and :where() — shorter lists
Both take a list of selectors and match any of them:

~~~css
/* Instead of: article h1, article h2, article h3 { ... } */
article :is(h1, h2, h3) { line-height: 1.2; }

/* A reset with zero specificity: easy to override later */
:where(ul, ol)[class] { list-style: none; padding: 0; margin: 0; }
~~~
The difference is **specificity**:
- «:is()» takes the specificity of its **most specific** argument.
- «:where()» always has **zero** specificity.

Both are also *forgiving*: an invalid selector in the list is skipped instead of breaking the whole rule. They have worked in every major browser since 2021.

### :has() — style an element by what it contains
~~~html
<style>
  body { font-family: sans-serif; }
  .card { border: 2px solid #ccc; padding: 10px; margin: 6px 0; }
  .card:has(img) { border-color: #8b5a2b; }               /* cards that contain an image */
  .field:has(input:user-invalid) label { color: #b00020; } /* label of an invalid field */
  .field:has(input:checked) { background: #f0d9b5; }      /* row with a ticked box */
  h2:has(+ p) { margin-bottom: 0; }                       /* an h2 directly followed by a p */
</style>
<div class="card"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Crect width='20' height='20' fill='%23b58863'/%3E%3C/svg%3E" alt="" width="20" height="20"> With image</div>
<div class="card">Text only</div>
<div class="field"><label><input type="checkbox"> Rated game</label></div>
<div class="field"><label for="e">E-mail</label> <input id="e" type="email" required></div>
~~~
«:has()» has worked in all major browsers since December 2023. Browsers that do not know it skip the rule, so use it for enhancements and check caniuse.com if you must support older devices.

### :not() with lists
«li:not(.done, .skipped)» matches list items that have neither class.`,
        m: ['Expecting :where() rules to win: they have zero specificity and lose to almost anything.', 'Forgetting that :is() takes its most specific argument, e.g. :is(#main, p) counts as an ID.', 'Using :has() for essential layout without checking which browsers your visitors use.'],
        s: ':is() and :where() shorten selector lists (most-specific versus zero specificity), :has() styles elements by their contents or following siblings, and :not() accepts lists.',
        q: [
          { k: 'mc', q: 'What is the specificity of :where(.card, #main)?', o: ['Zero', 'The same as #main', 'The same as .card', 'It depends on which one matches'], a: 0, e: ':where() always contributes zero specificity.' },
          {
            k: 'out',
            q: 'What colour is the paragraph?',
            code: R`<style>
  :is(#main, .x) p { color: red; }
  .box p { color: blue; }
</style>
<div id="main" class="box"><p>Fork!</p></div>`,
            o: ['red', 'blue', 'black', 'purple'],
            a: 0,
            e: ':is() takes the specificity of #main, so the first rule is (1,0,1) and beats (0,1,1), even though it comes first.'
          },
          {
            k: 'out',
            q: 'What colour is the paragraph?',
            code: R`<style>
  :where(#main) p { color: red; }
  p { color: blue; }
</style>
<div id="main"><p>Pin!</p></div>`,
            o: ['blue', 'red', 'black', 'purple'],
            a: 0,
            e: ':where() adds nothing, so both rules are (0,0,1) and the later one wins.'
          },
          { k: 'fill', q: 'Style cards that contain an image.', code: '.card:___(img) { border-color: #8b5a2b; }', a: ['has'], e: '«:has()» matches an element if the selector inside matches something relative to it.' },
          {
            k: 'bug',
            code: R`.btn { background: gray; color: white; }
:where(.btn.danger) { background: crimson; }`,
            a: 2,
            e: ':where() has zero specificity, so «.btn» (0,1,0) still wins and danger buttons stay grey.',
            fix: '.btn.danger { background: crimson; }'
          }
        ],
        p: {
          task: 'Use :has() to give a form row a gold background when its checkbox is ticked, and :is() to style h1–h3 inside an article in one rule.',
          code: R`<style>
  .row:has(input:checked) { background: gold; }
  article :is(h1, h2, h3) { color: #8b5a2b; }
</style>
<div class="row"><label><input type="checkbox"> Rated</label></div>
<article><h2>Results</h2></article>`
        }
      },
      {
        t: 'Logical properties, subgrid and CSS nesting',
        b: R`
### Logical properties
Physical properties say *left* and *right*. **Logical** properties say *start* and *end*, which flip automatically for right-to-left languages such as Arabic and Hebrew:

- «inline» = the direction text flows (left–right in English); «block» = the direction blocks stack (top–bottom).
- «margin-inline-start» instead of «margin-left», «padding-block» instead of «padding-top» + «padding-bottom».
- «inline-size» instead of «width», «inset-inline-end» instead of «right».

~~~html
<style>
  .note { border-inline-start: 6px solid #8b5a2b; padding-inline-start: 12px; padding-block: 6px; margin-block: 8px; background: #faf3e6; font-family: sans-serif; }
</style>
<p class="note" dir="ltr">English: the border is on the left.</p>
<p class="note" dir="rtl" lang="ar">العربية: الحد على اليمين</p>
~~~
Logical properties work in all current browsers.

### Subgrid
A nested grid normally has its own tracks, so cards side by side cannot line up their titles and buttons. With «subgrid», a child grid **reuses its parent's tracks**:

~~~html
<style>
  .cards { display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: auto 1fr auto; column-gap: 10px; font-family: sans-serif; }
  .card { display: grid; grid-row: span 3; grid-template-rows: subgrid; border: 2px solid #b58863; padding: 8px; }
  .card h3 { margin: 0; }
</style>
<div class="cards">
  <article class="card"><h3>Italian</h3><p>Short.</p><a href="#">Study</a></article>
  <article class="card"><h3>Queen's Gambit Declined, Orthodox</h3><p>A longer description that takes more lines.</p><a href="#">Study</a></article>
  <article class="card"><h3>London</h3><p>Medium text here.</p><a href="#">Study</a></article>
</div>
~~~
All the «Study» links line up. Subgrid has worked in all major browsers since late 2023.

### Native nesting
~~~css
.card {
  padding: 1rem;

  & h3 { margin: 0; }              /* .card h3 */
  &:hover { border-color: gold; }  /* .card:hover */
  &.featured { border-width: 4px; } /* .card.featured */

  @media (min-width: 600px) {      /* media queries can nest too */
    padding: 2rem;
  }
}
~~~
Nesting has worked in all major browsers since late 2023. Very old browsers ignore the nested rules completely, so if you must support them, use a tool like Sass or PostCSS to flatten the code first. Keep nesting shallow — deep nesting builds long, highly specific selectors.`,
        m: ['Using margin-left and padding-right in a site that will be translated into right-to-left languages.', 'Setting grid-template-rows: subgrid on an element that is not itself a grid.', 'Nesting four or five levels deep, creating very specific selectors.'],
        s: 'Logical properties (inline/block, start/end) adapt to writing direction; subgrid lets nested grids share the parent\'s tracks; native nesting with & groups related rules — all supported in current browsers since 2023.',
        q: [
          { k: 'mc', q: 'In a right-to-left page, which side does margin-inline-start affect?', o: ['The right side', 'The left side', 'The top', 'Both sides'], a: 0, e: 'In RTL text, lines start on the right.' },
          {
            k: 'out',
            q: 'On which side of the paragraph is the 40px padding?',
            code: R`<style>
  p { padding-inline-start: 40px; }
</style>
<p dir="rtl" lang="he">שחמט</p>`,
            o: ['right', 'left', 'top', 'bottom'],
            a: 0,
            e: 'The inline start of right-to-left text is on the right.'
          },
          { k: 'fill', q: 'Let the card\'s rows follow its parent grid\'s rows.', code: '.card { display: grid; grid-row: span 3; grid-template-rows: ___; }', a: ['subgrid'], e: '«subgrid» reuses the parent\'s tracks.' },
          {
            k: 'bug',
            code: R`.cards { display: grid; grid-template-rows: auto 1fr auto; }
.card {
  grid-row: span 3;
  grid-template-rows: subgrid;
}`,
            a: 3,
            e: 'grid-template-rows only applies to grid containers. The card is not a grid, so subgrid does nothing. It needs display: grid.',
            fix: '  display: grid; grid-row: span 3;'
          },
          { k: 'mc', q: 'In native CSS nesting, what does «&:hover» inside «.card { }» select?', o: ['.card:hover', '.card :hover (any hovered descendant)', ':hover .card', 'Nothing: & is not allowed'], a: 0, e: 'The & stands for the parent selector, joined without a space.' }
        ],
        p: {
          task: 'Convert a quote box from margin-left/padding-left/border-left to logical properties and test it with dir="rtl".',
          code: R`<style>
  blockquote { border-inline-start: 4px solid #8b5a2b; padding-inline-start: 12px; margin-inline: 0; }
</style>
<blockquote dir="rtl">Text</blockquote>`
        }
      },
      {
        t: 'Advanced accessibility and SEO',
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
- Fast, mobile-friendly pages rank better.

### A well-dressed head
~~~html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Spring Open 2026 — Riverside Chess Club</title>
  <meta name="description" content="Nine-round Swiss tournament on 12–13 April. All ratings welcome; entries close 5 April.">
  <link rel="canonical" href="https://club.example/events/spring-open">
  <meta property="og:title" content="Spring Open 2026">
  <meta property="og:description" content="Nine rounds, all ratings welcome.">
  <meta property="og:image" content="https://club.example/img/spring-open.jpg">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <script type="application/ld+json">
  { "@context": "https://schema.org", "@type": "Event", "name": "Spring Open 2026",
    "startDate": "2026-04-12", "location": { "@type": "Place", "name": "Riverside Chess Club" } }
  </script>
</head>
~~~
«canonical» names the one official address of a page, so copies with tracking parameters do not compete with it in search results.`,
        m: ['Adding role="button" to a div instead of using <button>.', 'Using aria-label on non-interactive elements expecting it to be read.', 'Same title on every page.'],
        s: 'Use ARIA states (expanded, live, label) only where HTML falls short, add skip links, and support SEO with titles, descriptions, headings and structured data.',
        q: [
          { k: 'mc', q: 'Which attribute announces dynamic text changes?', o: ['aria-live', 'aria-hidden', 'role="img"', 'tabindex'], a: 0, e: 'Live regions are read automatically.' },
          { k: 'mc', q: 'What is a skip link for?', o: ['Letting keyboard users jump past navigation to the main content', 'Skipping ads', 'Hiding content', 'Faster loading'], a: 0, e: 'A key accessibility pattern.' },
          { k: 'mc', q: 'Which tag controls the snippet text search engines often show?', o: ['<meta name="description">', '<h6>', '<footer>', '<meta charset>'], a: 0, e: 'Plus the title.' },
          {
            k: 'out',
            q: 'This page is opened as «https://club.example/openings?ref=newsletter». Which URL does it ask search engines to treat as the official one?',
            code: R`<head>
  <title>Openings</title>
  <link rel="canonical" href="https://club.example/openings">
</head>`,
            o: ['https://club.example/openings', 'https://club.example/openings?ref=newsletter', 'https://club.example/', 'None'],
            a: 0,
            e: 'The canonical link names the preferred address, so tracking-parameter copies are grouped with it.'
          },
          {
            k: 'bug',
            code: R`<head>
  <title>Riverside Chess Club — Join us</title>
  <meta name="description" content="Weekly club nights and tournaments.">
  <meta name="robots" content="noindex">
</head>`,
            a: 4,
            e: 'This is the club\'s public home page, but «noindex» tells search engines not to list it, so it never appears in search results. Remove the line.',
            fix: '  <meta name="robots" content="index, follow">'
          },
          { k: 'fill', q: 'Set the image shown when the page is shared on social media.', code: '<meta property="og:___" content="https://club.example/share.jpg">', a: ['image'], e: 'Open Graph uses «og:image» for the preview picture.' }
        ],
        p: { task: 'Add a skip link, a meta description and Open Graph title to a page skeleton.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'LCP measures…', o: ['When the largest content element is painted', 'Layout shifts', 'Input delay', 'Server time'], a: 0, e: 'Largest Contentful Paint.' },
      { k: 'mc', q: 'aria-expanded belongs on…', o: ['The control that opens/closes the content', 'The hidden content', 'The body', 'Every link'], a: 0, e: 'It describes the button\'s state.' },
      { k: 'mc', q: 'Which property change is usually cheapest for the browser to animate?', o: ['opacity', 'height', 'margin-top', 'font-size'], a: 0, e: 'Opacity can usually be handled at the composite step without layout or paint.' },
      {
        k: 'bug',
        code: R`<img src="board.png" alt="Final position">
<p>White won after a long endgame.</p>`,
        a: 1,
        e: 'Without width and height the browser cannot reserve space, so the paragraph jumps down when the image loads (layout shift, CLS).',
        fix: '<img src="board.png" alt="Final position" width="600" height="600">'
      },
      { k: 'fill', q: 'Make the browser show fallback text only if the font arrives almost instantly, with no later swap.', code: 'font-display: ___;', a: ['optional'], e: '«optional» avoids a layout jump by keeping the fallback when the font is late.' },
      {
        k: 'out',
        q: 'What colour is the button?',
        code: R`<style>
  @layer base, theme;
  @layer theme { button { background: gold; } }
  @layer base { #play.btn.big { background: gray; } }
</style>
<button id="play" class="btn big">Play</button>`,
        o: ['gold', 'gray', 'The browser default', 'A mix of both'],
        a: 0,
        e: '«theme» is the later layer, so it wins whatever the specificity inside «base».'
      },
      { k: 'mc', q: 'What is the main job of a semantic design token such as --color-danger?', o: ['To name a value by its purpose, so themes can change it in one place', 'To make CSS run faster', 'To replace HTML classes', 'To compress images'], a: 0, e: 'Components use purpose names; themes decide the actual colours.' },
      {
        k: 'out',
        q: 'What colour is the heading?',
        code: R`<style>
  :where(.article) h2 { color: purple; }
  h2 { color: teal; }
</style>
<div class="article"><h2>Endgames</h2></div>`,
        o: ['teal', 'purple', 'black', 'It depends on the browser'],
        a: 0,
        e: 'The :where() part adds no specificity, so both rules are (0,0,1) and the later «teal» wins.'
      },
      { k: 'fill', q: 'Replace «margin-left» with its logical equivalent.', code: '.note { ___: 12px; }', a: ['margin-inline-start'], e: 'In left-to-right text the inline start is the left side; in RTL it flips to the right.' },
      {
        k: 'bug',
        code: R`.card {
  padding: 1rem;
  & h3 { margin: 0; }
  & :hover { border-color: gold; }
}`,
        a: 4,
        e: '«& :hover» with a space means any hovered descendant of the card. To style the card itself on hover, join them: «&:hover».',
        fix: '  &:hover { border-color: gold; }'
      },
      { k: 'mc', q: 'Which tag tells search engines the official address of a page with several URLs?', o: ['<link rel="canonical" href="...">', '<meta name="author">', '<base href="...">', '<link rel="icon">'], a: 0, e: 'The canonical link prevents duplicate copies competing in search.' },
      { k: 'mc', q: 'Which statement about :has() is accurate?', o: ['It works in all major browsers since late 2023; older browsers skip the rule', 'It only works in Chrome', 'It has worked everywhere since 2010', 'It requires JavaScript'], a: 0, e: 'Check caniuse.com if you must support older devices, and use it for enhancements.' },
      {
        k: 'bug',
        code: R`<style>
  .panel { container-type: inline-size; }
  @container (min-width: 500px) {
    .panel { display: grid; grid-template-columns: 1fr 1fr; }
  }
</style>`,
        a: 4,
        e: 'A container query styles the container\'s descendants, never the container itself. Target an element inside the panel instead.',
        fix: '    .panel > .content { display: grid; grid-template-columns: 1fr 1fr; }'
      }
    ]
  });
})();
