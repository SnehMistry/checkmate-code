/* PHP — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('php', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Coding style and formatters',
        b: R`
On a team, code should look as if one person wrote it. The PHP world agrees on **PER Coding Style** (published by PHP-FIG, the successor of **PSR-12**), and tools apply it automatically so reviews can focus on logic.

### What the style says (highlights)
- 4 spaces per indent, no tabs; lines ideally under 120 characters.
- «declare(strict_types=1);», then «namespace», then «use» imports, each separated by a blank line.
- Class and method opening braces on their **own** line; control structures («if», «foreach») keep the brace on the same line.
- Always declare visibility; one class per file; «PascalCase» classes, «camelCase» methods, «UPPER_CASE» constants.

~~~php
<?php

declare(strict_types=1);

namespace App\Rating;

use InvalidArgumentException;

final class EloCalculator
{
    public const DEFAULT_K = 32;

    public function newRating(int $old, float $expected, float $score): int
    {
        if ($score < 0.0 || $score > 1.0) {
            throw new InvalidArgumentException('Score must be between 0 and 1');
        }

        return (int) round($old + self::DEFAULT_K * ($score - $expected));
    }
}
~~~

### PHP-CS-Fixer
**PHP-CS-Fixer** rewrites your files to match a rule set:

~~~bash
composer require --dev friendsofphp/php-cs-fixer
vendor/bin/php-cs-fixer fix                 # fix everything
vendor/bin/php-cs-fixer fix --dry-run --diff   # only report (for CI)
~~~

~~~php
<?php
// .php-cs-fixer.dist.php
$finder = (new PhpCsFixer\Finder())->in([__DIR__ . '/src', __DIR__ . '/tests']);

return (new PhpCsFixer\Config())
    ->setRules([
        '@PER-CS' => true,
        'declare_strict_types' => true,
        'ordered_imports' => true,
        'no_unused_imports' => true,
    ])
    ->setRiskyAllowed(true)   // declare_strict_types is a "risky" rule
    ->setFinder($finder);
~~~

### PHP_CodeSniffer
**PHP_CodeSniffer** has two commands: «phpcs» reports problems and «phpcbf» fixes what it can. Many WordPress and Drupal projects use it with their own standards.

~~~bash
composer require --dev squizlabs/php_codesniffer
vendor/bin/phpcs --standard=PSR12 src
vendor/bin/phpcbf --standard=PSR12 src
~~~

Pick **one** formatter for a project, commit its config, and run it in CI and in your editor on save.`,
        m: ['Arguing about style in code review instead of letting a formatter decide.', 'Running two formatters with conflicting rules, so files flip back and forth.', 'Reformatting a whole legacy project in the same commit as a real change, which hides the change in the diff.'],
        s: 'PER Coding Style (successor of PSR-12) is the shared PHP style. PHP-CS-Fixer (fix, --dry-run --diff) and PHP_CodeSniffer (phpcs to report, phpcbf to fix) apply it automatically; commit the config and run it in CI.',
        p: { task: 'Add PHP-CS-Fixer to a project with the @PER-CS rule set, run it with --dry-run --diff, review the changes, then fix and commit them in a separate "style only" commit.' },
        q: [
          { k: 'mc', q: 'Which PHP-FIG standard is the successor of PSR-12?', o: ['PER Coding Style', 'PSR-4', 'PSR-7', 'PEP 8'], a: 0, e: 'PER Coding Style evolves PSR-12 for newer PHP syntax.' },
          { k: 'mc', q: 'Which command reports PHP_CodeSniffer violations without changing files?', o: ['phpcs', 'phpcbf', 'php -l', 'php-cs-fixer fix'], a: 0, e: 'phpcs sniffs; phpcbf (beautifier and fixer) changes files.' },
          { k: 'fill', q: 'Make PHP-CS-Fixer only report differences (for CI).', code: R`vendor/bin/php-cs-fixer fix ___ --diff`, a: ['--dry-run'], e: '--dry-run changes nothing and fails if fixes are needed.' },
          { k: 'out', code: R`<?php
const DEFAULT_K = 32;
echo (int) round(1500 + DEFAULT_K * (1.0 - 0.5));`, o: ['1516', '1532', '1500', '1516.0'], a: 0, e: '32 × 0.5 = 16, so 1516; the int cast drops the float type.' },
          {
            k: 'bug',
            code: R`<?php
namespace App;

declare(strict_types=1);

final class Board {}`,
            a: 4,
            e: 'declare(strict_types=1) must be the very first statement of the file, before namespace. Otherwise PHP stops with a fatal error.',
            fix: 'declare(strict_types=1); // move above namespace'
          }
        ]
      },
      {
        t: 'Static analysis with PHPStan and Psalm',
        b: R`
A **static analyser** reads your code without running it and finds bugs: calling a method on something that may be null, passing the wrong type, using an undefined variable, dead code. The two big ones for PHP are **PHPStan** and **Psalm**.

### PHPStan
~~~bash
composer require --dev phpstan/phpstan
vendor/bin/phpstan analyse src tests --level=6
vendor/bin/phpstan analyse --generate-baseline   # accept existing errors, block new ones
~~~

PHPStan has **rule levels**, from 0 (basic checks) upward to «max» (the strictest). Start low on an old project, then raise the level step by step. A **baseline** file records today's errors so that only new problems fail the build.

~~~php
<?php
declare(strict_types=1);

final class Player
{
    public function __construct(public string $name) {}
}

/** @param array<int, Player> $players */
function findName(array $players, int $id): string
{
    $player = $players[$id] ?? null;
    return $player->name;     // PHPStan: Cannot access property $name on Player|null.
}
~~~

