/* Dart — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('dart', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Effective Dart and dart format',
        b: R`
Professional teams agree on one style and let tools enforce it, so code review can focus on behaviour instead of spaces and names.

### Effective Dart
The Dart team publishes **Effective Dart** at dart.dev, in four parts: Style, Documentation, Usage and Design. The naming rules:
- **UpperCamelCase** for classes, enums, typedefs, extensions and type parameters: «ChessClock», «MoveResult».
- **lowerCamelCase** for variables, functions, parameters, named constants and enum values: «movesLeft», «defaultTime».
- **lowercase_with_underscores** for packages, directories, file names and import prefixes: «chess_clock.dart», «import 'dart:math' as math;».
- Do **not** use SCREAMING_CAPS for constants in new code: «const maxPlayers = 2;».

Some usage advice:

~~~dart
// Before
String Describe(var p, var r) {
  String RESULT = p + ' (' + r.toString() + ')';
  return RESULT;
}

// After: clear types, lowerCamelCase, interpolation, arrow body
String describe(String player, int rating) => '$player ($rating)';

void main() {
  print(describe('Ada', 1500));   // Ada (1500)
}
~~~
- Prefer **interpolation** over «+» for strings.
- Prefer «final» for locals that do not change.
- Use «?.» and «??» instead of explicit null checks when it reads better.
- Avoid «dynamic» unless you really mean "anything"; use «Object?» for "any value, checked".

### dart format
**dart format** is the official, almost configuration-free formatter. Everyone's Dart code looks the same, so there is nothing to argue about.

~~~bash
dart format .                                       # format every file in place
dart format --output=none --set-exit-if-changed .   # CI check: fail if anything would change
~~~

Since **Dart 3.7** the formatter uses a new "tall" style and decides trailing commas for you. The one main setting is the line width, set in «analysis_options.yaml»:

~~~text
formatter:
  page_width: 100
~~~

Editors run the formatter on save. A useful trick with older formatter versions was adding a **trailing comma** to force one argument per line; the tall style now chooses the layout itself:

~~~dart
final game = Game(
  white: 'Ada',
  black: 'Alan',
  timeControl: '5+3',
  rated: true,
);
~~~`,
        m: ['Hand-formatting code and arguing about it in reviews. Run dart format and move on.', 'Naming constants in SCREAMING_CAPS or files in CamelCase. Effective Dart uses lowerCamelCase constants and lowercase_with_underscores files.', 'Formatting only on your machine. Check it in CI with --set-exit-if-changed so the main branch never drifts.'],
        s: 'Effective Dart (Style, Documentation, Usage, Design) sets the conventions: UpperCamelCase types, lowerCamelCase members and constants, lowercase_with_underscores files and packages; prefer interpolation, final locals and precise types. dart format formats everything the same way (tall style since Dart 3.7, width set by formatter: page_width), and --output=none --set-exit-if-changed turns it into a CI check.',
        p: { task: 'Take a Dart file you wrote earlier, rename anything that breaks Effective Dart naming, replace string + with interpolation, then run dart format and confirm the CI check command passes.' },
        q: [
          { k: 'mc', q: 'How should a Dart source file for a chess clock be named?', o: ['chess_clock.dart', 'ChessClock.dart', 'chessClock.dart', 'CHESS_CLOCK.dart'], a: 0, e: 'Files, directories and packages use lowercase_with_underscores.' },
          { k: 'mc', q: 'Which name follows Effective Dart for a constant?', o: ['defaultMinutes', 'DEFAULT_MINUTES', 'kDefaultMinutes_', 'Default_Minutes'], a: 0, e: 'Effective Dart prefers lowerCamelCase for constants.' },
          {
            k: 'out',
            code: R`String describe(String player, int rating) => '$player ($rating)';

void main() {
  final players = {'Ada': 1500, 'Alan': 1720};
  for (final MapEntry(:key, :value) in players.entries) {
    print(describe(key, value));
  }
}`,
            o: ['Ada (1500)\nAlan (1720)', 'Alan (1720)\nAda (1500)', 'Ada 1500\nAlan 1720', 'MapEntry(Ada: 1500)\nMapEntry(Alan: 1720)'],
            a: 0,
            e: 'The object pattern MapEntry(:key, :value) pulls out each entry\'s key and value, in insertion order.'
          },
          { k: 'fill', q: 'Make dart format fail in CI when files are not formatted.', code: R`dart format --output=none ___ .`, a: ['--set-exit-if-changed'], e: 'This flag returns a non-zero exit code if formatting would change anything.' },
          {
            k: 'bug',
            code: R`String describe(String player, int rating) {
  return '$player ($rating.toString())';
}

void main() {
  print(describe('Ada', 1500)); // should print Ada (1500)
}`,
            a: 2,
            e: 'Without braces, $rating inserts only rating and ".toString()" is printed as text: Ada (1500.toString()). Interpolation already calls toString, so just use $rating.',
            fix: R`  return '$player ($rating)';`
          }
        ]
      },
      {
        t: 'Static analysis: dart analyze, lints and dart fix',
        b: R`
The **analyser** checks your code without running it. It powers the squiggly lines in your editor, and you can run it yourself:

~~~bash
dart analyze                 # errors, warnings and lint infos
dart analyze --fatal-infos   # also fail on infos (good for CI)
dart fix --dry-run           # show automatic fixes
dart fix --apply             # apply them
~~~

### analysis_options.yaml
This file at the project root chooses the rules. Start from the official **lints** package (Flutter projects use **flutter_lints**, which builds on it):

~~~text
include: package:lints/recommended.yaml

analyzer:
  language:
    strict-casts: true       # no implicit casts from dynamic
    strict-inference: true   # complain when inference falls back to dynamic
    strict-raw-types: true   # require type arguments, e.g. List<int> not List
  exclude:
    - "**/*.g.dart"          # generated code

