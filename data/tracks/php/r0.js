/* PHP — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('php', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Your first PHP program',
        b: R`
PHP is a language that runs on a **server**: the computer that sends web pages to your browser. Rasmus Lerdorf started it in 1994 as a few tools for his personal home page. Today the name stands for «PHP: Hypertext Preprocessor».

PHP is still everywhere on the web. **WordPress**, which runs roughly two in every five websites, is written in PHP. So are Wikipedia's software (MediaWiki), Drupal, Moodle and the online shop platform Magento. Facebook began as a PHP site. Modern frameworks such as **Laravel** and **Symfony** make PHP a pleasant choice for new projects too.

~~~php
<?php
echo "Hello, World!\n";
echo "Move ", 1, ": e4\n";   // echo can print several values
~~~

- «<?php» is the **opening tag**. Everything after it is PHP code.
- «echo» prints text. Each statement ends with a semicolon «;».
- «\n» inside double quotes means "new line".
- In a file that holds only PHP, leave out the closing tag «?>».

Save the file as «hello.php» and run it in a terminal:

~~~bash
php hello.php
~~~

### PHP inside HTML
PHP was born to fill in parts of a web page. Anything outside the PHP tags is sent to the browser unchanged:

~~~php
<!DOCTYPE html>
<html>
<body>
  <h1>Welcome, <?php echo "Ada"; ?>!</h1>
  <p>Squares on the board: <?= 8 * 8 ?></p>
</body>
</html>
~~~

«<?= ... ?>» is a short way to write «<?php echo ...; ?>». The browser never sees your PHP code, only the HTML it produced: «Welcome, Ada!» and «Squares on the board: 64».`,
        m: ['Forgetting the semicolon at the end of a statement. PHP reports a «Parse error» on the next line.', 'Writing «<php» or «<? php» instead of «<?php». The code is then printed as plain text.', 'Opening a «.php» file directly in the browser (file://...). PHP must run on a server or with the «php» command.'],
        s: 'PHP is a server-side language that builds web pages. A script starts with <?php, echo prints values, every statement ends with a semicolon, and php hello.php runs it from the terminal.',
        p: { task: 'Write hello.php that prints your name on one line and your favourite chess opening on the next, then run it with php hello.php.', code: R`<?php
echo "Hello, World!\n";` },
        q: [
          {
            k: 'out',
            code: R`<?php
echo "Check", "mate";
echo "!";`,
            o: ['Checkmate!', 'Check mate!', 'Check, mate!', 'Check\nmate\n!'],
            a: 0,
            e: 'echo prints its values one after another with nothing between them, and adds no new line.'
          },
          { k: 'mc', q: 'What does the name PHP stand for today?', o: ['PHP: Hypertext Preprocessor', 'Personal Hosting Program', 'Programmed HTML Pages', 'Python HTML Processor'], a: 0, e: 'It is a recursive name. Originally it meant Personal Home Page.' },
          { k: 'mc', q: 'Which very popular website software is written in PHP?', o: ['WordPress', 'Kubernetes', 'Excel', 'Android'], a: 0, e: 'WordPress, plus Drupal, MediaWiki and many more, run on PHP.' },
          { k: 'fill', q: 'Start a PHP script with the opening tag.', code: R`___
echo "Hi";`, a: ['<?php'], e: 'PHP code begins after «<?php».' },
          {
            k: 'bug',
            code: R`<?php
echo "Hello"
echo "World";`,
            a: 2,
            e: 'The first echo has no semicolon, so PHP reports a parse error when it meets the next echo.',
            fix: 'echo "Hello";'
          },
          { k: 'mc', q: 'What does «<?= $name ?>» do inside an HTML page?', o: ['Prints the value of $name', 'Compares $name with nothing', 'Declares a variable', 'Starts a comment'], a: 0, e: '«<?=» is short for «<?php echo».' }
        ]
      },
      {
        t: 'Installing PHP and running scripts',
        b: R`
To run PHP on your own computer you need the PHP **command-line interpreter**, a program called «php».

### Getting PHP
- **macOS:** «brew install php» with Homebrew, or the free **Laravel Herd** app.
- **Linux:** your package manager, e.g. «sudo apt install php-cli» on Ubuntu (this may be an older version).
- **Windows:** download a zip from windows.php.net, or use a bundle such as XAMPP or Laragon.
- **No install at all:** [3v4l.org](https://3v4l.org) runs a snippet in your browser on many PHP versions at once.

~~~bash
php -v              # which version is installed?
php hello.php       # run a script
php -l hello.php    # lint: check the syntax without running
php -a              # interactive shell, type PHP line by line
php -S localhost:8000 -t public   # built-in web server for development
~~~

A new PHP version arrives every year, usually in November. This course targets **PHP 8.3** and labels newer features (like 8.4's property hooks) when they appear.

### A script that reports on itself

~~~php
<?php
// info.php: what am I running on?
echo "PHP version: " . PHP_VERSION . "\n";
echo "System: " . PHP_OS_FAMILY . "\n";
~~~

«PHP_VERSION» and «PHP_OS_FAMILY» are built-in **constants**: names whose value never changes while the script runs. The dot «.» joins pieces of text.

### Your first web page
Make a folder called «public» with an «index.php» inside, then start the built-in server and open http://localhost:8000 in your browser:

~~~php
<?php
// public/index.php
$player = "Magnus";
echo "<h1>Welcome to the club, $player!</h1>";
~~~

The built-in server is for learning and development only. Real sites run PHP behind a web server such as Nginx or Apache (you will meet that at King rank).

### Editors
**VS Code** with the PHP Intelephense extension, or **PhpStorm** from JetBrains, give you colouring, completion and instant error marks.`,
        m: ['Using the built-in server («php -S») for a real public website. It is a development tool only.', 'Following ancient tutorials written for PHP 5. A lot has changed since PHP 7 and 8, so check the date.', 'Assuming «php -v» shows the same version your web host uses. Check both, they often differ.'],
        s: 'Install PHP with your package manager (or use 3v4l.org), check it with php -v, run scripts with php file.php, lint with php -l and serve pages locally with php -S.',
        p: { task: 'Install PHP (or open 3v4l.org), run info.php, then start php -S localhost:8000 and view a page that greets you by name.', code: R`<?php
echo "PHP version: " . PHP_VERSION . "\n";` },
        q: [
          { k: 'mc', q: 'Which command starts PHP\'s built-in development web server?', o: ['php -S localhost:8000', 'php -v', 'php -l', 'php serve'], a: 0, e: '«-S» starts the server on the address you give it.' },
          { k: 'mc', q: 'Which website lets you run PHP snippets on many versions in the browser?', o: ['3v4l.org', 'packagist.org', 'php-fig.org', 'getcomposer.org'], a: 0, e: '3v4l.org is an online PHP sandbox. The others are about packages and standards.' },
          { k: 'fill', q: 'Check a file for syntax errors without running it.', code: R`php ___ hello.php`, a: ['-l', '--syntax-check'], e: '«php -l» lints the file and reports «No syntax errors detected».' },
          {
            k: 'out',
            code: R`<?php
$major = 8;
$minor = 3;
echo "PHP " . $major . "." . $minor;`,
            o: ['PHP 8.3', 'PHP 83', 'PHP 8 . 3', 'PHP 11'],
            a: 0,
            e: 'The dot joins the pieces: "PHP ", 8, "." and 3 become «PHP 8.3».'
          },
          {
            k: 'bug',
            code: R`<php
echo "Board ready";`,
            a: 1,
            e: 'The opening tag is «<?php». With «<php» PHP sees no code and prints the whole file as text.',
            fix: '<?php'
          },
          { k: 'mc', q: 'What does «php -a» open?', o: ['An interactive shell where you type PHP line by line', 'The PHP manual', 'A web server', 'The Composer installer'], a: 0, e: '«-a» runs PHP interactively.' }
        ]
      },
      {
        t: 'Comments and code layout',
        b: R`
Comments are notes for humans. PHP ignores them completely.

~~~php
<?php
// A one-line comment
# Also a one-line comment (less common in modern code)

/*
   A block comment can cover
   several lines.
*/

