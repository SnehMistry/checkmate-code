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
          { k: 'out', code: 'println(listOf("e4", "d4", "c4").joinToString("-"))', o: ['e4-d4-c4', '[e4, d4, c4]', 'e4d4c4', 'e4 - d4 - c4'], a: 0, e: 'joinToString with the separator "-".' }
        ],
        p: { task: 'Count how often each opening appears in a list using groupingBy { it }.eachCount().' }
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
          { k: 'fill', q: 'Write text to a file, replacing its contents.', code: 'File("a.txt").___("1. d4")', a: ['writeText'], e: 'writeText overwrites.' }
        ],
        p: { task: 'Count the lines containing "1-0" in a results file using useLines.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which creates a list you can add to?', o: ['mutableListOf()', 'listOf()', 'emptyList()', 'arrayOf() with add'], a: 0, e: 'Mutable collections have add/remove.' },
      { k: 'mc', q: 'Does Kotlin have checked exceptions?', o: ['No', 'Yes', 'Only for IO', 'Only on Android'], a: 0, e: 'You are never forced to catch.' }
    ]
  });
})();
