/* Dart — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('dart', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Meet Dart',
        b: R`
**Dart** is a programming language made at **Google**. It was created by **Lars Bak** and **Kasper Lund** (who had built the V8 JavaScript engine), announced in 2011, and reached version 1.0 in 2013. Today Dart is open source and developed in public on GitHub.

Dart is **object-oriented** (everything is an object, even numbers), **statically typed** (types are checked before the program runs) and **null safe** (a variable cannot hold «null» unless you say so).

### Where is Dart used today?
- **Flutter**: by far Dart's biggest use. Flutter is Google's toolkit for building apps for Android, iOS, the web, Windows, macOS and Linux from one codebase. If you meet Dart at work, it is almost always in a Flutter app.
- **Command-line tools and servers**: with packages such as «shelf» or frameworks such as Dart Frog and Serverpod. This is a much smaller world than Flutter.
- **Web apps**: Dart can compile to JavaScript and to WebAssembly.

Be honest with yourself: Dart is rarely chosen *without* Flutter. Learn it because Flutter is a great way to build apps.

### How it runs
- During development the **Dart VM** runs code with a **JIT** (just-in-time) compiler. That is what makes Flutter's **hot reload** possible: you change code and see it in the running app in about a second.
- For release, Dart is compiled **AOT** (ahead of time) to fast native machine code, or to JavaScript or WebAssembly for browsers.

This course targets **Dart 3**. Dart 3.0 (2023) made null safety compulsory and added records, patterns and sealed classes. When a feature needs a newer Dart 3 release, the lesson says so.

### A first look
~~~dart
void main() {
  print('Welcome to the board!');
}
~~~

Dart works out types for you (**type inference**) and puts values into text with «$name» (**string interpolation**):

~~~dart
void main() {
  var opening = 'Italian Game'; // Dart infers String
  var moves = 4;                // Dart infers int
  print('$opening in $moves moves');
  // prints: Italian Game in 4 moves
}
~~~`,
        m: ['Thinking Dart only runs in the browser. Its main home is Flutter apps on phones and desktops, compiled to native code.', 'Expecting a big Dart-only job market. Most Dart jobs are Flutter jobs, so learn Flutter alongside the language.', 'Following tutorials written before Dart 2.12. Older code has no null safety and will not compile in Dart 3.'],
        s: 'Dart is an object-oriented, statically typed, null-safe language from Google. Its main use is Flutter, which builds apps for mobile, web and desktop from one codebase. It runs with a JIT compiler during development (enabling hot reload) and is compiled ahead of time to native code, JavaScript or WebAssembly for release. This course targets Dart 3.',
        p: { task: 'Change the program so it prints your favourite chess opening and how many moves it takes, using string interpolation.', code: R`void main() {
  var opening = 'Sicilian Defence';
  var moves = 2;
  print('$opening in $moves moves');
}` },
        q: [
          { k: 'mc', q: 'What is Dart mostly used for today?', o: ['Building Flutter apps for mobile, web and desktop', 'Programming spreadsheets', 'Writing operating system kernels', 'Querying databases'], a: 0, e: 'Flutter is by far the largest use of Dart.' },
          { k: 'mc', q: 'What makes Flutter\'s hot reload possible during development?', o: ['The Dart VM\'s JIT compiler', 'Dart being an untyped language', 'Running everything in a spreadsheet', 'Compiling to C first'], a: 0, e: 'In development the Dart VM compiles just in time, so changed code can be injected into the running app.' },
          { k: 'mc', q: 'Which Dart version made sound null safety compulsory and added records and patterns?', o: ['Dart 3.0', 'Dart 1.0', 'Dart 2.0', 'Dart 1.5'], a: 0, e: 'Dart 3.0 (2023) removed non-null-safe code and introduced records, patterns and class modifiers.' },
          {
            k: 'out',
            code: R`void main() {
  var piece = 'Knight';
  var value = 3;
  print('$piece is worth $value');
}`,
            o: ['Knight is worth 3', '$piece is worth $value', 'piece is worth value', 'Knight is worth value'],
            a: 0,
            e: 'In a string, $piece and $value are replaced by the values of the variables.'
          },
          { k: 'fill', q: 'Print a line of text.', code: R`void main() {
  ___('Check!');
}`, a: ['print'], e: 'print writes its argument and ends the line.' }
        ]
      },
      {
        t: 'Installing Dart and DartPad',
        b: R`
You can start without installing anything.

### 1. DartPad
[DartPad](https://dartpad.dev/) runs Dart in your web browser. Type code, press Run and see the output. It is perfect for this course. (DartPad compiles your code for the browser, so a few things behave slightly differently from the Dart VM; the lessons point those out.)

### 2. The Dart SDK
The **SDK** (software development kit) gives you the «dart» command. Install it from dart.dev, for example:

~~~bash
brew tap dart-lang/dart     # macOS with Homebrew
brew install dart
dart --version              # check it worked
~~~

If you install **Flutter**, you already have Dart: the Flutter SDK includes the Dart SDK.

### 3. Your first project
~~~bash
dart create -t console chess_clock   # make a new project from the console template
cd chess_clock
dart run                             # run bin/chess_clock.dart
~~~

«dart create» makes a folder with a «pubspec.yaml» (the project description), a «bin» folder for the program, a «lib» folder for code and a «test» folder. The generated program in «bin» looks like this:

~~~dart
// bin/chess_clock.dart
import 'package:chess_clock/chess_clock.dart' as chess_clock;

void main(List<String> arguments) {
  print('Hello world: ${"${"}chess_clock.calculate()}!');
}
~~~

It calls a function from «lib/chess_clock.dart», so running it prints «Hello world: 42!». «arguments» holds any words typed after the command. You can also run a single file directly:

~~~dart
// hello.dart
void main() {
  print('Hello from the terminal!');
}
~~~

~~~bash
dart run hello.dart
~~~

### Editors
**VS Code** with the Dart extension, or **Android Studio / IntelliJ IDEA** with the Dart plugin, give you colours, error underlines, auto-complete and a debugger. Both use the same Dart **analysis server** behind the scenes.`,
        m: ['Saving files as «hello.txt» or «hello.dt». Dart source files end in «.dart».', 'Installing a separate Dart SDK on top of Flutter and then mixing up the two versions. Flutter already ships Dart.', 'Naming a project with dashes or capitals («Chess-Clock»). Package names use lowercase letters and underscores («chess_clock»).'],
        s: 'Start in DartPad at dartpad.dev. For real work install the Dart SDK (or Flutter, which includes it), create a project with dart create, and run it with dart run. Source files end in .dart, and VS Code or Android Studio with the Dart plugin give you the analyser and debugger.',
        p: { task: 'Open DartPad, run this program, then change it to print two lines: your name and your favourite chess piece.', code: R`void main() {
  print('Hello from DartPad!');
}` },
        q: [
          { k: 'mc', q: 'Which file extension do Dart source files use?', o: ['.dart', '.dt', '.drt', '.flutter'], a: 0, e: 'Dart source files end in .dart.' },
          { k: 'mc', q: 'Which command makes a new Dart project?', o: ['dart create', 'dart new', 'dart init', 'dart make'], a: 0, e: 'dart create (with a template such as -t console) generates a project folder.' },
          { k: 'mc', q: 'You already installed Flutter. Do you need a separate Dart SDK?', o: ['No, the Flutter SDK includes Dart', 'Yes, always', 'Only on Windows', 'Only for DartPad'], a: 0, e: 'Flutter bundles a matching Dart SDK.' },
          { k: 'fill', q: 'Run the program in the current project.', code: R`dart ___`, a: ['run'], e: 'dart run runs the program in bin/ (or a file you name).' },
          {
            k: 'bug',
            code: R`void main() {
  print('Setup')
  print('complete');
}`,
            a: 2,
            e: 'Every Dart statement ends with a semicolon. Line 2 is missing one.',
            fix: R`  print('Setup');`
          }
        ]
      },
      {
        t: 'Your first Dart program',
        b: R`
Every Dart program starts in a function called **main**.

~~~dart
void main() {
  print('Hello, World!');
  print(2 + 3);        // 5
  var name = 'Ada';
  print('Hi, $name! Next year you will be ${"${"}20 + 1}.');
}
~~~

- «void main()» is where the program starts. «void» means it gives no value back.
- Curly braces «{ }» hold the body of the function.
- «print» writes one value and then ends the line.
- Each statement ends with a **semicolon** «;». Dart needs them.
- «$name» puts a variable into a string. «${"${"}...}» puts in a whole **expression**, like «${"${"}20 + 1}».

### Quotes
Dart accepts single quotes and double quotes. The style guide prefers single quotes; use double quotes when the text contains an apostrophe:

~~~dart
void main() {
  print('Knight to f3');
  print("It's your move");
  print('e4 ' 'e5');     // two strings side by side are joined: e4 e5
}
~~~

### print takes one value
«print» accepts exactly **one** argument. To show several values, build one string:

~~~dart
void main() {
  var white = 'Ada';
  var black = 'Alan';
  print('$white vs $black');   // Ada vs Alan
}
~~~`,
        m: ['Forgetting a semicolon at the end of a statement.', 'Calling «print(a, b)» with two arguments. print takes one; use interpolation instead.', 'Writing «Print» or «Main». Dart is case-sensitive.', 'Writing «$a + b» and expecting a sum. Without braces only «a» is inserted; use «${a + b}».'],
        s: 'A Dart program starts at void main(). print writes one value per line, statements end with semicolons, and string interpolation uses $name for a variable and ${expression} for anything more complex.',
        p: { task: 'Print a three-line scoreboard: the two player names and the result, using interpolation for every value.', code: R`void main() {
  var white = 'Ada';
  var black = 'Alan';
  var result = '1-0';
  // print the scoreboard here
}` },
        q: [
          {
            k: 'out',
            code: R`void main() {
  var x = 4;
  print('e$x');
  print('${"${"}x * 2} moves');
}`,
            o: ['e4\n8 moves', 'e$x\n8 moves', 'e4\nx * 2 moves', 'e4 8 moves'],
            a: 0,
            e: '$x inserts 4; ${x * 2} evaluates the expression to 8. Each print ends its line.'
          },
          { k: 'mc', q: 'Where does a Dart program start running?', o: ['In the main function', 'At the first line of the file', 'In a function called start', 'In the class called Program'], a: 0, e: 'The Dart VM calls main() first.' },
          { k: 'mc', q: 'How many arguments does print accept?', o: ['Exactly one', 'Any number', 'Two', 'None'], a: 0, e: 'print(Object? object) takes a single value; join values with interpolation.' },
          { k: 'fill', q: 'Insert the sum of a and b into the string.', code: R`void main() {
  var a = 3;
  var b = 4;
  print('Total: ___');
}`, a: ['${a + b}', '${a+b}', '${b + a}'], e: 'Braces are needed for an expression: ${a + b}.' },
          {
            k: 'bug',
            code: R`void main() {
  var a = 3;
  var b = 4;
  print('Sum: $a + b');
}`,
            a: 4,
            e: 'Without braces only a is inserted and "+ b" is printed as text. Use ${a + b} to calculate the sum.',
            fix: R`  print('Sum: ${"${"}a + b}');`
          }
        ]
      },
      {
        t: 'Variables: var, final and const',
        b: R`
A **variable** is a named box that holds a value. Dart has three ways to make one.

~~~dart
void main() {
  var rating = 1450;          // var: can be changed later
  rating = rating + 25;

  final player = 'Ada';       // final: set once, never reassigned
  const boardSize = 8;        // const: known before the program runs

  print('$player $rating $boardSize'); // Ada 1475 8
}
~~~

- «var» lets the value change.
- «final» means the variable can be assigned **only once**. The value can come from anything, even a calculation at run time.
- «const» means a **compile-time constant**: the value must be known before the program runs, such as a number or a string literal.

**Prefer «final»** unless the value really must change. It makes code easier to read: you know the value stays put.

### Writing the type yourself
You can name the type instead of «var»:

~~~dart
void main() {
  int moves = 40;
  double winRate = 0.62;
  String name = 'Magnus';
  bool isChampion = true;
  final int year = 2013;       // final with an explicit type

  print('$name $moves $winRate $isChampion $year');
  // Magnus 40 0.62 true 2013
}
~~~

### Type inference is still static
«var x = 5;» makes «x» an «int» forever. Assigning text to it later is a compile error:

~~~dart
void main() {
  var score = 10;
  // score = 'ten';   // Error: A value of type 'String' can't be assigned to a variable of type 'int'.
  score = 11;         // fine
  print(score);       // 11
}
~~~

### Names
Variables use **lowerCamelCase**: «playerName», «movesLeft». Names cannot start with a digit or contain spaces.`,
        m: ['Using var for everything. Use final when the value will not change.', 'Trying to make a const from something calculated at run time, such as DateTime.now(). Use final for that.', 'Thinking var means "any type". The type is fixed when the variable is created.'],
        s: 'Use var for values that change, final for values set once (even at run time) and const for compile-time constants. Dart infers types from the first value, but the type then stays fixed. Name variables in lowerCamelCase.',
        p: { task: 'Make a final variable for your name, a var for your rating (then add 30 to it), and a const for the number of squares on a board (64). Print all three in one line.' },
        q: [
          { k: 'mc', q: 'Which keyword makes a variable that can be assigned only once, possibly with a value calculated at run time?', o: ['final', 'var', 'const', 'static'], a: 0, e: 'final allows one assignment; the value may be computed while the program runs.' },
          { k: 'mc', q: 'What is the type of «x» after «var x = 5;»?', o: ['int, and it cannot later hold a String', 'dynamic, so it can hold anything', 'double', 'It has no type'], a: 0, e: 'var infers int, and the type stays fixed.' },
          {
            k: 'out',
            code: R`void main() {
  var moves = 10;
  moves = moves + 5;
  final total = moves * 2;
  print(total);
}`,
            o: ['30', '20', '25', '15'],
            a: 0,
            e: 'moves becomes 15, and 15 * 2 is 30.'
          },
          { k: 'fill', q: 'Declare a compile-time constant.', code: R`___ squares = 64;`, a: ['const'], e: 'const values must be known before the program runs.' },
          {
            k: 'bug',
            code: R`void main() {
  final lives = 3;
  lives = lives - 1;
  print(lives);
}`,
            a: 2,
            e: 'A final variable cannot be reassigned, so line 3 fails. Declare it with var because it changes.',
            fix: R`  var lives = 3;`
          }
        ]
      },
      {
        t: 'Types and null safety',
        b: R`
Every value in Dart has a **type**. The basic ones are:

- «int»: whole numbers («42», «-7»)
- «double»: numbers with a decimal point («3.5»)
- «num»: either an int or a double
- «String»: text («'e4'»)
- «bool»: «true» or «false»

You can ask a value for its type with «runtimeType», and test it with «is»:

~~~dart
void main() {
  var n = 7;
  print(n.runtimeType);   // int
  print(n is int);        // true
  print(n is String);     // false
}
~~~

### Null safety
**null** means "no value". In Dart, a normal type such as «String» can **never** be null. To allow null, add a question mark: «String?». This is **sound null safety**, compulsory since Dart 3.

~~~dart
void main() {
  String title = 'GM';
  // title = null;           // Error: A value of type 'Null' can't be assigned to a variable of type 'String'.
  String? nickname;           // nullable, starts as null
  print(nickname);            // null
  print(nickname ?? 'none');  // ?? gives a fallback: none
  print(nickname?.length);    // ?. calls only if not null: null
  nickname = 'The Hammer';
  print(nickname.length);     // 10 (Dart knows it is not null here)
}
~~~

- «a ?? b» gives «a» unless it is null, then «b».
- «a?.x» gives null instead of crashing when «a» is null.
- «a!» says "I promise this is not null". If you are wrong, the program **crashes**. Use it rarely.

In the last line, Dart **promoted** «nickname» from «String?» to «String» because it had just been given a value. That is called **type promotion**, and it also happens after a check such as «if (nickname != null)».`,
        m: ['Sprinkling «!» to silence the compiler. It throws at run time if the value is null.', 'Making everything nullable «String?» "just in case". Only use ? when null really makes sense.', 'Confusing «??» (fallback value) with «?.» (safe call).'],
        s: 'Dart\'s basic types are int, double, num, String and bool. Types are non-nullable by default; add ? to allow null. Use ?? for a fallback, ?. for a safe call, and ! only when you are certain. Dart promotes a nullable variable to non-nullable after it sees a value or a null check.',
        p: { task: 'Declare «String? opponent;» and print a greeting that says "Waiting for an opponent" when it is null. Then give it a name and print its length.' },
        q: [
          {
            k: 'out',
            code: R`void main() {
  String? name;
  print(name ?? 'guest');
  name = 'Bobby';
  print(name ?? 'guest');
}`,
            o: ['guest\nBobby', 'null\nBobby', 'guest\nguest', 'Error'],
            a: 0,
            e: 'name starts as null, so ?? gives guest; after the assignment it gives Bobby.'
          },
          { k: 'mc', q: 'What does the type «int?» mean?', o: ['An int or null', 'An int that must be positive', 'An optional parameter', 'A double'], a: 0, e: 'The ? makes the type nullable.' },
          { k: 'mc', q: 'What happens when you use «x!» and x is null?', o: ['The program throws an error at run time', 'It becomes 0', 'It becomes an empty string', 'Nothing, it is ignored'], a: 0, e: 'The ! operator checks the value and throws if it is null.' },
          { k: 'fill', q: 'Make the variable allowed to hold null.', code: R`String___ nickname = null;`, a: ['?'], e: 'String? is the nullable version of String.' },
          {
            k: 'bug',
            code: R`void main() {
  String winner = null;
  print(winner ?? 'draw');
}`,
            a: 2,
            e: 'A plain String cannot hold null. Make the type nullable with String?.',
            fix: R`  String? winner = null;`
          }
        ]
      },
      {
        t: 'Numbers and operators',
        b: R`
Dart has two number types: «int» (whole numbers) and «double» (decimals).

~~~dart
void main() {
  print(7 + 2);    // 9
  print(7 - 2);    // 5
  print(7 * 2);    // 14
  print(7 / 2);    // 3.5  (/ always gives a double)
  print(7 ~/ 2);   // 3    (~/ divides and drops the fraction: an int)
  print(7 % 2);    // 1    (remainder)
}
~~~

### / versus ~/
In Dart, «/» **always** returns a double, even for «6 / 2». Use «~/» for **integer division**. On the Dart VM a whole double prints with «.0» («3.0»), but in DartPad and other web builds it prints as «3», because the browser stores all numbers the same way.

### Changing a variable
~~~dart
void main() {
  var score = 10;
  score += 5;      // score = score + 5 → 15
  score -= 3;      // 12
  score *= 2;      // 24
  score++;         // 25
  print(score);    // 25
  print(score > 20 && score < 30);  // true
  print(score == 25 || score == 0); // true
  print(!(score == 25));            // false
}
~~~

- Comparison: «==», «!=», «<», «>», «<=», «>=».
- Logic: «&&» (and), «||» (or), «!» (not).

### Converting numbers
~~~dart
void main() {
  print(3.7.round());       // 4   (a double to the nearest int)
  print(3.7.floor());       // 3
  print(7.toDouble());      // 7.0 on the VM
  print(2.5.toStringAsFixed(2)); // 2.50 (a String)
}
~~~
Dart never mixes types silently: you cannot store «7 / 2» in an «int» variable. Use «~/» or «.round()».`,
        m: ['Expecting «7 / 2» to give 3. In Dart / always gives a double (3.5); use ~/ for whole-number division.', 'Assigning the result of / to an int variable. It is a compile error, because the result is a double.', 'Writing «=» (assign) when you meant «==» (compare).'],
        s: 'Dart numbers are int or double. + - * work as usual, / always gives a double, ~/ gives a whole-number result and % gives the remainder. Compound operators (+=, ++) update variables; ==, <, &&, || and ! compare and combine. Convert with round, floor, toDouble and toStringAsFixed.',
        p: { task: 'A game lasted 125 minutes. Print it as hours and minutes using ~/ and %, e.g. "2 h 5 min".', code: R`void main() {
  var minutes = 125;
  // print hours and minutes
}` },
        q: [
          { k: 'mc', q: 'What does «7 ~/ 2» give?', o: ['3', '3.5', '4', '1'], a: 0, e: '~/ divides and drops the fractional part, giving an int.' },
          { k: 'mc', q: 'Which statement about «/» in Dart is true?', o: ['It always returns a double', 'It returns an int when both sides are ints', 'It returns a String', 'It rounds to the nearest int'], a: 0, e: 'The / operator always produces a double; use ~/ for integers.' },
          {
            k: 'out',
            code: R`void main() {
  var a = 17;
  var b = 5;
  print('${"${"}a ~/ b} r ${"${"}a % b}');
}`,
            o: ['3 r 2', '3.4 r 2', '3 r 3', '17 ~/ 5 r 17 % 5'],
            a: 0,
            e: '17 ~/ 5 is 3 and the remainder 17 % 5 is 2.'
          },
          { k: 'fill', q: 'Add 10 to points using a compound operator.', code: R`var points = 5;
points ___ 10;`, a: ['+='], e: 'points += 10 is short for points = points + 10.' },
          {
            k: 'bug',
            code: R`void main() {
  int pieces = 32;
  int perPlayer = pieces / 2;
  print(perPlayer);
}`,
            a: 3,
            e: 'pieces / 2 is a double, which cannot be stored in an int. Use integer division ~/.',
            fix: R`  int perPlayer = pieces ~/ 2;`
          }
        ]
      },
      {
        t: 'Working with strings',
        b: R`
A **String** is a piece of text. Dart strings are full of handy tools.

~~~dart
void main() {
  var move = 'Knight to f3';
  print(move.length);           // 12
  print(move.toUpperCase());    // KNIGHT TO F3
  print(move.contains('f3'));   // true
  print(move.startsWith('K'));  // true
  print(move[0]);               // K   (the first character)
  print(move.substring(0, 6));  // Knight
  print(move.split(' '));       // [Knight, to, f3]
  print('  e4  '.trim());       // e4
  print('-' * 5);               // -----
}
~~~

- Positions start at **0**. «substring(0, 6)» takes characters 0 up to (but not including) 6.
- Strings are **immutable**: methods like «toUpperCase» return a *new* string and leave the original alone.

### Joining and converting
~~~dart
void main() {
  var rating = 1500;
  print('Rating: ' + rating.toString()); // + joins two Strings
  print('Rating: $rating');              // interpolation is simpler
  var n = int.parse('42');               // String to int
  var d = double.parse('2.5');           // String to double
  print(n + 1);                          // 43
  print(d * 2);                          // 5.0 on the VM
  print(int.tryParse('abc'));            // null instead of a crash
}
~~~
«'Rating: ' + rating» is a compile error: Dart will not join a String and an int with «+».

### Special strings
~~~dart
void main() {
  print('Line one\nLine two');  // \n is a new line
  print('Price: \$5');          // \$ prints a dollar sign
  print(r'C:\games\new');       // raw string: backslashes kept as typed
  var board = '''
8 rooks
7 pawns''';                     // triple quotes span several lines
  print(board);
}
~~~`,
        m: ['Joining a String and a number with +. Use interpolation or toString().', 'Expecting toUpperCase() to change the original variable. Strings are immutable; store the result.', 'Counting from 1. The first character is at index 0.', 'Using int.parse on user text that may be invalid. int.tryParse returns null instead of throwing.'],
        s: 'Strings have length, toUpperCase, contains, startsWith, substring, split, trim and more; indexes start at 0 and strings never change in place. Use interpolation rather than +, int.parse or int.tryParse to read numbers from text, \\n for new lines, \\$ for a dollar sign, r\'...\' raw strings and \'\'\' for multi-line text.',
        p: { task: 'Given «var move = \'  queen to h5  \';», print it trimmed, in capitals, and print how many characters the trimmed version has.' },
        q: [
          {
            k: 'out',
            code: R`void main() {
  var s = 'checkmate';
  print(s.substring(0, 5));
  print(s.length);
}`,
            o: ['check\n9', 'checkm\n9', 'check\n8', 'heckm\n9'],
            a: 0,
            e: 'substring(0, 5) takes indexes 0 to 4 ("check"); the word has 9 letters.'
          },
          { k: 'mc', q: 'What does «int.tryParse(\'x\')» return?', o: ['null', '0', 'It throws a FormatException', "'x'"], a: 0, e: 'tryParse returns null for text that is not a number; parse would throw.' },
          { k: 'mc', q: 'Why is «\'Score: \' + 10» an error?', o: ['+ cannot join a String and an int', 'Strings cannot use +', 'Single quotes are not allowed', '10 must be written as ten'], a: 0, e: 'String + needs another String. Use \'Score: $score\' or toString().' },
          { k: 'fill', q: 'Turn the text into an int.', code: R`var n = int.___('64');`, a: ['parse', 'tryParse'], e: 'int.parse converts text to an int (tryParse also works and returns int?).' },
          {
            k: 'bug',
            code: R`void main() {
  var name = 'ada';
  name.toUpperCase();
  print(name); // should print ADA
}`,
            a: 3,
            e: 'toUpperCase returns a new string; the result is thrown away. Assign it back.',
            fix: R`  name = name.toUpperCase();`
          }
        ]
      },
      {
        t: 'Input, comments and error messages',
        b: R`
### Reading input
Command-line programs read from the keyboard with «stdin» from the «dart:io» library. (This does not work in DartPad, which runs in a browser.)

~~~dart
import 'dart:io';

void main() {
  stdout.write('Your name: ');          // write without a new line
  String? name = stdin.readLineSync();   // null if input has ended
  print('Good luck, ${"${"}name ?? 'player'}!');

  stdout.write('Your rating: ');
  var rating = int.tryParse(stdin.readLineSync() ?? '') ?? 0;
  print('Next goal: ${"${"}rating + 100}');
}
~~~

«readLineSync» returns «String?», so null safety makes you decide what to do when there is no input.

### Comments
~~~dart
// A single-line comment.

/* A block comment
   over several lines. */

