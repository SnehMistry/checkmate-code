/* PHP — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('php', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Conditions: if, elseif and else',
        b: R`
A **condition** lets your program choose a path, like choosing a move depending on the position.

~~~php
<?php
$rating = 1650;

if ($rating >= 2000) {
    echo "Expert\n";
} elseif ($rating >= 1500) {
    echo "Club player\n";     // this one runs
} else {
    echo "Beginner\n";
}
~~~

PHP checks the conditions from top to bottom and runs only the **first** block whose condition is true.

### Truthy and falsy
An «if» does not need a real «true» or «false». PHP converts the value. These count as **false**:
- «false», «0», «0.0», «null»
- the empty string «""» and the string «"0"»
- an empty array «[]»

Everything else is **true**, including «"false"», «"0.0"» and «" "».

~~~php
<?php
$captured = [];
if (!$captured) {
    echo "No captures yet\n";     // runs: [] is falsy
}

$input = "0";
if ($input) {
    echo "never printed\n";
}
echo $input === "0" ? "zero\n" : "other\n";   // zero
~~~

### The ternary operator
«condition ? valueIfTrue : valueIfFalse» picks a value in one line. Combine conditions with «&&» (and), «||» (or) and «!» (not):

~~~php
<?php
$time = 30;
$increment = 0;
$type = ($time < 10 && $increment === 0) ? "blitz" : "rapid";
echo $type;   // rapid
~~~`,
        m: ['Using «=» instead of «===» inside the condition, which assigns instead of comparing.', 'Forgetting that the string «"0"» is falsy, so «if ($input)» skips a real answer of 0.', 'Writing «else if» and «elseif» interchangeably inside the colon syntax used in templates; there only «elseif» works.'],
        s: 'if, elseif and else run the first matching block. PHP turns values into true or false: 0, "", "0", null and [] are falsy. The ternary ?: chooses between two values.',
        p: { task: 'Given a number of points from 0 to 10, print "win" (above 5), "draw" (exactly 5) or "loss" (below 5).', code: R`<?php
$points = 6;` },
        q: [
          { k: 'out', code: R`<?php
$n = 0;
if ($n) {
    echo "A";
} elseif ($n === 0) {
    echo "B";
} else {
    echo "C";
}`, o: ['B', 'A', 'C', 'AB'], a: 0, e: '0 is falsy, so the first block is skipped; $n === 0 is true, so "B" prints.' },
          { k: 'mc', q: 'Which of these is truthy in PHP?', o: ['"false"', '"0"', '0', '[]'], a: 0, e: 'Any non-empty string except "0" is true, even the word "false".' },
          { k: 'fill', q: 'Complete the ternary so $label is "even" or "odd".', code: R`$label = $n % 2 === 0 ___ "even" : "odd";`, a: ['?'], e: 'The ternary operator is condition ? a : b.' },
          {
            k: 'bug',
            code: R`<?php
$score = 3;
if ($score > 5) {
    echo "Win";
} else ($score === 5) {
    echo "Draw";
}`,
            a: 5,
            e: '«else» takes no condition. To test another condition use «elseif».',
            fix: '} elseif ($score === 5) {'
          },
          { k: 'mc', q: 'If two conditions in an if/elseif chain are both true, which blocks run?', o: ['Only the first true one', 'Both', 'Only the last true one', 'None'], a: 0, e: 'PHP stops checking after the first match.' }
        ]
      },
      {
        t: 'match and switch',
        b: R`
When you compare one value against many options, «match» (PHP 8.0+) is clean and safe.

~~~php
<?php
$piece = "N";

$name = match ($piece) {
    "K" => "King",
    "Q" => "Queen",
    "R", "r" => "Rook",          // several values share one arm
    "N" => "Knight",
    default => "Unknown",
};
echo $name;   // Knight
~~~

Facts about «match»:
- It **returns a value**, so you assign it.
- It compares with **===** (strict), so «"1"» does not match «1».
- With no matching arm and no «default», it throws an «UnhandledMatchError».
- Use «match (true)» to test ranges:

~~~php
<?php
$rating = 2100;
echo match (true) {
    $rating >= 2500 => "Grandmaster level",
    $rating >= 2000 => "Expert",
    default => "Improving",
};   // Expert
~~~

### The older switch
«switch» is common in older code. It compares with **==** (loose) and **falls through** to the next case unless you write «break»:

~~~php
<?php
$day = "Sat";
switch ($day) {
    case "Sat":
    case "Sun":
        echo "Weekend tournament\n";
        break;
    default:
        echo "Club night\n";
}
~~~

Prefer «match» in new code. It is shorter, strict and cannot fall through by accident.`,
        m: ['Forgetting «break» in a switch, so the next case runs too.', 'Expecting «match» to compare loosely: «match("1") { 1 => ... }» does not match.', 'Leaving out «default» in a match that might see other values, which throws UnhandledMatchError.'],
        s: 'match returns a value, compares strictly and throws UnhandledMatchError if nothing matches. switch compares loosely and falls through without break. Prefer match.',
        p: { task: 'Use match to turn a result code ("1-0", "0-1", "1/2-1/2") into "White wins", "Black wins" or "Draw", with a default of "Unknown".', code: R`<?php
$result = "1/2-1/2";` },
        q: [
          { k: 'out', code: R`<?php
echo match ("1") {
    1 => "int",
    "1" => "string",
    default => "none",
};`, o: ['string', 'int', 'none', 'UnhandledMatchError'], a: 0, e: 'match uses ===, so "1" only matches the string arm.' },
          { k: 'out', code: R`<?php
$x = 2;
switch ($x) {
    case 1:
        echo "one";
    case 2:
        echo "two";
    case 3:
        echo "three";
        break;
    default:
        echo "other";
}`, o: ['twothree', 'two', 'twothreeother', 'onetwothree'], a: 0, e: 'Without a break after case 2, execution falls through into case 3, then stops at break.' },
          { k: 'mc', q: 'What happens when no arm of a match fits and there is no default?', o: ['An UnhandledMatchError is thrown', 'It returns null', 'It returns false', 'The first arm is used'], a: 0, e: 'match is exhaustive: an unmatched value is an error.' },
          { k: 'fill', q: 'Give the match a fallback arm.', code: R`$n = match ($c) { "a" => 1, ___ => 0 };`, a: ['default'], e: 'default catches every other value.' },
          {
            k: 'bug',
            code: R`<?php
$piece = "Q";
$value = match ($piece) {
    "Q" => 9,
    "R" => 5;
    default => 1,
};`,
            a: 5,
            e: 'Arms in a match are separated by commas, not semicolons.',
            fix: '    "R" => 5,'
          },
          { k: 'mc', q: 'How does switch compare values?', o: ['Loosely, like ==', 'Strictly, like ===', 'By reference', 'Only by type'], a: 0, e: 'switch uses loose comparison; match uses strict.' }
        ]
      },
      {
        t: 'Loops: while, do-while and for',
        b: R`
A **loop** repeats code. PHP has «while», «do-while», «for» and «foreach» (next lesson).

### while
Repeats while the condition is true. Check it before each turn:

~~~php
<?php
$pawns = 8;
while ($pawns > 5) {
    echo "Pawn lost, $pawns left\n";
    $pawns--;
}
// prints for 8, 7 and 6
~~~

### do-while
Runs the body **at least once**, then checks:

~~~php
<?php
$tries = 0;
do {
    $tries++;
    echo "Try $tries\n";
} while ($tries < 2);
// Try 1
// Try 2
~~~

### for
Best when you know how many times. It has three parts: start; condition; step.

~~~php
<?php
for ($rank = 1; $rank <= 8; $rank++) {
    if ($rank === 3) {
        continue;   // skip this turn
    }
    if ($rank === 6) {
        break;      // leave the loop
    }
    echo $rank, " ";
}
// 1 2 4 5
~~~

- «continue» jumps to the next turn.
- «break» leaves the loop completely.

### Beware endless loops
If the condition never becomes false, the loop never stops. On the command line press Ctrl+C. On a web server PHP stops it after «max_execution_time» (30 seconds by default).`,
        m: ['Forgetting to change the loop variable in a while loop, which loops forever.', 'Off-by-one: «$i < 8» runs for 0 to 7, «$i <= 8» runs once more.', 'Using commas instead of semicolons inside «for (...)».'],
        s: 'while checks first, do-while runs at least once, for packs start, condition and step into one line. continue skips a turn and break leaves the loop.',
        p: { task: 'Print the numbers of the eight ranks from 8 down to 1 with a for loop, then do the same with a while loop.' },
        q: [
          { k: 'out', code: R`<?php
for ($i = 0; $i < 3; $i++) {
    echo $i;
}`, o: ['012', '123', '0123', '01'], a: 0, e: '$i takes the values 0, 1 and 2; at 3 the condition fails.' },
          { k: 'out', code: R`<?php
$n = 10;
do {
    echo $n;
} while ($n < 5);`, o: ['10', '(nothing)', '105', '5'], a: 0, e: 'do-while runs once before checking, so 10 prints even though 10 < 5 is false.' },
          { k: 'mc', q: 'What does «continue» do inside a loop?', o: ['Skips to the next turn', 'Leaves the loop', 'Restarts the program', 'Pauses for one second'], a: 0, e: 'continue ends the current turn; break ends the loop.' },
          { k: 'fill', q: 'Leave the loop immediately.', code: R`if ($found) { ___; }`, a: ['break'], e: 'break exits the nearest loop (or switch).' },
          {
            k: 'bug',
            code: R`<?php
$count = 3;
while ($count > 0) {
    echo $count;
}`,
            a: 4,
            e: '$count never changes, so the loop runs forever. Decrease it each turn.',
            fix: '    echo $count--;'
          }
        ]
      },
      {
        t: 'Indexed arrays and foreach',
        b: R`
An **array** holds many values in one variable. A list of moves, a row of squares, a team of players.

~~~php
<?php
$moves = ["e4", "e5", "Nf3"];
echo $moves[0], "\n";       // e4   (positions start at 0)
echo count($moves), "\n";   // 3

$moves[] = "Nc6";           // add to the end
echo $moves[3], "\n";       // Nc6
echo implode(" ", $moves);  // e4 e5 Nf3 Nc6
~~~

The position number is called the **index** or **key**. Square brackets «[]» create arrays; you may also meet the older «array(...)».

### foreach
«foreach» visits each item in order. It is the usual way to loop over an array:

~~~php
<?php
$team = ["Ada", "Bo", "Cy"];

foreach ($team as $player) {
    echo "Board player: $player\n";
}

foreach ($team as $board => $player) {
    echo ($board + 1) . ". $player\n";   // 1. Ada  2. Bo  3. Cy
}
~~~

### Changing items while looping
The loop variable is a **copy**. To change the array itself, use the index or loop by **reference** with «&»:

~~~php
<?php
$scores = [1, 2, 3];
foreach ($scores as $i => $s) {
    $scores[$i] = $s * 10;
}
echo implode(",", $scores);   // 10,20,30
~~~

If you do use «foreach ($a as &$v)», write «unset($v);» after the loop. The reference stays alive and a later loop using «$v» would overwrite your last item.

### Handy functions
- «count($a)», «in_array("e4", $a)», «array_push($a, $x)», «array_pop($a)»
- «sort($a)» sorts in place; «array_reverse($a)» returns a reversed copy.
- «range(1, 8)» builds «[1, 2, 3, 4, 5, 6, 7, 8]».`,
        m: ['Reading «$a[count($a)]» to get the last item. The last index is «count($a) - 1».', 'Changing the loop variable in foreach and expecting the array to change.', 'Forgetting «unset($v)» after a by-reference foreach.'],
        s: 'Arrays hold ordered lists; indexes start at 0, $a[] = x appends and count gives the length. foreach visits each value (and key). Change items through the index or a reference, and unset the reference afterwards.',
        p: { task: 'Store the first five moves of a game in an array, print them numbered "1. e4" and so on, then add a sixth move and print the count.', code: R`<?php
$moves = ["e4", "e5", "Nf3", "Nc6", "Bb5"];` },
        q: [
          { k: 'out', code: R`<?php
$a = ["a", "b"];
$a[] = "c";
echo count($a), $a[2];`, o: ['3c', '2c', '3b', '3 c'], a: 0, e: '$a[] appends "c" at index 2, making 3 items.' },
          { k: 'out', code: R`<?php
$a = [1, 2, 3];
foreach ($a as &$v) {}
foreach ($a as $v) {}
echo implode(",", $a);`, o: ['1,2,2', '1,2,3', '3,3,3', '1,1,1'], a: 0, e: 'After the first loop $v still refers to $a[2]. The second loop writes each value into $a[2]: 1, then 2, then 2.' },
          { k: 'mc', q: 'What is the index of the first item in a PHP list?', o: ['0', '1', '-1', 'It depends on php.ini'], a: 0, e: 'Automatic indexes start at 0.' },
          { k: 'fill', q: 'Loop over each player in $team.', code: R`foreach ($team ___ $player) { echo $player; }`, a: ['as'], e: 'The syntax is foreach ($array as $value).' },
          {
            k: 'bug',
            code: R`<?php
$moves = ["e4", "e5", "Nf3"];
$last = $moves[count($moves)];
echo $last;`,
            a: 3,
            e: 'count is 3 but the last index is 2, so PHP warns «Undefined array key 3».',
            fix: '$last = $moves[count($moves) - 1];'
          },
          { k: 'mc', q: 'Which function joins array items into one string?', o: ['implode', 'explode', 'join_all', 'concat'], a: 0, e: 'implode(", ", $a) joins; explode splits a string into an array.' }
        ]
      },
      {
        t: 'Associative arrays',
        b: R`
An **associative array** uses names (string keys) instead of numbers. Other languages call this a dictionary or map. PHP uses the very same array type for both.

~~~php
<?php
$player = [
    "name" => "Ada",
    "rating" => 1850,
    "country" => "UK",
];

echo $player["name"], "\n";     // Ada
$player["rating"] += 25;        // update
$player["title"] = "CM";        // add a new key
unset($player["country"]);      // remove a key

foreach ($player as $key => $value) {
    echo "$key: $value\n";
}
// name: Ada
// rating: 1875
// title: CM
~~~

PHP arrays **remember insertion order**, so foreach always visits keys in the order you added them.

### Does a key exist?
~~~php
<?php
$ratings = ["Ada" => 1850, "Bo" => null];

var_dump(isset($ratings["Bo"]));               // bool(false)  isset treats null as missing
var_dump(array_key_exists("Bo", $ratings));    // bool(true)
echo $ratings["Cy"] ?? "unrated", "\n";        // unrated
print_r(array_keys($ratings));                  // Array ( [0] => Ada [1] => Bo )
~~~

- Reading a missing key gives a warning «Undefined array key». Use «isset», «array_key_exists» or «??».
- «array_keys» and «array_values» give lists of keys and values.

### Key rules
Keys are ints or strings. A string that looks like a whole number, such as «"5"», becomes the int «5». So «$a["5"]» and «$a[5]» are the same slot. «true» becomes «1».

### Nested arrays
~~~php
<?php
$game = ["white" => "Ada", "moves" => ["e4", "e5"]];
echo $game["moves"][1];   // e5
~~~`,
        m: ['Using «isset» to check a key whose value may be null. Use «array_key_exists».', 'Assuming «"5"» and «5» are different keys. PHP turns the string into the int.', 'Reading a key that may not exist without «??», which raises a warning.'],
        s: 'Associative arrays map string (or int) keys to values and keep insertion order. Add with $a[key] = v, remove with unset, and check keys with isset, array_key_exists or ??.',
        p: { task: 'Build an array mapping piece letters (K, Q, R, B, N, P) to their values, then print each as "Q = 9" and the total value of one full side.', code: R`<?php
$values = ["Q" => 9, "R" => 5];` },
        q: [
          { k: 'out', code: R`<?php
$a = ["x" => 1, "y" => 2];
$a["z"] = 3;
unset($a["x"]);
echo implode(",", array_keys($a));`, o: ['y,z', 'x,y,z', 'z,y', 'y,z,x'], a: 0, e: 'z is added at the end, then x is removed; order is kept.' },
          { k: 'out', code: R`<?php
$a = [];
$a["5"] = "a";
$a[5] = "b";
echo count($a), $a[5];`, o: ['1b', '2b', '2a', '1a'], a: 0, e: 'The key "5" is cast to the int 5, so the second line overwrites the first.' },
          { k: 'mc', q: 'Which check returns true for a key whose value is null?', o: ['array_key_exists', 'isset', 'empty', '!is_null'], a: 0, e: 'isset returns false for null values; array_key_exists only checks the key.' },
          { k: 'fill', q: 'Remove the key "country" from $player.', code: R`___($player["country"]);`, a: ['unset'], e: 'unset removes an element.' },
          {
            k: 'bug',
            code: R`<?php
$ratings = ["Ada" => 1850];
$name = "Bo";
echo $ratings[$name];`,
            a: 4,
            e: 'There is no key "Bo", so PHP warns «Undefined array key». Give a fallback with ??.',
            fix: 'echo $ratings[$name] ?? "unrated";'
          }
        ]
      },
      {
        t: 'Writing functions',
        b: R`
A **function** is a named block of code you can run again and again. It takes **parameters** and can **return** a value.

~~~php
<?php
function pieceValue(string $piece): int
{
    return match ($piece) {
        "Q" => 9,
        "R" => 5,
        "B", "N" => 3,
        "P" => 1,
        default => 0,
    };
}

echo pieceValue("R") + pieceValue("N");   // 8
~~~

- «string $piece» is a **type declaration**: PHP checks the argument's type.
- «: int» is the **return type**. «: void» means "returns nothing".
- «return» sends a value back and ends the function.

### Defaults, named arguments and variadics
~~~php
<?php
function greet(string $name, string $greeting = "Hello"): string
{
    return "$greeting, $name!";
}

echo greet("Ada"), "\n";                       // Hello, Ada!
echo greet("Bo", "Hi"), "\n";                  // Hi, Bo!
echo greet(greeting: "Welcome", name: "Cy"), "\n"; // Welcome, Cy!  (named arguments, PHP 8.0)

function total(int ...$points): int
{
    return array_sum($points);   // $points is an array
}
echo total(1, 0, 1), "\n";       // 2
~~~

### Nullable types and strict mode
«?string» means "a string or null". By default PHP quietly converts scalar arguments when it can, e.g. «"5"» becomes «5» for an «int» parameter. Put «declare(strict_types=1);» as the first statement of a file to turn that off and get a «TypeError» instead. Many teams use strict mode in every file.

~~~php
<?php
declare(strict_types=1);

function double(int $n): int
{
    return $n * 2;
}

echo double(4);     // 8
// double("4");     // TypeError in strict mode
~~~`,
        m: ['Forgetting «return», so the function gives back «null».', 'Putting a parameter with a default before one without; required parameters must come first.', 'Placing «declare(strict_types=1);» anywhere but the very first statement of the file.'],
        s: 'Functions take typed parameters, may have defaults, named arguments and variadic ...$args, and return typed values. declare(strict_types=1) makes type checks strict.',
        p: { task: 'Write function result(int $myScore, int $theirScore): string returning "win", "draw" or "loss", and call it three times using named arguments once.' },
        q: [
          { k: 'out', code: R`<?php
function area(int $w, int $h = 2): int
{
    return $w * $h;
}
echo area(3), " ", area(3, 4);`, o: ['6 12', '3 12', '6 7', '12 6'], a: 0, e: 'The first call uses the default h = 2; the second passes 4.' },
          { k: 'out', code: R`<?php
function show(string $a, string $b): string
{
    return $a . $b;
}
echo show(b: "x", a: "y");`, o: ['yx', 'xy', 'bxay', 'Error'], a: 0, e: 'Named arguments match by name: a is "y" and b is "x".' },
          { k: 'mc', q: 'What does a function return if it has no return statement?', o: ['null', '0', 'false', 'An empty string'], a: 0, e: 'Without return, the result is null.' },
          { k: 'fill', q: 'Declare that the function returns nothing.', code: R`function logMove(string $m): ___ { echo $m; }`, a: ['void'], e: 'void means no value is returned.' },
          {
            k: 'bug',
            code: R`<?php
function add(int $a, int $b): int
{
    $sum = $a + $b;
}
echo add(2, 3);`,
            a: 4,
            e: 'The function computes $sum but never returns it. With «: int» PHP throws a TypeError because null is returned.',
            fix: '    return $a + $b;'
          },
          { k: 'mc', q: 'What does «int ...$points» in a parameter list mean?', o: ['Any number of int arguments collected into an array', 'A pointer to an int', 'An optional int', 'An int with three digits'], a: 0, e: 'The ... makes a variadic parameter.' }
        ]
      },
      {
        t: 'Scope, static variables and closures',
        b: R`
**Scope** decides where a variable can be seen. In PHP each function has its **own** private set of variables. It cannot see variables from outside, not even global ones.

~~~php
<?php
$board = "main";

function showBoard(): void
{
    echo $board ?? "no board here", "\n";   // no board here
}
showBoard();
~~~

You could write «global $board;» inside the function, but that makes code hard to follow. **Pass values in as parameters** instead.

### static variables
A «static» variable inside a function keeps its value between calls:

~~~php
<?php
function nextMove(): int
{
    static $count = 0;
    $count++;
    return $count;
}
echo nextMove(), nextMove(), nextMove();   // 123
~~~

### Anonymous functions and closures
A function without a name can be stored in a variable. To use an outside variable, list it with «use». It is copied **when the function is created**:

~~~php
<?php
$bonus = 10;
$addBonus = function (int $x) use ($bonus): int {
    return $x + $bonus;
};
$bonus = 99;
echo $addBonus(5), "\n";   // 15 (the copy of 10 was taken earlier)

// Arrow functions (PHP 7.4+) capture outside variables automatically, also by value
$factor = 3;
$triple = fn($x) => $x * $factor;
echo $triple(4), "\n";      // 12
~~~

Write «use (&$total)» to capture by reference, so the closure can change the outside variable. Closures shine when passed to functions like «array_map» and «usort», which you will meet next rank.`,
        m: ['Expecting a function to see variables defined outside it. PHP functions have their own scope.', 'Forgetting «use ($x)» in an anonymous function and getting «Undefined variable $x».', 'Expecting a closure to see later changes to a variable captured by value.'],
        s: 'Functions have their own scope; pass data in as parameters. static keeps a value between calls. Closures capture outside variables with use (by value unless &), and fn arrow functions capture automatically.',
        p: { task: 'Write a counter function with a static variable, then a closure $makeMove that appends to an outside $moves array using use (&$moves).', code: R`<?php
$moves = [];` },
        q: [
          { k: 'out', code: R`<?php
$x = 1;
$f = function () use ($x) {
    return $x;
};
$x = 2;
echo $f();`, o: ['1', '2', '12', 'Error'], a: 0, e: 'use copies $x when the closure is created, when it is still 1.' },
          { k: 'out', code: R`<?php
function tick(): int
{
    static $n = 0;
    return ++$n;
}
tick();
tick();
echo tick();`, o: ['3', '1', '0', '123'], a: 0, e: 'The static $n keeps its value: 1, 2, then 3.' },
          { k: 'mc', q: 'Inside a normal PHP function, can you read a variable defined at the top level of the script?', o: ['Not unless you pass it in or declare it global', 'Yes, always', 'Only if it is a string', 'Only in strict mode'], a: 0, e: 'Functions have their own local scope.' },
          { k: 'fill', q: 'Let the closure see $limit.', code: R`$check = function ($n) ___ ($limit) { return $n < $limit; };`, a: ['use'], e: 'use brings outside variables into an anonymous function.' },
          {
            k: 'bug',
            code: R`<?php
$total = 0;
$add = function (int $n) use ($total) {
    $total += $n;
};
$add(5);
echo $total;`,
            a: 3,
            e: 'The closure changes its own copy, so $total stays 0. Capture by reference to change the outside variable.',
            fix: '$add = function (int $n) use (&$total) {'
          },
          { k: 'mc', q: 'How do arrow functions («fn») capture outside variables?', o: ['Automatically, by value', 'Automatically, by reference', 'Only with use', 'They cannot use outside variables'], a: 0, e: 'fn captures any outside variable it uses, as a copy.' }
        ]
      },
      {
        t: 'Problem solving with loops and arrays',
        b: R`
Coding puzzles are like chess tactics: there are a few patterns you will use again and again. Break the problem into small steps, write them as comments, then turn each comment into code.

### Pattern 1: accumulate
Start with an empty result and build it up in a loop:

~~~php
<?php
$results = ["win", "draw", "loss", "win", "win"];
$points = 0;
foreach ($results as $r) {
    $points += match ($r) {
        "win" => 1,
        "draw" => 0.5,
        default => 0,
    };
}
echo $points, "\n";   // 3.5
~~~

### Pattern 2: count with an array
~~~php
<?php
$moves = ["e4", "d4", "e4", "c4", "e4"];
$counts = [];
foreach ($moves as $m) {
    $counts[$m] = ($counts[$m] ?? 0) + 1;
}
print_r($counts);   // e4 => 3, d4 => 1, c4 => 1
echo array_count_values($moves)["e4"], "\n";   // 3 (built-in shortcut)
~~~

### Pattern 3: find the best
~~~php
<?php
$ratings = ["Ada" => 1850, "Bo" => 2010, "Cy" => 1720];
$best = null;
foreach ($ratings as $name => $rating) {
    if ($best === null || $rating > $ratings[$best]) {
        $best = $name;
    }
}
echo "$best\n";                         // Bo
echo max($ratings), "\n";               // 2010
echo array_search(max($ratings), $ratings), "\n";  // Bo
~~~

### Classic: FizzBuzz
~~~php
<?php
for ($i = 1; $i <= 15; $i++) {
    echo match (true) {
        $i % 15 === 0 => "FizzBuzz",
        $i % 3 === 0 => "Fizz",
        $i % 5 === 0 => "Buzz",
        default => $i,
    }, "\n";
}
~~~

Remember the built-ins: «array_sum», «max», «min», «count», «in_array», «array_count_values», «sort». Knowing them is like knowing your opening theory.`,
        m: ['Starting a "find the maximum" search with 0, which fails when all values are negative. Start with the first item or null.', 'Checking FizzBuzz conditions in the wrong order, so 15 prints "Fizz" instead of "FizzBuzz".', 'Writing a long loop when a built-in such as «array_sum» or «max» already does the job.'],
        s: 'Most small problems use three patterns: accumulate a total, count with an array, and keep track of the best so far. Plan in comments, then reach for built-ins like array_sum, max and array_count_values.',
        p: { task: 'Given an array of game results for one player ("1-0", "0-1", "1/2-1/2"), from White\'s side, print wins, draws and losses counts and the total score.', code: R`<?php
$games = ["1-0", "1/2-1/2", "0-1", "1-0"];` },
        q: [
          { k: 'out', code: R`<?php
$nums = [3, 8, 1];
$sum = 0;
foreach ($nums as $n) {
    $sum += $n;
}
echo $sum, max($nums);`, o: ['128', '12 8', '20', '121'], a: 0, e: 'The sum is 12 and the max is 8; echo prints them with nothing between.' },
          { k: 'out', code: R`<?php
$c = array_count_values(["a", "b", "a"]);
echo $c["a"], $c["b"];`, o: ['21', '12', '2 1', '11'], a: 0, e: '"a" appears twice and "b" once.' },
          { k: 'mc', q: 'In FizzBuzz, why check «$i % 15» before «$i % 3»?', o: ['Otherwise multiples of 15 stop at the "Fizz" check', 'It runs faster', 'Modulo needs bigger numbers first', 'It does not matter'], a: 0, e: 'The first matching condition wins.' },
          { k: 'fill', q: 'Add up all values in $points with a built-in.', code: R`$total = ___($points);`, a: ['array_sum'], e: 'array_sum adds the values of an array.' },
          {
            k: 'bug',
            code: R`<?php
$temps = [-5, -2, -9];
$max = 0;
foreach ($temps as $t) {
    if ($t > $max) {
        $max = $t;
    }
}
echo $max;`,
            a: 3,
            e: 'Starting at 0 makes the answer 0, which is not in the list. Start with the first item.',
            fix: '$max = $temps[0];'
          }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`<?php
$s = "";
echo $s ? "full" : "empty";`, o: ['empty', 'full', '(nothing)', 'false'], a: 0, e: 'The empty string is falsy.' },
      { k: 'out', code: R`<?php
for ($i = 10; $i > 0; $i -= 4) {
    echo $i, " ";
}`, o: ['10 6 2', '10 6 2 -2', '10 6', '6 2'], a: 0, e: '$i goes 10, 6, 2, then -2 fails the condition.' },
      { k: 'out', code: R`<?php
$p = ["a" => 1, "b" => 2];
foreach ($p as $k => $v) {
    echo $k . $v;
}`, o: ['a1b2', '1a2b', 'ab12', 'a b 1 2'], a: 0, e: 'foreach visits keys in insertion order, printing key then value.' },
      { k: 'out', code: R`<?php
$level = 7;
echo match (true) {
    $level > 8 => "high",
    $level > 5 => "mid",
    default => "low",
};`, o: ['mid', 'high', 'low', 'true'], a: 0, e: 'The first arm whose condition is true wins: 7 > 5.' },
      { k: 'mc', q: 'Which statement is true about «match» compared with «switch»?', o: ['match is strict and returns a value', 'match falls through without break', 'switch throws if nothing matches', 'switch compares with ==='], a: 0, e: 'match uses === and is an expression; switch is loose and falls through.' },
      { k: 'mc', q: 'What does «static $n = 0;» inside a function do?', o: ['Keeps $n\'s value between calls', 'Makes $n a constant', 'Makes $n global', 'Resets $n every call'], a: 0, e: 'static variables live on between calls of that function.' },
      { k: 'mc', q: 'What does «$a[] = 5;» do?', o: ['Appends 5 to the array', 'Replaces the whole array with 5', 'Sets index 0 to 5 always', 'Causes a syntax error'], a: 0, e: 'Empty brackets push a value onto the end.' },
      { k: 'fill', q: 'Check that a key exists even if its value is null.', code: R`if (___("rating", $player)) { ... }`, a: ['array_key_exists'], e: 'array_key_exists checks only for the key.' },
      { k: 'fill', q: 'Write an arrow function that doubles $x.', code: R`$double = ___($x) => $x * 2;`, a: ['fn'], e: 'Arrow functions start with fn.' },
      { k: 'fill', q: 'Run the body at least once before checking the condition.', code: R`___ { $n++; } while ($n < 3);`, a: ['do'], e: 'do { ... } while (...) checks after the body.' },
      {
        k: 'bug',
        code: R`<?php
$moves = ["e4", "e5"];
foreach ($moves as $i -> $move) {
    echo "$i: $move\n";
}`,
        a: 3,
        e: 'Keys and values are separated by «=>», not «->».',
        fix: 'foreach ($moves as $i => $move) {'
      },
      {
        k: 'bug',
        code: R`<?php
$limit = 3;
function underLimit(int $n): bool
{
    return $n < $limit;
}
echo underLimit(2) ? "yes" : "no";`,
        a: 5,
        e: 'The function cannot see $limit from outside, so PHP warns «Undefined variable $limit». Use the value directly, or better, pass the limit in as a second parameter.',
        fix: '    return $n < 3;'
      },
      {
        k: 'bug',
        code: R`<?php
for ($i = 0, $i < 3, $i++) {
    echo $i;
}`,
        a: 2,
        e: 'The three parts of a for loop are separated by semicolons.',
        fix: 'for ($i = 0; $i < 3; $i++) {'
      },
      { k: 'mc', q: 'What happens to the key «"7"» in «$a["7"] = 1»?', o: ['It is stored as the int key 7', 'It stays the string "7"', 'It becomes 7.0', 'It throws an error'], a: 0, e: 'Decimal integer strings used as keys are cast to ints.' }
    ]
  });
})();
