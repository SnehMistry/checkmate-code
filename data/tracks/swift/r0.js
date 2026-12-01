/* Swift — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('swift', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Meet Swift',
        b: R`
Swift is a modern programming language made by **Apple**. It is the main language for apps on iPhone, iPad, Mac, Apple Watch, Apple TV and Apple Vision Pro, and it also runs servers and command-line tools on Linux and Windows.

### A short history
- **2014:** Apple announced Swift at its developer conference (WWDC). Chris Lattner started the project; it was built to replace the older Objective-C.
- **2015:** Swift became **open source**. Its home is [swift.org](https://www.swift.org/) and anyone can follow or propose changes through the *Swift Evolution* process.
- **2019:** Swift 5 made the compiled code layout stable (*ABI stability*), so apps no longer need to ship their own copy of Swift.
- **2021:** Swift 5.5 added «async»/«await» for concurrent code.
- **2024:** **Swift 6** arrived with a "language mode" that catches data races (two threads touching the same data at once) while you compile.

This course targets **Swift 5.10 and Swift 6**. When something only works in Swift 6, we label it.

### Where Swift is used today
- **Apple apps:** almost every new iOS and macOS app is written in Swift, usually with the **SwiftUI** framework.
- **Servers:** frameworks such as **Vapor** and **Hummingbird** run Swift web services on Linux.
- **Tools and scripts:** Swift files can run directly from the terminal.
- **Education:** the **Swift Playgrounds** app on iPad and Mac teaches coding through puzzles.

### Getting Swift
- **Mac:** install **Xcode** from the Mac App Store. It includes the compiler, the iOS simulator and everything else. For terminal use only, «xcode-select --install» is enough.
- **Linux and Windows:** download a toolchain from swift.org (or use the «swiftly» installer on Linux).
- **No install?** Use Swift Playgrounds, or an online playground such as SwiftFiddle.

~~~bash
swift --version       # shows which compiler you have
~~~

### A first taste
~~~swift
print("Swift is ready to play!")
~~~

Swift can calculate for you too:
~~~swift
let squares = 8 * 8
print("A chessboard has \(squares) squares.")   // A chessboard has 64 squares.
~~~
The «\(squares)» part is **string interpolation**: Swift puts the value of «squares» into the text.`,
        m: ['Thinking Swift only works on a Mac: official toolchains exist for Linux and Windows too.', 'Confusing Swift (the language) with SwiftUI (Apple\'s framework for building screens with Swift).', 'Expecting Swift code to run inside a web browser: it is compiled to native machine code instead.'],
        s: 'Swift is Apple\'s open-source language from 2014, used for apps on every Apple device, for servers and for tools; get it with Xcode on a Mac or from swift.org on Linux and Windows, and check it with swift --version.',
        p: { task: 'Install Swift (or open Swift Playgrounds) and print "I am learning Swift" followed by the result of 8 * 8 on a second line.', code: R`print("I am learning Swift")
// print 8 * 8 here` },
        q: [
          { k: 'mc', q: 'Which company created Swift?', o: ['Apple', 'Google', 'Microsoft', 'Mozilla'], a: 0, e: 'Apple announced Swift at WWDC in 2014 and open-sourced it in 2015.' },
          { k: 'mc', q: 'What did Swift 6 (2024) add as its headline feature?', o: ['A language mode that catches data races at compile time', 'The print function', 'Support for iPhone apps', 'A garbage collector'], a: 0, e: 'Swift 6 language mode turns data-race safety checks into compile errors.' },
          { k: 'mc', q: 'On which systems can you get an official Swift toolchain?', o: ['macOS, Linux and Windows', 'Only macOS', 'Only iOS', 'Only inside a web browser'], a: 0, e: 'swift.org publishes toolchains for macOS, several Linux distributions and Windows.' },
          { k: 'out', code: R`let squares = 8 * 8
print("Squares: \(squares)")`, o: ['Squares: 64', 'Squares: \\(squares)', 'Squares: 8 * 8', 'Squares: squares'], a: 0, e: 'Interpolation evaluates squares, which holds 64, and inserts it into the text.' },
          { k: 'fill', q: 'Show the version of your Swift compiler in a terminal.', code: 'swift ___', a: ['--version', '-version'], e: 'swift --version prints the compiler and target, for example Apple Swift version 6.1.' },
          { k: 'bug', code: R`let squares = 8 * 8
print("Squares: (squares)")`, a: 2, e: 'Without the backslash, (squares) is ordinary text. Interpolation needs \\( ... ).', fix: 'print("Squares: \\(squares)")' }
        ]
      },
      {
        t: 'Your first Swift program',
        b: R`
In Swift, a whole program can be a single line. There is no «main» function to write for a simple script: the code at the top level of the file runs from top to bottom, like moves in a game record.

~~~swift
print("Hello, World!")
print("1. e4 e5")
print("2. Nf3 Nc6")
~~~
Output:
~~~text
Hello, World!
1. e4 e5
2. Nf3 Nc6
~~~

### Controlling print
«print» adds a newline at the end. You can change that with «terminator», and choose what goes between several values with «separator»:
~~~swift
print("Check", terminator: "")
print("mate!")                         // Checkmate!
print("e4", "e5", "Nf3")               // e4 e5 Nf3
print("a", "b", "c", separator: "-")   // a-b-c
~~~
By default the separator is one space and the terminator is «"\n"» (a newline).

### Three ways to run Swift
~~~bash
swift hello.swift          # run a file straight away (great for scripts)
swiftc hello.swift -o hello && ./hello   # compile to a program, then run it
swift package init --type executable     # start a proper project
swift run                  # build and run that project
~~~
- Typing «swift repl» starts an interactive prompt where each line runs as you type it.
- In **Xcode** you create a project (File, New, Project) and press the Run button (Cmd-R).
- In a **playground** (Xcode or Swift Playgrounds) results appear next to each line.

Swift does not need semicolons at the end of lines. You only need one to put two statements on the same line: «let a = 1; let b = 2».`,
        m: ['Writing «Print» with a capital P: Swift is case-sensitive, so only «print» exists.', 'Forgetting the label: «print("x", "")» prints two values; you need «terminator: ""» to stop the newline.', 'Using single quotes for text. Swift strings always use double quotes.'],
        s: 'A Swift script runs top to bottom with no main function; print adds a newline unless you pass terminator:, and separator: controls the gap between values. Run files with swift, compile with swiftc, or create a package with swift package init.',
        p: { task: 'Print the first three moves of your favourite opening on separate lines, then print "Check" and "mate!" so they appear on one line.' },
        q: [
          { k: 'out', code: R`print("Check", terminator: "")
print("mate!")`, o: ['Checkmate!', 'Check\nmate!', 'Check mate!', 'Checkmate!""'], a: 0, e: 'terminator: "" stops the newline, so the next print continues on the same line.' },
          { k: 'out', code: R`print("a", "b", "c", separator: "-")`, o: ['a-b-c', 'a b c', 'abc', 'a-b-c-'], a: 0, e: 'separator goes only between values, never after the last one.' },
          { k: 'mc', q: 'Which command builds and runs a Swift package from the terminal?', o: ['swift run', 'swift go', 'swiftc run', 'xcode run'], a: 0, e: 'swift run builds the package with SwiftPM and runs its executable.' },
          { k: 'mc', q: 'Where does a simple Swift script start running?', o: ['At the first line of top-level code in the file', 'At a function called main that you must write', 'At the last line', 'At the first function defined'], a: 0, e: 'In a script (or main.swift), top-level statements run in order from the top.' },
          { k: 'fill', q: 'Print without moving to a new line.', code: 'print("e4", ___: "")', a: ['terminator'], e: 'The terminator parameter replaces the default "\\n".' },
          { k: 'bug', code: R`print("1. e4 e5")
Print("2. Nf3 Nc6")`, a: 2, e: 'Swift is case-sensitive. The function is print, not Print, so this fails with "cannot find Print in scope".', fix: 'print("2. Nf3 Nc6")' }
        ]
      },
      {
        t: 'Comments and naming',
        b: R`
Comments are notes for people. The compiler ignores them.

~~~swift
// A line comment runs to the end of the line.
let moves = 2   // a comment can follow code
/* A block comment
   can cover several lines.
   /* In Swift, block comments can even be nested. */ */
