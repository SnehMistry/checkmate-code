/* PHP — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('php', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'How PHP runs: requests, OPcache and JIT',
        b: R`
### Shared-nothing
In the classic setup, every web request starts with a **clean slate**. PHP loads your code, handles the request, sends the response and throws everything away: variables, objects, open files. Nothing leaks from one visitor to the next. This **shared-nothing** design is why PHP apps are easy to scale (add more servers) and rarely suffer from memory leaks.

~~~php
<?php
// visits.php: refresh the page as often as you like
$visits = ($visits ?? 0) + 1;
echo "Visits seen by this request: $visits";   // always 1
~~~

To remember something between requests you need **outside storage**: a session, a database, Redis, or APCu (a shared in-memory cache on one server).

### PHP-FPM
On a real server, **Nginx** or **Apache** passes PHP requests to **PHP-FPM** (FastCGI Process Manager). FPM keeps a pool of worker **processes** ready. Each worker handles one request at a time; settings like «pm.max_children» decide how many run at once.

### OPcache
Turning PHP source into **opcodes** (the engine's instructions) costs time. **OPcache** stores the compiled opcodes in shared memory so each file is compiled once, not on every request. It is the single biggest free speed-up, and should always be on in production.

~~~ini
; php.ini (production)
opcache.enable=1
opcache.memory_consumption=256
opcache.validate_timestamps=0   ; never re-check files; reload PHP-FPM on each deploy
~~~

~~~php
<?php
$status = function_exists("opcache_get_status") ? opcache_get_status(false) : false;
if ($status === false) {
    echo "OPcache is off\n";
} else {
    echo "Cached scripts: ", $status["opcache_statistics"]["num_cached_scripts"], "\n";
}
~~~

**Preloading** (7.4, «opcache.preload») loads chosen files into memory once when PHP-FPM starts.

### JIT
PHP 8.0 added a **JIT** (just-in-time compiler) inside OPcache that turns hot code into machine code. It helps CPU-heavy work (maths, image processing) a lot, but typical web apps wait on databases and networks, so the gain there is small. Measure before you rely on it.

### Worker mode
Servers such as **FrankenPHP**, **RoadRunner** and **Swoole** (used by **Laravel Octane**) can keep your application booted in memory and reuse it across requests. That is much faster, but you lose the clean slate: static properties and singletons now **survive between requests**, so you must reset any per-request state yourself.`,
        m: ['Running production without OPcache, or with «validate_timestamps=0» but forgetting to reload PHP-FPM after deploying.', 'Expecting the JIT to speed up a database-bound web app dramatically.', 'Storing per-request data in static properties under a worker-mode server, so one user\'s data leaks into the next request.'],
        s: 'PHP is shared-nothing: each request starts fresh, so state lives in sessions, databases or caches. PHP-FPM runs worker processes behind Nginx or Apache, OPcache caches compiled opcodes, the JIT helps CPU-heavy code, and worker-mode servers trade the clean slate for speed.',
        p: { task: 'Run a script with php -d opcache.enable_cli=1 and print opcache_get_status(false)["opcache_enabled"]; then write down how you would reset OPcache during a deployment.' },
        q: [
          { k: 'mc', q: 'What does OPcache store?', o: ['Compiled opcodes of PHP files in shared memory', 'Database query results', 'User sessions', 'HTML pages for visitors'], a: 0, e: 'It skips re-compiling each file on every request.' },
          { k: 'mc', q: 'What does "shared-nothing" mean for PHP web requests?', o: ['Each request starts with a fresh state', 'Requests share all variables', 'Only one request can run at a time', 'Files cannot be shared'], a: 0, e: 'Everything is torn down at the end of each request.' },
          { k: 'fill', q: 'Name the process manager that runs PHP behind Nginx.', code: R`PHP-___`, a: ['FPM'], e: 'PHP-FPM is the FastCGI Process Manager.' },
          { k: 'out', code: R`<?php
function visit(): int
{
    $count = ($count ?? 0) + 1;
    return $count;
}
visit();
echo visit();`, o: ['1', '2', '0', 'Error'], a: 0, e: '$count is a normal local variable, created fresh on each call. Only static would keep it.' },
          {
            k: 'bug',
            code: R`; php.ini for production
opcache.enable=0
opcache.memory_consumption=256
opcache.validate_timestamps=0`,
            a: 2,
            e: 'OPcache is switched off, so every file is compiled on every request. Enable it in production.',
            fix: 'opcache.enable=1'
          },
          { k: 'mc', q: 'Where does the JIT help most?', o: ['CPU-heavy work such as maths or image processing', 'Waiting for database queries', 'Reading files from disk', 'Sending emails'], a: 0, e: 'Most web requests are I/O-bound, where JIT gains are small.' }
        ]
      },
      {
        t: 'Measuring and improving performance',
        b: R`
The first rule of performance: **measure, don't guess**. Most slow PHP pages are slow because of the database or the network, not PHP itself.

### Timing and memory by hand
~~~php
<?php
$start = hrtime(true);                      // nanoseconds, monotonic

$squares = [];
for ($i = 0; $i < 100_000; $i++) {
    $squares[] = $i * $i;
}

$ms = (hrtime(true) - $start) / 1e6;
printf("Took %.2f ms\n", $ms);
printf("Memory now: %d KB, peak: %d KB\n",
    memory_get_usage() / 1024, memory_get_peak_usage() / 1024);
~~~

«hrtime(true)» is better than «microtime(true)» for timing because it never jumps when the system clock is changed. «100_000» is just 100000 with a separator for readability.

### Profilers
A **profiler** records how long every function took and how often it was called:
- **Xdebug** in profile mode («xdebug.mode=profile») writes cachegrind files you open in KCachegrind, QCachegrind or PhpStorm.
- **Blackfire** and **Tideways** are commercial profilers and monitoring services built for PHP, safe to use on production.
- **PHPBench** («phpbench/phpbench») runs repeatable micro-benchmarks.

### Common wins
~~~php
<?php
// Slow: one query per player inside a loop (the "N+1 query" problem)
foreach ($playerIds as $id) {
    $stmt = $pdo->prepare("SELECT name FROM players WHERE id = ?");
    $stmt->execute([$id]);
    $names[] = $stmt->fetchColumn();
}

// Fast: one query for all of them
$placeholders = implode(",", array_fill(0, count($playerIds), "?"));
$stmt = $pdo->prepare("SELECT name FROM players WHERE id IN ($placeholders)");
$stmt->execute($playerIds);
$names = $stmt->fetchAll(PDO::FETCH_COLUMN);
~~~

- Remove N+1 queries; add database indexes.
- Cache expensive results (APCu, Redis, your framework's cache).
- Turn on OPcache and run «composer dump-autoload --optimize» (or «--classmap-authoritative») in production.
- Use the right data structure: «isset» on keys, not «in_array» in a loop.
- Stream large data with generators instead of loading it all (next lessons).
- Move slow work (emails, reports) to a **queue** so the user does not wait.`,
        m: ['Optimising PHP code by gut feeling when the database is the real bottleneck. Profile first.', 'Benchmarking once on a cold cache and trusting the number. Repeat runs and compare.', 'Running a query inside a loop (N+1) instead of one query with IN or a JOIN.'],
        s: 'Measure first with hrtime(true) and memory_get_peak_usage, or a profiler (Xdebug profile mode, Blackfire, Tideways). The usual wins are fewer queries, caching, OPcache, an optimised autoloader, better data structures and queues for slow work.',
        p: { task: 'Time searching 5,000 names in a 50,000-item array with in_array versus isset on an array_flip copy using hrtime(true), and print both times in milliseconds.' },
        q: [
          { k: 'mc', q: 'Why is «hrtime(true)» preferred over «microtime(true)» for timing?', o: ['It is monotonic and does not jump when the clock changes', 'It returns a string', 'It is the only function that works in CLI', 'It measures memory'], a: 0, e: 'Monotonic clocks only move forward, which is what you want for durations.' },
          { k: 'mc', q: 'What is the "N+1 query" problem?', o: ['Running one query per item in a loop instead of one query for all', 'A query that returns one extra row', 'An off-by-one error in SQL', 'Using too many indexes'], a: 0, e: 'Hundreds of small queries are much slower than one batched query.' },
          { k: 'fill', q: 'Report the most memory the script used.', code: R`echo ___() / 1024, " KB";`, a: ['memory_get_peak_usage'], e: 'memory_get_peak_usage returns the peak in bytes.' },
          { k: 'out', code: R`<?php
$ids = [4, 8, 15];
echo implode(",", array_fill(0, count($ids), "?"));`, o: ['?,?,?', '4,8,15', '?,?', '???'], a: 0, e: 'array_fill makes three "?" items, joined by commas: placeholders for an IN list.' },
          {
            k: 'bug',
            code: R`<?php
$start = hrtime(true);
usleep(1000);
$ms = (hrtime(true) - $start) / 1000;
echo "$ms ms";`,
            a: 4,
            e: 'hrtime(true) is in nanoseconds; dividing by 1000 gives microseconds, so the label is wrong by a factor of 1000. Divide by 1e6.',
            fix: '$ms = (hrtime(true) - $start) / 1e6;'
          },
          { k: 'mc', q: 'Which Composer option speeds up autoloading in production?', o: ['dump-autoload --optimize', 'update --dev', 'require --profile', 'install --verbose'], a: 0, e: 'It builds a class map so the autoloader does not search the file system.' }
        ]
      },
      {
        t: 'Values, references and memory',
        b: R`
### Values and copy-on-write
Arrays and strings behave as **values**: assigning or passing one gives the receiver its own copy. PHP makes this cheap with **copy-on-write**: both variables share the same memory until one of them changes it.

~~~php
<?php
function addMove(array $moves): int
{
    $moves[] = "Nf3";       // changes only the local copy
    return count($moves);
}

$game = ["e4", "e5"];
echo addMove($game), " ", count($game), "\n";   // 3 2

$big = range(1, 100_000);
$before = memory_get_usage();
$copy = $big;                                   // no real copy yet
echo memory_get_usage() - $before < 1024 ? "shared\n" : "copied\n";   // shared
$copy[] = 1;                                    // now PHP really copies
~~~

Behind the scenes each value has a **reference count**. When the count drops to zero the memory is freed at once. A separate **cycle collector** frees groups of objects that point at each other; «gc_collect_cycles()» runs it on demand.

### References
A **reference** («&») makes two names point at the same variable:

~~~php
<?php
$a = 1;
$b = &$a;
$b++;
echo $a, "\n";                    // 2

function promote(array &$player): void   // by-reference parameter
{
    $player["title"] = "FM";
}
$p = ["name" => "Ada"];
promote($p);
echo $p["title"], "\n";           // FM
~~~

Use references sparingly. Returning a new value is usually clearer, and references can defeat copy-on-write.

### Objects are handles
Objects are not copied on assignment or when passed. The variable holds a **handle** to the object:

~~~php
<?php
final class Player
{
    public function __construct(public string $name) {}
}

function renamePlayer(Player $p): void { $p->name = "Bo"; }      // changes the shared object
function replacePlayer(Player $p): void { $p = new Player("Cy"); } // only changes the local handle

$x = new Player("Ada");
renamePlayer($x);
replacePlayer($x);
echo $x->name, "\n";   // Bo
~~~

«clone» makes a **shallow** copy: objects inside it are still shared. Write a «__clone()» method to clone those too.

### Limits
«memory_limit» in php.ini caps each script (often 128M). Hitting it gives «Allowed memory size of ... bytes exhausted». Fix the cause, for example by streaming data, rather than just raising the limit. «WeakMap» (8.0) lets you attach data to objects without keeping them alive.`,
        m: ['Using «&» "for speed" on arrays. Copy-on-write already avoids copies, and references can force one.', 'Expecting «clone» to copy nested objects. It is shallow unless you write «__clone».', 'Raising «memory_limit» instead of streaming or chunking a big dataset.'],
        s: 'Arrays and strings are values with copy-on-write; objects are passed as handles. & creates references. Memory is freed by reference counting plus a cycle collector. clone is shallow, and memory_limit caps each script.',
        p: { task: 'Show with memory_get_usage that copying a 100,000-item array costs almost nothing until you modify the copy. Then write a class with a nested object and a __clone that deep-copies it.' },
        q: [
          { k: 'out', code: R`<?php
function f(array $a): void
{
    $a[0] = 99;
}
$x = [1, 2];
f($x);
echo $x[0];`, o: ['1', '99', '2', 'Error'], a: 0, e: 'Arrays are passed by value; the function changes its own copy.' },
          { k: 'out', code: R`<?php
class Box
{
    public int $v = 1;
}
function g(Box $b): void
{
    $b->v = 5;
}
$b = new Box();
g($b);
echo $b->v;`, o: ['5', '1', '0', 'Error'], a: 0, e: 'Objects are passed as handles, so the function changes the same object.' },
          { k: 'out', code: R`<?php
class Inner
{
    public int $n = 1;
}
class Outer
{
    public Inner $in;
    public function __construct()
    {
        $this->in = new Inner();
    }
}
$a = new Outer();
$b = clone $a;
$b->in->n = 7;
echo $a->in->n;`, o: ['7', '1', '0', 'Error'], a: 0, e: 'clone is shallow: $a and $b share the same Inner object.' },
          { k: 'mc', q: 'What is copy-on-write?', o: ['Copies share memory until one of them is changed', 'Every assignment copies the data immediately', 'Writing to a file copies it', 'Objects are copied when written'], a: 0, e: 'PHP delays the real copy until a write happens.' },
          { k: 'fill', q: 'Make the parameter a reference so the function can change the caller\'s array.', code: R`function promote(array ___$player): void {}`, a: ['&'], e: '& before the parameter name passes by reference.' },
          {
            k: 'bug',
            code: R`<?php
function addPoint(array $scores, string $name): void
{
    $scores[$name] = ($scores[$name] ?? 0) + 1;
}
$scores = [];
addPoint($scores, "Ada");
echo $scores["Ada"];`,
            a: 2,
            e: 'The array is passed by value, so the caller\'s $scores never changes and the echo warns about an undefined key. Pass it by reference (or return the new array).',
            fix: 'function addPoint(array &$scores, string $name): void'
          }
        ]
      },
      {
        t: 'Generators and iterators',
        b: R`
A **generator** is a function that uses «yield». Instead of building a whole array, it hands out one value at a time and **pauses** until the next value is needed. Memory stays tiny no matter how much data flows through.

~~~php
<?php
function readMoves(string $path): Generator
{
    $handle = fopen($path, "r");
    try {
        while (($line = fgets($handle)) !== false) {
            yield trim($line);            // pause here, hand out one line
        }
    } finally {
        fclose($handle);                  // runs even if the loop stops early
    }
}

foreach (readMoves(__DIR__ . "/huge-game-log.txt") as $i => $move) {
    if ($i >= 3) {
        break;
    }
    echo $move, "\n";
}
~~~

A generator is **lazy**: its body does not start until you ask for the first value.

### Keys, yield from and return values
~~~php
<?php
function openings(): Generator
{
    yield "e4" => "King's Pawn";
    yield "d4" => "Queen's Pawn";
    return 2;                         // a final value, read with getReturn()
}

function allOpenings(): Generator
{
    $count = yield from openings();   // pass through every value of another generator
    yield "c4" => "English";
    return $count + 1;
}

$gen = allOpenings();
foreach ($gen as $move => $name) {
    echo "$move: $name\n";
}
echo $gen->getReturn(), "\n";         // 3
~~~

### Sending values in
«yield» is also an expression. «send()» pushes a value back into the generator, turning it into a simple coroutine:

~~~php
<?php
function runningTotal(): Generator
{
    $total = 0;
    while (true) {
        $points = yield $total;
        $total += $points;
    }
}

$t = runningTotal();
$t->current();          // start it: runs to the first yield
$t->send(1);
echo $t->send(0.5), "\n";   // 1.5
~~~

### Iterators
Any class can be looped with foreach if it implements «IteratorAggregate» and returns a generator from «getIterator()»:

~~~php
<?php
final class Team implements IteratorAggregate
{
    public function __construct(private array $players) {}

    public function getIterator(): Generator
    {
        yield from $this->players;
    }
}

foreach (new Team(["Ada", "Bo"]) as $p) {
    echo $p, " ";       // Ada Bo
}
~~~

«iterator_to_array($gen)» collects a generator into an array; pass «false» as the second argument if keys may repeat.`,
        m: ['Trying to loop over the same generator twice. Generators cannot rewind once started; call the function again.', 'Using «iterator_to_array» on a generator with repeated keys (for example after «yield from»), which overwrites values. Pass «false» to ignore keys.', 'Loading a huge file with «file()» when a generator reading line by line would use almost no memory.'],
        s: 'Generators yield one value at a time, are lazy, and keep memory flat. They support keys, yield from, return values (getReturn) and send(). IteratorAggregate with a generator makes any class foreach-able.',
        p: { task: 'Write a generator that reads a CSV of games line by line with fgetcsv and yields only games White won; count them without ever holding the whole file in memory.' },
        q: [
          { k: 'out', code: R`<?php
function g(): Generator
{
    echo "start ";
    yield 1;
}
$x = g();
echo "made ";
foreach ($x as $v) {
    echo $v;
}`, o: ['made start 1', 'start made 1', 'made 1', 'start 1 made'], a: 0, e: 'Generators are lazy: the body only starts when foreach asks for the first value.' },
          { k: 'out', code: R`<?php
function g(): Generator
{
    yield 1;
    yield 2;
    return 3;
}
$gen = g();
foreach ($gen as $v) {
    echo $v;
}
echo $gen->getReturn();`, o: ['123', '12', '3', '1233'], a: 0, e: 'foreach prints the yielded 1 and 2; getReturn gives the returned 3.' },
          { k: 'mc', q: 'Why use a generator to read a 2 GB log file?', o: ['Only one line is in memory at a time', 'Generators read files faster than fgets', 'It compresses the file', 'Arrays cannot hold strings'], a: 0, e: 'Memory stays constant instead of growing with the file.' },
          { k: 'fill', q: 'Pass through every value of another generator.', code: R`___ inner();`, a: ['yield from'], e: 'yield from delegates to another generator or iterable.' },
          {
            k: 'bug',
            code: R`<?php
function nums(): Generator
{
    yield 1;
    yield 2;
}
$g = nums();
foreach ($g as $n) echo $n;
foreach ($g as $n) echo $n;`,
            a: 9,
            e: 'A generator that has finished cannot be rewound; the second foreach throws an exception. Create a fresh generator.',
            fix: 'foreach (nums() as $n) echo $n;'
          },
          { k: 'mc', q: 'Which interface lets a class return a generator for foreach?', o: ['IteratorAggregate', 'Countable', 'ArrayAccess', 'Stringable'], a: 0, e: 'IteratorAggregate::getIterator() can return a Generator.' }
        ]
      },
      {
        t: 'Concurrency: processes, queues and Fibers',
        b: R`
### How PHP handles many users
A single PHP request runs on **one thread**, top to bottom. Concurrency comes from running **many processes**: PHP-FPM keeps a pool of workers, and each takes one request. This is simple and robust: a crash or a slow request affects only its own worker.

### Queues for slow work
When a task is slow (sending emails, building a PDF, calling a slow API), do not make the user wait. Put a **job** on a queue and let a background worker process it:
- **Laravel Queues** and **Symfony Messenger** support Redis, databases, Amazon SQS, RabbitMQ and more.
- Workers are long-running CLI processes, kept alive by a supervisor such as systemd or Supervisor.

~~~php
<?php
// The web request only records the job and returns at once
$job = ["type" => "send_pairings", "round" => 3];
file_put_contents(__DIR__ . "/queue/" . uniqid() . ".json", json_encode($job));
echo "Pairings will be emailed shortly.";
// A separate worker (php worker.php) picks up files and does the slow work
~~~

### Fibers (PHP 8.1)
A **Fiber** is a function that can **pause** itself and be **resumed** later, keeping its place. Fibers are the low-level building block that async libraries use to make waiting code look normal.

~~~php
<?php
$fiber = new Fiber(function (string $first): string {
    echo "got $first\n";
    $second = Fiber::suspend("paused");   // hand control back
    echo "got $second\n";
    return "done";
});

$value = $fiber->start("a");   // prints "got a", returns "paused"
echo $value, "\n";
$fiber->resume("b");           // prints "got b"
echo $fiber->getReturn(), "\n";
// got a
// paused
// got b
// done
~~~

Fibers do **not** run in parallel. Only one runs at a time; they simply take turns.

### Async libraries and servers
- **ReactPHP** and **Amp** provide event loops for non-blocking I/O (Amp v3 is built on Fibers and the Revolt event loop).
- **Swoole** / **OpenSwoole** are extensions that add coroutines and a built-in server.
- For parallel HTTP calls, «curl_multi_*» functions or Guzzle's concurrent requests often suffice.

~~~php
<?php
// Two HTTP requests at the same time with curl_multi
$mh = curl_multi_init();
$handles = [];
foreach (["https://example.com/a", "https://example.com/b"] as $url) {
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_multi_add_handle($mh, $ch);
    $handles[] = $ch;
}
do {
    curl_multi_exec($mh, $running);
    curl_multi_select($mh);
} while ($running > 0);
foreach ($handles as $ch) {
    echo strlen(curl_multi_getcontent($ch)), " bytes\n";
    curl_multi_remove_handle($mh, $ch);
}
curl_multi_close($mh);
~~~

On the CLI, the «pcntl» extension can «fork» child processes, and the «parallel» extension runs real threads (it needs a thread-safe PHP build). Most PHP teams scale with processes and queues first.`,
        m: ['Expecting Fibers to run code on several CPU cores. They take turns on one thread.', 'Doing slow work (emails, reports) inside the web request instead of a queue.', 'Using pcntl_fork inside a web request. Process control functions are for the CLI.'],
        s: 'PHP scales by running many single-threaded worker processes. Push slow work to queues (Laravel Queues, Symfony Messenger). Fibers (8.1) pause and resume functions and power async libraries such as Amp and ReactPHP; curl_multi runs HTTP calls concurrently.',
        p: { task: 'Write two Fibers that each print three numbered steps and suspend after each one, then a loop that resumes them in turn so the output interleaves.' },
        q: [
          { k: 'out', code: R`<?php
$f = new Fiber(function (): void {
    echo "1";
    Fiber::suspend();
    echo "3";
});
$f->start();
echo "2";
$f->resume();
echo "4";`, o: ['1234', '1324', '2134', '1243'], a: 0, e: 'The fiber prints 1 and suspends; main prints 2; resume prints 3; main prints 4.' },
          { k: 'out', code: R`<?php
$f = new Fiber(fn(int $x): int => Fiber::suspend($x * 2) + 1);
$v = $f->start(5);
$f->resume(20);
echo $v, " ", $f->getReturn();`, o: ['10 21', '10 11', '5 21', '20 21'], a: 0, e: 'start(5) suspends with 10; resume(20) makes suspend return 20, so the fiber returns 21.' },
          { k: 'mc', q: 'How does a typical PHP web app handle many simultaneous users?', o: ['Many PHP-FPM worker processes, one request each', 'One process with many threads per request', 'Fibers in the browser', 'It cannot'], a: 0, e: 'Concurrency comes from the process pool.' },
          { k: 'fill', q: 'Pause the current fiber and hand a value back.', code: R`$reply = Fiber::___("waiting");`, a: ['suspend'], e: 'Fiber::suspend pauses; resume() continues it.' },
          {
            k: 'bug',
            code: R`<?php
$f = new Fiber(function (): void {
    echo "step 1\n";
    Fiber::suspend();
    echo "step 2\n";
});
$f->resume();
$f->resume();`,
            a: 7,
            e: 'A fiber must be started with start() before it can be resumed; resume() on an unstarted fiber throws FiberError.',
            fix: '$f->start();'
          },
          { k: 'mc', q: 'Which tools give Laravel and Symfony apps background job queues?', o: ['Laravel Queues and Symfony Messenger', 'OPcache and JIT', 'PHPStan and Psalm', 'Composer and Packagist'], a: 0, e: 'Both dispatch jobs to transports like Redis or SQS for workers to process.' }
        ]
      },
      {
        t: 'Magic methods, attributes and reflection',
        b: R`
### Magic methods
Methods whose names start with «__» are called by PHP itself at special moments:
- «__construct», «__destruct»: creation and destruction.
- «__get», «__set», «__isset», «__unset»: reading or writing a property that is not accessible.
- «__call», «__callStatic»: calling a method that does not exist.
- «__toString»: turning the object into a string.
- «__invoke»: calling the object like a function.
- «__clone», «__serialize», «__unserialize», «__debugInfo».

~~~php
<?php
final class Settings
{
    private array $data = ["time" => "5+3", "rated" => true];

    public function __get(string $key): mixed
    {
        return $this->data[$key] ?? null;
    }

    public function __call(string $name, array $args): mixed
    {
        if (str_starts_with($name, "with")) {
            $copy = clone $this;
            $copy->data[lcfirst(substr($name, 4))] = $args[0];
            return $copy;
        }
        throw new BadMethodCallException("No method $name");
    }
}

final class PieceValue
{
    public function __invoke(string $p): int
    {
        return ["Q" => 9, "R" => 5, "B" => 3, "N" => 3, "P" => 1][$p] ?? 0;
    }
}

$s = (new Settings())->withTime("3+2");
echo $s->time, "\n";                                     // 3+2
echo array_sum(array_map(new PieceValue(), ["Q", "R"])), "\n";   // 14
~~~

Magic is powerful but hides behaviour from your editor and static analysers. Prefer real methods and properties; use magic at boundaries (proxies, builders). Since PHP 8.2, creating undeclared ("dynamic") properties is deprecated unless the class has «#[\AllowDynamicProperties]».

### Attributes (PHP 8.0)
**Attributes** are structured labels you attach to classes, methods, properties or parameters with «#[...]». PHP itself uses some («#[\Override]», «#[\SensitiveParameter]»); frameworks use them for routes, validation and ORM mapping. You read them with **reflection**:

~~~php
<?php
#[Attribute(Attribute::TARGET_METHOD)]
final class Route
{
    public function __construct(public string $path) {}
}

final class GameController
{
    #[Route("/games")]
    public function list(): string { return "all games"; }

    #[Route("/games/live")]
    public function live(): string { return "live games"; }
}

$class = new ReflectionClass(GameController::class);
foreach ($class->getMethods() as $method) {
    foreach ($method->getAttributes(Route::class) as $attr) {
        echo $attr->newInstance()->path, " -> ", $method->getName(), "\n";
    }
}
// /games -> list
// /games/live -> live
~~~

### Reflection
The Reflection API («ReflectionClass», «ReflectionMethod», «ReflectionProperty», «ReflectionFunction») lets code inspect other code: its methods, parameters, types and attributes. Dependency-injection containers use it to work out what a constructor needs; test frameworks use it to find test methods.`,
        m: ['Using «__get» and «__call» for ordinary data, which hides typos from your IDE and PHPStan.', 'Forgetting to mark a custom attribute class with «#[Attribute]», so «newInstance()» throws an Error.', 'Relying on dynamic properties, deprecated since PHP 8.2.'],
        s: 'Magic methods (__get, __call, __toString, __invoke, __clone and more) let PHP call your code at special moments; use them sparingly. Attributes add structured metadata with #[...], read through the Reflection API, which frameworks use for routing, DI and validation.',
        p: { task: 'Create an attribute #[Min(int $value)] for properties, put it on a Player::$rating, and write a validate(object $o) function that uses reflection to check every #[Min].' },
        q: [
          { k: 'out', code: R`<?php
class Cfg
{
    private array $d = ["mode" => "blitz"];
    public function __get(string $k): string
    {
        return $this->d[$k] ?? "none";
    }
}
$c = new Cfg();
echo $c->mode, " ", $c->time;`, o: ['blitz none', 'blitz ', 'mode time', 'Error'], a: 0, e: 'Neither property is declared publicly, so __get handles both reads.' },
          { k: 'out', code: R`<?php
class Doubler
{
    public function __invoke(int $x): int
    {
        return $x * 2;
    }
}
$d = new Doubler();
echo $d(4), array_sum(array_map($d, [1, 2]));`, o: ['86', '8 6', '83', 'Error'], a: 0, e: '__invoke makes the object callable: 8, then the doubled 1 and 2 sum to 6.' },
          { k: 'mc', q: 'When does PHP call «__call»?', o: ['When an inaccessible or missing method is called on an object', 'When the object is created', 'When the object is printed', 'When a static property is read'], a: 0, e: '__callStatic does the same for static calls.' },
          { k: 'fill', q: 'Read the attributes attached to a method through reflection.', code: R`$attrs = $method->___(Route::class);`, a: ['getAttributes'], e: 'getAttributes returns ReflectionAttribute objects; newInstance() builds the attribute.' },
          {
            k: 'bug',
            code: R`<?php
class Money
{
    public function __construct(private int $cents) {}
    public function toString(): string
    {
        return number_format($this->cents / 100, 2);
    }
}
echo "Prize: " . new Money(5000);`,
            a: 5,
            e: 'Joining an object with a string needs the magic method __toString (two underscores). Without it PHP throws «Object of class Money could not be converted to string».',
            fix: '    public function __toString(): string'
          },
          { k: 'mc', q: 'What is an attribute in PHP 8?', o: ['Structured metadata written with #[...] and read via reflection', 'A synonym for a property', 'A comment that PHP ignores entirely', 'A type of exception'], a: 0, e: 'Frameworks read attributes for routes, validation and mapping.' }
        ]
      },
      {
        t: 'Design patterns and architecture',
        b: R`
Design patterns are named solutions to problems that keep coming up, like opening theory for code.

### Dependency injection
A class should **receive** what it needs, not create it. Then you can swap the real thing for a fake in tests:

~~~php
<?php
interface PairingStrategy
{
    /** @param list<string> $players @return list<array{string, string}> */
    public function pair(array $players): array;
}

