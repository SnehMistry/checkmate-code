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
- Modern formats: WebP/AVIF images, WOFF2 fonts with «font-display: swap».
- Minify and compress (gzip/Brotli) CSS and JS.
- Lazy-load below-the-fold images and heavy features (this site loads Python only when you press Run!).
- Measure with **Lighthouse** and **PageSpeed Insights**.`,
        m: ['Huge uncompressed images.', 'Images without width/height causing layout shift.', 'Render-blocking scripts in the head without defer.'],
        s: 'Optimise for LCP, INP and CLS: sized and lazy images, srcset, defer scripts, modern formats, compression and lazy-loading; measure with Lighthouse.',
        q: [
          { k: 'mc', q: 'Which metric measures layout jumping?', o: ['CLS', 'LCP', 'INP', 'TTFB'], a: 0, e: 'Cumulative Layout Shift.' },
          { k: 'mc', q: 'What does the defer attribute do on a script?', o: ['Downloads in parallel and runs after HTML parsing', 'Never runs the script', 'Runs it first', 'Makes it async and unordered'], a: 0, e: 'Deferred scripts keep order and do not block parsing.' },
          { k: 'fill', q: 'Load an image only when it nears the viewport.', code: '<img src="a.webp" alt="..." loading="___">', a: ['lazy'], e: 'loading="lazy".' }
        ],
        p: { task: 'Run Lighthouse (Chrome DevTools → Lighthouse) on any website and list its three biggest suggestions.' }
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
        m: ['Global styles leaking into unrelated components.', 'Deep nesting producing very specific selectors.', 'Mixing many naming conventions.'],
        s: 'Organise CSS with naming conventions (BEM), cascade layers, container queries, nesting, logical properties and design tokens.',
        q: [
          { k: 'mc', q: 'Container queries respond to…', o: ['The size of an ancestor container', 'The screen size only', 'The user\'s location', 'The time of day'], a: 0, e: 'Components become portable.' },
          { k: 'mc', q: 'In BEM, «.card__title» is…', o: ['An element of the card block', 'A modifier', 'A layer', 'An ID'], a: 0, e: 'Double underscore = element.' },
          { k: 'mc', q: 'With @layer reset, base, utilities; which layer wins conflicts?', o: ['utilities (declared last)', 'reset', 'base', 'Whichever has more rules'], a: 0, e: 'Later layers take precedence.' }
        ],
        p: { task: 'Write BEM classes for a "player-card" with a name element and a "champion" modifier.' }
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
- Fast, mobile-friendly pages rank better.`,
        m: ['Adding role="button" to a div instead of using <button>.', 'Using aria-label on non-interactive elements expecting it to be read.', 'Same title on every page.'],
        s: 'Use ARIA states (expanded, live, label) only where HTML falls short, add skip links, and support SEO with titles, descriptions, headings and structured data.',
        q: [
          { k: 'mc', q: 'Which attribute announces dynamic text changes?', o: ['aria-live', 'aria-hidden', 'role="img"', 'tabindex'], a: 0, e: 'Live regions are read automatically.' },
          { k: 'mc', q: 'What is a skip link for?', o: ['Letting keyboard users jump past navigation to the main content', 'Skipping ads', 'Hiding content', 'Faster loading'], a: 0, e: 'A key accessibility pattern.' },
          { k: 'mc', q: 'Which tag controls the snippet text search engines often show?', o: ['<meta name="description">', '<h6>', '<footer>', '<meta charset>'], a: 0, e: 'Plus the title.' }
        ],
        p: { task: 'Add a skip link, a meta description and Open Graph title to a page skeleton.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'LCP measures…', o: ['When the largest content element is painted', 'Layout shifts', 'Input delay', 'Server time'], a: 0, e: 'Largest Contentful Paint.' },
      { k: 'mc', q: 'aria-expanded belongs on…', o: ['The control that opens/closes the content', 'The hidden content', 'The body', 'Every link'], a: 0, e: 'It describes the button\'s state.' }
    ]
  });
})();