### Types in DocBlocks
PHP's own types cannot say "an array of Players". Analysers read richer types from DocBlocks:

~~~php
<?php
/**
 * @param list<int> $ratings          a list (keys 0, 1, 2...) of ints
 * @param array{name: string, rating: int} $row   an array with known keys
 * @return non-empty-string
 */
function describe(array $ratings, array $row): string
{
    return $row['name'] . ' (' . max($ratings ?: [0]) . ')';
}

/**
 * @template T
 * @param list<T> $items
 * @return T|null
 */
function firstOrNull(array $items): mixed
{
    return $items[0] ?? null;
}
~~~

«@template» declares a **generic**: PHPStan knows «firstOrNull([new Player("Ada")])» returns «Player|null».

### Psalm and Rector
- **Psalm** («vimeo/psalm») is a similar analyser with a strong **taint analysis** mode («--taint-analysis») that follows user input to dangerous places like SQL queries and HTML output.
- **Rector** («rector/rector») does not just find problems, it **rewrites code**: upgrading to newer PHP syntax, adding types, or migrating framework versions.

Run PHPStan (or Psalm) in CI on every pull request, next to your tests.`,
        m: ['Turning on the strictest level on a large legacy project and giving up at thousands of errors. Use a baseline and raise levels gradually.', 'Silencing errors with «@phpstan-ignore» instead of fixing the types.', 'Writing «@param array» everywhere instead of precise types like «list<int>».'],
        s: 'PHPStan and Psalm find bugs without running code. Raise PHPStan levels gradually with a baseline, describe arrays and generics in DocBlocks (list<T>, array{...}, @template), use Psalm taint analysis for security and Rector for automated upgrades.',
        p: { task: 'Install PHPStan on one of your projects, run it at level 0, fix everything, then raise the level until errors appear and fix those too. Add precise @param types to two functions.' },
        q: [
          { k: 'mc', q: 'What does a PHPStan baseline do?', o: ['Records existing errors so only new ones fail', 'Lowers the level to 0', 'Deletes failing code', 'Formats the code'], a: 0, e: 'A baseline lets you adopt strict analysis on legacy code.' },
          { k: 'mc', q: 'Which tool automatically rewrites code, for example to newer PHP syntax?', o: ['Rector', 'PHPStan', 'Xdebug', 'Packagist'], a: 0, e: 'Rector applies automated refactorings.' },
          { k: 'fill', q: 'Describe a list of ints in a DocBlock.', code: R`/** @param ___<int> $ratings */`, a: ['list', 'array'], e: 'list<int> is an array with keys 0, 1, 2...; array<int> is a looser alternative.' },
          { k: 'out', code: R`<?php
function len(?string $s): int
{
    return strlen($s ?? "");
}
echo len(null), len("abc");`, o: ['03', '3', '0 3', 'Error'], a: 0, e: 'null becomes "", length 0; "abc" has length 3; echo prints 0 then 3.' },
          {
            k: 'bug',
            code: R`<?php
function upper(?string $name): string
{
    return strtoupper($name);
}
echo upper(null);`,
            a: 4,
            e: 'PHPStan reports that $name may be null. Passing null to strtoupper is deprecated since PHP 8.1 and returns an empty string. Handle null.',
            fix: '    return strtoupper($name ?? "");'
          },
          { k: 'mc', q: 'What is Psalm\'s taint analysis for?', o: ['Tracking user input into dangerous sinks like SQL or HTML', 'Measuring performance', 'Finding unused Composer packages', 'Formatting code'], a: 0, e: 'It flags flows such as $_GET reaching a query without escaping.' }
        ]
      },
      {
        t: 'Continuous integration and code review',
        b: R`
**Continuous integration (CI)** runs your checks on every push and pull request, so nothing broken reaches the main branch.

### GitHub Actions
~~~yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        php: ['8.3', '8.4']
    steps:
      - uses: actions/checkout@v4
      - uses: shivammathur/setup-php@v2
        with:
          php-version: ${"${"}{ matrix.php }}
          coverage: none
      - run: composer validate --strict
      - run: composer install --no-interaction --prefer-dist
      - run: vendor/bin/php-cs-fixer fix --dry-run --diff
      - run: vendor/bin/phpstan analyse
      - run: vendor/bin/phpunit
      - run: composer audit
~~~

The **matrix** runs the job on each PHP version. «shivammathur/setup-php» installs PHP with the extensions you need. Put the same commands in «composer.json» scripts so developers run exactly what CI runs:

~~~php
<?php
// What "composer check" might run, written as a tiny PHP runner script
$steps = [
    'vendor/bin/php-cs-fixer fix --dry-run --diff',
    'vendor/bin/phpstan analyse',
    'vendor/bin/phpunit',
];
foreach ($steps as $step) {
    echo "> $step\n";
    passthru($step, $code);
    if ($code !== 0) {
        exit($code);   // a non-zero exit code fails the CI job
    }
}
~~~

### Code review
A good review checks, in order:
1. **Correctness**: does it do what the ticket asks? Edge cases: empty arrays, null, zero, very large input?
2. **Security**: is every input validated, every query prepared, every output escaped?
3. **Design**: are responsibilities clear, dependencies injected, names honest?
4. **Tests**: is the new behaviour tested, including the failure paths?
5. **Style** is left to the formatter.

~~~php
<?php
// Spot the review comments:
function averageRating(array $players): float
{
    $sum = 0;
    foreach ($players as $p) {
        $sum += $p['rating'];
    }
    return $sum / count($players);   // empty array: DivisionByZeroError
}
~~~

