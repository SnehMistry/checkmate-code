/* JavaScript — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('javascript', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'What is code? Your first JavaScript',
        b: R`
A **program** is a list of instructions. JavaScript was created in 1995 to make web pages interactive, and today it runs in every browser and (with Node.js) on servers too.

«console.log()» prints a value to the **console** — a text panel developers use to see what their code is doing.

~~~javascript
console.log("Hello, World!");
console.log("Every grandmaster was once a pawn.");
// Two slashes start a comment. JavaScript ignores it.
console.log(2 + 3); // 5
/* Multi-line
   comments look like this */
~~~

You can print several values at once by separating them with commas. «console.log» puts a space between them:

~~~javascript
console.log("Move", 1, "is", "e4");   // Move 1 is e4
console.log("8 * 8 =", 8 * 8);         // 8 * 8 = 64
console.log();                         // an empty line
console.log("Ready to play!");
~~~

Press **▶ Run**. In any browser you can also open the real console with F12 (or ⌥⌘J on a Mac) and type code there.

Statements usually end with a semicolon «;». JavaScript can often add them automatically, but writing them is clearer.`,
        m: ['Forgetting quotes around text: «console.log(Hello)» looks for a variable named Hello.', 'Writing «Console.log» — JavaScript is case-sensitive.', 'Missing the closing parenthesis or quote.'],
        s: 'Programs are instructions run in order. «console.log()» prints values; «//» and «/* */» are comments.',
        q: [
          {
            k: 'out',
            code: R`console.log("e4");
console.log(4 + 4);`,
            o: ['e4\n8', 'e4 8', '"e4"\n4 + 4', 'Error'],
            a: 0,
            e: 'Each console.log prints on its own line; 4 + 4 is evaluated to 8.'
          },
          { k: 'mc', q: 'Where does «console.log» output appear in a browser?', o: ['In the developer console', 'On the page as a heading', 'In a popup', 'In the address bar'], a: 0, e: 'console.log writes to the developer tools console, not the page.' },
          { k: 'fill', q: 'Complete the line to print «Check!».', code: 'console.___("Check!");', a: ['log'], e: '«console.log» prints a value.' },
          { k: 'out', code: R`console.log("Rank", 8, "File", "h");`, o: ['Rank 8 File h', 'Rank8Fileh', 'Rank, 8, File, h', '"Rank" 8 "File" "h"'], a: 0, e: 'Values separated by commas are printed with one space between them, and strings appear without quotes.' },
          { k: 'mc', q: 'What does JavaScript do with a line that starts with «//»?', o: ['Ignores it: it is a comment', 'Prints it', 'Treats it as an error', 'Runs it twice'], a: 0, e: '«//» starts a comment that lasts to the end of the line. It is a note for humans.' },
          {
            k: 'bug',
            code: R`console.log("White to move");
Console.log("Black to move");
console.log("Draw?");`,
            a: 2,
            e: 'JavaScript is case-sensitive. «Console» with a capital C does not exist, so this line throws a ReferenceError.',
            fix: 'console.log("Black to move");'
          }
        ],
        p: {
          task: 'Print your name and your favourite piece on two lines.',
          code: R`console.log("Your name");
console.log("Bishop");`
        }
      },
      {
        t: 'Where JavaScript runs today',
        b: R`
JavaScript started life inside web browsers, but today it runs almost everywhere:

- **Browsers** (Chrome, Firefox, Safari, Edge) run it to make pages interactive. Every browser has it built in, so there is nothing to install.
- **Node.js** runs JavaScript outside the browser: web servers, command-line tools and build tools. Newer runtimes called **Deno** and **Bun** do the same job.
- **Apps**: React Native builds phone apps, and Electron builds desktop apps (VS Code and Discord are built with it).

A **runtime** is the program that reads and runs your code. Each runtime adds its own extras: a browser gives you the web page, Node.js gives you files and the network. The core language is the same everywhere.

