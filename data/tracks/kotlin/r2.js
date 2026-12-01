/* Kotlin — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('kotlin', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Collections',
        b: R`
Kotlin separates **read-only** and **mutable** collections:

~~~kotlin
val openings = listOf("Ruy Lopez", "Sicilian")          // read-only List
val moves = mutableListOf("e4", "e5")
moves.add("Nf3")
println("${"${"}moves.last()} ${"${"}moves.size}")              // Nf3 3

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

### Looping over maps and combining sets
A **map** stores key-value pairs; a **set** stores each value at most once. «mapOf», «setOf» and their mutable versions remember the order in which items were added.

~~~kotlin
fun main() {
    val ratings = mapOf("Ada" to 2810, "Boris" to 2765)
    for ((name, elo) in ratings) println("$name: $elo")
    // Ada: 2810
    // Boris: 2765

    val a = setOf("e4", "d4", "c4")
    val b = setOf("d4", "Nf3")
    println(a intersect b)        // [d4]
    println(a union b)            // [e4, d4, c4, Nf3]
    println(a - b)                // [e4, c4]
}
~~~

### Sequences
For long chains on big data, «asSequence()» processes lazily, one element at a time.`,
        m: ['Trying to add to a List created with listOf (it is read-only).', 'list[i] out of range — use getOrNull(i).', 'Using map[key]!! instead of handling the missing case.'],
        s: 'listOf/setOf/mapOf are read-only; mutable versions can change; filter, map, groupBy, partition, sortedBy and joinToString do most of the work.',
        q: [
          {
            k: 'out',
            code: R`val m = mapOf("a" to 1)
println(m["z"] ?: 0)`,
            o: ['0', 'null', '1', 'Exception'],
            a: 0,
            e: 'Missing keys give null; Elvis returns 0.'
          },
          { k: 'mc', q: 'Can you call add() on a list made with listOf()?', o: ['No — it is read-only', 'Yes', 'Only for strings', 'Only once'], a: 0, e: 'Use mutableListOf for that.' },
          { k: 'out', code: 'println(listOf("e4", "d4", "c4").joinToString("-"))', o: ['e4-d4-c4', '[e4, d4, c4]', 'e4d4c4', 'e4 - d4 - c4'], a: 0, e: 'joinToString with the separator "-".' },
          {
            k: 'bug',
            code: R`fun main() {
    val elo = mapOf("Ada" to 2810)
    elo["Bo"] = 2765
    println(elo)
}`,
            a: 2,
            e: 'mapOf creates a read-only map, so the assignment on line 3 does not compile. Create it with mutableMapOf.',
            fix: '    val elo = mutableMapOf("Ada" to 2810)'
          },
          { k: 'fill', q: 'Create a key-value pair for the map.', code: 'val elo = mutableMapOf("Ada" ___ 2810)', a: ['to'], e: '«a to b» creates a Pair, which mapOf and mutableMapOf use as an entry.' }
        ],
        p: { task: 'Count how often each opening appears in a list using groupingBy { it }.eachCount().' }
      },
      {
        t: 'Transforming collections',
        b: R`
Kotlin's collection functions take a lambda and return a **new** collection. The original stays unchanged.

- «map» changes every element.
- «filter» keeps the elements that pass a test.
- «sorted», «sortedBy», «sortedDescending» return sorted copies.
- «any», «all», «none» and «count» ask questions.
- «fold» combines everything into one value, starting from an initial value.

~~~kotlin
fun main() {
    val ratings = listOf(1500, 1720, 1610, 1890)
    println(ratings.map { it + 100 })               // [1600, 1820, 1710, 1990]
    println(ratings.filter { it >= 1600 })          // [1720, 1610, 1890]
    println(ratings.sorted())                       // [1500, 1610, 1720, 1890]
    println(ratings.sortedDescending().take(2))     // [1890, 1720]
    println(ratings.any { it > 1800 })              // true
    println(ratings.all { it > 1500 })              // false
    println(ratings.count { it < 1700 })            // 2
    println(ratings.fold(0) { acc, r -> acc + r })  // 6720
}
~~~

### Grouping, pairing and flattening
~~~kotlin
fun main() {
    val players = listOf("Ada", "Boris", "Anna", "Chen")
    println(players.groupBy { it.first() })        // {A=[Ada, Anna], B=[Boris], C=[Chen]}
    println(players.associateWith { it.length })   // {Ada=3, Boris=5, Anna=4, Chen=4}
    println(players.sortedBy { it.length })        // [Ada, Anna, Chen, Boris]

    val files = listOf('a', 'b')
    val ranks = listOf(1, 2)
    println(files.flatMap { f -> ranks.map { r -> "$f$r" } })   // [a1, a2, b1, b2]
    println(files.zip(ranks))                      // [(a, 1), (b, 2)]
}
~~~
«sortedBy» is **stable**: elements with equal keys keep their original order, which is why Anna stays before Chen.

Chains read like a recipe: «games.filter { it.isWin }.map { it.opponent }.distinct()». Keep each step simple.`,
        m: ['Calling sorted() or map() and ignoring the result. These functions return a new list; they do not change the original.', 'Using fold without thinking about the start value (0 for sums, 1 for products, "" for text).', 'Writing very long chains where each step does several things. Split them up or name the intermediate results.'],
        s: 'map, filter, sorted, sortedBy, any/all/count, fold, groupBy, associateWith, flatMap and zip transform collections into new ones without changing the original. Chain them like steps of a recipe.',
        q: [
          { k: 'out', code: 'println(listOf(1, 2, 3, 4, 5).filter { it % 2 == 1 }.map { it * it })', o: ['[1, 9, 25]', '[4, 16]', '[1, 4, 9, 16, 25]', '[1, 3, 5]'], a: 0, e: 'filter keeps 1, 3 and 5; map squares them.' },
          {
            k: 'out',
            code: R`fun main() {
    val moves = listOf("e4", "d4", "Nf3")
    println(moves.fold("") { acc, m -> acc + m.first() })
}`,
            o: ['edN', 'e4d4Nf3', 'Nde', '3'],
            a: 0,
            e: 'fold starts with "" and adds the first character of each move: e, d, N.'
          },
          { k: 'mc', q: 'What is the difference between map and filter?', o: ['map changes every element; filter keeps only elements that pass a test', 'They are the same', 'map removes elements; filter changes them', 'filter sorts the list'], a: 0, e: 'map keeps the size but changes values; filter keeps values but may shrink the list.' },
          { k: 'fill', q: 'Turn every name into uppercase.', code: 'val loud = players.___ { it.uppercase() }', a: ['map'], e: 'map applies the lambda to every element.' },
          {
            k: 'bug',
            code: R`fun main() {
    val ratings = listOf(1700, 1500, 1600)
    val sorted = ratings.sortedDescending()
    println("Lowest: ${"${"}sorted.first()}")
}`,
            a: 3,
            e: 'Sorting in descending order puts the highest first, so the program prints 1700. Sort ascending to get the lowest first.',
            fix: '    val sorted = ratings.sorted()'
          }
        ],
        p: { task: 'Given a list of game results ("1-0", "0-1", "1/2-1/2"), use count to find the number of white wins, and groupingBy { it }.eachCount() to count every result.' }
      },
      {
        t: 'Strings in depth',
        b: R`
Strings in Kotlin are **immutable**: functions like «uppercase()» or «replace()» return a **new** string and leave the original alone.

~~~kotlin
fun main() {
    val pgn = "  1. e4 e5 2. Nf3 Nc6  "
    val clean = pgn.trim()                    // removes spaces at both ends
    println(clean.startsWith("1."))           // true
    val tokens = clean.split(" ")
    println(tokens)                           // [1., e4, e5, 2., Nf3, Nc6]
    val moves = tokens.filter { !it.endsWith(".") }
    println(moves.joinToString(","))          // e4,e5,Nf3,Nc6
    println("Nf3".replace("N", "Knight "))    // Knight f3
    println('e'.isLetter())                   // true
    println("e4".drop(1).toInt() + 1)         // 5
}
~~~

### Building strings
Joining strings with «+» inside a loop creates many throwaway strings. «buildString» (which uses a «StringBuilder») is cleaner and faster:

~~~kotlin
fun main() {
    val row = buildString {
        for (i in 1..8) append(if (i % 2 == 0) '#' else '.')
    }
    println(row)                               // .#.#.#.#
}
~~~

### Regular expressions
A **regex** describes a text pattern. «[a-h]» means one letter from a to h, «[1-8]» one digit from 1 to 8:

~~~kotlin
fun main() {
    val square = Regex("[a-h][1-8]")
    println(square.matches("e4"))                                       // true
    println(square.findAll("Nf3 Bb5 O-O").map { it.value }.toList())    // [f3, b5]
    println("e4  e5   Nf3".split(Regex("\\s+")))                        // [e4, e5, Nf3]
}
~~~
«\s+» means "one or more whitespace characters". In a normal string the backslash must be doubled; in a raw string («"""\s+"""») it does not.

Other helpers worth knowing: «take(n)», «drop(n)», «takeLast(n)», «substringBefore(":")», «substringAfter(":")», «lines()», «isBlank()», «lowercase()», «toCharArray()» and «Char.digitToInt()».`,
        m: ['Expecting s.uppercase() to change s. Strings never change; keep the returned value.', 'Splitting on the wrong separator, or on a single space when the text contains several spaces.', 'Building big strings with + in a loop instead of buildString.'],
        s: 'Strings are immutable; trim, split, replace, startsWith, drop and take return new values; buildString builds text efficiently; Regex finds and matches patterns such as chess squares.',
        q: [
          { k: 'out', code: 'println("a,b,,c".split(","))', o: ['[a, b, , c]', '[a, b, c]', '[a,b,,c]', 'abc'], a: 0, e: 'Two commas in a row produce an empty piece between them.' },
          {
            k: 'out',
            code: R`fun main() {
    val s = "rook"
    s.uppercase()
    println(s)
}`,
            o: ['rook', 'ROOK', 'Rook', 'Error'],
            a: 0,
            e: 'uppercase() returns a new String that is thrown away; s itself never changes.'
          },
          { k: 'mc', q: 'Why use buildString instead of + inside a long loop?', o: ['It appends into one buffer instead of creating a new string each time', 'It sorts the text', 'It is the only way to add characters', '+ does not work in loops'], a: 0, e: 'Strings are immutable, so + creates a new string on every step.' },
          { k: 'fill', q: 'Remove the spaces at both ends.', code: 'val move = "  e4 ".___()', a: ['trim'], e: 'trim() removes leading and trailing whitespace.' },
          {
            k: 'bug',
            code: R`fun main() {
    val moves = "e4 e5 Nf3"
    val count = moves.split(",").size
    println(count)
}`,
            a: 3,
            e: 'The moves are separated by spaces, not commas, so split(",") returns one piece and count is 1 instead of 3.',
            fix: '    val count = moves.split(" ").size'
          }
        ],
        p: { task: 'Write fun movesFromPgn(pgn: String): List<String> that removes move numbers like "12." and returns only the moves. Test it on "1. e4 e5 2. Nf3 Nc6".' }
      },
      {
        t: 'Exceptions and null handling',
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
        m: ['Using !! to force non-null values.', 'Catching Exception and hiding real bugs.', 'Throwing exceptions for normal outcomes like \'not found\' (return null instead).'],
        s: 'try/catch/finally are expressions; require and check validate; toIntOrNull, ?.let, ?: and runCatching handle expected failures without crashes.',
        q: [
          { k: 'mc', q: 'What does «x!!» do when x is null?', o: ['Throws NullPointerException', 'Returns null', 'Returns 0', 'Nothing'], a: 0, e: 'Avoid !! unless you are certain.' },
          { k: 'mc', q: 'What does «require(cond)» throw when cond is false?', o: ['IllegalArgumentException', 'NullPointerException', 'IOException', 'Nothing'], a: 0, e: 'require is for checking arguments.' },
          {
            k: 'out',
            code: R`val r = runCatching { "7".toInt() * 2 }
println(r.getOrElse { 0 })`,
            o: ['14', '0', '7', 'Error'],
            a: 0,
            e: 'No exception, so the value 14 is returned.'
          },
          {
            k: 'out',
            code: R`fun main() {
    val n = try {
        "x".toInt()
    } catch (e: NumberFormatException) {
        -1
    }
    println(n)
}`,
            o: ['-1', 'x', '0', 'NumberFormatException'],
            a: 0,
            e: '"x".toInt() throws, the catch block runs, and its last expression (-1) becomes the value of the try.'
          },
          {
            k: 'bug',
            code: R`fun main() {
    val name: String? = null
    println(name!!.length)
}`,
            a: 3,
            e: '!! throws NullPointerException because name is null. Use a safe call with a fallback.',
            fix: '    println(name?.length ?: 0)'
          }
        ],
        p: { task: 'Write fun squareIndex(s: String): Int? that returns null for invalid squares and 0..63 otherwise.' }
      },
      {
        t: 'Files and JSON',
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
        m: ['Reading huge files with readText() instead of useLines.', 'Forgetting @Serializable on data classes.', 'Doing file or network work on Android\'s main thread.'],
        s: 'File.readLines/writeText/useLines handle text files, use { } closes resources, and kotlinx.serialization converts data classes to and from JSON.',
        q: [
          { k: 'mc', q: 'What does «use { }» guarantee?', o: ['The resource is closed afterwards', 'The code runs twice', 'The file is created', 'Exceptions are ignored'], a: 0, e: 'Like Java try-with-resources.' },
          { k: 'mc', q: 'Which annotation makes a class serializable with kotlinx.serialization?', o: ['@Serializable', '@Json', '@Data', '@Entity'], a: 0, e: '@Serializable.' },
          { k: 'fill', q: 'Write text to a file, replacing its contents.', code: 'File("a.txt").___("1. d4")', a: ['writeText'], e: 'writeText overwrites.' },
          {
            k: 'bug',
            code: R`import java.io.File

fun main() {
    val f = File("log.txt")
    f.writeText("game 1\n")
    f.writeText("game 2\n")
    println(f.readLines().size)
}`,
            a: 6,
            e: 'writeText replaces the whole file, so "game 1" is lost and the program prints 1 instead of 2. Use appendText to add.',
            fix: '    f.appendText("game 2\\n")'
          },
          { k: 'mc', q: 'What does «Json.decodeFromString<Player>(text)» do?', o: ['Turns JSON text into a Player object', 'Turns a Player into JSON text', 'Checks that a file exists', 'Downloads JSON from the internet'], a: 0, e: 'Decoding goes from text to objects; encodeToString goes the other way.' }
        ],
        p: { task: 'Count the lines containing "1-0" in a results file using useLines.' }
      },
      {
        t: 'Packages and imports',
        b: R`
Bigger programs are split into many files. **Packages** group related files, like folders group documents.

~~~kotlin
// file: src/main/kotlin/club/chess/Board.kt
package club.chess

const val SIZE = 8

fun squareName(file: Int, rank: Int): String = "${"${"}'a' + file}${"${"}rank + 1}"

private fun secretHelper() = 42     // visible only inside this file
~~~

- The «package» line comes first in the file. By convention the folders match the package name.
- Kotlin allows **top-level functions and constants**: they do not need to live inside a class.
- «private» at the top level means "only in this file"; «internal» means "only in this module" (one Gradle module, for example).

### Importing
~~~kotlin
// file: src/main/kotlin/club/Main.kt
package club

import club.chess.SIZE
import club.chess.squareName
import kotlin.math.sqrt
import java.time.LocalDate as Date      // an alias

fun main() {
    println(squareName(4, 3))           // e4
    println(SIZE * SIZE)                // 64
    println(sqrt(64.0))                 // 8.0
    println(Date.of(2024, 5, 21))       // 2024-05-21
}
~~~

- «import a.b.name» imports one thing; «import a.b.*» imports everything in a package.
- «as» gives an import another name, useful when two packages have a class with the same name.
- Some packages are imported automatically, including «kotlin.*», «kotlin.collections.*», «kotlin.text.*», «kotlin.ranges.*» and «kotlin.io.*». That is why «println» and «listOf» need no import. On the JVM, «java.lang.*» is imported too.
- Others, like «kotlin.math» or «java.io.File», must be imported.

### Libraries from outside
Code from other people comes as **dependencies**, added in Gradle's «build.gradle.kts»:
~~~text
dependencies {
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:<version>")
}
~~~
IntelliJ adds missing imports for you with Alt+Enter (Option+Return on macOS).`,
        m: ['Forgetting the import for kotlin.math functions such as sqrt or pow and getting "unresolved reference".', 'Using star imports everywhere, so readers cannot tell where a name comes from.', 'Making everything public when private or internal would keep helpers hidden.'],
        s: 'A package line names a file\'s package; imports bring in names (one at a time, with *, or renamed with as); many kotlin.* packages are imported by default; private hides top-level code inside its file and internal inside its module; outside libraries come from Gradle dependencies.',
        q: [
          { k: 'mc', q: 'What does «import java.time.LocalDate as Date» do?', o: ['Imports LocalDate and lets you call it Date in this file', 'Creates a new class called Date', 'Imports every java.time class', 'Converts dates to text'], a: 0, e: 'as creates an alias for the import.' },
          { k: 'mc', q: 'Why does «listOf» work without an import?', o: ['kotlin.collections is imported by default', 'It is a keyword', 'IntelliJ adds it secretly at runtime', 'It only works in the Playground'], a: 0, e: 'Several kotlin.* packages are default imports.' },
          { k: 'fill', q: 'Declare which package this file belongs to.', code: '___ club.chess', a: ['package'], e: 'The package directive is the first line of the file.' },
          {
            k: 'bug',
            code: R`import kotlin.maths.sqrt

fun main() {
    println(sqrt(16.0))
}`,
            a: 1,
            e: 'The package is kotlin.math, not kotlin.maths, so the import cannot be resolved.',
            fix: 'import kotlin.math.sqrt'
          },
          {
            k: 'out',
            code: R`import kotlin.math.abs
import kotlin.math.max

fun main() {
    println(max(3, 7) + abs(-2))
}`,
            o: ['9', '5', '10', '1'],
            a: 0,
            e: 'max(3, 7) is 7 and abs(-2) is 2, so the sum is 9.'
          }
        ],
        p: { task: 'Split a small program into two files: put fun pieceValue(c: Char): Int in package club.pieces, and call it from main in package club after importing it.' }
      },
      {
        t: 'The standard library toolbox',
        b: R`
Kotlin's **standard library** gives you ready-made tools, so you rarely start from nothing.

### Maths and number helpers
~~~kotlin
import kotlin.math.*

fun main() {
    println(abs(-5))                   // 5
    println(max(3, 9))                 // 9
    println(2.0.pow(10))               // 1024.0
    println(sqrt(2.0).roundToInt())    // 1
    println(7.5.roundToInt())          // 8
    println(150.coerceIn(0, 100))      // 100
}
~~~
«coerceIn» clamps a value into a range: handy for limits such as a volume or a progress bar.

### Random numbers, time and pairs
~~~kotlin
import kotlin.random.Random
import kotlin.time.Duration.Companion.minutes
import kotlin.time.Duration.Companion.seconds

fun main() {
    val dice = Random.nextInt(1, 7)          // 1 to 6, different each run
    println(dice in 1..6)                    // true

    val clock = 5.minutes + 30.seconds       // a Duration
    println(clock)                           // 5m 30s
    println(clock.inWholeSeconds)            // 330

    val (white, black) = "Ada" to "Boris"    // a Pair, destructured
    println("$white plays $black")           // Ada plays Boris
}
~~~
«Random(42)» with a **seed** gives the same sequence every run, which helps with testing. For dates and times of day on the JVM, use «java.time» (for example «LocalDate»), or the multiplatform «kotlinx-datetime» library.

### Other everyday helpers
- «Pair» and «Triple» hold two or three values: «"e2" to "e4"».
- «repeat(n) { }», «buildList { }», «buildString { }».
- «require», «check» and «error("message")» for validation.
- «TODO()» marks unfinished code; it throws «NotImplementedError» if it runs.
- «measureTime { }» from «kotlin.time» times a block of code.

The [API reference](https://kotlinlang.org/api/core/kotlin-stdlib/) lists everything. Browsing it once is time well spent.`,
        m: ['Assigning a Double to an Int without converting it. Use roundToInt(), toInt() (which cuts off the decimals) or similar.', 'Using random numbers in tests without a seed, so failures cannot be repeated.', 'Writing your own helpers for things the standard library already has, such as coerceIn or maxOf.'],
        s: 'kotlin.math has abs, max, pow, sqrt and roundToInt; coerceIn clamps values; kotlin.random gives random numbers (with an optional seed); kotlin.time models durations; Pair, Triple, buildList, TODO and the validation helpers cover everyday needs.',
        q: [
          { k: 'out', code: 'println(listOf(-3, 4, 12).map { it.coerceIn(0, 10) })', o: ['[0, 4, 10]', '[-3, 4, 12]', '[3, 4, 10]', '[0, 4, 12]'], a: 0, e: 'Values below 0 become 0 and values above 10 become 10.' },
          {
            k: 'out',
            code: R`import kotlin.math.abs

fun main() {
    val (a, b) = 3 to 8
    println(abs(a - b))
}`,
            o: ['5', '-5', '11', '(3, 8)'],
            a: 0,
            e: 'The pair is destructured into a = 3 and b = 8; abs(3 - 8) is 5.'
          },
          { k: 'mc', q: 'What happens when code reaches «TODO()»?', o: ['It throws NotImplementedError', 'It is skipped', 'It prints a reminder and continues', 'It does not compile'], a: 0, e: 'TODO() compiles fine but fails loudly at runtime, so unfinished code is never silently used.' },
          { k: 'fill', q: 'Import the square-root function.', code: 'import kotlin.___.sqrt', a: ['math'], e: 'sqrt lives in kotlin.math.' },
          {
            k: 'bug',
            code: R`import kotlin.math.roundToInt

fun main() {
    val avg = 1612.6
    val shown: Int = avg
    println(shown)
}`,
            a: 5,
            e: 'A Double cannot be assigned to an Int; Kotlin never converts numbers automatically.',
            fix: '    val shown: Int = avg.roundToInt()'
          }
        ],
        p: { task: 'Simulate 10 dice rolls with Random(7) (a fixed seed), print them, and print their average rounded with roundToInt().' }
      },
      {
        t: 'Debugging basics',
        b: R`
Debugging is detective work: gather evidence, then form a theory. Do not change code at random.

### 1. Read the stack trace
~~~kotlin
fun valueOf(piece: String?): Int = piece!!.length

fun total(pieces: List<String?>): Int = pieces.sumOf { valueOf(it) }

fun main() {
    println(total(listOf("queen", null, "rook")))
}
~~~
~~~text
Exception in thread "main" java.lang.NullPointerException
    at MainKt.valueOf(Main.kt:1)
    at MainKt.total(Main.kt:3)
    at MainKt.main(Main.kt:6)
~~~
Read it from the top: «main» (line 6) called «total» (line 3), which called «valueOf», which crashed on line 1 at the «!!». (The real trace has a few extra lines from the standard library in between.) The «null» in the list is the culprit.

### 2. Print what is really happening
A quick «println» shows the values at one moment. «also» lets you peek inside a chain without breaking it:

~~~kotlin
fun main() {
    val result = listOf(5, 2, 8)
        .sorted()
        .also { println("after sort: $it") }   // after sort: [2, 5, 8]
        .map { it * 10 }
    println(result)                           // [20, 50, 80]
}
~~~
Remove debug prints when you are done, or use a real logging library (such as SLF4J with Logback on the JVM).

### 3. Use the debugger
In IntelliJ IDEA, click in the gutter next to a line to set a **breakpoint**, then choose **Debug** instead of Run. The program pauses there, and you can:
- inspect every variable,
- **Step Over** (run the line, staying in this function),
- **Step Into** (follow the call into the function),
- **Evaluate Expression** to try code on the live values.

### 4. Make bugs fail early
«require(...)» checks arguments, «check(...)» checks state, and «error("...")» throws straight away. A crash with a clear message near the cause is far easier to fix than a wrong answer far away.

### 5. Shrink the problem
Remove code until the bug disappears, then put the last piece back. Explaining the code line by line to someone (or to a rubber duck) often reveals the mistake.`,
        m: ['Changing several things at once, so you cannot tell which change fixed (or caused) the problem.', 'Reading only the last line of a stack trace instead of the first lines that mention your own code.', 'Leaving debug println calls in finished code.'],
        s: 'Read stack traces from the top to find your line; print values or use also to peek into chains; use IntelliJ breakpoints, Step Over/Into and Evaluate Expression; fail early with require, check and error; shrink the problem until the cause is obvious.',
        q: [
          { k: 'mc', q: 'What does a breakpoint do?', o: ['Pauses the program at that line when running under the debugger', 'Deletes the line', 'Stops the compiler', 'Makes the line run twice'], a: 0, e: 'While paused you can inspect variables and step through the code.' },
          { k: 'mc', q: 'What is the difference between Step Over and Step Into?', o: ['Step Into follows a function call inside; Step Over runs the call and stays in the current function', 'They are the same', 'Step Over skips the line without running it', 'Step Into restarts the program'], a: 0, e: 'Step Over still runs the called function, it just does not stop inside it.' },
          {
            k: 'out',
            code: R`fun main() {
    val result = listOf(5, 2, 8)
        .sorted()
        .also { println("sorted $it") }
        .map { it / 2 }
    println(result)
}`,
            o: ['sorted [2, 5, 8]\n[1, 2, 4]', 'sorted [5, 2, 8]\n[2, 1, 4]', '[1, 2, 4]', 'sorted [2, 5, 8]\n[1.0, 2.5, 4.0]'],
            a: 0,
            e: 'also prints the sorted list and passes it on unchanged. Integer division gives 1, 2 and 4.'
          },
          {
            k: 'bug',
            code: R`fun sumFirst(xs: List<Int>, n: Int): Int {
    var total = 0
    for (i in 0..n) total += xs[i]
    return total
}`,
            a: 3,
            e: '0..n includes n, so it adds n + 1 elements (or crashes when n equals the size).',
            fix: '    for (i in 0 until n) total += xs[i]'
          },
          { k: 'fill', q: 'Fail early with IllegalArgumentException when the argument is bad.', code: '___(rating >= 0) { "rating must not be negative" }', a: ['require'], e: 'require checks arguments and throws IllegalArgumentException with your message.' }
        ],
        p: { task: 'Take a function with a bug (for example an off-by-one loop), set a breakpoint inside the loop in IntelliJ IDEA, and step through it while watching the variables until you see the mistake.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which creates a list you can add to?', o: ['mutableListOf()', 'listOf()', 'emptyList()', 'arrayOf() with add'], a: 0, e: 'Mutable collections have add/remove.' },
      { k: 'mc', q: 'Does Kotlin have checked exceptions?', o: ['No', 'Yes', 'Only for IO', 'Only on Android'], a: 0, e: 'You are never forced to catch.' },
      {
        k: 'out',
        code: R`fun main() {
    val m = mutableMapOf("a" to 1)
    m["b"] = 2
    m["a"] = 5
    println(m)
}`,
        o: ['{a=5, b=2}', '{a=1, b=2, a=5}', '{b=2, a=5}', '{a=1, b=2}'],
        a: 0,
        e: 'Keys are unique, so m["a"] = 5 replaces the old value but keeps its position.'
      },
      { k: 'out', code: 'println(listOf(3, 1, 2).sorted().reversed())', o: ['[3, 2, 1]', '[1, 2, 3]', '[2, 1, 3]', '[3, 1, 2]'], a: 0, e: 'sorted gives [1, 2, 3]; reversed flips it.' },
      { k: 'out', code: 'println("e4 Nf3 O-O-O".split(" ").map { it.length })', o: ['[2, 3, 5]', '[2, 3, 3]', '3', '[e4, Nf3, O-O-O]'], a: 0, e: 'The three pieces have lengths 2, 3 and 5.' },
      { k: 'fill', q: 'Keep only players whose names are longer than three letters.', code: 'val longNames = players.___ { it.length > 3 }', a: ['filter'], e: 'filter keeps the elements for which the lambda returns true.' },
      {
        k: 'bug',
        code: R`fun main() {
    val r = try {
        "x7".toInt()
    } catch (e: IllegalStateException) {
        0
    }
    println(r)
}`,
        a: 4,
        e: 'toInt() throws NumberFormatException, which is not an IllegalStateException, so the exception is not caught and the program crashes.',
        fix: '    } catch (e: NumberFormatException) {'
      },
      { k: 'mc', q: 'Why use «useLines» to read a very large file?', o: ['It reads lines lazily and closes the file afterwards', 'It loads the whole file into memory faster', 'It sorts the lines', 'It works only on Android'], a: 0, e: 'Only a little of the file is in memory at once.' },
      { k: 'mc', q: 'Two packages both have a class called Board. How can you use both in one file?', o: ['Import one of them with an alias using as', 'You cannot', 'Rename one of the packages', 'Use a star import'], a: 0, e: 'For example import club.ui.Board as UiBoard.' },
      { k: 'out', code: 'println(buildString { repeat(3) { append("ab") } }.length)', o: ['6', '3', '2', 'ababab'], a: 0, e: '"ab" is appended three times, giving "ababab", whose length is 6.' },
      { k: 'mc', q: 'In the IntelliJ debugger, which action runs the current line and stops at the next line of the same function?', o: ['Step Over', 'Step Into', 'Resume Program', 'Evaluate Expression'], a: 0, e: 'Step Over does not enter called functions.' },
      {
        k: 'fill',
        q: 'Print the distance from zero.',
        code: R`import kotlin.math.abs

fun main() {
    println(___(-7))   // 7
}`,
        a: ['abs'],
        e: 'abs returns the absolute value.'
      },
      {
        k: 'bug',
        code: R`fun main() {
    val name = "magnus"
    val loud = name.uppercase()
    println(name)
}`,
        a: 4,
        e: 'The program should print MAGNUS, but strings are immutable: name is still "magnus". Print the new value.',
        fix: '    println(loud)'
      },
      {
        k: 'out',
        code: R`fun main() {
    val r = runCatching { listOf(1)[5] }
    println(r.isFailure)
}`,
        o: ['true', 'false', '1', 'IndexOutOfBoundsException'],
        a: 0,
        e: 'Index 5 does not exist, so runCatching captures the exception and the Result is a failure.'
      }
    ]
  });
})();