Be kind and specific: "This throws on an empty list. Could we return 0.0 or throw a clear exception, and add a test?" beats "wrong". Small pull requests get better reviews.`,
        m: ['Letting CI run «composer update» instead of «composer install», so it tests different versions from the ones you deploy.', 'Merging with a red build "just this once".', 'Reviewing huge pull requests; split them into small, focused ones.'],
        s: 'CI (for example GitHub Actions with shivammathur/setup-php) runs composer validate, install, the formatter check, PHPStan, PHPUnit and composer audit on every change, across a PHP version matrix. Reviews focus on correctness, security, design and tests; formatting is automated.',
        p: { task: 'Add a GitHub Actions workflow to a project that runs PHP-CS-Fixer (dry run), PHPStan and PHPUnit on PHP 8.3 and 8.4, and make a pull request that fails it on purpose.' },
        q: [
          { k: 'mc', q: 'What does a CI matrix with php 8.3 and 8.4 do?', o: ['Runs the same job on each PHP version', 'Installs both versions in one job', 'Picks the faster version', 'Runs only on 8.4 if 8.3 passes'], a: 0, e: 'Each matrix value creates a separate job.' },
          { k: 'mc', q: 'Which should a reviewer leave to tools rather than comment on by hand?', o: ['Indentation and brace placement', 'Missing input validation', 'Untested edge cases', 'Confusing names'], a: 0, e: 'Formatters settle layout; humans focus on meaning.' },
          { k: 'fill', q: 'Fail the build if any installed package has a known vulnerability.', code: R`composer ___`, a: ['audit'], e: 'composer audit checks installed packages against security advisories.' },
          { k: 'out', code: R`<?php
function safeAverage(array $xs): float
{
    return $xs === [] ? 0.0 : array_sum($xs) / count($xs);
}
echo safeAverage([]), " ", safeAverage([2, 4]);`, o: ['0 3', '0.0 3.0', 'Error', '0 6'], a: 0, e: 'echo prints the float 0.0 as "0" and 3.0 as "3".' },
          {
            k: 'bug',
            code: R`steps:
  - uses: actions/checkout@v4
  - uses: shivammathur/setup-php@v2
    with:
      php-version: '7.4'
  - run: composer install
  - run: vendor/bin/phpunit`,
            a: 5,
            e: 'The project needs PHP 8.3 ("php": ">=8.3" in composer.json), so composer install fails on 7.4. Use a supported version.',
            fix: "      php-version: '8.3'"
          }
        ]
      },
      {
        t: 'Security: SQL injection and PDO',
        b: R`
**SQL injection** is one of the oldest and most damaging web attacks. It happens when user input is pasted into an SQL string and becomes part of the **command**.

~~~php
<?php
// DANGEROUS: never do this
$name = $_GET['name'];   // attacker sends:  x' OR '1'='1
$sql = "SELECT * FROM players WHERE name = '$name'";
echo $sql;
// SELECT * FROM players WHERE name = 'x' OR '1'='1'   → returns every player
~~~

With other input an attacker could read password hashes, delete tables or log in as anyone.

### The fix: prepared statements
With a **prepared statement**, the SQL and the data travel separately. The database never treats the data as code, whatever it contains.

~~~php
<?php
declare(strict_types=1);

$pdo = new PDO(
    'mysql:host=localhost;dbname=club;charset=utf8mb4',
    getenv('DB_USER') ?: 'club',
    getenv('DB_PASS') ?: '',
    [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,        // the default since PHP 8.0
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,                // use real server-side prepares
    ],
);

$stmt = $pdo->prepare('SELECT id, name, rating FROM players WHERE name = :name AND rating >= :min');
$stmt->execute(['name' => $_GET['name'] ?? '', 'min' => 1500]);
foreach ($stmt->fetchAll() as $row) {
    echo $row['name'], "\n";
}

$insert = $pdo->prepare('INSERT INTO games (white_id, black_id, result) VALUES (?, ?, ?)');
$insert->execute([1, 2, '1-0']);
echo $pdo->lastInsertId(), "\n";
~~~

### What cannot be a placeholder
Placeholders hold **values** only, not table names, column names or keywords like «ASC». For those, use an **allowlist**:

~~~php
<?php
$sort = $_GET['sort'] ?? 'name';
$column = match ($sort) {
    'rating' => 'rating',
    'joined' => 'created_at',
    default => 'name',          // anything else falls back safely
};
$stmt = $pdo->query("SELECT name FROM players ORDER BY $column");
~~~

### Other injection holes
- **Command injection**: wrap shell arguments with «escapeshellarg()», or better, avoid the shell.
- **Path traversal**: never build file paths from raw input; use «basename()» and check against a known folder.
- **Object injection**: never call «unserialize()» on user data; use JSON.
- **File inclusion**: never «include» a path that came from a request.

Use the least-privileged database user, and keep dependencies patched with «composer audit». ORMs (Doctrine, Eloquent) use prepared statements for you, but raw-SQL helpers like «DB::raw» bring the danger back.`,
        m: ['Building SQL with string interpolation or «.» and "escaping" by hand.', 'Trying to bind a column name or ORDER BY direction as a placeholder. Use an allowlist.', 'Showing database error messages to visitors, which leaks table names and queries.'],
        s: 'Never put user input inside SQL text. Use PDO prepared statements with named (:name) or positional (?) placeholders, exceptions on errors and real prepares. Allowlist identifiers such as sort columns, and avoid shell, path, include and unserialize injection.',
        p: { task: 'Create an SQLite database with PDO (sqlite::memory:), add a players table, and write findPlayers(PDO $pdo, string $name, string $sort) using a prepared statement and an allowlist for $sort. Try the input x\' OR \'1\'=\'1.' },
        q: [
          { k: 'out', code: R`<?php
