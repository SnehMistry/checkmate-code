/* HTML & CSS — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('htmlcss', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Your first web page',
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

### Where HTML and CSS are used today
Every website you visit is HTML and CSS underneath, from news sites to online chess boards. They are also used in e-mails, e-books (EPUB), desktop apps built with Electron (VS Code, Discord) and many phone apps. They are not programming languages in the strict sense: HTML *describes* content and CSS *describes* style, and the browser does the rest.

### A second page
Pages can be tiny. This one has two headings and a short list of moves:

~~~html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Scholar's Mate</title>
  </head>
  <body>
    <h1>Scholar's Mate</h1>
    <h2>The moves</h2>
    <p>1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#</p>
  </body>
</html>
~~~

### Try it on your computer
Save the code as «index.html» and double-click it — your browser opens it. No installation needed! Any plain text editor works; **VS Code** is a free, popular choice.`,
        m: ['Forgetting to close tags like </p>.', 'Leaving out <!doctype html>, which can put browsers into old \'quirks mode\'.', 'Missing the viewport meta tag, so the page looks tiny on phones.'],
        s: 'HTML structures content with elements and attributes; a page has a head (information) and a body (content).',
        q: [
          { k: 'mc', q: 'Which part of the page holds the visible content?', o: ['<body>', '<head>', '<title>', '<meta>'], a: 0, e: 'The head holds metadata; the body holds content.' },
          { k: 'fill', q: 'Close the paragraph.', code: '<p>Castle early.___', a: ['</p>'], e: 'Closing tags start with a slash.' },
          {
            k: 'bug',
            code: R`<!doctype html>
<html lang="en">
<head><title>Chess</title></head>
<body>
<h1>Openings</h2>
</body>
</html>`,
            a: 5,
            e: 'An <h1> must be closed with </h1>, not </h2>.',
            fix: '<h1>Openings</h1>'
          },
          {
            k: 'out',
            q: 'What text appears on the browser tab for this page?',
            code: R`<!doctype html>
<html lang="en">
  <head><title>Endgame Club</title></head>
  <body><h1>Welcome, players!</h1></body>
</html>`,
            o: ['Endgame Club', 'Welcome, players!', 'index.html', 'Nothing'],
            a: 0,
            e: 'The tab shows the text of the «<title>» element in the head. The «<h1>» appears on the page itself.'
          },
          { k: 'mc', q: 'What does CSS control?', o: ['How the page looks: colours, sizes, layout', 'What the page means: headings and paragraphs', 'The web server', 'The internet connection'], a: 0, e: 'HTML gives structure and meaning; CSS gives the looks.' },
          { k: 'fill', q: 'Tell the browser the page is written in English.', code: '<html ___="en">', a: ['lang'], e: 'The «lang» attribute helps screen readers pronounce words and helps translation tools.' }
        ],
        p: {
          task: 'Make a page with your name as a heading and a paragraph about your favourite chess piece.',
          code: R`<h1>Your Name</h1>
<p>My favourite piece is the knight because it can jump.</p>`
        }
      },
      {
        t: 'Elements, attributes and the page skeleton',
        b: R`
An **element** usually has three parts: an opening tag, some content and a closing tag. An **attribute** adds extra information to the opening tag, written as «name="value"».

~~~html
<p class="tip" title="Hover me!">Knights love <strong>outposts</strong>.</p>
<!-- A comment: the browser ignores this line. -->
<p>Line one<br>Line two (the br element makes a line break)</p>
<hr>
<p>The hr element above draws a dividing line.</p>
~~~

### Nesting
Elements can sit inside other elements, like boxes in boxes. The **last one opened is the first one closed**:

- Right: «<p>The <strong>queen</strong> moves.</p>»
- Wrong: «<p>The <strong>queen</p></strong>»

### Void elements
Some elements have no content and **no closing tag**: «<br>», «<hr>», «<img>», «<input>», «<meta>» and «<link>».

### The skeleton, line by line
- «<!doctype html>» says "this is modern HTML".
- «<html lang="en">» wraps everything.
- «<head>» holds the «<meta charset="utf-8">» (so symbols like ♔ show correctly), the viewport tag and the «<title>».
- «<body>» holds everything you see.

### Spaces and special characters
The browser squashes runs of spaces and new lines into **one space**. To show characters that HTML uses itself, write **entities**:

~~~html
<p>Rook      takes
   pawn.</p>                         <!-- shows: Rook takes pawn. -->
<p>5 &lt; 8 and Tom &amp; Jerry</p>  <!-- shows: 5 < 8 and Tom & Jerry -->
<p>&copy; 2026 Chess Club</p>        <!-- shows: © 2026 Chess Club -->
~~~`,
        m: ['Closing nested elements in the wrong order.', 'Writing a closing tag for a void element, such as </br> or </img>.', 'Forgetting the closing quote of an attribute value, which swallows the text after it.'],
        s: 'Elements have opening tags, content and closing tags; attributes add details; nest elements properly; void elements have no closing tag; spaces collapse and entities show special characters.',
        q: [
          { k: 'mc', q: 'Which of these is a void element (no closing tag)?', o: ['<br>', '<p>', '<div>', '<li>'], a: 0, e: '«<br>» has no content, so it never needs «</br>».' },
          {
            k: 'out',
            q: 'What text does the browser show?',
            code: R`<p>Knight     to
      f3</p>`,
            o: ['Knight to f3', 'Knight     to f3', 'Knightto f3', 'Knight to\nf3'],
            a: 0,
            e: 'Spaces and line breaks in the source collapse into single spaces.'
          },
          {
            k: 'out',
            q: 'What text does the browser show?',
            code: R`<p>3 &lt; 5 &amp;&amp; 5 &gt; 3</p>`,
            o: ['3 < 5 && 5 > 3', '3 &lt; 5 &amp;&amp; 5 &gt; 3', '3 5 5 3', 'Nothing: it is invalid'],
            a: 0,
            e: '«&lt;» becomes <, «&gt;» becomes > and «&amp;» becomes &.'
          },
          { k: 'fill', q: 'Show a less-than sign safely.', code: '<p>3 ___ 5</p>', a: ['&lt;', '&#60;'], e: 'The entity «&lt;» stands for the < character.' },
          {
            k: 'bug',
            code: R`<nav>
  <a href="index.html">Home</a>
  <a href="lessons.html>Lessons</a>
  <a href="puzzles.html">Puzzles</a>
</nav>`,
            a: 3,
            e: 'The href value has no closing quote, so the browser reads everything up to the next quote as the URL and the link text disappears.',
            fix: '  <a href="lessons.html">Lessons</a>'
          },
          { k: 'mc', q: 'Where are attributes written?', o: ['Inside the opening tag', 'Inside the closing tag', 'Between the tags', 'In the head only'], a: 0, e: 'For example «<a href="...">»: the attribute lives in the opening tag.' }
        ],
        p: {
          task: 'Write a paragraph about a famous game that uses <strong>, <em>, a line break and the © entity.',
          code: R`<p>The <strong>Immortal Game</strong> was played in <em>1851</em>.<br>
White sacrificed both rooks!</p>
<p>&copy; Your Name</p>`
        }
      },
      {
        t: 'Text, links and images',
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
- «<img>» needs **alt text**, which describes the image for screen-reader users and appears if the image fails to load.

### More text elements
~~~html
<blockquote>
  <p>Chess is the struggle against error.</p>
</blockquote>
<p>— Johannes Zukertort (attributed)</p>
<p>Type <code>e4</code> to play the King's Pawn.</p>
<p>Your <mark>best move</mark> is highlighted.</p>
<p><small>Rules may vary in local clubs.</small></p>
~~~
- «<blockquote>» is a long quotation, «<code>» is a piece of code, «<mark>» highlights, «<small>» is fine print.`,
        m: ['Missing alt text on images.', 'Picking heading levels for their size instead of their meaning (use CSS for size).', 'Link text like \'click here\' — describe the destination instead.'],
        s: 'Use headings, paragraphs, strong/em, lists, links (a href) and images (img with alt) to structure content.',
        q: [
          { k: 'mc', q: 'What is the alt attribute on an image for?', o: ['Describing the image for people who cannot see it', 'Making it load faster', 'Adding a border', 'Setting the file type'], a: 0, e: 'Screen readers read alt text aloud.' },
          { k: 'mc', q: 'Which element makes a numbered list?', o: ['<ol>', '<ul>', '<li>', '<nl>'], a: 0, e: 'ol = ordered list.' },
          { k: 'fill', q: 'Make a link to example.com.', code: '<a ___="https://example.com">Example</a>', a: ['href'], e: 'href = hypertext reference.' },
          {
            k: 'out',
            q: 'Which marker appears before «Nf3»?',
            code: R`<ol>
  <li>e4</li>
  <li>e5</li>
  <li>Nf3</li>
</ol>`,
            o: ['3.', '1.', 'a bullet •', 'Nothing'],
            a: 0,
            e: 'An ordered list numbers its items 1., 2., 3. by default.'
          },
          {
            k: 'bug',
            code: R`<h2>Final position</h2>
<img src="final-position.png" width="400" height="400">
<p>White resigned after move 41.</p>`,
            a: 2,
            e: 'The image has no alt attribute, so screen-reader users get no description (and many readers announce the file name instead).',
            fix: '<img src="final-position.png" alt="Final position: Black queen checks the white king on h1" width="400" height="400">'
          }
        ],
        p: {
          task: 'Create a list of the six chess pieces with their values, and a link to a chess website.',
          code: R`<h2>Piece values</h2>
<ul>
  <li>Pawn: 1</li>
</ul>`
        }
      },
      {
        t: 'Links and file paths',
        b: R`
A link's «href» can point to three kinds of place.

1. **Absolute URL** — a full address with the scheme: «https://lichess.org».
2. **Relative path** — a file near the current page: «openings.html», «css/style.css», «../index.html».
3. **Fragment** — a spot on a page, written with «#» and an element's «id».

~~~html
<nav>
  <a href="#rules">Rules</a> ·
  <a href="#tips">Tips</a> ·
  <a href="mailto:coach@example.com">E-mail the coach</a>
</nav>

<h2 id="rules">Rules</h2>
<p>Each side starts with 16 pieces.</p>

<h2 id="tips">Tips</h2>
<p>Castle early and connect your rooks.</p>

<p><a href="https://lichess.org" target="_blank" rel="noopener">Play online (opens a new tab)</a></p>
~~~

### Relative paths, step by step
Imagine this folder:

~~~text
site/
  index.html
  css/style.css
  lessons/
    openings.html
    endgames.html
~~~

Inside «lessons/openings.html» these links work:

~~~html
<a href="endgames.html">Endgames</a>       <!-- same folder -->
<a href="../index.html">Home</a>           <!-- ".." means "go up one folder" -->
<link rel="stylesheet" href="../css/style.css">
~~~

### Good habits
- Write link text that makes sense on its own: "Read the endgame guide", not "click here".
- «target="_blank"» opens a new tab. Say so in the text, because it surprises people. Modern browsers add «rel="noopener"» behaviour automatically, but writing it does no harm and protects older browsers.
- «mailto:» opens an e-mail program and «tel:» starts a phone call on phones.`,
        m: ['Writing «www.example.com» without «https://», which the browser treats as a relative file path.', 'Mixing up «/» (the site root) and «../» (the parent folder).', 'Fragment links whose id does not match exactly — ids are case-sensitive.'],
        s: 'Links use absolute URLs for other sites, relative paths for your own files (.. goes up a folder) and #fragments to jump to an id on a page.',
        q: [
          { k: 'mc', q: 'From «lessons/openings.html», which href reaches «index.html» in the folder above?', o: ['../index.html', './index.html', 'index.html', '/lessons/index.html'], a: 0, e: '«..» means the parent folder.' },
          {
            k: 'out',
            q: 'The page «https://club.example/lessons/openings.html» has this link. Which address does it open?',
            code: R`<a href="endgames.html">Endgames</a>`,
            o: ['https://club.example/lessons/endgames.html', 'https://club.example/endgames.html', 'https://endgames.html', 'https://club.example/lessons/openings.html#endgames'],
            a: 0,
            e: 'A relative path is resolved from the folder of the current page, which is «/lessons/».'
          },
          { k: 'fill', q: 'Jump to the element with id="rules" on the same page.', code: '<a href="___">Rules</a>', a: ['#rules'], e: 'A fragment link is «#» followed by the id.' },
          {
            k: 'bug',
            code: R`<p>Useful sites:</p>
<a href="https://lichess.org">Lichess</a>
<a href="www.chess.com">Chess.com</a>`,
            a: 3,
            e: 'Without «https://» the browser treats «www.chess.com» as a file in the current folder, so the link is broken.',
            fix: '<a href="https://www.chess.com">Chess.com</a>'
          },
          { k: 'mc', q: 'What does «<a href="mailto:coach@example.com">» do when clicked?', o: ['Opens the visitor\'s e-mail program addressed to the coach', 'Sends an e-mail immediately', 'Downloads a file', 'Opens a page called mailto'], a: 0, e: '«mailto:» links start a new e-mail; nothing is sent until the visitor presses send.' },
          { k: 'mc', q: 'Which link text is the most helpful?', o: ['Read the endgame guide', 'Click here', 'Link', 'More'], a: 0, e: 'Screen-reader users often jump from link to link, so the text should describe the destination.' }
        ],
        p: {
          task: 'Make a page with three sections (Openings, Middlegame, Endgame) and a menu at the top that jumps to each one.',
          code: R`<nav><a href="#openings">Openings</a></nav>
<h2 id="openings">Openings</h2>
<p>Control the centre.</p>`
        }
      },
      {
        t: 'Images and figures',
        b: R`
### Picking a format
- **JPEG** — photos.
- **PNG** — screenshots and pictures with transparency.
- **SVG** — drawings made of shapes (icons, logos, diagrams). It stays sharp at any size.
- **WebP** and **AVIF** — modern formats that are much smaller; all current browsers support them.

### A good image tag
~~~html
<figure>
  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/ChessSet.jpg/320px-ChessSet.jpg"
       alt="A wooden chess set in the starting position"
       width="320" height="213">
  <figcaption>The starting position: 32 pieces, 64 squares.</figcaption>
</figure>
~~~
- «src» is the file, «alt» is the text alternative.
- «width» and «height» (plain numbers, in pixels) let the browser **reserve space** before the picture loads, so the text does not jump.
- «<figure>» groups an image with its caption, «<figcaption>».
- A purely decorative image gets an **empty** alt: «alt=""». Then screen readers skip it.

### Drawing with SVG right inside HTML
~~~html
<svg width="160" height="160" viewBox="0 0 8 8" role="img" aria-label="A 2 by 2 corner of a chessboard">
  <rect width="8" height="8" fill="#f0d9b5"/>
  <rect width="4" height="4" fill="#b58863"/>
  <rect x="4" y="4" width="4" height="4" fill="#b58863"/>
</svg>
~~~
«viewBox="0 0 8 8"» says the drawing is 8 units wide, and the browser scales it to 160 pixels.

### Writing alt text
Describe what matters *in this context*. For a puzzle, "White to move: queen on d1, king on g1" helps more than "a chessboard".`,
        m: ['Using huge photos straight from a camera (several megabytes) for a small picture.', 'Leaving out width and height, so the page jumps as images load.', 'Writing alt text like "image" or the file name.'],
        s: 'Choose the right format (JPEG, PNG, SVG, WebP/AVIF), always give alt plus width and height, use figure/figcaption for captions and alt="" for decoration.',
        q: [
          { k: 'mc', q: 'Which format stays sharp at any size and suits a logo?', o: ['SVG', 'JPEG', 'PNG', 'GIF'], a: 0, e: 'SVG describes shapes, not pixels, so it scales perfectly.' },
          { k: 'mc', q: 'Why give an image width and height attributes?', o: ['The browser reserves space, so the layout does not jump', 'It downloads faster', 'It is required to show the image', 'It adds a border'], a: 0, e: 'Without them the browser only learns the size after the download.' },
          { k: 'fill', q: 'This divider is decorative. Complete the attribute so screen readers skip it.', code: '<img src="divider.svg" ___="">', a: ['alt'], e: 'An empty alt («alt=""») tells assistive technology to ignore the image.' },
          {
            k: 'out',
            q: 'What does this draw?',
            code: R`<svg width="100" height="100" viewBox="0 0 10 10">
  <circle cx="5" cy="5" r="5" fill="black"/>
</svg>`,
            o: ['A black circle filling a 100×100 pixel box', 'A black circle 5 pixels wide', 'A black square', 'Nothing, because circles need a stroke'],
            a: 0,
            e: 'The circle has radius 5 in a 10-unit viewBox, so it fills the box, which is scaled to 100 pixels.'
          },
          {
            k: 'bug',
            code: R`<figure>
  <img href="king.png" alt="The white king" width="200" height="200">
  <figcaption>The most important piece.</figcaption>
</figure>`,
            a: 2,
            e: 'Images take their file from «src». «href» means nothing on «<img>», so no picture loads.',
            fix: '  <img src="king.png" alt="The white king" width="200" height="200">'
          }
        ],
        p: {
          task: 'Add a figure with an image (any image URL or an inline SVG) and a caption. Write useful alt text.',
          code: R`<figure>
  <svg width="120" height="120" viewBox="0 0 2 2" role="img" aria-label="Four squares of a chessboard">
    <rect width="2" height="2" fill="#f0d9b5"/><rect width="1" height="1" fill="#b58863"/><rect x="1" y="1" width="1" height="1" fill="#b58863"/>
  </svg>
  <figcaption>Four squares.</figcaption>
</figure>`
        }
      },
      {
        t: 'Styling with CSS',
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

### Anatomy of a rule
~~~css
/* selector    property  value */
   h1, h2    { color:    navy;  margin: 0; }
