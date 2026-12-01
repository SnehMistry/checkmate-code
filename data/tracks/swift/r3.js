/* Swift — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('swift', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Protocols and protocol extensions',
        b: R`
Apple describes Swift as a **protocol-oriented** language. A **protocol** is a contract: a list of properties and methods that a type promises to provide. Structs, enums and classes can all adopt (conform to) protocols.

~~~swift
protocol ChessPiece {
    var symbol: Character { get }          // must be readable
    func canMove(dx: Int, dy: Int) -> Bool
}

struct Rook: ChessPiece {
    let symbol: Character = "R"
    func canMove(dx: Int, dy: Int) -> Bool {
        (dx == 0) != (dy == 0)             // straight lines only
    }
}

struct Knight: ChessPiece {
    let symbol: Character = "N"
    func canMove(dx: Int, dy: Int) -> Bool {
        let a = abs(dx), b = abs(dy)
        return (a == 1 && b == 2) || (a == 2 && b == 1)
    }
}

let army: [any ChessPiece] = [Rook(), Knight()]
for p in army {
    print(p.symbol, p.canMove(dx: 1, dy: 2))
}
// R false
// N true
~~~

### Protocol extensions: shared behaviour
A protocol **extension** adds methods with real code to every conforming type. This gives you code reuse without class inheritance:
~~~swift
protocol Describable {
    var name: String { get }
}

extension Describable {
    func describe() -> String { "This is \(name)." }   // default implementation
}

struct Opening: Describable { let name: String }
struct Player: Describable {
    let name: String
    func describe() -> String { "Player \(name)" }    // its own version
}

print(Opening(name: "the Sicilian").describe())   // This is the Sicilian.
print(Player(name: "Ada").describe())            // Player Ada
~~~

### Standard protocols you will use daily
- «Equatable»: supports «==». «Hashable»: can go in a Set or be a dictionary key. «Comparable»: supports «<», so «sorted()» works.
- «CustomStringConvertible»: provide «description» to control how «print» shows your type.
- «Codable», «Identifiable» (has an «id», used heavily by SwiftUI), «Sendable» (safe across concurrency, Rank 4).

For structs and enums, Swift **synthesises** Equatable and Hashable for you when all stored properties already conform:
~~~swift
struct Square: Hashable, CustomStringConvertible {
    let file: Character
    let rank: Int
    var description: String { "\(file)\(rank)" }
}
let a = Square(file: "e", rank: 4)
print(a == Square(file: "e", rank: 4))    // true (synthesised ==)
let seen: Set = [a, a, Square(file: "d", rank: 5)]
print(seen.count)                         // 2
print(a)                                  // e4
~~~
You can also add conformance to an existing type later with «extension Int: MyProtocol { … }». This is called *retroactive modelling*.`,
        m: ['Declaring a protocol property as { set } only; properties need { get } or { get set }.', 'Forgetting to implement a requirement, then being surprised by "does not conform to protocol".', 'Using class inheritance for shared behaviour when a protocol extension would do.', 'Writing your own == for a struct when Equatable can be synthesised.'],
        s: 'Protocols define contracts that structs, enums and classes adopt; protocol extensions provide default implementations shared by every conformer; Equatable, Hashable, Comparable, CustomStringConvertible and Codable are everyday standard protocols, often synthesised for you.',
        p: { task: 'Define protocol Scorable { var points: Int { get } } with an extension method isValuable() returning points >= 5. Make struct Rook and struct Pawn conform and print isValuable() for both.' },
        q: [
          { k: 'out', code: R`protocol Greeter { func hi() -> String }
extension Greeter { func hi() -> String { "hello" } }
struct A: Greeter {}
struct B: Greeter { func hi() -> String { "hey" } }
print(A().hi(), B().hi())`, o: ['hello hey', 'hello hello', 'hey hey', 'hey hello'], a: 0, e: 'A uses the default from the extension; B provides its own.' },
          { k: 'out', code: R`struct P: CustomStringConvertible {
    let x: Int
    var description: String { "P\(x)" }
}
print(P(x: 3))`, o: ['P3', 'P(x: 3)', 'x: 3', 'P'], a: 0, e: 'print uses description when the type conforms to CustomStringConvertible.' },
          { k: 'mc', q: 'What does a protocol extension let you do?', o: ['Give every conforming type a default implementation', 'Create a subclass', 'Make a protocol generic at run time', 'Hide a type from other modules'], a: 0, e: 'Extensions on protocols add shared behaviour to all conformers.' },
          { k: 'mc', q: 'Which protocol lets a type be used as a dictionary key?', o: ['Hashable', 'Codable', 'Comparable', 'Identifiable'], a: 0, e: 'Dictionary keys and Set elements must be Hashable.' },
          { k: 'fill', q: 'Require a read-only property in the protocol.', code: R`protocol Named {
    var name: String { ___ }
}`, a: ['get'], e: '{ get } means conformers must at least let you read it.' },
          { k: 'bug', code: R`protocol Piece {
    var value: Int { get }
}
struct Pawn: Piece {
    let worth = 1
}`, a: 5, e: 'Pawn does not provide the required value property, so it does not conform to Piece.', fix: '    let value = 1' }
        ]
      },
      {
        t: 'Generics',
        b: R`
**Generics** let you write code once that works for many types, while keeping full type safety. «Array<Element>», «Dictionary<Key, Value>» and «Optional<Wrapped>» are all generic.

~~~swift
func swapPair<T>(_ a: T, _ b: T) -> (T, T) {
    (b, a)
}
print(swapPair(1, 2))            // (2, 1)
print(swapPair("e4", "e5"))      // ("e5", "e4")
~~~
«T» is a **type parameter**: a placeholder that is filled in at each call. Both arguments must have the same type, so «swapPair(1, "x")» does not compile.

### Constraints
Often you need to know something about «T». A **constraint** says "T must conform to this protocol":
~~~swift
func largest<T: Comparable>(_ items: [T]) -> T? {
    guard var best = items.first else { return nil }
    for item in items where item > best {
        best = item
    }
    return best
}
print(largest([3, 9, 4]) ?? 0)            // 9
print(largest(["rook", "bishop"]) ?? "")  // rook
~~~
Longer conditions go in a «where» clause: «func f<T>(_ x: T) where T: Hashable, T: CustomStringConvertible».

### Generic types
You can make your own generic structs, classes and enums:
~~~swift
struct Stack<Element> {
    private var items: [Element] = []
    mutating func push(_ x: Element) { items.append(x) }
    mutating func pop() -> Element? { items.popLast() }
    var top: Element? { items.last }
    var isEmpty: Bool { items.isEmpty }
}

var history = Stack<String>()
history.push("e4")
history.push("e5")
print(history.pop() ?? "-")     // e5
print(history.top ?? "-")       // e4
~~~

### Associated types
A protocol can have its own placeholder, an **associated type**. «Sequence» uses one («Element»), which is why «for x in» works on so many types:
~~~swift
protocol Container {
    associatedtype Item
    var count: Int { get }
    func item(at i: Int) -> Item
}

struct Moves: Container {
    var list: [String]
    var count: Int { list.count }
    func item(at i: Int) -> String { list[i] }   // Item is inferred as String
}
let m = Moves(list: ["d4", "Nf6"])
print(m.item(at: 1), m.count)    // Nf6 2
~~~
The compiler **specialises** generic code for the concrete types it sees, so in optimised builds generics are usually as fast as hand-written code.`,
        m: ['Using Any where a generic would keep type safety.', 'Forgetting a constraint, then getting "binary operator > cannot be applied to two T operands".', 'Writing three copies of the same function for Int, Double and String instead of one generic.', 'Expecting a generic function to mix types: one T means one type per call.'],
        s: 'Generics use type parameters such as <T> to write type-safe code for many types; constraints (T: Comparable) and where clauses state what T must support; generic types like Stack<Element> and associated types in protocols power the standard library.',
        p: { task: 'Write a generic struct Queue<Element> with enqueue, dequeue (returning Element?) and count, then use it with Strings and with Ints.' },
        q: [
          { k: 'out', code: R`func firstAndLast<T>(_ xs: [T]) -> [T] {
    guard let f = xs.first, let l = xs.last else { return [] }
    return [f, l]
}
print(firstAndLast([4, 5, 6]))
print(firstAndLast([String]()).count)`, o: ['[4, 6]\n0', '[4, 5, 6]\n0', '[6, 4]\n0', '[4, 6]\n1'], a: 0, e: 'The first call returns the first and last items; the empty array returns [] which has count 0.' },
          { k: 'out', code: R`struct Box<T> { let value: T }
let a = Box(value: 3)
let b = Box(value: "hi")
print(a.value * 2, b.value + "!")`, o: ['6 hi!', '3 hi', '6 hi', 'error'], a: 0, e: 'Box<Int> and Box<String> are inferred separately.' },
          { k: 'mc', q: 'Why does «func biggest<T>(_ a: T, _ b: T) -> T { a > b ? a : b }» not compile?', o: ['T has no constraint saying it supports >', 'Generic functions cannot return T', 'T must be called Element', 'Generics cannot take two parameters'], a: 0, e: 'Add T: Comparable so the compiler knows > exists.' },
          { k: 'mc', q: 'What is an associated type?', o: ['A placeholder type declared inside a protocol', 'A type with a parent class', 'An enum with associated values', 'A type alias for Any'], a: 0, e: 'associatedtype lets each conformer choose a concrete type.' },
          { k: 'fill', q: 'Constrain T so items can be compared with <.', code: R`func smallest<T: ___>(_ xs: [T]) -> T? { xs.min() }`, a: ['Comparable'], e: 'Comparable provides <, which min() needs.' },
          { k: 'bug', code: R`func contains<T>(_ xs: [T], _ x: T) -> Bool {
    for item in xs {
        if item == x { return true }
    }
    return false
}`, a: 1, e: 'Comparing with == needs T to be Equatable.', fix: 'func contains<T: Equatable>(_ xs: [T], _ x: T) -> Bool {' }
        ]
      },
      {
        t: 'Opaque and existential types: some and any',
        b: R`
When you use a protocol as a type, Swift asks you to say which of two meanings you want.

### any: a box that can hold any conformer
«any Shape» is an **existential**: a box that can hold *any* value whose type conforms, and the actual type can differ from box to box:
~~~swift
protocol Piece { var value: Int { get } }
struct Pawn: Piece { let value = 1 }
struct Queen: Piece { let value = 9 }

let captured: [any Piece] = [Pawn(), Queen(), Pawn()]
let material = captured.reduce(0) { $0 + $1.value }
print(material)        // 11
~~~
Mixed collections like this need «any». The cost: each value is boxed, and calls are dispatched at run time.

### some: one specific type, kept secret
«some Piece» is an **opaque type**: "a single concrete type that conforms to Piece; the caller does not need to know which". The compiler still knows the real type, so it can optimise fully:
~~~swift
protocol Piece { var value: Int { get } }
struct Rook: Piece { let value = 5 }

func strongestStarter() -> some Piece {
    Rook()                       // always the same concrete type
}
print(strongestStarter().value)  // 5

func total(_ pieces: [some Piece]) -> Int {   // 'some' in a parameter (Swift 5.7+)
    pieces.reduce(0) { $0 + $1.value }        // same as a generic <P: Piece>
}
print(total([Rook(), Rook()]))   // 10
~~~
SwiftUI uses this constantly: «var body: some View» says the body is one specific (often huge) view type that you never have to spell out.

### Which to choose?
- Prefer **some** (or a plain generic) by default: it is faster and keeps more type information.
- Use **any** when you truly need different concrete types in the same place, such as a heterogeneous array or a stored property that can change type.
- A function returning «some P» must return the same type on every path; returning «Rook()» in one branch and «Pawn()» in another does not compile.

Since Swift 5.6 you write «any» explicitly. In the Swift 6 language mode it is still optional for simple protocols, but a planned future language mode will require it, so get used to writing it.`,
        m: ['Returning different concrete types from a function declared -> some P.', 'Using any everywhere and paying for boxing and dynamic dispatch without needing it.', 'Thinking some means "any type at all"; it means one specific hidden type.', 'Trying to put different conforming types in a [some P] array; that needs [any P].'],
        s: 'any P is an existential box that can hold values of different conforming types (needed for mixed collections), while some P is an opaque type standing for one specific hidden type, which is faster and is what SwiftUI\'s some View uses. Prefer some or generics; use any when types really vary.',
        p: { task: 'Make protocol Shape { func area() -> Double } with Circle and Square. Write func biggest(_ shapes: [any Shape]) -> Double, and func unitSquare() -> some Shape.' },
        q: [
          { k: 'out', code: R`protocol P { var n: Int { get } }
struct A: P { let n = 2 }
struct B: P { let n = 3 }
let xs: [any P] = [A(), B(), B()]
print(xs.map { $0.n }.reduce(0, +))`, o: ['8', '7', '5', '6'], a: 0, e: '2 + 3 + 3 = 8; the any P array can hold both A and B.' },
          { k: 'out', code: R`protocol P { func name() -> String }
struct Rook: P { func name() -> String { "rook" } }
func make() -> some P { Rook() }
print(make().name())`, o: ['rook', 'some P', 'P', 'Rook()'], a: 0, e: 'The opaque result is really a Rook, so name() returns "rook".' },
          { k: 'mc', q: 'Which declaration can store a Pawn and a Queen in the same array?', o: ['[any Piece]', '[some Piece]', '[Piece.Type]', '[T] with T: Piece'], a: 0, e: 'Only an existential array can hold different concrete types.' },
          { k: 'mc', q: 'Why does SwiftUI write «var body: some View»?', o: ['The body is one specific view type that is too complex to spell out', 'The body can change type every time', 'It makes the view optional', 'some View means any view at all'], a: 0, e: 'Opaque types hide the real type while keeping it fixed and fast.' },
          { k: 'fill', q: 'Return a single hidden concrete type conforming to Piece.', code: R`func starter() -> ___ Piece { Rook() }`, a: ['some'], e: 'some declares an opaque return type.' },
          { k: 'bug', code: R`protocol Piece {}
struct Rook: Piece {}
struct Pawn: Piece {}
func pick(_ big: Bool) -> some Piece {
    if big { return Rook() }
    return Pawn()
}`, a: 4, e: 'An opaque some Piece result must be one concrete type on every path. Returning two different types needs any.', fix: 'func pick(_ big: Bool) -> any Piece {' }
        ]
      },
      {
        t: 'Functional pipelines and sequences',
        b: R`
Swift mixes paradigms: you can write loops, or you can describe *what* you want with **pipelines** of small functions. Both are fine; choose the clearer one.

~~~swift
struct Game { let white: String; let black: String; let moves: Int; let result: String }

let games = [
    Game(white: "Ada", black: "Bo", moves: 41, result: "1-0"),
    Game(white: "Bo", black: "Cy", moves: 23, result: "0-1"),
    Game(white: "Cy", black: "Ada", moves: 60, result: "1/2-1/2"),
]

let longDecisive = games
    .filter { $0.result != "1/2-1/2" }
    .map(\.moves)                  // a key path as a function
    .sorted(by: >)
print(longDecisive)                // [41, 23]

let average = Double(games.map(\.moves).reduce(0, +)) / Double(games.count)
print(average)                     // 41.333333333333336
~~~
«\.moves» is a **key path**: a reference to a property, which Swift accepts wherever a function from Game to Int is expected.

### More tools
~~~swift
let rounds = [["e4", "e5"], ["Nf3"], []]
print(rounds.flatMap { $0 })                 // ["e4", "e5", "Nf3"]

let byFirst = Dictionary(grouping: ["Ada", "Bo", "Ali"], by: { $0.first! })
print(byFirst["A"]!)                         // ["Ada", "Ali"]

let counts = "banana".reduce(into: [:]) { result, ch in
    result[ch, default: 0] += 1
}
print(counts["a"]!, counts["n"]!)             // 3 2

print([1, 2, 3, 4].allSatisfy { $0 > 0 })     // true
print([5, 8, 13].contains { $0 > 10 })        // true
print(Array([1, 2, 3, 4, 5].prefix(2)), Array([1, 2, 3, 4, 5].dropFirst(3)))   // [1, 2] [4, 5]
~~~
- «reduce(into:)» updates one value in place, which is faster than «reduce» for building arrays and dictionaries.
- «flatMap» flattens one level of nesting; «compactMap» removes nils.

### Laziness
Normally each step builds a whole new array. «lazy» makes steps run only when values are needed, which matters for huge or infinite sequences:
~~~swift
let firstBigSquare = (1...).lazy
    .map { $0 * $0 }
    .first { $0 > 50 }
print(firstBigSquare ?? 0)     // 64
~~~
«1...» is an infinite range; without «lazy» the map would never finish.`,
        m: ['Chaining so many steps that the pipeline becomes harder to read than a loop.', 'Using reduce with arrays (creating a new array each step) when reduce(into:) is much faster.', 'Calling map on an infinite sequence without lazy.', 'Confusing flatMap (flatten nested sequences) with compactMap (drop nils).'],
        s: 'Pipelines of filter, map, sorted, reduce(into:), flatMap, compactMap, allSatisfy and Dictionary(grouping:by:) describe data transformations clearly; key paths like \\.moves act as functions, and lazy delays work so infinite or huge sequences stay cheap.',
        p: { task: 'Given an array of (player, score) tuples, build a pipeline that keeps scores of at least 5, sorts by score descending, and returns the player names joined by ", ".' },
        q: [
          { k: 'out', code: R`let xs = [[1, 2], [3], []]
print(xs.flatMap { $0 }.map { $0 * 2 })`, o: ['[2, 4, 6]', '[[2, 4], [6], []]', '[1, 2, 3]', '6'], a: 0, e: 'flatMap flattens to [1, 2, 3], then map doubles each value.' },
          { k: 'out', code: R`let n = (1...).lazy.filter { $0 % 7 == 0 }.first { $0 > 20 }
print(n ?? 0)`, o: ['21', '28', '14', '7'], a: 0, e: 'Multiples of 7 are 7, 14, 21…; the first above 20 is 21.' },
          { k: 'mc', q: 'Why is «reduce(into:)» usually preferred for building a dictionary?', o: ['It mutates one accumulator in place instead of copying it every step', 'It sorts the result', 'It runs in parallel', 'It is the only way to build a dictionary'], a: 0, e: 'reduce(into:) avoids repeated copies.' },
          { k: 'mc', q: 'What does «games.map(\\.moves)» do?', o: ['Uses a key path to extract each game\'s moves property', 'Escapes the word moves', 'Creates a dictionary', 'Sorts by moves'], a: 0, e: 'Key path expressions can be used as functions.' },
          { k: 'fill', q: 'Check that every rating is positive.', code: R`let ok = ratings.___ { $0 > 0 }`, a: ['allSatisfy'], e: 'allSatisfy returns true only when the closure is true for every element.' },
          { k: 'bug', code: R`let squares = (1...).map { $0 * $0 }
let first = squares.first { $0 > 50 }
print(first ?? 0)`, a: 1, e: 'Mapping an infinite range eagerly never finishes. Make it lazy.', fix: 'let squares = (1...).lazy.map { $0 * $0 }' }
        ]
      },
      {
        t: 'Swift Package Manager and project structure',
        b: R`
The **Swift Package Manager** (SwiftPM) is Swift's official build tool and dependency manager. It is built into the «swift» command and into Xcode.

### Creating a package
~~~bash
mkdir ChessKit && cd ChessKit
swift package init --type library      # or --type executable
swift build                            # compile (debug)
swift test                             # run the tests
swift build -c release                 # optimised build
swift run                              # build and run an executable target
~~~
The layout:
~~~text
ChessKit/
  Package.swift          the manifest
  Sources/ChessKit/      library code (one folder per target)
  Tests/ChessKitTests/   test code
~~~

### The manifest: Package.swift
The manifest is itself Swift code. The first line declares the minimum tools version:
~~~swift
// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "ChessKit",
    platforms: [.macOS(.v13), .iOS(.v16)],
    products: [
        .library(name: "ChessKit", targets: ["ChessKit"]),
        .executable(name: "chess", targets: ["ChessCLI"]),
    ],
    dependencies: [
        .package(url: "https://github.com/apple/swift-argument-parser", from: "1.3.0"),
    ],
    targets: [
        .target(name: "ChessKit"),
        .executableTarget(
            name: "ChessCLI",
            dependencies: [
                "ChessKit",
                .product(name: "ArgumentParser", package: "swift-argument-parser"),
            ]
        ),
        .testTarget(name: "ChessKitTests", dependencies: ["ChessKit"]),
    ]
)
~~~
- A **target** is a module: a folder of sources compiled together.
- A **product** is what other packages (or users) can consume: a library or an executable.
- A **dependency** points to another package by Git URL and a version requirement. «from: "1.3.0"» means "1.3.0 or newer, but below 2.0.0", following **semantic versioning**.
- SwiftPM records the exact versions it chose in **Package.resolved**. Commit it for apps and tools so every build uses the same versions.
- With tools version 6.0, targets build in the **Swift 6 language mode** by default; you can choose package-wide with «swiftLanguageModes: [.v5]» (called «swiftLanguageVersions» before 6.0) or per target with «swiftSettings: [.swiftLanguageMode(.v5)]».

### Using your library
~~~swift
// Sources/ChessCLI/main.swift
import ChessKit

let board = Board()                 // Board must be 'public' in ChessKit
print(board.describe())
~~~
Code in another module only sees declarations marked «public» (or «package»).

### Xcode projects
App projects usually use an Xcode project (.xcodeproj) and add packages via File, Add Package Dependencies. Xcode can also open a Package.swift directly. Packages are discovered on the **Swift Package Index** (swiftpackageindex.com). CocoaPods and Carthage are older dependency managers you may meet in legacy apps; CocoaPods is in maintenance mode and its maintainers have announced that its central repository will become read-only, so new projects use SwiftPM.`,
        m: ['Forgetting to mark library API public, so the executable target cannot see it.', 'Not committing Package.resolved for an app, so different machines build with different dependency versions.', 'Putting a dependency in the package list but not in the target that uses it.', 'Mixing up the first comment line: // swift-tools-version: must be exactly in that form at the top.'],
        s: 'SwiftPM builds, tests and runs packages (swift build, swift test, swift run); Package.swift declares products, targets and versioned dependencies; Sources/ and Tests/ hold one folder per target; Package.resolved pins versions; Xcode uses the same packages.',
        p: { task: 'Create a package with swift package init --type executable, add a library target called ChessCore with a public func knightMoves(from:) and call it from the executable. Build it in debug and release.' },
        q: [
          { k: 'mc', q: 'Which file is the SwiftPM manifest?', o: ['Package.swift', 'Package.resolved', 'Podfile', 'project.pbxproj'], a: 0, e: 'Package.swift describes the package in Swift code.' },
          { k: 'mc', q: 'What does «.package(url: …, from: "1.3.0")» accept?', o: ['1.3.0 up to, but not including, 2.0.0', 'Exactly 1.3.0', 'Any version at all', 'Only versions below 1.3.0'], a: 0, e: 'from: means "up to the next major version" under semantic versioning.' },
          { k: 'mc', q: 'What does Package.resolved record?', o: ['The exact dependency versions that were chosen', 'The list of source files', 'Compiler errors', 'Your test results'], a: 0, e: 'It pins resolved versions so builds are reproducible.' },
          { k: 'fill', q: 'Build an optimised version of the package.', code: R`swift build -c ___`, a: ['release'], e: 'The release configuration turns on optimisation.' },
          { k: 'fill', q: 'Declare a target that holds tests.', code: R`.___(name: "ChessKitTests", dependencies: ["ChessKit"])`, a: ['testTarget'], e: 'testTarget declares a test module.' },
          { k: 'bug', code: R`// ChessKit/Sources/ChessKit/Board.swift
struct Board {
    public init() {}
}
// ChessCLI/main.swift
import ChessKit
let b = Board()`, a: 2, e: 'The struct itself is internal, so the other module cannot see it. Mark it public.', fix: 'public struct Board {' }
        ]
      },
      {
        t: 'Testing with XCTest and Swift Testing',
        b: R`
Tests are small programs that check your code automatically. Swift has two official frameworks, and both run with «swift test» or Cmd-U in Xcode.

### Swift Testing (new, Swift 6 / Xcode 16)
**Swift Testing** is the modern framework. Tests are functions marked «@Test», and checks use the «#expect» macro, which shows the actual values when something fails:
~~~swift
import Testing
@testable import ChessKit        // @testable also exposes internal declarations

@Test func knightHasEightMovesInTheCentre() {
    let moves = knightMoves(from: "d4")
    #expect(moves.count == 8)
}

@Test("Corner knights have two moves")
func cornerKnight() throws {
    let moves = knightMoves(from: "a1")
    let first = try #require(moves.first)   // stops the test if nil
    #expect(moves.count == 2)
    #expect(first == "b3" || first == "c2")
}

@Test(arguments: ["a1", "h1", "a8", "h8"])
func cornersHaveTwoMoves(square: String) {
    #expect(knightMoves(from: square).count == 2)
}
~~~
- «#expect(...)» records a failure and keeps going; «try #require(...)» stops the test.
- **Parameterised tests** («arguments:») run the same test for many inputs.
- Group tests in a «@Suite» struct; tests run **in parallel** by default.
- «#expect(throws: MoveError.self) { try parse("z9") }» checks that code throws.

### XCTest (classic, everywhere)
**XCTest** has been around since the beginning and is still widely used, especially for UI tests and performance tests:
~~~swift
import XCTest
@testable import ChessKit

final class BoardTests: XCTestCase {
    var board: Board!

    override func setUp() {          // runs before each test
        board = Board()
    }

    func testStartHas32Pieces() {    // names must start with "test"
        XCTAssertEqual(board.pieceCount, 32)
    }

    func testIllegalMoveThrows() {
        XCTAssertThrowsError(try board.move("e2", "e9"))
    }

    func testPerformanceOfMoveGeneration() {
        measure { _ = board.legalMoves() }
    }
}
~~~

### Running tests
~~~bash
swift test                              # everything
swift test --filter BoardTests          # only matching tests
swift test --parallel                   # XCTest in parallel
~~~
Good tests are **fast**, **independent** (no shared state between them) and test **behaviour**, not private details. Write a failing test for every bug you fix. Both frameworks can live side by side in one test target, so teams migrate gradually.`,
        m: ['Naming an XCTest method without the test prefix, so it never runs.', 'Forgetting @testable import, so internal types are invisible to the tests.', 'Tests that depend on each other or on run order; Swift Testing runs them in parallel.', 'Using #expect when the rest of the test cannot continue; use try #require.'],
        s: 'Swift Testing (import Testing, @Test, #expect, #require, arguments:, @Suite) is the modern framework from Swift 6; XCTest (XCTestCase, test… methods, XCTAssertEqual, setUp, measure) remains common; both run with swift test or Cmd-U and can coexist.',
        p: { task: 'In a package, write a function isLegalSquare(_ s: String) -> Bool and a parameterised Swift Testing test that checks "a1", "h8" and "e4" are legal and another that checks "i1", "a9" and "" are not.' },
        q: [
          { k: 'mc', q: 'Which macro checks a condition in Swift Testing?', o: ['#expect', 'XCTAssert', '#assert', '@check'], a: 0, e: '#expect(condition) records a failure with the captured values.' },
          { k: 'mc', q: 'What is required for an XCTest method to run as a test?', o: ['Its name starts with test, inside an XCTestCase subclass', 'It is marked @Test', 'It returns Bool', 'It is static'], a: 0, e: 'XCTest discovers methods by the test prefix.' },
          { k: 'mc', q: 'What does «try #require(x)» do when x is nil?', o: ['Fails and stops the current test', 'Records a failure and continues', 'Crashes the whole test run', 'Skips the check silently'], a: 0, e: '#require throws, ending the test early.' },
          { k: 'fill', q: 'Expose internal declarations of ChessKit to the tests.', code: R`___ import ChessKit`, a: ['@testable'], e: '@testable import gives tests access to internal symbols.' },
          { k: 'fill', q: 'Run only the tests whose names match BoardTests.', code: R`swift test ___ BoardTests`, a: ['--filter'], e: '--filter selects tests by a pattern.' },
          { k: 'bug', code: R`import XCTest
final class MathTests: XCTestCase {
    func checkAddition() {
        XCTAssertEqual(2 + 2, 4)
    }
}`, a: 3, e: 'XCTest only runs methods whose names start with test, so this check never runs.', fix: '    func testAddition() {' }
        ]
      },
      {
        t: 'Searching, sorting and Big O',
        b: R`
**Big O notation** describes how the work grows as the input grows:
- **O(1)**: constant. Reading «array[i]», a dictionary or set lookup (on average).
- **O(log n)**: halves the problem each step. Binary search.
- **O(n)**: looks at everything once. «contains» on an array, a simple loop.
- **O(n log n)**: good sorting. Swift's «sort()».
- **O(n²)**: a loop inside a loop over the same data.

### Linear and binary search
~~~swift
func linearSearch(_ xs: [Int], _ target: Int) -> Int? {
    for (i, x) in xs.enumerated() where x == target { return i }
    return nil
}

func binarySearch(_ xs: [Int], _ target: Int) -> Int? {   // xs must be sorted
    var low = 0, high = xs.count - 1
    while low <= high {
        let mid = low + (high - low) / 2
        if xs[mid] == target { return mid }
        if xs[mid] < target { low = mid + 1 } else { high = mid - 1 }
    }
    return nil
}

let ratings = [1200, 1350, 1500, 1720, 1890, 2100, 2400]
print(linearSearch(ratings, 1890) ?? -1)     // 4
print(binarySearch(ratings, 1890) ?? -1)     // 4
print(binarySearch(ratings, 1600) ?? -1)     // -1
~~~
Binary search on a million sorted items needs about 20 steps; linear search may need a million.

### Sorting
The standard library's «sort()» (in place) and «sorted()» (new array) use an O(n log n) algorithm (Introsort before Swift 5, a stable merge-based sort since). Writing a simple sort yourself is still good practice:
~~~swift
func insertionSort(_ input: [Int]) -> [Int] {
    var a = input
    for i in 1..<max(a.count, 1) {
        var j = i
        while j > 0 && a[j - 1] > a[j] {
            a.swapAt(j - 1, j)
            j -= 1
        }
    }
    return a
}
print(insertionSort([5, 2, 9, 1]))           // [1, 2, 5, 9]

struct Player { let name: String; let rating: Int }
let players = [Player(name: "Bo", rating: 1800), Player(name: "Ada", rating: 2100)]
print(players.sorted { $0.rating > $1.rating }.map(\.name))   // ["Ada", "Bo"]
~~~
Insertion sort is O(n²) in general, but very fast for tiny or nearly sorted arrays.

### Choosing data structures
Often the biggest speed-up is picking the right collection: turning an «[String]» you search with «contains» inside a loop (O(n²)) into a «Set<String>» (O(n) overall) can make code thousands of times faster.`,
        m: ['Running binary search on unsorted data.', 'Computing mid as (low + high) / 2 in languages where that can overflow; low + (high - low) / 2 is the safe habit.', 'Calling contains on a large array inside a loop instead of using a Set.', 'Assuming a fancy algorithm is faster without measuring on realistic sizes.'],
        s: 'Big O describes growth: O(1) lookups, O(log n) binary search, O(n) scans, O(n log n) sorting and O(n²) nested loops. Binary search needs sorted data; the standard sort is O(n log n) and stable; the right collection (Set, Dictionary) often matters most.',
        p: { task: 'Write a function hasDuplicate(_ xs: [Int]) -> Bool in O(n²) with two loops, then again in O(n) with a Set. Time both on 20,000 numbers using ContinuousClock.' },
        q: [
          { k: 'out', code: R`func bs(_ xs: [Int], _ t: Int) -> Int {
    var lo = 0, hi = xs.count - 1, steps = 0
    while lo <= hi {
        steps += 1
        let mid = lo + (hi - lo) / 2
        if xs[mid] == t { return steps }
        if xs[mid] < t { lo = mid + 1 } else { hi = mid - 1 }
    }
    return steps
}
print(bs([1, 3, 5, 7, 9, 11, 13], 7))`, o: ['1', '2', '3', '4'], a: 0, e: 'The middle element of seven is index 3, which holds 7, so it is found on the first step.' },
          { k: 'out', code: R`var a = [3, 1, 2]
a.swapAt(0, 2)
print(a)`, o: ['[2, 1, 3]', '[3, 1, 2]', '[1, 2, 3]', '[3, 2, 1]'], a: 0, e: 'swapAt exchanges the first and last elements.' },
          { k: 'mc', q: 'What is the time complexity of binary search?', o: ['O(log n)', 'O(n)', 'O(1)', 'O(n²)'], a: 0, e: 'Each step halves the remaining range.' },
          { k: 'mc', q: 'What is the average cost of «set.contains(x)» for a Set?', o: ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], a: 0, e: 'Sets are hash tables with constant average lookup.' },
          { k: 'fill', q: 'Sort the array in place, from high to low.', code: R`var xs = [3, 9, 1]
xs.___(by: >)`, a: ['sort'], e: 'sort(by:) sorts in place; sorted(by:) returns a new array.' },
          { k: 'bug', code: R`func bs(_ xs: [Int], _ t: Int) -> Bool {
    var lo = 0, hi = xs.count - 1
    while lo <= hi {
        let mid = lo + (hi - lo) / 2
        if xs[mid] == t { return true }
        if xs[mid] < t { lo = mid } else { hi = mid - 1 }
    }
    return false
}`, a: 6, e: 'Setting lo = mid can leave lo unchanged, so the loop never ends. Move one past mid.', fix: '        if xs[mid] < t { lo = mid + 1 } else { hi = mid - 1 }' }
        ]
      },
      {
        t: 'Recursion and classic data structures',
        b: R`
### Recursion
A **recursive** function calls itself on a smaller problem until it reaches a **base case**:
~~~swift
func factorial(_ n: Int) -> Int {
    n <= 1 ? 1 : n * factorial(n - 1)      // base case: n <= 1
}
print(factorial(5))                        // 120

func fib(_ n: Int, _ memo: inout [Int: Int]) -> Int {
    if n < 2 { return n }
    if let known = memo[n] { return known }
    let value = fib(n - 1, &memo) + fib(n - 2, &memo)
    memo[n] = value
    return value
}
var memo: [Int: Int] = [:]
print(fib(50, &memo))                      // 12586269025
~~~
Without the memo dictionary, «fib(50)» would make billions of calls. Storing answers (*memoisation*) makes it linear.

### Indirect enums: recursive data
An enum can contain itself if you mark it «indirect». This is how you build trees and linked lists:
~~~swift
indirect enum Expr {
    case number(Int)
    case add(Expr, Expr)
    case multiply(Expr, Expr)
}

func evaluate(_ e: Expr) -> Int {
    switch e {
    case .number(let n): return n
    case let .add(a, b): return evaluate(a) + evaluate(b)
    case let .multiply(a, b): return evaluate(a) * evaluate(b)
    }
}
let expr = Expr.add(.number(2), .multiply(.number(3), .number(4)))
print(evaluate(expr))      // 14
~~~

### Stacks, queues and breadth-first search
A **stack** is last-in-first-out (an array with «append»/«popLast»). A **queue** is first-in-first-out. **Breadth-first search (BFS)** uses a queue to find the shortest path in steps: here, the fewest knight moves between two squares.
~~~swift
struct Sq: Hashable { let f: Int; let r: Int }

func knightDistance(from start: Sq, to goal: Sq) -> Int {
    let jumps = [(1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2)]
    var queue = [(start, 0)]
    var head = 0                         // index instead of removeFirst(), which is O(n)
    var seen: Set<Sq> = [start]
    while head < queue.count {
        let (sq, dist) = queue[head]
        head += 1
        if sq == goal { return dist }
        for (df, dr) in jumps {
            let next = Sq(f: sq.f + df, r: sq.r + dr)
            guard (0..<8).contains(next.f), (0..<8).contains(next.r), !seen.contains(next) else { continue }
            seen.insert(next)
            queue.append((next, dist + 1))
        }
    }
    return -1
}
print(knightDistance(from: Sq(f: 0, r: 0), to: Sq(f: 7, r: 7)))   // 6
print(knightDistance(from: Sq(f: 0, r: 0), to: Sq(f: 1, r: 2)))   // 1
~~~
Each square is visited at most once, so BFS is O(V + E): proportional to squares plus moves. For a large real queue, the swift-collections package offers «Deque».`,
        m: ['Forgetting the base case, so recursion never stops and the stack overflows.', 'Recomputing the same subproblems (naive Fibonacci) instead of memoising.', 'Using removeFirst() on an array as a queue in a hot loop; it is O(n) each time.', 'Forgetting indirect on a recursive enum, which the compiler rejects.'],
        s: 'Recursive functions need a base case and benefit from memoisation; indirect enums model recursive data such as expression trees; stacks are LIFO, queues FIFO, and BFS with a queue and a visited set finds shortest paths, such as knight distances, in O(V + E).',
        p: { task: 'Write a recursive func sumDigits(_ n: Int) -> Int, then extend the knightDistance BFS to also return the path of squares it took.' },
        q: [
          { k: 'out', code: R`func countDown(_ n: Int) -> String {
    n == 0 ? "go" : "\(n) " + countDown(n - 1)
}
print(countDown(3))`, o: ['3 2 1 go', 'go 1 2 3', '3 2 1 0 go', '3 2 1'], a: 0, e: 'Each call adds its number and recurses until the base case returns "go".' },
          { k: 'out', code: R`var stack = [1, 2, 3]
stack.append(4)
_ = stack.popLast()
_ = stack.popLast()
print(stack.last ?? 0)`, o: ['2', '4', '3', '1'], a: 0, e: 'After pushing 4 and popping twice (4 then 3), the top is 2.' },
          { k: 'mc', q: 'Which data structure does breadth-first search use?', o: ['A queue', 'A stack', 'A binary heap only', 'A set only'], a: 0, e: 'BFS processes squares in the order they were discovered: first in, first out.' },
          { k: 'mc', q: 'What must every recursive function have?', o: ['A base case that stops the recursion', 'A loop', 'An inout parameter', 'A global variable'], a: 0, e: 'Without a base case, it calls itself forever and overflows the stack.' },
          { k: 'fill', q: 'Allow the enum to contain itself.', code: R`___ enum Tree {
    case leaf(Int)
    case node(Tree, Tree)
}`, a: ['indirect'], e: 'indirect tells Swift to store the recursive cases by reference.' },
          { k: 'bug', code: R`func power(_ b: Int, _ e: Int) -> Int {
    if e == 0 { return 0 }
    return b * power(b, e - 1)
}
print(power(2, 3))`, a: 2, e: 'Anything to the power 0 is 1. Returning 0 makes every result 0.', fix: '    if e == 0 { return 1 }' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`protocol Valued { var value: Int { get } }
extension Valued { var doubled: Int { value * 2 } }
struct Rook: Valued { let value = 5 }
print(Rook().doubled)`, o: ['10', '5', '25', 'error'], a: 0, e: 'The extension adds doubled to every conformer.' },
      { k: 'out', code: R`struct Pair: Equatable { let a: Int; let b: Int }
print(Pair(a: 1, b: 2) == Pair(a: 1, b: 2), Pair(a: 1, b: 2) == Pair(a: 2, b: 1))`, o: ['true false', 'true true', 'false false', 'false true'], a: 0, e: 'Synthesised == compares every stored property.' },
      { k: 'out', code: R`func maxOf<T: Comparable>(_ xs: T...) -> T { xs.max()! }
print(maxOf(3, 8, 2), maxOf("b", "a"))`, o: ['8 b', '8 a', '3 b', '2 a'], a: 0, e: 'Ints compare numerically, Strings alphabetically.' },
      { k: 'out', code: R`let r = ["a": 1, "b": 2, "c": 3].values.reduce(0, +)
print(r)`, o: ['6', '3', '123', '0'], a: 0, e: 'Sum does not depend on order: 1 + 2 + 3 = 6.' },
      { k: 'out', code: R`func f(_ n: Int) -> Int { n < 10 ? n : f(n / 10) }
print(f(4721))`, o: ['4', '1', '472', '47'], a: 0, e: 'Dividing by 10 repeatedly leaves the first digit, 4.' },
      { k: 'mc', q: 'Which framework provides the @Test attribute?', o: ['Swift Testing', 'XCTest', 'Foundation', 'SwiftPM'], a: 0, e: 'import Testing gives @Test, @Suite, #expect and #require.' },
      { k: 'mc', q: 'What is the main difference between «some P» and «any P»?', o: ['some is one fixed hidden type; any is a box that can hold different types', 'any is faster', 'some can only be used for parameters', 'They are identical'], a: 0, e: 'Opaque types keep one concrete type; existentials can vary.' },
      { k: 'mc', q: 'What is the complexity of a loop over n items that calls «array.contains» on an n-item array each time?', o: ['O(n²)', 'O(n)', 'O(log n)', 'O(1)'], a: 0, e: 'n iterations each doing an O(n) scan.' },
      { k: 'mc', q: 'Which command runs a package\'s tests?', o: ['swift test', 'swift check', 'swift run tests', 'xctest all'], a: 0, e: 'swift test builds and runs all test targets.' },
      { k: 'fill', q: 'Declare a placeholder type inside a protocol.', code: R`protocol Bag {
    ___ Item
    func add(_ x: Item)
}`, a: ['associatedtype'], e: 'associatedtype introduces a type the conformer chooses.' },
      { k: 'fill', q: 'Fill in the first line of Package.swift.', code: R`// ___: 6.0
import PackageDescription`, a: ['swift-tools-version'], e: 'The tools-version comment must be the first line.' },
      { k: 'bug', code: R`import Testing
@Test func addition() {
    let total = 2 + 2
    #expect(total = 4)
}`, a: 4, e: '#expect needs a Boolean comparison; = is assignment and does not compile.', fix: '    #expect(total == 4)' },
      { k: 'bug', code: R`func sum(_ xs: [Int]) -> Int {
    if xs.isEmpty { return 0 }
    return xs[0] + sum(xs)
}`, a: 3, e: 'The recursive call passes the same array, so it never shrinks and recursion never ends. Pass the rest.', fix: '    return xs[0] + sum(Array(xs.dropFirst()))' },
      { k: 'out', code: R`let words = ["bishop", "rook", "king", "knight"]
let g = Dictionary(grouping: words, by: { $0.count })
print(g[4]!.sorted(), g[6]!.count)`, o: ['["king", "rook"] 2', '["rook", "king"] 2', '["king", "rook"] 1', '["bishop", "knight"] 2'], a: 0, e: 'Four-letter words are rook and king (sorted: king, rook); six-letter words are bishop and knight.' }
    ]
  });
})();