/// A documentation comment. Tools like dart doc
/// turn these into web pages.
int boardSize() => 8;

void main() {
  print(boardSize()); // 8
}
~~~

### Reading error messages
Dart has two kinds of errors.

**Compile-time errors** are found before the program runs, by the compiler and the **analyser** (the tool that underlines code in your editor; run it yourself with «dart analyze»). A message gives the file, line and column:

~~~text
bin/main.dart:3:16: Error: Expected ';' after this.
  print('Hello')
               ^
~~~

Read it as: file «bin/main.dart», line 3, column 16. Fix the **first** error first; later ones are often caused by it.

**Run-time exceptions** happen while the program runs, for example «int.parse('abc')»:

~~~text
Unhandled exception:
FormatException: Invalid radix-10 number (at character 1)
abc
^
~~~

The name before the colon («FormatException») tells you what went wrong, and the **stack trace** below it lists the functions that were running, newest first.`,
        m: ['Using stdin in DartPad. Browser code cannot read the terminal; run it with dart run.', 'Forgetting that readLineSync returns String? and using the result as a String without a null check.', 'Trying to fix the last error in a long list first. The first error often causes the others.'],
        s: 'Import dart:io to read input with stdin.readLineSync() (which returns String?) and to write without a new line using stdout.write. Comments are //, /* */ and /// for documentation. Compile-time errors show file:line:column and are found by the analyser (dart analyze); run-time exceptions show their type and a stack trace.',
        p: { task: 'Write a program that asks for two numbers with stdin, adds them, and prints the sum. If either input is not a number, treat it as 0.', code: R`import 'dart:io';

