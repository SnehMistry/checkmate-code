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
- **Flow** streams many values over time: «flow { emit(1); emit(2) }».`,
        m: ['Using GlobalScope (leaks) instead of a structured scope.', 'Blocking calls (Thread.sleep) inside coroutines — use delay.', 'Swallowing CancellationException in catch blocks.'],
        s: 'suspend functions, launch/async, structured concurrency, dispatchers and Flow make asynchronous Kotlin simple and leak-free.',
        q: [
          { k: 'mc', q: 'Which builder returns a result you can await?', o: ['async', 'launch', 'runBlocking only', 'repeat'], a: 0, e: 'async returns Deferred<T>.' },
          { k: 'mc', q: 'Why prefer delay() over Thread.sleep() in a coroutine?', o: ['delay suspends without blocking the thread', 'delay is more accurate', 'sleep is deprecated', 'No difference'], a: 0, e: 'Other coroutines can use the thread meanwhile.' },
          { k: 'mc', q: 'Structured concurrency means…', o: ['Child coroutines are bound to a scope and cancelled with it', 'Coroutines run in order', 'One thread per coroutine', 'Using classes for async code'], a: 0, e: 'No forgotten background work.' }
        ],
        p: { task: 'Fetch three fake "engine evaluations" in parallel with async and print the best one.' }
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
          { k: 'mc', q: 'Which avoids boxing for many Ints?', o: ['IntArray', 'List<Int>', 'Array<Int>', 'Set<Int>'], a: 0, e: 'IntArray maps to int[].' }
        ],
        p: { task: 'Compare the time of a list chain vs a sequence chain using measureTimeMillis.' }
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

### Beyond Android
- **Ktor** and **Spring Boot** for servers.
- **Kotlin Multiplatform** shares logic between Android, iOS, desktop and web.`,
        m: ['Business logic inside composables or activities.', 'Mutable state exposed from ViewModels.', 'Network calls on the main thread.'],
        s: 'Compose builds UI, ViewModels hold state as StateFlow, repositories abstract data, DI wires it up; unidirectional data flow keeps apps predictable.',
        q: [
          { k: 'mc', q: 'Jetpack Compose builds UIs with…', o: ['@Composable Kotlin functions', 'XML only', 'HTML', 'SQL'], a: 0, e: 'Declarative UI in Kotlin.' },
          { k: 'mc', q: 'Why use a ViewModel on Android?', o: ['It keeps screen state across configuration changes like rotation', 'It draws pixels', 'It stores files', 'It replaces Gradle'], a: 0, e: 'State survives rotation.' },
          { k: 'mc', q: 'Kotlin Multiplatform lets you…', o: ['Share code across Android, iOS, desktop and web', 'Run Python', 'Avoid Gradle', 'Write SQL in Kotlin only'], a: 0, e: 'Shared business logic.' }
        ],
        p: { task: 'Sketch the layers (UI, ViewModel, repository, data sources) for a chess-puzzle Android app.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which dispatcher is meant for blocking I/O?', o: ['Dispatchers.IO', 'Dispatchers.Main', 'Dispatchers.Unconfined', 'Dispatchers.Default'], a: 0, e: 'IO has a larger thread pool.' },
      { k: 'mc', q: 'What does Flow represent?', o: ['A stream of values over time', 'A single value', 'A thread', 'A file'], a: 0, e: 'Cold asynchronous streams.' }
    ]
  });
})();