linter:
  rules:
    - avoid_print
    - prefer_final_locals
    - unawaited_futures
~~~
«package:lints» offers «core.yaml» (the rules pub.dev scores on) and «recommended.yaml» (core plus more style rules). Some teams use stricter community sets such as «very_good_analysis».

### What strict modes catch
~~~dart
import 'dart:convert';

void main() {
  var data = jsonDecode('{"rating": 1800}');
  // With strict-casts, "int r = data['rating'];" is an error:
  // a dynamic value needs an explicit, visible cast or a pattern.
  int r = data['rating'] as int;
  print(r + 1);   // 1801
}
~~~

### Ignoring a rule, deliberately
~~~dart
void main() {
  // ignore: avoid_print
  print('CLI output is the point of this tool');
}
~~~
«// ignore: rule» silences one line; «// ignore_for_file: rule» a whole file. Use them rarely and say why.

### dart fix
Many lints and deprecations come with automatic fixes. After upgrading a package or the SDK, «dart fix --apply» can migrate a whole codebase in seconds. Always review the diff.`,
        m: ['Silencing a lint for a whole file when one line needed an exception.', 'Running dart fix --apply without reviewing the changes.', 'Turning off strict-casts to make dynamic JSON code compile, instead of adding casts or patterns that document the expected shape.'],
        s: 'dart analyze runs the analyser (add --fatal-infos in CI), and dart fix --dry-run / --apply applies automatic fixes. analysis_options.yaml includes package:lints/recommended.yaml (or flutter_lints), enables strict-casts, strict-inference and strict-raw-types, excludes generated files and adds rules like avoid_print. Use // ignore: rule sparingly.',
        p: { task: 'Add package:lints as a dev dependency, include recommended.yaml, turn on the three strict language modes, and fix every issue dart analyze reports in one of your projects.' },
        q: [
          { k: 'mc', q: 'Which file configures lints for a Dart project?', o: ['analysis_options.yaml', 'pubspec.yaml', 'lints.json', '.dartrc'], a: 0, e: 'analysis_options.yaml includes rule sets and configures the analyser.' },
          { k: 'mc', q: 'What does the strict-casts language mode do?', o: ['Reports implicit casts from dynamic as errors', 'Makes every cast throw', 'Disables null safety', 'Formats casts'], a: 0, e: 'With strict-casts, a dynamic value must be cast explicitly before being used as a specific type.' },
          {
            k: 'out',
            code: R`import 'dart:convert';

void main() {
  var data = jsonDecode('{"moves": ["e4", "e5"]}');
  if (data case {'moves': List moves}) {
    print(moves.length);
  } else {
    print('bad shape');
  }
}`,
            o: ['2', 'bad shape', '0', 'null'],
            a: 0,
            e: 'The map pattern checks there is a "moves" key whose value is a List, then binds it. It has two items.'
          },
          { k: 'fill', q: 'Apply all available automatic fixes.', code: R`dart fix ___`, a: ['--apply'], e: 'dart fix --apply edits the files; --dry-run only lists the fixes.' },
          {
            k: 'bug',
            code: R`import 'dart:convert';

void main() {
  var data = jsonDecode('{"rating": "1800"}');
  int r = data['rating'] as int;
  print(r + 1);
}`,
            a: 5,
            e: 'In this JSON the rating is a string ("1800"), so the cast to int throws a TypeError at run time. Cast to String and parse it.',
            fix: R`  int r = int.parse(data['rating'] as String);`
          }
        ]
      },
      {
        t: 'Continuous integration for Dart',
        b: R`
**Continuous integration (CI)** runs your checks automatically on every push and pull request, so broken code never reaches the main branch.

### A GitHub Actions workflow
~~~text
# .github/workflows/dart.yml
name: Dart CI
on: [push, pull_request]

jobs:
  check:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        sdk: [stable, beta]
    steps:
      - uses: actions/checkout@v4
      - uses: dart-lang/setup-dart@v1
        with:
          sdk: ${"${"}{ matrix.sdk }}
      - run: dart pub get
      - run: dart format --output=none --set-exit-if-changed .
      - run: dart analyze --fatal-infos
      - run: dart test
~~~
- «dart-lang/setup-dart» is the official action that installs the SDK.
- The **matrix** runs the same checks on several SDK channels.
- Order matters: cheap checks (format, analyze) first, slower tests last.

Flutter projects usually use the community action «subosito/flutter-action» and run «flutter analyze» and «flutter test».

### What a test failure looks like to CI
«dart test» exits with a non-zero code when any test fails, and that is all CI needs to mark the run red:

~~~dart
// test/standings_test.dart
import 'package:test/test.dart';

int points(List<String> results) =>
    results.fold(0, (sum, r) => sum + (r == 'W' ? 2 : r == 'D' ? 1 : 0));

void main() {
  test('wins and draws add up', () {
    expect(points(['W', 'D', 'L']), 3);
  });
}
~~~

### Coverage
~~~bash
dart test --coverage=coverage   # collect coverage data while testing (Dart)
flutter test --coverage         # Flutter: writes coverage/lcov.info
~~~
Dart's raw coverage output is converted to the common LCOV format with «package:coverage», then shown by services such as Codecov. Aim for meaningful tests of important logic, not a magic percentage.

### Make it easy to run the same checks locally
A small script (or a Makefile) lets developers run exactly what CI runs:

~~~dart
// tool/check.dart: run with "dart run tool/check.dart"
import 'dart:io';

