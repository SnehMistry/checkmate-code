/* Java — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('java', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Performance and the JVM',
        b: R`
The JVM uses a **JIT (just-in-time) compiler**: frequently run code is compiled to fast machine code while the program runs. So Java "warms up".

### Measure properly
Use **JMH** (Java Microbenchmark Harness) for micro-benchmarks — naive timing with «System.nanoTime()» is fooled by warm-up and dead-code elimination. Profile real apps with **Java Flight Recorder** / **JDK Mission Control** or async-profiler.

### Memory and garbage collection
Objects live on the **heap**; the **garbage collector** frees unused ones. Modern collectors (G1, ZGC) keep pauses short. Reduce garbage in hot loops:

~~~java
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 10_000; i++) sb.append(i).append(',');
String csv = sb.toString();       // not s += i in a loop!
~~~

### Common wins
- Pick the right collection (ArrayList vs LinkedList: ArrayList is almost always faster).
- Avoid boxing in hot paths (use «int[]» or «IntStream» instead of «List<Integer>»).
- Size collections up front when you know the size.
- Cache expensive results.`,
        m: ['Benchmarking without warm-up.', 'String concatenation with += inside large loops.', 'Choosing LinkedList for random access.'],
        s: 'The JIT warms up hot code; benchmark with JMH, profile with JFR, reduce allocations, avoid boxing, and choose collections wisely.',
        q: [
          { k: 'mc', q: 'What does the JIT compiler do?', o: ['Compiles hot bytecode to machine code at runtime', 'Compiles .java to .class', 'Collects garbage', 'Formats code'], a: 0, e: 'Just-in-time compilation speeds up hot paths.' },
          { k: 'mc', q: 'Best tool for building a long string in a loop?', o: ['StringBuilder', 'String +=', 'String.concat in a loop', 'char[] only'], a: 0, e: 'StringBuilder appends without creating new Strings each time.' },
          { k: 'mc', q: 'Which tool is designed for Java micro-benchmarks?', o: ['JMH', 'JUnit', 'Maven', 'javadoc'], a: 0, e: 'JMH handles warm-up and JIT pitfalls.' }
        ],
        p: { task: 'Explain why «List<Integer>» can be slower than «int[]» for summing a million numbers.' }
      },
      {
        t: 'Concurrency',
        b: R`
### Threads and executors
~~~java
import java.util.concurrent.*;

try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    Future<Integer> f = pool.submit(() -> analysePosition("e4"));
    System.out.println(f.get());   // waits for the result
}
~~~

### Virtual threads (Java 21+)
Lightweight threads managed by the JVM — you can run millions:
~~~java
try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 10_000; i++) {
        int id = i;
        exec.submit(() -> fetchGame(id));
    }
}
~~~

### Shared state
~~~java
AtomicInteger moves = new AtomicInteger();
moves.incrementAndGet();                         // thread-safe

Map<String, Integer> counts = new ConcurrentHashMap<>();
counts.merge("e4", 1, Integer::sum);             // thread-safe update

synchronized (lock) { /* one thread at a time */ }
~~~

### CompletableFuture
Compose async steps: «CompletableFuture.supplyAsync(this::load).thenApply(this::analyse).thenAccept(System.out::println);»`,
        m: ['Using plain HashMap or «count++» from several threads (race conditions).', 'Creating raw Threads manually instead of using executors.', 'Deadlocks from acquiring locks in different orders.'],
        s: 'Use executors (or virtual threads) instead of raw threads, protect shared state with atomics, concurrent collections or synchronized, and compose with CompletableFuture.',
        q: [
          { k: 'mc', q: 'Why is «count++» unsafe across threads?', o: ['It is read-modify-write, so updates can be lost', 'It throws an exception', 'ints cannot be shared', 'It is slow'], a: 0, e: 'Two threads can read the same value and both write +1.' },
          { k: 'mc', q: 'What did Java 21 make standard for massive I/O concurrency?', o: ['Virtual threads', 'Green threads from 1997', 'Coroutines keyword', 'async/await'], a: 0, e: 'Project Loom delivered virtual threads.' },
          { k: 'mc', q: 'Which map is safe for concurrent updates?', o: ['ConcurrentHashMap', 'HashMap', 'TreeMap', 'LinkedHashMap'], a: 0, e: 'ConcurrentHashMap supports thread-safe operations.' }
        ],
        p: { task: 'Describe how you would analyse 1,000 games in parallel and combine the results safely.' }
      },
      {
        t: 'Design patterns and architecture',
        b: R`
### Builder
~~~java
Game g = new Game.Builder()
    .white("Ada").black("Boris")
    .timeControl("3+2")
    .build();
~~~

### Strategy with interfaces
~~~java
interface Evaluator { int score(Position p); }
class MaterialEvaluator implements Evaluator { public int score(Position p) { return p.material(); } }
class Engine {
    private final Evaluator eval;
    Engine(Evaluator eval) { this.eval = eval; }   // dependency injection
}
~~~

### Factory, Observer, Repository
- **Factory** — creates objects without exposing «new» details.
- **Observer** — listeners notified of events (GUI frameworks use it heavily).
- **Repository** — hides database access behind an interface.

### Architecture
Typical Spring Boot layering: **Controller → Service → Repository**. Keep domain rules in plain Java classes that do not depend on the framework ("hexagonal" or "clean" architecture), so they are easy to test.`,
        m: ['Singletons everywhere (global state in disguise).', 'God classes that do everything.', 'Business logic inside controllers.'],
        s: 'Builder, Strategy, Factory, Observer and Repository solve common problems; layer apps as Controller → Service → Repository with framework-free domain code.',
        q: [
          { k: 'mc', q: 'Which pattern builds complex objects step by step?', o: ['Builder', 'Singleton', 'Observer', 'Adapter'], a: 0, e: 'Builders avoid huge constructors.' },
          { k: 'mc', q: 'Where should business rules live in a layered app?', o: ['Service/domain layer', 'Controller', 'SQL scripts', 'HTML templates'], a: 0, e: 'Keep controllers thin.' },
          { k: 'mc', q: 'Passing an Evaluator into Engine\'s constructor is an example of…', o: ['Dependency injection', 'Inheritance', 'Reflection', 'Serialization'], a: 0, e: 'Dependencies are provided from outside.' }
        ],
        p: { task: 'Sketch the classes for a chess-club REST API: controllers, services and repositories.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which class gives thread-safe counters without locks?', o: ['AtomicInteger', 'Integer', 'int', 'Counter'], a: 0, e: 'Atomics use CPU compare-and-swap.' },
      { k: 'mc', q: 'Why do JVM benchmarks need warm-up?', o: ['The JIT optimises code after it runs a while', 'The CPU must heat up', 'Garbage must fill', 'It is a tradition'], a: 0, e: 'Early runs are interpreted.' }
    ]
  });
})();