$name = "x' OR '1'='1";
echo "SELECT * FROM players WHERE name = '$name'";`, o: ["SELECT * FROM players WHERE name = 'x' OR '1'='1'", "SELECT * FROM players WHERE name = 'x\\' OR \\'1\\'=\\'1'", "SELECT * FROM players WHERE name = '$name'", 'SELECT * FROM players WHERE name = x OR 1=1'], a: 0, e: 'Interpolation pastes the input as-is; the quote closes the string and OR \'1\'=\'1\' becomes part of the query.' },
          { k: 'out', code: R`<?php
$sort = "name; DROP TABLE players";
$col = match ($sort) {
    "rating" => "rating",
    default => "name",
};
echo "ORDER BY $col";`, o: ['ORDER BY name', 'ORDER BY name; DROP TABLE players', 'ORDER BY rating', 'Error'], a: 0, e: 'The allowlist only ever produces known column names.' },
          { k: 'mc', q: 'Why do prepared statements stop SQL injection?', o: ['The query and the data are sent separately, so data is never parsed as SQL', 'They remove quotes from strings', 'They encrypt the query', 'They run the query twice'], a: 0, e: 'Placeholders keep values out of the SQL text.' },
          { k: 'fill', q: 'Prepare a query with a named placeholder.', code: R`$stmt = $pdo->___('SELECT * FROM players WHERE id = :id');`, a: ['prepare'], e: 'prepare() then execute([\'id\' => $id]).' },
          {
            k: 'bug',
            code: R`<?php
$id = $_GET['id'];
$stmt = $pdo->query("SELECT * FROM players WHERE id = $id");
$player = $stmt->fetch();`,
            a: 3,
            e: 'User input is pasted into the SQL, so "1 OR 1=1" or worse would run. Use a prepared statement.',
            fix: '$stmt = $pdo->prepare("SELECT * FROM players WHERE id = ?"); $stmt->execute([$id]);'
          },
          { k: 'mc', q: 'How should you choose an ORDER BY column from user input?', o: ['Map it through an allowlist of known columns', 'Bind it as a placeholder', 'Use addslashes on it', 'Put it in double quotes'], a: 0, e: 'Placeholders only work for values, not identifiers.' }
        ]
      },
      {
        t: 'Security: XSS and output escaping',
        b: R`
**Cross-site scripting (XSS)** happens when user input is printed into a page as HTML. If someone saves their name as «<script>...</script>», that script runs in every visitor's browser and can steal sessions or act as them.

### Escape on output
Escape everything when you print it into HTML with «htmlspecialchars». Wrap it in a short helper so you use it everywhere:

