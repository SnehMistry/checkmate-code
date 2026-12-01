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
When «when» is used as an expression, it must be **exhaustive** (cover every case, usually with «else»).

### Checking types and combining conditions
«is» checks a value's type. After the check, Kotlin **smart-casts** the value, so you can use it as that type straight away. Conditions combine with «&&» (and), «||» (or) and «!» (not):

~~~kotlin
fun describe(x: Any): String = when (x) {
    is Int -> "a number: $x"
    is String -> "text of length ${"${"}x.length}"   // x is known to be a String here
    else -> "something else"
}

fun main() {
    println(describe(5))        // a number: 5
    println(describe("e4"))     // text of length 2

    val inCheck = true
    val hasMoves = false
    if (inCheck && !hasMoves) println("Checkmate!")
}
~~~`,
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
          { k: 'mc', q: 'Which keyword checks a range in when?', o: ['in', 'is', 'range', 'of'], a: 0, e: 'in 1..10 -> ...' },
          {
            k: 'out',
            code: R`fun main() {
    val score = 85
    val grade = when {
        score >= 90 -> "A"
        score >= 80 -> "B"
        else -> "C"
    }
    println(grade)
}`,
            o: ['B', 'A', 'C', 'AB'],
            a: 0,
            e: 'The branches are checked from the top. 85 fails «>= 90» but passes «>= 80», so the result is "B".'
          },
          {
            k: 'bug',
            code: R`fun main() {
    val rating = 2000
    if (rating = 2000) {
        println("Master")
    }
}`,
            a: 3,
            e: 'A single = is assignment, which is not allowed in a condition. Comparing needs ==.',
            fix: '    if (rating == 2000) {'
          },
          {
            k: 'fill',
            q: 'Choose the piece value by matching the character.',
            code: R`val value = ___ (piece) {
    'Q' -> 9
    'R' -> 5
    else -> 1
}`,
            a: ['when'],
            e: 'when (piece) { ... } compares piece with each branch.'
          }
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
          },
          { k: 'fill', q: 'Run the block exactly 5 times.', code: '___(5) { println("Push-up!") }', a: ['repeat'], e: 'repeat(n) { } runs its lambda n times.' },
          { k: 'mc', q: 'What does «for ((i, m) in moves.withIndex())» give you?', o: ['Each position i together with the element m', 'Only the indexes', 'Only every second element', 'The list in reverse'], a: 0, e: 'withIndex() pairs each element with its index, and the brackets destructure the pair.' }
        ],
        p: { task: 'Print all 64 squares using nested for loops over \'a\'..\'h\' and 1..8.' }
      },
      {
        t: 'Loop control: break, continue and labels',
        b: R`
Sometimes a loop should stop early or skip a turn.

- «break» leaves the loop completely.
- «continue» skips the rest of this round and moves on to the next one.

~~~kotlin
fun main() {
    for (i in 1..10) {
        if (i % 2 == 0) continue   // skip even numbers
        if (i > 7) break           // stop once we pass 7
        print("$i ")
    }
    println()
}
// 1 3 5 7
~~~

### Labels for nested loops
A plain «break» only leaves the **innermost** loop. To leave an outer loop, give it a **label** (a name followed by «@») and write «break@label»:

~~~kotlin
fun main() {
    outer@ for (rank in 1..8) {
        for (file in 'a'..'h') {
            if (file == 'c' && rank == 2) {
                println("Found $file$rank")    // Found c2
                break@outer
            }
        }
    }
}
~~~
«continue@outer» works the same way: it jumps straight to the next round of the outer loop.

### do-while
A «do ... while» loop checks its condition **after** the body, so the body always runs at least once:

~~~kotlin
fun main() {
    var tries = 0
    do {
        tries++
        println("Attempt $tries")
    } while (tries < 3)
}
// Attempt 1
// Attempt 2
// Attempt 3
~~~

### Stopping a while loop
A «while» loop must change something that its condition checks. If nothing changes, the loop never ends: an **infinite loop**.`,
        m: ['Forgetting to update the loop variable in a while loop, which creates an infinite loop.', 'Expecting a plain break inside a nested loop to leave the outer loop as well.', 'Using continue in a while loop before the line that updates the counter, so the counter never changes.'],
        s: 'break leaves a loop and continue skips to the next round; labels such as outer@ with break@outer or continue@outer control nested loops; do-while always runs its body at least once; while loops need something that eventually makes the condition false.',
        q: [
          {
            k: 'out',
            code: R`fun main() {
    var total = 0
    for (i in 1..6) {
        if (i == 3) continue
        total += i
    }
    println(total)
}`,
            o: ['18', '21', '3', '15'],
            a: 0,
            e: 'All numbers 1 to 6 are added except 3: 1 + 2 + 4 + 5 + 6 = 18.'
          },
          {
            k: 'out',
            code: R`fun main() {
    var count = 0
    outer@ for (i in 1..3) {
        for (j in 1..3) {
            if (j == 2) continue@outer
            count++
        }
    }
    println(count)
}`,
            o: ['3', '9', '6', '1'],
            a: 0,
            e: 'For each i, only j = 1 is counted; at j = 2 the code jumps to the next i. Three rounds give 3.'
          },
          { k: 'mc', q: 'What is special about a do-while loop?', o: ['Its body always runs at least once', 'It can never use break', 'It runs backwards', 'It only works with lists'], a: 0, e: 'The condition is checked after the body.' },
          {
            k: 'fill',
            q: 'Leave both loops at once.',
            code: R`outer@ for (r in 1..8) {
    for (f in 'a'..'h') {
        if (f == 'e' && r == 4) break@___
    }
}`,
            a: ['outer'],
            e: 'break@outer jumps out of the loop labelled outer@.'
          },
          {
            k: 'bug',
            code: R`fun main() {
    var n = 10
    while (n > 0) {
        println(n)
        n++
    }
}`,
            a: 5,
            e: 'n grows forever, so n > 0 never becomes false: an infinite loop. It should count down.',
            fix: '        n--'
          }
        ],
        p: { task: 'Search a list of moves for the first capture (a move containing "x"). Print it and stop the loop with break. Print "No captures" if none is found.', code: R`fun main() {
    val moves = listOf("e4", "d5", "exd5", "Qxd5")
    // your loop here
}` }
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

The return type goes after the parameters: «fun name(x: Int): Int». «Unit» means "returns nothing useful" (like void).

### Passing functions around
Functions can take other functions as parameters. The type «(Int) -> Int» means "a function that takes an Int and returns an Int". If the last parameter is a function, you can write the lambda **after** the brackets:

~~~kotlin
fun applyTwice(x: Int, f: (Int) -> Int): Int = f(f(x))

fun main() {
    println(applyTwice(3) { it + 4 })            // 11
    val isEven = { n: Int -> n % 2 == 0 }
    println(isEven(6))                           // true
    println(listOf(1, 2, 3, 4).filter(isEven))   // [2, 4]
}
~~~
A function with a **block body** («{ ... }») needs an explicit return type and a «return» statement; without a return type it returns Unit.`,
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
          { k: 'mc', q: 'What does an extension function do?', o: ['Adds a function to an existing type without changing its source', 'Extends a class with inheritance', 'Makes a function longer', 'Imports a library'], a: 0, e: 'Like "e4".isSquare().' },
          {
            k: 'bug',
            code: R`fun double(n: Int) {
    return n * 2
}

fun main() {
    println(double(21))
}`,
            a: 1,
            e: 'A block-body function without a return type returns Unit, so «return n * 2» does not compile. Declare the return type Int.',
            fix: 'fun double(n: Int): Int {'
          },
          { k: 'fill', q: 'Use the implicit parameter name to triple each number.', code: 'val tripled = listOf(1, 2, 3).map { ___ * 3 }', a: ['it'], e: 'A lambda with one parameter can refer to it as it.' }
        ],
        p: { task: 'Write fun isLightSquare(file: Int, rank: Int): Boolean and count light squares (answer: 32).' }
      },
      {
        t: 'Scope: where names live',
        b: R`
The **scope** of a name is the part of the program where you can use it. In Kotlin, a name lives from where it is declared to the end of the **block** («{ ... }») that contains it.

~~~kotlin
val boardSize = 8                         // top level: visible in the whole file

fun countSquares(): Int {
    val total = boardSize * boardSize     // local: only inside countSquares
    return total
}

fun main() {
    println(countSquares())               // 64
    // println(total)                     // ❌ unresolved reference: total is not visible here
    for (i in 1..2) {
        val msg = "round $i"              // a fresh msg each time round the loop
        println(msg)
    }
    // println(msg)                       // ❌ msg only exists inside the loop body
}
~~~

### Parameters are read-only
Function parameters behave like «val»: you cannot reassign them. Make a new local variable instead.

### Lambdas capture variables
A lambda can use (and even change) variables from the scope around it. This is called **capturing**, and it keeps working after the outer function has finished:

~~~kotlin
fun promote(rating: Int): Int {
    // rating += 100                  // ❌ parameters cannot be reassigned
    val newRating = rating + 100
    return newRating
}

fun makeCounter(): () -> Int {
    var count = 0
    return { ++count }                // the lambda keeps count alive
}

fun main() {
    println(promote(1500))            // 1600
    val next = makeCounter()
    next()
    println(next())                   // 2
}
~~~

### Shadowing
If an inner block declares a name that already exists outside, the inner one **shadows** (hides) the outer one inside that block. It compiles, but it is confusing, and IntelliJ warns about many cases. Prefer different names.

Keep scopes small: declare a variable as close as possible to where you use it.`,
        m: ['Trying to use a variable after the block that declared it has ended.', 'Trying to change a function parameter. Parameters are read-only, like val.', 'Reusing the same name in an inner block (shadowing) and then changing the wrong variable.'],
        s: 'A name is visible from its declaration to the end of its block; top-level declarations are visible across the file; parameters are read-only; lambdas capture variables from the surrounding scope; avoid shadowing and keep scopes small.',
        q: [
          {
            k: 'out',
            code: R`val x = 1

fun main() {
    val x = 2
    if (x > 0) {
        val y = x + 10
        println(y)
    }
    println(x)
}`,
            o: ['12\n2', '11\n1', '12\n1', '11\n2'],
            a: 0,
            e: 'Inside main, the local x (2) shadows the top-level x, so y is 12 and the last line prints 2.'
          },
          {
            k: 'out',
            code: R`fun makeCounter(): () -> Int {
    var n = 0
    return { ++n }
}

fun main() {
    val c = makeCounter()
    c()
    c()
    println(c())
}`,
            o: ['3', '1', '0', '2'],
            a: 0,
            e: 'The lambda captured n, which survives between calls: 1, then 2, then 3.'
          },
          { k: 'mc', q: 'Can a function change the value of its own parameter, as in «rating = rating + 1»?', o: ['No, parameters are read-only like val', 'Yes, always', 'Only for Int parameters', 'Only inside a loop'], a: 0, e: 'Create a local var or val with the new value instead.' },
          {
            k: 'bug',
            code: R`fun main() {
    val count = 0
    val tick = { count++ }
    tick()
    println(count)
}`,
            a: 2,
            e: 'The lambda changes count, so it must be a var. A val cannot be incremented.',
            fix: '    var count = 0'
          },
          { k: 'fill', q: 'Declare a top-level compile-time constant visible in the whole file.', code: '___ val MAX_MOVES = 500', a: ['const'], e: 'const val declares a compile-time constant at the top level or inside an object.' }
        ],
        p: { task: 'Write a function makeClock(start: Int) that returns a lambda; each call to the lambda returns the remaining seconds, one less each time.' }
      },
      {
        t: 'Lists and arrays',
        b: R`
A **list** holds many values in order. Each value has an **index**, starting at 0.

~~~kotlin
fun main() {
    val pieces = mutableListOf("pawn", "knight")
    pieces.add("bishop")
    pieces.add(0, "king")               // insert at the front
    println(pieces)                     // [king, pawn, knight, bishop]
    println(pieces.size)                // 4
    println(pieces[1])                  // pawn
    println("rook" in pieces)           // false
    pieces.remove("pawn")
    println(pieces.indexOf("bishop"))   // 2
    println(pieces.getOrNull(10))       // null instead of a crash
    println(pieces.first() + " " + pieces.last())   // king bishop
}
~~~

- «listOf(...)» makes a **read-only** list: no add or remove.
- «mutableListOf(...)» makes a list you can change.
- Reading «list[i]» with a bad index throws «IndexOutOfBoundsException». «getOrNull(i)» returns null instead.

### Arrays
An **array** has a fixed size: you can change its elements, but not add new ones. Kotlin has special arrays for numbers such as «IntArray» and «DoubleArray», which are faster for numbers.

~~~kotlin
fun main() {
    val scores = IntArray(3)              // [0, 0, 0]
    scores[0] = 5
    scores[2] = 7
    println(scores.sum())                 // 12
    println(scores.contentToString())     // [5, 0, 7]

    val board = Array(8) { CharArray(8) { '.' } }   // 8 rows of 8 dots
    board[0][4] = 'K'
    println(board[0].joinToString(""))    // ....K...
}
~~~
Printing an array directly shows something like «[I@1b6d3586» (its type and an id), not the contents. Use «contentToString()» or «joinToString()».

In everyday Kotlin, **lists are the default**. Use arrays when the size is fixed or when speed with numbers matters.`,
        m: ['Calling add on a list made with listOf, which is read-only.', 'Using index list.size, which is one past the end. The last index is size - 1 (or use last()).', 'Printing an array directly and getting [I@... instead of its contents.'],
        s: 'Lists keep values in order with indexes from 0; listOf is read-only and mutableListOf can change; getOrNull avoids crashes; arrays have a fixed size, IntArray stores numbers efficiently, and contentToString prints them.',
        q: [
          {
            k: 'out',
            code: R`fun main() {
    val l = mutableListOf(3, 1, 4)
    l.add(1)
    l.removeAt(0)
    println(l)
}`,
            o: ['[1, 4, 1]', '[3, 1, 4, 1]', '[3, 4, 1]', '[1, 4]'],
            a: 0,
            e: 'After add the list is [3, 1, 4, 1]; removeAt(0) removes the element at index 0 (the 3).'
          },
          {
            k: 'out',
            code: R`fun main() {
    val a = intArrayOf(2, 4, 6)
    a[1] = 10
    println(a.sum())
}`,
            o: ['18', '12', '16', '24'],
            a: 0,
            e: 'The array becomes [2, 10, 6], which adds up to 18.'
          },
          { k: 'mc', q: 'Why does «println(arrayOf(1, 2))» not show [1, 2]?', o: ['Arrays do not print their contents; use contentToString()', 'Arrays cannot hold numbers', 'println only prints strings', 'It does show [1, 2]'], a: 0, e: 'Arrays use the JVM default toString, which shows a type code and an id.' },
          { k: 'fill', q: 'Create a list you can add moves to later.', code: 'val moves = ___("e4")', a: ['mutableListOf', 'arrayListOf'], e: 'mutableListOf (or arrayListOf) gives a changeable list.' },
          {
            k: 'bug',
            code: R`fun main() {
    val ranks = listOf(1, 2, 3)
    val last = ranks[3]
    println(last)
}`,
            a: 3,
            e: 'Indexes go from 0 to size - 1, so index 3 does not exist in a 3-element list.',
            fix: '    val last = ranks[2]'
          }
        ],
        p: { task: 'Make a mutableListOf captured pieces. Add four pieces, remove one, then print the list, its size and whether it contains "queen".' }
      },
      {
        t: 'Recursion',
        b: R`
A **recursive** function calls itself to solve a smaller version of the same problem. Every recursive function needs:

1. A **base case**: a simple input answered directly, which stops the recursion.
2. A **recursive case**: the function calls itself with an input that is closer to the base case.

~~~kotlin
fun factorial(n: Int): Long =
    if (n <= 1) 1 else n * factorial(n - 1)

fun main() {
    println(factorial(5))     // 120  (5 * 4 * 3 * 2 * 1)
}
~~~

Think of it like analysing a chess line: to judge a position, you look one move ahead, judge *that* position the same way, and stop at positions you can judge directly.

### Walking through a list
~~~kotlin
fun countdown(n: Int) {
    if (n == 0) {
        println("Go!")
        return
    }
    print("$n ")
    countdown(n - 1)
}

fun sumDigits(n: Int): Int = if (n < 10) n else n % 10 + sumDigits(n / 10)

fun main() {
    countdown(3)              // 3 2 1 Go!
    println(sumDigits(1987))  // 25
}
~~~

### Stack overflow and tailrec
Every call waits on the **call stack** until the calls below it return. Very deep recursion (tens of thousands of calls) can crash with «StackOverflowError». If the recursive call is the **very last thing** the function does, mark it «tailrec» and Kotlin turns it into a loop:

~~~kotlin
tailrec fun gcd(a: Int, b: Int): Int = if (b == 0) a else gcd(b, a % b)

fun main() {
    println(gcd(48, 18))      // 6
}
~~~
«factorial» above is not tail-recursive, because it still multiplies after the call returns.`,
        m: ['Forgetting the base case, so the function calls itself until StackOverflowError.', 'Calling the function with the same input instead of a smaller one.', 'Getting the base-case value wrong, for example returning 0 for factorial(0), which makes every answer 0.'],
        s: 'A recursive function calls itself on a smaller problem and stops at a base case; deep recursion can overflow the call stack; tailrec turns a call that is the very last action into a loop.',
        q: [
          {
            k: 'out',
            code: R`fun sumTo(n: Int): Int = if (n == 0) 0 else n + sumTo(n - 1)

fun main() {
    println(sumTo(4))
}`,
            o: ['10', '4', '0', '24'],
            a: 0,
            e: '4 + 3 + 2 + 1 + 0 = 10.'
          },
          {
            k: 'out',
            code: R`fun countdown(n: Int) {
    if (n == 0) {
        println("Go!")
        return
    }
    print("$n ")
    countdown(n - 1)
}

fun main() {
    countdown(3)
}`,
            o: ['3 2 1 Go!', 'Go! 1 2 3', '3 2 1 0 Go!', '1 2 3 Go!'],
            a: 0,
            e: 'Each call prints its number and then calls itself with one less, until n is 0.'
          },
          { k: 'mc', q: 'What is the base case of a recursive function?', o: ['The input answered directly, without another recursive call', 'The first line of the function', 'The largest possible input', 'The call to main'], a: 0, e: 'Without a base case the recursion never stops.' },
          {
            k: 'bug',
            code: R`fun factorial(n: Int): Int {
    if (n == 0) return 0
    return n * factorial(n - 1)
}`,
            a: 2,
            e: 'factorial(0) is 1. Returning 0 makes every product 0.',
            fix: '    if (n == 0) return 1'
          },
          { k: 'fill', q: 'Ask Kotlin to turn this tail call into a loop.', code: '___ fun gcd(a: Int, b: Int): Int = if (b == 0) a else gcd(b, a % b)', a: ['tailrec'], e: 'tailrec works when the recursive call is the last operation.' }
        ],
        p: { task: 'Write a recursive fun power(base: Int, exp: Int): Long and check that power(2, 10) is 1024.' }
      },
      {
        t: 'Problem solving step by step',
        b: R`
Good programmers solve problems the way strong players choose moves: they understand the position before they act.

1. **Understand** the problem. What goes in, and what should come out?
2. Write a few **examples**, including **edge cases** (empty input, one item, odd values).
3. **Plan** in plain words, step by step.
4. **Code** one small piece at a time.
5. **Test** with your examples, and fix what breaks.

### Example: is a square valid?
Input: text such as "e4". Output: true or false. Edge cases: "i9", "a10", "".

~~~kotlin
fun isValidSquare(s: String): Boolean {
    if (s.length != 2) return false      // handles "", "a10"
    val file = s[0]
    val rank = s[1]
    return file in 'a'..'h' && rank in '1'..'8'
}

fun main() {
    for (test in listOf("e4", "i9", "a10", "h8", "")) {
        println("'$test' -> ${"${"}isValidSquare(test)}")
    }
}
// 'e4' -> true
// 'i9' -> false
// 'a10' -> false
// 'h8' -> true
// '' -> false
~~~

### Example: the best rating
Plan: if the list is empty, there is no answer. Otherwise remember the best so far and compare each rating with it.

~~~kotlin
fun best(ratings: List<Int>): Int? {
    if (ratings.isEmpty()) return null
    var max = ratings[0]
    for (r in ratings) {
        if (r > max) max = r
    }
    return max
}

fun main() {
    println(best(listOf(1500, 1720, 1610)))   // 1720
    println(best(emptyList()))                // null
    println(listOf(1500, 1720).maxOrNull())   // 1720, the built-in way
}
~~~
Once you understand the loop, you can use the standard library: «maxOrNull()», «sum()», «count { }» and friends.

### When stuck
- Solve it by hand on paper first.
- Print values in the middle («println("max=$max")») to see what really happens.
- Split a big problem into smaller functions.`,
        m: ['Starting to code before understanding the expected output.', 'Testing only the "happy path" and forgetting empty or unusual input.', 'Writing one huge function instead of several small, testable ones.'],
        s: 'Understand the problem, write examples with edge cases, plan in plain words, code in small steps and test. Handle empty input explicitly, and use built-ins like maxOrNull() once you understand the idea.',
        q: [
          {
            k: 'out',
            code: R`fun main() {
    val moves = listOf("e4", "Nf3", "Bc4", "O-O", "d3")
    var pieceMoves = 0
    for (m in moves) {
        if (m[0].isUpperCase()) pieceMoves++
    }
    println(pieceMoves)
}`,
            o: ['3', '2', '5', '4'],
            a: 0,
            e: 'Moves starting with an uppercase letter are Nf3, Bc4 and O-O: 3 of them.'
          },
          { k: 'mc', q: 'What should you usually do first when given a new problem?', o: ['Understand it and write a few input/output examples', 'Start typing code immediately', 'Search for the fastest algorithm', 'Write the tests last'], a: 0, e: 'Examples make the goal clear and become your tests later.' },
          { k: 'mc', q: 'Which of these is an edge case for a function that averages a list of ratings?', o: ['An empty list', 'A list of three ratings', 'A list of ratings above 1000', 'A list with the ratings sorted'], a: 0, e: 'An empty list would divide by zero, so it needs special handling.' },
          {
            k: 'bug',
            code: R`fun average(xs: List<Int>): Double {
    var total = 0
    for (x in xs) total += x
    return total / xs.size
}`,
            a: 4,
            e: 'total / xs.size divides two Ints, giving an Int, which does not match the Double return type (and would lose the decimals).',
            fix: '    return total.toDouble() / xs.size'
          },
          { k: 'fill', q: 'Find the highest rating, or null when the list is empty.', code: 'val top = ratings.___()', a: ['maxOrNull'], e: 'maxOrNull() returns the largest element, or null for an empty list.' }
        ],
        p: { task: 'Write fun countCaptures(moves: List<String>): Int that counts moves containing "x". Test it with an empty list, a list without captures and a list with two captures.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which loop counts down?', o: ['for (i in 8 downTo 1)', 'for (i in 8..1)', 'for (i in 1 until 8)', 'repeat(-8)'], a: 0, e: '8..1 is an empty range.' },
      { k: 'mc', q: 'Is when used as an expression required to be exhaustive?', o: ['Yes', 'No', 'Only with Ints', 'Only on Android'], a: 0, e: 'Usually you add else.' },
      {
        k: 'out',
        code: R`fun main() {
    for (i in 1..10 step 3) print("$i ")
}`,
        o: ['1 4 7 10', '1 4 7', '3 6 9', '1 3 5 7 9'],
        a: 0,
        e: 'Starting at 1 and stepping by 3 gives 1, 4, 7 and 10; 10 is included because .. is inclusive.'
      },
      {
        k: 'out',
        code: R`fun value(p: Char) = when (p) {
    'N', 'B' -> 3
    'R' -> 5
    else -> 1
}

fun main() {
    println(value('B') + value('R') + value('P'))
}`,
        o: ['9', '11', '8', '13'],
        a: 0,
        e: 'B is 3, R is 5 and P falls into else, which is 1: 3 + 5 + 1 = 9.'
      },
      { k: 'fill', q: 'Loop over both the index and the element.', code: 'for ((i, move) in moves.___()) println("$i: $move")', a: ['withIndex'], e: 'withIndex() yields index-value pairs.' },
      {
        k: 'bug',
        code: R`fun main() {
    val moves = listOf("e4", "e5")
    for (i in 0..moves.size - 1) println(moves[i])
    println(moves[moves.size])
}`,
        a: 4,
        e: 'moves.size is 2, but the last valid index is 1.',
        fix: '    println(moves[moves.size - 1])'
      },
      { k: 'mc', q: 'A variable is declared inside an if block. Can you use it after the block ends?', o: ['No, its scope ends with the block', 'Yes, everywhere in the file', 'Yes, but only in loops', 'Only if it is a var'], a: 0, e: 'Names live until the end of the block that declares them.' },
      {
        k: 'out',
        code: R`fun main() {
    val sq = { n: Int -> n * n }
    println(sq(3) + sq(4))
}`,
        o: ['25', '49', '7', '12'],
        a: 0,
        e: '9 + 16 = 25.'
      },
      {
        k: 'out',
        code: R`fun power(b: Int, e: Int): Int = if (e == 0) 1 else b * power(b, e - 1)

fun main() {
    println(power(2, 5))
}`,
        o: ['32', '10', '25', '64'],
        a: 0,
        e: '2 * 2 * 2 * 2 * 2 * 1 = 32.'
      },
      { k: 'mc', q: 'How do you print the contents of an IntArray?', o: ['arr.contentToString()', 'println(arr) shows them', 'arr.toString()', 'arr.print()'], a: 0, e: 'contentToString() gives text like [1, 2, 3].' },
      {
        k: 'bug',
        code: R`fun countDown(n: Int) {
    if (n < 0) return
    println(n)
    countDown(n)
}`,
        a: 4,
        e: 'The function calls itself with the same n, so it never reaches the base case and overflows the stack.',
        fix: '    countDown(n - 1)'
      },
      {
        k: 'fill',
        q: 'Finish the loop that always runs at least once.',
        code: R`var tries = 0
do {
    tries++
} ___ (tries < 3)`,
        a: ['while'],
        e: 'A do-while loop checks its condition after the body.'
      },
      { k: 'mc', q: 'What does continue do inside a for loop?', o: ['Skips the rest of this round and starts the next one', 'Leaves the loop', 'Restarts the loop from the beginning', 'Pauses the program'], a: 0, e: 'break leaves the loop; continue only skips the current round.' },
      {
        k: 'out',
        code: R`fun main() {
    val l = listOf(5, 3, 8)
    println(l.first() + l.last())
}`,
        o: ['13', '8', '16', '53'],
        a: 0,
        e: 'first() is 5 and last() is 8; adding Ints gives 13.'
      }
    ]
  });
})();
