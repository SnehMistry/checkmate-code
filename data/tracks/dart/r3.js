/* Dart — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('dart', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Classes and constructors',
        b: R`
Dart is **object-oriented**: you model things as **classes**, and each **object** is an instance of a class with its own data (**fields**) and behaviour (**methods**).

~~~dart
class Player {
  final String name;
  int rating;

  Player(this.name, this.rating);   // "this.name" stores the argument in the field

  void win() => rating += 10;

  @override
  String toString() => '$name ($rating)';
}

void main() {
  var ada = Player('Ada', 1500);    // no "new" needed
  ada.win();
  print(ada);                       // Ada (1510)
  print(ada.name);                  // Ada
}
~~~
Without the «toString» override, «print(ada)» would show «Instance of 'Player'».

### More constructor styles
~~~dart
class Clock {
  final int minutes;
  final int increment;

  // named parameters with defaults
  Clock({required this.minutes, this.increment = 0})
      : assert(minutes > 0);              // initializer list runs first

  // a named constructor that redirects to the main one
  Clock.blitz() : this(minutes: 5, increment: 3);

  // a factory constructor can run code and choose what to return
  factory Clock.parse(String text) {
    var parts = text.split('+');
    return Clock(minutes: int.parse(parts[0]), increment: int.parse(parts[1]));
  }

  @override
  String toString() => '$minutes+$increment';
}

void main() {
  print(Clock(minutes: 10));     // 10+0
  print(Clock.blitz());          // 5+3
  print(Clock.parse('3+2'));     // 3+2
}
~~~

### const constructors
If every field is «final», the constructor can be «const». Identical const objects are created only once and shared, which Flutter uses heavily for widgets.

~~~dart
class Square {
  final String file;
  final int rank;
  const Square(this.file, this.rank);
}

void main() {
  const a = Square('e', 4);
  const b = Square('e', 4);
  print(identical(a, b));        // true: the very same object
}
~~~

### Cascades
«..» calls several members on the same object and gives back the object:
~~~dart
var moves = <String>[]
  ..add('e4')
  ..add('e5');      // moves is [e4, e5]
~~~`,
        m: ['Forgetting to initialise a non-nullable field. Every non-nullable field needs a value from the declaration, «this.x» or the initializer list (or must be marked «late»).', 'Writing «Player(name, rating) { this.name = name; }» for a final field. Final fields must be set in «this.name» or the initializer list, not in the body.', 'Expecting print(object) to show the fields without overriding toString.'],
        s: 'A class bundles fields and methods. Constructors can use this.field parameters, named parameters, an initializer list (after :) with asserts, named constructors (Clock.blitz), redirection (: this(...)) and factory constructors that run code before returning. const constructors with all-final fields allow shared compile-time objects. Override toString for readable output and use .. cascades to call several members on one object.',
        p: { task: 'Write a class «Game» with final white and black names and a mutable list of moves. Add a method «play(String move)», a getter-free «toString» showing "White vs Black: n moves", and a named constructor «Game.practice()» using "You" and "Engine".' },
        q: [
          {
            k: 'out',
            code: R`class Counter {
  int value = 0;
  void tick() => value++;
}

void main() {
  var c = Counter()
    ..tick()
    ..tick();
  print(c.value);
}`,
            o: ['2', '0', '1', 'Instance of \'Counter\''],
            a: 0,
            e: 'The cascade calls tick twice on the same object and then gives the object to c.'
          },
          { k: 'mc', q: 'What does «print(p)» show for an object whose class does not override toString?', o: ["Instance of 'Player'", 'The values of all fields', 'null', 'A compile error'], a: 0, e: 'The default Object.toString shows the class name.' },
          { k: 'mc', q: 'What is special about a factory constructor?', o: ['It can run code and return an existing or different instance', 'It must be const', 'It cannot take parameters', 'It runs after the program ends'], a: 0, e: 'Factory constructors do not have to create a new instance of exactly that class.' },
          { k: 'fill', q: 'Store the constructor argument straight into the field.', code: R`class Piece {
  final String name;
  Piece(___.name);
}`, a: ['this'], e: 'this.name is an initialising formal parameter.' },
          {
            k: 'bug',
            code: R`class Player {
  final String name;
  Player(String name) {
    this.name = name;
  }
}`,
            a: 3,
            e: 'A final field cannot be assigned in the constructor body. Use an initialising formal (or the initializer list).',
            fix: R`  Player(this.name);`
          }
        ]
      },
      {
        t: 'Getters, setters, privacy and equality',
        b: R`
### Getters and setters
A **getter** looks like a field but runs code. A **setter** runs code when you assign.

~~~dart
class Clock {
  int _seconds;            // _ makes it private to this library
  Clock(this._seconds);

  int get minutes => _seconds ~/ 60;          // getter
  bool get isFlagged => _seconds <= 0;

  set seconds(int value) {                    // setter with validation
    if (value < 0) throw ArgumentError('seconds must be >= 0');
    _seconds = value;
  }
}

void main() {
  var clock = Clock(185);
  print(clock.minutes);     // 3
  clock.seconds = 0;
  print(clock.isFlagged);   // true
}
~~~
Start with a plain public field. You can later turn it into a getter/setter pair **without changing any calling code**, so there is no need for Java-style «getX()» methods.

### Privacy
Remember: «_name» is private to the **library** (the file), not to the class. Code in the same file can still see it. Put each public class in its own file under «lib/src/» when you want real separation.

### Static members
«static» members belong to the class, not to each object:
~~~dart
class Board {
  static const size = 8;
  static int created = 0;
  Board() { created++; }
}

void main() {
  Board(); Board();
  print('${"${"}Board.size} ${"${"}Board.created}'); // 8 2
}
~~~

### Equality
By default, «==» checks whether two variables point to the **same object**. For value objects, override «==» and «hashCode» together:

~~~dart
class Square {
  final String file;
  final int rank;
  const Square(this.file, this.rank);

  @override
  bool operator ==(Object other) =>
      other is Square && other.file == file && other.rank == rank;

  @override
  int get hashCode => Object.hash(file, rank);
}

void main() {
  print(Square('e', 4) == Square('e', 4));        // true
  print({Square('e', 4), Square('e', 4)}.length); // 1
}
~~~
If two objects are equal they **must** have the same hashCode, otherwise sets and maps break. Packages such as «equatable» or code generators like «freezed» write this boilerplate for you, and records (Bishop rank) already have value equality.`,
        m: ['Overriding == without hashCode. Equal objects then land in different buckets of a Set or Map.', 'Writing getX() and setX() methods by habit. Use a field, or a get/set pair if logic is needed.', 'Assuming _field is hidden from other classes in the same file. Dart privacy is per library.'],
        s: 'get and set define computed properties and validated assignments with field-like syntax. Names starting with _ are private to the library (file). static members belong to the class. Override == together with hashCode (Object.hash helps) for value equality, or use records, equatable or freezed.',
        p: { task: 'Give the class «Rating» a private int, a getter «category» returning "Beginner", "Club" or "Master" (below 1200, below 2200, otherwise) and a setter that rejects values above 3500.' },
        q: [
          {
            k: 'out',
            code: R`class Temp {
  int celsius = 20;
  int get fahrenheit => celsius * 9 ~/ 5 + 32;
}

void main() {
  var t = Temp();
  t.celsius = 100;
  print(t.fahrenheit);
}`,
            o: ['212', '68', '100', '180'],
            a: 0,
            e: 'The getter is computed each time: 100 * 9 ~/ 5 + 32 = 180 + 32 = 212.'
          },
          { k: 'mc', q: 'When you override ==, what else must you override?', o: ['hashCode', 'toString', 'runtimeType', 'noSuchMethod'], a: 0, e: 'Equal objects must return the same hashCode for sets and maps to work.' },
          { k: 'mc', q: 'Who can see a field named «_secret»?', o: ['Any code in the same library (file)', 'Only methods of the same class', 'Nobody, not even the class', 'Every file in the package'], a: 0, e: 'Underscore privacy is library-level.' },
          { k: 'fill', q: 'Declare a getter.', code: R`int ___ area => width * height;`, a: ['get'], e: 'Type, get, name, then => expression or a body.' },
          {
            k: 'bug',
            code: R`class Square {
  final int n;
  Square(this.n);
  @override
  bool operator ==(Object other) => other is Square && other.n == n;
  @override
  int get hashCode => DateTime.now().millisecond;
}`,
            a: 7,
            e: 'hashCode must be stable and equal for equal objects. Base it on the same fields as ==.',
            fix: R`  int get hashCode => n.hashCode;`
          }
        ]
      },
      {
        t: 'Inheritance, abstract classes and interfaces',
        b: R`
### extends: inheritance
A **subclass** inherits fields and methods from its **superclass** and can **override** them.

~~~dart
class Piece {
  final String colour;
  Piece(this.colour);
  int get value => 0;
  String describe() => '$colour piece worth $value';
}

class Rook extends Piece {
  Rook(super.colour);               // super parameter (Dart 2.17+)
  @override
  int get value => 5;
}

class Queen extends Piece {
  Queen(super.colour);
  @override
  int get value => 9;
  @override
  String describe() => 'The mighty ${"${"}super.describe()}';
}

void main() {
  List<Piece> army = [Rook('white'), Queen('black')];
  for (final p in army) {
    print(p.describe());
  }
  // white piece worth 5
  // The mighty black piece worth 9
}
~~~
The loop calls the right version for each object: this is **polymorphism**. «@override» is an annotation that lets the analyser check you really are overriding something.

### Abstract classes
An **abstract** class cannot be created directly and may contain methods with no body. Subclasses must provide them.

~~~dart
abstract class Engine {
  String bestMove(String position);     // no body: abstract method
  void greet() => print('Engine ready');
}

class RandomEngine extends Engine {
  @override
  String bestMove(String position) => 'e4';
}

void main() {
  Engine e = RandomEngine();
  e.greet();                 // Engine ready
  print(e.bestMove('start')); // e4
}
~~~

### implements: interfaces
Every class also defines an **implicit interface**. «implements» promises to provide **all** of another class's members, but inherits **no code**:

~~~dart
abstract class Scorer {
  int score(String result);
}

class Classical implements Scorer {
  @override
  int score(String result) => result == 'win' ? 2 : result == 'draw' ? 1 : 0;
}

void main() {
  print(Classical().score('draw'));   // 1
}
~~~
A class can extend **one** class but implement **many** interfaces.`,
        m: ['Forgetting to implement every member when using implements. Unlike extends, no code is inherited.', 'Leaving out @override. It is not required, but the analyser (with the recommended lints) warns, and the annotation catches misspelt method names.', 'Building deep inheritance trees. Prefer composition, small interfaces and mixins.'],
        s: 'extends inherits code from one superclass; override members with @override and call the parent with super. Super parameters (super.colour) pass constructor arguments up. Abstract classes cannot be instantiated and can declare methods without bodies. Every class has an implicit interface: implements requires all members but inherits nothing, and a class can implement many interfaces.',
        p: { task: 'Make an abstract class «Shape» with «int area()». Implement «Rect» and «SquareShape» (which extends Rect). Put several shapes in a List<Shape> and print the total area.' },
        q: [
          {
            k: 'out',
            code: R`class Animal {
  String sound() => '...';
}

class Horse extends Animal {
  @override
  String sound() => 'neigh';
}

void main() {
  Animal a = Horse();
  print(a.sound());
}`,
            o: ['neigh', '...', 'Instance of \'Horse\'', 'Error'],
            a: 0,
            e: 'The variable has type Animal but the object is a Horse, so the overriding method runs.'
          },
          { k: 'mc', q: 'What is the difference between extends and implements?', o: ['extends inherits code; implements only promises the same members', 'They are the same', 'implements inherits code; extends does not', 'implements is only for enums'], a: 0, e: 'implements uses the class as an interface and you must write every member yourself.' },
          { k: 'mc', q: 'How many classes can a Dart class extend?', o: ['One', 'Any number', 'Two', 'None'], a: 0, e: 'Dart has single inheritance; use implements and with for more.' },
          { k: 'fill', q: 'Call the superclass version of the method.', code: R`@override
String describe() => 'Big ' + ___.describe();`, a: ['super'], e: 'super refers to the superclass implementation.' },
          {
            k: 'bug',
            code: R`abstract class Engine {
  String bestMove();
}

class Stockfish extends Engine {
  @override
  String bestMove() => 'e4';
}

void main() {
  var e = Engine();
  print(e.bestMove());
}`,
            a: 11,
            e: 'An abstract class cannot be instantiated. Create the concrete subclass instead.',
            fix: R`  var e = Stockfish();`
          }
        ]
      },
      {
        t: 'Mixins and extension methods',
        b: R`
### Mixins
A **mixin** is a bundle of methods and fields you can add to many classes with «with», without inheritance.

~~~dart
mixin Timed {
  int secondsUsed = 0;
  void tick(int s) => secondsUsed += s;
}

mixin Named {
  String get name;                       // the class must provide this
  String greet() => 'Hello, $name';
}

class Player with Named, Timed {
  @override
  final String name;
  Player(this.name);
}

void main() {
  var p = Player('Ada');
  p.tick(30);
  p.tick(12);
  print(p.greet());        // Hello, Ada
  print(p.secondsUsed);    // 42
}
~~~
- Declare with «mixin», apply with «with». You can apply several.
- «mixin Fast on Engine» restricts a mixin to subclasses of Engine, so it can call Engine's methods.
- Since Dart 3, an ordinary class cannot be used as a mixin; declare it «mixin class» if you need both.

### Extension methods (Dart 2.7+)
An **extension** adds methods to a type you do not own, such as «String» or «int»:

~~~dart
extension ChessSquare on String {
  bool get isSquare =>
      length == 2 && 'abcdefgh'.contains(this[0]) && '12345678'.contains(this[1]);
  String get fileLetter => this[0];
}

extension on int {
  bool get isValidRank => this >= 1 && this <= 8;   // unnamed: private to this file
}

void main() {
  print('e4'.isSquare);       // true
  print('z9'.isSquare);       // false
  print('g7'.fileLetter);     // g
  print(9.isValidRank);       // false
}
~~~
Extensions are resolved by the **static type**: they do not work on a «dynamic» variable. A real member of the class always wins over an extension with the same name.`,
        m: ['Using inheritance just to share a helper method. A mixin or an extension usually fits better.', 'Calling an extension method on a dynamic value; extensions are chosen by static type, so it fails at run time with NoSuchMethodError.', 'Trying «with SomeClass» on a normal class in Dart 3. It must be declared «mixin» or «mixin class».'],
        s: 'Mixins (mixin M { … }, applied with with) share fields and methods across unrelated classes; on restricts which classes may use them, and Dart 3 requires mixin or mixin class declarations. Extensions (extension X on T { … }) add methods and getters to existing types, are resolved by static type and never override real members.',
        p: { task: 'Write an extension on «List<int>» with a getter «total» and a method «average()». Then write a mixin «Loggable» with «log(String)» that prefixes messages with the class\'s runtimeType, and apply it to a class «Tournament».' },
        q: [
          {
            k: 'out',
            code: R`extension Twice on String {
  String twice() => this + this;
}

void main() {
  print('ha'.twice());
}`,
            o: ['haha', 'ha', 'ha ha', 'Error'],
            a: 0,
            e: 'The extension adds twice to String; this is the receiver "ha".'
          },
          { k: 'mc', q: 'Which keyword applies a mixin to a class?', o: ['with', 'mixin', 'extends', 'uses'], a: 0, e: 'class Player with Named, Timed { … }' },
          { k: 'mc', q: 'An extension method and a real class method have the same name. Which is called?', o: ['The real class method', 'The extension method', 'Both', 'It is a compile error'], a: 0, e: 'Members of the type itself always take priority over extensions.' },
          { k: 'fill', q: 'Declare an extension on int.', code: R`extension Squares ___ int {
  int get squared => this * this;
}`, a: ['on'], e: 'extension Name on Type { … }' },
          {
            k: 'bug',
            code: R`class Logger {
  void log(String m) => print(m);
}

class Engine with Logger {}`,
            a: 1,
            e: 'In Dart 3 a plain class cannot be mixed in. Declare it as a mixin (or a mixin class).',
            fix: R`mixin Logger {`
          }
        ]
      },
      {
        t: 'Sealed classes and class modifiers',
        b: R`
Dart 3.0 added **class modifiers** that control how a class may be used outside its library.

### sealed: a closed family of types
A **sealed** class can only be extended or implemented **inside the same library**. Because the compiler knows every subtype, a switch over it can be checked for exhaustiveness, with no «_» needed.

~~~dart
sealed class Move {}

class Normal extends Move {
  final String to;
  Normal(this.to);
}

class Castle extends Move {
  final bool kingside;
  Castle(this.kingside);
}

class Resign extends Move {}

String notation(Move m) => switch (m) {
  Normal(to: var square) => square,
  Castle(kingside: true) => 'O-O',
  Castle() => 'O-O-O',
  Resign() => 'resigns',
};

void main() {
  print(notation(Normal('e4')));    // e4
  print(notation(Castle(false)));   // O-O-O
  print(notation(Resign()));        // resigns
}
~~~
«Normal(to: var square)» is an **object pattern**: it checks the type and pulls out the field. If you later add «class Draw extends Move {}», every such switch becomes a compile error until it handles Draw. A sealed class is also implicitly abstract.

### The other modifiers
These limit what code in **other** libraries may do:
- «abstract class»: cannot be instantiated.
- «base class»: may be extended but not implemented outside the library, so its code always runs.
- «interface class»: may be implemented but not extended outside the library.
- «final class»: neither extended nor implemented outside the library.
- «mixin class»: usable both as a class and as a mixin.
- «sealed class»: a closed, known set of subtypes, enabling exhaustive switches.

~~~dart
// lib/src/rating.dart
final class Rating {            // nobody outside can subclass or fake it
  final int value;
  const Rating(this.value);
}

interface class Clock {         // others may implement, not extend
  int now() => 0;
}

abstract interface class Storage {   // a pure interface
  void save(String key, String value);
}
~~~

Modifiers matter most for **package authors**: they let you add members later without breaking users who would otherwise have extended or implemented your class.`,
        m: ['Expecting sealed to work across files. All direct subtypes of a sealed class must be in the same library.', 'Adding a _ arm to a switch over a sealed type. It hides the compile error you want when a new subtype appears.', 'Trying to instantiate a sealed class directly; it is implicitly abstract.'],
        s: 'Dart 3 class modifiers control use outside the library: abstract (no instances), base (extend only), interface (implement only), final (neither), mixin class and sealed. A sealed class has a known set of subtypes in its library, so switch statements and expressions over it are checked for exhaustiveness, often using object patterns like Normal(to: var square).',
        p: { task: 'Model a game result as a sealed class with subclasses «WhiteWins», «BlackWins» and «Draw(String reason)». Write a switch expression that returns the score string ("1-0", "0-1", "1/2-1/2").' },
        q: [
          {
            k: 'out',
            code: R`sealed class Shape {}

class Sq extends Shape {
  final int side;
  Sq(this.side);
}

class Rect extends Shape {
  final int w, h;
  Rect(this.w, this.h);
}

int area(Shape s) => switch (s) {
  Sq(side: var a) => a * a,
  Rect(w: var w, h: var h) => w * h,
};

void main() {
  print(area(Sq(3)) + area(Rect(2, 5)));
}`,
            o: ['19', '15', '9', '25'],
            a: 0,
            e: 'The square has area 9 and the rectangle 10, so the total is 19.'
          },
          { k: 'mc', q: 'Why does a switch over a sealed class not need a default case?', o: ['The compiler knows every direct subtype, so it can check all are handled', 'Sealed classes cannot be switched on', 'Default cases are banned in Dart 3', 'Sealed classes have only one subtype'], a: 0, e: 'All subtypes must live in the same library, which makes exhaustiveness checking possible.' },
          { k: 'mc', q: 'Which modifier allows other libraries to implement a class but not extend it?', o: ['interface', 'base', 'final', 'sealed'], a: 0, e: 'interface class: implement only, outside the library.' },
          { k: 'fill', q: 'Make a class whose subtypes are all known for exhaustive switching.', code: R`___ class Piece {}`, a: ['sealed'], e: 'sealed class enables exhaustiveness checking.' },
          {
            k: 'bug',
            code: R`sealed class Result {}
class Win extends Result {}
class Loss extends Result {}

void main() {
  var r = Result();
  print(r);
}`,
            a: 6,
            e: 'A sealed class is implicitly abstract and cannot be instantiated. Create one of its subclasses.',
            fix: R`  var r = Win();`
          }
        ]
      },
      {
        t: 'Packages, pub and project structure',
        b: R`
A Dart **package** is a folder with a «pubspec.yaml». **pub** is Dart's package manager, and **pub.dev** is the public package site.

### A typical project
~~~text
chess_clock/
  pubspec.yaml          name, version, SDK range, dependencies
  pubspec.lock          exact versions pub chose (commit it for apps)
  analysis_options.yaml lint settings
  bin/chess_clock.dart  the command-line entry point
  lib/chess_clock.dart  the public API of the package
  lib/src/              implementation files (private by convention)
  test/                 tests ending in _test.dart
  .dart_tool/           generated by pub; do not commit
~~~

### pubspec.yaml
~~~text
name: chess_clock
description: A simple chess clock for the terminal.
version: 1.0.0
environment:
  sdk: ^3.5.0

dependencies:
  args: ^2.5.0

dev_dependencies:
  lints: ^5.0.0
  test: ^1.25.0
~~~
- «^2.5.0» (caret syntax) means "2.5.0 or newer, but below 3.0.0": any version that should be compatible under **semantic versioning**.
- «dev_dependencies» are only for development (tests, linters), not for users of your package.

### The pub commands
~~~bash
dart pub add args            # add a dependency (edits pubspec.yaml)
dart pub add --dev test      # add a dev dependency
dart pub get                 # download what pubspec.yaml asks for
dart pub upgrade             # move to the newest allowed versions
dart pub outdated            # show which dependencies have newer versions
dart pub deps                # show the dependency tree
~~~

### Using the package
~~~dart
// bin/chess_clock.dart
import 'package:args/args.dart';
import 'package:chess_clock/chess_clock.dart';

void main(List<String> arguments) {
  var parser = ArgParser()..addOption('minutes', defaultsTo: '5');
  var results = parser.parse(arguments);
  var minutes = int.parse(results['minutes'] as String);
  print(formatClock(minutes * 60));
}
~~~

~~~dart
// lib/chess_clock.dart: the public face of the package
export 'src/format.dart' show formatClock;
~~~
Code in «lib/src» is imported by others only through what «lib/» files **export**. On pub.dev, look at a package's **likes**, **pub points** (a quality score), **popularity**, publisher and last update before you depend on it.`,
        m: ['Editing pubspec.yaml and forgetting dart pub get (most editors run it for you; the terminal does not).', 'Putting test-only packages under dependencies instead of dev_dependencies.', 'Importing package:x/src/... from another package. src files are private implementation details and may change without warning.', 'Committing the .dart_tool folder. It is generated.'],
        s: 'A package is a folder with pubspec.yaml (name, version, SDK constraint, dependencies and dev_dependencies). pub resolves versions using caret ranges like ^2.5.0 and writes pubspec.lock. Use dart pub add/get/upgrade/outdated/deps. Put the entry point in bin/, the public API in lib/, implementation in lib/src/ (exposed via export) and tests in test/. Judge pub.dev packages by points, likes, publisher and activity.',
        p: { task: 'Create a project with «dart create -t console chess_clock», add the «args» package with «dart pub add», and make «--minutes» set the starting time. Move the formatting function into «lib/src/format.dart» and export it from «lib/chess_clock.dart».' },
        q: [
          { k: 'mc', q: 'What does the constraint «^1.4.0» allow?', o: ['1.4.0 up to, but not including, 2.0.0', 'Exactly 1.4.0', 'Any version at all', '1.4.0 up to 1.5.0 only'], a: 0, e: 'Caret syntax allows compatible versions below the next major version.' },
          { k: 'mc', q: 'Where should a package like «test» be listed?', o: ['dev_dependencies', 'dependencies', 'environment', 'executables'], a: 0, e: 'Testing tools are only needed during development.' },
          {
            k: 'out',
            code: R`String formatClock(int seconds) =>
    '${"${"}seconds ~/ 60}:${"${"}(seconds % 60).toString().padLeft(2, '0')}';

void main() {
  print(formatClock(125));
}`,
            o: ['2:05', '2:5', '125', '02:05'],
            a: 0,
            e: '125 ~/ 60 is 2, 125 % 60 is 5, padded to two characters gives 05.'
          },
          { k: 'fill', q: 'Add the http package as a dependency from the terminal.', code: R`dart pub ___ http`, a: ['add'], e: 'dart pub add edits pubspec.yaml and fetches the package.' },
          {
            k: 'bug',
            code: R`name: chess-clock
version: 1.0.0
environment:
  sdk: ^3.5.0
dependencies:
  args: ^2.5.0`,
            a: 1,
            e: 'A package name must be a valid Dart identifier: lowercase letters, digits and underscores. pub rejects the dash.',
            fix: R`name: chess_clock`
          }
        ]
      },
      {
        t: 'Testing with package:test',
        b: R`
**Automated tests** are small programs that check your code. Run them after every change and you will know at once if you broke something. Dart's standard test framework is **package:test**; Flutter apps use **flutter_test**, which is built on it.

~~~dart
// lib/scoring.dart
int points(String result) => switch (result) {
  'win' => 2,
  'draw' => 1,
  'loss' => 0,
  _ => throw ArgumentError.value(result, 'result'),
};
~~~

~~~dart
// test/scoring_test.dart
import 'package:test/test.dart';
import 'package:chess_clock/scoring.dart';

void main() {
  group('points', () {
    test('a win is worth 2', () {
      expect(points('win'), equals(2));
    });

    test('a draw is worth 1', () {
      expect(points('draw'), 1);           // equals() is optional for values
    });

    test('rejects unknown results', () {
      expect(() => points('abandoned'), throwsArgumentError);
    });
  });
}
~~~

~~~bash
dart test                         # run every *_test.dart file in test/
dart test test/scoring_test.dart  # run one file
dart test --name "draw"           # run tests whose name matches
~~~

### Useful pieces
- «expect(actual, matcher)»: matchers include «equals», «isTrue», «isNull», «contains», «hasLength(3)», «greaterThan(5)», «isA<Rook>()», «throwsA(isA<FormatException>())».
- «group» organises tests; «setUp» runs before **each** test in the group, «tearDown» after.
- To test code that throws, pass a **function** «() => ...» to expect, not the call itself.
- Async tests just use «async» and «await»: «test('loads', () async { expect(await load(), isNotEmpty); });».

~~~dart
import 'package:test/test.dart';

class Clock {
  int seconds;
  Clock(this.seconds);
  void spend(int s) => seconds -= s;
}

void main() {
  late Clock clock;
  setUp(() => clock = Clock(300));   // a fresh clock for every test

  test('spending time reduces the clock', () {
    clock.spend(20);
    expect(clock.seconds, 280);
  });

  test('each test starts fresh', () {
    expect(clock.seconds, 300);
  });
}
~~~
For **fakes** of databases or HTTP clients, the community uses «mockito» (with code generation) or «mocktail» (no code generation). Asserts are enabled while tests run.`,
        m: ['Writing «expect(points(\'x\'), throwsArgumentError)». The call throws before expect runs; pass a closure: «() => points(\'x\')».', 'Sharing one object between tests without setUp, so one test\'s changes leak into the next.', 'Naming test files without the _test.dart suffix; dart test will not find them.'],
        s: 'package:test provides test, group, setUp, tearDown and expect with matchers (equals, isA, contains, throwsA, throwsArgumentError …). Test files live in test/ and end in _test.dart; run them with dart test, optionally filtered with --name. Wrap throwing calls in a closure, use async tests for futures, and fake dependencies with mockito or mocktail.',
        p: { task: 'Write tests for your «formatClock» function: 0 seconds, 59 seconds, 60 seconds, 3599 seconds, and that a negative number throws an ArgumentError (change the function so it does).' },
        q: [
          { k: 'mc', q: 'Which command runs the tests in a Dart project?', o: ['dart test', 'dart run test', 'dart check', 'pub test'], a: 0, e: 'dart test finds and runs files ending in _test.dart.' },
          { k: 'mc', q: 'What does setUp do?', o: ['Runs before each test in its group', 'Runs once after all tests', 'Installs package:test', 'Skips a test'], a: 0, e: 'setUp gives each test a fresh starting state.' },
          {
            k: 'out',
            code: R`int points(String r) => r == 'win' ? 2 : r == 'draw' ? 1 : 0;

void main() {
  var results = ['win', 'loss', 'draw', 'win'];
  print(results.map(points).fold(0, (a, b) => a + b));
}`,
            o: ['5', '4', '6', '3'],
            a: 0,
            e: '2 + 0 + 1 + 2 = 5. Passing the function points directly to map works because it takes one String.'
          },
          { k: 'fill', q: 'Assert that the call throws a FormatException.', code: R`expect(() => parseMove('zz'), throwsA(___<FormatException>()));`, a: ['isA'], e: 'throwsA(isA<FormatException>()) matches a thrown FormatException.' },
          {
            k: 'bug',
            code: R`import 'package:test/test.dart';

void main() {
  test('bad input throws', () {
    expect(int.parse('abc'), throwsFormatException);
  });
}`,
            a: 5,
            e: 'int.parse throws before expect is called. Wrap the call in a closure so expect can call it and catch the exception.',
            fix: R`    expect(() => int.parse('abc'), throwsFormatException);`
          }
        ]
      },
      {
        t: 'Algorithms and Big O in Dart',
        b: R`
An **algorithm** is a step-by-step recipe. **Big O notation** describes how its running time grows as the input grows.

- **O(1)** constant: «list[i]», «map[key]», «set.contains(x)» (on average).
- **O(log n)**: binary search, halving the problem each step.
- **O(n)** linear: «list.contains(x)», one loop over the data.
- **O(n log n)**: good sorting, such as «List.sort».
- **O(n²)**: a loop inside a loop over the same data.

### Linear versus binary search
~~~dart
int binarySearch(List<int> sorted, int target) {
  var lo = 0, hi = sorted.length - 1;
  while (lo <= hi) {
    var mid = (lo + hi) ~/ 2;
    if (sorted[mid] == target) return mid;
    if (sorted[mid] < target) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return -1;
}

void main() {
  var ratings = [1100, 1350, 1600, 1820, 2050, 2400];
  print(binarySearch(ratings, 1820)); // 3
  print(binarySearch(ratings, 1500)); // -1
  print(ratings.indexOf(1820));       // 3, but checks items one by one: O(n)
}
~~~
Binary search needs a **sorted** list. On a million items it needs about 20 steps; a linear search may need a million.

### Choosing the right structure
~~~dart
void main() {
  var banned = ['cheater1', 'cheater2', 'cheater3'];
  var bannedSet = banned.toSet();     // build once: O(n)

  // Checking many players: O(1) each with a Set, O(n) each with a List.
  print(bannedSet.contains('cheater2'));  // true
  print(bannedSet.contains('ada'));       // false
}
~~~

### Recursion and memoisation
A **recursive** function calls itself on a smaller problem and stops at a **base case**:

~~~dart
final _memo = <int, int>{};

int fib(int n) {
  if (n < 2) return n;                       // base case
  return _memo[n] ??= fib(n - 1) + fib(n - 2); // store each answer once
}

void main() {
  print(fib(10));   // 55
  print(fib(50));   // 12586269025, instantly thanks to the memo
}
~~~
Without the memo, «fib(50)» would make billions of calls: O(2ⁿ). With it, O(n). «??=» assigns only when the value is null and returns the stored value. (On the web, ints above 2⁵³ lose precision, but 12586269025 is fine.)`,
        m: ['Calling list.contains inside a loop over another big list (O(n²)). Convert one to a Set first.', 'Using binary search on an unsorted list. It returns wrong answers silently.', 'Writing recursion without a base case, causing a stack overflow.'],
        s: 'Big O describes growth: O(1) index and hash lookups, O(log n) binary search, O(n) linear scans, O(n log n) sorting and O(n²) nested loops. Pick data structures for the operations you need (Set for membership, Map for lookup by key), sort before binary searching, give recursion a base case and memoise repeated work with a Map and ??=.',
        p: { task: 'Write «bool hasDuplicate(List<String> moves)» twice: once with two nested loops (O(n²)) and once with a Set (O(n)). Time both on a list of 20,000 items with a Stopwatch.' },
        q: [
          {
            k: 'out',
            code: R`int countSteps(int n) {
  var steps = 0;
  while (n > 1) {
    n = n ~/ 2;
    steps++;
  }
  return steps;
}

void main() {
  print(countSteps(64));
}`,
            o: ['6', '64', '32', '8'],
            a: 0,
            e: 'Halving 64 gives 32, 16, 8, 4, 2, 1: six steps. Halving is why binary search is O(log n).'
          },
          { k: 'mc', q: 'What is the average time to check membership in a Dart Set?', o: ['O(1)', 'O(n)', 'O(n²)', 'O(log n) always'], a: 0, e: 'The default Set is hash-based, giving constant time on average.' },
          { k: 'mc', q: 'What does binary search require?', o: ['A sorted list', 'A Map', 'An even number of items', 'Unique strings only'], a: 0, e: 'It compares with the middle item to discard half, which only works if the data is sorted.' },
          { k: 'fill', q: 'Store the computed value only if the key has no value yet.', code: R`memo[n] ___ compute(n);`, a: ['??='], e: '??= assigns when the current value is null.' },
          {
            k: 'bug',
            code: R`int factorial(int n) {
  return n * factorial(n - 1);
}

void main() {
  print(factorial(5));
}`,
            a: 2,
            e: 'There is no base case, so the recursion never stops and overflows the stack. Stop at n <= 1.',
            fix: R`  return n <= 1 ? 1 : n * factorial(n - 1);`
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`class Point {
  final int x, y;
  const Point(this.x, this.y);
  Point operator +(Point o) => Point(x + o.x, y + o.y);
  @override
  String toString() => '($x, $y)';
}

void main() {
  print(Point(1, 2) + Point(3, 4));
}`,
        o: ['(4, 6)', '(1, 2)(3, 4)', 'Instance of \'Point\'', '(3, 8)'],
        a: 0,
        e: 'The overloaded + adds the coordinates, and toString formats the result.'
      },
      {
        k: 'out',
        code: R`class Piece {
  String get name => 'piece';
  String show() => 'I am a $name';
}

class Bishop extends Piece {
  @override
  String get name => 'bishop';
}

void main() {
  print(Bishop().show());
}`,
        o: ['I am a bishop', 'I am a piece', 'I am a name', 'Error'],
        a: 0,
        e: 'show is inherited, but name is looked up on the actual object, which is a Bishop.'
      },
      {
        k: 'out',
        code: R`void main() {
  var cache = <String, int>{};
  print(cache['a'] ??= 1);
  print(cache['a'] ??= 2);
}`,
        o: ['1\n1', '1\n2', 'null\n1', '2\n2'],
        a: 0,
        e: 'The first ??= stores 1; the second sees a non-null value and keeps it.'
      },
      { k: 'mc', q: 'Which constructor kind can return an existing cached instance?', o: ['A factory constructor', 'A const constructor', 'A generative constructor', 'A redirecting constructor'], a: 0, e: 'Only factory constructors may return something other than a brand-new instance.' },
      { k: 'mc', q: 'What does Dart 3 require of a class used after «with»?', o: ['It must be declared mixin or mixin class', 'It must be abstract', 'It must be sealed', 'Nothing special'], a: 0, e: 'Since Dart 3.0 plain classes cannot be mixed in.' },
      { k: 'mc', q: 'Which file lists a package\'s dependencies?', o: ['pubspec.yaml', 'package.json', 'build.gradle', 'analysis_options.yaml'], a: 0, e: 'pubspec.yaml describes the package and its dependencies.' },
      { k: 'mc', q: 'What is the time complexity of a loop inside a loop, both over the same list of n items?', o: ['O(n²)', 'O(n)', 'O(log n)', 'O(1)'], a: 0, e: 'n iterations of an n-step loop gives n × n.' },
      { k: 'fill', q: 'Declare a subclass.', code: R`class Knight ___ Piece {}`, a: ['extends'], e: 'extends creates a subclass.' },
      { k: 'fill', q: 'Make the field visible only inside this library.', code: R`class Clock {
  int ___seconds = 0;
}`, a: ['_'], e: 'A leading underscore makes a name library-private.' },
      { k: 'fill', q: 'Group related tests.', code: R`___('Clock', () {
  test('starts at 5 minutes', () {});
});`, a: ['group'], e: 'group collects tests under a shared description.' },
      {
        k: 'bug',
        code: R`class Rect {
  final int w, h;
  Rect(this.w, this.h);
  int get area() => w * h;
}`,
        a: 4,
        e: 'A getter has no parameter list, not even empty brackets.',
        fix: R`  int get area => w * h;`
      },
      {
        k: 'bug',
        code: R`abstract class Scorer {
  int score(String r);
}

class Simple implements Scorer {
  int points(String r) => 1;
}`,
        a: 6,
        e: 'Simple implements Scorer but does not provide score, so it is a compile error. Rename the method to score.',
        fix: R`  int score(String r) => 1;`
      },
      {
        k: 'bug',
        code: R`int binarySearch(List<int> xs, int t) {
  var lo = 0, hi = xs.length - 1;
  while (lo <= hi) {
    var mid = (lo + hi) / 2;
    if (xs[mid] == t) return mid;
    if (xs[mid] < t) { lo = mid + 1; } else { hi = mid - 1; }
  }
  return -1;
}`,
        a: 4,
        e: '/ produces a double, which cannot be used as a list index. Use integer division ~/.',
        fix: R`    var mid = (lo + hi) ~/ 2;`
      }
    ]
  });
})();