Future<void> main() async {
  final steps = [
    ['format', '--output=none', '--set-exit-if-changed', '.'],
    ['analyze', '--fatal-infos'],
    ['test'],
  ];
  for (final args in steps) {
    final result = await Process.run('dart', args);
    stdout.write(result.stdout);
    if (result.exitCode != 0) {
      stderr.writeln('dart ${"${"}args.first} failed');
      exit(result.exitCode);
    }
  }
  print('All checks passed');
}
~~~

### Beyond checks
CI often also builds release artifacts, runs «dart pub publish --dry-run» for packages, and checks that dependencies are not badly out of date with «dart pub outdated».`,
        m: ['Running tests in CI but not formatting and analysis, so style and lint problems pile up.', 'Letting CI use a different SDK version from developers without knowing it. Pin or test a matrix deliberately.', 'Making CI so slow that people stop waiting for it. Run cheap checks first and cache dependencies.'],
        s: 'CI runs dart pub get, dart format --output=none --set-exit-if-changed, dart analyze --fatal-infos and dart test on every push. On GitHub Actions use dart-lang/setup-dart (subosito/flutter-action for Flutter) with an SDK matrix. Collect coverage with dart test --coverage or flutter test --coverage, and keep a local script that mirrors the CI steps.',
        p: { task: 'Add the GitHub Actions workflow above to one of your projects, push a deliberately unformatted file, watch CI fail, then fix it.' },
        q: [
          { k: 'mc', q: 'Which GitHub Action installs the Dart SDK?', o: ['dart-lang/setup-dart', 'actions/setup-dart-sdk', 'google/dart-action', 'pub-dev/install'], a: 0, e: 'dart-lang/setup-dart is the official action.' },
          { k: 'mc', q: 'Why run format and analyze before tests in CI?', o: ['They are fast and fail early, saving time', 'Tests cannot run without them', 'They make tests pass', 'GitHub requires that order'], a: 0, e: 'Fast checks first give quick feedback.' },
          {
            k: 'out',
            code: R`void main() {
  final steps = ['format', 'analyze', 'test'];
  var failedAt = -1;
  for (var i = 0; i < steps.length; i++) {
    final ok = steps[i] != 'analyze';
    if (!ok) {
      failedAt = i;
      break;
    }
  }
  print(failedAt == -1 ? 'green' : 'failed at ${"${"}steps[failedAt]}');
}`,
            o: ['failed at analyze', 'green', 'failed at test', 'failed at format'],
            a: 0,
            e: 'The loop stops at index 1 ("analyze"), so the message names that step. A CI run likewise stops at the first failing step.'
          },
          { k: 'fill', q: 'Make the analyser fail CI even for info-level issues.', code: R`dart analyze ___`, a: ['--fatal-infos'], e: '--fatal-infos turns infos into a failing exit code.' },
          {
            k: 'bug',
            code: R`steps:
  - uses: actions/checkout@v4
  - uses: dart-lang/setup-dart@v1
  - run: dart pub get
  - run: dart format .
  - run: dart analyze --fatal-infos
  - run: dart test`,
            a: 5,
            e: 'dart format . just reformats the files on the CI machine and succeeds, so unformatted code is never caught. CI must check, not fix.',
            fix: R`  - run: dart format --output=none --set-exit-if-changed .`
          }
        ]
      },
      {
        t: 'Code review, documentation and API design',
        b: R`
### What reviewers look for in Dart code
- **Correctness**: null handling, missing «await», unhandled exceptions, edge cases.
- **Types**: no needless «dynamic», precise return types, no «!» where a check belongs.
- **Resources**: subscriptions cancelled, controllers disposed, files closed.
- **Readability**: small functions, clear names, comments that explain *why*.
- **Tests**: new behaviour has tests; bug fixes come with a test that failed before.

Review the change, not the person. Ask questions ("What happens if «moves» is empty?") rather than giving orders.

### Documentation comments
Public APIs get «///» comments. Start with a one-sentence summary, refer to names in square brackets, and show an example:

~~~dart
/// A chess clock for two players.
///
/// Each player starts with [minutes] minutes and gains [increment]
/// seconds after every move. Use [press] to end the current turn.
///
/// ~~~
/// final clock = ChessClock(minutes: 5, increment: 3);
/// clock.press();
/// ~~~
class ChessClock {
  /// Creates a clock. Throws an [ArgumentError] if [minutes] is not positive.
  ChessClock({required this.minutes, this.increment = 0}) {
    if (minutes <= 0) throw ArgumentError.value(minutes, 'minutes');
  }

  /// Starting time for each player, in minutes.
  final int minutes;

  /// Seconds added after each move.
  final int increment;

  /// Ends the current player's turn.
  void press() {}
}
~~~
«dart doc» turns these comments into an HTML site in «doc/api», and pub.dev does the same for published packages. (Inside doc comments, code blocks use three backticks or tildes like in Markdown.)

### Designing an API that can grow
- Follow **semantic versioning**: MAJOR.MINOR.PATCH. Removing or changing something public is a **breaking change** and needs a new major version.
- Mark old APIs with «@Deprecated» before removing them:

~~~dart
class Clock {
  @Deprecated('Use press() instead. Will be removed in 3.0.0.')
  void tap() => press();

  void press() => print('pressed');
}

