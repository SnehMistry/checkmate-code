/* Kotlin — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('kotlin', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'if and when',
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
        m: ['Forgetting else in a when expression.', 'Using = instead of == in conditions.', 'Writing long if-else chains that a when would make clearer.'],
        s: 'if and when are expressions that return values; when matches values, ranges (in) and types (is), and must be exhaustive.',
        q: [
          {
            k: 'out',
            code: R`val n = 7
println(when (n) { in 0..4 -> "low"; in 5..9 -> "mid"; else -> "high" })`,
            o: ['mid', 'low', 'high', 'Error'],
            a: 0,
            e: '7 is in 5..9.'
          },
          { k: 'mc', q: 'Does Kotlin have the «cond ? a : b» ternary operator?', o: ['No — if is an expression instead', 'Yes', 'Only for Ints', 'Only on Android'], a: 0, e: 'val x = if (c) a else b.' },
          { k: 'mc', q: 'Which keyword checks a range in when?', o: ['in', 'is', 'range', 'of'], a: 0, e: 'in 1..10 -> ...' }
        ],
        p: { task: 'Use when to convert "1-0", "0-1" and "1/2-1/2" into a message.' }
      },
      {
        t: 'Loops',
        b: R`
~~~kotlin
for (i in 1..3) println("Move $i")

for (f in 'a'..'h') print("${"${"}f}1 ")    // a1 b1 c1 ... h1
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
        m: ['Off-by-one: 0..size includes size — use 0 until size or indices.', 'Changing a list while looping over it.', 'Writing manual loops where filter/map/sum are clearer.'],
        s: 'for loops over ranges and collections, while repeats, repeat(n) runs n times, and filter/map/sum handle common patterns.',
        q: [
          {
            k: 'out',
            code: R`var s = 0
for (i in 1..5) {
    if (i == 4) break
    s += i
}
println(s)`,
            o: ['6', '10', '15', '3'],
            a: 0,
            e: '1 + 2 + 3 = 6.'
          },
          { k: 'out', code: 'println(listOf(3, 8, 1, 6).filter { it > 2 }.size)', o: ['3', '4', '2', '1'], a: 0, e: '3, 8 and 6 pass the filter.' },
          {
            k: 'bug',
            code: R`val moves = listOf("e4", "e5", "Nf3")
for (i in 0..moves.size) {
    println(moves[i])
}`,
            a: 2,
            e: '0..moves.size includes 3, which is out of bounds.',
            fix: 'for (i in moves.indices) {'
          }
        ],
        p: { task: 'Print all 64 squares using nested for loops over \'a\'..\'h\' and 1..8.' }
      },
      {
        t: 'Functions and lambdas',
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
        m: ['Forgetting parameter types (they are required).', 'Overusing extension functions so code is hard to find.', 'Very long lambdas — give them a name as a function.'],
        s: 'Functions use fun with typed parameters, defaults, named and vararg arguments; lambdas use { }; extension functions add methods to existing types.',
        q: [
          {
            k: 'out',
            code: R`fun f(a: Int, b: Int = 10) = a + b
println(f(5) + f(5, 1))`,
            o: ['21', '15', '16', '26'],
            a: 0,
            e: '15 + 6 = 21.'
          },
          { k: 'mc', q: 'What is «it» in «list.map { it * 2 }»?', o: ['The implicit name of the lambda\'s single parameter', 'A keyword for iterators', 'The list', 'An index'], a: 0, e: 'it is the default parameter name.' },
          { k: 'mc', q: 'What does an extension function do?', o: ['Adds a function to an existing type without changing its source', 'Extends a class with inheritance', 'Makes a function longer', 'Imports a library'], a: 0, e: 'Like "e4".isSquare().' }
        ],
        p: { task: 'Write fun isLightSquare(file: Int, rank: Int): Boolean and count light squares (answer: 32).' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which loop counts down?', o: ['for (i in 8 downTo 1)', 'for (i in 8..1)', 'for (i in 1 until 8)', 'repeat(-8)'], a: 0, e: '8..1 is an empty range.' },
      { k: 'mc', q: 'Is when used as an expression required to be exhaustive?', o: ['Yes', 'No', 'Only with Ints', 'Only on Android'], a: 0, e: 'Usually you add else.' }
    ]
  });
})();
