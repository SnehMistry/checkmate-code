/* Kotlin — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('kotlin', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Your first Kotlin program',
        b: R`
Kotlin is a modern, concise language made by **JetBrains**. Google recommends it for **Android** apps, and it runs anywhere Java runs (the JVM). It can also compile to JavaScript and native code.

~~~kotlin
fun main() {
    println("Hello, World!")
    println(2 + 3)          // 5
    val name = "Ada"
    println("Hi, $name! Next year you'll be ${"${"}20 + 1}.")
}
~~~

- «fun main()» is where the program starts.
- «println» prints a line. No semicolons needed!
- «$name» and «${"${"}expression}» insert values into strings (**string templates**).

### Run it
- Instantly in the browser: the [Kotlin Playground](https://play.kotlinlang.org/).
- In **IntelliJ IDEA** (free Community Edition) or **Android Studio**.
- With the command-line compiler: «kotlinc hello.kt -include-runtime -d hello.jar» then «java -jar hello.jar».`,
        m: ['Writing «Println» — Kotlin is case-sensitive.', 'Forgetting braces in templates: «"$a + b"» prints the value of a, then the text "+ b".', 'Expecting semicolons to be required (they are optional).'],
        s: 'Kotlin programs start at fun main; println prints; string templates use $name and ${expr}.',
        q: [
          {
            k: 'out',
            code: R`val x = 4
println("e$x")
println("${"${"}x * 2} moves")`,
            o: ['e4\n8 moves', 'e$x\n8 moves', 'e4\nx * 2 moves', 'Error'],
            a: 0,
            e: '$x inserts 4; ${x * 2} evaluates the expression.'
          },
          { k: 'mc', q: 'Which company created Kotlin?', o: ['JetBrains', 'Google', 'Oracle', 'Microsoft'], a: 0, e: 'JetBrains created it; Google adopted it for Android.' },
          {
            k: 'fill',
            q: 'Declare the entry point.',
            code: R`___ main() {
    println("Check!")
}`,
            a: ['fun'],
            e: 'Functions are declared with fun.'
          }
        ],
        p: { task: 'Open the Kotlin Playground and print your name and favourite opening using a string template.' }
      },
      {
        t: 'Variables and types',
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
        m: ['Using var everywhere.', 'Using !! ("I promise it isn\'t null") to silence the compiler — it throws if you are wrong.', 'Calling toInt() on user input instead of toIntOrNull().'],
        s: 'val is read-only, var can change; types are inferred; nullable types need ?, and ?. and ?: handle nulls safely.',
        q: [
          { k: 'mc', q: 'What happens with «val x = 5; x = 6»?', o: ['Compile error: val cannot be reassigned', 'x becomes 6', 'Runtime crash', 'A warning only'], a: 0, e: 'val is read-only.' },
          {
            k: 'out',
            code: R`val s: String? = null
println(s?.length ?: -1)`,
            o: ['-1', 'null', '0', 'Exception'],
            a: 0,
            e: 's?.length is null, so Elvis gives -1.'
          },
          {
            k: 'bug',
            code: R`fun main() {
    val moves = 0
    moves += 1
    println(moves)
}`,
            a: 3,
            e: 'moves is a val, so it cannot change. Declare it with var.',
            fix: '    var moves = 0'
          }
        ],
        p: { task: 'Read a rating with readln().toIntOrNull() and print "Invalid" when it is null.' }
      },
      {
        t: 'Operators and strings',
        b: R`
~~~kotlin
val x = 17
println("${"${"}x / 5} ${"${"}x % 5}")      // 3 2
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
        m: ['Using === when you mean ==.', 'Calling length() with brackets.', 'Forgetting trimIndent() on raw strings.'],
        s: 'Arithmetic works as expected; strings have many helpers; == compares content; ranges use .., until, downTo and step.',
        q: [
          {
            k: 'out',
            code: R`val s = "knight"
println(s.substring(1, 4).uppercase())`,
            o: ['NIG', 'KNI', 'NIGH', 'nig'],
            a: 0,
            e: 'substring(1, 4) is "nig".'
          },
          { k: 'mc', q: 'Which expression includes 8?', o: ['1..8', '1 until 8', '0 until 8 step 2', '8 until 8'], a: 0, e: '.. is inclusive.' },
          { k: 'mc', q: 'What does «==» do on two Strings in Kotlin?', o: ['Compares their content', 'Compares references', 'Always false', 'Compile error'], a: 0, e: '=== compares references.' }
        ],
        p: { task: 'Print "1h 35m" for 95 minutes using / and % in a string template.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which keyword should you prefer for values that never change?', o: ['val', 'var', 'let', 'const only'], a: 0, e: 'val is read-only.' },
      {
        k: 'out',
        code: R`val n = "12x".toIntOrNull()
println(n ?: 0)`,
        o: ['0', '12', 'null', 'Exception'],
        a: 0,
        e: 'toIntOrNull returns null for invalid input.'
      }
    ]
  });
})();
