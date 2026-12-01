/* C# — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('csharp', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Best practices and tooling',
        b: R`
- Enable **nullable reference types** and treat warnings as errors in CI.
- Use **.editorconfig**, «dotnet format», and Roslyn analyzers.
- Follow .NET naming: «PascalCase» for types, methods and properties; «camelCase» for locals and parameters; «_camelCase» for private fields; interfaces start with «I».
- Prefer immutable records for data; keep methods small.
- Use «ILogger<T>» for logging, Options for config, user secrets for local keys.
- Choose LTS .NET versions for production.

~~~bash
dotnet format
dotnet build -warnaserror
dotnet test --collect:"XPlat Code Coverage"
~~~`,
        m: ['Ignoring nullable warnings.', 'Hungarian notation or inconsistent naming.', 'Secrets in appsettings.json committed to git.'],
        s: 'Nullable enabled, analyzers, dotnet format, consistent naming, structured logging and safe secret handling.',
        q: [
          { k: 'mc', q: 'C# methods and properties are named in…', o: ['PascalCase', 'snake_case', 'camelCase', 'kebab-case'], a: 0, e: '.NET convention.' },
          { k: 'mc', q: 'Which command formats code according to .editorconfig?', o: ['dotnet format', 'dotnet run', 'dotnet clean', 'dotnet new'], a: 0, e: 'dotnet format.' },
          { k: 'mc', q: 'Interfaces conventionally start with…', o: ['I', 'Int', '_', 'Abstract'], a: 0, e: 'IEvaluator, IDisposable…' }
        ],
        p: { task: 'Add an .editorconfig rule set and enable warnings-as-errors in a project file.' }
      },
      {
        t: 'Code review and shipping',
        b: R`
### Review checklist
- Nullability handled? Exceptions meaningful?
- async used correctly (no .Result, CancellationToken passed)?
- DI lifetimes correct?
- Queries efficient (no N+1 database calls)?
- Tests for new behaviour?

### Shipping
~~~bash
dotnet publish -c Release -o out                 # framework-dependent
dotnet publish -c Release -r linux-x64 --self-contained
dotnet publish -c Release -p:PublishAot=true     # Native AOT
docker build -t chess-api .
~~~
Deploy to Azure, AWS, a container host or a Linux VM. Unity games ship through the Unity build pipeline to PC, consoles and mobile.

### Project idea
Build an ASP.NET Core minimal API for tournaments with EF Core + SQLite, xUnit tests, OpenAPI docs and a GitHub Actions pipeline — or make a small chess puzzle game in Unity.`,
        m: ['N+1 queries hidden in loops.', 'Publishing Debug builds.', 'No health checks or logging in production.'],
        s: 'Review async, nullability, DI and queries; publish Release builds (self-contained or AOT) and containerise for deployment.',
        q: [
          { k: 'mc', q: 'What is an N+1 query problem?', o: ['One query for a list, then one more query per item', 'A syntax error', 'Too many indexes', 'A memory leak'], a: 0, e: 'Fix with eager loading or joins.' },
          { k: 'mc', q: 'Which option produces a native executable with fast startup?', o: ['PublishAot', 'Debug', 'TieredPGO off', 'Trimmed=false'], a: 0, e: 'Native AOT.' },
          { k: 'mc', q: 'Unity games are scripted mainly in…', o: ['C#', 'Python', 'Lua', 'Java'], a: 0, e: 'Unity uses C#.' }
        ],
        p: { task: 'Write a short checklist for reviewing an ASP.NET Core pull request.' }
      },
      {
        t: 'Interview preparation',
        b: R`
Common C# questions:
- Value vs reference types; struct vs class vs record.
- How does garbage collection work (generations 0, 1, 2)?
- IEnumerable vs IQueryable; deferred execution.
- async/await internals: what does the compiler generate? (a state machine)
- «ref», «out», «in».
- Delegates, events, Func and Action.
- SOLID principles; dependency injection lifetimes.

~~~csharp
// Two Sum in O(n)
static (int, int)? TwoSum(int[] nums, int target)
{
    var seen = new Dictionary<int, int>();
    for (int i = 0; i < nums.Length; i++)
    {
        if (seen.TryGetValue(target - nums[i], out int j)) return (j, i);
        seen[nums[i]] = i;
    }
    return null;
}
~~~`,
        m: ['Mixing up IEnumerable (in-memory) and IQueryable (translated to SQL).', 'Claiming async creates new threads (it usually does not).', 'Not explaining Big-O.'],
        s: 'Know types, GC, LINQ execution, async state machines, delegates and SOLID — and solve problems with Dictionary-based O(n) solutions.',
        q: [
          { k: 'mc', q: 'Does «await» always create a new thread?', o: ['No — it frees the current thread while waiting', 'Yes, always', 'Only in Unity', 'Only for CPU work'], a: 0, e: 'I/O-bound awaits use no thread while waiting.' },
          { k: 'mc', q: 'IQueryable differs from IEnumerable because it…', o: ['Can be translated to another language like SQL', 'Is always faster', 'Cannot be enumerated', 'Is synchronous only'], a: 0, e: 'Providers build expression trees.' },
          { k: 'mc', q: 'The "D" in SOLID stands for…', o: ['Dependency inversion', 'Data hiding', 'Delegation', 'Deferred execution'], a: 0, e: 'Depend on abstractions, not concretions.' }
        ],
        p: { task: 'Explain the difference between class, struct and record out loud with a chess example of each.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which .NET versions are best for production?', o: ['LTS releases', 'Previews', 'Any nightly', 'The oldest'], a: 0, e: 'Long-term support releases get 3 years of updates.' },
      { k: 'mc', q: 'What does the compiler turn an async method into?', o: ['A state machine', 'A thread', 'A lambda only', 'A struct with no methods'], a: 0, e: 'The await points become states.' }
    ]
  });
})();
