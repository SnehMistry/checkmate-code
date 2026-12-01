/* Kotlin — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('kotlin', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Coroutines',
        b: R`
**Coroutines** are Kotlin's way to write asynchronous code that reads like normal code. They are very lightweight — you can run thousands.

~~~kotlin
import kotlinx.coroutines.*

suspend fun analyse(move: String): String {
    delay(100)                       // suspends without blocking a thread
    return "$move: +0.3"
}

fun main() = runBlocking {
    val results = listOf("e4", "d4", "c4").map { move ->
        async { analyse(move) }      // start concurrently
    }.awaitAll()
    println(results)                 // about 100ms total, not 300ms

    val job = launch {
        repeat(1000) { i -> println("thinking $i"); delay(50) }
    }
    delay(130)
    job.cancel()                     // cooperative cancellation
    println("stopped")

    val best = withTimeoutOrNull(500) { analyse("Nf3") }
    println(best)
}
~~~

- «suspend» functions can pause and resume.
- «launch» starts a job with no result; «async» returns a «Deferred» you «await».
- **Structured concurrency**: coroutines live inside a scope, so when the scope is cancelled, its children are cancelled too — no leaks.
- «Dispatchers.IO» for blocking I/O, «Dispatchers.Default» for CPU work, «Dispatchers.Main» for Android UI.
- **Flow** streams many values over time: «flow { emit(1); emit(2) }».

### Scopes, dispatchers and cancellation
«coroutineScope { }» creates a child scope inside a suspend function: it waits for all its children, and if one fails, the others are cancelled. Pass a dispatcher to choose where work runs:

~~~kotlin
import kotlinx.coroutines.*

suspend fun loadBoth(): String = coroutineScope {
    val a = async(Dispatchers.Default) { (1..1000).sum() }   // CPU work
    val b = async(Dispatchers.Default) { (1..10).sum() }
    "${"${"}a.await()} ${"${"}b.await()}"
}

fun main() = runBlocking {
    println(loadBoth())                           // 500500 55
    val job = launch {
        delay(1000)
        println("never printed")
    }
    job.cancelAndJoin()                           // cancel, then wait until it has stopped
    println("cancelled: ${"${"}job.isCancelled}")       // cancelled: true
}
~~~
Cancellation is **cooperative**: suspending functions such as «delay» notice it. A long CPU loop should check «isActive» or call «ensureActive()» now and then.`,
        m: ['Using GlobalScope (leaks) instead of a structured scope.', 'Blocking calls (Thread.sleep) inside coroutines — use delay.', 'Swallowing CancellationException in catch blocks.'],
        s: 'suspend functions, launch/async, structured concurrency, dispatchers and Flow make asynchronous Kotlin simple and leak-free.',
        q: [
          { k: 'mc', q: 'Which builder returns a result you can await?', o: ['async', 'launch', 'runBlocking only', 'repeat'], a: 0, e: 'async returns Deferred<T>.' },
          { k: 'mc', q: 'Why prefer delay() over Thread.sleep() in a coroutine?', o: ['delay suspends without blocking the thread', 'delay is more accurate', 'sleep is deprecated', 'No difference'], a: 0, e: 'Other coroutines can use the thread meanwhile.' },
          { k: 'mc', q: 'Structured concurrency means…', o: ['Child coroutines are bound to a scope and cancelled with it', 'Coroutines run in order', 'One thread per coroutine', 'Using classes for async code'], a: 0, e: 'No forgotten background work.' },
          {
            k: 'out',
            code: R`import kotlinx.coroutines.*

fun main() = runBlocking {
    val a = async { delay(100); 2 }
    val b = async { delay(50); 3 }
    println(a.await() * b.await())
}`,
            o: ['6', '5', '23', '0'],
            a: 0,
            e: 'Each async returns its last expression. Whatever order they finish in, await gives 2 and 3, and 2 * 3 = 6.'
          },
          { k: 'fill', q: 'Mark a function that may pause without blocking a thread.', code: R`___ fun fetchRating(name: String): Int {
    delay(10)
    return 1500
}`, a: ['suspend'], e: 'Only suspend functions (or coroutines) can call other suspend functions such as delay.' },
          {
            k: 'bug',
            code: R`import kotlinx.coroutines.*

suspend fun think(): String { delay(100); return "e4" }

fun main() {
    println(think())
}`,
            a: 5,
            e: 'A suspend function can only be called from a coroutine or another suspend function. runBlocking starts a coroutine for main.',
            fix: 'fun main() = runBlocking {'
          }
        ],
        p: { task: 'Fetch three fake "engine evaluations" in parallel with async and print the best one.' }
      },
      {
        t: 'Flows and channels',
        b: R`
A «suspend» function returns **one** value. A **Flow** delivers **many** values over time, such as live moves from an online game.

### Cold flows
A flow built with «flow { }» is **cold**: nothing runs until someone **collects** it, and each collector gets its own fresh run.

~~~kotlin
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.runBlocking

fun moves(): Flow<String> = flow {
    for (m in listOf("e4", "e5", "Nf3", "Nc6")) {
        emit(m)                           // send one value downstream
    }
}

fun main() = runBlocking {
    moves()
        .filter { it.length == 2 }
        .map { it.uppercase() }
        .collect { println(it) }          // E4, then E5
    println(moves().take(3).toList())     // [e4, e5, Nf3]
}
~~~
Flows have the operators you know from collections («map», «filter», «take») plus time-aware ones such as «debounce» and «combine». «flowOn(Dispatchers.IO)» moves the upstream work to another dispatcher.

### StateFlow and channels
- **StateFlow** always holds a **current value** and tells collectors when it changes. It is the standard way to expose UI state on Android.
- **SharedFlow** broadcasts events to many collectors.
- A **Channel** is a queue between coroutines: one side «send»s, the other «receive»s. Each value goes to exactly one receiver.

~~~kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow

fun main() = runBlocking {
    val score = MutableStateFlow(0)
    score.value += 1
    score.value += 1
    println(score.value)                  // 2

    val channel = Channel<String>()
    launch {
        for (m in listOf("d4", "d5")) channel.send(m)
        channel.close()                   // no more values: lets the loop below end
    }
    for (m in channel) println("received $m")   // received d4, then received d5
}
~~~`,
        m: ['Building a flow and never collecting it, then wondering why nothing happens.', 'Forgetting to close a channel, so a for loop over it waits forever.', 'Using a cold flow where the UI needs a current value; use StateFlow for state.'],
        s: 'Flow streams many values; flow { } is cold and runs only when collected; map, filter, take and toList work on flows; StateFlow holds a current value for state; channels pass values between coroutines and must be closed when finished.',
        q: [
          {
            k: 'out',
            code: R`import kotlinx.coroutines.flow.*
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    val r = flowOf(1, 2, 3, 4).map { it * it }.filter { it > 4 }.toList()
    println(r)
}`,
            o: ['[9, 16]', '[1, 4, 9, 16]', '[3, 4]', '[16]'],
            a: 0,
            e: 'The squares are 1, 4, 9 and 16; only 9 and 16 are greater than 4.'
          },
          { k: 'mc', q: 'What does it mean that a flow built with flow { } is cold?', o: ['Its code runs only when it is collected, once per collector', 'It runs on a frozen thread', 'It caches every value forever', 'It can only emit numbers'], a: 0, e: 'Hot streams such as StateFlow exist independently of collectors.' },
          { k: 'mc', q: 'Why is StateFlow popular for UI state?', o: ['It always has a current value and notifies collectors when it changes', 'It is the only flow that can emit Strings', 'It runs without coroutines', 'It stores data on disk'], a: 0, e: 'A screen can always read the latest state, and redraw on changes.' },
          { k: 'fill', q: 'Run the flow and print every value.', code: 'moves().___ { println(it) }', a: ['collect'], e: 'collect is the terminal operator that starts a cold flow.' },
          {
            k: 'bug',
            code: R`import kotlinx.coroutines.flow.*
import kotlinx.coroutines.runBlocking

fun main() {
    runBlocking {
        val f = flow { emit("e4"); emit("e5") }
        f.map { it.uppercase() }
    }
}`,
            a: 7,
            e: 'map only describes a new flow; nothing runs and nothing is printed until a terminal operator such as collect is called.',
            fix: '        f.map { it.uppercase() }.collect { println(it) }'
          }
        ],
        p: { task: 'Write a flow that emits the numbers 10 down to 1 with delay(100) between them (a countdown clock), and collect it to print each value, then "Flag fell!".' }
      },
      {
        t: 'Shared state and thread safety',
        b: R`
When several threads change the same variable, updates can get lost. «count++» is really three steps (read, add, write), and two threads can interleave them. This is a **race condition**.

~~~kotlin
import kotlinx.coroutines.*

fun main() = runBlocking {
    var counter = 0
    withContext(Dispatchers.Default) {          // a pool of several threads
        repeat(1000) { launch { counter++ } }   // ❌ unsafe
    }
    println(counter)                            // often less than 1000!
}
~~~

The **Java Memory Model** also says that, without synchronisation, one thread may not even *see* another thread's writes. Kotlin on the JVM follows the same rules.

### Ways to make it safe
- **Do not share**: keep mutable state inside one coroutine and send it messages, or use immutable data.
- **Atomics**: «AtomicInteger.incrementAndGet()» does read-add-write as one step.
- **Mutex** (kotlinx.coroutines): «mutex.withLock { }» lets one coroutine in at a time. It **suspends** while waiting instead of blocking a thread.
- **synchronized(lock) { }** and «@Volatile» for plain threads.
- Thread-safe collections such as «ConcurrentHashMap».

~~~kotlin
import java.util.concurrent.atomic.AtomicInteger
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

fun main() = runBlocking {
    val atomic = AtomicInteger(0)
    val mutex = Mutex()
    var guarded = 0
    withContext(Dispatchers.Default) {
        repeat(1000) {
            launch {
                atomic.incrementAndGet()
                mutex.withLock { guarded++ }
            }
        }
    }
    println("${"${"}atomic.get()} $guarded")      // 1000 1000
}
~~~
«withContext» waits for all the coroutines launched inside it, so both counters are complete when they are printed.

### A simpler rule
Most bugs vanish if shared data is **immutable** (val, read-only collections, data classes with copy) and each piece of mutable state has one clear owner.`,
        m: ['Assuming count++ is safe because it is one line of code.', 'Using synchronized or blocking locks inside coroutines; prefer Mutex, which suspends.', 'Reading with get() and then writing with set() on an atomic, which breaks atomicity.'],
        s: 'Concurrent updates to shared mutable state cause race conditions and visibility problems. Fix them with atomics, Mutex.withLock in coroutines, synchronized for threads, thread-safe collections, or best of all by not sharing mutable state.',
        q: [
          { k: 'mc', q: 'What is a race condition?', o: ['A bug where the result depends on the timing of threads that share data', 'A coroutine that runs too fast', 'A compile error in concurrent code', 'A benchmark between two threads'], a: 0, e: 'Interleaved read-modify-write steps can lose updates.' },
          { k: 'mc', q: 'Why prefer Mutex over synchronized inside coroutines?', o: ['Mutex suspends while waiting instead of blocking the thread', 'Mutex is faster in every case', 'synchronized does not work in Kotlin', 'Mutex makes code run on the main thread'], a: 0, e: 'Blocking a thread wastes it; suspending lets it run other coroutines.' },
          {
            k: 'out',
            code: R`import java.util.concurrent.atomic.AtomicInteger
import kotlinx.coroutines.*

fun main() = runBlocking {
    val hits = AtomicInteger(0)
    withContext(Dispatchers.Default) {
        repeat(100) { launch { hits.incrementAndGet() } }
    }
    println(hits.get())
}`,
            o: ['100', 'Less than 100, it varies', '0', '1'],
            a: 0,
            e: 'incrementAndGet is atomic, and withContext waits for all 100 children, so the result is always 100.'
          },
          { k: 'fill', q: 'Let only one coroutine at a time update the score.', code: 'mutex.___ { score++ }', a: ['withLock'], e: 'withLock acquires the mutex, runs the block, and releases it even if the block throws.' },
          {
            k: 'bug',
            code: R`import java.util.concurrent.atomic.AtomicInteger
import kotlinx.coroutines.*

fun main() = runBlocking {
    val hits = AtomicInteger(0)
    withContext(Dispatchers.Default) {
        repeat(1000) { launch { hits.set(hits.get() + 1) } }
    }
    println(hits.get())
}`,
            a: 7,
            e: 'get followed by set is two separate steps, so two coroutines can read the same value and one update is lost. Use the atomic increment.',
            fix: '        repeat(1000) { launch { hits.incrementAndGet() } }'
          }
        ],
        p: { task: 'Write a tournament scoreboard where 8 coroutines on Dispatchers.Default each add 100 points. Show the wrong total with a plain var, then fix it once with AtomicInteger and once with Mutex.' }
      },
      {
        t: 'Performance and idioms',
        b: R`
- Measure with **JMH** (kotlinx-benchmark) and profilers (IntelliJ profiler, Android Studio profiler).
- Collection chains create intermediate lists; for big data use «asSequence()»:
~~~kotlin
val firstBig = (1..1_000_000).asSequence()
    .map { it * it }
    .filter { it % 7 == 0 }
    .first()                     // stops early — only a few elements processed
~~~
- Use primitive arrays («IntArray», «LongArray») to avoid boxing in hot code.
- «inline» functions with lambda parameters avoid allocating lambda objects.
- «value class Rating(val v: Int)» wraps a value with no runtime cost in most cases.
- «buildString { }» or «StringBuilder» for building strings in loops.
- «lazy { }» delays expensive initialisation until first use:
~~~kotlin
val openingBook: Map<String, String> by lazy { loadBook() }
~~~
- On Android: avoid work on the main thread, use Baseline Profiles, and watch memory.`,
        m: ['Long collection chains over millions of items without sequences.', 'List<Int> in hot loops (boxed) instead of IntArray.', 'Optimising before profiling.'],
        s: 'Profile first; use sequences for lazy pipelines, primitive arrays, inline functions, value classes, buildString and lazy initialisation.',
        q: [
          { k: 'mc', q: 'Why might asSequence() be faster for long chains?', o: ['It processes lazily and can stop early without intermediate lists', 'It uses more threads', 'It sorts automatically', 'It caches results forever'], a: 0, e: 'Element-by-element evaluation.' },
          { k: 'mc', q: 'What does «by lazy» do?', o: ['Computes the value on first access', 'Makes the value nullable', 'Runs it on a background thread', 'Recomputes it every time'], a: 0, e: 'Thread-safe by default.' },
          { k: 'mc', q: 'Which avoids boxing for many Ints?', o: ['IntArray', 'List<Int>', 'Array<Int>', 'Set<Int>'], a: 0, e: 'IntArray maps to int[].' },
          {
            k: 'out',
            code: R`fun main() {
    val r = (1..10).asSequence()
        .map { println("map $it"); it * 2 }
        .first { it > 4 }
    println(r)
}`,
            o: ['map 1\nmap 2\nmap 3\n6', 'map 1\nmap 2\nmap 3\nmap 4\nmap 5\nmap 6\nmap 7\nmap 8\nmap 9\nmap 10\n6', '6', 'map 3\n6'],
            a: 0,
            e: 'A sequence handles one element at a time and stops as soon as first finds 6 (from 3), so map runs only three times.'
          },
          { k: 'fill', q: 'Load the opening book only the first time it is used.', code: 'val book: Map<String, String> by ___ { loadBook() }', a: ['lazy'], e: 'by lazy runs the block on first access and remembers the result.' },
          {
            k: 'bug',
            code: R`@JvmInline
value class Rating(val elo: Int, val games: Int)

fun main() {
    println(Rating(1500, 20))
}`,
            a: 2,
            e: 'A value class wraps exactly one value. Two properties need a regular (or data) class.',
            fix: 'value class Rating(val elo: Int)'
          }
        ],
        p: { task: 'Compare the time of a list chain vs a sequence chain using measureTimeMillis.' }
      },
      {
        t: 'Memory and the JVM',
        b: R`
### Stack and heap
Each thread has a **stack** for function calls and local variables. Objects (strings, lists, your classes) live on the **heap**. A variable holding an object really holds a **reference**: an arrow pointing at it.

~~~kotlin
data class Move(val from: String, val to: String)

fun main() {
    val a = Move("e2", "e4")     // the object lives on the heap; a refers to it
    val b = a                    // copies the reference, not the object
    println(a === b)             // true: the same object
    val c = a.copy()
    println(a == c)              // true: equal content
    println(a === c)             // false: two different objects
}
~~~

### Garbage collection
You never free memory by hand. The JVM's **garbage collector (GC)** finds objects that nothing refers to any more and reclaims them. Modern JVMs use collectors such as **G1** (the usual default) or **ZGC** for very short pauses. You can set the heap size with flags such as «-Xmx512m».

So a **memory leak** in Kotlin means "something still refers to objects you no longer need", for example:
- a global list or cache that only grows,
- listeners and callbacks that are never removed,
- on Android, keeping a reference to an Activity after the screen has closed (the **LeakCanary** library detects this).

### Boxing
On the JVM, «Int» compiles to a fast primitive «int» when possible. But a nullable «Int?», or an Int inside a «List<Int>», must be a **boxed** «java.lang.Integer» object on the heap:

~~~kotlin
fun main() {
    val primitive: Int = 5               // a plain int
    val nullable: Int? = 5               // a boxed Integer object
    val list: List<Int> = listOf(1, 2, 3)   // each element is boxed
    val arr = IntArray(3)                // a plain int[]: no boxing
    println(primitive + (nullable ?: 0) + list.sum() + arr.size)   // 19
}
~~~
Boxing costs memory and time in hot loops, and it is why you must compare numbers with «==», never «===».

### Other targets
**Kotlin/Native** (used for iOS in Kotlin Multiplatform) has its own garbage collector, and Kotlin/JS relies on the JavaScript engine's. The ideas above still apply: do not keep references you do not need.`,
        m: ['Comparing boxed numbers with ===, which compares object identity, not value.', 'Letting caches or listener lists grow forever: the GC cannot free anything still referenced.', 'Raising -Xmx to hide a leak instead of finding what holds the memory.'],
        s: 'Locals live on the stack and objects on the heap, reached by references; the GC frees unreachable objects, so leaks come from references kept too long; Int? and List<Int> box values; compare with ==, not ===; Kotlin/Native and Kotlin/JS have their own memory managers.',
        q: [
          {
            k: 'out',
            code: R`data class P(val x: Int)

fun main() {
    val a = P(1)
    val b = a
    val c = P(1)
    println("${"${"}a === b} ${"${"}a === c} ${"${"}a == c}")
}`,
            o: ['true false true', 'true true true', 'false false true', 'true false false'],
            a: 0,
            e: 'b refers to the same object as a; c is a different object with equal content.'
          },
          { k: 'mc', q: 'What does the garbage collector do?', o: ['Frees heap objects that nothing refers to any more', 'Deletes unused source files', 'Removes unused imports', 'Clears the call stack after each function'], a: 0, e: 'Unreachable objects are reclaimed automatically.' },
          { k: 'mc', q: 'Which of these can cause a memory leak in Kotlin on Android?', o: ['A global object that keeps a reference to a closed Activity', 'Using val instead of var', 'Calling a function recursively once', 'Using a data class'], a: 0, e: 'The GC cannot free the Activity while something still refers to it. LeakCanary helps find this.' },
          { k: 'fill', q: 'Limit the JVM heap to 512 megabytes.', code: 'java -___512m -jar server.jar', a: ['Xmx'], e: '-Xmx sets the maximum heap size; -Xms sets the starting size.' },
          {
            k: 'bug',
            code: R`fun main() {
    val a: Int? = 1000
    val b: Int? = 1000
    if (a === b) println("same rating") else println("different")
}`,
            a: 4,
            e: 'Int? values are boxed objects, so === compares identity and can be false for equal numbers. Compare values with ==.',
            fix: '    if (a == b) println("same rating") else println("different")'
          }
        ],
        p: { task: 'Write a tiny "move history" cache that keeps only the last 100 moves (use ArrayDeque and remove the oldest). Explain why an unbounded list would be a leak in a long-running server.' }
      },
      {
        t: 'Inline functions, reified types and DSLs',
        b: R`
### inline and reified
Marking a function «inline» copies its body (and its lambda arguments) into each call site. That avoids creating lambda objects, and it unlocks **reified** type parameters: normally generic types are **erased** at runtime, but in an inline function «reified T» keeps the real type, so you can write «is T» or «T::class»:

~~~kotlin
inline fun <reified T> isType(value: Any) = value is T

inline fun timed(label: String, block: () -> Unit) {
    val start = System.nanoTime()
    block()
    println("$label: ${"${"}(System.nanoTime() - start) / 1_000_000} ms")
}

fun main() {
    println(isType<String>("e4"))                       // true
    println(isType<Int>("e4"))                          // false
    println(listOf(1, "a", 2).filterIsInstance<Int>())  // [1, 2]
    timed("sum") { (1..1_000_000).count { it % 3 == 0 } }
}
~~~
Only inline small functions that take lambdas; inlining big functions bloats the code.

### Operators and lambdas with receivers
«operator fun plus» lets you write «a + b» for your own types. A **lambda with receiver** («Board.() -> Unit») runs as if it were inside the receiver, so «this» is the Board. That is how Kotlin **DSLs** (small built-in languages) such as Gradle's Kotlin DSL, Ktor routing and Jetpack Compose work:

~~~kotlin
data class Vec(val x: Int, val y: Int) {
    operator fun plus(o: Vec) = Vec(x + o.x, y + o.y)
}

class Board {
    private val pieces = mutableListOf<String>()
    fun piece(name: String, at: String) { pieces += "$name@$at" }
    override fun toString() = pieces.joinToString(", ")
}

fun board(setup: Board.() -> Unit): Board = Board().apply(setup)

fun main() {
    println(Vec(1, 2) + Vec(2, 1))       // Vec(x=3, y=3)
    val b = board {
        piece("K", at = "e1")            // calls this.piece(...)
        piece("Q", at = "d1")
    }
    println(b)                           // K@e1, Q@d1
}
~~~

### Delegated properties
«by» hands a property's get and set to a helper object. Besides «lazy», the standard library has «Delegates.observable»:

~~~kotlin
import kotlin.properties.Delegates

class Player {
    var rating: Int by Delegates.observable(1200) { _, old, new ->
        println("rating $old -> $new")
    }
}

fun main() {
    val p = Player()
    p.rating = 1250                      // rating 1200 -> 1250
}
~~~`,
        m: ['Using reified without inline, which does not compile.', 'Overloading operators with surprising meanings, such as + that deletes something.', 'Inlining large functions, which copies their whole body into every call site.'],
        s: 'inline copies a function and its lambdas into the caller, avoiding allocations and enabling reified type parameters; operator functions give your types +, *, [] and more; lambdas with receivers power DSLs like Gradle, Ktor and Compose; delegated properties (lazy, observable) reuse property logic.',
        q: [
          {
            k: 'out',
            code: R`data class Vec(val x: Int, val y: Int) {
    operator fun plus(o: Vec) = Vec(x + o.x, y + o.y)
}

fun main() {
    println(Vec(1, 5) + Vec(2, -1))
}`,
            o: ['Vec(x=3, y=4)', 'Vec(x=3, y=6)', 'Vec(3, 4)', 'Error: + is not defined'],
            a: 0,
            e: 'operator fun plus defines +; the result is a data class, printed with property names.'
          },
          {
            k: 'out',
            code: R`import kotlin.properties.Delegates

class Clock {
    var seconds: Int by Delegates.observable(60) { _, old, new ->
        println("$old -> $new")
    }
}

fun main() {
    val c = Clock()
    c.seconds = 59
    c.seconds = 58
}`,
            o: ['60 -> 59\n59 -> 58', '59 -> 58', '60 -> 59', '60 -> 58'],
            a: 0,
            e: 'The callback runs after each assignment and receives the old and new values.'
          },
          { k: 'mc', q: 'Why does a reified type parameter require an inline function?', o: ['Generic types are erased at runtime; inlining puts the real type into each call site', 'Reified types are slower without inline', 'The JVM forbids generic functions', 'It does not; any function can use reified'], a: 0, e: 'Because the body is copied into the caller, the compiler knows the actual type there.' },
          { k: 'mc', q: 'In «fun board(setup: Board.() -> Unit)», what is special about setup?', o: ['Inside the lambda, this is a Board, so its members can be called directly', 'It must return a Board', 'It runs on a background thread', 'It can only be called once'], a: 0, e: 'This is a lambda with receiver, the basis of Kotlin DSLs.' },
          { k: 'fill', q: 'Let users write «a + b» for your type.', code: 'operator fun ___(o: Vec) = Vec(x + o.x, y + o.y)', a: ['plus'], e: 'The function name plus maps to the + operator.' },
          {
            k: 'bug',
            code: R`fun <reified T> isType(value: Any) = value is T

fun main() {
    println(isType<String>("e4"))
}`,
            a: 1,
            e: 'reified type parameters are only allowed in inline functions.',
            fix: 'inline fun <reified T> isType(value: Any) = value is T'
          }
        ],
        p: { task: 'Build a small DSL: fun tournament(block: Tournament.() -> Unit) where Tournament has fun player(name: String, rating: Int). Print the players sorted by rating.' }
      },
      {
        t: 'Architecture and Android',
        b: R`
### Modern Android in brief
- UI with **Jetpack Compose** — UI as Kotlin functions:
~~~kotlin
@Composable
fun RatingCard(name: String, rating: Int) {
    Column(Modifier.padding(16.dp)) {
        Text(name, style = MaterialTheme.typography.titleLarge)
        Text("Rating: $rating")
    }
}
~~~
- **ViewModel** holds screen state and survives rotation; expose state with «StateFlow».
- **Repository** pattern hides where data comes from (Room database, network via Retrofit/Ktor).
- **Dependency injection** with Hilt or Koin.

### Architecture principles
- Unidirectional data flow: events go up, state comes down.
- Immutable state (data classes + copy).
- Layers: UI → domain (use cases) → data. Dependencies point inward.

### A ViewModel with StateFlow
The ViewModel keeps a private «MutableStateFlow» and exposes a read-only «StateFlow». Each change replaces the state with a new immutable copy:

~~~kotlin
data class PuzzleState(val loading: Boolean = false, val puzzle: String? = null)

class PuzzleViewModel(private val repo: PuzzleRepository) : ViewModel() {
    private val _state = MutableStateFlow(PuzzleState(loading = true))
    val state: StateFlow<PuzzleState> = _state.asStateFlow()

    fun load() {
        viewModelScope.launch {                  // cancelled automatically when the screen goes away
            val puzzle = repo.today()
            _state.update { it.copy(loading = false, puzzle = puzzle) }
        }
    }
}
~~~

### Design patterns, the Kotlin way
- **Singleton**: «object».
- **Builder**: often replaced by named and default arguments, or a DSL.
- **Strategy**: pass a function type such as «(List<String>) -> String».
- **Observer**: Flow and StateFlow.
- **Decorator / delegation**: «class X(d: Y) : Y by d».

### Beyond Android
- **Ktor** and **Spring Boot** for servers.
- **Kotlin Multiplatform** shares logic between Android, iOS, desktop and web.`,
        m: ['Business logic inside composables or activities.', 'Mutable state exposed from ViewModels.', 'Network calls on the main thread.'],
        s: 'Compose builds UI, ViewModels hold state as StateFlow, repositories abstract data, DI wires it up; unidirectional data flow keeps apps predictable.',
        q: [
          { k: 'mc', q: 'Jetpack Compose builds UIs with…', o: ['@Composable Kotlin functions', 'XML only', 'HTML', 'SQL'], a: 0, e: 'Declarative UI in Kotlin.' },
          { k: 'mc', q: 'Why use a ViewModel on Android?', o: ['It keeps screen state across configuration changes like rotation', 'It draws pixels', 'It stores files', 'It replaces Gradle'], a: 0, e: 'State survives rotation.' },
          { k: 'mc', q: 'Kotlin Multiplatform lets you…', o: ['Share code across Android, iOS, desktop and web', 'Run Python', 'Avoid Gradle', 'Write SQL in Kotlin only'], a: 0, e: 'Shared business logic.' },
          {
            k: 'out',
            code: R`class Engine(private val choose: (List<String>) -> String) {
    fun play(moves: List<String>) = choose(moves)
}

fun main() {
    val first = Engine { it.first() }
    val longest = Engine { ms -> ms.maxBy { it.length } }
    val legal = listOf("e4", "Nf3", "O-O-O")
    println(first.play(legal) + " " + longest.play(legal))
}`,
            o: ['e4 O-O-O', 'e4 Nf3', 'O-O-O e4', 'e4 e4'],
            a: 0,
            e: 'This is the Strategy pattern with a function type: one engine picks the first move, the other the longest.'
          },
          { k: 'fill', q: 'Expose the private MutableStateFlow as a read-only StateFlow.', code: 'val state: StateFlow<PuzzleState> = _state.___()', a: ['asStateFlow'], e: 'asStateFlow() wraps it so outside code cannot change the value.' },
          {
            k: 'bug',
            code: R`class PuzzleViewModel : ViewModel() {
    private val _state = MutableStateFlow(PuzzleState(loading = true))
    val state: StateFlow<PuzzleState> = _state.asStateFlow()

    fun finishLoading() {
        _state.value.copy(loading = false)
    }
}`,
            a: 6,
            e: 'copy creates a new state object but it is thrown away; the StateFlow still holds the old one. Assign the copy back.',
            fix: '        _state.value = _state.value.copy(loading = false)'
          }
        ],
        p: { task: 'Sketch the layers (UI, ViewModel, repository, data sources) for a chess-puzzle Android app.' }
      },
      {
        t: 'Debugging and profiling tools',
        b: R`
At Queen level, you need more than println. These tools show what a running program is really doing.

### The IntelliJ IDEA debugger, beyond the basics
- **Conditional breakpoints**: right-click a breakpoint and add a condition such as «move == "Qxf7"», so it only stops when it matters.
- **Exception breakpoints**: stop the moment a chosen exception is thrown, before the stack unwinds.
- **Coroutines tab**: shows every coroutine, its state (running or suspended) and its own stack.
- **Evaluate Expression** and **watches** to test ideas on live values.

### Naming coroutines
Give coroutines names so logs and debuggers can tell them apart. When the JVM runs with the system property «-Dkotlinx.coroutines.debug» (also switched on when assertions are enabled with «-ea»), the coroutine name and id are added to the thread name:

~~~kotlin
import kotlinx.coroutines.*

fun main() {
    runBlocking(CoroutineName("game")) {
        launch(CoroutineName("engine")) {
            println("running on ${"${"}Thread.currentThread().name}")
            // with debug mode on, the name ends with something like @engine#2
        }
    }
}
~~~
The **kotlinx-coroutines-debug** module can also dump all live coroutines, which helps find ones that are stuck.

### Timing and profiling
Measure before you optimise. «measureTime» gives a quick number; a **profiler** shows where time and memory actually go:

~~~kotlin
import kotlin.time.measureTime

fun main() {
    val took = measureTime {
        (1..5_000_000).asSequence().filter { it % 3 == 0 }.count()
    }
    println("took $took")       // for example: took 41.2ms
}
~~~

- **IntelliJ IDEA's profiler** and **Android Studio's Profiler** show CPU flame graphs and memory allocations.
- **Java Flight Recorder (JFR)** records a running JVM with low overhead; open the file in **JDK Mission Control** or IntelliJ.
- **jcmd** talks to a running JVM: thread dumps and heap dumps.
- **LeakCanary** finds memory leaks in Android apps automatically.
- For trustworthy micro-benchmarks use **kotlinx-benchmark** (built on JMH), which handles JIT warm-up for you.

~~~bash
java -XX:StartFlightRecording=duration=30s,filename=rec.jfr -jar app.jar
jcmd <pid> Thread.print
jcmd <pid> GC.heap_dump heap.hprof
~~~`,
        m: ['Timing a single run of code without warm-up and trusting the number. The JIT compiler needs time to optimise.', 'Optimising code by guesswork instead of looking at a profiler.', 'Catching Exception inside coroutines and so swallowing cancellation, which makes stuck coroutines hard to explain.'],
        s: 'Use conditional and exception breakpoints and the coroutines tab in IntelliJ; name coroutines with CoroutineName and enable kotlinx.coroutines debug mode; time with measureTime; profile with IntelliJ or Android Studio, JFR and Mission Control; use jcmd for thread and heap dumps, LeakCanary for Android leaks and kotlinx-benchmark for micro-benchmarks.',
        q: [
          { k: 'mc', q: 'When is a conditional breakpoint useful?', o: ['When a line runs thousands of times but you only care about one specific case', 'When the program has no bugs', 'When you want the program to run faster', 'When compiling for Android'], a: 0, e: 'It only pauses when its condition is true.' },
          { k: 'mc', q: 'What is Java Flight Recorder (JFR) for?', o: ['Recording what a running JVM does, with low overhead, for later analysis', 'Formatting Kotlin code', 'Uploading apps to Google Play', 'Writing unit tests'], a: 0, e: 'Recordings can be opened in JDK Mission Control or IntelliJ.' },
          { k: 'mc', q: 'Which tool automatically detects memory leaks in Android apps?', o: ['LeakCanary', 'ktlint', 'Dokka', 'Gradle'], a: 0, e: 'LeakCanary watches destroyed objects such as Activities and reports leaks.' },
          { k: 'fill', q: 'Give this coroutine a name that shows up in debuggers and logs.', code: 'launch(___("engine")) { analyse() }', a: ['CoroutineName'], e: 'CoroutineName is a context element that names the coroutine.' },
          {
            k: 'bug',
            code: R`import kotlinx.coroutines.*

fun main() = runBlocking {
    val job = launch {
        try {
            delay(10_000)
        } catch (e: Exception) {
            println("cleaning up")
        }
        println("still running after cancel!")
    }
    delay(100)
    job.cancelAndJoin()
}`,
            a: 7,
            e: 'Cancellation is delivered as a CancellationException. Catching every Exception swallows it, so the coroutine carries on. Use finally for clean-up so cancellation continues.',
            fix: '        } finally {'
          }
        ],
        p: { task: 'Record a 30-second JFR file of a small Kotlin program that sorts large lists, open it in JDK Mission Control or IntelliJ, and find the method that uses the most CPU.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which dispatcher is meant for blocking I/O?', o: ['Dispatchers.IO', 'Dispatchers.Main', 'Dispatchers.Unconfined', 'Dispatchers.Default'], a: 0, e: 'IO has a larger thread pool.' },
      { k: 'mc', q: 'What does Flow represent?', o: ['A stream of values over time', 'A single value', 'A thread', 'A file'], a: 0, e: 'Cold asynchronous streams.' },
      {
        k: 'out',
        code: R`import kotlinx.coroutines.*

fun main() = runBlocking {
    val x = async { 20 }
    val y = async { 22 }
    println(x.await() + y.await())
}`,
        o: ['42', '2022', '20', '0'],
        a: 0,
        e: 'Both async blocks produce Ints, and await returns them: 20 + 22 = 42.'
      },
      {
        k: 'out',
        code: R`import kotlinx.coroutines.flow.*
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    println((1..5).asFlow().filter { it % 2 == 0 }.map { it * 10 }.toList())
}`,
        o: ['[20, 40]', '[10, 30, 50]', '[2, 4]', '[20, 40, 60]'],
        a: 0,
        e: 'The even numbers 2 and 4 pass the filter and are multiplied by 10.'
      },
      { k: 'mc', q: 'What does «mutex.withLock { }» guarantee?', o: ['Only one coroutine at a time runs the block', 'The block runs on the main thread', 'The block never throws', 'The block runs twice'], a: 0, e: 'Other coroutines suspend until the lock is released.' },
      { k: 'fill', q: 'On the JVM, a value class needs this annotation.', code: R`@___
value class Elo(val v: Int)`, a: ['JvmInline'], e: '@JvmInline value class tells the compiler to store the wrapped value directly where possible.' },
      {
        k: 'bug',
        code: R`import kotlinx.coroutines.delay

fun waitForOpponent() {
    delay(1000)
    println("ready")
}`,
        a: 3,
        e: 'delay is a suspend function, so it can only be called from a suspend function or a coroutine.',
        fix: 'suspend fun waitForOpponent() {'
      },
      {
        k: 'out',
        code: R`fun main() {
    var calls = 0
    val r = (1..100).asSequence().map { calls++; it * 3 }.first { it > 10 }
    println("$r $calls")
}`,
        o: ['12 4', '12 100', '3 1', '12 3'],
        a: 0,
        e: 'The sequence maps 1, 2, 3 and 4 (giving 3, 6, 9, 12) and stops at the first value above 10.'
      },
      { k: 'mc', q: 'Which of these values is stored as a boxed object on the JVM?', o: ['val x: Int? = 5', 'val x: Int = 5', 'val x = IntArray(5)', 'val x = 5 + 1'], a: 0, e: 'A nullable Int needs an object so that null is possible.' },
      {
        k: 'out',
        code: R`data class Money(val cents: Int) {
    operator fun times(k: Int) = Money(cents * k)
}

fun main() {
    println(Money(250) * 3)
}`,
        o: ['Money(cents=750)', '750', 'Money(cents=250)', 'Money(750)'],
        a: 0,
        e: 'operator fun times defines *, and the data class prints its property name and value.'
      },
      { k: 'mc', q: 'What does «inline fun <reified T> ...» allow inside the function?', o: ['Using the real type T at runtime, for example value is T', 'Calling the function from Java only', 'Changing T after compilation', 'Running the function in parallel'], a: 0, e: 'Without reified, T is erased at runtime.' },
      { k: 'mc', q: 'Why does a ViewModel expose StateFlow but keep MutableStateFlow private?', o: ['So only the ViewModel can change state, and the UI can only read it', 'StateFlow is faster', 'MutableStateFlow cannot be collected', 'Compose cannot read MutableStateFlow'], a: 0, e: 'This keeps unidirectional data flow: events go in, state comes out.' },
      { k: 'mc', q: 'Which tool records a running JVM\'s activity with low overhead for later analysis?', o: ['Java Flight Recorder (JFR)', 'ktlint', 'kotlinc', 'Dokka'], a: 0, e: 'Analyse the recording in JDK Mission Control or IntelliJ.' },
      {
        k: 'bug',
        code: R`class Board { fun piece(name: String) = println(name) }

fun board(setup: Board.() -> Unit): Board {
    val b = Board()
    setup()
    return b
}`,
        a: 5,
        e: 'setup has a receiver of type Board, so it must be called on a Board instance.',
        fix: '    b.setup()'
      }
    ]
  });
})();
