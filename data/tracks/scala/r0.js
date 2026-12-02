/* Scala — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('scala', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Meet Scala',
        b: R`
**Scala** is a programming language created by **Martin Odersky** and his team at **EPFL** in Switzerland. The first public version appeared in 2004. The name comes from "scalable language": the idea is that the same language works for a tiny script and for a huge system.

Scala mixes two styles of programming:
- **Object-oriented**: you build programs from objects that hold data and behaviour, as in Java.
- **Functional**: you build programs from small functions and values that never change, which makes code easier to reason about.

### How it runs
Most Scala code is compiled to **bytecode** for the **Java Virtual Machine (JVM)**, the same engine that runs Java. That means Scala can use any Java library. Scala can also compile to JavaScript (**Scala.js**) and to native machine code (**Scala Native**).

### Where is Scala used today?
- **Data engineering**: Apache **Spark**, the famous big-data engine, is written in Scala.
- **Back-end services**: banks, streaming companies and online shops run Scala servers.
- **Streaming and messaging**: Apache Kafka was originally written largely in Scala.
- **Compilers and tools**: Scala's strong type system makes it popular for building languages and checkers.

### Scala 2 and Scala 3
**Scala 3** came out in 2021 with a cleaner syntax. This course targets **Scala 3** (the **3.3 LTS** line and later). You will still meet lots of **Scala 2** code at work, so we point out the older forms as we go.

~~~scala
@main def hello(): Unit =
  println("Welcome to the board!")
~~~

Scala 3 can use **indentation** instead of curly braces, a bit like Python. The same program in Scala 2 style looks like this, and Scala 3 still accepts it:

~~~scala
object Hello {
  def main(args: Array[String]): Unit = {
    println("Welcome to the board!")
  }
}
~~~`,
        m: ['Thinking Scala is just "Java with fewer semicolons". It has its own functional style and a much richer type system.', 'Learning only from old Scala 2 tutorials and getting confused by Scala 3 syntax such as «@main» and indentation.', 'Believing Scala only runs on the JVM. Scala.js and Scala Native target JavaScript and native code too.'],
        s: 'Scala, created by Martin Odersky at EPFL in 2004, blends object-oriented and functional programming. It mostly runs on the JVM and can use any Java library. Apache Spark is written in it. This course targets Scala 3 (3.3 LTS and later) with its indentation-based syntax, and notes the Scala 2 forms you will still meet.',
        q: [
          { k: 'mc', q: 'Which two programming styles does Scala combine?', o: ['Object-oriented and functional', 'Assembly and SQL', 'Logic and spreadsheet', 'Only procedural'], a: 0, e: 'Scala was designed to blend objects (as in Java) with functional programming.' },
          { k: 'mc', q: 'Which famous big-data engine is written in Scala?', o: ['Apache Spark', 'MySQL', 'Linux', 'Photoshop'], a: 0, e: 'Apache Spark is written in Scala, and its Scala API is first-class.' },
          { k: 'mc', q: 'What does most Scala code run on?', o: ['The Java Virtual Machine (JVM)', 'The Python interpreter', 'Only in web browsers', 'Only on Windows'], a: 0, e: 'Scala compiles to JVM bytecode, though Scala.js and Scala Native exist too.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  println("Scala")
  println(3)`,
            o: ['Scala\n3', 'Scala 3', 'Scala3', '3\nScala'],
            a: 0,
            e: 'Each println prints its value and ends the line, so there are two lines.'
          },
          { k: 'fill', q: 'Mark this method as the program\'s starting point (Scala 3).', code: R`___ def hello(): Unit =
  println("Hi")`, a: ['@main'], e: 'The @main annotation turns a top-level method into a program entry point.' },
          {
            k: 'bug',
            code: R`@main hello(): Unit =
  println("Hello!")`,
            a: 1,
            e: 'A method definition needs the def keyword after the @main annotation.',
            fix: '@main def hello(): Unit ='
          }
        ],
        p: { task: 'Change the program so it prints two lines: "Scala runs on the JVM" and the name of one place Scala is used.', code: R`@main def hello(): Unit =
  println("Welcome to the board!")` }
      },
      {
        t: 'Scala CLI, the REPL and Scastie',
        b: R`
You can start without installing anything.

### 1. Scastie
[Scastie](https://scastie.scala-lang.org/) runs Scala in your web browser. Paste code, press Run, and see the output. It is ideal for this course.

### 2. Scala CLI
On your own computer, install Scala with **Coursier** (the Scala installer, command «cs setup») or a package manager such as Homebrew or SDKMAN!. You also need a **JDK** (Java Development Kit), because Scala runs on the JVM.

Since Scala 3.5, the «scala» command *is* **Scala CLI**, a friendly tool that compiles and runs single files or small projects. Save this as «hello.scala»:

~~~scala
@main def hello(): Unit =
  println("Hello from Scala CLI!")
~~~

~~~bash
scala run hello.scala
# or, with the separate scala-cli command:
scala-cli run hello.scala
~~~

Scala CLI understands **directives**: special comments at the top of a file that pick the Scala version or add libraries.

~~~scala
//> using scala 3.3

@main def hello(): Unit =
  println("Pinned to the 3.3 LTS line")
~~~

### 3. The REPL
**REPL** means Read-Eval-Print Loop: you type one line, Scala runs it and shows the result with its type.

~~~bash
scala repl
~~~

~~~text
scala> 2 + 3
val res0: Int = 5
scala> "chess".length
val res1: Int = 5
~~~

The REPL names each result («res0», «res1», ...) so you can reuse it. Type «:quit» to leave.

### 4. An IDE
For bigger work, use **IntelliJ IDEA** with the Scala plugin, or **VS Code** with the **Metals** extension (the Scala language server).`,
        m: ['Installing Scala without a JDK. Scala needs a Java runtime to run.', 'Saving files as «hello.sc» and expecting «@main» to behave like a normal source file. «.scala» is the usual source extension; «.sc» files are scripts that run top to bottom.', 'Typing «:q» in the middle of a multi-line expression in the REPL and losing your work. Finish or cancel the expression first.'],
        s: 'Try Scala in the browser with Scastie. Locally, install a JDK and Scala (for example with Coursier), then use Scala CLI: scala run hello.scala. «//> using» directives pick the Scala version and libraries. The REPL (scala repl) evaluates one line at a time and shows each result with its type. IntelliJ IDEA or VS Code with Metals suit bigger projects.',
        q: [
          { k: 'mc', q: 'What does REPL stand for?', o: ['Read-Eval-Print Loop', 'Run Every Program Later', 'Remote Execution Program Library', 'Recursive Evaluation Parser Language'], a: 0, e: 'The REPL reads a line, evaluates it, prints the result and loops.' },
          { k: 'mc', q: 'Which tool runs Scala in a web browser with nothing to install?', o: ['Scastie', 'Coursier', 'sbt', 'Metals'], a: 0, e: 'Scastie is the official online Scala playground.' },
          { k: 'mc', q: 'What is a line like «//> using scala 3.3» at the top of a file?', o: ['A Scala CLI directive choosing the Scala version', 'An ordinary comment that does nothing anywhere', 'A syntax error', 'An import of the scala package'], a: 0, e: 'Scala CLI reads «//> using» directives to configure the build.' },
          { k: 'fill', q: 'Run a Scala file with Scala CLI.', code: 'scala ___ hello.scala', a: ['run'], e: 'scala run (or scala-cli run) compiles and runs the file.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  println(2 + 3)
  println("2 + 3")`,
            o: ['5\n2 + 3', '5\n5', '2 + 3\n5', '5 2 + 3'],
            a: 0,
            e: 'The first line computes 2 + 3; the second prints the text inside the quotes exactly.'
          },
          {
            k: 'bug',
            code: R`@main def hello(): Unit =
  println("Hello, Scastie!)`,
            a: 2,
            e: 'The string is never closed. A string literal needs a closing double quote.',
            fix: '  println("Hello, Scastie!")'
          }
        ],
        p: { task: 'Open Scastie (or the REPL) and evaluate 7 * 6, then "Checkmate".length. Write down the type the REPL shows for each.', code: R`@main def run(): Unit =
  println(7 * 6)
  println("Checkmate".length)` }
      },
      {
        t: 'Your first program: @main, println and input',
        b: R`
Every Scala program needs a starting point. In Scala 3 you mark a top-level method with **«@main»**:

~~~scala
@main def greet(): Unit =
  println("Hello, World!")
  print("Same ")
  print("line")
  println()
~~~

- «def» defines a method. «greet» is its name.
- «: Unit» says it returns nothing useful (like «void» in Java).
- «=» then an indented block is the body.
- «println» prints and ends the line; «print» keeps writing on the same line; «println()» just ends the line.

### Arguments from the command line
A «@main» method can take parameters. Scala CLI passes words after «--» into them:

~~~scala
@main def welcome(name: String, games: Int): Unit =
  println(s"Welcome $name, you have played $games games")
~~~

~~~bash
scala run welcome.scala -- Ada 12
~~~

### Reading keyboard input
«scala.io.StdIn.readLine» reads one line of text:

~~~scala
import scala.io.StdIn.readLine

@main def ask(): Unit =
  val name = readLine("Your name? ")
  println("Good luck, " + name)
~~~

«readLine» always gives a «String». To get a number, convert it: «readLine().toInt».

### Scala 2 equivalent
In Scala 2 you write an «object» with a «main» method, or «object Hello extends App». Scala 3 still accepts both, but «@main» is the modern choice.`,
        m: ['Forgetting to import «scala.io.StdIn.readLine» (or calling «StdIn.readLine» without the import).', 'Using «print» and wondering why the next output appears on the same line.', 'Treating input as a number. «readLine» returns a String; call «.toInt» to convert.'],
        s: 'A Scala 3 program starts at a method marked @main. println prints a line, print does not end the line. @main methods can take command-line arguments, and scala.io.StdIn.readLine reads text from the keyboard. Scala 2 used object Main with def main(args: Array[String]) or extends App.',
        q: [
          { k: 'mc', q: 'What does «: Unit» after a method mean?', o: ['The method returns no useful value', 'The method returns a number', 'The method can only be called once', 'The method is private'], a: 0, e: 'Unit is Scala\'s "nothing useful" type, like void in Java.' },
          { k: 'mc', q: 'What type does «readLine()» return?', o: ['String', 'Int', 'Any', 'Option[Int]'], a: 0, e: 'It reads text; convert with .toInt or .toDouble if you need a number.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  print("e")
  print("4")
  println("!")
  println("Nf3")`,
            o: ['e4!\nNf3', 'e\n4\n!\nNf3', 'e4!Nf3', 'e4\n!\nNf3'],
            a: 0,
            e: 'print does not end the line, so e, 4 and ! join up; println then ends that line before Nf3.'
          },
          { k: 'fill', q: 'Import the function that reads a line from the keyboard.', code: 'import scala.io.StdIn.___', a: ['readLine'], e: 'scala.io.StdIn.readLine reads a line of text.' },
          {
            k: 'bug',
            code: R`import scala.io.StdIn.readLine

@main def double(): Unit =
  val n = readLine("Number? ")
  println(n * 2)`,
            a: 4,
            e: 'n is a String, so n * 2 repeats the text ("55" for 5). Convert it to Int first.',
            fix: '  val n = readLine("Number? ").toInt'
          },
          { k: 'mc', q: 'Which is the Scala 2 style of entry point that Scala 3 still accepts?', o: ['object Main { def main(args: Array[String]): Unit = ... }', 'function main() { ... }', 'int main(void) { ... }', 'if __name__ == "__main__":'], a: 0, e: 'An object with a main(args: Array[String]) method is the classic JVM entry point.' }
        ],
        p: { task: 'Write a program that asks for the player\'s name and favourite opening, then prints one sentence using both.', code: R`import scala.io.StdIn.readLine

@main def ask(): Unit =
  val name = readLine("Name? ")
  // ask for the opening and print a sentence
` }
      },
      {
        t: 'val and var',
        b: R`
A **variable** is a name for a value. Scala has two kinds:

- «val» — a **fixed** name. Once set, it cannot point to another value. Like a piece that has been captured: it stays off the board.
- «var» — a **changeable** name. You can assign a new value later.

~~~scala
@main def run(): Unit =
  val board = 64
  var moves = 0
  moves = moves + 1
  moves += 1
  println(s"$board squares, $moves moves")   // 64 squares, 2 moves
~~~

Trying to change a «val» is a compile error:

~~~scala
val king = "e1"
king = "g1"   // error: Reassignment to val king
~~~

### Prefer val
Scala programmers use «val» almost everywhere. Values that never change make code easier to follow, safer with threads, and simpler to test. Reach for «var» only when something really must change, such as a counter in a loop.

### Types are inferred
Scala works out the type for you (**type inference**), but you can write it after a colon:

~~~scala
val name: String = "Magnus"
val rating: Int = 2830
var score = 0.5        // inferred as Double
~~~

Names usually use **camelCase**: «bestMove», «whiteRating».

### Blocks have values
A block in Scala is an expression: its value is the last line.

~~~scala
val total =
  val a = 3
  val b = 4
  a + b
println(total)   // 7
~~~`,
        m: ['Reaching for «var» by habit. Use «val» unless the value really changes.', 'Trying to assign a value of a different type to a var: «var n = 1; n = "two"» does not compile.', 'Thinking «val» makes the object itself frozen. It only fixes the name; a val can still point to a mutable object such as an ArrayBuffer.'],
        s: 'val gives a name that can never be reassigned; var can be reassigned. Prefer val. Types are inferred, but you may write them after a colon (val n: Int = 5). A block is an expression whose value is its last line.',
        q: [
          { k: 'mc', q: 'Which keyword creates a name that cannot be reassigned?', o: ['val', 'var', 'def', 'let'], a: 0, e: 'val is fixed; var can change.' },
          { k: 'mc', q: 'Why do Scala programmers prefer val?', o: ['Values that never change make code easier to reason about', 'val is the only way to store numbers', 'var is slower to type', 'var does not exist in Scala 3'], a: 0, e: 'Immutability avoids whole classes of bugs.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  var points = 10
  points += 5
  points = points * 2
  println(points)`,
            o: ['30', '25', '15', '20'],
            a: 0,
            e: '10 + 5 = 15, then 15 * 2 = 30.'
          },
          { k: 'fill', q: 'Declare a value that cannot be reassigned.', code: '___ squares = 64', a: ['val'], e: 'val makes a fixed name.' },
          {
            k: 'bug',
            code: R`@main def run(): Unit =
  val count = 0
  count = count + 1
  println(count)`,
            a: 2,
            e: 'count is reassigned on line 3, so it must be a var.',
            fix: '  var count = 0'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val x =
    val a = 2
    val b = 5
    a * b
  println(x)`,
            o: ['10', '5', '2', '()'],
            a: 0,
            e: 'The block\'s value is its last expression, a * b = 10.'
          }
        ],
        p: { task: 'Create a val for a player\'s name and a var for their score. Add 1 point for a win and 0.5 for a draw, then print the final score.', code: R`@main def run(): Unit =
  val player = "Ada"
  var score = 0.0
  // a win, then a draw
` }
      },
      {
        t: 'Basic types and arithmetic',
        b: R`
Every value has a **type**. The everyday ones:

- «Int» — whole numbers like «42» (32 bits). «Long» for bigger ones, written «42L».
- «Double» — decimal numbers like «3.5». «Float» is smaller, written «3.5f».
- «Boolean» — «true» or «false».
- «Char» — one character in single quotes: «'K'».
- «String» — text in double quotes: «"Knight"».
- «Unit» — "no useful value", written «()».
- «BigInt» and «BigDecimal» — numbers of any size.

### Arithmetic
~~~scala
@main def run(): Unit =
  println(7 + 2)     // 9
  println(7 / 2)     // 3   (Int division drops the fraction)
  println(7 % 2)     // 1   (remainder)
  println(7.0 / 2)   // 3.5
  println(-7 / 2)    // -3  (truncates toward zero)
  println(-7 % 2)    // -1  (sign follows the left number)
~~~

If either side is a «Double», the result is a «Double». A whole-number Double still prints with «.0»: «println(4.0)» shows «4.0».

### Comparisons and logic
«==», «!=», «<», «<=», «>», «>=» give a Boolean. Combine with «&&» (and), «||» (or) and «!» (not).

~~~scala
val rating = 1650
println(rating >= 1600 && rating < 1800)   // true
println(!(rating > 2000))                  // true
println("e4" == "e" + "4")                // true: == compares contents
~~~

### Converting
~~~scala
println(3.9.toInt)       // 3
println("42".toInt + 1)  // 43
println(5.toDouble)      // 5.0
println('a'.toInt)       // 97
~~~

### Overflow
An «Int» wraps around silently when it gets too big: «Int.MaxValue + 1» is «-2147483648». Use «Long» or «BigInt» for huge numbers, such as counting chess positions.

### Handy maths
«math.max(3, 8)» is «8», «math.abs(-4)» is «4», «math.pow(2, 3)» is «8.0» (a Double) and «math.sqrt(16)» is «4.0».`,
        m: ['Expecting «7 / 2» to be 3.5. Two Ints give an Int; write «7.0 / 2» or «7 / 2.0».', 'Using single quotes for text. «\'Knight\'» is an error; single quotes are for one Char.', 'Ignoring overflow. Int.MaxValue + 1 wraps to a negative number without any error.', 'Calling «"abc".toInt», which throws a NumberFormatException at run time.'],
        s: 'Scala\'s basic types are Int, Long, Double, Float, Boolean, Char, String and Unit, plus BigInt for huge numbers. Int division drops the fraction (toward zero) and % keeps the sign of the left number. Mixing in a Double gives a Double. == compares values, and .toInt, .toDouble and friends convert between types.',
        q: [
          { k: 'mc', q: 'What is the type of «3.5»?', o: ['Double', 'Int', 'Float', 'Decimal'], a: 0, e: 'Decimal literals are Double by default; add f for Float.' },
          { k: 'mc', q: 'What is «Int.MaxValue + 1»?', o: ['-2147483648 (it wraps around)', 'An overflow exception', '2147483648', 'Infinity'], a: 0, e: 'Int arithmetic wraps silently on the JVM.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  println(17 / 5)
  println(17 % 5)
  println(17 / 5.0)`,
            o: ['3\n2\n3.4', '3.4\n2\n3.4', '3\n2\n3', '3\n3\n3.4'],
            a: 0,
            e: '17 / 5 is Int division (3), 17 % 5 is 2, and 17 / 5.0 uses a Double so gives 3.4.'
          },
          { k: 'fill', q: 'Write the literal for the Char K.', code: "val piece: Char = ___", a: ["'K'"], e: 'Char literals use single quotes.' },
          {
            k: 'bug',
            code: R`@main def run(): Unit =
  val wins = 7
  val games = 10
  val ratio: Double = wins / games
  println(ratio)`,
            a: 4,
            e: 'wins / games is Int division and gives 0, so ratio prints 0.0. Make one side a Double.',
            fix: '  val ratio: Double = wins.toDouble / games'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  println(-9 / 2)
  println(-9 % 2)`,
            o: ['-4\n-1', '-5\n1', '-4\n1', '-5\n-1'],
            a: 0,
            e: 'Int division truncates toward zero (-4.5 becomes -4), and % keeps the sign of the left number.'
          }
        ],
        p: { task: 'A player scored 6 points in 9 games. Print the average as a Double, and the number of whole points with Int division.', code: R`@main def run(): Unit =
  val points = 6
  val games = 9
  // print the Double average and the Int quotient
` }
      },
      {
        t: 'Working with strings',
        b: R`
A **String** is a piece of text. Scala strings are Java strings, plus many extra methods.

~~~scala
@main def run(): Unit =
  val piece = "Knight"
  println(piece.length)        // 6
  println(piece.toUpperCase)   // KNIGHT
  println(piece.take(3))       // Kni
  println(piece.drop(3))       // ght
  println(piece.reverse)       // thginK
  println(piece(0))            // K  (a Char)
  println(piece.contains("ni")) // true
~~~

Notice: methods with no arguments, like «length» and «toUpperCase», are usually called without brackets.

### Joining and repeating
~~~scala
val a = "Queen"
val b = "side"
println(a + b)          // Queenside
println("-" * 5)        // -----
println(a + " " + 9)    // Queen 9
~~~

«+» with a String on the left turns the other value into text.

### Splitting and trimming
~~~scala
val line = "  e4 e5 Nf3  "
val moves = line.trim.split(" ")
println(moves.length)     // 3
println(moves(2))         // Nf3
~~~

«split» returns an «Array[String]». Index it with round brackets: «moves(2)».

### Multi-line strings
Triple quotes keep line breaks. «stripMargin» removes everything up to a «|»:

~~~scala
val board = """|a b c
               |1 2 3""".stripMargin
println(board)
~~~

### Comparing
«==» compares the text itself, so «"rook" == "ro" + "ok"» is «true». (In Java you would need «.equals».) «equalsIgnoreCase» ignores upper and lower case.`,
        m: ['Using square brackets to index: «s[0]». Scala uses round brackets: «s(0)».', 'Forgetting that strings never change. «name.toUpperCase» returns a new string; it does not modify «name».', 'Expecting «"5" + 3» to be 8. With a String on the left, + joins text: "53".'],
        s: 'Strings are immutable text with many methods: length, toUpperCase, take, drop, reverse, contains, trim and split. Index with s(i), join with +, repeat with *, and use triple quotes with stripMargin for multi-line text. == compares contents.',
        q: [
          { k: 'mc', q: 'How do you get the first character of «s»?', o: ['s(0)', 's[0]', 's.first()', 's{0}'], a: 0, e: 'Scala uses round brackets for indexing.' },
          { k: 'mc', q: 'What does «"rook" == "ro" + "ok"» give?', o: ['true', 'false', 'A compile error', 'It depends on the JVM'], a: 0, e: 'In Scala, == on strings compares their contents.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val s = "Bishop"
  println(s.take(2) + s.length)`,
            o: ['Bi6', 'Bis6', 'Bi8', 'Bishop2'],
            a: 0,
            e: 'take(2) is "Bi" and length is 6; + with a String on the left joins them.'
          },
          { k: 'fill', q: 'Make the text all capitals.', code: 'println("pawn".___)', a: ['toUpperCase', 'toUpperCase()'], e: 'toUpperCase returns a new upper-case String.' },
          {
            k: 'bug',
            code: R`@main def run(): Unit =
  val moves = "e4 e5 Nf3".split(" ")
  println(moves[1])`,
            a: 3,
            e: 'Indexing uses round brackets in Scala, not square ones.',
            fix: '  println(moves(1))'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val name = "castle"
  name.toUpperCase
  println(name + "=" * 2)`,
            o: ['castle==', 'CASTLE==', 'castle=2', 'castle='],
            a: 0,
            e: 'toUpperCase returns a new string that is thrown away; name is unchanged. "=" * 2 is "==".'
          }
        ],
        p: { task: 'Split the moves "e4 c5 Nf3 d6" into an array, then print how many moves there are and the last move in upper case.', code: R`@main def run(): Unit =
  val line = "e4 c5 Nf3 d6"
  // split, count, print the last one in upper case
` }
      },
      {
        t: 'String interpolation: s, f and raw',
        b: R`
**String interpolation** puts values straight into text. Write a letter before the opening quote.

### The s interpolator
«$name» inserts a variable. «${"${"}...}» inserts any expression.

~~~scala
@main def run(): Unit =
  val player = "Ada"
  val wins = 5
  val losses = 2
  println(s"$player has $wins wins")                // Ada has 5 wins
  println(s"Total games: ${"${"}wins + losses}")          // Total games: 7
  println(s"Upper: ${"${"}player.toUpperCase}")           // Upper: ADA
~~~

Without the «s», the text is printed as written: «"$player"» prints «$player».

### The f interpolator
«f» formats numbers, like «printf». Put a format after the value:

~~~scala
val pi = 3.14159
val score = 7.5
val rank = 3
println(f"$pi%.2f")          // 3.14
println(f"Score: $score%.1f") // Score: 7.5
println(f"[$rank%3d]")        // [  3]
~~~

- «%.2f» — a Double with 2 decimal places.
- «%3d» — an integer padded to width 3.
- «%s» — any value as text; «%-6s» pads on the right.

The compiler checks «f» strings: «f"$name%d"» with a String is a compile error.

### The raw interpolator
«raw» does not treat backslashes as escapes:

~~~scala
println("a\tb")     // a, a tab, then b
println(raw"a\tb")  // a\tb exactly
~~~

### A dollar sign
Inside an interpolated string, write «$$» for a single «$».`,
        m: ['Forgetting the «s» prefix and printing «$name» literally.', 'Writing «$a + b» and expecting a sum. Only «a» is inserted; use «${a + b}».', 'Using «%d» with a Double in an f string, which is a compile error. Use «%.1f» or similar.'],
        s: 'Interpolators insert values into strings. s"..." replaces $name and ${expr}. f"..." also formats: $x%.2f gives two decimals, $n%3d pads to width 3. raw"..." leaves backslashes alone. Write $$ for a literal dollar sign.',
        q: [
          { k: 'mc', q: 'What does «s"$a + $b"» print when a = 2 and b = 3?', o: ['2 + 3', '5', '$a + $b', 'a + b'], a: 0, e: 'Each $name is replaced by its value, but the + is just text. Use ${a + b} for the sum.' },
          { k: 'mc', q: 'Which interpolator keeps backslashes as plain characters?', o: ['raw', 's', 'f', 'b'], a: 0, e: 'raw does not process escapes like \\n or \\t.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val avg = 2.0 / 3
  println(f"$avg%.2f")`,
            o: ['0.67', '0.66', '0.666', '0.6666666666666666'],
            a: 0,
            e: '2.0 / 3 is 0.666...; %.2f rounds to two decimal places, giving 0.67.'
          },
          { k: 'fill', q: 'Insert the sum of a and b into the string.', code: 'println(s"Sum: $___")', a: ['{a + b}', '{a+b}', '{b + a}', '{b+a}'], e: 'Use ${...} to insert any expression.' },
          {
            k: 'bug',
            code: R`@main def run(): Unit =
  val name = "Ada"
  println("Hello, $name")`,
            a: 3,
            e: 'Without the s prefix the text is printed literally as Hello, $name.',
            fix: '  println(s"Hello, $name")'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val n = 7
  println(s"$n squared is ${"${"}n * n}")`,
            o: ['7 squared is 49', '7 squared is n * n', '$n squared is 49', '7 squared is 14'],
            a: 0,
            e: '$n inserts 7 and ${n * n} evaluates to 49.'
          }
        ],
        p: { task: 'Given a player\'s wins and games, print a line such as "Ada: 5/8 = 62.50%" using an f interpolator. Remember %% for a percent sign in an f string.', code: R`@main def run(): Unit =
  val name = "Ada"
  val wins = 5
  val games = 8
  val pct = wins * 100.0 / games
  // print with f"..."
` }
      },
      {
        t: 'Comments and reading error messages',
        b: R`
### Comments
Comments are notes for humans; the compiler ignores them.

~~~scala
// A single-line comment

/* A block comment
   over several lines */

