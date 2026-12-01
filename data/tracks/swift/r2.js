/* Swift — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('swift', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Structs and tuples',
        b: R`
### Tuples
A **tuple** groups a few values together without declaring a new type. Its parts can have names:
~~~swift
let square = (file: "e", rank: 4)
print(square.file, square.rank)      // e 4
let (f, r) = square                  // destructure into two constants
print("\(f)\(r)")                    // e4
~~~
Tuples are great for quick, local results, such as returning two values from a function. For anything that lives longer or has behaviour, use a struct.

### Structs
A **struct** defines your own type with **stored properties** and **methods**. Swift gives every struct a free *memberwise initialiser*:
~~~swift
struct Square {
    var file: Character
    var rank: Int

    // computed property: worked out each time, not stored
    var name: String { "\(file)\(rank)" }

    var isLight: Bool {
        let fileNumber = Int(file.asciiValue! - Character("a").asciiValue!) + 1
        return (fileNumber + rank) % 2 == 1
    }

    // a method that changes the struct must be marked mutating
    mutating func moveUp() {
        rank += 1
    }
}

var sq = Square(file: "e", rank: 4)
print(sq.name)          // e4
print(sq.isLight)       // true
sq.moveUp()
print(sq)               // Square(file: "e", rank: 5)
~~~

### Structs are value types
Assigning a struct copies it. Changing the copy never affects the original. This makes structs predictable and safe to share, and it is why most Swift types, including «Int», «String», «Array» and «Dictionary», are structs.
~~~swift
struct Score { var points = 0 }
var a = Score()
var b = a
b.points = 10
print(a.points, b.points)    // 0 10

let fixed = Score(points: 3)
// fixed.points = 4          // error: cannot assign to property: 'fixed' is a 'let' constant
~~~
A «let» struct is completely frozen, even its «var» properties. You can also add your own «init», static properties («static let maxRank = 8») and conform to protocols, which later lessons cover.`,
        m: ['Forgetting mutating on a struct method that changes a property.', 'Expecting a change to a copied struct to show up in the original.', 'Trying to change a property of a struct stored in a let constant.', 'Using a long tuple where a named struct would be clearer.'],
        s: 'Tuples group a few values quickly; structs define real types with stored and computed properties and methods, get a free memberwise initialiser, need mutating for changing methods, and are copied on assignment.',
        p: { task: 'Define struct Player with name and rating, a computed property title that returns "GM" for 2500+ and "Player" otherwise, and a mutating func win() that adds 10 to the rating.', code: R`struct Player {
    var name: String
    var rating: Int
    // title and win() here
}

var p = Player(name: "Ada", rating: 2495)
p.win()
print(p.title)` },
        q: [
          { k: 'out', code: R`struct Counter {
    var value = 0
    mutating func tick() { value += 1 }
}
var a = Counter()
a.tick()
var b = a
b.tick()
print(a.value, b.value)`, o: ['1 2', '2 2', '1 1', '0 2'], a: 0, e: 'b is a copy of a taken after the first tick; only b ticks again.' },
          { k: 'out', code: R`let move = (piece: "N", to: "f3")
let (p, t) = move
print(p + t, move.to)`, o: ['Nf3 f3', 'N f3 f3', 'Nf3 to', 'pt f3'], a: 0, e: 'Destructuring gives p = "N" and t = "f3"; move.to is "f3".' },
          { k: 'mc', q: 'Why must some struct methods be marked «mutating»?', o: ['Because they change the struct\'s own stored properties', 'Because they return a value', 'Because they are static', 'Because they are slow'], a: 0, e: 'Struct methods cannot modify self unless marked mutating.' },
          { k: 'mc', q: 'What does Swift generate for free for a struct with stored properties?', o: ['A memberwise initialiser', 'A database table', 'A subclass', 'A deinitialiser'], a: 0, e: 'Square(file:rank:) is created automatically.' },
          { k: 'fill', q: 'Make this a computed property.', code: R`struct Square {
    var file: String
    var rank: Int
    var name: String ___ file + String(rank) }
}`, a: ['{'], e: 'A computed property has a body in braces after its type.' },
          { k: 'bug', code: R`struct Clock {
    var seconds = 0
    func tick() {
        seconds += 1
    }
}`, a: 3, e: 'A struct method that changes a stored property must be marked mutating.', fix: '    mutating func tick() {' }
        ]
      },
      {
        t: 'Enums with associated values',
        b: R`
An **enum** (enumeration) lists a fixed set of cases. Swift enums are far richer than named numbers.

~~~swift
enum Colour {
    case white, black

    var opposite: Colour {
        self == .white ? .black : .white
    }
}

var turn = Colour.white
turn = turn.opposite
print(turn)                   // black
if turn == .black {           // the type is known, so .black is enough
    print("Black to move")
}
~~~

### Raw values and CaseIterable
An enum can carry a fixed **raw value** for each case (all different), and «CaseIterable» gives you «allCases»:
~~~swift
enum Rank: Int {
    case first = 1, second, third     // Int raw values count up: 1, 2, 3
}
print(Rank.third.rawValue)              // 3

enum Piece: String, CaseIterable {
    case pawn, knight, bishop, rook, queen, king   // raw values default to the names
}
print(Piece.rook.rawValue)               // rook
print(Piece(rawValue: "queen") != nil)   // true
print(Piece(rawValue: "dragon") == nil)  // true
print(Piece.allCases.count)              // 6
~~~
«Piece(rawValue:)» returns an optional, since the text might not match a case.

### Associated values
Each case can carry its own extra data. This models "one of several shapes" perfectly:
~~~swift
enum Move {
    case normal(from: String, to: String)
    case castle(kingside: Bool)
    case resign
}

func describe(_ move: Move) -> String {
    switch move {
    case let .normal(from, to):
        return "\(from) to \(to)"
    case .castle(let kingside):
        return kingside ? "O-O" : "O-O-O"
    case .resign:
        return "resigns"
    }
}

print(describe(.normal(from: "e2", to: "e4")))   // e2 to e4
print(describe(.castle(kingside: false)))        // O-O-O
~~~
Notice there is no «default»: the switch lists every case, so it is exhaustive. If you add a new case later, the compiler points at every switch you must update. That is one of Swift's best safety features. Swift's own «Optional» is just an enum with two cases, «.some(value)» and «.none».`,
        m: ['Adding a default to every enum switch, which hides the compiler warning when a new case is added.', 'Forgetting that init(rawValue:) returns an optional.', 'Giving two cases the same raw value; raw values must be unique.', 'Using strings like "white"/"black" everywhere instead of an enum the compiler can check.'],
        s: 'Enums list a fixed set of cases, can have methods and computed properties, can carry unique raw values (with init(rawValue:) returning an optional), can be CaseIterable, and can attach different associated values to each case; switches over enums must be exhaustive.',
        p: { task: 'Create enum GameResult with cases win, loss, draw and a case timeout(winner: String). Write a function that returns the points (1, 0, 0.5, and 1 for timeout) as a Double using a switch with no default.' },
        q: [
          { k: 'out', code: R`enum Light: String {
    case red, amber, green
}
print(Light.amber.rawValue)
print(Light(rawValue: "blue") == nil)`, o: ['amber\ntrue', 'amber\nfalse', '1\ntrue', 'Light.amber\ntrue'], a: 0, e: 'String raw values default to the case name; "blue" is not a case, so init returns nil.' },
          { k: 'out', code: R`enum Shape {
    case square(side: Int)
    case rect(w: Int, h: Int)
}
let s = Shape.rect(w: 3, h: 4)
switch s {
case .square(let side):
    print(side * side)
case let .rect(w, h):
    print(w * h)
}`, o: ['12', '7', '9', '16'], a: 0, e: 'The rect case binds w = 3 and h = 4, and prints 3 * 4.' },
          { k: 'mc', q: 'Why is it often better to avoid «default» when switching over your own enum?', o: ['The compiler will then flag every switch that misses a newly added case', 'default is slower', 'default is not allowed with enums', 'It makes raw values unique'], a: 0, e: 'Exhaustive switches turn a forgotten case into a compile error.' },
          { k: 'mc', q: 'What does «Piece(rawValue: "x")» return?', o: ['An optional Piece (nil if no case matches)', 'A Piece, or a crash', 'A String', 'Always the first case'], a: 0, e: 'The failable initialiser returns Piece?.' },
          { k: 'fill', q: 'Give the enum an allCases list.', code: R`enum Colour: ___ { case white, black }`, a: ['CaseIterable'], e: 'Conforming to CaseIterable synthesises allCases.' },
          { k: 'bug', code: R`enum Colour { case white, black }
let c = Colour.white
switch c {
case .white:
    print("White moves first")
case black:
    print("Black waits")
}`, a: 6, e: 'Enum cases in a pattern need the leading dot (or the type name); plain black is an unknown name.', fix: 'case .black:' }
        ]
      },
      {
        t: 'Classes and reference semantics',
        b: R`
A **class** looks like a struct but behaves differently: it is a **reference type**. Assigning a class instance does not copy it; both names point to the **same object**.

~~~swift
class Clock {
    var seconds: Int

    init(seconds: Int) {        // classes need their own init
        self.seconds = seconds
    }

    func tick() {               // no mutating needed in a class
        seconds -= 1
    }
}

let a = Clock(seconds: 300)
let b = a                       // b refers to the same clock
b.tick()
print(a.seconds)                // 299
print(a === b)                  // true: the very same object
~~~
Notice «a» is a «let», yet the clock changed. «let» only fixes which object the name points to, not the object's contents.

### Inheritance
Classes can **inherit** from one parent class and **override** its methods. «final» stops further subclassing:
~~~swift
class Piece {
    let symbol: String
    init(symbol: String) { self.symbol = symbol }
    func describe() -> String { "a piece \(symbol)" }
}

final class Knight: Piece {
    init() { super.init(symbol: "N") }
    override func describe() -> String { "a knight that jumps" }
}

let pieces: [Piece] = [Piece(symbol: "?"), Knight()]
for p in pieces {
    print(p.describe())
}
// a piece ?
// a knight that jumps
~~~

### deinit
A class can run code when its object is destroyed. Swift frees an object as soon as nothing refers to it any more (Rank 4 explains this *Automatic Reference Counting* in depth):
~~~swift
class Game {
    init() { print("game starts") }
    deinit { print("game over") }
}
var g: Game? = Game()     // game starts
g = nil                   // game over
~~~

### Struct or class?
The Swift community's advice: **start with a struct**. Choose a class when you need shared identity (one object that many parts of the program see change), inheritance, «deinit», or when a framework requires it (for example many UIKit types).`,
        m: ['Expecting var b = a to copy a class instance; both names share one object.', 'Thinking a let class instance cannot change; only the reference is constant.', 'Forgetting to write an init for a class with non-optional stored properties.', 'Forgetting override when replacing a parent method; the compiler requires it.'],
        s: 'Classes are reference types: assignment shares one object, === checks identity, let freezes only the reference, init is required, and they support inheritance, override, final and deinit. Prefer structs unless you need shared identity or inheritance.',
        p: { task: 'Write a class BankAccount with a balance and a deposit(_:) method. Assign it to a second constant, deposit through the second name, and print the balance through the first to see reference semantics.' },
        q: [
          { k: 'out', code: R`class Box { var n = 1 }
let x = Box()
let y = x
y.n = 5
print(x.n)`, o: ['5', '1', '6', 'error'], a: 0, e: 'x and y refer to the same Box instance.' },
          { k: 'out', code: R`struct S { var n = 1 }
class C { var n = 1 }
var s1 = S(); var s2 = s1; s2.n = 9
let c1 = C(); let c2 = c1; c2.n = 9
print(s1.n, c1.n)`, o: ['1 9', '9 9', '1 1', '9 1'], a: 0, e: 'The struct was copied; the class instance was shared.' },
          { k: 'mc', q: 'What does the === operator check?', o: ['Whether two references point to the same object', 'Whether two values are equal', 'Whether two types are equal', 'Whether an optional is nil'], a: 0, e: '=== is the identity operator for class instances.' },
          { k: 'mc', q: 'What does «final class» mean?', o: ['No other class can inherit from it', 'Its properties cannot change', 'It is destroyed at the end of the program', 'It cannot have methods'], a: 0, e: 'final prevents subclassing (and allows some optimisations).' },
          { k: 'fill', q: 'Replace the parent class method.', code: R`class Rook: Piece {
    ___ func describe() -> String { "a rook" }
}`, a: ['override'], e: 'Overriding a superclass method requires the override keyword.' },
          { k: 'bug', code: R`class Player {
    var name: String
    var rating: Int
    init(name: String) { self.name = name }
}
let p = Player(name: "Ada")`, a: 4, e: 'A class initialiser must give every stored property a value before it finishes; rating is never set.', fix: '    init(name: String) { self.name = name; self.rating = 0 }' }
        ]
      },
      {
        t: 'Error handling',
        b: R`
Some operations can fail in ways the caller should handle: a file is missing, a move is illegal, a network is down. Swift uses **throwing functions** for that.

~~~swift
enum MoveError: Error {
    case offBoard
    case occupied(by: String)
}

func move(to square: Int, occupant: String?) throws -> String {
    guard (0..<64).contains(square) else {
        throw MoveError.offBoard
    }
    if let occupant {
        throw MoveError.occupied(by: occupant)
    }
    return "moved to \(square)"
}
~~~
- Any type that conforms to «Error» can be thrown; enums are the usual choice.
- A function that can throw is marked «throws», and every call must be marked «try».

### do, try, catch
~~~swift
enum MoveError: Error {
    case offBoard
    case occupied(by: String)
}

func check(_ square: Int) throws -> Int {
    guard square >= 0 && square < 64 else { throw MoveError.offBoard }
    if square == 4 { throw MoveError.occupied(by: "king") }
    return square
}

for sq in [12, 70, 4] {
    do {
        let ok = try check(sq)
        print("ok \(ok)")
    } catch MoveError.offBoard {
        print("off the board")
    } catch MoveError.occupied(let piece) {
        print("blocked by \(piece)")
    } catch {
        print("other error: \(error)")   // 'error' is provided automatically
    }
}
// ok 12
// off the board
// blocked by king
~~~

### try? and try!
- «try?» turns the result into an optional: «nil» if it threw. Handy when you do not care why it failed.
- «try!» says "this cannot fail". If it does, the program crashes. Use it rarely.
~~~swift
func parse(_ s: String) throws -> Int {
    guard let n = Int(s) else { throw ParseError.notANumber }
    return n
}
enum ParseError: Error { case notANumber }

print((try? parse("7")) ?? -1)     // 7
print((try? parse("x")) ?? -1)     // -1
~~~

### Typed throws (Swift 6)
Swift 6 lets a function say exactly which error type it throws: «func check(_ s: Int) throws(MoveError) -> Int». Inside «catch», «error» then has that type, so you can switch over it without a fallback. Plain «throws» is still the common default.

### Result
«Result<Success, Failure>» stores either a value or an error, which is useful when you need to keep a result for later: «let r: Result<Int, MoveError> = .success(5)».`,
        m: ['Calling a throwing function without try; it does not compile.', 'Using try! in production code where failure is possible, which crashes the app.', 'Catching every error and ignoring it silently with an empty catch block.', 'Forgetting that try? needs brackets when combined with ??, for example (try? f()) ?? 0.'],
        s: 'Errors are types conforming to Error (usually enums); throwing functions are marked throws and called with try inside do/catch; catch clauses can match specific cases; try? converts to an optional and try! crashes on failure. Swift 6 adds typed throws, and Result stores an outcome for later.',
        p: { task: 'Write enum RatingError: Error { case negative, tooHigh } and func validate(_ r: Int) throws -> Int. Call it for -5, 1500 and 4000 inside do/catch and print a message for each case.' },
        q: [
          { k: 'out', code: R`enum E: Error { case bad }
func f(_ x: Int) throws -> Int {
    if x < 0 { throw E.bad }
    return x * 2
}
do {
    print(try f(3))
    print(try f(-1))
    print(try f(5))
} catch {
    print("caught")
}`, o: ['6\ncaught', '6\ncaught\n10', 'caught', '6\n-2\n10'], a: 0, e: 'f(3) prints 6; f(-1) throws, so control jumps to catch and f(5) never runs.' },
          { k: 'out', code: R`enum E: Error { case bad }
func f() throws -> Int { throw E.bad }
let r = (try? f()) ?? 0
print(r)`, o: ['0', 'nil', 'bad', 'crash'], a: 0, e: 'try? turns the thrown error into nil, and ?? replaces it with 0.' },
          { k: 'mc', q: 'What must every call to a throwing function be marked with?', o: ['try (or try? / try!)', 'await', 'throws', 'catch'], a: 0, e: 'Swift makes possible failure visible at the call site with try.' },
          { k: 'mc', q: 'Which Swift 6 feature lets a function declare the exact error type it throws?', o: ['Typed throws, such as throws(MoveError)', 'Checked exceptions', 'rethrows', 'Result builders'], a: 0, e: 'SE-0413 typed throws arrived in Swift 6.' },
          { k: 'fill', q: 'Mark the function as able to throw.', code: R`func load(name: String) ___ -> String {
    throw LoadError.missing
}`, a: ['throws'], e: 'throws goes before the return arrow.' },
          { k: 'bug', code: R`enum E: Error { case bad }
func risky() throws -> Int { throw E.bad }
do {
    let x = risky()
    print(x)
} catch {
    print("failed")
}`, a: 4, e: 'A throwing call must be marked with try, even inside do.', fix: '    let x = try risky()' }
        ]
      },
      {
        t: 'Closures and higher-order functions',
        b: R`
A **closure** is a block of code you can store in a variable and pass around, like a function without a name.

~~~swift
let double = { (n: Int) -> Int in
    n * 2
}
print(double(21))        // 42
~~~
Everything before «in» is the parameter list and return type; after «in» comes the body.

### Higher-order functions
Functions that take closures let you work on whole collections in one line:
~~~swift
let ratings = [1500, 2100, 1800, 2450]

let strong = ratings.filter { $0 >= 2000 }       // keep matching items
let bonus = ratings.map { $0 + 50 }               // transform every item
let total = ratings.reduce(0) { $0 + $1 }         // combine into one value
let names = ["Bo", "ada", "Cy"].sorted { $0.lowercased() < $1.lowercased() }

print(strong)     // [2100, 2450]
print(bonus)      // [1550, 2150, 1850, 2500]
print(total)      // 7850
print(names)      // ["ada", "Bo", "Cy"]
~~~
Swift lets you shorten closures step by step:
- The types can be inferred from context.
- A single expression returns its value automatically.
- «$0», «$1» name the arguments without declaring them.
- If the closure is the **last argument**, write it after the brackets: a **trailing closure**. If it is the only argument, drop the brackets entirely.

«compactMap» transforms and throws away «nil» results, which is perfect for parsing:
~~~swift
let raw = ["4", "x", "8"]
print(raw.compactMap { Int($0) })        // [4, 8]
~~~

### Capturing values
A closure **captures** variables from the scope around it and keeps them alive:
~~~swift
func makeCounter() -> () -> Int {
    var count = 0
    return {
        count += 1
        return count
    }
}
let next = makeCounter()
print(next(), next(), next())      // 1 2 3
~~~
The type «() -> Int» means "a function taking nothing and returning an Int". When a closure is stored and called later (for example after a network request), its parameter is marked «@escaping»; you will see that in completion handlers.`,
        m: ['Forgetting the in keyword between the parameters and the body of a full closure.', 'Using map when you mean filter, or forgetting that map always returns the same number of items.', 'Writing very long $0/$1 closures that are hard to read; name the parameters when the body grows.', 'Not realising that a closure keeps captured variables alive (which matters for memory, covered in Rank 4).'],
        s: 'Closures are unnamed functions you can store and pass; map, filter, reduce, sorted(by:) and compactMap take closures; shorthand $0, implicit returns and trailing closures keep them short; closures capture surrounding variables.',
        p: { task: 'From the array ["e4", "Nf3", "x", "Bb5", "O-O"], use filter to keep moves of exactly 3 characters, map to uppercase them, and print the result.', code: R`let moves = ["e4", "Nf3", "x", "Bb5", "O-O"]
// filter, then map, then print` },
        q: [
          { k: 'out', code: R`let nums = [1, 2, 3, 4, 5]
let r = nums.filter { $0 % 2 == 1 }.map { $0 * 10 }
print(r)`, o: ['[10, 30, 50]', '[20, 40]', '[10, 20, 30, 40, 50]', '[1, 3, 5]'], a: 0, e: 'filter keeps 1, 3, 5; map multiplies each by 10.' },
          { k: 'out', code: R`func makeAdder(_ step: Int) -> (Int) -> Int {
    return { $0 + step }
}
let addFive = makeAdder(5)
print(addFive(10), addFive(1))`, o: ['15 6', '10 1', '5 5', '15 15'], a: 0, e: 'The closure captured step = 5 and adds it to each argument.' },
          { k: 'mc', q: 'What does «compactMap» do?', o: ['Transforms each element and drops nil results', 'Sorts and removes duplicates', 'Joins arrays together', 'Counts the elements'], a: 0, e: 'compactMap is map followed by removing nils.' },
          { k: 'mc', q: 'What is a trailing closure?', o: ['A closure written after the call\'s brackets when it is the last argument', 'A closure that runs last in the program', 'A closure that returns nothing', 'A closure stored in a global variable'], a: 0, e: 'nums.map { $0 * 2 } uses trailing closure syntax.' },
          { k: 'fill', q: 'Add all numbers together.', code: R`let total = [3, 4, 5].___(0, +)`, a: ['reduce'], e: 'reduce combines elements with a starting value and an operation.' },
          { k: 'bug', code: R`let square = { (n: Int) -> Int
    n * n
}
print(square(4))`, a: 1, e: 'A closure with a parameter list needs the in keyword before its body.', fix: 'let square = { (n: Int) -> Int in' }
        ]
      },
      {
        t: 'Files and JSON with Codable',
        b: R`
Real programs save and load data. Swift's **Foundation** library (on Apple platforms and, as swift-corelibs-foundation / swift-foundation, on Linux and Windows) handles files, and the **Codable** protocol turns your types into JSON and back.

### Reading and writing text files
~~~swift
import Foundation

let url = FileManager.default.temporaryDirectory.appendingPathComponent("moves.txt")

do {
    try "e4\ne5\nNf3\n".write(to: url, atomically: true, encoding: .utf8)
    let text = try String(contentsOf: url, encoding: .utf8)
    let moves = text.split(separator: "\n")
    print(moves.count)                    // 3
    print(FileManager.default.fileExists(atPath: url.path))   // true
    try FileManager.default.removeItem(at: url)
} catch {
    print("File problem: \(error)")
}
~~~
File operations **throw**, because the disk can be full, the file can be missing or permission can be denied. «atomically: true» writes to a temporary file first and then swaps it in, so a crash never leaves half a file. On iOS, apps can only write inside their own sandbox, such as the Documents folder.

### JSON with Codable
Mark a type «Codable» and Swift writes the encoding code for you:
~~~swift
import Foundation

struct Player: Codable {
    let name: String
    let rating: Int
    let titles: [String]
}

let ada = Player(name: "Ada", rating: 2100, titles: ["CM"])

do {
    let encoder = JSONEncoder()
    encoder.outputFormatting = [.sortedKeys]       // stable key order
    let data = try encoder.encode(ada)
    print(String(decoding: data, as: UTF8.self))
    // {"name":"Ada","rating":2100,"titles":["CM"]}

    let json = #"{"name":"Bo","rating":1850,"titles":[]}"#
    let bo = try JSONDecoder().decode(Player.self, from: Data(json.utf8))
    print(bo.name, bo.rating)                       // Bo 1850
} catch {
    print("JSON problem: \(error)")
}
~~~
- «#"…"#» is a **raw string**: quotes inside it need no escaping.
- If the JSON is missing a key, or a value has the wrong type, decoding **throws** a «DecodingError» that says which key failed.
- When JSON names differ from yours (such as «first_name»), add a «CodingKeys» enum or set «decoder.keyDecodingStrategy = .convertFromSnakeCase».
- Make a property optional («let title: String?») when the key may be missing.`,
        m: ['Forgetting import Foundation, so FileManager, JSONEncoder and Data are not found.', 'Calling throwing file or JSON functions without try and do/catch.', 'Declaring a property non-optional when the JSON key is sometimes missing, so decoding fails.', 'Assuming JSON keys come out in a fixed order without setting .sortedKeys.'],
        s: 'Foundation reads and writes files with throwing APIs such as String(contentsOf:) and write(to:atomically:encoding:); Codable types convert to and from JSON with JSONEncoder and JSONDecoder, which throw clear errors when the data does not match.',
        p: { task: 'Define struct Game: Codable with white, black and result. Encode an array of two games to JSON, write it to a file in the temporary directory, read it back, decode it, and print the number of games.' },
        q: [
          { k: 'out', code: R`import Foundation
struct P: Codable { let name: String; let age: Int }
let json = #"{"name":"Mia","age":11}"#
let p = try! JSONDecoder().decode(P.self, from: Data(json.utf8))
print(p.name, p.age + 1)`, o: ['Mia 12', 'Mia 11', 'name 12', 'Optional("Mia") 12'], a: 0, e: 'Decoding fills name and age from the JSON; 11 + 1 = 12.' },
          { k: 'out', code: R`import Foundation
struct S: Codable { let b: Int; let a: Int }
let e = JSONEncoder()
e.outputFormatting = [.sortedKeys]
print(String(decoding: try! e.encode(S(b: 2, a: 1)), as: UTF8.self))`, o: ['{"a":1,"b":2}', '{"b":2,"a":1}', '{a:1,b:2}', 'S(b: 2, a: 1)'], a: 0, e: '.sortedKeys orders the keys alphabetically.' },
          { k: 'mc', q: 'What does conforming to Codable give a struct?', o: ['Automatic encoding to and decoding from formats like JSON', 'A database connection', 'Thread safety', 'A user interface'], a: 0, e: 'Codable = Encodable & Decodable, synthesised by the compiler.' },
          { k: 'mc', q: 'What happens if the JSON lacks a key for a non-optional property?', o: ['decode throws a DecodingError', 'The property becomes nil', 'The property becomes 0', 'The key is ignored silently'], a: 0, e: 'Missing required keys are decoding errors.' },
          { k: 'fill', q: 'Turn a Codable value into JSON data.', code: R`let data = try JSONEncoder().___(player)`, a: ['encode'], e: 'JSONEncoder.encode returns Data.' },
          { k: 'bug', code: R`import Foundation
struct P: Codable { let name: String }
let data = Data(#"{"name":"Bo"}"#.utf8)
let p = JSONDecoder().decode(P.self, from: data)
print(p.name)`, a: 4, e: 'decode can throw, so it needs try (and handling).', fix: 'let p = try JSONDecoder().decode(P.self, from: data)' }
        ]
      },
      {
        t: 'Modules, access control and the standard library',
        b: R`
### Modules and import
A **module** is a unit of code that is compiled together: an app, a framework or a package's library. You use another module with «import»:
~~~swift
import Foundation      // dates, files, JSON, URL, networking

let now = Date()
let formatter = DateFormatter()
formatter.dateFormat = "yyyy"
print(formatter.string(from: Date(timeIntervalSince1970: 0)).count)   // 4
print(now > Date.distantPast)      // true
~~~
Inside one module, every file sees every other file's declarations. There is **no per-file import** of your own code.

### The standard library vs Foundation
- The **Swift standard library** is always available without any import: «Int», «String», «Array», «Dictionary», «Set», «Optional», «print», «min», «max», «zip», «stride», «Result» and more.
- **Foundation** adds larger utilities: «Date», «URL», «FileManager», «JSONEncoder», «Data», number formatting. On Linux and Windows it comes from the open-source Foundation that ships with the toolchain; since Swift 6 it shares one Swift implementation (swift-foundation) across platforms.
- Apple frameworks such as **SwiftUI**, **UIKit** and **CoreData** exist only on Apple platforms.

~~~swift
// No imports needed for any of this:
let pairs = zip(["a", "b", "c"], [1, 2, 3])
for (file, n) in pairs { print("\(file)\(n)", terminator: " ") }
print()                                      // a1 b2 c3
print(min(3, 7), max(3, 7), abs(-5))         // 3 7 5
print([3, 1, 2].sorted(by: >))              // [3, 2, 1]
print(Array(repeating: ".", count: 3).joined())   // ...
print(Int.random(in: 1...6) <= 6)           // true
~~~

### Access control
Swift controls which code can see a declaration:
- «private»: only inside the enclosing declaration (and its extensions in the same file).
- «fileprivate»: anywhere in the same file.
- «internal» (the default): anywhere in the same module.
- «package» (Swift 5.9+): any module in the same Swift package.
- «public»: other modules can use it.
- «open»: other modules can use **and subclass or override** it.

~~~swift
struct Wallet {
    private(set) var coins = 0      // readable outside, settable only inside
    mutating func earn(_ n: Int) { coins += n }
}
var w = Wallet()
w.earn(5)
print(w.coins)        // 5
// w.coins = 100      // error: cannot assign to property: 'coins' setter is inaccessible
~~~
Library authors mark their API «public» deliberately; everything else stays internal so it can change freely.`,
        m: ['Forgetting import Foundation and then wondering why Date or URL is unknown.', 'Expecting to import individual files of your own module; all files in a module already see each other.', 'Marking everything public in a library, which freezes too much API.', 'Using SwiftUI or UIKit code in a Linux server project, where those frameworks do not exist.'],
        s: 'Modules are compiled units you import; the standard library is always available while Foundation adds dates, files, URLs and JSON on every platform; access levels private, fileprivate, internal (default), package, public and open control visibility, and private(set) makes read-only properties.',
        p: { task: 'Write a struct Scoreboard with a private(set) var scores: [String: Int] and a mutating func record(_ name: String). Use zip to pair two arrays of names and print them with joined(separator:).' },
        q: [
          { k: 'out', code: R`let a = ["e", "d"]
let b = [4, 5]
for (f, r) in zip(a, b) {
    print("\(f)\(r)", terminator: " ")
}
print()`, o: ['e4 d5 ', 'e4 d4 e5 d5 ', 'ed 45 ', 'e d 4 5 '], a: 0, e: 'zip pairs elements by position: (e, 4) and (d, 5).' },
          { k: 'out', code: R`print(["a", "b", "c"].joined(separator: "-"), max(2, 9, 4))`, o: ['a-b-c 9', 'abc 9', 'a-b-c 4', '["a", "b", "c"] 9'], a: 0, e: 'joined inserts the separator between strings; max takes any number of arguments.' },
          { k: 'mc', q: 'What is the default access level in Swift?', o: ['internal', 'public', 'private', 'open'], a: 0, e: 'Without a keyword, declarations are visible throughout their module.' },
          { k: 'mc', q: 'Which type needs «import Foundation»?', o: ['Date', 'Int', 'Array', 'Optional'], a: 0, e: 'Int, Array and Optional are part of the standard library; Date comes from Foundation.' },
          { k: 'mc', q: 'What is the difference between public and open for a class?', o: ['open also allows other modules to subclass and override it', 'public is faster', 'open hides it from other files', 'There is no difference'], a: 0, e: 'public classes can be used, but only open classes can be subclassed outside their module.' },
          { k: 'fill', q: 'Let other code read the property but only the struct change it.', code: R`___(set) var coins = 0`, a: ['private'], e: 'private(set) restricts the setter while keeping the getter internal.' },
          { k: 'bug', code: R`struct Vault {
    private var code = 1234
    func check(_ guess: Int) -> Bool { guess == code }
}
let v = Vault()
print(v.code == 1234)`, a: 6, e: 'code is private to Vault, so code outside the struct cannot read it. Use the public-facing method instead.', fix: 'print(v.check(1234))' }
        ]
      },
      {
        t: 'Debugging basics',
        b: R`
Bugs are mistakes in your logic. Debugging is finding them methodically, like analysing a lost game move by move.

### Printing well
~~~swift
struct Square { var file: Character; var rank: Int }
let sq = Square(file: "e", rank: 4)
print(sq)              // Square(file: "e", rank: 4)
debugPrint("e4")       // "e4"  (shows quotes and escapes)
dump(sq)               // prints a tree of every property
print("line \(#line) in \(#function)")   // where am I?
~~~
«dump» shows nested structures clearly. «#line», «#file» and «#function» are filled in by the compiler.

### Assertions
Check your assumptions in code so bugs show up early, at the exact place:
~~~swift
func squareIndex(file: Int, rank: Int) -> Int {
    precondition((0..<8).contains(file), "file out of range: \(file)")
    assert(rank >= 0, "negative rank")      // checked in debug builds only
    return rank * 8 + file
}
print(squareIndex(file: 4, rank: 3))     // 28
// squareIndex(file: 9, rank: 0)        // stops: "Precondition failed: file out of range: 9"
~~~
- «assert»: checked in debug builds, removed in optimised release builds.
- «precondition»: checked in release builds too (unless you compile with -Ounchecked).
- «fatalError("message")»: always stops; use it for "this can never happen" code paths.

### The debugger: LLDB
Xcode's debugger is **LLDB**. Click a line number to set a **breakpoint**; when the program stops there you can:
- **Step over** (F6), **step into** (F7) and **continue** (Ctrl-Cmd-Y).
- Inspect variables in the variables panel.
- Type commands in the console:
~~~bash
(lldb) po sq                 # print an object's description
(lldb) p sq.rank + 1         # evaluate an expression
(lldb) v                     # show local variables quickly
(lldb) bt                    # backtrace: how did we get here?
(lldb) breakpoint set --file main.swift --line 12
~~~
Outside Xcode, build with «swift build» and run «lldb .build/debug/MyTool», or use the Swift extension in VS Code, which also uses LLDB.

### A routine
1. **Reproduce** the bug reliably with the smallest input.
2. **Read** the crash message and backtrace: the topmost frame in *your* code is usually the culprit.
3. **Form a guess**, then test it with a print or a breakpoint.
4. **Fix**, then add a test so the bug never returns (Rank 3).`,
        m: ['Relying on assert for checks that must also run in release builds; use precondition.', 'Sprinkling prints everywhere and forgetting to remove them before committing.', 'Changing several things at once, so you never learn which change fixed the bug.', 'Reading only the last line of a crash instead of the backtrace.'],
        s: 'print, debugPrint and dump reveal values; #line and #function show where you are; assert (debug only), precondition (also in release) and fatalError catch broken assumptions; LLDB breakpoints, po, p, v and bt let you inspect a paused program. Reproduce, read, guess, test, fix.',
        p: { task: 'Write a function average(_ xs: [Int]) -> Int with a precondition that the array is not empty. Call it with a valid array, set a breakpoint inside it in Xcode or LLDB, and use po and bt to inspect the call.' },
        q: [
          { k: 'out', code: R`debugPrint("e4")
print("e4")`, o: ['"e4"\ne4', 'e4\ne4', '"e4"\n"e4"', 'e4\n"e4"'], a: 0, e: 'debugPrint shows the debug description of a String, including quotes.' },
          { k: 'mc', q: 'Which check is removed from optimised (release) builds?', o: ['assert', 'precondition', 'fatalError', 'guard'], a: 0, e: 'assert is debug-only; precondition stays unless you use -Ounchecked.' },
          { k: 'mc', q: 'In LLDB, which command prints the call stack?', o: ['bt', 'po', 'run', 'step'], a: 0, e: 'bt (backtrace) shows the frames that led to the current point.' },
          { k: 'mc', q: 'Which function prints a nested tree of an instance\'s properties?', o: ['dump', 'print', 'debugPrint', 'assert'], a: 0, e: 'dump walks the value with reflection and shows each property.' },
          { k: 'fill', q: 'Print an object\'s description in the LLDB console.', code: R`(lldb) ___ board`, a: ['po'], e: 'po means "print object".' },
          { k: 'bug', code: R`func average(_ xs: [Int]) -> Int {
    precondition(xs.isEmpty, "need at least one number")
    return xs.reduce(0, +) / xs.count
}
print(average([2, 4]))`, a: 2, e: 'The precondition is backwards: it fails for every non-empty array. It should require the array not to be empty.', fix: '    precondition(!xs.isEmpty, "need at least one number")' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`struct Pt { var x = 0, y = 0 }
var a = Pt(x: 1, y: 2)
var b = a
b.x = 9
print(a.x + b.x)`, o: ['10', '18', '2', '11'], a: 0, e: 'b is a copy, so a.x stays 1; 1 + 9 = 10.' },
      { k: 'out', code: R`class Pt { var x = 1 }
let a = Pt()
let b = a
b.x = 9
print(a.x + b.x)`, o: ['18', '10', '2', 'error'], a: 0, e: 'Both names refer to one object whose x is 9.' },
      { k: 'out', code: R`enum Coin: Int { case penny = 1, nickel = 5, dime = 10 }
let total = [Coin.dime, .nickel, .penny].map { $0.rawValue }.reduce(0, +)
print(total)`, o: ['16', '3', '15', '111'], a: 0, e: '10 + 5 + 1 = 16.' },
      { k: 'out', code: R`let words = ["queen", "pawn", "knight"]
print(words.map { $0.count }.sorted())`, o: ['[4, 5, 6]', '[5, 4, 6]', '[6, 5, 4]', '15'], a: 0, e: 'The lengths are 5, 4, 6, which sort to 4, 5, 6.' },
      { k: 'out', code: R`enum E: Error { case nope }
func f(_ ok: Bool) throws -> String {
    guard ok else { throw E.nope }
    return "yes"
}
print((try? f(true)) ?? "no", (try? f(false)) ?? "no")`, o: ['yes no', 'no yes', 'yes yes', 'no no'], a: 0, e: 'The first call returns "yes"; the second throws, so try? gives nil and ?? supplies "no".' },
      { k: 'mc', q: 'When should you usually prefer a struct over a class?', o: ['By default, unless you need shared identity, inheritance or deinit', 'Never; classes are always better', 'Only for numbers', 'Only when using Foundation'], a: 0, e: 'Value types are simpler to reason about; reach for classes when you need their reference behaviour.' },
      { k: 'mc', q: 'What does «try?» produce when the call throws?', o: ['nil', 'The error', 'A crash', 'An empty string'], a: 0, e: 'try? converts any thrown error into nil.' },
      { k: 'mc', q: 'Which access level lets other modules subclass a class?', o: ['open', 'public', 'internal', 'package'], a: 0, e: 'Only open allows subclassing outside the defining module.' },
      { k: 'mc', q: 'Why use #"…"# raw strings for JSON in code?', o: ['Double quotes inside them need no backslashes', 'They are faster to decode', 'They are required by JSONDecoder', 'They remove whitespace'], a: 0, e: 'Raw strings treat quotes and backslashes literally.' },
      { k: 'fill', q: 'Bind the associated value in the case pattern.', code: R`case .castle(___ kingside):`, a: ['let', 'var'], e: 'let binds the associated value to a new constant.' },
      { k: 'fill', q: 'Decode JSON data into a Player.', code: R`let p = try JSONDecoder().decode(___.self, from: data)`, a: ['Player'], e: 'decode takes the metatype Player.self.' },
      { k: 'bug', code: R`enum Side { case white, black }
func name(_ s: Side) -> String {
    switch s {
    case .white: return "White"
    case .black: "Black"
    }
}`, a: 5, e: 'In a multi-statement switch that is not used as an expression, each case must return explicitly. Add return.', fix: '    case .black: return "Black"' },
      { k: 'bug', code: R`let scores = [3, 1, 2]
let sorted = scores.sorted { $0 > $1 }
let top = sorted.first
print(top + 1)`, a: 4, e: 'first is Int?, so it must be unwrapped before arithmetic.', fix: 'print((top ?? 0) + 1)' },
      { k: 'mc', q: 'Which LLDB command shows local variables quickly?', o: ['v', 'bt', 'c', 'q'], a: 0, e: 'v (frame variable) prints locals without running code.' }
    ]
  });
})();
