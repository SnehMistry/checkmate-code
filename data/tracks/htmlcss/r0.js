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

### Try it on your computer
Save the code as «index.html» and double-click it — your browser opens it. No installation needed!`,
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
          }
        ],
        p: {
          task: 'Make a page with your name as a heading and a paragraph about your favourite chess piece.',
          code: R`<h1>Your Name</h1>
<p>My favourite piece is the knight because it can jump.</p>`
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
- «<img>» needs **alt text**, which describes the image for screen-reader users and appears if the image fails to load.`,
        m: ['Missing alt text on images.', 'Picking heading levels for their size instead of their meaning (use CSS for size).', 'Link text like \'click here\' — describe the destination instead.'],
        s: 'Use headings, paragraphs, strong/em, lists, links (a href) and images (img with alt) to structure content.',
        q: [
          { k: 'mc', q: 'What is the alt attribute on an image for?', o: ['Describing the image for people who cannot see it', 'Making it load faster', 'Adding a border', 'Setting the file type'], a: 0, e: 'Screen readers read alt text aloud.' },
          { k: 'mc', q: 'Which element makes a numbered list?', o: ['<ol>', '<ul>', '<li>', '<nl>'], a: 0, e: 'ol = ordered list.' },
          { k: 'fill', q: 'Make a link to example.com.', code: '<a ___="https://example.com">Example</a>', a: ['href'], e: 'href = hypertext reference.' }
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
          { k: 'mc', q: 'What is the minimum WCAG contrast ratio for normal text?', o: ['4.5:1', '2:1', '10:1', '1:1'], a: 0, e: 'Level AA asks for 4.5:1.' }
        ],
        p: {
          task: 'Style a heading and two paragraphs using a dark wood background and ivory text.',
          code: R`<style>
  body { background: #3b2416; color: #f5ecd9; font-family: sans-serif; }
</style>
<h1>My Club</h1>
<p>We meet every Friday.</p>`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which tag gives the browser tab its text?', o: ['<title>', '<h1>', '<header>', '<tab>'], a: 0, e: 'The title lives in the head.' },
      { k: 'mc', q: 'What does CSS stand for?', o: ['Cascading Style Sheets', 'Computer Style System', 'Creative Styling Syntax', 'Colour Style Sheets'], a: 0, e: 'Cascading Style Sheets.' }
    ]
  });
})();