### Three ways to start
1. Press **▶ Run** on this site (your code runs in a browser Web Worker).
2. Open your browser console with F12 and type code there.
3. Install Node.js (choose the **LTS** version from nodejs.org), save a file and run it:

~~~bash
node --version     # check that Node.js is installed
node hello.js      # run a file
node               # start the REPL: type code, see answers; .exit to leave
~~~

Here is a first file, «hello.js»:

~~~javascript
// hello.js
const opening = "Italian Game";
console.log("Hello from JavaScript!");
console.log("Today I will study the " + opening);
~~~

### Code that only works in one place
Some features belong to one runtime. «document» (the web page) exists only in a browser; «process» (the running program) exists only in Node.js:

~~~javascript norun
// Node.js only
console.log(process.version);   // for example v22.11.0
console.log(process.platform);  // for example linux, darwin or win32
~~~

~~~javascript
// Works everywhere: the core language
const pieces = 32;
console.log("A chess game starts with", pieces, "pieces");
console.log(typeof document); // "undefined" here: no web page in a worker
~~~`,
        m: ['Thinking JavaScript and Java are related. They only share part of a name.', 'Using browser-only things like «document» in Node.js, or Node-only things like «process» in a browser.', 'Installing the "Current" Node.js when you are learning: the LTS (long-term support) version is the stable choice.'],
        s: 'JavaScript runs in every browser and, through Node.js, Deno and Bun, on servers and computers. The core language is the same; each runtime adds its own extras. Run files with «node file.js».',
        q: [
          { k: 'mc', q: 'What is Node.js?', o: ['A runtime that runs JavaScript outside the browser', 'A different programming language', 'A web browser', 'A text editor'], a: 0, e: 'Node.js takes the JavaScript engine from Chrome (V8) and lets it run on servers and computers.' },
          { k: 'fill', q: 'Complete the terminal command that runs the file «game.js».', code: '___ game.js', a: ['node'], e: '«node file.js» runs a JavaScript file with Node.js.' },
          { k: 'mc', q: 'Which of these exists only in a web browser?', o: ['«document»', '«console»', '«Math»', '«JSON»'], a: 0, e: '«document» is the web page. «console», «Math» and «JSON» are available in every runtime.' },
          { k: 'out', code: R`const runtime = "Node.js";
console.log("Running on " + runtime);`, o: ['Running on Node.js', 'Running on runtime', 'Running on + runtime', 'Error'], a: 0, e: '«+» joins the text with the value stored in «runtime».' },
          {
            k: 'bug',
            code: R`console.log("Start");