/* A comma-separated list styles several selectors at once.
   Each declaration ends with a semicolon. */
~~~

### Where to put CSS
1. Best: a separate file linked in the head — «<link rel="stylesheet" href="styles.css">».
2. A «<style>» element (as above).
3. Inline «style="..."» attributes — avoid them except for quick tests.

### Colours
Names («gold»), hex («#8b5a2b»), «rgb(139 90 43)» or «hsl(30 52% 36%)». Check **contrast** so text is readable — WCAG asks for at least 4.5:1 for normal text.`,
        m: ['Forgetting the semicolon between properties.', 'Using IDs for styling everything (classes are reusable).', 'Low-contrast text colours.'],
        s: 'CSS rules are selector { property: value; }. Use classes for reusable styles, put CSS in a separate file, and keep contrast high.',
        q: [
          { k: 'mc', q: 'Which selector targets elements with class="tip"?', o: ['.tip', '#tip', 'tip', '*tip'], a: 0, e: 'A dot selects a class; # selects an id.' },
          {
            k: 'bug',
            code: R`h1 {
  color: navy
  font-size: 2rem;
}`,
            a: 2,
            e: 'The semicolon after «navy» is missing, so the browser cannot read the next declaration.',
            fix: '  color: navy;'
          },
          { k: 'mc', q: 'What is the minimum WCAG contrast ratio for normal text?', o: ['4.5:1', '2:1', '10:1', '1:1'], a: 0, e: 'Level AA asks for 4.5:1.' },
          {
            k: 'out',
            q: 'What colour is the paragraph text?',
            code: R`<style>
  p { color: red; }
  p { color: blue; }
</style>
<p>Check!</p>`,
            o: ['blue', 'red', 'purple', 'black'],
            a: 0,
            e: 'Both rules are equally specific, so the one that comes later wins.'
          },
          { k: 'fill', q: 'Link an external stylesheet.', code: '<link rel="___" href="styles.css">', a: ['stylesheet'], e: '«rel="stylesheet"» tells the browser the linked file is CSS.' }
        ],
        p: {
          task: 'Style a heading and two paragraphs using a dark wood background and ivory text.',
          code: R`<style>
  body { background: #3b2416; color: #f5ecd9; font-family: sans-serif; }
</style>
<h1>My Club</h1>
<p>We meet every Friday.</p>`
        }
      },
      {
        t: 'Exploring pages with DevTools',
        b: R`
Every desktop browser has **developer tools** (DevTools) built in. They let you look inside any page and change it live — like analysing a game move by move.

### Opening them
- Press **F12**, or **Ctrl+Shift+I** (Windows/Linux) or **Cmd+Option+I** (Mac).
- Or right-click an element and choose **Inspect**.

### The panels you will use first
- **Elements** (called **Inspector** in Firefox) shows the page as a live tree. Click any element to select it.
- **Styles** lists every CSS rule that applies to the selected element. A property with a **line through it** was overridden by another rule.
- **Computed** shows the final values and a diagram of the box: content, padding, border and margin.
- **Device toolbar** (the phone icon) shows how the page looks on a phone.

Try it on this page:

~~~html
<style>
  p { color: crimson; }
  .calm { color: seagreen; }
</style>
<p class="calm">Inspect me! The red rule is crossed out in DevTools.</p>
<p>I am red, because only the p rule applies to me.</p>
~~~

### A trick for seeing every box
Paste this rule into the Styles panel (or a «<style>» element) to outline every element on the page. It is the quickest way to see what is going on:

~~~css
* { outline: 1px solid red; }
~~~
«outline» is drawn *outside* the box and takes no space, so it does not move anything, unlike «border».

### Changes are temporary
Everything you change in DevTools disappears when you reload. When you find a fix, copy it into your own file. Also, «View page source» shows the file the server sent; the Elements panel shows the page *after* the browser has fixed mistakes and run scripts.`,
        m: ['Making fixes in DevTools and forgetting to copy them into the real file.', 'Debugging with border instead of outline, which changes the size of boxes.', 'Ignoring the crossed-out properties that explain why a style does not apply.'],
        s: 'DevTools (F12) let you inspect elements, see which CSS rules win, view the box model and test changes live — but changes vanish on reload.',
        q: [
          { k: 'mc', q: 'In the DevTools Styles pane, what does a crossed-out property mean?', o: ['Another rule overrides it', 'It has a typo', 'It is deprecated', 'It will apply after reload'], a: 0, e: 'Crossed-out declarations lost the cascade to another rule. (Invalid ones usually show a warning icon too.)' },
          { k: 'mc', q: 'You fix a colour in DevTools and reload the page. What happens?', o: ['The fix is gone; you must put it in your file', 'The fix is saved automatically', 'The browser asks to save it', 'The page breaks'], a: 0, e: 'DevTools edits only change the page in memory.' },
          {
            k: 'out',
            q: 'What colour is the text?',
            code: R`<style>
  .calm { color: seagreen; }
  p { color: crimson; }
</style>
<p class="calm">Inspect me</p>`,
            o: ['seagreen', 'crimson', 'black', 'a mix of both'],
            a: 0,
            e: 'A class selector is more specific than an element selector, so it wins even though it comes first.'
          },
          { k: 'fill', q: 'Show every box without changing any sizes.', code: '* { ___: 1px solid red; }', a: ['outline'], e: '«outline» is drawn outside the box and takes up no space.' },
          { k: 'mc', q: 'Which keyboard shortcut opens DevTools in most desktop browsers?', o: ['F12', 'F5', 'Ctrl+P', 'Esc'], a: 0, e: 'F12 (or Cmd+Option+I on a Mac). F5 reloads the page.' }
        ],
        p: {
          task: 'Open DevTools on this lesson, select a heading, change its colour in the Styles pane and look at its box in the Computed tab.',
          code: R`<style>
  h1 { color: #8b5a2b; padding: 10px; border: 3px solid gold; margin: 20px; }
</style>
<h1>Inspect my box</h1>`
        }
      },
      {
        t: 'When things go wrong: fixing HTML and CSS mistakes',
        b: R`
HTML and CSS almost never show error messages. The browser **quietly recovers** and does its best, so a mistake shows up as a page that looks wrong rather than a crash.

### How CSS recovers
If a declaration is invalid, the browser **skips that one declaration** and carries on with the next:

~~~css
.board {
  width: 320;          /* ignored: a length needs a unit, like 320px */
  colr: navy;          /* ignored: misspelt property */
  margin: 10 px;       /* ignored: no space allowed between number and unit */
  background: wheat;   /* applied */
}
~~~
The only length that may skip its unit is «0».

### How HTML recovers
~~~html
<!-- Mistakes the browser silently repairs, but you should not rely on -->
<p>First paragraph
<p>Second paragraph</p>
<ul>
  <li>Pawn
  <li>Knight
</ul>
<!-- A real problem: an unclosed attribute quote eats the content -->
<p class="note>This text never appears</p>
<p>Recovered here.</p>
~~~
Some closing tags (like «</p>» and «</li>») are officially optional, but writing them keeps things clear.

### Your error-hunting kit
1. **The W3C Markup Validation Service** (validator.w3.org) lists HTML errors with line numbers.
2. **DevTools** shows invalid CSS with a warning icon and crossed-out text.
3. **Your editor**: VS Code highlights many mistakes as you type.
4. Read your code from the top: a missing «>» or quote often breaks everything after it.

### Watch out for "smart quotes"
Word processors turn «"» into curly quotes. HTML and CSS only understand straight quotes, so always write code in a code editor.`,
        m: ['Leaving off units: «width: 300» is ignored.', 'Typing code in a word processor, which inserts curly quotes.', 'Assuming no error message means no error — run the validator.'],
        s: 'Browsers do not crash on HTML or CSS mistakes; they skip invalid CSS declarations and repair HTML. Find problems with the W3C validator, DevTools and careful reading.',
        q: [
          { k: 'mc', q: 'What does a browser do with an invalid CSS declaration?', o: ['Ignores that declaration and continues', 'Stops reading the whole stylesheet', 'Shows an error on the page', 'Refuses to load the page'], a: 0, e: 'CSS is designed to skip what it does not understand, one declaration at a time.' },
          {
            k: 'out',
            q: 'How wide is the box?',
            code: R`<style>
  div { width: 200px; }
  .box { width: 300; }
</style>
<div class="box">Board</div>`,
            o: ['200px', '300px', '300 characters', 'The full page width'],
            a: 0,
            e: '«300» has no unit, so that declaration is invalid and ignored. The «div» rule still sets 200px.'
          },
          { k: 'fill', q: 'Make this a valid width of 300 pixels.', code: '.box { width: 300___; }', a: ['px'], e: 'Lengths other than 0 need a unit.' },
          {
            k: 'bug',
            code: R`.square {
  width: 40px;
  height: 40 px;
  background: #b58863;
}`,
            a: 3,
            e: 'There must be no space between a number and its unit, so «40 px» is invalid and the height is ignored.',
            fix: '  height: 40px;'
          },
          { k: 'mc', q: 'Which free tool lists HTML errors with line numbers?', o: ['The W3C Markup Validation Service', 'Google Translate', 'Lighthouse only', 'The browser address bar'], a: 0, e: 'validator.w3.org checks your HTML against the standard.' }
        ],
        p: {
          task: 'This snippet has three mistakes. Find and fix them, then check the result with the W3C validator.',
          code: R`<style>
  h1 { color: navy, font-size: 32px; }
  p { margin: 10 px; }
</style>
<h1>Fix me</h1>
<p class="intro>The rook is worth five points.</p>`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which tag gives the browser tab its text?', o: ['<title>', '<h1>', '<header>', '<tab>'], a: 0, e: 'The title lives in the head.' },
      { k: 'mc', q: 'What does CSS stand for?', o: ['Cascading Style Sheets', 'Computer Style System', 'Creative Styling Syntax', 'Colour Style Sheets'], a: 0, e: 'Cascading Style Sheets.' },
      { k: 'mc', q: 'Which meta tag makes pages display at the right size on phones?', o: ['<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta charset="utf-8">', '<meta name="mobile" content="yes">', '<meta name="size" content="phone">'], a: 0, e: 'The viewport tag tells mobile browsers to use the device width.' },
      {
        k: 'out',
        q: 'What text does the browser show?',
        code: R`<p>Bishop &amp; Knight&nbsp;mate</p>`,
        o: ['Bishop & Knight mate', 'Bishop &amp; Knight&nbsp;mate', 'Bishop Knight mate', 'Bishop & Knight&nbsp;mate'],
        a: 0,
        e: '«&amp;» shows an ampersand and «&nbsp;» shows a non-breaking space.'
      },
      { k: 'fill', q: 'Insert a line break inside the paragraph.', code: '<p>Line one___Line two</p>', a: ['<br>', '<br/>', '<br />'], e: '«<br>» is a void element that breaks the line.' },
      {
        k: 'bug',
        code: R`<ul>
  <li>King</li>
  <li>Queen</li>
<ul>`,
        a: 4,
        e: 'The list is never closed: line 4 opens a second list instead of writing the closing tag.',
        fix: '</ul>'
      },
      { k: 'mc', q: 'A page at «/club/news/index.html» links to «../join.html». Which file opens?', o: ['/club/join.html', '/club/news/join.html', '/join.html', '/club/news/../index.html'], a: 0, e: '«..» goes up one folder, from «news» to «club».' },
      {
        k: 'bug',
        code: R`<h2 id="openings">Openings</h2>
<p>Learn the Ruy Lopez.</p>
<a href="openings">Back to Openings</a>`,
        a: 3,
        e: 'A link to an id on the same page needs the # sign. Without it the browser looks for a file called «openings».',
        fix: '<a href="#openings">Back to Openings</a>'
      },
      { k: 'mc', q: 'Which image format is best for a photograph on a modern site?', o: ['WebP or AVIF (or JPEG)', 'SVG', 'BMP', 'TXT'], a: 0, e: 'Photos compress well as WebP, AVIF or JPEG. SVG is for shapes.' },
      { k: 'fill', q: 'Group an image with its caption.', code: '<figure>\n  <img src="board.png" alt="Opening position">\n  <___>The opening position.</figcaption>\n</figure>', a: ['figcaption'], e: '«<figcaption>» is the caption inside a «<figure>».' },
      {
        k: 'out',
        q: 'What colour is the heading?',
        code: R`<style>
  h1 { color: green; }
  h1 { color: orange; }
</style>
<h1 style="color: purple">Mate in two</h1>`,
        o: ['purple', 'orange', 'green', 'black'],
        a: 0,
        e: 'An inline style attribute beats rules from a stylesheet.'
      },
      { k: 'mc', q: 'Where can you see which CSS rules apply to an element and which were overridden?', o: ['The Styles pane in DevTools', 'View page source', 'The browser history', 'The address bar'], a: 0, e: 'DevTools lists every matching rule and crosses out the ones that lost.' },
      {
        k: 'bug',
        code: R`p {
  color: #2b1d0e;
  font-size: 18;
  line-height: 1.5;
}`,
        a: 3,
        e: 'A font size needs a unit. «18» is invalid and ignored, so the text keeps its default size.',
        fix: '  font-size: 18px;'
      }
    ]
  });
})();