void main() {
  Clock().press();   // pressed
}
~~~
- Use class modifiers («final», «interface», «base») so users cannot depend on things you might change.
- Annotations from «package:meta» document intent and are checked by the analyser: «@immutable», «@protected», «@mustCallSuper», «@visibleForTesting».
- Keep a «CHANGELOG.md»; pub.dev shows it.`,
        m: ['Writing doc comments that repeat the name («/// Gets the name.») instead of saying something useful.', 'Removing a public member in a minor release. That breaks users; deprecate first and remove in the next major version.', 'Review comments about formatting. Let dart format and the linter handle that.'],
        s: 'Good Dart reviews check null handling, missing awaits, precise types, resource clean-up, readability and tests, and stay kind and specific. Document public APIs with /// comments (summary first, [names] in brackets, examples) and publish them with dart doc. Use semantic versioning, @Deprecated before removal, class modifiers and package:meta annotations to evolve an API safely.',
        p: { task: 'Write full doc comments for a small class you made earlier, generate the docs with dart doc, and open doc/api/index.html. Then deprecate one method in favour of a better-named one.' },
        q: [
          { k: 'mc', q: 'Which change requires a new MAJOR version under semantic versioning?', o: ['Removing a public method', 'Adding a new optional parameter', 'Fixing a bug without changing the API', 'Improving documentation'], a: 0, e: 'Breaking changes bump the major version.' },
          { k: 'mc', q: 'How do you refer to a parameter or class inside a Dart doc comment?', o: ['Put its name in square brackets: [minutes]', 'Use @param minutes', 'Write it in capitals', 'Use {@link minutes}'], a: 0, e: 'dart doc turns [name] into a link.' },
          {
            k: 'out',
            code: R`class Clock {
  @Deprecated('Use press() instead')
  void tap() => press();

  void press() => print('pressed');
}

void main() {
  Clock().tap();
}`,
            o: ['pressed', 'Use press() instead', 'Error: tap is deprecated', 'tap'],
            a: 0,
            e: 'Deprecation only produces an analyser warning; the old method still works and calls press.'
          },
          { k: 'fill', q: 'Generate HTML documentation for the package.', code: R`dart ___`, a: ['doc'], e: 'dart doc writes the API docs to doc/api.' },
          {
            k: 'bug',
            code: R`/// Returns the number of moves.
///
/// Throws a [StateError] if the game has not started.
int moveCount(List<String> moves) {
  return moves.length + 1;
}`,
            a: 5,
            e: 'The code does not match its documentation: it adds 1, so it reports one move too many. Return the length.',
            fix: R`  return moves.length;`
          }
        ]
      },
      {
        t: 'Security in Dart apps',
        b: R`
### Secrets do not belong in the app
A Flutter app's binary can be downloaded and taken apart. **Any** API key or password compiled into it can be extracted, even with obfuscation. Keep real secrets on a **server** you control, and have the app talk to that server.

Configuration that is not secret can be passed at build time:

~~~dart
// flutter run --dart-define=API_URL=https://api.example.com
// dart run -DAPI_URL=https://api.example.com bin/main.dart
const apiUrl = String.fromEnvironment('API_URL', defaultValue: 'http://localhost:8080');

void main() {
  print('Using $apiUrl');
}
~~~
«--obfuscate --split-debug-info=...» on «flutter build» makes reverse engineering harder, but it is **not** a way to hide secrets.

### Validate all input
Treat everything from users, files and the network as untrusted. Check shape and range before use:

~~~dart
final _square = RegExp(r'^[a-h][1-8]$');

bool isValidSquare(String input) => _square.hasMatch(input.trim());

void main() {
  print(isValidSquare('e4'));          // true
  print(isValidSquare('e9'));          // false
  print(isValidSquare('a1; DROP'));    // false
}
~~~
For JSON, use patterns or generated, typed models rather than trusting «dynamic».

### Injection
- **SQL**: never build queries by string interpolation. Use parameters, e.g. with «package:postgres»: «conn.execute(Sql.named('SELECT * FROM players WHERE name = @name'), parameters: {'name': name})».
- **Shell**: «Process.run('git', ['log', userInput])» passes arguments directly without a shell. Avoid «runInShell: true» with user input.
- **Paths**: a file name like «../../etc/passwd» can escape a folder. With «package:path», check «p.isWithin(root, p.normalize(p.join(root, name)))».

### Other essentials
- Use **HTTPS** only; never disable certificate checks in production.
- For random tokens use «Random.secure()», not «Random()».
- Store tokens on devices with platform secure storage (for example the «flutter_secure_storage» package), not in plain shared preferences.
- Keep dependencies updated («dart pub outdated»), prefer well-maintained packages from verified publishers, and watch the security advisories shown on pub.dev.

~~~dart
import 'dart:math';

String newToken() {
  final rng = Random.secure();
  return List.generate(16, (_) => rng.nextInt(256).toRadixString(16).padLeft(2, '0')).join();
}