final class AdjacentPairing implements PairingStrategy   // Strategy pattern
{
    public function pair(array $players): array
    {
        return array_chunk($players, 2);
    }
}

final class FoldPairing implements PairingStrategy
{
    public function pair(array $players): array
    {
        $half = intdiv(count($players), 2);
        $top = array_slice($players, 0, $half);
        $bottom = array_slice($players, $half);
        return array_map(null, $top, $bottom);   // zip the halves: 1 v 3, 2 v 4
    }
}

final class Tournament
{
    public function __construct(private PairingStrategy $pairing) {}   // injected

    public function round(array $players): string
    {
        return implode(", ", array_map(
            fn(array $pair) => implode(" v ", $pair),
            $this->pairing->pair($players),
        ));
    }
}

$players = ["Ada", "Bo", "Cy", "Di"];
echo (new Tournament(new AdjacentPairing()))->round($players), "\n";   // Ada v Bo, Cy v Di
echo (new Tournament(new FoldPairing()))->round($players), "\n";       // Ada v Cy, Bo v Di
~~~

A **DI container** (Symfony's DependencyInjection, Laravel's service container, PHP-DI) builds these object graphs for you, guided by type hints and PSR-11.

### Decorator and repository
~~~php
<?php
interface PlayerRepository
{
    public function find(int $id): ?string;
}

