/* Kotlin — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('kotlin', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Meet Kotlin',
        b: R`
**Kotlin** is a modern programming language made by **JetBrains**, the company behind the IntelliJ IDEA editor. Work on it started in 2010, it was announced in 2011, and version 1.0 came out in 2016. Today it is developed in the open, and the **Kotlin Foundation** (founded by JetBrains and Google) looks after the language's future.

Kotlin was designed to be **concise** (less typing for the same idea), **safe** (the compiler catches many mistakes, especially with missing values) and **friendly with Java** (it can use any Java library).

### Where is Kotlin used today?
- **Android apps**: in 2019 Google announced that Android development is "Kotlin-first". Most new Android apps and Google's modern UI toolkit, Jetpack Compose, use Kotlin.
- **Servers**: with frameworks such as **Spring Boot** and JetBrains' own **Ktor**.
- **Kotlin Multiplatform**: sharing the same Kotlin code between Android, iOS, desktop and the web.
- **Tools and scripts**: Gradle build files are often written in Kotlin («build.gradle.kts»).

### How it runs
Most Kotlin code is compiled to **bytecode** for the **Java Virtual Machine (JVM)**, the same engine that runs Java. Kotlin can also compile to JavaScript, WebAssembly and native machine code (for example for iOS). This course targets **Kotlin 2.x** on the JVM. Kotlin 2.0 (2024) introduced the new **K2 compiler**, which is faster and smarter.

### A first look
~~~kotlin
fun main() {
    println("Welcome to the board!")
}
~~~

Kotlin is **statically typed**: every value has a type that the compiler checks before the program runs. But you often do not need to write the type, because Kotlin works it out (**type inference**):

~~~kotlin
fun main() {
    val opening = "Italian Game"   // Kotlin infers String
    val moves = 4                  // Kotlin infers Int
    println("$opening in $moves moves")
    // prints: Italian Game in 4 moves
}
~~~`,
        m: ['Thinking Kotlin is only for Android. It is also used for servers, desktop apps, scripts and multiplatform code.', 'Believing you must learn Java first. Kotlin is a fine first language, and Java knowledge can come later.', 'Learning from very old tutorials. Kotlin before 1.3 lacked stable coroutines, and many idioms have changed since.'],
        s: 'Kotlin is a concise, safe, statically typed language from JetBrains. It mostly runs on the JVM, is Google\'s preferred language for Android, powers servers with Spring Boot and Ktor, and can share code across platforms with Kotlin Multiplatform. This course uses Kotlin 2.x and its K2 compiler.',
        q: [
          { k: 'mc', q: 'Which of these is Kotlin designed to be?', o: ['Concise, safe and interoperable with Java', 'Untyped and interpreted line by line', 'Only usable inside web browsers', 'A replacement for SQL'], a: 0, e: 'Kotlin aims for less boilerplate, compile-time safety (especially around null) and full use of Java libraries.' },
          { k: 'mc', q: 'What does most Kotlin code run on?', o: ['The Java Virtual Machine (JVM)', 'The Python interpreter', 'Only inside web browsers', 'Only on iPhones'], a: 0, e: 'Kotlin is mostly compiled to JVM bytecode, though it can also target JavaScript, WebAssembly and native code.' },
          { k: 'mc', q: 'What is K2?', o: ['The new Kotlin compiler introduced with Kotlin 2.0', 'A chess engine', 'An Android phone model', 'A Kotlin web framework'], a: 0, e: 'Kotlin 2.0 made the K2 compiler the default; it is faster and understands code better.' },
          {
            k: 'out',
            code: R`fun main() {
    val piece = "Knight"
    val value = 3
    println("$piece is worth $value")
}`,
            o: ['Knight is worth 3', '$piece is worth $value', 'piece is worth value', 'Knight is worth value'],
            a: 0,
            e: 'In a string template, $piece and $value are replaced by the values of those variables.'
          },
          { k: 'fill', q: 'Print a line of text.', code: '___("Welcome!")', a: ['println', 'print'], e: '«println» prints and moves to a new line; «print» stays on the same line.' }
        ],
        p: { task: 'Name two places where Kotlin is used today, then change the program so it prints your favourite chess piece.', code: R`fun main() {
    println("Welcome to the board!")
}` }
      },
      {
        t: 'Installing Kotlin and the Playground',
        b: R`
You can start without installing anything.

### 1. The Kotlin Playground
The [Kotlin Playground](https://play.kotlinlang.org/) runs Kotlin in your web browser. Type code, press Run, and see the result. It is perfect for this course.

### 2. IntelliJ IDEA or Android Studio
**IntelliJ IDEA** (the free edition is enough) has Kotlin built in. Choose New Project, pick Kotlin, and it creates a project that builds with **Gradle**. **Android Studio**, which is based on IntelliJ, is the tool for Android apps.

### 3. The command line
The command-line compiler is called «kotlinc». It needs a **JDK** (Java Development Kit) installed, because the result runs on the JVM. You can install it with a package manager such as SDKMAN! («sdk install kotlin») or Homebrew on macOS («brew install kotlin»).

Save this as «hello.kt» (Kotlin source files end in «.kt»):

~~~kotlin
fun main() {
    println("Hello from the command line!")
}
~~~

Then compile it into a JAR file and run it:

~~~bash
kotlinc hello.kt -include-runtime -d hello.jar
java -jar hello.jar
~~~

«-include-runtime» packs the Kotlin standard library into the JAR so plain «java» can run it.

### Scripts
Kotlin can also run as a **script**. A file ending in «.main.kts» needs no «main» function; the lines run from top to bottom:

~~~kotlin
// greet.main.kts
val player = "Ada"
println("Good luck, $player!")
~~~

~~~bash
kotlinc -script greet.main.kts
~~~

Real projects use **Gradle** with build files written in Kotlin («build.gradle.kts»). You will meet it properly at Rook rank.`,
        m: ['Installing «kotlinc» without a JDK. The compiler and your programs need a Java runtime.', 'Saving the file as «hello.kotlin» or «hello.txt». Kotlin source files end in «.kt» (and scripts in «.kts»).', 'Forgetting «-include-runtime», then wondering why «java -jar» cannot find Kotlin classes.'],
        s: 'Start in the Kotlin Playground. For real work use IntelliJ IDEA (or Android Studio for Android), which builds projects with Gradle. On the command line, kotlinc compiles .kt files into a JAR that java -jar runs, and .main.kts files run as scripts.',
        q: [
          { k: 'mc', q: 'Which file extension do Kotlin source files use?', o: ['.kt', '.kot', '.kn', '.java'], a: 0, e: 'Kotlin source files end in .kt; Kotlin scripts end in .kts.' },
          { k: 'mc', q: 'Why does the command-line Kotlin compiler need a JDK?', o: ['Kotlin compiles to JVM bytecode, which needs a Java runtime', 'Kotlin is written in Python', 'The JDK contains the Kotlin Playground', 'It does not need one'], a: 0, e: 'The JVM target produces bytecode that runs on a Java runtime.' },
          { k: 'mc', q: 'Which tool runs Kotlin in a web browser with nothing to install?', o: ['The Kotlin Playground', 'Gradle', 'kotlinc', 'Android Studio'], a: 0, e: 'play.kotlinlang.org compiles and runs your code on a server and shows the result.' },
          {
            k: 'bug',
            code: R`// hello.kt
main() {
    println("Hello!")
}`,
            a: 2,
            e: 'A function declaration needs the keyword fun.',
            fix: 'fun main() {'
          },
          {
            k: 'out',
            code: R`fun main() {
    println("Setup")
    println("complete")
}`,
            o: ['Setup\ncomplete', 'Setup complete', 'Setupcomplete', 'complete\nSetup'],
            a: 0,
            e: 'Each println prints its text and then ends the line, so the words are on two lines.'
          }
        ],
        p: { task: 'Open the Kotlin Playground, run the program below, then change it to print two lines: your name and the name of your favourite chess player.', code: R`fun main() {
    println("Hello from the Playground!")
}` }
      },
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

### print and println
«print» writes text and stays on the same line; «println» writes text and then ends the line. «println()» with nothing inside just ends the line.

~~~kotlin
fun main() {
    print("e4 ")
    print("e5")
    println()               // ends the line
    println("Knight to f3")
}
// Output:
// e4 e5
// Knight to f3
~~~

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
          },
          {
            k: 'out',
            code: R`fun main() {
    print("Check")
    print("mate")
    println("!")
}`,
            o: ['Checkmate!', 'Check\nmate\n!', 'Check mate !', 'Checkmate\n!'],
            a: 0,
            e: 'print does not end the line, so all three pieces of text end up on one line.'
          },
          {
            k: 'bug',
            code: R`fun main() {
    val a = 3
    val b = 4
    println("Sum: $a + $b = ${"$"}a + b")
}`,
            a: 4,
            e: 'Without braces, $a inserts only a, and "+ b" is printed as text. Wrap the expression in braces to calculate it.',
            fix: '    println("Sum: $a + $b = ${a + b}")'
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
            a: 2,
            e: 'moves is declared with val (line 2), so the += on line 3 is rejected. Declaring it with var fixes it.',
            fix: '    var moves = 0'
          },
          { k: 'fill', q: 'Declare a variable that is allowed to hold null.', code: 'var nickname: String___ = null', a: ['?'], e: 'Adding ? to a type makes it nullable: String? can hold a String or null.' },
          { k: 'mc', q: 'Which type does Kotlin infer for «val games = 3_000_000_000»?', o: ['Long, because the number is too big for an Int', 'Int', 'Double', 'String'], a: 0, e: 'An Int holds up to about 2.1 billion, so a larger whole-number literal becomes a Long. The underscores are just for readability.' }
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
«1..8» includes 8; «1 until 8» stops before 8; «8 downTo 1» counts down; «step 2» skips.

~~~kotlin
println(5 in 1..8)                  // true
println(8 in 1 until 8)             // false
println((1..8).count())             // 8
println((8 downTo 1 step 3).toList())   // [8, 5, 2]

var score = 10
score += 5                          // 15
score *= 2                          // 30
println(score > 20 && score < 40)   // true
~~~
«&&» means and, «||» means or, «!» means not. Kotlin also has «++» and «--» to add or subtract 1.`,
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
          { k: 'mc', q: 'What does «==» do on two Strings in Kotlin?', o: ['Compares their content', 'Compares references', 'Always false', 'Compile error'], a: 0, e: '=== compares references.' },
          {
            k: 'bug',
            code: R`fun main() {
    val word = "bishop"
    println(word.length())
}`,
            a: 3,
            e: 'In Kotlin, length is a property, not a function, so it has no brackets.',
            fix: '    println(word.length)'
          },
          { k: 'fill', q: 'Make a range from 1 to 7 that does NOT include 8.', code: 'for (i in 1 ___ 8) println(i)', a: ['until', '..<'], e: '«1 until 8» (or the newer «1..<8») stops before 8.' }
        ],
        p: { task: 'Print "1h 35m" for 95 minutes using / and % in a string template.' }
      },
      {
        t: 'Printing and formatting output',
        b: R`
Good output is easy to read. Kotlin gives you several tools.

### String templates
«$name» inserts a variable; «${"${"}...}» inserts any expression, including calls and maths:

~~~kotlin
fun main() {
    val white = "Ada"
    val black = "Boris"
    val moves = listOf("e4", "e5", "Nf3")
    println("$white vs $black")                  // Ada vs Boris
    println("Moves played: ${"${"}moves.size}")       // Moves played: 3
    println("Last move: ${"${"}moves.last()}")        // Last move: Nf3
    println("Price: \$5")                        // Price: $5
}
~~~
To print a real dollar sign before a name, escape it as «\$».

### Escape sequences
Inside normal strings, «\n» starts a new line, «\t» is a tab, «\"» is a quote and «\\» is a backslash.

### Lining things up
«padStart» and «padEnd» add characters until a string reaches a length. That makes neat tables:

~~~kotlin
fun main() {
    println("Name".padEnd(8) + "Elo")
    println("Ada".padEnd(8) + "2810")
    println("Bo".padEnd(8) + "2765")
    println("7".padStart(3, '0'))                // 007
}
// Name    Elo
// Ada     2810
// Bo      2765
// 007
~~~

### format
For decimals, «"%.2f".format(x)» keeps 2 digits after the point, and «%d» formats whole numbers. On the JVM this uses Java's formatter, so some countries' settings print a comma instead of a dot.

~~~kotlin
val score = 6.5
println("Score: %.2f".format(score))           // Score: 6.50 (in an English locale)
println("%d wins, %d losses".format(7, 2))     // 7 wins, 2 losses
~~~

### Raw strings
Triple-quoted strings («"""..."""») keep line breaks and backslashes exactly as typed. «trimIndent()» removes the common indentation.`,
        m: ['Writing «"$moves.size"»: that inserts the whole list and then the text ".size". Use «${moves.size}».', 'Trying to print a dollar sign with «"$5"». Write «"\$5"» instead.', 'Building columns with spaces by hand instead of padEnd, so they break when a name is longer.'],
        s: 'String templates insert values ($x and ${expr}); escape sequences add new lines, tabs and quotes; padStart and padEnd line up columns; "%.2f".format(x) controls decimals; raw strings with trimIndent keep multi-line text tidy.',
        q: [
          {
            k: 'out',
            code: R`fun main() {
    val n = 5
    println("7".padStart(3, '0') + "|" + "ab".padEnd(4, '.') + "|$n")
}`,
            o: ['007|ab..|5', '700|..ab|5', '007|ab..|$n', '7|ab|5'],
            a: 0,
            e: 'padStart adds zeros on the left until the length is 3; padEnd adds dots on the right until the length is 4.'
          },
          {
            k: 'out',
            code: R`fun main() {
    val moves = listOf("d4", "d5")
    println("Moves: ${"${"}moves.size}, first ${"${"}moves[0]}")
}`,
            o: ['Moves: 2, first d4', 'Moves: [d4, d5].size, first d4', 'Moves: 2, first d5', 'Moves: 1, first d4'],
            a: 0,
            e: 'The braces evaluate moves.size (2) and moves[0] ("d4"), since list indexes start at 0.'
          },
          { k: 'mc', q: 'How do you print a literal dollar sign before a word, as in $5?', o: ['Escape it: "\\$5"', 'Double it: "$$5"', 'Use single quotes', 'It is impossible'], a: 0, e: 'A backslash stops Kotlin treating $ as the start of a template.' },
          { k: 'fill', q: 'Show the number with exactly two decimal places.', code: 'println("%.___f".format(3.14159))', a: ['2'], e: '%.2f means a floating-point number with 2 digits after the point: 3.14.' },
          {
            k: 'bug',
            code: R`fun main() {
    val moves = listOf("e4", "c5")
    println("Opening moves: $moves.size")
}`,
            a: 3,
            e: 'Without braces only «moves» is inserted, printing "[e4, c5].size". An expression needs braces.',
            fix: '    println("Opening moves: ${moves.size}")'
          }
        ],
        p: { task: 'Print a small table of three players and their ratings, with the names padded to 10 characters so the ratings line up.', code: R`fun main() {
    val names = listOf("Ada", "Boris", "Chen")
    val ratings = listOf(2810, 2765, 2742)
    // print each name padded with padEnd(10), then the rating
}` }
      },
      {
        t: 'Reading input with readln',
        b: R`
Programs often need to ask the user something. Kotlin's simplest tool is «readln()», which reads one line of text from the keyboard (standard input).

~~~kotlin
fun main() {
    print("Your name: ")
    val name = readln()
    println("Welcome to the club, $name!")
}
~~~

«readln()» always returns a **String**. If you need a number, convert it. Users make typos, so prefer the **OrNull** versions that give «null» instead of crashing:

~~~kotlin
fun main() {
    print("Your rating: ")
    val rating = readln().toIntOrNull()
    if (rating == null) {
        println("That is not a number.")
    } else {
        println("Next target: ${"${"}rating + 100}")
    }
}
~~~

### Several values on one line
Split the line into pieces, then convert each piece:

~~~kotlin
fun main() {
    // the user types: 3 5 9
    val numbers = readln().split(" ").map { it.toInt() }
    println(numbers.sum())        // 17
}
~~~

### When input runs out
At the end of the input (for example when reading from a file), «readln()» throws an exception. «readlnOrNull()» returns «null» instead, which makes it handy in loops. Note: the Kotlin Playground cannot read keyboard input, so try these in IntelliJ IDEA or on the command line.`,
        m: ['Doing maths on the text from readln() without converting it: "5" + 1 is "51", not 6.', 'Using toInt() on user input and crashing on a typo. Use toIntOrNull() and handle null.', 'Splitting on one space when the user typed two spaces, which creates empty pieces. «split(" ").filter { it.isNotBlank() }» or «trim()» help.'],
        s: 'readln() reads one line as a String; convert it with toInt() or, more safely, toIntOrNull(); split(" ") breaks a line into pieces; readlnOrNull() returns null when input ends.',
        q: [
          { k: 'mc', q: 'What type does readln() return?', o: ['String', 'Int', 'Any', 'Char'], a: 0, e: 'Input is always text; you convert it yourself.' },
          { k: 'mc', q: 'Why use toIntOrNull() on user input?', o: ['It returns null for bad input instead of throwing an exception', 'It is faster than toInt()', 'It rounds decimals', 'It reads the input for you'], a: 0, e: 'toInt() throws NumberFormatException on text like "12a"; toIntOrNull() returns null.' },
          {
            k: 'out',
            code: R`fun main() {
    val line = "e2 e4"
    val parts = line.split(" ")
    println(parts[1] + " from " + parts[0])
}`,
            o: ['e4 from e2', 'e2 from e4', 'e2 e4 from e2', ' from e2'],
            a: 0,
            e: 'split(" ") gives ["e2", "e4"]; index 1 is "e4" and index 0 is "e2".'
          },
          { k: 'fill', q: 'Convert the line to a whole number, or null if it is not one.', code: 'val n = readln().___()', a: ['toIntOrNull'], e: 'toIntOrNull() returns Int? — a number or null.' },
          {
            k: 'bug',
            code: R`fun main() {
    print("Games played: ")
    val games = readln()
    println("Next game is number ${"${"}games + 1}")
}`,
            a: 3,
            e: 'games is a String, so games + 1 joins text: "41" for input 4. Convert it to an Int first.',
            fix: '    val games = readln().toInt()'
          }
        ],
        p: { task: 'Ask for two ratings on one line, separated by a space, and print which player is stronger. Print "Bad input" if either is not a number.' }
      },
      {
        t: 'Comments and reading error messages',
        b: R`
### Comments
Comments are notes for humans; the compiler ignores them.

~~~kotlin
// A line comment runs to the end of the line.

/* A block comment
   can span several lines.
   /* In Kotlin, block comments can even be nested. */ */

