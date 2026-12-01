/* Dart — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('dart', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Futures, async and await',
        b: R`
Reading a file, calling a server or waiting for a timer takes time. Instead of freezing the program, Dart gives you a **Future**: a promise of a value that will arrive later.

~~~dart
Future<int> fetchRating(String player) async {
  await Future.delayed(Duration(milliseconds: 200)); // pretend to call a server
  return 1850;
}

Future<void> main() async {
  print('Looking up...');
  var rating = await fetchRating('Ada');   // wait here without blocking the program
  print('Rating: $rating');
}
// Looking up...
// Rating: 1850
~~~

- A function marked «async» always returns a «Future». «return 1850» completes a «Future<int>».
- «await» pauses **this function** until the future completes, while the rest of the program (other events, the UI) keeps running.
- You can only use «await» inside an «async» function. «main» itself can be «Future<void> main() async».

### An async function starts synchronously
The body runs straight away until the first «await»; only then does the caller continue:

~~~dart
Future<void> work() async {
  print('2');
  await Future.delayed(Duration.zero);
  print('4');
}

void main() {
  print('1');
  work();          // not awaited
  print('3');
}
// 1 2 3 4 (one per line)
~~~

### Errors
A failed future is handled with ordinary «try» / «catch» around the «await»:

~~~dart
Future<String> loadGame(int id) async {
  if (id < 0) throw FormatException('bad id');
  return 'game $id';
}

Future<void> main() async {
  try {
    print(await loadGame(-1));
  } on FormatException catch (e) {
    print('Failed: ${"${"}e.message}');   // Failed: bad id
  }
}
~~~

### Waiting for several at once
«await a; await b;» runs them **one after another**. To run them **concurrently**, start both and wait together:

~~~dart
import 'dart:async';   // for the .wait extension on records

Future<int> slow(int v) => Future.delayed(Duration(milliseconds: 100), () => v);

Future<void> main() async {
  var results = await Future.wait([slow(1), slow(2)]);  // about 100 ms, not 200
  print(results);                                       // [1, 2] (in order)

  var (a, b) = await (slow(3), slow(4)).wait;           // Dart 3 records
  print(a + b);                                         // 7
}
~~~

Forgetting «await» is a classic bug: the code carries on before the work is done, and errors go unnoticed. The «unawaited_futures» and «discarded_futures» lints catch it, and «unawaited(f)» from «dart:async» marks the rare case where you mean it.`,
        m: ['Forgetting await, so the next line runs before the result exists and errors are lost.', 'Awaiting independent futures one by one, which makes them run in sequence. Use Future.wait or (a, b).wait.', 'Using .then chains inside async functions. async/await is clearer and works with try/catch.'],
        s: 'A Future is a value that arrives later. async functions return Futures, run synchronously until the first await, and use try/catch for failures. await pauses only the current function. Run independent work concurrently with Future.wait or Dart 3 record .wait, and use the unawaited_futures lint to catch forgotten awaits.',
        p: { task: 'Write «Future<String> fetchOpening(int id)» that waits 300 ms and returns a name. Fetch three openings first one by one, then with Future.wait, timing both with a Stopwatch.' },
        q: [
          {
            k: 'out',
            code: R`Future<int> twice(int x) async => x * 2;

Future<void> main() async {
  print('a');
  var v = await twice(21);
  print(v);
  print('b');
}`,
            o: ['a\n42\nb', 'a\nb\n42', '42\na\nb', "a\nInstance of 'Future<int>'\nb"],
            a: 0,
            e: 'await waits for twice to complete before the next line runs.'
          },
          {
            k: 'out',
            code: R`Future<void> work() async {
  print('2');
  await Future.delayed(Duration.zero);
  print('4');
}

void main() {
  print('1');
  work();
  print('3');
}`,
            o: ['1\n2\n3\n4', '1\n3\n2\n4', '1\n2\n4\n3', '1\n3\n4\n2'],
            a: 0,
            e: 'work runs synchronously until its first await (printing 2), then main continues (3), and later the rest of work runs (4).'
          },
          { k: 'mc', q: 'What does an async function always return?', o: ['A Future', 'A Stream', 'void', 'An int'], a: 0, e: 'Even return 5 in an async function produces Future<int>.' },
          { k: 'mc', q: 'How do you run two independent futures concurrently and wait for both?', o: ['Future.wait([a, b]) or (a, b).wait', 'await a; await b;', 'a.then(b)', 'Isolate.run(a, b)'], a: 0, e: 'Starting both before waiting lets them overlap.' },
          { k: 'fill', q: 'Mark the function so it can use await.', code: R`Future<void> load() ___ {
  var text = await readFile();
  print(text);
}`, a: ['async'], e: 'async goes after the parameter list.' },
          {
            k: 'bug',
            code: R`Future<int> score() async => 3;

void main() {
  int s = await score();
  print(s);
}`,
            a: 3,
            e: 'await is only allowed in an async function, so main must be marked async (and return a Future).',
            fix: R`Future<void> main() async {`
          }
        ]
      },
      {
        t: 'Streams and async generators',
        b: R`
A **Future** gives one value later. A **Stream** gives **many** values over time: clock ticks, moves from an online game, lines of a file, button presses.

### Reading a stream with await for
~~~dart
Stream<int> countdown(int from) async* {
  for (var i = from; i > 0; i--) {
    await Future.delayed(Duration(milliseconds: 100));
    yield i;                       // send the next value
  }
}

Future<void> main() async {
  await for (final n in countdown(3)) {
    print(n);
  }
  print('Flag!');
}
// 3 2 1 Flag! (one per line)
~~~
- «async*» makes an **async generator**: a function that returns a Stream.
- «yield» emits one value; «yield*» emits every value of another stream.
- «await for» loops over the values as they arrive and ends when the stream is done.

### Transforming streams
Streams have methods like iterables: «map», «where», «take», «toList», «first»…

~~~dart
Future<void> main() async {
  var moves = Stream.fromIterable(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5']);
  var knightMoves = await moves
      .where((m) => m.startsWith('N'))
      .toList();
  print(knightMoves);   // [Nf3, Nc6]
}
~~~

### listen and StreamController
«listen» registers callbacks and returns a **StreamSubscription** you must «cancel» when you are done. A **StreamController** lets you push values into a stream yourself:

~~~dart
import 'dart:async';

Future<void> main() async {
  var controller = StreamController<String>();
  var sub = controller.stream.listen(
    (move) => print('Move: $move'),
    onDone: () => print('Game over'),
  );
  controller.add('e4');
  controller.add('c5');
  await controller.close();    // completes after the listener has seen everything
  await sub.cancel();
}
// Move: e4
// Move: c5
// Game over
~~~
Most streams are **single-subscription** (one listener). «StreamController.broadcast()» allows many listeners, but late listeners miss earlier events.

### Synchronous generators
«sync*» with «yield» builds a lazy **Iterable** the same way:
~~~dart
Iterable<String> squaresOfFile(String f) sync* {
  for (var r = 1; r <= 8; r++) yield '$f$r';
}
// squaresOfFile('a').take(3).toList() → [a1, a2, a3]
~~~`,
        m: ['Listening twice to a single-subscription stream, which throws a StateError ("Stream has already been listened to").', 'Never cancelling a StreamSubscription in a long-lived app or widget, which leaks memory and keeps work running.', 'Using async (not async*) for a function that yields. Generators need async* or sync*.'],
        s: 'Streams deliver many values over time. Write them with async* and yield (yield* to forward another stream), read them with await for or listen (cancel the subscription!), and transform them with map, where, take and toList. StreamController pushes values manually; broadcast streams allow several listeners. sync* builds lazy Iterables.',
        p: { task: 'Write «Stream<int> clock(int seconds)» with async* that yields the remaining seconds every 100 ms. Use await for to print them, and stop early with break when 2 seconds remain.' },
        q: [
          {
            k: 'out',
            code: R`Stream<int> nums() async* {
  yield 1;
  yield 2;
  yield 3;
}

Future<void> main() async {
  var total = 0;
  await for (final n in nums()) {
    total += n;
  }
  print(total);
}`,
            o: ['6', '3', '123', '0'],
            a: 0,
            e: 'await for receives 1, 2 and 3, and the loop ends when the stream closes: 1 + 2 + 3 = 6.'
          },
          { k: 'mc', q: 'What is the difference between a Future and a Stream?', o: ['A Future gives one value; a Stream gives many over time', 'A Stream is faster', 'A Future can only hold ints', 'There is no difference'], a: 0, e: 'Think one letter versus a newsletter subscription.' },
          { k: 'mc', q: 'What happens if you listen twice to a single-subscription stream?', o: ['A StateError is thrown', 'Both listeners receive every event', 'The second listener is ignored silently', 'The stream restarts'], a: 0, e: 'Single-subscription streams allow one listener; use a broadcast stream for more.' },
          { k: 'fill', q: 'Make this function an async generator.', code: R`Stream<String> ticks() ___ {
  yield 'tick';
}`, a: ['async*'], e: 'async* functions return Streams and may use yield.' },
          {
            k: 'bug',
            code: R`Iterable<int> evens(int max) {
  for (var i = 0; i <= max; i += 2) {
    yield i;
  }
}`,
            a: 1,
            e: 'yield is only allowed in a generator. Mark the function sync* to return a lazy Iterable.',
            fix: R`Iterable<int> evens(int max) sync* {`
          }
        ]
      },
      {
        t: 'The event loop and microtasks',
        b: R`
Each Dart program (each **isolate**, see the next lesson) runs on **one thread** with an **event loop**. This explains exactly when async code runs.

### Two queues
1. First, the current synchronous code runs to the end.
2. Then the loop empties the **microtask queue** completely: tiny follow-up jobs such as finishing a completed future's callbacks, «scheduleMicrotask» and «Future.microtask».
3. Then it takes **one** item from the **event queue** (timers, I/O, user input, «Future(...)», «Future.delayed»), runs it, and goes back to step 2.

~~~dart
import 'dart:async';

void main() {
  print('A');
  Future(() => print('B'));               // event queue
  scheduleMicrotask(() => print('C'));    // microtask queue
  Future.microtask(() => print('D'));     // microtask queue
  print('E');
}
// A E C D B
~~~
Synchronous code first (A, E), then all microtasks in order (C, D), then the event (B).

### Do not block the loop
Because there is only one thread, a long **synchronous** computation blocks everything else: timers fire late, and in Flutter the UI freezes (called **jank**: a 60 Hz screen needs a new frame about every 16 ms).

~~~dart
void main() {
  var sw = Stopwatch()..start();
  Future.delayed(Duration(milliseconds: 10), () {
    print('Timer fired after ${"${"}sw.elapsedMilliseconds} ms'); // far more than 10
  });
  var sum = 0;
  for (var i = 0; i < 500000000; i++) {   // busy work blocks the loop
    sum += i % 3;
  }
  print('Busy loop done: $sum');
}
~~~
The timer **cannot** interrupt the loop; it waits until main finishes. Fix heavy work by moving it to another isolate, or by splitting it into chunks with «await Future.delayed(Duration.zero)» between them.

### async is not parallel
«async» and «await» give **concurrency** (interleaving waits) on one thread, not **parallelism** (several CPU cores at once). Waiting for the network is cheap; crunching numbers is not.`,
        m: ['Believing async code runs on another thread. Within one isolate everything shares a single thread.', 'Scheduling endless microtasks, which starve the event queue so timers and I/O never run.', 'Doing heavy JSON parsing or image work on the main isolate in Flutter, causing jank.'],
        s: 'Each isolate has one thread and an event loop: synchronous code runs first, then the whole microtask queue (scheduleMicrotask, Future.microtask, future callbacks), then one event (timers, I/O, Future(...)) at a time. Long synchronous work blocks everything, causing late timers and UI jank. async gives concurrency, not parallelism.',
        p: { task: 'Predict, then check with dart run, the output order of a program mixing print, Future(), Future.delayed(Duration.zero), scheduleMicrotask and Future.value(1).then(...).' },
        q: [
          {
            k: 'out',
            code: R`import 'dart:async';

void main() {
  print('A');
  Future(() => print('B'));
  scheduleMicrotask(() => print('C'));
  Future.microtask(() => print('D'));
  print('E');
}`,
            o: ['A\nE\nC\nD\nB', 'A\nB\nC\nD\nE', 'A\nE\nB\nC\nD', 'A\nC\nD\nE\nB'],
            a: 0,
            e: 'Synchronous prints first (A, E), then the microtask queue in order (C, D), then the event queue (B).'
          },
          { k: 'mc', q: 'Which queue does the event loop empty completely before taking the next event?', o: ['The microtask queue', 'The event queue', 'The isolate queue', 'The timer queue'], a: 0, e: 'All pending microtasks run before the next event.' },
          { k: 'mc', q: 'A Flutter app freezes while parsing a 50 MB JSON file. Why?', o: ['The parsing runs synchronously on the main isolate and blocks the event loop', 'JSON is not supported in Flutter', 'The garbage collector is disabled', 'await always freezes the UI'], a: 0, e: 'Long synchronous work prevents frames from being drawn; move it to another isolate.' },
          { k: 'fill', q: 'Queue a function to run as a microtask.', code: R`import 'dart:async';

void main() {
  ___(() => print('soon'));
}`, a: ['scheduleMicrotask', 'Future.microtask'], e: 'scheduleMicrotask (or Future.microtask) adds to the microtask queue.' },
          {
            k: 'bug',
            code: R`import 'dart:async';

void spin() {
  scheduleMicrotask(spin);
}

void main() {
  Timer(Duration(seconds: 1), () => print('tick'));
  spin();
}`,
            a: 4,
            e: 'spin keeps adding a new microtask forever. The microtask queue is never empty, so the timer event never runs. Use an event (Timer or Future) instead.',
            fix: R`  Timer.run(spin);`
          }
        ]
      },
      {
        t: 'Isolates: real parallelism',
        b: R`
To use several CPU cores, Dart uses **isolates**. An isolate is like a separate little Dart world: it has **its own memory** and **its own event loop**. Isolates do not share variables; they communicate by sending **messages**. That rules out a whole class of bugs (data races on shared memory) that threads in other languages suffer from.

### Isolate.run: the easy way (Dart 2.19+)
~~~dart
import 'dart:isolate';

int countPrimes(int limit) {
  var count = 0;
  for (var n = 2; n <= limit; n++) {
    var prime = true;
    for (var d = 2; d * d <= n; d++) {
      if (n % d == 0) { prime = false; break; }
    }
    if (prime) count++;
  }
  return count;
}

Future<void> main() async {
  // runs on another core; the main isolate stays responsive
  var primes = await Isolate.run(() => countPrimes(100));
  print(primes);   // 25
}
~~~
«Isolate.run» starts an isolate, runs the function, sends back the result and shuts the isolate down. In Flutter, the «compute» function does the same job.

### Memory is not shared
~~~dart
import 'dart:isolate';

var counter = 0;

Future<void> main() async {
  var inside = await Isolate.run(() {
    counter += 10;          // changes the other isolate's copy
    return counter;
  });
  print('$inside $counter'); // 10 0
}
~~~
The worker has its own «counter». Messages (arguments and results) are **copied** between isolates, so sending a huge object costs time. Returning the result with «Isolate.exit» (which «Isolate.run» uses) can hand it over without a copy.

### Long-lived workers: ports
For a worker that handles many jobs, use «Isolate.spawn» with a **ReceivePort** (an inbox) and a **SendPort** (the address of an inbox):

~~~dart
import 'dart:isolate';

void worker(SendPort replyTo) {
  replyTo.send('ready');
}

Future<void> main() async {
  var inbox = ReceivePort();
  await Isolate.spawn(worker, inbox.sendPort);
  print(await inbox.first);   // ready
}
~~~

Isolates are for **CPU-heavy** work (parsing, image processing, chess engine search). For waiting on network or files, plain async is enough. On the web (JavaScript builds) isolates are not available; web code uses Web Workers instead.`,
        m: ['Using an isolate for I/O waits. async already handles that cheaply; isolates cost startup time and memory.', 'Expecting a global variable changed in a worker isolate to change in the main isolate. Memory is never shared.', 'Sending huge objects back and forth; messages are copied. Send only what is needed.'],
        s: 'Isolates give real parallelism: each has its own memory and event loop and they communicate only by messages (copied, except results handed over by Isolate.exit). Use Isolate.run (Dart 2.19+) or Flutter\'s compute for one-off CPU-heavy jobs, and Isolate.spawn with ReceivePort/SendPort for long-lived workers. Do not use isolates just to wait for I/O.',
        p: { task: 'Compute how many of the numbers 1..5,000,000 have a digit sum divisible by 7, first on the main isolate and then with Isolate.run. Show that a Timer printing every 100 ms keeps running only in the second version.' },
        q: [
          {
            k: 'out',
            code: R`import 'dart:isolate';

int sumTo(int n) {
  var t = 0;
  for (var i = 1; i <= n; i++) {
    t += i;
  }
  return t;
}

Future<void> main() async {
  var r = await Isolate.run(() => sumTo(100));
  print(r);
}`,
            o: ['5050', '100', '0', "Instance of 'Future<int>'"],
            a: 0,
            e: 'The worker computes 1 + 2 + … + 100 = 5050 and the awaited result comes back to main.'
          },
          { k: 'mc', q: 'How do Dart isolates share data?', o: ['By sending messages; they do not share memory', 'Through shared global variables', 'Through locks and mutexes', 'They cannot exchange data at all'], a: 0, e: 'Each isolate has its own heap; communication is via ports.' },
          { k: 'mc', q: 'Which task benefits most from Isolate.run?', o: ['Parsing a very large JSON file', 'Waiting for an HTTP response', 'Reading a small config file', 'Printing a message'], a: 0, e: 'CPU-heavy work benefits; I/O waits are already non-blocking with async.' },
          { k: 'fill', q: 'Run the function on another isolate and await the result.', code: R`var n = await Isolate.___(() => heavyWork());`, a: ['run'], e: 'Isolate.run spawns, runs, returns and exits.' },
          {
            k: 'bug',
            code: R`import 'dart:isolate';

int square(int n) => n * n;

void main() {
  var r = Isolate.run(() => square(7));
  print(r + 1);
}`,
            a: 6,
            e: 'Isolate.run returns a Future<int>, so r + 1 does not compile. Await it (and make main async).',
            fix: R`  var r = await Isolate.run(() => square(7)); // with Future<void> main() async`
          }
        ]
      },
      {
        t: 'Generics in depth',
        b: R`
**Generics** let one piece of code work with many types while staying type-safe. You already use them: «List<int>», «Map<String, Player>», «Future<String>».

### Generic classes and functions
~~~dart
class Pair<A, B> {
  final A first;
  final B second;
  const Pair(this.first, this.second);
  Pair<B, A> swap() => Pair(second, first);
  @override
  String toString() => '<$first, $second>';
}

T firstOr<T>(List<T> items, T fallback) => items.isEmpty ? fallback : items.first;

void main() {
  var p = Pair('Ada', 1500);          // inferred Pair<String, int>
  print(p.swap());                    // <1500, Ada>
  print(firstOr(<String>[], 'none')); // none
  print(firstOr([7, 8], 0));          // 7
}
~~~

### Bounds
«T extends num» means T must be «num» or a subtype, so you may use number operations:

~~~dart
T biggest<T extends num>(List<T> xs) =>
    xs.reduce((a, b) => a > b ? a : b);

class Leaderboard<P extends Comparable<P>> {
  final _items = <P>[];
  void add(P p) => _items..add(p)..sort();
  P get top => _items.last;
}

void main() {
  print(biggest([3, 11, 7]));     // 11
  var board = Leaderboard<String>()..add('Carlsen')..add('Anand');
  print(board.top);               // Carlsen
}
~~~

### Reified generics
Unlike Java, Dart keeps type arguments at run time (**reified generics**):

~~~dart
void main() {
  var names = <String>['Ada'];
  print(names is List<String>);  // true
  print(names is List<int>);     // false
  Object o = <int>[1, 2];
  if (o is List<int>) print(o.length); // 2, and o is promoted to List<int>
}
~~~

### Covariance: a sharp edge
Dart treats «List<int>» as a subtype of «List<Object>» (generics are **covariant**). That is convenient, but writing through the wider type is checked only at run time:

~~~dart
void main() {
  List<Object> things = <int>[1, 2];
  things.add('three');   // compiles, but throws a TypeError at run time
}
~~~
Keep collections typed precisely and you will rarely hit this.`,
        m: ['Using dynamic instead of a type parameter, losing all type checking.', 'Forgetting a bound: «T max<T>(T a, T b) => a > b ? a : b» does not compile because T might not have >. Add «T extends num» or «T extends Comparable<T>».', 'Adding to a list through a wider type (List<Object>) and getting a TypeError at run time because the real list is List<int>.'],
        s: 'Generics (class Pair<A, B>, T firstOr<T>(…)) give reusable, type-safe code, usually with type arguments inferred. Bounds (T extends num, P extends Comparable<P>) unlock operations on T. Dart generics are reified (is List<String> works at run time) and covariant, so writes through a wider static type are checked at run time.',
        p: { task: 'Write a generic class «Cache<K, V>» with «V getOrCompute(K key, V Function() compute)». Use it with String keys and int values, and print how many times compute was actually called.' },
        q: [
          {
            k: 'out',
            code: R`T pick<T>(bool first, T a, T b) => first ? a : b;

void main() {
  print(pick(true, 'rook', 'bishop'));
  print(pick(false, 1, 2));
}`,
            o: ['rook\n2', 'bishop\n1', 'rook\n1', 'true\nfalse'],
            a: 0,
            e: 'T is inferred as String for the first call and int for the second; the bool chooses which argument comes back.'
          },
          { k: 'mc', q: 'What does «T extends num» do?', o: ['Restricts T to num or its subtypes so number operators can be used', 'Makes T nullable', 'Converts T to a number at run time', 'Declares a subclass of num'], a: 0, e: 'A bound limits which types may be used and what you may do with T.' },
          { k: 'mc', q: 'What does «<int>[1] is List<String>» evaluate to in Dart?', o: ['false, because generics are reified', 'true, because types are erased', 'A compile error', 'null'], a: 0, e: 'Dart keeps type arguments at run time, unlike Java\'s erasure.' },
          { k: 'fill', q: 'Declare a generic function with type parameter T.', code: R`T identity___(T value) => value;`, a: ['<T>'], e: 'Type parameters go in angle brackets after the function name.' },
          {
            k: 'bug',
            code: R`T larger<T>(T a, T b) {
  return a > b ? a : b;
}

void main() {
  print(larger(3, 9));
}`,
            a: 1,
            e: 'An unbounded T has no > operator, so the comparison does not compile. Bound T to num.',
            fix: R`T larger<T extends num>(T a, T b) {`
          }
        ]
      },
      {
        t: 'Extension types, operators and callable objects',
        b: R`
### Operator overloading
Classes can define operators such as «+», «-», «*», «<», «==» and «[]»:

~~~dart
class Material {
  final int points;
  const Material(this.points);
  Material operator +(Material other) => Material(points + other.points);
  bool operator >(Material other) => points > other.points;
  @override
  String toString() => '$points pts';
}

class Board {
  final _squares = List<String>.filled(64, '.');
  String operator [](int i) => _squares[i];
  void operator []=(int i, String piece) => _squares[i] = piece;
}

void main() {
  print(const Material(9) + const Material(5));   // 14 pts
  print(const Material(3) > const Material(5));   // false
  var b = Board();
  b[4] = 'K';
  print(b[4]);                                    // K
}
~~~

### Callable objects and typedefs
A class with a «call» method can be used like a function. A **typedef** gives a function type a name:

~~~dart
typedef Evaluator = int Function(String position);

class Multiplier {
  final int factor;
  Multiplier(this.factor);
  int call(int x) => x * factor;
}

int evaluate(String pos, Evaluator f) => f(pos);

void main() {
  var triple = Multiplier(3);
  print(triple(4));                         // 12
  print(evaluate('start', (p) => p.length)); // 5
}
~~~

### Extension types (Dart 3.3+)
An **extension type** wraps an existing type with a new, compile-time-only interface. At run time it is just the underlying value, so it costs **nothing** (no extra object), but the compiler stops you mixing it up with plain values:

~~~dart
extension type SquareIndex(int value) {
  String get name => '${"${"}'abcdefgh'[value % 8]}${"${"}value ~/ 8 + 1}';
  bool get isLight => (value % 8 + value ~/ 8).isOdd;
}

void showSquare(SquareIndex s) => print(s.name);

void main() {
  var e2 = SquareIndex(12);
  showSquare(e2);              // e2
  // showSquare(12);           // Error: The argument type 'int' can't be assigned to the parameter type 'SquareIndex'.
  print(e2.value);             // 12
}
~~~
Extension types are used for **type-safe IDs**, units and especially for **JavaScript interop** («package:web» and «dart:js_interop» model browser objects as extension types). Because they vanish at run time, «is» checks and casts see the underlying type: they are a static tool, not a security boundary.

### late: lazy initialisation
«late final» fields are computed the first time they are read:
~~~dart
class Engine {
  late final String book = _loadOpeningBook();  // runs only if book is used
  String _loadOpeningBook() => 'loaded';
}
~~~`,
        m: ['Overloading operators with surprising meanings (+ that deletes things). Operators should behave as readers expect.', 'Relying on an extension type to hide or protect a value at run time. It is erased; a cast gets around it.', 'Reading a late variable before it is assigned, which throws a LateInitializationError.'],
        s: 'Classes can overload operators (+, >, ==, [] and []=). A call method makes an object callable, and typedef names a function type. Extension types (Dart 3.3+) give a zero-cost, compile-time-only wrapper around a value, used for type-safe IDs and JavaScript interop. late defers initialisation until first use and throws if read too early.',
        p: { task: 'Make an extension type «Centipawns(int value)» with a getter «pawns» returning a double and an operator + that returns Centipawns. Show that passing a plain int where Centipawns is required does not compile.' },
        q: [
          {
            k: 'out',
            code: R`class Adder {
  final int n;
  Adder(this.n);
  int call(int x) => x + n;
}

void main() {
  var addFive = Adder(5);
  print(addFive(10));
}`,
            o: ['15', '5', '10', "Instance of 'Adder'"],
            a: 0,
            e: 'Calling the object invokes its call method: 10 + 5.'
          },
          { k: 'mc', q: 'What exists at run time for a value of an extension type?', o: ['Only the underlying representation value', 'A wrapper object', 'A copy of the value in a new isolate', 'A JavaScript object'], a: 0, e: 'Extension types are erased; they are a compile-time view of the representation type.' },
          { k: 'mc', q: 'Which Dart version introduced extension types?', o: ['Dart 3.3', 'Dart 2.0', 'Dart 1.0', 'Dart 2.7'], a: 0, e: 'Extension types became stable in Dart 3.3 (2024). Extension methods came earlier, in 2.7.' },
          { k: 'fill', q: 'Give the function type a name.', code: R`___ Scorer = int Function(String result);`, a: ['typedef'], e: 'typedef creates a type alias.' },
          {
            k: 'bug',
            code: R`class Money {
  final int cents;
  Money(this.cents);
  Money operator +(Money other) => Money(cents - other.cents);
}`,
            a: 4,
            e: 'The + operator subtracts, so a + b gives the wrong result. It must add the cents.',
            fix: R`  Money operator +(Money other) => Money(cents + other.cents);`
          }
        ]
      },
      {
        t: 'Performance, memory and DevTools',
        b: R`
### Measure first
Never guess where time goes. Measure.

~~~dart
void main() {
  var sw = Stopwatch()..start();
  var buffer = StringBuffer();
  for (var i = 0; i < 100000; i++) {
    buffer.write('e4 ');             // StringBuffer: no new String each time
  }
  var text = buffer.toString();
  sw.stop();
  print('${"${"}text.length} chars in ${"${"}sw.elapsedMilliseconds} ms');
}
~~~
For careful micro-benchmarks use «package:benchmark_harness», which warms up the code before measuring. Always benchmark **AOT-compiled** code («dart compile exe») or a Flutter **profile** build: JIT debug mode is much slower and not representative.

### DevTools
**Dart DevTools** is the official suite of debugging and performance tools, opened from VS Code or Android Studio, or with:
~~~bash
dart run --observe bin/main.dart   # start with the VM service enabled
dart devtools                       # open DevTools and paste the service URL
flutter run --profile               # Flutter: profile mode for honest timings
~~~
- **CPU profiler**: which functions take the time (flame chart, bottom-up view).
- **Memory**: heap size over time, allocation tracking, snapshots to compare and find leaks.
- **Performance** (Flutter): frame times; anything above about 16 ms at 60 Hz shows as jank.
- **Debugger**, **Network**, **Logging** and **Inspector** (the Flutter widget tree).

### How Dart manages memory
Dart has a **garbage collector** (GC): you never free memory yourself. The Dart VM's GC is **generational**:
- New objects go to a small **young space**, collected very often and quickly ("most objects die young").
- Survivors move to the **old space**, collected less often with mark-sweep and compaction, mostly concurrently.

Each isolate has its own heap, so one isolate's GC does not stop the others. A **memory leak** in Dart means something still *references* objects you no longer need: an uncancelled StreamSubscription, a listener never removed, a growing static cache.

### Habits that help
~~~dart
import 'dart:typed_data';

void main() {
  // Typed data: compact, fixed-type storage (8 bytes per value here)
  var evals = Float64List(1000);
  evals[0] = 0.35;

  // const objects are created once and shared
  const start = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];

  // Avoid building lists you only loop over once
  var total = start.where((p) => p == 'n').length;  // no toList needed
  print('${"${"}evals.length} $total');                    // 1000 2
}
~~~
In Flutter, «const» widget constructors let the framework skip rebuilding unchanged parts of the tree.`,
        m: ['Benchmarking in JIT debug mode or a Flutter debug build. Use AOT (dart compile exe) or flutter run --profile.', 'Optimising without profiling. The slow part is rarely where you guess.', 'Building long strings with + in a loop instead of StringBuffer.', 'Forgetting to cancel subscriptions and dispose controllers, which keeps objects alive (a leak).'],
        s: 'Measure with Stopwatch, package:benchmark_harness and DevTools (CPU profiler, memory view, Flutter performance view), using AOT or profile builds. Dart\'s VM uses a generational garbage collector with a fast young space and a mostly concurrent old-space collector, per isolate. Leaks come from lingering references. Prefer StringBuffer, typed data, const objects and lazy iterables where they matter.',
        p: { task: 'Write two versions of a function that joins 50,000 move strings: one using + in a loop and one using StringBuffer (or join). Time both with Stopwatch in a «dart compile exe» build, then open the CPU profiler in DevTools on the slower one.' },
        q: [
          {
            k: 'out',
            code: R`void main() {
  var sb = StringBuffer();
  for (var i = 1; i <= 3; i++) {
    sb.write(i);
    sb.write(',');
  }
  print(sb.toString());
}`,
            o: ['1,2,3,', '1,2,3', '123', ',1,2,3'],
            a: 0,
            e: 'Each round writes the number and then a comma, including after 3.'
          },
          { k: 'mc', q: 'Which build should you use to measure the performance of a Flutter app?', o: ['A profile build (flutter run --profile)', 'A debug build', 'DartPad', 'A build with asserts enabled'], a: 0, e: 'Debug builds use JIT and extra checks; profile mode is close to release with profiling enabled.' },
          { k: 'mc', q: 'What usually causes a memory leak in a Dart app?', o: ['Objects still referenced, e.g. an uncancelled subscription', 'Forgetting to call free()', 'Using too many ints', 'Using const'], a: 0, e: 'The GC frees unreachable objects; leaks are unwanted references.' },
          { k: 'fill', q: 'Start the program with the VM service so DevTools can connect.', code: R`dart run ___ bin/main.dart`, a: ['--observe'], e: '--observe enables the VM service and prints its URL.' },
          {
            k: 'bug',
            code: R`void main() {
  var sw = Stopwatch();
  var sum = 0;
  for (var i = 0; i < 1000000; i++) {
    sum += i;
  }
  print('$sum in ${"${"}sw.elapsedMicroseconds} µs');
}`,
            a: 2,
            e: 'The Stopwatch is never started, so it always reports 0. Start it, e.g. with a cascade.',
            fix: R`  var sw = Stopwatch()..start();`
          }
        ]
      },
      {
        t: 'Design patterns and app architecture',
        b: R`
Patterns are reusable answers to common design problems. Dart's features make several of them very short.

### Singleton with a factory constructor
~~~dart
class Settings {
  static final Settings _instance = Settings._();
  factory Settings() => _instance;   // always returns the same object
  Settings._();                      // private named constructor
  int volume = 5;
}

void main() {
  var a = Settings();
  var b = Settings();
  a.volume = 9;
  print(b.volume);          // 9
  print(identical(a, b));   // true
}
~~~
Use singletons sparingly: global state makes testing harder.

### Strategy: pass a function
Because functions are values, the Strategy pattern is often just a parameter:

~~~dart
typedef MovePicker = String Function(List<String> legal);

class Bot {
  final MovePicker pick;
  Bot(this.pick);
  String play(List<String> legal) => pick(legal);
}

void main() {
  var cautious = Bot((moves) => moves.first);
  var bold = Bot((moves) => moves.last);
  print(cautious.play(['e4', 'Qh5']));  // e4
  print(bold.play(['e4', 'Qh5']));      // Qh5
}
~~~

### Dependency injection and the repository pattern
Give a class what it needs through its **constructor** instead of creating it inside. Then tests can pass a fake:

~~~dart
abstract interface class GameRepository {
  Future<List<String>> recentGames(String player);
}

class GameService {
  final GameRepository repo;
  GameService(this.repo);           // injected
  Future<int> countGames(String p) async => (await repo.recentGames(p)).length;
}

class FakeRepo implements GameRepository {
  @override
  Future<List<String>> recentGames(String player) async => ['g1', 'g2'];
}

Future<void> main() async {
  print(await GameService(FakeRepo()).countGames('Ada')); // 2
}
~~~
A **repository** hides where data comes from (HTTP, a database, a cache) behind an interface.

### Observer
Streams are Dart's built-in observer pattern; Flutter adds «ChangeNotifier» and «ValueNotifier».

### Flutter architecture in brief
Flutter apps are usually split into **layers**: UI (widgets) → state/logic → repositories → data sources. Popular state-management approaches are «setState» for local state, and packages such as **provider**, **Riverpod** («flutter_riverpod») and **Bloc** («flutter_bloc») for app state. «get_it» is a common service locator. Immutable state classes with a «copyWith» method (often generated by **freezed**) make changes predictable.`,
        m: ['Making everything a singleton. Hidden global state is hard to test; prefer constructor injection.', 'Writing big class hierarchies for strategies when a function parameter would do.', 'Mixing UI, business logic and HTTP calls in one widget, making it untestable.'],
        s: 'Dart makes patterns concise: singletons via a factory constructor returning a static instance, Strategy via function parameters and typedefs, Observer via Streams (and ChangeNotifier in Flutter). Inject dependencies through constructors and hide data sources behind repository interfaces so tests can use fakes. Flutter apps layer UI, state (setState, provider, Riverpod, Bloc) and data, often with immutable state and copyWith.',
        p: { task: 'Design a «PuzzleService» that depends on an abstract «PuzzleSource». Write an HTTP-free «FakePuzzleSource» and a test that checks the service returns the puzzle with the highest rating.' },
        q: [
          {
            k: 'out',
            code: R`class Counter {
  static final Counter _one = Counter._();
  factory Counter() => _one;
  Counter._();
  int n = 0;
}

void main() {
  Counter().n++;
  Counter().n++;
  print(Counter().n);
}`,
            o: ['2', '1', '0', '3'],
            a: 0,
            e: 'The factory always returns the same instance, so both increments affect one object.'
          },
          { k: 'mc', q: 'Why inject a repository through the constructor?', o: ['So tests can pass a fake implementation', 'Because constructors run faster', 'Dart forbids creating objects inside methods', 'To make the class a singleton'], a: 0, e: 'Constructor injection decouples the class from concrete data sources.' },
          { k: 'mc', q: 'Which of these is a widely used Flutter state-management package?', o: ['flutter_riverpod', 'dart_state', 'flutter_redux_core', 'statekit'], a: 0, e: 'Riverpod, provider and Bloc are the common choices.' },
          { k: 'fill', q: 'Return the shared instance from the constructor.', code: R`class Log {
  static final Log _i = Log._();
  ___ Log() => _i;
  Log._();
}`, a: ['factory'], e: 'Only a factory constructor may return an existing instance.' },
          {
            k: 'bug',
            code: R`class Config {
  static final Config _instance = Config._();
  Config() => _instance;
  Config._();
}`,
            a: 3,
            e: 'A generative constructor cannot return a value. It must be a factory constructor.',
            fix: R`  factory Config() => _instance;`
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`Future<String> greet(String n) async => 'Hi $n';

Future<void> main() async {
  var results = await Future.wait([greet('Ada'), greet('Alan')]);
  print(results.join(' & '));
}`,
        o: ['Hi Ada & Hi Alan', 'Hi Alan & Hi Ada', "Instance of 'Future<List<String>>'", 'Hi Ada'],
        a: 0,
        e: 'Future.wait keeps results in the same order as the futures in the list.'
      },
      {
        k: 'out',
        code: R`Iterable<int> odds(int max) sync* {
  for (var i = 1; i <= max; i += 2) {
    yield i;
  }
}

void main() {
  print(odds(7).toList());
}`,
        o: ['[1, 3, 5, 7]', '[1, 3, 5]', '(1, 3, 5, 7)', '[0, 2, 4, 6]'],
        a: 0,
        e: 'The generator yields 1, 3, 5 and 7; toList collects them into a List.'
      },
      {
        k: 'out',
        code: R`import 'dart:async';

void main() {
  Future(() => print('event'));
  scheduleMicrotask(() => print('micro'));
  print('sync');
}`,
        o: ['sync\nmicro\nevent', 'event\nmicro\nsync', 'sync\nevent\nmicro', 'micro\nsync\nevent'],
        a: 0,
        e: 'Synchronous code first, then microtasks, then events.'
      },
      {
        k: 'out',
        code: R`import 'dart:isolate';

var total = 0;

Future<void> main() async {
  await Isolate.run(() {
    total = 99;
    return total;
  });
  print(total);
}`,
        o: ['0', '99', 'null', 'Error'],
        a: 0,
        e: 'The worker isolate changes its own copy of total; the main isolate\'s total is still 0.'
      },
      { k: 'mc', q: 'Which statement about async/await in a single isolate is true?', o: ['It provides concurrency on one thread, not parallelism', 'It runs each await on a new CPU core', 'It blocks the event loop while waiting', 'It only works on the web'], a: 0, e: 'Awaiting yields to the event loop; CPU parallelism needs isolates.' },
      { k: 'mc', q: 'What does «yield*» do inside an async* function?', o: ['Emits every value from another stream', 'Emits one value', 'Ends the stream with an error', 'Pauses for one second'], a: 0, e: 'yield* forwards all events of another stream (or iterable in sync*).' },
      { k: 'mc', q: 'Which DevTools view helps find which functions use the most time?', o: ['The CPU profiler', 'The widget inspector', 'The logging view', 'The network view'], a: 0, e: 'The CPU profiler shows time per function with flame charts.' },
      { k: 'mc', q: 'Why are Dart generics described as reified?', o: ['Type arguments are kept and can be checked at run time', 'They are removed at compile time', 'They only work with classes', 'They make code run in parallel'], a: 0, e: 'You can test x is List<int> at run time.' },
      { k: 'fill', q: 'Loop over a stream\'s values as they arrive.', code: R`___ for (final move in moves) {
  print(move);
}`, a: ['await'], e: 'await for reads a stream inside an async function.' },
      { k: 'fill', q: 'Declare a zero-cost wrapper type around an int (Dart 3.3+).', code: R`___ type UserId(int id) {}`, a: ['extension'], e: 'extension type Name(Type field) { … }' },
      { k: 'fill', q: 'Build a long string efficiently.', code: R`var out = ___();
out.write('e4 ');`, a: ['StringBuffer'], e: 'StringBuffer collects pieces and builds the String once.' },
      {
        k: 'bug',
        code: R`Future<int> load() async => 5;

Future<void> main() async {
  var n = load();
  print(n + 1);
}`,
        a: 4,
        e: 'Without await, n is a Future<int>, which has no + operator. Await the future.',
        fix: R`  var n = await load();`
      },
      {
        k: 'bug',
        code: R`Stream<int> ticks() async {
  for (var i = 0; i < 3; i++) {
    yield i;
  }
}`,
        a: 1,
        e: 'A function that yields values into a Stream must be marked async*, not async.',
        fix: R`Stream<int> ticks() async* {`
      },
      {
        k: 'bug',
        code: R`class Vec {
  final int x;
  const Vec(this.x);
  Vec operator +(Vec o) => Vec(x + o);
}`,
        a: 4,
        e: 'o is a Vec, not an int; add its x field.',
        fix: R`  Vec operator +(Vec o) => Vec(x + o.x);`
      }
    ]
  });
})();