void main() {
  print(newToken().length);   // 32
}
~~~`,
        m: ['Shipping an API secret inside a Flutter app and trusting obfuscation to hide it.', 'Building SQL with string interpolation, allowing SQL injection.', 'Using Random() (predictable) for passwords, tokens or session IDs instead of Random.secure().', 'Joining a user-supplied file name onto a folder without checking it stays inside.'],
        s: 'Keep secrets on servers, not in app binaries; pass non-secret config with --dart-define and String.fromEnvironment. Validate every input (RegExp, patterns, typed models). Prevent injection with parameterised SQL, argument lists for Process.run and path checks with package:path. Use HTTPS, Random.secure for tokens, platform secure storage, and well-maintained, up-to-date dependencies.',
        p: { task: 'Write a function «safeJoin(String root, String name)» using package:path that throws if the result would leave root. Test it with "game1.pgn", "../secret.txt" and "a/../../b".' },
        q: [
          {
            k: 'out',
            code: R`void main() {
  final square = RegExp(r'^[a-h][1-8]$');
  print(square.hasMatch('h8'));
  print(square.hasMatch('i1'));
  print(square.hasMatch('a10'));
}`,
            o: ['true\nfalse\nfalse', 'true\nfalse\ntrue', 'true\ntrue\nfalse', 'false\nfalse\nfalse'],
            a: 0,
            e: 'h8 fits [a-h][1-8]; i is outside a-h; a10 has an extra character, so ^…$ does not match.'
          },
          { k: 'mc', q: 'An API key is compiled into a Flutter app with obfuscation enabled. Is it safe?', o: ['No, it can still be extracted from the app', 'Yes, obfuscation encrypts it', 'Yes, if it is a const', 'Only on iOS'], a: 0, e: 'Anything shipped in the binary can be recovered; keep secrets on a server.' },
          { k: 'mc', q: 'Which generator should you use for session tokens?', o: ['Random.secure()', 'Random()', 'Random(42)', 'DateTime.now().millisecond'], a: 0, e: 'Random.secure uses a cryptographically secure source.' },
          { k: 'fill', q: 'Read a compile-time value passed with --dart-define.', code: R`const mode = String.___('MODE', defaultValue: 'dev');`, a: ['fromEnvironment'], e: 'String.fromEnvironment reads -D / --dart-define values at compile time.' },
          {
            k: 'bug',
            code: R`Future<void> findPlayer(Connection conn, String name) async {
  final rows = await conn.execute(
    "SELECT * FROM players WHERE name = '$name'",
  );
  print(rows.length);
}`,
            a: 3,
            e: 'Interpolating user input into SQL allows SQL injection (try the name x\' OR \'1\'=\'1). Use a parameterised query and pass the value separately.',
            fix: R`    Sql.named('SELECT * FROM players WHERE name = @name'), parameters: {'name': name},`
          }
        ]
      },
      {
        t: 'Compiling and shipping Dart',
        b: R`
Dart can be compiled in several ways, depending on where the code will run.

### Command-line and server programs
~~~bash
dart compile exe bin/server.dart -o build/server       # a self-contained native executable
dart compile aot-snapshot bin/server.dart               # smaller; run with dartaotruntime
dart compile jit-snapshot bin/tool.dart                 # faster start-up for the JIT VM
dart compile js -O2 -o web/main.js web/main.dart        # JavaScript for browsers
dart compile wasm web/main.dart                         # WebAssembly for browsers
~~~
A native executable starts in milliseconds and needs no Dart SDK on the target machine, but it only runs on the operating system and CPU type it was built for.

Command-line tools should report failure with an **exit code**, so scripts and CI can react:

~~~dart
import 'dart:io';

void main(List<String> args) {
  if (args.isEmpty) {
    stderr.writeln('usage: chess_clock <minutes>');
    exit(64);   // non-zero means "failed"; 64 is the usual code for bad usage
  }
  print('Clock set to ${"${"}args.first} minutes');
}
~~~

### Reading build-time settings
~~~dart
const version = String.fromEnvironment('APP_VERSION', defaultValue: 'dev');
const isRelease = bool.fromEnvironment('dart.vm.product');

void main() {
  print('chess_clock $version');
  if (!isRelease) print('(debug build)');
}
// dart compile exe -DAPP_VERSION=1.2.0 bin/main.dart -o chess_clock
~~~

### Docker for servers
The official «dart» image supports a tiny final image by copying only the compiled program and its runtime files:

~~~text
FROM dart:stable AS build
WORKDIR /app
COPY pubspec.* ./
RUN dart pub get
COPY . .
RUN dart compile exe bin/server.dart -o bin/server

FROM scratch
COPY --from=build /runtime/ /
COPY --from=build /app/bin/server /app/bin/
CMD ["/app/bin/server"]
~~~

### Flutter apps
~~~bash
flutter build appbundle     # Android, for Google Play
flutter build ipa           # iOS, for the App Store (on macOS)
flutter build web           # a static website
flutter build macos         # also windows / linux
~~~
Release builds are AOT-compiled and tree-shaken (unused code removed).

### Publishing a package to pub.dev
~~~bash
dart pub publish --dry-run   # checks pubspec, files and warnings
dart pub publish             # uploads; versions are permanent
~~~
Before publishing: a clear README, a CHANGELOG, an example, an OSI-approved LICENSE, documentation comments and passing analysis. pub.dev rewards this with **pub points**. A **verified publisher** shows users a domain you control. Published versions cannot be deleted (a version can only be *retracted* shortly after release), so the dry run matters. Command-line packages can declare «executables» in pubspec.yaml so users install them with «dart pub global activate».`,
        m: ['Expecting an exe built on macOS to run on Linux. Native executables are built for one OS and CPU type.', 'Publishing without --dry-run and discovering a mistake in a version that can never be deleted.', 'Shipping a debug or JIT build to production. Use AOT for speed and start-up time.'],
        s: 'dart compile builds native executables (exe), AOT and JIT snapshots, JavaScript (js) and WebAssembly (wasm). Pass build settings with -D / --dart-define and read them with String.fromEnvironment or bool.fromEnvironment. Servers ship in small Docker images built from the official dart image; Flutter apps use flutter build appbundle/ipa/web. Publish packages with dart pub publish after a --dry-run, with README, CHANGELOG, LICENSE and docs.',
        p: { task: 'Compile your chess clock CLI with dart compile exe, passing -DAPP_VERSION=1.0.0, and check that the binary prints the version. Then run dart pub publish --dry-run and fix every warning.' },
        q: [
          {
            k: 'out',
            code: R`const mode = String.fromEnvironment('MODE', defaultValue: 'dev');