echo "e4"; // a comment can follow code on the same line
~~~

### Doc comments
A comment starting with «/**» is a **DocBlock**. Editors and tools such as PHPStan read it to understand your code:

~~~php
<?php
/**
 * Returns how many squares a chess board has.
 *
 * @return int Always 64.
 */
function boardSize(): int
{
    return 8 * 8;
}

echo boardSize(); // 64
~~~

### Layout rules everyone follows
The PHP community shares one style guide, **PER Coding Style** (the successor of **PSR-12**):
- Indent with 4 spaces.
- Opening braces of functions and classes go on their own line; for «if» and loops they stay on the same line.
- Leave out the closing «?>» in files that contain only PHP. Any space or blank line after it would be sent to the browser and can break things like redirects ("headers already sent").

Tools such as PHP-CS-Fixer can format your code to this style automatically. You will set them up at King rank.

Careful: since PHP 8, «#[» starts an **attribute**, not a comment. Write «# [note]» or use «//».`,
        m: ['Leaving a block comment without its closing «*/». Everything after it becomes comment.', 'Ending a PHP-only file with «?>» and a stray blank line, which then appears in the output.', 'Writing comments that repeat the code («$i++; // add one to i») instead of explaining why.'],
        s: 'Use «//» (or «#») for line comments, «/* */» for blocks and «/** */» DocBlocks for documentation. Follow PER Coding Style: 4-space indents and no closing ?> in PHP-only files.',
        p: { task: 'Add a DocBlock and two helpful comments to a script that prints the number of pieces each player starts with (16).', code: R`<?php
echo 16;` },
        q: [
          {
            k: 'out',
            code: R`<?php
echo "a"; // echo "b";
# echo "c";
/* echo "d"; */ echo "e";`,
            o: ['ae', 'abcde', 'ace', 'a'],
            a: 0,
            e: 'Only the code outside comments runs: echo "a" and echo "e".'
          },
          { k: 'mc', q: 'Why do style guides say to leave out «?>» at the end of PHP-only files?', o: ['Stray whitespace after it would be sent as output', 'It makes PHP run slower', 'It is a syntax error in PHP 8', 'It turns the file into HTML'], a: 0, e: 'Accidental output can break headers, cookies and redirects.' },
          { k: 'fill', q: 'Start a one-line comment.', code: R`___ count the captured pieces`, a: ['//', '#'], e: 'Both // and # start a line comment; // is the usual choice.' },
          {
            k: 'bug',
            code: R`<?php
/* Score keeper
echo "Score: 10";`,
            a: 2,
            e: 'The block comment is never closed, so the echo is swallowed into it (PHP warns about an unterminated comment).',
            fix: '/* Score keeper */'
          },
          { k: 'mc', q: 'What is a comment starting with «/**» usually for?', o: ['Documentation that editors and analysers read', 'Hiding code from Git', 'Making a string', 'Running code only in tests'], a: 0, e: 'DocBlocks describe functions and classes, including types like «@return int».' },
          { k: 'mc', q: 'Which style guide sets PHP\'s common layout rules today?', o: ['PER Coding Style (successor of PSR-12)', 'PEP 8', 'gofmt', 'Airbnb style'], a: 0, e: 'PHP-FIG publishes PSR-12 and the newer PER Coding Style.' }
        ]
      },
      {
        t: 'Variables and types',
        b: R`
A **variable** is a labelled box that holds a value. In PHP every variable name starts with a dollar sign «$».

~~~php
<?php
$player = "Ada";      // string: text
$rating = 1850;       // int: whole number
$score = 2.5;         // float: number with a decimal point
$isWhite = true;      // bool: true or false
$opponent = null;     // null: "no value yet"

echo $player, " has ", $rating, " points\n";  // Ada has 1850 points
~~~

- Names are case-sensitive: «$rating» and «$Rating» are different variables.
- Names may contain letters, digits and underscores but cannot start with a digit.
- You never write the type. PHP works it out from the value, and a variable can later hold a different type. This is called **dynamic typing**.

### Looking at a value's type
«var_dump()» shows the type and the value. It is your best friend when something behaves strangely.

~~~php
<?php
var_dump(42);       // int(42)
var_dump(3.5);      // float(3.5)
var_dump("e4");     // string(2) "e4"   (2 is the length)
var_dump(false);    // bool(false)
var_dump(null);     // NULL

echo get_debug_type(1.5), "\n";   // float
echo gettype(1.5), "\n";          // double (an old name for float)
~~~

### Casting
You can convert a value with a **cast**:

~~~php
<?php
var_dump((int) "42");     // int(42)
var_dump((int) "7 rooks");// int(7)  leading digits are kept
var_dump((string) 10);    // string(2) "10"
var_dump((bool) "0");     // bool(false)  careful!
~~~

### Constants
A **constant** never changes. Constants have no «$» and are usually written in capitals:

~~~php
<?php
const BOARD_SIZE = 8;
echo BOARD_SIZE * BOARD_SIZE; // 64
~~~`,
        m: ['Forgetting the «$»: «rating = 5;» is a parse error.', 'Mixing up case: «$Score» is not «$score», and PHP warns «Undefined variable».', 'Expecting the string «"0"» to be true. It is one of the values PHP treats as false.'],
        s: 'Variables start with $, are case-sensitive and can hold any type: int, float, string, bool, null (and arrays and objects later). var_dump shows type and value, casts convert, and const defines fixed values.',
        p: { task: 'Create variables for a player\'s name, rating, score and colour, then var_dump each one and print a sentence using them.', code: R`<?php
$name = "Ada";
var_dump($name);` },
        q: [
          { k: 'out', code: R`<?php
var_dump("8");`, o: ['string(1) "8"', 'int(8)', 'string(8)', '8'], a: 0, e: 'It is text in quotes, so var_dump shows a string of length 1.' },
          { k: 'mc', q: 'What does every PHP variable name start with?', o: ['$', '@', '&', '#'], a: 0, e: 'PHP variables are written like «$name».' },
          { k: 'fill', q: 'Declare a constant for the board size.', code: R`___ BOARD_SIZE = 8;`, a: ['const'], e: '«const NAME = value;» defines a constant. «define("BOARD_SIZE", 8);» also works.' },
          {
            k: 'bug',
            code: R`<?php
$score = 10;
echo $Score;`,
            a: 3,
            e: 'Variable names are case-sensitive. «$Score» was never set, so PHP warns «Undefined variable $Score» and prints nothing.',
            fix: 'echo $score;'
          },
          {
            k: 'out',
            code: R`<?php
$x = "5";
$y = (int) $x + 1;
var_dump($y);`,
            o: ['int(6)', 'string(2) "51"', 'int(51)', 'float(6)'],
            a: 0,
            e: 'The cast turns "5" into the integer 5, and 5 + 1 is int(6).'
          },
          { k: 'mc', q: 'What does «gettype(1.5)» return?', o: ['"double"', '"float"', '"decimal"', '"number"'], a: 0, e: 'gettype uses the historic name "double". get_debug_type returns "float".' }
        ]
      },
      {
        t: 'Operators and maths',
        b: R`
PHP has the usual maths operators: «+», «-», «*», «/», «%» (remainder) and «**» (power).

~~~php
<?php
echo 7 / 2, "\n";        // 3.5
echo 6 / 2, "\n";        // 3   (int when the division is exact)
echo intdiv(7, 2), "\n"; // 3   whole-number division
echo 7 % 2, "\n";        // 1   remainder
echo 2 ** 10, "\n";      // 1024

$moves = 10;
$moves += 5;   // same as $moves = $moves + 5
$moves++;      // add one
echo $moves;   // 16
~~~

### Comparing values
- «==» checks if two values are equal **after converting types**.
- «===» checks the value **and** the type. Prefer it almost always.
- «!=» and «!==» are the opposites.
- «<=>», the **spaceship operator**, returns -1, 0 or 1. It is handy for sorting.

~~~php
<?php
var_dump(5 == "5");    // bool(true)
var_dump(5 === "5");   // bool(false)  int vs string
var_dump(0 == "a");    // bool(false)  (it was true before PHP 8!)
var_dump(1 <=> 2);     // int(-1)
var_dump(2 <=> 2);     // int(0)
~~~

### Logic and null-coalescing
«&&» (and), «||» (or) and «!» (not) combine conditions. The **null-coalescing operator** «??» gives a fallback when something is null or missing:

~~~php
<?php
$name = null;
echo $name ?? "guest";   // guest
$ok = (3 > 2) && !(1 > 2);
var_dump($ok);           // bool(true)
~~~

Dividing by zero throws a «DivisionByZeroError» in PHP 8 and stops the script.`,
        m: ['Writing «=» (assign) inside an «if» when you meant «===» (compare).', 'Using «==» and being surprised by type juggling, e.g. «"1" == "01"» is true. Use «===».', 'Expecting «/» to give a whole number. Use «intdiv()» for that.'],
        s: 'Maths uses «+ - * / % **»; «/» returns a float unless the division is exact, intdiv gives whole numbers. Compare with === (value and type), use <=> for ordering and ?? for fallbacks.',
        p: { task: 'A game lasted 187 seconds. Print the minutes and leftover seconds using intdiv and %, then compare 5 and "5" with == and ===.', code: R`<?php
$seconds = 187;` },
        q: [
          { k: 'out', code: R`<?php
echo 17 % 5, " ", 2 ** 3;`, o: ['2 8', '3 8', '2 6', '3.4 8'], a: 0, e: '17 divided by 5 leaves 2; 2 to the power 3 is 8.' },
          { k: 'mc', q: 'What does «===» check?', o: ['Same value and same type', 'Only the same value', 'That the left side is bigger', 'That both are null'], a: 0, e: 'Strict equality compares type too, so 5 === "5" is false.' },
          { k: 'fill', q: 'Add 5 to $total in the shortest way.', code: R`$total ___ 5;`, a: ['+='], e: '«+=» adds to the variable in place.' },
          {
            k: 'bug',
            code: R`<?php
$score = 7;
if ($score = 10) {
    echo "Ten!";
}`,
            a: 3,
            e: 'A single «=» assigns 10, which is truthy, so "Ten!" always prints. Compare with «===».',
            fix: 'if ($score === 10) {'
          },
          { k: 'out', code: R`<?php
$name = null;
echo $name ?? "guest";`, o: ['guest', 'null', '(nothing)', 'NULL'], a: 0, e: '?? returns the right side because $name is null.' },
          { k: 'mc', q: 'What is the result of «10 / 4» in PHP?', o: ['2.5', '2', '3', '2.0 as an int'], a: 0, e: 'Division gives a float when it is not exact.' }
        ]
      },
      {
        t: 'Working with strings',
        b: R`
A **string** is text. PHP has two main kinds of quotes:
- **Single quotes** «'...'» keep text exactly as written.
- **Double quotes** «"..."» replace variables with their values (this is called **interpolation**) and understand escapes like «\n».

~~~php
<?php
$piece = "knight";
echo 'I move the $piece\n';   // I move the $piece\n   (exactly as typed)
echo "\n";
echo "I move the $piece\n";   // I move the knight
echo "Two {$piece}s\n";       // Two knights   (braces mark where the name ends)
~~~

### Joining and measuring
The dot «.» joins strings, and «.=» adds to the end:

~~~php
<?php
$line = "Ruy";
$line .= " Lopez";
echo $line . "!\n";              // Ruy Lopez!
echo strlen($line), "\n";        // 9
echo strtoupper("e4"), "\n";     // E4
echo ucfirst("bishop"), "\n";    // Bishop
echo str_repeat("-", 5), "\n";   // -----
echo substr("checkmate", 0, 5), "\n"; // check
echo substr("checkmate", -4), "\n";   // mate
echo $line[0], "\n";             // R   (positions start at 0)
~~~

### Searching and replacing
~~~php
<?php
$move = "  Nf3  ";
echo trim($move), "\n";                         // Nf3
var_dump(str_contains("checkmate", "mate"));    // bool(true)
var_dump(str_starts_with("e4 e5", "e4"));       // bool(true)
echo str_replace("e", "E", "e4 e5"), "\n";      // E4 E5
echo sprintf("%s has %d points", "Ada", 3), "\n"; // Ada has 3 points
~~~

### Heredoc for long text
~~~php
<?php
$name = "Ada";
echo <<<TEXT
Dear $name,
Your next game starts at 10.
TEXT;
~~~
A **heredoc** behaves like double quotes but spans many lines.`,
        m: ['Using «+» to join strings. In PHP «+» is maths; join text with «.».', 'Expecting variables inside single quotes to be replaced. Only double quotes and heredoc interpolate.', 'Forgetting that string positions start at 0, so «substr($s, 1)» skips the first character.'],
        s: 'Single quotes are literal; double quotes interpolate variables and escapes. Join with . and .=, and reach for strlen, strtoupper, ucfirst, substr, trim, str_contains, str_replace and sprintf.',
        p: { task: 'Given a player name and an opening, print "ADA plays the Sicilian (8 letters)" using strtoupper, interpolation and strlen.', code: R`<?php
$name = "Ada";
$opening = "Sicilian";` },
        q: [
          { k: 'out', code: R`<?php
$p = "Ada";
echo 'Hi $p', " ", "Hi $p";`, o: ['Hi $p Hi Ada', 'Hi Ada Hi Ada', 'Hi $p Hi $p', 'Hi  Hi Ada'], a: 0, e: 'Single quotes print $p literally; double quotes replace it.' },
          { k: 'out', code: R`<?php
echo substr("checkmate", 0, 5), "-", strtoupper("e4");`, o: ['check-E4', 'checkm-E4', 'check-e4', 'mate-E4'], a: 0, e: 'substr from 0 with length 5 is "check"; strtoupper gives "E4".' },
          { k: 'fill', q: 'Join two strings.', code: R`echo "King" ___ "side";`, a: ['.'], e: 'The dot operator concatenates strings: «Kingside».' },
          {
            k: 'bug',
            code: R`<?php
$points = 10;
echo "Score: " + $points;`,
            a: 3,
            e: '«+» is maths. "Score: " is not a number, so PHP 8 throws a TypeError. Join text with «.».',
            fix: 'echo "Score: " . $points;'
          },
          { k: 'mc', q: 'Which function checks if one string contains another (PHP 8+)?', o: ['str_contains', 'str_has', 'contains', 'strfind'], a: 0, e: 'str_contains($haystack, $needle) returns true or false.' },
          { k: 'mc', q: 'Why write «"{$piece}s"» instead of «"$pieces"»?', o: ['The braces show where the variable name ends', 'Braces make the text bold', 'It is required for all variables', 'It converts the value to a number'], a: 0, e: 'Without braces PHP would look for a variable called $pieces.' }
        ]
      },
      {
        t: 'Output and input',
        b: R`
### Ways to print
- «echo» prints one or more values. It is the everyday choice.
- «print» prints one value (and returns 1). You will see it in older code.
- «printf» prints a **format string**: «%s» text, «%d» whole number, «%.2f» number with 2 decimals.
- «print_r» shows arrays in a readable way; «var_dump» adds types.

~~~php
<?php
$name = "Ada";
printf("%s scored %.1f points in %d games%s", $name, 4.5, 6, PHP_EOL);
// Ada scored 4.5 points in 6 games

print_r(["e4", "e5", "Nf3"]);
~~~

«print_r» prints:

~~~text
Array
(
    [0] => e4
    [1] => e5
    [2] => Nf3
)
~~~

«PHP_EOL» is the end-of-line marker for the current system.

### Reading from the keyboard
On the command line, «STDIN» is the keyboard. «fgets» reads one line, **including** the Enter key at the end, so «trim» it:

~~~php
<?php
echo "Your name: ";
$name = trim(fgets(STDIN));
echo "Hello, $name!" . PHP_EOL;
~~~

Many PHP builds also offer «readline("Your name: ")», which shows a prompt and removes the new line for you.

### Command-line arguments
Words typed after the script name arrive in the array «$argv». «$argv[0]» is the script's own name:

~~~php
<?php
// php greet.php Ada
$name = $argv[1] ?? "stranger";
echo "Welcome, $name!\n";   // Welcome, Ada!
~~~

### On the web
A web page gets its input from the URL and from forms, through «$_GET» and «$_POST». For «page.php?name=Ada», «$_GET["name"]» is «"Ada"». Never print such input without escaping it; you will learn why at King rank.`,
        m: ['Comparing «fgets(STDIN)» directly with a word. The line still ends in a new line character; «trim» it first.', 'Reading «$argv[1]» when no argument was given. Use «?? "default"».', 'Using «echo» on an array. It prints «Array» with a warning; use «print_r» or «var_dump».'],
        s: 'echo is the everyday printer, printf formats values, print_r and var_dump inspect arrays. Read keyboard lines with trim(fgets(STDIN)) and command-line words from $argv.',
        p: { task: 'Write a script that asks for a player name and a rating, then prints "Ada (1850)" using printf.', code: R`<?php
echo "Name: ";
$name = trim(fgets(STDIN));` },
        q: [
          { k: 'out', code: R`<?php
printf("%.2f and %03d", 3.14159, 7);`, o: ['3.14 and 007', '3.14159 and 7', '3.1 and 007', '3.14 and 700'], a: 0, e: '%.2f rounds to two decimals; %03d pads to three digits with zeros.' },
          { k: 'mc', q: 'From the command «php greet.php Ada», what is «$argv[0]»?', o: ['"greet.php"', '"Ada"', '"php"', 'null'], a: 0, e: '$argv[0] is the script name; the first real argument is $argv[1].' },
          { k: 'fill', q: 'End the line in a way that suits the operating system.', code: R`echo "Done" . ___;`, a: ['PHP_EOL', '"\\n"'], e: 'PHP_EOL is the platform\'s line ending.' },
          {
            k: 'bug',
            code: R`<?php
$name = fgets(STDIN);
if ($name === "Ada") {
    echo "Welcome back!";
}`,
            a: 2,
            e: 'fgets keeps the new line at the end, so "Ada\n" never equals "Ada". Trim the input.',
            fix: '$name = trim(fgets(STDIN));'
          },
          { k: 'mc', q: 'Which function shows both the types and the values of an array\'s items?', o: ['var_dump', 'echo', 'print', 'printf'], a: 0, e: 'var_dump prints types such as int(3) and string(2) "e4".' },
          { k: 'out', code: R`<?php
$moves = ["e4", "e5"];
echo count($moves), " ", $moves[1];`, o: ['2 e5', '2 e4', '1 e5', '2 1'], a: 0, e: 'There are 2 items and position 1 (the second) is "e5".' }
        ]
      },
      {
        t: 'Reading error messages',
        b: R`
Errors are PHP telling you what went wrong and **where**. Read the whole message: type, text, file and line number.

### The main kinds
- **Parse error**: the code is not valid PHP. Nothing runs at all.
- **Fatal error**: the script stopped, often «Uncaught Error» or «Uncaught TypeError».
- **Warning**: something is wrong, but the script carries on (often with a bad value).
- **Deprecated**: it works now but will break in a future PHP version.

~~~php
<?php
echo "Hello"
echo "World";
~~~

~~~text
PHP Parse error:  syntax error, unexpected token "echo", expecting "," or ";" in /home/ada/hi.php on line 3
~~~

The mistake is on line 2 (the missing semicolon), but PHP only notices it on line 3. Always look **one line above** too.

~~~php
<?php
$name = "Ada";
echo "Hi " . $nmae;      // typo!
echo strlen(["e4"]);     // wrong type
~~~

~~~text
Warning: Undefined variable $nmae in /home/ada/hi.php on line 3
Fatal error: Uncaught TypeError: strlen(): Argument #1 ($string) must be of type string, array given
~~~

Other messages you will meet:
- «Call to undefined function prnt()»: a misspelt function name.
- «Undefined array key "rating"»: the array has no such key.
- «Call to a member function getName() on null»: the variable you used was null, not an object.

### Turn errors on while learning
~~~php
<?php
error_reporting(E_ALL);          // report every kind of problem
ini_set('display_errors', '1');  // show them on screen (development only!)
~~~

On a live website, errors should go to a **log file** instead of the screen, so visitors never see your file paths.`,
        m: ['Looking only at the reported line. For parse errors the real mistake is often on the line before.', 'Ignoring warnings because the script "still works". They usually mean a wrong value is flowing on.', 'Showing errors to visitors on a live site. Log them instead.'],
        s: 'Parse errors stop everything, fatal errors stop the script, warnings and deprecations let it continue. Read the type, message and line (and the line above), and turn on E_ALL while developing.',
        p: { task: 'Break a working script four ways (missing semicolon, misspelt variable, misspelt function, wrong argument type), read each message and fix them one by one.' },
        q: [
          { k: 'mc', q: 'PHP says «Warning: Undefined variable $nmae». What is the most likely cause?', o: ['A typo in the variable name', 'A missing semicolon', 'PHP is not installed', 'The file is too long'], a: 0, e: 'The variable was never set under that spelling.' },
          { k: 'mc', q: 'A parse error is reported on line 8. Where else should you look first?', o: ['Line 7, the line before', 'The last line of the file', 'Line 1', 'The php.ini file'], a: 0, e: 'Missing semicolons or brackets are noticed only when PHP reads the next token.' },
          {
            k: 'out',
            code: R`<?php
echo "A";
echo $missing ?? "B";
echo "C";`,
            o: ['ABC', 'AC', 'A', 'AB'],
            a: 0,
            e: '?? quietly uses "B" because $missing is not set, so no warning appears.'
          },
          { k: 'fill', q: 'Report every kind of error while developing.', code: R`error_reporting(___);`, a: ['E_ALL'], e: 'E_ALL turns on all error levels.' },
          {
            k: 'bug',
            code: R`<?php
$piece = "rook";
echo strlenn($piece);`,
            a: 3,
            e: 'There is no function «strlenn», so PHP stops with «Call to undefined function strlenn()».',
            fix: 'echo strlen($piece);'
          },
          { k: 'mc', q: 'Which kind of message still lets the script carry on?', o: ['Warning', 'Parse error', 'Fatal error', 'Uncaught TypeError'], a: 0, e: 'Warnings (and deprecations) do not stop the script.' }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'Where does PHP code normally run?', o: ['On the web server, before the page is sent', 'Inside the visitor\'s browser', 'Only on mobile phones', 'Inside the database'], a: 0, e: 'PHP is a server-side language; the browser receives the finished HTML.' },
      { k: 'out', code: R`<?php
echo 9 % 4, " ", intdiv(9, 4);`, o: ['1 2', '2 1', '1 2.25', '2.25 1'], a: 0, e: '9 = 2 × 4 + 1, so the remainder is 1 and the whole-number quotient is 2.' },
      { k: 'out', code: R`<?php
$a = "4";
$b = "4";
echo $a . $b, " ", $a + $b;`, o: ['44 8', '8 44', '44 44', '8 8'], a: 0, e: 'The dot joins text ("44"); plus does maths on numeric strings (8).' },
      { k: 'out', code: R`<?php
var_dump(7 === "7");`, o: ['bool(false)', 'bool(true)', 'int(7)', 'NULL'], a: 0, e: 'An int and a string are different types, so strict equality is false.' },
      { k: 'fill', q: 'Print the variable inside double quotes so the result is "Rating: 1850".', code: R`$rating = 1850;
echo "Rating: ___";`, a: ['$rating', '{$rating}'], e: 'Double quotes interpolate variables.' },
      { k: 'fill', q: 'Read one line typed on the keyboard (command line).', code: R`$line = trim(fgets(___));`, a: ['STDIN'], e: 'STDIN is the standard input stream.' },
      {
        k: 'bug',
        code: R`<?php
$white = "Ada";
$black = "Bo";
echo $white + " vs " + $black;`,
        a: 4,
        e: 'Strings are joined with «.», not «+». The plus tries to do maths and throws a TypeError.',
        fix: 'echo $white . " vs " . $black;'
      },
      {
        k: 'bug',
        code: R`<?php
const MAX = 8;
echo $MAX * $MAX;`,
        a: 3,
        e: 'Constants have no dollar sign. «$MAX» is an undefined variable.',
        fix: 'echo MAX * MAX;'
      },
      { k: 'mc', q: 'Which is true about «var_dump("e4")»?', o: ['It prints string(2) "e4"', 'It prints e4 only', 'It prints int(2)', 'It deletes the value'], a: 0, e: 'var_dump shows type, length and value.' },
      { k: 'mc', q: 'Which of these values does PHP treat as false in an if?', o: ['"0"', '"false"', '"0.0"', '" "'], a: 0, e: 'The string "0" is falsy; the other non-empty strings are truthy.' },
      { k: 'mc', q: 'Which tag prints a value inside an HTML template?', o: ['<?= $x ?>', '<% $x %>', '{{ $x }} in plain PHP', '<!-- $x -->'], a: 0, e: '«<?=» is short echo. «{{ }}» belongs to template engines such as Blade or Twig.' },
      { k: 'out', code: R`<?php
$s = "Queen";
echo strlen($s), $s[0], strtolower($s[1]);`, o: ['5Qu', '5 Q u', '4Qu', '5QU'], a: 0, e: 'strlen is 5, $s[0] is "Q", $s[1] is "u" (already lower case). No spaces are added.' },
      { k: 'mc', q: 'What does «Fatal error: Uncaught TypeError: strlen(): Argument #1 ($string) must be of type string, array given» tell you?', o: ['You passed an array where a string was needed', 'strlen does not exist', 'The file has a missing semicolon', 'The string is too long'], a: 0, e: 'The message names the function, the argument and both types.' },
      { k: 'mc', q: 'Which command runs a script called game.php?', o: ['php game.php', 'run game.php', 'php -S game.php', 'composer game.php'], a: 0, e: 'The php command runs a file from the terminal.' }
    ]
  });
})();
