/* Scala — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('scala', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'if expressions',
        b: R`
In Scala, «if» is an **expression**: it produces a value. Scala 3 writes it with «then»:

~~~scala
@main def run(): Unit =
  val rating = 1650
  if rating >= 2000 then
    println("Expert")
  else if rating >= 1200 then
    println("Club player")
  else
    println("Beginner")
~~~

Because «if» gives a value, you can store the result. There is no «? :» operator in Scala; you do not need one.

~~~scala
val score = 7
val result = if score >= 5 then "pass" else "fail"
println(result)   // pass

val bonus = if score > 6 then 10 else 0
println(score + bonus)   // 17
~~~

### Scala 2 style
Scala 2 puts the condition in brackets and has no «then». Scala 3 still accepts it, and you will see it in many codebases:

~~~scala
if (rating >= 2000) println("Expert") else println("Not yet")
~~~

### if without else
An «if» with no «else» has type «Unit». That is fine for printing, but you cannot use it as a value of a useful type.

### Conditions must be Boolean
Scala never treats «0» or «""» as false. The condition must be a real «Boolean»: write «if count > 0 then ...», not «if count then ...».`,
        m: ['Writing «if count then» with an Int. Conditions must be Boolean.', 'Mixing styles: «if (x > 0) then» is fine, but «if x > 0 println(...)» without «then» or brackets does not compile.', 'Leaving out «else» and then trying to use the result as a String or Int.'],
        s: 'if is an expression that gives a value, so val r = if c then a else b replaces the ternary operator. Scala 3 writes if cond then ... else ...; Scala 2 uses if (cond) ... else .... Conditions must be Boolean, and an if without else has type Unit.',
        q: [
          { k: 'mc', q: 'What does Scala use instead of the «c ? a : b» operator?', o: ['if c then a else b, which is an expression', 'c ?: a', 'switch(c)', 'There is no way to do it'], a: 0, e: 'if returns a value, so no special ternary operator is needed.' },
          { k: 'mc', q: 'What is the type of «if x > 0 then println("pos")» with no else?', o: ['Unit', 'String', 'Boolean', 'Int'], a: 0, e: 'Without else, the missing branch is Unit, so the whole expression is Unit.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val n = 12
  val size = if n > 10 then "big" else "small"
  println(size + "!")`,
            o: ['big!', 'small!', 'big', 'true!'],
            a: 0,
            e: '12 > 10, so the if gives "big", and "!" is added.'
          },
          { k: 'fill', q: 'Complete the Scala 3 if expression.', code: 'val r = if x > 0 ___ "pos" else "neg"', a: ['then'], e: 'Scala 3 uses then between the condition and the result.' },
          {
            k: 'bug',
            code: R`@main def run(): Unit =
  val moves = 3
  if moves then
    println("Game started")`,
            a: 3,
            e: 'moves is an Int, not a Boolean. Compare it to get a Boolean.',
            fix: '  if moves > 0 then'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val a = 5
  val b = 9
  val big = if a > b then a else b
  println(big * 2)`,
            o: ['18', '10', '14', 'true'],
            a: 0,
            e: 'a > b is false, so big is 9, and 9 * 2 = 18.'
          }
        ],
        p: { task: 'Write an if expression that turns a rating into "Beginner" (under 1200), "Club" (under 2000) or "Master", store it in a val and print it.', code: R`@main def run(): Unit =
  val rating = 1450
  val level = ???
  println(level)` }
      },
      {
        t: 'match expressions',
        b: R`
«match» compares a value against **cases** and picks the first that fits. Think of it as a much more powerful «switch».

~~~scala
@main def run(): Unit =
  val piece = 'N'
  val name = piece match
    case 'K' => "King"
    case 'Q' => "Queen"
    case 'N' => "Knight"
    case _   => "Other"
  println(name)   // Knight
~~~

- Each «case» has a pattern, «=>», then the result.
- «_» is the **wildcard**: it matches anything. Put it last.
- There is no fall-through and no «break».
- Like «if», «match» gives a value.

### Several values and guards
~~~scala
def describe(n: Int): String = n match
  case 0          => "zero"
  case 1 | 2 | 3  => "a few"
  case x if x < 0 => "negative"
  case x          => s"many ($x)"

println(describe(2))    // a few
println(describe(-5))   // negative
println(describe(40))   // many (40)
~~~

- «1 | 2 | 3» matches any of those values.
- «case x if x < 0» binds the value to «x» and adds a **guard** condition.

### Matching on types
~~~scala
def kind(x: Any): String = x match
  case i: Int    => s"Int $i"
  case s: String => s"String of length ${"${"}s.length}"
  case _         => "something else"
~~~

### MatchError
If no case fits, the program throws a «scala.MatchError» at run time. A final «case _» avoids that. You will see much more pattern matching at Bishop rank.`,
        m: ['Putting «case _» first. It matches everything, so later cases never run (the compiler warns about unreachable code).', 'Forgetting a default case and getting a MatchError at run time.', 'Expecting fall-through like C\'s switch. Only one case runs.'],
        s: 'match tests a value against cases in order and returns the result of the first match. _ is the wildcard, | joins alternatives, case x if cond adds a guard, and case s: String matches by type. No case matching means a MatchError.',
        q: [
          { k: 'mc', q: 'What does «case _» match?', o: ['Anything', 'Only Unit', 'Only underscores', 'Nothing'], a: 0, e: '_ is the wildcard pattern.' },
          { k: 'mc', q: 'What happens if no case matches?', o: ['A scala.MatchError is thrown at run time', 'The result is null', 'The first case runs', 'Nothing; the match returns Unit'], a: 0, e: 'An unmatched value throws MatchError.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val n = 7
  val r = n match
    case 1 | 2 => "low"
    case x if x > 5 => "high"
    case _ => "mid"
  println(r)`,
            o: ['high', 'low', 'mid', '7'],
            a: 0,
            e: '7 is not 1 or 2; the guard x > 5 is true, so "high".'
          },
          { k: 'fill', q: 'Add the wildcard case.', code: R`day match
  case 6 | 7 => "weekend"
  case ___ => "weekday"`, a: ['_'], e: '_ matches any remaining value.' },
          {
            k: 'bug',
            code: R`def sign(n: Int): String = n match
  case _ => "positive"
  case 0 => "zero"
  case x if x < 0 => "negative"`,
            a: 2,
            e: 'The wildcard is first, so every number is "positive". It must be the last case and cover the positive numbers.',
            fix: '  case x if x > 0 => "positive"'
          },
          {
            k: 'out',
            code: R`def kind(x: Any): String = x match
  case i: Int => "int"
  case s: String => "text"
  case _ => "other"

@main def run(): Unit =
  println(kind("e4") + kind(4) + kind(4.0))`,
            o: ['textintother', 'textintint', 'intintother', 'texttextother'],
            a: 0,
            e: '"e4" is a String, 4 is an Int, 4.0 is a Double which falls to the default.'
          }
        ],
        p: { task: 'Write a method pieceValue(c: Char): Int using match: P=1, N=3, B=3, R=5, Q=9, anything else 0.', code: R`def pieceValue(c: Char): Int = c match
  case 'P' => 1
  // ...

@main def run(): Unit =
  println(pieceValue('Q'))` }
      },
      {
        t: 'Loops: while and for',
        b: R`
### while
A «while» loop repeats while a condition is true. Scala 3 writes it with «do»:

~~~scala
@main def run(): Unit =
  var n = 3
  while n > 0 do
    println(s"$n...")
    n -= 1
  println("Go!")
~~~

Scala 2 style is «while (n > 0) { ... }». Note: Scala 3 dropped the old «do { ... } while (cond)» loop.

### for over a range
A **range** is a sequence of numbers:
- «1 to 5» — 1, 2, 3, 4, 5 (includes the end)
- «0 until 5» — 0, 1, 2, 3, 4 (stops before the end)
- «1 to 10 by 3» — 1, 4, 7, 10
- «5 to 1 by -1» — counts down

~~~scala
for i <- 1 to 3 do
  println(s"Move $i")

for file <- 'a' to 'h' do
  print(file)
println()        // abcdefgh
~~~

«i <- 1 to 3» is read "i taken from 1 to 3". «do» introduces the body. In Scala 2 you write «for (i <- 1 to 3) { ... }».

### Looping over collections
~~~scala
val moves = List("e4", "e5", "Nf3")
for m <- moves do println(m)

for (m, i) <- moves.zipWithIndex do
  println(s"$i: $m")   // 0: e4, 1: e5, 2: Nf3
~~~

### Nested loops
~~~scala
for
  row <- 1 to 2
  col <- 1 to 2
do print(s"($row,$col) ")
// (1,1) (1,2) (2,1) (2,2)
~~~

### No break?
Scala has no «break» keyword. Usually you use a «while» with a condition, or a collection method like «find» or «takeWhile» instead. («scala.util.boundary» exists for the rare cases that need an early exit.)`,
        m: ['Using «to» when you meant «until» and running one step too far (off-by-one).', 'Forgetting to change the variable inside a while loop, which then never stops.', 'Looking for «break» or «continue». Scala has neither keyword; use conditions or collection methods.'],
        s: 'while cond do ... repeats while a condition holds. for i <- range do ... loops over ranges (to includes the end, until excludes it, by sets the step) and over any collection. Several generators in one for make nested loops. Scala 3 removed do-while and there is no break keyword.',
        q: [
          { k: 'mc', q: 'Which numbers does «0 until 4» produce?', o: ['0, 1, 2, 3', '0, 1, 2, 3, 4', '1, 2, 3, 4', '0, 4'], a: 0, e: 'until stops before the end value.' },
          { k: 'mc', q: 'What does «1 to 9 by 4» produce?', o: ['1, 5, 9', '1, 4, 9', '1, 5', '4, 8'], a: 0, e: 'It starts at 1 and adds 4 each step, including 9.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  var total = 0
  for i <- 1 to 4 do
    total += i
  println(total)`,
            o: ['10', '6', '4', '15'],
            a: 0,
            e: '1 + 2 + 3 + 4 = 10, because to includes 4.'
          },
          { k: 'fill', q: 'Loop over 0, 1, 2 (excluding 3).', code: 'for i <- 0 ___ 3 do println(i)', a: ['until'], e: 'until leaves out the end value.' },
          {
            k: 'bug',
            code: R`@main def run(): Unit =
  var n = 5
  while n > 0 do
    println(n)
    n += 1`,
            a: 5,
            e: 'n grows, so n > 0 stays true forever. It should count down.',
            fix: '    n -= 1'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  for i <- 3 to 1 by -1 do
    print(i)
  println("!")`,
            o: ['321!', '123!', '3\n2\n1\n!', '32!'],
            a: 0,
            e: 'The range counts down 3, 2, 1, and print keeps them on one line.'
          }
        ],
        p: { task: 'Print the names of all 64 squares of a chessboard (a1 to h8), one rank per line, using two generators in one for loop or two nested loops.', code: R`@main def run(): Unit =
  for rank <- 1 to 8 do
    // loop over files 'a' to 'h'
    println()` }
      },
      {
        t: 'for-comprehensions with yield',
        b: R`
A «for» with **«yield»** does not just repeat: it **builds a new collection**. This is called a **for-comprehension**.

~~~scala
@main def run(): Unit =
  val nums = List(1, 2, 3)
  val doubled = for n <- nums yield n * 2
  println(doubled)   // List(2, 4, 6)
~~~

The result has the same kind of collection as the input: a «List» in gives a «List» out.

### Guards (filters)
Add «if» after a generator to keep only some elements:

~~~scala
val evens = for n <- List(1, 2, 3, 4, 5, 6) if n % 2 == 0 yield n
println(evens)    // List(2, 4, 6)
~~~

### Several generators
Each extra generator works like a nested loop. The result combines every pair:

~~~scala
val squares =
  for
    file <- List("a", "b")
    rank <- List(1, 2)
  yield s"$file$rank"
println(squares)   // List(a1, a2, b1, b2)
~~~

### Definitions in the middle
You can name an intermediate value with «=»:

~~~scala
val labels =
  for
    n <- List(1, 2, 3)
    sq = n * n
    if sq > 1
  yield s"$n^2=$sq"
println(labels)   // List(2^2=4, 3^2=9)
~~~

### What is really happening
The compiler rewrites a for-comprehension into calls to «map», «flatMap» and «withFilter». That is why it works on many types, including «Option», «Future» and «Either», as you will see later. Scala 2 writes the same thing with brackets or braces: «for (n <- nums if n > 1) yield n».`,
        m: ['Using «do» when you wanted a result. «for ... do» returns Unit; «for ... yield» builds a collection.', 'Expecting a «List» back from a «Set». A Set in gives a Set out, so duplicates disappear.', 'Putting the guard before the generator it uses. A guard can only use names already defined above it.'],
        s: 'for ... yield builds a new collection of the same kind. if adds a guard, several generators combine every pair like nested loops, and name = expr defines an intermediate value. The compiler turns for-comprehensions into map, flatMap and withFilter, so they work with Option, Either and Future too.',
        q: [
          { k: 'mc', q: 'What is the difference between «for ... do» and «for ... yield»?', o: ['yield builds and returns a new collection; do just runs the body for its effects', 'do is faster', 'yield only works on ranges', 'There is no difference'], a: 0, e: 'yield collects each result; do returns Unit.' },
          { k: 'mc', q: 'The compiler rewrites for-comprehensions into which methods?', o: ['map, flatMap and withFilter', 'while and var', 'foreach only', 'sort and reverse'], a: 0, e: 'That translation is why for works on Option, Either and Future.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val r = for n <- List(1, 2, 3, 4) if n > 2 yield n * 10
  println(r)`,
            o: ['List(30, 40)', 'List(10, 20, 30, 40)', 'List(3, 4)', 'Vector(30, 40)'],
            a: 0,
            e: 'Only 3 and 4 pass the guard; each is multiplied by 10, and a List in gives a List out.'
          },
          { k: 'fill', q: 'Make the for-comprehension build a new list.', code: 'val names = for p <- players ___ p.toUpperCase', a: ['yield'], e: 'yield collects the results into a new collection.' },
          {
            k: 'bug',
            code: R`@main def run(): Unit =
  val nums = List(1, 2, 3)
  val squares = for n <- nums do n * n
  println(squares.sum)`,
            a: 3,
            e: 'for ... do returns Unit, so squares is not a list. Use yield.',
            fix: '  val squares = for n <- nums yield n * n'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val pairs =
    for
      a <- List(1, 2)
      b <- List("x", "y")
    yield s"$a$b"
  println(pairs)`,
            o: ['List(1x, 1y, 2x, 2y)', 'List(1x, 2y)', 'List(1x, 2x, 1y, 2y)', 'List((1,x), (2,y))'],
            a: 0,
            e: 'The first generator is the outer loop, so 1 pairs with x and y, then 2 does.'
          }
        ],
        p: { task: 'Use a for-comprehension to build the list of all squares on the a and b files that are on even ranks (a2, a4, ...). Print it.', code: R`@main def run(): Unit =
  val squares =
    for
      f <- List("a", "b")
      r <- 1 to 8
      // add a guard
    yield s"$f$r"
  println(squares)` }
      },
      {
        t: 'Methods and functions',
        b: R`
### Methods with def
~~~scala
def add(a: Int, b: Int): Int = a + b

def describe(name: String, rating: Int): String =
  val level = if rating >= 2000 then "master" else "player"
  s"$name is a $level"

@main def run(): Unit =
  println(add(2, 3))                  // 5
  println(describe("Ada", 2100))      // Ada is a master
~~~

- Parameters always need types.
- The **return type** comes after the brackets. It can often be inferred, but writing it on public methods is good style, and it is **required for recursive methods**.
- The value of the last expression is returned. You do not need «return».

### Methods that do something
A method that returns «Unit» is called for its effect, like printing:

~~~scala
def announce(move: String): Unit =
  println(s"Played $move")
~~~

### Function values (lambdas)
A **function** can be stored in a val and passed around like any other value:

~~~scala
val double = (x: Int) => x * 2
val greet: String => String = name => s"Hi, $name"

println(double(21))       // 42
println(greet("Bobby"))   // Hi, Bobby
~~~

«Int => Int» is the **type** of a function that takes an Int and returns an Int.

### Recursion
A method may call itself. Here the return type is required:

~~~scala
def factorial(n: Int): Int =
  if n <= 1 then 1 else n * factorial(n - 1)

println(factorial(5))   // 120
~~~

### Scala 2 note
Scala 2 wraps multi-line bodies in braces: «def f(x: Int): Int = { ... }». Very old code also used procedure syntax, «def f() { ... }» without «=», which Scala 3 removed.`,
        m: ['Leaving out the return type on a recursive method; the compiler cannot infer it.', 'Writing «return» everywhere. The last expression is the result; «return» is rarely needed and can be confusing in lambdas.', 'Forgetting the «=» after the signature, which Scala 3 requires for every method with a body.'],
        s: 'def name(params): Type = body defines a method; its last expression is the result. Unit methods are run for their effects. Functions are values written (x: Int) => x * 2 with types like Int => Int. Recursive methods need an explicit return type.',
        q: [
          { k: 'mc', q: 'When is a method\'s return type required?', o: ['When the method is recursive', 'Always, for every method', 'Only when it returns Unit', 'Never'], a: 0, e: 'The compiler cannot infer the type of a method that calls itself.' },
          { k: 'mc', q: 'What is the type of «(s: String) => s.length»?', o: ['String => Int', 'Int => String', 'String', 'Unit'], a: 0, e: 'It takes a String and returns an Int.' },
          {
            k: 'out',
            code: R`def triple(n: Int): Int = n * 3

@main def run(): Unit =
  val f = (x: Int) => x + 1
  println(triple(f(4)))`,
            o: ['15', '13', '12', '5'],
            a: 0,
            e: 'f(4) is 5, and triple(5) is 15.'
          },
          { k: 'fill', q: 'Complete the method so it returns a String.', code: 'def label(n: Int)___ String = s"#$n"', a: [':'], e: 'A colon introduces the return type.' },
          {
            k: 'bug',
            code: R`def sumTo(n: Int) =
  if n == 0 then 0 else n + sumTo(n - 1)

@main def run(): Unit =
  println(sumTo(4))`,
            a: 1,
            e: 'sumTo is recursive, so it needs an explicit return type.',
            fix: 'def sumTo(n: Int): Int ='
          },
          {
            k: 'out',
            code: R`def power(b: Int, e: Int): Int =
  if e == 0 then 1 else b * power(b, e - 1)

@main def run(): Unit =
  println(power(2, 5))`,
            o: ['32', '10', '25', '64'],
            a: 0,
            e: '2 multiplied by itself 5 times is 32.'
          }
        ],
        p: { task: 'Write a method isLightSquare(file: Int, rank: Int): Boolean (files and ranks 1 to 8; a1 is dark) and a function value that turns true/false into "light"/"dark".', code: R`def isLightSquare(file: Int, rank: Int): Boolean = ???

@main def run(): Unit =
  println(isLightSquare(1, 1))   // should be false` }
      },
      {
        t: 'Default and named arguments, and scope',
        b: R`
### Default arguments
A parameter can have a default value, used when the caller leaves it out:

~~~scala
def greet(name: String, title: String = "Player"): String =
  s"$title $name"

@main def run(): Unit =
  println(greet("Ada"))          // Player Ada
  println(greet("Magnus", "GM")) // GM Magnus
~~~

### Named arguments
You can name arguments when calling. Then the order does not matter, and the call explains itself:

~~~scala
def clock(minutes: Int, increment: Int = 0, label: String = "game"): String =
  s"$label: $minutes+$increment"

println(clock(5, label = "blitz"))                 // blitz: 5+0
println(clock(increment = 2, minutes = 3))        // game: 3+2
~~~

Named arguments shine with «Boolean» flags: «render(board, flipped = true)» is far clearer than «render(board, true)».

### Scope
**Scope** is where a name can be used. A name defined inside a block or method only exists there:

~~~scala
def area(): Int =
  val side = 8
  side * side

// println(side)   // error: Not found: side
~~~

An inner block can define a name that hides (**shadows**) an outer one. This compiles, but it is confusing, so avoid it:

~~~scala
val x = 1
val y =
  val x = 10   // a different x
  x + 1
println(x + y)   // 12
~~~

### Methods inside methods
You can define a helper method inside another method. It can see the outer parameters and is invisible to everyone else:

~~~scala
def report(games: Int, wins: Int): String =
  def pct(n: Int): Int = n * 100 / games
  s"won ${"${"}pct(wins)}%"

println(report(8, 6))   // won 75%
~~~`,
        m: ['Putting a positional argument after a named one in a confusing order; keep positional arguments first.', 'Passing bare «true»/«false» without names, so readers cannot tell what they mean.', 'Using a name outside the block where it was defined, which gives «Not found».'],
        s: 'Parameters can have defaults (title: String = "Player"), and callers can name arguments (clock(increment = 2, minutes = 3)) in any order. Names only live inside the block or method where they are defined; inner names can shadow outer ones, and helper methods can live inside other methods.',
        q: [
          { k: 'mc', q: 'Why are named arguments useful for Boolean parameters?', o: ['They make calls like render(board, flipped = true) self-explaining', 'They make the program faster', 'Booleans cannot be passed any other way', 'They change the default value permanently'], a: 0, e: 'A bare true says nothing; a named one says what it means.' },
          { k: 'mc', q: 'Where can a val defined inside a method be used?', o: ['Only inside that method (its scope)', 'Anywhere in the file', 'Anywhere in the program', 'Only in the next method'], a: 0, e: 'Local names are limited to their block.' },
          {
            k: 'out',
            code: R`def move(piece: String = "Pawn", to: String = "e4"): String =
  s"$piece to $to"

@main def run(): Unit =
  println(move(to = "d4"))`,
            o: ['Pawn to d4', 'd4 to e4', 'Pawn to e4', 'd4 to d4'],
            a: 0,
            e: 'piece keeps its default "Pawn"; to is named as "d4".'
          },
          { k: 'fill', q: 'Give the parameter a default of 10.', code: 'def timeControl(minutes: Int ___ 10): String = s"$minutes min"', a: ['='], e: 'Defaults are written with = after the type.' },
          {
            k: 'bug',
            code: R`def total(a: Int, b: Int): Int =
  val sum = a + b
  sum

@main def run(): Unit =
  total(2, 3)
  println(sum)`,
            a: 7,
            e: 'sum only exists inside total. Print the method\'s result instead.',
            fix: '  println(total(2, 3))'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val n = 2
  val m =
    val n = 5
    n * 3
  println(n + m)`,
            o: ['17', '21', '8', '11'],
            a: 0,
            e: 'Inside the block a new n (5) shadows the outer one, so m = 15. Outside, n is still 2: 2 + 15 = 17.'
          }
        ],
        p: { task: 'Write formatGame(white: String, black: String, result: String = "*", round: Int = 1) and call it three ways: positionally, with only the names, and with round named.', code: R`def formatGame(white: String, black: String, result: String = "*", round: Int = 1): String =
  ???

@main def run(): Unit =
  println(formatGame("Ada", "Bob"))` }
      },
      {
        t: 'Collections: List, Vector and Set',
        b: R`
Scala's standard collections are **immutable** by default: operations return a new collection and never change the old one.

### List
A **List** is a linked list: very fast at the front, slower for random access.

~~~scala
@main def run(): Unit =
  val moves = List("e4", "e5", "Nf3")
  println(moves)            // List(e4, e5, Nf3)
  println(moves.head)       // e4
  println(moves.tail)       // List(e5, Nf3)
  println(moves.length)     // 3
  println(moves(2))         // Nf3
  val more = "d4" :: moves  // prepend
  println(more)             // List(d4, e4, e5, Nf3)
  println(moves :+ "Nc6")   // List(e4, e5, Nf3, Nc6)
~~~

Notice that «moves» itself never changed.

Other handy methods: «reverse», «contains», «sum», «max», «sorted», «isEmpty», «++» (join two lists) and «mkString»:

~~~scala
val nums = List(3, 1, 2)
println(nums.sorted)           // List(1, 2, 3)
println(nums.sum)              // 6
println(nums.mkString("-"))    // 3-1-2
println(List(1, 2) ++ List(3)) // List(1, 2, 3)
~~~

### Vector
A **Vector** is fast for reading and updating anywhere. It is a good default when you need indexing.

~~~scala
val board = Vector(1, 2, 3)
val changed = board.updated(1, 9)
println(changed)   // Vector(1, 9, 3)
println(board)     // Vector(1, 2, 3)
~~~

### Set
A **Set** holds each value at most once:

~~~scala
val seen = Set("e4", "d4", "e4")
println(seen.size)            // 2
println(seen.contains("d4"))  // true
println(seen + "c4")          // a new Set with three elements
~~~

Do not rely on the printed order of a large Set: the order of hash-based collections is not guaranteed.

### Mutable versions
When you really need changing collections, «scala.collection.mutable» has «ArrayBuffer», «mutable.Set» and «mutable.Map». Prefer the immutable ones.`,
        m: ['Expecting «moves :+ "x"» to change «moves». It returns a new List.', 'Using «list(i)» in a loop over a big List; each lookup walks the list. Use a Vector for indexing.', 'Relying on the printed order of a big Set or Map. Hash-based order is unspecified.', 'Calling «head» on an empty list, which throws an exception. Use «headOption».'],
        s: 'Collections are immutable by default. List is a linked list (:: to prepend, head, tail, :+, ++); Vector gives fast indexing and updated; Set keeps unique values. Methods like sorted, sum, contains and mkString return new values. Mutable versions live in scala.collection.mutable.',
        q: [
          { k: 'mc', q: 'Which collection keeps only unique values?', o: ['Set', 'List', 'Vector', 'Array'], a: 0, e: 'Adding a value already in a Set changes nothing.' },
          { k: 'mc', q: 'What does «"a" :: List("b")» give?', o: ['List(a, b)', 'List(b, a)', 'List(ab)', 'A compile error'], a: 0, e: ':: prepends an element to the front of a List.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val xs = List(4, 2, 7)
  val ys = xs :+ 1
  println(xs.length + ys.length)
  println(ys.sorted)`,
            o: ['7\nList(1, 2, 4, 7)', '8\nList(1, 2, 4, 7)', '7\nList(4, 2, 7, 1)', '6\nList(1, 2, 4, 7)'],
            a: 0,
            e: 'xs still has 3 items and ys has 4, so 7. Sorting ys gives List(1, 2, 4, 7).'
          },
          { k: 'fill', q: 'Join the list into "e4, e5".', code: 'println(List("e4", "e5").___(", "))', a: ['mkString'], e: 'mkString joins the elements with a separator.' },
          {
            k: 'bug',
            code: R`@main def run(): Unit =
  val v = Vector(1, 2, 3)
  val w = v.update(0, 10)
  println(w)`,
            a: 3,
            e: 'An immutable Vector has no update method that changes it in place. updated returns a new Vector with the change.',
            fix: '  val w = v.updated(0, 10)'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val s = Set(1, 2, 2, 3, 3, 3)
  println(s.size)
  println(List(1, 2, 2, 3).size)`,
            o: ['3\n4', '6\n4', '3\n3', '6\n6'],
            a: 0,
            e: 'The Set drops duplicates (3 elements); the List keeps them (4).'
          }
        ],
        p: { task: 'Start with List("e4", "e5", "Nf3", "Nc6"). Print the first move, the last move, the moves in reverse, and the number of distinct first letters (use a Set).', code: R`@main def run(): Unit =
  val moves = List("e4", "e5", "Nf3", "Nc6")
  // ...
` }
      },
      {
        t: 'Map and Option',
        b: R`
### Map
A **Map** links **keys** to **values**. «->» makes a key-value pair.

~~~scala
@main def run(): Unit =
  val values = Map("pawn" -> 1, "knight" -> 3, "rook" -> 5)
  println(values("rook"))          // 5
  println(values.contains("king")) // false
  val more = values + ("queen" -> 9)
  println(more.size)               // 4
  println(values.getOrElse("king", 0)) // 0
~~~

Looking up a missing key with «values("king")» throws a «NoSuchElementException». Safer ways use **Option**.

### Option: a value that might be missing
Instead of «null», Scala uses «Option»:
- «Some(x)» — there is a value «x».
- «None» — there is no value.

«Map.get» returns an Option:

~~~scala
val values = Map("pawn" -> 1, "knight" -> 3)
println(values.get("pawn"))   // Some(1)
println(values.get("king"))   // None
~~~

### Using an Option
~~~scala
def describe(o: Option[Int]): String = o match
  case Some(v) => s"worth $v"
  case None    => "unknown"

println(describe(Some(3)))           // worth 3
println(describe(None))              // unknown
println(Some(5).getOrElse(0))        // 5
println(None.getOrElse(0))           // 0
println(List(4, 5).headOption)       // Some(4)
println(List[Int]().headOption)      // None
~~~

The type «Option[Int]» tells everyone, and the compiler, that a value might be missing. That is far safer than a «null» that can crash with a NullPointerException.

### Looping over a Map
~~~scala
for (piece, v) <- Map("pawn" -> 1, "rook" -> 5) do
  println(s"$piece=$v")
~~~

Small maps (up to four entries) keep the order you wrote, but larger ones do not promise any order. Use a sorted list of keys when order matters.`,
        m: ['Using «map(key)» for a key that might be missing; it throws. Use «get», «getOrElse» or «contains».', 'Calling «.get» on an Option. It throws on None, which defeats the purpose. Use match or getOrElse.', 'Using «null» for "no value" in Scala code. Use Option instead.'],
        s: 'Map holds key -> value pairs; m(k) throws for a missing key, while m.get(k) returns an Option and m.getOrElse(k, d) gives a default. Option[T] is Some(value) or None, handled with match or getOrElse. Use Option instead of null.',
        q: [
          { k: 'mc', q: 'What does «Map("a" -> 1).get("b")» return?', o: ['None', 'Some(0)', 'null', 'It throws an exception'], a: 0, e: 'get returns an Option, and the key is missing.' },
          { k: 'mc', q: 'Why does Scala prefer Option to null?', o: ['The type shows a value may be missing, and the compiler makes you handle it', 'Option is faster than null', 'null does not exist on the JVM', 'Option uses less memory than any value'], a: 0, e: 'Option[T] makes absence visible in the type.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val m = Map("e4" -> 10, "d4" -> 8)
  println(m.get("d4"))
  println(m.getOrElse("c4", 0) + m("e4"))`,
            o: ['Some(8)\n10', '8\n10', 'Some(8)\n18', 'None\n10'],
            a: 0,
            e: 'get gives Some(8). c4 is missing so getOrElse gives 0, plus m("e4") = 10.'
          },
          { k: 'fill', q: 'Read the value or use 0 when the key is missing.', code: 'val v = scores.___("ada", 0)', a: ['getOrElse'], e: 'getOrElse returns the default for a missing key.' },
          {
            k: 'bug',
            code: R`def show(o: Option[String]): String = o match
  case Some(name) => s"Hello $name"
  case null => "Nobody"`,
            a: 3,
            e: 'The empty case of an Option is None, not null; None would cause a MatchError.',
            fix: '  case None => "Nobody"'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val xs = List(9, 8)
  println(xs.headOption)
  println(xs.drop(2).headOption.getOrElse(-1))`,
            o: ['Some(9)\n-1', '9\n-1', 'Some(9)\nNone', 'Some(9)\n8'],
            a: 0,
            e: 'headOption of a non-empty list is Some(9); dropping both items leaves an empty list, so getOrElse gives -1.'
          }
        ],
        p: { task: 'Build a Map from piece names to values. Write a method value(name: String): Option[Int] that uses get, and print the result for "queen" and "dragon" using match.', code: R`val pieceValues = Map("pawn" -> 1, "knight" -> 3, "bishop" -> 3, "rook" -> 5, "queen" -> 9)

def value(name: String): Option[Int] = ???

@main def run(): Unit =
  println(value("queen"))` }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which loop form did Scala 3 remove?', o: ['do { ... } while (cond)', 'while cond do ...', 'for i <- xs do ...', 'for ... yield'], a: 0, e: 'Scala 3 dropped do-while; use while with a condition instead.' },
      { k: 'mc', q: 'Which collection is the best default for fast access by index?', o: ['Vector', 'List', 'Set', 'Option'], a: 0, e: 'Vector gives fast indexed reads and updates; List is linked.' },
      { k: 'mc', q: 'What is «Option[Int]»?', o: ['Either Some(an Int) or None', 'An Int that might be null', 'A list of Ints', 'An optional import'], a: 0, e: 'Option models a value that may be missing.' },
      {
        k: 'out',
        code: R`@main def run(): Unit =
  val xs = for i <- List(1, 2, 3, 4, 5) if i % 2 == 1 yield i * i
  println(xs)`,
        o: ['List(1, 9, 25)', 'List(1, 4, 9, 16, 25)', 'List(4, 16)', 'List(1, 3, 5)'],
        a: 0,
        e: 'The odd numbers 1, 3 and 5 are squared.'
      },
      {
        k: 'out',
        code: R`def grade(n: Int): String = n match
  case 10 => "perfect"
  case x if x >= 5 => "pass"
  case _ => "fail"

@main def run(): Unit =
  println(List(10, 6, 2).map(grade).mkString(","))`,
        o: ['perfect,pass,fail', 'pass,pass,fail', 'perfect,perfect,fail', 'perfect,pass,pass'],
        a: 0,
        e: '10 matches the first case, 6 the guard, 2 the wildcard.'
      },
      {
        k: 'out',
        code: R`@main def run(): Unit =
  var i = 0
  var s = ""
  while i < 4 do
    s += i
    i += 2
  println(s)`,
        o: ['02', '0123', '024', '13'],
        a: 0,
        e: 'i is 0 then 2; at 4 the loop stops. Each i is appended to s as text.'
      },
      {
        k: 'out',
        code: R`def tag(s: String, n: Int = 1, sep: String = "-"): String = s + sep + n

@main def run(): Unit =
  println(tag("a", sep = "*"))`,
        o: ['a*1', 'a-1', 'a*', '*a1'],
        a: 0,
        e: 'n uses its default 1, sep is named as "*".'
      },
      {
        k: 'out',
        code: R`@main def run(): Unit =
  val m = Map("a" -> 1, "b" -> 2)
  val m2 = m + ("c" -> 3)
  println(m.size + m2.size)
  println(m2.get("c"))`,
        o: ['5\nSome(3)', '6\nSome(3)', '5\n3', '3\nSome(3)'],
        a: 0,
        e: 'm still has 2 entries and m2 has 3, so 5. get returns Some(3).'
      },
      { k: 'fill', q: 'Loop from 1 to 10 in steps of 3 (1, 4, 7, 10).', code: 'for i <- 1 to 10 ___ 3 do println(i)', a: ['by'], e: 'by sets the step of a range.' },
      { k: 'fill', q: 'Write the type of a function from Int to Boolean.', code: 'val isEven: ___ = n => n % 2 == 0', a: ['Int => Boolean'], e: 'Function types are written Input => Output.' },
      {
        k: 'bug',
        code: R`@main def run(): Unit =
  val scores = Map("ada" -> 3)
  val bob = scores("bob")
  println(bob)`,
        a: 3,
        e: 'bob is not a key, so scores("bob") throws NoSuchElementException. Use getOrElse.',
        fix: '  val bob = scores.getOrElse("bob", 0)'
      },
      {
        k: 'bug',
        code: R`@main def run(): Unit =
  val moves = List("e4", "e5")
  for i <- 0 to moves.length do
    println(moves(i))`,
        a: 3,
        e: 'to includes moves.length (2), and moves(2) is out of bounds. Use until.',
        fix: '  for i <- 0 until moves.length do'
      },
      { k: 'mc', q: 'What does a for-comprehension with two generators behave like?', o: ['Nested loops, combining every pair', 'Two loops run one after the other', 'A zip that pairs elements by position', 'A single loop over the longer list'], a: 0, e: 'The first generator is the outer loop.' },
      { k: 'mc', q: 'A val is defined inside an if branch. Where is it visible?', o: ['Only inside that branch', 'In the whole method', 'In the whole file', 'In the else branch too'], a: 0, e: 'Each block has its own scope.' }
    ]
  });
})();
