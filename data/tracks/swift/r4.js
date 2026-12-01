/* Swift — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('swift', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'ARC and memory management',
        b: R`
Swift does not use a garbage collector. Class instances are managed by **Automatic Reference Counting (ARC)**: the compiler inserts code that counts how many **strong references** point to each object, and frees the object the moment the count reaches zero. That makes memory use predictable, and «deinit» runs at a known time.

~~~swift
class Player {
    let name: String
    init(name: String) { self.name = name; print("\(name) joins") }
    deinit { print("\(name) leaves") }
}

var a: Player? = Player(name: "Ada")   // count 1: Ada joins
var b = a                              // count 2
a = nil                                // count 1, still alive
print("still here")
b = nil                                // count 0: Ada leaves
~~~
Structs and enums are values, not counted objects (though they can contain references that are).

### Retain cycles
If two objects hold strong references to each other, neither count can reach zero: a **retain cycle**, which leaks memory. Break it with **weak** or **unowned**:
- «weak var»: does not keep the object alive; it becomes «nil» automatically when the object goes away, so it must be an optional «var».
- «unowned»: also does not keep it alive, but is not optional. Use it only when the other object is guaranteed to outlive this one; accessing a freed unowned reference crashes.

~~~swift
class Team {
    let name: String
    var captain: Captain?
    init(name: String) { self.name = name }
    deinit { print("team \(name) freed") }
}

class Captain {
    weak var team: Team?          // weak breaks the cycle
    deinit { print("captain freed") }
}

var team: Team? = Team(name: "Knights")
let cap = Captain()
team?.captain = cap
cap.team = team
team = nil                        // team Knights freed
print(cap.team == nil)            // true: the weak reference was cleared
~~~
The classic pattern is the **delegate**: a child holds a «weak var delegate» back to its owner.

### Closures capture strongly
A closure stored on an object that mentions «self» creates a cycle. Use a **capture list**:
~~~swift
class Timer {
    var onTick: (() -> Void)?
    var ticks = 0
    func start() {
        onTick = { [weak self] in        // do not keep self alive
            guard let self else { return }
            self.ticks += 1
        }
    }
    deinit { print("timer freed") }
}
var timer: Timer? = Timer()
timer?.start()
timer?.onTick?()
print(timer?.ticks ?? 0)   // 1
timer = nil                // timer freed
~~~
Without «[weak self]», the timer would never print "timer freed". Xcode's **Memory Graph Debugger** and Instruments' **Leaks** tool find cycles you missed.`,
        m: ['Making both sides of a parent-child relationship strong, which leaks both objects.', 'Using unowned where the other object might be freed first, which crashes.', 'Capturing self strongly in a closure stored on self.', 'Thinking Swift has a tracing garbage collector that will clean up cycles eventually; it does not.'],
        s: 'ARC frees a class instance when its strong reference count reaches zero, so deinit runs predictably; strong reference cycles leak, and weak (optional, auto-nil) or unowned (non-optional, must outlive) references break them; use [weak self] capture lists in stored closures.',
        p: { task: 'Model a Game that owns an array of Move objects, where each Move refers back to its Game. Add deinit prints, show the leak with strong references, then fix it with weak and prove both objects are freed.' },
        q: [
          { k: 'out', code: R`class A {
    deinit { print("bye") }
}
var x: A? = A()
var y = x
x = nil
print("middle")
y = nil
print("end")`, o: ['middle\nbye\nend', 'bye\nmiddle\nend', 'middle\nend\nbye', 'middle\nend'], a: 0, e: 'y still holds the object after x = nil; it is freed when y becomes nil.' },
          { k: 'out', code: R`class Owner {}
class Pet { weak var owner: Owner? }
let p = Pet()
do {
    let o = Owner()
    p.owner = o
    print(p.owner == nil)
}
print(p.owner == nil)`, o: ['false\ntrue', 'false\nfalse', 'true\ntrue', 'true\nfalse'], a: 0, e: 'Inside the block o keeps the owner alive; afterwards the only reference is weak, so it becomes nil.' },
          { k: 'mc', q: 'When does ARC free a class instance?', o: ['When the number of strong references reaches zero', 'At random times chosen by a garbage collector', 'At the end of the program only', 'When you call free()'], a: 0, e: 'ARC is deterministic reference counting.' },
          { k: 'mc', q: 'Which reference must be an optional var?', o: ['weak', 'unowned', 'strong', 'let'], a: 0, e: 'weak references are set to nil automatically, so they must be optional variables.' },
          { k: 'fill', q: 'Avoid a retain cycle in the stored closure.', code: R`onTick = { [___ self] in self?.ticks += 1 }`, a: ['weak'], e: '[weak self] captures self weakly as an optional.' },
          { k: 'bug', code: R`class Parent { var child: Child? }
class Child {
    var parent: Parent?
}
let p = Parent()
p.child = Child()
p.child?.parent = p`, a: 3, e: 'Parent and child refer to each other strongly, so neither can ever be freed. The back-reference should be weak.', fix: '    weak var parent: Parent?' }
        ]
      },
      {
        t: 'Value semantics and copy-on-write',
        b: R`
Swift's standard collections are **value types** but store their elements in a heap buffer. Copying an array does not copy the elements straight away. Both copies share the buffer until one of them is **mutated**; only then is the buffer copied. This is **copy-on-write (CoW)**: you get the safety of values at the cost of references.

~~~swift
var a = Array(repeating: 0, count: 1_000_000)
var b = a          // cheap: shares the buffer
b[0] = 1           // now b copies the million elements, once
print(a[0], b[0])  // 0 1
~~~

### Building your own CoW type
Your own struct that wraps a class does **not** get CoW automatically. You add it with «isKnownUniquelyReferenced»:
~~~swift
final class Storage {
    var squares: [Int]
    init(_ s: [Int]) { squares = s }
}

struct Board {
    private var storage = Storage(Array(repeating: 0, count: 64))

    var copies = 0      // just to show when a copy happens

    subscript(i: Int) -> Int {
        get { storage.squares[i] }
        set {
            if !isKnownUniquelyReferenced(&storage) {
                storage = Storage(storage.squares)   // copy before writing
                copies += 1
            }
            storage.squares[i] = newValue
        }
    }
}

var b1 = Board()
b1[0] = 5            // unique: no copy
var b2 = b1
b2[1] = 7            // shared: b2 copies first
print(b1[1], b2[1], b1.copies, b2.copies)   // 0 7 0 1
~~~

### Why value semantics matter
- **Local reasoning**: when you hold a value, nobody else can change it behind your back.
- **Thread safety**: copies are independent, so value types made of other values are naturally «Sendable» (next lessons).
- **Performance traps**: CoW copies happen when a buffer is shared. Keeping an extra reference alive (for example a «let copy = array» you forgot about) can turn a cheap in-place append into a full copy. Mutate in place («array.append», «inout») rather than «array = array + [x]».

~~~swift
func addMove(_ moves: inout [String], _ m: String) {
    moves.append(m)          // in place, no copy when moves is unique
}
var game = ["e4"]
addMove(&game, "e5")
print(game)                  // ["e4", "e5"]
~~~
Use «reserveCapacity(_:)» when you know roughly how many elements you will add, to avoid repeated buffer growth.`,
        m: ['Assuming a struct containing a class instance has value semantics; the class is still shared unless you implement copy-on-write.', 'Keeping stray copies of a big array alive, which forces a full copy on the next mutation.', 'Writing array = array + [x] in a loop instead of append, creating a new array every time.', 'Thinking var b = a immediately copies all elements of an array.'],
        s: 'Arrays, dictionaries, sets and strings use copy-on-write: copies share storage until one is mutated. Your own struct wrapping a class needs isKnownUniquelyReferenced to get the same behaviour. Value semantics give local reasoning and thread safety; mutate in place and reserve capacity to avoid hidden copies.',
        p: { task: 'Build a struct MoveList that wraps a final class buffer and implements copy-on-write for an append(_:) method. Count how many real copies happen in a loop where you copy the list once.' },
        q: [
          { k: 'out', code: R`var a = [1, 2, 3]
var b = a
b.append(4)
a[0] = 9
print(a, b)`, o: ['[9, 2, 3] [1, 2, 3, 4]', '[9, 2, 3, 4] [9, 2, 3, 4]', '[1, 2, 3] [1, 2, 3, 4]', '[9, 2, 3] [9, 2, 3, 4]'], a: 0, e: 'Each array is an independent value; CoW only delays the copy.' },
          { k: 'out', code: R`final class Ref { var n = 0 }
struct W { var r = Ref() }
var x = W()
var y = x
y.r.n = 5
print(x.r.n)`, o: ['5', '0', 'nil', 'error'], a: 0, e: 'The struct is copied, but both copies hold the same class instance, so the change is shared.' },
          { k: 'mc', q: 'When does copy-on-write actually copy an array\'s storage?', o: ['When a shared buffer is about to be mutated', 'On every assignment', 'Never', 'When the array is printed'], a: 0, e: 'Copies happen lazily, just before a write to shared storage.' },
          { k: 'mc', q: 'Which function tells you whether a class instance has exactly one strong reference?', o: ['isKnownUniquelyReferenced', 'CFGetRetainCount', 'MemoryLayout.size', 'withUnsafePointer'], a: 0, e: 'isKnownUniquelyReferenced(&ref) is the standard way to implement CoW.' },
          { k: 'fill', q: 'Reserve space for 64 elements before appending them.', code: R`var squares: [Int] = []
squares.___(64)`, a: ['reserveCapacity'], e: 'reserveCapacity avoids repeated reallocation while growing.' },
          { k: 'bug', code: R`var moves: [String] = []
for i in 1...10_000 {
    moves = moves + ["m\(i)"]
}
print(moves.count)`, a: 3, e: 'This builds a brand-new array on every iteration, making the loop O(n²). Append in place instead.', fix: '    moves.append("m\(i)")' }
        ]
      },
      {
        t: 'async/await and structured concurrency',
        b: R`
**Concurrency** means several tasks making progress at once: downloading while the screen stays responsive, or analysing several positions in parallel. Since Swift 5.5 the language has built-in support.

### async and await
An «async» function can **suspend** while it waits (for the network, a timer, another task), letting the thread do other work. Calls to it are marked «await», which shows every point where suspension can happen:
~~~swift
func fetchRating(for player: String) async -> Int {
    try? await Task.sleep(for: .milliseconds(50))   // pretend network delay
    return player.count * 300
}

let r = await fetchRating(for: "Ada")    // top-level code in main.swift may await
print(r)                                 // 900
~~~
Async functions can also throw: «func load() async throws -> Data», called with «try await».

### Running work in parallel: async let
«async let» starts child tasks immediately and waits for them only when you need the results:
~~~swift
func evaluate(_ move: String) async -> Int {
    try? await Task.sleep(for: .milliseconds(100))
    return move.count
}

async let a = evaluate("e4")
async let b = evaluate("Nf3")
async let c = evaluate("O-O-O")
let scores = await [a, b, c]       // the three run at the same time: about 100 ms, not 300
print(scores)                      // [2, 3, 5]
~~~

### Task groups
For a dynamic number of child tasks, use a **task group**. Results arrive in completion order, so combine them in an order-independent way (or sort):
~~~swift
let total = await withTaskGroup(of: Int.self) { group in
    for depth in 1...4 {
        group.addTask { depth * depth }
    }
    var sum = 0
    for await value in group { sum += value }
    return sum
}
print(total)     // 30
~~~

### Structured vs unstructured
«async let» and task groups are **structured**: child tasks cannot outlive their parent scope, and cancelling the parent cancels the children. «Task { … }» creates an **unstructured** task, used to start async work from synchronous code (such as a button tap); keep a reference if you may need to cancel it:
~~~swift
let task = Task { () -> String in
    do {
        try await Task.sleep(for: .seconds(10))
        return "finished"
    } catch {
        return "cancelled"          // the sleep throws CancellationError
    }
}
task.cancel()
print(await task.value)             // cancelled
~~~
Long loops should check «Task.isCancelled» or call «try Task.checkCancellation()» to stop promptly.`,
        m: ['Calling async functions one after another with await when they could run in parallel with async let.', 'Assuming task-group results arrive in the order the tasks were added.', 'Starting many unstructured Task { } blocks that nobody can cancel.', 'Ignoring cancellation in long-running loops.'],
        s: 'async functions can suspend and are called with await (try await if they throw); async let and task groups run child tasks in parallel with structured lifetimes and cancellation; Task { } starts unstructured work from synchronous code; check for cancellation in long work.',
        p: { task: 'Write an async func score(_ position: Int) that sleeps for 50 ms and returns position * 2. Use a task group to score positions 1 to 10 in parallel, then print the total and measure the elapsed time with ContinuousClock.' },
        q: [
          { k: 'out', code: R`func twice(_ x: Int) async -> Int { x * 2 }
async let a = twice(3)
async let b = twice(4)
print(await a + b)`, o: ['14', '7', '12', '24'], a: 0, e: 'a is 6 and b is 8; their sum is 14 no matter which finishes first.' },
          { k: 'out', code: R`let n = await withTaskGroup(of: Int.self) { g in
    for i in 1...3 { g.addTask { i * 10 } }
    var s = 0
    for await v in g { s += v }
    return s
}
print(n)`, o: ['60', '30', '[10, 20, 30]', '6'], a: 0, e: '10 + 20 + 30 = 60, regardless of completion order.' },
          { k: 'mc', q: 'What does the await keyword mark?', o: ['A point where the function may suspend', 'A point where a new thread is always created', 'A place where errors are caught', 'A blocking call that freezes the thread'], a: 0, e: 'await marks potential suspension points; the thread is free to do other work meanwhile.' },
          { k: 'mc', q: 'Why are async let and task groups called "structured"?', o: ['Child tasks cannot outlive the scope that created them, and cancellation flows to them', 'They use structs', 'They run in a fixed order', 'They cannot throw'], a: 0, e: 'Structured concurrency ties child task lifetimes to their parent scope.' },
          { k: 'fill', q: 'Start this child task in parallel.', code: R`___ let best = evaluate("e4")`, a: ['async'], e: 'async let starts a child task immediately.' },
          { k: 'bug', code: R`func load() async throws -> String { "data" }
func run() async {
    do {
        let s = try load()
        print(s)
    } catch { print(error) }
}`, a: 4, e: 'An async function must be called with await (and try, because it throws).', fix: '        let s = try await load()' }
        ]
      },
      {
        t: 'Actors, Sendable and Swift 6 concurrency',
        b: R`
A **data race** happens when two threads access the same memory at the same time and at least one writes. The result is random corruption that is very hard to debug. Swift's answer is to make races **compile errors**.

### Actors
An **actor** is like a class that protects its state: only one task at a time can run code inside it. From outside, you must «await» its methods, because you may have to wait your turn:
~~~swift
actor Scoreboard {
    private var scores: [String: Int] = [:]

    func add(_ points: Int, to player: String) {
        scores[player, default: 0] += points      // safe: one task at a time
    }
    func score(of player: String) -> Int { scores[player] ?? 0 }
}

let board = Scoreboard()
await withTaskGroup(of: Void.self) { group in
    for _ in 1...100 {
        group.addTask { await board.add(1, to: "Ada") }
    }
}
print(await board.score(of: "Ada"))      // 100, every time
~~~
With a plain class and a dictionary, 100 concurrent updates could lose some writes or crash.

**Reentrancy:** while an actor method is suspended at an «await», other calls may run on the actor. Re-check your assumptions after every «await» inside an actor.

### The main actor
UI code must run on the main thread. «@MainActor» marks types, functions or properties that always run there:
~~~swift
@MainActor
final class GameViewModel {
    var status = "Your move"
    func update(after move: String) {
        status = "You played \(move)"       // always on the main actor
    }
}

let vm = await GameViewModel()
await vm.update(after: "e4")
print(await vm.status)                     // You played e4
~~~
In SwiftUI apps, views and view models are main-actor isolated.

### Sendable
A type is **Sendable** if its values can safely cross from one concurrency domain to another. Value types made of Sendable parts are Sendable automatically (when not public); actors are always Sendable; a class is only Sendable if it is «final» with immutable «let» properties of Sendable types (or uses its own locking, declared with «@unchecked Sendable», which you must get right yourself).
~~~swift
struct Move: Sendable {        // explicit conformance, checked by the compiler
    let from: String
    let to: String
}
let m = Move(from: "e2", to: "e4")
let t = Task { m.from + m.to }      // passing a Sendable value into a task is fine
print(await t.value)                // e2e4
~~~

### Swift 6 language mode
- In **Swift 5 mode** these rules are warnings (if you turn on strict concurrency checking).
- In the **Swift 6 language mode** (default for new packages with tools version 6.0) data-race safety is **enforced as errors**: sharing a non-Sendable class across tasks, or touching main-actor state from a background task, does not compile.
- Global mutable variables («var count = 0» at file scope in a library) are errors in Swift 6 mode unless isolated to an actor or made constant.
- Migrate gradually: enable «-strict-concurrency=complete» in Swift 5 mode, fix warnings module by module, then switch modes. Swift 6.2 adds options such as running code on the main actor by default to make app code easier.`,
        m: ['Using a class with mutable state from several tasks without an actor or lock.', 'Assuming actor state is unchanged after an await inside the actor (reentrancy).', 'Silencing errors with @unchecked Sendable without actually making the type thread-safe.', 'Updating UI state from a background task instead of on the main actor.'],
        s: 'Actors serialise access to their mutable state, so outside callers await their methods; @MainActor pins code to the main thread for UI; Sendable marks values that may cross concurrency domains; the Swift 6 language mode turns data-race risks into compile errors.',
        p: { task: 'Write an actor BankAccount with deposit and withdraw (which refuses to go below zero). Run 1,000 concurrent deposits of 1 in a task group and check the balance is exactly 1,000. Then try the same with a class and Swift 6 mode to read the compiler errors.' },
        q: [
          { k: 'out', code: R`actor Counter {
    var n = 0
    func bump() { n += 1 }
}
let c = Counter()
await withTaskGroup(of: Void.self) { g in
    for _ in 1...50 { g.addTask { await c.bump() } }
}
print(await c.n)`, o: ['50', 'a number below 50', '0', '1'], a: 0, e: 'The actor runs one bump at a time, so no increments are lost.' },
          { k: 'mc', q: 'Why must you await a method of an actor from outside it?', o: ['You may have to wait until the actor is free', 'Actor methods always throw', 'Actors run on the GPU', 'It is only a style rule'], a: 0, e: 'Access is serialised, so callers may suspend until their turn.' },
          { k: 'mc', q: 'What does the Swift 6 language mode change about data races?', o: ['Potential data races become compile errors', 'It adds a garbage collector', 'It makes every class an actor', 'It removes async/await'], a: 0, e: 'Data-race safety is enforced at compile time in Swift 6 mode.' },
          { k: 'mc', q: 'Which type is automatically safe to share between tasks?', o: ['A struct whose stored properties are all Sendable', 'Any class', 'A class with var properties', 'A closure that captures a mutable variable'], a: 0, e: 'Value types composed of Sendable parts are Sendable.' },
          { k: 'fill', q: 'Make sure this view model always runs on the main thread.', code: R`@___
final class BoardViewModel { var status = "" }`, a: ['MainActor'], e: '@MainActor isolates the class to the main actor.' },
          { k: 'bug', code: R`actor Clock {
    var seconds = 300
    func tick() { seconds -= 1 }
}
let clock = Clock()
clock.tick()`, a: 6, e: 'Calling an actor method from outside requires await.', fix: 'await clock.tick()' }
        ]
      },
      {
        t: 'Performance and profiling',
        b: R`
The first rule of performance: **measure, do not guess**. The second: measure a **release** build. Debug builds (-Onone) can be 10 times slower or more.

~~~bash
swift build -c release            # -O optimisation
swift run -c release chess-bench
~~~

### Measuring in code
«ContinuousClock» (Swift 5.7+) measures elapsed time precisely:
~~~swift
let clock = ContinuousClock()

let elapsed = clock.measure {
    var total = 0
    for i in 0..<1_000_000 { total &+= i % 7 }
    precondition(total > 0)          // use the result so it is not optimised away
}
print(elapsed < .seconds(10))        // true
// print(elapsed) shows something like "0.004 seconds"
~~~
For repeatable benchmarks, the community **package-benchmark** project (from Ordo One) runs many iterations and reports statistics. XCTest's «measure { }» works too.

### Instruments
**Instruments** (bundled with Xcode; Product, Profile, or Cmd-I) is Apple's profiler:
- **Time Profiler**: samples the call stack thousands of times per second to show where time goes.
- **Allocations** and **Leaks**: memory growth and leaked objects.
- **Swift Concurrency**: tasks and actors over time.
- **SwiftUI**: which views update too often.
On Linux, use «perf» and flame graphs; «valgrind» and «heaptrack» help with memory.

### Common Swift wins
~~~swift
// 1. Choose the right collection: Set lookups are O(1)
let legal: Set<String> = ["e4", "d4", "Nf3", "c4"]
print(legal.contains("Nf3"))          // true

// 2. Reserve capacity when the final size is known
var squares: [Int] = []
squares.reserveCapacity(64)
for i in 0..<64 { squares.append(i) }
print(squares.count)                  // 64

// 3. Avoid repeated String work in hot loops: build once, join once
let row = (1...8).map(String.init).joined(separator: " ")
print(row)                            // 1 2 3 4 5 6 7 8
~~~
More techniques:
- Mark classes «final» (and members «private») so the compiler can call methods directly instead of through dynamic dispatch.
- Prefer generics and «some» over «any» in hot code, so the compiler can specialise.
- Avoid unnecessary class allocations; structs often live on the stack.
- Whole-module optimisation (the default for release builds in SwiftPM and Xcode) lets the optimiser see across files.
- Look at «lazy» to avoid building intermediate arrays, and «ContiguousArray» for arrays of classes when you do not need Objective-C bridging.

Optimise the **algorithm** first (O(n²) to O(n log n) beats any micro-tweak), then use the profiler to find the true hot spot.`,
        m: ['Benchmarking a debug build and drawing conclusions from it.', 'Optimising code that the profiler shows is not a hot spot.', 'Letting the optimiser delete the benchmarked code because its result is never used.', 'Using existential any types and non-final classes in the tightest loops.'],
        s: 'Measure release builds with ContinuousClock, XCTest measure or package-benchmark; profile with Instruments (Time Profiler, Allocations, Leaks) or perf on Linux; fix algorithms first, then pick the right collections, reserve capacity, use final and generics, and rely on whole-module optimisation.',
        p: { task: 'Write two versions of a function that removes duplicate moves from a 50,000-element array (nested loops vs a Set). Time both with ContinuousClock in a release build and record the speed-up. Then open the slower one in Instruments\' Time Profiler.' },
        q: [
          { k: 'out', code: R`var xs: [Int] = []
xs.reserveCapacity(100)
for i in 1...5 { xs.append(i * i) }
print(xs.count, xs.capacity >= 100)`, o: ['5 true', '100 true', '5 false', '25 true'], a: 0, e: 'reserveCapacity changes capacity, not count; five elements were appended.' },
          { k: 'mc', q: 'Which Instruments template shows where CPU time is spent?', o: ['Time Profiler', 'Leaks', 'Network', 'Energy Log'], a: 0, e: 'Time Profiler samples call stacks to find hot code.' },
          { k: 'mc', q: 'Why should benchmarks use a release build?', o: ['Debug builds disable optimisation and can be many times slower', 'Release builds print more logs', 'Debug builds cannot measure time', 'Release builds use less disk space'], a: 0, e: 'Only optimised (-O) builds show real performance.' },
          { k: 'mc', q: 'How does marking a class final help performance?', o: ['The compiler can call its methods directly instead of using dynamic dispatch', 'It makes the class a struct', 'It stops ARC', 'It moves the class to the GPU'], a: 0, e: 'final means no overrides are possible, enabling static dispatch and inlining.' },
          { k: 'fill', q: 'Create a clock for measuring elapsed time.', code: R`let clock = ___()
let t = clock.measure { work() }`, a: ['ContinuousClock'], e: 'ContinuousClock measures elapsed wall time including while suspended.' },
          { k: 'bug', code: R`func heavyWork() -> Int { (1...100_000).reduce(0, &+) }
let clock = ContinuousClock()
let start = clock.now
let result = heavyWork()
let elapsed = start - clock.now
print(result, elapsed)`, a: 5, e: 'The subtraction is the wrong way round, so the measured duration comes out negative. Subtract the start from the later instant.', fix: 'let elapsed = clock.now - start' }
        ]
      },
      {
        t: 'Property wrappers, result builders and macros',
        b: R`
Swift has several features that let library authors build **domain-specific syntax**. SwiftUI, SwiftData and Swift Testing are built on them.

### Property wrappers
A property wrapper reuses get/set logic. Declare it with «@propertyWrapper» and a «wrappedValue»:
~~~swift
@propertyWrapper
struct Clamped {
    private var value: Int
    let range: ClosedRange<Int>

    init(wrappedValue: Int, _ range: ClosedRange<Int>) {
        self.range = range
        self.value = min(max(wrappedValue, range.lowerBound), range.upperBound)
    }

    var wrappedValue: Int {
        get { value }
        set { value = min(max(newValue, range.lowerBound), range.upperBound) }
    }
}

struct Square {
    @Clamped(1...8) var rank: Int = 4
}

var sq = Square()
sq.rank = 12
print(sq.rank)      // 8
sq.rank = -3
print(sq.rank)      // 1
~~~
SwiftUI's «@State», «@Binding» and «@Environment» are property wrappers.

### Result builders
A **result builder** turns a list of statements into one combined value. SwiftUI's «ViewBuilder» is why you can list views inside «VStack { … }»:
~~~swift
@resultBuilder
struct MovesBuilder {
    static func buildBlock(_ parts: String...) -> [String] { parts }
}

func game(@MovesBuilder _ content: () -> [String]) -> String {
    content().enumerated().map { "\($0.offset + 1). \($0.element)" }.joined(separator: " ")
}

let pgn = game {
    "e4 e5"
    "Nf3 Nc6"
    "Bb5 a6"
}
print(pgn)     // 1. e4 e5 2. Nf3 Nc6 3. Bb5 a6
~~~
Builders can also support «if», «for» and optional parts via «buildOptional», «buildEither» and «buildArray».

### Macros (Swift 5.9+)
**Macros** generate code at compile time. They are written as separate packages using **SwiftSyntax** and run inside the compiler, and you can expand them in Xcode (right-click, Expand Macro) to see exactly what they produce.
- **Freestanding** macros start with «#»: «#expect(x == 1)» and «#Preview { ContentView() }» for Xcode previews.
- **Attached** macros start with «@»: «@Observable» (adds change tracking to a class for SwiftUI), «@Model» (SwiftData), «@Test».

~~~swift
// Built-in compiler "magic" values work like tiny freestanding expressions:
func log(_ message: String, line: Int = #line, function: String = #function) {
    print("[\(function):\(line)] \(message)")
}
func play() { log("castled") }
play()      // [play():5] castled
~~~
Writing your own macro is an advanced task: create one with «swift package init --type macro», implement a type conforming to a protocol such as «ExpressionMacro», and test it with SwiftSyntax's macro testing helpers.

### Key paths and dynamic member lookup
A **key path** («\Player.rating») refers to a property without reading it yet. «@dynamicMemberLookup» lets a wrapper forward property access through key paths, which keeps wrapper types type-safe:
~~~swift
struct Player { var name: String; var rating: Int }

@dynamicMemberLookup
struct Snapshot<T> {
    let value: T
    subscript<U>(dynamicMember kp: KeyPath<T, U>) -> U { value[keyPath: kp] }
}

let s = Snapshot(value: Player(name: "Ada", rating: 2100))
print(s.name, s.rating)             // Ada 2100
let path = \Player.rating
print(s.value[keyPath: path])       // 2100
~~~`,
        m: ['Forgetting the wrappedValue property, which every property wrapper must have.', 'Treating macros as runtime functions; they expand at compile time, so inspect the expansion when debugging.', 'Building a custom result builder without buildOptional/buildEither and then being surprised that if statements do not compile inside it.', 'Overusing these features in app code where a plain function would be clearer.'],
        s: 'Property wrappers (@propertyWrapper with wrappedValue) reuse property logic and power @State; result builders (@resultBuilder) turn statement lists into values like SwiftUI views; macros (Swift 5.9+) generate code at compile time, as in #expect, #Preview and @Observable; key paths and @dynamicMemberLookup give type-safe property forwarding.',
        p: { task: 'Write a property wrapper @Trimmed that removes leading and trailing spaces from a String whenever it is set, and use it on a Player.name property. Then expand @Observable on a class in Xcode and read the generated code.' },
        q: [
          { k: 'out', code: R`@propertyWrapper
struct Doubled {
    private var v = 0
    var wrappedValue: Int {
        get { v }
        set { v = newValue * 2 }
    }
}
struct S { @Doubled var x: Int }
var s = S()
s.x = 5
print(s.x)`, o: ['10', '5', '0', '20'], a: 0, e: 'The setter stores 5 * 2, and the getter returns it.' },
          { k: 'out', code: R`@resultBuilder
struct Joiner {
    static func buildBlock(_ parts: String...) -> String { parts.joined(separator: "+") }
}
func make(@Joiner _ f: () -> String) -> String { f() }
print(make { "a"; "b"; "c" })`, o: ['a+b+c', 'abc', 'c', 'a b c'], a: 0, e: 'buildBlock receives all three strings and joins them with +.' },
          { k: 'mc', q: 'When does a Swift macro run?', o: ['At compile time, generating code', 'At run time, each time it is called', 'Only in debug builds', 'Only on the main actor'], a: 0, e: 'Macros expand during compilation.' },
          { k: 'mc', q: 'Which SwiftUI-related feature is a macro rather than a property wrapper?', o: ['@Observable', '@State', '@Binding', '@Environment'], a: 0, e: '@Observable (Observation framework, Swift 5.9) is an attached macro.' },
          { k: 'fill', q: 'Every property wrapper must provide this property.', code: R`@propertyWrapper
struct Logged<T> {
    var ___: T
}`, a: ['wrappedValue'], e: 'wrappedValue is what the wrapped property reads and writes.' },
          { k: 'bug', code: R`@propertyWrapper
struct Upper {
    private var s = ""
    var value: String {
        get { s }
        set { s = newValue.uppercased() }
    }
}`, a: 4, e: 'A property wrapper must expose a property named wrappedValue; otherwise @propertyWrapper fails to compile.', fix: '    var wrappedValue: String {' }
        ]
      },
      {
        t: 'Professional debugging: LLDB, sanitizers and memory tools',
        b: R`
Some bugs only appear under load, in release builds, or once in a thousand runs. Professional Swift developers use a toolbox beyond «print».

### LLDB beyond the basics
~~~bash
(lldb) breakpoint set --name Board.move           # break on a function
(lldb) breakpoint modify -c 'square == "e4"' 1     # only when a condition holds
(lldb) watchpoint set variable self.moveCount      # stop when memory changes
(lldb) expression moveCount = 0                    # change state while paused
(lldb) frame variable --depth 2 board              # inspect nested values
(lldb) thread backtrace all                        # every thread's stack
~~~
In Xcode you can attach **actions** to breakpoints (log a message, play a sound) and tick "Automatically continue" to get print debugging **without editing code**. A **Swift Error breakpoint** stops whenever any error is thrown.

### Sanitizers
Sanitizers add run-time checks that catch bugs at the exact moment they happen:
~~~bash
swift build --sanitize=thread       # Thread Sanitizer: data races
swift test --sanitize=address       # Address Sanitizer: memory errors in unsafe code
swift run --sanitize=undefined      # Undefined Behaviour Sanitizer
~~~
In Xcode, enable them in the scheme's Run settings, under Diagnostics. Thread Sanitizer is invaluable while migrating to Swift 6 concurrency; Address Sanitizer matters when you use «UnsafePointer» or C libraries.

### Catching problems in code
~~~swift
func parseSquare(_ s: String) -> (file: Int, rank: Int)? {
    guard s.count == 2,
          let f = s.first?.asciiValue, let r = s.last?.wholeNumberValue,
          (97...104).contains(f), (1...8).contains(r) else {
        return nil
    }
    return (Int(f) - 97, r)
}
print(parseSquare("e4").map { "\($0.file),\($0.rank)" } ?? "invalid")   // 4,4
print(parseSquare("z9").map { "\($0.file),\($0.rank)" } ?? "invalid")   // invalid
~~~
Validating input at the boundary and returning optionals or throwing errors means bugs show up as clear failures, not corrupted state far away.

### Logging that stays in production
Prints disappear in shipped apps. Use structured logging instead:
~~~swift
import os

let logger = Logger(subsystem: "com.example.chess", category: "engine")
let depth = 12
logger.info("search started at depth \(depth)")
logger.error("illegal move received: \("e9", privacy: .public)")
~~~
Apple's unified logging («os.Logger») is fast, filterable in the **Console** app and in Xcode, and redacts dynamic values by default for privacy. On Linux and servers, the **swift-log** package («import Logging») provides the same idea with pluggable back ends.

### Memory tools
- Xcode's **Memory Graph Debugger** (the three-circles button while paused) shows who holds each object, and flags leaked cycles.
- Instruments' **Allocations** and **Leaks** templates track growth over time.
- Crash reports from users arrive in Xcode's **Organizer**; symbolicate them with the build's dSYM file to see real function names.`,
        m: ['Debugging a release-only bug with only debug builds; reproduce with the same configuration.', 'Leaving Thread Sanitizer off while changing concurrent code.', 'Logging sensitive user data publicly instead of relying on os.Logger privacy redaction.', 'Losing dSYM files for shipped builds, which makes crash reports unreadable.'],
        s: 'LLDB offers conditional breakpoints, watchpoints, expression and logging breakpoints; Thread, Address and Undefined Behaviour Sanitizers catch races and memory errors at the moment they happen; os.Logger and swift-log give production logging; the Memory Graph Debugger, Instruments and symbolicated crash reports finish the toolbox.',
        p: { task: 'Write a small program with a deliberate data race (two threads incrementing a shared class property via DispatchQueue.concurrentPerform) in Swift 5 mode. Run it with --sanitize=thread and read the report, then fix it with an actor or a Mutex.' },
        q: [
          { k: 'out', code: R`func parse(_ s: String) -> Int? {
    guard let n = Int(s), (1...8).contains(n) else { return nil }
    return n
}
print([ "3", "9", "x", "8" ].compactMap(parse))`, o: ['[3, 8]', '[3, 9, 8]', '[3]', '[3, nil, nil, 8]'], a: 0, e: '9 is out of range and x is not a number, so both become nil and are dropped.' },
          { k: 'mc', q: 'Which sanitizer finds data races?', o: ['Thread Sanitizer', 'Address Sanitizer', 'Undefined Behaviour Sanitizer', 'Leaks'], a: 0, e: 'TSan detects unsynchronised concurrent memory access.' },
          { k: 'mc', q: 'What does an LLDB watchpoint do?', o: ['Stops when a variable\'s memory is written', 'Stops at a line number', 'Prints the backtrace', 'Restarts the program'], a: 0, e: 'Watchpoints trigger on memory changes, wherever they happen.' },
          { k: 'mc', q: 'What is needed to turn addresses in a crash report into function names?', o: ['The build\'s dSYM debug symbols', 'The source code only', 'An internet connection', 'Thread Sanitizer'], a: 0, e: 'Symbolication uses the dSYM that matches the shipped binary.' },
          { k: 'fill', q: 'Build the package with Thread Sanitizer.', code: R`swift build --sanitize=___`, a: ['thread'], e: '--sanitize=thread enables TSan.' },
          { k: 'bug', code: R`import os
let logger = Logger(subsystem: "com.example.chess", category: "net")
let token = "secret-123"
logger.info("token: \(token, privacy: .public)")`, a: 4, e: 'Marking a secret token as public writes it into system logs in plain text. Keep it private (the default) or do not log it.', fix: 'logger.info("token: \\(token, privacy: .private)")' }
        ]
      },
      {
        t: 'Architecture and design patterns in Swift',
        b: R`
Patterns are reusable answers to recurring design problems, like standard openings. Swift's protocols, value types and closures shape how they look.

### Dependency injection with protocols
Pass dependencies in instead of creating them inside. Code then depends on a **protocol**, so tests can supply a fake:
~~~swift
protocol RatingService {
    func rating(for player: String) async throws -> Int
}

struct FakeRatings: RatingService {             // used in tests and previews
    func rating(for player: String) async throws -> Int { 1500 }
}

struct MatchMaker {
    let ratings: any RatingService               // injected
    func isFair(_ a: String, _ b: String) async throws -> Bool {
        let ra = try await ratings.rating(for: a)
        let rb = try await ratings.rating(for: b)
        return abs(ra - rb) <= 200
    }
}

let mm = MatchMaker(ratings: FakeRatings())
print(try await mm.isFair("Ada", "Bo"))         // true
~~~
A real «HTTPRatingService» would conform to the same protocol and call a server with «URLSession».

### Delegation and callbacks
**Delegation** (used throughout UIKit, such as «UITableViewDelegate») lets an object hand decisions to another object through a protocol, held «weak» to avoid cycles. Modern Swift often uses closures or «AsyncStream» instead.

### MVVM with SwiftUI and Observation
Most SwiftUI apps use **Model-View-ViewModel**: plain **models** (structs), a **view model** that holds state and logic, and **views** that only display it. Since iOS 17 / macOS 14, the «@Observable» macro makes the view model observable:
~~~swift
import SwiftUI
import Observation

@Observable
@MainActor
final class GameModel {
    var moves: [String] = []
    var status: String { moves.isEmpty ? "New game" : "\(moves.count) moves played" }
    func play(_ move: String) { moves.append(move) }
}

struct GameView: View {
    @State private var model = GameModel()
    var body: some View {
        VStack {
            Text(model.status)
            Button("Play e4") { model.play("e4") }
        }
    }
}
~~~
SwiftUI re-renders only the views that read the properties that changed. Other architectures you will meet: **The Composable Architecture** (TCA, a popular open-source library from Point-Free), **VIPER** and plain **MVC** in older UIKit code.

### Other Swift-flavoured patterns
~~~swift
// Strategy via closures: swap the evaluation function
struct Engine {
    var evaluate: (String) -> Int
}
let greedy = Engine(evaluate: { $0.contains("x") ? 3 : 0 })   // captures score
print(greedy.evaluate("Nxe5"), greedy.evaluate("Nf3"))         // 3 0

// Factory with a static method on a protocol
protocol Piece { var symbol: String { get } }
struct Queen: Piece { let symbol = "Q" }
extension Piece where Self == Queen { static var queen: Queen { Queen() } }
func place(_ p: some Piece) -> String { "placed \(p.symbol)" }
print(place(.queen))                                           // placed Q
~~~
- Keep **models as value types**; isolate side effects (network, disk) behind protocols.
- Split large apps into **modules** (local Swift packages) by feature; this speeds builds and enforces boundaries with access control.
- Avoid singletons for anything you want to test; inject them instead.`,
        m: ['Creating dependencies (network clients, databases) inside types, which makes them impossible to test.', 'Putting business logic in SwiftUI views instead of models or view models.', 'Strong delegate references causing retain cycles.', 'Choosing a heavyweight architecture for a tiny app; match the pattern to the problem.'],
        s: 'Depend on protocols and inject implementations so tests can use fakes; delegation (weak) and closures handle callbacks; SwiftUI apps commonly use MVVM with @Observable view models on the main actor; keep models as values, isolate side effects, and split big apps into feature packages.',
        p: { task: 'Design a protocol MoveStore with save and load methods. Write an InMemoryMoveStore for tests and a FileMoveStore that uses JSON files, and a GameModel that receives a MoveStore in its initialiser. Write a Swift Testing test using the in-memory store.' },
        q: [
          { k: 'out', code: R`protocol Dice { func roll() -> Int }
struct LoadedDice: Dice { func roll() -> Int { 6 } }
struct Game {
    let dice: any Dice
    func turn() -> Int { dice.roll() + dice.roll() }
}
print(Game(dice: LoadedDice()).turn())`, o: ['12', '6', 'a random number', '66'], a: 0, e: 'The injected fake always rolls 6, which makes the result deterministic and testable.' },
          { k: 'mc', q: 'What is the main benefit of injecting a protocol-typed dependency?', o: ['Tests and previews can supply a fake implementation', 'It makes the code run faster', 'It removes the need for protocols', 'It avoids ARC'], a: 0, e: 'Dependency injection decouples code from concrete services.' },
          { k: 'mc', q: 'Which macro makes a class observable by SwiftUI on iOS 17 and later?', o: ['@Observable', '@Published', '@StateObject', '@Binding'], a: 0, e: '@Observable from the Observation framework replaced most ObservableObject usage.' },
          { k: 'mc', q: 'In MVVM, where should game logic such as move validation live?', o: ['In the model or view model, not in the view', 'In the SwiftUI view body', 'In Info.plist', 'In the asset catalogue'], a: 0, e: 'Views should only display state and forward user actions.' },
          { k: 'fill', q: 'Hold the delegate without creating a retain cycle.', code: R`___ var delegate: BoardDelegate?`, a: ['weak'], e: 'Delegates are usually weak references.' },
          { k: 'bug', code: R`protocol Clock { func now() -> Int }
struct SystemClock: Clock { func now() -> Int { 42 } }
struct FakeClock: Clock { func now() -> Int { 0 } }
struct Timer {
    let clock: any Clock = SystemClock()
    func elapsed(since t: Int) -> Int { clock.now() - t }
}
let t = Timer(clock: FakeClock())`, a: 5, e: 'A let property with a default value cannot be set by the memberwise initialiser, so the clock cannot be injected. Declare it without a default.', fix: '    let clock: any Clock' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`class Node {
    let id: Int
    init(_ id: Int) { self.id = id }
    deinit { print("free \(id)") }
}
var a: Node? = Node(1)
var b: Node? = Node(2)
a = nil
b = nil
print("done")`, o: ['free 1\nfree 2\ndone', 'done', 'done\nfree 1\nfree 2', 'free 2\nfree 1\ndone'], a: 0, e: 'Each object is freed the moment its last strong reference is set to nil.' },
      { k: 'out', code: R`var x = [1, 2]
var y = x
y.append(3)
print(x.count + y.count)`, o: ['5', '6', '4', '3'], a: 0, e: 'x keeps 2 elements, y has 3: 2 + 3 = 5.' },
      { k: 'out', code: R`func f(_ n: Int) async -> Int { n + 1 }
let r = await f(await f(1))
print(r)`, o: ['3', '2', '1', '4'], a: 0, e: 'The inner call returns 2, the outer returns 3.' },
      { k: 'out', code: R`actor Tally {
    var items: [String] = []
    func add(_ s: String) { items.append(s) }
}
let t = Tally()
await t.add("e4")
await t.add("e5")
print(await t.items.count)`, o: ['2', '0', '1', 'error'], a: 0, e: 'Sequential awaited calls each append one item.' },
      { k: 'out', code: R`struct P { var name: String; var rating: Int }
let path = \P.rating
let p = P(name: "Bo", rating: 1800)
print(p[keyPath: path] + 1)`, o: ['1801', '1800', 'Bo', 'error'], a: 0, e: 'The key path reads the rating property, then 1 is added.' },
      { k: 'mc', q: 'Which reference type is non-optional and crashes if the object has been freed?', o: ['unowned', 'weak', 'strong', 'lazy'], a: 0, e: 'unowned assumes the referenced object outlives the reference.' },
      { k: 'mc', q: 'Which construct guarantees one-at-a-time access to its mutable state?', o: ['actor', 'struct', 'protocol', 'enum'], a: 0, e: 'Actors serialise access to their isolated state.' },
      { k: 'mc', q: 'Where should you measure an optimisation?', o: ['In a release build, with a profiler or benchmark', 'In a debug build in the simulator', 'By reading the code only', 'In a playground'], a: 0, e: 'Only optimised builds reflect real performance.' },
      { k: 'mc', q: 'What does SwiftUI\'s «@State» rely on?', o: ['A property wrapper', 'A macro that runs at run time', 'An actor', 'Objective-C runtime swizzling'], a: 0, e: '@State is declared as a property wrapper.' },
      { k: 'fill', q: 'Run several child tasks and wait for each later.', code: R`async ___ a = load(1)
async let b = load(2)`, a: ['let'], e: 'async let starts child tasks immediately.' },
      { k: 'fill', q: 'Declare a property wrapper type.', code: R`@___
struct Trimmed { var wrappedValue: String }`, a: ['propertyWrapper'], e: '@propertyWrapper marks the type as a wrapper.' },
      { k: 'bug', code: R`class Downloader {
    var onDone: (() -> Void)?
    var count = 0
    func start() {
        onDone = { self.count += 1 }
    }
}`, a: 5, e: 'The stored closure captures self strongly, and self stores the closure: a retain cycle. Capture self weakly.', fix: '        onDone = { [weak self] in self?.count += 1 }' },
      { k: 'bug', code: R`func score(_ m: String) async -> Int { m.count }
func best() async -> Int {
    async let a = score("e4")
    async let b = score("Nf3")
    return max(a, b)
}`, a: 5, e: 'Reading async let values requires await.', fix: '    return await max(a, b)' },
      { k: 'mc', q: 'Which tool finds memory errors such as use-after-free in unsafe code?', o: ['Address Sanitizer', 'Thread Sanitizer', 'swift-format', 'Time Profiler'], a: 0, e: 'ASan instruments memory accesses to catch invalid ones.' }
    ]
  });
})();