print(moves)    // 2
~~~

### Documentation comments
Three slashes, «///», make a **documentation comment**. Xcode shows it when you Option-click the name, and the **DocC** tool turns it into a web page. It uses Markdown, with special lines such as «- Parameter» and «- Returns»:
~~~swift
/// Returns the value of a piece, measured in pawns.
/// - Parameter piece: The piece name, such as "knight".
/// - Returns: Its value, or 0 if the name is unknown.
func value(of piece: String) -> Int {
    if piece == "knight" { return 3 }
    return 0
}

print(value(of: "knight"))   // 3
~~~

### Naming rules
Swift's official *API Design Guidelines* ask for:
- **lowerCamelCase** for variables, constants and functions: «bestMove», «pieceCount».
- **UpperCamelCase** for types: «ChessBoard», «Piece».
- Clear, full words: «numberOfMoves» beats «nm».

Names may contain letters, digits and underscores (even emoji), but cannot start with a digit. Swift has no special "SHOUTING" style for constants: a constant is just a «let» with a normal name.

Good comments explain **why**, not what. «// add 1» helps nobody; «// ranks are numbered from 1 on a real board» does.`,
        m: ['Using snake_case (best_move) or SCREAMING_CASE out of habit from other languages; Swift style is lowerCamelCase.', 'Writing «/» instead of «//», which is a syntax error.', 'Leaving comments that no longer match the code after a change.'],
        s: 'Swift has // line comments, nestable /* */ block comments and /// documentation comments that Xcode and DocC read; name values and functions in lowerCamelCase and types in UpperCamelCase.',
        p: { task: 'Write a function rookValue() that returns 5. Give it a /// documentation comment with a - Returns: line, and print its result.', code: R`func rookValue() -> Int {
    return 5
}

print(rookValue())` },
        q: [
          { k: 'mc', q: 'Which comment style does Xcode show as quick help and DocC turn into documentation?', o: ['///', '//', '/* */', '#'], a: 0, e: 'Triple-slash comments are documentation comments.' },
          { k: 'mc', q: 'Which name follows Swift style for a variable?', o: ['bestMove', 'best_move', 'BestMove', 'BEST_MOVE'], a: 0, e: 'Variables, constants and functions use lowerCamelCase.' },
          { k: 'mc', q: 'Which name follows Swift style for a type?', o: ['ChessBoard', 'chessBoard', 'chess_board', 'CHESS_BOARD'], a: 0, e: 'Types (structs, classes, enums, protocols) use UpperCamelCase.' },
          { k: 'out', code: R`// print("one")
print("two") // print("three")
/* print("four") */`, o: ['two', 'one\ntwo', 'two\nthree', 'one\ntwo\nthree\nfour'], a: 0, e: 'Only print("two") is real code; everything else is inside a comment.' },
          { k: 'fill', q: 'Start a one-line comment.', code: R`___ the knight moves in an L shape
print("Nf3")`, a: ['//', '///'], e: 'Two slashes start a line comment (three make it a documentation comment).' },
          { k: 'bug', code: R`let pieces = 32
/ every side starts with 16 pieces
print(pieces)`, a: 2, e: 'A single slash is the division operator, not a comment, so this line does not compile.', fix: '// every side starts with 16 pieces' }
        ]
      },
      {
        t: 'Constants and variables',
        b: R`
A program stores values under names. Swift has two keywords for that:
- «let» makes a **constant**: once set, it never changes.
- «var» makes a **variable**: you can give it a new value later.

~~~swift
let boardSize = 8        // a constant
var movesPlayed = 0      // a variable
movesPlayed = movesPlayed + 1
movesPlayed += 1         // the short way to add
print(boardSize, movesPlayed)   // 8 2
~~~

Swift prefers «let». Use «var» only when the value really must change. The compiler even warns you if a «var» is never changed. Constants make code easier to trust, just like a pawn that cannot move backwards.

### Types
Every value has a **type**: «Int» (whole numbers), «Double» (decimals), «String» (text) and «Bool» («true»/«false»). Usually Swift works out the type for you. This is called **type inference**. You can also write it yourself with a *type annotation*:
~~~swift
let rating = 1500            // inferred as Int
let accuracy = 92.5          // inferred as Double
let player: String = "Magnus"
var isWhite: Bool = true
let score: Double = 3        // annotation makes 3 a Double
print(score)                 // 3.0
isWhite = false
print(player, rating, accuracy, isWhite)   // Magnus 1500 92.5 false
~~~

Once a variable has a type, it keeps it. You cannot store text in an «Int» variable later. This is called **static typing**, and it catches many mistakes before the program even runs.

### Declare now, set later
A constant can be set once, a little after it is declared, as long as Swift can see it is always set before use:
~~~swift
let colour: String
colour = "white"
print(colour)    // white
~~~`,
        m: ['Using var for everything; Swift warns "variable was never mutated" and suggests let.', 'Trying to change a let constant, which is a compile error.', 'Assigning a different type later, such as text to an Int variable.', 'Using a value before giving it one: Swift refuses to compile that.'],
        s: 'let makes constants and var makes variables; prefer let. Swift infers types like Int, Double, String and Bool, or you can annotate them with a colon, and a variable can never change its type.',
        p: { task: 'Create a constant for your name, a variable for your rating starting at 1200, add 25 to the rating twice, and print both values.', code: R`let name = "Ada"
var rating = 1200
// add 25 twice, then print` },
        q: [
          { k: 'mc', q: 'Which keyword declares a value that can never change?', o: ['let', 'var', 'const', 'final'], a: 0, e: 'let declares a constant in Swift.' },
          { k: 'mc', q: 'What type does Swift infer for «let x = 2.5»?', o: ['Double', 'Float', 'Int', 'String'], a: 0, e: 'Decimal literals default to Double.' },
          { k: 'out', code: R`var moves = 10
moves += 5
moves = moves - 3
print(moves)`, o: ['12', '15', '10', '18'], a: 0, e: '10 + 5 is 15, then 15 - 3 is 12.' },
          { k: 'out', code: R`let score: Double = 3
print(score)`, o: ['3.0', '3', '3.00', 'Optional(3.0)'], a: 0, e: 'The annotation makes score a Double, and Swift prints Doubles with a decimal point.' },
          { k: 'fill', q: 'Annotate the type so that «rating» is a whole number.', code: R`var rating: ___ = 1500`, a: ['Int'], e: 'Int is the standard whole-number type.' },
          { k: 'bug', code: R`let rating = 1500
print(rating)
rating = 1525
print(rating)`, a: 1, e: 'rating is changed on line 3, so it must be declared with var. With let, the compiler reports "cannot assign to value: rating is a let constant".', fix: 'var rating = 1500' }
        ]
      },
      {
        t: 'Numbers and operators',
        b: R`
Swift's main number types are **Int** for whole numbers and **Double** for decimals. On today's 64-bit devices an «Int» holds values up to about 9.2 quintillion.

~~~swift
print(7 + 2)     // 9
print(7 - 2)     // 5
print(7 * 2)     // 14
print(7 / 2)     // 3    (Int divided by Int drops the remainder)
print(7 % 2)     // 1    (the remainder)
print(7.0 / 2)   // 3.5  (a Double divides exactly)
~~~

### No silent mixing
Swift never quietly mixes «Int» and «Double» variables. You convert on purpose:
~~~swift
let wins = 7
let games = 10
let ratio = Double(wins) / Double(games)
print(ratio)          // 0.7
print(Int(3.9))       // 3   (converting to Int cuts off the decimals)
print((3.9).rounded()) // 4.0
~~~
A plain literal like «2» can become a Double by itself (as in «7.0 / 2»). Only *named* values of different types need converting.

### Operators you will use
- Compound assignment: «+=», «-=», «*=», «/=».
- Precedence works like maths: «*» and «/» happen before «+» and «-». Use brackets to be clear.
- There is **no** «++» or «--» in Swift (they were removed in Swift 3). Write «count += 1».

### Overflow is caught
If an «Int» calculation goes past the biggest value, Swift **stops the program** with an error instead of giving a wrong answer. If you truly want wrap-around, use the overflow operators «&+», «&-» and «&*».
~~~swift
let big = Int8.max     // Int8 holds -128...127
print(big)             // 127
print(big &+ 1)        // -128 (wrapped on purpose)
// print(big + 1)      // would crash: arithmetic overflow
~~~`,
        m: ['Expecting 7 / 2 to give 3.5 with two Ints; integer division drops the remainder.', 'Trying to add an Int variable to a Double variable without converting one of them.', 'Writing count++ — it does not exist in Swift; use count += 1.', 'Assuming overflow wraps silently like in C; Swift traps unless you use &+.'],
        s: 'Int and Double are Swift\'s main number types; Int / Int drops the remainder, % gives it, named values of different types must be converted with Double(x) or Int(x), there is no ++, and overflow stops the program unless you use the & operators.',
        p: { task: 'A player has scored 13 points in 20 games. Print the whole-number points per game (Int division), the remainder, and the exact average as a Double.', code: R`let points = 13
let games = 20
// print points / games, points % games and the exact average` },
        q: [
          { k: 'out', code: R`print(17 / 5)
print(17 % 5)`, o: ['3\n2', '3.4\n2', '3\n3', '4\n2'], a: 0, e: 'Integer division gives 3 (5 fits 3 times) and the remainder is 2.' },
          { k: 'mc', q: 'How do you add 1 to a variable count in Swift?', o: ['count += 1', 'count++', 'count =+ 1', 'inc(count)'], a: 0, e: 'Swift removed ++ and --; use the compound assignment +=.' },
          { k: 'mc', q: 'What happens when an Int calculation overflows with the normal + operator?', o: ['The program stops with an overflow error', 'It wraps around silently', 'It becomes a Double', 'It becomes zero'], a: 0, e: 'Swift traps on overflow; use &+ when you want wrapping.' },
          { k: 'out', code: R`print(2 + 3 * 4)
print((2 + 3) * 4)`, o: ['14\n20', '20\n20', '14\n14', '20\n14'], a: 0, e: 'Multiplication happens before addition unless brackets say otherwise.' },
          { k: 'fill', q: 'Convert wins to a Double so the division is exact.', code: R`let wins = 7
let ratio = ___(wins) / 10.0`, a: ['Double'], e: 'Double(wins) converts the Int into a Double.' },
          { k: 'bug', code: R`let wins = 7
let games = 10.0
let ratio = wins / games
print(ratio)`, a: 3, e: 'wins is an Int and games is a Double. Swift will not divide them until you convert wins.', fix: 'let ratio = Double(wins) / games' }
        ]
      },
      {
        t: 'Strings and characters',
        b: R`
Text in Swift is a **String**, written in double quotes. A single letter or symbol is a **Character**.

~~~swift
let player = "Judit"
let greeting = "Hello, " + player + "!"      // join with +
print(greeting)                              // Hello, Judit!
print("\(player) has \(player.count) letters")   // Judit has 5 letters
print(player.uppercased())                   // JUDIT
print(player.hasPrefix("Ju"))                // true
print(player.contains("dit"))                // true
~~~

### Interpolation
Anything inside «\( )» is worked out and inserted into the text, even a calculation: «"\(2 + 2)"» becomes «"4"».

### Multi-line strings and escapes
Three double quotes start a multi-line string. Inside normal strings, «\n» is a newline, «\t» a tab and «\"» a quote mark.
~~~swift
let board = """
    8 r n b q k b n r
    7 p p p p p p p p
    """
print(board)
print("She said \"check\"")     // She said "check"
~~~
The indentation of the closing «"""» is removed from every line, so the board prints without the leading spaces.

### Characters and counting
Swift strings are full **Unicode**. «count» counts what people see as characters, so an emoji or an accented letter counts as one:
~~~swift
let word = "café♞"
print(word.count)          // 5
for letter in "e4" {
    print(letter)          // e, then 4
}
let first: Character = "K"
print(first)               // K
~~~
Because characters can have different sizes, you cannot write «word[0]». Use «word.first», or indexes such as «word.index(word.startIndex, offsetBy: 2)». That feels strange at first, but it keeps every language's text correct.`,
        m: ['Trying to index a String with an Int, such as name[0]; use name.first or String.Index.', 'Adding a number to a string with +; use interpolation "\\(n)" or String(n).', 'Using single quotes: Swift has none, even a Character uses double quotes.', 'Forgetting that uppercased() returns a new string rather than changing the old one.'],
        s: 'Strings use double quotes, join with +, and insert values with \\( ); """ makes multi-line text, count counts user-visible characters, and you cannot index a string with an Int because Swift handles Unicode properly.',
        p: { task: 'Store a player name and a rating. Print one sentence using interpolation, the name in capitals, and the number of characters in the name.', code: R`let name = "Hikaru"
let rating = 2800
// your three prints here` },
        q: [
          { k: 'out', code: R`let piece = "Knight"
print("\(piece) has \(piece.count) letters")`, o: ['Knight has 6 letters', 'piece has 6 letters', 'Knight has 5 letters', 'Knight has \\(piece.count) letters'], a: 0, e: 'Both interpolations are evaluated: the name and its length 6.' },
          { k: 'out', code: R`let s = "e4"
print(s + "e5")
print(s.uppercased())`, o: ['e4e5\nE4', 'e4 e5\nE4', 'e4e5\ne4', 'e9\nE4'], a: 0, e: '+ joins strings with no space; uppercased() returns "E4".' },
          { k: 'mc', q: 'Why does «name[0]» not compile for a String?', o: ['Characters can take different amounts of storage, so Swift uses String.Index instead of Int positions', 'Strings in Swift are immutable', 'Indexes start at 1', 'Strings cannot hold letters'], a: 0, e: 'Unicode characters vary in size, so Int indexing would be slow or wrong.' },
          { k: 'mc', q: 'Which starts a multi-line string literal?', o: ['"""', "'''", '<<<', '`'], a: 0, e: 'Three double quotes open and close a multi-line string.' },
          { k: 'fill', q: 'Insert the value of moves into the text.', code: R`let moves = 40
print("Game over after ___ moves")`, a: ['\\(moves)'], e: 'Interpolation uses a backslash and brackets: \\(moves).' },
          { k: 'bug', code: R`let moves = 40
let text = "Moves: " + moves
print(text)`, a: 2, e: 'You cannot add an Int to a String with +. Convert it or use interpolation.', fix: 'let text = "Moves: \\(moves)"' }
        ]
      },
      {
        t: 'Booleans, conversion and input',
        b: R`
A **Bool** is either «true» or «false». Comparisons produce Bools:
~~~swift
let rating = 1850
print(rating > 1800)          // true
print(rating == 2000)         // false
print(rating != 2000)         // true
let isMaster = rating >= 2200
print(isMaster)               // false
print(!isMaster)              // true  (! means "not")
print(rating > 1000 && rating < 2000)   // true  (&& means "and")
print(rating < 1000 || isMaster)        // false (|| means "or")
~~~

### Converting text to numbers
Turning a String into an Int might fail ("e4" is not a number). So «Int("42")» gives an **optional** Int: either a number, or «nil» meaning "no value". You must handle both cases. The «??» operator supplies a fallback:
~~~swift
let good = Int("42") ?? 0
let bad = Int("e4") ?? 0
print(good, bad)               // 42 0
print(Double("2.5") ?? 0)      // 2.5
print(String(64))              // 64 (numbers to text never fail)
~~~
We will meet optionals properly in the next rank. For now, «?? fallback» is a safe way to get a plain value.

### Reading what the user types
«readLine()» reads one line from the keyboard. It also returns an optional, because the input might have ended:
~~~swift
print("What is your name?")
let name = readLine() ?? "player"
print("Welcome, \(name)!")

print("How many games did you play?")
let games = Int(readLine() ?? "") ?? 0
print("Next game is number \(games + 1)")
~~~
Run it with «swift input.swift» in a terminal and type your answers. (Playgrounds cannot read the keyboard this way.)`,
        m: ['Writing = (assignment) when you mean == (comparison).', 'Using the result of Int("…") as if it were a plain Int; it is optional and must be unwrapped, for example with ??.', 'Forgetting that readLine() returns String?, not String.'],
        s: 'Bools are true or false and come from comparisons; combine them with &&, || and !. Int("…") and readLine() return optionals, so supply a fallback with ?? until you learn more ways to unwrap them.',
        p: { task: 'Ask the user for their rating with readLine(), convert it with Int(...) ?? 0, and print whether it is at least 1600.', code: R`print("Your rating?")
let rating = Int(readLine() ?? "") ?? 0
// print true or false` },
        q: [
          { k: 'out', code: R`let a = 5
let b = 8
print(a > b || b == 8)
print(!(a < b))`, o: ['true\nfalse', 'false\nfalse', 'true\ntrue', 'false\ntrue'], a: 0, e: 'b == 8 is true so the || is true; a < b is true so !(a < b) is false.' },
          { k: 'out', code: R`let x = Int("12") ?? 0
let y = Int("twelve") ?? 0
print(x + y)`, o: ['12', '0', '24', 'nil'], a: 0, e: '"12" converts to 12; "twelve" fails, so ?? gives 0; 12 + 0 = 12.' },
          { k: 'mc', q: 'What type does «Int("42")» produce?', o: ['Int? (an optional Int)', 'Int', 'String', 'Bool'], a: 0, e: 'The conversion can fail, so it returns an optional that may be nil.' },
          { k: 'mc', q: 'What does «readLine()» return?', o: ['String? — a line, or nil when input has ended', 'String — always a line', 'Int', 'Nothing; it only waits'], a: 0, e: 'At the end of input there is no line, so it returns nil.' },
          { k: 'fill', q: 'Give a fallback of 0 if the text is not a number.', code: R`let n = Int("abc") ___ 0`, a: ['??'], e: 'The nil-coalescing operator ?? replaces nil with the value on its right.' },
          { k: 'bug', code: R`let text = "25"
let number = Int(text)
print(number + 1)`, a: 2, e: 'Int(text) is optional, so number + 1 does not compile. Unwrap it first, for example with ?? 0.', fix: 'let number = Int(text) ?? 0' }
        ]
      },
      {
        t: 'Reading error messages',
        b: R`
Every programmer sees errors all day. The skill is reading them calmly. Swift has two kinds.

### Compile-time errors
The compiler checks your whole file **before** it runs anything. If something is wrong, nothing runs and you get a message with the file, line and column:
~~~swift
let moves = 10
moves = 11
~~~
~~~text
main.swift:2:1: error: cannot assign to value: 'moves' is a 'let' constant
~~~
Read it as: file «main.swift», **line 2, column 1**, then the problem. Swift often adds a **note** or a **fix-it** ("change 'let' to 'var'"), and Xcode offers a Fix button. Common messages:
- «cannot find 'x' in scope»: a typo, or the name does not exist here.
- «cannot convert value of type 'Int' to expected argument type 'String'»: the types do not match.
- «value of optional type 'Int?' must be unwrapped»: you used an optional as a plain value.

**Warnings** do not stop the build, but read them: "variable was never mutated" or "result is unused" often point at real mistakes.

### Runtime errors (traps)
Some problems only show up while running. Swift then **stops the program at once** rather than carrying on with bad data. This is called a *trap* or a crash:
~~~swift
let files = ["a", "b", "c"]
print(files[1])       // b
// print(files[3])    // Fatal error: Index out of range
let n = Int("e4")
print(n ?? -1)        // -1
// print(n!)          // Fatal error: Unexpectedly found nil while unwrapping an Optional value
~~~
Common traps: index out of range, force-unwrapping «nil» with «!», integer overflow and dividing an Int by zero.

### A calm routine
1. Read the **first** error first; later ones are often caused by it.
2. Go to the line and column it names.
3. Read the message word by word, then the notes and fix-its.
4. Change one thing and build again.`,
        m: ['Fixing the last error in the list first; the first one is usually the real cause.', 'Ignoring warnings that point at real bugs.', 'Adding ! to silence an optional error, which just turns a compile error into a crash.'],
        s: 'Compile errors stop the build and name the file, line and column, often with a fix-it; runtime traps such as index out of range or unwrapping nil stop a running program. Read the first error first and change one thing at a time.',
        p: { task: 'Write a three-line program with a deliberate mistake (change a let, misspell print, or add an Int to a String). Run it, copy the error message, and label the file, line, column and problem.' },
        q: [
          { k: 'mc', q: 'In «main.swift:4:9: error: …», what does 4 mean?', o: ['The line number', 'The column number', 'The number of errors', 'The Swift version'], a: 0, e: 'The format is file:line:column.' },
          { k: 'mc', q: 'What does Swift do when code tries to read an array index that does not exist?', o: ['It stops the program with "Index out of range"', 'It returns nil', 'It returns 0', 'It ignores the line'], a: 0, e: 'Array subscripts are checked at run time and trap when out of range.' },
          { k: 'mc', q: 'Which message usually means a typo in a name?', o: ['cannot find \'x\' in scope', 'Index out of range', 'result is unused', 'variable was never mutated'], a: 0, e: 'The compiler cannot find a declaration with that exact name.' },
          { k: 'out', code: R`let files = ["a", "b", "c"]
print(files[0] + files[2])`, o: ['ac', 'ab', 'a c', 'Fatal error: Index out of range'], a: 0, e: 'Indexes start at 0, so files[0] is "a" and files[2] is "c".' },
          { k: 'fill', q: 'The error said "cannot assign to value: x is a let constant". Fix the declaration.', code: R`___ x = 1
x = 2`, a: ['var'], e: 'Values you change must be declared with var.' },
          { k: 'bug', code: R`let squares = ["a1", "b1", "c1"]
print(squares[1])
print(squares[3])`, a: 3, e: 'The array has indexes 0, 1 and 2, so index 3 traps with "Index out of range".', fix: 'print(squares[2])' }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'In which year did Apple announce Swift?', o: ['2014', '2008', '2019', '2024'], a: 0, e: 'Swift was announced at WWDC 2014 and open-sourced in 2015.' },
      { k: 'mc', q: 'Which Apple app teaches coding in Swift through puzzles on iPad and Mac?', o: ['Swift Playgrounds', 'Instruments', 'TestFlight', 'Keychain Access'], a: 0, e: 'Swift Playgrounds is aimed at learners.' },
      { k: 'out', code: R`print("x", "y", separator: "")
print("z")`, o: ['xy\nz', 'x y\nz', 'xyz', 'x\ny\nz'], a: 0, e: 'An empty separator joins the values; the default terminator then ends the line.' },
      { k: 'out', code: R`let a = 9
let b = 2
print(a / b, a % b)`, o: ['4 1', '4.5 1', '4 0', '5 1'], a: 0, e: 'Int division gives 4, the remainder is 1, and print separates them with a space.' },
      { k: 'out', code: R`var lives = 3
lives -= 1
lives *= 4
print("Lives: \(lives)")`, o: ['Lives: 8', 'Lives: 11', 'Lives: 12', 'Lives: 2'], a: 0, e: '3 - 1 = 2, then 2 * 4 = 8.' },
      { k: 'out', code: R`let word = "check"
print(word.count, word.hasPrefix("ch"))`, o: ['5 true', '5 false', '4 true', '6 true'], a: 0, e: '"check" has five characters and starts with "ch".' },
      { k: 'mc', q: 'Which statement about «let» and «var» is true?', o: ['let values cannot be reassigned; var values can', 'var is faster than let', 'let is only for numbers', 'They are identical'], a: 0, e: 'let declares constants, var declares variables.' },
      { k: 'mc', q: 'Which type does «let n = 10» infer?', o: ['Int', 'Double', 'Float', 'UInt8'], a: 0, e: 'Whole-number literals default to Int.' },
      { k: 'fill', q: 'Start a documentation comment that Xcode shows in Quick Help.', code: R`___ Returns the value of a bishop.
func bishopValue() -> Int { 3 }`, a: ['///'], e: 'Three slashes make a documentation comment.' },
      { k: 'fill', q: 'Use the overflow operator so the result wraps instead of crashing.', code: R`let x = Int8.max
print(x ___ 1)`, a: ['&+'], e: '&+ adds with wrap-around, so 127 &+ 1 is -128.' },
      { k: 'bug', code: R`var name = "Ada"
let greeting = "Hi " + name
name = 'Grace'
print(greeting)`, a: 3, e: 'Swift has no single-quoted strings; text must use double quotes.', fix: 'name = "Grace"' },
      { k: 'bug', code: R`let games = 12
let wins = 9.0
let percent = wins / games * 100
print(percent)`, a: 3, e: 'wins is a Double and games is an Int; convert games before dividing.', fix: 'let percent = wins / Double(games) * 100' },
      { k: 'mc', q: 'A program prints "Fatal error: Unexpectedly found nil while unwrapping an Optional value". What happened?', o: ['Code used ! on an optional that was nil', 'A file was missing a semicolon', 'The compiler was too old', 'An Int was divided by a Double'], a: 0, e: 'Force-unwrapping with ! traps when the value is nil.' },
      { k: 'out', code: R`let s = Int("7") ?? 0
let t = Int("seven") ?? 1
print(s * t)`, o: ['7', '0', '49', '1'], a: 0, e: '"7" converts to 7; "seven" fails, so the fallback 1 is used; 7 * 1 = 7.' }
    ]
  });
})();
