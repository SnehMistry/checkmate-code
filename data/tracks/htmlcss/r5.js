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
~~~

### Progressive enhancement in action
Start with HTML that works everywhere, then let CSS (and JavaScript) improve it. A «<details>» element opens and closes with no script at all:

~~~html
<style>
  details { border: 2px solid #8b5a2b; border-radius: 8px; padding: 8px 12px; max-width: 360px; font-family: sans-serif; }
  summary { cursor: pointer; font-weight: bold; }
  @supports (display: grid) {
    .moves { display: grid; grid-template-columns: auto 1fr 1fr; gap: 4px 12px; }
  }
</style>
<details>
  <summary>Show the solution</summary>
  <div class="moves"><span>1.</span><span>Qh5+</span><span>g6</span><span>2.</span><span>Qxe5+</span><span>1–0</span></div>
</details>
~~~
«@supports» applies rules only when the browser understands a feature, so older browsers keep the simpler layout.

### A small, predictable base
~~~css
/* reset.css — a light modern reset */
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; line-height: 1.5; }
img, svg, video { display: block; max-width: 100%; height: auto; }
input, button, textarea, select { font: inherit; }
:focus-visible { outline: 3px solid var(--color-focus, gold); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
~~~`,
        m: ['Never validating HTML.', 'Testing only in one browser.', 'Copy-pasting magic numbers instead of tokens.'],
        s: 'Validate, format and lint; test accessibility with tools and people; use DevTools, caniuse and MDN; keep tokens and progressive enhancement.',
        q: [
          { k: 'mc', q: 'Which site shows browser support tables for web features?', o: ['caniuse.com', 'validator.w3.org', 'npmjs.com', 'pypi.org'], a: 0, e: 'Can I use…?' },
          { k: 'mc', q: 'Which tool lints CSS?', o: ['Stylelint', 'ESLint only', 'Pylint', 'rustfmt'], a: 0, e: 'Stylelint.' },
          { k: 'mc', q: '"Progressive enhancement" means…', o: ['Core content works everywhere; extras are layered on', 'Adding features every day', 'Only supporting new browsers', 'Using frameworks'], a: 0, e: 'Start with a solid base.' },
          { k: 'fill', q: 'Apply the grid layout only in browsers that support it.', code: '@___ (display: grid) { .moves { display: grid; } }', a: ['supports'], e: '«@supports» is a feature query.' },
          {
            k: 'bug',
            code: R`<h2>Puzzle 12</h2>
<details open="false">
  <summary>Show the solution</summary>
  <p>1. Qh5+ g6 2. Qxe5+</p>
</details>`,
            a: 2,
            e: '«open» is a boolean attribute: if it is present at all, it is true, whatever its value. «open="false"» shows the solution straight away. Leave the attribute out to start closed.',
            fix: '<details>'
          }
        ],
        p: { task: 'Validate one of your pages with the W3C validator and fix every error.' }
      },
      {
        t: 'Linting and formatting: validator, Stylelint and Prettier',
        b: R`
- A **formatter** rewrites code into one consistent layout (spaces, line breaks, quotes). It never changes what the code means.
- A **linter** reads code and reports likely mistakes and rule breaks.

Use both, and let tools argue about commas so people do not have to.

### Prettier: formatting
~~~bash
npm install --save-dev prettier
npx prettier . --write     # format every supported file
npx prettier . --check     # only report unformatted files (good for CI)
~~~
Prettier formats HTML, CSS, SCSS, Less, JavaScript, JSON, Markdown and more.

~~~css
/* Before Prettier */
.card{padding:1rem;border:2px solid #8b5a2b;  color : #333}

/* After Prettier */
.card {
  padding: 1rem;
  border: 2px solid #8b5a2b;
  color: #333;
}
~~~

### Stylelint: CSS rules
~~~bash
npm install --save-dev stylelint stylelint-config-standard
npx stylelint "**/*.css"
npx stylelint "**/*.css" --fix    # fix what can be fixed automatically
~~~
A «.stylelintrc.json» file:
~~~text
{
  "extends": ["stylelint-config-standard"],
  "rules": {
    "selector-max-id": 0
  }
}
~~~
Rules catch real problems: «property-no-unknown» (typos like «colr»), «color-no-invalid-hex», «declaration-block-no-duplicate-properties» and «selector-max-id» (no IDs in selectors).

### Validating HTML
The W3C's **Nu Html Checker** runs at validator.w3.org/nu and is also available for the command line (the «vnu-jar» package needs Java). The **html-validate** npm package is a JavaScript alternative. They catch what the browser silently "fixes":

~~~html
<!-- Each of these is an error a validator reports -->
<label for="name">Name</label>
<input id="name" name="name">
<input id="name" name="nickname">            <!-- duplicate id -->
<a href="/rules"><button>Rules</button></a>  <!-- a button inside a link -->
<ul><p>Pawn</p></ul>                         <!-- p is not allowed in ul -->
~~~

### Make it automatic
Run the formatter on save in your editor, and run the linters in **CI** (continuous integration — checks that run on every push) so mistakes never reach the live site.`,
        m: ['Arguing about style in code review instead of letting a formatter decide.', 'Running linters only on your own machine, never in CI.', 'Turning off a lint rule everywhere because one line broke it.'],
        s: 'Prettier formats HTML and CSS consistently; Stylelint (with stylelint-config-standard) finds CSS mistakes; the Nu Html Checker or html-validate finds HTML errors; run them on save and in CI.',
        q: [
          { k: 'mc', q: 'What is the difference between a formatter and a linter?', o: ['A formatter changes layout only; a linter reports likely mistakes and rule breaks', 'They are the same thing', 'A linter only fixes indentation', 'A formatter finds bugs; a linter changes spacing'], a: 0, e: 'Prettier formats; Stylelint and validators lint.' },
          {
            k: 'out',
            q: 'With the rule «property-no-unknown», how many problems does Stylelint report here?',
            code: R`.card {
  colr: #333;
  padding: 1rem;
  font-weigth: bold;
  margin: 0;
}`,
            o: ['2', '1', '0', '5'],
            a: 0,
            e: '«colr» and «font-weigth» are not real properties; the other three are fine.'
          },
          { k: 'fill', q: 'Check formatting in CI without changing any files.', code: 'npx prettier . ___', a: ['--check', '-c'], e: '«--check» exits with an error if any file is not formatted; «--write» rewrites them.' },
          {
            k: 'bug',
            code: R`<form>
  <label for="email">E-mail</label>
  <input id="email" name="email" type="email">
  <label for="email">Confirm e-mail</label>
  <input id="email" name="confirm" type="email">
</form>`,
            a: 5,
            e: 'ids must be unique. Both labels now point to the first input, so clicking "Confirm e-mail" focuses the wrong field and screen readers mislabel the second one. The validator reports the duplicate.',
            fix: '  <input id="confirm" name="confirm" type="email">'
          },
          { k: 'mc', q: 'Which package gives Stylelint a sensible set of rules to start from?', o: ['stylelint-config-standard', 'prettier-css', 'eslint-plugin-css', 'postcss-lint-all'], a: 0, e: 'Extend it in «.stylelintrc.json» and then adjust individual rules.' }
        ],
        p: {
          task: 'Add Prettier and Stylelint to a small project, run both, and fix every problem they report.',
          code: R`.board{display:grid;grid-template-columns:repeat(8,1fr);colr:#333}
.square{background:#F0D9B5;background:#B58863}`
        }
      },
      {
        t: 'Build tools and PostCSS',
        b: R`
For a small site, plain HTML and CSS files are perfect. As projects grow, a **build step** turns the files you write into files that are faster and safer to serve.

### What a build usually does
- **Bundles** many CSS files into one or a few.
- **Minifies**: removes spaces and comments.
- **Adds vendor prefixes** for the browsers you support.
- **Transforms** newer syntax (like nesting) for older browsers.
- **Hashes file names** («style.3f2a1c9b.css»), so browsers can cache files for a year and still get the new version the moment its name changes.

### PostCSS and Autoprefixer
**PostCSS** is a tool that runs plugins over your CSS. The best-known plugin, **Autoprefixer**, adds prefixes based on your list of target browsers (a **browserslist**, often «"> 0.5%, last 2 versions, not dead"» in «package.json»):

~~~css
/* You write: */
.glass {
  backdrop-filter: blur(6px);
}

/* Autoprefixer may output (when your browserslist includes older Safari): */
.glass {
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
}
~~~
Write standard CSS and let the tool decide which prefixes are still needed. **postcss-preset-env** bundles Autoprefixer with plugins that turn newer CSS into older equivalents, and **Lightning CSS** is a fast alternative that does both jobs.

### Sass
**Sass** (installed as the «sass» npm package) is a long-standing CSS **preprocessor** with variables, nesting, mixins and partial files. Native CSS now has custom properties and nesting, so many new projects need Sass less than before.

### Vite: a dev server and build tool
~~~bash
npm create vite@latest club-site      # choose "Vanilla"
cd club-site
npm install
npm run dev       # local server with instant reload
npm run build     # optimised files in dist/
~~~
~~~html
<!-- index.html in a Vite project -->
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Riverside Chess Club</title>
    <link rel="stylesheet" href="/src/style.css">
  </head>
  <body>
    <h1>Riverside Chess Club</h1>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
~~~
Vite processes CSS with PostCSS automatically when a PostCSS config file exists, and «npm run build» writes minified, hashed files to «dist/», ready to upload.`,
        m: ['Adding a heavy build pipeline to a three-page site that does not need one.', 'Writing vendor prefixes by hand and keeping them forever.', 'Uploading the source folder instead of the built dist/ folder.'],
        s: 'A build step bundles, minifies, prefixes and hashes files. PostCSS with Autoprefixer (driven by browserslist) handles prefixes; Sass and Lightning CSS are alternatives; Vite gives a dev server and an optimised dist/ build.',
        q: [
          { k: 'mc', q: 'What does Autoprefixer do?', o: ['Adds vendor prefixes your target browsers still need, based on browserslist', 'Formats CSS', 'Minifies images', 'Checks HTML for errors'], a: 0, e: 'It reads browser support data and your browserslist to decide.' },
          { k: 'mc', q: 'Why do builds put a hash in file names, like style.3f2a1c9b.css?', o: ['So files can be cached for a long time and a new version gets a new name', 'To hide the code from users', 'Because servers require it', 'To make files smaller'], a: 0, e: 'Changing content changes the hash, so browsers fetch the fresh file.' },
          {
            k: 'out',
            q: 'Which selector does Sass compile the inner rule to?',
            code: R`.nav {
  a {
    color: gold;
  }
}`,
            o: ['.nav a', '.nava', 'a .nav', '.nav > a'],
            a: 0,
            e: 'A nested rule becomes a descendant selector: the parent, a space, then the child.'
          },
          { k: 'fill', q: 'Create the optimised production files of a Vite project.', code: 'npm run ___', a: ['build'], e: '«npm run build» writes the finished site to dist/.' },
          {
            k: 'bug',
            code: R`<body>
  <h1>Club</h1>
  <script src="/src/main.js"></script>
</body>`,
            a: 3,
            e: 'In a Vite project, main.js uses «import» statements, which only work in module scripts. Without type="module" the browser throws a syntax error.',
            fix: '  <script type="module" src="/src/main.js"></script>'
          }
        ],
        p: {
          task: 'Create a Vite project, move your chess club CSS into src/style.css, run npm run build and look at the hashed file names in dist/.',
          code: R`<link rel="stylesheet" href="/src/style.css">
<script type="module" src="/src/main.js"></script>`
        }
      },
      {
        t: 'Testing HTML and CSS: axe and visual regression',
        b: R`
"It looked fine on my screen" is not a test. Professionals check pages automatically *and* by hand.

### Automated accessibility checks with axe
**axe-core** is an open-source engine that finds many accessibility problems: missing alt text and labels, low contrast, invalid ARIA, duplicate ids that ARIA attributes point to. You can use it as the **axe DevTools** browser extension, inside Lighthouse, or in tests:

~~~html
<!-- axe would report every problem on this page -->
<img src="board.png">                                 <!-- image without alt -->
<input type="search" name="q">                         <!-- input without a label -->
<p style="color: #bbb; background: #fff">Low-contrast text</p>
<button aria-expanded="maybe">Menu</button>            <!-- invalid ARIA value -->
~~~

With **Playwright** (a browser-testing tool) and the «@axe-core/playwright» package:

~~~javascript norun
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('home page has no detectable accessibility violations', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
~~~
Automated tools find only part of the problems (often quoted as around a third to a half). They cannot tell whether alt text is *meaningful* or whether the keyboard order makes sense.

### Visual regression testing
A visual regression test takes a screenshot and compares it with an approved **baseline** image. If a CSS change moves something by accident, the test fails and shows the difference.

~~~javascript norun
test('home page looks the same', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await expect(page).toHaveScreenshot('home.png', { fullPage: true });
});
~~~
Run «npx playwright test --update-snapshots» to accept intended changes. Hosted services such as Percy and Chromatic do the same with a review screen.

Screenshots must be stable, so switch off animations and blinking carets during the test:

~~~css
/* screenshot.css — loaded only during visual tests */
*, *::before, *::after {
  animation: none !important;
  transition: none !important;
  caret-color: transparent !important;
}
~~~

### Manual checks that no tool replaces
- Use the page with only the keyboard.
- Listen with a screen reader (VoiceOver, NVDA).
- Zoom to 200% and check that nothing overlaps or disappears.
- Test in Chrome, Firefox and Safari, and on a real phone.`,
        m: ['Believing a perfect automated score means the page is accessible.', 'Accepting new screenshot baselines without looking at the differences.', 'Visual tests that fail randomly because animations or fonts were still loading.'],
        s: 'Use axe (extension, Lighthouse or @axe-core/playwright) for automated accessibility checks, Playwright toHaveScreenshot or Percy/Chromatic for visual regression, stabilise screenshots, and always test by hand with keyboard, screen reader and zoom.',
        q: [
          { k: 'mc', q: 'What can automated accessibility tools NOT reliably judge?', o: ['Whether alt text actually describes the image well', 'Whether an image has an alt attribute', 'Whether text contrast is below 4.5:1', 'Whether an id is duplicated'], a: 0, e: 'Tools can see that alt exists, not whether it is meaningful.' },
          {
            k: 'out',
            q: 'How many images would axe report for a missing text alternative?',
            code: R`<img src="logo.svg" alt="Riverside Chess Club">
<img src="divider.svg" alt="">
<img src="board.png">`,
            o: ['1', '2', '3', '0'],
            a: 0,
            e: 'Only the last image has no alt attribute. An empty alt is a valid way to mark decoration.'
          },
          { k: 'fill', q: 'Accept the new screenshots as the baseline after an intended change.', code: 'npx playwright test --update-___', a: ['snapshots'], e: '«--update-snapshots» rewrites the baseline images.' },
          {
            k: 'bug',
            code: R`<div class="toolbar">
  <button type="button" aria-label="Undo">↶</button>
  <button type="button"><svg aria-hidden="true" width="20" height="20"><path d="M2 10h16" stroke="currentColor"/></svg></button>
</div>`,
            a: 3,
            e: 'The second button contains only a hidden icon, so it has no accessible name. axe reports it (rule button-name) and screen readers announce just "button".',
            fix: '  <button type="button" aria-label="Flip board"><svg aria-hidden="true" width="20" height="20"><path d="M2 10h16" stroke="currentColor"/></svg></button>'
          },
          { k: 'mc', q: 'What does a visual regression test compare?', o: ['A new screenshot with an approved baseline screenshot', 'Two versions of the HTML text', 'Page load times', 'The CSS file sizes'], a: 0, e: 'Differences in pixels reveal unintended visual changes.' }
        ],
        p: {
          task: 'Install the axe DevTools extension, scan one of your pages, and fix every issue it reports. Then check the same page with only the keyboard.',
          code: R`<img src="board.png" alt="Final position: White mates with the rook on h8">
<label for="q">Search</label>
<input id="q" type="search" name="q">`
        }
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

### A friendly 404 page
~~~html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Page not found — Riverside Chess Club</title>
    <style>
      body { font-family: system-ui, sans-serif; display: grid; place-items: center; min-height: 100dvh; margin: 0; background: #f4ecd8; color: #2b1d0e; text-align: center; }
      .piece { font-size: 5rem; }
    </style>
  </head>
  <body>
    <main>
      <p class="piece" aria-hidden="true">♚</p>
      <h1>This square is empty</h1>
      <p>The page you wanted has moved or never existed.</p>
      <!-- Use the full address: a 404 page can be shown at any URL, so relative links may break -->
      <p><a href="https://ada.github.io/club/">Back to the home page</a></p>
    </main>
  </body>
</html>
~~~

### The head every page should have
~~~html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Puzzles — Riverside Chess Club</title>
  <meta name="description" content="A new chess puzzle every day, from mate in one to mate in four.">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="css/style.css">
</head>
~~~

### Project idea
Build a personal "chess portfolio" site: an About page, a CSS Grid board showing your favourite game's final position, a responsive gallery of puzzles, a contact form (using a service like Formspree), dark/light themes with custom properties — and publish it on GitHub Pages.`,
        m: ['Root-absolute links breaking on GitHub Pages project sites.', 'Forgetting to commit images.', 'Case-sensitive filenames (Logo.png vs logo.png) breaking on Linux servers.'],
        s: 'Host static sites free on GitHub Pages, Netlify or Cloudflare Pages; use relative links, a 404 page, favicons and compressed assets.',
        q: [
          { k: 'mc', q: 'Why can «/css/style.css» break on a GitHub Pages project site?', o: ['The site lives in a /repo/ sub-folder, so root links point to the wrong place', 'CSS is not allowed', 'GitHub blocks slashes', 'It needs HTTPS'], a: 0, e: 'Use relative paths like css/style.css.' },
          { k: 'mc', q: 'What URL does a GitHub Pages project site use?', o: ['https://username.github.io/repo/', 'https://github.com/repo.html', 'https://pages.com/username', 'http://localhost'], a: 0, e: 'username.github.io/repository.' },
          { k: 'mc', q: 'Which filename does GitHub Pages show for missing pages?', o: ['404.html', 'error.html', 'missing.html', 'notfound.txt'], a: 0, e: 'A custom 404.html at the root.' },
          {
            k: 'bug',
            code: R`<!-- The repository contains img/logo.png -->
<header>
  <img src="img/Logo.png" alt="Riverside Chess Club" width="120" height="40">
</header>`,
            a: 3,
            e: 'Web servers on Linux treat file names as case-sensitive. «Logo.png» is not «logo.png», so the image works on a Windows or Mac laptop but breaks once deployed.',
            fix: '  <img src="img/logo.png" alt="Riverside Chess Club" width="120" height="40">'
          },
          {
            k: 'out',
            q: 'The site is published at «https://ada.github.io/club/». Which address does this stylesheet link load from the home page?',
            code: R`<link rel="stylesheet" href="/css/style.css">`,
            o: ['https://ada.github.io/css/style.css', 'https://ada.github.io/club/css/style.css', 'https://github.com/ada/club/css/style.css', 'https://ada.github.io/club/style.css'],
            a: 0,
            e: 'A path starting with / is resolved from the root of the domain, which skips the /club/ folder — so the CSS is missing.'
          },
          { k: 'fill', q: 'Add a favicon to the page.', code: '<link rel="___" href="favicon.svg" type="image/svg+xml">', a: ['icon'], e: '«rel="icon"» tells the browser which image to show in the tab.' }
        ],
        p: { task: 'Publish a one-page site on GitHub Pages and share the link with a friend.' }
      },
      {
        t: 'Security headers and CSP basics',
        b: R`
HTML and CSS feel harmless, but a website is still a target. Most protection comes from **HTTP response headers**: instructions the server sends along with each page.

### The headers worth knowing
- **Content-Security-Policy (CSP)** — lists where scripts, styles, images and fonts may come from. If an attacker manages to inject a «<script>», the browser refuses to run it.
- **Strict-Transport-Security (HSTS)** — "only ever use HTTPS for this site".
- **X-Content-Type-Options: nosniff** — do not guess file types (stops a text upload being run as a script).
- **Referrer-Policy** — how much of the current address is sent to other sites when users follow links. «strict-origin-when-cross-origin» is a good choice (and the modern default).
- **Permissions-Policy** — switch off features you do not use, like the camera or geolocation.
- **frame-ancestors** (a CSP directive) — who may show your page inside an «<iframe>». «'none'» blocks **clickjacking**, where your page is hidden under a fake one.

### A CSP in practice
A strict policy blocks inline scripts, «onclick="..."» attributes and (with «style-src 'self'») inline styles too, so keep code in files:

~~~html norun
<!-- A CSP can also be set with a meta tag (but frame-ancestors only works as a real header) -->
<meta http-equiv="Content-Security-Policy"
      content="default-src 'self'; img-src 'self' https://upload.wikimedia.org; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com">

<link rel="stylesheet" href="css/style.css">
<script src="js/board.js" defer></script>      <!-- allowed: same origin -->
<button id="flip" type="button">Flip board</button>   <!-- no onclick: the handler lives in board.js -->
~~~

### Safer third-party files and links
~~~html norun
<!-- Subresource Integrity: the browser refuses the file if its content changes -->
<link rel="stylesheet"
      href="https://cdn.jsdelivr.net/npm/example-lib@1.2.3/dist/example.min.css"
      integrity="sha384-REPLACE_WITH_THE_REAL_HASH_FROM_THE_CDN"
      crossorigin="anonymous">

<!-- Forms that send passwords must use HTTPS and POST -->
<form action="https://club.example/login" method="post">
  <label for="u">Username</label> <input id="u" name="username" autocomplete="username">
  <label for="p">Password</label> <input id="p" name="password" type="password" autocomplete="current-password">
  <button>Log in</button>
</form>
~~~
(Replace the integrity value with the real hash that the CDN publishes for that exact file.)

### Setting headers on static hosts
Netlify and Cloudflare Pages read a plain-text file called «_headers» in your output folder:

~~~text
/*
  Content-Security-Policy: default-src 'self'; frame-ancestors 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
~~~
GitHub Pages does not let you set custom headers, so there you can only use the meta-tag CSP. Check your site with **Mozilla HTTP Observatory** or **securityheaders.com**.`,
        m: ['Adding \'unsafe-inline\' to script-src to silence CSP errors, which removes most of its protection.', 'Expecting frame-ancestors to work in a meta tag (it only works as a header).', 'Sending login forms with method="get", which puts the password in the URL and browser history.'],
        s: 'Security headers protect even static sites: CSP limits where code may load from, HSTS forces HTTPS, nosniff stops type guessing, frame-ancestors blocks clickjacking. Use SRI for CDN files and set headers with _headers files on Netlify or Cloudflare Pages.',
        q: [
          { k: 'mc', q: 'What is the main job of a Content-Security-Policy?', o: ['Limit where scripts and other resources may load from, so injected code does not run', 'Encrypt the page', 'Make the page load faster', 'Hide the source code'], a: 0, e: 'CSP is a strong second line of defence against cross-site scripting.' },
          {
            k: 'out',
            q: 'The page is served with «Content-Security-Policy: script-src \'self\'». What happens when the button is clicked?',
            code: R`<button onclick="alert('Check!')">Test</button>`,
            o: ['Nothing: the inline handler is blocked', 'An alert says Check!', 'The page reloads', 'The button disappears'],
            a: 0,
            e: 'Without \'unsafe-inline\' (or a hash with \'unsafe-hashes\'), inline event handler attributes are blocked by CSP.'
          },
          { k: 'fill', q: 'Stop the browser guessing a file\'s type.', code: 'X-Content-Type-Options: ___', a: ['nosniff'], e: '«nosniff» makes the browser trust the declared Content-Type.' },
          {
            k: 'bug',
            code: R`<form action="https://club.example/login" method="get">
  <label for="u">Username</label>
  <input id="u" name="username">
  <label for="p">Password</label>
  <input id="p" name="password" type="password">
  <button>Log in</button>
</form>`,
            a: 1,
            e: 'With GET the password is added to the URL, where it ends up in browser history, server logs and referrers. Login forms must use POST.',
            fix: '<form action="https://club.example/login" method="post">'
          },
          { k: 'mc', q: 'Which CSP directive protects against clickjacking?', o: ['frame-ancestors', 'img-src', 'font-src', 'base-uri'], a: 0, e: '«frame-ancestors \'none\'» stops other sites from framing your page. It must be sent as a header.' }
        ],
        p: {
          task: 'Write a _headers file for a Netlify or Cloudflare Pages site with a CSP, nosniff and a Referrer-Policy, deploy it, and check the result on securityheaders.com.',
          code: R`/*
  Content-Security-Policy: default-src 'self'; frame-ancestors 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin`
        }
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

### Classic whiteboard puzzles
Interviewers love short snippets where you must reason it out. Practise explaining each line aloud:

~~~css
/* 1. How wide is .a? (content-box: 200 + 2×10 + 2×1 = 222px) */
.a { width: 200px; padding: 10px; border: 1px solid; }

/* 2. Which colour wins for <p id="x" class="y">? (#x: an ID beats two classes) */
#x { color: red; }
.y.y { color: blue; }

/* 3. How do you centre a box of unknown size? (two common answers) */
.parent-grid { display: grid; place-items: center; }
.parent-flex { display: flex; justify-content: center; align-items: center; }

/* 4. Hide visually but keep it for screen readers */
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
~~~
Also be ready to compare «display: none» (gone for everyone, including screen readers), «visibility: hidden» (invisible and silent, but still takes space) and the «.sr-only» pattern (invisible, but still read).

Practise by rebuilding small parts of sites you like — a pricing card, a navbar, a modal — from scratch.`,
        m: ['Using absolute positioning for whole layouts.', 'Not knowing why an absolute element jumps (missing positioned parent).', 'Forgetting accessibility in answers.'],
        s: 'Know semantics, the box model, specificity, Flexbox vs Grid, positioning, responsive design, accessibility and performance.',
        q: [
          { k: 'mc', q: 'An absolutely positioned element is placed relative to…', o: ['Its nearest positioned ancestor', 'Always the page', 'Its previous sibling', 'The mouse'], a: 0, e: 'An ancestor with position other than static.' },
          { k: 'mc', q: 'Which position value scrolls normally then sticks at an offset?', o: ['sticky', 'fixed', 'absolute', 'relative'], a: 0, e: 'position: sticky with top: 0.' },
          { k: 'mc', q: 'When is Flexbox usually the better choice than Grid?', o: ['Laying items out in a single row or column', 'A full page layout', 'A chessboard', 'Never'], a: 0, e: 'One-dimensional layouts.' },
          {
            k: 'out',
            q: 'How wide is the box, border edge to border edge?',
            code: R`<style>
  .a { width: 200px; padding: 10px; border: 1px solid; }
</style>
<div class="a">Rook</div>`,
            o: ['222px', '200px', '220px', '211px'],
            a: 0,
            e: 'With the default content-box: 200 + 10 + 10 + 1 + 1 = 222px.'
          },
          { k: 'mc', q: 'Which hides an element visually but keeps it available to screen readers?', o: ['A visually-hidden (.sr-only) class', 'display: none', 'visibility: hidden', 'The hidden attribute'], a: 0, e: 'The other three hide the element from assistive technology too.' },
          {
            k: 'bug',
            code: R`.tooltip-wrap {
  display: inline-block;
}
.tooltip {
  position: absolute;
  top: 100%;
  left: 0;
}`,
            a: 2,
            e: 'The wrapper is not positioned, so the tooltip is placed against some ancestor further up (or the page) instead of under its wrapper. The wrapper needs position: relative.',
            fix: '  display: inline-block; position: relative;'
          }
        ],
        p: { task: 'Rebuild a simple navigation bar from a site you like using Flexbox, semantic HTML and visible focus styles.' }
      },
      {
        t: 'Capstone: build and ship a chess club website',
        b: R`
Time to put every rank together. Build a small but professional website for a (real or imaginary) chess club and publish it.

### Requirements
1. **Pages**: Home, Events, Puzzles and Join, plus a «404.html». Each page has a unique title and meta description.
2. **Semantics**: header, nav (with «aria-current» on the current page), main, footer; one «<h1>» per page; headings in order.
3. **Layout**: Grid for the page and the puzzle gallery, Flexbox for the navigation; works from 320px to 1600px with no sideways scrolling.
4. **Design system**: tokens for colours, spacing and type in «tokens.css»; a light and dark theme with «prefers-color-scheme».
5. **A CSS chessboard** on the Puzzles page showing a position, with a text description for screen readers.
6. **A Join form** with labels, the right input types, validation and «:user-invalid» styles.
7. **Accessibility**: keyboard-only test passes, visible focus, contrast at least 4.5:1, reduced-motion respected, axe shows no violations.
8. **Performance**: images with width, height, alt and modern formats; Lighthouse performance and accessibility scores of 90 or more.
9. **Quality**: Prettier, Stylelint and the HTML validator all pass.
10. **Shipping**: deployed to GitHub Pages, Netlify or Cloudflare Pages, with security headers where the host allows.

### A starting skeleton
~~~html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Riverside Chess Club</title>
  <meta name="description" content="Friendly club nights every Thursday. Beginners welcome.">
  <style>
    :root { --bg: #fffaf0; --text: #2b1d0e; --accent: #8b5a2b; --light: #f0d9b5; --dark: #b58863; --space: 1rem; color-scheme: light dark; }
    @media (prefers-color-scheme: dark) { :root { --bg: #1b140e; --text: #f5ecd9; --accent: #d4a64a; } }
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--text); font-family: system-ui, sans-serif; line-height: 1.5; }
    .site { min-height: 100dvh; display: grid; grid-template-rows: auto 1fr auto; }
    header nav { display: flex; flex-wrap: wrap; gap: var(--space); padding: var(--space); border-bottom: 3px solid var(--accent); }
    nav a { color: inherit; }
    nav a[aria-current="page"] { font-weight: 700; text-decoration-thickness: 3px; }
    main { padding: var(--space); max-width: 70ch; }
    .board { display: grid; grid-template-columns: repeat(4, 1fr); width: min(240px, 100%); aspect-ratio: 1; }
    .board span { background: var(--light); display: grid; place-items: center; font-size: 1.6rem; color: #000; }
    .board span:nth-child(8n + 2), .board span:nth-child(8n + 4), .board span:nth-child(8n + 5), .board span:nth-child(8n + 7) { background: var(--dark); }
    a:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
  </style>
</head>
<body>
  <div class="site">
    <header>
      <nav aria-label="Main">
        <a href="#" aria-current="page">Home</a><a href="#">Events</a><a href="#">Puzzles</a><a href="#">Join</a>
      </nav>
    </header>
    <main>
      <h1>Riverside Chess Club</h1>
      <p>Club nights every Thursday from 7pm. All levels welcome.</p>
      <div class="board" role="img" aria-label="Corner of a board: white king on a1, black king on c2">
        <span></span><span></span><span></span><span></span>
        <span></span><span></span><span></span><span></span>
        <span></span><span></span><span>♚</span><span></span>
        <span>♔</span><span></span><span></span><span></span>
      </div>
    </main>
    <footer><p>© 2026 Riverside Chess Club</p></footer>
  </div>
</body>
</html>
~~~

### Suggested folder layout
~~~css
/* css/main.css — one entry file that imports the layers in order */
@layer reset, tokens, base, layout, components, utilities;
@import url("reset.css") layer(reset);
@import url("tokens.css") layer(tokens);
@import url("base.css") layer(base);
@import url("layout.css") layer(layout);
@import url("components.css") layer(components);
@import url("utilities.css") layer(utilities);
~~~
(«@import» with «layer()» works in all current browsers. A build tool such as Vite can then bundle these into one file.)

### How to work
- Start from content and HTML. Make it readable with no CSS at all.
- Add tokens, then layout, then components.
- Test as you go: keyboard, phone width, dark mode.
- Write a short README describing what you built and what you learned — it is the first thing an employer will read.`,
        m: ['Starting with visual polish before the HTML structure is right.', 'Leaving testing (keyboard, contrast, validation) until the very end.', 'Shipping without checking the live site on a real phone.'],
        s: 'The capstone combines semantic HTML, responsive Grid and Flexbox layouts, tokens and themes, an accessible form, a CSS chessboard, performance, linting, testing and deployment into one published site.',
        q: [
          { k: 'mc', q: 'In what order should you usually build the capstone?', o: ['Content and HTML first, then tokens, layout and components', 'Colours and animations first, HTML last', 'Deploy first, then write HTML', 'Components first, then decide on the content'], a: 0, e: 'A solid HTML base makes every later layer easier and keeps the site accessible.' },
          {
            k: 'out',
            q: 'Which layer wins when two of these layers style the same property of the same element?',
            code: R`@layer reset, tokens, base, layout, components, utilities;`,
            o: ['utilities', 'reset', 'components', 'base'],
            a: 0,
            e: 'For normal declarations, the layer declared last wins.'
          },
          { k: 'fill', q: 'Mark the link to the current page in the navigation.', code: '<a href="index.html" aria-current="___">Home</a>', a: ['page'], e: '«aria-current="page"» is announced by screen readers and is handy to style with an attribute selector.' },
          {
            k: 'bug',
            code: R`<div class="board" role="img">
  <span>♔</span><span></span>
  <span></span><span>♖</span>
</div>`,
            a: 1,
            e: 'An element with role="img" needs an accessible name. Without aria-label (or aria-labelledby) a screen reader announces just "image", and the position is lost.',
            fix: '<div class="board" role="img" aria-label="White king on a2, white rook on b1">'
          },
          { k: 'mc', q: 'Which file should every published project include to explain itself to visitors and employers?', o: ['A README describing what it is and how it was built', 'A list of every CSS property used', 'A copy of the browser\'s cache', 'A .zip of the source'], a: 0, e: 'A clear README shows your thinking and is often read before the code.' }
        ],
        p: {
          task: 'Build and publish the chess club website described above. Share the live link and the repository link, and list the Lighthouse scores you reached.',
          code: R`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Your Club</title>
</head>
<body>
  <header><nav aria-label="Main"><a href="#" aria-current="page">Home</a></nav></header>
  <main><h1>Your Club</h1></main>
  <footer>© 2026</footer>
</body>
</html>`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which tool checks a page for accessibility problems automatically?', o: ['axe DevTools', 'Prettier', 'Git', 'npm'], a: 0, e: 'axe (and Lighthouse) catch many issues — but not all.' },
      { k: 'mc', q: 'position: fixed positions an element relative to…', o: ['The viewport', 'Its parent', 'The document top only when scrolled', 'The nearest flex container'], a: 0, e: 'It stays put while scrolling.' },
      { k: 'mc', q: 'Your team keeps arguing about indentation and quote style in reviews. What is the professional fix?', o: ['Adopt Prettier and run it on save and in CI', 'Ban CSS comments', 'Let the senior developer decide each time', 'Turn off syntax highlighting'], a: 0, e: 'A formatter settles style automatically, so reviews can focus on behaviour.' },
      {
        k: 'out',
        q: 'Stylelint runs with «declaration-block-no-duplicate-properties». How many problems does it report?',
        code: R`.square {
  background: #f0d9b5;
  width: 40px;
  background: #b58863;
}`,
        o: ['1', '0', '2', '4'],
        a: 0,
        e: '«background» appears twice in the same block; that is one duplicate.'
      },
      { k: 'fill', q: 'Tell Autoprefixer which browsers to support (the tool reads this list).', code: '"___": ["> 0.5%", "last 2 versions", "not dead"]', a: ['browserslist'], e: 'The «browserslist» key in package.json (or a .browserslistrc file) is shared by Autoprefixer and other tools.' },
      {
        k: 'bug',
        code: R`<head>
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Merriweather&display=swap">
  <link rel="stylesheet" href="css/style.css">
</head>`,
        a: 2,
        e: 'The policy only allows files from the site itself, so the Google Fonts stylesheet (and the font files it loads) are blocked. Allow those origins for styles and fonts.',
        fix: '  <meta http-equiv="Content-Security-Policy" content="default-src \'self\'; style-src \'self\' https://fonts.googleapis.com; font-src https://fonts.gstatic.com">'
      },
      { k: 'mc', q: 'What does Subresource Integrity (the integrity attribute) protect against?', o: ['A CDN file being changed by someone else', 'Slow networks', 'Missing alt text', 'Wrong file names'], a: 0, e: 'The browser compares the file with the hash and refuses it if they differ.' },
      { k: 'mc', q: 'Which host lets you set custom headers with a _headers file?', o: ['Netlify (and Cloudflare Pages)', 'GitHub Pages', 'Any USB stick', 'None of them'], a: 0, e: 'GitHub Pages does not support custom headers.' },
      {
        k: 'out',
        q: 'A visual regression test compares this page with its baseline. Which change makes the test fail?',
        code: R`<style>
  .title { color: #8b5a2b; margin-bottom: 16px; }
</style>
<h1 class="title">Puzzles</h1>`,
        o: ['Changing margin-bottom to 24px', 'Renaming the class in both places to .heading', 'Reformatting the CSS with Prettier', 'Adding a CSS comment'],
        a: 0,
        e: 'Only the margin change alters the pixels on screen; the others leave the rendering identical.'
      },
      {
        k: 'bug',
        code: R`<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Riverside Chess Club</title>
</head>`,
        a: 2,
        e: 'The page has no language. Screen readers may pronounce it with the wrong voice, and validators and axe report it. Add lang to the html element.',
        fix: '<html lang="en">'
      },
      { k: 'fill', q: 'Make an external link open in a new tab without giving the new page access to yours.', code: '<a href="https://lichess.org" target="_blank" rel="___">Lichess</a>', a: ['noopener', 'noopener noreferrer', 'noreferrer'], e: '«noopener» cuts the window.opener link. Modern browsers imply it for target="_blank", but adding it is harmless.' },
      { k: 'mc', q: 'An interviewer asks the difference between display: none and visibility: hidden. Which answer is right?', o: ['display: none removes the box from layout; visibility: hidden keeps its space but hides it', 'They are identical', 'visibility: hidden removes the space; display: none keeps it', 'display: none only works on images'], a: 0, e: 'Both hide the element from screen readers; only display: none removes its space.' },
      {
        k: 'out',
        q: 'What colour is the text of <p id="x" class="y">?',
        code: R`<style>
  .y.y.y { color: blue; }
  #x { color: red; }
  p.y { color: green; }
</style>
<p id="x" class="y">Mate</p>`,
        o: ['red', 'blue', 'green', 'black'],
        a: 0,
        e: 'One ID (1,0,0) beats three classes (0,3,0) and a class plus an element (0,1,1).'
      }
    ]
  });
})();