/**
 * A KDoc comment documents the next declaration.
 * @param rating the player's Elo rating
 */
fun isMaster(rating: Int): Boolean = rating >= 2200

fun main() {
    println(isMaster(2250))   // true
}
~~~
Good comments explain **why**, not what. «// add 1» above «x += 1» adds nothing.

### Two kinds of errors
- **Compile errors** stop the program from being built. IntelliJ underlines them in red before you even run.
- **Runtime errors** (exceptions) happen while the program runs.

### Reading a compile error
~~~kotlin
fun main() {
    val moves = 10
    printn(moves)
}
~~~
The compiler reports the **file, line and column**, and a message that looks something like:
~~~text
hello.kt:3:5: error: unresolved reference 'printn'.
~~~
"Unresolved reference" means Kotlin does not know that name, usually because of a typo. Line 3, column 5 points straight at it. Fix the **first** error first; later ones are often caused by it.

### Reading a runtime error
~~~kotlin
fun main() {
    val rating = "abc".toInt()
    println(rating)
}
~~~
~~~text
Exception in thread "main" java.lang.NumberFormatException: For input string: "abc"
    at ...
    at HelloKt.main(hello.kt:2)
~~~
The first line names the exception and why it happened. The **stack trace** lines below show where: look for your own file and line number.`,
        m: ['Reading only the last error. The first error is usually the real cause.', 'Commenting obvious code instead of explaining the reasons behind it.', 'Ignoring the line number. The message tells you exactly where to look.'],
        s: 'Use «//» and «/* */» comments (nested block comments are allowed) and «/** */» KDoc for documentation. Compile errors show file:line:column and a message such as "unresolved reference"; runtime exceptions show their type, a reason, and a stack trace pointing to your line.',
        q: [
          {
            k: 'out',
            code: R`fun main() {
    // println("one")
    println("two") // println("three")
    /* println("four") */
}`,
            o: ['two', 'one\ntwo', 'two\nthree', 'one\ntwo\nthree\nfour'],
            a: 0,
            e: 'Everything after // on a line and everything inside /* */ is ignored, so only "two" is printed.'
          },
          { k: 'mc', q: 'What does "unresolved reference" usually mean?', o: ['Kotlin does not recognise a name, often because of a typo or a missing import', 'The program ran out of memory', 'A number was divided by zero', 'A file was not found'], a: 0, e: 'For example writing printn instead of println.' },
          { k: 'mc', q: 'Which comment style is used for documentation (KDoc)?', o: ['/** ... */', '// ...', '# ...', '<!-- ... -->'], a: 0, e: 'KDoc comments start with /** and are read by tools such as Dokka.' },
          {
            k: 'bug',
            code: R`fun main() {
    val piece = "rook"
    println(pice.uppercase())
}`,
            a: 3,
            e: 'pice is a typo; the compiler reports an unresolved reference on line 3.',
            fix: '    println(piece.uppercase())'
          },
          { k: 'mc', q: 'An error message says «hello.kt:7:12». What do 7 and 12 mean?', o: ['Line 7, column 12', '7 errors, 12 warnings', 'Version 7.12', 'Byte 7 to byte 12'], a: 0, e: 'The compiler points to the line and the column where it found the problem.' }
        ],
        p: { task: 'Make three deliberate mistakes in a small program (a typo in a name, a missing quote, and "abc".toInt()). Read each error message and write down what it told you.' }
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
      },
      { k: 'mc', q: 'In 2019 Google announced that Android development is…', o: ['Kotlin-first', 'Java-only', 'Swift-first', 'moving to JavaScript'], a: 0, e: 'Google recommends Kotlin for new Android code.' },
      { k: 'mc', q: 'Which command compiles hello.kt into a runnable JAR?', o: ['kotlinc hello.kt -include-runtime -d hello.jar', 'kotlin build hello.kt', 'javac hello.kt', 'gradle hello.kt'], a: 0, e: 'kotlinc is the Kotlin compiler; -d chooses the output and -include-runtime adds the standard library.' },
      {
        k: 'out',
        code: R`fun main() {
    val a = 17
    val b = 5
    println("${"${"}a / b} r ${"${"}a % b}")
}`,
        o: ['3 r 2', '3.4 r 2', '3 r 3', '17 / 5 r 17 % 5'],
        a: 0,
        e: 'Dividing two Ints gives a whole number (3); % gives the remainder (2).'
      },
      {
        k: 'out',
        code: R`fun main() {
    var rating = 1500
    rating += 30
    rating -= 10
    println(rating)
}`,
        o: ['1520', '1530', '1500', '1540'],
        a: 0,
        e: '1500 + 30 = 1530, then 1530 - 10 = 1520.'
      },
      { k: 'fill', q: 'Give a fallback value when name is null.', code: 'println(name ___ "Anonymous")', a: ['?:'], e: 'The Elvis operator ?: uses the right side when the left side is null.' },
      {
        k: 'bug',
        code: R`fun main() {
    val title: String = null
    println(title ?: "none")
}`,
        a: 2,
        e: 'A plain String cannot hold null. The type must be nullable: String?.',
        fix: '    val title: String? = null'
      },
      { k: 'mc', q: 'What is the difference between print and println?', o: ['println ends the line after printing; print does not', 'print is faster', 'println only prints numbers', 'There is no difference'], a: 0, e: 'Use print to keep writing on the same line.' },
      {
        k: 'out',
        code: R`fun main() {
    val w = "Pawn"
    println(w.padEnd(6, '*') + w.length)
}`,
        o: ['Pawn**4', '**Pawn4', 'Pawn4', 'Pawn**6'],
        a: 0,
        e: 'padEnd(6, \'*\') adds two stars to reach length 6; w.length is still 4.'
      },
      {
        k: 'fill',
        q: 'Read one line of text from the keyboard.',
        code: 'val move = ___()',
        a: ['readln', 'readLine'],
        e: 'readln() reads one line as a String (readLine() is the older form that returns String?).'
      },
      {
        k: 'bug',
        code: R`fun main() {
    val parts = "4 6".split(" ")
    val total = parts[0] + parts[1]
    println(total)
}`,
        a: 3,
        e: 'The parts are Strings, so + joins them into "46". Convert them to numbers before adding.',
        fix: '    val total = parts[0].toInt() + parts[1].toInt()'
      },
      { k: 'mc', q: 'A program stops with «java.lang.NumberFormatException: For input string: "x1"». What kind of error is that?', o: ['A runtime exception from converting bad text to a number', 'A compile error', 'A warning that can be ignored', 'A Gradle error'], a: 0, e: 'It happened while running, when toInt() met text that is not a number.' },
      { k: 'mc', q: 'Which of these is a nested comment that Kotlin accepts?', o: ['/* outer /* inner */ still outer */', '// outer // inner', '# outer # inner', '<!-- outer -->'], a: 0, e: 'Kotlin allows block comments inside block comments, unlike Java.' }
    ]
  });
})();
