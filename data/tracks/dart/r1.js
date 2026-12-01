/* Dart — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('dart', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Making decisions with if and else',
        b: R`
Programs choose what to do with «if». The condition in brackets must be a **bool**: «true» or «false».

~~~dart
void main() {
  var rating = 2150;

  if (rating >= 2500) {
    print('Grandmaster level');
  } else if (rating >= 2000) {
    print('Expert');          // this one runs
  } else {
    print('Keep practising');
  }
}
~~~

Dart checks the branches from top to bottom and runs only the **first** one whose condition is true.

### No "truthy" values
Some languages treat «0» or an empty string as false. Dart does not: «if (count)» is a compile error when «count» is an int. Write the comparison you mean, such as «if (count > 0)» or «if (name.isNotEmpty)».

### The conditional operator
For a quick either-or **value**, use «condition ? a : b»:

~~~dart
void main() {
  var moves = 1;
  var label = moves == 1 ? 'move' : 'moves';
  print('$moves $label');      // 1 move

  int? bestScore;
  var shown = bestScore ?? 0;  // ?? from Pawn rank: fallback for null
  print(shown);                // 0
}
~~~

### Combining conditions
~~~dart
void main() {
  var isWhite = true;
  var inCheck = false;
  if (isWhite && !inCheck) {
    print('White may castle'); // printed
  }
}
~~~

Always use braces «{ }» around the body, even for one line. The Dart style guide allows leaving them out only when the whole «if» fits on one line, and braces prevent mistakes when you add a second line later.`,
        m: ['Writing «if (count)» with an int. Dart needs a real bool such as «count > 0».', 'Writing «=» instead of «==» in a condition.', 'Putting the widest condition first («>= 2000» before «>= 2500»), so the narrower branch can never run.'],
        s: 'if, else if and else run the first branch whose condition is true. Conditions must be bool values; Dart has no truthiness. Use condition ? a : b for a quick choice of value, and combine conditions with &&, || and !.',
        p: { task: 'Given a number of points (win = 1, draw = 0.5), print "Winning", "Equal" or "Losing" depending on whether points is above, equal to or below half of the games played.', code: R`void main() {
  var games = 10;
  var points = 6.5;
  // print Winning, Equal or Losing
}` },
        q: [
          {
            k: 'out',
            code: R`void main() {
  var score = 75;
  if (score >= 90) {
    print('A');
  } else if (score >= 70) {
    print('B');
  } else {
    print('C');
  }
}`,
            o: ['B', 'A', 'C', 'B\nC'],
            a: 0,
            e: '75 is not >= 90 but is >= 70, so only the second branch runs.'
          },
          { k: 'mc', q: 'Why is «if (moves) { ... }» an error when moves is an int?', o: ['Dart conditions must be bool values', 'if needs a semicolon', 'ints cannot be compared', 'moves must be final'], a: 0, e: 'Dart has no truthy/falsy values; write moves > 0.' },
          { k: 'mc', q: 'What does «x > 0 ? \'positive\' : \'not positive\'» produce when x is 0?', o: ["'not positive'", "'positive'", 'null', 'An error'], a: 0, e: '0 > 0 is false, so the value after the colon is chosen.' },
          { k: 'fill', q: 'Complete the else-if branch.', code: R`if (n > 0) {
  print('positive');
} ___ (n < 0) {
  print('negative');
}`, a: ['else if'], e: 'else if adds another condition to check.' },
          {
            k: 'bug',
            code: R`void main() {
  var pieces = 3;
  if (pieces) {
    print('Pieces left');
  }
}`,
            a: 3,
            e: 'An int is not a bool. Compare it explicitly.',
            fix: R`  if (pieces > 0) {`
          }
        ]
      },
      {
        t: 'switch statements and switch expressions',
        b: R`
When you compare one value against many possibilities, «switch» is tidier than a long «if» chain.

### The switch statement
~~~dart
void main() {
  var piece = 'N';
  switch (piece) {
    case 'K':
      print('King');
    case 'N':
      print('Knight');   // runs; no break needed in Dart 3
    case 'B' || 'R':
      print('Bishop or Rook');
    default:
      print('Something else');
  }
}
~~~

Since **Dart 3**, a case with a body **never falls through** to the next one, so you do not need «break». (Older code always used «break»; it still works.) «case 'B' || 'R'» matches either value, and «default» catches everything else.

### The switch expression (Dart 3)
A **switch expression** produces a value. Each arm is «pattern => value», arms are separated by commas, and «_» means "anything else":

~~~dart
void main() {
  var points = 3;
  var piece = switch (points) {
    1 => 'Pawn',
    3 => 'Knight or Bishop',
    5 => 'Rook',
    9 => 'Queen',
    _ => 'Unknown',
  };
  print(piece);   // Knight or Bishop
}
~~~

A switch expression must be **exhaustive**: every possible value must match some arm. For an int that means you need «_» at the end, otherwise the compiler complains.

### Ranges with relational patterns
Patterns can compare too (also Dart 3):

~~~dart
void main() {
  var rating = 2310;
  var title = switch (rating) {
    >= 2500 => 'GM',
    >= 2300 => 'FM',
    _ => 'Club player',
  };
  print(title);   // FM
}
~~~
You will see much more about patterns at Bishop rank.`,
        m: ['Forgetting «_» in a switch expression over ints or strings. The compiler rejects a switch expression that is not exhaustive.', 'Using «:» and semicolons inside a switch expression. Arms use «=>» and are separated by commas.', 'Assuming cases fall through as in C. In Dart 3 a non-empty case ends by itself.'],
        s: 'A switch statement runs the matching case; in Dart 3 non-empty cases do not fall through, so break is optional. A switch expression (Dart 3) gives a value with pattern => value arms separated by commas, must be exhaustive (use _ as a catch-all) and can use relational patterns like >= 2500 and || to match several values.',
        p: { task: 'Write a switch expression that turns a day number 1–7 into "Weekday" or "Weekend" (6 and 7), with "Invalid" for anything else.' },
        q: [
          {
            k: 'out',
            code: R`void main() {
  var n = 5;
  var name = switch (n) {
    1 => 'Pawn',
    5 => 'Rook',
    _ => 'Other',
  };
  print(name);
}`,
            o: ['Rook', 'Other', 'Pawn', '5'],
            a: 0,
            e: 'n is 5, so the second arm matches.'
          },
          { k: 'mc', q: 'In Dart 3, what happens at the end of a case that has statements?', o: ['The switch ends; it does not fall through', 'It falls through to the next case', 'It is a compile error without break', 'It loops back to the start'], a: 0, e: 'Non-empty cases complete the switch on their own in Dart 3.' },
          { k: 'mc', q: 'What does «_» mean as the last arm of a switch expression?', o: ['Match any remaining value', 'Match only null', 'Match nothing', 'Throw an error'], a: 0, e: 'The wildcard pattern _ matches anything, making the switch exhaustive.' },
          { k: 'fill', q: 'Complete the arm syntax of the switch expression.', code: R`var label = switch (n) {
  0 ___ 'zero',
  _ => 'not zero',
};`, a: ['=>'], e: 'Each arm in a switch expression is pattern => value.' },
          {
            k: 'bug',
            code: R`void main() {
  var day = 6;
  var kind = switch (day) {
    6 => 'Weekend',
    7 => 'Weekend';
    _ => 'Weekday',
  };
  print(kind);
}`,
            a: 5,
            e: 'Arms of a switch expression are separated by commas, not semicolons.',
            fix: R`    7 => 'Weekend',`
          }
        ]
      },
      {
        t: 'Loops: for, while and do-while',
        b: R`
Loops repeat code.

### The counting for loop
~~~dart
void main() {
  for (var i = 1; i <= 3; i++) {
    print('Move $i');
  }
  // Move 1
  // Move 2
  // Move 3
}
~~~
It has three parts: start («var i = 1»), condition to keep going («i <= 3») and step («i++»).

### for-in: every item of a collection
~~~dart
void main() {
  var pieces = ['King', 'Queen', 'Rook'];
  for (final piece in pieces) {
    print(piece.toUpperCase());
  }
}
~~~
Use «final» in a for-in loop when you do not reassign the loop variable.

### while and do-while
~~~dart
void main() {
  var pawns = 8;
  while (pawns > 5) {
    pawns--;          // one pawn captured
  }
  print(pawns);       // 5

  var tries = 0;
  do {
    tries++;          // the body runs at least once
  } while (tries < 0);
  print(tries);       // 1
}
~~~
«while» checks first, so the body may run zero times. «do-while» checks after, so it always runs at least once.

### break and continue
~~~dart
void main() {
  for (var i = 1; i <= 10; i++) {
    if (i % 2 == 0) continue;  // skip even numbers
    if (i > 7) break;          // stop the loop completely
    print(i);                  // 1 3 5 7 (one per line)
  }
}
~~~`,
        m: ['Forgetting to change the loop variable in a while loop, so it runs forever.', 'Using «<=» with «list.length»: indexes go from 0 to length - 1, so «i <= list.length» goes one too far and throws a RangeError.', 'Changing (adding to or removing from) a list while looping over it with for-in, which throws a ConcurrentModificationError.'],
        s: 'Use the counting for loop when you need an index, for-in to visit every item, while when the number of repeats is unknown and do-while when the body must run at least once. continue skips to the next round; break leaves the loop.',
        p: { task: 'Print the squares on the a-file from a1 to a8, then print only the even ranks using continue.' },
        q: [
          {
            k: 'out',
            code: R`void main() {
  var total = 0;
  for (var i = 1; i <= 4; i++) {
    total += i;
  }
  print(total);
}`,
            o: ['10', '6', '4', '15'],
            a: 0,
            e: '1 + 2 + 3 + 4 = 10.'
          },
          { k: 'mc', q: 'Which loop always runs its body at least once?', o: ['do-while', 'while', 'for', 'for-in'], a: 0, e: 'do-while tests the condition after the body.' },
          { k: 'mc', q: 'What does «continue» do?', o: ['Skips the rest of this round and starts the next one', 'Leaves the loop completely', 'Restarts the loop from the beginning', 'Pauses the program'], a: 0, e: 'continue jumps to the next iteration; break exits.' },
          { k: 'fill', q: 'Loop over every name in the list.', code: R`for (final name ___ names) {
  print(name);
}`, a: ['in'], e: 'for (final x in collection) visits each item.' },
          {
            k: 'bug',
            code: R`void main() {
  var moves = ['e4', 'e5', 'Nf3'];
  for (var i = 0; i <= moves.length; i++) {
    print(moves[i]);
  }
}`,
            a: 3,
            e: 'The last valid index is length - 1. With <= the loop reads moves[3], which throws a RangeError.',
            fix: R`  for (var i = 0; i < moves.length; i++) {`
          }
        ]
      },
      {
        t: 'Writing functions',
        b: R`
A **function** is a named piece of code you can run again and again. It can take **parameters** (inputs) and **return** a value.

~~~dart
int material(int pawns, int knights) {
  return pawns * 1 + knights * 3;
}

void announce(String move) {
  print('Played $move');
}

void main() {
  print(material(5, 2)); // 11
  announce('Qh5');       // Played Qh5
}
~~~

- The type before the name is the **return type**. «void» means nothing useful comes back.
- Parameters have types too: «int pawns».
- «return» sends a value back and ends the function straight away.

### Arrow functions
When the body is a single expression, use «=>» (the "fat arrow"):

~~~dart
int twice(int n) => n * 2;       // better name
bool isEven(int n) => n % 2 == 0;

void main() {
  print(twice(21));    // 42
  print(isEven(7));    // false
}
~~~
«=> expr» is short for «{ return expr; }». It works only for **one expression**, not for several statements.

### Returning early
~~~dart
String verdict(int score) {
  if (score > 0) return 'White is better';
  if (score < 0) return 'Black is better';
  return 'Equal';
}

void main() {
  print(verdict(-2)); // Black is better
}
~~~
Every path through a function with a non-void return type must return a value. If the compiler sees a path that might "fall off the end", it reports an error.

Name functions in **lowerCamelCase** with a verb or a clear description: «countPieces», «isCheckmate».`,
        m: ['Forgetting «return» in a function with a return type. The compiler warns that the body might complete normally without returning.', 'Using «=>» with a block of several statements. Arrow syntax takes exactly one expression.', 'Printing inside a function when the caller needs the value. Return it instead and let the caller decide.'],
        s: 'A function has a return type, a name, typed parameters and a body. return sends a value back and stops the function; void functions return nothing useful. For a single expression use the arrow form: int twice(int n) => n * 2. Every path of a non-void function must return a value.',
        p: { task: 'Write «int pieceValue(String letter)» returning 1, 3, 3, 5, 9 for P, N, B, R, Q and 0 otherwise. Then add up the value of «[\'Q\', \'R\', \'P\']».' },
        q: [
          {
            k: 'out',
            code: R`int square(int n) => n * n;

void main() {
  print(square(3) + square(4));
}`,
            o: ['25', '49', '7', '12'],
            a: 0,
            e: '9 + 16 = 25.'
          },
          { k: 'mc', q: 'What does the return type «void» mean?', o: ['The function does not return a useful value', 'The function returns 0', 'The function cannot take parameters', 'The function is private'], a: 0, e: 'void functions are called for their effect, not their result.' },
          { k: 'mc', q: 'Which is the arrow form of «int add(int a, int b) { return a + b; }»?', o: ['int add(int a, int b) => a + b;', 'int add(int a, int b) -> a + b;', 'int add(a, b) => { a + b }', 'add => a + b;'], a: 0, e: '=> expr replaces { return expr; }.' },
          { k: 'fill', q: 'Send the result back to the caller.', code: R`int triple(int n) {
  ___ n * 3;
}`, a: ['return'], e: 'return gives the value back.' },
          {
            k: 'bug',
            code: R`int max2(int a, int b) {
  if (a > b) {
    return a;
  }
  print(b);
}`,
            a: 5,
            e: 'When a <= b the function prints b but then reaches the end without returning, which is a compile error for an int return type. It should return b.',
            fix: R`  return b;`
          }
        ]
      },
      {
        t: 'Named and optional parameters',
        b: R`
Dart has three kinds of parameters.

### 1. Positional (required)
The ones you have seen: «void move(String from, String to)». You must pass them in order.

### 2. Named parameters «{ }»
Named parameters are passed by name, in any order. Mark them «required» or give them a default value; otherwise they must be nullable.

~~~dart
void startGame({required String white, required String black, int minutes = 10}) {
  print('$white vs $black, $minutes min');
}

void main() {
  startGame(white: 'Ada', black: 'Alan');                // Ada vs Alan, 10 min
  startGame(black: 'Judit', white: 'Garry', minutes: 5); // Garry vs Judit, 5 min
}
~~~
Named parameters make calls easy to read. Flutter uses them everywhere: «Text('Hi', style: ...)».

### 3. Optional positional parameters «[ ]»
~~~dart
String describe(String piece, [String? colour, int count = 1]) {
  var who = colour == null ? piece : '$colour $piece';
  return '$count x $who';
}

void main() {
  print(describe('Knight'));            // 1 x Knight
  print(describe('Knight', 'White'));   // 1 x White Knight
  print(describe('Pawn', 'Black', 8));  // 8 x Black Pawn
}
~~~

### Rules to remember
- Default values must be **constants**: «int minutes = 10» is fine; «DateTime now = DateTime.now()» is not.
- A function can have optional positional **or** named parameters, but not both.
- Required positional parameters always come first.
- A named parameter without «required» or a default must be nullable: «{String? note}».`,
        m: ['Declaring «{String name}» with no default and no «required». The compiler rejects it because name could be missing yet cannot be null.', 'Passing a named argument by position: «startGame(\'Ada\', \'Alan\')» fails; write «white: \'Ada\'».', 'Mixing [ ] and { } in one function. Dart allows one kind of optional parameter per function.'],
        s: 'Positional parameters are passed in order. Named parameters in { } are passed as name: value in any order and must be required, have a constant default, or be nullable. Optional positional parameters go in [ ]. A function cannot have both [ ] and { } optional parameters.',
        p: { task: 'Write «String clock({required int minutes, int increment = 0})» that returns text like "5+3". Call it with and without the increment.' },
        q: [
          {
            k: 'out',
            code: R`String greet(String name, {String title = 'Player'}) => '$title $name';

void main() {
  print(greet('Ada'));
  print(greet('Hou', title: 'GM'));
}`,
            o: ['Player Ada\nGM Hou', 'Ada Player\nHou GM', 'Player Ada\nPlayer Hou', 'Error'],
            a: 0,
            e: 'The first call uses the default title; the second passes title by name.'
          },
          { k: 'mc', q: 'How do you mark a named parameter that callers must always pass?', o: ['With the required keyword', 'With an exclamation mark', 'By putting it in [ ]', 'Named parameters are always required'], a: 0, e: '{required String white} forces callers to pass white:.' },
          { k: 'mc', q: 'Which brackets declare optional positional parameters?', o: ['[ ]', '{ }', '( )', '< >'], a: 0, e: 'Square brackets mark optional positional parameters; curly braces mark named ones.' },
          { k: 'fill', q: 'Call the function with the named argument.', code: R`void setTime({required int minutes}) {}

void main() {
  setTime(___: 5);
}`, a: ['minutes'], e: 'Named arguments are written name: value.' },
          {
            k: 'bug',
            code: R`void report({String result}) {
  print('Result: $result');
}

void main() {
  report(result: '1-0');
}`,
            a: 1,
            e: 'A non-nullable named parameter needs required or a default value.',
            fix: R`void report({required String result}) {`
          }
        ]
      },
      {
        t: 'Scope, closures and functions as values',
        b: R`
### Scope
A variable exists only inside the **block** «{ }» where it is declared, and in blocks nested inside it. This is called its **scope**.

~~~dart
var boardSize = 8;              // top-level: visible everywhere in the file

void main() {
  var moves = 0;                // visible in main
  for (var i = 0; i < 3; i++) { // i is visible only inside the loop
    var bonus = i * 2;          // bonus too
    moves += bonus;
  }
  // print(bonus);              // Error: Undefined name 'bonus'.
  print('$moves on $boardSize'); // 6 on 8
}
~~~
An inner variable with the same name **shadows** the outer one inside its block. It is legal but confusing, so avoid it.

### Functions are values
In Dart, functions are objects. You can store them in variables, pass them to other functions and return them.

~~~dart
int applyTwice(int Function(int) f, int x) => f(f(x));

void main() {
  var addThree = (int n) => n + 3;     // an anonymous function (a lambda)
  print(applyTwice(addThree, 1));      // 7

  var moves = ['e4', 'd4', 'c4'];
  moves.forEach((m) => print('Played $m'));
}
~~~
«int Function(int)» is a **function type**: "takes an int, returns an int".

### Closures
A **closure** is a function that remembers variables from the place it was created, even after that place has finished running:

~~~dart
int Function() makeCounter() {
  var count = 0;
  return () {
    count++;
    return count;
  };
}

void main() {
  var next = makeCounter();
  print(next()); // 1
  print(next()); // 2
  var other = makeCounter();
  print(other()); // 1 (its own count)
}
~~~`,
        m: ['Using a variable outside the block where it was declared («Undefined name»).', 'Writing «list.forEach(print())» with brackets, which calls print immediately. Pass the function itself: «forEach(print)».', 'Expecting two counters made by the same function to share a count. Each call creates new captured variables.'],
        s: 'A variable lives only inside the block where it is declared. Functions are values: store them in variables, pass them to other functions (int Function(int) is a function type) and write anonymous functions with (x) => .... A closure keeps access to the variables around it even after the outer function has returned.',
        p: { task: 'Write «makeAdder(int n)» that returns a function adding n to its argument. Use it to make addFive and print addFive(10).' },
        q: [
          {
            k: 'out',
            code: R`void main() {
  var total = 0;
  var add = (int n) {
    total += n;
  };
  add(4);
  add(6);
  print(total);
}`,
            o: ['10', '0', '6', '4'],
            a: 0,
            e: 'The anonymous function captures total and changes it each call: 0 + 4 + 6 = 10.'
          },
          { k: 'mc', q: 'What is a closure?', o: ['A function that remembers variables from where it was created', 'A function that closes the program', 'A loop that ends early', 'A private class'], a: 0, e: 'Closures capture variables from their surrounding scope.' },
          { k: 'mc', q: 'What does the type «bool Function(String)» describe?', o: ['A function that takes a String and returns a bool', 'A String that holds a bool', 'A bool that may be a function', 'A function with no parameters'], a: 0, e: 'Return type first, then Function and the parameter types.' },
          { k: 'fill', q: 'Pass the print function itself (without calling it) to forEach.', code: R`['a', 'b'].forEach(___);`, a: ['print'], e: 'Passing print (no brackets) gives forEach a function to call for each item.' },
          {
            k: 'bug',
            code: R`void main() {
  var total = 0;
  for (var i = 1; i <= 3; i++) {
    var total = i;
  }
  print(total); // should print 6
}`,
            a: 4,
            e: 'var total inside the loop declares a new variable that shadows the outer one, so the outer total stays 0. Add to the outer variable instead.',
            fix: R`    total += i;`
          }
        ]
      },
      {
        t: 'Lists, sets and maps',
        b: R`
Dart's three everyday collections are **List**, **Set** and **Map**. They are **generic**: the type in angle brackets says what they hold.

### List: an ordered sequence
~~~dart
void main() {
  var moves = <String>['e4', 'e5'];
  moves.add('Nf3');
  print(moves);            // [e4, e5, Nf3]
  print(moves[0]);         // e4
  print(moves.length);     // 3
  print(moves.contains('e5')); // true
  moves.removeAt(0);
  print(moves.first);      // e5
  moves.insert(0, 'd4');
  print(moves);            // [d4, e5, Nf3]
}
~~~

### Set: unique items
~~~dart
void main() {
  var seen = <String>{'e4', 'd4'};
  print(seen.add('e4'));   // false: already there
  print(seen.add('c4'));   // true
  print(seen);             // {e4, d4, c4}
  print(seen.length);      // 3
}
~~~

### Map: keys to values
~~~dart
void main() {
  var values = <String, int>{'Pawn': 1, 'Knight': 3};
  values['Rook'] = 5;               // add or replace
  print(values['Knight']);          // 3
  print(values['King']);            // null: no such key
  print(values.containsKey('Rook')); // true
  for (var entry in values.entries) {
    print('${"${"}entry.key}: ${"${"}entry.value}');
  }
  // Pawn: 1
  // Knight: 3
  // Rook: 5
}
~~~
Reading «values['King']» gives «int?», because the key might be missing. Use «?? 0» or check first.

Dart's default sets and maps **remember insertion order**, so they print and loop in the order you added things.

### A trap: {} is a Map
«var x = {};» creates an empty **Map**, not a Set. For an empty set write «<String>{}» or «Set<String>()».

### Fixed and constant collections
«const [1, 2, 3]» cannot be changed at all: «add» throws an «UnsupportedError» at run time. A «final» list can still be changed; only the variable cannot point somewhere else.`,
        m: ['Writing «var s = {};» for an empty set. It is a Map; use «<int>{}».', 'Forgetting that «map[key]» is nullable. Handle the null with ?? or a check.', 'Thinking «final list = [1]» cannot change. final fixes the variable, not the contents; use const or List.unmodifiable for that.', 'Reading past the end of a list: «list[list.length]» throws a RangeError.'],
        s: 'List is an ordered, indexable sequence; Set keeps unique items; Map links keys to values. Write the element types in angle brackets (<String>[], <String, int>{}). Default sets and maps keep insertion order. map[key] returns a nullable value, {} is an empty Map, and const collections cannot be modified.',
        p: { task: 'Make a Map from piece name to value, add the Queen (9), then loop over the entries and print the total value of one of each piece.' },
        q: [
          {
            k: 'out',
            code: R`void main() {
  var pieces = ['K', 'Q'];
  pieces.add('R');
  pieces.add('Q');
  print(pieces.length);
  print(pieces.toSet().length);
}`,
            o: ['4\n3', '3\n3', '4\n4', '3\n4'],
            a: 0,
            e: 'The list holds K, Q, R, Q (4 items); as a set the duplicate Q is removed, leaving 3.'
          },
          { k: 'mc', q: 'What does «var x = {};» create?', o: ['An empty Map', 'An empty Set', 'An empty List', 'A compile error'], a: 0, e: 'Empty braces default to a Map literal. Use <T>{} for a Set.' },
          { k: 'mc', q: 'What type does «scores[\'Ada\']» have when scores is a Map<String, int>?', o: ['int?', 'int', 'String', 'bool'], a: 0, e: 'The key may be absent, so the [] operator returns a nullable value.' },
          { k: 'fill', q: 'Add an item to the end of the list.', code: R`var moves = <String>[];
moves.___('e4');`, a: ['add'], e: 'List.add appends one item.' },
          {
            k: 'bug',
            code: R`void main() {
  var squares = <String>{};
  squares.add('e4');
  var count = squares['e4'];
  print(count);
}`,
            a: 4,
            e: 'A Set has no [] operator; it cannot be indexed. Check membership with contains instead.',
            fix: R`  var count = squares.contains('e4');`
          }
        ]
      },
      {
        t: 'Solving problems step by step',
        b: R`
Good programmers do not start by typing. Like planning a chess move, they think first.

1. **Understand** the problem. What goes in? What comes out? Try a small example by hand.
2. **Plan** the steps in plain words.
3. **Write** small pieces and run them often.
4. **Test** with normal cases and edge cases (empty list, zero, negative numbers).

### Example: the highest score
Plan: start with the first score as the best, look at each other score, keep the bigger one.

~~~dart
int highest(List<int> scores) {
  var best = scores[0];
  for (final s in scores) {
    if (s > best) best = s;
  }
  return best;
}

void main() {
  print(highest([3, 9, 4])); // 9
  print(highest([-5, -2]));  // -2
}
~~~
Edge case: an empty list would crash at «scores[0]». A real version should check «scores.isEmpty» first.

### Example: counting
Plan: make a map, and for each item add one to its count.

~~~dart
void main() {
  var moves = ['e4', 'd4', 'e4', 'c4', 'e4'];
  var counts = <String, int>{};
  for (final m in moves) {
    counts[m] = (counts[m] ?? 0) + 1;
  }
  print(counts); // {e4: 3, d4: 1, c4: 1}
}
~~~

### Example: FizzBuzz
The classic interview warm-up: for 1 to 15 print "Fizz" for multiples of 3, "Buzz" for multiples of 5, "FizzBuzz" for both, otherwise the number.

~~~dart
void main() {
  for (var i = 1; i <= 15; i++) {
    var line = switch ((i % 3, i % 5)) {
      (0, 0) => 'FizzBuzz',
      (0, _) => 'Fizz',
      (_, 0) => 'Buzz',
      _ => '$i',
    };
    print(line);
  }
}
~~~
The switch above matches a **record** «(i % 3, i % 5)»; you will meet records properly at Bishop rank. An if/else chain works too, as long as you check "both" first.`,
        m: ['Coding before understanding the problem. Work one small example by hand first.', 'Checking for 3 before checking for both 3 and 5 in FizzBuzz, so "FizzBuzz" never appears.', 'Forgetting edge cases such as an empty list or a negative number.'],
        s: 'Solve problems by understanding the input and output, planning in plain words, coding in small steps and testing normal and edge cases. Common patterns are keeping a running best, counting with a map (counts[k] = (counts[k] ?? 0) + 1) and checking the most specific condition first.',
        p: { task: 'Write «String reverse(String s)» that returns the text backwards, and «bool isPalindrome(String s)» that uses it. Test with "level" and "chess".', code: R`String reverse(String s) {
  var result = '';
  // build result from the last character to the first
  return result;
}

void main() {
  print(reverse('knight')); // thgink
}` },
        q: [
          {
            k: 'out',
            code: R`void main() {
  var words = ['pawn', 'rook', 'pawn'];
  var counts = <String, int>{};
  for (final w in words) {
    counts[w] = (counts[w] ?? 0) + 1;
  }
  print(counts);
}`,
            o: ['{pawn: 2, rook: 1}', '{rook: 1, pawn: 2}', '{pawn: 1, rook: 1, pawn: 1}', '[pawn: 2, rook: 1]'],
            a: 0,
            e: 'pawn is counted twice and rook once; Dart maps keep insertion order, so pawn comes first.'
          },
          { k: 'mc', q: 'In FizzBuzz, which condition must be checked first?', o: ['Divisible by both 3 and 5', 'Divisible by 3', 'Divisible by 5', 'The order does not matter'], a: 0, e: 'A multiple of 15 is also a multiple of 3, so checking 3 first would print Fizz.' },
          { k: 'mc', q: 'Which input is a typical edge case for a function that finds the largest number in a list?', o: ['An empty list', 'A list of three numbers', 'A sorted list', 'A list of even numbers'], a: 0, e: 'Empty input often breaks code that reads the first element.' },
          { k: 'fill', q: 'Count an item, treating a missing key as 0.', code: R`counts[m] = (counts[m] ___ 0) + 1;`, a: ['??'], e: 'counts[m] is null for a new key, so ?? 0 starts the count.' },
          {
            k: 'bug',
            code: R`int sumList(List<int> nums) {
  var sum = 0;
  for (final n in nums) {
    sum = n;
  }
  return sum;
}`,
            a: 4,
            e: 'sum = n replaces the total instead of adding to it, so the function returns only the last number.',
            fix: R`    sum += n;`
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`void main() {
  var x = 7;
  var label = x % 2 == 0 ? 'even' : 'odd';
  print(label);
}`,
        o: ['odd', 'even', 'true', '1'],
        a: 0,
        e: '7 % 2 is 1, so the condition is false and odd is chosen.'
      },
      {
        k: 'out',
        code: R`void main() {
  for (var i = 0; i < 5; i++) {
    if (i == 3) break;
    print(i);
  }
}`,
        o: ['0\n1\n2', '0\n1\n2\n3', '1\n2\n3', '0\n1\n2\n4'],
        a: 0,
        e: 'The loop prints 0, 1 and 2, then break stops it when i is 3.'
      },
      {
        k: 'out',
        code: R`int Function(int) multiplier(int m) => (int x) => x * m;

void main() {
  var triple = multiplier(3);
  print(triple(5));
}`,
        o: ['15', '8', '35', '3'],
        a: 0,
        e: 'multiplier returns a closure that remembers m = 3, so triple(5) is 15.'
      },
      {
        k: 'out',
        code: R`void main() {
  var stock = <String, int>{'pawn': 8};
  stock['rook'] = 2;
  stock['pawn'] = 7;
  print(stock);
}`,
        o: ['{pawn: 7, rook: 2}', '{pawn: 8, rook: 2, pawn: 7}', '{rook: 2, pawn: 7}', '{pawn: 8, rook: 2}'],
        a: 0,
        e: 'Assigning to an existing key replaces its value and keeps its position.'
      },
      { k: 'mc', q: 'Which statement about switch expressions is true?', o: ['They must cover every possible value', 'They need break after each arm', 'They cannot return Strings', 'They were removed in Dart 3'], a: 0, e: 'Switch expressions (added in Dart 3) must be exhaustive.' },
      { k: 'mc', q: 'What does a while loop do when its condition is false at the start?', o: ['Skips the body entirely', 'Runs the body once', 'Throws an error', 'Runs forever'], a: 0, e: 'while checks first, so the body may run zero times.' },
      { k: 'mc', q: 'Which declaration makes «colour» an optional named parameter that may be null?', o: ['void f({String? colour})', 'void f([required String colour])', 'void f(String colour?)', 'void f({String colour})'], a: 0, e: 'A named parameter without required or a default must have a nullable type.' },
      { k: 'mc', q: 'Which collection keeps only unique values?', o: ['Set', 'List', 'Map values', 'String'], a: 0, e: 'Adding a duplicate to a Set has no effect.' },
      { k: 'fill', q: 'Write the catch-all arm of the switch expression.', code: R`var name = switch (n) {
  1 => 'one',
  ___ => 'many',
};`, a: ['_'], e: 'The wildcard _ matches any value.' },
      { k: 'fill', q: 'Make an empty Set of strings.', code: R`var seen = <String>___;`, a: ['{}'], e: '<String>{} is an empty Set; plain {} would be a Map.' },
      { k: 'fill', q: 'Declare a function type parameter: a function from int to bool.', code: R`void check(bool ___(int) test) {}`, a: ['Function'], e: 'bool Function(int) is the type of a function taking int and returning bool.' },
      {
        k: 'bug',
        code: R`void main() {
  var i = 0;
  while (i < 3) {
    print(i);
  }
}`,
        a: 4,
        e: 'i never changes, so the loop never ends. Increase it inside the loop.',
        fix: R`    print(i++);`
      },
      {
        k: 'bug',
        code: R`void main() {
  var ranks = [8, 3, 5];
  print(ranks.sort());
}`,
        a: 3,
        e: 'List.sort sorts in place and returns void, and a void result cannot be passed to print. Sort first, then print the list.',
        fix: R`  ranks.sort(); print(ranks);`
      },
      {
        k: 'bug',
        code: R`void play(String white, {required String black}) {
  print('$white - $black');
}

void main() {
  play('Ada', 'Alan');
}`,
        a: 6,
        e: 'black is a named parameter, so it must be passed as black: ....',
        fix: R`  play('Ada', black: 'Alan');`
      }
    ]
  });
})();