void main() {
  // read two numbers and print their sum
}` },
        q: [
          { k: 'mc', q: 'What type does «stdin.readLineSync()» return?', o: ['String?', 'String', 'int', 'List<String>'], a: 0, e: 'It returns null when there is no more input, so the type is nullable.' },
          { k: 'mc', q: 'Which comment style is used for documentation that dart doc reads?', o: ['///', '//', '/* */', '#'], a: 0, e: 'Triple-slash comments are documentation comments.' },
          {
            k: 'out',
            code: R`void main() {
  // print('one');
  print('two'); // print('three');
  /* print('four'); */
}`,
            o: ['two', 'one\ntwo', 'two\nthree', 'one\ntwo\nthree\nfour'],
            a: 0,
            e: 'Only print(\'two\') is real code; everything after // or between /* */ is a comment.'
          },
          { k: 'fill', q: 'Import the library that provides stdin and stdout.', code: R`import '___';`, a: ['dart:io'], e: 'stdin and stdout live in dart:io.' },
          {
            k: 'bug',
            code: R`import 'dart:io';

void main() {
  String name = stdin.readLineSync();
  print('Hi $name');
}`,
            a: 4,
            e: 'readLineSync returns String?, which cannot be stored in a String. Add a fallback with ?? (or use String?).',
            fix: R`  String name = stdin.readLineSync() ?? 'player';`
          }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'Who created Dart?', o: ['Lars Bak and Kasper Lund at Google', 'James Gosling at Sun', 'Guido van Rossum', 'Chris Lattner at Apple'], a: 0, e: 'Dart was created at Google by Lars Bak and Kasper Lund and announced in 2011.' },
      { k: 'mc', q: 'How is a Flutter app usually compiled for release on a phone?', o: ['Ahead of time (AOT) to native machine code', 'Interpreted line by line', 'To Java bytecode', 'It is never compiled'], a: 0, e: 'Release builds use AOT compilation; JIT is used during development.' },
      { k: 'mc', q: 'Which website runs Dart in the browser with nothing to install?', o: ['DartPad', 'pub.dev', 'Flutter Studio', 'dart.run'], a: 0, e: 'dartpad.dev is the online playground.' },
      {
        k: 'out',
        code: R`void main() {
  var rating = 1500;
  rating += 30;
  rating -= 10;
  print(rating);
}`,
        o: ['1520', '1540', '1530', '1500'],
        a: 0,
        e: '1500 + 30 - 10 = 1520.'
      },
      {
        k: 'out',
        code: R`void main() {
  print(10 ~/ 3);
  print(10 % 3);
}`,
        o: ['3\n1', '3.33\n1', '3\n3', '3.0\n1'],
        a: 0,
        e: '~/ gives the whole-number quotient 3; % gives the remainder 1.'
      },
      {
        k: 'out',
        code: R`void main() {
  String? piece;
  print(piece?.length);
  piece = 'Rook';
  print(piece.length);
}`,
        o: ['null\n4', '0\n4', 'Error', '4\n4'],
        a: 0,
        e: 'piece?.length is null while piece is null; after the assignment Dart promotes piece to String and its length is 4.'
      },
      {
        k: 'out',
        code: R`void main() {
  var word = 'pawn';
  print(word.toUpperCase());
  print(word);
}`,
        o: ['PAWN\npawn', 'PAWN\nPAWN', 'pawn\npawn', 'Pawn\npawn'],
        a: 0,
        e: 'toUpperCase returns a new string; the original stays lowercase.'
      },
      { k: 'fill', q: 'Use a fallback value when name is null.', code: R`print(name ___ 'guest');`, a: ['??'], e: 'a ?? b gives b when a is null.' },
      { k: 'fill', q: 'Declare a variable that is set once and never reassigned.', code: R`___ opening = 'Ruy Lopez';`, a: ['final', 'const'], e: 'final (or const for a literal like this) prevents reassignment.' },
      { k: 'fill', q: 'Divide to get a whole number.', code: R`var half = 64 ___ 2;`, a: ['~/'], e: '~/ is integer division.' },
      {
        k: 'bug',
        code: R`void main() {
  var moves = 12;
  moves = 'twelve';
  print(moves);
}`,
        a: 3,
        e: 'moves was inferred as int, so assigning a String is a compile error.',
        fix: R`  moves = 13;`
      },
      {
        k: 'bug',
        code: R`void main() {
  var score = 9;
  print('Score: ' + score);
}`,
        a: 3,
        e: 'You cannot add an int to a String with +. Use interpolation.',
        fix: R`  print('Score: $score');`
      },
      { k: 'mc', q: 'In an error like «bin/main.dart:7:3: Error: …», what is 7?', o: ['The line number', 'The column number', 'The number of errors', 'The Dart version'], a: 0, e: 'The format is file:line:column.' },
      { k: 'mc', q: 'Which command checks your code for errors without running it?', o: ['dart analyze', 'dart run', 'dart create', 'dart pub get'], a: 0, e: 'dart analyze runs the static analyser.' }
    ]
  });
})();
