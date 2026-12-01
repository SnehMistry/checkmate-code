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
~~~

### What it looks like in code
~~~csharp
public sealed class TournamentService(ILogger<TournamentService> logger)
{
    private readonly List<Player> _players = new();          // _camelCase private field
    public IReadOnlyList<Player> Players => _players;         // expose a read-only view

    public void Register(Player player)                       // PascalCase method, camelCase parameter
    {
        ArgumentNullException.ThrowIfNull(player);
        _players.Add(player);
        logger.LogInformation("Registered {Player}", player.Name);
    }
}

public record Player(string Name, int Rating);                // immutable data
~~~

### Guard clauses instead of deep nesting
~~~csharp
static string Result(Game? game)
{
    if (game is null) return "no game";
    if (!game.Finished) return "in progress";
    return game.WhiteWon ? "1-0" : "0-1";
}

Console.WriteLine(Result(new Game(true, false)));   // 0-1

record Game(bool Finished, bool WhiteWon);
~~~

### Project settings
~~~xml
<PropertyGroup>
  <TargetFramework>net8.0</TargetFramework>
  <Nullable>enable</Nullable>
  <TreatWarningsAsErrors>true</TreatWarningsAsErrors>
  <AnalysisLevel>latest-recommended</AnalysisLevel>
</PropertyGroup>
~~~

Put shared settings like these in a «Directory.Build.props» file at the repository root so every project picks them up.`,
        m: ['Ignoring nullable warnings.', 'Hungarian notation or inconsistent naming.', 'Secrets in appsettings.json committed to git.'],
        s: 'Nullable enabled, analyzers, dotnet format, consistent naming, structured logging and safe secret handling.',
        q: [
          { k: 'mc', q: 'C# methods and properties are named in…', o: ['PascalCase', 'snake_case', 'camelCase', 'kebab-case'], a: 0, e: '.NET convention.' },
          { k: 'mc', q: 'Which command formats code according to .editorconfig?', o: ['dotnet format', 'dotnet run', 'dotnet clean', 'dotnet new'], a: 0, e: 'dotnet format.' },
          { k: 'mc', q: 'Interfaces conventionally start with…', o: ['I', 'Int', '_', 'Abstract'], a: 0, e: 'IEvaluator, IDisposable…' },
          {
            k: 'out',
            code: R`static string Result(Game? game)
{
    if (game is null) return "no game";
    if (!game.Finished) return "in progress";
    return game.WhiteWon ? "1-0" : "0-1";
}
Console.WriteLine(Result(null) + "|" + Result(new Game(false, true)));

record Game(bool Finished, bool WhiteWon);`,
            o: ['no game|in progress', 'no game|1-0', 'in progress|1-0', 'NullReferenceException'],
            a: 0,
            e: 'The first guard catches null; the second game is not finished.'
          },
          { k: 'fill', q: 'Switch on nullable reference types in the project file.', code: R`<Nullable>___</Nullable>`, a: ['enable'], e: '«enable» turns on nullable annotations and warnings.' },
          {
            k: 'bug',
            code: R`public sealed class Club
{
    private readonly List<string> _members = new();
    public void Reset() => _members = new List<string>();
}`,
            a: 4,
            e: 'A readonly field can only be assigned in its declaration or a constructor (error CS0191). Clear the list instead.',
            fix: '    public void Reset() => _members.Clear();'
          }
        ],
        p: { task: 'Add an .editorconfig rule set and enable warnings-as-errors in a project file.' }
      },
      {
        t: 'Continuous integration',
        b: R`
**Continuous integration (CI)** means every push and pull request is built and tested automatically on a clean machine. If anything fails, the team knows within minutes, before the change reaches the main branch.

### A GitHub Actions workflow
Save this as «.github/workflows/build.yml»:

~~~yaml
name: build
on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '8.0.x'
      - run: dotnet restore
      - run: dotnet build --no-restore -c Release -warnaserror
      - run: dotnet test --no-build -c Release
      - run: dotnet format --verify-no-changes
~~~

«dotnet format --verify-no-changes» fails the build if any file is not formatted, so style never needs to be argued about in review. Azure Pipelines, GitLab CI and TeamCity run the same dotnet commands.

### Tests that behave the same everywhere
CI machines are in different time zones and run tests in parallel. Avoid real clocks, random numbers and shared files. .NET 8's «TimeProvider» makes time controllable; the «Microsoft.Extensions.TimeProvider.Testing» package supplies «FakeTimeProvider»:

~~~csharp
public sealed class GameClock(TimeProvider time, TimeSpan limit)
{
    private readonly DateTimeOffset _start = time.GetUtcNow();
    public bool Flagged => time.GetUtcNow() - _start > limit;
}

