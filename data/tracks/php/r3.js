/* PHP — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('php', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Classes and objects',
        b: R`
Modern PHP is strongly **object-oriented**. A **class** is a blueprint; an **object** is one thing built from it. A class bundles **properties** (data) and **methods** (functions that work on that data).

~~~php
<?php
declare(strict_types=1);

class Player
{
    private int $wins = 0;

    public function __construct(
        public readonly string $name,   // constructor property promotion (PHP 8.0)
        private int $rating = 1200,
    ) {}

    public function win(): void
    {
        $this->wins++;
        $this->rating += 10;
    }

    public function rating(): int
    {
        return $this->rating;
    }

    public function __toString(): string
    {
        return "$this->name ($this->rating)";
    }
}

$ada = new Player("Ada", 1850);
$ada->win();
echo $ada->name, "\n";      // Ada
echo $ada->rating(), "\n";  // 1860
echo $ada, "\n";            // Ada (1860)   __toString is used
~~~

- «new» creates an object; «->» reaches its properties and methods.
- «$this» means "the object this method was called on".
- **Visibility**: «public» (anyone), «protected» (this class and children), «private» (this class only). Hide data and expose methods; this is called **encapsulation**.
- **Constructor promotion** declares and fills properties straight from the constructor's parameters.
- «readonly» (PHP 8.1) properties can be set once and never changed.

### Objects are handles
Assigning an object to another variable does not copy it. Both variables point at the **same** object. Use «clone» for a copy:

~~~php
<?php
class Clock
{
    public int $seconds = 300;
}

$a = new Clock();
$b = $a;          // same object
$b->seconds = 10;
echo $a->seconds, "\n";   // 10

$c = clone $a;    // a separate copy
$c->seconds = 99;
echo $a->seconds, "\n";   // 10
~~~

### PHP 8.4: property hooks and asymmetric visibility
PHP 8.4 lets a property run code when read or written, and lets you make it publicly readable but privately writable:

~~~php
<?php
// PHP 8.4+
class Member
{
    public private(set) int $rating = 1200;   // read anywhere, write only inside

    public string $name {
        set => trim($value);                   // hook runs on every assignment
    }
}
~~~`,
        m: ['Forgetting «$this->» inside a method, so «$rating» is a new local variable instead of the property.', 'Expecting «$b = $a» to copy an object. Both names point to the same object; use «clone».', 'Making every property public, so any code can put the object into an invalid state.'],
        s: 'Classes define properties and methods; new creates objects; -> accesses members and $this is the current object. Use visibility to protect data, constructor promotion to save typing, readonly for values that never change, and clone to copy.',
        p: { task: 'Write a ChessClock class with a private $seconds, a constructor taking the starting minutes, a tick(int $s) method and a __toString that prints "mm:ss".' },
        q: [
          { k: 'out', code: R`<?php
class Counter
{
    private int $n = 0;
    public function add(): static
    {
        $this->n++;
        return $this;
    }
    public function get(): int
    {
        return $this->n;
    }
}
echo (new Counter())->add()->add()->add()->get();`, o: ['3', '1', '0', 'Error'], a: 0, e: 'Each add returns the same object, so calls can be chained; n ends at 3.' },
          { k: 'out', code: R`<?php
class Box
{
    public int $v = 1;
}
$a = new Box();
$b = $a;
$c = clone $a;
$b->v = 2;
echo $a->v, $c->v;`, o: ['21', '22', '11', '12'], a: 0, e: '$b is the same object as $a, so $a->v becomes 2; the clone keeps 1.' },
          { k: 'mc', q: 'Which visibility lets child classes use a property but hides it from outside code?', o: ['protected', 'private', 'public', 'readonly'], a: 0, e: 'protected is visible in the class and its subclasses.' },
          { k: 'fill', q: 'Refer to the current object\'s property inside a method.', code: R`return ___->rating;`, a: ['$this'], e: '$this is the object the method was called on.' },
          {
            k: 'bug',
            code: R`<?php
class Player
{
    public function __construct(public readonly string $name) {}
}
$p = new Player("Ada");
$p->name = "Bo";`,
            a: 7,
            e: 'A readonly property can only be set once, inside the class. Changing it throws «Cannot modify readonly property Player::$name». Create a new object instead.',
            fix: '$p = new Player("Bo");'
          },
          { k: 'mc', q: 'What does constructor property promotion do?', o: ['Declares and assigns properties straight from constructor parameters', 'Makes the constructor static', 'Copies properties into child classes', 'Turns the class into an interface'], a: 0, e: '«public function __construct(private int $x) {}» both declares and sets $x.' }
        ]
      },
      {
        t: 'Inheritance, abstract classes and interfaces',
        b: R`
### Inheritance
A class can **extend** another and inherit its properties and methods. The child can **override** a method and still call the parent's version with «parent::».

~~~php
<?php
abstract class Piece
{
    public function __construct(protected string $color) {}

    abstract public function symbol(): string;   // children must write this

    public function describe(): string
    {
        return "$this->color " . $this->symbol();
    }
}

class Knight extends Piece
{
    public function symbol(): string
    {
        return "N";
    }
}

final class Queen extends Piece
{
    public function symbol(): string
    {
        return "Q";
    }

    public function describe(): string
    {
        return parent::describe() . " (the strongest piece)";
    }
}

$pieces = [new Knight("white"), new Queen("black")];
foreach ($pieces as $p) {
    echo $p->describe(), "\n";
}
// white N
// black Q (the strongest piece)
~~~

- An **abstract** class cannot be created with «new»; it is a base for others.
- An **abstract method** has no body; every non-abstract child must provide it.
- A **final** class cannot be extended; a final method cannot be overridden.
- Since PHP 8.3 you can mark a method with «#[\Override]». PHP then checks that a parent really has that method, catching typos.

### Interfaces
An **interface** is a promise: "any class that implements me has these methods". A class extends one parent but can implement many interfaces.

~~~php
<?php
interface Scorable
{
    public function points(): float;
}

interface Describable
{
    public function describe(): string;
}

final class GameResult implements Scorable, Describable
{
    public function __construct(private string $result) {}

    public function points(): float
    {
        return match ($this->result) {
            "win" => 1.0,
            "draw" => 0.5,
            default => 0.0,
        };
    }

    public function describe(): string
    {
        return "Result: $this->result";
    }
}

function total(Scorable ...$items): float
{
    return array_sum(array_map(fn(Scorable $i) => $i->points(), $items));
}

echo total(new GameResult("win"), new GameResult("draw")), "\n";   // 1.5
var_dump(new GameResult("loss") instanceof Scorable);              // bool(true)
~~~

Type-hint against interfaces («Scorable $item») rather than concrete classes. Then any class keeping the promise can be used. Prefer **composition** (an object holding others) over deep inheritance trees.`,
        m: ['Trying «new Piece()» on an abstract class, which throws an Error.', 'Forgetting to implement every method of an interface, which is a fatal error.', 'Building deep inheritance chains to share code. Use composition or traits instead.'],
        s: 'extends inherits and parent:: reaches the parent version. Abstract classes hold shared code plus abstract methods children must write; interfaces are pure promises, and a class can implement many. final blocks extension, instanceof checks types.',
        p: { task: 'Create an interface Movable with canMoveTo(string $from, string $to): bool, and classes Rook and Bishop implementing it. Test a few moves.' },
        q: [
          { k: 'out', code: R`<?php
class A
{
    public function hi(): string
    {
        return "A";
    }
}
class B extends A
{
    public function hi(): string
    {
        return parent::hi() . "B";
    }
}
echo (new B())->hi();`, o: ['AB', 'B', 'A', 'BA'], a: 0, e: 'B calls the parent version ("A") and appends "B".' },
          { k: 'mc', q: 'How many classes can a PHP class directly extend?', o: ['One', 'Any number', 'Two', 'None, only interfaces'], a: 0, e: 'Single inheritance for classes; any number of interfaces.' },
          { k: 'mc', q: 'What happens with «new Piece()» when Piece is abstract?', o: ['An Error: cannot instantiate abstract class', 'It creates an empty object', 'It creates the first child class', 'A warning, then it works'], a: 0, e: 'Abstract classes cannot be instantiated.' },
          { k: 'fill', q: 'Declare that GameResult keeps the Scorable promise.', code: R`class GameResult ___ Scorable { }`, a: ['implements'], e: 'Classes implement interfaces and extend classes.' },
          {
            k: 'bug',
            code: R`<?php
interface Scorable
{
    public function points(): float;
}
class Win extends Scorable
{
    public function points(): float { return 1.0; }
}`,
            a: 6,
            e: 'A class implements an interface; extends is for classes. PHP reports that Win cannot extend an interface.',
            fix: 'class Win implements Scorable'
          },
          { k: 'mc', q: 'What does the #[\\Override] attribute (PHP 8.3) check?', o: ['That a parent class or interface really has the method', 'That the method is fast', 'That the method is final', 'That tests cover the method'], a: 0, e: 'If no parent method exists, PHP throws an error at compile time.' }
        ]
      },
      {
        t: 'Traits, static members and enums',
        b: R`
### Traits
A **trait** is a bundle of methods you can paste into several unrelated classes. It is PHP's answer to "I want to share code without inheritance".

~~~php
<?php
trait HasTimestamps
{
    private ?string $updatedAt = null;

    public function touch(string $when): void
    {
        $this->updatedAt = $when;
    }

    public function updatedAt(): ?string
    {
        return $this->updatedAt;
    }
}

class Game
{
    use HasTimestamps;
}

class Player
{
    use HasTimestamps;
}

$g = new Game();
$g->touch("2024-03-15");
echo $g->updatedAt(), "\n";   // 2024-03-15
~~~

### Static members
«static» properties and methods belong to the **class**, not to one object. Call them with «::».

~~~php
<?php
class Tournament
{
    private static int $created = 0;
    public const MAX_ROUNDS = 9;

    public static function create(): static
    {
        self::$created++;
        return new static();   // "static" = the class it was called on
    }

    public static function count(): int
    {
        return self::$created;
    }
}

class Blitz extends Tournament {}

$t = Blitz::create();
echo get_class($t), " ", Tournament::count(), " ", Tournament::MAX_ROUNDS, "\n";   // Blitz 1 9
~~~

«self::» always means the class where the code is written. «static::» means the class that was actually called (**late static binding**).

### Enums (PHP 8.1)
An **enum** is a type with a fixed set of values. No more magic strings like «"white"» spelt three different ways.

~~~php
<?php
enum Color
{
    case White;
    case Black;

    public function opponent(): Color
    {
        return match ($this) {
            Color::White => Color::Black,
            Color::Black => Color::White,
        };
    }
}

enum Result: string        // a "backed" enum: each case has a value
{
    case WhiteWins = "1-0";
    case BlackWins = "0-1";
    case Draw = "1/2-1/2";
}

echo Color::White->opponent()->name, "\n";   // Black
echo Result::Draw->value, "\n";              // 1/2-1/2
echo Result::from("1-0")->name, "\n";        // WhiteWins
var_dump(Result::tryFrom("2-0"));            // NULL
echo count(Result::cases()), "\n";           // 3
~~~

- «from()» throws a «ValueError» for an unknown value; «tryFrom()» returns null.
- Enum cases are objects and compare with «===».
- Enums can have methods and constants and implement interfaces, but no properties that change.`,
        m: ['Using «self::» when you want subclasses to be respected. Use «static::» for late static binding.', 'Calling «Result::from($input)» on user input without handling the ValueError. Use «tryFrom».', 'Keeping state in static properties, which makes code hard to test because it is shared everywhere.'],
        s: 'Traits paste shared methods into classes with use. static members belong to the class and are reached with ::; static:: follows the called class. Enums give a fixed set of cases; backed enums carry values with from and tryFrom.',
        p: { task: 'Create a backed enum PieceType with cases for all six pieces (values "K", "Q", ...) and a method value(): int returning their usual points.' },
        q: [
          { k: 'out', code: R`<?php
class A
{
    public static function who(): string
    {
        return static::class;
    }
}
class B extends A {}
echo B::who(), A::who();`, o: ['BA', 'AA', 'BB', 'AB'], a: 0, e: 'static::class is the class the method was called on: B, then A.' },
          { k: 'out', code: R`<?php
enum Suit: string
{
    case Hearts = "H";
    case Spades = "S";
}
echo Suit::from("S")->name, Suit::Hearts->value;`, o: ['SpadesH', 'SHearts', 'SH', 'SpadesHearts'], a: 0, e: 'from("S") finds Spades; Hearts has the value "H".' },
          { k: 'mc', q: 'What does «Result::tryFrom("x")» return when no case has that value?', o: ['null', 'false', 'It throws ValueError', 'The first case'], a: 0, e: 'tryFrom returns null; from throws.' },
          { k: 'fill', q: 'Add the trait to the class.', code: R`class Game { ___ HasTimestamps; }`, a: ['use'], e: 'Inside a class, use pulls in a trait.' },
          {
            k: 'bug',
            code: R`<?php
class Counter
{
    private static int $n = 0;
    public static function inc(): int
    {
        return ++$this->n;
    }
}
echo Counter::inc();`,
            a: 7,
            e: 'There is no $this in a static method. Static properties are reached with self::$n.',
            fix: '        return ++self::$n;'
          },
          { k: 'mc', q: 'Which is a good reason to use an enum?', o: ['A value must be one of a fixed set, like White or Black', 'You need a list that grows at runtime', 'You want to store many changing properties', 'You need inheritance'], a: 0, e: 'Enums make invalid values impossible to represent.' }
        ]
      },
      {
        t: 'The modern type system',
        b: R`
PHP lets you say exactly what types you accept and return. Combined with «declare(strict_types=1)» and a static analyser, this catches many bugs before the code runs.

### Types you can write
- Scalars: «int», «float», «string», «bool»; plus «array», «callable», «iterable», «object», class and interface names.
- **Nullable**: «?string» means string or null.
- **Union** (8.0): «int|string». **Intersection** (8.1): «Countable&Traversable». **DNF** (8.2): «(A&B)|null».
- «mixed» (anything), «void» (returns nothing), «never» (never returns: always throws or exits), «static» (the called class).
- Standalone «null», «false» and «true» (8.2).
- Typed class constants (8.3): «const string VERSION = "1.0";».

~~~php
<?php
declare(strict_types=1);

function findPlayer(int|string $id): ?string
{
    $players = [1 => "Ada", 2 => "Bo"];
    $key = is_string($id) ? (int) $id : $id;
    return $players[$key] ?? null;
}

function fail(string $msg): never
{
    throw new RuntimeException($msg);
}

echo findPlayer(2), "\n";          // Bo
echo findPlayer("1"), "\n";        // Ada
var_dump(findPlayer(9));           // NULL
~~~

### Nullsafe operator and first-class callables
«?->» (8.0) stops a chain at null instead of crashing. «strlen(...)» (8.1) turns any function or method into a closure:

~~~php
<?php
final class Game
{
    public function __construct(public ?Player $winner = null) {}
}

final class Player
{
    public function __construct(public string $name) {}
}

$finished = new Game(new Player("Ada"));
$ongoing = new Game();

echo $finished->winner?->name ?? "none", "\n";   // Ada
echo $ongoing->winner?->name ?? "none", "\n";    // none

$upper = strtoupper(...);
echo implode(",", array_map($upper, ["e4", "nf3"])), "\n";   // E4,NF3
~~~

### Readonly classes
A «readonly class» (8.2) makes every property readonly. It is perfect for **value objects** such as a square or a money amount. To "change" one, return a new object:

~~~php
<?php
final readonly class Square
{
    public function __construct(public string $file, public int $rank) {}

    public function up(): static
    {
        return new static($this->file, $this->rank + 1);
    }
}

$e4 = new Square("e", 4);
$e5 = $e4->up();
echo $e4->file . $e4->rank, " ", $e5->file . $e5->rank, "\n";   // e4 e5
~~~`,
        m: ['Leaving out «declare(strict_types=1)» and being surprised that «"5"» is silently accepted as an int.', 'Using «mixed» everywhere. It turns off the checks you wanted.', 'Writing «$a->b->c» on something that may be null. Use «?->» or check first.'],
        s: 'PHP types include nullable ?T, unions A|B, intersections A&B, mixed, void, never and static. ?-> stops a chain at null, f(...) makes a callable, and readonly classes make safe value objects.',
        p: { task: 'Write a readonly class Move with from and to Square properties, a static fromString("e2e4") constructor that throws on bad input, and a method returning "e2-e4".' },
        q: [
          { k: 'out', code: R`<?php
class P
{
    public ?P $next = null;
    public string $name = "x";
}
$p = new P();
echo $p->next?->name ?? "end";`, o: ['end', 'x', '(nothing)', 'Error'], a: 0, e: '$p->next is null, so ?-> gives null and ?? supplies "end".' },
          { k: 'out', code: R`<?php
$f = strrev(...);
echo $f("ab"), " ", implode("", array_map(strtoupper(...), ["c", "d"]));`, o: ['ba CD', 'ab CD', 'ba cd', 'Error'], a: 0, e: 'strrev(...) is a closure for strrev; strtoupper(...) is mapped over the array.' },
          { k: 'mc', q: 'What does the return type «never» mean?', o: ['The function always throws or exits', 'It returns null', 'It returns nothing but finishes normally', 'It may return anything'], a: 0, e: 'void returns normally with no value; never does not return at all.' },
          { k: 'fill', q: 'Accept either an int or a string.', code: R`function find(int___string $id) {}`, a: ['|'], e: 'Union types use the pipe.' },
          {
            k: 'bug',
            code: R`<?php
declare(strict_types=1);
function double(int $n): int
{
    return $n * 2;
}
echo double("4");`,
            a: 7,
            e: 'With strict_types, the string "4" is not accepted for an int parameter: TypeError. Pass an int.',
            fix: 'echo double(4);'
          },
          { k: 'mc', q: 'What does a «readonly class» do (PHP 8.2)?', o: ['Makes every declared property readonly', 'Makes the class impossible to extend', 'Makes all methods static', 'Stops objects from being created'], a: 0, e: 'Each property can be initialised once, inside the class.' }
        ]
      },
      {
        t: 'Composer and Packagist',
        b: R`
**Composer** is PHP's package manager. It downloads libraries from **Packagist** (packagist.org), records exact versions, and generates the autoloader.

~~~bash
composer init                          # answer questions, creates composer.json
composer require monolog/monolog       # add a library for the app
composer require --dev phpunit/phpunit # add a tool needed only in development
composer install                       # install exactly what composer.lock says
composer update                        # upgrade within your constraints, rewrite the lock
composer dump-autoload                 # rebuild the autoloader after changing autoload rules
composer outdated                      # which packages have newer versions
composer audit                         # check installed packages for known security advisories
~~~

### composer.json
~~~json
{
    "name": "ada/chess-club",
    "type": "project",
    "require": {
        "php": ">=8.3",
        "monolog/monolog": "^3.0"
    },
    "require-dev": {
        "phpunit/phpunit": "^11.0"
    },
    "autoload": {
        "psr-4": { "App\\": "src/" }
    },
    "autoload-dev": {
        "psr-4": { "App\\Tests\\": "tests/" }
    },
    "scripts": {
        "test": "phpunit"
    }
}
~~~

### Version constraints
- «^3.1» means «>=3.1.0 <4.0.0»: any compatible version under semantic versioning. This is the usual choice.
- «~3.1» means «>=3.1 <4.0»; «~3.1.2» means «>=3.1.2 <3.2.0».
- For 0.x versions the caret is stricter: «^0.3» means «>=0.3.0 <0.4.0».

### composer.lock
The lock file records the **exact** version of every package (and their dependencies). Commit it for applications, so every developer and server gets the same code. «composer install» reads it; «composer update» rewrites it. The «vendor/» folder is never committed.

### Using a package
~~~php
<?php
require __DIR__ . "/vendor/autoload.php";

use Monolog\Logger;
use Monolog\Handler\StreamHandler;

$log = new Logger("club");
$log->pushHandler(new StreamHandler(__DIR__ . "/club.log"));
$log->info("Tournament created", ["rounds" => 7]);
~~~

~~~php
<?php
// src/Elo.php: loaded automatically through the PSR-4 rule App\ => src/
namespace App;

final class Elo
{
    public static function expected(int $a, int $b): float
    {
        return 1 / (1 + 10 ** (($b - $a) / 400));
    }

    public static function newRating(int $old, int $opponent, float $score, int $k = 32): int
    {
        if ($score < 0 || $score > 1) {
            throw new \InvalidArgumentException("Score must be between 0 and 1");
        }
        return (int) round($old + $k * ($score - self::expected($old, $opponent)));
    }
}
~~~`,
        m: ['Committing «vendor/» to Git. Commit composer.json and composer.lock; run composer install instead.', 'Running «composer update» on a production server. Deploy with «composer install» from the lock file.', 'Putting testing tools in «require» instead of «require-dev», so they ship to production.'],
        s: 'Composer installs packages from Packagist into vendor/, writes composer.lock with exact versions and generates a PSR-4 autoloader. Use ^ constraints, require-dev for tools, install from the lock, and composer audit for security advisories.',
        p: { task: 'Create a new project with composer init, add monolog/monolog and phpunit/phpunit (dev), set up PSR-4 for App\\ => src/ and log a message from a class in src/.' },
        q: [
          { k: 'mc', q: 'Which versions does «^2.4» allow?', o: ['>=2.4.0 and <3.0.0', 'Exactly 2.4', '>=2.4.0 and <2.5.0', 'Any version above 2.4'], a: 0, e: 'The caret allows non-breaking updates under semantic versioning.' },
          { k: 'mc', q: 'Which command installs exactly the versions recorded in composer.lock?', o: ['composer install', 'composer update', 'composer require', 'composer outdated'], a: 0, e: 'install reads the lock file; update changes it.' },
          { k: 'fill', q: 'Add PHPUnit as a development-only dependency.', code: R`composer require ___ phpunit/phpunit`, a: ['--dev'], e: '--dev puts it under require-dev.' },
          { k: 'mc', q: 'What is Packagist?', o: ['The main public repository of Composer packages', 'A PHP debugger', 'A code formatter', 'A web server'], a: 0, e: 'Composer looks packages up on packagist.org by default.' },
          {
            k: 'bug',
            code: R`<?php
require __DIR__ . "/autoload.php";
use Monolog\Logger;

$log = new Logger("club");`,
            a: 2,
            e: 'Composer writes its autoloader to vendor/autoload.php. The wrong path makes require stop with a fatal error.',
            fix: 'require __DIR__ . "/vendor/autoload.php";'
          },
          {
            k: 'out',
            code: R`<?php
function expected(int $a, int $b): float
{
    return 1 / (1 + 10 ** (($b - $a) / 400));
}
echo expected(1500, 1500);`,
            o: ['0.5', '1', '0', '0.25'],
            a: 0,
            e: 'With equal ratings the exponent is 0, 10 ** 0 is 1, and 1 / 2 = 0.5.'
          }
        ]
      },
      {
        t: 'Project structure and PSR standards',
        b: R`
### A typical layout
~~~text
chess-club/
  composer.json
  composer.lock
  public/
    index.php        the only file the web server exposes (front controller)
  src/               your classes, PSR-4 autoloaded (App\...)
  tests/             PHPUnit or Pest tests
  config/            settings
  templates/         HTML views
  vendor/            installed by Composer, never edited or committed
  .env               secrets for this machine, never committed
  phpunit.xml
~~~

Point the web server's document root at «public/». Then «src/», «vendor/» and «.env» can never be downloaded by a visitor.

### The front controller
Every request goes through «public/index.php», which picks the right code to run (routing):

~~~php
<?php
// public/index.php
declare(strict_types=1);

require __DIR__ . "/../vendor/autoload.php";

use App\Controller\GameController;

$path = parse_url($_SERVER["REQUEST_URI"] ?? "/", PHP_URL_PATH);

$response = match ($path) {
    "/" => "Welcome to the club",
    "/games" => (new GameController())->list(),
    default => null,
};

if ($response === null) {
    http_response_code(404);
    $response = "Not found";
}
echo $response;
~~~

Frameworks such as Laravel and Symfony give you a full router, but the idea is the same.

### PSR standards
The **PHP-FIG** (Framework Interoperability Group) publishes **PSRs**, shared standards that let libraries work together:
- **PSR-1 / PSR-12 / PER Coding Style**: how code is laid out and named.
- **PSR-4**: autoloading from namespaces to folders.
- **PSR-3**: a common «LoggerInterface» (Monolog implements it).
- **PSR-7 / PSR-17**: HTTP request and response objects and their factories.
- **PSR-11**: a common container interface for dependency injection.
- **PSR-15**: HTTP middleware and request handlers.
- **PSR-18**: HTTP clients (Guzzle implements it).

Code against the interface, not the library:

~~~php
<?php
namespace App\Service;

use Psr\Log\LoggerInterface;

final class Pairing
{
    public function __construct(private LoggerInterface $logger) {}

    public function pair(array $players): array
    {
        $this->logger->info("Pairing round", ["players" => count($players)]);
        return array_chunk($players, 2);
    }
}
~~~

Now any PSR-3 logger can be passed in, and tests can pass a fake one.`,
        m: ['Pointing the web root at the project folder, which exposes «vendor/», «.env» and source files.', 'Committing «.env» with real passwords. Commit an «.env.example» instead.', 'Depending on a concrete logger or HTTP client class when a PSR interface exists.'],
        s: 'Keep only public/ reachable from the web, put classes in src/ (PSR-4), tests in tests/ and secrets in an uncommitted .env. A front controller routes requests. PSRs from PHP-FIG (3, 4, 7, 11, 12, 15, 18) let libraries interoperate.',
        p: { task: 'Lay out a project with public/index.php as a front controller that routes "/" and "/players" to two classes in src/, and a 404 for anything else.' },
        q: [
          { k: 'mc', q: 'Which folder should be the web server\'s document root?', o: ['public/', 'the project root', 'src/', 'vendor/'], a: 0, e: 'Only public/ should be reachable, keeping code and secrets private.' },
          { k: 'mc', q: 'Which PSR defines a common logger interface?', o: ['PSR-3', 'PSR-4', 'PSR-7', 'PSR-12'], a: 0, e: 'PSR-3 defines Psr\\Log\\LoggerInterface.' },
          { k: 'fill', q: 'Send a 404 status code.', code: R`___(404);`, a: ['http_response_code'], e: 'http_response_code sets the HTTP status.' },
          { k: 'out', code: R`<?php
echo parse_url("https://club.test/games?id=7", PHP_URL_PATH);`, o: ['/games', '/games?id=7', 'club.test/games', 'games'], a: 0, e: 'PHP_URL_PATH returns only the path part, without the query string.' },
          {
            k: 'bug',
            code: R`<?php
// public/index.php
require __DIR__ . "/vendor/autoload.php";
echo "Welcome";`,
            a: 3,
            e: 'index.php lives in public/, but vendor/ is in the project root, one level up.',
            fix: 'require __DIR__ . "/../vendor/autoload.php";'
          }
        ]
      },
      {
        t: 'Testing with PHPUnit and Pest',
        b: R`
A **test** is code that checks other code. Run your tests after every change and you will know at once if you broke something.

### PHPUnit
**PHPUnit** is PHP's standard test framework. Install it with Composer and write a class per thing you test:

~~~php
<?php
// tests/EloTest.php
declare(strict_types=1);

namespace App\Tests;

use App\Elo;
use InvalidArgumentException;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class EloTest extends TestCase
{
    public function testEqualRatingsExpectHalf(): void
    {
        $this->assertSame(0.5, Elo::expected(1500, 1500));
    }

    #[DataProvider('newRatings')]
    public function testNewRating(int $old, float $score, int $expected): void
    {
        $this->assertSame($expected, Elo::newRating($old, 1500, $score));
    }

    public static function newRatings(): array
    {
        return [
            "win against equal" => [1500, 1.0, 1516],
            "draw against equal" => [1500, 0.5, 1500],
            "loss against equal" => [1500, 0.0, 1484],
        ];
    }

    public function testRejectsBadScore(): void
    {
        $this->expectException(InvalidArgumentException::class);
        Elo::newRating(1500, 1500, 2.0);
    }
}
~~~

~~~bash
vendor/bin/phpunit tests
vendor/bin/phpunit --filter testNewRating
XDEBUG_MODE=coverage vendor/bin/phpunit --coverage-html coverage
~~~

- «assertSame» checks value **and** type (===). «assertEquals» compares loosely; prefer assertSame.
- Data providers run one test with many inputs. Since PHPUnit 10 they are static methods attached with the «#[DataProvider]» attribute.
- Code coverage needs Xdebug or PCOV.
- «$this->createMock(SomeInterface::class)» builds a fake object for dependencies.

### Pest
**Pest** is a newer framework built on top of PHPUnit, popular in the Laravel world. Tests read like sentences:

~~~php
<?php
// tests/EloTest.php (Pest)
use App\Elo;

test('equal ratings expect half a point', function () {
    expect(Elo::expected(1500, 1500))->toBe(0.5);
});

it('rejects a score above 1', function () {
    Elo::newRating(1500, 1500, 2.0);
})->throws(InvalidArgumentException::class);
~~~

Good tests are small, fast, independent of each other, and test **behaviour**, not private details. Write a failing test for each bug before you fix it.`,
        m: ['Using «assertEquals» when types matter; «"1" == 1» passes. Use «assertSame».', 'Tests that depend on each other or on the current time or network, so they fail randomly.', 'Writing non-static data providers: PHPUnit 10 deprecated them, and current versions require data providers to be public and static.'],
        s: 'PHPUnit tests extend TestCase and use assertSame, data providers (#[DataProvider] with static methods) and expectException; run them with vendor/bin/phpunit. Pest offers test()/it() with expect(). Coverage needs Xdebug or PCOV.',
        p: { task: 'Write PHPUnit tests for a function result(int $mine, int $theirs): string, including a data provider with at least four cases.' },
        q: [
          { k: 'mc', q: 'Which assertion checks both value and type?', o: ['assertSame', 'assertEquals', 'assertTrue', 'assertCount'], a: 0, e: 'assertSame uses ===.' },
          { k: 'mc', q: 'What must a data provider be in PHPUnit 10 and later?', o: ['A public static method', 'A private method', 'A closure inside the test', 'A JSON file'], a: 0, e: 'Providers are static and attached with #[DataProvider(\'name\')].' },
          { k: 'fill', q: 'Tell PHPUnit the next call should throw.', code: R`$this->___(InvalidArgumentException::class);`, a: ['expectException'], e: 'expectException must come before the code that throws.' },
          { k: 'mc', q: 'What is Pest?', o: ['A test framework built on PHPUnit with a function-style syntax', 'A static analyser', 'A debugger', 'A package repository'], a: 0, e: 'Pest uses test(), it() and expect().' },
          {
            k: 'bug',
            code: R`<?php
use PHPUnit\Framework\TestCase;

final class MathTest extends TestCase
{
    public function testAdd(): void
    {
        $this->assertSame("4", 2 + 2);
    }
}`,
            a: 8,
            e: '2 + 2 is the int 4, and assertSame compares types too, so "4" fails. Expect the int.',
            fix: '        $this->assertSame(4, 2 + 2);'
          }
        ]
      },
      {
        t: 'Algorithms and complexity',
        b: R`
**Big O** describes how running time grows with the input size n:
- O(1): constant, e.g. reading «$a["key"]».
- O(log n): halving each step, e.g. binary search.
- O(n): one pass, e.g. «in_array», «array_sum».
- O(n log n): good sorting («sort», «usort»).
- O(n²): a loop inside a loop over the same data.

### Arrays are hash tables
Looking up a **key** is O(1) on average, but searching for a **value** with «in_array» scans everything. For many lookups, flip values into keys once:

~~~php
<?php
$banned = ["Mallory", "Trudy", "Eve"];
$bannedSet = array_flip($banned);   // ["Mallory" => 0, "Trudy" => 1, "Eve" => 2]

$players = ["Ada", "Eve", "Bo"];
foreach ($players as $p) {
    if (isset($bannedSet[$p])) {    // O(1) instead of O(n)
        echo "$p is banned\n";       // Eve is banned
    }
}
~~~

### Binary search
On a **sorted** list, check the middle and throw away half each time:

~~~php
<?php
function binarySearch(array $sorted, int $target): int
{
    $lo = 0;
    $hi = count($sorted) - 1;
    while ($lo <= $hi) {
        $mid = intdiv($lo + $hi, 2);
        if ($sorted[$mid] === $target) {
            return $mid;
        }
        if ($sorted[$mid] < $target) {
            $lo = $mid + 1;
        } else {
            $hi = $mid - 1;
        }
    }
    return -1;
}

$ratings = [1200, 1450, 1600, 1850, 2010, 2200];
echo binarySearch($ratings, 1850), "\n";   // 3
echo binarySearch($ratings, 1500), "\n";   // -1
~~~

### Recursion and memoisation
A **recursive** function calls itself on a smaller problem. Caching results (memoisation) can turn exponential work into linear:

~~~php
<?php
function fib(int $n): int
{
    static $memo = [];
    if ($n < 2) {
        return $n;
    }
    return $memo[$n] ??= fib($n - 1) + fib($n - 2);
}
echo fib(10), " ", fib(50), "\n";   // 55 12586269025
~~~

«??=» assigns only if the left side is null or missing. PHP has no tail-call optimisation, so very deep recursion can run out of stack; use loops for long chains.

Since PHP 8.0 sorting is **stable**: items that compare equal keep their original order.`,
        m: ['Calling «in_array» inside a loop over a big list (O(n²)). Build a lookup array with array_flip first.', 'Running binary search on unsorted data, which gives wrong answers.', 'Recursing without a base case, which crashes with a stack overflow or memory error.'],
        s: 'Big O measures growth. PHP arrays are hash tables: key lookups are O(1), in_array is O(n). Binary search is O(log n) on sorted data, sort is O(n log n) and stable since PHP 8, and memoisation tames recursive work.',
        p: { task: 'Given 10,000 player names and 1,000 banned names, find the banned players first with in_array, then with array_flip + isset, and time both with hrtime(true).' },
        q: [
          { k: 'out', code: R`<?php
function fact(int $n): int
{
    return $n <= 1 ? 1 : $n * fact($n - 1);
}
echo fact(5);`, o: ['120', '24', '15', '5'], a: 0, e: '5 × 4 × 3 × 2 × 1 = 120.' },
          { k: 'out', code: R`<?php
$s = array_flip(["a", "b", "c"]);
var_dump(isset($s["b"]), $s["c"]);`, o: ['bool(true)\nint(2)', 'bool(true)\nstring(1) "c"', 'bool(false)\nint(2)', 'int(1)\nint(2)'], a: 0, e: 'array_flip makes "b" => 1 and "c" => 2; var_dump prints each value on its own line.' },
          { k: 'mc', q: 'What is the time complexity of «in_array» on n items?', o: ['O(n)', 'O(1)', 'O(log n)', 'O(n²)'], a: 0, e: 'It checks values one by one.' },
          { k: 'fill', q: 'Assign only if the cache entry is missing.', code: R`$cache[$key] ___ compute($key);`, a: ['??='], e: 'The null-coalescing assignment operator.' },
          {
            k: 'bug',
            code: R`<?php
function countdown(int $n): void
{
    echo $n;
    countdown($n - 1);
}
countdown(3);`,
            a: 5,
            e: 'There is no base case, so the recursion never stops. Only recurse while $n > 0.',
            fix: '    if ($n > 0) { countdown($n - 1); }'
          },
          { k: 'mc', q: 'Binary search requires the data to be…', o: ['Sorted', 'Unique', 'Associative', 'Shorter than 1000 items'], a: 0, e: 'Halving only works when order tells you which side to keep.' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`<?php
class Player
{
    public function __construct(private string $n) {}
    public function __toString(): string
    {
        return strtoupper($this->n);
    }
}
echo "Hi " . new Player("ada");`, o: ['Hi ADA', 'Hi ada', 'Hi Player', 'Error'], a: 0, e: 'Joining an object with a string calls __toString.' },
      { k: 'out', code: R`<?php
enum Dir: int
{
    case Up = 1;
    case Down = -1;
}
echo Dir::Down->value * 3, count(Dir::cases());`, o: ['-32', '-3 2', '32', '-31'], a: 0, e: '-1 × 3 = -3, then 2 cases; echo prints them side by side: -32.' },
      { k: 'out', code: R`<?php
trait Hello
{
    public function hi(): string
    {
        return "hi " . $this->name;
    }
}
class Bot
{
    use Hello;
    public string $name = "Deep";
}
echo (new Bot())->hi();`, o: ['hi Deep', 'hi ', 'hi name', 'Error'], a: 0, e: 'The trait method runs as part of Bot and can use $this->name.' },
      { k: 'out', code: R`<?php
function bs(array $a, int $t): int
{
    $lo = 0;
    $hi = count($a) - 1;
    while ($lo <= $hi) {
        $m = intdiv($lo + $hi, 2);
        if ($a[$m] === $t) return $m;
        if ($a[$m] < $t) $lo = $m + 1; else $hi = $m - 1;
    }
    return -1;
}
echo bs([2, 4, 6, 8, 10], 8);`, o: ['3', '4', '8', '-1'], a: 0, e: 'Mid 2 holds 6 (too small), lo becomes 3; mid 3 holds 8: index 3.' },
      { k: 'mc', q: 'What is the difference between self:: and static:: in a parent class method?', o: ['self is the class where the code is written; static is the class actually called', 'They are identical', 'static is only for properties', 'self is for interfaces only'], a: 0, e: 'static:: uses late static binding.' },
      { k: 'mc', q: 'Why commit composer.lock in an application?', o: ['Everyone installs exactly the same versions', 'It makes Composer faster to download', 'It replaces composer.json', 'Packagist requires it'], a: 0, e: 'The lock file pins the whole dependency tree.' },
      { k: 'mc', q: 'Which is a PSR-4 autoload mapping in composer.json?', o: ['"App\\\\": "src/"', '"src/": "App"', '"autoload": "src/*.php"', '"App": "vendor/"'], a: 0, e: 'In JSON the namespace prefix needs escaped backslashes: "App\\\\" maps to src/.' },
      { k: 'fill', q: 'Create a value object class whose properties are all readonly (PHP 8.2).', code: R`final ___ class Money { public function __construct(public int $cents) {} }`, a: ['readonly'], e: 'readonly class makes every property readonly.' },
      { k: 'fill', q: 'Run the test suite installed by Composer.', code: R`vendor/bin/___`, a: ['phpunit', 'pest'], e: 'Composer puts tool executables in vendor/bin.' },
      { k: 'fill', q: 'Call the parent class constructor.', code: R`___::__construct($color);`, a: ['parent'], e: 'parent:: reaches the overridden method in the parent class.' },
      {
        k: 'bug',
        code: R`<?php
abstract class Shape
{
    abstract public function area(): float;
}
$s = new Shape();
echo $s->area();`,
        a: 6,
        e: 'An abstract class cannot be instantiated. Create a concrete subclass that implements area().',
        fix: '$s = new class extends Shape { public function area(): float { return 1.0; } };'
      },
      {
        k: 'bug',
        code: R`<?php
class Rating
{
    private int $value = 1200;
    public function value(): int
    {
        return $value;
    }
}
echo (new Rating())->value();`,
        a: 7,
        e: 'Inside a method, properties need $this->. Plain $value is an undefined local variable, so null is returned and the int return type throws a TypeError.',
        fix: '        return $this->value;'
      },
      {
        k: 'bug',
        code: R`<?php
enum Color: string
{
    case White = "w";
    case Black = "b";
}
$c = Color::from("white");`,
        a: 7,
        e: 'from() looks up the backing value ("w"), not the name. "white" is not a value, so it throws ValueError.',
        fix: '$c = Color::from("w");'
      },
      { k: 'mc', q: 'What does «composer audit» do?', o: ['Checks installed packages against known security advisories', 'Formats your code', 'Runs your tests', 'Counts lines of code'], a: 0, e: 'It reports dependencies with published vulnerabilities.' },
      { k: 'mc', q: 'Looking up «isset($set[$name])» in a PHP array is on average…', o: ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], a: 0, e: 'PHP arrays are hash tables, so key lookups are constant time on average.' }
    ]
  });
})();