void main() {
  print('Running in $mode mode');
}`,
            o: ['Running in dev mode', 'Running in MODE mode', 'Running in  mode', 'Running in null mode'],
            a: 0,
            e: 'With no -DMODE=... given, fromEnvironment returns the defaultValue.'
          },
          { k: 'mc', q: 'Which command creates a self-contained native executable?', o: ['dart compile exe', 'dart build', 'dart pub publish', 'dart run --release'], a: 0, e: 'dart compile exe bundles the AOT code and runtime into one file.' },
          { k: 'mc', q: 'Can you delete a version you published on pub.dev?', o: ['No; versions are permanent (at most retracted briefly after release)', 'Yes, at any time', 'Only by renaming the package', 'Yes, by publishing version 0.0.0'], a: 0, e: 'Permanence protects everyone who depends on a version.' },
          { k: 'fill', q: 'Check a package for problems without uploading it.', code: R`dart pub publish ___`, a: ['--dry-run', '-n'], e: '--dry-run validates the package without publishing.' },
          {
            k: 'bug',
            code: R`final version = String.fromEnvironment('APP_VERSION');

void main() {
  print(version);
}`,
            a: 1,
            e: 'String.fromEnvironment is a const constructor and only works reliably when invoked as a constant. Declare the variable const.',
            fix: R`const version = String.fromEnvironment('APP_VERSION');`
          }
        ]
      },
      {
        t: 'Flutter and the Dart ecosystem',
        b: R`
### Flutter: Dart's main stage
**Flutter** is Google's open-source UI toolkit (first stable release in December 2018). You describe the UI as a tree of **widgets** in Dart, and Flutter draws every pixel itself with its own rendering engine (Impeller on newer platforms, Skia before), so apps look the same on Android, iOS, web, Windows, macOS and Linux.

~~~dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: MoveCounter()));

class MoveCounter extends StatefulWidget {
  const MoveCounter({super.key});
  @override
  State<MoveCounter> createState() => _MoveCounterState();
}

class _MoveCounterState extends State<MoveCounter> {
  int moves = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: Text('Moves: $moves')),
      floatingActionButton: FloatingActionButton(
        onPressed: () => setState(() => moves++),   // rebuild with the new value
        child: const Icon(Icons.add),
      ),
    );
  }
}
~~~
- A **StatelessWidget** only depends on its inputs; a **StatefulWidget** keeps a **State** object that can change.
- «setState» tells Flutter to call «build» again.
- **Hot reload** injects changed code into the running app and keeps its state; **hot restart** restarts the app's Dart code from scratch.
- Commands: «flutter create», «flutter run», «flutter test», «flutter build», «flutter doctor» (checks your setup).

### Beyond Flutter
~~~dart
// A tiny HTTP server with package:shelf
import 'package:shelf/shelf.dart';
import 'package:shelf/shelf_io.dart' as io;

Future<void> main() async {
  final server = await io.serve(
    (Request req) => Response.ok('Hello from Dart'),
    'localhost',
    8080,
  );
  print('Serving on port ${"${"}server.port}');
}
~~~
- **Servers**: «shelf» (from the Dart team), **Dart Frog**, **Serverpod** (full-stack with Flutter). Sharing model classes between app and server is a real advantage.
- **Firebase**: the FlutterFire plugins are the most common backend for Flutter apps.
- **Games**: the **Flame** engine runs on Flutter.
- **Web**: Flutter web, or HTML-based frameworks such as **Jaspr**; «package:web» and «dart:js_interop» for browser APIs.
- **CLI tools**: quick to write, compiled to a single executable.

### The community and the job market, honestly
- Official homes: dart.dev, flutter.dev, pub.dev and the GitHub repositories dart-lang/sdk and flutter/flutter, plus the official Discord and Stack Overflow tags.
- Most Dart jobs are **Flutter** jobs: mobile and cross-platform app development at agencies, start-ups and product companies. Server-only Dart jobs are rare.
- Flutter competes with native Kotlin/Swift and with React Native. A strong Flutter developer also understands the platforms underneath (Android, iOS) and networking, testing and app-store release.`,
        m: ['Calling setState from inside build, which causes rebuild loops. Change state in response to events.', 'Confusing hot reload (keeps state) with hot restart (resets state). Changes to main or global initialisers need a restart.', 'Assuming Dart skills alone get server jobs. The market is overwhelmingly Flutter.'],
        s: 'Flutter is Dart\'s main use: widgets describe the UI, StatelessWidget and StatefulWidget (with setState) manage state, Flutter renders every pixel itself, and hot reload keeps state while hot restart resets it. Dart also runs servers (shelf, Dart Frog, Serverpod), games (Flame), web apps (Flutter web, Jaspr, package:web) and CLI tools. Jobs are mostly Flutter app roles.',
        p: { task: 'Install Flutter, run «flutter doctor», create an app with «flutter create move_counter», replace lib/main.dart with the example above, run it and try hot reload by changing the text.' },
        q: [
          { k: 'mc', q: 'What does setState do in a Flutter StatefulWidget?', o: ['Marks the state changed so build runs again', 'Saves the state to disk', 'Restarts the app', 'Creates a new isolate'], a: 0, e: 'setState schedules a rebuild of that widget.' },
          { k: 'mc', q: 'What is the difference between hot reload and hot restart?', o: ['Hot reload keeps app state; hot restart resets it', 'Hot restart is faster and keeps state', 'They are identical', 'Hot reload only works in release builds'], a: 0, e: 'Hot reload injects new code into the running VM and keeps state; hot restart reruns main.' },
          {
            k: 'out',
            code: R`abstract class Widget {
  String render();
}

class Text extends Widget {
  final String data;
  Text(this.data);
  @override
  String render() => data;
}

