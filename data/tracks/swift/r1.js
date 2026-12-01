/* Swift — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('swift', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Decisions with if and else',
        b: R`
Programs choose what to do with «if». Swift needs **no brackets** around the condition, but the **braces are always required**, even for one line.

~~~swift
let rating = 1850

if rating >= 2500 {
    print("Grandmaster level")
} else if rating >= 1800 {
    print("Strong club player")
} else {
    print("Keep practising")
}
// Strong club player
~~~
Swift checks the conditions from top to bottom and runs only the **first** branch that is true.

### The condition must be a Bool
In some languages «if count» works when count is not zero. Not in Swift: the condition must be a real «Bool». Write «if count > 0». This rule stops a whole family of bugs.

### Combining conditions
~~~swift
let isWhite = true
let movesPlayed = 12

if isWhite && movesPlayed < 20 {
    print("Develop your pieces")      // printed
}
if !isWhite || movesPlayed > 40 {
    print("Think about the endgame")  // not printed
}
~~~

### The ternary operator
For a quick choice between two values, use «condition ? valueIfTrue : valueIfFalse»:
~~~swift
let score = 7
let result = score >= 5 ? "pass" : "fail"
print(result)                 // pass
~~~

### if as an expression (Swift 5.9+)
Since Swift 5.9 an «if» can produce a value directly, as long as every branch is a single expression:
~~~swift
let points = 3
let label = if points == 3 { "knight or bishop" } else { "something else" }
print(label)                  // knight or bishop
~~~`,
        m: ['Writing «if x = 5» (assignment) instead of «if x == 5»; Swift refuses to compile it.', 'Leaving out the braces for a one-line if; Swift always requires { }.', 'Using a number as a condition, such as «if count»; the condition must be a Bool.', 'Ordering else-if checks badly, so a broad condition hides a narrower one below it.'],
        s: 'if, else if and else choose a branch; the condition must be a Bool, braces are mandatory, the first true branch wins, ?: picks between two values, and since Swift 5.9 if can be used as an expression.',
        p: { task: 'Given a rating, print "beginner" below 1200, "intermediate" up to 1799 and "advanced" from 1800. Then use the ternary operator to print "even" or "odd" for the rating.', code: R`let rating = 1450
// your if / else if / else here` },
        q: [
          { k: 'out', code: R`let x = 15
if x > 20 {
    print("big")
} else if x > 10 {
    print("medium")
} else if x > 5 {
    print("small")
} else {
    print("tiny")
}`, o: ['medium', 'small', 'medium\nsmall', 'big'], a: 0, e: 'x > 10 is the first true condition; later branches are skipped.' },
          { k: 'out', code: R`let n = 4
print(n % 2 == 0 ? "even" : "odd")`, o: ['even', 'odd', 'true', '0'], a: 0, e: '4 % 2 is 0, so the condition is true and "even" is chosen.' },
          { k: 'mc', q: 'Which «if» compiles in Swift when count is an Int?', o: ['if count > 0 { }', 'if count { }', 'if (count) print("x")', 'if count > 0 print("x")'], a: 0, e: 'The condition must be a Bool and the braces are required.' },
          { k: 'mc', q: 'What does the && operator need to be true?', o: ['Both sides must be true', 'At least one side must be true', 'Neither side may be true', 'Only the left side'], a: 0, e: '&& is logical AND.' },
          { k: 'fill', q: 'Complete the ternary operator.', code: R`let label = score > 5 ___ "win" : "loss"`, a: ['?'], e: 'The ternary operator is condition ? a : b.' },
          { k: 'bug', code: R`let moves = 30
if moves = 30 {
    print("Time control reached")
}`, a: 2, e: 'A single = assigns; comparing needs ==. Swift rejects the assignment as a condition.', fix: 'if moves == 30 {' }
        ]
      },
      {
        t: 'switch and pattern matching',
        b: R`
«switch» compares one value against many **patterns**. Swift's switch is much more powerful than in C-style languages.

~~~swift
let piece = "knight"

switch piece {
case "pawn":
    print(1)
case "knight", "bishop":     // several values in one case
    print(3)
case "rook":
    print(5)
case "queen":
    print(9)
default:
    print(0)
}
// 3
~~~

### The rules
- A switch must be **exhaustive**: every possible value must be handled. For Strings and Ints that means you need «default».
- There is **no automatic fall-through**. When a case finishes, the switch ends. No «break» needed. (If you really want to fall into the next case, write «fallthrough».)
- Every case needs at least one statement.

### Ranges, tuples and where
Cases can match ranges of numbers, several values at once (a **tuple**), and extra conditions with «where»:
~~~swift
let rating = 2150
switch rating {
case ..<1200:
    print("beginner")
case 1200..<1800:
    print("intermediate")
case 1800...2499:
    print("expert")          // printed
default:
    print("grandmaster")
}

let square = (file: 4, rank: 4)
switch square {
case (1, 1):
    print("corner a1")
case (_, 1):
    print("first rank")      // _ means "any value"
case let (f, r) where f == r:
    print("on the long diagonal at \(f)")   // on the long diagonal at 4
default:
    print("somewhere else")
}
~~~
«let (f, r)» **binds** the parts of the tuple to new names, which the «where» clause and the body can use.

Like «if», since Swift 5.9 a switch can also be used as an expression: «let value = switch piece { case "queen": 9 default: 1 }».`,
        m: ['Forgetting default when switching on a String or Int; the compiler says the switch must be exhaustive.', 'Adding break at the end of every case out of habit; it is not needed.', 'Expecting C-style fall-through into the next case; Swift stops after the matching case unless you write fallthrough.', 'Leaving a case body empty; write break if a case should do nothing.'],
        s: 'switch matches a value against patterns: lists of values, ranges, tuples with _ wildcards, bound values with let and extra where conditions; it must be exhaustive and never falls through by accident.',
        p: { task: 'Write a switch on a move count: 0 prints "not started", 1...10 prints "opening", 11...30 prints "middlegame" and anything else prints "endgame".', code: R`let moveCount = 25
switch moveCount {
// your cases here
default:
    print("endgame")
}` },
        q: [
          { k: 'out', code: R`let n = 7
switch n {
case 1...5:
    print("low")
case 6...9:
    print("mid")
default:
    print("high")
}`, o: ['mid', 'low', 'mid\nhigh', 'high'], a: 0, e: '7 is in 6...9, and Swift does not fall through into default.' },
          { k: 'out', code: R`let p = (0, 5)
switch p {
case (0, 0):
    print("origin")
case (0, _):
    print("on the y axis")
default:
    print("elsewhere")
}`, o: ['on the y axis', 'origin', 'elsewhere', 'on the y axis\nelsewhere'], a: 0, e: 'The first element is 0 and _ matches anything for the second.' },
          { k: 'mc', q: 'What happens after a matching case body finishes?', o: ['The switch ends; there is no implicit fall-through', 'The next case runs too', 'default always runs', 'The switch restarts'], a: 0, e: 'Swift cases do not fall through unless you write fallthrough.' },
          { k: 'mc', q: 'Why does a switch on a String need a default case?', o: ['A switch must be exhaustive, and there are endless possible Strings', 'Strings are slow to compare', 'default makes it run faster', 'It does not; default is optional for Strings'], a: 0, e: 'Every possible value must be covered.' },
          { k: 'fill', q: 'Add an extra condition to the case.', code: R`case let (x, y) ___ x == y:`, a: ['where'], e: 'A where clause adds a condition to a pattern.' },
          { k: 'bug', code: R`let file = "e"
switch file {
case "a", "h":
    print("rook file")
case "e":
default:
    print("other file")
}`, a: 5, e: 'Every case must contain at least one statement; Swift does not fall through into default. Give the case a body.', fix: 'case "e": print("king file")' }
        ]
      },
      {
        t: 'Loops and ranges',
        b: R`
### for-in
«for-in» walks through a sequence: a **range**, an array, a string, and more.
~~~swift
for rank in 1...3 {            // closed range: 1, 2, 3
    print("rank \(rank)")
}
for i in 0..<3 {               // half-open range: 0, 1, 2
    print(i, terminator: " ")
}
print()                        // just a newline
for file in "abc" {
    print(file, terminator: "")
}
print()                        // abc
~~~
- «a...b» includes b. «a..<b» stops just before b, perfect for counting from 0.
- If you do not need the loop value, write «_»: «for _ in 1...3 { print("tick") }».

### stride and reversed
~~~swift
for n in stride(from: 0, to: 10, by: 3) {
    print(n, terminator: " ")      // 0 3 6 9
}
print()
for n in (1...3).reversed() {
    print(n, terminator: " ")      // 3 2 1
}
print()
~~~
«stride(from:to:by:)» stops before «to»; «stride(from:through:by:)» can include it.

### while and repeat-while
~~~swift
var pawns = 8
while pawns > 5 {
    pawns -= 1
}
print(pawns)        // 5

var tries = 0
repeat {
    tries += 1
} while tries < 3
print(tries)        // 3
~~~
«repeat-while» always runs its body at least once, because it checks afterwards.

### break, continue and labels
«break» leaves a loop; «continue» skips to the next round. With nested loops you can **label** the outer loop and break out of both at once:
~~~swift
search: for rank in 1...8 {
    for file in 1...8 {
        if rank * file == 12 {
            print("found at \(file),\(rank)")   // found at 6,2
            break search
        }
    }
}
~~~`,
        m: ['Using 1...n when you meant 1..<n (or the reverse), which gives one round too many or too few.', 'Writing a C-style loop for (i = 0; i < n; i++); Swift removed it.', 'Forgetting to change the variable inside a while loop, which loops forever.', 'Building a range whose start is bigger than its end, such as 5...1, which crashes; use reversed() or stride.'],
        s: 'for-in loops over ranges (... includes the end, ..< excludes it), arrays and strings; stride steps by any amount, while checks first, repeat-while checks after, and labelled break or continue control nested loops.',
        p: { task: 'Print the eight files a to h on one line, then use stride to print the even ranks 2, 4, 6, 8, then count down from 3 to 1 with a while loop.' },
        q: [
          { k: 'out', code: R`var total = 0
for i in 1...4 {
    total += i
}
print(total)`, o: ['10', '6', '4', '15'], a: 0, e: '1 + 2 + 3 + 4 = 10; the closed range includes 4.' },
          { k: 'out', code: R`for i in 0..<5 where i % 2 == 0 {
    print(i, terminator: "")
}
print()`, o: ['024', '0246', '135', '01234'], a: 0, e: 'Half-open 0..<5 gives 0 to 4; the where clause keeps 0, 2 and 4.' },
          { k: 'mc', q: 'How many times does «for i in 1..<10» run?', o: ['9', '10', '11', '8'], a: 0, e: '1..<10 is 1 through 9.' },
          { k: 'mc', q: 'Which loop always runs its body at least once?', o: ['repeat-while', 'while', 'for-in', 'none of them'], a: 0, e: 'repeat-while checks its condition after the body.' },
          { k: 'fill', q: 'Step through 0, 5, 10, 15 (not 20).', code: R`for n in stride(from: 0, ___: 20, by: 5) { print(n) }`, a: ['to'], e: 'stride(from:to:by:) stops before the end value.' },
          { k: 'bug', code: R`var count = 3
while count > 0 {
    print(count)
    count += 1
}
print("Go!")`, a: 4, e: 'count grows instead of shrinking, so count > 0 stays true and the loop never ends (until the Int overflows and crashes).', fix: '    count -= 1' }
        ]
      },
      {
        t: 'Functions',
        b: R`
A **function** is a named, reusable block of code. You declare it with «func», list its parameters with types, and say what it returns after «->».

~~~swift
func pieceValue(name: String) -> Int {
    switch name {
    case "pawn": return 1
    case "knight", "bishop": return 3
    case "rook": return 5
    case "queen": return 9
    default: return 0
    }
}

print(pieceValue(name: "rook"))    // 5
~~~

### Argument labels
Swift calls read like sentences. Each parameter can have an **argument label** (used by the caller) and a **parameter name** (used inside). Write «_» for no label:
~~~swift
func move(from start: String, to end: String) {
    print("\(start) to \(end)")
}
move(from: "e2", to: "e4")         // e2 to e4

func square(_ n: Int) -> Int {
    n * n                           // one expression: return is optional
}
print(square(8))                   // 64
~~~

### Defaults and several results
Parameters can have **default values**, and a function can return a **tuple** to give back several values:
~~~swift
func greet(_ name: String, title: String = "Player") -> String {
    "\(title) \(name)"
}
print(greet("Ada"))                    // Player Ada
print(greet("Judit", title: "GM"))     // GM Judit

func minMax(_ a: Int, _ b: Int) -> (min: Int, max: Int) {
    a < b ? (a, b) : (b, a)
}
let result = minMax(9, 4)
print(result.min, result.max)          // 4 9
~~~

### Variadic and inout
- «_ numbers: Int...» accepts any number of Ints, which arrive as an array.
- Parameters are constants. To let a function change the caller's variable, mark it «inout» and pass it with «&»:
~~~swift
func addBonus(_ score: inout Int) {
    score += 10
}
var score = 50
addBonus(&score)
print(score)       // 60
~~~
Functions that return nothing have the type «Void» (an empty tuple «()»), so you can simply leave out «->».`,
        m: ['Leaving out argument labels when calling: move("e2", "e4") does not compile if the function declares labels.', 'Trying to change a parameter inside the function; parameters are constants unless marked inout.', 'Forgetting & when passing an inout argument.', 'Forgetting to return a value on every path of a function with a return type.'],
        s: 'func declares a function with typed parameters and an optional -> return type; argument labels make calls read like sentences (_ removes them), parameters can have defaults, tuples return several values, Int... is variadic and inout with & lets a function change a variable.',
        p: { task: 'Write func average(_ numbers: Int...) -> Double that returns the average of its arguments (0 when there are none), and call it with three ratings.', code: R`func average(_ numbers: Int...) -> Double {
    // numbers is an [Int]
    return 0
}

print(average(1500, 1600, 1700))` },
        q: [
          { k: 'out', code: R`func double(_ n: Int) -> Int {
    n * 2
}
print(double(double(3)))`, o: ['12', '6', '9', '36'], a: 0, e: 'double(3) is 6 and double(6) is 12.' },
          { k: 'out', code: R`func greet(_ name: String, title: String = "Player") -> String {
    "\(title) \(name)"
}
print(greet("Bo"))
print(greet("Mia", title: "IM"))`, o: ['Player Bo\nIM Mia', 'Bo Player\nMia IM', 'Player Bo\nPlayer Mia', 'title Bo\nIM Mia'], a: 0, e: 'The default title is used for Bo; Mia passes "IM" explicitly.' },
          { k: 'mc', q: 'In «func move(from start: String)», what is «from»?', o: ['The argument label used by callers', 'The parameter name used inside the function', 'The return type', 'A keyword'], a: 0, e: 'Callers write move(from: "e2"); inside, the value is called start.' },
          { k: 'mc', q: 'How do you let a function modify the caller\'s variable?', o: ['Mark the parameter inout and pass it with &', 'Declare the parameter with var', 'Return nothing', 'Use a global variable only'], a: 0, e: 'inout parameters are copied in and written back out.' },
          { k: 'fill', q: 'Remove the argument label so callers write square(5).', code: R`func square(___ n: Int) -> Int { n * n }`, a: ['_'], e: 'An underscore means "no argument label".' },
          { k: 'bug', code: R`func move(from start: String, to end: String) {
    print(start + "-" + end)
}
move("e2", "e4")`, a: 4, e: 'The function declares labels, so the call must use them.', fix: 'move(from: "e2", to: "e4")' }
        ]
      },
      {
        t: 'Scope and guard',
        b: R`
**Scope** is the part of the code where a name exists. In Swift, a name lives from where it is declared to the end of the braces «{ }» around it.

~~~swift
let boardSize = 8                 // top level: visible below in this file

func countSquares() -> Int {
    let total = boardSize * boardSize     // total exists only inside this function
    return total
}

print(countSquares())             // 64
// print(total)                   // error: cannot find 'total' in scope

for i in 1...2 {
    let doubled = i * 2           // a new doubled every time round
    print(doubled)                // 2, then 4
}
~~~

### Shadowing
An inner scope may declare a name that already exists outside. The inner one **shadows** (hides) the outer one until its braces end:
~~~swift
let colour = "white"
do {
    let colour = "black"          // a different constant
    print(colour)                 // black
}
print(colour)                     // white
~~~
A «do { }» block simply makes a new scope. Shadowing is legal but can confuse readers, so use it with care.

### guard: leave early
«guard» checks something that **must** be true for the rest of the code to make sense. If it is false, the «else» block runs, and it **must leave** the current scope: with «return», «break», «continue» or «throw».
~~~swift
func describe(rank: Int) -> String {
    guard rank >= 1 && rank <= 8 else {
        return "not a rank"
    }
    // from here on, rank is known to be 1...8
    return rank == 1 || rank == 8 ? "back rank" : "rank \(rank)"
}

print(describe(rank: 9))    // not a rank
print(describe(rank: 8))    // back rank
print(describe(rank: 4))    // rank 4
~~~
Guards keep the "happy path" at the left edge instead of nesting it deeper and deeper inside «if» blocks. They shine with optionals, as the next lesson shows.`,
        m: ['Using a variable outside the braces where it was declared.', 'Writing a guard whose else block does not exit; the compiler insists on return, break, continue or throw.', 'Confusing guard with if: guard runs its else when the condition is false.', 'Accidentally shadowing an outer variable and then wondering why the outer one never changed.'],
        s: 'A name exists from its declaration to the end of its enclosing braces; inner names can shadow outer ones; guard condition else { exit } checks preconditions and keeps the main path unindented.',
        p: { task: 'Write func safeDivide(_ a: Int, by b: Int) -> Int that uses guard to return 0 when b is 0, and otherwise returns a / b.', code: R`func safeDivide(_ a: Int, by b: Int) -> Int {
    // guard here
    return a / b
}
print(safeDivide(10, by: 0))
print(safeDivide(10, by: 3))` },
        q: [
          { k: 'out', code: R`let x = 1
do {
    let x = 2
    print(x)
}
print(x)`, o: ['2\n1', '1\n1', '2\n2', '1\n2'], a: 0, e: 'The inner x shadows the outer one only inside the do block.' },
          { k: 'out', code: R`func check(_ n: Int) -> String {
    guard n > 0 else { return "no" }
    return "yes"
}
print(check(0), check(5))`, o: ['no yes', 'yes no', 'no no', 'yes yes'], a: 0, e: 'For 0 the guard fails and returns "no"; for 5 the code continues to "yes".' },
          { k: 'mc', q: 'What must the else block of a guard do?', o: ['Leave the current scope, for example with return', 'Print an error', 'Nothing special', 'Run the rest of the function'], a: 0, e: 'The compiler requires guard\'s else to exit the scope.' },
          { k: 'mc', q: 'Where can a constant declared inside a for loop body be used?', o: ['Only inside that loop body', 'Anywhere in the file', 'Only after the loop', 'In every function'], a: 0, e: 'Its scope ends at the closing brace of the loop body.' },
          { k: 'fill', q: 'Exit early when the list is empty.', code: R`___ !moves.isEmpty else { return }`, a: ['guard'], e: 'guard condition else { ... } exits when the condition is false.' },
          { k: 'bug', code: R`func firstMove(_ moves: [String]) -> String {
    guard !moves.isEmpty else {
        print("no moves")
    }
    return moves[0]
}`, a: 3, e: 'A guard\'s else must exit the scope; printing is not enough. Return a value here.', fix: '        return "no moves"' }
        ]
      },
      {
        t: 'Optionals: values that might be missing',
        b: R`
Sometimes a value may be **missing**: a player with no rating yet, a dictionary key that is not there, text that is not a number. Swift models this with **optionals**. «Int?» means "an Int, or «nil»".

~~~swift
var rating: Int? = nil       // no rating yet
print(rating == nil)         // true
rating = 1500
print(rating ?? 0)           // 1500
~~~
You cannot use an «Int?» where an «Int» is needed. You must **unwrap** it first. This is the main way Swift prevents "null pointer" crashes that plague other languages.

### Ways to unwrap
~~~swift
let input = "42"

// 1. if let: run a block only when there is a value
if let number = Int(input) {
    print("Got \(number)")            // Got 42
} else {
    print("Not a number")
}

// 2. Shorthand (Swift 5.7+): if let name reuses the same name
let nickname: String? = "Magnus"
if let nickname {
    print("Hi, \(nickname)")          // Hi, Magnus
}

// 3. ?? gives a default value
let elo = Int("e4") ?? 1200
print(elo)                            // 1200
~~~

### guard let
«guard let» unwraps and keeps the value for **the rest of the scope**:
~~~swift
func lengthOfName(_ name: String?) -> Int {
    guard let name else { return 0 }
    return name.count
}
print(lengthOfName("Ada"), lengthOfName(nil))   // 3 0
~~~

### Optional chaining
«?.» calls a property or method only if the value exists; otherwise the whole expression becomes «nil»:
~~~swift
let opponent: String? = "Hikaru"
print(opponent?.count ?? 0)          // 6
let nobody: String? = nil
print(nobody?.uppercased() ?? "none")   // none
~~~

### Force unwrapping
«value!» says "I am sure there is a value". If you are wrong, the program **crashes**. Use it only when a nil would truly be a programmer error, and prefer the safer tools above.`,
        m: ['Force-unwrapping with ! just to silence the compiler, turning a compile error into a crash.', 'Forgetting that if let only unwraps inside its braces; use guard let to keep the value afterwards.', 'Printing an optional directly and getting Optional(5) instead of 5.', 'Comparing to null; Swift uses nil.'],
        s: 'An optional (T?) holds a value or nil and must be unwrapped before use: if let and guard let bind the value safely (shorthand if let x since Swift 5.7), ?? supplies a default, ?. chains safely, and ! force-unwraps at the risk of a crash.',
        p: { task: 'Write func parseRank(_ text: String) -> Int? that returns the number only if it is between 1 and 8, otherwise nil. Test it with "4", "9" and "x", printing the result with ?? -1.', code: R`func parseRank(_ text: String) -> Int? {
    guard let n = Int(text) else { return nil }
    // check the range
    return n
}` },
        q: [
          { k: 'out', code: R`let a: Int? = nil
let b: Int? = 5
print((a ?? 1) + (b ?? 1))`, o: ['6', '5', '2', 'nil'], a: 0, e: 'a is nil so it becomes 1; b is 5; 1 + 5 = 6.' },
          { k: 'out', code: R`let name: String? = "Bo"
if let name {
    print(name.count)
} else {
    print("none")
}`, o: ['2', 'none', 'Optional(2)', 'Bo'], a: 0, e: 'name has a value, so the shorthand if let unwraps it and prints its count.' },
          { k: 'mc', q: 'What does «String?» mean?', o: ['A String or nil', 'A String that is being asked about', 'A String that cannot be empty', 'A list of Strings'], a: 0, e: 'The question mark makes it an optional String.' },
          { k: 'mc', q: 'What happens when you force-unwrap (!) an optional that is nil?', o: ['The program crashes', 'It returns an empty value', 'It returns 0', 'The compiler skips the line'], a: 0, e: 'Force-unwrapping nil is a runtime trap.' },
          { k: 'mc', q: 'What is «nobody?.count» when nobody is a nil String?', o: ['nil', '0', 'a crash', 'an empty String'], a: 0, e: 'Optional chaining stops at nil and the whole expression is nil (of type Int?).' },
          { k: 'fill', q: 'Unwrap name for the rest of the function.', code: R`___ let name else { return }`, a: ['guard'], e: 'guard let keeps the unwrapped value available after the statement.' },
          { k: 'bug', code: R`let text = "12"
let n: Int? = Int(text)
let doubled = n * 2
print(doubled)`, a: 3, e: 'n is an optional, so it cannot be multiplied directly. Unwrap it first.', fix: 'let doubled = (n ?? 0) * 2' }
        ]
      },
      {
        t: 'Arrays',
        b: R`
An **array** is an ordered list of values of the **same type**. «[String]» is an array of Strings.

~~~swift
var moves = ["e4", "e5", "Nf3"]
moves.append("Nc6")
print(moves)              // ["e4", "e5", "Nf3", "Nc6"]
print(moves.count)        // 4
print(moves[0])           // e4  (indexes start at 0)
moves[1] = "c5"           // replace an element
print(moves.first ?? "")  // e4
print(moves.last ?? "")   // Nc6
print(moves.contains("c5"))   // true
moves.remove(at: 0)
print(moves)              // ["c5", "Nf3", "Nc6"]
~~~
- «first» and «last» return **optionals**, because the array might be empty. A plain «moves[i]» crashes if «i» is out of range.
- «isEmpty» is clearer and faster than «count == 0».
- An empty array needs its type: «var scores: [Int] = []» or «var scores = [Int]()».
- A «let» array can never change; a «var» array can grow and shrink.

### Looping and useful methods
~~~swift
let ratings = [1500, 2100, 1800]
for (index, r) in ratings.enumerated() {
    print("\(index + 1). \(r)")
}
print(ratings.sorted())                 // [1500, 1800, 2100]
print(ratings.max() ?? 0)               // 2100
print(ratings.reduce(0, +))             // 5400
print(ratings.firstIndex(of: 1800) ?? -1)   // 2
print(Array(ratings[0...1]))            // [1500, 2100]
~~~

### Arrays are values
Arrays are **value types**: assigning an array to a new name makes an independent copy (Swift only really copies when one of them changes, so this is cheap).
~~~swift
var a = [1, 2, 3]
var b = a
b.append(4)
print(a)        // [1, 2, 3]
print(b)        // [1, 2, 3, 4]
~~~`,
        m: ['Reading moves[moves.count]; the last valid index is count - 1.', 'Expecting first or last to give a plain value; they are optionals.', 'Declaring an empty array without a type: let x = [] does not compile.', 'Thinking var b = a shares the array with a; it is an independent copy.'],
        s: 'Arrays are ordered lists of one type, indexed from 0; append, remove(at:), contains, sorted, enumerated and reduce cover everyday needs; first/last/max return optionals, out-of-range indexes crash, and arrays are copied as values.',
        p: { task: 'Start with an empty [Int] of game scores, append five scores, print the highest, the total and the scores in descending order.', code: R`var scores: [Int] = []
// append five scores, then print max, total and sorted(by: >)` },
        q: [
          { k: 'out', code: R`var a = ["x", "y"]
a.append("z")
a.remove(at: 0)
print(a)`, o: ['["y", "z"]', '["x", "y"]', '["x", "z"]', '[y, z]'], a: 0, e: 'After append the array is x, y, z; removing index 0 leaves y and z. Arrays of strings print with quotes.' },
          { k: 'out', code: R`var a = [1, 2]
var b = a
b.append(3)
print(a.count, b.count)`, o: ['2 3', '3 3', '2 2', '3 2'], a: 0, e: 'Arrays are value types, so b is an independent copy.' },
          { k: 'mc', q: 'What does «[3, 1, 2].first» return?', o: ['Optional(3), an Int?', '3, a plain Int', '1', 'nil'], a: 0, e: 'first is optional because the array could be empty.' },
          { k: 'mc', q: 'What happens when you read «moves[10]» from an array with 3 elements?', o: ['The program crashes: Index out of range', 'It returns nil', 'It returns an empty string', 'It wraps round to index 1'], a: 0, e: 'Array subscripts are bounds-checked and trap when out of range.' },
          { k: 'fill', q: 'Add "Nf3" to the end of the array.', code: R`var moves = ["e4", "e5"]
moves.___("Nf3")`, a: ['append'], e: 'append adds one element at the end.' },
          { k: 'bug', code: R`let moves = ["e4", "e5"]
moves.append("Nf3")
print(moves)`, a: 1, e: 'A let array is immutable, so append is not allowed. Declare it with var.', fix: 'var moves = ["e4", "e5"]' }
        ]
      },
      {
        t: 'Dictionaries and sets',
        b: R`
### Dictionaries
A **dictionary** stores **key-value pairs**. «[String: Int]» maps String keys to Int values.
~~~swift
var values = ["pawn": 1, "knight": 3, "rook": 5]
values["queen"] = 9                    // add or update
print(values["rook"] ?? 0)             // 5
print(values["king"] ?? 0)             // 0  (missing key gives nil)
print(values["knight", default: 0])    // 3
print(values.count)                    // 4
values["pawn"] = nil                   // remove a key
print(values.keys.sorted())            // ["knight", "queen", "rook"]
~~~
Looking up a key returns an **optional**, because the key may be missing. The «default:» form gives a plain value instead.

**Order is not guaranteed.** A dictionary (and a set) may list its contents in a different order each time the program runs. When order matters, sort the keys first:
~~~swift
let wins = ["Ada": 3, "Bo": 5, "Cy": 1]
for name in wins.keys.sorted() {
    print("\(name): \(wins[name]!)")    // safe: the key came from the dictionary
}
// Ada: 3
// Bo: 5
// Cy: 1
~~~

### Counting with a dictionary
A classic problem-solving pattern: count how often each thing appears.
~~~swift
let pieces = ["P", "N", "P", "B", "P", "N"]
var counts: [String: Int] = [:]          // empty dictionary
for p in pieces {
    counts[p, default: 0] += 1
}
print(counts["P"]!, counts["N"]!, counts["B"]!)   // 3 2 1
~~~

### Sets
A **set** holds unique values with no order. It is very fast at answering "is this in here?".
~~~swift
var visited: Set<String> = ["e4", "d4"]
visited.insert("e4")                  // already there: no change
print(visited.count)                  // 2
print(visited.contains("d4"))         // true
let white: Set = [1, 2, 3]
let black: Set = [2, 3, 4]
print(white.intersection(black).sorted())   // [2, 3]
print(white.union(black).sorted())          // [1, 2, 3, 4]
~~~`,
        m: ['Relying on dictionary or set order; it can change from run to run, so sort when order matters.', 'Treating dict[key] as a plain value; it is optional.', 'Writing [] for an empty dictionary; use [:] (with a type).', 'Using an array and contains for big membership tests when a Set is far faster.'],
        s: 'Dictionaries map keys to values; lookups return optionals (or use default:), assigning nil removes a key, and [:] is the empty dictionary. Sets keep unique values and do fast contains, union and intersection. Neither keeps an order, so sort before printing.',
        p: { task: 'Count the letters in "checkmate" with a [Character: Int] dictionary and print each letter with its count in alphabetical order.', code: R`var counts: [Character: Int] = [:]
for ch in "checkmate" {
    // count it
}
// print in sorted order` },
        q: [
          { k: 'out', code: R`var d = ["a": 1]
d["b"] = 2
d["a"] = 10
print(d["a"]! + d["b"]!)`, o: ['12', '3', '11', 'nil'], a: 0, e: 'd["a"] was updated to 10, and 10 + 2 = 12.' },
          { k: 'out', code: R`var s: Set = [1, 2, 2, 3, 3, 3]
s.insert(3)
print(s.count)`, o: ['3', '6', '7', '4'], a: 0, e: 'A set keeps only unique values: 1, 2 and 3.' },
          { k: 'mc', q: 'What does «values["king"]» return if "king" is not a key?', o: ['nil', '0', 'a crash', 'an empty string'], a: 0, e: 'Dictionary lookups return an optional, which is nil for a missing key.' },
          { k: 'mc', q: 'Why should you sort a dictionary\'s keys before printing them in a report?', o: ['Dictionary order is not guaranteed and may change between runs', 'Sorting makes lookups faster', 'Unsorted keys cannot be printed', 'Keys are always reversed'], a: 0, e: 'Swift randomises hashing per process, so iteration order can vary.' },
          { k: 'fill', q: 'Count without unwrapping by giving a default.', code: R`counts[piece, ___: 0] += 1`, a: ['default'], e: 'The default: subscript returns the default when the key is missing, and can be updated in place.' },
          { k: 'bug', code: R`var scores = ["Ada": 3]
let bo: Int = scores["Bo"]
print(bo)`, a: 2, e: 'A dictionary lookup returns Int?, which cannot be stored in an Int. Supply a default.', fix: 'let bo: Int = scores["Bo"] ?? 0' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`var total = 0
for n in stride(from: 10, through: 0, by: -5) {
    total += n
}
print(total)`, o: ['15', '10', '30', '0'], a: 0, e: 'through includes the end: 10 + 5 + 0 = 15.' },
      { k: 'out', code: R`let grade = 72
switch grade {
case 90...:
    print("A")
case 70..<90:
    print("B")
default:
    print("C")
}`, o: ['B', 'A', 'C', 'B\nC'], a: 0, e: '72 is in 70..<90 and there is no fall-through.' },
      { k: 'out', code: R`func f(_ x: Int, _ y: Int = 10) -> Int {
    x + y
}
print(f(1), f(1, 2))`, o: ['11 3', '3 11', '11 11', '1 3'], a: 0, e: 'Without a second argument y defaults to 10.' },
      { k: 'out', code: R`let words = ["rook", "pawn", "king"]
print(words.sorted().first ?? "")`, o: ['king', 'rook', 'pawn', 'Optional("king")'], a: 0, e: 'Sorted alphabetically the list starts with "king", and ?? unwraps it.' },
      { k: 'out', code: R`var i = 0
repeat {
    i += 2
} while i < 5
print(i)`, o: ['6', '4', '5', '2'], a: 0, e: 'i goes 2, 4, 6; at 6 the condition i < 5 is false.' },
      { k: 'mc', q: 'Which keyword exits a nested loop all at once when used with a label?', o: ['break', 'continue', 'return only', 'fallthrough'], a: 0, e: 'break outer leaves the loop labelled outer.' },
      { k: 'mc', q: 'Which collection is best for checking quickly whether a square has been visited?', o: ['Set<String>', '[String]', 'String', '(String, String)'], a: 0, e: 'Sets check membership in roughly constant time.' },
      { k: 'mc', q: 'What is the type of «["a": 1, "b": 2]»?', o: ['[String: Int]', '[Int: String]', '[String]', 'Set<String>'], a: 0, e: 'String keys map to Int values.' },
      { k: 'mc', q: 'What does «guard let x = maybe else { return }» give you?', o: ['An unwrapped x usable for the rest of the scope', 'An optional x usable only in the else block', 'A crash if maybe is nil', 'A copy of maybe that is still optional'], a: 0, e: 'guard let binds the value for everything after the guard.' },
      { k: 'fill', q: 'Make a half-open range from 0 up to but not including 8.', code: R`for i in 0___8 { print(i) }`, a: ['..<'], e: '..< excludes the upper bound.' },
      { k: 'fill', q: 'Pass the variable so the function can change it.', code: R`func reset(_ n: inout Int) { n = 0 }
var moves = 40
reset(___moves)`, a: ['&'], e: 'inout arguments are passed with an ampersand.' },
      { k: 'bug', code: R`let names = ["Ada", "Bo"]
for i in 0...names.count {
    print(names[i])
}`, a: 2, e: '0...names.count includes 2, which is out of range. Use a half-open range.', fix: 'for i in 0..<names.count {' },
      { k: 'bug', code: R`func value(of piece: String) -> Int {
    if piece == "queen" {
        return 9
    }
    return "0"
}`, a: 5, e: 'The function promises an Int, but "0" is a String, so it does not compile.', fix: '    return 0' },
      { k: 'out', code: R`let nick: String? = nil
print(nick?.count ?? -1)`, o: ['-1', '0', 'nil', 'Optional(-1)'], a: 0, e: 'Optional chaining on nil gives nil, and ?? replaces it with -1.' }
    ]
  });
})();