public class GameClockTests
{
    [Fact]
    public void FlagsAfterTheLimit()
    {
        var time = new FakeTimeProvider();
        var clock = new GameClock(time, TimeSpan.FromMinutes(5));
        time.Advance(TimeSpan.FromMinutes(6));
        Assert.True(clock.Flagged);
    }
}
~~~

### Integration tests in CI
«WebApplicationFactory<Program>» runs a whole ASP.NET Core app in memory, so CI can call real endpoints without a server:

~~~csharp
public class ApiTests(WebApplicationFactory<Program> factory)
    : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task HealthEndpointReturnsOk()
    {
        var client = factory.CreateClient();
        var response = await client.GetAsync("/healthz");
        response.EnsureSuccessStatusCode();
    }
}
~~~

Protect the main branch so pull requests can only be merged when CI is green.`,
        m: ['Using a different SDK version in CI than locally, so builds pass on one and fail on the other. Pin it (setup-dotnet, or a global.json file).', 'Tests that depend on the clock, time zone or test order and fail "randomly" in CI.', 'Letting CI stay red; a broken build that everyone ignores protects nothing.'],
        s: 'CI builds, tests and format-checks every change on a clean machine. With GitHub Actions use setup-dotnet, then restore, build with -warnaserror, test and «dotnet format --verify-no-changes». Make tests deterministic with TimeProvider and use WebApplicationFactory for integration tests.',
        q: [
          { k: 'mc', q: 'What is the main job of continuous integration?', o: ['Build and test every change automatically so problems are found quickly', 'Deploy to production every hour', 'Format code on developers\' laptops', 'Replace code review'], a: 0, e: 'CI gives fast, automatic feedback on every push.' },
          { k: 'mc', q: 'What does «dotnet format --verify-no-changes» do in CI?', o: ['Fails if any file would be reformatted', 'Formats and commits the code', 'Deletes unformatted files', 'Runs the tests'], a: 0, e: 'It checks formatting without changing anything.' },
          { k: 'mc', q: 'Which class lets a test control "now" in .NET 8 code that takes a TimeProvider?', o: ['FakeTimeProvider', 'Stopwatch', 'DateTime.Now', 'Thread.Sleep'], a: 0, e: 'FakeTimeProvider can set and advance the time.' },
          { k: 'fill', q: 'Install the .NET SDK in a GitHub Actions job.', code: R`- uses: actions/setup-___@v4`, a: ['dotnet'], e: 'actions/setup-dotnet installs the requested SDK version.' },
          {
            k: 'bug',
            code: R`- uses: actions/setup-dotnet@v4
  with:
    dotnet-version: '6.0.x'
- run: dotnet build -c Release   # the project targets net8.0`,
            a: 3,
            e: 'A .NET 6 SDK cannot build a project that targets net8.0 (error NETSDK1045).',
            fix: "    dotnet-version: '8.0.x'"
          }
        ],
        p: { task: 'Add a GitHub Actions workflow to one of your C# projects that restores, builds with warnings as errors, runs tests and checks formatting. Break a test on purpose and watch it fail.' }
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

### Two classic review comments
~~~csharp
// Flagged in review: one query for the games, then one more per game (N+1)
var games = await db.Games.ToListAsync();
foreach (var g in games)
    g.White = await db.Players.FindAsync(g.WhiteId);

// Suggested fix: one query that loads the related rows
var gamesWithPlayers = await db.Games
    .Include(g => g.White)
    .Include(g => g.Black)
    .AsNoTracking()          // read-only: skip change tracking
    .ToListAsync();
~~~

~~~csharp
// Flagged: blocks a thread and can deadlock
// var rating = ratingService.GetRatingAsync(id).Result;

// Suggested: async all the way, and pass the cancellation token on
var rating = await ratingService.GetRatingAsync(id, cancellationToken);
~~~