/** A Scaladoc comment documents the method below.
  * @param n the number of moves
  */
def describe(n: Int): String = s"$n moves"

/* Scala allows /* nested */ block comments */
~~~

Write comments that explain **why**, not what. «x += 1 // add one» tells nobody anything new.

### Compile errors
Scala checks your code before running it. Scala 3 error messages are friendly and point at the problem. A type error looks something like this:

~~~text
-- [E007] Type Mismatch Error: hello.scala:2:15
2 |  val n: Int = "five"
  |               ^^^^^^
  |               Found:    ("five" : String)
  |               Required: Int
~~~

Read it like this:
1. The **file, line and column**: «hello.scala:2:15».
2. The **kind** of error: Type Mismatch.
3. **Found** is what you gave; **Required** is what was expected.

Other common ones: «Not found: nmae» (a misspelt name) and «Reassignment to val score».

### Run-time errors (exceptions)
Some problems only appear while the program runs. They are reported as **exceptions** with a **stack trace**:

~~~scala
@main def run(): Unit =
  val n = "x1".toInt
  println(n)
~~~

~~~text
Exception in thread "main" java.lang.NumberFormatException: For input string: "x1"
~~~

The first line names the exception and the message. Further down, look for the first line mentioning *your* file to find where it happened.

### Warnings
Warnings do not stop compilation but often hint at bugs. Read them too.`,
        m: ['Reading only the last line of a long error. The most useful part is usually the first message, with its line number.', 'Writing comments that repeat the code instead of explaining the reason.', 'Assuming a program that compiles cannot crash. Exceptions such as NumberFormatException happen at run time.'],
        s: 'Use «//» for line comments, «/* */» for block comments (which can nest in Scala), and «/** */» for Scaladoc. Compile errors show the file, line and column, the kind of error, and Found versus Required. Run-time problems appear as exceptions with a stack trace; look for the first line that mentions your file.',
        q: [
          { k: 'mc', q: 'Which comment style is used for documentation (Scaladoc)?', o: ['/** ... */', '// ...', '# ...', '<!-- ... -->'], a: 0, e: 'Scaladoc comments start with /**.' },
          { k: 'mc', q: 'A compile error says «Found: (\"five\" : String) Required: Int». What happened?', o: ['A String was given where an Int was expected', 'The file was not found', 'The program ran out of memory', 'A variable was reassigned'], a: 0, e: 'Found is what you wrote; Required is what the type demands.' },
          { k: 'mc', q: 'Does Scala allow a block comment inside another block comment?', o: ['Yes, block comments can be nested', 'No, the first */ ends both', 'Only in Scala 2', 'Only inside strings'], a: 0, e: 'Scala, unlike Java, supports nested block comments.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  // println("one")
  println("two") // println("three")
  /* println("four") */
  println("five")`,
            o: ['two\nfive', 'one\ntwo\nfive', 'two\nthree\nfive', 'two\nfour\nfive'],
            a: 0,
            e: 'Everything after // on a line and inside /* */ is ignored, so only two and five print.'
          },
          { k: 'fill', q: 'Start a single-line comment.', code: '___ this explains why', a: ['//'], e: '// comments out the rest of the line.' },
          {
            k: 'bug',
            code: R`@main def run(): Unit =
  val score = 10
  println(scroe + 1)`,
            a: 3,
            e: 'scroe is misspelt, so the compiler reports Not found: scroe.',
            fix: '  println(score + 1)'
          }
        ],
        p: { task: 'Make each of these mistakes on purpose in Scastie, read the error, then fix it: assign a String to an Int val, misspell a variable, and call "abc".toInt.', code: R`@main def run(): Unit =
  val moves: Int = 12
  println(moves)` }
      }
    ],
    exam: [
      { k: 'mc', q: 'Who created Scala?', o: ['Martin Odersky at EPFL', 'James Gosling at Sun', 'Guido van Rossum', 'JetBrains'], a: 0, e: 'Martin Odersky\'s team at EPFL released Scala in 2004.' },
      { k: 'mc', q: 'Which command starts the Scala REPL with Scala CLI?', o: ['scala repl', 'scala --interactive-mode', 'sbt run', 'java -repl'], a: 0, e: 'scala repl (or scala-cli repl) opens the interactive prompt.' },
      { k: 'mc', q: 'Which statement about «val» is true?', o: ['A val cannot be reassigned after it is set', 'A val can only hold numbers', 'A val is always a constant known at compile time', 'A val must have its type written'], a: 0, e: 'val fixes the name; the type is usually inferred.' },
      {
        k: 'out',
        code: R`@main def run(): Unit =
  val a = 10
  val b = 4
  println(a / b)
  println(a / b.toDouble)`,
        o: ['2\n2.5', '2.5\n2.5', '2\n2', '2.5\n2'],
        a: 0,
        e: '10 / 4 with Ints is 2; converting b to Double makes the second division 2.5.'
      },
      {
        k: 'out',
        code: R`@main def run(): Unit =
  val s = "checkmate"
  println(s.drop(5).toUpperCase)`,
        o: ['MATE', 'CHECK', 'EMATE', 'mate'],
        a: 0,
        e: 'drop(5) removes "check" leaving "mate", which becomes MATE.'
      },
      {
        k: 'out',
        code: R`@main def run(): Unit =
  val price = 4.5
  val qty = 3
  println(f"$qty x $price%.1f = ${"${"}qty * price}%.2f")`,
        o: ['3 x 4.5 = 13.50', '3 x 4.50 = 13.5', '3 x 4.5 = 13.5', '3 x 4.5 = 13.50%'],
        a: 0,
        e: '$qty prints 3, $price%.1f prints 4.5, and the product 13.5 with %.2f prints 13.50.'
      },
      {
        k: 'out',
        code: R`@main def run(): Unit =
  var x = 3
  x = x * x
  x -= 4
  println(s"x=$x")`,
        o: ['x=5', 'x=9', 'x=-1', 'x=$x'],
        a: 0,
        e: '3 * 3 = 9, then 9 - 4 = 5; the s prefix inserts the value.'
      },
      { k: 'fill', q: 'Format the Double d with exactly one decimal place.', code: 'println(f"$d___")', a: ['%.1f'], e: '%.1f formats a Double with one digit after the point.' },
      { k: 'fill', q: 'Turn the text "12" into an Int.', code: 'val n = "12".___', a: ['toInt'], e: '.toInt parses a String into an Int.' },
      {
        k: 'bug',
        code: R`@main def run(): Unit =
  val name = 'Magnus'
  println(s"Hi $name")`,
        a: 2,
        e: 'Single quotes are for one Char. Text needs double quotes.',
        fix: '  val name = "Magnus"'
      },
      {
        k: 'bug',
        code: R`@main def run(): Unit =
  var total = 0
  total += 2.5
  println(total)`,
        a: 2,
        e: 'total is inferred as Int, so adding 2.5 does not compile. Start it as a Double.',
        fix: '  var total = 0.0'
      },
      { k: 'mc', q: 'What is printed by «println(4.0)»?', o: ['4.0', '4', '4.00', '4.0d'], a: 0, e: 'A Double always prints with a decimal point.' },
      { k: 'mc', q: 'In an exception stack trace, where should you look first?', o: ['The exception name and message, then the first line mentioning your own file', 'Only the very last line', 'The JVM version number', 'Nowhere; restart the computer'], a: 0, e: 'The top line says what went wrong; the first frame in your code says where.' },
      { k: 'mc', q: 'Which interpolator checks at compile time that a format such as %d matches the value\'s type?', o: ['f', 's', 'raw', 'None of them'], a: 0, e: 'The f interpolator is type-checked by the compiler.' }
    ]
  });
})();
