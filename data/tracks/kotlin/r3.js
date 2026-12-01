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
~~~`,
        m: ['Forgetting open when you want to subclass.', 'Using a regular class for plain data (use data class).', 'Adding else to a when over a sealed type (you lose the compiler\'s check when a new case is added).'],
        s: 'Classes have primary constructors and properties; data classes give equality and copy; classes are final unless open; sealed types model closed sets; object makes singletons.',
        q: [
          { k: 'mc', q: 'What does a data class generate?', o: ['equals, hashCode, toString, copy and componentN', 'A database table', 'Getters only', 'A JSON parser'], a: 0, e: 'Great for value objects.' },
          { k: 'mc', q: 'Kotlin classes are by default…', o: ['final (cannot be subclassed)', 'open', 'abstract', 'sealed'], a: 0, e: 'Mark them open to allow inheritance.' },
          { k: 'mc', q: 'Why use a sealed interface for game results?', o: ['when can check that every case is handled', 'It is faster', 'It hides the class', 'It allows any subclass anywhere'], a: 0, e: 'Exhaustive when without else.' }
        ],
        p: { task: 'Create a sealed interface ChessMove with Normal, Castle and Resign, and a when that describes each.' }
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
          { k: 'mc', q: 'Which library is popular for mocking in Kotlin?', o: ['MockK', 'Jest', 'pytest', 'Moq'], a: 0, e: 'MockK understands Kotlin features.' }
        ],
        p: { task: 'Write two tests for a pieceValue function using kotlin.test.' }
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
          { k: 'mc', q: 'Do Pairs compare by value (so they work as map keys)?', o: ['Yes — Pair is a data class', 'No', 'Only Pair<Int, Int>', 'Only with hashCode overridden by you'], a: 0, e: 'Data classes have value equality.' }
        ],
        p: { task: 'Use knightDistance to find the shortest knight route from b1 (1 to 0) to g8 (6 to 7).' }
      }
    ],
    exam: [
      { k: 'mc', q: 'What does the keyword «object» declare?', o: ['A singleton', 'A data class', 'An interface', 'A variable'], a: 0, e: 'Exactly one instance.' },
      { k: 'mc', q: 'Which visibility modifier limits access to the same module?', o: ['internal', 'private', 'protected', 'public'], a: 0, e: 'internal = module-wide.' }
    ]
  });
})();
