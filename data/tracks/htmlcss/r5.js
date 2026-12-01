/* HTML & CSS — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('htmlcss', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Best practices, tools and validation',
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
        m: ['Never validating HTML.', 'Testing only in one browser.', 'Copy-pasting magic numbers instead of tokens.'],
        s: 'Validate, format and lint; test accessibility with tools and people; use DevTools, caniuse and MDN; keep tokens and progressive enhancement.',
        q: [
          { k: 'mc', q: 'Which site shows browser support tables for web features?', o: ['caniuse.com', 'validator.w3.org', 'npmjs.com', 'pypi.org'], a: 0, e: 'Can I use…?' },
          { k: 'mc', q: 'Which tool lints CSS?', o: ['Stylelint', 'ESLint only', 'Pylint', 'rustfmt'], a: 0, e: 'Stylelint.' },
          { k: 'mc', q: '"Progressive enhancement" means…', o: ['Core content works everywhere; extras are layered on', 'Adding features every day', 'Only supporting new browsers', 'Using frameworks'], a: 0, e: 'Start with a solid base.' }
        ],
        p: { task: 'Validate one of your pages with the W3C validator and fix every error.' }
      },
      {
        t: 'Shipping a website for free',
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
        m: ['Root-absolute links breaking on GitHub Pages project sites.', 'Forgetting to commit images.', 'Case-sensitive filenames (Logo.png vs logo.png) breaking on Linux servers.'],
        s: 'Host static sites free on GitHub Pages, Netlify or Cloudflare Pages; use relative links, a 404 page, favicons and compressed assets.',
        q: [
          { k: 'mc', q: 'Why can «/css/style.css» break on a GitHub Pages project site?', o: ['The site lives in a /repo/ sub-folder, so root links point to the wrong place', 'CSS is not allowed', 'GitHub blocks slashes', 'It needs HTTPS'], a: 0, e: 'Use relative paths like css/style.css.' },
          { k: 'mc', q: 'What URL does a GitHub Pages project site use?', o: ['https://username.github.io/repo/', 'https://github.com/repo.html', 'https://pages.com/username', 'http://localhost'], a: 0, e: 'username.github.io/repository.' },
          { k: 'mc', q: 'Which filename does GitHub Pages show for missing pages?', o: ['404.html', 'error.html', 'missing.html', 'notfound.txt'], a: 0, e: 'A custom 404.html at the root.' }
        ],
        p: { task: 'Publish a one-page site on GitHub Pages and share the link with a friend.' }
      },
      {
        t: 'Interview preparation',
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
        m: ['Using absolute positioning for whole layouts.', 'Not knowing why an absolute element jumps (missing positioned parent).', 'Forgetting accessibility in answers.'],
        s: 'Know semantics, the box model, specificity, Flexbox vs Grid, positioning, responsive design, accessibility and performance.',
        q: [
          { k: 'mc', q: 'An absolutely positioned element is placed relative to…', o: ['Its nearest positioned ancestor', 'Always the page', 'Its previous sibling', 'The mouse'], a: 0, e: 'An ancestor with position other than static.' },
          { k: 'mc', q: 'Which position value scrolls normally then sticks at an offset?', o: ['sticky', 'fixed', 'absolute', 'relative'], a: 0, e: 'position: sticky with top: 0.' },
          { k: 'mc', q: 'When is Flexbox usually the better choice than Grid?', o: ['Laying items out in a single row or column', 'A full page layout', 'A chessboard', 'Never'], a: 0, e: 'One-dimensional layouts.' }
        ],
        p: { task: 'Rebuild a simple navigation bar from a site you like using Flexbox, semantic HTML and visible focus styles.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which tool checks a page for accessibility problems automatically?', o: ['axe DevTools', 'Prettier', 'Git', 'npm'], a: 0, e: 'axe (and Lighthouse) catch many issues — but not all.' },
      { k: 'mc', q: 'position: fixed positions an element relative to…', o: ['The viewport', 'Its parent', 'The document top only when scrolled', 'The nearest flex container'], a: 0, e: 'It stays put while scrolling.' }
    ]
  });
})();