~~~php
<?php
function e(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

$name = "<script>alert('hi')</script>";
echo '<p>Player: ' . e($name) . '</p>';
// <p>Player: &lt;script&gt;alert(&#039;hi&#039;)&lt;/script&gt;</p>
~~~

It turns «<», «>», «&», «"» and «'» into harmless **entities**. Since PHP 8.1, «ENT_QUOTES» and «ENT_SUBSTITUTE» are the defaults, but writing them makes the intent clear.

### Every context is different
~~~php
<?php
$q = $_GET['q'] ?? '';
$site = $_GET['site'] ?? '';
$data = ['name' => $q];
?>
<!-- HTML text and quoted attributes: htmlspecialchars -->
<input name="q" value="<?= e($q) ?>">

<!-- URL parameter: urlencode, then escape for HTML -->
<a href="/search?q=<?= e(urlencode($q)) ?>">Search again</a>

<!-- Links from users: only allow http(s) -->
<?php if (preg_match('#^https?://#i', $site)): ?>
  <a href="<?= e($site) ?>">Website</a>
<?php endif; ?>

<!-- Data for JavaScript: json_encode with the HEX flags -->
<script>
  const data = <?= json_encode($data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;
</script>
~~~

- Always **quote** attribute values; unquoted attributes can be broken out of with a space.
- A link like «javascript:alert(1)» passes htmlspecialchars untouched, so check URL schemes.

### Let templates do it
Template engines escape by default: **Twig** and Laravel's **Blade** escape «{{ $name }}». Blade's «{!! $html !!}» prints raw HTML; use it only for trusted content.

### Defence in depth
Send a **Content Security Policy** header so injected inline scripts are blocked even if you miss one:

~~~php
<?php
header("Content-Security-Policy: default-src 'self'; script-src 'self'");
header('X-Content-Type-Options: nosniff');
~~~

If users must write rich text, run it through an HTML sanitiser library such as HTML Purifier rather than writing your own filter.`,
        m: ['Escaping on input and storing escaped text, then double-escaping or forgetting other contexts. Store raw, escape on output.', 'Using «strip_tags» as XSS protection. It misses attributes such as onerror.', 'Printing user URLs in href without checking for «javascript:».'],
        s: 'XSS turns user input into running script. Escape on output with htmlspecialchars (ENT_QUOTES, UTF-8), use urlencode for URLs, check URL schemes, json_encode with HEX flags for scripts, rely on Twig/Blade auto-escaping, and add a Content Security Policy.',
        p: { task: 'Build a guestbook page that stores messages in a JSON file and displays them. Try to inject <script> and an onerror attribute, then fix it with an e() helper.' },
        q: [
          { k: 'out', code: R`<?php
echo htmlspecialchars("<b>Tom & 'Jo'</b>");`, o: ['&lt;b&gt;Tom &amp; &#039;Jo&#039;&lt;/b&gt;', '<b>Tom & \'Jo\'</b>', '&lt;b&gt;Tom & \'Jo\'&lt;/b&gt;', 'Tom & \'Jo\''], a: 0, e: 'Since PHP 8.1 the default flags include ENT_QUOTES, so single quotes become &#039; too.' },
          { k: 'out', code: R`<?php
echo urlencode("e4 & d4"), " ", rawurlencode("e4 & d4");`, o: ['e4+%26+d4 e4%20%26%20d4', 'e4 & d4 e4 & d4', 'e4%20%26%20d4 e4+%26+d4', 'e4+&+d4 e4%20&%20d4'], a: 0, e: 'urlencode uses + for spaces (form style); rawurlencode uses %20. & becomes %26 in both.' },
          { k: 'mc', q: 'When should you escape user data for HTML?', o: ['When printing it into the page', 'When saving it to the database', 'Only when it contains <script>', 'Never, browsers handle it'], a: 0, e: 'Store raw data; escape for the exact output context.' },
          { k: 'fill', q: 'Escape a value for HTML output.', code: R`echo ___($name, ENT_QUOTES, 'UTF-8');`, a: ['htmlspecialchars'], e: 'htmlspecialchars converts special characters into entities.' },
          {
            k: 'bug',
            code: R`<?php
$comment = $_POST['comment'] ?? '';
echo '<div class="comment">';
echo $comment;
echo '</div>';`,
            a: 4,
            e: 'The comment is printed raw, so a <script> inside it runs for every visitor. Escape it.',
            fix: "echo htmlspecialchars($comment, ENT_QUOTES, 'UTF-8');"
          },
          { k: 'mc', q: 'In Blade, which syntax prints WITHOUT escaping?', o: ['{!! $html !!}', '{{ $html }}', '@escape($html)', '<?= e($html) ?>'], a: 0, e: '{{ }} escapes; {!! !!} is raw and must only be used for trusted HTML.' }
        ]
      },
      {
        t: 'Security: passwords, sessions and CSRF',
        b: R`
### Passwords
Never store passwords in plain text, and never use fast hashes like «md5» or «sha1» for them. PHP has the right tools built in:

~~~php
<?php
$hash = password_hash('correct horse battery staple', PASSWORD_DEFAULT);
// store $hash (about 60+ characters; give the column room, e.g. VARCHAR(255))

function login(string $password, string $storedHash): bool
{
    if (!password_verify($password, $storedHash)) {
        return false;
    }
    if (password_needs_rehash($storedHash, PASSWORD_DEFAULT)) {
        // the default algorithm or cost changed: save a fresh hash
        $newHash = password_hash($password, PASSWORD_DEFAULT);
    }
    return true;
}

var_dump(login('correct horse battery staple', $hash));   // bool(true)
var_dump(login('Tr0ub4dor', $hash));                      // bool(false)
~~~

«password_hash» adds a random **salt** and uses a slow algorithm (bcrypt by default; «PASSWORD_ARGON2ID» where available), so each hash is different and guessing is expensive. Mark password parameters with «#[\SensitiveParameter]» (8.2) to keep them out of stack traces.

### Sessions
A **session** remembers a logged-in user between requests. PHP stores data on the server and gives the browser a cookie holding only the session ID.

~~~php
<?php
session_set_cookie_params([
    'secure' => true,      // only over HTTPS
    'httponly' => true,    // JavaScript cannot read the cookie
    'samesite' => 'Lax',   // not sent on most cross-site requests
]);
session_start();

function completeLogin(int $userId): void
{
    session_regenerate_id(true);   // new ID: blocks session fixation
    $_SESSION['user_id'] = $userId;
}

function logout(): void
{
    $_SESSION = [];
    session_destroy();
}
~~~

### CSRF
**Cross-site request forgery** tricks a logged-in user's browser into submitting a form to your site from another site. The browser adds your cookie, so the request looks genuine. Defend with a secret **token** per session that other sites cannot read:

~~~php
<?php
session_start();
$_SESSION['csrf'] ??= bin2hex(random_bytes(32));

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $sent = $_POST['csrf'] ?? '';
    if (!hash_equals($_SESSION['csrf'], $sent)) {
        http_response_code(403);
        exit('Invalid form token');
    }
    // safe to resign the game, change the email, ...
}
?>
<form method="post">
  <input type="hidden" name="csrf" value="<?= htmlspecialchars($_SESSION['csrf']) ?>">
  <button>Resign game</button>
</form>
~~~

- «random_bytes» is cryptographically secure; «hash_equals» compares in constant time.
- Never change data on GET requests.
- Laravel and Symfony forms include CSRF protection; keep it switched on.
- Also rate-limit login attempts and always use HTTPS.`,
        m: ['Hashing passwords with md5, sha1 or sha256. Use password_hash.', 'Forgetting session_regenerate_id(true) after login, which allows session fixation.', 'Comparing secret tokens with == or ===. Use hash_equals.'],
        s: 'Hash passwords with password_hash, check with password_verify and upgrade with password_needs_rehash. Secure session cookies (secure, httponly, samesite) and regenerate the ID on login. Stop CSRF with a random_bytes token checked by hash_equals, and never change data on GET.',
        p: { task: 'Build a tiny login: a registration form that stores password_hash output in SQLite via PDO, a login that uses password_verify and session_regenerate_id, and a CSRF-protected logout form.' },
        q: [
          { k: 'out', code: R`<?php
$h = password_hash("e4", PASSWORD_DEFAULT);
var_dump(password_verify("e4", $h), password_verify("d4", $h));`, o: ['bool(true)\nbool(false)', 'bool(false)\nbool(false)', 'bool(true)\nbool(true)', 'string(2) "e4"\nbool(false)'], a: 0, e: 'The hash is random each time, but password_verify still matches the right password only.' },
          { k: 'out', code: R`<?php
echo strlen(bin2hex(random_bytes(16)));`, o: ['32', '16', '64', '8'], a: 0, e: '16 random bytes become 32 hexadecimal characters; the length is always the same.' },
          { k: 'mc', q: 'Why call «session_regenerate_id(true)» right after login?', o: ['To stop session fixation attacks', 'To log the user out', 'To make sessions faster', 'To clear $_POST'], a: 0, e: 'An attacker who planted a session ID before login cannot use it afterwards.' },
          { k: 'fill', q: 'Compare a secret token safely.', code: R`if (___($_SESSION['csrf'], $sent)) { ... }`, a: ['hash_equals'], e: 'hash_equals takes the same time whatever the input, avoiding timing attacks.' },
          {
            k: 'bug',
            code: R`<?php
$password = $_POST['password'];
$hash = md5($password);
$stmt = $pdo->prepare('INSERT INTO users (email, pw) VALUES (?, ?)');
$stmt->execute([$_POST['email'], $hash]);`,
            a: 3,
            e: 'md5 is fast and unsalted, so leaked hashes are cracked in seconds. Use password_hash.',
            fix: '$hash = password_hash($password, PASSWORD_DEFAULT);'
          },
          { k: 'mc', q: 'What does the «httponly» cookie flag do?', o: ['Stops JavaScript from reading the cookie', 'Sends the cookie only over HTTP, not HTTPS', 'Makes the cookie expire faster', 'Encrypts the cookie'], a: 0, e: 'It limits damage from XSS. The secure flag is the one that requires HTTPS.' }
        ]
      },
      {
        t: 'Deploying PHP applications',
        b: R`
### The classic stack
A production PHP server usually runs **Nginx** (or Apache) in front of **PHP-FPM**, a database such as MySQL/MariaDB or PostgreSQL, and often Redis for caching, sessions and queues.

~~~nginx
server {
    listen 443 ssl;
    server_name club.example.com;
    root /var/www/club/current/public;      # only public/ is exposed
    index index.php;

    location / {
        try_files $uri /index.php$is_args$args;   # front controller
    }

    location ~ \.php$ {
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        fastcgi_pass unix:/run/php/php8.3-fpm.sock;
    }
}
~~~

### A deploy, step by step
~~~bash
composer install --no-dev --optimize-autoloader --no-interaction
php bin/console cache:clear --env=prod      # Symfony
php artisan config:cache && php artisan route:cache   # Laravel
php artisan migrate --force                 # run database migrations
sudo systemctl reload php8.3-fpm            # pick up new code / reset OPcache
~~~

Tools such as **Deployer** («deployer/deployer») upload each release to a new folder and switch a «current» symlink, giving **zero-downtime** deploys and instant rollbacks.

### Configuration and secrets
Settings that differ per environment (database password, API keys) come from **environment variables**, never from committed code:

~~~php
<?php
// config.php
return [
    'env' => getenv('APP_ENV') ?: 'production',
    'debug' => filter_var(getenv('APP_DEBUG') ?: 'false', FILTER_VALIDATE_BOOL),
    'db_dsn' => getenv('DATABASE_DSN') ?: throw new RuntimeException('DATABASE_DSN is not set'),
];
~~~

In development, libraries such as **vlucas/phpdotenv** or Symfony's Dotenv component load a local «.env» file into the environment.

### Production php.ini
~~~ini
display_errors=Off
log_errors=On
expose_php=Off
opcache.enable=1
opcache.validate_timestamps=0
memory_limit=256M
~~~

### Containers and platforms
The official Docker images («php:8.3-fpm», «php:8.3-apache», «php:8.3-cli») come with a helper to add extensions:

~~~dockerfile
FROM php:8.3-fpm
RUN docker-php-ext-install pdo_mysql opcache
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /var/www/app
COPY . .
RUN composer install --no-dev --optimize-autoloader --no-interaction
~~~

### A health check
Load balancers and uptime monitors call a small endpoint to see whether the app is alive:

~~~php
<?php
// public/health.php
header('Content-Type: application/json');
try {
    $pdo = new PDO(getenv('DATABASE_DSN') ?: 'sqlite::memory:');
    $pdo->query('SELECT 1');
    echo json_encode(['status' => 'ok']);
} catch (PDOException) {
    http_response_code(503);
    echo json_encode(['status' => 'database unavailable']);
}
~~~

**FrankenPHP** bundles a modern web server (built on Caddy) with PHP in one binary, with automatic HTTPS and an optional worker mode. Managed options include shared hosting, Laravel Forge and many cloud platforms. After deploying, watch logs, error tracking (e.g. Sentry) and uptime checks.`,
        m: ['Deploying with display_errors=On, which shows file paths and secrets to visitors.', 'Running «composer install» without «--no-dev» in production, shipping test tools and extra attack surface.', 'Forgetting to reload PHP-FPM (or reset OPcache) after deploying with validate_timestamps=0, so old code keeps running.'],
        s: 'Production PHP usually means Nginx or Apache plus PHP-FPM with web root at public/. Deploy with composer install --no-dev --optimize-autoloader, warm framework caches, migrate, and reload FPM. Keep secrets in environment variables, turn display_errors off, and consider Docker images, FrankenPHP or Deployer for repeatable releases.',
        p: { task: 'Write a Dockerfile for a small PHP app based on php:8.3-apache with pdo_mysql, that runs composer install --no-dev, and configure it with environment variables. Run it locally with docker run -e.' },
        q: [
          { k: 'out', code: R`<?php
putenv("APP_ENV=staging");
echo getenv("APP_ENV") ?: "production";`, o: ['staging', 'production', 'APP_ENV', '(nothing)'], a: 0, e: 'putenv sets the variable for this process, so getenv finds "staging".' },
          { k: 'out', code: R`<?php
var_dump(filter_var("off", FILTER_VALIDATE_BOOL), filter_var("42", FILTER_VALIDATE_INT));`, o: ['bool(false)\nint(42)', 'NULL\nstring(2) "42"', 'bool(true)\nint(42)', 'bool(false)\nstring(2) "42"'], a: 0, e: '"off" is a recognised false value; "42" validates and is returned as an int.' },
          { k: 'mc', q: 'Which Composer flags suit a production install?', o: ['--no-dev --optimize-autoloader', '--dev --verbose', '--prefer-source --dev', 'update --with-all-dependencies'], a: 0, e: 'Skip dev tools and build an optimised class map.' },
          { k: 'fill', q: 'Hide errors from visitors in production php.ini.', code: R`display_errors=___`, a: ['Off', '0', 'off'], e: 'Log errors instead of displaying them.' },
          {
            k: 'bug',
            code: R`server {
    root /var/www/club;
    location / {
        try_files $uri /index.php$is_args$args;
    }
}`,
            a: 2,
            e: 'The web root is the project folder, so vendor/, .env and source files can be downloaded. Point it at public/.',
            fix: '    root /var/www/club/public;'
          }
        ]
      },
      {
        t: 'Frameworks, community and your capstone',
        b: R`
### The ecosystem
- **Laravel**: the most popular PHP framework, focused on developer happiness: Eloquent ORM, Blade templates, Artisan CLI, queues, plus Livewire and Inertia for interactive front ends.
- **Symfony**: a set of reusable, long-term-supported components (HttpFoundation, Console, Routing...) and a full framework. Laravel, Drupal and many others use Symfony components. Pairs with **Doctrine** ORM and **Twig**.
- **WordPress**: powers a huge share of the web; work there means themes, plugins and its hook system.
- Also: Drupal, Magento / Adobe Commerce, Slim, Laminas, API Platform.

~~~php
<?php
// Laravel: routes/web.php
use App\Http\Controllers\GameController;
use Illuminate\Support\Facades\Route;

Route::get('/games', [GameController::class, 'index']);
Route::get('/games/{game}', [GameController::class, 'show']);
~~~

~~~php
<?php
// Symfony: src/Controller/GameController.php
namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

final class GameController extends AbstractController
{
    #[Route('/games/{id}', methods: ['GET'])]
    public function show(int $id): JsonResponse
    {
        return $this->json(['id' => $id, 'result' => '1-0']);
    }
}
~~~

### Community
The language is developed in the open: changes are proposed as **RFCs** on wiki.php.net and voted on by core contributors. The **PHP Foundation** (founded 2021) funds core developers. The manual at php.net has user notes on most pages. Conferences and meetups such as Laracon and SymfonyCon run around the world.

### Interview favourites
- «==» vs «===»; why «"abc" == 0» is false in PHP 8 but was true in PHP 7.
- «include» vs «require»; «isset» vs «empty» vs «is_null».
- Abstract class vs interface vs trait; «self» vs «static».
- How do you prevent SQL injection, XSS and CSRF? How should passwords be stored?
- What does Composer's autoloader do? What is PSR-4?
- How does a request flow through Nginx, PHP-FPM and OPcache?
- When would you use a generator? What is copy-on-write?

~~~php
<?php
var_dump("abc" == 0);       // bool(false) in PHP 8
var_dump(null == false);    // bool(true)
var_dump("1" === 1);        // bool(false)
var_dump(empty("0"));       // bool(true)
~~~

### Capstone: a chess club manager
Build a small but real application:
1. Composer project with PSR-4, strict types and PER-CS formatting.
2. Players, games and tournaments stored with PDO (SQLite locally, MySQL or PostgreSQL in Docker).
3. Elo ratings updated after each game, with PHPUnit or Pest tests for the maths.
4. Round pairings with a Strategy interface; a generator that streams PGN exports.
5. Login with password_hash, secure sessions and CSRF tokens; every output escaped.
6. PHPStan at a high level, GitHub Actions CI, a Dockerfile and a README.

Then rebuild one feature in Laravel or Symfony and compare. Checkmate.`,
        m: ['Learning a framework before the language. Knowing plain PHP makes every framework easier.', 'Judging PHP by 2005-era code. Modern PHP 8 with types, enums and good tooling is a different game.', 'Building a capstone without tests or CI, which is exactly what employers look for.'],
        s: 'Laravel and Symfony lead modern PHP, WordPress and Drupal power much of the web, and the language evolves through public RFCs supported by the PHP Foundation. Prepare for interviews on comparison rules, OOP, security and Composer, and prove it with a tested, analysed, containerised capstone.',
        p: { task: 'Build the chess club manager capstone in plain PHP with Composer, PDO, tests, PHPStan and CI, then port the "record a game" feature to Laravel or Symfony.' },
        q: [
          { k: 'out', code: R`<?php
var_dump("abc" == 0, "1" == "01", "10" == "1e1");`, o: ['bool(false)\nbool(true)\nbool(true)', 'bool(true)\nbool(true)\nbool(true)', 'bool(false)\nbool(false)\nbool(false)', 'bool(false)\nbool(true)\nbool(false)'], a: 0, e: 'PHP 8 compares a non-numeric string to a number as strings (false). Two numeric strings are compared as numbers: 1 = 1 and 10 = 10.' },
          { k: 'out', code: R`<?php
var_dump(empty("0"), isset($nope), is_null(null));`, o: ['bool(true)\nbool(false)\nbool(true)', 'bool(false)\nbool(false)\nbool(true)', 'bool(true)\nbool(true)\nbool(true)', 'bool(false)\nbool(true)\nbool(false)'], a: 0, e: '"0" counts as empty; an unset variable is not set; null is null.' },
          { k: 'mc', q: 'How do new features get into the PHP language?', o: ['RFCs proposed and voted on at wiki.php.net', 'Laravel decides', 'A single company releases them', 'Composer packages patch the engine'], a: 0, e: 'The RFC process is public.' },
          { k: 'mc', q: 'Which framework provides Eloquent, Blade and Artisan?', o: ['Laravel', 'Symfony', 'WordPress', 'Slim'], a: 0, e: 'Symfony\'s counterparts are Doctrine, Twig and the Console component.' },
          { k: 'fill', q: 'Register a GET route in Laravel.', code: R`Route::___('/games', [GameController::class, 'index']);`, a: ['get'], e: 'Route::get maps a GET request to a controller action.' },
          {
            k: 'bug',
            code: R`<?php
$move = $_GET['move'] ?? '';
if (empty($move)) {
    exit('No move given');
}
echo "You played: " . htmlspecialchars($move);`,
            a: 3,
            e: 'empty("0") is true, so a legitimate input of "0" is rejected. Test for the empty string exactly.',
            fix: "if ($move === '') {"
          }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`<?php
echo htmlspecialchars('<a href="x">');`, o: ['&lt;a href=&quot;x&quot;&gt;', '<a href="x">', '&lt;a href="x"&gt;', '&lt;a href=&#039;x&#039;&gt;'], a: 0, e: 'Angle brackets and double quotes all become entities.' },
      { k: 'out', code: R`<?php
echo basename("../../etc/passwd");`, o: ['passwd', '../../etc/passwd', 'etc/passwd', '/etc/passwd'], a: 0, e: 'basename keeps only the last part of a path, removing directory traversal.' },
      { k: 'out', code: R`<?php
$t = bin2hex(random_bytes(4));
var_dump(hash_equals($t, $t), strlen($t));`, o: ['bool(true)\nint(8)', 'bool(true)\nint(4)', 'bool(false)\nint(8)', 'int(1)\nint(8)'], a: 0, e: 'A token equals itself; 4 bytes give 8 hex characters.' },
      { k: 'out', code: R`<?php
var_dump(filter_var("not-an-email", FILTER_VALIDATE_EMAIL));`, o: ['bool(false)', 'NULL', 'string(12) "not-an-email"', 'bool(true)'], a: 0, e: 'filter_var returns false when validation fails.' },
      { k: 'mc', q: 'Which is the correct way to store a user\'s password?', o: ['password_hash($pw, PASSWORD_DEFAULT)', 'md5($pw)', 'sha1($pw . "salt")', 'base64_encode($pw)'], a: 0, e: 'password_hash is slow, salted and upgradeable.' },
      { k: 'mc', q: 'Which tool reports type errors such as calling a method on a possibly null value, without running the code?', o: ['PHPStan', 'PHP-CS-Fixer', 'Composer', 'PHP-FPM'], a: 0, e: 'Static analysers like PHPStan and Psalm find these.' },
      { k: 'mc', q: 'What does SameSite=Lax on the session cookie help prevent?', o: ['Cross-site request forgery', 'SQL injection', 'Slow page loads', 'Password guessing'], a: 0, e: 'The cookie is not sent on most cross-site sub-requests and form posts.' },
      { k: 'mc', q: 'Where should the database password for production come from?', o: ['An environment variable or secret store', 'A constant committed in config.php', 'A query string parameter', 'The README'], a: 0, e: 'Secrets stay out of version control.' },
      { k: 'fill', q: 'Run the prepared statement with its values.', code: R`$stmt->___(['id' => $id]);`, a: ['execute'], e: 'execute sends the bound values separately from the SQL.' },
      { k: 'fill', q: 'Create a secure random token of 32 bytes.', code: R`$token = bin2hex(___(32));`, a: ['random_bytes'], e: 'random_bytes uses a cryptographically secure source.' },
      { k: 'fill', q: 'Report PHP_CodeSniffer problems using the PSR-12 standard.', code: R`vendor/bin/phpcs --standard=___ src`, a: ['PSR12'], e: 'phpcs ships with a PSR12 standard.' },
      {
        k: 'bug',
        code: R`<?php
session_start();
if (password_verify($_POST['pw'], $user['hash'])) {
    $_SESSION['user_id'] = $user['id'];
}`,
        a: 3,
        e: 'Login keeps the old session ID, allowing session fixation. Regenerate the ID when the user logs in.',
        fix: "if (password_verify($_POST['pw'], $user['hash']) && session_regenerate_id(true)) {"
      },
      {
        k: 'bug',
        code: R`<?php
$q = $_GET['q'] ?? '';
?>
<input name="q" value=<?= htmlspecialchars($q) ?>>`,
        a: 4,
        e: 'The attribute value is unquoted, so a space in the input starts a new attribute such as onfocus=... Quote the attribute.',
        fix: '<input name="q" value="<?= htmlspecialchars($q) ?>">'
      },
      {
        k: 'bug',
        code: R`<?php
$file = $_GET['page'];
include __DIR__ . "/pages/" . $file;`,
        a: 3,
        e: 'Including a path from the request lets attackers use ../ to load other files. Map the input through an allowlist.',
        fix: 'include __DIR__ . "/pages/" . match ($file) { "about" => "about.php", default => "home.php" };'
      },
      { k: 'mc', q: 'Which command checks your installed Composer packages for known vulnerabilities?', o: ['composer audit', 'composer validate', 'composer dump-autoload', 'composer outdated --strict'], a: 0, e: 'composer audit queries security advisories for your locked versions.' }
    ]
  });
})();
