/* Dart — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('dart', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Iterables and collection methods',
        b: R`
Lists and sets are **Iterables**: things you can loop over. Every Iterable has methods that replace many hand-written loops.

~~~dart
void main() {
  var ratings = [1200, 1850, 2400, 1600];

  var strong = ratings.where((r) => r >= 1800);      // keep some
  var bonus = ratings.map((r) => r + 100);           // transform each
  var total = ratings.fold(0, (sum, r) => sum + r);  // combine into one value

  print(strong.toList());               // [1850, 2400]
  print(bonus.toList());                // [1300, 1950, 2500, 1700]
  print(total);                         // 7050
  print(ratings.any((r) => r > 2000));  // true
  print(ratings.every((r) => r > 1000)); // true
  print(ratings.join(' / '));           // 1200 / 1850 / 2400 / 1600
}
~~~

- «where» keeps items that pass a test.
- «map» turns each item into something else.
- «fold» walks through the items carrying a running result, starting from the value you give.
- «any» and «every» answer yes/no questions.
- «join» glues items into a String.

### Lazy iterables
«map» and «where» are **lazy**: they do not do the work until somebody reads the result. They return an «Iterable», not a «List». Printing an Iterable shows round brackets:

~~~dart
void main() {
  var nums = [1, 2, 3];
  var doubled = nums.map((n) => n * 2);
  print(doubled);           // (2, 4, 6)   an Iterable
  print(doubled.toList());  // [2, 4, 6]   a List
  print(nums.first);        // 1
  print(nums.reversed.toList()); // [3, 2, 1]
}
~~~
Call «.toList()» when you need a list (for indexing, «add» or storing in a «List» variable). Because the work happens every time you loop, a lazy iterable with side effects in its function can run them more than once.

### Sorting
«sort» changes the list in place. Give it a **comparator**: a function returning a negative number, zero or a positive number.

~~~dart
void main() {
  var names = ['Magnus', 'Ding', 'Fabiano'];
  names.sort();                                  // alphabetical
  print(names);                                  // [Ding, Fabiano, Magnus]
  names.sort((a, b) => a.length.compareTo(b.length));
  print(names);                                  // [Ding, Magnus, Fabiano]
}
~~~`,
        m: ['Storing «list.map(...)» in a «List» variable. map returns an Iterable; add «.toList()».', 'Expecting «firstWhere» to return null when nothing matches. It throws a StateError unless you pass «orElse».', 'Using «reduce» on an empty list, which throws. «fold» with a starting value is safe.'],
        s: 'Iterables (lists, sets, map keys and values) offer where, map, fold, reduce, any, every, join and more. map and where are lazy and return an Iterable that prints with round brackets; call toList() to get a List. sort changes a list in place and takes an optional comparator.',
        p: { task: 'Given a list of game results as strings ("1-0", "0-1", "1/2-1/2"), use where and length to count White wins, and any to check whether there was a draw.' },
        q: [
          {
            k: 'out',
            code: R`void main() {
  var xs = [1, 2, 3, 4, 5];
  var result = xs.where((n) => n.isOdd).map((n) => n * 10).toList();
  print(result);
}`,
            o: ['[10, 30, 50]', '(10, 30, 50)', '[20, 40]', '[1, 3, 5]'],
            a: 0,
            e: 'where keeps 1, 3, 5; map multiplies each by 10; toList makes a List, which prints with square brackets.'
          },
          { k: 'mc', q: 'What does «[1, 2].map((n) => n + 1)» return?', o: ['A lazy Iterable', 'A List', 'A Set', 'An int'], a: 0, e: 'map returns an Iterable; call toList() for a List.' },
          { k: 'mc', q: 'Which method combines all items into one value, starting from a value you choose?', o: ['fold', 'where', 'any', 'expand'], a: 0, e: 'fold(initial, combine) carries a running result.' },
          { k: 'fill', q: 'Turn the lazy result into a List.', code: R`List<int> doubled = nums.map((n) => n * 2).___();`, a: ['toList'], e: 'toList() collects an Iterable into a new List.' },
          {
            k: 'bug',
            code: R`void main() {
  var nums = [3, 8, 2];
  List<int> big = nums.where((n) => n > 2);
  print(big);
}`,
            a: 3,
            e: 'where returns an Iterable<int>, which cannot be assigned to List<int>. Add .toList().',
            fix: R`  List<int> big = nums.where((n) => n > 2).toList();`
          }
        ]
      },
      {
        t: 'Collection literals: spread, if and for',
        b: R`
Dart lets you build lists, sets and maps with logic **inside the brackets**. Flutter code uses this all the time to build lists of widgets.

### Spread: ...
«...» pours the items of one collection into another. «...?» does the same but skips a null collection.

~~~dart
void main() {
  var kingside = ['f', 'g', 'h'];
  var queenside = ['a', 'b', 'c'];
  List<String>? extra;

  var files = [...queenside, 'd', 'e', ...kingside, ...?extra];
  print(files);   // [a, b, c, d, e, f, g, h]
}
~~~

### Collection if
~~~dart
void main() {
  var isPremium = false;
  var menu = [
    'Play',
    'Puzzles',
    if (isPremium) 'Lessons' else 'Upgrade',
  ];
  print(menu);   // [Play, Puzzles, Upgrade]
}
~~~

### Collection for
~~~dart
void main() {
  var files = ['a', 'b', 'c'];
  var squares = [for (final f in files) '${"${"}f}1'];
  print(squares);              // [a1, b1, c1]

  var values = {'Pawn': 1, 'Knight': 3, 'Queen': 9};
  var big = {
    for (final e in values.entries)
      if (e.value > 2) e.key: e.value,
  };
  print(big);                  // {Knight: 3, Queen: 9}
}
~~~
Notice the **trailing comma** after the last element: Dart allows it, and «dart format» uses it to lay out long lists one item per line.

Note «'${"${"}f}1'»: braces are needed here, because «'$f1'» would look for a variable called «f1».`,
        m: ['Using «...extra» when extra may be null. Use the null-aware spread «...?extra».', 'Writing «\'$f1\'» when you mean «f» followed by «1». Use «\'${f}1\'».', 'Building a list with a loop and add() when a collection for would be shorter and clearer.'],
        s: 'Inside list, set and map literals you can use ... to spread another collection (...? when it may be null), collection if (with optional else) to include items conditionally, and collection for to generate items. Trailing commas are allowed and help the formatter.',
        p: { task: 'Build the 8 squares of rank 1 ("a1" … "h1") with a collection for, then build a list that contains them plus "castled" only when a bool castled is true.' },
        q: [
          {
            k: 'out',
            code: R`void main() {
  var showBishop = false;
  var pieces = ['K', if (showBishop) 'B', ...['N', 'R']];
  print(pieces);
}`,
            o: ['[K, N, R]', '[K, B, N, R]', '[K, [N, R]]', '[K, null, N, R]'],
            a: 0,
            e: 'The if is false so B is left out, and the spread adds N and R as separate items.'
          },
          { k: 'mc', q: 'What does «...?list» do when list is null?', o: ['Adds nothing', 'Throws an error', 'Adds a null item', 'Adds an empty list as one item'], a: 0, e: 'The null-aware spread skips a null collection.' },
          { k: 'mc', q: 'Why write «\'${f}1\'» instead of «\'$f1\'»?', o: ['$f1 would refer to a variable named f1', 'Braces make the text bold', '$ is not allowed before letters', 'There is no difference'], a: 0, e: 'Without braces Dart reads the longest identifier, f1.' },
          { k: 'fill', q: 'Spread the list a into the new list.', code: R`var all = [___a, 4, 5];`, a: ['...'], e: '... inserts every item of a.' },
          {
            k: 'bug',
            code: R`void main() {
  List<int>? bonus;
  var scores = [10, 20, ...bonus];
  print(scores);
}`,
            a: 3,
            e: 'bonus is nullable, so a plain spread is a compile error. Use the null-aware spread.',
            fix: R`  var scores = [10, 20, ...?bonus];`
          }
        ]
      },
      {
        t: 'Records and patterns',
        b: R`
**Records** (Dart 3.0) bundle a few values together without writing a class. They are perfect for returning more than one value from a function.

~~~dart
(int, int) minMax(List<int> xs) {
  var lo = xs[0], hi = xs[0];
  for (final x in xs) {
    if (x < lo) lo = x;
    if (x > hi) hi = x;
  }
  return (lo, hi);
}

void main() {
  var result = minMax([5, 2, 9]);
  print(result);        // (2, 9)
  print(result.$1);     // 2   positional fields are $1, $2, ...
  var (low, high) = minMax([7, 3]);   // destructuring
  print('$low-$high');  // 3-7
}
~~~

Records can also have **named fields**:

~~~dart
void main() {
  var player = (name: 'Judit', rating: 2735);
  print(player.name);           // Judit
  var (:name, :rating) = player; // pull out fields with the same names
  print('$name $rating');       // Judit 2735
  print((1, 2) == (1, 2));      // true: records compare by value
}
~~~

The type of «player» is «({String name, int rating})».

### Patterns
A **pattern** describes the shape of a value. Patterns appear in variable declarations (as above), in «switch», and in «if-case».

~~~dart
void main() {
  Object data = {'move': 'e4', 'clock': 300};

  if (data case {'move': String move, 'clock': int secs}) {
    print('$move with ${"${"}secs ~/ 60} min left'); // e4 with 5 min left
  }

  var moves = ['e4', 'e5', 'Nf3', 'Nc6'];
  switch (moves) {
    case [var first, _, ...]:
      print('Opened with $first');               // Opened with e4
  }

  var (a, b) = (1, 2);
  (a, b) = (b, a);                               // swap with a pattern
  print('$a $b');                                // 2 1
}
~~~

- «{'move': String move}» is a **map pattern**: it checks the key exists, that the value is a String, and binds it to «move».
- «[var first, _, ...]» is a **list pattern**: «_» ignores an item and «...» matches the rest.
- A «when» clause adds an extra condition: «case int n when n > 0:».`,
        m: ['Writing «result.1» or «result[0]» for a positional field. Positional record fields are «$1», «$2», ….', 'Using a record where a real class is needed. Records are great for a few values passed around briefly; a type with behaviour or a long life deserves a class.', 'Forgetting that a map pattern also checks the value types, so «{\'clock\': int secs}» does not match when clock is a String.'],
        s: 'Records (Dart 3) group values: (2, 9) with fields $1 and $2, or (name: \'Judit\', rating: 2735) with named fields. They compare by value and let functions return several values. Patterns destructure values in declarations, switch cases and if-case: map patterns, list patterns with _ and ..., and when guards.',
        p: { task: 'Write «(int wins, int losses) tally(List<String> results)» that counts "W" and "L". Destructure the result in main and print it.' },
        q: [
          {
            k: 'out',
            code: R`void main() {
  var (a, b) = (3, 4);
  (a, b) = (b, a);
  print('$a $b');
}`,
            o: ['4 3', '3 4', '4 4', '(4, 3)'],
            a: 0,
            e: 'The pattern assignment swaps the two values.'
          },
          { k: 'mc', q: 'How do you read the second positional field of a record r?', o: ['r.$2', 'r[1]', 'r.second', 'r.2'], a: 0, e: 'Positional fields are named $1, $2, … and start at 1.' },
          { k: 'mc', q: 'What is «(1, \'a\') == (1, \'a\')»?', o: ['true', 'false', 'A compile error', 'null'], a: 0, e: 'Records have value equality.' },
          { k: 'fill', q: 'Destructure the named fields into variables with the same names.', code: R`var p = (name: 'Ada', rating: 1500);
var (:name, ___rating) = p;`, a: [':'], e: ':rating is short for rating: rating, binding the field to a variable of the same name.' },
          {
            k: 'bug',
            code: R`(String, int) best() => ('Magnus', 2830);

void main() {
  var r = best();
  print(r.$0);
}`,
            a: 5,
            e: 'Positional fields start at $1, so the first one is r.$1. There is no $0.',
            fix: R`  print(r.$1);`
          }
        ]
      },
      {
        t: 'Enums',
        b: R`
An **enum** (enumerated type) is a fixed set of named values. Use one when a variable can only be one of a few known things.

~~~dart
enum Colour { white, black }

void main() {
  var side = Colour.white;
  print(side);              // Colour.white
  print(side.name);         // white
  print(side.index);        // 0
  print(Colour.values);     // [Colour.white, Colour.black]
  print(Colour.values.byName('black')); // Colour.black
}
~~~

### Exhaustive switches
A switch over an enum must handle every value, so if you add a new value later, the compiler shows you every switch that needs updating:

~~~dart
enum Result { win, draw, loss }

double points(Result r) => switch (r) {
  Result.win => 1.0,
  Result.draw => 0.5,
  Result.loss => 0.0,
};

void main() {
  print(points(Result.draw));  // 0.5
}
~~~
No «_» is needed: the three arms already cover every value.

### Enhanced enums (Dart 2.17+)
Enums can have fields, a «const» constructor and methods:

~~~dart
enum Piece {
  pawn(1),
  knight(3),
  bishop(3),
  rook(5),
  queen(9);

  const Piece(this.value);
  final int value;

  bool get isMinor => this == knight || this == bishop;
}

void main() {
  print(Piece.rook.value);          // 5
  print(Piece.bishop.isMinor);      // true
  var army = Piece.values.fold(0, (sum, p) => sum + p.value);
  print(army);                      // 21
}
~~~
Note the **semicolon** after the last value when the enum has members.`,
        m: ['Using strings like «\'white\'» for fixed choices. A typo compiles fine; with an enum the compiler catches it.', 'Adding «_» to a switch over an enum. It hides the warning you want when a new value is added.', 'Forgetting the semicolon after the last value in an enhanced enum.'],
        s: 'enum declares a fixed set of values. Each has a name and an index, and Enum.values lists them all. Switches over enums are checked for exhaustiveness. Enhanced enums (Dart 2.17+) add final fields, a const constructor, getters and methods.',
        p: { task: 'Make an enum «TimeControl» with bullet(1), blitz(5) and rapid(15) minutes. Print each one\'s name and minutes in a for-in loop over TimeControl.values.' },
        q: [
          {
            k: 'out',
            code: R`enum Side { white, black }

void main() {
  print(Side.black.name);
  print(Side.black.index);
}`,
            o: ['black\n1', 'Side.black\n1', 'black\n2', 'black\n0'],
            a: 0,
            e: 'name is the identifier as text; index counts from 0, so black is 1.'
          },
          { k: 'mc', q: 'What does «print(Colour.white)» show for «enum Colour { white, black }»?', o: ['Colour.white', 'white', '0', 'Instance of Colour'], a: 0, e: 'An enum value\'s toString is EnumName.valueName.' },
          { k: 'mc', q: 'Why is a switch over an enum safer without a «_» arm?', o: ['The compiler reports every switch that misses a newly added value', 'It runs faster', 'It allows null values', 'Enums cannot use _'], a: 0, e: 'Exhaustiveness checking only helps if you do not hide missing cases with a wildcard.' },
          { k: 'fill', q: 'Get the list of all enum values.', code: R`for (final p in Piece.___) {
  print(p.name);
}`, a: ['values'], e: 'Every enum has a static values list.' },
          {
            k: 'bug',
            code: R`enum Piece {
  pawn(1),
  rook(5),
  const Piece(this.value);
  final int value;
}`,
            a: 3,
            e: 'The list of values must end with a semicolon before the constructor and fields.',
            fix: R`  rook(5);`
          }
        ]
      },
      {
        t: 'Exceptions: throw, try, on and catch',
        b: R`
When something goes wrong at run time, Dart **throws** an object. If nobody **catches** it, the program stops and prints the error and a stack trace.

~~~dart
void main() {
  try {
    var n = int.parse('e4');   // throws a FormatException
    print(n);                  // skipped
  } on FormatException catch (e) {
    print('Not a number: ${"${"}e.source}');  // Not a number: e4
  } finally {
    print('Done');             // always runs
  }
}
~~~

- «try» wraps code that might fail.
- «on Type» catches only that type of exception.
- «catch (e)» gives you the exception object; «catch (e, s)» also gives the **stack trace**.
- «finally» runs whether or not something was thrown: good for cleaning up.

### Throwing your own
~~~dart
class IllegalMove implements Exception {
  final String reason;
  IllegalMove(this.reason);
  @override
  String toString() => 'IllegalMove: $reason';
}

void move(String square) {
  if (square.length != 2) throw IllegalMove('bad square "$square"');
  print('Moved to $square');
}

void main() {
  try {
    move('e4');      // Moved to e4
    move('z99');
  } on IllegalMove catch (e) {
    print(e);        // IllegalMove: bad square "z99"
  }
}
~~~

### Exception versus Error
- An **Exception** is a problem you expect and can handle: bad input, a missing file, a network failure.
- An **Error** is a **bug** in the program: «RangeError» (bad index), «StateError», «ArgumentError», a failed null check. Do not catch Errors to hide them; fix the code.

Inside a catch block, «rethrow» passes the same exception on to the caller after you have, for example, logged it.`,
        m: ['Catching everything with a bare «catch (e)» and ignoring it. You hide real bugs; catch the specific type with «on».', 'Catching Errors such as RangeError instead of fixing the code that caused them.', 'Writing «throw e» inside a catch block, which loses the original stack trace. Use «rethrow».'],
        s: 'Use try with on Type catch (e) to handle specific exceptions, catch (e, s) to get the stack trace, and finally for clean-up that always runs. Throw your own classes that implement Exception for expected problems. Errors (RangeError, StateError, …) signal bugs to fix, not to catch. rethrow passes an exception on with its original stack trace.',
        p: { task: 'Write «int readRating(String text)» that throws a FormatException with a helpful message when the number is below 0 or above 3500. Call it in a try block with three test values.' },
        q: [
          {
            k: 'out',
            code: R`void main() {
  try {
    print('start');
    throw FormatException('bad');
  } on FormatException catch (e) {
    print(e.message);
  } finally {
    print('end');
  }
}`,
            o: ['start\nbad\nend', 'start\nend', 'bad\nend', 'start\nFormatException: bad\nend'],
            a: 0,
            e: 'start prints, the throw jumps to the matching on block which prints the message, and finally always runs.'
          },
          { k: 'mc', q: 'Which keyword catches only one type of exception?', o: ['on', 'when', 'only', 'if'], a: 0, e: 'on FormatException catch (e) handles only FormatExceptions.' },
          { k: 'mc', q: 'What does a RangeError usually tell you?', o: ['There is a bug, such as an index outside a list', 'The network is down', 'A file is missing', 'The user typed letters instead of digits'], a: 0, e: 'Errors signal programming mistakes; Exceptions signal expected runtime problems.' },
          { k: 'fill', q: 'Pass the caught exception on to the caller, keeping its stack trace.', code: R`try {
  load();
} catch (e) {
  log(e);
  ___;
}`, a: ['rethrow'], e: 'rethrow re-throws the current exception with its original stack trace.' },
          {
            k: 'bug',
            code: R`void main() {
  try {
    var n = int.parse('x');
    print(n);
  } on RangeError catch (e) {
    print('Please type a number');
  }
}`,
            a: 5,
            e: 'int.parse throws a FormatException, not a RangeError, so this handler never runs and the program crashes.',
            fix: R`  } on FormatException catch (e) {`
          }
        ]
      },
      {
        t: 'Files and JSON',
        b: R`
### Reading and writing files
The «File» class from «dart:io» reads and writes files on the computer (not in a browser or DartPad).

~~~dart
import 'dart:io';

void main() {
  var file = File('games.txt');
  file.writeAsStringSync('e4 e5\nd4 d5\n');      // create or replace
  file.writeAsStringSync('c4 e5\n', mode: FileMode.append);

  var lines = file.readAsLinesSync();
  print(lines.length);                           // 3
  print(lines.first);                            // e4 e5
  print(file.existsSync());                      // true
}
~~~
Methods ending in «Sync» block until they finish, which is fine for small scripts. Apps and servers use the **async** versions («readAsString», «writeAsString») with «await», which you will meet at Queen rank:

~~~dart
import 'dart:io';

Future<void> main() async {
  var text = await File('games.txt').readAsString();
  print(text.split('\n').first);   // e4 e5
}
~~~

### JSON
**JSON** is the most common text format for data. The «dart:convert» library turns Dart maps and lists into JSON and back.

~~~dart
import 'dart:convert';

void main() {
  var game = {'white': 'Ada', 'black': 'Alan', 'moves': ['e4', 'c5']};
  var text = jsonEncode(game);
  print(text);   // {"white":"Ada","black":"Alan","moves":["e4","c5"]}

  var back = jsonDecode('{"rating": 1820, "titled": false}');
  if (back case {'rating': int rating, 'titled': bool titled}) {
    print('$rating $titled');   // 1820 false
  }
}
~~~

«jsonDecode» returns «dynamic», because it cannot know the shape in advance. Check the shape with a pattern (as above) or with «as Map<String, dynamic>» before using it. Bigger apps generate this code with packages such as «json_serializable» instead of writing it by hand.`,
        m: ['Using dart:io File in DartPad or a Flutter web app. Browsers have no file system access through dart:io.', 'Trusting the shape of decoded JSON. Use a pattern or a type check; a wrong guess throws a TypeError.', 'Using writeAsStringSync when you meant to add to a file. Pass «mode: FileMode.append».'],
        s: 'File from dart:io reads and writes files: writeAsStringSync, readAsLinesSync, existsSync, and async versions such as readAsString for apps. dart:convert gives jsonEncode and jsonDecode; decoded JSON is dynamic, so check its shape with patterns or casts before use.',
        p: { task: 'Save a list of three games (maps with white, black and result) as JSON to «games.json», read it back, and print the white player of each game.' },
        q: [
          {
            k: 'out',
            code: R`import 'dart:convert';

void main() {
  print(jsonEncode({'a': 1, 'b': [true, null]}));
}`,
            o: ['{"a":1,"b":[true,null]}', "{a: 1, b: [true, null]}", '{"a": 1, "b": [true, null]}', "{'a':1,'b':[true,null]}"],
            a: 0,
            e: 'jsonEncode produces compact JSON: double quotes, no spaces.'
          },
          { k: 'mc', q: 'Which library provides jsonEncode and jsonDecode?', o: ['dart:convert', 'dart:io', 'dart:json', 'dart:core'], a: 0, e: 'dart:convert holds JSON, UTF-8 and other codecs.' },
          { k: 'mc', q: 'What is the static type of the result of jsonDecode?', o: ['dynamic', 'Map<String, String>', 'String', 'List<Object>'], a: 0, e: 'jsonDecode returns dynamic because the JSON could be any shape.' },
          { k: 'fill', q: 'Read all lines of the file into a List<String>.', code: R`var lines = File('log.txt').___();`, a: ['readAsLinesSync'], e: 'readAsLinesSync returns the lines as a list.' },
          {
            k: 'bug',
            code: R`import 'dart:convert';

void main() {
  var text = jsonEncode({'moves': 40});
  var data = jsonEncode(text);
  print(data['moves']);
}`,
            a: 5,
            e: 'To turn JSON text back into a map you need jsonDecode, not jsonEncode.',
            fix: R`  var data = jsonDecode(text);`
          }
        ]
      },
      {
        t: 'Libraries, imports and the standard library',
        b: R`
In Dart every «.dart» file is a **library**. You use code from another library with «import».

### Core libraries
- «dart:core»: numbers, strings, lists, maps, «print». Imported automatically.
- «dart:math»: «max», «min», «sqrt», «pi», «Random».
- «dart:convert»: JSON and UTF-8.
- «dart:io»: files, stdin, processes, HTTP servers (not on the web).
- «dart:async»: «Future», «Stream», «Timer».
- «dart:collection»: extra collections such as «Queue» and «SplayTreeMap».

~~~dart
import 'dart:math';
import 'dart:collection';

void main() {
  print(max(1200, 1850));          // 1850
  var queue = Queue<String>();
  queue.addAll(['Ada', 'Alan']);
  queue.addFirst('Judit');
  print(queue.removeFirst());      // Judit
}
~~~

### Prefixes, show and hide
~~~dart
import 'dart:math' as math;       // use as math.max, math.pi
import 'dart:convert' show jsonEncode; // import only this name

void main() {
  print(math.min(3, 8));          // 3
  print(jsonEncode([1, 2]));      // [1,2]
}
~~~
Prefixes avoid name clashes when two libraries export the same name. «hide» does the opposite of «show».

### Your own files and packages
~~~dart
// lib/src/board.dart
const boardSize = 8;
int _secret = 42;   // _ makes it private to this library (file)

// bin/main.dart
import 'package:chess_clock/src/board.dart';  // package import
// or, from a file in lib/: import 'src/board.dart';   (relative import)
~~~
A name starting with an **underscore** is **library-private**: other files cannot see it. Dart has no «public» or «private» keywords.

Third-party packages come from **pub.dev**. «dart pub add http» adds the «http» package to «pubspec.yaml» and downloads it; then «import 'package:http/http.dart' as http;». You will see packages properly at Rook rank.`,
        m: ['Importing «dart:io» in code meant for the web. It is not available in browsers.', 'Expecting «_name» to be private to a class. Privacy in Dart is per library (file), not per class.', 'Importing two libraries that export the same name without a prefix or show/hide, causing an ambiguous import error.'],
        s: 'Every .dart file is a library. dart:core is imported automatically; dart:math, dart:convert, dart:io, dart:async and dart:collection are imported by name. Use as for a prefix and show or hide to limit names. Names beginning with _ are private to their library. Third-party packages come from pub.dev via dart pub add and are imported with package: URIs.',
        p: { task: 'Use «Random(42)» from dart:math (a seeded generator) to pick a random opening from a list of five, and import dart:math with the prefix «math».' },
        q: [
          {
            k: 'out',
            code: R`import 'dart:math' as math;

void main() {
  print(math.max(4, 9));
  print(math.min(4, 9));
}`,
            o: ['9\n4', '4\n9', '9\n9', '13\n4'],
            a: 0,
            e: 'max gives the larger value and min the smaller.'
          },
          { k: 'mc', q: 'Which library is imported automatically into every Dart file?', o: ['dart:core', 'dart:io', 'dart:math', 'dart:async'], a: 0, e: 'dart:core is always available.' },
          { k: 'mc', q: 'What makes a top-level name private in Dart?', o: ['Starting it with an underscore', 'The private keyword', 'Putting it in a class', 'Writing it in capitals'], a: 0, e: 'A leading _ makes a name private to its library.' },
          { k: 'fill', q: 'Import only jsonDecode from dart:convert.', code: R`import 'dart:convert' ___ jsonDecode;`, a: ['show'], e: 'show limits an import to the listed names.' },
          {
            k: 'bug',
            code: R`import 'dart:math' as math;

void main() {
  print(sqrt(16));
}`,
            a: 4,
            e: 'With a prefix, names from the library must be written with it: math.sqrt.',
            fix: R`  print(math.sqrt(16));`
          }
        ]
      },
      {
        t: 'Debugging basics',
        b: R`
**Debugging** is finding out why a program does something different from what you expected. Think like a detective: gather clues, form a guess, test it.

### 1. Read the message
The exception type and the **stack trace** tell you what happened and where. The top line of the trace that points into **your** code is usually the place to look.

### 2. Print what you think is true
~~~dart
int sumTo(int n) {
  var total = 0;
  for (var i = 1; i < n; i++) {
    total += i;
    print('i=$i total=$total');   // temporary debugging output
  }
  return total;
}

void main() {
  print(sumTo(3));   // expected 6, prints 3: the loop stops before n
}
~~~
The printed lines «i=1 total=1» and «i=2 total=3» show that «i» never reaches 3. The fix is «i <= n». Remove the debugging prints afterwards (the «avoid_print» lint can remind you).

### 3. Assert what must be true
«assert» checks a condition during development and throws an «AssertionError» if it is false:

~~~dart
double average(List<int> xs) {
  assert(xs.isNotEmpty, 'average() needs at least one value');
  return xs.reduce((a, b) => a + b) / xs.length;
}

void main() {
  print(average([2, 4]));  // 3.0
}
~~~
Asserts are **on** in «dart test» and in Flutter debug builds, but **off** for «dart run» unless you pass «--enable-asserts», and always off in release builds. Never put code with side effects inside an assert.

### 4. Use the debugger
In VS Code (Dart extension) or Android Studio:
- Click beside a line number to set a **breakpoint**; run with **Run and Debug** (F5 in VS Code).
- The program pauses there. Inspect **variables**, then **step over** (next line), **step into** (enter a function) or **step out**.
- Add **watch** expressions and use the **debug console** to evaluate code while paused.

### 5. Let the analyser help
«dart analyze» finds many bugs before you run anything: unused variables, dead code, missing returns, wrong types.`,
        m: ['Changing code at random until it works. Form a guess and test it with a print or a breakpoint.', 'Leaving debugging prints in finished code. Remove them or use a logger.', 'Putting important work inside assert(...). It does not run in release builds or with plain dart run.'],
        s: 'Debug by reading the exception and stack trace, printing values you believe are true, asserting invariants (asserts run in dart test and Flutter debug builds, or with dart run --enable-asserts), stepping through code with breakpoints in VS Code or Android Studio, and running dart analyze to catch problems early.',
        p: { task: 'The function below should count the vowels in a word but returns the wrong answer. Find the bug with prints or a breakpoint, then fix it.', code: R`int vowels(String word) {
  var count = 0;
  for (var i = 1; i < word.length; i++) {
    if ('aeiou'.contains(word[i])) count++;
  }
  return count;
}

void main() {
  print(vowels('opening')); // should be 3
}` },
        q: [
          {
            k: 'out',
            code: R`int sumTo(int n) {
  var total = 0;
  for (var i = 1; i < n; i++) {
    total += i;
  }
  return total;
}

void main() {
  print(sumTo(4));
}`,
            o: ['6', '10', '4', '3'],
            a: 0,
            e: 'The loop adds 1, 2 and 3 (it stops before 4), giving 6. That off-by-one is the bug this lesson finds.'
          },
          { k: 'mc', q: 'When are assert statements checked when you run «dart run bin/main.dart» with no flags?', o: ['Never; asserts are off unless you pass --enable-asserts', 'Always', 'Only on Fridays', 'Only for ints'], a: 0, e: 'dart run disables asserts by default; dart test and Flutter debug builds enable them.' },
          { k: 'mc', q: 'In a debugger, what does "step into" do?', o: ['Enters the function called on the current line', 'Skips to the end of the program', 'Removes a breakpoint', 'Restarts the program'], a: 0, e: 'Step into follows the call; step over runs it without stopping inside.' },
          { k: 'fill', q: 'Check during development that the list is not empty.', code: R`___(moves.isNotEmpty, 'need moves');`, a: ['assert'], e: 'assert(condition, message) throws an AssertionError in debug mode when false.' },
          {
            k: 'bug',
            code: R`int lastIndex(List<String> xs) {
  return xs.length;
}

void main() {
  var moves = ['e4', 'e5'];
  print(moves[lastIndex(moves)]);
}`,
            a: 2,
            e: 'The last valid index is length - 1. Returning length makes moves[2] throw a RangeError.',
            fix: R`  return xs.length - 1;`
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`void main() {
  var nums = [2, 4, 6];
  print(nums.map((n) => n ~/ 2));
}`,
        o: ['(1, 2, 3)', '[1, 2, 3]', '{1, 2, 3}', '(1.0, 2.0, 3.0)'],
        a: 0,
        e: 'map returns a lazy Iterable, which prints with round brackets. ~/ keeps the results as ints.'
      },
      {
        k: 'out',
        code: R`void main() {
  var total = [3, 5, 7].fold(0, (sum, n) => sum + n);
  print(total);
}`,
        o: ['15', '0', '357', '105'],
        a: 0,
        e: 'fold starts at 0 and adds each number: 3 + 5 + 7 = 15.'
      },
      {
        k: 'out',
        code: R`void main() {
  var files = ['a', 'b'];
  var squares = [for (final f in files) '${"${"}f}8'];
  print(squares);
}`,
        o: ['[a8, b8]', '[f8, f8]', '(a8, b8)', '[a, b, 8]'],
        a: 0,
        e: 'The collection for creates one string per file, each with 8 appended.'
      },
      {
        k: 'out',
        code: R`enum Piece { pawn, knight, bishop }

void main() {
  print(Piece.values.length);
  print(Piece.bishop);
}`,
        o: ['3\nPiece.bishop', '2\nPiece.bishop', '3\nbishop', '3\n2'],
        a: 0,
        e: 'There are three values; printing a value shows EnumName.value.'
      },
      {
        k: 'out',
        code: R`void main() {
  var player = (name: 'Ada', rating: 1500);
  print(player.rating + 100);
}`,
        o: ['1600', '1500100', 'Ada', 'Error'],
        a: 0,
        e: 'player.rating is the named field 1500, an int, so adding 100 gives 1600.'
      },
      { k: 'mc', q: 'What does «firstWhere» do when no element matches and no orElse is given?', o: ['Throws a StateError', 'Returns null', 'Returns the first element', 'Returns an empty list'], a: 0, e: 'Without orElse, firstWhere throws "Bad state: No element".' },
      { k: 'mc', q: 'Which statement about «finally» is true?', o: ['It runs whether or not an exception was thrown', 'It runs only when there was an exception', 'It runs only when there was no exception', 'It replaces catch'], a: 0, e: 'finally is for clean-up that must always happen.' },
      { k: 'mc', q: 'Which Dart version introduced records and patterns?', o: ['Dart 3.0', 'Dart 2.0', 'Dart 2.12', 'Dart 1.0'], a: 0, e: 'Records and patterns arrived in Dart 3.0.' },
      { k: 'mc', q: 'How do you add the http package from pub.dev to a project?', o: ['dart pub add http', 'dart install http', 'import http', 'pub.dev add http'], a: 0, e: 'dart pub add updates pubspec.yaml and fetches the package.' },
      { k: 'fill', q: 'Turn a Dart map into JSON text.', code: R`var text = ___({'move': 'e4'});`, a: ['jsonEncode'], e: 'jsonEncode converts maps, lists, strings, numbers, bools and null to JSON.' },
      { k: 'fill', q: 'Catch only FormatExceptions.', code: R`try {
  int.parse(s);
} ___ FormatException {
  print('bad number');
}`, a: ['on'], e: 'on Type catches that type; catch (e) is optional when you do not need the object.' },
      { k: 'fill', q: 'Match a list that starts with "e4", ignoring the rest.', code: R`if (moves case ['e4', ___]) print('King pawn');`, a: ['...'], e: 'A rest element ... matches any remaining items.' },
      {
        k: 'bug',
        code: R`enum Result { win, draw, loss }

String label(Result r) => switch (r) {
  Result.win => 'Won',
  Result.loss => 'Lost',
};`,
        a: 5,
        e: 'The switch expression does not cover Result.draw, so it is not exhaustive. Add an arm for it.',
        fix: R`  Result.loss => 'Lost', Result.draw => 'Drawn',`
      },
      {
        k: 'bug',
        code: R`import 'dart:convert';

void main() {
  var data = jsonDecode('{"moves": 42}');
  int moves = data['move'];
  print(moves);
}`,
        a: 5,
        e: 'The key is "moves", not "move". data[\'move\'] is null, and assigning null to an int throws a TypeError at run time.',
        fix: R`  int moves = data['moves'];`
      }
    ]
  });
})();
