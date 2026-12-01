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
- Release builds and **tiered JIT** / **Native AOT** for fast startup.`,
        m: ['Benchmarking Debug builds.', 'Premature micro-optimisation.', 'Boxing value types into object in hot paths.'],
        s: 'Benchmark with BenchmarkDotNet, cut allocations with Span, StringBuilder and pooling, and keep LINQ out of the hottest loops.',
        q: [
          { k: 'mc', q: 'What is Span<T> for?', o: ['Viewing memory slices without copying', 'Running threads', 'Serialising JSON', 'Database access'], a: 0, e: 'Span is a stack-only view type.' },
          { k: 'mc', q: 'Which library is the standard for .NET micro-benchmarks?', o: ['BenchmarkDotNet', 'xUnit', 'NuGet', 'Moq'], a: 0, e: 'It handles warm-up and statistics.' },
          { k: 'mc', q: 'What is boxing?', o: ['Wrapping a value type in an object on the heap', 'Compressing data', 'Encrypting', 'Sorting'], a: 0, e: 'Boxing allocates.' }
        ],
        p: { task: 'Parse the side-to-move field of a FEN string using ReadOnlySpan<char> only.' }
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
          { k: 'mc', q: 'Thread-safe way to increment a shared int?', o: ['Interlocked.Increment', 'count++', 'count += 1', 'volatile alone'], a: 0, e: 'Interlocked uses atomic CPU instructions.' }
        ],
        p: { task: 'Write an async method that downloads three URLs in parallel with a 5-second timeout.' }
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

### Clean architecture
Domain (entities, rules) → Application (use cases) → Infrastructure (EF Core, HTTP) → Presentation (API/UI). Dependencies point inward.`,
        m: ['Injecting a Scoped service into a Singleton (captive dependency).', 'Business logic in controllers.', 'Leaking EF Core entities directly to API clients.'],
        s: 'ASP.NET Core has DI built in; choose lifetimes carefully; use repositories, CQRS and the options pattern; dependencies point toward the domain.',
        q: [
          { k: 'mc', q: 'Which DI lifetime creates one instance per HTTP request?', o: ['Scoped', 'Singleton', 'Transient', 'Static'], a: 0, e: 'Scoped services live for one request.' },
          { k: 'mc', q: 'In clean architecture, the domain layer should depend on…', o: ['Nothing outside itself', 'The database', 'The web framework', 'The UI'], a: 0, e: 'Dependencies point inward.' },
          { k: 'mc', q: 'CQRS separates…', o: ['Commands (writes) from queries (reads)', 'CSS from HTML', 'Threads from tasks', 'Tests from code'], a: 0, e: 'Command Query Responsibility Segregation.' }
        ],
        p: { task: 'Sketch the projects and interfaces for a chess-club API using clean architecture.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Why reuse a single HttpClient?', o: ['Creating many exhausts sockets', 'It is required by C#', 'It caches JSON', 'It is thread-unsafe to reuse'], a: 0, e: 'Use one instance or IHttpClientFactory.' },
      { k: 'mc', q: 'ReadOnlySpan<char> slicing allocates a new string?', o: ['No', 'Yes', 'Only on Linux', 'Only for long strings'], a: 0, e: 'It is a view.' }
    ]
  });
})();
