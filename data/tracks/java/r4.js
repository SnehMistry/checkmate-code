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

### Boxing has a cost
~~~java
long sum = 0;
for (int i = 0; i < 1_000_000; i++) sum += i;      // primitives: no objects created

Long boxed = 0L;
for (int i = 0; i < 1_000_000; i++) boxed += i;    // each += unboxes, adds and boxes a new Long
~~~

Both loops give the same answer, but the second allocates many short-lived objects for the garbage collector to clean up.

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
          { k: 'mc', q: 'Which tool is designed for Java micro-benchmarks?', o: ['JMH', 'JUnit', 'Maven', 'javadoc'], a: 0, e: 'JMH handles warm-up and JIT pitfalls.' },
          {
            k: 'out',
            code: R`StringBuilder sb = new StringBuilder();
for (int i = 1; i <= 3; i++) sb.append(i).append(',');
sb.setLength(sb.length() - 1);
System.out.println(sb);`,
            o: ['1,2,3', '1,2,3,', '123', '1,2,'],
            a: 0,
            e: 'The loop builds "1,2,3," and setLength trims the final comma.'
          },
          { k: 'fill', q: 'Add text to the end of a StringBuilder.', code: 'sb.___("e4");', a: ['append'], e: '«append» adds to the existing buffer without creating a new String.' },
          {
            k: 'bug',
            code: R`Integer a = 1000;
Integer b = 1000;
if (a == b) {
    System.out.println("same rating");
}`,
            a: 3,
            e: '«==» compares Integer references. Only small values (-128 to 127) are cached, so 1000 == 1000 is false here.',
            fix: 'if (a.equals(b)) {'
          }
        ],
        p: { task: 'Explain why «List<Integer>» can be slower than «int[]» for summing a million numbers.' }
      },
      {
        t: 'Memory: stack, heap and garbage collection',
        b: R`
Java manages memory for you, but knowing where things live explains many bugs and performance problems.

### Stack and heap
- Each thread has a **stack**. Every method call pushes a **frame** holding its parameters and local variables. Primitives such as «int» sit directly in the frame; for objects the frame holds only a **reference**. The frame disappears when the method returns.
- Every object created with «new» lives on the **heap**, shared by all threads.

~~~java
static int total(int[] values) {      // 'values' is a reference stored in this frame
    int sum = 0;                      // a primitive stored in this frame
    for (int v : values) sum += v;
    return sum;                       // the frame is discarded on return
}

// in main:
int[] ratings = {1500, 1720};         // the array object lives on the heap
System.out.println(total(ratings));   // 3220
ratings = null;                       // nothing refers to the array now: it can be collected
~~~

### Garbage collection
The **garbage collector (GC)** finds objects that can no longer be **reached** from live references (local variables, static fields, running threads) and reclaims their memory. Most objects die young, so collectors split the heap into **generations** and clean the young area often and cheaply.

Collectors in Java 21:
- **G1**: the default; balances throughput and pause times.
- **ZGC**: very short pauses even on huge heaps (its generational mode arrived in Java 21).
- **Parallel**: maximum throughput for batch jobs.
- **Serial**: small heaps and tiny containers.

~~~bash
java -Xms512m -Xmx2g -jar engine.jar      # starting and maximum heap size
java -XX:+UseZGC -jar engine.jar          # choose a collector
java -Xlog:gc -jar engine.jar             # log each collection
~~~

### Yes, Java can leak memory
A **leak** in Java is an object you no longer need that is still reachable, so the GC must keep it. Classic causes: ever-growing static collections, caches without limits and listeners that are never removed.

~~~java
class MoveLog {
    private static final List<String> ALL = new ArrayList<>();   // lives as long as the class
    static void record(String move) {
        ALL.add(move);                    // grows forever: a leak in a long-running server
    }
}
~~~

When the heap is full and the GC cannot free enough, the JVM throws **OutOfMemoryError**. When a single thread's stack is too deep (often runaway recursion), it throws **StackOverflowError**.`,
        m: ['Believing a garbage collector makes leaks impossible; reachable but unused objects still fill the heap.', 'Calling «System.gc()» to "fix" memory problems. It is only a hint and hides the real cause.', 'Setting «-Xmx» larger than the container\'s memory limit, so the operating system kills the process.'],
        s: 'Each thread has a stack of frames for locals and references; objects live on the shared heap. The GC (G1 by default; ZGC, Parallel, Serial) frees unreachable objects. Leaks are reachable garbage, and OutOfMemoryError and StackOverflowError signal a full heap or a too-deep stack.',
        q: [
          { k: 'mc', q: 'Where does an object created with «new» live?', o: ['On the heap', 'On the stack', 'In the CPU cache only', 'In the .class file'], a: 0, e: 'Stack frames hold references; the objects themselves are on the heap.' },
          { k: 'mc', q: 'When may the garbage collector reclaim an object?', o: ['When no live reference can reach it any more', 'As soon as a method returns', 'Every 10 seconds', 'Only when you call System.gc()'], a: 0, e: 'Reachability from roots such as locals and static fields decides.' },
          { k: 'fill', q: 'Set the maximum heap size to 512 MB.', code: 'java -___512m -jar app.jar', a: ['Xmx'], e: '«-Xmx» sets the maximum heap; «-Xms» sets the starting size.' },
          {
            k: 'out',
            code: R`StringBuilder a = new StringBuilder("e4");
StringBuilder b = a;
b.append(" e5");
a = new StringBuilder("d4");
System.out.println(b);`,
            o: ['e4 e5', 'd4', 'e4', 'd4 e5'],
            a: 0,
            e: 'a and b first share one object, which gets " e5". Pointing a at a new object does not affect b.'
          },
          {
            k: 'bug',
            q: 'This cache should keep one entry per id, but memory keeps growing. Which line is wrong?',
            code: R`static final Map<String, byte[]> CACHE = new HashMap<>();
static byte[] load(String id) {
    byte[] data = readFromDisk(id);
    CACHE.put(id + System.nanoTime(), data);
    return data;
}`,
            a: 4,
            e: 'Every key is unique, so entries are never replaced or reused and the map grows without limit.',
            fix: '    CACHE.put(id, data);'
          },
          { k: 'mc', q: 'What usually causes StackOverflowError?', o: ['Recursion that goes too deep', 'Too many objects on the heap', 'A full hard disk', 'Too many threads in a pool'], a: 0, e: 'Each call adds a frame to the thread\'s stack until it runs out.' }
        ],
        p: { task: 'Run a small program that keeps adding Strings to a static list with «-Xmx64m -Xlog:gc». Watch the GC log, note when OutOfMemoryError appears, then fix it with a bounded ArrayDeque.' }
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

(An «ExecutorService» can be used in try-with-resources since Java 19; closing it waits for submitted tasks to finish.)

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
          { k: 'mc', q: 'Which map is safe for concurrent updates?', o: ['ConcurrentHashMap', 'HashMap', 'TreeMap', 'LinkedHashMap'], a: 0, e: 'ConcurrentHashMap supports thread-safe operations.' },
          {
            k: 'out',
            code: R`AtomicInteger count = new AtomicInteger();
Thread t1 = new Thread(() -> { for (int i = 0; i < 1000; i++) count.incrementAndGet(); });
Thread t2 = new Thread(() -> { for (int i = 0; i < 1000; i++) count.incrementAndGet(); });
t1.start(); t2.start();
t1.join(); t2.join();
System.out.println(count.get());`,
            o: ['2000', '1000', 'A different number every run', '0'],
            a: 0,
            e: 'incrementAndGet is atomic, and join waits for both threads, so no update is lost.'
          },
          { k: 'fill', q: 'Create an executor that starts a new virtual thread for each task (Java 21).', code: 'try (var exec = Executors.___()) { /* submit tasks */ }', a: ['newVirtualThreadPerTaskExecutor'], e: 'Virtual threads became standard in Java 21.' },
          {
            k: 'bug',
            code: R`ExecutorService pool = Executors.newFixedThreadPool(2);
Future<Integer> f = pool.submit(() -> 6 * 7);
int answer = f;
System.out.println(answer);`,
            a: 3,
            e: 'A Future is not the value itself; call get() to wait for the result.',
            fix: 'int answer = f.get();'
          }
        ],
        p: { task: 'Describe how you would analyse 1,000 games in parallel and combine the results safely.' }
      },
      {
        t: 'The Java Memory Model and thread safety',
        b: R`
On modern hardware each CPU core has its own caches, and both the compiler and the CPU may **reorder** instructions for speed. So one thread's write is not automatically **visible** to another thread. The **Java Memory Model (JMM)** sets the rules.

### Happens-before
The key idea is **happens-before**: if action A happens-before action B, then B sees everything A did. Important happens-before edges:
- Unlocking a monitor (leaving «synchronized») happens-before the next lock of the same monitor.
- A write to a «volatile» field happens-before every later read of it.
- «thread.start()» happens-before the new thread runs; a thread's work happens-before another thread's «join()» on it returns.

### volatile: visibility for simple flags
~~~java
class Worker implements Runnable {
    private volatile boolean running = true;   // a write is seen by other threads

    public void run() {
        while (running) {
            // analyse the next position
        }
    }

    void stop() { running = false; }
}
~~~

Without «volatile», the loop might never see «running» become false. But «volatile» does **not** make «count++» atomic.

### synchronized and locks: atomicity plus visibility
~~~java
class Counter {
    private int count = 0;
    synchronized void increment() { count++; }   // one thread at a time
    synchronized int get() { return count; }     // reads also need the lock
}

class Clock {
    private final ReentrantLock lock = new ReentrantLock();
    private long whiteMillis;

    void spend(long ms) {
        lock.lock();
        try {
            whiteMillis -= ms;
        } finally {
            lock.unlock();                         // always release, even on exceptions
        }
    }
}
~~~

### Safer designs
- **Immutable objects** (final fields, records with immutable components) are thread-safe once constructed.
- **Confine** data to one thread when possible.
- Use the concurrent library («AtomicLong», «ConcurrentHashMap», «BlockingQueue») rather than writing locks by hand.

### Deadlock
If thread 1 holds lock A and waits for B while thread 2 holds B and waits for A, both wait forever. Avoid it by always taking locks **in the same order**, holding them briefly and never calling unknown code while holding one.`,
        m: ['Using «volatile» for counters: «count++» on a volatile field is still a race.', 'Synchronising the writer but not the reader, so the reader may see stale values.', 'Calling «lock()» without a «try/finally» that unlocks, so an exception leaves the lock held forever.'],
        s: 'The JMM defines when writes become visible through happens-before edges. «volatile» gives visibility for flags; «synchronized» and «ReentrantLock» give atomicity and visibility. Prefer immutability and the concurrent library, and take locks in a consistent order to avoid deadlock.',
        q: [
          { k: 'mc', q: 'What does a happens-before relationship from A to B guarantee?', o: ['B sees all the effects of A', 'A and B run on the same core', 'B runs immediately after A', 'A is faster than B'], a: 0, e: 'It is a visibility and ordering guarantee, not a timing one.' },
          { k: 'mc', q: 'Is «count++» on a volatile int thread-safe?', o: ['No: it is still a read-modify-write that can lose updates', 'Yes, volatile makes it atomic', 'Only on 64-bit machines', 'Only inside a record'], a: 0, e: 'volatile gives visibility, not atomicity. Use AtomicInteger or a lock.' },
          { k: 'fill', q: 'Make the stop flag visible to other threads.', code: 'private ___ boolean running = true;', a: ['volatile'], e: 'A volatile write happens-before later reads of the field.' },
          {
            k: 'bug',
            q: 'Many threads call increment(). Which line causes lost updates?',
            code: R`class Counter {
    private int count = 0;
    void increment() { count++; }
    synchronized int get() { return count; }
}`,
            a: 3,
            e: 'increment() is not synchronized, so two threads can read the same value and both write +1.',
            fix: '    synchronized void increment() { count++; }'
          },
          {
            k: 'out',
            code: R`class Counter {
    private int count = 0;
    synchronized void increment() { count++; }
    synchronized int get() { return count; }
}
// in main:
Counter c = new Counter();
Thread[] ts = new Thread[4];
for (int i = 0; i < 4; i++) {
    ts[i] = new Thread(() -> { for (int j = 0; j < 500; j++) c.increment(); });
    ts[i].start();
}
for (Thread t : ts) t.join();
System.out.println(c.get());`,
            o: ['2000', '500', 'A random number below 2000', '4'],
            a: 0,
            e: 'Four threads add 500 each under a lock, and join waits for all of them.'
          },
          { k: 'mc', q: 'What is the simplest rule for avoiding deadlocks between two locks?', o: ['Always acquire the locks in the same order', 'Use more threads', 'Make the locks volatile', 'Call System.gc() first'], a: 0, e: 'A consistent order makes the circular wait impossible.' }
        ],
        p: { task: 'Write a BankOfPoints class with transfer(from, to, amount) between two accounts, each with its own lock. Make it deadlock-free by always locking the account with the smaller id first.' }
      },
      {
        t: 'Advanced streams and collectors',
        b: R`
Streams shine when you need to summarise data. The «Collectors» class turns a stream into maps, groups, statistics and text.

~~~java
record Game(String white, String result, int moves) {}

List<Game> games = List.of(
    new Game("Ada", "1-0", 41),
    new Game("Bo", "0-1", 33),
    new Game("Ada", "1/2-1/2", 60),
    new Game("Cy", "1-0", 25));

Map<String, Long> byResult = games.stream()
    .collect(Collectors.groupingBy(Game::result, TreeMap::new, Collectors.counting()));
System.out.println(byResult);     // {0-1=1, 1-0=2, 1/2-1/2=1}

Map<Boolean, List<Integer>> longGames = games.stream()
    .map(Game::moves)
    .collect(Collectors.partitioningBy(m -> m > 40));
System.out.println(longGames);    // {false=[33, 25], true=[41, 60]}
~~~

- «groupingBy(key)» builds a Map from key to a List; add a **downstream** collector such as «counting()», «summingInt» or «averagingInt» to summarise each group. Passing «TreeMap::new» keeps the keys sorted.
- «partitioningBy(test)» splits into exactly two groups: «false» and «true».
- «toMap(key, value)» builds a map, but throws IllegalStateException on duplicate keys unless you give a merge function.

### More tools
~~~java
int totalMoves = games.stream().mapToInt(Game::moves).sum();          // 159

String players = games.stream().map(Game::white).distinct().sorted()
    .collect(Collectors.joining(", ", "[", "]"));                      // [Ada, Bo, Cy]

List<String> squares = Stream.of("a", "b")
    .flatMap(f -> IntStream.rangeClosed(1, 2).mapToObj(r -> f + r))
    .toList();                                                         // [a1, a2, b1, b2]

int product = IntStream.rangeClosed(1, 5).reduce(1, (x, y) -> x * y); // 120
~~~

- «flatMap» turns each element into a stream and flattens them into one.
- «IntStream», «LongStream» and «DoubleStream» avoid boxing and offer «sum», «average» and «summaryStatistics».
- «reduce» folds all elements into one value, starting from an identity value.

### Parallel streams
«parallelStream()» splits work across CPU cores. It helps only for large, CPU-heavy jobs with no shared mutable state; for small lists or I/O it is often slower.`,
        m: ['Using «toMap» when keys can repeat, without a merge function.', 'Expecting «groupingBy» to give sorted keys; by default it builds a HashMap. Pass «TreeMap::new» for order.', 'Adding «parallel()» everywhere and hoping for speed, or mutating a shared list from a parallel stream.'],
        s: 'Collectors summarise streams: groupingBy with downstream collectors, partitioningBy, toMap with a merge function and joining. flatMap flattens nested data, primitive streams avoid boxing, reduce folds values, and parallel streams suit only large CPU-bound work.',
        q: [
          {
            k: 'out',
            code: R`Map<Integer, List<String>> byLen = Stream.of("rook", "king", "queen", "pawn", "bishop")
    .collect(Collectors.groupingBy(String::length, TreeMap::new, Collectors.toList()));
System.out.println(byLen);`,
            o: ['{4=[rook, king, pawn], 5=[queen], 6=[bishop]}', '{4=[rook, king], 5=[queen], 6=[bishop]}', '{rook=4, king=4, queen=5, pawn=4, bishop=6}', '[4, 4, 5, 4, 6]'],
            a: 0,
            e: 'Words are grouped by length in encounter order, and the TreeMap sorts the keys.'
          },
          { k: 'mc', q: 'What does «flatMap» do?', o: ['Maps each element to a stream and joins them into one stream', 'Sorts a stream', 'Removes duplicates', 'Turns a stream into a map'], a: 0, e: 'It flattens a stream of streams.' },
          { k: 'fill', q: 'Join names with a comma and a space.', code: 'String s = names.stream().collect(Collectors.___(", "));', a: ['joining'], e: '«Collectors.joining» concatenates strings with a delimiter.' },
          {
            k: 'bug',
            q: 'Ada appears twice. Which line throws an exception?',
            code: R`Map<String, Integer> best = Stream.of("Ada:2810", "Bo:2765", "Ada:2820")
    .map(s -> s.split(":"))
    .collect(Collectors.toMap(p -> p[0], p -> Integer.parseInt(p[1])));`,
            a: 3,
            e: 'toMap throws IllegalStateException on a duplicate key. A merge function decides which value to keep.',
            fix: '    .collect(Collectors.toMap(p -> p[0], p -> Integer.parseInt(p[1]), Math::max));'
          },
          {
            k: 'out',
            code: R`System.out.println(IntStream.rangeClosed(1, 4).map(x -> x * x).sum());`,
            o: ['30', '10', '16', '100'],
            a: 0,
            e: '1 + 4 + 9 + 16 = 30.'
          },
          { k: 'mc', q: 'When is a parallel stream most likely to help?', o: ['A large CPU-heavy job with no shared mutable state', 'A list of ten items', 'Writing lines to one file', 'Code that adds to a shared ArrayList'], a: 0, e: 'Splitting work has overhead and needs independent elements.' }
        ],
        p: { task: 'Given a list of Game records, print each player\'s number of wins with White, sorted by name, using groupingBy with a TreeMap and a counting downstream collector.' }
      },
      {
        t: 'Annotations and reflection',
        b: R`
**Annotations** are labels you attach to code, such as «@Override». They carry information for the compiler, for tools, or for frameworks at run time. **Reflection** lets a program inspect classes, methods and fields while it runs, and even call them.

### Annotations you already use
- «@Override» — the compiler checks you really override something.
- «@Deprecated» — marks an API that should no longer be used.
- «@SuppressWarnings("unchecked")» — silences a specific compiler warning.
- «@FunctionalInterface» — the compiler checks the interface has exactly one abstract method.

~~~java
@FunctionalInterface
interface Evaluator {
    int score(String fen);
}

class OldEngine {
    @Deprecated(since = "2.0", forRemoval = true)
    static int oldScore(String fen) { return 0; }
}
~~~

### Writing your own
~~~java
import java.lang.annotation.*;

@Retention(RetentionPolicy.RUNTIME)   // keep it so reflection can see it
@Target(ElementType.METHOD)           // only allowed on methods
@interface Check {
    String value() default "";
}

class PuzzleTests {
    @Check("mate in one") void mateInOne() { System.out.println("ran mateInOne"); }
    @Check void forkPuzzle() { System.out.println("ran forkPuzzle"); }
    void helper() { }
}
~~~

### A tiny test runner with reflection
~~~java
import java.lang.reflect.Method;

// in main (declared "throws Exception"):
PuzzleTests target = new PuzzleTests();
for (Method m : PuzzleTests.class.getDeclaredMethods()) {
    if (m.isAnnotationPresent(Check.class)) {
        m.invoke(target);              // call the method by name at run time
    }
}
~~~

This is roughly how JUnit finds «@Test» methods. Spring, Jackson and Hibernate also read annotations through reflection. (The order of «getDeclaredMethods()» is not guaranteed.)

### Costs of reflection
- Errors move from compile time to run time (a misspelt method name compiles fine).
- It is slower than direct calls and can break encapsulation.
- The module system blocks deep reflection into JDK internals unless a package is explicitly opened.

Some tools instead process annotations **at compile time** to generate code, which avoids run-time reflection.`,
        m: ['Forgetting «@Retention(RetentionPolicy.RUNTIME)» on a custom annotation, so reflection never sees it.', 'Using reflection for everyday code where an interface or a lambda would be simpler and type-safe.', 'Depending on the order of «getDeclaredMethods()», which is unspecified.'],
        s: 'Annotations attach metadata to code; built-ins like @Override and @FunctionalInterface help the compiler, and custom ones with RUNTIME retention can be read through reflection. Reflection powers frameworks such as JUnit and Spring but trades away compile-time safety and speed.',
        q: [
          { k: 'mc', q: 'Why give a custom annotation «RetentionPolicy.RUNTIME»?', o: ['So reflection can read it while the program runs', 'So it runs faster', 'So the compiler ignores it', 'So it can only be used on fields'], a: 0, e: 'Annotations with other retention policies are not visible to reflection at run time.' },
          { k: 'mc', q: 'Which of these relies heavily on annotations and reflection?', o: ['JUnit discovering @Test methods', 'The + operator', 'A for loop', 'Integer division'], a: 0, e: 'JUnit scans classes for annotated methods and invokes them.' },
          { k: 'fill', q: 'Keep the annotation available at run time.', code: '@Retention(RetentionPolicy.___)', a: ['RUNTIME'], e: 'The other choices are SOURCE and CLASS.' },
          {
            k: 'out',
            code: R`Object o = "knight";
System.out.println(o.getClass().getSimpleName() + " " + o.getClass().getName());`,
            o: ['String java.lang.String', 'Object java.lang.Object', 'knight String', 'String String'],
            a: 0,
            e: 'getClass returns the real class at run time; getName includes the package.'
          },
          {
            k: 'bug',
            code: R`@FunctionalInterface
interface Evaluator {
    int score(String fen);
    int depth();
}`,
            a: 4,
            e: 'A functional interface must have exactly one abstract method. Give depth() a default body.',
            fix: '    default int depth() { return 1; }'
          },
          { k: 'mc', q: 'What is a drawback of reflection?', o: ['Mistakes show up at run time instead of compile time', 'It cannot read annotations', 'It only works on records', 'It requires a database'], a: 0, e: 'The compiler cannot check names used in reflective calls.' }
        ],
        p: { task: 'Create a «@Check» annotation and a mini test runner that calls every annotated method, catching exceptions and printing PASS or FAIL for each.' }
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
          { k: 'mc', q: 'Passing an Evaluator into Engine\'s constructor is an example of…', o: ['Dependency injection', 'Inheritance', 'Reflection', 'Serialization'], a: 0, e: 'Dependencies are provided from outside.' },
          { k: 'fill', q: 'Finish building the Game with the Builder.', code: 'Game g = new Game.Builder().white("Ada").black("Bo").___();', a: ['build'], e: 'The final build() call creates the object.' },
          {
            k: 'bug',
            q: 'Engine should use whichever Evaluator it was given. Which line is wrong?',
            code: R`class Engine {
    private final Evaluator eval;
    Engine(Evaluator eval) { this.eval = eval; }
    int score(Position p) { return new MaterialEvaluator().score(p); }
}`,
            a: 4,
            e: 'The method ignores the injected evaluator and hard-codes one, so the strategy can never change.',
            fix: '    int score(Position p) { return eval.score(p); }'
          },
          {
            k: 'out',
            code: R`List<Consumer<String>> listeners = new ArrayList<>();
listeners.add(m -> System.out.println("Board: " + m));
listeners.add(m -> System.out.println("Clock: " + m));
for (var l : listeners) l.accept("e4");`,
            o: ['Board: e4\nClock: e4', 'Clock: e4\nBoard: e4', 'Board: e4', 'e4\ne4'],
            a: 0,
            e: 'This is the Observer pattern: each listener is notified in the order it registered.'
          }
        ],
        p: { task: 'Sketch the classes for a chess-club REST API: controllers, services and repositories.' }
      },
      {
        t: 'JVM diagnostic and debugging tools',
        b: R`
When a real system is slow, stuck or running out of memory, guessing is expensive. The JDK ships powerful tools for looking inside a running JVM.

### A stuck program
~~~java
public class Deadlock {
    static final Object A = new Object(), B = new Object();

    public static void main(String[] args) {
        new Thread(() -> { synchronized (A) { pause(); synchronized (B) { } } }).start();
        new Thread(() -> { synchronized (B) { pause(); synchronized (A) { } } }).start();
    }

    static void pause() {
        try { Thread.sleep(100); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}
~~~

This program hangs. A **thread dump** shows what every thread is doing:

~~~bash
jcmd                          # list running JVMs and their process ids
jcmd 12345 Thread.print       # thread dump (jstack 12345 does the same)
~~~

The dump ends with «Found one Java-level deadlock:» and names the two threads and the locks each holds and wants.

### Memory problems
~~~bash
jcmd 12345 GC.heap_info                        # heap usage summary
jcmd 12345 GC.heap_dump /tmp/engine.hprof      # snapshot of every object
java -XX:+HeapDumpOnOutOfMemoryError -jar engine.jar
~~~
Open the «.hprof» file in a heap analyser such as Eclipse MAT or VisualVM to see which objects fill the heap and what keeps them reachable.

### Java Flight Recorder (JFR)
JFR is a low-overhead recorder built into the JVM, suitable for production. **JDK Mission Control** displays its recordings.

~~~bash
java -XX:StartFlightRecording=duration=60s,filename=rec.jfr -jar engine.jar
jfr print --events jdk.CPULoad rec.jfr
~~~

You can add your own events:

~~~java
import jdk.jfr.*;

@Label("Position analysed")
class AnalysisEvent extends Event {
    @Label("Depth") int depth;
}

// inside the engine:
AnalysisEvent e = new AnalysisEvent();
e.begin();
analyse(position, 20);
e.depth = 20;
e.commit();        // stored only if a recording is running
~~~

### Debugging a remote JVM
Start the JVM with the **JDWP** agent and attach your IDE's debugger to port 5005:

~~~bash
java -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005 -jar engine.jar
~~~

Never leave a debug port open on a public server.

### Which tool when?
- Hung or slow threads: a thread dump (take two or three, a few seconds apart).
- Growing memory: GC logs, then a heap dump.
- "Where does the CPU time go?": JFR or async-profiler.
- A bug you can reproduce: the IDE debugger, locally or remotely.`,
        m: ['Restarting a hung server before taking a thread dump, losing the evidence.', 'Taking a single thread dump; several dumps a few seconds apart show which threads are really stuck.', 'Exposing a JDWP debug port on a production network.'],
        s: 'Use jcmd (or jstack) for thread dumps and deadlocks, heap dumps plus an analyser for memory leaks, Java Flight Recorder with JDK Mission Control for low-overhead profiling (including custom events), and JDWP to attach a debugger to a remote JVM.',
        q: [
          { k: 'mc', q: 'Which command prints a thread dump of JVM process 12345?', o: ['jcmd 12345 Thread.print', 'javac 12345', 'java -version 12345', 'jar tf 12345'], a: 0, e: '«jstack 12345» gives the same information.' },
          { k: 'mc', q: 'What is a heap dump useful for?', o: ['Finding which objects fill memory and what keeps them alive', 'Measuring network speed', 'Formatting source code', 'Compiling faster'], a: 0, e: 'Analysers show the biggest objects and their reference chains.' },
          { k: 'fill', q: 'Write a heap dump automatically when memory runs out.', code: 'java -XX:+___ -jar engine.jar', a: ['HeapDumpOnOutOfMemoryError'], e: 'The dump captures the moment of failure for later analysis.' },
          {
            k: 'bug',
            q: 'The custom JFR event never appears in recordings. Which line is wrong?',
            code: R`AnalysisEvent e = new AnalysisEvent();
e.begin();
analyse(position, 20);
e.depth = 20;
e.end();`,
            a: 5,
            e: '«end()» only stops the timer; an event is written only when you call «commit()».',
            fix: 'e.commit();'
          },
          { k: 'mc', q: 'What does the «-agentlib:jdwp=...» option enable?', o: ['Attaching a debugger to the running JVM', 'A faster garbage collector', 'Running JavaScript', 'Downloading dependencies'], a: 0, e: 'JDWP is the Java Debug Wire Protocol.' }
        ],
        p: { task: 'Run the Deadlock program, find its process id with «jcmd», take a thread dump and identify both threads and locks. Then fix the program by taking the locks in the same order.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which class gives thread-safe counters without locks?', o: ['AtomicInteger', 'Integer', 'int', 'Counter'], a: 0, e: 'Atomics use CPU compare-and-swap.' },
      { k: 'mc', q: 'Why do JVM benchmarks need warm-up?', o: ['The JIT optimises code after it runs a while', 'The CPU must heat up', 'Garbage must fill', 'It is a tradition'], a: 0, e: 'Early runs are interpreted.' },
      {
        k: 'out',
        code: R`StringBuilder sb = new StringBuilder("rook");
sb.reverse().append("!");
System.out.println(sb);`,
        o: ['koor!', 'rook!', '!koor', 'koor'],
        a: 0,
        e: 'StringBuilder methods change the same buffer and return it, so calls can be chained.'
      },
      {
        k: 'out',
        code: R`Integer a = 100, b = 100, c = 1000, d = 1000;
System.out.println((a == b) + " " + (c == d));`,
        o: ['true false', 'true true', 'false false', 'false true'],
        a: 0,
        e: 'Autoboxing reuses cached Integer objects from -128 to 127, so 100s share one object but 1000s do not (with default JVM settings).'
      },
      {
        k: 'out',
        code: R`System.out.println(IntStream.rangeClosed(1, 6).boxed()
    .collect(Collectors.partitioningBy(n -> n % 2 == 0, Collectors.counting())));`,
        o: ['{false=3, true=3}', '{true=3, false=3}', '{false=[1, 3, 5], true=[2, 4, 6]}', '6'],
        a: 0,
        e: 'partitioningBy always has a false and a true group; counting gives 3 in each.'
      },
      {
        k: 'out',
        code: R`int r = CompletableFuture.supplyAsync(() -> 20)
    .thenApply(x -> x + 1)
    .thenApply(x -> x * 2)
    .join();
System.out.println(r);`,
        o: ['42', '41', '22', '40'],
        a: 0,
        e: 'Each step transforms the previous result: 20, then 21, then 42. join waits for it.'
      },
      { k: 'fill', q: 'Group games by their result.', code: 'Map<String, List<Game>> m = games.stream().collect(Collectors.___(Game::result));', a: ['groupingBy'], e: 'groupingBy builds a map from key to list.' },
      { k: 'fill', q: 'Let only one thread at a time run this method.', code: 'public ___ void spend(long ms) { remaining -= ms; }', a: ['synchronized'], e: 'A synchronized method locks the object while it runs.' },
      {
        k: 'bug',
        code: R`Map<String, Integer> counts = new HashMap<>();
try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
    for (String m : List.of("e4", "d4", "e4")) {
        exec.submit(() -> counts.merge(m, 1, Integer::sum));
    }
}`,
        a: 1,
        e: 'Several threads update the map at once, and HashMap is not thread-safe.',
        fix: 'Map<String, Integer> counts = new ConcurrentHashMap<>();'
      },
      {
        k: 'bug',
        q: 'hit() is called from many threads. Which line loses updates?',
        code: R`class Hits {
    private volatile int count;
    void hit() { count++; }
    int get() { return count; }
}`,
        a: 3,
        e: 'volatile does not make ++ atomic; two threads can still overwrite each other.',
        fix: '    synchronized void hit() { count++; }'
      },
      { k: 'mc', q: 'Which garbage collector is the default in Java 21 on typical server machines?', o: ['G1', 'Serial', 'CMS', 'Epsilon'], a: 0, e: 'G1 has been the default since Java 9; CMS was removed in Java 14.' },
      { k: 'mc', q: 'Which pattern notifies registered listeners when something happens?', o: ['Observer', 'Builder', 'Singleton', 'Repository'], a: 0, e: 'Observers subscribe and get called on each event.' },
      { k: 'mc', q: 'Run with no arguments, which JDK command lists the running JVMs and their process ids?', o: ['jcmd', 'javac', 'javadoc', 'jar'], a: 0, e: 'jcmd (or jps) lists local JVMs; then pass a pid to send commands.' },
      { k: 'mc', q: 'What is a memory leak in a garbage-collected language like Java?', o: ['Objects no longer needed that are still reachable', 'Objects the GC deletes too early', 'Using too many local variables', 'Any OutOfMemoryError caused by large files'], a: 0, e: 'The GC cannot free what is still referenced.' }
    ]
  });
})();
