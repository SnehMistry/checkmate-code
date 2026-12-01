/* PHP — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('php', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Array functions: map, filter, reduce and sort',
        b: R`
PHP has over 70 array functions. A handful of them replace most hand-written loops, the way a bishop covers the whole diagonal in one move.

### map, filter, reduce
~~~php
<?php
$ratings = [1850, 2010, 1720, 2200];

$bonus = array_map(fn($r) => $r + 50, $ratings);
echo implode(",", $bonus), "\n";            // 1900,2060,1770,2250

$strong = array_filter($ratings, fn($r) => $r >= 2000);
print_r($strong);                           // [1] => 2010, [3] => 2200  (keys kept!)
$strong = array_values($strong);            // renumber: [0] => 2010, [1] => 2200

$total = array_reduce($ratings, fn($carry, $r) => $carry + $r, 0);
echo $total, "\n";                          // 7780
~~~

- «array_map(callback, array)» transforms every item. Note: the callback comes **first**.
- «array_filter(array, callback)» keeps items where the callback returns true. Note: the array comes **first**. It keeps the original keys, so call «array_values» if you need a clean list.
- «array_reduce» folds the array into one value.

### Sorting
~~~php
<?php
$players = [
    ["name" => "Ada", "rating" => 1850],
    ["name" => "Bo", "rating" => 2010],
    ["name" => "Cy", "rating" => 1720],
];
usort($players, fn($a, $b) => $b["rating"] <=> $a["rating"]);   // highest first
echo implode(" ", array_column($players, "name")), "\n";          // Bo Ada Cy

$scores = ["Ada" => 3, "Bo" => 5, "Cy" => 1];
arsort($scores);                     // sort by value, high to low, keep keys
echo implode(",", array_keys($scores)), "\n";   // Bo,Ada,Cy
ksort($scores);                      // sort by key
echo implode(",", array_keys($scores));         // Ada,Bo,Cy
~~~

- «sort» / «rsort»: values, keys thrown away. «asort» / «arsort»: values, keys kept. «ksort» / «krsort»: by key. «usort»: your own comparison.
- All sort functions change the array **in place** and return «true», not the sorted array.

### Combining and slicing
«array_merge($a, $b)», the spread «[...$a, ...$b]», «array_slice($a, 0, 3)», «array_unique», «array_column», «array_combine($keys, $values)», «array_flip». Destructuring pulls values out: «[$white, $black] = ["Ada", "Bo"];».`,
        m: ['Mixing up argument order: «array_map($fn, $array)» but «array_filter($array, $fn)».', 'Writing «$sorted = sort($a);». sort works in place and returns true.', 'Forgetting that array_filter keeps keys, then reading «$result[0]» which may not exist.'],
        s: 'array_map transforms, array_filter keeps matching items (with their keys), array_reduce folds to one value. sort functions work in place: sort/asort/ksort and usort with <=> for custom order.',
        p: { task: 'Given a list of players with ratings, print the names of everyone above 1800, sorted from highest to lowest rating, using array_filter, usort and array_column.' },
        q: [
          { k: 'out', code: R`<?php
$a = array_filter([1, 2, 3, 4], fn($x) => $x % 2 === 0);
echo json_encode($a);`, o: ['{"1":2,"3":4}', '[2,4]', '{"0":2,"1":4}', '[1,3]'], a: 0, e: 'array_filter keeps the keys 1 and 3, so the array is not a list and json_encode makes an object.' },
          { k: 'out', code: R`<?php
$a = [3, 1, 2];
$r = sort($a);
var_dump($r);
echo implode("", $a);`, o: ['bool(true)\n123', '123\n123', 'bool(true)\n312', 'NULL\n123'], a: 0, e: 'sort returns true and sorts $a in place.' },
          { k: 'mc', q: 'Which function sorts by value but keeps each value\'s key?', o: ['asort', 'sort', 'ksort', 'usort'], a: 0, e: 'asort (and arsort) keep key-value pairs together.' },
          { k: 'fill', q: 'Add 1 to every item.', code: R`$b = ___(fn($x) => $x + 1, $a);`, a: ['array_map'], e: 'array_map takes the callback first, then the array.' },
          {
            k: 'bug',
            code: R`<?php
$moves = ["e4", "Nf3", "d4"];
$pawnMoves = array_filter(fn($m) => strlen($m) === 2, $moves);
print_r($pawnMoves);`,
            a: 3,
            e: 'array_filter takes the array first and the callback second.',
            fix: '$pawnMoves = array_filter($moves, fn($m) => strlen($m) === 2);'
          },
          { k: 'out', code: R`<?php
echo array_reduce([1, 2, 3], fn($c, $x) => $c * $x, 1);`, o: ['6', '7', '0', '123'], a: 0, e: 'Starting at 1: 1×1×2×3 = 6.' }
        ]
      },
      {
        t: 'Strings in depth and regular expressions',
        b: R`
### Bytes and characters
A PHP string is a list of **bytes**. Plain English letters take one byte each, but letters like «é» or «♔» take two or more in UTF-8. The «mb_» (multibyte) functions count real characters:

~~~php
<?php
$name = "Zoé";
echo strlen($name), "\n";          // 4  (bytes)
echo mb_strlen($name), "\n";       // 3  (characters)
echo mb_strtoupper($name), "\n";   // ZOÉ
~~~

Use «mb_strlen», «mb_substr» and «mb_strtoupper» whenever text may contain non-English characters.

### More string tools
~~~php
<?php
echo str_pad("7", 3, "0", STR_PAD_LEFT), "\n";   // 007
echo ucwords("ruy lopez"), "\n";                 // Ruy Lopez
echo number_format(1234567), "\n";               // 1,234,567
$parts = explode(",", "e4,e5,Nf3");              // ["e4", "e5", "Nf3"]
echo count($parts), "\n";                        // 3
var_dump(strpos("checkmate", "check"));          // int(0)  found at position 0
var_dump(strpos("checkmate", "draw"));           // bool(false)
~~~

«strpos» returns the position **or false**. Because 0 is falsy, always compare with «!== false» (or use «str_contains»).

### Regular expressions
A **regular expression** (regex) describes a text pattern. PHP uses the «preg_» functions (Perl-compatible). The pattern sits between delimiters, usually slashes:

~~~php
<?php
// Is this a square like e4?
var_dump(preg_match('/^[a-h][1-8]$/', "e4"));   // int(1)
var_dump(preg_match('/^[a-h][1-8]$/', "z9"));   // int(0)

// Capture groups
if (preg_match('/^([a-h])([1-8])$/', "g7", $m)) {
    echo "file $m[1], rank $m[2]\n";            // file g, rank 7
}

echo preg_replace('/\d/', "#", "e4 e5"), "\n";  // e# e#
echo preg_match_all('/[NBRQK]/', "Nf3 Bc4 O-O"), "\n";   // 2
print_r(preg_split('/\s+/', "e4   e5  Nf3"));   // ["e4", "e5", "Nf3"]
~~~

- «^» and «$» anchor the start and end; «[a-h]» is a range; «\d» a digit; «+» "one or more".
- Add the «u» flag («/.../u») when matching UTF-8 text.
- Put patterns in **single quotes** so PHP leaves the backslashes alone.`,
        m: ['Testing «if (strpos($s, "x"))», which is false when the match is at position 0.', 'Using «strlen» to count letters in text with accents or emoji. Use «mb_strlen».', 'Forgetting the delimiters: «preg_match("^a$", $s)» fails with a warning about the delimiter.'],
        s: 'Strings are bytes: use mb_ functions for real characters. strpos returns a position or false, so compare with !== false. preg_match, preg_replace, preg_match_all and preg_split work with regular expressions between delimiters.',
        p: { task: 'Write a function isValidSquare(string $s): bool with preg_match, then use preg_match_all to count the captures («x») in "exd5 Nxe4 Bb5 Qxd8".' },
        q: [
          { k: 'out', code: R`<?php
echo strlen("é"), mb_strlen("é");`, o: ['21', '11', '12', '22'], a: 0, e: 'é is two bytes in UTF-8 but one character.' },
          { k: 'out', code: R`<?php
echo preg_replace('/[0-9]+/', "N", "a12b3");`, o: ['aNbN', 'aNNbN', 'a12b3', 'NaNb'], a: 0, e: '[0-9]+ matches runs of digits, "12" and "3", each replaced by N.' },
          { k: 'mc', q: 'What does «strpos("hello", "h")» return?', o: ['0', '1', 'true', 'false'], a: 0, e: 'The match starts at position 0, which is falsy. Compare with !== false.' },
          { k: 'fill', q: 'Split a sentence into words on spaces.', code: R`$words = ___(" ", "e4 e5 Nf3");`, a: ['explode'], e: 'explode(separator, string) splits a string into an array.' },
          {
            k: 'bug',
            code: R`<?php
$move = "check";
if (strpos($move, "check")) {
    echo "Check!";
}`,
            a: 3,
            e: 'The match is at position 0, which is falsy, so nothing prints. Compare against false strictly.',
            fix: 'if (strpos($move, "check") !== false) {'
          },
          { k: 'mc', q: 'Which function returns how many times a pattern matches?', o: ['preg_match_all', 'preg_match', 'preg_split', 'preg_quote'], a: 0, e: 'preg_match stops at the first match (returns 0 or 1); preg_match_all counts all.' }
        ]
      },
      {
        t: 'Errors and exceptions',
        b: R`
An **exception** is an object that says "something went wrong here". Throwing one stops the normal flow. Catching one lets you react.

~~~php
<?php
function move(string $square): string
{
    if (!preg_match('/^[a-h][1-8]$/', $square)) {
        throw new InvalidArgumentException("Bad square: $square");
    }
    return "Moved to $square";
}

try {
    echo move("e4"), "\n";
    echo move("z9"), "\n";     // throws, the next line is skipped
    echo "never printed\n";
} catch (InvalidArgumentException $e) {
    echo "Error: ", $e->getMessage(), "\n";   // Error: Bad square: z9
} finally {
    echo "Clock stopped\n";                    // always runs
}
~~~

### The family tree
Everything you can throw implements **Throwable**. It has two branches:
- **Exception**: problems your code expects and may handle, such as «InvalidArgumentException», «RuntimeException» or «JsonException».
- **Error**: problems PHP itself finds, such as «TypeError», «ValueError» and «DivisionByZeroError».

«catch (Exception $e)» does **not** catch an «Error». Use «catch (Throwable $e)» at the very top of your program if you want a last-resort handler.

### Your own exceptions
~~~php
<?php
class IllegalMoveException extends Exception {}

function castle(bool $kingMoved): void
{
    if ($kingMoved) {
        throw new IllegalMoveException("The king has already moved");
    }
}

try {
    castle(true);
} catch (IllegalMoveException | TypeError $e) {   // catch two kinds
    echo get_class($e), ": ", $e->getMessage(), "\n";
}
// IllegalMoveException: The king has already moved

try {
    echo intdiv(10, 0);
} catch (DivisionByZeroError) {   // PHP 8: the variable is optional
    echo "Cannot divide by zero\n";
}
~~~

Since PHP 8, «throw» is an expression, so you can write «$name = $input ?? throw new Exception("Name required");».

Catch an exception only where you can **do** something about it. Swallowing errors with an empty «catch {}» hides bugs.`,
        m: ['Catching «Exception» and expecting it to catch a «TypeError». Errors are a separate branch of Throwable.', 'Writing an empty catch block, which silently hides real problems.', 'Using exceptions for normal control flow, like ending a loop.'],
        s: 'throw an exception to signal a problem; try/catch reacts and finally always runs. Throwable splits into Exception (your code) and Error (PHP engine). Make custom exceptions by extending Exception, and catch several kinds with |.',
        p: { task: 'Write parseRating(string $s): int that throws InvalidArgumentException unless $s is digits only, then call it inside try/catch for "1850" and "abc".' },
        q: [
          { k: 'out', code: R`<?php
try {
    echo "A";
    throw new Exception("x");
    echo "B";
} catch (Exception $e) {
    echo "C";
} finally {
    echo "D";
}`, o: ['ACD', 'ABCD', 'AC', 'ABD'], a: 0, e: 'After the throw, B is skipped; catch prints C and finally prints D.' },
          { k: 'out', code: R`<?php
try {
    throw new RuntimeException("Flag fell");
} catch (Exception $e) {
    echo $e->getMessage();
}`, o: ['Flag fell', 'RuntimeException', 'Exception', 'Fatal error'], a: 0, e: 'RuntimeException extends Exception, so the catch block runs and prints the message.' },
          { k: 'mc', q: 'Which type does «catch (Exception $e)» NOT catch?', o: ['TypeError', 'RuntimeException', 'InvalidArgumentException', 'JsonException'], a: 0, e: 'TypeError is an Error, not an Exception. Both implement Throwable.' },
          { k: 'fill', q: 'Signal a problem by creating and throwing an exception.', code: R`___ new InvalidArgumentException("Bad rating");`, a: ['throw'], e: 'throw stops normal flow and hands the exception to the nearest matching catch.' },
          {
            k: 'bug',
            code: R`<?php
try {
    $r = intdiv(5, 0);
} catch (Exception $e) {
    echo "Oops";
}`,
            a: 4,
            e: 'DivisionByZeroError is an Error, so catch (Exception) misses it and the script dies. Catch the right type (or Throwable).',
            fix: '} catch (DivisionByZeroError $e) {'
          },
          { k: 'mc', q: 'When does a «finally» block run?', o: ['Always, whether or not an exception was thrown', 'Only if an exception was caught', 'Only if no exception happened', 'Only in PHP 7'], a: 0, e: 'finally is for clean-up that must always happen.' }
        ]
      },
      {
        t: 'Reading and writing files',
        b: R`
### The quick way
For small files, read or write everything in one call:

~~~php
<?php
$path = __DIR__ . "/moves.txt";       // __DIR__ is this script's folder

file_put_contents($path, "e4\n");                 // create or overwrite
file_put_contents($path, "e5\n", FILE_APPEND);    // add to the end

echo file_get_contents($path);   // e4 then e5 on two lines

$lines = file($path, FILE_IGNORE_NEW_LINES);      // array of lines
echo count($lines), "\n";                          // 2
~~~

«file_get_contents» returns «false» (with a warning) if the file cannot be read, so check before using the result:

~~~php
<?php
$text = @file_get_contents("missing.txt");
if ($text === false) {
    echo "Could not read the file\n";
}
~~~

(The «@» hides the warning. Use it rarely and only when you check the result yourself.)

### Line by line for big files
Reading a huge log file into memory at once is wasteful. Open a **handle** and read one line at a time:

~~~php
<?php
$handle = fopen(__DIR__ . "/games.log", "r");   // "r" read, "w" write, "a" append
if ($handle === false) {
    exit("Cannot open log\n");
}
$count = 0;
while (($line = fgets($handle)) !== false) {
    if (str_contains($line, "1-0")) {
        $count++;
    }
}
fclose($handle);
echo "White won $count games\n";
~~~

### Useful helpers
- «file_exists», «is_file», «is_dir», «filesize», «unlink» (delete), «mkdir», «rename».
- «glob(__DIR__ . "/*.pgn")» lists matching files.
- «sys_get_temp_dir()» and «tempnam()» give a safe place for temporary files.

Build paths from «__DIR__», not from the current folder: a web server or a cron job may start your script from somewhere else.`,
        m: ['Using relative paths like «"data.txt"», which depend on where the script was started from. Build them from «__DIR__».', 'Not checking for «false» from «file_get_contents» or «fopen».', 'Forgetting «FILE_APPEND», so each write replaces the whole file.'],
        s: 'file_get_contents and file_put_contents (with FILE_APPEND) handle small files; file() returns lines. For big files use fopen, fgets in a loop and fclose. Check for false and build paths with __DIR__.',
        p: { task: 'Write a script that appends a move to moves.txt each time it runs, then prints all moves numbered.' },
        q: [
          { k: 'out', code: R`<?php
$f = tempnam(sys_get_temp_dir(), "cc");
file_put_contents($f, "e4\n");
file_put_contents($f, "e5\n", FILE_APPEND);
file_put_contents($f, "d4\n", FILE_APPEND);
echo count(file($f));
unlink($f);`, o: ['3', '1', '2', '6'], a: 0, e: 'The first write creates the file and two appends add lines, so file() returns 3 lines.' },
          { k: 'mc', q: 'What does «file_put_contents($p, "x")» do to an existing file without flags?', o: ['Replaces its contents', 'Adds "x" to the end', 'Throws an exception', 'Does nothing'], a: 0, e: 'Without FILE_APPEND it overwrites.' },
          { k: 'mc', q: 'Why build paths with «__DIR__»?', o: ['It is the folder of the current script, wherever PHP was started', 'It is faster than strings', 'It makes files read-only', 'It is required on Windows only'], a: 0, e: 'Relative paths depend on the working directory, which can change.' },
          { k: 'fill', q: 'Open a file for reading.', code: R`$h = fopen($path, "___");`, a: ['r', 'rb'], e: '"r" opens for reading.' },
          {
            k: 'bug',
            code: R`<?php
$h = fopen(__DIR__ . "/log.txt", "r");
while ($line = fgets($h) !== false) {
    echo $line;
}
fclose($h);`,
            a: 3,
            e: '!== binds tighter than =, so $line becomes true or false instead of the text. Wrap the assignment in brackets.',
            fix: 'while (($line = fgets($h)) !== false) {'
          }
        ]
      },
      {
        t: 'JSON and CSV',
        b: R`
**JSON** is the common language of web APIs. PHP converts arrays to JSON and back with two functions.

~~~php
<?php
$player = ["name" => "Ada", "rating" => 1850, "openings" => ["Sicilian", "French"]];

echo json_encode($player), "\n";
// {"name":"Ada","rating":1850,"openings":["Sicilian","French"]}

$back = json_decode('{"name":"Bo","rating":2010}', true);   // true = arrays
echo $back["name"], "\n";       // Bo

$obj = json_decode('{"name":"Cy"}');                         // no true = stdClass object
echo $obj->name, "\n";          // Cy
~~~

- A list (keys 0, 1, 2...) becomes a JSON array «[...]»; anything else becomes an object «{...}».
- «JSON_PRETTY_PRINT» adds line breaks and indentation; «JSON_UNESCAPED_SLASHES» and «JSON_UNESCAPED_UNICODE» keep «/» and «é» readable.
- By default, «json_decode» returns «null» on bad input. Add «JSON_THROW_ON_ERROR» to get a «JsonException» instead:

~~~php
<?php
try {
    $data = json_decode("{bad json}", true, flags: JSON_THROW_ON_ERROR);
} catch (JsonException $e) {
    echo "Invalid JSON: ", $e->getMessage(), "\n";   // Invalid JSON: Syntax error
}
var_dump(json_validate('{"ok":true}'));   // bool(true)  (PHP 8.3+)
~~~

### CSV
Spreadsheets export **CSV** (comma-separated values). Never split CSV with «explode»: quoted fields may contain commas. Use the CSV functions:

~~~php
<?php
$row = str_getcsv('Ada,1850,"London, UK"');
echo count($row), " ", $row[2], "\n";   // 3 London, UK

$out = fopen("php://output", "w");       // write straight to the screen
fputcsv($out, ["Bo", 2010, "Paris, FR"]);   // Bo,2010,"Paris, FR"
fclose($out);
~~~

To read a CSV file, open it with «fopen» and call «fgetcsv($handle)» in a loop; each call returns one row as an array.`,
        m: ['Forgetting the second argument «true» and then using «$data["name"]» on an object.', 'Not checking for invalid JSON: «json_decode» quietly returns null unless you pass JSON_THROW_ON_ERROR.', 'Splitting CSV lines with explode, which breaks on quoted commas.'],
        s: 'json_encode turns arrays into JSON (lists become arrays, others objects); json_decode($s, true) gives arrays. Use JSON_THROW_ON_ERROR to catch bad input. For CSV use str_getcsv, fgetcsv and fputcsv.',
        p: { task: 'Store three players as an array, save them to players.json with JSON_PRETTY_PRINT, read the file back with json_decode(..., true) and print each name.' },
        q: [
          { k: 'out', code: R`<?php
echo json_encode(["a" => 1, "b" => [true, null]]);`, o: ['{"a":1,"b":[true,null]}', '["a"=>1,"b"=>[true,null]]', '{"a":1,"b":[1,""]}', '{a:1,b:[true,null]}'], a: 0, e: 'String keys make an object; the list becomes a JSON array; true and null map directly.' },
          { k: 'out', code: R`<?php
$d = json_decode('{"p":{"r":5}}', true);
echo $d["p"]["r"] * 2;`, o: ['10', '5', '55', 'Error'], a: 0, e: 'With true, nested objects become nested arrays.' },
          { k: 'mc', q: 'What does «json_decode("not json")» return by default?', o: ['null', 'false', 'An empty array', 'It throws JsonException'], a: 0, e: 'Only with JSON_THROW_ON_ERROR does it throw.' },
          { k: 'fill', q: 'Decode JSON into associative arrays rather than objects.', code: R`$data = json_decode($json, ___);`, a: ['true'], e: 'The second argument true means associative arrays.' },
          {
            k: 'bug',
            code: R`<?php
$json = '{"name":"Ada"}';
$p = json_decode($json);
echo $p["name"];`,
            a: 3,
            e: 'Without true, json_decode returns a stdClass object, and $p["name"] throws «Cannot use object of type stdClass as array».',
            fix: '$p = json_decode($json, true);'
          },
          { k: 'mc', q: 'Why use str_getcsv instead of explode(",", ...)?', o: ['Quoted fields can contain commas', 'explode is deprecated', 'str_getcsv is faster', 'explode cannot handle numbers'], a: 0, e: 'CSV quoting rules need a real parser.' }
        ]
      },
      {
        t: 'Including files, namespaces and autoloading',
        b: R`
### Splitting code into files
~~~php
<?php
// index.php
require __DIR__ . "/helpers.php";     // fatal error if missing
require_once __DIR__ . "/config.php"; // loads it at most once
include __DIR__ . "/footer.php";      // only a warning if missing

echo pieceValue("Q");
~~~

- «require» stops with a fatal error if the file is missing; «include» only warns and continues.
- The «_once» versions skip files that were already loaded, avoiding «Cannot redeclare function» errors.
- Never include a path built from user input; attackers could load files you did not intend.

### Namespaces
Big projects and libraries both have classes called «User» or «Logger». **Namespaces** keep their names apart, like folders for code:

~~~php
<?php
namespace Club\Chess;

class Board
{
    public function size(): int
    {
        return 8;
    }
}

function greet(): string
{
    return "Welcome to " . __NAMESPACE__;
}

echo Board::class, "\n";   // Club\Chess\Board
echo greet(), "\n";        // Welcome to Club\Chess
~~~

In another file you **import** names with «use»:

~~~php
<?php
namespace App;

use Club\Chess\Board;
use Club\Chess\Board as ChessBoard;   // an alias

$board = new Board();
echo strlen("e4");   // global functions still work: PHP falls back to the global namespace
~~~

### Autoloading
Writing «require» for every class gets tiring. An **autoloader** loads a class file the first time the class is used. In real projects **Composer** generates one for you following the **PSR-4** rule: namespace «App\Models\User» lives in «src/Models/User.php».

~~~php
<?php
require __DIR__ . "/vendor/autoload.php";   // Composer's autoloader

use App\Models\User;
$u = new User();   // src/Models/User.php is loaded automatically
~~~

You will set up Composer properly at Rook rank.`,
        m: ['Using «include» for files the program cannot work without. Use «require».', 'Forgetting the «use» import and getting «Class "Board" not found» in another namespace.', 'Putting anything except «declare» before the «namespace» line.'],
        s: 'require/include load other files (require is fatal if missing, _once avoids double loading). Namespaces group names; use imports them. Composer\'s PSR-4 autoloader loads classes from matching file paths automatically.',
        p: { task: 'Create src/Board.php in namespace App with a Board class, and index.php that requires it, imports it with use and prints Board::class.' },
        q: [
          { k: 'out', code: R`<?php
namespace App\Chess;

class Knight {}

echo Knight::class;`, o: ['App\\Chess\\Knight', 'Knight', 'App/Chess/Knight', '\\Knight'], a: 0, e: '::class gives the fully qualified class name, including the namespace.' },
          { k: 'mc', q: 'What is the difference between require and include when the file is missing?', o: ['require stops with a fatal error; include warns and continues', 'include stops; require warns', 'Both stop', 'Both silently continue'], a: 0, e: 'require is for files your code cannot live without.' },
          { k: 'mc', q: 'Under PSR-4 with App\\ mapped to src/, where does App\\Models\\User live?', o: ['src/Models/User.php', 'src/App/Models/User.php', 'Models/User.class.php', 'vendor/App/User.php'], a: 0, e: 'The namespace prefix maps to the folder, and the rest becomes the path.' },
          { k: 'fill', q: 'Import the Board class into this file.', code: R`___ Club\Chess\Board;`, a: ['use'], e: 'use imports a name from another namespace.' },
          {
            k: 'bug',
            code: R`<?php
require __DIR__ . "helpers.php";
echo pieceValue("Q");`,
            a: 2,
            e: '__DIR__ has no slash at the end, so this looks for a file like /home/adahelpers.php and require stops with a fatal error. Start the file name with a slash.',
            fix: 'require __DIR__ . "/helpers.php";'
          }
        ]
      },
      {
        t: 'A tour of the standard library',
        b: R`
PHP comes with "batteries included". Before writing a helper, check whether PHP already has one at [php.net/manual](https://www.php.net/manual/en/).

### Maths
~~~php
<?php
echo abs(-5), " ", max(3, 9, 4), " ", min([7, 2, 8]), "\n";   // 5 9 2
echo round(2.5), " ", round(3.14159, 2), "\n";                // 3 3.14
echo floor(2.7), " ", ceil(2.1), " ", sqrt(16), "\n";         // 2 3 4
echo random_int(1, 6), "\n";      // a secure random dice roll
~~~

«round» rounds halves away from zero. «random_int» uses a cryptographically secure source; prefer it to «rand».

### Dates and times
Use «DateTimeImmutable». Every change returns a **new** object, so you cannot change a date by accident:

~~~php
<?php
$start = new DateTimeImmutable("2024-03-15");
echo $start->format("D, d M Y"), "\n";            // Fri, 15 Mar 2024
$next = $start->modify("+1 week");
echo $next->format("Y-m-d"), "\n";                // 2024-03-22
echo $start->diff($next)->days, "\n";             // 7
~~~

Set the time zone explicitly in real apps (in php.ini «date.timezone» or with «new DateTimeZone("Europe/London")»).

### Data structures from SPL
The **Standard PHP Library** adds ready-made structures: «SplStack», «SplQueue», «SplPriorityQueue», «SplObjectStorage» and «ArrayObject».

~~~php
<?php
$queue = new SplQueue();
$queue->enqueue("Ada");
$queue->enqueue("Bo");
echo $queue->dequeue(), "\n";   // Ada  (first in, first out)
echo count($queue), "\n";       // 1
~~~

### Extensions
Much of PHP lives in **extensions**: «mbstring» (multibyte text), «intl» (internationalisation), «pdo» (databases), «curl» (HTTP), «sodium» (modern cryptography), «openssl». Run «php -m» to see what your installation has. JSON has been always on since PHP 8.0.`,
        m: ['Writing your own helpers for things PHP already has, like «array_sum», «str_pad» or «array_column».', 'Using the mutable «DateTime» and changing a date that another part of the code still uses. Prefer DateTimeImmutable.', 'Using «rand()» or «mt_rand()» for tokens or passwords. Use «random_int» or «random_bytes».'],
        s: 'The standard library covers maths (round, floor, random_int), dates (DateTimeImmutable with format, modify and diff), SPL structures (SplQueue, SplStack) and many extensions; php -m lists them.',
        p: { task: 'A tournament starts on 2024-06-01 with one round every 3 days for 5 rounds. Print each round\'s date with DateTimeImmutable and modify.' },
        q: [
          { k: 'out', code: R`<?php
$a = new DateTimeImmutable("2024-01-01");
$b = new DateTimeImmutable("2024-03-01");
echo $a->diff($b)->days;`, o: ['60', '59', '61', '2'], a: 0, e: 'January has 31 days and February 2024 (a leap year) has 29: 60 days.' },
          { k: 'out', code: R`<?php
echo round(2.5), floor(2.9), abs(-1);`, o: ['321', '221', '331', '2.52.91'], a: 0, e: 'round(2.5) = 3 (halves go away from zero), floor(2.9) = 2, abs(-1) = 1.' },
          { k: 'mc', q: 'Why prefer DateTimeImmutable over DateTime?', o: ['Changes return a new object, so the original cannot be changed by accident', 'It is the only one that supports time zones', 'DateTime is removed in PHP 8', 'It is faster to print'], a: 0, e: 'Immutability prevents surprise changes shared between variables.' },
          { k: 'fill', q: 'Pick a secure random number from 1 to 6.', code: R`$roll = ___(1, 6);`, a: ['random_int'], e: 'random_int is cryptographically secure.' },
          {
            k: 'bug',
            code: R`<?php
$d = new DateTimeImmutable("2024-05-01");
$d->modify("+1 day");
echo $d->format("Y-m-d");`,
            a: 3,
            e: 'DateTimeImmutable::modify returns a new object; the result is thrown away, so it still prints 2024-05-01.',
            fix: '$d = $d->modify("+1 day");'
          },
          { k: 'mc', q: 'Which command lists the extensions loaded in your PHP?', o: ['php -m', 'php -v', 'php -e', 'composer list'], a: 0, e: '-m prints compiled and loaded modules.' }
        ]
      },
      {
        t: 'Debugging basics',
        b: R`
Debugging is detective work: form a guess, test it, narrow it down.

### Look inside your values
~~~php
<?php
$game = ["white" => "Ada", "moves" => ["e4", "e5"], "rated" => true];

var_dump($game["rated"]);           // bool(true): type and value
print_r($game["moves"]);            // readable structure
var_export($game["moves"]);         // valid PHP code you could paste back
echo "\n";
$text = print_r($game, true);       // true = return the text instead of printing it
error_log("Game state: " . $text);  // write to the error log, not the page
~~~

«var_export($game["moves"])» prints:

~~~text
array (
  0 => 'e4',
  1 => 'e5',
)
~~~

In Laravel and Symfony projects you will see «dump($x)» and «dd($x)» ("dump and die") from the **symfony/var-dumper** package. They print colourful, collapsible output.

### A simple method
1. **Reproduce** the bug with the smallest input you can.
2. **Read** the full error message and stack trace.
3. **Print** values just before the place things go wrong.
4. **Halve** the search: comment out or check the middle of the code and see which half holds the bug.
5. **Fix**, then add a test so it never comes back (Rook rank).

~~~php
<?php
function average(array $scores): float
{
    error_log("average() got " . count($scores) . " scores");   // trace
    if ($scores === []) {
        throw new InvalidArgumentException("No scores");
    }
    return array_sum($scores) / count($scores);
}
echo average([1, 0, 1, 1]);   // 0.75
~~~

### Real debuggers
Printing works everywhere, but a **step debugger** is faster for hard bugs. **Xdebug** pauses the program at a breakpoint and lets you inspect every variable in VS Code or PhpStorm. You will set it up at Queen rank.

### Where do errors go?
«php --ini» shows which php.ini file is used. «error_log» and «log_errors» there decide where messages are written. On the command line they appear in the terminal.`,
        m: ['Leaving «var_dump» or «dd()» calls in code you deploy.', 'Changing many things at once while debugging, so you cannot tell which change fixed it.', 'Printing debug output in a web page before headers are sent, which breaks redirects and cookies. Use error_log.'],
        s: 'Inspect values with var_dump, print_r and var_export, log with error_log, and in frameworks use dump/dd. Reproduce, read, print, halve and fix; reach for Xdebug for harder bugs.',
        p: { task: 'Take a function that should return the highest rating but returns the lowest. Add error_log traces, find the bug, fix it and remove the traces.', code: R`<?php
function best(array $r): int
{
    $b = $r[0];
    foreach ($r as $x) {
        if ($x < $b) { $b = $x; }
    }
    return $b;
}` },
        q: [
          { k: 'out', code: R`<?php
var_export(false);
echo " ";
var_export("e4");`, o: ["false 'e4'", 'bool(false) string(2) "e4"', ' e4', 'false "e4"'], a: 0, e: 'var_export prints PHP code: false and a single-quoted string.' },
          { k: 'mc', q: 'What does the second argument «true» in «print_r($x, true)» do?', o: ['Returns the text instead of printing it', 'Adds types to the output', 'Prints in colour', 'Stops the script'], a: 0, e: 'Return mode lets you send the text to error_log or a file.' },
          { k: 'mc', q: 'What does «dd($x)» do in Laravel?', o: ['Dumps the value and stops the script', 'Deletes the database', 'Downloads a dependency', 'Doubles the value'], a: 0, e: '«dump and die» comes from symfony/var-dumper.' },
          { k: 'fill', q: 'Write a message to the server\'s error log instead of the page.', code: R`___("Board loaded");`, a: ['error_log'], e: 'error_log sends the message to the configured log.' },
          {
            k: 'bug',
            code: R`<?php
function average(array $s): float
{
    return array_sum($s) / count($s);
}
echo average([]);`,
            a: 6,
            e: 'An empty array makes count() 0 and the division throws DivisionByZeroError. Guard against it or pass real data.',
            fix: 'echo average([2, 4]);'
          },
          { k: 'mc', q: 'Which tool lets you pause PHP at a breakpoint and inspect variables in your editor?', o: ['Xdebug', 'Composer', 'PHP-CS-Fixer', 'OPcache'], a: 0, e: 'Xdebug is PHP\'s step debugger (and profiler).' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`<?php
$a = array_map(fn($x) => $x * $x, [1, 2, 3]);
echo implode(" ", $a);`, o: ['1 4 9', '1 2 3', '2 4 6', '149'], a: 0, e: 'Each number is squared and joined with spaces.' },
      { k: 'out', code: R`<?php
$s = ["b" => 2, "a" => 3, "c" => 1];
asort($s);
echo implode("", array_keys($s));`, o: ['cba', 'abc', 'acb', 'bac'], a: 0, e: 'asort orders by value (1, 2, 3) and keeps keys: c, b, a.' },
      { k: 'out', code: R`<?php
echo json_encode([10, 20]), json_encode([1 => 10, 2 => 20]);`, o: ['[10,20]{"1":10,"2":20}', '[10,20][10,20]', '{"0":10,"1":20}{"1":10,"2":20}', '[10,20]{1:10,2:20}'], a: 0, e: 'A list becomes a JSON array; keys starting at 1 are not a list, so they become an object.' },
      { k: 'out', code: R`<?php
function f(int $n): string
{
    if ($n < 0) {
        throw new DomainException("neg");
    }
    return "ok";
}
try {
    echo f(1), f(-1), f(2);
} catch (DomainException $e) {
    echo $e->getMessage();
}`, o: ['okneg', 'okokneg', 'neg', 'oknegok'], a: 0, e: 'echo evaluates its arguments in order and prints each one right away: "ok" appears, then f(-1) throws before f(2) runs.' },
      { k: 'mc', q: 'Which family does TypeError belong to?', o: ['Error', 'Exception', 'RuntimeException', 'LogicException'], a: 0, e: 'Engine errors extend Error; both Error and Exception implement Throwable.' },
      { k: 'mc', q: 'Which function counts the characters (not bytes) in "♔ wins"?', o: ['mb_strlen', 'strlen', 'count', 'str_word_count'], a: 0, e: '♔ takes 3 bytes in UTF-8; mb_strlen counts it as one character.' },
      { k: 'mc', q: 'What is the safest way to load a class file in a modern project?', o: ['Composer\'s PSR-4 autoloader', 'include with a path from $_GET', 'eval of the file contents', 'Copying the class into every file'], a: 0, e: 'Composer\'s autoloader loads classes from predictable paths.' },
      { k: 'fill', q: 'Make json_decode throw on bad input.', code: R`json_decode($s, true, flags: ___);`, a: ['JSON_THROW_ON_ERROR'], e: 'With this flag, invalid JSON throws JsonException.' },
      { k: 'fill', q: 'Read a file into an array of lines.', code: R`$lines = ___($path, FILE_IGNORE_NEW_LINES);`, a: ['file'], e: 'file() returns one array item per line.' },
      { k: 'fill', q: 'Check whether "e4" is a valid square with a regex.', code: R`if (___('/^[a-h][1-8]$/', "e4")) { echo "ok"; }`, a: ['preg_match'], e: 'preg_match returns 1 for a match and 0 otherwise.' },
      {
        k: 'bug',
        code: R`<?php
$scores = [5, 3, 8];
$sorted = sort($scores);
echo $sorted[0];`,
        a: 3,
        e: 'sort changes $scores in place and returns true; $sorted is not an array. Sort, then read $scores.',
        fix: 'sort($scores); $sorted = $scores;'
      },
      {
        k: 'bug',
        code: R`<?php
$i = array_search("e4", ["e4", "d4"]);
if ($i) {
    echo "found at $i";
} else {
    echo "not found";
}`,
        a: 3,
        e: 'array_search returns 0 for the first item, which is falsy, so it prints "not found". Compare with false strictly.',
        fix: 'if ($i !== false) {'
      },
      { k: 'out', code: R`<?php
$q = new SplStack();
$q->push("a");
$q->push("b");
$q->push("c");
echo $q->pop(), $q->pop();`, o: ['cb', 'ab', 'ba', 'bc'], a: 0, e: 'A stack is last in, first out: c comes off first, then b.' },
      { k: 'mc', q: 'What does «@» before a function call do?', o: ['Hides warnings that call produces', 'Makes it run in parallel', 'Forces strict types', 'Catches all exceptions'], a: 0, e: '@ suppresses error messages. Use it rarely and check the result yourself.' }
    ]
  });
})();
