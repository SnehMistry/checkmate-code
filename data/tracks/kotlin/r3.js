/* Kotlin — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('kotlin', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Classes, data classes and sealed types',
        b: R`
~~~kotlin
class Player(val name: String, var rating: Int = 800) {    // primary constructor
    fun win() { rating += 10 }
    override fun toString() = "$name ($rating)"
}

data class Move(val from: String, val to: String)          // equals, hashCode, toString, copy
val m1 = Move("e2", "e4")
val m2 = m1.copy(to = "e3")
println(m1 == Move("e2", "e4"))                            // true
val (from, to) = m1                                        // destructuring

interface Piece { val value: Int }
abstract class BasePiece(val white: Boolean) : Piece
class Rook(white: Boolean) : BasePiece(white) { override val value = 5 }

// Classes are final by default — mark open to allow inheritance
open class Engine { open fun think() = "hmm" }
class FastEngine : Engine() { override fun think() = "e4!" }

// Sealed types: a closed set of cases
sealed interface GameResult
data class Win(val winner: String) : GameResult
object Draw : GameResult

fun describe(r: GameResult) = when (r) {    // no else needed: the compiler knows all cases
    is Win -> "${"${"}r.winner} wins"
    Draw -> "Draw"
}

object Settings { var sound = true }       // singleton
~~~

### Properties, init blocks and encapsulation
An «init» block runs when an object is created, which makes it a good place to check the constructor values. A property can have a **private setter** (readable from outside, changeable only inside the class) or a **custom getter** that is computed every time it is read:

~~~kotlin
class Clock(startSeconds: Int) {
    var seconds = startSeconds
        private set                      // outside code can read but not change it
    val isFlagged: Boolean
        get() = seconds <= 0             // computed on each read

    init {
        require(startSeconds >= 0) { "time cannot be negative" }
    }

    fun tick() {
        if (seconds > 0) seconds--
    }
}

fun main() {
    val c = Clock(2)
    c.tick()
    c.tick()
    println("${"${"}c.seconds} ${"${"}c.isFlagged}")   // 0 true
    // c.seconds = 99                    // ❌ the setter is private
}
~~~`,
        m: ['Forgetting open when you want to subclass.', 'Using a regular class for plain data (use data class).', 'Adding else to a when over a sealed type (you lose the compiler\'s check when a new case is added).'],
        s: 'Classes have primary constructors and properties; data classes give equality and copy; classes are final unless open; sealed types model closed sets; object makes singletons.',
        q: [
          { k: 'mc', q: 'What does a data class generate?', o: ['equals, hashCode, toString, copy and componentN', 'A database table', 'Getters only', 'A JSON parser'], a: 0, e: 'Great for value objects.' },
          { k: 'mc', q: 'Kotlin classes are by default…', o: ['final (cannot be subclassed)', 'open', 'abstract', 'sealed'], a: 0, e: 'Mark them open to allow inheritance.' },
          { k: 'mc', q: 'Why use a sealed interface for game results?', o: ['when can check that every case is handled', 'It is faster', 'It hides the class', 'It allows any subclass anywhere'], a: 0, e: 'Exhaustive when without else.' },
          {
            k: 'out',
            code: R`data class Move(val from: String, val to: String)

fun main() {
    val m = Move("e2", "e4")
    println(m.copy(to = "e3"))
}`,
            o: ['Move(from=e2, to=e3)', 'Move(e2, e3)', 'Move(from=e2, to=e4)', 'Move@1b6d3586'],
            a: 0,
            e: 'copy changes only the named property, and a data class prints as ClassName(property=value, ...).'
          },
          {
            k: 'bug',
            code: R`class Engine { fun think() = "hmm" }

class FastEngine : Engine() {
    override fun think() = "e4!"
}`,
            a: 1,
            e: 'Classes and functions are final by default. Engine and think() must be marked open to be extended and overridden.',
            fix: 'open class Engine { open fun think() = "hmm" }'
          },
          { k: 'fill', q: 'Get equals, toString and copy for free.', code: '___ class Square(val file: Char, val rank: Int)', a: ['data'], e: 'data class generates equals, hashCode, toString, copy and componentN functions.' }
        ],
        p: { task: 'Create a sealed interface ChessMove with Normal, Castle and Resign, and a when that describes each.' }
      },
      {
        t: 'Interfaces, abstract classes and delegation',
        b: R`
An **interface** is a contract: a list of things a class promises to have. Interfaces can also provide **default implementations**. A class can implement many interfaces but extend only one class.

~~~kotlin
interface Piece {
    val symbol: Char
    fun value(): Int
    fun describe() = "$symbol worth ${"${"}value()}"    // default implementation
}

class Knight : Piece {
    override val symbol = 'N'
    override fun value() = 3
}

class Queen : Piece {
    override val symbol = 'Q'
    override fun value() = 9
}

fun main() {
    val army: List<Piece> = listOf(Knight(), Queen(), Knight())
    println(army.sumOf { it.value() })        // 15
    army.forEach { println(it.describe()) }   // N worth 3, Q worth 9, N worth 3 (one per line)
}
~~~
This is **polymorphism**: code that works with «Piece» works with every kind of piece.

### Abstract classes
An **abstract class** cannot be created directly. Unlike an interface, it can hold state (constructor parameters and stored properties). Members marked «abstract» must be overridden:

~~~kotlin
abstract class Player(val name: String) {
    abstract fun chooseMove(): String
    fun announce() = "$name plays ${"${"}chooseMove()}"
}

class Bot(name: String) : Player(name) {
    override fun chooseMove() = "e4"
}

fun main() {
    println(Bot("Stockfish Jr").announce())    // Stockfish Jr plays e4
}
~~~

### Delegation with by
Kotlin can **delegate** an interface to another object: the compiler writes the forwarding code for you. This is a neat way to prefer **composition over inheritance**:

~~~kotlin
interface Logger { fun log(msg: String) }

class ConsoleLogger : Logger {
    override fun log(msg: String) = println("LOG: $msg")
}

class Game(logger: Logger) : Logger by logger {   // log() is forwarded to logger
    fun play(move: String) = log("played $move")
}

fun main() {
    Game(ConsoleLogger()).play("e4")              // LOG: played e4
}
~~~
«by» also works for properties: «val book by lazy { ... }» is **property delegation**, which you will meet again at Queen rank.`,
        m: ['Forgetting the override keyword when implementing an interface member. Kotlin requires it.', 'Building deep inheritance trees when an interface plus delegation would be simpler.', 'Trying to create an instance of an abstract class or an interface directly.'],
        s: 'Interfaces declare contracts and may have default methods; a class can implement many interfaces but extend only one class; abstract classes can hold state and abstract members; override is required; by delegates an interface to another object, favouring composition over inheritance.',
        q: [
          {
            k: 'out',
            code: R`interface Greeter { fun greet() = "Hello" }
class Polite : Greeter { override fun greet() = "Good evening" }
class Plain : Greeter

fun main() {
    val gs = listOf(Polite(), Plain())
    println(gs.joinToString(" / ") { it.greet() })
}`,
            o: ['Good evening / Hello', 'Hello / Hello', 'Good evening / Good evening', 'Hello / Good evening'],
            a: 0,
            e: 'Polite overrides greet; Plain uses the interface\'s default implementation.'
          },
          { k: 'mc', q: 'What can an abstract class do that an interface cannot?', o: ['Hold state, such as constructor parameters and stored properties', 'Have functions with bodies', 'Be used as a type', 'Be implemented by many classes'], a: 0, e: 'Interfaces can have default methods, but they cannot store state.' },
          { k: 'mc', q: 'What does «class Game(l: Logger) : Logger by l» do?', o: ['Game implements Logger by forwarding its calls to l', 'Game inherits from the class Logger', 'Game creates a new Logger', 'It copies l into a global variable'], a: 0, e: 'Class delegation generates the forwarding methods.' },
          { k: 'fill', q: 'Implement the interface member.', code: R`class Rook : Piece {
    ___ fun value() = 5
}`, a: ['override'], e: 'Implementing or overriding a member always needs the override keyword.' },
          {
            k: 'bug',
            code: R`interface Piece { fun value(): Int }

class Bishop : Piece {
    fun value() = 3
}`,
            a: 4,
            e: 'The function implements an interface member, so it must be marked override.',
            fix: '    override fun value() = 3'
          }
        ],
        p: { task: 'Define an interface Clock with fun remaining(): Int, write two implementations (Blitz and Classical), and print the remaining time of each from one List<Clock>.' }
      },
      {
        t: 'Enums, objects and companion objects',
        b: R`
### Enum classes
An **enum** is a type with a fixed set of named values. Each value can carry data and functions:

~~~kotlin
enum class Color {
    WHITE, BLACK;
    fun opposite() = if (this == WHITE) BLACK else WHITE
}

enum class PieceType(val value: Int, val symbol: Char) {
    PAWN(1, 'P'), KNIGHT(3, 'N'), BISHOP(3, 'B'), ROOK(5, 'R'), QUEEN(9, 'Q'), KING(0, 'K')
}

fun main() {
    println(Color.WHITE.opposite())               // BLACK
    println(PieceType.ROOK.value)                 // 5
    println(PieceType.valueOf("QUEEN").symbol)    // Q
    println(PieceType.entries.size)               // 6
    println(PieceType.KNIGHT.ordinal)             // 1 (position, counting from 0)
}
~~~
«entries» lists all values (it replaced the older «values()» function). A «when» over an enum is exhaustive when it covers every value, so no «else» is needed.

### object and companion object
«object» declares a **singleton**: a class with exactly one instance, created when first used. A **companion object** lives inside a class and holds members that belong to the class itself rather than to each instance (like «static» in Java). It is a common home for **factory functions**:

~~~kotlin
object MoveCounter {
    var total = 0
    fun record() { total++ }
}

class Square private constructor(val file: Char, val rank: Int) {
    companion object {
        fun parse(text: String): Square? =
            if (text.length == 2 && text[0] in 'a'..'h' && text[1] in '1'..'8')
                Square(text[0], text[1].digitToInt())
            else null
    }
    override fun toString() = "$file$rank"
}

fun main() {
    MoveCounter.record()
    MoveCounter.record()
    println(MoveCounter.total)       // 2
    println(Square.parse("e4"))      // e4
    println(Square.parse("z9"))      // null
}
~~~
The «private constructor» forces everyone to go through «parse», so an invalid Square can never exist.

A **data object** (Kotlin 1.9+) is an object with a readable «toString», which is handy as a case of a sealed type: «data object Draw : GameResult».`,
        m: ['Calling valueOf with text that does not match exactly (it is case-sensitive) and getting IllegalArgumentException.', 'Relying on ordinal numbers in saved data. Reordering the enum changes them.', 'Using an object singleton for mutable global state that many parts of the program change.'],
        s: 'Enum classes model fixed sets of values that can carry data and functions; entries, valueOf and ordinal help work with them; object creates a singleton; a companion object holds class-level members such as factory functions; data object gives singletons a readable toString.',
        q: [
          {
            k: 'out',
            code: R`enum class Dir { N, E, S, W }

fun main() {
    println(Dir.S.ordinal)
    println(Dir.valueOf("E"))
}`,
            o: ['2\nE', '3\nE', '2\n1', 'S\nE'],
            a: 0,
            e: 'Ordinals count from 0, so S (the third value) is 2. Printing an enum value shows its name.'
          },
          {
            k: 'out',
            code: R`class Counter {
    companion object { var made = 0 }
    init { made++ }
}

fun main() {
    Counter()
    Counter()
    Counter()
    println(Counter.made)
}`,
            o: ['3', '1', '0', 'Error'],
            a: 0,
            e: 'The companion object is shared by the whole class, and each new Counter increments it.'
          },
          { k: 'mc', q: 'What is a companion object used for?', o: ['Members that belong to the class itself, such as factory functions and constants', 'A second constructor', 'A copy of each instance', 'Running code on another thread'], a: 0, e: 'It is Kotlin\'s replacement for Java\'s static members.' },
          { k: 'fill', q: 'Declare a type with exactly two possible values.', code: '___ class Color { WHITE, BLACK }', a: ['enum'], e: 'enum class lists a fixed set of values.' },
          {
            k: 'bug',
            code: R`enum class Piece { PAWN, QUEEN }

fun main() {
    val p = Piece.valueOf("queen")
    println(p)
}`,
            a: 4,
            e: 'valueOf is case-sensitive. "queen" does not match QUEEN, so it throws IllegalArgumentException.',
            fix: '    val p = Piece.valueOf("QUEEN")'
          }
        ],
        p: { task: 'Create enum class Result(val points: Double) with WIN(1.0), DRAW(0.5) and LOSS(0.0), then compute a player\'s total score from a list of results.' }
      },
      {
        t: 'Functional Kotlin',
        b: R`
Kotlin is object-oriented **and** functional. Functional style means:
- **Functions are values**: store them in variables, pass them in, return them.
- **Pure functions**: the result depends only on the inputs, with no side effects (no printing, no changing outside state). They are easy to test.
- **Immutability**: prefer «val», read-only collections and «copy» over changing things in place.

### Function references and function types
«::name» refers to a function without calling it. «String::length» refers to a property or member:

~~~kotlin
fun isEven(n: Int) = n % 2 == 0

fun main() {
    val nums = listOf(1, 2, 3, 4, 5, 6)
    println(nums.filter(::isEven))                    // [2, 4, 6]
    println(listOf("e4", "Nf3").map(String::length))  // [2, 3]

    val add: (Int, Int) -> Int = { a, b -> a + b }
    println(nums.reduce(add))                         // 21
}
~~~

### Functions that make functions
A **higher-order function** takes or returns functions. Here «multiplier» returns a new function, and «compose» glues two functions together:

~~~kotlin
fun multiplier(k: Int): (Int) -> Int = { it * k }

fun <A, B, C> compose(f: (B) -> C, g: (A) -> B): (A) -> C = { x -> f(g(x)) }

fun main() {
    val triple = multiplier(3)
    val plusOne = { n: Int -> n + 1 }
    val tripleThenPlusOne = compose(plusOne, triple)
    println(triple(5))                 // 15
    println(tripleThenPlusOne(5))      // 16
}
~~~

### Immutable updates
~~~kotlin
data class Position(val fen: String, val moveNumber: Int)

fun next(p: Position, newFen: String) = p.copy(fen = newFen, moveNumber = p.moveNumber + 1)
~~~
Instead of changing a position, «next» returns a new one. Old positions stay valid, which makes undo, history and multithreading much simpler.

For more functional tools (typed errors, optics), the community library **Arrow** builds on these ideas.`,
        m: ['Writing ::isEven() with brackets, which calls the function instead of referring to it.', 'Hiding side effects (printing, changing global state) inside map or filter lambdas.', 'Using reduce on a list that might be empty. It throws; fold with a start value does not.'],
        s: 'Kotlin treats functions as values: function types such as (Int) -> Int, references like ::isEven and String::length, and higher-order functions that take or return functions. Prefer pure functions and immutable data with copy.',
        q: [
          {
            k: 'out',
            code: R`fun multiplier(k: Int): (Int) -> Int = { it * k }

fun main() {
    val double = multiplier(2)
    println(listOf(1, 2, 3).map(double))
}`,
            o: ['[2, 4, 6]', '[1, 2, 3]', '[3, 4, 5]', '6'],
            a: 0,
            e: 'multiplier(2) returns a function that doubles its input; map applies it to each element.'
          },
          { k: 'out', code: 'println(listOf("a", "bb", "ccc").map(String::length).reduce { a, b -> a * b })', o: ['6', '3', '[1, 2, 3]', '123'], a: 0, e: 'The lengths are 1, 2 and 3, and reduce multiplies them: 1 * 2 * 3 = 6.' },
          { k: 'mc', q: 'What makes a function pure?', o: ['Its result depends only on its inputs and it has no side effects', 'It has no parameters', 'It is declared inside a class', 'It uses only Int values'], a: 0, e: 'Pure functions are predictable and easy to test.' },
          { k: 'fill', q: 'Pass the function isEven itself, without calling it.', code: 'val evens = nums.filter(___isEven)', a: ['::'], e: 'A function reference is written ::name.' },
          {
            k: 'bug',
            code: R`fun applyTo(x: Int, f: (Int) -> Int): Int = f(x)

fun main() {
    val r = applyTo(4) { a, b -> a * b }
    println(r)
}`,
            a: 4,
            e: 'f has the type (Int) -> Int, so the lambda must take one parameter, not two.',
            fix: '    val r = applyTo(4) { it * it }'
          }
        ],
        p: { task: 'Write fun <T> applyN(x: T, n: Int, f: (T) -> T): T that applies f n times. Use it to double 1 ten times (1024) and to add "!" to a string three times.' }
      },
      {
        t: 'Gradle, packages and testing',
        b: R`
### Project structure
~~~text
chess/
├── build.gradle.kts
├── settings.gradle.kts
└── src/
    ├── main/kotlin/club/chess/Elo.kt
    └── test/kotlin/club/chess/EloTest.kt
~~~

~~~kotlin
// Elo.kt
package club.chess

import kotlin.math.pow

fun expected(a: Double, b: Double): Double = 1 / (1 + 10.0.pow((b - a) / 400))
~~~

### Tests with JUnit 5 + kotlin.test
~~~kotlin
package club.chess

import kotlin.test.Test
import kotlin.test.assertEquals

class EloTest {
    @Test
    fun equalRatingsGiveHalf() {
        assertEquals(0.5, expected(1500.0, 1500.0), 1e-9)
    }

    @Test
    fun ${"`"}stronger player is favourite${"`"}() {
        kotlin.test.assertTrue(expected(1800.0, 1400.0) > 0.9)
    }
}
~~~
Kotlin allows test names in backticks with spaces!

~~~bash
./gradlew build
./gradlew test
~~~
Visibility: «public» (default), «private», «protected», «internal» (same module). Popular test libraries: **JUnit 5**, **Kotest**, and **MockK** for fakes.`,
        m: ['Comparing doubles with assertEquals and no tolerance.', 'Leaving everything public by default.', 'Huge files mixing many unrelated classes.'],
        s: 'Gradle (build.gradle.kts) builds projects, packages organise code, internal limits visibility to a module, and JUnit/kotlin.test/Kotest/MockK test it.',
        q: [
          { k: 'mc', q: 'What is the default visibility in Kotlin?', o: ['public', 'private', 'internal', 'protected'], a: 0, e: 'Unlike Java\'s package-private default.' },
          { k: 'mc', q: 'Which build tool do most Kotlin and Android projects use?', o: ['Gradle', 'npm', 'Cargo', 'Make only'], a: 0, e: 'Usually with the Kotlin DSL (.kts).' },
          { k: 'mc', q: 'Which library is popular for mocking in Kotlin?', o: ['MockK', 'Jest', 'pytest', 'Moq'], a: 0, e: 'MockK understands Kotlin features.' },
          {
            k: 'fill',
            q: 'Mark the function as a test.',
            code: R`class PieceTest {
    @___
    fun queenIsWorthNine() {
        assertEquals(9, pieceValue('Q'))
    }
}`,
            a: ['Test'],
            e: 'The @Test annotation (kotlin.test.Test or JUnit\'s org.junit.jupiter.api.Test) tells the test runner to run the function.'
          },
          {
            k: 'bug',
            code: R`import kotlin.test.Test
import kotlin.test.assertEquals

class MathTest {
    @Test
    fun sumIsRight() {
        assertEquals(0.3, 0.1 + 0.2)
    }
}`,
            a: 7,
            e: '0.1 + 0.2 is 0.30000000000000004 in floating point, so an exact comparison fails. Pass a tolerance.',
            fix: '        assertEquals(0.3, 0.1 + 0.2, 1e-9)'
          }
        ],
        p: { task: 'Write two tests for a pieceValue function using kotlin.test.' }
      },
      {
        t: 'Testing in depth',
        b: R`
### Setting up
In a Gradle project, «build.gradle.kts» needs the test library and must tell Gradle to use the JUnit 5 platform:

~~~text
dependencies {
    testImplementation(kotlin("test"))
}

tasks.test {
    useJUnitPlatform()
}
~~~

### Arrange, Act, Assert
A good test has three parts: set things up, do one action, check the result. Test names should read like sentences, and Kotlin lets you use backticks for that:

~~~kotlin
import kotlin.test.*

fun parseSquare(s: String): Pair<Int, Int>? =
    if (s.length == 2 && s[0] in 'a'..'h' && s[1] in '1'..'8') (s[0] - 'a') to (s[1] - '1') else null

fun parseSquareOrThrow(s: String): Pair<Int, Int> =
    requireNotNull(parseSquare(s)) { "Not a square: $s" }

class SquareTest {
    @Test
    fun ${"`"}parses a valid square${"`"}() {
        val result = parseSquare("e4")          // Act
        assertEquals(4 to 3, result)            // Assert: file index 4, rank index 3
    }

    @Test
    fun ${"`"}returns null off the board${"`"}() {
        assertNull(parseSquare("i9"))
    }

    @Test
    fun ${"`"}throws on empty input${"`"}() {
        assertFailsWith<IllegalArgumentException> { parseSquareOrThrow("") }
    }
}
~~~
Test the edge cases: empty input, the first and last values ("a1", "h8") and just outside them ("i1", "a9").

### Fakes and mocks
Code that talks to a network or a database is slow and flaky to test. Hide it behind an interface, then give the test a **fake** or a **mock**. **MockK** is the popular Kotlin mocking library:

~~~kotlin
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import kotlin.math.abs
import kotlin.test.Test
import kotlin.test.assertTrue

interface RatingApi { fun ratingOf(name: String): Int }

class Matchmaker(private val api: RatingApi) {
    fun isFair(a: String, b: String) = abs(api.ratingOf(a) - api.ratingOf(b)) <= 100
}

class MatchmakerTest {
    @Test
    fun ${"`"}close ratings are fair${"`"}() {
        val api = mockk<RatingApi>()
        every { api.ratingOf("Ada") } returns 1500
        every { api.ratingOf("Bo") } returns 1550
        assertTrue(Matchmaker(api).isFair("Ada", "Bo"))
        verify { api.ratingOf("Ada") }       // it really asked for Ada's rating
    }
}
~~~

### Other tools
- **Kotest** offers expressive test styles and **property-based testing** (random inputs that check a rule always holds).
- **kotlinx-coroutines-test** provides «runTest» for testing suspend functions.
- JUnit 5's «@ParameterizedTest» runs one test with many inputs.
- Run everything with «./gradlew test»; IntelliJ shows green and red results per test.`,
        m: ['Testing many things in one test, so a failure does not tell you what broke.', 'Mocking everything, including simple data classes, until tests no longer test real behaviour.', 'Writing tests that depend on each other or on the order they run in.'],
        s: 'Configure kotlin("test") and useJUnitPlatform() in Gradle; structure tests as Arrange, Act, Assert with readable names; use assertEquals, assertNull and assertFailsWith; cover edge cases; replace slow dependencies with fakes or MockK mocks; Kotest and kotlinx-coroutines-test add more power.',
        q: [
          { k: 'mc', q: 'What does «assertFailsWith<IllegalArgumentException> { ... }» check?', o: ['That the block throws an IllegalArgumentException', 'That the block runs without errors', 'That the result is null', 'That the test is skipped'], a: 0, e: 'The test fails if the block does not throw that exception type.' },
          { k: 'mc', q: 'Why replace a real network API with a mock in a unit test?', o: ['Tests become fast and repeatable, without depending on the network', 'Mocks make the app faster in production', 'The compiler requires it', 'Mocks find syntax errors'], a: 0, e: 'You control exactly what the fake API returns.' },
          { k: 'fill', q: 'Check that bad input throws the right exception.', code: 'assertFailsWith<___> { "x".toInt() }', a: ['NumberFormatException', 'IllegalArgumentException'], e: 'toInt() throws NumberFormatException, which is a kind of IllegalArgumentException.' },
          { k: 'mc', q: 'Which Gradle setting makes «./gradlew test» run JUnit 5 tests?', o: ['tasks.test { useJUnitPlatform() }', 'plugins { junit5() }', 'test.enable = true', 'kotlin { tests = true }'], a: 0, e: 'useJUnitPlatform() tells Gradle\'s test task to use the JUnit Platform.' },
          {
            k: 'bug',
            code: R`import kotlin.test.Test
import kotlin.test.assertTrue

class EloTest {
    @Test
    fun ${"`"}stronger player is favourite${"`"}() {
        assertTrue(expected(1400.0, 1800.0) > 0.5)
    }
}`,
            a: 7,
            e: 'expected(a, b) is the score of the player rated a. Here the first player is the weaker one, so the value is below 0.5 and the test fails even though the code is right.',
            fix: '        assertTrue(expected(1800.0, 1400.0) > 0.5)'
          }
        ],
        p: { task: 'Write a test class for parseSquare that covers a1, h8, e4, i1, a9, "" and "e44". Add a MockK test for a class that asks a RatingApi for two ratings.' }
      },
      {
        t: 'Generics and algorithms',
        b: R`
~~~kotlin
fun <T> firstOrDefault(items: List<T>, default: T): T = items.firstOrNull() ?: default

fun <T : Comparable<T>> maxOf3(a: T, b: T, c: T): T = maxOf(a, maxOf(b, c))

class Stack<T> {
    private val items = ArrayDeque<T>()
    fun push(x: T) = items.addLast(x)
    fun pop(): T? = items.removeLastOrNull()
}
~~~

### Sorting and searching
~~~kotlin
data class Player(val name: String, val rating: Int)
val players = listOf(Player("Ada", 2810), Player("Bo", 2765), Player("Cy", 2810))
val ranking = players.sortedWith(compareByDescending<Player> { it.rating }.thenBy { it.name })

val sorted = listOf(800, 1200, 1500, 1800)
println(sorted.binarySearch(1500))        // 2
~~~

### BFS: knight distance
~~~kotlin
fun knightDistance(from: Pair<Int, Int>, to: Pair<Int, Int>): Int {
    val jumps = listOf(1 to 2, 2 to 1, -1 to 2, -2 to 1, 1 to -2, 2 to -1, -1 to -2, -2 to -1)
    val dist = mutableMapOf(from to 0)
    val queue = ArrayDeque(listOf(from))
    while (queue.isNotEmpty()) {
        val cur = queue.removeFirst()
        if (cur == to) return dist.getValue(cur)
        for ((df, dr) in jumps) {
            val next = (cur.first + df) to (cur.second + dr)
            if (next.first !in 0..7 || next.second !in 0..7 || next in dist) continue
            dist[next] = dist.getValue(cur) + 1
            queue.addLast(next)
        }
    }
    return -1
}
// knightDistance(0 to 0, 7 to 7) == 6
~~~`,
        m: ['binarySearch on an unsorted list.', 'Using List.removeAt(0) as a queue — ArrayDeque is O(1).', 'Unnecessary generic parameters.'],
        s: 'Generics with bounds (T : Comparable<T>), sortedWith/compareBy/thenBy, binarySearch, and ArrayDeque for BFS.',
        q: [
          { k: 'mc', q: 'What does «T : Comparable<T>» mean?', o: ['T must be comparable with itself', 'T is a subclass of List', 'T is nullable', 'T is an Int'], a: 0, e: 'An upper bound on the type parameter.' },
          { k: 'mc', q: 'Which collection is a good FIFO queue in Kotlin?', o: ['ArrayDeque', 'listOf', 'setOf', 'String'], a: 0, e: 'addLast/removeFirst are O(1).' },
          { k: 'mc', q: 'Do Pairs compare by value (so they work as map keys)?', o: ['Yes — Pair is a data class', 'No', 'Only Pair<Int, Int>', 'Only with hashCode overridden by you'], a: 0, e: 'Data classes have value equality.' },
          {
            k: 'out',
            code: R`fun <T> firstOrDefault(items: List<T>, default: T): T = items.firstOrNull() ?: default

fun main() {
    println(firstOrDefault(emptyList(), "none"))
    println(firstOrDefault(listOf(3, 4), 0))
}`,
            o: ['none\n3', 'null\n3', 'none\n0', 'none\n4'],
            a: 0,
            e: 'The empty list has no first element, so the default is used; the second list starts with 3.'
          },
          {
            k: 'bug',
            code: R`fun <T> maxOf3(a: T, b: T, c: T): T = maxOf(a, maxOf(b, c))

fun main() {
    println(maxOf3(4, 9, 2))
}`,
            a: 1,
            e: 'maxOf needs values that can be compared, but an unbounded T might not be comparable. Add the bound T : Comparable<T>.',
            fix: 'fun <T : Comparable<T>> maxOf3(a: T, b: T, c: T): T = maxOf(a, maxOf(b, c))'
          }
        ],
        p: { task: 'Use knightDistance to find the shortest knight route from b1 (1 to 0) to g8 (6 to 7).' }
      },
      {
        t: 'Classic algorithms and Big-O',
        b: R`
**Big-O notation** describes how the work grows as the input grows. It ignores small details and keeps the shape:

- **O(1)**: constant. Reading «list[i]» or a map lookup (on average).
- **O(log n)**: halves the problem each step. Binary search.
- **O(n)**: one pass. Summing a list, «contains» on a list.
- **O(n log n)**: good sorting algorithms, such as the one behind «sorted()».
- **O(n²)**: a loop inside a loop over the same data. Fine for 100 items, painful for a million.

### Binary search
On a **sorted** array, look at the middle; throw away the half that cannot contain the target; repeat.

~~~kotlin
fun binarySearch(xs: IntArray, target: Int): Int {
    var lo = 0
    var hi = xs.size - 1
    while (lo <= hi) {
        val mid = (lo + hi) ushr 1          // the middle, safe from Int overflow
        when {
            xs[mid] == target -> return mid
            xs[mid] < target -> lo = mid + 1
            else -> hi = mid - 1
        }
    }
    return -1
}

fun main() {
    val ratings = intArrayOf(800, 1200, 1500, 1800, 2100)
    println(binarySearch(ratings, 1800))    // 3
    println(binarySearch(ratings, 1000))    // -1
}
~~~

### Insertion sort and memoisation
Insertion sort is O(n²) but simple, and fast on nearly sorted data. **Memoisation** stores answers you have already computed, which turns the exponential naive Fibonacci into O(n):

~~~kotlin
fun insertionSort(a: IntArray) {
    for (i in 1 until a.size) {
        val key = a[i]
        var j = i - 1
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j]                 // shift bigger values right
            j--
        }
        a[j + 1] = key
    }
}

val memo = HashMap<Int, Long>()
fun fib(n: Int): Long = if (n < 2) n.toLong() else memo.getOrPut(n) { fib(n - 1) + fib(n - 2) }

fun main() {
    val a = intArrayOf(5, 2, 9, 1)
    insertionSort(a)
    println(a.contentToString())            // [1, 2, 5, 9]
    println(fib(50))                        // 12586269025
}
~~~

### Choosing the right structure
Often the biggest speed-up comes from a better data structure: checking «x in set» is O(1) on average, while «x in list» is O(n). In real code, use the standard library («sorted()», «binarySearch()», «HashSet») and save hand-written algorithms for interviews and special cases.`,
        m: ['Running binary search on unsorted data, which gives wrong answers.', 'Writing lo = mid instead of lo = mid + 1, which can loop forever.', 'Nesting a contains() on a list inside a loop, creating O(n²) work where a set would make it O(n).'],
        s: 'Big-O describes growth: O(1), O(log n), O(n), O(n log n), O(n²). Binary search halves a sorted range each step; insertion sort is simple O(n²); memoisation reuses answers; picking the right data structure (such as a set for lookups) often matters most.',
        q: [
          { k: 'mc', q: 'What is the time complexity of binary search on a sorted array?', o: ['O(log n)', 'O(n)', 'O(n²)', 'O(1)'], a: 0, e: 'Each step halves the remaining range.' },
          { k: 'mc', q: 'A loop over n players contains another loop over the same n players. Roughly how does the work grow?', o: ['O(n²)', 'O(n)', 'O(log n)', 'O(1)'], a: 0, e: 'n times n steps.' },
          {
            k: 'out',
            code: R`fun main() {
    var n = 1000
    var steps = 0
    while (n > 1) {
        n /= 2
        steps++
    }
    println(steps)
}`,
            o: ['9', '10', '500', '1000'],
            a: 0,
            e: '1000 → 500 → 250 → 125 → 62 → 31 → 15 → 7 → 3 → 1 takes 9 halvings. This is why log n grows so slowly.'
          },
          { k: 'fill', q: 'Keep searching while the range is not empty.', code: 'while (lo ___ hi) {', a: ['<='], e: 'When lo equals hi there is still one element left to check.' },
          {
            k: 'bug',
            code: R`fun search(xs: IntArray, target: Int): Int {
    var lo = 0
    var hi = xs.size - 1
    while (lo <= hi) {
        val mid = (lo + hi) / 2
        if (xs[mid] == target) return mid
        if (xs[mid] < target) lo = mid else hi = mid - 1
    }
    return -1
}`,
            a: 7,
            e: 'lo = mid can leave the range unchanged (for example when lo == hi), so the loop never ends. Move past mid.',
            fix: '        if (xs[mid] < target) lo = mid + 1 else hi = mid - 1'
          }
        ],
        p: { task: 'Write fun hasDuplicates(xs: List<Int>): Boolean twice: once with two nested loops (O(n²)) and once with a HashSet (O(n)). Time both on a list of 20,000 numbers with measureTimeMillis.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'What does the keyword «object» declare?', o: ['A singleton', 'A data class', 'An interface', 'A variable'], a: 0, e: 'Exactly one instance.' },
      { k: 'mc', q: 'Which visibility modifier limits access to the same module?', o: ['internal', 'private', 'protected', 'public'], a: 0, e: 'internal = module-wide.' },
      {
        k: 'out',
        code: R`data class A(val x: Int)
class B(val x: Int)

fun main() {
    println(A(1) == A(1))
    println(B(1) == B(1))
}`,
        o: ['true\nfalse', 'true\ntrue', 'false\nfalse', 'false\ntrue'],
        a: 0,
        e: 'Data classes compare their properties. A regular class keeps the default equals, which compares identity.'
      },
      {
        k: 'out',
        code: R`sealed interface Outcome
data class Win(val by: String) : Outcome
data object Draw : Outcome

fun text(r: Outcome) = when (r) {
    is Win -> "won by ${"${"}r.by}"
    Draw -> "draw"
}

fun main() {
    println(text(Win("mate")))
    println(text(Draw))
}`,
        o: ['won by mate\ndraw', 'Win(by=mate)\nDraw', 'won by mate\nDraw', 'Error: when needs else'],
        a: 0,
        e: 'The sealed interface lets when cover both cases without else; each branch returns its text.'
      },
      { k: 'fill', q: 'Forward every Logger call to the logger parameter.', code: 'class Game(logger: Logger) : Logger ___ logger', a: ['by'], e: 'Class delegation with by generates the forwarding methods.' },
      {
        k: 'bug',
        code: R`open class Piece {
    val value: Int = 0
}

class Rook : Piece() {
    override val value = 5
}`,
        a: 2,
        e: 'Members are final by default; value must be open to be overridden.',
        fix: '    open val value: Int = 0'
      },
      { k: 'mc', q: 'How do you get every value of «enum class Color»?', o: ['Color.entries', 'Color.all', 'Color.list()', 'Color.ordinal'], a: 0, e: 'entries (Kotlin 1.9+) replaces the older values() function.' },
      {
        k: 'out',
        code: R`fun sq(n: Int) = n * n

fun main() {
    println(listOf(1, 2, 3).map(::sq).sum())
}`,
        o: ['14', '6', '36', '[1, 4, 9]'],
        a: 0,
        e: '::sq passes the function; the squares 1, 4 and 9 add up to 14.'
      },
      { k: 'mc', q: 'What does «./gradlew test» do?', o: ['Compiles the code and runs the project\'s tests', 'Publishes the app', 'Formats the code', 'Deletes the build folder'], a: 0, e: 'The Gradle wrapper runs the test task.' },
      { k: 'mc', q: 'In MockK, what does «every { api.ratingOf("Ada") } returns 1500» do?', o: ['Makes the mock return 1500 when called with "Ada"', 'Calls the real API 1500 times', 'Checks that the rating is 1500', 'Sets Ada\'s rating in the database'], a: 0, e: 'every ... returns defines the mock\'s behaviour; verify checks calls.' },
      {
        k: 'out',
        code: R`data class P(val name: String, val elo: Int)

fun main() {
    val ps = listOf(P("Cy", 1500), P("Ada", 1600), P("Bo", 1500))
    println(ps.sortedWith(compareByDescending<P> { it.elo }.thenBy { it.name }).map { it.name })
}`,
        o: ['[Ada, Bo, Cy]', '[Ada, Cy, Bo]', '[Bo, Cy, Ada]', '[Cy, Ada, Bo]'],
        a: 0,
        e: 'Highest rating first (Ada); the two 1500s are then ordered by name: Bo before Cy.'
      },
      { k: 'mc', q: 'Why is «x in set» usually faster than «x in list» for large collections?', o: ['A hash set lookup is O(1) on average; a list must be scanned, O(n)', 'Sets are sorted', 'Lists cannot use in', 'Sets use less memory'], a: 0, e: 'Choosing the right data structure is often the biggest speed-up.' },
      { k: 'fill', q: 'Allow any type that can be compared with itself.', code: 'fun <T : ___<T>> bigger(a: T, b: T) = if (a > b) a else b', a: ['Comparable'], e: 'The upper bound Comparable<T> makes > available.' },
      {
        k: 'bug',
        code: R`class Board {
    companion object { const val SIZE = 8 }
}

fun main() {
    println(Board().SIZE)
}`,
        a: 6,
        e: 'Companion members belong to the class, not to instances, so they are accessed through the class name.',
        fix: '    println(Board.SIZE)'
      }
    ]
  });
})();
