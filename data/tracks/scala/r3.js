/* Scala — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('scala', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Classes and objects',
        b: R`
Case classes are for plain data. When a type has **behaviour and hidden state**, use an ordinary **class**.

~~~scala
class Clock(startSeconds: Int):
  private var remaining = startSeconds

  def tick(): Unit =
    if remaining > 0 then remaining -= 1

  def seconds: Int = remaining

@main def run(): Unit =
  val c = Clock(3)     // Scala 3: "new" is optional
  c.tick()
  c.tick()
  println(c.seconds)   // 1
~~~

- The parameters after the class name form the **primary constructor**.
- A plain parameter («startSeconds») is private to the class. Write «val» or «var» in front to make it a public field: «class Player(val name: String)».
- «private» members cannot be used from outside.
- Methods with side effects are written with «()» («tick()»); pure accessors without («seconds»). That is a convention, not a rule.

Scala 2 needs «new Clock(3)» and braces around the body.

### object: a single instance
An **object** is a class with exactly one instance, created the first time it is used. Use it for utilities and constants:

~~~scala
object Board:
  val Size = 8
  def isOnBoard(file: Int, rank: Int): Boolean =
    file >= 1 && file <= Size && rank >= 1 && rank <= Size

println(Board.isOnBoard(9, 1))   // false
~~~

### Inheritance
A class can extend one other class (and many traits). Mark it «open» or «abstract» if it is designed to be extended:

~~~scala
abstract class Piece(val symbol: Char):
  def value: Int

class Rook extends Piece('R'):
  def value: Int = 5

val r = Rook()
println(s"${"${"}r.symbol}=${"${"}r.value}")   // R=5
~~~

### Equality and printing
A plain class compares by **identity**, and its default «toString» shows a name plus a hash code. Override «toString» (and «equals»/«hashCode» if needed), or use a case class when you want value semantics.`,
        m: ['Expecting a plain class parameter to be a public field. Add «val» to expose it.', 'Using a plain class for pure data and being surprised that two equal-looking objects are not «==».', 'Putting mutable state in an «object» that many threads share. An object is a global singleton.'],
        s: 'A class has a primary constructor (its parameters), fields, methods and private state; add val to a parameter to make it a public field. An object is a lazily created singleton for utilities and constants. Classes extend one class and many traits; abstract classes leave members undefined. Plain classes compare by identity.',
        q: [
          { k: 'mc', q: 'What is an «object» in Scala?', o: ['A class with exactly one instance', 'Any instance of any class', 'A Java interface', 'A mutable case class'], a: 0, e: 'object declares a singleton.' },
          { k: 'mc', q: 'How do you make a constructor parameter a public read-only field?', o: ['Write val before it: class P(val name: String)', 'Write public before it', 'It is public already', 'Use a getter annotation'], a: 0, e: 'val turns the parameter into a public field.' },
          {
            k: 'out',
            code: R`class Counter:
  private var n = 0
  def inc(): Counter =
    n += 1
    this
  def value: Int = n

@main def run(): Unit =
  val c = Counter()
  c.inc().inc().inc()
  println(c.value)`,
            o: ['3', '1', '0', 'Counter@3'],
            a: 0,
            e: 'inc returns the same Counter, so the three calls chain and n becomes 3.'
          },
          { k: 'fill', q: 'Declare a singleton holding constants.', code: R`___ Config:
  val BoardSize = 8`, a: ['object'], e: 'object creates one shared instance.' },
          {
            k: 'bug',
            code: R`class Player(name: String, rating: Int)

@main def run(): Unit =
  val p = Player("Ada", 1800)
  println(p.name)`,
            a: 1,
            e: 'Plain constructor parameters are private, so p.name does not compile. Make them vals.',
            fix: 'class Player(val name: String, val rating: Int)'
          },
          {
            k: 'out',
            code: R`class P(val name: String)
case class Q(name: String)

@main def run(): Unit =
  println(P("a") == P("a"))
  println(Q("a") == Q("a"))`,
            o: ['false\ntrue', 'true\ntrue', 'false\nfalse', 'true\nfalse'],
            a: 0,
            e: 'Plain classes compare by identity (two different objects); case classes compare fields.'
          }
        ],
        p: { task: 'Write a class ChessClock(minutes: Int) with private state for each side, methods switchTurn() and tick(), and a method display: String. Keep the state private.', code: R`class ChessClock(minutes: Int):
  private var white = minutes * 60
  private var black = minutes * 60
  private var whiteToMove = true
  // ...` }
      },
      {
        t: 'Companion objects',
        b: R`
An object with the **same name** as a class, in the **same file**, is its **companion object**. The two can see each other's private members.

Use the companion for things that belong to the type but not to any single instance: factory methods, constants, parsers.

~~~scala
class Square private (val file: Char, val rank: Int):
  override def toString: String = s"$file$rank"

object Square:
  def apply(name: String): Option[Square] =
    if name.length == 2 && name(0) >= 'a' && name(0) <= 'h'
       && name(1) >= '1' && name(1) <= '8'
    then Some(new Square(name(0), name(1).asDigit))
    else None

@main def run(): Unit =
  println(Square("e4"))   // Some(e4)
  println(Square("z9"))   // None
~~~

- «private» before the constructor stops anyone else calling «new Square(...)»; only the companion can.
- An **«apply»** method lets callers write «Square("e4")» as if calling the type.

### Constants and counters
~~~scala
class Game(val id: Int)

object Game:
  private var nextId = 1
  def create(): Game =
    val g = new Game(nextId)
    nextId += 1
    g

val a = Game.create()
val b = Game.create()
println(b.id)   // 2
~~~

### unapply: matching on your own classes
A companion can define «unapply» so the class works in patterns, like a case class:

~~~scala
class Move(val from: String, val to: String)
object Move:
  def unapply(m: Move): Option[(String, String)] = Some((m.from, m.to))

new Move("e2", "e4") match
  case Move(f, t) => println(s"$f-$t")   // e2-e4
~~~

Case classes generate a companion with «apply», «unapply» and more automatically.

### Static members
Scala has no «static» keyword. Anything Java would make static goes in the companion object.`,
        m: ['Putting the companion in a different file. It must be in the same file to be a companion.', 'Looking for a «static» keyword. Use the companion object.', 'Making a factory «apply» return a raw instance when the input can be invalid; return Option or Either instead.'],
        s: 'A companion object shares its class\'s name and file, and they can access each other\'s private members. Put factories (apply), constants and helpers there; it replaces Java\'s static members. A private constructor plus a validating apply controls how instances are made, and unapply enables pattern matching.',
        q: [
          { k: 'mc', q: 'What makes an object a companion object?', o: ['It has the same name as a class and is in the same file', 'It extends the class', 'It is marked with @companion', 'It has an apply method'], a: 0, e: 'Same name, same file.' },
          { k: 'mc', q: 'Where does Scala put what Java would declare static?', o: ['In the companion object', 'In a static block', 'In a trait', 'In package.scala only'], a: 0, e: 'Scala has no static keyword; companions play that role.' },
          {
            k: 'out',
            code: R`class Temp private (val c: Double)
object Temp:
  def fromF(f: Double): Temp = new Temp((f - 32) * 5 / 9)

@main def run(): Unit =
  println(Temp.fromF(50).c)`,
            o: ['10.0', '10', '18.0', '50.0'],
            a: 0,
            e: '(50 - 32) * 5 / 9 = 18 * 5 / 9 = 10.0, and a Double prints with .0.'
          },
          { k: 'fill', q: 'Name the companion method that lets callers write Square("e4").', code: R`object Square:
  def ___(name: String): Square = ???`, a: ['apply'], e: 'Square("e4") is shorthand for Square.apply("e4").' },
          {
            k: 'bug',
            code: R`class Id private (val n: Int)

@main def run(): Unit =
  val id = new Id(7)
  println(id.n)`,
            a: 1,
            e: 'The constructor is private, so only a companion object may call it, and there is none. Make the constructor public (or add a companion with a factory).',
            fix: 'class Id(val n: Int)'
          },
          {
            k: 'out',
            code: R`class Ticket(val n: Int)
object Ticket:
  private var count = 0
  def next(): Ticket =
    count += 1
    Ticket(count * 10)

@main def run(): Unit =
  Ticket.next()
  println(Ticket.next().n)`,
            o: ['20', '10', '1', '2'],
            a: 0,
            e: 'The first call sets count to 1; the second sets it to 2 and builds Ticket(20).'
          }
        ],
        p: { task: 'Give a Rating class a private constructor and a companion with apply(n: Int): Either[String, Rating] that rejects negative numbers and values over 4000.', code: R`class Rating private (val value: Int)

object Rating:
  def apply(n: Int): Either[String, Rating] = ???` }
      },
      {
        t: 'Extension methods',
        b: R`
**Extension methods** add new methods to a type you do not own, such as «String» or «Int», without changing it.

~~~scala
extension (s: String)
  def shout: String = s.toUpperCase + "!"
  def isSquareName: Boolean =
    s.length == 2 && s(0).isLetter && s(1).isDigit

@main def run(): Unit =
  println("check".shout)          // CHECK!
  println("e4".isSquareName)      // true
~~~

«extension (s: String)» names the value being extended. Every «def» indented under it becomes a method on String.

### Extending your own types
Extensions keep a type small while adding helpers where they are needed:

~~~scala
case class Square(file: Char, rank: Int)

extension (sq: Square)
  def up: Square = sq.copy(rank = sq.rank + 1)
  def name: String = s"${"${"}sq.file}${"${"}sq.rank}"

println(Square('e', 2).up.name)   // e3
~~~

### Generic extensions
~~~scala
extension [A](xs: List[A])
  def second: Option[A] = xs.drop(1).headOption

println(List(5, 6, 7).second)   // Some(6)
println(List(5).second)         // None
~~~

### Where are they visible?
An extension is visible where it is defined or imported. Put shared ones in an object and import them: «import chess.syntax.*». Extensions defined in a type's companion object are found automatically.

### Scala 2 equivalent
Scala 2 used an **implicit class**:

~~~scala
implicit class RichString(s: String) {
  def shout: String = s.toUpperCase + "!"
}
~~~

You will meet it in older code. In Scala 3, prefer «extension».`,
        m: ['Defining an extension and forgetting to import it where it is used.', 'Naming an extension like an existing member. The real member wins, so your extension is silently ignored.', 'Using extensions for everything. If the method belongs to your own type\'s core behaviour, put it in the class.'],
        s: 'extension (x: T) adds methods to an existing type without changing it. Extensions can be generic (extension [A](xs: List[A])) and are visible where defined or imported, or automatically from the type\'s companion. Scala 2 used implicit classes for the same job.',
        q: [
          { k: 'mc', q: 'What do extension methods let you do?', o: ['Add methods to an existing type without modifying it', 'Change a class\'s private fields', 'Inherit from final classes', 'Speed up existing methods'], a: 0, e: 'They add new methods that look like members.' },
          { k: 'mc', q: 'What was the Scala 2 way of writing extension methods?', o: ['implicit class', 'extends', 'static methods', 'macro annotations'], a: 0, e: 'Scala 2 used implicit classes; Scala 3 has extension.' },
          {
            k: 'out',
            code: R`extension (n: Int)
  def squared: Int = n * n
  def isBig: Boolean = n > 10

@main def run(): Unit =
  println(3.squared)
  println(4.squared.isBig)`,
            o: ['9\ntrue', '9\nfalse', '6\ntrue', '9\n16'],
            a: 0,
            e: '3 squared is 9. 4 squared is 16, which is more than 10.'
          },
          { k: 'fill', q: 'Add a method to String.', code: R`___ (s: String)
  def twice: String = s + s`, a: ['extension'], e: 'extension (s: String) starts an extension block.' },
          {
            k: 'bug',
            code: R`extension (s: String)
  def initials: String = s.split(" ").map(_.head)

@main def run(): Unit =
  println("Magnus Carlsen".initials)`,
            a: 2,
            e: 'map(_.head) gives an Array[Char], not a String. Join the characters with mkString.',
            fix: '  def initials: String = s.split(" ").map(_.head).mkString'
          },
          {
            k: 'out',
            code: R`extension [A](xs: List[A])
  def middle: Option[A] = xs.lift(xs.length / 2)

@main def run(): Unit =
  println(List("a", "b", "c").middle)
  println(List[Int]().middle)`,
            o: ['Some(b)\nNone', 'b\nNone', 'Some(a)\nNone', 'Some(b)\nSome(0)'],
            a: 0,
            e: 'lift(i) returns Some(element) or None. Index 3 / 2 = 1 is "b"; the empty list gives None.'
          }
        ],
        p: { task: 'Write extension methods on Char for files: isFile (a to h) and next (the next file, or None after h). Test them on \'a\' and \'h\'.', code: R`extension (c: Char)
  def isFile: Boolean = ???
  def nextFile: Option[Char] = ???` }
      },
      {
        t: 'given and using',
        b: R`
Some values are needed almost everywhere: a configuration, a database connection, a way to compare things. Passing them by hand to every call is noisy. Scala 3's **contextual parameters** pass them for you.

### using: a parameter the compiler fills in
~~~scala
case class Settings(verbose: Boolean)

def log(msg: String)(using s: Settings): Unit =
  if s.verbose then println(s"[log] $msg")

given Settings = Settings(verbose = true)

@main def run(): Unit =
  log("engine started")    // [log] engine started
~~~

- The «(using s: Settings)» parameter list is filled automatically.
- The compiler looks for a **«given»** instance of the right type in scope.
- You can still pass one yourself: «log("quiet")(using Settings(false))».

### Naming and summoning
~~~scala
given defaultDepth: Int = 3

def search()(using depth: Int): String = s"searching $depth plies"
println(search())            // searching 3 plies
println(summon[Int])         // 3
~~~

«summon[T]» fetches the given instance of type «T». (Using a plain «Int» as a given is just for illustration; real code uses specific types so there is no confusion.)

### Passing it on
A method with a «using» parameter can call other methods that need the same given; it flows through automatically:

~~~scala
def analyse(fen: String)(using Settings): Unit =
  log(s"analysing $fen")   // the Settings given is passed along
~~~

You can leave the parameter unnamed, as here, when you only pass it on.

### Importing givens
A normal «import pkg.*» does **not** bring in givens. You must ask for them: «import pkg.given» (or «import pkg.{given, *}»). This keeps contextual values visible and deliberate.

### Scala 2 equivalent
Scala 2 used the keyword «implicit» for both sides: «implicit val settings: Settings = ...» and «def log(msg: String)(implicit s: Settings)». Scala 3 splits that overloaded word into «given» (providing) and «using» (requiring).`,
        m: ['Expecting «import pkg.*» to bring in givens. Use «import pkg.given».', 'Defining two givens of the same type in the same scope, which makes the lookup ambiguous and fails to compile.', 'Using very general types such as Int or String as givens in real code. Wrap them in a specific type.'],
        s: 'A using parameter is filled in by the compiler from a given instance of the right type in scope. summon[T] fetches a given; you can always pass one explicitly with (using x). Givens flow through methods that also take using parameters, and must be imported with import pkg.given. Scala 2 used implicit for both roles.',
        q: [
          { k: 'mc', q: 'What does the compiler do with a «(using s: Settings)» parameter?', o: ['Fills it with a given Settings instance found in scope', 'Makes it optional and passes null', 'Reads it from a configuration file', 'Asks the user at run time'], a: 0, e: 'Contextual parameters are resolved from givens at compile time.' },
          { k: 'mc', q: 'How do you import given instances from a package?', o: ['import pkg.given', 'import pkg.*', 'import given pkg', 'using pkg'], a: 0, e: 'Givens need an explicit given import.' },
          {
            k: 'out',
            code: R`case class Prefix(p: String)

def tag(s: String)(using pre: Prefix): String = pre.p + s

given Prefix = Prefix(">> ")

@main def run(): Unit =
  println(tag("e4"))
  println(tag("d4")(using Prefix("# ")))`,
            o: ['>> e4\n# d4', '>> e4\n>> d4', 'e4\nd4', '# e4\n# d4'],
            a: 0,
            e: 'The first call uses the given; the second passes a Prefix explicitly.'
          },
          { k: 'fill', q: 'Fetch the given instance of Settings.', code: 'val s = ___[Settings]', a: ['summon'], e: 'summon[T] returns the given T in scope.' },
          {
            k: 'bug',
            code: R`case class Depth(n: Int)

def think()(using d: Depth): String = s"depth ${"${"}d.n}"

@main def run(): Unit =
  println(think())`,
            a: 6,
            e: 'No given Depth is in scope, so the compiler reports "No given instance of type Depth". Provide one or pass it explicitly.',
            fix: '  println(think()(using Depth(4)))'
          },
          { k: 'mc', q: 'Which Scala 2 keyword did given and using replace?', o: ['implicit', 'lazy', 'override', 'sealed'], a: 0, e: 'Scala 2 used implicit for both providing and requiring contextual values.' }
        ],
        p: { task: 'Create case class Theme(light: Char, dark: Char), a function drawRow(rank: Int)(using Theme): String that draws 8 squares, and a given default Theme. Call it with the default and with an explicit Theme.', code: R`case class Theme(light: Char, dark: Char)

def drawRow(rank: Int)(using t: Theme): String = ???` }
      },
      {
        t: 'Type classes',
        b: R`
A **type class** describes a capability ("can be shown as text", "can be compared") separately from the types that have it. You can add the capability to any type, even ones you did not write. Givens make this pattern easy.

### 1. Define the capability as a generic trait
~~~scala
trait Show[A]:
  extension (a: A) def show: String
~~~

### 2. Provide instances with given
~~~scala
case class Square(file: Char, rank: Int)

object Show:
  given Show[Int] with
    extension (a: Int) def show: String = s"#$a"

  given Show[Square] with
    extension (sq: Square) def show: String = s"${"${"}sq.file}${"${"}sq.rank}"
~~~

Givens in the type class's companion object are found automatically.

### 3. Use it with a context bound
«[A: Show]» means "any type A that has a given Show[A]":

~~~scala
def describeAll[A: Show](xs: List[A]): String =
  xs.map(_.show).mkString(", ")

@main def run(): Unit =
  println(describeAll(List(1, 2)))                       // #1, #2
  println(describeAll(List(Square('e', 4))))             // e4
~~~

A context bound is shorthand for a «using» parameter: «def f[A](xs: List[A])(using Show[A])».

### Type classes you already use
The standard library is full of them. «sorted» needs an «Ordering»:

~~~scala
case class Player(name: String, rating: Int)

given Ordering[Player] = Ordering.by((p: Player) => p.rating)

val ps = List(Player("Ada", 1900), Player("Bob", 1500))
println(ps.sorted.map(_.name))   // List(Bob, Ada)
println(ps.max.name)             // Ada
~~~

«Numeric» powers «sum», and libraries such as Cats are built around type classes like «Monoid» and «Functor».

### Why not just a trait on the class?
- You can add instances for types you do not own («Int», Java classes).
- One type can have different instances in different places.
- The compiler checks that an instance exists before the program runs.`,
        m: ['Calling a type class method when no instance exists; read the "No given instance" error, then add the given.', 'Defining instances in a random object and forgetting to import them. Put them in the companion of the type class or of the data type.', 'Writing a type class when a simple method or trait would do. Use them for capabilities across many unrelated types.'],
        s: 'A type class is a generic trait (Show[A]) plus given instances for each type that supports it. Context bounds ([A: Show]) require an instance; givens in companion objects are found automatically. Ordering and Numeric are standard type classes behind sorted, max and sum.',
        q: [
          { k: 'mc', q: 'What does the context bound «[A: Show]» mean?', o: ['A given Show[A] must be available', 'A is a subtype of Show', 'A must be a String', 'Show is optional'], a: 0, e: 'It is shorthand for a using Show[A] parameter.' },
          { k: 'mc', q: 'Which standard type class does «sorted» require?', o: ['Ordering', 'Show', 'Equals', 'Comparable only'], a: 0, e: 'sorted takes a given Ordering[A].' },
          {
            k: 'out',
            code: R`trait Describe[A]:
  def describe(a: A): String

given Describe[Int] with
  def describe(a: Int): String = if a % 2 == 0 then "even" else "odd"

def say[A](a: A)(using d: Describe[A]): String = d.describe(a)

@main def run(): Unit =
  println(say(7) + "/" + say(10))`,
            o: ['odd/even', 'even/odd', 'odd/odd', '7/10'],
            a: 0,
            e: 'The given Describe[Int] is used for both calls: 7 is odd, 10 is even.'
          },
          { k: 'fill', q: 'Require a given Ordering for A using a context bound.', code: 'def best[A: ___](xs: List[A]): A = xs.max', a: ['Ordering'], e: 'max needs an Ordering[A].' },
          {
            k: 'bug',
            code: R`case class Player(name: String, rating: Int)

@main def run(): Unit =
  val ps = List(Player("Ada", 1900), Player("Bob", 1500))
  println(ps.sorted.head.name)`,
            a: 5,
            e: 'There is no Ordering[Player], so sorted does not compile. Sort by a field instead (or define a given Ordering).',
            fix: '  println(ps.sortBy(_.rating).head.name)'
          },
          {
            k: 'out',
            code: R`case class P(name: String, rating: Int)
given Ordering[P] = Ordering.by((p: P) => p.rating)

@main def run(): Unit =
  val ps = List(P("a", 3), P("b", 1), P("c", 2))
  println(ps.sorted.map(_.name).mkString)`,
            o: ['bca', 'abc', 'acb', 'cba'],
            a: 0,
            e: 'Sorting by rating 1, 2, 3 gives b, c, a.'
          }
        ],
        p: { task: 'Define a type class Value[A] { def points(a: A): Int } with instances for a Piece enum and for List[A] when A has a Value (sum the points). Write total[A: Value](a: A).', code: R`trait Value[A]:
  def points(a: A): Int

enum Piece:
  case Pawn, Knight, Rook` }
      },
      {
        t: 'Generics and variance',
        b: R`
**Generics** let one piece of code work with many types. «A» below is a **type parameter**:

~~~scala
case class Box[A](value: A):
  def map[B](f: A => B): Box[B] = Box(f(value))

def firstOr[A](xs: List[A], default: A): A =
  xs.headOption.getOrElse(default)

@main def run(): Unit =
  println(Box(3).map(_ * 2))           // Box(6)
  println(firstOr(List("e4"), "none"))  // e4
  println(firstOr(List[Int](), 0))      // 0
~~~

The compiler infers «A» from the arguments; you can also write it: «firstOr[Int](Nil, 0)».

### Bounds
An **upper bound** «A <: Piece» means "A must be Piece or a subtype":

~~~scala
trait Piece:
  def value: Int
case class Rook() extends Piece:
  def value = 5

def total[A <: Piece](ps: List[A]): Int = ps.map(_.value).sum
println(total(List(Rook(), Rook())))   // 10
~~~

### Variance
If «Rook» is a «Piece», is «List[Rook]» a «List[Piece]»? That depends on **variance**:

- **Covariant** «[+A]»: yes. «List[+A]», «Vector[+A]» and «Option[+A]» are covariant, so «List[Rook]» can be used where «List[Piece]» is expected. Safe because they are read-only.
- **Contravariant** «[-A]»: the opposite. Something that **consumes** Pieces can be used where something that consumes Rooks is needed. Function parameters are contravariant: «Function1[-A, +B]».
- **Invariant** «[A]» (the default): no relationship. «Array[A]» and mutable collections are invariant, because allowing it would let you put a Bishop into an array of Rooks.

~~~scala
val rooks: List[Rook] = List(Rook())
val pieces: List[Piece] = rooks        // fine: List is covariant

import scala.collection.mutable.ArrayBuffer
val rb: ArrayBuffer[Rook] = ArrayBuffer(Rook())
// val pb: ArrayBuffer[Piece] = rb     // error: ArrayBuffer is invariant
~~~

### A note on complexity
Generic code is not slower to write correctly, but choose structures wisely. «List» prepend is O(1) and indexing O(n); «Vector» indexing is effectively constant; «Map» and «Set» lookups are effectively O(1) on average. Pick the collection that matches how you access the data.`,
        m: ['Expecting «ArrayBuffer[Rook]» to be an «ArrayBuffer[Piece]». Mutable collections are invariant.', 'Adding «+» to a type parameter used as a method parameter type; the compiler rejects it ("covariant type A occurs in contravariant position").', 'Writing «Any» instead of a type parameter, which throws away type safety.'],
        s: 'Type parameters ([A]) make classes and methods generic, and are usually inferred. Upper bounds (A <: T) restrict them. Variance says how subtyping carries over: +A covariant (List, Option), -A contravariant (function inputs), and invariant by default (Array, mutable collections).',
        q: [
          { k: 'mc', q: 'List is declared List[+A]. What does that allow?', o: ['A List[Rook] can be used where a List[Piece] is expected', 'A List[Piece] can be used where a List[Rook] is expected', 'Lists can hold only one type', 'Lists can be changed in place'], a: 0, e: '+A is covariance: subtyping is kept.' },
          { k: 'mc', q: 'Why are mutable collections invariant?', o: ['Otherwise you could insert the wrong subtype through a supertype reference', 'Because they are faster that way', 'Because Java requires it', 'They are actually covariant'], a: 0, e: 'Writing through a List[Piece] view of a Rook buffer would break type safety.' },
          {
            k: 'out',
            code: R`def pair[A](a: A, b: A): List[A] = List(a, b)

@main def run(): Unit =
  println(pair(1, 2))
  println(pair("x", "y").reverse)`,
            o: ['List(1, 2)\nList(y, x)', 'List(1, 2)\nList(x, y)', '(1,2)\nList(y, x)', 'List(2, 1)\nList(y, x)'],
            a: 0,
            e: 'pair builds a two-element list; the second one is reversed.'
          },
          { k: 'fill', q: 'Make A covariant.', code: 'trait Source[___A]:\n  def next(): A', a: ['+'], e: '+A marks a covariant type parameter.' },
          {
            k: 'bug',
            code: R`case class Box[A](value: A)

@main def run(): Unit =
  val b: Box[Int] = Box("seven")
  println(b.value)`,
            a: 4,
            e: 'Box("seven") is a Box[String], not a Box[Int].',
            fix: '  val b: Box[Int] = Box(7)'
          },
          {
            k: 'out',
            code: R`case class Box[A](value: A):
  def map[B](f: A => B): Box[B] = Box(f(value))

@main def run(): Unit =
  println(Box("rook").map(_.length).map(_ + 1))`,
            o: ['Box(5)', 'Box(4)', 'Box(rook1)', '5'],
            a: 0,
            e: '"rook".length is 4, plus 1 is 5, still inside a Box.'
          }
        ],
        p: { task: 'Write a generic case class Pair[A](left: A, right: A) with a method swap and a method map[B]. Then write a method largest[A: Ordering](p: Pair[A]): A.', code: R`case class Pair[A](left: A, right: A):
  def swap: Pair[A] = ???` }
      },
      {
        t: 'Opaque types',
        b: R`
A rating and a move number are both «Int»s, but mixing them up is a bug. **Opaque type aliases** (new in Scala 3) give a type its own identity, with **no run-time cost**.

~~~scala
object Chess:
  opaque type Rating = Int

  object Rating:
    def apply(n: Int): Rating = n
    def fromString(s: String): Option[Rating] = s.toIntOption

  extension (r: Rating)
    def value: Int = r
    def +(points: Int): Rating = r + points

import Chess.*

@main def run(): Unit =
  val r = Rating(1500)
  println((r + 20).value)    // 1520
  // val n: Int = r          // error: Found Rating, Required Int
~~~

- **Inside** the defining scope («object Chess»), «Rating» *is* an «Int».
- **Outside**, «Rating» and «Int» are different types. You must use the methods you chose to expose.
- At run time it is just an «Int»: no wrapper object, no extra memory.

### Compared with a case class wrapper
«case class Rating(value: Int)» also prevents mix-ups, but each value is an object on the heap. Opaque types give the same safety for free. Scala 2 used **value classes** («extends AnyVal») for a similar effect, but they still allocate in some situations.

### Validation in the companion
Make the companion the only way in, and you can guarantee rules:

~~~scala
object Squares:
  opaque type Rank = Int
  object Rank:
    def of(n: Int): Option[Rank] =
      if n >= 1 && n <= 8 then Some(n) else None
  extension (r: Rank) def toInt: Int = r

import Squares.*
println(Rank.of(9))          // None
println(Rank.of(4).map(_.toInt))   // Some(4)
~~~

When printed, an opaque value shows its underlying value, because at run time it *is* that value.`,
        m: ['Defining an opaque type at the top level of a file with its helpers scattered elsewhere; keep the type, companion and extensions together in one object.', 'Expecting «toString» or pattern matching to know about the opaque type at run time. It is erased to the underlying type.', 'Forgetting to expose any methods, which leaves the type unusable outside its scope.'],
        s: 'opaque type Rating = Int creates a distinct type outside its defining scope while staying a plain Int at run time. Expose constructors in a companion and operations as extension methods. It is a zero-cost replacement for wrapper case classes and Scala 2 value classes.',
        q: [
          { k: 'mc', q: 'What is the run-time cost of an opaque type alias?', o: ['None: it is the underlying type at run time', 'One extra object per value', 'A hash map lookup on every use', 'It doubles memory use'], a: 0, e: 'Opaque types are erased to their underlying type.' },
          { k: 'mc', q: 'Where is an opaque type known to equal its underlying type?', o: ['Only inside the scope where it is defined', 'Everywhere', 'Nowhere', 'Only in test code'], a: 0, e: 'Outside the defining scope the two types are distinct.' },
          {
            k: 'out',
            code: R`object M:
  opaque type Meters = Double
  def meters(d: Double): Meters = d
  extension (m: Meters) def double: Meters = m * 2

import M.*

@main def run(): Unit =
  println(meters(1.5).double)`,
            o: ['3.0', '3', 'Meters(3.0)', '1.5'],
            a: 0,
            e: 'At run time a Meters is a Double, so 1.5 * 2 prints as 3.0.'
          },
          { k: 'fill', q: 'Declare a zero-cost distinct type over Int.', code: R`object Ids:
  ___ type PlayerId = Int`, a: ['opaque'], e: 'opaque type makes the alias distinct outside its scope.' },
          {
            k: 'bug',
            code: R`object Ids:
  opaque type PlayerId = Int
  def make(n: Int): PlayerId = n
  extension (p: PlayerId) def value: Int = p

import Ids.*

@main def run(): Unit =
  val id: PlayerId = make(7)
  val n: Int = id + 1
  println(n)`,
            a: 10,
            e: 'Outside Ids, PlayerId is not an Int, so + is not available. Use the exposed value method.',
            fix: '  val n: Int = id.value + 1'
          },
          { k: 'mc', q: 'What did Scala 2 often use for a similar purpose?', o: ['Value classes that extend AnyVal', 'Enumeration', 'Implicit conversions to String', 'Abstract classes'], a: 0, e: 'Value classes avoided allocation in many, but not all, cases.' }
        ],
        p: { task: 'Create opaque types FileIdx and RankIdx (both Int, 0 to 7) with validated constructors, so a method square(f: FileIdx, r: RankIdx) cannot be called with the arguments swapped.', code: R`object Coords:
  opaque type FileIdx = Int
  opaque type RankIdx = Int
  // companions and extensions` }
      },
      {
        t: 'sbt projects and testing with MUnit',
        b: R`
### sbt: the standard build tool
**sbt** is the most widely used build tool for Scala. A typical project looks like this:

~~~text
my-engine/
  build.sbt                 the build definition
  project/
    build.properties        which sbt version to use
    plugins.sbt             sbt plugins
  src/
    main/scala/             your code
    test/scala/             your tests
~~~

A small «build.sbt», written in Scala itself:

~~~scala
ThisBuild / scalaVersion := "3.3.4"

lazy val root = project
  .in(file("."))
  .settings(
    name := "my-engine",
    libraryDependencies += "org.scalameta" %% "munit" % munitVersion % Test
  )
~~~

Here «munitVersion» stands for a version string; check the library's site for the current release. «%%» adds the Scala version suffix to the artifact name, and «% Test» makes the library available only to tests.

Common commands:

~~~bash
sbt compile      # compile main code
sbt test         # compile and run all tests
sbt run          # run the main method
sbt ~test        # re-run tests on every file save
sbt console      # a REPL with your project on the classpath
~~~

Running «sbt» alone opens an interactive shell, which is much faster for repeated commands because the JVM stays warm.

### Packages
Files usually start with a «package» line matching their folder: «package chess.engine». Other files import from it: «import chess.engine.Board».

### Testing with MUnit
**MUnit** is a simple, popular test library. **ScalaTest** is the long-established alternative you will also see.

~~~scala
// src/test/scala/BoardSuite.scala
class BoardSuite extends munit.FunSuite {
  test("a new board has 32 pieces") {
    assertEquals(Board.initial.pieces.size, 32)
  }

  test("e4 is a valid square") {
    assert(Square.parse("e4").isDefined)
  }
}
~~~

- «assertEquals(actual, expected)» compares and prints a clear diff on failure.
- «assert(cond)» checks a Boolean.
- «intercept[NumberFormatException] { ... }» checks that code throws.

The ScalaTest equivalent uses «class BoardSpec extends org.scalatest.funsuite.AnyFunSuite» with «test("...") { assert(...) }».

### Scala CLI for small projects
For a single file or a few, Scala CLI can test too: put tests in files ending «.test.scala», declare the test library with a «//> using test.dep» directive, and run «scala test .».`,
        m: ['Putting test files under «src/main/scala». They belong in «src/test/scala».', 'Using a single «%» for Scala libraries, which drops the Scala version suffix and fails to resolve. Scala libraries use «%%».', 'Restarting «sbt» for every command. Keep the sbt shell open; the warm JVM is much faster.', 'Swapping the arguments of «assertEquals». The first is the actual value, the second the expected one, which matters for the failure message.'],
        s: 'sbt builds Scala projects from build.sbt, with code in src/main/scala and tests in src/test/scala. %% adds the Scala version to a dependency and % Test limits it to tests. sbt compile, test, run and ~test cover daily work. MUnit (or ScalaTest) suites use test("name") with assertEquals and assert. Scala CLI suits small projects.',
        q: [
          { k: 'mc', q: 'Where do test files go in an sbt project?', o: ['src/test/scala', 'src/main/scala', 'project/', 'test.sbt'], a: 0, e: 'sbt follows the Maven-style layout.' },
          { k: 'mc', q: 'What does «%%» do in a library dependency?', o: ['Appends the Scala binary version to the artifact name', 'Marks the library as test-only', 'Downloads the latest version', 'Makes the dependency optional'], a: 0, e: 'Scala libraries are published per Scala version, e.g. munit_3.' },
          { k: 'mc', q: 'What does «sbt ~test» do?', o: ['Re-runs the tests every time a source file changes', 'Runs tests in reverse order', 'Skips the tests', 'Deletes old test results'], a: 0, e: 'The ~ prefix watches files and repeats the command.' },
          { k: 'fill', q: 'Make the dependency available only to tests.', code: 'libraryDependencies += "org.scalameta" %% "munit" % munitVersion % ___', a: ['Test'], e: '% Test scopes the library to the test configuration.' },
          {
            k: 'bug',
            code: R`class MathSuite extends munit.FunSuite {
  test("integer division") {
    assertEquals(7 / 2, 3.5)
  }
}`,
            a: 3,
            e: '7 / 2 is Int division and gives 3, so the expected value is wrong (and the types differ).',
            fix: '    assertEquals(7 / 2, 3)'
          },
          {
            k: 'out',
            code: R`def check(name: String, ok: Boolean): String =
  if ok then s"+ $name" else s"X $name"

@main def run(): Unit =
  println(check("adds", 1 + 1 == 2))
  println(check("divides", 7 / 2 == 3.5))`,
            o: ['+ adds\nX divides', '+ adds\n+ divides', 'X adds\nX divides', '+ adds'],
            a: 0,
            e: '1 + 1 == 2 is true; 7 / 2 is 3, which is not 3.5, so the second check fails.'
          }
        ],
        p: { task: 'Create an sbt project with a Square.parse(s: String): Option[Square] function and an MUnit suite with three tests: a valid square, an invalid file letter and an invalid rank.', code: R`class SquareSuite extends munit.FunSuite {
  test("parses e4") {
    assertEquals(Square.parse("e4").map(_.toString), Some("e4"))
  }
}` }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which feature replaced Scala 2\'s implicit parameters?', o: ['using clauses with given instances', 'extension methods', 'opaque types', 'enums'], a: 0, e: 'given provides values; using requires them.' },
      { k: 'mc', q: 'What is the main purpose of a type class?', o: ['To add a capability to types, including ones you do not own, without changing them', 'To make a class abstract', 'To store type names at run time', 'To replace inheritance completely'], a: 0, e: 'Instances are defined separately from the types.' },
      { k: 'mc', q: 'Which is contravariant in its parameter type?', o: ['A function input, as in Function1[-A, +B]', 'List[+A]', 'Option[+A]', 'Array[A]'], a: 0, e: 'A function that accepts any Piece can stand in for one that accepts Rooks.' },
      {
        k: 'out',
        code: R`class Acc(start: Int):
  private var total = start
  def add(n: Int): Unit = total += n
  def get: Int = total

@main def run(): Unit =
  val a = Acc(10)
  a.add(5)
  a.add(-3)
  println(a.get)`,
        o: ['12', '15', '10', '18'],
        a: 0,
        e: '10 + 5 - 3 = 12.'
      },
      {
        k: 'out',
        code: R`extension (s: String)
  def vowels: Int = s.count(c => "aeiou".contains(c))

@main def run(): Unit =
  println("checkmate".vowels)`,
        o: ['3', '2', '4', '9'],
        a: 0,
        e: 'c-h-e-c-k-m-a-t-e has e, a, e: three vowels.'
      },
      {
        k: 'out',
        code: R`case class Cfg(sep: String)
given Cfg = Cfg("|")

def join(xs: List[String])(using c: Cfg): String = xs.mkString(c.sep)

@main def run(): Unit =
  println(join(List("a", "b", "c")))`,
        o: ['a|b|c', 'a,b,c', 'abc', 'List(a, b, c)'],
        a: 0,
        e: 'The given Cfg supplies "|" as the separator.'
      },
      {
        k: 'out',
        code: R`object Shop:
  private var n = 0
  def next(): Int =
    n += 1
    n

@main def run(): Unit =
  Shop.next()
  Shop.next()
  println(Shop.next() * 10)`,
        o: ['30', '10', '20', '3'],
        a: 0,
        e: 'The single object keeps its state between calls: 1, 2, then 3, times 10.'
      },
      { k: 'fill', q: 'Give A an upper bound so it must be a Piece.', code: 'def best[A ___ Piece](xs: List[A]): A = xs.head', a: ['<:'], e: '<: sets an upper type bound.' },
      { k: 'fill', q: 'Provide an instance for the type class.', code: '___ Ordering[Player] = Ordering.by((p: Player) => p.rating)', a: ['given'], e: 'given defines a contextual instance.' },
      {
        k: 'bug',
        code: R`trait Show[A]:
  def show(a: A): String

def print[A](a: A)(using s: Show[A]): Unit = println(s.show(a))

@main def run(): Unit =
  print(42)`,
        a: 7,
        e: 'There is no given Show[Int] in scope, so the call does not compile. Provide the instance (or pass it explicitly).',
        fix: '  print(42)(using new Show[Int] { def show(a: Int) = a.toString })'
      },
      {
        k: 'bug',
        code: R`// build.sbt
libraryDependencies += "org.scalameta" % "munit" % munitVersion % Test`,
        a: 2,
        e: 'A Scala library needs %% so the Scala version suffix is added to the artifact name.',
        fix: 'libraryDependencies += "org.scalameta" %% "munit" % munitVersion % Test'
      },
      { k: 'mc', q: 'Why make a class\'s constructor private and add a companion apply?', o: ['To control and validate how instances are created', 'To make the class faster', 'To allow inheritance from Java', 'To hide the class from tests'], a: 0, e: 'Only the companion can then construct instances.' },
      { k: 'mc', q: 'Which MUnit assertion compares an actual value with an expected one?', o: ['assertEquals', 'assertSame', 'expectEqual', 'checkThat'], a: 0, e: 'assertEquals(actual, expected) shows a diff on failure.' },
      { k: 'mc', q: 'Outside its defining object, an opaque type Rating = Int is...', o: ['a distinct type that cannot be used as an Int', 'exactly the same as Int', 'a String', 'a case class'], a: 0, e: 'That separation is the whole point.' }
    ]
  });
})();