final class DbPlayerRepository implements PlayerRepository
{
    public function __construct(private PDO $pdo) {}

    public function find(int $id): ?string
    {
        $stmt = $this->pdo->prepare("SELECT name FROM players WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->fetchColumn() ?: null;
    }
}

final class CachedPlayerRepository implements PlayerRepository   // Decorator
{
    private array $cache = [];

    public function __construct(private PlayerRepository $inner) {}

    public function find(int $id): ?string
    {
        return $this->cache[$id] ??= $this->inner->find($id);
    }
}
~~~

- **Repository** hides how data is stored behind an interface.
- **Decorator** wraps an object with the same interface to add behaviour (caching, logging).
- **Factory**, **Observer** (PSR-14 event dispatchers), **Middleware** (PSR-15) and **MVC** are everywhere in PHP frameworks.

### Architecture
Keep **domain logic** (rules of your app) separate from **infrastructure** (database, HTTP, email). Controllers should be thin: read the request, call a service, return a response. Follow **SOLID**, especially "depend on interfaces, not concrete classes".`,
        m: ['Creating dependencies with «new» deep inside a class, which makes it impossible to test with fakes.', 'Using patterns everywhere "because they are best practice". Add one when it solves a real problem.', 'Putting business rules in controllers or templates instead of services.'],
        s: 'Inject dependencies through constructors and type-hint interfaces. Strategy swaps algorithms, Repository hides storage, Decorator wraps behaviour, and DI containers wire it all up. Keep domain logic separate from infrastructure and controllers thin.',
        p: { task: 'Write a NotificationSender interface with EmailSender and LogSender implementations, and a RoundService that takes one in its constructor. Test RoundService with a fake sender that records messages.' },
        q: [
          { k: 'out', code: R`<?php
interface Greeter { public function greet(string $n): string; }
final class Plain implements Greeter
{
    public function greet(string $n): string { return "Hi $n"; }
}
final class Loud implements Greeter
{
    public function __construct(private Greeter $inner) {}
    public function greet(string $n): string { return strtoupper($this->inner->greet($n)) . "!"; }
}
echo (new Loud(new Plain()))->greet("Ada");`, o: ['HI ADA!', 'Hi Ada!', 'HI ADA', 'Hi Ada'], a: 0, e: 'The decorator calls the inner greeter, upper-cases the result and adds "!".' },
          { k: 'mc', q: 'What is the main benefit of constructor injection?', o: ['Dependencies can be swapped, for example with fakes in tests', 'Code runs faster', 'Fewer files are needed', 'Classes no longer need constructors'], a: 0, e: 'The class depends on an interface and receives the implementation.' },
          { k: 'mc', q: 'Which pattern wraps an object with the same interface to add behaviour such as caching?', o: ['Decorator', 'Singleton', 'Factory', 'Repository'], a: 0, e: 'A decorator forwards calls to the inner object and adds something around them.' },
          { k: 'fill', q: 'Which PSR standardises dependency injection containers?', code: R`PSR-___`, a: ['11'], e: 'PSR-11 defines ContainerInterface with get() and has().' },
          {
            k: 'bug',
            code: R`<?php
interface PairingStrategy
{
    public function pair(array $players): array;
}
final class AdjacentPairing implements PairingStrategy
{
    public function pair(array $players): string
    {
        return array_chunk($players, 2);
    }
}`,
            a: 8,
            e: 'An implementation must keep the interface\'s signature. Declaring string instead of array is a fatal "must be compatible" error (and array_chunk returns an array anyway).',
            fix: '    public function pair(array $players): array'
          }
        ]
      },
      {
        t: 'Real debugging with Xdebug',
        b: R`
**Xdebug** is the standard PHP extension for step debugging, profiling, tracing and code coverage. Its behaviour is chosen with «xdebug.mode».

### Install and configure
~~~bash
pecl install xdebug             # or: sudo apt install php-xdebug
php -v                          # should mention "with Xdebug v3..."
~~~

~~~ini
; php.ini or conf.d/xdebug.ini
zend_extension=xdebug
xdebug.mode=debug,develop        ; step debugging + nicer error output
xdebug.start_with_request=trigger
xdebug.client_port=9003          ; the default in Xdebug 3
~~~

With «trigger», Xdebug only connects when asked: set the «XDEBUG_TRIGGER» environment variable on the CLI, or use a browser extension (or «?XDEBUG_TRIGGER=1») for web requests.

~~~bash
XDEBUG_TRIGGER=1 php tournament.php
XDEBUG_MODE=profile php report.php        # writes cachegrind.out.* files
~~~

### Step debugging
In **VS Code** install the "PHP Debug" extension and start "Listen for Xdebug"; **PhpStorm** has it built in. Then:
- Click in the gutter to set a **breakpoint**. Execution pauses there.
- **Step over** runs the current line; **step into** enters a function call; **step out** finishes the current function.
- Inspect and **watch** variables, view the **call stack**, and add **conditional breakpoints** such as «$round === 7».

~~~php
<?php
function standings(array $results): array
{
    $points = [];
    foreach ($results as [$white, $black, $score]) {
        $points[$white] = ($points[$white] ?? 0) + $score;
        $points[$black] = ($points[$black] ?? 0) + (1 - $score);   // breakpoint here
    }
    arsort($points);
    return $points;
}

print_r(standings([["Ada", "Bo", 1], ["Bo", "Cy", 0.5], ["Cy", "Ada", 0]]));
~~~

Pause inside the loop to watch «$points» grow row by row instead of adding a dozen «var_dump» calls.

### Without a debugger
~~~php
<?php
function c(): void
{
    echo (new Exception())->getTraceAsString(), "\n";   // who called me?
}
function b(): void { c(); }
function a(): void { b(); }
a();
// #0 file.php(6): c()
// #1 file.php(7): b()
// #2 file.php(8): a()
// #3 {main}
~~~

«debug_backtrace()» returns the same information as an array, and «xdebug_info()» shows how Xdebug is configured.

### Framework tools and production
- **Symfony Profiler** and its web debug toolbar, **Laravel Telescope** and **Laravel Debugbar** show queries, timings and logs for each request.
- **Monolog** writes structured logs; error trackers such as **Sentry** collect exceptions from production.
- Never enable Xdebug on production servers: it slows every request.`,
        m: ['Leaving Xdebug enabled in production, which makes everything slower.', 'Using the old Xdebug 2 settings (port 9000, remote_enable). Xdebug 3 uses xdebug.mode and port 9003.', 'Debugging with dozens of var_dump calls when one breakpoint would show everything.'],
        s: 'Xdebug provides step debugging, profiling, tracing and coverage, chosen with xdebug.mode; Xdebug 3 listens on port 9003 and can be triggered per request. Use breakpoints, stepping and watches in VS Code or PhpStorm, stack traces when you cannot attach, and framework profilers plus logging and Sentry in production.',
        p: { task: 'Install Xdebug, set a breakpoint inside standings(), step through each game and watch $points; then profile the script with XDEBUG_MODE=profile and open the output.' },
        q: [
          { k: 'mc', q: 'Which port does Xdebug 3 use by default?', o: ['9003', '9000', '8080', '3306'], a: 0, e: 'Xdebug 3 moved the default client port from 9000 to 9003.' },
          { k: 'mc', q: 'Which setting chooses what Xdebug does (debug, profile, coverage...)?', o: ['xdebug.mode', 'xdebug.enable', 'opcache.mode', 'display_errors'], a: 0, e: 'xdebug.mode accepts a comma-separated list such as debug,develop.' },
          { k: 'fill', q: 'Profile a single run from the command line.', code: R`XDEBUG_MODE=___ php report.php`, a: ['profile'], e: 'Profile mode writes cachegrind files to open in a viewer.' },
          { k: 'out', code: R`<?php
function inner(): string
{
    return debug_backtrace()[1]["function"];
}
function outer(): string
{
    return inner();
}
echo outer();`, o: ['outer', 'inner', '{main}', 'debug_backtrace'], a: 0, e: 'Frame 0 is the call to inner; frame 1 is outer, the function that called it.' },
          {
            k: 'bug',
            code: R`; xdebug.ini for Xdebug 3
zend_extension=xdebug
xdebug.mode=debug
xdebug.client_port=9000`,
            a: 4,
            e: 'Editors set up for Xdebug 3 listen on port 9003 by default, so the debugger never connects. Use the default port.',
            fix: 'xdebug.client_port=9003'
          },
          { k: 'mc', q: 'What does a conditional breakpoint do?', o: ['Pauses only when an expression you write is true', 'Pauses every time', 'Skips the line', 'Pauses after an exception only'], a: 0, e: 'Handy when a loop runs thousands of times and only one case is interesting.' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`<?php
$a = ["x" => 1];
$b = $a;
$b["x"] = 2;
$c = &$a;
$c["x"] = 3;
echo $a["x"], $b["x"];`, o: ['32', '22', '33', '12'], a: 0, e: '$b is a separate copy (2); $c is a reference to $a, so $a becomes 3.' },
      { k: 'out', code: R`<?php
function acc(): Generator
{
    $total = 0;
    while (true) {
        $x = yield $total;
        $total += $x;
    }
}
$g = acc();
$g->current();
$g->send(5);
echo $g->send(3);`, o: ['8', '5', '3', '0'], a: 0, e: 'send(5) makes the total 5; send(3) makes it 8, which is yielded back.' },
      { k: 'out', code: R`<?php
function squares(int $n): Generator
{
    for ($i = 1; $i <= $n; $i++) {
        yield $i => $i * $i;
    }
}
echo implode(",", iterator_to_array(squares(3)));`, o: ['1,4,9', '1,2,3', '0,1,4', '1,4,9,16'], a: 0, e: 'Keys 1..3 map to squares 1, 4, 9; implode joins the values.' },
      { k: 'out', code: R`<?php
$f = new Fiber(function (): string {
    $a = Fiber::suspend("x");
    $b = Fiber::suspend($a . "y");
    return $b . "z";
});
echo $f->start();
echo $f->resume("1");
$f->resume("2");
echo $f->getReturn();`, o: ['x1y2z', 'xyz', 'x1y', '1y2z'], a: 0, e: 'start gives "x"; resume("1") gives "1y"; resume("2") returns "2z".' },
      { k: 'mc', q: 'Which statement about OPcache with «validate_timestamps=0» is true?', o: ['Changed files are ignored until OPcache is reset or PHP-FPM reloads', 'Files are recompiled on every request', 'It disables OPcache', 'It only affects the CLI'], a: 0, e: 'Fast, but your deploy must reset the cache.' },
      { k: 'mc', q: 'What do Fibers give you?', o: ['Functions that can pause and resume, taking turns on one thread', 'True multi-core parallelism', 'Automatic database caching', 'Faster string functions'], a: 0, e: 'They are cooperative, not parallel.' },
      { k: 'mc', q: 'Which tool would you use to see which functions take the most time in production safely?', o: ['A production profiler such as Blackfire or Tideways', 'Xdebug step debugging on the live server', 'var_dump in every function', 'php -l'], a: 0, e: 'Production profilers are built for low overhead; Xdebug is for development.' },
      { k: 'fill', q: 'Make a class callable like a function.', code: R`public function ___(int $x): int { return $x * 2; }`, a: ['__invoke'], e: '__invoke runs when the object is called.' },
      { k: 'fill', q: 'Declare a class as an attribute that can be used on methods.', code: R`#[___(Attribute::TARGET_METHOD)]`, a: ['Attribute'], e: 'Custom attributes are classes marked with #[Attribute].' },
      { k: 'fill', q: 'Turn a generator into an array.', code: R`$all = ___($gen);`, a: ['iterator_to_array'], e: 'iterator_to_array collects every value (and key).' },
      {
        k: 'bug',
        code: R`<?php
function lines(string $path): array
{
    $out = [];
    foreach (file($path) as $line) {
        $out[] = trim($line);
    }
    return $out;
}
foreach (lines("10GB.log") as $l) { echo $l; }`,
        a: 5,
        e: 'file() loads all 10 GB into memory and will hit memory_limit. Read line by line (ideally in a generator).',
        fix: '    $h = fopen($path, "r"); while (($line = fgets($h)) !== false) { $out[] = trim($line); }'
      },
      {
        k: 'bug',
        code: R`<?php
class Cache
{
    private static array $items = [];
    public static function remember(string $k, mixed $v): void
    {
        self::$items[$k] = $v;
    }
}
// Under Laravel Octane / FrankenPHP worker mode:
Cache::remember("user", $_SESSION["user"]);`,
        a: 11,
        e: 'In worker mode the static array survives between requests, so the next visitor can see this user. Store per-request data in the request or session, not in statics.',
        fix: '$request->attributes->set("user", $_SESSION["user"]);'
      },
      { k: 'out', code: R`<?php
class P
{
    public function __construct(public string $n) {}
}
function swap(P $p): void
{
    $p = new P("new");
}
$x = new P("old");
swap($x);
echo $x->n;`, o: ['old', 'new', '(nothing)', 'Error'], a: 0, e: 'Assigning a new object to the parameter only changes the local handle; the caller still holds the old object.' },
      { k: 'mc', q: 'Which pattern lets you choose between Swiss and round-robin pairing at runtime through a shared interface?', o: ['Strategy', 'Singleton', 'Decorator', 'Observer'], a: 0, e: 'Strategy puts interchangeable algorithms behind one interface.' }
    ]
  });
})();