Good reviews are kind and specific: explain *why*, suggest a fix, and separate must-fix issues from personal taste.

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
          { k: 'mc', q: 'Unity games are scripted mainly in…', o: ['C#', 'Python', 'Lua', 'Java'], a: 0, e: 'Unity uses C#.' },
          { k: 'fill', q: 'Load each game\'s White player in the same query (EF Core).', code: R`var games = await db.Games.___(g => g.White).ToListAsync();`, a: ['Include'], e: 'Include adds a join so related data arrives in one query.' },
          {
            k: 'bug',
            code: R`app.MapPost("/games", async (Game game, ChessDb db) =>
{
    db.Games.Add(game);
    db.SaveChangesAsync();
    return Results.Created($"/games/{game.Id}", game);
});`,
            a: 4,
            e: 'SaveChangesAsync is not awaited, so the response is sent before the save finishes and errors are lost.',
            fix: '    await db.SaveChangesAsync();'
          },
          { k: 'mc', q: 'What makes a code review comment most helpful?', o: ['It explains why, suggests a fix and says whether it must change', 'It is as short as possible: "wrong"', 'It rewrites the whole pull request', 'It focuses on the author, not the code'], a: 0, e: 'Specific, kind and reasoned comments get problems fixed.' }
        ],
        p: { task: 'Write a short checklist for reviewing an ASP.NET Core pull request.' }
      },
      {
        t: 'Secure coding in .NET',
        b: R`
Security is part of everyday coding, not an extra. The most common problems are well known (see the **OWASP Top 10**), and .NET has good tools for each.

### Never build SQL from user input
Concatenating input into SQL allows **SQL injection**: input such as «x'; DROP TABLE players; --» becomes part of the command. Use **parameters**:

~~~csharp
using Microsoft.Data.Sqlite;

string userInput = "Ada'; DROP TABLE players; --";
using var conn = new SqliteConnection("Data Source=club.db");
conn.Open();

var cmd = conn.CreateCommand();
cmd.CommandText = "SELECT rating FROM players WHERE name = $name";
cmd.Parameters.AddWithValue("$name", userInput);   // sent as data, never as SQL
var rating = cmd.ExecuteScalar();
~~~

EF Core LINQ queries are parameterised automatically, and «FromSql($"…")» turns interpolated values into parameters too. «FromSqlRaw» with string concatenation is the dangerous one.

### Secrets
- Never commit keys or passwords. In development use **user secrets**: «dotnet user-secrets init», then «dotnet user-secrets set "Lichess:ApiKey" "…"».
- In production read them from environment variables or a vault such as Azure Key Vault.

### Randomness and passwords
~~~csharp
using System.Security.Cryptography;

byte[] token = RandomNumberGenerator.GetBytes(32);      // unpredictable: safe for tokens
int pin = RandomNumberGenerator.GetInt32(0, 10_000);

byte[] salt = RandomNumberGenerator.GetBytes(16);
byte[] hash = Rfc2898DeriveBytes.Pbkdf2("correct horse", salt, 600_000, HashAlgorithmName.SHA256, 32);

bool same = CryptographicOperations.FixedTimeEquals(hash, hash);   // compare secrets in constant time
Console.WriteLine(same);    // True
~~~

«Random» is fine for games but predictable, so never use it for tokens or passwords. In web apps, ASP.NET Core Identity's «PasswordHasher» does password hashing for you.

### More habits
- **Paths**: «Path.GetFileName(userInput)» strips «../» tricks before you touch the file system.
- **Deserialisation**: never use «BinaryFormatter» (obsolete, disabled by default and removed in .NET 9). Use System.Text.Json.
- **Dependencies**: «dotnet list package --vulnerable» lists packages with known vulnerabilities, and NuGet audits during restore.
- **Web apps**: use HTTPS, «[Authorize]», anti-forgery tokens for forms, and validate every input on the server.`,
        m: ['Building SQL with string concatenation or FromSqlRaw and user input.', 'Using System.Random for tokens, password resets or session ids.', 'Committing connection strings and API keys to source control.'],
        s: 'Use parameterised queries, keep secrets in user-secrets or a vault, generate tokens with RandomNumberGenerator, hash passwords with PBKDF2 or Identity\'s PasswordHasher, sanitise paths, avoid BinaryFormatter and scan dependencies with «dotnet list package --vulnerable».',
        q: [
          {
            k: 'out',
            code: R`Console.WriteLine(Path.GetFileName("../../secrets/key.txt"));`,
            o: ['key.txt', '../../secrets/key.txt', 'secrets/key.txt', 'key'],
            a: 0,
            e: 'GetFileName keeps only the part after the last directory separator.'
          },
          {
            k: 'out',
            code: R`using System.Security.Cryptography;
byte[] a = { 1, 2, 3 };
byte[] b = { 1, 2, 3 };
Console.WriteLine(a == b);
Console.WriteLine(CryptographicOperations.FixedTimeEquals(a, b));`,
            o: ['False\nTrue', 'True\nTrue', 'False\nFalse', 'True\nFalse'],
            a: 0,
            e: '== compares array references; FixedTimeEquals compares the bytes (in constant time).'
          },
          { k: 'mc', q: 'Why use SQL parameters instead of joining strings?', o: ['Input is sent as data, so it can never change the SQL command', 'Parameters make queries shorter', 'SQLite requires them', 'They encrypt the database'], a: 0, e: 'Parameters prevent SQL injection.' },
          { k: 'mc', q: 'Where should a developer keep an API key while working locally?', o: ['In user secrets (dotnet user-secrets)', 'In appsettings.json committed to git', 'In a comment in Program.cs', 'In the README'], a: 0, e: 'User secrets live outside the repository.' },
          { k: 'fill', q: 'Add a parameter to a SQLite command.', code: R`cmd.Parameters.___("$name", name);`, a: ['AddWithValue'], e: 'AddWithValue binds the value to the named parameter.' },
          {
            k: 'bug',
            code: R`using System.Security.Cryptography;
var bytes = new byte[32];
new Random().NextBytes(bytes);
string resetToken = Convert.ToHexString(bytes);`,
            a: 3,
            e: 'System.Random is predictable, so an attacker could guess reset tokens. Use the cryptographic generator.',
            fix: 'RandomNumberGenerator.Fill(bytes);'
          }
        ],
        p: { task: 'Take a small data-access class that builds SQL with string concatenation, rewrite it with parameters, and write a test that passes a name containing a quote character.' }
      },
      {
        t: 'Configuration, logging and observability',
        b: R`
### Configuration
ASP.NET Core reads settings from several sources, and **later sources win**: «appsettings.json», then «appsettings.{Environment}.json», then user secrets (in Development), then environment variables, then command-line arguments.

~~~json
{
  "Engine": { "Depth": 6 },
  "Logging": { "LogLevel": { "Default": "Information" } }
}
~~~

The **options pattern** binds a section to a class:

~~~csharp
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);
builder.Services.Configure<EngineOptions>(builder.Configuration.GetSection("Engine"));
builder.Services.AddHealthChecks();
var app = builder.Build();

app.MapGet("/depth", (IOptions<EngineOptions> options, ILogger<EngineOptions> logger) =>
{
    logger.LogInformation("Depth requested: {Depth}", options.Value.Depth);
    return options.Value.Depth;
});
app.MapHealthChecks("/healthz");
app.Run();

public class EngineOptions
{
    public int Depth { get; set; } = 4;
}
~~~

In environment variables, a double underscore stands for the colon: «Engine__Depth=8».

### Structured logging
Use **message templates** with named placeholders, not string interpolation. The values are stored as separate fields, so tools like Seq, Elasticsearch or Application Insights can search "all illegal moves in game 42".

~~~csharp
public static partial class Log
{
    [LoggerMessage(Level = LogLevel.Warning, Message = "Illegal move {Move} in game {GameId}")]
    public static partial void IllegalMove(ILogger logger, string move, int gameId);
}
// usage:  Log.IllegalMove(logger, "e9", 42);
~~~

The «[LoggerMessage]» source generator writes fast logging code that does no work when the level is switched off. **Serilog** and **NLog** are popular logging libraries that plug into the same «ILogger» interface.

### Observability
- **Logs**: what happened.
- **Metrics**: how much and how often (System.Diagnostics.Metrics).
- **Traces**: how one request flowed through services (System.Diagnostics.Activity).

**OpenTelemetry** («OpenTelemetry.Extensions.Hosting» and friends) exports all three to tools such as Prometheus, Grafana, Jaeger or Azure Monitor. **Health checks** («/healthz») let load balancers and Kubernetes know whether the app is alive.`,
        m: ['Using interpolation in log calls («$"Move {move}"»), which loses the structured fields.', 'Options classes with get-only properties, which the configuration binder silently skips.', 'Logging secrets or personal data such as passwords and tokens.'],
        s: 'Configuration layers JSON files, secrets, environment variables (Section__Key) and arguments, with later sources winning; bind sections with the options pattern. Log with message templates or [LoggerMessage], and add metrics, traces (OpenTelemetry) and health checks.',
        q: [
          {
            k: 'out',
            code: R`using Microsoft.Extensions.Configuration;
var config = new ConfigurationBuilder()
    .AddInMemoryCollection(new Dictionary<string, string?> { ["Engine:Depth"] = "6" })
    .AddInMemoryCollection(new Dictionary<string, string?> { ["Engine:Depth"] = "8" })
    .Build();
Console.WriteLine(config["Engine:Depth"]);`,
            o: ['8', '6', '68', 'null'],
            a: 0,
            e: 'When two sources set the same key, the one added later wins.'
          },
          { k: 'mc', q: 'Why use «logger.LogInformation("Move {Move}", move)» instead of «$"Move {move}"»?', o: ['The value is kept as a searchable field and no string is built when the level is off', 'Interpolation is not allowed in C#', 'It prints in colour', 'It is required by the compiler'], a: 0, e: 'Message templates enable structured logging.' },
          { k: 'mc', q: 'Which environment variable overrides the setting «Engine:Depth»?', o: ['Engine__Depth', 'Engine:Depth only', 'ENGINE.DEPTH', 'Engine-Depth'], a: 0, e: 'A double underscore stands for the section separator.' },
          { k: 'fill', q: 'Bind the "Engine" section to an options class.', code: R`builder.Services.___<EngineOptions>(builder.Configuration.GetSection("Engine"));`, a: ['Configure'], e: 'Configure<T> registers options bound to that section.' },
          {
            k: 'bug',
            code: R`public class EngineOptions
{
    public bool UseBook { get; set; }
    public int Depth { get; } = 4;
}`,
            a: 4,
            e: 'The binder cannot set a get-only property, so Depth stays 4 whatever the configuration says.',
            fix: '    public int Depth { get; set; } = 4;'
          },
          { k: 'mc', q: 'What are the three signals of observability?', o: ['Logs, metrics and traces', 'Tests, builds and releases', 'Errors, warnings and hints', 'CPU, RAM and disk'], a: 0, e: 'OpenTelemetry collects all three.' }
        ],
        p: { task: 'Add an «Engine» options section to an ASP.NET Core app, override it with an environment variable, and log the effective value at startup using a [LoggerMessage] method.' }
      },
      {
        t: 'The .NET ecosystem and community',
        b: R`
C# is one of the most widely used languages in industry, with a large job market in business software, finance, healthcare, government and games.

### What people build
- **Web**: ASP.NET Core (APIs, MVC, Razor Pages) and **Blazor** (web UI written in C#, running on the server or in the browser via WebAssembly).
- **Desktop and mobile**: WPF, Windows Forms and WinUI on Windows; **.NET MAUI** and **Avalonia** across platforms.
- **Games**: **Unity**, **Godot** (C# support) and **MonoGame**.
- **Cloud**: Azure Functions, **.NET Aspire** for cloud-native apps, **Orleans** for distributed systems.
- **Data**: **Entity Framework Core** and **Dapper** for databases, **ML.NET** for machine learning.

~~~csharp
// A Unity script: Unity calls Update once per frame
using UnityEngine;

public class PieceMover : MonoBehaviour
{
    public float speed = 2f;

    void Update()
    {
        transform.Translate(Vector3.forward * speed * Time.deltaTime);
    }
}
~~~

~~~csharp
// Entity Framework Core: classes become tables, LINQ becomes SQL
using Microsoft.EntityFrameworkCore;

public class ClubDb(DbContextOptions<ClubDb> options) : DbContext(options)
{
    public DbSet<Player> Players => Set<Player>();
}

public class Player
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public int Rating { get; set; }
}
// var strong = await db.Players.Where(p => p.Rating > 2000).ToListAsync();
~~~

### The same runtime, other languages
**F#** (functional-first) and **Visual Basic** also run on .NET and can use the same libraries.

### How .NET is developed
- A new major version every **November**; even numbers are LTS (three years of support).
- Everything is open source on GitHub: the runtime (dotnet/runtime), the compiler (dotnet/roslyn) and the language design discussions (dotnet/csharplang), where anyone can read and comment on proposals.
- The **.NET Foundation** supports many community projects.

### Learning and community
Microsoft Learn documentation, the yearly **.NET Conf** (online, free), NuGet.org, Stack Overflow, local user groups, and blogs and videos from the .NET team and community.`,
        m: ['Thinking C# is Windows-only or only for old enterprise apps; modern .NET is cross-platform and open source.', 'Picking a UI framework without checking which platforms it supports (WPF is Windows-only).', 'Staying on an unsupported .NET version after its end of support; plan upgrades from LTS to LTS.'],
        s: 'C# powers web (ASP.NET Core, Blazor), desktop and mobile (WPF, MAUI, Avalonia), games (Unity, Godot), cloud (Aspire, Orleans) and data (EF Core, ML.NET). .NET ships every November with even-numbered LTS releases and is developed openly on GitHub.',
        q: [
          { k: 'mc', q: 'Which Microsoft framework builds cross-platform mobile and desktop apps in C#?', o: ['.NET MAUI', 'WPF', 'Windows Forms', 'Entity Framework Core'], a: 0, e: 'MAUI targets Android, iOS, macOS and Windows; WPF and WinForms are Windows-only.' },
          { k: 'mc', q: 'What does Blazor let you do?', o: ['Build interactive web UI in C#', 'Compile C# to Java', 'Design databases', 'Write Unity shaders'], a: 0, e: 'Blazor components are written in C# and Razor.' },
          { k: 'mc', q: 'Where are new C# language features proposed and discussed in public?', o: ['The dotnet/csharplang repository on GitHub', 'Only inside Microsoft', 'On NuGet.org', 'In Visual Studio settings'], a: 0, e: 'Language design notes and proposals are public.' },
          { k: 'fill', q: 'An EF Core database context class inherits from…', code: R`public class ClubDb(DbContextOptions<ClubDb> options) : ___(options) { }`, a: ['DbContext'], e: 'DbContext tracks entities and turns LINQ into SQL.' },
          {
            k: 'bug',
            code: R`public class PieceMover : MonoBehaviour
{
    void update()
    {
        transform.Translate(Vector3.forward * Time.deltaTime);
    }
}`,
            a: 3,
            e: 'Unity looks for a method named exactly «Update»; with a lower-case u it is never called and the piece never moves.',
            fix: '    void Update()'
          },
          { k: 'mc', q: 'Which .NET versions are long-term support releases?', o: ['Even-numbered ones, such as .NET 8 and .NET 10', 'Odd-numbered ones', 'Every version', 'Only previews'], a: 0, e: 'Even-numbered releases get three years of support.' }
        ],
        p: { task: 'Pick one area (web, games, desktop or cloud), install its template or engine, and build the smallest possible "hello board" app in it.' }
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
~~~

### Warm-up string questions
~~~csharp
static string Reverse(string s)
{
    char[] chars = s.ToCharArray();
    Array.Reverse(chars);
    return new string(chars);
}

static bool IsPalindrome(string s)
{
    for (int i = 0; i < s.Length / 2; i++)
        if (s[i] != s[s.Length - 1 - i]) return false;
    return true;
}

Console.WriteLine(Reverse("knight"));      // thgink
Console.WriteLine(IsPalindrome("level"));  // True
~~~

Talk while you code: state the brute-force idea, its Big-O, then improve it. Test with an empty input and a one-item input before you say "done".`,
        m: ['Mixing up IEnumerable (in-memory) and IQueryable (translated to SQL).', 'Claiming async creates new threads (it usually does not).', 'Not explaining Big-O.'],
        s: 'Know types, GC, LINQ execution, async state machines, delegates and SOLID — and solve problems with Dictionary-based O(n) solutions.',
        q: [
          { k: 'mc', q: 'Does «await» always create a new thread?', o: ['No — it frees the current thread while waiting', 'Yes, always', 'Only in Unity', 'Only for CPU work'], a: 0, e: 'I/O-bound awaits use no thread while waiting.' },
          { k: 'mc', q: 'IQueryable differs from IEnumerable because it…', o: ['Can be translated to another language like SQL', 'Is always faster', 'Cannot be enumerated', 'Is synchronous only'], a: 0, e: 'Providers build expression trees.' },
          { k: 'mc', q: 'The "D" in SOLID stands for…', o: ['Dependency inversion', 'Data hiding', 'Delegation', 'Deferred execution'], a: 0, e: 'Depend on abstractions, not concretions.' },
          {
            k: 'out',
            code: R`var s = "rook";
s.ToUpper();
Console.WriteLine(s);
Console.WriteLine(0.1 + 0.2 == 0.3);`,
            o: ['rook\nFalse', 'ROOK\nFalse', 'rook\nTrue', 'ROOK\nTrue'],
            a: 0,
            e: 'Strings are immutable, so ToUpper returns a new string that is thrown away; 0.1 + 0.2 is not exactly 0.3 in binary floating point.'
          },
          { k: 'fill', q: 'Complete the O(n) Two Sum lookup.', code: R`if (seen.___(target - nums[i], out int j)) return (j, i);`, a: ['TryGetValue'], e: 'TryGetValue checks and reads the dictionary in one step.' },
          {
            k: 'bug',
            code: R`static bool IsPalindrome(string s)
{
    for (int i = 0; i < s.Length / 2; i++)
        if (s[i] != s[s.Length - i]) return false;
    return true;
}`,
            a: 4,
            e: 'When i is 0, s[s.Length] is past the end and throws IndexOutOfRangeException. The mirror index is Length - 1 - i.',
            fix: '        if (s[i] != s[s.Length - 1 - i]) return false;'
          }
        ],
        p: { task: 'Explain the difference between class, struct and record out loud with a chess example of each.' }
      },
      {
        t: 'Capstone: a chess club API',
        b: R`
Time to bring the whole course together. Build a small but real **chess club service**: players, games and ratings.

### Plan
1. A solution with three projects: «Club.Api» (minimal API), «Club.Core» (domain rules, no dependencies) and «Club.Tests» (xUnit).
2. EF Core with SQLite for storage.
3. Elo rating updates when a game result is posted.
4. Tests, CI, formatting and a container image.

~~~bash
dotnet new sln -n Club
dotnet new webapi -o Club.Api
dotnet new classlib -o Club.Core
dotnet new xunit -o Club.Tests
dotnet sln add Club.Api Club.Core Club.Tests
dotnet add Club.Api reference Club.Core
dotnet add Club.Tests reference Club.Core Club.Api
dotnet add Club.Api package Microsoft.EntityFrameworkCore.Sqlite
~~~

### The domain rule (Club.Core)
~~~csharp
namespace Club.Core;

public static class Elo
{
    public static int NewRating(int rating, int opponent, double score, int k = 20)
    {
        double expected = 1.0 / (1 + Math.Pow(10, (opponent - rating) / 400.0));
        return (int)Math.Round(rating + k * (score - expected));
    }
}
// Elo.NewRating(1500, 1500, 1.0) is 1510: a win against an equal player gains half of k.
~~~

### The API (Club.Api/Program.cs)
~~~csharp
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<ClubDb>(o => o.UseSqlite("Data Source=club.db"));
builder.Services.AddHealthChecks();
var app = builder.Build();

app.MapGet("/players", async (ClubDb db) =>
    await db.Players.OrderByDescending(p => p.Rating).ToListAsync());

app.MapPost("/players", async (Player p, ClubDb db) =>
{
    if (string.IsNullOrWhiteSpace(p.Name)) return Results.BadRequest("Name is required");
    db.Players.Add(p);
    await db.SaveChangesAsync();
    return Results.Created($"/players/{p.Id}", p);
});

app.MapHealthChecks("/healthz");
app.Run();

public partial class Program { }   // lets WebApplicationFactory<Program> find the app in tests
~~~

### Finish like a professional
- Unit tests for «Elo», integration tests with «WebApplicationFactory<Program>».
- A GitHub Actions workflow: build with warnings as errors, test, «dotnet format --verify-no-changes».
- Structured logging, an options class for the K-factor, and secrets kept out of git.
- «dotnet publish» to a container and run it.

**Stretch goals**: Swiss-system pairings, a Blazor front end, PGN import, or a Unity board that reads from your API.`,
        m: ['Putting domain rules such as Elo inside endpoint lambdas, where they are hard to test. Keep them in Club.Core.', 'Registering the DbContext as a singleton; it is not thread-safe and must be scoped (AddDbContext does this).', 'Skipping input validation because "it is only a hobby project".'],
        s: 'The capstone combines a clean project layout, a pure domain library, a minimal API with EF Core and SQLite, validation, tests (unit and WebApplicationFactory), CI, logging, configuration and container publishing.',
        q: [
          {
            k: 'out',
            code: R`static int NewRating(int rating, int opponent, double score, int k = 20)
{
    double expected = 1.0 / (1 + Math.Pow(10, (opponent - rating) / 400.0));
    return (int)Math.Round(rating + k * (score - expected));
}
Console.WriteLine(NewRating(1500, 1500, 1.0) + " " + NewRating(1500, 1500, 0.5));`,
            o: ['1510 1500', '1520 1510', '1500 1500', '1510 1505'],
            a: 0,
            e: 'Equal ratings give an expected score of 0.5: a win adds 20 × 0.5 = 10, a draw adds 0.'
          },
          { k: 'mc', q: 'Why add «public partial class Program { }» to a top-level Program.cs?', o: ['So test projects can refer to Program in WebApplicationFactory<Program>', 'To make the app start faster', 'It is required for every console app', 'To enable nullable reference types'], a: 0, e: 'The generated Program class is not otherwise public.' },
          { k: 'mc', q: 'Why keep the Elo calculation in Club.Core rather than in the API project?', o: ['It is pure domain logic that can be tested and reused without the web or the database', 'APIs cannot do maths', 'Class libraries run faster', 'EF Core requires it'], a: 0, e: 'Dependencies point inward to a domain with no infrastructure.' },
          { k: 'fill', q: 'Reject a request with HTTP 400.', code: R`return Results.___("Name is required");`, a: ['BadRequest'], e: 'Results.BadRequest returns status 400.' },
          {
            k: 'bug',
            code: R`var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<ClubDb>();
var app = builder.Build();`,
            a: 2,
            e: 'A DbContext is not thread-safe and must not be shared by all requests; AddDbContext registers it as scoped and configures the provider.',
            fix: 'builder.Services.AddDbContext<ClubDb>(o => o.UseSqlite("Data Source=club.db"));'
          }
        ],
        p: { task: 'Build the chess club API described above, with at least five unit tests for Elo, two integration tests for the endpoints, and a green CI run on GitHub.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which .NET versions are best for production?', o: ['LTS releases', 'Previews', 'Any nightly', 'The oldest'], a: 0, e: 'Long-term support releases get 3 years of updates.' },
      { k: 'mc', q: 'What does the compiler turn an async method into?', o: ['A state machine', 'A thread', 'A lambda only', 'A struct with no methods'], a: 0, e: 'The await points become states.' },
      {
        k: 'out',
        code: R`static string Reverse(string s)
{
    char[] chars = s.ToCharArray();
    Array.Reverse(chars);
    return new string(chars);
}
Console.WriteLine(Reverse("e4e5"));`,
        o: ['5e4e', 'e5e4', '4e5e', 'e4e5'],
        a: 0,
        e: 'The characters e, 4, e, 5 reversed are 5, e, 4, e.'
      },
      {
        k: 'out',
        code: R`static (int, int)? TwoSum(int[] nums, int target)
{
    var seen = new Dictionary<int, int>();
    for (int i = 0; i < nums.Length; i++)
    {
        if (seen.TryGetValue(target - nums[i], out int j)) return (j, i);
        seen[nums[i]] = i;
    }
    return null;
}
Console.WriteLine(TwoSum(new[] { 2, 7, 11, 15 }, 9));`,
        o: ['(0, 1)', '(1, 0)', '(2, 7)', '9'],
        a: 0,
        e: 'At i = 1, 9 - 7 = 2 was seen at index 0; tuples print as (0, 1).'
      },
      {
        k: 'out',
        code: R`Console.WriteLine(Path.GetFileName("games/2024/final.pgn") + "|" + Path.GetExtension("final.pgn"));`,
        o: ['final.pgn|.pgn', 'final|pgn', 'games/2024/final.pgn|.pgn', 'final.pgn|pgn'],
        a: 0,
        e: 'GetFileName drops the folders; GetExtension includes the dot.'
      },
      { k: 'mc', q: 'Which command lists NuGet packages with known vulnerabilities?', o: ['«dotnet list package --vulnerable»', '«dotnet format»', '«dotnet test»', '«dotnet new audit»'], a: 0, e: 'It checks your package references against advisory data.' },
      { k: 'mc', q: 'Which GitHub Action installs the .NET SDK?', o: ['actions/setup-dotnet', 'actions/setup-node', 'actions/dotnet-run', 'actions/nuget'], a: 0, e: 'setup-dotnet installs the SDK version you choose.' },
      { k: 'mc', q: 'Which is the safest way to create a password-reset token?', o: ['RandomNumberGenerator.GetBytes(32)', 'new Random().Next()', 'DateTime.Now.Ticks', 'Guid.Empty'], a: 0, e: 'Cryptographic randomness cannot be predicted.' },
      { k: 'mc', q: 'What do health checks such as «/healthz» let you do?', o: ['Let load balancers and orchestrators see whether the app is working', 'Measure test coverage', 'Format code', 'Encrypt traffic'], a: 0, e: 'Unhealthy instances can be restarted or taken out of rotation.' },
      { k: 'fill', q: 'Fail CI when files are not formatted.', code: R`dotnet format --___`, a: ['verify-no-changes'], e: '--verify-no-changes reports a failure instead of rewriting files.' },
      { k: 'fill', q: 'Store a development secret outside the repository.', code: R`dotnet ___ set "Lichess:ApiKey" "abc123"`, a: ['user-secrets'], e: 'dotnet user-secrets keeps values in your user profile, not in the project.' },
      {
        k: 'bug',
        code: R`var cmd = conn.CreateCommand();
cmd.CommandText = "SELECT rating FROM players WHERE name = $name";
cmd.Parameters.AddWithValue("$name", "Ada");
var rating = cmd.ExecuteScalarAsync();
Console.WriteLine(rating);`,
        a: 4,
        e: 'ExecuteScalarAsync returns a Task; without await, the program prints the Task, not the rating.',
        fix: 'var rating = await cmd.ExecuteScalarAsync();'
      },
      {
        k: 'bug',
        code: R`var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapHealthChecks("/healthz");
app.Run();`,
        a: 2,
        e: 'MapHealthChecks needs the health-check services, which were never registered, so startup throws InvalidOperationException. Register them before Build.',
        fix: 'builder.Services.AddHealthChecks(); var app = builder.Build();'
      }
    ]
  });
})();