class Row extends Widget {
  final List<Widget> children;
  Row(this.children);
  @override
  String render() => children.map((c) => c.render()).join(' | ');
}

void main() {
  print(Row([Text('e4'), Text('e5'), Text('Nf3')]).render());
}`,
            o: ['e4 | e5 | Nf3', 'e4e5Nf3', '[e4, e5, Nf3]', 'Row'],
            a: 0,
            e: 'This plain-Dart model of a widget tree renders each child and joins them with " | ".'
          },
          { k: 'fill', q: 'Check your Flutter installation for problems.', code: R`flutter ___`, a: ['doctor'], e: 'flutter doctor reports missing tools and setup issues.' },
          {
            k: 'bug',
            code: R`class _CounterState extends State<Counter> {
  int count = 0;

  void increment() {
    count++;
  }

  @override
  Widget build(BuildContext context) => Text('$count');
}`,
            a: 5,
            e: 'Changing the field without setState does not tell Flutter to rebuild, so the screen never updates.',
            fix: R`    setState(() => count++);`
          }
        ]
      },
      {
        t: 'Interview questions and a capstone project',
        b: R`
### Questions you are likely to hear
1. **final versus const?** final: assigned once, value may be computed at run time. const: compile-time constant, deeply immutable and canonicalised (identical const objects are shared).
2. **How does null safety work?** Types are non-nullable by default; «T?» allows null; the compiler enforces checks, and «!» is a run-time assertion. Since Dart 3 all code is soundly null safe.
3. **Future versus Stream?** One value later versus many values over time.
4. **Is async code multi-threaded?** No. One isolate, one thread, one event loop; microtasks before events. Use isolates for CPU-heavy parallel work.
5. **extends, implements, with?** Inheritance of code; promise of an interface; mixing in reusable members.
6. **Why override hashCode with ==?** Equal objects must have equal hash codes or Sets and Maps break.
7. **What does sealed give you?** A closed set of subtypes, so switches are exhaustive.
8. **Flutter: StatelessWidget versus StatefulWidget, and what are keys for?** Keys help Flutter match widgets to their state when lists reorder.

### A classic live-coding task
"Group these words into anagrams." Talk through the plan before typing: sort each word's letters to make a key, then group by key in a Map.

~~~dart
Map<String, List<String>> anagrams(List<String> words) {
  final groups = <String, List<String>>{};
  for (final w in words) {
    final key = (w.split('')..sort()).join();
    (groups[key] ??= []).add(w);
  }
  return groups;
}

void main() {
  print(anagrams(['listen', 'silent', 'king', 'enlist', 'gink']).values.toList());
  // [[listen, silent, enlist], [king, gink]]
}
~~~
State the complexity: O(n · k log k) for n words of length k.

### Capstone project: a chess tournament manager
Build a package and app that use everything from this course:
1. **Core library** («lib/src»): sealed «Result» types, a «Player» value class with «==» and «hashCode», records for pairings, and Swiss-system pairing logic.
2. **Persistence**: save and load tournaments as JSON with «dart:convert», validating the shape with patterns.
3. **CLI** in «bin/» using «package:args»: «add-player», «pair», «result», «standings».
4. **Async**: fetch players' ratings from a (fake) HTTP repository injected through the constructor.
5. **Tests** with «package:test» for pairing and standings, including edge cases (odd number of players, byes).
6. **Quality**: «package:lints» with strict modes, «dart format», CI on GitHub Actions.
7. **Ship it**: «dart compile exe» for the CLI, and optionally a Flutter front-end that reuses the core library.

~~~dart
sealed class Result {}
class WhiteWins extends Result {}
class BlackWins extends Result {}
class Draw extends Result {}

(double, double) points(Result r) => switch (r) {
  WhiteWins() => (1.0, 0.0),
  BlackWins() => (0.0, 1.0),
  Draw() => (0.5, 0.5),
};

void main() {
  var (white, black) = points(Draw());
  print('$white $black');   // 0.5 0.5
}
~~~
Put it on GitHub with a clear README. A finished, tested, documented project is worth more in an interview than many half-built ones.`,
        m: ['Starting to code in an interview before explaining the plan and asking about edge cases.', 'Claiming async code runs in parallel. Interviewers check this; explain the event loop and isolates.', 'Making a capstone so big it never ships. Finish a small version first, then add features.'],
        s: 'Be ready to explain final vs const, null safety, Future vs Stream, the event loop and isolates, extends/implements/with, == with hashCode, sealed classes and Flutter widget basics. In live coding, plan aloud, handle edge cases and state the complexity. The capstone (a tournament manager with a tested core library, JSON persistence, CLI, CI and a compiled binary) ties the whole course together.',
        p: { task: 'Build the capstone\'s first milestone: the core library with Player, sealed Result, pairing for round one, and at least ten tests, with CI passing on GitHub.' },
        q: [
          {
            k: 'out',
            code: R`void main() {
  const a = [1, 2];
  const b = [1, 2];
  final c = [1, 2];
  print(identical(a, b));
  print(identical(a, c));
}`,
            o: ['true\nfalse', 'true\ntrue', 'false\nfalse', 'false\ntrue'],
            a: 0,
            e: 'Equal const values are canonicalised into one object; the final list c is a separate, new object.'
          },
          { k: 'mc', q: 'An interviewer asks whether await runs code on another thread. The best answer is:', o: ['No; it yields to the event loop of the same isolate, and isolates are used for parallel CPU work', 'Yes, each await starts a thread', 'Yes, but only on Android', 'No, await blocks the whole program until done'], a: 0, e: 'await gives concurrency on one thread; parallelism needs isolates.' },
          { k: 'mc', q: 'What is the time complexity of grouping n words of length k into anagrams by sorting each word?', o: ['O(n · k log k)', 'O(n²)', 'O(k)', 'O(1)'], a: 0, e: 'Each of n words is sorted in O(k log k) and inserted into a Map in O(1) on average.' },
          { k: 'fill', q: 'Create the list for a new key and add to it in one expression.', code: R`(groups[key] ___ []).add(word);`, a: ['??='], e: 'groups[key] ??= [] stores and returns a new list when the key is missing.' },
          {
            k: 'bug',
            code: R`class Player {
  final String name;
  Player(this.name);
  @override
  bool operator ==(Object o) => o is Player && o.name == name;
}

