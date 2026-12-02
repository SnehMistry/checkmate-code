/* Scala — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('scala', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Futures',
        b: R`
A **Future** is a value that will be ready later, computed on another thread. Use it to run slow work (a network call, a deep engine search) without blocking the current thread.

~~~scala
import scala.concurrent.{Future, Await}
import scala.concurrent.duration.*
import scala.concurrent.ExecutionContext.Implicits.global

@main def run(): Unit =
  val f: Future[Int] = Future:
    Thread.sleep(100)   // pretend this is slow
    21
  val doubled = f.map(_ * 2)
  println(Await.result(doubled, 2.seconds))   // 42
~~~

### The ExecutionContext
A Future needs an **ExecutionContext**: a pool of threads to run on. «ExecutionContext.Implicits.global» is the standard one, fine for learning and CPU work. Servers usually configure their own.

### Callbacks and results
- «map», «flatMap» and for-comprehensions build new Futures from old ones, without waiting.
- «onComplete» runs a callback with a «Try» when the Future finishes.
- «Await.result» **blocks** the current thread until the result arrives. Use it only at the very edge of a program (or in tests), never inside other Futures.

~~~scala
import scala.util.{Success, Failure}

Future(10 / 0).onComplete {
  case Success(v) => println(s"got $v")
  case Failure(e) => println(s"failed: ${"${"}e.getMessage}")   // failed: / by zero
}
~~~

### Failed Futures
If the code throws, the Future **fails** with that exception. «recover» turns a failure into a value:

~~~scala
val safe = Future(10 / 0).recover {
  case _: ArithmeticException => 0
}
println(Await.result(safe, 1.second))   // 0
~~~

### Eager by nature
A Scala Future **starts running as soon as it is created**. That is convenient, but it means creating a Future is itself a side effect. Effect systems (in a later lesson) take a different approach.`,
        m: ['Calling «Await.result» inside Future code, which blocks pool threads and can deadlock. Compose with map and flatMap instead.', 'Forgetting an ExecutionContext; the compiler reports a missing given or implicit ExecutionContext.', 'Ignoring failures. A failed Future with no «recover» or «onComplete» handler fails silently.'],
        s: 'A Future[A] runs work on another thread and holds the result later. It needs an ExecutionContext. Compose Futures with map, flatMap and for; handle failures with recover; observe them with onComplete; and only block with Await.result at the edge of the program. Futures start eagerly when created.',
        q: [
          { k: 'mc', q: 'What does a Future need to run its code?', o: ['An ExecutionContext (a pool of threads)', 'A database connection', 'An actor system', 'Nothing at all'], a: 0, e: 'Future.apply takes a given or implicit ExecutionContext.' },
          { k: 'mc', q: 'When does a Scala Future start running?', o: ['Immediately when it is created', 'Only when Await.result is called', 'Only when map is called', 'When the program ends'], a: 0, e: 'Futures are eager.' },
          {
            k: 'out',
            code: R`import scala.concurrent.{Future, Await}
import scala.concurrent.duration.*
import scala.concurrent.ExecutionContext.Implicits.global

@main def run(): Unit =
  val f = Future(5).map(_ + 1).map(_ * 10)
  println(Await.result(f, 1.second))`,
            o: ['60', '51', '6', 'Future(60)'],
            a: 0,
            e: '5 + 1 = 6, then 6 * 10 = 60. Await.result returns the plain value.'
          },
          { k: 'fill', q: 'Turn an ArithmeticException into the value 0.', code: R`val safe = f.___ { case _: ArithmeticException => 0 }`, a: ['recover'], e: 'recover maps chosen failures to successful values.' },
          {
            k: 'bug',
            code: R`import scala.concurrent.Future
import scala.concurrent.ExecutionContext.Implicits.global
import scala.concurrent.duration.*

@main def run(): Unit =
  val f = Future(40 + 2)
  println(Await.result(f, 1.second))`,
            a: 1,
            e: 'Await is used but not imported, so it is "Not found".',
            fix: 'import scala.concurrent.{Future, Await}'
          },
          {
            k: 'out',
            code: R`import scala.concurrent.{Future, Await}
import scala.concurrent.duration.*
import scala.concurrent.ExecutionContext.Implicits.global

@main def run(): Unit =
  val f = Future[Int](throw new RuntimeException("boom"))
    .recover { case e: RuntimeException => e.getMessage.length }
  println(Await.result(f, 1.second))`,
            o: ['4', 'boom', '0', 'Failure(boom)'],
            a: 0,
            e: 'The Future fails, recover maps the exception to the message length: "boom" has 4 characters.'
          }
        ],
        p: { task: 'Simulate fetching two players\' ratings with Futures that sleep for 200 ms, combine them with a for-comprehension into their average, and print it with Await.result at the end.', code: R`import scala.concurrent.{Future, Await}
import scala.concurrent.duration.*
import scala.concurrent.ExecutionContext.Implicits.global

def rating(name: String): Future[Int] = Future:
  Thread.sleep(200)
  name.length * 300` }
      },
      {
        t: 'Concurrency: composing work and sharing state',
        b: R`
### Running in parallel
Futures created **before** a for-comprehension run at the same time. Futures created **inside** it run one after another:

~~~scala
import scala.concurrent.{Future, Await}
import scala.concurrent.duration.*
import scala.concurrent.ExecutionContext.Implicits.global

def slow(n: Int): Future[Int] = Future:
  Thread.sleep(500)
  n

@main def run(): Unit =
  val fa = slow(1)          // both start now
  val fb = slow(2)
  val total = for a <- fa; b <- fb yield a + b
  println(Await.result(total, 2.seconds))   // 3, after about 0.5 s
~~~

Writing «for a <- slow(1); b <- slow(2) yield ...» would take about a second, because «slow(2)» only starts after «slow(1)» finishes.

### Many Futures at once
«Future.sequence» turns a «List[Future[A]]» into a «Future[List[A]]»; «Future.traverse» maps and sequences in one go:

~~~scala
val all: Future[List[Int]] = Future.traverse(List(1, 2, 3))(slow)
println(Await.result(all, 2.seconds))   // List(1, 2, 3)
~~~

The result list keeps the input order, even though the work finished in any order.

### Shared mutable state is dangerous
Two threads updating the same «var» can lose updates. This is a **race condition**:

~~~scala
var count = 0
val fs = (1 to 1000).map(_ => Future { count += 1 })
// count may end up less than 1000!
~~~

Fixes, from best to worst:
1. **Don't share**: have each Future return a value and combine the results (for example with «sum»).
2. Use an **atomic** variable: «java.util.concurrent.atomic.AtomicInteger» and its «incrementAndGet()».
3. Use a lock: «this.synchronized { ... }». Simple, but easy to get wrong and slow under contention.

~~~scala
import java.util.concurrent.atomic.AtomicInteger
val counter = AtomicInteger(0)
val fs2 = (1 to 1000).map(_ => Future(counter.incrementAndGet()))
Await.result(Future.sequence(fs2), 2.seconds)
println(counter.get)   // 1000
~~~

### Promise
A **Promise** is a writable, single-assignment container that completes a Future. Use it to adapt callback-based APIs: «val p = Promise[Int](); p.success(42); p.future».

### Blocking work
Wrap blocking calls (file or old network APIs) in «blocking { ... }» so the global pool can add threads. Long-running blocking work usually deserves its own thread pool.`,
        m: ['Creating Futures inside a for-comprehension and expecting them to run in parallel; create them first.', 'Incrementing a shared «var» from many Futures. Return values and combine them, or use an atomic.', 'Expecting «Future.sequence» results in completion order. They come back in input order.'],
        s: 'Futures created before a for-comprehension run in parallel; those created inside run in sequence. Future.sequence and Future.traverse combine many Futures while keeping input order. Avoid shared mutable state; prefer returning values, then atomics, then locks. A Promise completes a Future by hand, and blocking { } marks blocking calls.',
        q: [
          { k: 'mc', q: 'What is a race condition?', o: ['A bug where the result depends on the timing of threads that share state', 'A Future that finishes too quickly', 'A compile error in concurrent code', 'A benchmark between two programs'], a: 0, e: 'Unsynchronised updates from several threads can interleave and lose data.' },
          { k: 'mc', q: 'What does «Future.sequence» do?', o: ['Turns a List[Future[A]] into a Future[List[A]] in input order', 'Runs Futures one at a time', 'Sorts Futures by completion time', 'Cancels all but the first Future'], a: 0, e: 'It waits for all and keeps the original order.' },
          { k: 'mc', q: 'Which is the safest way to count across many Futures?', o: ['Have each Future return a value and combine the results', 'Increment a shared var', 'Use a global mutable Map', 'Use Thread.sleep to avoid collisions'], a: 0, e: 'No shared state means no races at all.' },
          {
            k: 'out',
            code: R`import scala.concurrent.{Future, Await}
import scala.concurrent.duration.*
import scala.concurrent.ExecutionContext.Implicits.global

@main def run(): Unit =
  val fs = List(3, 1, 2).map(n => Future(n * n))
  println(Await.result(Future.sequence(fs), 1.second))`,
            o: ['List(9, 1, 4)', 'List(1, 4, 9)', 'List(3, 1, 2)', 'Vector(9, 1, 4)'],
            a: 0,
            e: 'sequence keeps the input order, whatever order the work finished in.'
          },
          { k: 'fill', q: 'Use a thread-safe counter.', code: 'val c = java.util.concurrent.atomic.___(0)', a: ['AtomicInteger'], e: 'AtomicInteger offers atomic incrementAndGet.' },
          {
            k: 'bug',
            code: R`import scala.concurrent.{Future, Await}
import scala.concurrent.duration.*
import scala.concurrent.ExecutionContext.Implicits.global

@main def run(): Unit =
  var total = 0
  val fs = (1 to 100).map(i => Future { total += i })
  Await.result(Future.sequence(fs), 1.second)
  println(total)`,
            a: 7,
            e: 'Many threads update total at once, so updates can be lost. Return the values and sum them instead.',
            fix: '  val fs = (1 to 100).map(i => Future(i)); total = Await.result(Future.sequence(fs), 1.second).sum'
          }
        ],
        p: { task: 'Write evaluate(move: String): Future[Int] that sleeps 300 ms. Evaluate five moves in parallel with Future.traverse, then print the best move. Time it to check it takes about 300 ms, not 1.5 s.', code: R`import scala.concurrent.{Future, Await}
import scala.concurrent.duration.*
import scala.concurrent.ExecutionContext.Implicits.global

def evaluate(move: String): Future[Int] = Future:
  Thread.sleep(300)
  move.length` }
      },
      {
        t: 'Effect systems: cats-effect and ZIO',
        b: R`
Many Scala teams go beyond Future and use an **effect system**. The two big ones are **Cats Effect** (from the Typelevel community) and **ZIO**. This lesson covers the ideas, not every API.

### The core idea: describe, then run
An effect system gives you a type such as «IO[A]» (Cats Effect) or «ZIO[R, E, A]» (ZIO). A value of that type is a **description** of a program that, when run, produces an «A». Creating it does nothing. Running happens once, at the edge of the program.

Compare with Future, which starts as soon as it is created. Here is the idea in plain Scala:

~~~scala
final case class Task[A](unsafeRun: () => A):
  def map[B](f: A => B): Task[B] = Task(() => f(unsafeRun()))

@main def run(): Unit =
  val hello = Task(() => { println("effect!"); 1 })
  println("built, nothing ran yet")
  val twice = hello.map(_ + 1)
  println(twice.unsafeRun())
// built, nothing ran yet
// effect!
// 2
~~~

Because a description can be reused, retried or combined freely, code becomes **referentially transparent**: you can replace a name with its definition without changing behaviour.

### What you get
- **Fibers**: very lightweight threads. Starting thousands is cheap.
- **Cancellation and timeouts**: work can be safely interrupted.
- **Resource safety**: files and connections are always released («Resource» in Cats Effect, «ZIO.acquireRelease» / scopes in ZIO).
- **Typed errors** (ZIO's «E» parameter) and **dependency injection** (ZIO's «R» environment, «ZLayer»).
- **Structured concurrency**: «parTraverse», races, and supervisors.

### What it looks like
~~~scala
// Cats Effect
import cats.effect.{IO, IOApp}

object Main extends IOApp.Simple:
  val run: IO[Unit] =
    for
      _ <- IO.println("What is your name?")
      n <- IO.readLine
      _ <- IO.println(s"Good luck, $n")
    yield ()
~~~

~~~scala
// ZIO
import zio.*

object Main extends ZIOAppDefault:
  def run =
    for
      _ <- Console.printLine("What is your name?")
      n <- Console.readLine
      _ <- Console.printLine(s"Good luck, $n")
    yield ()
~~~

Both use for-comprehensions, because both types have «map» and «flatMap».

### Choosing
- Plain Futures: fine for simple async code and many existing libraries.
- **Cats Effect**: part of the Typelevel stack (http4s, fs2, doobie), built on type classes.
- **ZIO**: an all-in-one ecosystem with typed errors and its own layers for dependencies.

Neither is "the right one"; teams pick one and stick to it.`,
        m: ['Mixing «Future» and «IO» freely; convert at clear boundaries using the library\'s conversion functions.', 'Calling the "unsafe run" method in the middle of the program. Run effects once, at the edge (the IOApp or ZIOAppDefault does it for you).', 'Thinking an IO value runs when it is defined. It is only a description until it is run.'],
        s: 'Effect systems such as Cats Effect (IO[A]) and ZIO (ZIO[R, E, A]) represent programs as lazy descriptions that run only at the edge. That gives referential transparency, cheap fibers, cancellation, resource safety and structured concurrency. Both compose with map, flatMap and for-comprehensions; IOApp and ZIOAppDefault are their entry points.',
        q: [
          { k: 'mc', q: 'What is the key difference between an IO value and a Future?', o: ['An IO is a description that does nothing until run; a Future starts at once', 'IO is always faster', 'Future cannot fail', 'IO can only print text'], a: 0, e: 'IO is lazy; Future is eager.' },
          { k: 'mc', q: 'What is a fiber in Cats Effect or ZIO?', o: ['A very lightweight, cancellable thread managed by the runtime', 'A kind of List', 'A network cable', 'A compile-time macro'], a: 0, e: 'Fibers are cheap to start and can be cancelled safely.' },
          { k: 'mc', q: 'In ZIO[R, E, A], what is E?', o: ['The type of errors the effect may fail with', 'The environment it needs', 'The type of its result', 'The execution context'], a: 0, e: 'R is the environment, E the error type, A the success type.' },
          {
            k: 'out',
            code: R`final case class Task[A](run: () => A)

@main def demo(): Unit =
  val t = Task(() => { println("tick"); 5 })
  println("start")
  println(t.run() + t.run())`,
            o: ['start\ntick\ntick\n10', 'tick\nstart\n10', 'start\ntick\n10', 'tick\nstart\ntick\n10'],
            a: 0,
            e: 'Creating the Task runs nothing. Each run() prints tick and returns 5, so 10 at the end.'
          },
          { k: 'fill', q: 'The Cats Effect entry point for a simple app.', code: 'object Main extends IOApp.___:', a: ['Simple'], e: 'IOApp.Simple requires a run: IO[Unit].' },
          {
            k: 'bug',
            code: R`final case class Task[A](run: () => A)

@main def demo(): Unit =
  val t = Task(println("hello"))
  t.run()
  t.run()`,
            a: 4,
            e: 'println runs at once and Task gets its Unit result, which is not a function. Wrap it as a function so it runs only on t.run().',
            fix: '  val t = Task(() => println("hello"))'
          }
        ],
        p: { task: 'Extend the Task example with flatMap so you can write a for-comprehension of three printing steps. Confirm nothing prints until you call run().', code: R`final case class Task[A](run: () => A):
  def map[B](f: A => B): Task[B] = Task(() => f(run()))
  def flatMap[B](f: A => Task[B]): Task[B] = ???` }
      },
      {
        t: 'Lazy evaluation: lazy val and by-name parameters',
        b: R`
**Lazy evaluation** means "compute it only when it is needed". Scala has two tools for it.

### lazy val
A «lazy val» is computed the first time it is used, then remembered:

~~~scala
@main def run(): Unit =
  lazy val openingBook =
    println("loading book...")
    List("e4", "d4", "c4")
  println("engine ready")
  println(openingBook.head)
  println(openingBook.size)
// engine ready
// loading book...
// e4
// 3
~~~

"loading book..." prints only once, on first use. Good for expensive setup that might not be needed. Lazy vals are thread-safe: if two threads race, the value is still computed once.

### By-name parameters
Normally an argument is evaluated **before** the call (**by-value**). Put «=>» before the type and it is evaluated **each time the parameter is used** (**by-name**), or never if unused:

~~~scala
def twice(x: => Int): Int = x + x
def once(x: Int): Int = x + x

def noisy(): Int =
  println("computing")
  3

println(once(noisy()))    // computing, then 6
println(twice(noisy()))   // computing, computing, then 6
~~~

### Writing your own control structures
By-name parameters let you build things that look like language features:

~~~scala
def unless(cond: Boolean)(body: => Unit): Unit =
  if !cond then body

unless(1 > 2):
  println("one is not greater than two")
~~~

Standard library examples: «Option.getOrElse(default)», «Try(expr)» and «Future(expr)» all take by-name arguments, which is why «getOrElse(expensive())» only computes when needed.

### Strict collections
Ordinary «List» and «Vector» operations are **strict**: «map» processes every element at once. The next lesson shows lazy collections.`,
        m: ['Using by-name for an expensive argument used several times; it is recomputed each time. Store it in a local «lazy val» or «val».', 'Making everything «lazy val». Each access has a small synchronisation cost, and initialisation order becomes harder to reason about.', 'Forgetting that a by-name argument with side effects may run zero, one or many times.'],
        s: 'lazy val computes on first use and caches the result (thread-safely). A by-name parameter (x: => Int) is evaluated each time it is used, or never, which lets you build control structures like unless. getOrElse, Try and Future take by-name arguments. Normal collections are strict.',
        q: [
          { k: 'mc', q: 'When is a lazy val computed?', o: ['The first time it is used, then cached', 'Every time it is used', 'When the program starts', 'Never'], a: 0, e: 'lazy val computes once on first access.' },
          { k: 'mc', q: 'What does «x: => Int» mean in a parameter list?', o: ['A by-name parameter, evaluated each time it is used', 'A function from Unit to Int that must be called with ()', 'A lazy val', 'An optional Int'], a: 0, e: 'The argument expression is passed unevaluated.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  lazy val x =
    println("init")
    7
  println("a")
  println(x + x)`,
            o: ['a\ninit\n14', 'init\na\n14', 'a\ninit\ninit\n14', 'a\n14'],
            a: 0,
            e: 'x is first used after "a" is printed, and it is computed only once.'
          },
          { k: 'fill', q: 'Make the parameter by-name.', code: 'def log(msg: ___ String): Unit = if debug then println(msg)', a: ['=>'], e: '=> before the type makes a by-name parameter.' },
          {
            k: 'bug',
            code: R`def ifDebug(on: Boolean)(body: Unit): Unit =
  if on then body

@main def run(): Unit =
  ifDebug(false):
    println("debug output")`,
            a: 1,
            e: 'body is by-value, so println runs before the call even when on is false. Make it by-name.',
            fix: 'def ifDebug(on: Boolean)(body: => Unit): Unit ='
          },
          {
            k: 'out',
            code: R`def three(x: => Int): Int = x + x + x

@main def run(): Unit =
  var n = 0
  println(three({ n += 1; n }))`,
            o: ['6', '3', '1', '9'],
            a: 0,
            e: 'The block runs each time x is used, giving 1, 2 and 3; 1 + 2 + 3 = 6.'
          }
        ],
        p: { task: 'Write retry(times: Int)(action: => Boolean): Boolean that calls action up to times times until it returns true. Test it with an action that prints and succeeds on the third try.', code: R`def retry(times: Int)(action: => Boolean): Boolean = ???` }
      },
      {
        t: 'LazyList and views',
        b: R`
### LazyList: lazy and possibly infinite
A **LazyList** computes its elements only when asked, and remembers them. It can even be infinite:

~~~scala
@main def run(): Unit =
  val naturals = LazyList.from(1)
  val firstMultiples = naturals.filter(_ % 7 == 0).take(3).toList
  println(firstMultiples)   // List(7, 14, 21)
~~~

«toList» forces the elements. Without it, nothing is computed. Printing an unforced LazyList shows «LazyList(<not computed>)».

### Building one with #::
«#::» prepends lazily. The famous Fibonacci definition refers to itself:

~~~scala
lazy val fibs: LazyList[Long] =
  0L #:: 1L #:: fibs.zip(fibs.tail).map((a, b) => a + b)

println(fibs.take(8).toList)   // List(0, 1, 1, 2, 3, 5, 8, 13)
~~~

### Other ways to make them
~~~scala
println(LazyList.iterate(1)(_ * 2).take(5).toList)          // List(1, 2, 4, 8, 16)
println(LazyList.continually("tick").take(2).mkString(" ")) // tick tick
~~~

Careful: calling «.length» or «.toList» on an infinite LazyList never ends. Always «take» first.

### Views: lazy pipelines on existing collections
A **view** makes the next operations lazy, so a long chain does not build big intermediate collections:

~~~scala
val result = (1 to 1_000_000).view
  .map(_ * 3)
  .filter(_ % 2 == 0)
  .take(3)
  .toList
println(result)   // List(6, 12, 18)
~~~

Without «view», «map» would build a million-element collection first. With it, only six elements are ever computed.

### Iterator
An **Iterator** is also lazy, but it can be traversed **only once**. «Source.getLines()» returns one, which is why file lines are often turned into a List straight away.`,
        m: ['Calling «.size» or «.toList» on an infinite LazyList; take a finite prefix first.', 'Holding on to the head of a huge LazyList; because it memoises, every computed element stays in memory.', 'Reusing an Iterator after it has been consumed; it is empty the second time.'],
        s: 'LazyList computes elements on demand and memoises them, so it can be infinite (LazyList.from, iterate, continually, #::). Force it with take(n).toList. Views make a chain of operations lazy on existing collections, avoiding big intermediate results. Iterators are lazy but single-use.',
        q: [
          { k: 'mc', q: 'What does «println(LazyList(1, 2, 3))» print?', o: ['LazyList(<not computed>)', 'LazyList(1, 2, 3)', 'List(1, 2, 3)', 'It loops forever'], a: 0, e: 'Nothing has been forced yet, so the elements are not shown.' },
          { k: 'mc', q: 'Why use «.view» before a long chain of map and filter?', o: ['To avoid building intermediate collections at each step', 'To make the collection mutable', 'To sort it', 'To run the steps in parallel'], a: 0, e: 'A view fuses the steps and computes only what is needed.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val xs = LazyList.from(10).map(_ / 2).take(4).toList
  println(xs)`,
            o: ['List(5, 5, 6, 6)', 'List(5, 6, 7, 8)', 'List(10, 11, 12, 13)', 'LazyList(<not computed>)'],
            a: 0,
            e: '10, 11, 12, 13 divided by 2 with Int division give 5, 5, 6, 6.'
          },
          { k: 'fill', q: 'Prepend lazily to a LazyList.', code: 'lazy val ones: LazyList[Int] = 1 ___ ones', a: ['#::'], e: '#:: is the lazy cons operator.' },
          {
            k: 'bug',
            code: R`@main def run(): Unit =
  val evens = LazyList.from(0).filter(_ % 2 == 0)
  println(evens.toList.take(3))`,
            a: 3,
            e: 'toList tries to force an infinite LazyList and never finishes. Take first, then convert.',
            fix: '  println(evens.take(3).toList)'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val it = List(1, 2, 3).iterator
  println(it.sum)
  println(it.sum)`,
            o: ['6\n0', '6\n6', '6\n12', '0\n6'],
            a: 0,
            e: 'An Iterator is consumed by the first sum, so the second sum sees no elements.'
          }
        ],
        p: { task: 'Use LazyList.iterate to produce the powers of 2 and print the first one greater than one million. Then use a view to find the first three square numbers divisible by 7 among 1 to 10,000.', code: R`@main def run(): Unit =
  val powers = LazyList.iterate(1L)(_ * 2)
  println(powers.find(_ > 1_000_000))` }
      },
      {
        t: 'Recursion and @tailrec',
        b: R`
Functional Scala uses **recursion** where other languages use loops. Each normal call uses a slot on the **call stack**, so very deep recursion can crash with a «StackOverflowError».

~~~scala
def sum(xs: List[Int]): Int = xs match
  case Nil    => 0
  case h :: t => h + sum(t)   // the + happens AFTER the recursive call

// sum((1 to 100000).toList) may throw StackOverflowError
~~~

### Tail calls
A call is in **tail position** if it is the very last thing the method does. The Scala compiler turns a self-recursive tail call into a loop, so it uses no extra stack.

The trick is an **accumulator** that carries the partial result:

~~~scala
import scala.annotation.tailrec

@tailrec
def sumAcc(xs: List[Int], acc: Int = 0): Int = xs match
  case Nil    => acc
  case h :: t => sumAcc(t, acc + h)   // nothing left to do afterwards

@main def run(): Unit =
  println(sumAcc((1 to 100000).toList))   // 705082704 (Int overflow!)
  println(sumAcc(List(1, 2, 3)))           // 6
~~~

(The first line shows the method works on 100,000 elements, and also reminds you that Int overflows: the true sum 5,000,050,000 does not fit.)

### What @tailrec does
«@tailrec» does not *make* a method tail-recursive. It asks the compiler to **check**, and fails compilation if the optimisation cannot be applied:

~~~text
Cannot rewrite recursive call: it is not in tail position
~~~

Always add it to methods that you expect to recurse deeply.

### Rules
- Only **self**-recursion is optimised (not «a» calling «b» calling «a»).
- A method in a class must be «final» or «private» (so it cannot be overridden), or be a local or top-level method.
- For mutual recursion, use «scala.util.control.TailCalls» or rewrite as a loop.

### Classic example: greatest common divisor
~~~scala
@tailrec
def gcd(a: Int, b: Int): Int =
  if b == 0 then a else gcd(b, a % b)

println(gcd(48, 18))   // 6
~~~`,
        m: ['Adding «@tailrec» and assuming the method is now safe; read the compiler error if it is not in tail position.', 'Writing «n * fact(n - 1)»: the multiplication happens after the call, so it is not a tail call.', 'Forgetting that methods in non-final classes cannot be optimised because they could be overridden.'],
        s: 'Deep normal recursion can overflow the stack. A call in tail position is compiled into a loop; use an accumulator to get there. @tailrec makes the compiler verify the optimisation. Only direct self-recursion in final, private, local or top-level methods is optimised.',
        q: [
          { k: 'mc', q: 'What does the @tailrec annotation do?', o: ['Makes the compiler fail if the method cannot be optimised as a tail call', 'Rewrites any recursion into a tail call automatically', 'Makes the method run in parallel', 'Caches results of earlier calls'], a: 0, e: '@tailrec is a check, not a transformation by itself.' },
          { k: 'mc', q: 'Is «n * fact(n - 1)» a tail call?', o: ['No, because the multiplication happens after the call returns', 'Yes, because the call is on the last line', 'Yes, if n is small', 'Only in Scala 2'], a: 0, e: 'Tail position means nothing remains to do after the call.' },
          {
            k: 'out',
            code: R`import scala.annotation.tailrec

@tailrec
def fact(n: Int, acc: Long = 1): Long =
  if n <= 1 then acc else fact(n - 1, acc * n)

@main def run(): Unit =
  println(fact(5))
  println(fact(20))`,
            o: ['120\n2432902008176640000', '120\n-2102132736', '120\n20', '60\n2432902008176640000'],
            a: 0,
            e: '5! = 120, and 20! = 2432902008176640000 fits in a Long.'
          },
          { k: 'fill', q: 'Ask the compiler to check that the method is tail-recursive.', code: R`@___
def loop(n: Int): Int = if n == 0 then 0 else loop(n - 1)`, a: ['tailrec', 'annotation.tailrec', 'scala.annotation.tailrec'], e: '@tailrec (from scala.annotation) verifies the optimisation.' },
          {
            k: 'bug',
            code: R`import scala.annotation.tailrec

@tailrec
def count(xs: List[Int], acc: Int = 0): Int = xs match
  case Nil => acc
  case _ :: t => 1 + count(t, acc)`,
            a: 6,
            e: 'The + happens after the recursive call, so the call is not in tail position and @tailrec rejects it. Put the work in the accumulator.',
            fix: '  case _ :: t => count(t, acc + 1)'
          },
          {
            k: 'out',
            code: R`import scala.annotation.tailrec

@tailrec
def gcd(a: Int, b: Int): Int =
  if b == 0 then a else gcd(b, a % b)

@main def run(): Unit =
  println(gcd(84, 36))`,
            o: ['12', '6', '4', '36'],
            a: 0,
            e: 'gcd(84, 36) -> gcd(36, 12) -> gcd(12, 0) = 12.'
          }
        ],
        p: { task: 'Write a tail-recursive reverse[A](xs: List[A]): List[A] with an accumulator, marked @tailrec, and test it on a list of 100,000 numbers.', code: R`import scala.annotation.tailrec

@tailrec
def rev[A](xs: List[A], acc: List[A] = Nil): List[A] = ???` }
      },
      {
        t: 'Performance on the JVM',
        b: R`
Scala runs on the JVM, so JVM performance rules apply. Measure first, then optimise the part that matters.

### The JIT and warm-up
The JVM starts by interpreting bytecode, then the **JIT compiler** turns hot code into fast machine code. A method may be slow for its first thousands of calls. Never time code once with «System.nanoTime» and trust the number.

Use **JMH** (the Java Microbenchmark Harness) through the **sbt-jmh** plugin for micro-benchmarks. It handles warm-up, forking and statistics.

### Profiling
To find where time actually goes, use a profiler: **async-profiler**, **Java Flight Recorder** with **JDK Mission Control**, or **VisualVM**. They show hot methods and memory allocation.

### Boxing
Generic collections store objects. A «List[Int]» holds boxed «java.lang.Integer» objects; an «Array[Int]» is a real JVM «int[]» with no boxing. For tight numeric loops, arrays are much faster:

~~~scala
@main def run(): Unit =
  val arr = Array.tabulate(5)(i => i * i)
  var i = 0
  var total = 0
  while i < arr.length do
    total += arr(i)
    i += 1
  println(total)   // 30
~~~

### Choose the right collection
- Prepending to a «List» is O(1); appending («:+») is O(n). Build lists by prepending, then «reverse», or use a «ListBuffer» / «Vector».
- «list(i)» is O(n); use «Vector» or «Array» for indexing.
- «Map» and «Set» lookups are effectively constant time.

### Building strings
«s1 + s2» in a loop copies every time. Use a «StringBuilder» or «mkString»:

~~~scala
val sb = new StringBuilder
for i <- 1 to 3 do sb.append(i).append(';')
println(sb.toString)   // 1;2;3;

println((1 to 3).mkString(";"))   // 1;2;3
~~~

### Other tips
- Prefer simple «while» loops only in measured hot spots; elsewhere, clear collection code is fast enough.
- Avoid creating lots of short-lived objects in hot paths; allocation is cheap but not free.
- Tune the JVM (heap size «-Xmx», garbage collector choice) based on measurements.
- Start-up time matters for CLIs: Scala Native or GraalVM native images can help there.`,
        m: ['Timing code once without warm-up and drawing conclusions. Use JMH.', 'Appending to a List in a loop («xs = xs :+ x»), which is quadratic. Prepend and reverse, or use a builder.', 'Rewriting clear code into while loops without measuring. Optimise only proven hot spots.', 'Using «List[Int]» for heavy numeric work; boxing costs memory and time. Use «Array[Int]».'],
        s: 'Measure before optimising: JMH (via sbt-jmh) for micro-benchmarks, profilers such as async-profiler, JFR/JDK Mission Control or VisualVM for real programs. The JIT needs warm-up. Generic collections box primitives while Array[Int] does not. Choose collections by access pattern, build strings with StringBuilder or mkString, and tune the JVM from data.',
        q: [
          { k: 'mc', q: 'Why is timing a method once with System.nanoTime unreliable?', o: ['The JIT has not warmed up, and one measurement is noisy', 'nanoTime is not available on the JVM', 'Scala methods cannot be timed', 'It always returns 0'], a: 0, e: 'JMH handles warm-up, repetitions and statistics.' },
          { k: 'mc', q: 'Which collection stores Ints without boxing?', o: ['Array[Int]', 'List[Int]', 'Vector[Int]', 'Set[Int]'], a: 0, e: 'Array[Int] compiles to a JVM int[].' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val sb = new StringBuilder
  for c <- List("a", "b", "c") do
    sb.append(c.toUpperCase)
  sb.append(sb.length)
  println(sb.toString)`,
            o: ['ABC3', 'abc3', 'ABC', 'A B C 3'],
            a: 0,
            e: 'Three upper-case letters are appended, then the current length 3.'
          },
          { k: 'fill', q: 'The sbt plugin for JMH micro-benchmarks.', code: 'addSbtPlugin("pl.project13.scala" % "___" % jmhPluginVersion)', a: ['sbt-jmh'], e: 'sbt-jmh integrates the Java Microbenchmark Harness with sbt.' },
          {
            k: 'bug',
            code: R`@main def run(): Unit =
  var xs = List.empty[Int]
  for i <- 1 to 100000 do
    xs = xs :+ i
  println(xs.length)`,
            a: 4,
            e: 'Appending to a List copies it each time, so the loop is quadratic. Prepend (O(1)) and reverse once at the end.',
            fix: '    xs = i :: xs   // then use xs.reverse'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val a = Array(4, 1, 3)
  val b = a.sorted
  println(a.mkString(",") + " " + b.mkString(","))`,
            o: ['4,1,3 1,3,4', '1,3,4 1,3,4', '4,1,3 4,1,3', 'Array(4, 1, 3) Array(1, 3, 4)'],
            a: 0,
            e: 'sorted returns a new array; a is unchanged. mkString shows the elements.'
          }
        ],
        p: { task: 'Write two versions of a sum of squares over 1 to 10,000,000: a collection pipeline and a while loop over an Array. Benchmark both with JMH (or, informally, run each several times and compare the later runs).', code: R`def pipeline(n: Int): Long = (1 to n).map(i => i.toLong * i).sum

def loop(n: Int): Long =
  var i = 1
  var acc = 0L
  ???` }
      },
      {
        t: 'Java interop',
        b: R`
Scala runs on the JVM, so it can use **any Java library** directly. Java can call Scala too.

### Using Java classes
~~~scala
import java.time.LocalDate

@main def run(): Unit =
  val d = LocalDate.of(2024, 3, 15)
  println(d.plusDays(20))         // 2024-04-04
  println(d.getDayOfWeek)         // FRIDAY
~~~

Java getters are called like any method; you may drop the «()» on zero-argument Java methods when calling them.

### Converting collections
Java and Scala collections are different types. Convert with «scala.jdk.CollectionConverters»:

~~~scala
import scala.jdk.CollectionConverters.*

val jl = new java.util.ArrayList[String]()
jl.add("e4")
jl.add("d4")
val sl: List[String] = jl.asScala.toList
println(sl)                   // List(e4, d4)
println(List(1, 2).asJava)    // [1, 2]  (a Java List prints with square brackets)
~~~

«asScala» and «asJava» create **wrappers**, not copies. Add «.toList» or «.toMap» when you want an immutable Scala copy. (Scala 2.12 and earlier used «scala.collection.JavaConverters».)

### null from Java
Java methods may return «null». Wrap such results in «Option»:

~~~scala
val home = Option(System.getenv("CHESS_HOME"))   // None if not set
println(Option(null))                             // None
~~~

Scala 3 has an opt-in flag, «-Yexplicit-nulls», that makes the compiler track nullability of Java results.

### Lambdas and functional interfaces
Scala lambdas convert automatically to Java functional interfaces (SAM types) such as «Runnable» or «java.util.function.Function»:

~~~scala
val t = new Thread(() => println("from a Java thread"))
t.start()
t.join()
~~~

### Java calling Scala
- A top-level «object»'s methods are visible from Java as static methods.
- Use «@throws(classOf[IOException])» so Java callers see checked exceptions.
- Use «@varargs» on methods with «String*» parameters to generate a Java-friendly varargs version.
- Avoid exposing Scala-only features (givens, default arguments, Scala collections) in APIs meant for Java.`,
        m: ['Passing a Scala «List» to a Java method that expects «java.util.List» without «.asJava».', 'Trusting Java results not to be null. Wrap them in «Option(...)».', 'Forgetting that «asScala» wraps a mutable Java collection; changes in Java show through.'],
        s: 'Scala uses Java classes directly. scala.jdk.CollectionConverters gives asScala and asJava wrappers (copy with toList or toMap). Wrap possibly-null Java results in Option(...). Scala lambdas convert to Java functional interfaces. For Java callers, objects expose static methods, and @throws and @varargs make Scala APIs friendlier.',
        q: [
          { k: 'mc', q: 'Which import gives asScala and asJava in Scala 3 / 2.13?', o: ['scala.jdk.CollectionConverters.*', 'java.util.Scala.*', 'scala.collection.Java.*', 'scala.interop.*'], a: 0, e: 'scala.jdk.CollectionConverters replaced the older JavaConverters.' },
          { k: 'mc', q: 'What does «Option(x)» give when x is null?', o: ['None', 'Some(null)', 'A NullPointerException', 'Option(null)'], a: 0, e: 'Option.apply turns null into None.' },
          {
            k: 'out',
            code: R`import java.time.LocalDate

@main def run(): Unit =
  val d = LocalDate.of(2024, 1, 30)
  println(d.plusDays(3))`,
            o: ['2024-02-02', '2024-01-33', '2024-02-03', '2024-2-2'],
            a: 0,
            e: 'January has 31 days: 30 + 3 crosses into February 2, printed in ISO format.'
          },
          { k: 'fill', q: 'Convert a Scala list for a Java API.', code: R`import scala.jdk.CollectionConverters.*
javaApi.process(List("a", "b").___)`, a: ['asJava'], e: 'asJava wraps the Scala collection as a java.util.List.' },
          {
            k: 'bug',
            code: R`@main def run(): Unit =
  val home: String = System.getenv("NO_SUCH_VAR")
  println(home.length)`,
            a: 2,
            e: 'getenv returns null for a missing variable, so home.length throws NullPointerException. Wrap it in Option.',
            fix: '  val home: String = Option(System.getenv("NO_SUCH_VAR")).getOrElse("")'
          },
          {
            k: 'out',
            code: R`import scala.jdk.CollectionConverters.*

@main def run(): Unit =
  val j = new java.util.ArrayList[Int]()
  j.add(5)
  j.add(7)
  println(j.asScala.map(_ * 2).toList)
  println(j)`,
            o: ['List(10, 14)\n[5, 7]', 'List(10, 14)\n[10, 14]', 'List(5, 7)\n[5, 7]', 'Buffer(10, 14)\n[5, 7]'],
            a: 0,
            e: 'map on the wrapper builds a new Scala collection; the Java list is unchanged and prints with square brackets.'
          }
        ],
        p: { task: 'Use java.time to print the date 100 days from 1 January 2025, and convert a java.util.HashMap of three openings to an immutable Scala Map. Print one value from it.', code: R`import java.time.LocalDate
import scala.jdk.CollectionConverters.*

@main def run(): Unit =
  println(LocalDate.of(2025, 1, 1).plusDays(100))` }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which statement about Scala Futures is true?', o: ['They start running as soon as they are created', 'They run only when Await.result is called', 'They always run on the main thread', 'They cannot fail'], a: 0, e: 'Futures are eager and run on an ExecutionContext.' },
      { k: 'mc', q: 'What is the main reason to use LazyList over List?', o: ['Elements are computed only when needed, so it can be infinite', 'It is always faster', 'It is mutable', 'It can hold different types'], a: 0, e: 'LazyList is lazy and memoising.' },
      { k: 'mc', q: 'Which profiler ships with the JDK and records low-overhead events?', o: ['Java Flight Recorder', 'scalafmt', 'MUnit', 'Coursier'], a: 0, e: 'JFR is built in; JDK Mission Control analyses its recordings.' },
      { k: 'mc', q: 'What does Cats Effect\'s Resource or ZIO\'s acquireRelease guarantee?', o: ['That an acquired resource is released, even on error or cancellation', 'That the program never fails', 'That code runs in parallel', 'That a value is cached'], a: 0, e: 'Resource safety is a key benefit of effect systems.' },
      {
        k: 'out',
        code: R`import scala.concurrent.{Future, Await}
import scala.concurrent.duration.*
import scala.concurrent.ExecutionContext.Implicits.global

@main def run(): Unit =
  val f = for
    a <- Future(3)
    b <- Future(4)
  yield a * b
  println(Await.result(f, 1.second))`,
        o: ['12', '7', 'Future(12)', '34'],
        a: 0,
        e: 'The for-comprehension combines the two results: 3 * 4.'
      },
      {
        k: 'out',
        code: R`@main def run(): Unit =
  println(LazyList.iterate(2)(_ * 3).take(4).toList)`,
        o: ['List(2, 6, 18, 54)', 'List(2, 5, 8, 11)', 'List(3, 6, 9, 12)', 'List(6, 18, 54, 162)'],
        a: 0,
        e: 'Start at 2 and multiply by 3 each step.'
      },
      {
        k: 'out',
        code: R`def pick(flag: Boolean, a: => String, b: => String): String =
  if flag then a else b

@main def run(): Unit =
  println(pick(false, { println("A"); "a" }, { println("B"); "b" }))`,
        o: ['B\nb', 'A\nB\nb', 'b', 'A\nb'],
        a: 0,
        e: 'By-name arguments are evaluated only when used; only b is used.'
      },
      {
        k: 'out',
        code: R`import scala.annotation.tailrec

@tailrec
def digits(n: Int, acc: Int = 0): Int =
  if n == 0 then acc else digits(n / 10, acc + 1)

@main def run(): Unit =
  println(digits(90210))`,
        o: ['5', '4', '12', '0'],
        a: 0,
        e: '90210 -> 9021 -> 902 -> 90 -> 9 -> 0: five steps.'
      },
      { k: 'fill', q: 'Make the chain lazy without building intermediate collections.', code: '(1 to 1000000).___.map(_ * 2).filter(_ > 10).head', a: ['view'], e: '.view makes the following operations lazy.' },
      { k: 'fill', q: 'Wrap a possibly-null Java result.', code: 'val name = ___(javaObj.getName)', a: ['Option'], e: 'Option(x) gives None for null.' },
      {
        k: 'bug',
        code: R`import scala.annotation.tailrec

class Walker:
  @tailrec
  def walk(n: Int): Int = if n == 0 then 0 else walk(n - 1)`,
        a: 5,
        e: 'walk is a public method of a non-final class and could be overridden, so @tailrec rejects it. Make it final (or private).',
        fix: '  final def walk(n: Int): Int = if n == 0 then 0 else walk(n - 1)'
      },
      {
        k: 'bug',
        code: R`import scala.concurrent.Future

@main def run(): Unit =
  val f = Future(1 + 1)
  println("started")`,
        a: 1,
        e: 'Future(...) needs an ExecutionContext, and none is in scope. Import the global one.',
        fix: 'import scala.concurrent.Future; import scala.concurrent.ExecutionContext.Implicits.global'
      },
      { k: 'mc', q: 'Why does a List[Int] use more memory than an Array[Int] of the same size?', o: ['List elements are boxed Integer objects in linked nodes', 'Arrays compress their data', 'Lists store each element twice', 'They use the same memory'], a: 0, e: 'Generic collections box primitives; Array[Int] is a primitive int[].' },
      { k: 'mc', q: 'How do Futures created before a for-comprehension behave?', o: ['They run concurrently, since they started before the for', 'They run one after another', 'They are cancelled', 'They never run'], a: 0, e: 'Creating them first lets them start at the same time.' }
    ]
  });
})();
