/* C# — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('csharp', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Performance in .NET',
        b: R`
- Measure with **BenchmarkDotNet** and profilers (dotnet-trace, dotnet-counters, Visual Studio profiler).
- Reduce **allocations**: the garbage collector is fast, but fewer objects means fewer collections.
- «Span<T>» and «ReadOnlySpan<T>» slice arrays and strings without copying:

~~~csharp
ReadOnlySpan<char> fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
int firstSpace = fen.IndexOf(' ');
ReadOnlySpan<char> board = fen[..firstSpace];     // no new string allocated
~~~

- Use «StringBuilder» for string building, «ArrayPool<T>» for reusable buffers.
- Prefer «struct» for tiny immutable values (avoid boxing).
- Avoid LINQ in the hottest loops; it allocates enumerators and delegates.
- Release builds and **tiered JIT** / **Native AOT** for fast startup.

### A BenchmarkDotNet benchmark
~~~csharp
using BenchmarkDotNet.Attributes;
using BenchmarkDotNet.Running;

BenchmarkRunner.Run<FenBenchmarks>();

[MemoryDiagnoser]                    // also report bytes allocated per call
public class FenBenchmarks
{
    private const string Fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

    [Benchmark(Baseline = true)]
    public string SideWithSplit() => Fen.Split(' ')[1];          // allocates an array and 6 strings

    [Benchmark]
    public char SideWithSpan() => Fen.AsSpan()[Fen.IndexOf(' ') + 1];   // allocates nothing
}
~~~

~~~bash
dotnet add package BenchmarkDotNet
dotnet run -c Release
~~~

BenchmarkDotNet warms up the JIT, runs many iterations and reports the mean, error and allocations. Always benchmark a **Release** build.`,
        m: ['Benchmarking Debug builds.', 'Premature micro-optimisation.', 'Boxing value types into object in hot paths.'],
        s: 'Benchmark with BenchmarkDotNet, cut allocations with Span, StringBuilder and pooling, and keep LINQ out of the hottest loops.',
        q: [
          { k: 'mc', q: 'What is Span<T> for?', o: ['Viewing memory slices without copying', 'Running threads', 'Serialising JSON', 'Database access'], a: 0, e: 'Span is a stack-only view type.' },
          { k: 'mc', q: 'Which library is the standard for .NET micro-benchmarks?', o: ['BenchmarkDotNet', 'xUnit', 'NuGet', 'Moq'], a: 0, e: 'It handles warm-up and statistics.' },
          { k: 'mc', q: 'What is boxing?', o: ['Wrapping a value type in an object on the heap', 'Compressing data', 'Encrypting', 'Sorting'], a: 0, e: 'Boxing allocates.' },
          {
            k: 'out',
            code: R`ReadOnlySpan<char> fen = "8/8/8 w - 0 1";
int space = fen.IndexOf(' ');
Console.WriteLine(fen[(space + 1)..(space + 2)].ToString());`,
            o: ['w', ' ', '8', 'w - 0 1'],
            a: 0,
            e: 'The slice covers exactly one character after the first space: "w".'
          },
          { k: 'fill', q: 'Run benchmarks with optimisations on.', code: R`dotnet run -c ___`, a: ['Release'], e: 'Debug builds are not optimised, so their timings mislead.' },
          {
            k: 'bug',
            code: R`static async Task<int> CountAsync(string fen)
{
    ReadOnlySpan<char> span = fen.AsSpan();
    await Task.Delay(1);
    return span.Length;
}`,
            a: 3,
            e: 'Span is a stack-only ref struct and cannot live across an await in an async method (error CS4012 in C# 12; from C# 13 the local is allowed but using it after an await gives CS4007). ReadOnlyMemory<char> can.',
            fix: '    ReadOnlyMemory<char> span = fen.AsMemory();'
          }
        ],
        p: { task: 'Parse the side-to-move field of a FEN string using ReadOnlySpan<char> only.' }
      },
      {
        t: 'Memory: stack, heap and the garbage collector',
        b: R`
### Stack and heap (a useful simplification)
- Each method call gets a **stack frame** for its local variables. It disappears when the method returns.
- Objects created with «new» from a **class** (and arrays and strings) live on the **managed heap**. Variables hold **references** to them.
- Value types live wherever they are declared: in a stack frame as a local, or inside an object on the heap as a field.

### Boxing
Putting a value type into an «object» (or an interface variable) **boxes** it: the value is copied into a new heap object.

~~~csharp
object a = 5;                      // boxing: a new heap object holding 5
object b = 5;                      // another box
Console.WriteLine(a == b);         // False: == on object compares references
Console.WriteLine(a.Equals(b));    // True: same value
int back = (int)a;                 // unboxing copies the value out again
~~~

### The garbage collector
The **GC** finds objects that nothing references any more and reclaims their memory. It is **generational**:
- **Gen 0**: new objects. Collected often and quickly; most objects die young.
- **Gen 1**: a buffer between young and old.
- **Gen 2**: long-lived objects; collected rarely.
- Objects of 85,000 bytes or more go to the **Large Object Heap** (LOH), which is collected with gen 2.

~~~csharp
var temp = new object();
Console.WriteLine(GC.GetGeneration(temp));      // 0: new objects start young

Span<int> counts = stackalloc int[8];           // a small buffer on the stack: no GC work
counts[3] = 1;
Console.WriteLine(counts[3]);                   // 1
~~~

You almost never call «GC.Collect()» yourself. Servers can switch to **Server GC** (one heap per core) in the project file.

### What the GC does not do
- It does not close files, sockets or database connections promptly. Types that hold such resources implement **IDisposable**; use «using».
- It cannot free objects you still reference. "Leaks" in .NET are usually forgotten references: a static list that only grows, or an event handler that was never removed.

~~~csharp
static class Cache
{
    public static readonly List<byte[]> Boards = new();   // grows forever if never cleared
}
~~~`,
        m: ['Calling GC.Collect() to "help"; it usually makes performance worse.', 'Relying on the GC to close files or connections. Dispose them with using.', 'Keeping objects alive through static collections or event subscriptions you never remove.'],
        s: 'Locals live in stack frames and objects on the managed heap. Boxing copies value types into heap objects. The generational GC (gen 0, 1, 2 and the LOH) reclaims unreachable objects, but resources need IDisposable, and leaks come from references you keep.',
        q: [
          {
            k: 'out',
            code: R`object a = 5;
object b = 5;
Console.WriteLine(a == b);
Console.WriteLine(a.Equals(b));`,
            o: ['False\nTrue', 'True\nTrue', 'False\nFalse', 'True\nFalse'],
            a: 0,
            e: 'Each assignment makes a separate box; == compares references, Equals compares the values.'
          },
          {
            k: 'out',
            code: R`static void Bump(Counter c) => c.Value++;
var k = new Counter();
Bump(k);
Bump(k);
Console.WriteLine(k.Value);

class Counter { public int Value; }`,
            o: ['2', '0', '1', 'Error'],
            a: 0,
            e: 'Counter is a class, so the method receives a reference to the same object and changes it.'
          },
          { k: 'mc', q: 'Which generation do newly created objects start in?', o: ['Gen 0', 'Gen 1', 'Gen 2', 'The stack'], a: 0, e: 'Most objects die young, so gen 0 is collected often and cheaply.' },
          { k: 'mc', q: 'Which objects go to the Large Object Heap?', o: ['Objects of 85,000 bytes or more', 'Every array', 'Every string', 'Objects that live longer than a minute'], a: 0, e: 'Large objects are handled separately to avoid copying them during compaction.' },
          { k: 'fill', q: 'Allocate a small int buffer on the stack.', code: R`Span<int> counts = ___ int[8];`, a: ['stackalloc'], e: 'stackalloc creates memory in the current stack frame.' },
          {
            k: 'bug',
            code: R`using var writer = new StreamWriter("log.txt");
writer.WriteLine("start");
writer.Close();
writer.WriteLine("end");`,
            a: 3,
            e: 'Close disposes the writer, so the next WriteLine throws ObjectDisposedException. Let «using» dispose it at the end.',
            fix: 'writer.Flush();'
          }
        ],
        p: { task: 'Write a program that allocates many short-lived objects in a loop, run it with «dotnet-counters monitor», and watch the gen 0 collection count rise.' }
      },
      {
        t: 'Async and parallel programming',
        b: R`
~~~csharp
using var http = new HttpClient();

async Task<int> FetchLengthAsync(string url, CancellationToken ct)
{
    string body = await http.GetStringAsync(url, ct);
    return body.Length;
}

var urls = new[] { "https://example.com", "https://example.org" };
using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(10));
int[] lengths = await Task.WhenAll(urls.Select(u => FetchLengthAsync(u, cts.Token)));
~~~

### CPU-bound work
~~~csharp
var scores = new int[1000];
Parallel.For(0, scores.Length, i => scores[i] = Evaluate(i));
await Parallel.ForEachAsync(urls, new ParallelOptions { MaxDegreeOfParallelism = 4 },
    async (u, ct) => await FetchLengthAsync(u, ct));
~~~

### Rules of thumb
- async all the way down; avoid «.Result» and «.Wait()».
- Pass CancellationTokens.
- Shared state: «lock», «Interlocked.Increment», «ConcurrentDictionary», or channels («System.Threading.Channels»).
- Never «async void» except event handlers.`,
        m: ['Blocking on async code with .Result (deadlocks in UI apps).', 'async void methods.', 'Creating a new HttpClient per request (socket exhaustion).'],
        s: 'Use async/await with Task.WhenAll and CancellationToken for I/O, Parallel.For for CPU work, and thread-safe primitives for shared state.',
        q: [
          { k: 'mc', q: 'Which runs several tasks and waits for all?', o: ['Task.WhenAll', 'Task.Delay', 'Task.Run only', 'Thread.Sleep'], a: 0, e: 'WhenAll awaits multiple tasks.' },
          { k: 'mc', q: 'Why avoid «async void»?', o: ['Callers cannot await it and exceptions crash the process', 'It is slower', 'It cannot use await', 'It is deprecated syntax'], a: 0, e: 'Return Task instead.' },
          { k: 'mc', q: 'Thread-safe way to increment a shared int?', o: ['Interlocked.Increment', 'count++', 'count += 1', 'volatile alone'], a: 0, e: 'Interlocked uses atomic CPU instructions.' },
          {
            k: 'out',
            code: R`static async Task<int> DoubleAsync(int x)
{
    await Task.Delay(10);
    return x * 2;
}
int[] results = await Task.WhenAll(DoubleAsync(1), DoubleAsync(2), DoubleAsync(3));
Console.WriteLine(string.Join(",", results));`,
            o: ['2,4,6', '6,4,2', '1,2,3', 'It depends on timing'],
            a: 0,
            e: 'Task.WhenAll returns the results in the same order as the tasks were passed, whatever order they finish in.'
          },
          { k: 'fill', q: 'Wait for whichever task finishes first.', code: R`Task finished = await Task.___(download, timeout);`, a: ['WhenAny'], e: 'WhenAny completes when the first of the tasks completes.' },
          {
            k: 'bug',
            code: R`static async void SaveAsync() { await Task.Delay(10); }
await SaveAsync();
Console.WriteLine("saved");`,
            a: 1,
            e: 'An async void method cannot be awaited (error CS4008), and its exceptions cannot be caught by the caller. Return Task.',
            fix: 'static async Task SaveAsync() { await Task.Delay(10); }'
          }
        ],
        p: { task: 'Write an async method that downloads three URLs in parallel with a 5-second timeout.' }
      },
      {
        t: 'Thread safety and synchronisation',
        b: R`
When several threads touch the same data at once, you can get a **race condition**: the result depends on the exact timing. «count++» looks like one step, but it is really *read, add, write*, and two threads can interleave those steps and lose an update.

~~~csharp
int unsafeCount = 0;
int safeCount = 0;
Parallel.For(0, 100_000, _ =>
{
    unsafeCount++;                          // race: updates can be lost
    Interlocked.Increment(ref safeCount);   // atomic: never loses an update
});
Console.WriteLine(safeCount);     // 100000
Console.WriteLine(unsafeCount);   // often less than 100000
~~~

### Tools, from simplest
- **Don't share**: give each task its own data and combine the results at the end. Immutable objects (records, «ImmutableArray») are always safe to share.
- «Interlocked»: atomic operations on single numbers.
- «lock (gate) { … }»: only one thread at a time runs the block. Lock on a private «readonly object», never on «this» or a string.
- **Concurrent collections**: «ConcurrentDictionary», «ConcurrentQueue», «ConcurrentBag».
- «SemaphoreSlim»: limits concurrency and works with «await» («await sem.WaitAsync()»). You cannot «await» inside a «lock».
- **Channels** («System.Threading.Channels»): a thread-safe pipe between producers and consumers.

~~~csharp
using System.Collections.Concurrent;

var wins = new ConcurrentDictionary<string, int>();
Parallel.ForEach(new[] { "Ada", "Bo", "Ada", "Ada" }, name =>
    wins.AddOrUpdate(name, 1, (_, old) => old + 1));
Console.WriteLine(wins["Ada"]);   // 3

var gate = new object();
var log = new List<string>();
Parallel.For(0, 4, i =>
{
    lock (gate) { log.Add($"board {i}"); }   // List<T> is not thread-safe on its own
});
Console.WriteLine(log.Count);     // 4
~~~

### Producer and consumer with a channel
~~~csharp
using System.Threading.Channels;

var channel = Channel.CreateUnbounded<string>();
var consumer = Task.Run(async () =>
{
    await foreach (var move in channel.Reader.ReadAllAsync())
        Console.WriteLine($"analysing {move}");
});
await channel.Writer.WriteAsync("e4");
await channel.Writer.WriteAsync("e5");
channel.Writer.Complete();     // no more items: the consumer's loop ends
await consumer;
~~~

A **deadlock** happens when two threads each hold a lock the other needs. Avoid it by always taking locks in the same order and keeping locked sections tiny.`,
        m: ['Using List<T> or Dictionary<K,V> from several threads without a lock.', 'Locking on «this», a string or a value type. Lock on a private readonly object.', 'Taking two locks in different orders in different places, which can deadlock.'],
        s: 'Race conditions lose updates when threads share data. Prefer not sharing, then Interlocked, lock on a private object, concurrent collections, SemaphoreSlim for async code and channels for producer/consumer pipelines. Keep lock order consistent to avoid deadlocks.',
        q: [
          {
            k: 'out',
            code: R`int count = 0;
Parallel.For(0, 1000, _ => Interlocked.Increment(ref count));
Console.WriteLine(count);`,
            o: ['1000', 'A number below 1000', '0', '999'],
            a: 0,
            e: 'Interlocked.Increment is atomic, so no increment is lost.'
          },
          {
            k: 'out',
            code: R`using System.Collections.Concurrent;
var wins = new ConcurrentDictionary<string, int>();
foreach (var n in new[] { "Ada", "Bo", "Ada" })
    wins.AddOrUpdate(n, 1, (_, old) => old + 1);
Console.WriteLine(wins["Ada"] + wins["Bo"]);`,
            o: ['3', '2', '4', '1'],
            a: 0,
            e: 'Ada is added with 1 and then updated to 2; Bo is 1: 2 + 1 = 3.'
          },
          { k: 'mc', q: 'What is a race condition?', o: ['A bug where the result depends on the timing of threads', 'A benchmark between two methods', 'A loop that runs too fast', 'An async method without await'], a: 0, e: 'Unsynchronised shared data gives timing-dependent results.' },
          { k: 'mc', q: 'Which tool limits concurrency and can be awaited in async code?', o: ['SemaphoreSlim', 'lock', 'Thread.Sleep', 'volatile'], a: 0, e: 'await semaphore.WaitAsync() works where lock cannot.' },
          { k: 'fill', q: 'Atomically add one to a shared counter.', code: R`Interlocked.___(ref count);`, a: ['Increment'], e: 'Interlocked.Increment is a single atomic operation.' },
          {
            k: 'bug',
            code: R`int gate = 0;
int total = 0;
Parallel.For(0, 10, i =>
{
    lock (gate) { total += i; }
});
Console.WriteLine(total);`,
            a: 1,
            e: 'lock needs a reference type; an int is a value type (error CS0185).',
            fix: 'object gate = new();'
          }
        ],
        p: { task: 'Count how many times each opening appears in a large array, in parallel, first with ConcurrentDictionary and then with per-task dictionaries merged at the end. Compare the speed with BenchmarkDotNet.' }
      },
      {
        t: 'Advanced LINQ and iterators',
        b: R`
### Iterators with yield
A method that uses «yield return» produces values **one at a time, on demand**. Nothing runs until someone starts enumerating.

~~~csharp
static IEnumerable<int> Squares(int max)
{
    for (int i = 1; i <= max; i++)
    {
        Console.Write($"[{i}]");
        yield return i * i;
    }
}

foreach (int sq in Squares(3).Take(2))
    Console.Write(sq + " ");
// [1]1 [2]4    the third square is never computed
~~~

This **lazy** behaviour is how LINQ works. It can even handle endless sequences, as long as something like «Take» stops it. «yield break» ends an iterator early.

### Deferred execution has two sides
A query is a *recipe*, run each time you enumerate it. It sees later changes to the source, and enumerating it twice does the work twice. Call «ToList()» or «ToArray()» to take a snapshot.

### Operators worth knowing
~~~csharp
int[] scores = { 3, 8, 5, 1, 9, 4, 7 };

Console.WriteLine(string.Join(",", scores.Chunk(3).Select(c => c.Sum())));   // 16,14,7
Console.WriteLine(scores.Aggregate((a, b) => a + b));                         // 37
Console.WriteLine(string.Join(",", scores.Skip(2).Take(3)));                  // 5,1,9

var players = new[] { ("Ada", 2810), ("Bo", 2765) };
Console.WriteLine(players.MaxBy(p => p.Item2).Item1);                         // Ada

string[] games = { "e4 e5 Nf3", "d4 d5" };
Console.WriteLine(games.SelectMany(g => g.Split(' ')).Count());               // 5

var pairs = new[] { "a", "b" }.Zip(new[] { 1, 2 }, (f, r) => f + r);
Console.WriteLine(string.Join(",", pairs));                                   // a1,b2
~~~

- «Chunk», «MaxBy», «MinBy» and «DistinctBy» arrived in .NET 6.
- «GroupBy» groups items; «ToLookup» does the same immediately and lets you look groups up by key.
- On «IQueryable» (Entity Framework Core) the same operators are translated into SQL, so only operations the database understands can be used.`,
        m: ['Enumerating an expensive query several times; materialise it once with ToList().', 'Expecting an iterator method to run (and validate arguments) when it is called. It runs on first MoveNext.', 'Calling methods that cannot be translated to SQL inside an EF Core IQueryable query.'],
        s: 'yield return builds lazy iterators that run on demand. LINQ is deferred: queries rerun on each enumeration and see later changes. Know Chunk, Aggregate, Skip/Take, MaxBy, SelectMany, Zip and ToLookup, and remember IQueryable is translated to SQL.',
        q: [
          {
            k: 'out',
            code: R`IEnumerable<int> Numbers()
{
    Console.Write("A");
    yield return 1;
    Console.Write("B");
    yield return 2;
}
foreach (var n in Numbers()) Console.Write(n);`,
            o: ['A1B2', 'AB12', '12AB', 'A12B'],
            a: 0,
            e: 'The iterator runs only up to each yield, so its prints interleave with the loop\'s prints.'
          },
          {
            k: 'out',
            code: R`var list = new List<int> { 1, 2, 3 };
var big = list.Where(x => x > 1);
list.Add(4);
Console.WriteLine(big.Count());`,
            o: ['3', '2', '4', '1'],
            a: 0,
            e: 'The query runs when Count is called, after 4 was added: 2, 3 and 4 match.'
          },
          {
            k: 'out',
            code: R`var pairs = new[] { "a", "b", "c" }.Zip(new[] { 1, 2 }, (s, n) => s + n);
Console.WriteLine(string.Join(",", pairs));`,
            o: ['a1,b2', 'a1,b2,c', 'a1,b2,c0', 'Error'],
            a: 0,
            e: 'Zip stops when the shorter sequence runs out.'
          },
          { k: 'mc', q: 'What does «yield return» do?', o: ['Hands one value to the caller and pauses the method until the next value is requested', 'Ends the program', 'Returns the whole list at once', 'Starts a new thread'], a: 0, e: 'The compiler turns the method into a state machine.' },
          { k: 'fill', q: 'Split a sequence into groups of three.', code: R`var rows = squares.___(3);`, a: ['Chunk'], e: 'Chunk(size) returns arrays of up to that many items.' },
          {
            k: 'bug',
            code: R`static List<int> Evens(int max)
{
    for (int i = 0; i <= max; i += 2)
        yield return i;
}`,
            a: 1,
            e: 'An iterator must return IEnumerable<T> (or IEnumerator<T>), not List<T> (error CS1624).',
            fix: 'static IEnumerable<int> Evens(int max)'
          }
        ],
        p: { task: 'Write an iterator «KnightTour()» that yields squares of a knight path one by one, and use Take(10) to print only the first ten.' }
      },
      {
        t: 'Reflection, attributes and source generators',
        b: R`
### Reflection: code that looks at code
At run time, every object can tell you its **Type**, and a Type lists its properties, methods and attributes.

~~~csharp
var rook = new Rook();
Type t = rook.GetType();
Console.WriteLine(t.Name);                         // Rook
Console.WriteLine(t.BaseType?.Name);               // Piece
Console.WriteLine(nameof(Rook.Value));             // Value (worked out at compile time)

var prop = t.GetProperty("Value");
Console.WriteLine(prop?.GetValue(rook));           // 5

class Piece { }
class Rook : Piece { public int Value => 5; }
~~~

Frameworks use reflection heavily: test runners find «[Fact]» methods, ASP.NET Core finds controllers, serializers read properties. But reflection is slower than direct calls, and **trimming** and **Native AOT** can remove members that are only reached by reflection.

### Attributes: labels on code
An attribute is metadata attached with square brackets. You can define your own:

~~~csharp
using System.Reflection;

var attr = typeof(Knight).GetCustomAttribute<NotationAttribute>();
Console.WriteLine(attr?.Letter);     // N

[AttributeUsage(AttributeTargets.Class)]
class NotationAttribute(char letter) : Attribute
{
    public char Letter { get; } = letter;
}

[Notation('N')]
class Knight { }
~~~

Built-in ones you will meet: «[Obsolete]» (warns callers), «[Flags]», «[Fact]», «[JsonPropertyName]», «[Required]».

### Source generators: do the work at compile time
A **source generator** runs inside the compiler and writes extra C# for you. The results are fast and friendly to trimming and AOT:

~~~csharp
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;

string json = JsonSerializer.Serialize(new Player("Ada", 2810), ChessJson.Default.Player);
Console.WriteLine(json);                              // {"Name":"Ada","Rating":2810}
Console.WriteLine(Patterns.Square().IsMatch("e4"));   // True

record Player(string Name, int Rating);

[JsonSerializable(typeof(Player))]
partial class ChessJson : JsonSerializerContext { }   // serializer code generated at build time

static partial class Patterns
{
    [GeneratedRegex("^[a-h][1-8]$")]
    public static partial Regex Square();             // regex code generated at build time
}
~~~`,
        m: ['Using reflection in hot paths; cache results or use a source generator.', 'Forgetting that trimming and Native AOT can break reflection-only code.', 'Naming an attribute class without the «Attribute» suffix convention, or forgetting to inherit from Attribute.'],
        s: 'Reflection inspects types at run time (GetType, GetProperty, GetCustomAttribute) and powers many frameworks, but is slow and unfriendly to trimming. Attributes attach metadata; source generators such as the System.Text.Json context and [GeneratedRegex] produce code at compile time instead.',
        q: [
          {
            k: 'out',
            code: R`object o = new Rook();
Console.WriteLine(o.GetType().Name);
Console.WriteLine(o.GetType() == typeof(Piece));

class Piece { }
class Rook : Piece { }`,
            o: ['Rook\nFalse', 'Object\nFalse', 'Rook\nTrue', 'Piece\nTrue'],
            a: 0,
            e: 'GetType returns the real runtime type, Rook, which is not the same Type object as Piece.'
          },
          {
            k: 'out',
            code: R`Console.WriteLine(typeof(string).Name + " " + nameof(Console.WriteLine));`,
            o: ['String WriteLine', 'string WriteLine', 'System.String Console.WriteLine', 'String Console.WriteLine'],
            a: 0,
            e: 'The Type\'s Name is "String" (the keyword string is an alias), and nameof gives the simple member name.'
          },
          { k: 'mc', q: 'Why prefer a source generator over reflection where possible?', o: ['The work happens at compile time, so it is faster and works with trimming and Native AOT', 'Source generators run on the GPU', 'Reflection is no longer supported in .NET 8', 'Generators remove the need for tests'], a: 0, e: 'Generated code is ordinary code the trimmer can see.' },
          { k: 'mc', q: 'What does «nameof(Player.Rating)» produce?', o: ['The string "Rating", checked at compile time', 'The rating value', 'A Type object', 'A reflection call at run time'], a: 0, e: 'nameof turns a symbol into its name and fails to compile if it does not exist.' },
          { k: 'fill', q: 'Custom attributes must inherit from this class.', code: R`class NotationAttribute : ___ { }`, a: ['Attribute', 'System.Attribute'], e: 'System.Attribute is the base class for all attributes.' },
          {
            k: 'bug',
            code: R`static partial class Patterns
{
    [GeneratedRegex("^[a-h][1-8]$")]
    public static Regex Square();
}`,
            a: 4,
            e: 'The generator needs a partial method to fill in; without «partial» the method has no body (error CS0501).',
            fix: '    public static partial Regex Square();'
          }
        ],
        p: { task: 'Create a «[PieceValue(int)]» attribute, put it on several piece classes, and use reflection to print each class name with its value. Then think about how a source generator could do the same at compile time.' }
      },
      {
        t: 'Design patterns and architecture',
        b: R`
### Dependency injection is built in
~~~csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<IEvaluator, MaterialEvaluator>();
builder.Services.AddScoped<IGameRepository, SqlGameRepository>();
var app = builder.Build();

app.MapGet("/games/{id:int}", async (int id, IGameRepository repo) =>
    await repo.FindAsync(id) is { } game ? Results.Ok(game) : Results.NotFound());

app.Run();
~~~
Lifetimes: **Singleton** (one for the app), **Scoped** (one per request), **Transient** (new every time).

### Patterns
- **Repository** hides data access (often Entity Framework Core).
- **Mediator/CQRS** separates commands (writes) and queries (reads).
- **Options pattern** for configuration.
- **Strategy** via interfaces.

### Strategy and decorator in code
~~~csharp
IEvaluator eval = new MaterialEvaluator();
Console.WriteLine(eval.Score("QRp"));     // 13  (9 + 5 - 1)
eval = new LoggingEvaluator(eval);        // decorator: adds behaviour, same interface
Console.WriteLine(eval.Score("Q"));       // scoring Q, then 9

interface IEvaluator { int Score(string pieces); }

class MaterialEvaluator : IEvaluator
{
    public int Score(string pieces) =>
        pieces.Sum(c => (char.ToUpper(c) switch { 'Q' => 9, 'R' => 5, 'B' or 'N' => 3, 'P' => 1, _ => 0 })
                        * (char.IsUpper(c) ? 1 : -1));
}

class LoggingEvaluator(IEvaluator inner) : IEvaluator
{
    public int Score(string pieces)
    {
        Console.WriteLine($"scoring {pieces}");
        return inner.Score(pieces);
    }
}
~~~

### Clean architecture
Domain (entities, rules) → Application (use cases) → Infrastructure (EF Core, HTTP) → Presentation (API/UI). Dependencies point inward.`,
        m: ['Injecting a Scoped service into a Singleton (captive dependency).', 'Business logic in controllers.', 'Leaking EF Core entities directly to API clients.'],
        s: 'ASP.NET Core has DI built in; choose lifetimes carefully; use repositories, CQRS and the options pattern; dependencies point toward the domain.',
        q: [
          { k: 'mc', q: 'Which DI lifetime creates one instance per HTTP request?', o: ['Scoped', 'Singleton', 'Transient', 'Static'], a: 0, e: 'Scoped services live for one request.' },
          { k: 'mc', q: 'In clean architecture, the domain layer should depend on…', o: ['Nothing outside itself', 'The database', 'The web framework', 'The UI'], a: 0, e: 'Dependencies point inward.' },
          { k: 'mc', q: 'CQRS separates…', o: ['Commands (writes) from queries (reads)', 'CSS from HTML', 'Threads from tasks', 'Tests from code'], a: 0, e: 'Command Query Responsibility Segregation.' },
          {
            k: 'out',
            code: R`IGreeter g = new Loud(new Plain());
Console.WriteLine(g.Greet("ada"));

interface IGreeter { string Greet(string name); }
class Plain : IGreeter { public string Greet(string name) => "hi " + name; }
class Loud(IGreeter inner) : IGreeter
{
    public string Greet(string name) => inner.Greet(name).ToUpper() + "!";
}`,
            o: ['HI ADA!', 'hi ada', 'hi ada!', 'HI ada!'],
            a: 0,
            e: 'The decorator calls the inner greeter ("hi ada"), upper-cases it and adds "!".'
          },
          { k: 'fill', q: 'Register one shared instance for the whole application.', code: R`builder.Services.Add___<IClock, SystemClock>();`, a: ['Singleton'], e: 'AddSingleton creates one instance for the app\'s lifetime.' },
          {
            k: 'bug',
            code: R`interface IEvaluator { int Score(string fen); }
class Material : IEvaluator
{
    public int Score(int fen) => 0;
}`,
            a: 4,
            e: 'The parameter type differs, so the class does not implement IEvaluator.Score(string) (error CS0535).',
            fix: '    public int Score(string fen) => 0;'
          }
        ],
        p: { task: 'Sketch the projects and interfaces for a chess-club API using clean architecture.' }
      },
      {
        t: 'Diagnostics and debugging tools',
        b: R`
When an app is slow, leaks memory or hangs in production, an ordinary debugger is not enough. .NET has a set of free command-line **diagnostic tools**:

~~~bash
dotnet tool install --global dotnet-counters
dotnet tool install --global dotnet-trace
dotnet tool install --global dotnet-dump

dotnet-counters ps                                       # list running .NET processes
dotnet-counters monitor --process-id 1234                # live CPU, GC, allocation and thread-pool numbers
dotnet-trace collect --process-id 1234                   # record a trace (.nettrace)
dotnet-dump collect --process-id 1234                    # snapshot the whole process memory
dotnet-dump analyze <dump-file>                          # then commands such as: clrstack, dumpheap -stat
~~~

- **dotnet-counters**: a quick health check. Is the GC busy? Is the thread pool growing?
- **dotnet-trace**: where CPU time goes. Open the trace in Visual Studio or PerfView, or convert it with «--format speedscope».
- **dotnet-dump**: what is in memory and what every thread is doing, great for hangs and leaks. **dotnet-gcdump** captures just the heap.
- IDE tools: the Visual Studio **Diagnostic Tools** and profiler, and JetBrains **dotTrace** and **dotMemory**.

### Your own metrics
«System.Diagnostics.Metrics» lets your app publish numbers that the same tools (and OpenTelemetry) can read:

~~~csharp
using System.Diagnostics.Metrics;

var meter = new Meter("Chess.Engine");
var evaluated = meter.CreateCounter<long>("positions-evaluated");

for (int i = 0; i < 1000; i++)
    evaluated.Add(1);
// watch live:  dotnet-counters monitor --name MyEngine --counters Chess.Engine
~~~

### Helping the debugger
~~~csharp
using System.Diagnostics;

var p = new Player("Ada", 2810);
if (p.Rating > 3000) Debugger.Break();   // pause here if a debugger is attached

var sw = Stopwatch.StartNew();
// … work to time …
Console.WriteLine(sw.Elapsed.TotalMilliseconds >= 0);   // True

[DebuggerDisplay("{Name} ({Rating})")]  // how the debugger shows this type
record Player(string Name, int Rating);
~~~

Debuggers can also **attach** to a running process, set **conditional breakpoints** and **tracepoints** (log a message without stopping), and **break when an exception is thrown** even if it is later caught.`,
        m: ['Guessing at performance problems instead of measuring with dotnet-counters or dotnet-trace first.', 'Taking a memory dump of a production process without thinking about the secrets it contains.', 'Leaving Debugger.Break() calls in shipped code.'],
        s: 'dotnet-counters shows live health numbers, dotnet-trace records where CPU time goes, and dotnet-dump and dotnet-gcdump capture memory for hangs and leaks. Publish your own metrics with System.Diagnostics.Metrics, and use DebuggerDisplay, Debugger.Break and Stopwatch to help investigations.',
        q: [
          { k: 'mc', q: 'Which tool shows live GC and thread-pool numbers for a running app?', o: ['dotnet-counters', 'dotnet format', 'NuGet', 'dotnet new'], a: 0, e: 'dotnet-counters monitor prints performance counters as they change.' },
          { k: 'mc', q: 'An app hangs in production. Which tool captures what every thread is doing?', o: ['dotnet-dump', 'BenchmarkDotNet', 'xUnit', 'dotnet-counters ps'], a: 0, e: 'A dump records stacks and heap; analyse it with clrstack and similar commands.' },
          { k: 'mc', q: 'What does «[DebuggerDisplay("{Name} ({Rating})")]» change?', o: ['How objects of the type appear in the debugger windows', 'The output of Console.WriteLine', 'The JSON format', 'The type\'s equality'], a: 0, e: 'It only affects how debuggers display the object.' },
          { k: 'fill', q: 'Install dotnet-trace as a tool available everywhere.', code: R`dotnet tool install --___ dotnet-trace`, a: ['global'], e: '--global (or -g) installs the tool for the current user.' },
          {
            k: 'bug',
            code: R`dotnet tool install --global dotnet-counters
dotnet-counters ps
dotnet-counters monitor --process-id ChessApi`,
            a: 3,
            e: '--process-id expects the numeric id shown by «dotnet-counters ps»; to use the name, pass --name.',
            fix: 'dotnet-counters monitor --name ChessApi'
          },
          { k: 'mc', q: 'Which namespace lets your code publish its own counters for dotnet-counters and OpenTelemetry?', o: ['System.Diagnostics.Metrics', 'System.Text.Json', 'System.Linq', 'System.Reflection.Emit'], a: 0, e: 'Create a Meter and instruments such as counters and histograms.' }
        ],
        p: { task: 'Add a Meter with a "games-played" counter to a small app, run it, and watch the counter with dotnet-counters. Then record a 10-second trace with dotnet-trace and open it.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Why reuse a single HttpClient?', o: ['Creating many exhausts sockets', 'It is required by C#', 'It caches JSON', 'It is thread-unsafe to reuse'], a: 0, e: 'Use one instance or IHttpClientFactory.' },
      { k: 'mc', q: 'ReadOnlySpan<char> slicing allocates a new string?', o: ['No', 'Yes', 'Only on Linux', 'Only for long strings'], a: 0, e: 'It is a view.' },
      {
        k: 'out',
        code: R`int[] xs = { 4, 1, 3 };
object boxed = xs[0];
xs[0] = 9;
Console.WriteLine((int)boxed + xs[0]);`,
        o: ['13', '18', '8', '9'],
        a: 0,
        e: 'Boxing copied the value 4; changing the array afterwards does not affect the box: 4 + 9 = 13.'
      },
      {
        k: 'out',
        code: R`static IEnumerable<int> Evens()
{
    for (int i = 0; ; i += 2) yield return i;
}
Console.WriteLine(string.Join(",", Evens().Skip(1).Take(3)));`,
        o: ['2,4,6', '0,2,4', '4,6,8', 'It never finishes'],
        a: 0,
        e: 'The endless iterator is lazy; Skip(1) drops 0 and Take(3) stops after 2, 4 and 6.'
      },
      {
        k: 'out',
        code: R`var gate = new object();
var total = 0;
Parallel.For(1, 5, i => { lock (gate) { total += i; } });
Console.WriteLine(total);`,
        o: ['10', '15', '4', 'It depends on timing'],
        a: 0,
        e: 'Parallel.For(1, 5) runs i = 1..4, and the lock makes every addition safe: 1 + 2 + 3 + 4 = 10.'
      },
      {
        k: 'out',
        code: R`Console.WriteLine(new[] { 5, 2, 8, 1 }.Chunk(2).Select(c => c.Max()).Sum());`,
        o: ['13', '16', '7', '10'],
        a: 0,
        e: 'Chunks are [5, 2] and [8, 1]; their maxima 5 and 8 sum to 13.'
      },
      { k: 'mc', q: 'Which DI lifetime gives a new instance every time one is requested?', o: ['Transient', 'Scoped', 'Singleton', 'Static'], a: 0, e: 'Transient services are never reused.' },
      { k: 'mc', q: 'Why can\'t you await inside a lock block?', o: ['A lock belongs to one thread, but code after await may resume on another', 'await is too slow', 'lock only works in Release builds', 'You can; it is fine'], a: 0, e: 'The compiler forbids it (CS1996); use SemaphoreSlim instead.' },
      { k: 'mc', q: 'Which tool records where CPU time is spent in a running .NET process?', o: ['dotnet-trace', 'dotnet format', 'dotnet-counters ps', 'NuGet'], a: 0, e: 'dotnet-trace collect writes a trace you can open in Visual Studio or PerfView.' },
      { k: 'fill', q: 'Read an attribute from a type with reflection.', code: R`var attr = typeof(Knight).___<NotationAttribute>();`, a: ['GetCustomAttribute'], e: 'GetCustomAttribute<T> (in System.Reflection) returns the attribute or null.' },
      { k: 'fill', q: 'Report allocations in BenchmarkDotNet results.', code: R`[___]
public class FenBenchmarks { }`, a: ['MemoryDiagnoser'], e: 'MemoryDiagnoser adds allocated bytes and GC counts to the table.' },
      {
        k: 'bug',
        code: R`var results = new List<int>();
Parallel.For(0, 1000, i =>
{
    results.Add(i * i);
});
Console.WriteLine(results.Count);`,
        a: 4,
        e: 'List<T> is not thread-safe; concurrent Add calls can lose items or throw. Lock around it (or use a concurrent collection).',
        fix: '    lock (results) { results.Add(i * i); }'
      },
      {
        k: 'bug',
        code: R`static async Task<string> LoadAsync(string path)
{
    string text = File.ReadAllTextAsync(path);
    return text.Trim();
}`,
        a: 3,
        e: 'ReadAllTextAsync returns Task<string>; it must be awaited to get the string.',
        fix: '    string text = await File.ReadAllTextAsync(path);'
      }
    ]
  });
})();