void main() {
  print({Player('Ada'), Player('Ada')}.length); // should print 1
}`,
            a: 5,
            e: 'The class overrides == but not hashCode, so equal players get different hash codes and the Set keeps both. Add a hashCode based on name (written here on the same line for the fix).',
            fix: R`  bool operator ==(Object o) => o is Player && o.name == name; @override int get hashCode => name.hashCode;`
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`void main() {
  final scores = {'Ada': 3, 'Alan': 5, 'Judit': 4};
  final best = scores.entries.reduce((a, b) => a.value >= b.value ? a : b);
  print('${"${"}best.key} ${"${"}best.value}');
}`,
        o: ['Alan 5', 'Judit 4', 'Ada 3', 'Ada 5'],
        a: 0,
        e: 'reduce keeps the entry with the larger value at each step, ending with Alan.'
      },
      {
        k: 'out',
        code: R`String grade(int rating) => switch (rating) {
  >= 2500 => 'GM',
  >= 2000 && < 2500 => 'Expert',
  _ => 'Club',
};

void main() {
  print([2600, 2100, 1500].map(grade).join(', '));
}`,
        o: ['GM, Expert, Club', 'GM, GM, Club', 'Club, Expert, GM', '(GM, Expert, Club)'],
        a: 0,
        e: 'Relational patterns (combined with &&) classify each rating; join builds one string.'
      },
      {
        k: 'out',
        code: R`void main() {
  int? cached;
  int load() {
    print('loading');
    return 7;
  }
  print(cached ??= load());
  print(cached ??= load());
}`,
        o: ['loading\n7\n7', 'loading\n7\nloading\n7', '7\n7', 'null\n7'],
        a: 0,
        e: 'The first ??= calls load and stores 7; the second sees a value and does not call load again.'
      },
      { k: 'mc', q: 'Which rule set do most new Dart (non-Flutter) packages include in analysis_options.yaml?', o: ['package:lints/recommended.yaml', 'package:test/rules.yaml', 'dart:lints', 'package:flutter/lints.yaml'], a: 0, e: 'The lints package provides core.yaml and recommended.yaml; Flutter apps use flutter_lints.' },
      { k: 'mc', q: 'What is the main reason to run dart format in CI?', o: ['To guarantee consistent formatting on the main branch', 'To make code run faster', 'To find null-safety errors', 'To compile the app'], a: 0, e: 'The formatter check stops unformatted code from being merged.' },
      { k: 'mc', q: 'Where should a payment provider\'s secret key live for a Flutter app?', o: ['On a server the app calls', 'In a const in lib/main.dart', 'In --dart-define at build time', 'In an obfuscated asset file'], a: 0, e: 'Anything in the app binary can be extracted; keep secrets server-side.' },
      { k: 'mc', q: 'Which annotation warns users that an API will be removed?', o: ['@Deprecated(\'message\')', '@override', '@immutable', '@pragma(\'remove\')'], a: 0, e: '@Deprecated produces analyser warnings at every use.' },
      { k: 'mc', q: 'Which is by far the biggest source of Dart jobs?', o: ['Flutter app development', 'Operating system kernels', 'Database engines', 'Embedded firmware'], a: 0, e: 'Dart is used mainly through Flutter.' },
      { k: 'fill', q: 'Build a native executable.', code: R`dart compile ___ bin/main.dart -o chess_clock`, a: ['exe'], e: 'dart compile exe produces a self-contained binary.' },
      { k: 'fill', q: 'Install the Dart SDK in a GitHub Actions workflow.', code: R`- uses: ___@v1`, a: ['dart-lang/setup-dart'], e: 'dart-lang/setup-dart is the official action.' },
      { k: 'fill', q: 'Silence one lint on the next line only.', code: R`// ___: avoid_print
print('debug');`, a: ['ignore'], e: '// ignore: rule silences a single line; ignore_for_file covers the file.' },
      {
        k: 'bug',
        code: R`import 'dart:math';

String sessionId() {
  final rng = Random();
  return List.generate(8, (_) => rng.nextInt(10)).join();
}`,
        a: 4,
        e: 'Random() is not cryptographically secure, so session IDs could be predicted. Use Random.secure().',
        fix: R`  final rng = Random.secure();`
      },
      {
        k: 'bug',
        code: R`/// Returns the higher of two ratings.
int higher(int a, int b) {
  return a < b ? a : b;
}`,
        a: 3,
        e: 'The comparison picks the lower rating. Use > (or swap the results).',
        fix: R`  return a > b ? a : b;`
      },
      {
        k: 'bug',
        code: R`class _BoardState extends State<Board> {
  late StreamSubscription<String> sub;

  @override
  void initState() {
    super.initState();
    sub = moves.listen((m) => print(m));
  }

  @override
  void dispose() {
    super.dispose();
  }
}`,
        a: 12,
        e: 'The subscription is never cancelled, so it keeps running and holds the State in memory after the widget is gone. Cancel it in dispose before calling super.dispose().',
        fix: R`    sub.cancel(); super.dispose();`
      }
    ]
  });
})();