console.log("Middle);
console.log("End");`,
            a: 2,
            e: 'The string is never closed, so this is a SyntaxError and nothing runs at all.',
            fix: 'console.log("Middle");'
          }
        ],
        p: {
          task: 'Install Node.js (LTS), create «hello.js» that prints two lines about your favourite opening, and run it with «node hello.js». Or simply run it here.',
          code: R`console.log("My favourite opening is the Sicilian.");
console.log("I first played it in 2024.");`
        }
      },
      {
        t: 'Variables and types',
        b: R`
Variables are named boxes. Modern JavaScript uses «let» (can change) and «const» (cannot be reassigned). Avoid the old «var».

~~~javascript
const player = "Ada";     // string
let rating = 1450;        // number (JS has one number type for ints and decimals)
const isChampion = false; // boolean
let nextOpponent;         // undefined (no value yet)
const coach = null;       // null (intentionally empty)

rating = rating + 25;
console.log(player, rating);
console.log(typeof rating, typeof player, typeof isChampion);
~~~

### Naming
Use «camelCase»: «bestMove», «whiteRating». Names can contain letters, digits, «_» and «$», but cannot start with a digit.

### Type conversion
~~~javascript
console.log(Number("42") + 1);   // 43
console.log(String(42) + 1);     // "421"
console.log("5" * 2);            // 10  (JS converts automatically… sometimes)
console.log("5" + 2);            // "52" (+ with a string joins text!)
~~~`,
        m: ['Using «const» for a value you later reassign — that throws a TypeError.', 'Forgetting that «"5" + 2» is «"52"», not 7.', 'Using «var», which has confusing scope rules.'],
        s: 'Use «const» by default and «let» when the value changes. Main types: string, number, boolean, undefined, null (plus object, bigint, symbol).',
        q: [
          {
            k: 'out',
            code: R`let a = "3";
console.log(a + 1, a * 1 + 1);`,
            o: ['31 4', '4 4', '31 31', 'Error'],
            a: 0,
            e: '"3" + 1 joins to "31"; "3" * 1 converts to 3, plus 1 is 4.'
          },
          { k: 'mc', q: 'What does «typeof 3.5» return?', o: ['"number"', '"float"', '"decimal"', '"int"'], a: 0, e: 'JavaScript has a single number type.' },
          {
            k: 'bug',
            code: R`const moves = 10;
moves = moves + 1;
console.log(moves);`,
            a: 2,
            e: 'A const cannot be reassigned. Declare it with «let».',
            fix: 'let moves = 10;  (on line 1)'
          },
          { k: 'fill', q: 'Declare a variable whose value will change later.', code: R`___ rating = 1500;
rating = 1510;`, a: ['let'], e: '«let» creates a variable that can be reassigned. «const» would throw a TypeError on line 2.' },
          { k: 'mc', q: 'Which is a valid JavaScript variable name?', o: ['«bestMove2»', '«2bestMove»', '«best-move»', '«let»'], a: 0, e: 'Names cannot start with a digit, cannot contain «-», and cannot be reserved words such as «let».' }
        ],
        p: {
          task: 'Store a piece name and its value, then print a sentence joining both.',
          code: R`const piece = "rook";
const value = 5;
console.log("A " + piece + " is worth " + value + " points");`
        }
      },
      {
        t: 'Numbers and Math',
        b: R`
JavaScript has one main number type for whole numbers and decimals. Numbers are stored in binary, so some decimals cannot be stored exactly:

~~~javascript
console.log(0.1 + 0.2);               // 0.30000000000000004
console.log((0.1 + 0.2).toFixed(2));  // 0.30 (toFixed gives a string)
console.log(Math.round(2.5), Math.round(2.4)); // 3 2
console.log(Math.floor(4.9), Math.ceil(4.1));  // 4 5
console.log(Math.max(3, 9, 5), Math.min(3, 9, 5)); // 9 3
console.log(Math.abs(-7), Math.sqrt(64));      // 7 8
~~~

«Math» is a built-in toolbox. «Math.floor» rounds down, «Math.ceil» rounds up and «Math.round» rounds to the nearest whole number.

### Turning text into numbers
~~~javascript
console.log(Number("42"), Number("42px"));         // 42 NaN
console.log(parseInt("42px"), parseFloat("3.5 pts")); // 42 3.5
console.log(10 / 0, -10 / 0);                      // Infinity -Infinity
console.log(Number.isInteger(5), Number.isInteger(5.5)); // true false
console.log(typeof NaN);                           // number
~~~

**NaN** means "Not a Number". You get it when maths makes no sense, such as «Number("hello")». Strangely, its type is still «"number"».

### Random numbers
«Math.random()» gives a decimal from 0 up to (but not including) 1. To roll a die:

~~~javascript
const roll = Math.floor(Math.random() * 6) + 1; // 1 to 6
console.log("You rolled", roll);
~~~

### Very big numbers
Whole numbers are exact up to «Number.MAX_SAFE_INTEGER» (9007199254740991). For bigger ones add «n» to make a **BigInt**: «2n ** 64n».`,
        m: ['Expecting «0.1 + 0.2 === 0.3» to be true. Round with «toFixed» or compare with a small tolerance.', 'Forgetting that «toFixed» returns a string, not a number.', 'Using «Number()» on text like "42px" and getting NaN: use «parseInt» to read the leading digits.'],
        s: 'One number type covers whole numbers and decimals. «Math» gives rounding, max/min, abs, sqrt and random. Convert text with «Number», «parseInt» and «parseFloat», and watch out for NaN and decimal rounding.',
        q: [
          { k: 'out', code: 'console.log(Math.round(7.5), Math.floor(-1.5), Math.ceil(2.1));', o: ['8 -2 3', '8 -1 3', '7 -2 2', '8 -2 2'], a: 0, e: 'round(7.5) is 8, floor rounds down to -2 (towards minus infinity), ceil(2.1) rounds up to 3.' },
          { k: 'mc', q: 'What is «0.1 + 0.2 === 0.3»?', o: ['false', 'true', 'undefined', 'NaN'], a: 0, e: '0.1 + 0.2 is 0.30000000000000004 because of how decimals are stored in binary.' },
          { k: 'fill', q: 'Fill in the Math function that rounds 4.2 up to 5.', code: 'console.log(Math.___(4.2)); // 5', a: ['ceil'], e: '«Math.ceil» always rounds up to the next whole number.' },
          { k: 'mc', q: 'What does «typeof NaN» return?', o: ['"number"', '"NaN"', '"undefined"', '"string"'], a: 0, e: 'NaN is a special value of the number type.' },
          {
            k: 'bug',
            code: R`const price = "12";
const total = price + 3;
console.log(total); // expected 15`,
            a: 2,
            e: 'price is a string, so «+» joins text and gives "123". Convert it to a number first.',
            fix: 'const total = Number(price) + 3;'
          }
        ],
        p: {
          task: 'A player scored 7.5 points from 11 games. Print the percentage rounded to one decimal place, and a random board number from 1 to 20.',
          code: R`const points = 7.5;
const games = 11;
console.log(((points / games) * 100).toFixed(1) + "%");
console.log("Board", Math.floor(Math.random() * 20) + 1);`
        }
      },
      {
        t: 'Operators and template literals',
        b: R`
~~~javascript
console.log(7 + 2, 7 - 2, 7 * 2, 7 / 2); // 9 5 14 3.5
console.log(7 % 2);                      // 1 (remainder)
console.log(2 ** 10);                    // 1024
console.log(Math.floor(7 / 2));          // 3
let score = 10;
score += 5;                              // same as score = score + 5
score++;                                 // add one
console.log(score);                      // 16
~~~

### Strings
~~~javascript
const piece = "queen";
console.log(piece.toUpperCase(), piece.length, piece[0]);
console.log(piece.includes("ee"), piece.slice(1, 3));
~~~

### Template literals
Backtick strings let you insert values with dollar-brace:

~~~javascript
const name = "Ada";
const rating = 1500;
console.log(${"`"}${"${"}name} is rated ${"${"}rating}. Next goal: ${"${"}rating + 100}${"`"});
~~~

Template literals can also span multiple lines — much nicer than joining strings with «+».`,
        m: ['Expecting «7 / 2» to be 3 — use «Math.floor» for whole numbers.', 'Using normal quotes with dollar-brace placeholders: only backtick strings fill them in.', 'Confusing «=» (assign), «==» (loose compare) and «===» (strict compare).'],
        s: 'Arithmetic: «+ - * / % **». Shortcuts: += and ++. Strings have .length, .toUpperCase(), .slice(). Template literals use backticks.',
        q: [
          {
            k: 'out',
            code: R`let x = 5;
x += 3;
x++;
console.log(x % 4);`,
            o: ['1', '9', '0', '2'],
            a: 0,
            e: '5 + 3 = 8, ++ makes 9, 9 % 4 = 1.'
          },
          { k: 'out', code: 'console.log("knight".slice(0, 2).toUpperCase());', o: ['KN', 'kn', 'NI', 'KNIGHT'], a: 0, e: 'slice(0, 2) gives "kn", then toUpperCase gives "KN".' },
          { k: 'mc', q: 'Which string fills in dollar-brace placeholders?', o: ['A backtick (template) string', 'A double-quoted string', 'A single-quoted string', 'All of them'], a: 0, e: 'Only template literals (backticks) interpolate.' },
          { k: 'fill', q: 'Fill in the shortcut operator so that «n» becomes 10.', code: R`let n = 5;
n ___ 2;
console.log(n); // 10`, a: ['*='], e: '«n *= 2» is short for «n = n * 2».' },
          {
            k: 'bug',
            code: R`const name = "Ada";
console.log("Hi ${"${"}name}, your move!");`,
            a: 2,
            e: 'Dollar-brace placeholders only work inside backtick strings. In double quotes they are printed literally.',
            fix: 'console.log(`Hi ${name}, your move!`);'
          }
        ],
        p: {
          task: 'A game lasted 95 minutes. Print it as hours and minutes using / and %.',
          code: R`const total = 95;
const hours = Math.floor(total / 60);
const minutes = total % 60;
console.log(hours + "h " + minutes + "m");`
        }
      },
      {
        t: 'Working with text',
        b: R`
Text values are called **strings**. They come with many built-in methods (functions that belong to a value). A method never changes the original string: strings are **immutable**, so methods return a new one.

~~~javascript
const raw = "  Magnus Carlsen  ";
const name = raw.trim();                   // remove spaces at both ends
console.log(name);                         // Magnus Carlsen
console.log(name.split(" "));              // [ "Magnus", "Carlsen" ]
console.log(name.indexOf("Carlsen"));      // 7 (position, counting from 0)
console.log(name.indexOf("Kasparov"));     // -1 (not found)
console.log(name.startsWith("Mag"), name.endsWith("x")); // true false
console.log(name.replace("Magnus", "M.")); // M. Carlsen
~~~

### Building and shaping text
~~~javascript
console.log("ab".repeat(3));                    // ababab
console.log("7".padStart(3, "0"));              // 007
console.log("e4 e5 Nf3".split(" ").join(", ")); // e4, e5, Nf3
console.log("a-b-c".replaceAll("-", "+"));      // a+b+c
console.log("rook".at(-1));                     // k (last character)

const piece = "pawn";
const loud = piece.toUpperCase();
console.log(piece, loud);                       // pawn PAWN (original unchanged)
~~~

### Special characters
Inside quotes a backslash starts an **escape sequence**: «\n» is a new line, «\t» a tab, «\"» a double quote and «\\» a backslash.

~~~javascript
console.log("Line one\nLine two");
console.log("She said \"check\"");
~~~

### Comparing text
«===» compares strings exactly, including capital letters. Compare lowercase versions to ignore case: «a.toLowerCase() === b.toLowerCase()».`,
        m: ['Expecting a method to change the string itself: «name.trim()» on its own does nothing useful. Store the result.', 'Calling «split()» with no separator, which gives a one-item array instead of separate words.', 'Forgetting that «indexOf» returns -1 (not false) when nothing is found.'],
        s: 'Strings are immutable; methods such as «trim», «split», «join», «replace», «replaceAll», «padStart», «repeat», «startsWith» and «indexOf» return new values. Use «\\n» for a new line inside a string.',
        q: [
          { k: 'out', code: 'console.log("  hi  ".trim().length);', o: ['2', '6', '4', '0'], a: 0, e: 'trim removes the four spaces, leaving "hi", which has 2 characters.' },
          { k: 'mc', q: 'What does «"queen".indexOf("x")» return?', o: ['-1', 'false', 'undefined', '0'], a: 0, e: 'indexOf returns -1 when the text is not found.' },
          { k: 'fill', q: 'Fill in the method that breaks the text into an array of moves.', code: 'const moves = "e4 e5 Nf3".___(" ");', a: ['split'], e: '«split(" ")» cuts the string at every space.' },
          { k: 'out', code: R`const s = "bishop";
s.toUpperCase();
console.log(s);`, o: ['bishop', 'BISHOP', 'Bishop', 'undefined'], a: 0, e: 'Strings are immutable. toUpperCase returns a new string, but the result was not stored.' },
          {
            k: 'bug',
            code: R`const moves = "e4 e5 Nf3";
const list = moves.split();
console.log(list.length); // expected 3`,
            a: 2,
            e: 'Without a separator, split returns the whole string as one item, so the length is 1.',
            fix: 'const list = moves.split(" ");'
          }
        ],
        p: {
          task: 'Given a messy name like "  ada LOVELACE ", print it tidy as "Ada Lovelace".',
          code: R`const messy = "  ada LOVELACE ";
const words = messy.trim().toLowerCase().split(" ");
const tidy = words.map(w => w[0].toUpperCase() + w.slice(1)).join(" ");
console.log(tidy);`
        }
      },
      {
        t: 'Input and output',
        b: R`
**Output** is what a program shows; **input** is what it receives. JavaScript's tools depend on where it runs.

### The console (everywhere)
~~~javascript
const name = "Ada";
const score = 3;
console.log("Player:", name, "Score:", score); // Player: Ada Score: 3
console.warn("Clock below 10 seconds");       // a warning (yellow in DevTools)
console.error("Illegal move!");               // an error message (red)
console.log("Total:", 2 + 1.5);               // Total: 3.5
~~~

### Simple input in a browser
«prompt» asks the user for text, and «alert» shows a message box. They only work on a real web page, so they cannot run in this site's runner:

~~~javascript norun
const name = prompt("What is your name?");   // always a string (or null)
const age = Number(prompt("How old are you?"));
alert("Good luck, " + name + "! Next year you will be " + (age + 1));
~~~

Real websites rarely use prompt; they read from form fields instead:

~~~javascript norun
const input = document.querySelector("#move");
const result = document.querySelector("#result");
document.querySelector("button").addEventListener("click", () => {
  result.textContent = "You played " + input.value;
});
~~~

### Input in Node.js
Programs in a terminal can read what the user types with the built-in «readline» module, or read arguments typed after the file name with «process.argv»:

~~~javascript norun
// run with: node greet.js Ada
const who = process.argv[2] ?? "friend";
console.log("Hello, " + who);
~~~`,
        m: ['Forgetting that «prompt» always returns text: "5" + "5" is "55". Convert with «Number()».', 'Trying to use «prompt», «alert» or «document» in Node.js, where they do not exist.', 'Using «alert» for debugging. «console.log» does not interrupt the user.'],
        s: '«console.log», «console.warn» and «console.error» show output everywhere. In a browser, «prompt» and form fields give input; in Node.js, use «process.argv» or «readline». Input is always text until you convert it.',
        q: [
          { k: 'mc', q: 'What does «prompt("Age?")» return when the user types 12?', o: ['The string "12"', 'The number 12', 'true', 'undefined'], a: 0, e: 'prompt always returns a string (or null if the user cancels).' },
          { k: 'out', code: 'console.log("Moves:", 40, "Draw:", true);', o: ['Moves: 40 Draw: true', 'Moves:40Draw:true', 'Moves: "40" Draw: "true"', 'Moves: 40, Draw: true'], a: 0, e: 'console.log prints each value separated by a single space.' },
          { k: 'fill', q: 'Fill in the console method that prints a warning.', code: 'console.___("Low on time");', a: ['warn'], e: '«console.warn» prints a warning message.' },
          { k: 'mc', q: 'Which of these works in Node.js?', o: ['«process.argv»', '«prompt()»', '«alert()»', '«document.querySelector()»'], a: 0, e: 'process belongs to Node.js; the other three need a browser page.' },
          {
            k: 'bug',
            code: R`const answer = prompt("How many moves?"); // user types 5
const doubled = answer + answer;
console.log(doubled); // expected 10`,
            a: 2,
            e: 'answer is the string "5", so «+» joins text and gives "55".',
            fix: 'const doubled = Number(answer) * 2;'
          }
        ],
        p: {
          task: 'Pretend the user typed "1450" into a prompt. Convert it to a number and print the rating 50 points higher.',
          code: R`const typed = "1450"; // in a browser: prompt("Your rating?")
const rating = Number(typed);
console.log("After a good tournament:", rating + 50);`
        }
      },
      {
        t: 'Reading error messages',
        b: R`
Errors are not failures: they are the computer telling you exactly what confused it. An error message has three useful parts:

~~~text
Uncaught ReferenceError: scroe is not defined
    at game.js:3:13
~~~

1. The **type**: «ReferenceError».
2. The **message**: «scroe is not defined».
3. The **location**: file «game.js», line 3, column 13.

Read them in that order, then look at that line (and the line just before it).

### The common ones
~~~javascript
const score = 10;
console.log(scroe);   // ReferenceError: scroe is not defined (a typo)
~~~

~~~javascript
const player = undefined;
console.log(player.name);
// TypeError: Cannot read properties of undefined (reading 'name')
~~~

- **SyntaxError**: the code is not valid JavaScript (missing bracket or quote). Nothing runs at all.
- **ReferenceError**: you used a name that does not exist. Usually a typo.
- **TypeError**: you did something a value cannot do, such as calling a number like a function or reading a property of «undefined».
- **RangeError**: a number is out of range, for example «"ab".repeat(-1)».

### Not every mistake is an error
Some mistakes give a strange value instead of crashing. Learn to spot them:

~~~javascript
const moves = ["e4", "e5"];
console.log(moves[5]);        // undefined (no error!)
console.log("ten" * 2);       // NaN
console.log("Score: " + 2 + 3); // Score: 23
~~~

### Tips
- Fix the **first** error first; later ones are often caused by it.
- Copy the message into a search engine: someone has seen it before.
- Add «console.log» lines to check what values really are.`,
        m: ['Panicking and changing random lines instead of reading the line number in the message.', 'Fixing later errors first when the first one caused them.', 'Assuming no error means no bug: «undefined» and «NaN» are silent warning signs.'],
        s: 'An error message tells you its type, its message and the line. ReferenceError means an unknown name, TypeError means a value used the wrong way, SyntaxError means invalid code. Watch for silent signs like undefined and NaN too.',
        q: [
          { k: 'mc', q: 'You misspell a variable name. Which error do you get?', o: ['ReferenceError', 'TypeError', 'SyntaxError', 'RangeError'], a: 0, e: 'Using a name that was never declared is a ReferenceError.' },
          { k: 'out', code: R`const moves = ["e4", "e5"];
console.log(moves[5]);`, o: ['undefined', 'Error', 'null', 'e5'], a: 0, e: 'Reading a position that does not exist gives undefined, not an error.' },
          { k: 'mc', q: 'What does «TypeError: rating is not a function» most likely mean?', o: ['You wrote «rating()» but rating holds a value, not a function', 'rating is misspelled', 'rating is a string', 'A bracket is missing'], a: 0, e: 'The parentheses try to call rating, but it is not a function.' },
          { k: 'fill', q: 'This code throws «ReferenceError: ___ is not defined». Fill in the name the message shows.', code: R`let rating = 1200;
console.log(ratting);
// ReferenceError: ___ is not defined`, a: ['ratting'], e: 'The message names the unknown identifier exactly as you typed it: ratting.' },
          {
            k: 'bug',
            code: R`const king = "safe";
console.log(King);`,
            a: 2,
            e: 'Names are case-sensitive: «King» is not «king», so this throws a ReferenceError.',
            fix: 'console.log(king);'
          }
        ],
        p: {
          task: 'This program has two mistakes. Run it, read each error message, and fix them one at a time.',
          code: R`const player = "Ada";
const games = 12;
console.log(plyer + " has played " + games + " games");
console.log(player.toUppercase());`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which keyword should you use by default for variables that never get reassigned?', o: ['«const»', '«var»', '«let»', '«static»'], a: 0, e: 'const signals the binding will not change.' },
      { k: 'out', code: 'console.log(typeof null, typeof undefined);', o: ['object undefined', 'null undefined', 'object object', 'undefined undefined'], a: 0, e: 'typeof null is "object" — a famous historical quirk.' },
      { k: 'mc', q: 'Which runtime lets JavaScript read files and run web servers?', o: ['Node.js', 'CSS', 'HTML', 'JSON'], a: 0, e: 'Node.js runs JavaScript outside the browser, with access to files and the network.' },
      { k: 'out', code: R`console.log("8" * 2, "8" + 2);`, o: ['16 82', '16 10', '82 82', '10 16'], a: 0, e: '* converts the string to a number (16), but + with a string joins text ("82").' },
      { k: 'out', code: R`let pawns = 8;
pawns -= 3;
pawns *= 2;
console.log(pawns % 3);`, o: ['1', '10', '0', '2'], a: 0, e: '8 - 3 = 5, times 2 = 10, and 10 % 3 = 1.' },
      { k: 'fill', q: 'Fill in the Math function that rounds 9.8 down to 9.', code: 'console.log(Math.___(9.8));', a: ['floor', 'trunc'], e: '«Math.floor» rounds down. «Math.trunc» cuts off the decimals, which is the same for positive numbers.' },
      { k: 'out', code: R`const name = "rook";
console.log(name.length, name.at(0).toUpperCase() + name.slice(1));`, o: ['4 Rook', '4 rook', '3 Rook', '5 Rook'], a: 0, e: '"rook" has 4 characters; the first letter is capitalised and joined with "ook".' },
      { k: 'mc', q: 'What do you get from «Number("12abc")»?', o: ['NaN', '12', '0', 'An error'], a: 0, e: 'Number needs the whole string to be numeric. «parseInt("12abc")» would give 12.' },
      { k: 'fill', q: 'Fill in the method that removes spaces from both ends of a string.', code: 'const clean = "  e4  ".___();', a: ['trim'], e: '«trim()» returns a copy without leading and trailing whitespace.' },
      {
        k: 'bug',
        code: R`const games = 10;
const wins = 7;
console.log("Win rate: " + wins / games * 100 + "%");
games = 11;`,
        a: 1,
        e: '«games» is reassigned on line 4, which is not allowed for a const. Declare it with let.',
        fix: 'let games = 10;'
      },
      { k: 'mc', q: 'An error says «at game.js:14:5». What does 14 tell you?', o: ['The line number', 'The number of errors', 'The column number', 'The error code'], a: 0, e: 'The format is file:line:column, so 14 is the line.' },
      {
        k: 'bug',
        code: R`const piece = "knight";
const message = "The " + piece + " jumps;
console.log(message);`,
        a: 2,
        e: 'The last string is not closed with a quote, which is a SyntaxError.',
        fix: 'const message = "The " + piece + " jumps";'
      },
      { k: 'out', code: R`console.log("a\nb".length);`, o: ['3', '4', '2', '1'], a: 0, e: '«\\n» is one character (a new line), so the string has a, newline and b.' },
      { k: 'mc', q: 'Which statement about the browser function «prompt» is true?', o: ['It returns a string, or null if cancelled', 'It returns a number when the user types digits', 'It works in Node.js', 'It prints to the console'], a: 0, e: 'prompt always gives back text (or null), so convert numbers yourself.' }
    ]
  });
})();
