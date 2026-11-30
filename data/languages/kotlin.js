/* Kotlin — full track (quiz-based).
   Kotlin string templates use ${...}; inside String.raw we write ${D} (D = '${') to produce them. */
(function () {
  var R = String.raw;
  var D = '${';
  CC.registerTrack({
    id: 'kotlin', name: 'Kotlin', lang: 'kotlin',
    ranks: [
      /* ============ ♙ PAWN ============ */
      { title: 'First moves', lessons: [
        { t: 'Your first Kotlin program',
          b: R`
Kotlin is a modern, concise language made by **JetBrains**. Google recommends it for **Android** apps, and it runs anywhere Java runs (the JVM). It can also compile to JavaScript and native code.

~~~kotlin
fun main() {
    println("Hello, World!")
    println(2 + 3)          // 5
    val name = "Ada"
    println("Hi, $name! Next year you'll be ${D}20 + 1}.")
}
~~~

- «fun main()» is where the program starts.
- «println» prints a line. No semicolons needed!
- «$name» and «${D}expression}» insert values into strings (**string templates**).

### Run it
- Instantly in the browser: the [Kotlin Playground](https://play.kotlinlang.org/).
- In **IntelliJ IDEA** (free Community Edition) or **Android Studio**.
- With the command-line compiler: «kotlinc hello.kt -include-runtime -d hello.jar» then «java -jar hello.jar».`,
          m: ["Writing «Println» — Kotlin is case-sensitive.", "Forgetting braces in templates: «\"$a + b\"» prints the value of a, then the text \"+ b\".", "Expecting semicolons to be required (they are optional)."],
          s: "Kotlin programs start at fun main; println prints; string templates use $name and ${D}expr}.",
          q: [
            { k: 'out', code: R`val x = 4
println("e$x")
println("${D}x * 2} moves")`, o: ['e4\n8 moves', 'e$x\n8 moves', 'e4\nx * 2 moves', 'Error'], a: 0, e: '$x inserts 4; ${D}x * 2} evaluates the expression.' },
            { k: 'mc', q: 'Which company created Kotlin?', o: ['JetBrains', 'Google', 'Oracle', 'Microsoft'], a: 0, e: 'JetBrains created it; Google adopted it for Android.' },
            { k: 'fill', q: 'Declare the entry point.', code: R`___ main() {
    println("Check!")
}`, a: ['fun'], e: 'Functions are declared with fun.' }
          ],
          p: { task: 'Open the Kotlin Playground and print your name and favourite opening using a string template.' } },

        { t: 'Variables and types',
          b: R`
~~~kotlin
val player = "Ada"          // val = read-only (cannot be reassigned)
var rating = 1450           // var = can change
rating += 25

val winRate: Double = 0.62  // explicit type
val isChampion = false      // Boolean
val file: Char = 'e'
val games: Long = 3_000_000_000
const val BOARD_SIZE = 8    // compile-time constant (top level or in an object)

println("$player $rating $winRate")
~~~

**Prefer «val»**. Use «var» only when a value really must change.

### Null safety
Kotlin's types do not allow «null» unless you add «?»:
~~~kotlin
var title: String = "GM"
// title = null              // ❌ compile error
var nickname: String? = null // ✅ nullable type
println(nickname?.length)    // safe call: prints null
println(nickname ?: "none")  // Elvis operator: fallback value
~~~

### Conversions are explicit
~~~kotlin
val a = 7
val b = a.toDouble() / 2      // 3.5
val n = "42".toInt()          // 42
val m = "abc".toIntOrNull()   // null instead of crashing
~~~`,
          m: ["Using var everywhere.", "Using !! (\"I promise it isn't null\") to silence the compiler — it throws if you are wrong.", "Calling toInt() on user input instead of toIntOrNull()."],
          s: "val is read-only, var can change; types are inferred; nullable types need ?, and ?. and ?: handle nulls safely.",
          q: [
            { k: 'mc', q: 'What happens with «val x = 5; x = 6»?', o: ['Compile error: val cannot be reassigned', 'x becomes 6', 'Runtime crash', 'A warning only'], a: 0, e: 'val is read-only.' },
            { k: 'out', code: R`val s: String? = null
println(s?.length ?: -1)`, o: ['-1', 'null', '0', 'Exception'], a: 0, e: 's?.length is null, so Elvis gives -1.' },
            { k: 'bug', code: R`fun main() {
    val moves = 0
    moves += 1
    println(moves)
}`, a: 3, e: 'moves is a val, so it cannot change. Declare it with var.', fix: '    var moves = 0' }
          ],
          p: { task: 'Read a rating with readln().toIntOrNull() and print "Invalid" when it is null.' } },

        { t: 'Operators and strings',
          b: R`
~~~kotlin
val x = 17
println("${D}x / 5} ${D}x % 5}")      // 3 2
println(7.0 / 2)                    // 3.5

val piece = "queen"
println(piece.uppercase())          // QUEEN
println(piece.length)               // 5 (a property)
println(piece[0])                   // q
println(piece.substring(1, 3))      // ue
println("ee" in piece)              // true
println(piece.reversed())           // neeuq

val a = "Rook"
val b = "rook"
println(a == b)                     // false (== compares content)
println(a.equals(b, ignoreCase = true))   // true

val pgn = """
    1. e4 e5
    2. Nf3 Nc6
""".trimIndent()                    // raw multi-line string
println(pgn.lines().size)           // 2
~~~

In Kotlin, «==» compares **values** (it calls equals), and «===» checks whether two references are the **same object**.

### Ranges
«1..8» includes 8; «1 until 8» stops before 8; «8 downTo 1» counts down; «step 2» skips.`,
          m: ["Using === when you mean ==.", "Calling length() with brackets.", "Forgetting trimIndent() on raw strings."],
          s: "Arithmetic works as expected; strings have many helpers; == compares content; ranges use .., until, downTo and step.",
          q: [
            { k: 'out', code: R`val s = "knight"
println(s.substring(1, 4).uppercase())`, o: ['NIG', 'KNI', 'NIGH', 'nig'], a: 0, e: 'substring(1, 4) is "nig".' },
            { k: 'mc', q: 'Which expression includes 8?', o: ['1..8', '1 until 8', '0 until 8 step 2', '8 until 8'], a: 0, e: '.. is inclusive.' },
            { k: 'mc', q: 'What does «==» do on two Strings in Kotlin?', o: ['Compares their content', 'Compares references', 'Always false', 'Compile error'], a: 0, e: '=== compares references.' }
          ],
          p: { task: 'Print "1h 35m" for 95 minutes using / and % in a string template.' } }
      ], exam: [
        { k: 'mc', q: 'Which keyword should you prefer for values that never change?', o: ['val', 'var', 'let', 'const only'], a: 0, e: 'val is read-only.' },
        { k: 'out', code: R`val n = "12x".toIntOrNull()
println(n ?: 0)`, o: ['0', '12', 'null', 'Exception'], a: 0, e: 'toIntOrNull returns null for invalid input.' }
      ]},

      /* ============ ♘ KNIGHT ============ */
      { title: 'Control the board', lessons: [
        { t: 'if and when',
          b: R`
~~~kotlin
val rating = 1350
if (rating >= 2000) {
    println("Expert")
} else if (rating >= 1200) {
    println("Club player")
} else {
    println("Beginner")
}

// if is an expression — Kotlin has no ?: ternary because it does not need one
val advice = if (rating < 1000) "learn tactics" else "study endgames"

// when: a powerful switch
val piece = 'N'
val value = when (piece) {
    'P' -> 1
    'N', 'B' -> 3
    'R' -> 5
    'Q' -> 9
    else -> 0
}

val level = when (rating) {
    in 0..999 -> "beginner"
    in 1000..1999 -> "club"
    else -> "expert"
}

// when without an argument replaces if-else chains
when {
    rating > 2500 -> println("GM strength")
    rating > 2000 -> println("Expert")
    else -> println("Keep training")
}
~~~
When «when» is used as an expression, it must be **exhaustive** (cover every case, usually with «else»).`,
          m: ["Forgetting else in a when expression.", "Using = instead of == in conditions.", "Writing long if-else chains that a when would make clearer."],
          s: "if and when are expressions that return values; when matches values, ranges (in) and types (is), and must be exhaustive.",
          q: [
            { k: 'out', code: R`val n = 7
println(when (n) { in 0..4 -> "low"; in 5..9 -> "mid"; else -> "high" })`, o: ['mid', 'low', 'high', 'Error'], a: 0, e: '7 is in 5..9.' },
            { k: 'mc', q: 'Does Kotlin have the «cond ? a : b» ternary operator?', o: ['No — if is an expression instead', 'Yes', 'Only for Ints', 'Only on Android'], a: 0, e: 'val x = if (c) a else b.' },
            { k: 'mc', q: 'Which keyword checks a range in when?', o: ['in', 'is', 'range', 'of'], a: 0, e: 'in 1..10 -> ...' }
          ],
          p: { task: 'Use when to convert "1-0", "0-1" and "1/2-1/2" into a message.' } },

        { t: 'Loops',
          b: R`
~~~kotlin
for (i in 1..3) println("Move $i")

for (f in 'a'..'h') print("${D}f}1 ")    // a1 b1 c1 ... h1
println()

val ratings = listOf(1500, 1720, 1610)
for (r in ratings) println(r)
for ((index, r) in ratings.withIndex()) println("$index: $r")

var clock = 3
while (clock > 0) {
    println(clock)
    clock--
}

repeat(3) { println("Check!") }

for (i in 10 downTo 0 step 5) print("$i ")   // 10 5 0
~~~

### Collection functions often replace loops
~~~kotlin
val avg = ratings.average()
val strong = ratings.filter { it > 1600 }        // [1720, 1610]
val doubled = ratings.map { it * 2 }
println(ratings.sum())
~~~
«it» is the default name for the single parameter of a lambda.

Labels let you break out of nested loops: «outer@ for (...) { for (...) { break@outer } }».`,
          m: ["Off-by-one: 0..size includes size — use 0 until size or indices.", "Changing a list while looping over it.", "Writing manual loops where filter/map/sum are clearer."],
          s: "for loops over ranges and collections, while repeats, repeat(n) runs n times, and filter/map/sum handle common patterns.",
          q: [
            { k: 'out', code: R`var s = 0
for (i in 1..5) {
    if (i == 4) break
    s += i
}
println(s)`, o: ['6', '10', '15', '3'], a: 0, e: '1 + 2 + 3 = 6.' },
            { k: 'out', code: R`println(listOf(3, 8, 1, 6).filter { it > 2 }.size)`, o: ['3', '4', '2', '1'], a: 0, e: '3, 8 and 6 pass the filter.' },
            { k: 'bug', code: R`val moves = listOf("e4", "e5", "Nf3")
for (i in 0..moves.size) {
    println(moves[i])
}`, a: 2, e: '0..moves.size includes 3, which is out of bounds.', fix: 'for (i in moves.indices) {' }
          ],
          p: { task: 'Print all 64 squares using nested for loops over \'a\'..\'h\' and 1..8.' } },

        { t: 'Functions and lambdas',
          b: R`
~~~kotlin
fun pieceValue(p: Char): Int = when (p) {    // single-expression function
    'P' -> 1
    'N', 'B' -> 3
    'R' -> 5
    'Q' -> 9
    else -> 0
}

fun greet(name: String, title: String = "Player") = "Hello, $title $name!"   // default argument

fun total(vararg values: Int): Int = values.sum()

fun main() {
    println(pieceValue('R'))                 // 5
    println(greet("Ada"))                    // Hello, Player Ada!
    println(greet("Ada", title = "GM"))      // named argument
    println(total(1, 3, 3, 5, 9))            // 21

    val square: (Int) -> Int = { n -> n * n }   // lambda with a function type
    println(square(4))                       // 16
    println(listOf(1, 2, 3).map { it * 10 }) // trailing lambda syntax
}

// Extension function: add a method to an existing type
fun String.isSquare(): Boolean = length == 2 && this[0] in 'a'..'h' && this[1] in '1'..'8'
// "e4".isSquare() == true
~~~

The return type goes after the parameters: «fun name(x: Int): Int». «Unit» means "returns nothing useful" (like void).`,
          m: ["Forgetting parameter types (they are required).", "Overusing extension functions so code is hard to find.", "Very long lambdas — give them a name as a function."],
          s: "Functions use fun with typed parameters, defaults, named and vararg arguments; lambdas use { }; extension functions add methods to existing types.",
          q: [
            { k: 'out', code: R`fun f(a: Int, b: Int = 10) = a + b
println(f(5) + f(5, 1))`, o: ['21', '15', '16', '26'], a: 0, e: '15 + 6 = 21.' },
            { k: 'mc', q: 'What is «it» in «list.map { it * 2 }»?', o: ['The implicit name of the lambda\'s single parameter', 'A keyword for iterators', 'The list', 'An index'], a: 0, e: 'it is the default parameter name.' },
            { k: 'mc', q: 'What does an extension function do?', o: ['Adds a function to an existing type without changing its source', 'Extends a class with inheritance', 'Makes a function longer', 'Imports a library'], a: 0, e: 'Like "e4".isSquare().' }
          ],
          p: { task: 'Write fun isLightSquare(file: Int, rank: Int): Boolean and count light squares (answer: 32).' } }
      ], exam: [
        { k: 'mc', q: 'Which loop counts down?', o: ['for (i in 8 downTo 1)', 'for (i in 8..1)', 'for (i in 1 until 8)', 'repeat(-8)'], a: 0, e: '8..1 is an empty range.' },
        { k: 'mc', q: 'Is when used as an expression required to be exhaustive?', o: ['Yes', 'No', 'Only with Ints', 'Only on Android'], a: 0, e: 'Usually you add else.' }
      ]},

      /* ============ ♗ BISHOP ============ */
      { title: 'Long diagonals', lessons: [
        { t: 'Collections',
          b: R`
Kotlin separates **read-only** and **mutable** collections:

~~~kotlin
val openings = listOf("Ruy Lopez", "Sicilian")          // read-only List
val moves = mutableListOf("e4", "e5")
moves.add("Nf3")
println("${D}moves.last()} ${D}moves.size}")              // Nf3 3

val elo = mutableMapOf("Ada" to 2810, "Boris" to 2765)
elo["Chen"] = 2742
println(elo["Dara"] ?: "unknown")                        // unknown
println(elo.getOrDefault("Ada", 0))

val captured = setOf("pawn", "pawn", "rook")            // {pawn, rook}

// Powerful functions
val top = elo.filter { it.value > 2750 }.keys            // [Ada, Boris]
val sorted = elo.entries.sortedByDescending { it.value }.map { it.key }
val byLetter = moves.groupBy { it.first() }
val (short, long) = openings.partition { it.length < 9 }
println(moves.joinToString(" "))                          // e4 e5 Nf3
~~~

### Sequences
For long chains on big data, «asSequence()» processes lazily, one element at a time.`,
          m: ["Trying to add to a List created with listOf (it is read-only).", "list[i] out of range — use getOrNull(i).", "Using map[key]!! instead of handling the missing case."],
          s: "listOf/setOf/mapOf are read-only; mutable versions can change; filter, map, groupBy, partition, sortedBy and joinToString do most of the work.",
          q: [
            { k: 'out', code: R`val m = mapOf("a" to 1)
println(m["z"] ?: 0)`, o: ['0', 'null', '1', 'Exception'], a: 0, e: 'Missing keys give null; Elvis returns 0.' },
            { k: 'mc', q: 'Can you call add() on a list made with listOf()?', o: ['No — it is read-only', 'Yes', 'Only for strings', 'Only once'], a: 0, e: 'Use mutableListOf for that.' },
            { k: 'out', code: R`println(listOf("e4", "d4", "c4").joinToString("-"))`, o: ['e4-d4-c4', '[e4, d4, c4]', 'e4d4c4', 'e4 - d4 - c4'], a: 0, e: 'joinToString with the separator "-".' }
          ],
          p: { task: 'Count how often each opening appears in a list using groupingBy { it }.eachCount().' } },

        { t: 'Exceptions and null handling',
          b: R`
~~~kotlin
fun parseRating(text: String): Int =
    try {
        text.toInt()
    } catch (e: NumberFormatException) {
        println("Not a number: $text")
        0
    } finally {
        println("parse attempted")
    }

class IllegalMoveException(move: String) : Exception("Illegal move: $move")

fun move(square: String) {
    require(square.length == 2) { "Bad square: $square" }      // IllegalArgumentException
    check(square[0] in 'a'..'h') { "File out of range" }        // IllegalStateException
}
~~~
«try» is an expression too, so it can return a value.

### Prefer nulls or Result for expected failures
~~~kotlin
val rating = "15x0".toIntOrNull() ?: 800

val result = runCatching { "abc".toInt() }
println(result.getOrElse { -1 })        // -1

val name: String? = null
name?.let { println("Hello, $it") }     // runs only when not null
~~~

Kotlin has no checked exceptions: you are not forced to catch them, so document what can fail.`,
          m: ["Using !! to force non-null values.", "Catching Exception and hiding real bugs.", "Throwing exceptions for normal outcomes like 'not found' (return null instead)."],
          s: "try/catch/finally are expressions; require and check validate; toIntOrNull, ?.let, ?: and runCatching handle expected failures without crashes.",
          q: [
            { k: 'mc', q: 'What does «x!!» do when x is null?', o: ['Throws NullPointerException', 'Returns null', 'Returns 0', 'Nothing'], a: 0, e: 'Avoid !! unless you are certain.' },
            { k: 'mc', q: 'What does «require(cond)» throw when cond is false?', o: ['IllegalArgumentException', 'NullPointerException', 'IOException', 'Nothing'], a: 0, e: 'require is for checking arguments.' },
            { k: 'out', code: R`val r = runCatching { "7".toInt() * 2 }
println(r.getOrElse { 0 })`, o: ['14', '0', '7', 'Error'], a: 0, e: 'No exception, so the value 14 is returned.' }
          ],
          p: { task: 'Write fun squareIndex(s: String): Int? that returns null for invalid squares and 0..63 otherwise.' } },

        { t: 'Files and JSON',
          b: R`
~~~kotlin
import java.io.File

fun main() {
    val file = File("games.txt")
    file.writeText("1. e4 e5\n2. Nf3 Nc6\n")
    file.appendText("3. Bb5 a6\n")

    println(file.readLines().size)             // 3
    file.useLines { lines ->                   // streams lazily, closes the file
        lines.filter { "Nf3" in it }.forEach(::println)
    }
}
~~~
«use { }» closes any resource automatically (like try-with-resources in Java).

### JSON with kotlinx.serialization
~~~kotlin
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import kotlinx.serialization.encodeToString

@Serializable
data class Player(val name: String, val rating: Int)

val json = Json.encodeToString(Player("Ada", 2810))   // {"name":"Ada","rating":2810}
val back = Json.decodeFromString<Player>(json)
~~~
This needs the serialization Gradle plugin; Moshi and Gson are alternatives.

On Android, files usually live in the app's private storage, and you read the network with libraries like Retrofit or Ktor.`,
          m: ["Reading huge files with readText() instead of useLines.", "Forgetting @Serializable on data classes.", "Doing file or network work on Android's main thread."],
          s: "File.readLines/writeText/useLines handle text files, use { } closes resources, and kotlinx.serialization converts data classes to and from JSON.",
          q: [
            { k: 'mc', q: 'What does «use { }» guarantee?', o: ['The resource is closed afterwards', 'The code runs twice', 'The file is created', 'Exceptions are ignored'], a: 0, e: 'Like Java try-with-resources.' },
            { k: 'mc', q: 'Which annotation makes a class serializable with kotlinx.serialization?', o: ['@Serializable', '@Json', '@Data', '@Entity'], a: 0, e: '@Serializable.' },
            { k: 'fill', q: 'Write text to a file, replacing its contents.', code: R`File("a.txt").___("1. d4")`, a: ['writeText'], e: 'writeText overwrites.' }
          ],
          p: { task: 'Count the lines containing "1-0" in a results file using useLines.' } }
      ], exam: [
        { k: 'mc', q: 'Which creates a list you can add to?', o: ['mutableListOf()', 'listOf()', 'emptyList()', 'arrayOf() with add'], a: 0, e: 'Mutable collections have add/remove.' },
        { k: 'mc', q: 'Does Kotlin have checked exceptions?', o: ['No', 'Yes', 'Only for IO', 'Only on Android'], a: 0, e: 'You are never forced to catch.' }
      ]},

      /* ============ ♖ ROOK ============ */
      { title: 'Open files', lessons: [
        { t: 'Classes, data classes and sealed types',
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
    is Win -> "${D}r.winner} wins"
    Draw -> "Draw"
}

object Settings { var sound = true }       // singleton
~~~`,
          m: ["Forgetting open when you want to subclass.", "Using a regular class for plain data (use data class).", "Adding else to a when over a sealed type (you lose the compiler's check when a new case is added)."],
          s: "Classes have primary constructors and properties; data classes give equality and copy; classes are final unless open; sealed types model closed sets; object makes singletons.",
          q: [
            { k: 'mc', q: 'What does a data class generate?', o: ['equals, hashCode, toString, copy and componentN', 'A database table', 'Getters only', 'A JSON parser'], a: 0, e: 'Great for value objects.' },
            { k: 'mc', q: 'Kotlin classes are by default…', o: ['final (cannot be subclassed)', 'open', 'abstract', 'sealed'], a: 0, e: 'Mark them open to allow inheritance.' },
            { k: 'mc', q: 'Why use a sealed interface for game results?', o: ['when can check that every case is handled', 'It is faster', 'It hides the class', 'It allows any subclass anywhere'], a: 0, e: 'Exhaustive when without else.' }
          ],
          p: { task: 'Create a sealed interface ChessMove with Normal, Castle and Resign, and a when that describes each.' } },

        { t: 'Gradle, packages and testing',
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
    fun ` + "`stronger player is favourite`" + R`() {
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
          m: ["Comparing doubles with assertEquals and no tolerance.", "Leaving everything public by default.", "Huge files mixing many unrelated classes."],
          s: "Gradle (build.gradle.kts) builds projects, packages organise code, internal limits visibility to a module, and JUnit/kotlin.test/Kotest/MockK test it.",
          q: [
            { k: 'mc', q: 'What is the default visibility in Kotlin?', o: ['public', 'private', 'internal', 'protected'], a: 0, e: 'Unlike Java\'s package-private default.' },
            { k: 'mc', q: 'Which build tool do most Kotlin and Android projects use?', o: ['Gradle', 'npm', 'Cargo', 'Make only'], a: 0, e: 'Usually with the Kotlin DSL (.kts).' },
            { k: 'mc', q: 'Which library is popular for mocking in Kotlin?', o: ['MockK', 'Jest', 'pytest', 'Moq'], a: 0, e: 'MockK understands Kotlin features.' }
          ],
          p: { task: 'Write two tests for a pieceValue function using kotlin.test.' } },

        { t: 'Generics and algorithms',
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
          m: ["binarySearch on an unsorted list.", "Using List.removeAt(0) as a queue — ArrayDeque is O(1).", "Unnecessary generic parameters."],
          s: "Generics with bounds (T : Comparable<T>), sortedWith/compareBy/thenBy, binarySearch, and ArrayDeque for BFS.",
          q: [
            { k: 'mc', q: 'What does «T : Comparable<T>» mean?', o: ['T must be comparable with itself', 'T is a subclass of List', 'T is nullable', 'T is an Int'], a: 0, e: 'An upper bound on the type parameter.' },
            { k: 'mc', q: 'Which collection is a good FIFO queue in Kotlin?', o: ['ArrayDeque', 'listOf', 'setOf', 'String'], a: 0, e: 'addLast/removeFirst are O(1).' },
            { k: 'mc', q: 'Do Pairs compare by value (so they work as map keys)?', o: ['Yes — Pair is a data class', 'No', 'Only Pair<Int, Int>', 'Only with hashCode overridden by you'], a: 0, e: 'Data classes have value equality.' }
          ],
          p: { task: 'Use knightDistance to find the shortest knight route from b1 (1 to 0) to g8 (6 to 7).' } }
      ], exam: [
        { k: 'mc', q: 'What does the keyword «object» declare?', o: ['A singleton', 'A data class', 'An interface', 'A variable'], a: 0, e: 'Exactly one instance.' },
        { k: 'mc', q: 'Which visibility modifier limits access to the same module?', o: ['internal', 'private', 'protected', 'public'], a: 0, e: 'internal = module-wide.' }
      ]},

      /* ============ ♕ QUEEN ============ */
      { title: 'Command the centre', lessons: [
        { t: 'Coroutines',
          b: R`
**Coroutines** are Kotlin's way to write asynchronous code that reads like normal code. They are very lightweight — you can run thousands.

~~~kotlin
import kotlinx.coroutines.*

suspend fun analyse(move: String): String {
    delay(100)                       // suspends without blocking a thread
    return "$move: +0.3"
}

fun main() = runBlocking {
    val results = listOf("e4", "d4", "c4").map { move ->
        async { analyse(move) }      // start concurrently
    }.awaitAll()
    println(results)                 // about 100ms total, not 300ms

    val job = launch {
        repeat(1000) { i -> println("thinking $i"); delay(50) }
    }
    delay(130)
    job.cancel()                     // cooperative cancellation
    println("stopped")

    val best = withTimeoutOrNull(500) { analyse("Nf3") }
    println(best)
}
~~~

- «suspend» functions can pause and resume.
- «launch» starts a job with no result; «async» returns a «Deferred» you «await».
- **Structured concurrency**: coroutines live inside a scope, so when the scope is cancelled, its children are cancelled too — no leaks.
- «Dispatchers.IO» for blocking I/O, «Dispatchers.Default» for CPU work, «Dispatchers.Main» for Android UI.
- **Flow** streams many values over time: «flow { emit(1); emit(2) }».`,
          m: ["Using GlobalScope (leaks) instead of a structured scope.", "Blocking calls (Thread.sleep) inside coroutines — use delay.", "Swallowing CancellationException in catch blocks."],
          s: "suspend functions, launch/async, structured concurrency, dispatchers and Flow make asynchronous Kotlin simple and leak-free.",
          q: [
            { k: 'mc', q: 'Which builder returns a result you can await?', o: ['async', 'launch', 'runBlocking only', 'repeat'], a: 0, e: 'async returns Deferred<T>.' },
            { k: 'mc', q: 'Why prefer delay() over Thread.sleep() in a coroutine?', o: ['delay suspends without blocking the thread', 'delay is more accurate', 'sleep is deprecated', 'No difference'], a: 0, e: 'Other coroutines can use the thread meanwhile.' },
            { k: 'mc', q: 'Structured concurrency means…', o: ['Child coroutines are bound to a scope and cancelled with it', 'Coroutines run in order', 'One thread per coroutine', 'Using classes for async code'], a: 0, e: 'No forgotten background work.' }
          ],
          p: { task: 'Fetch three fake "engine evaluations" in parallel with async and print the best one.' } },

        { t: 'Performance and idioms',
          b: R`
- Measure with **JMH** (kotlinx-benchmark) and profilers (IntelliJ profiler, Android Studio profiler).
- Collection chains create intermediate lists; for big data use «asSequence()»:
~~~kotlin
val firstBig = (1..1_000_000).asSequence()
    .map { it * it }
    .filter { it % 7 == 0 }
    .first()                     // stops early — only a few elements processed
~~~
- Use primitive arrays («IntArray», «LongArray») to avoid boxing in hot code.
- «inline» functions with lambda parameters avoid allocating lambda objects.
- «value class Rating(val v: Int)» wraps a value with no runtime cost in most cases.
- «buildString { }» or «StringBuilder» for building strings in loops.
- «lazy { }» delays expensive initialisation until first use:
~~~kotlin
val openingBook: Map<String, String> by lazy { loadBook() }
~~~
- On Android: avoid work on the main thread, use Baseline Profiles, and watch memory.`,
          m: ["Long collection chains over millions of items without sequences.", "List<Int> in hot loops (boxed) instead of IntArray.", "Optimising before profiling."],
          s: "Profile first; use sequences for lazy pipelines, primitive arrays, inline functions, value classes, buildString and lazy initialisation.",
          q: [
            { k: 'mc', q: 'Why might asSequence() be faster for long chains?', o: ['It processes lazily and can stop early without intermediate lists', 'It uses more threads', 'It sorts automatically', 'It caches results forever'], a: 0, e: 'Element-by-element evaluation.' },
            { k: 'mc', q: 'What does «by lazy» do?', o: ['Computes the value on first access', 'Makes the value nullable', 'Runs it on a background thread', 'Recomputes it every time'], a: 0, e: 'Thread-safe by default.' },
            { k: 'mc', q: 'Which avoids boxing for many Ints?', o: ['IntArray', 'List<Int>', 'Array<Int>', 'Set<Int>'], a: 0, e: 'IntArray maps to int[].' }
          ],
          p: { task: 'Compare the time of a list chain vs a sequence chain using measureTimeMillis.' } },

        { t: 'Architecture and Android',
          b: R`
### Modern Android in brief
- UI with **Jetpack Compose** — UI as Kotlin functions:
~~~kotlin
@Composable
fun RatingCard(name: String, rating: Int) {
    Column(Modifier.padding(16.dp)) {
        Text(name, style = MaterialTheme.typography.titleLarge)
        Text("Rating: $rating")
    }
}
~~~
- **ViewModel** holds screen state and survives rotation; expose state with «StateFlow».
- **Repository** pattern hides where data comes from (Room database, network via Retrofit/Ktor).
- **Dependency injection** with Hilt or Koin.

### Architecture principles
- Unidirectional data flow: events go up, state comes down.
- Immutable state (data classes + copy).
- Layers: UI → domain (use cases) → data. Dependencies point inward.

### Beyond Android
- **Ktor** and **Spring Boot** for servers.
- **Kotlin Multiplatform** shares logic between Android, iOS, desktop and web.`,
          m: ["Business logic inside composables or activities.", "Mutable state exposed from ViewModels.", "Network calls on the main thread."],
          s: "Compose builds UI, ViewModels hold state as StateFlow, repositories abstract data, DI wires it up; unidirectional data flow keeps apps predictable.",
          q: [
            { k: 'mc', q: 'Jetpack Compose builds UIs with…', o: ['@Composable Kotlin functions', 'XML only', 'HTML', 'SQL'], a: 0, e: 'Declarative UI in Kotlin.' },
            { k: 'mc', q: 'Why use a ViewModel on Android?', o: ['It keeps screen state across configuration changes like rotation', 'It draws pixels', 'It stores files', 'It replaces Gradle'], a: 0, e: 'State survives rotation.' },
            { k: 'mc', q: 'Kotlin Multiplatform lets you…', o: ['Share code across Android, iOS, desktop and web', 'Run Python', 'Avoid Gradle', 'Write SQL in Kotlin only'], a: 0, e: 'Shared business logic.' }
          ],
          p: { task: 'Sketch the layers (UI, ViewModel, repository, data sources) for a chess-puzzle Android app.' } }
      ], exam: [
        { k: 'mc', q: 'Which dispatcher is meant for blocking I/O?', o: ['Dispatchers.IO', 'Dispatchers.Main', 'Dispatchers.Unconfined', 'Dispatchers.Default'], a: 0, e: 'IO has a larger thread pool.' },
        { k: 'mc', q: 'What does Flow represent?', o: ['A stream of values over time', 'A single value', 'A thread', 'A file'], a: 0, e: 'Cold asynchronous streams.' }
      ]},

      /* ============ ♔ KING ============ */
      { title: 'Rule the board', lessons: [
        { t: 'Best practices and tooling',
          b: R`
- Follow the official **Kotlin coding conventions**: «camelCase» functions and properties, «PascalCase» classes, «SCREAMING_CASE» constants.
- Format with **ktlint** or IntelliJ's formatter; analyse with **detekt**.
- Prefer «val», immutable collections and data classes.
- Avoid «!!»; model absence with nullable types.
- Use expression bodies and «when» for clarity.
- Scope functions — use them when they make code clearer:
  - «apply» configures an object and returns it.
  - «let» transforms a nullable value.
  - «also» adds a side effect (like logging).
  - «run» / «with» group calls on one object.

~~~kotlin
val player = Player("Ada").apply { rating = 2810 }
val upper = nickname?.let { it.uppercase() } ?: "ANON"
~~~`,
          m: ["Chaining many scope functions until code is unreadable.", "Ignoring detekt/ktlint warnings.", "Mutable public properties everywhere."],
          s: "Follow the conventions, run ktlint and detekt, prefer immutability, avoid !!, and use scope functions sparingly.",
          q: [
            { k: 'mc', q: 'Which scope function returns the object itself after configuring it?', o: ['apply', 'let', 'run', 'map'], a: 0, e: 'apply returns the receiver.' },
            { k: 'mc', q: 'Which tool is a static analyser for Kotlin?', o: ['detekt', 'pylint', 'clippy', 'gofmt'], a: 0, e: 'detekt finds code smells.' },
            { k: 'out', code: R`val s: String? = "rook"
println(s?.let { it.length } ?: 0)`, o: ['4', '0', 'null', 'rook'], a: 0, e: 's is not null, so let returns 4.' }
          ],
          p: { task: 'Add ktlint to a Gradle project and fix every formatting issue it reports.' } },

        { t: 'Code review and shipping',
          b: R`
### Review checklist
- Null handling without «!!»?
- Coroutines in the right scope and dispatcher; cancellation respected?
- Immutable state; no leaking mutable collections?
- Tests for new logic; no business logic in UI code?
- Clear names and small functions?

### Shipping
~~~bash
./gradlew test
./gradlew assembleRelease     # Android APK
./gradlew bundleRelease       # Android App Bundle for Google Play
./gradlew installDist         # JVM command-line app
~~~
- Android apps go to **Google Play** (App Bundle, signed) with R8 shrinking enabled.
- Server apps ship as JARs or Docker images.
- Set up CI with GitHub Actions to build and test every pull request.

### Project idea
Build a "Puzzle of the Day" Android app in Jetpack Compose: a ViewModel with StateFlow, puzzles loaded with Ktor, cached in Room, unit tests with kotlin.test and MockK — or a Ktor server that serves puzzles as JSON.`,
          m: ["Shipping without R8/minification.", "No CI.", "Hard-coded API keys in the app."],
          s: "Review nulls, coroutines and state; ship signed App Bundles to Google Play or JARs/containers for servers; automate with CI.",
          q: [
            { k: 'mc', q: 'Which format does Google Play expect for new apps?', o: ['Android App Bundle (.aab)', '.exe', '.dmg', '.zip of sources'], a: 0, e: 'bundleRelease produces it.' },
            { k: 'mc', q: 'R8 is used to…', o: ['Shrink and optimise Android code', 'Format code', 'Run tests', 'Design UIs'], a: 0, e: 'It replaced ProGuard.' },
            { k: 'mc', q: 'Where should secrets like API keys NOT go?', o: ['Hard-coded in source code', 'A secure secrets manager', 'CI secrets', 'Environment variables on the server'], a: 0, e: 'Apps can be decompiled.' }
          ],
          p: { task: 'Write a GitHub Actions workflow outline that runs ./gradlew test on every push.' } },

        { t: 'Interview preparation',
          b: R`
Common Kotlin interview topics:
- Null safety: «?», «?.», «?:», «!!», smart casts.
- val vs var; data, sealed and object classes.
- Extension functions and scope functions.
- Coroutines: suspend, launch vs async, structured concurrency, dispatchers, Flow.
- Collections: read-only vs mutable; sequences.
- Interoperability with Java («@JvmStatic», platform types).
- Android: lifecycle, ViewModel, Compose state.

~~~kotlin
// Two Sum in O(n)
fun twoSum(nums: IntArray, target: Int): Pair<Int, Int>? {
    val seen = HashMap<Int, Int>()
    for ((i, n) in nums.withIndex()) {
        seen[target - n]?.let { return it to i }
        seen[n] = i
    }
    return null
}
~~~
A **smart cast** happens when the compiler knows a type after a check: after «if (x is String)», you can call «x.length» directly.`,
          m: ["Mixing up launch and async.", "Not knowing what a smart cast is.", "Ignoring Java interop questions."],
          s: "Know null safety, class kinds, extensions, coroutines, collections, Java interop and smart casts; practise O(n) map-based solutions.",
          q: [
            { k: 'mc', q: 'What is a smart cast?', o: ['The compiler automatically treats a value as a type after a check like «is»', 'A manual cast with as', 'A cast that never fails', 'A Java feature only'], a: 0, e: 'if (x is String) x.length.' },
            { k: 'mc', q: 'Can Kotlin call Java libraries directly?', o: ['Yes — it is fully interoperable', 'No', 'Only on Android', 'Only via JSON'], a: 0, e: 'Both run on the JVM.' },
            { k: 'mc', q: 'launch vs async:', o: ['launch returns a Job; async returns a Deferred result', 'They are identical', 'async blocks the thread', 'launch returns a value'], a: 0, e: 'Use async when you need a result.' }
          ],
          p: { task: 'Explain val vs var and nullable types out loud using a chess player example.' } }
      ], exam: [
        { k: 'mc', q: 'Which naming style is used for Kotlin classes?', o: ['PascalCase', 'snake_case', 'camelCase', 'kebab-case'], a: 0, e: 'class RatingCalculator.' },
        { k: 'mc', q: 'Which scope function is typical for doing something with a non-null value?', o: ['?.let { }', 'apply', 'with', 'repeat'], a: 0, e: 'x?.let { use(it) }.' }
      ]}
    ]
  });
})();
