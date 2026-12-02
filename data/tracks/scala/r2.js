/* Scala — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('scala', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Higher-order functions: map, filter and foreach',
        b: R`
A **higher-order function** is a function that takes another function as an argument (or returns one). Scala collections are full of them, and they replace most loops.

### map: transform every element
~~~scala
@main def run(): Unit =
  val ratings = List(1500, 1720, 2050)
  val boosted = ratings.map(r => r + 10)
  println(boosted)                       // List(1510, 1730, 2060)
  println(ratings.map(_ / 100))          // List(15, 17, 20)
~~~

«_ / 100» is shorthand for «r => r / 100». Each «_» stands for the next parameter, used once.

### filter: keep some elements
~~~scala
val moves = List("e4", "Nf3", "Bb5", "O-O")
println(moves.filter(_.length == 3))     // List(Nf3, Bb5, O-O)
println(moves.filterNot(_.startsWith("N"))) // List(e4, Bb5, O-O)
~~~

### foreach: do something with each element
«foreach» runs a function for its effect and returns «Unit»:

~~~scala
List("a", "b").foreach(println)
~~~

### Chaining
These methods return new collections, so you can chain them into a **pipeline**:

~~~scala
val names = List("ada", "bob", "carlsen")
val result = names
  .filter(_.length > 3)
  .map(_.capitalize)
println(result)   // List(Carlsen)
~~~

### Other everyday ones
- «count(p)» — how many satisfy «p».
- «exists(p)» / «forall(p)» — does any / every element satisfy «p»?
- «find(p)» — the first match as an «Option».
- «takeWhile(p)» / «dropWhile(p)» — take or skip from the front while «p» holds.

~~~scala
val xs = List(3, 8, 1, 9)
println(xs.count(_ > 2))      // 3
println(xs.exists(_ > 8))     // true
println(xs.forall(_ > 0))     // true
println(xs.find(_ > 5))       // Some(8)
~~~`,
        m: ['Using «map» when you only want side effects such as printing. Use «foreach».', 'Using «_» twice expecting the same value: «_ * _» means a two-parameter function, not «x * x».', 'Forgetting that «find» returns an Option, then treating the result as the element itself.'],
        s: 'Higher-order functions take functions as arguments. map transforms every element, filter keeps matching ones, foreach runs an effect, and count, exists, forall, find, takeWhile and dropWhile cover common questions. _ is shorthand for a lambda parameter. Chain them into readable pipelines.',
        q: [
          { k: 'mc', q: 'What is a higher-order function?', o: ['A function that takes or returns another function', 'A function defined at the top of a file', 'A function with more than three parameters', 'A function that runs faster'], a: 0, e: 'map and filter are higher-order: you pass them a function.' },
          { k: 'mc', q: 'What does «List(1, 5, 9).find(_ > 4)» return?', o: ['Some(5)', '5', 'List(5, 9)', 'true'], a: 0, e: 'find gives the first match wrapped in an Option.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val xs = List(1, 2, 3, 4, 5)
  println(xs.filter(_ % 2 == 1).map(_ * 10))`,
            o: ['List(10, 30, 50)', 'List(20, 40)', 'List(10, 20, 30, 40, 50)', 'List(1, 3, 5)'],
            a: 0,
            e: 'filter keeps 1, 3 and 5; map multiplies each by 10.'
          },
          { k: 'fill', q: 'Keep only the strings longer than 2 characters.', code: 'words.___(_.length > 2)', a: ['filter'], e: 'filter keeps elements for which the function is true.' },
          {
            k: 'bug',
            code: R`@main def run(): Unit =
  val xs = List(2, 3, 4)
  val squares = xs.map(_ * _)
  println(squares)`,
            a: 3,
            e: '_ * _ is a function of two parameters, but map passes one. Name the parameter to use it twice.',
            fix: '  val squares = xs.map(x => x * x)'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val xs = List(4, 6, 7, 8)
  println(xs.takeWhile(_ % 2 == 0))
  println(xs.forall(_ > 3))`,
            o: ['List(4, 6)\ntrue', 'List(4, 6, 8)\ntrue', 'List(4, 6)\nfalse', 'List(7, 8)\ntrue'],
            a: 0,
            e: 'takeWhile stops at 7, the first odd number. Every element is above 3, so forall is true.'
          }
        ],
        p: { task: 'Given a list of game lengths in moves, print the number of games longer than 40 moves, whether any lasted over 100, and the list of lengths converted to "N moves" strings.', code: R`@main def run(): Unit =
  val lengths = List(32, 57, 41, 120, 18)
  // count, exists, map
` }
      },
      {
        t: 'fold, reduce and flatMap',
        b: R`
### foldLeft: combine everything into one value
«foldLeft» walks the collection from left to right, carrying an **accumulator**:

~~~scala
@main def run(): Unit =
  val points = List(1.0, 0.5, 1.0, 0.0)
  val total = points.foldLeft(0.0)((acc, p) => acc + p)
  println(total)                         // 2.5

  val word = List("c", "a", "t").foldLeft("")(_ + _)
  println(word)                          // cat
~~~

- The first argument list holds the **start value** («0.0»).
- The second is a function «(accumulator, element) => newAccumulator».

### reduce
«reduce» is like fold but uses the first element as the start. It throws on an empty collection:

~~~scala
println(List(3, 9, 4).reduce(_ max _))   // 9
println(List(3, 9, 4).sum)               // 16 (sum, product, max and min exist too)
~~~

### flatMap: map, then flatten
When each element turns into **several** elements, «map» gives a list of lists. «flatMap» flattens them into one:

~~~scala
val openings = List("e4 e5", "d4 d5")
println(openings.map(_.split(" ").toList))
// List(List(e4, e5), List(d4, d5))
println(openings.flatMap(_.split(" ")))
// List(e4, e5, d4, d5)
println(List(List(1, 2), List(3)).flatten)
// List(1, 2, 3)
~~~

«flatMap» also works with Option: it drops the Nones.

~~~scala
def parse(s: String): Option[Int] = s.toIntOption
println(List("1", "x", "3").flatMap(parse))   // List(1, 3)
~~~

### Remember for-comprehensions?
They are really «flatMap» and «map» in disguise:

~~~scala
for a <- List(1, 2); b <- List(10, 20) yield a + b
// is the same as
List(1, 2).flatMap(a => List(10, 20).map(b => a + b))
// List(11, 21, 12, 22)
~~~`,
        m: ['Calling «reduce» on a collection that may be empty. Use «foldLeft» with a start value, or «reduceOption».', 'Getting the start value\'s type wrong: «foldLeft(0)» with Doubles makes the accumulator an Int and fails to compile.', 'Using «map» and ending up with «List[List[A]]» when you wanted «flatMap».'],
        s: 'foldLeft(start)((acc, x) => ...) combines a collection into one value; reduce does the same without a start value but fails on empty input. flatMap maps each element to a collection (or Option) and flattens the result. For-comprehensions are built from flatMap and map.',
        q: [
          { k: 'mc', q: 'What is the difference between foldLeft and reduce?', o: ['foldLeft takes a start value and works on empty collections; reduce does not', 'reduce works right to left', 'foldLeft only works on numbers', 'There is no difference'], a: 0, e: 'reduce throws on an empty collection; foldLeft returns the start value.' },
          { k: 'mc', q: 'What does «List(Some(1), None, Some(3)).flatten» give?', o: ['List(1, 3)', 'List(Some(1), Some(3))', 'List(1, None, 3)', 'Some(List(1, 3))'], a: 0, e: 'Flattening a list of Options keeps the values inside the Somes.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val xs = List(2, 3, 4)
  println(xs.foldLeft(1)((acc, x) => acc * x))`,
            o: ['24', '9', '10', '1'],
            a: 0,
            e: 'Starting at 1: 1*2 = 2, 2*3 = 6, 6*4 = 24.'
          },
          { k: 'fill', q: 'Turn each word into its characters and get one flat list.', code: 'List("ab", "c").___(_.toList)', a: ['flatMap'], e: 'flatMap maps and then flattens.' },
          {
            k: 'bug',
            code: R`@main def run(): Unit =
  val prices = List(1.5, 2.5)
  val total = prices.foldLeft(0)(_ + _)
  println(total)`,
            a: 3,
            e: 'The start value 0 is an Int, so the accumulator type is Int and adding a Double does not compile. Start with 0.0.',
            fix: '  val total = prices.foldLeft(0.0)(_ + _)'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val r = List(1, 2, 3).flatMap(n => List(n, n * 10))
  println(r)`,
            o: ['List(1, 10, 2, 20, 3, 30)', 'List(List(1, 10), List(2, 20), List(3, 30))', 'List(1, 2, 3, 10, 20, 30)', 'List(10, 20, 30)'],
            a: 0,
            e: 'Each n becomes two elements and flatMap joins them in order.'
          }
        ],
        p: { task: 'Use foldLeft to find the longest move name in a list, and flatMap to turn List("e4 e5", "Nf3 Nc6") into a flat list of moves.', code: R`@main def run(): Unit =
  val moves = List("e4", "Nf3", "Bxf7+", "O-O")
  val longest = moves.foldLeft("")((best, m) => ???)
  println(longest)` }
      },
      {
        t: 'Case classes',
        b: R`
A **case class** is a class made for holding data. One line gives you a lot:

~~~scala
case class Player(name: String, rating: Int)

@main def run(): Unit =
  val p = Player("Ada", 1850)
  println(p)               // Player(Ada,1850)
  println(p.name)          // Ada
  val q = Player("Ada", 1850)
  println(p == q)          // true: compared by value
  val r = p.copy(rating = 1900)
  println(r)               // Player(Ada,1900)
~~~

What you get for free:
- **No «new» needed**: «Player("Ada", 1850)».
- Fields are public «val»s, so they cannot be reassigned.
- A readable «toString»: «Player(Ada,1850)» (no spaces after the commas).
- «equals» and «hashCode» based on the fields, so two players with the same data are «==» and work as Map keys or Set elements.
- «copy» to make a changed copy.
- Pattern matching support (next lesson).

### Methods in case classes
~~~scala
case class Square(file: Char, rank: Int):
  def name: String = s"$file$rank"
  def isLight: Boolean = (file - 'a' + rank) % 2 == 0

println(Square('e', 4).name)      // e4
println(Square('a', 1).isLight)   // false
~~~

The colon after the parameter list opens an indented body (Scala 2 uses braces).

### Tuples: quick, unnamed groups
When you do not need a name, a **tuple** groups values:

~~~scala
val pair = ("Ada", 1850)
println(pair._1)      // Ada
println(pair)         // (Ada,1850)
val (name, rating) = pair
println(rating)       // 1850
~~~

Prefer a case class once the group has meaning; «player.rating» reads better than «pair._2».`,
        m: ['Trying to change a field: «p.rating = 2000» does not compile. Use «copy».', 'Using a plain «class» for data and then wondering why «==» compares identity and «println» shows a memory address.', 'Expecting spaces in the printed form. «Player(Ada,1850)» has none after the comma.'],
        s: 'case class gives you an immutable data type with a constructor without new, readable toString, value-based equals and hashCode, copy and pattern matching. Add methods in an indented body. Tuples group values without names; switch to a case class once the data has meaning.',
        q: [
          { k: 'mc', q: 'How are two case class instances compared with ==?', o: ['By the values of their fields', 'By memory address', 'By their names only', 'They cannot be compared'], a: 0, e: 'Case classes generate equals based on their fields.' },
          { k: 'mc', q: 'How do you get a Player with a different rating?', o: ['p.copy(rating = 2000)', 'p.rating = 2000', 'p.set("rating", 2000)', 'new Player(p, 2000)'], a: 0, e: 'Fields are vals; copy builds a changed copy.' },
          {
            k: 'out',
            code: R`case class Point(x: Int, y: Int)

@main def run(): Unit =
  val a = Point(1, 2)
  val b = a.copy(y = 5)
  println(b)
  println(a == Point(1, 2))`,
            o: ['Point(1,5)\ntrue', 'Point(1, 5)\ntrue', 'Point(1,5)\nfalse', 'Point(5,2)\ntrue'],
            a: 0,
            e: 'copy changes only y. Case class toString has no spaces, and equality compares fields.'
          },
          { k: 'fill', q: 'Declare a data type with automatic equality and toString.', code: '___ class Move(from: String, to: String)', a: ['case'], e: 'case class generates equals, hashCode, toString and copy.' },
          {
            k: 'bug',
            code: R`case class Player(name: String, rating: Int)

@main def run(): Unit =
  val p = Player("Ada", 1800)
  val q = p.rating = 1850
  println(q)`,
            a: 5,
            e: 'Case class fields are vals and cannot be reassigned. copy makes a new player with the changed rating.',
            fix: '  val q = p.copy(rating = 1850)'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val t = ("Nf3", 2)
  val (move, num) = t
  println(s"$num. $move")
  println(t)`,
            o: ['2. Nf3\n(Nf3,2)', '2. Nf3\n(Nf3, 2)', 'Nf3. 2\n(Nf3,2)', '2. Nf3\nTuple2(Nf3,2)'],
            a: 0,
            e: 'The tuple is unpacked into move and num. A tuple prints as (Nf3,2) without a space.'
          }
        ],
        p: { task: 'Create case class Game(white: String, black: String, result: String). Make two games, print them, compare a game with an equal copy, and use copy to change the result.', code: R`case class Game(white: String, black: String, result: String)

@main def run(): Unit =
  val g = Game("Ada", "Bob", "1-0")
  println(g)` }
      },
      {
        t: 'Pattern matching in depth',
        b: R`
Pattern matching does far more than compare numbers. It can **take values apart**.

### Case class patterns
~~~scala
case class Move(piece: String, to: String)

def describe(m: Move): String = m match
  case Move("King", sq)  => s"King walks to $sq"
  case Move(p, "e4")     => s"$p takes the centre"
  case Move(p, sq)       => s"$p to $sq"

@main def run(): Unit =
  println(describe(Move("King", "g1")))    // King walks to g1
  println(describe(Move("Pawn", "e4")))    // Pawn takes the centre
  println(describe(Move("Rook", "d1")))    // Rook to d1
~~~

A literal like «"King"» must match exactly; a name like «sq» captures the value.

### List patterns
~~~scala
def first(xs: List[Int]): String = xs match
  case Nil            => "empty"
  case x :: Nil       => s"only $x"
  case x :: y :: _    => s"starts $x, $y"

println(first(List(7)))         // only 7
println(first(List(1, 2, 3)))   // starts 1, 2
~~~

«x :: rest» splits a list into its head and tail. «List(a, b)» matches exactly two elements.

### Tuples, binders and guards
~~~scala
def score(r: (Int, Int)): String = r match
  case (a, b) if a == b => "draw"
  case (a, b) if a > b  => "white wins"
  case _                => "black wins"
~~~

«p @ Move(_, _)» binds the whole value to «p» while matching its shape.

### Sealed traits and exhaustiveness
If a trait is **sealed**, all its subtypes are in the same file. The compiler then knows every case and **warns if you forget one**:

~~~scala
sealed trait Result
case object WhiteWins extends Result
case object BlackWins extends Result
case object Draw extends Result

def points(r: Result): Double = r match
  case WhiteWins => 1.0
  case Draw      => 0.5
  case BlackWins => 0.0
~~~

Delete the «Draw» line and the compiler warns: «match may not be exhaustive». That is one of Scala's best safety nets. (In Scala 3 an «enum» is usually neater, as the next lesson shows.)

### Patterns elsewhere
Patterns also work in «val» definitions («val (a, b) = pair»), in «for» generators and in lambdas: «pairs.map { case (k, v) => s"$k=$v" }». In Scala 3 you may simply write «pairs.map((k, v) => ...)».`,
        m: ['Using a lowercase name to compare against a constant. «case max =>» captures any value; to compare against an existing val, write it in backquotes or start its name with a capital letter.', 'Ignoring the "match may not be exhaustive" warning. It points to a real missing case.', 'Writing «case List(x, _*)» but meaning «x :: Nil». The first matches lists of any length starting with x.'],
        s: 'Patterns can deconstruct case classes, lists (Nil, x :: rest, List(a, b)), tuples and types, with literals, captured names, _ wildcards, @ binders and if guards. Sealed traits let the compiler check that a match covers every case. Patterns also work in val, for and lambdas.',
        q: [
          { k: 'mc', q: 'What does the pattern «x :: rest» match?', o: ['A non-empty list, binding its head to x and the rest to rest', 'An empty list', 'A list of exactly two elements', 'Any value at all'], a: 0, e: ':: splits a list into head and tail.' },
          { k: 'mc', q: 'What is the benefit of a sealed trait in matching?', o: ['The compiler knows all subtypes and warns if a case is missing', 'It makes the match faster at run time', 'It allows null values', 'It hides the trait from other files completely'], a: 0, e: 'Sealed hierarchies enable exhaustiveness checking.' },
          {
            k: 'out',
            code: R`def f(xs: List[Int]): Int = xs match
  case Nil => 0
  case x :: Nil => x
  case x :: y :: _ => x + y

@main def run(): Unit =
  println(f(List(5)) + f(List(1, 2, 3)) + f(Nil))`,
            o: ['8', '11', '6', '5'],
            a: 0,
            e: 'f(List(5)) = 5, f(List(1, 2, 3)) = 1 + 2 = 3, f(Nil) = 0; total 8.'
          },
          { k: 'fill', q: 'Match an empty list.', code: R`xs match
  case ___ => "empty"
  case _ => "has items"`, a: ['Nil', 'List()'], e: 'Nil (or List()) is the empty list pattern.' },
          {
            k: 'bug',
            code: R`case class Move(piece: String, to: String)
val target = "e4"

def hits(m: Move): Boolean = m match
  case Move(_, target) => true
  case _ => false`,
            a: 5,
            e: 'A lowercase name in a pattern captures any value; it does not compare with the outer target. Every Move returns true. Compare with a guard.',
            fix: '  case Move(_, sq) if sq == target => true'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val r = (2, 2) match
    case (a, b) if a > b => "white"
    case (a, b) if a == b => "draw"
    case _ => "black"
  println(r)`,
            o: ['draw', 'white', 'black', '(2,2)'],
            a: 0,
            e: 'The first guard fails, the second (2 == 2) succeeds.'
          }
        ],
        p: { task: 'Define a sealed trait Piece with case classes Pawn(file: Char) and Rook(file: Char) and a case object King. Write a match that returns a description for each, then remove one case and read the compiler warning.', code: R`sealed trait Piece
case class Pawn(file: Char) extends Piece
// ...

def describe(p: Piece): String = ???` }
      },
      {
        t: 'Enums in Scala 3',
        b: R`
Scala 3 added a proper **«enum»** keyword for a fixed set of values.

~~~scala
enum Colour:
  case White, Black

@main def run(): Unit =
  val c = Colour.White
  println(c)                         // White
  println(Colour.values.toList)      // List(White, Black)
  println(Colour.valueOf("Black"))   // Black
  println(Colour.Black.ordinal)      // 1
~~~

- «values» gives an «Array» of all cases (convert with «.toList» to print it nicely).
- «valueOf» turns a name back into a case (it throws if the name is wrong).
- «ordinal» is the position, starting at 0.

### Enums with parameters and methods
~~~scala
enum Piece(val value: Int):
  case Pawn   extends Piece(1)
  case Knight extends Piece(3)
  case Rook   extends Piece(5)
  case Queen  extends Piece(9)

  def isMajor: Boolean = value >= 5

println(Piece.Queen.value)     // 9
println(Piece.Knight.isMajor)  // false
~~~

### Matching on enums
The compiler knows every case, so it warns when a match misses one:

~~~scala
def opposite(c: Colour): Colour = c match
  case Colour.White => Colour.Black
  case Colour.Black => Colour.White
~~~

You can «import Colour.*» to write «White» instead of «Colour.White».

### Enums as data types (ADTs)
Cases may carry their own fields, which makes enums a neat way to write **algebraic data types**:

~~~scala
enum Shape:
  case Circle(r: Double)
  case Rect(w: Double, h: Double)

def area(s: Shape): Double = s match
  case Shape.Circle(r)  => 3.0 * r * r
  case Shape.Rect(w, h) => w * h
~~~

### Scala 2 equivalent
Scala 2 has no «enum» keyword. You will see a «sealed trait» with «case object»s (as in the last lesson) or the older «Enumeration» class. Scala 3 enums are the modern replacement for both.`,
        m: ['Printing «Colour.values» directly. It is an Array, which prints as a memory reference; use «.toList» or «.mkString».', 'Calling «valueOf» with text that might be wrong. It throws IllegalArgumentException; check «values» first.', 'Forgetting the enum prefix: write «Colour.White» or add «import Colour.*».'],
        s: 'Scala 3 enum declares a fixed set of cases: values, valueOf and ordinal come for free. Enums can take parameters, have methods and carry data per case (algebraic data types), and matches over them are checked for exhaustiveness. Scala 2 used sealed traits with case objects or Enumeration.',
        q: [
          { k: 'mc', q: 'What does «Colour.values» return?', o: ['An Array of all the enum cases', 'A List of the case names as Strings', 'The number of cases', 'A Map from names to ordinals'], a: 0, e: 'values gives an Array[Colour].' },
          { k: 'mc', q: 'What did Scala 2 code usually use instead of enum?', o: ['A sealed trait with case objects (or Enumeration)', 'A Java interface only', 'A Map of Strings', 'Nothing; Scala 2 had no way to do it'], a: 0, e: 'Sealed traits and case objects were the common pattern.' },
          {
            k: 'out',
            code: R`enum Dir:
  case North, East, South, West

@main def run(): Unit =
  println(Dir.South.ordinal)
  println(Dir.valueOf("East"))`,
            o: ['2\nEast', '3\nEast', '2\nDir.East', '1\nEast'],
            a: 0,
            e: 'Ordinals start at 0 (North 0, East 1, South 2). valueOf returns the East case, which prints as East.'
          },
          { k: 'fill', q: 'Declare a Scala 3 enumeration.', code: R`___ Result:
  case Win, Loss, Draw`, a: ['enum'], e: 'enum is the Scala 3 keyword.' },
          {
            k: 'bug',
            code: R`enum Piece(val value: Int):
  case Pawn extends Piece(1)
  case Rook extends Piece(5)

@main def run(): Unit =
  println(Pawn.value)`,
            a: 6,
            e: 'Pawn lives inside Piece. Write Piece.Pawn or import Piece.*.',
            fix: '  println(Piece.Pawn.value)'
          },
          {
            k: 'out',
            code: R`enum Piece(val value: Int):
  case Pawn extends Piece(1)
  case Knight extends Piece(3)
  case Queen extends Piece(9)

@main def run(): Unit =
  println(Piece.values.map(_.value).sum)`,
            o: ['13', '3', '12', 'Array(1, 3, 9)'],
            a: 0,
            e: 'The values are 1, 3 and 9, which add to 13.'
          }
        ],
        p: { task: 'Write an enum PieceType with a value parameter for each chess piece (King can be 0). Print every piece with its value using values and foreach.', code: R`enum PieceType(val value: Int):
  case Pawn extends PieceType(1)
  // ...

@main def run(): Unit =
  PieceType.values.foreach(p => println(s"$p ${"${"}p.value}"))` }
      },
      {
        t: 'Traits',
        b: R`
A **trait** describes behaviour that several types can share. It is like a Java interface, but it can also contain code.

~~~scala
trait Describable:
  def name: String                       // abstract: no body
  def describe: String = s"I am $name"   // concrete: has a body

case class Knight(colour: String) extends Describable:
  def name: String = s"$colour knight"

@main def run(): Unit =
  println(Knight("White").describe)   // I am White knight
~~~

- **Abstract members** have no body; each class must provide them.
- **Concrete members** have a body that classes inherit (and may override).

### Mixing several traits
A class extends one class but can mix in many traits. Scala 3 lets you separate them with commas; Scala 2 uses «with» (still accepted):

~~~scala
trait Movable:
  def move(to: String): String = s"moves to $to"

trait Capturable:
  def capturedValue: Int

case class Rook(square: String) extends Movable, Capturable:
  def capturedValue: Int = 5

val r = Rook("a1")
println(r.move("a8"))        // moves to a8
println(r.capturedValue)     // 5
~~~

### Using a trait as a type
Code can accept any type that has the trait. This is **polymorphism**: one interface, many forms.

~~~scala
def show(items: List[Describable]): Unit =
  items.foreach(i => println(i.describe))
~~~

### Overriding
Use «override» to replace an inherited concrete method:

~~~scala
trait Greeter:
  def greet: String = "Hello"

object Polite extends Greeter:
  override def greet: String = "Good evening"

println(Polite.greet)   // Good evening
~~~

### Trait parameters (Scala 3)
Scala 3 traits can take parameters: «trait Named(val label: String)». Scala 2 traits cannot.`,
        m: ['Forgetting «override» when replacing a concrete method; the compiler rejects it.', 'Creating a trait directly with «new Describable» when it has abstract members. Extend it in a class or object instead.', 'Leaving an abstract member unimplemented in a concrete class; the compiler lists the missing members.'],
        s: 'Traits hold abstract and concrete members that classes and objects can share. A class extends one class but mixes in many traits (commas in Scala 3, with in Scala 2). Use the trait as a type for polymorphism, and override to replace an inherited method. Scala 3 traits may take parameters.',
        q: [
          { k: 'mc', q: 'What is an abstract member of a trait?', o: ['A member with no body that classes must implement', 'A member that cannot be called', 'A private member', 'A member that returns Unit'], a: 0, e: 'Abstract members are declared but not defined.' },
          { k: 'mc', q: 'How many traits can a class mix in?', o: ['As many as it likes', 'Only one', 'At most two', 'None; only objects can'], a: 0, e: 'A class may extend one class and any number of traits.' },
          {
            k: 'out',
            code: R`trait Piece:
  def value: Int
  def label: String = s"worth $value"

object Bishop extends Piece:
  def value: Int = 3

@main def run(): Unit =
  println(Bishop.label)`,
            o: ['worth 3', 'worth value', 'Bishop', 'worth 0'],
            a: 0,
            e: 'label is inherited from the trait and uses Bishop\'s value of 3.'
          },
          { k: 'fill', q: 'Replace the inherited method.', code: R`object Loud extends Greeter:
  ___ def greet: String = "HELLO"`, a: ['override'], e: 'override is required to replace a concrete inherited member.' },
          {
            k: 'bug',
            code: R`trait Scorer:
  def score: Int

class Counter extends Scorer:
  def total: Int = 3`,
            a: 5,
            e: 'Counter must implement the abstract member score, otherwise it does not compile.',
            fix: '  def score: Int = 3'
          },
          {
            k: 'out',
            code: R`trait A:
  def hi: String = "A"

trait B:
  def bye: String = "B"

class C extends A, B

@main def run(): Unit =
  val c = C()
  println(c.hi + c.bye)`,
            o: ['AB', 'BA', 'A', 'C'],
            a: 0,
            e: 'C inherits hi from A and bye from B.'
          }
        ],
        p: { task: 'Write a trait Piece with an abstract symbol: Char and a concrete method render: String that returns "[" + symbol + "]". Implement it for King and Queen and print a list of pieces.', code: R`trait Piece:
  def symbol: Char
  def render: String = ???` }
      },
      {
        t: 'Immutable collections in practice',
        b: R`
Real data often needs grouping, sorting and combining. Scala's immutable collections have methods for all of it.

### Sorting
~~~scala
case class Player(name: String, rating: Int)

@main def run(): Unit =
  val ps = List(Player("Ada", 1900), Player("Bob", 1500), Player("Cy", 2100))
  println(ps.sortBy(_.rating).map(_.name))          // List(Bob, Ada, Cy)
  println(ps.sortBy(p => -p.rating).head.name)      // Cy
  println(ps.maxBy(_.rating).name)                  // Cy
  println(List(3, 1, 2).sortWith(_ > _))            // List(3, 2, 1)
~~~

### Splitting and pairing
~~~scala
val xs = List(1, 2, 3, 4, 5)
println(xs.partition(_ % 2 == 0))      // (List(2, 4),List(1, 3, 5))
println(xs.splitAt(2))                 // (List(1, 2),List(3, 4, 5))
println(List("a", "b").zip(List(1, 2))) // List((a,1), (b,2))
println(xs.grouped(2).toList)          // List(List(1, 2), List(3, 4), List(5))
println(xs.sliding(2).toList.length)   // 4
~~~

### Grouping
«groupBy» builds a «Map» from a key to the elements with that key:

~~~scala
val words = List("e4", "e5", "d4", "Nf3")
val byFirst = words.groupBy(_.head)
println(byFirst('e'))          // List(e4, e5)
~~~

The order of keys in a grouped Map is not guaranteed, so look values up by key, or sort: «byFirst.toList.sortBy(_._1)».

### Seq, IndexedSeq and friends
«Seq» is the general "ordered sequence" type; «List» and «Vector» are both Seqs. Write method parameters as «Seq[A]» when any sequence will do.

### Imports
Some collections live in packages you need to import:

~~~scala
import scala.collection.mutable.ArrayBuffer
import scala.collection.immutable.TreeMap   // a Map sorted by key

val sorted = TreeMap(3 -> "c", 1 -> "a", 2 -> "b")
println(sorted.keys.toList)   // List(1, 2, 3)
~~~

Scala 3 uses «*» as the import wildcard («import scala.collection.mutable.*»); Scala 2 used «_».

### Reading a file
«scala.io.Source» reads text files. «scala.util.Using» makes sure the file is closed:

~~~scala
import scala.io.Source
import scala.util.Using

val lines = Using(Source.fromFile("games.txt"))(_.getLines().toList)
// lines is a Try[List[String]]: Success(...) or Failure(...)
~~~`,
        m: ['Printing a big «groupBy» result and expecting a stable order. Hash map order is unspecified.', 'Opening files with «Source.fromFile» and never closing them. Wrap them in «Using».', 'Writing «import pkg._» in new Scala 3 code; the Scala 3 wildcard is «*» (the old form still works for now).'],
        s: 'sortBy, sortWith and maxBy order data; partition, splitAt, zip, grouped and sliding split and pair it; groupBy builds a Map of lists (with no guaranteed key order). Seq is the general sequence type. Import with * in Scala 3. Read files with scala.io.Source inside scala.util.Using.',
        q: [
          { k: 'mc', q: 'What does «partition» return?', o: ['A pair of collections: elements that pass and elements that fail', 'A Map from true/false to elements', 'Only the elements that pass', 'The index where the split happens'], a: 0, e: 'partition returns (matching, nonMatching).' },
          { k: 'mc', q: 'Why use «scala.util.Using» when reading a file?', o: ['It closes the file automatically, even if an error happens', 'It reads files faster', 'It converts the file to JSON', 'It is required to compile'], a: 0, e: 'Using manages the resource and wraps the result in a Try.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val xs = List(5, 2, 8, 1)
  println(xs.sortWith(_ > _).take(2))
  println(xs.zip(List("a", "b")))`,
            o: ['List(8, 5)\nList((5,a), (2,b))', 'List(1, 2)\nList((5,a), (2,b))', 'List(8, 5)\nList((5,a), (2,b), (8,), (1,))', 'List(8, 5)\nList(5a, 2b)'],
            a: 0,
            e: 'Sorting descending gives 8, 5, ... and take(2) keeps two. zip stops at the shorter list.'
          },
          { k: 'fill', q: 'Sort players by their rating field.', code: 'players.___(_.rating)', a: ['sortBy'], e: 'sortBy sorts by the key the function returns.' },
          {
            k: 'bug',
            code: R`@main def run(): Unit =
  val words = List("apple", "avocado", "banana")
  val g = words.groupBy(_.head)
  println(g("a").length + g("b").length)`,
            a: 4,
            e: 'The keys are Chars (from _.head), so you must look them up with \'a\' and \'b\', not Strings.',
            fix: "  println(g('a').length + g('b').length)"
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val (evens, odds) = List(1, 2, 3, 4, 5, 6).partition(_ % 2 == 0)
  println(evens.sum - odds.sum)`,
            o: ['3', '-3', '12', '9'],
            a: 0,
            e: 'evens 2 + 4 + 6 = 12, odds 1 + 3 + 5 = 9, so 12 - 9 = 3.'
          }
        ],
        p: { task: 'Given a list of (player, points) pairs, group the points by player, total each player\'s points, and print the players sorted by name.', code: R`@main def run(): Unit =
  val results = List(("Ada", 1.0), ("Bob", 0.5), ("Ada", 0.5), ("Bob", 0.0))
  val totals = results.groupBy(_._1).map((name, rs) => name -> rs.map(_._2).sum)
  // print sorted by name
` }
      },
      {
        t: 'Errors with Option, Either and Try',
        b: R`
Scala code usually reports failure **as a value** instead of throwing exceptions. Three types do the job.

### Option: maybe missing
You know it already: «Some(value)» or «None». Use it when the reason for absence does not matter.

~~~scala
println("42".toIntOption)   // Some(42)
println("x".toIntOption)    // None
~~~

### Either: success or an explanation
«Either[L, R]» is «Left(error)» or «Right(value)». By convention, **Right is right** (success).

~~~scala
def parseRating(s: String): Either[String, Int] =
  s.toIntOption match
    case Some(n) if n >= 0 => Right(n)
    case Some(_)           => Left("rating cannot be negative")
    case None              => Left(s"not a number: $s")

@main def run(): Unit =
  println(parseRating("1500"))   // Right(1500)
  println(parseRating("-3"))     // Left(rating cannot be negative)
  println(parseRating("1500").map(_ + 100))   // Right(1600)
~~~

«map» and «flatMap» work on the Right side and leave a Left alone, so failures pass through a chain untouched. That also means for-comprehensions work:

~~~scala
val total =
  for
    a <- parseRating("1500")
    b <- parseRating("oops")
  yield a + b
println(total)   // Left(not a number: oops)
~~~

### Try: catching exceptions as values
«Try» runs code that might throw and gives «Success(value)» or «Failure(exception)»:

~~~scala
import scala.util.{Try, Success, Failure}

val r = Try("12".toInt)
r match
  case Success(n) => println(s"got $n")
  case Failure(e) => println(s"failed: ${"${"}e.getMessage}")

println(Try("x".toInt).getOrElse(0))   // 0
println(Try(10 / 0).isFailure)         // true
~~~

### try / catch / finally
You can still handle exceptions directly. In Scala it is an expression:

~~~scala
val n =
  try "x".toInt
  catch case _: NumberFormatException => -1
  finally println("done parsing")
println(n)   // -1  (after "done parsing")
~~~

### Which one?
- Missing value, no reason needed: **Option**.
- Failure with a reason you control: **Either**.
- Wrapping code that throws (often Java libraries): **Try**.`,
        m: ['Putting the success value in «Left». By convention, Right is the success side, and map works on Right.', 'Calling «.get» on Option or Try; it throws on None or Failure and brings back the crash you were avoiding.', 'Catching «Throwable» or using «case _ =>» in catch, which also swallows fatal errors. Catch the specific exceptions, or use «scala.util.control.NonFatal».'],
        s: 'Scala treats errors as values. Option says "maybe missing", Either[L, R] gives Left(error) or Right(value) and is right-biased so map, flatMap and for work on success, and Try turns thrown exceptions into Success or Failure. try/catch/finally is an expression for handling exceptions directly.',
        q: [
          { k: 'mc', q: 'By convention, which side of Either holds success?', o: ['Right', 'Left', 'Either side', 'Neither; Either only holds errors'], a: 0, e: '"Right is right": map and flatMap act on Right.' },
          { k: 'mc', q: 'What does «Try(10 / 0)» give?', o: ['Failure(java.lang.ArithmeticException: / by zero)', 'Success(0)', 'Success(Infinity)', 'It crashes the program'], a: 0, e: 'Integer division by zero throws ArithmeticException, which Try captures.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val a: Either[String, Int] = Right(4)
  val b: Either[String, Int] = Left("bad")
  println(a.map(_ * 2))
  println(b.map(_ * 2))`,
            o: ['Right(8)\nLeft(bad)', 'Right(8)\nLeft(badbad)', '8\nbad', 'Right(4)\nLeft(bad)'],
            a: 0,
            e: 'map transforms the Right value and leaves a Left unchanged.'
          },
          { k: 'fill', q: 'Wrap code that might throw so it returns Success or Failure.', code: 'val r = ___("abc".toInt)', a: ['Try', 'scala.util.Try'], e: 'Try captures exceptions as Failure values.' },
          {
            k: 'bug',
            code: R`def safeDiv(a: Int, b: Int): Either[String, Int] =
  if b == 0 then Right("division by zero")
  else Right(a / b)`,
            a: 2,
            e: 'The error message must go in Left. Right("...") does not even type-check, since Right must hold an Int.',
            fix: '  if b == 0 then Left("division by zero")'
          },
          {
            k: 'out',
            code: R`import scala.util.Try

@main def run(): Unit =
  val xs = List("3", "x", "5")
  println(xs.map(s => Try(s.toInt).getOrElse(0)).sum)`,
            o: ['8', '0', '35', '3'],
            a: 0,
            e: '"x" fails and becomes 0, so the sum is 3 + 0 + 5 = 8.'
          }
        ],
        p: { task: 'Write parseMove(s: String): Either[String, (Char, Int)] that accepts squares like "e4" and returns Left with a message for anything else. Combine two parses with a for-comprehension.', code: R`def parseMove(s: String): Either[String, (Char, Int)] =
  ???

@main def run(): Unit =
  println(parseMove("e4"))
  println(parseMove("z9"))` }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which method turns List(List(1), List(2, 3)) into List(1, 2, 3)?', o: ['flatten', 'reduce', 'zip', 'partition'], a: 0, e: 'flatten joins nested collections into one.' },
      { k: 'mc', q: 'What does a case class NOT give you automatically?', o: ['Mutable fields you can reassign', 'A readable toString', 'Value-based equals', 'A copy method'], a: 0, e: 'Case class fields are vals; they are immutable.' },
      { k: 'mc', q: 'Which type would you return to explain why parsing failed?', o: ['Either[String, A]', 'Option[A]', 'Unit', 'Boolean'], a: 0, e: 'Either carries a Left with the reason.' },
      {
        k: 'out',
        code: R`@main def run(): Unit =
  val xs = List(1, 2, 3, 4)
  println(xs.foldLeft(0)((acc, x) => acc + x * x))`,
        o: ['30', '10', '100', '24'],
        a: 0,
        e: '1 + 4 + 9 + 16 = 30.'
      },
      {
        k: 'out',
        code: R`case class Piece(name: String, value: Int)

@main def run(): Unit =
  val ps = List(Piece("Rook", 5), Piece("Pawn", 1), Piece("Queen", 9))
  println(ps.filter(_.value > 2).map(_.name).mkString("+"))`,
        o: ['Rook+Queen', 'Queen+Rook', 'Rook+Pawn+Queen', 'Rook,Queen'],
        a: 0,
        e: 'Pawn is filtered out; the order of the rest is kept.'
      },
      {
        k: 'out',
        code: R`enum Light:
  case Red, Amber, Green

@main def run(): Unit =
  println(Light.values.map(_.ordinal).sum)
  println(Light.Green)`,
        o: ['3\nGreen', '6\nGreen', '3\nLight.Green', '2\nGreen'],
        a: 0,
        e: 'Ordinals 0 + 1 + 2 = 3, and an enum case prints as its name.'
      },
      {
        k: 'out',
        code: R`def head(xs: List[String]): String = xs match
  case first :: _ => first
  case Nil => "none"

@main def run(): Unit =
  println(head(List("Nf3", "d5")) + "/" + head(Nil))`,
        o: ['Nf3/none', 'Nf3/', 'List(Nf3)/none', 'd5/none'],
        a: 0,
        e: 'The first list has head Nf3; the empty list matches Nil.'
      },
      {
        k: 'out',
        code: R`@main def run(): Unit =
  val r = for
    a <- Some(3)
    b <- Some(4)
  yield a * b
  println(r)`,
        o: ['Some(12)', '12', 'Some(7)', 'None'],
        a: 0,
        e: 'Both Options have values, so the result is Some(3 * 4).'
      },
      { k: 'fill', q: 'Give a copy of p with x set to 0.', code: 'val q = p.___(x = 0)', a: ['copy'], e: 'copy creates a changed copy of a case class.' },
      { k: 'fill', q: 'Make the trait\'s subtypes all live in this file so matches are checked.', code: '___ trait Outcome', a: ['sealed'], e: 'sealed limits subtypes to the same file.' },
      {
        k: 'bug',
        code: R`@main def run(): Unit =
  val empty = List[Int]()
  val biggest = empty.reduce(_ max _)
  println(biggest)`,
        a: 3,
        e: 'reduce throws on an empty list. Use reduceOption (or foldLeft with a start value).',
        fix: '  val biggest = empty.reduceOption(_ max _)'
      },
      {
        k: 'bug',
        code: R`import scala.util.Try

@main def run(): Unit =
  val r = Try("x".toInt)
  println(r.get + 1)`,
        a: 5,
        e: 'r is a Failure, and get rethrows the exception. Use getOrElse.',
        fix: '  println(r.getOrElse(0) + 1)'
      },
      { k: 'mc', q: 'In Scala 3, how do you import everything from a package?', o: ['import scala.collection.mutable.*', 'import scala.collection.mutable.all', 'import * from scala.collection.mutable', 'using scala.collection.mutable'], a: 0, e: 'Scala 3 uses * as the wildcard (Scala 2 used _).' },
      { k: 'mc', q: 'What does «List(1, 2, 3).exists(_ > 2)» return?', o: ['true', 'false', 'Some(3)', 'List(3)'], a: 0, e: 'exists answers whether any element passes.' }
    ]
  });
})();
