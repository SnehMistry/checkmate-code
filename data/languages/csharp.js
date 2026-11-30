/* C# — full track (quiz-based). */
(function () {
  var R = String.raw;
  CC.registerTrack({
    id: 'csharp', name: 'C#', lang: 'csharp',
    ranks: [
      /* ============ ♙ PAWN ============ */
      { title: 'First moves', lessons: [
        { t: 'Your first C# program',
          b: R`
C# runs on **.NET**, a free, open-source platform for Windows, macOS and Linux. It powers business apps, web APIs, desktop software and Unity games.

~~~csharp
// Program.cs — "top-level statements" (C# 9+)
Console.WriteLine("Hello, World!");
Console.WriteLine(2 + 3);   // 5
~~~

### Create and run a project
~~~bash
dotnet new console -o HelloChess
cd HelloChess
dotnet run
~~~

Behind the scenes, the compiler turns C# into **IL** (intermediate language), and the .NET runtime compiles it to machine code with a JIT.

The classic, longer form you will still see everywhere:
~~~csharp
class Program
{
    static void Main(string[] args)
    {
        Console.WriteLine("Hello, World!");
    }
}
~~~`,
          m: ["Writing «console.writeline» — C# is case-sensitive.", "Forgetting semicolons.", "Mixing top-level statements with a Main method in the same project."],
          s: "C# runs on .NET; «dotnet new console» creates a project, «dotnet run» runs it, and Console.WriteLine prints a line.",
          q: [
            { k: 'out', code: R`Console.WriteLine("e" + 4);
Console.WriteLine(1 + 2 + "3");`, o: ['e4\n33', 'e4\n123', 'e 4\n6', 'Error'], a: 0, e: '"e" + 4 joins; 1 + 2 = 3, then "3" joins to "33".' },
            { k: 'mc', q: 'Which command creates a new console project?', o: ['«dotnet new console»', '«csc new»', '«npm init»', '«dotnet start»'], a: 0, e: 'dotnet new <template>.' },
            { k: 'fill', q: 'Print a line.', code: R`Console.___("Check!");`, a: ['WriteLine'], e: 'Console.WriteLine adds a newline.' }
          ],
          p: { task: 'Install the .NET SDK, create a console app and print your name and favourite piece.' } },

        { t: 'Variables and types',
          b: R`
~~~csharp
int rating = 1450;
long games = 3_000_000_000;
double winRate = 0.62;
decimal prize = 1250.50m;      // exact decimal for money
bool isChampion = false;
char file = 'e';
string player = "Ada";
var opening = "Sicilian";      // inferred as string
const int BoardSize = 8;

int parsed = int.Parse("42");
bool ok = int.TryParse("abc", out int value);   // false, value = 0
~~~

### Value types vs reference types
«int», «double», «bool», «struct»s are **value types** (copied). «string», arrays and «class»es are **reference types**.

### Nullable
«int? maybe = null;» allows a value type to be null. With **nullable reference types** enabled (default in new projects), «string?» means "may be null" and the compiler warns when you forget to check.`,
          m: ["Using double for money — use decimal.", "int.Parse on user input (throws) — use TryParse.", "Ignoring nullable warnings."],
          s: "C# has value types (int, double, bool, struct) and reference types (string, class); var infers types; use decimal for money and TryParse for input.",
          q: [
            { k: 'out', code: R`int a = 7, b = 2;
Console.WriteLine(a / b);
Console.WriteLine((double)a / b);`, o: ['3\n3.5', '3.5\n3.5', '3\n3', '4\n3.5'], a: 0, e: 'Integer division truncates.' },
            { k: 'mc', q: 'Which type is best for money?', o: ['decimal', 'double', 'float', 'int only'], a: 0, e: 'decimal avoids binary rounding errors.' },
            { k: 'fill', q: 'Safely parse text without exceptions.', code: R`if (int.___(text, out int n)) { }`, a: ['TryParse'], e: 'TryParse returns bool.' }
          ],
          p: { task: 'Read a rating from the console with TryParse and print a message if it is invalid.' } },

        { t: 'Operators and strings',
          b: R`
~~~csharp
int x = 17;
Console.WriteLine($"{x / 5} {x % 5}");   // 3 2
x += 3; x++;                             // 21

string piece = "queen";
Console.WriteLine(piece.ToUpper());      // QUEEN
Console.WriteLine(piece.Length);         // 5 (a property: no brackets)
Console.WriteLine(piece[0]);             // q
Console.WriteLine(piece.Substring(1, 2));// ue
Console.WriteLine(piece.Contains("ee")); // True

string name = "Ada"; int r = 2810;
Console.WriteLine($"{name} is rated {r}. Goal: {r + 10}");  // string interpolation
Console.WriteLine($"Win rate: {0.6234:P1}");                // 62.3% (format depends on culture)
~~~

Strings are **immutable**; use «StringBuilder» to build big strings in loops. Compare strings with «==» (it compares text in C#) or «string.Equals(a, b, StringComparison.OrdinalIgnoreCase)».

Raw string literals (C# 11): «"""…"""» keep quotes and newlines as-is.`,
          m: ["Forgetting the «$» before an interpolated string.", "Calling «.Length()» with brackets.", "Culture surprises when formatting numbers and dates."],
          s: "Arithmetic and strings work as expected; $\"...\" interpolates; Length is a property; strings are immutable.",
          q: [
            { k: 'out', code: R`string s = "knight";
Console.WriteLine(s.Substring(1, 3).ToUpper());`, o: ['NIG', 'KNI', 'NIGHT', 'nig'], a: 0, e: 'Substring(start, length): "nig" → "NIG".' },
            { k: 'mc', q: 'In C#, does «==» on two strings compare text?', o: ['Yes', 'No, it compares references', 'Only if interned', 'Only in Unity'], a: 0, e: 'string overloads == for value equality.' },
            { k: 'fill', q: 'Fill the prefix that enables {name} interpolation.', code: R`Console.WriteLine(___"Hi {name}");`, a: ['$'], e: 'The $ prefix.' }
          ],
          p: { task: 'Print "1h 35m" for 95 minutes using / and % with interpolation.' } }
      ], exam: [
        { k: 'mc', q: 'Which is a reference type?', o: ['string', 'int', 'bool', 'double'], a: 0, e: 'string is a class.' },
        { k: 'out', code: R`int? x = null;
Console.WriteLine(x ?? 5);`, o: ['5', 'null', '0', 'Error'], a: 0, e: '?? supplies a fallback for null.' }
      ]},

      /* ============ ♘ KNIGHT ============ */
      { title: 'Control the board', lessons: [
        { t: 'Conditions and pattern matching',
          b: R`
~~~csharp
int rating = 1350;
if (rating >= 2000) Console.WriteLine("Expert");
else if (rating >= 1200) Console.WriteLine("Club player");
else Console.WriteLine("Beginner");

// switch expression with patterns (C# 8+)
string level = rating switch
{
    >= 2000 => "Expert",
    >= 1200 and < 2000 => "Club player",
    _ => "Beginner"
};

char piece = 'N';
int value = piece switch
{
    'P' => 1,
    'N' or 'B' => 3,
    'R' => 5,
    'Q' => 9,
    _ => 0
};
~~~

«&&», «||», «!» short-circuit. The ternary «cond ? a : b» picks a value. Null helpers: «?.» (safe access), «??» (fallback), «??=» (assign if null).`,
          m: ["Forgetting the discard «_» case, leaving the switch non-exhaustive.", "Using «=» instead of «==».", "Deep nesting instead of early returns."],
          s: "Use if/else, switch expressions with relational and logical patterns, ternaries, and null operators ?. ?? ??=.",
          q: [
            { k: 'out', code: R`int n = 7;
Console.WriteLine(n switch { < 5 => "low", < 10 => "mid", _ => "high" });`, o: ['mid', 'low', 'high', 'Error'], a: 0, e: 'Patterns are checked top to bottom: 7 is not < 5 but is < 10.' },
            { k: 'mc', q: 'What does «_» mean in a switch expression?', o: ['Any other value (discard)', 'Null only', 'Zero', 'An error'], a: 0, e: 'The discard pattern matches everything.' },
            { k: 'out', code: R`string? name = null;
Console.WriteLine(name?.Length ?? -1);`, o: ['-1', '0', 'null', 'Exception'], a: 0, e: '?. yields null, ?? gives -1.' }
          ],
          p: { task: 'Write a switch expression that maps "1-0", "0-1", "1/2-1/2" to "White wins", "Black wins", "Draw".' } },

        { t: 'Loops',
          b: R`
~~~csharp
for (int i = 1; i <= 3; i++) Console.WriteLine($"Move {i}");

int[] ratings = { 1500, 1720, 1610 };
int total = 0;
foreach (int r in ratings) total += r;
Console.WriteLine(total / ratings.Length);

int clock = 3;
while (clock > 0) Console.WriteLine(clock--);

do { Console.WriteLine("at least once"); } while (false);
~~~

«break» and «continue» work as in other C-family languages.

### LINQ: loops as queries
~~~csharp
using System.Linq;
var strong = ratings.Where(r => r > 1600).OrderBy(r => r).ToList();
double avg = ratings.Average();
int max = ratings.Max();
~~~`,
          m: ["Modifying a List while foreach-ing over it (InvalidOperationException).", "Off-by-one with «<=» and Length.", "Re-enumerating expensive LINQ queries repeatedly (call ToList once)."],
          s: "for, foreach, while and do-while loop; LINQ (Where, Select, OrderBy, Sum, Average) replaces many loops.",
          q: [
            { k: 'out', code: R`int sum = 0;
for (int i = 0; i < 5; i++) { if (i == 3) break; sum += i; }
Console.WriteLine(sum);`, o: ['3', '6', '10', '0'], a: 0, e: '0 + 1 + 2 = 3, then break at 3.' },
            { k: 'out', code: R`var v = new[] { 1, 2, 3, 4 }.Where(n => n % 2 == 0).Sum();
Console.WriteLine(v);`, o: ['6', '10', '4', '2'], a: 0, e: '2 + 4 = 6.' },
            { k: 'fill', q: 'Loop over every element.', code: R`___ (var move in moves) { }`, a: ['foreach'], e: 'foreach iterates collections.' }
          ],
          p: { task: 'Print all 64 squares using nested loops over "abcdefgh" and 1..8.' } },

        { t: 'Methods',
          b: R`
~~~csharp
static int PieceValue(char p) => p switch
{
    'P' => 1, 'N' or 'B' => 3, 'R' => 5, 'Q' => 9, _ => 0
};

static int Add(int a, int b = 10) => a + b;               // default parameter
static int Sum(params int[] nums) => nums.Sum();         // variable arguments

static void AddPoints(ref int score, int pts) => score += pts;   // by reference
static bool TryFindRating(string name, out int rating)          // output parameter
{
    rating = name == "Ada" ? 2810 : 0;
    return rating > 0;
}

Console.WriteLine(PieceValue('R'));
Console.WriteLine(Add(5) + " " + Add(5, b: 1));          // named argument
int s = 10; AddPoints(ref s, 5); Console.WriteLine(s);    // 15
if (TryFindRating("Ada", out var r)) Console.WriteLine(r);

// Local functions and lambdas
Func<int, int> twice = n => n * 2;
~~~`,
          m: ["Overusing ref/out — returning a tuple «(bool ok, int value)» is often clearer.", "Forgetting «static» when calling from static Main.", "Long methods doing many things."],
          s: "Methods support expression bodies, defaults, named arguments, params, ref/out, local functions and lambdas (Func/Action).",
          q: [
            { k: 'out', code: R`static void Inc(int x) { x++; }
int a = 1; Inc(a);
Console.WriteLine(a);`, o: ['1', '2', '0', 'Error'], a: 0, e: 'int is passed by value unless you use ref.' },
            { k: 'mc', q: 'Which delegate type represents a function returning a value?', o: ['Func<...>', 'Action<...>', 'Task', 'void'], a: 0, e: 'Action returns void; Func returns a value.' },
            { k: 'mc', q: 'What does «params int[] nums» allow?', o: ['Calling with any number of int arguments', 'Only arrays', 'Optional names', 'Generic types'], a: 0, e: 'params gathers arguments into an array.' }
          ],
          p: { task: 'Write «static (int hours, int minutes) Split(int total)» returning a tuple.' } }
      ], exam: [
        { k: 'mc', q: 'Which keyword passes a variable by reference so the method can change it?', o: ['ref', 'in', 'params', 'const'], a: 0, e: 'ref (or out for outputs).' },
        { k: 'out', code: R`Console.WriteLine(new[] { 3, 1, 2 }.OrderBy(x => x).First());`, o: ['1', '3', '2', '6'], a: 0, e: 'Sorted ascending, first is 1.' }
      ]},

      /* ============ ♗ BISHOP ============ */
      { title: 'Long diagonals', lessons: [
        { t: 'Collections and LINQ',
          b: R`
~~~csharp
var moves = new List<string> { "e4", "e5" };
moves.Add("Nf3");
Console.WriteLine($"{moves[^1]} {moves.Count}");      // Nf3 3  (^1 = last)

var elo = new Dictionary<string, int> { ["Ada"] = 2810, ["Boris"] = 2765 };
elo["Chen"] = 2742;
if (elo.TryGetValue("Dara", out var d)) Console.WriteLine(d);
else Console.WriteLine("no Dara");

var captured = new HashSet<string> { "pawn", "pawn", "rook" };   // Count = 2
var queue = new Queue<string>(); var stack = new Stack<string>();

// LINQ
var top = elo.Where(kv => kv.Value > 2750)
             .OrderByDescending(kv => kv.Value)
             .Select(kv => kv.Key)
             .ToList();
var byLetter = moves.GroupBy(m => m[0]).ToDictionary(g => g.Key, g => g.Count());
~~~

Arrays have fixed size; «List<T>» grows; «Dictionary<K,V>» gives O(1) average lookups; ranges «moves[1..3]» slice.`,
          m: ["Reading a missing dictionary key with [] (KeyNotFoundException) — use TryGetValue.", "Calling .Count() (LINQ, enumerates) instead of .Count (property) on lists.", "Deferred execution surprises: LINQ runs when enumerated."],
          s: "List, Dictionary, HashSet, Queue and Stack cover most needs; LINQ filters, sorts, groups and projects data.",
          q: [
            { k: 'out', code: R`var l = new List<int> { 5, 6, 7 };
Console.WriteLine(l[^1] + l[0]);`, o: ['12', '11', '13', 'Error'], a: 0, e: '^1 is the last element (7) + 5.' },
            { k: 'mc', q: 'What happens reading «dict["missing"]»?', o: ['KeyNotFoundException', 'Returns null', 'Returns 0', 'Adds the key'], a: 0, e: 'Use TryGetValue or GetValueOrDefault.' },
            { k: 'mc', q: 'When does a LINQ query like «list.Where(...)» actually run?', o: ['When it is enumerated (deferred execution)', 'Immediately', 'At compile time', 'Never'], a: 0, e: 'ToList(), foreach, Count() etc. trigger it.' }
          ],
          p: { task: 'Group a list of games by opening and print the count per opening, highest first.' } },

        { t: 'Exceptions',
          b: R`
~~~csharp
static int ParseRating(string text)
{
    try
    {
        return int.Parse(text);
    }
    catch (FormatException ex)
    {
        Console.WriteLine($"Not a number: {text} ({ex.Message})");
        return 0;
    }
    finally
    {
        Console.WriteLine("parse attempted");
    }
}

static void Move(string square)
{
    ArgumentException.ThrowIfNullOrEmpty(square);
    if (square.Length != 2) throw new ArgumentException($"Illegal square: {square}", nameof(square));
}

public class IllegalMoveException(string move) : Exception($"Illegal move: {move}");
~~~

Exception filters: «catch (HttpRequestException e) when (e.StatusCode == HttpStatusCode.NotFound)».

Rethrow with «throw;» (keeps the stack trace), not «throw ex;».

### using
«using var file = File.OpenRead(path);» disposes the resource automatically at the end of the scope (like Python's with).`,
          m: ["«throw ex;» which resets the stack trace.", "Catching Exception everywhere.", "Using exceptions for normal control flow."],
          s: "try/catch/finally, specific exception types, filters with when, «throw;» to rethrow, and «using» for disposal.",
          q: [
            { k: 'mc', q: 'How should you rethrow inside a catch?', o: ['«throw;»', '«throw ex;»', '«return ex;»', '«rethrow ex;»'], a: 0, e: '«throw;» preserves the original stack trace.' },
            { k: 'mc', q: 'What does «using var f = ...;» do?', o: ['Disposes f at the end of the scope', 'Imports a namespace', 'Makes f readonly', 'Runs f async'], a: 0, e: 'IDisposable cleanup.' },
            { k: 'mc', q: 'int.Parse("abc") throws…', o: ['FormatException', 'ArgumentNullException', 'OverflowException', 'Nothing'], a: 0, e: 'Invalid format.' }
          ],
          p: { task: 'Write a method that validates a square string and throws ArgumentException for bad input.' } },

        { t: 'Files, JSON and async I/O',
          b: R`
~~~csharp
using System.Text.Json;

await File.WriteAllTextAsync("games.txt", "1. e4 e5\n2. Nf3 Nc6\n");
string[] lines = await File.ReadAllLinesAsync("games.txt");
Console.WriteLine($"{lines.Length} lines");

foreach (var line in File.ReadLines("games.txt"))   // streams lazily
    if (line.Contains("Nf3")) Console.WriteLine(line);

var ada = new Player("Ada", 2810);
string json = JsonSerializer.Serialize(ada);         // {"Name":"Ada","Rating":2810}
var back = JsonSerializer.Deserialize<Player>(json);
Console.WriteLine(back?.Rating);

record Player(string Name, int Rating);              // types go after top-level statements
~~~

«Path.Combine», «Directory.CreateDirectory» and «File.Exists» handle paths portably.

### async/await preview
«await» pauses a method until slow I/O finishes without blocking the thread. Async methods return «Task» or «Task<T>».`,
          m: ["Building paths with string concatenation instead of Path.Combine.", "Reading huge files with ReadAllText when ReadLines would stream.", "Blocking on async code with .Result (deadlock risk)."],
          s: "File.* methods read and write text, System.Text.Json serialises objects, Path handles paths, and async I/O keeps apps responsive.",
          q: [
            { k: 'mc', q: 'Which namespace has the built-in JSON serializer?', o: ['System.Text.Json', 'Newtonsoft.Only', 'System.IO.Json', 'Json.Net.Core'], a: 0, e: 'System.Text.Json (Newtonsoft.Json is a popular third-party library).' },
            { k: 'mc', q: 'An async method that returns an int has return type…', o: ['Task<int>', 'int', 'async int', 'Future<int>'], a: 0, e: 'Task<T>.' },
            { k: 'fill', q: 'Combine folder and file name portably.', code: R`var p = Path.___("data", "games.txt");`, a: ['Combine'], e: 'Path.Combine.' }
          ],
          p: { task: 'Serialize a list of Player records to players.json and read it back.' } }
      ], exam: [
        { k: 'mc', q: 'Which collection gives fast key lookups?', o: ['Dictionary<TKey, TValue>', 'List<T>', 'Queue<T>', 'array'], a: 0, e: 'Hash-based.' },
        { k: 'mc', q: 'Which interface does «using» work with?', o: ['IDisposable', 'IEnumerable', 'IComparable', 'IAsyncResult'], a: 0, e: 'using calls Dispose.' }
      ]},

      /* ============ ♖ ROOK ============ */
      { title: 'Open files', lessons: [
        { t: 'Classes, records and interfaces',
          b: R`
~~~csharp
public abstract class Piece(char color)          // primary constructor (C# 12)
{
    public char Color { get; } = color;          // read-only property
    public abstract int Value { get; }
    public override string ToString() => $"{Color} {GetType().Name}";
}

public sealed class Rook(char color) : Piece(color)
{
    public override int Value => 5;
}

public interface IEvaluator { int Score(string fen); }

public record Move(string From, string To);      // immutable data, value equality
var m1 = new Move("e2", "e4");
var m2 = m1 with { To = "e3" };                  // non-destructive copy
Console.WriteLine(m1 == new Move("e2", "e4"));   // True

public struct Square { public int File; public int Rank; }   // value type
~~~

**Properties** («{ get; set; }») wrap fields. Access modifiers: «public», «private», «protected», «internal».

### Generics
«class Stack<T>», «List<T>», and constraints like «where T : IComparable<T>».`,
          m: ["Public fields instead of properties.", "Mutable structs (surprising copies).", "Inheritance where an interface would do."],
          s: "Classes with properties, abstract members and interfaces; records for immutable data with value equality and with-expressions; structs for small values; generics with constraints.",
          q: [
            { k: 'mc', q: 'What does «record» give you automatically?', o: ['Value-based equality and a nice ToString', 'A database table', 'Thread safety', 'Async methods'], a: 0, e: 'Records compare by content.' },
            { k: 'mc', q: 'What does a «with» expression do on a record?', o: ['Creates a copy with some properties changed', 'Mutates the record', 'Deletes properties', 'Locks the record'], a: 0, e: 'Non-destructive mutation.' },
            { k: 'mc', q: 'What does «sealed» do?', o: ['Prevents inheriting from the class', 'Makes it static', 'Encrypts it', 'Makes it a struct'], a: 0, e: 'sealed classes cannot be subclassed.' }
          ],
          p: { task: 'Create an interface IPiece with Value and two records implementing it; sum the values of a list.' } },

        { t: 'Projects, NuGet and testing',
          b: R`
### Solutions and projects
~~~bash
dotnet new sln -n Chess
dotnet new classlib -o Chess.Core
dotnet new xunit -o Chess.Tests
dotnet sln add Chess.Core Chess.Tests
dotnet add Chess.Tests reference Chess.Core
dotnet add Chess.Core package Serilog    # NuGet package
dotnet test
~~~

### Namespaces
«namespace Chess.Core;» (file-scoped) groups types; «using Chess.Core;» imports them.

### xUnit tests
~~~csharp
public class EloTests
{
    [Fact]
    public void EqualRatingsGiveHalf() =>
        Assert.Equal(0.5, Elo.Expected(1500, 1500), precision: 6);

    [Theory]
    [InlineData('R', 5)]
    [InlineData('Q', 9)]
    public void PieceValues(char piece, int expected) =>
        Assert.Equal(expected, Pieces.Value(piece));
}
~~~
NUnit and MSTest are alternatives; **Moq** or **NSubstitute** create fakes.`,
          m: ["Putting everything in one project.", "Tests that depend on the real database or the clock.", "Not using «internal» to hide implementation details."],
          s: "Organise solutions into projects and namespaces, pull libraries from NuGet, and test with xUnit [Fact]/[Theory].",
          q: [
            { k: 'mc', q: 'Which xUnit attribute runs a test with multiple data rows?', o: ['[Theory] with [InlineData]', '[Fact]', '[Test]', '[Rows]'], a: 0, e: 'Theories are parameterised tests.' },
            { k: 'mc', q: 'Where do .NET packages come from?', o: ['NuGet', 'npm', 'PyPI', 'Maven Central'], a: 0, e: 'nuget.org.' },
            { k: 'fill', q: 'Run all tests.', code: R`dotnet ___`, a: ['test'], e: 'dotnet test.' }
          ],
          p: { task: 'Create a solution with a class library and an xUnit project and write one Fact.' } },

        { t: 'Algorithms with LINQ and generics',
          b: R`
~~~csharp
int[] sorted = { 800, 1200, 1500, 1800, 2100 };
int idx = Array.BinarySearch(sorted, 1800);          // 3  (O(log n))

var players = new List<(string Name, int Rating)> { ("Ada", 2810), ("Bo", 2765), ("Cy", 2810) };
var ranking = players.OrderByDescending(p => p.Rating).ThenBy(p => p.Name).ToList();

static int KnightDistance((int f, int r) from, (int f, int r) to)
{
    var jumps = new (int, int)[] { (1,2),(2,1),(-1,2),(-2,1),(1,-2),(2,-1),(-1,-2),(-2,-1) };
    var seen = new HashSet<(int, int)> { from };
    var q = new Queue<((int f, int r) sq, int d)>();
    q.Enqueue((from, 0));
    while (q.Count > 0)
    {
        var (sq, d) = q.Dequeue();
        if (sq == to) return d;
        foreach (var (df, dr) in jumps)
        {
            var n = (sq.f + df, sq.r + dr);
            if (n.Item1 is < 0 or > 7 || n.Item2 is < 0 or > 7 || !seen.Add(n)) continue;
            q.Enqueue((n, d + 1));
        }
    }
    return -1;
}
~~~

Tuples have value equality, so they work as HashSet keys. «PriorityQueue<TElement, TPriority>» supports Dijkstra and A*.`,
          m: ["BinarySearch on unsorted arrays.", "O(n²) nested LINQ queries over big lists — build a Dictionary first.", "Sorting with OrderBy repeatedly instead of ThenBy."],
          s: "Use BinarySearch, OrderBy/ThenBy, HashSet and Queue for BFS, and PriorityQueue for weighted searches.",
          q: [
            { k: 'mc', q: 'Which method adds a secondary sort key?', o: ['ThenBy', 'OrderBy again', 'GroupBy', 'Select'], a: 0, e: 'ThenBy keeps the primary order.' },
            { k: 'mc', q: 'HashSet.Add returns false when…', o: ['The item is already present', 'The set is full', 'The item is null', 'Never'], a: 0, e: 'Handy for "seen" checks.' },
            { k: 'mc', q: 'Which collection supports Dijkstra\'s algorithm efficiently?', o: ['PriorityQueue', 'Stack', 'List', 'string'], a: 0, e: 'Always pop the smallest distance.' }
          ],
          p: { task: 'Use KnightDistance to compute a1→h8 (0,0)→(7,7). Expected: 6.' } }
      ], exam: [
        { k: 'mc', q: 'Do C# tuples like (1, 2) compare by value?', o: ['Yes', 'No', 'Only in Unity', 'Only if records'], a: 0, e: 'ValueTuple implements value equality.' },
        { k: 'mc', q: 'Which modifier limits visibility to the same assembly?', o: ['internal', 'private', 'protected', 'public'], a: 0, e: 'internal = same project/assembly.' }
      ]},

      /* ============ ♕ QUEEN ============ */
      { title: 'Command the centre', lessons: [
        { t: 'Performance in .NET',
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
          m: ["Benchmarking Debug builds.", "Premature micro-optimisation.", "Boxing value types into object in hot paths."],
          s: "Benchmark with BenchmarkDotNet, cut allocations with Span, StringBuilder and pooling, and keep LINQ out of the hottest loops.",
          q: [
            { k: 'mc', q: 'What is Span<T> for?', o: ['Viewing memory slices without copying', 'Running threads', 'Serialising JSON', 'Database access'], a: 0, e: 'Span is a stack-only view type.' },
            { k: 'mc', q: 'Which library is the standard for .NET micro-benchmarks?', o: ['BenchmarkDotNet', 'xUnit', 'NuGet', 'Moq'], a: 0, e: 'It handles warm-up and statistics.' },
            { k: 'mc', q: 'What is boxing?', o: ['Wrapping a value type in an object on the heap', 'Compressing data', 'Encrypting', 'Sorting'], a: 0, e: 'Boxing allocates.' }
          ],
          p: { task: 'Parse the side-to-move field of a FEN string using ReadOnlySpan<char> only.' } },

        { t: 'Async and parallel programming',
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
          m: ["Blocking on async code with .Result (deadlocks in UI apps).", "async void methods.", "Creating a new HttpClient per request (socket exhaustion)."],
          s: "Use async/await with Task.WhenAll and CancellationToken for I/O, Parallel.For for CPU work, and thread-safe primitives for shared state.",
          q: [
            { k: 'mc', q: 'Which runs several tasks and waits for all?', o: ['Task.WhenAll', 'Task.Delay', 'Task.Run only', 'Thread.Sleep'], a: 0, e: 'WhenAll awaits multiple tasks.' },
            { k: 'mc', q: 'Why avoid «async void»?', o: ['Callers cannot await it and exceptions crash the process', 'It is slower', 'It cannot use await', 'It is deprecated syntax'], a: 0, e: 'Return Task instead.' },
            { k: 'mc', q: 'Thread-safe way to increment a shared int?', o: ['Interlocked.Increment', 'count++', 'count += 1', 'volatile alone'], a: 0, e: 'Interlocked uses atomic CPU instructions.' }
          ],
          p: { task: 'Write an async method that downloads three URLs in parallel with a 5-second timeout.' } },

        { t: 'Design patterns and architecture',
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
          m: ["Injecting a Scoped service into a Singleton (captive dependency).", "Business logic in controllers.", "Leaking EF Core entities directly to API clients."],
          s: "ASP.NET Core has DI built in; choose lifetimes carefully; use repositories, CQRS and the options pattern; dependencies point toward the domain.",
          q: [
            { k: 'mc', q: 'Which DI lifetime creates one instance per HTTP request?', o: ['Scoped', 'Singleton', 'Transient', 'Static'], a: 0, e: 'Scoped services live for one request.' },
            { k: 'mc', q: 'In clean architecture, the domain layer should depend on…', o: ['Nothing outside itself', 'The database', 'The web framework', 'The UI'], a: 0, e: 'Dependencies point inward.' },
            { k: 'mc', q: 'CQRS separates…', o: ['Commands (writes) from queries (reads)', 'CSS from HTML', 'Threads from tasks', 'Tests from code'], a: 0, e: 'Command Query Responsibility Segregation.' }
          ],
          p: { task: 'Sketch the projects and interfaces for a chess-club API using clean architecture.' } }
      ], exam: [
        { k: 'mc', q: 'Why reuse a single HttpClient?', o: ['Creating many exhausts sockets', 'It is required by C#', 'It caches JSON', 'It is thread-unsafe to reuse'], a: 0, e: 'Use one instance or IHttpClientFactory.' },
        { k: 'mc', q: 'ReadOnlySpan<char> slicing allocates a new string?', o: ['No', 'Yes', 'Only on Linux', 'Only for long strings'], a: 0, e: 'It is a view.' }
      ]},

      /* ============ ♔ KING ============ */
      { title: 'Rule the board', lessons: [
        { t: 'Best practices and tooling',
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
          m: ["Ignoring nullable warnings.", "Hungarian notation or inconsistent naming.", "Secrets in appsettings.json committed to git."],
          s: "Nullable enabled, analyzers, dotnet format, consistent naming, structured logging and safe secret handling.",
          q: [
            { k: 'mc', q: 'C# methods and properties are named in…', o: ['PascalCase', 'snake_case', 'camelCase', 'kebab-case'], a: 0, e: '.NET convention.' },
            { k: 'mc', q: 'Which command formats code according to .editorconfig?', o: ['dotnet format', 'dotnet run', 'dotnet clean', 'dotnet new'], a: 0, e: 'dotnet format.' },
            { k: 'mc', q: 'Interfaces conventionally start with…', o: ['I', 'Int', '_', 'Abstract'], a: 0, e: 'IEvaluator, IDisposable…' }
          ],
          p: { task: 'Add an .editorconfig rule set and enable warnings-as-errors in a project file.' } },

        { t: 'Code review and shipping',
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
          m: ["N+1 queries hidden in loops.", "Publishing Debug builds.", "No health checks or logging in production."],
          s: "Review async, nullability, DI and queries; publish Release builds (self-contained or AOT) and containerise for deployment.",
          q: [
            { k: 'mc', q: 'What is an N+1 query problem?', o: ['One query for a list, then one more query per item', 'A syntax error', 'Too many indexes', 'A memory leak'], a: 0, e: 'Fix with eager loading or joins.' },
            { k: 'mc', q: 'Which option produces a native executable with fast startup?', o: ['PublishAot', 'Debug', 'TieredPGO off', 'Trimmed=false'], a: 0, e: 'Native AOT.' },
            { k: 'mc', q: 'Unity games are scripted mainly in…', o: ['C#', 'Python', 'Lua', 'Java'], a: 0, e: 'Unity uses C#.' }
          ],
          p: { task: 'Write a short checklist for reviewing an ASP.NET Core pull request.' } },

        { t: 'Interview preparation',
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
          m: ["Mixing up IEnumerable (in-memory) and IQueryable (translated to SQL).", "Claiming async creates new threads (it usually does not).", "Not explaining Big-O."],
          s: "Know types, GC, LINQ execution, async state machines, delegates and SOLID — and solve problems with Dictionary-based O(n) solutions.",
          q: [
            { k: 'mc', q: 'Does «await» always create a new thread?', o: ['No — it frees the current thread while waiting', 'Yes, always', 'Only in Unity', 'Only for CPU work'], a: 0, e: 'I/O-bound awaits use no thread while waiting.' },
            { k: 'mc', q: 'IQueryable differs from IEnumerable because it…', o: ['Can be translated to another language like SQL', 'Is always faster', 'Cannot be enumerated', 'Is synchronous only'], a: 0, e: 'Providers build expression trees.' },
            { k: 'mc', q: 'The "D" in SOLID stands for…', o: ['Dependency inversion', 'Data hiding', 'Delegation', 'Deferred execution'], a: 0, e: 'Depend on abstractions, not concretions.' }
          ],
          p: { task: 'Explain the difference between class, struct and record out loud with a chess example of each.' } }
      ], exam: [
        { k: 'mc', q: 'Which .NET versions are best for production?', o: ['LTS releases', 'Previews', 'Any nightly', 'The oldest'], a: 0, e: 'Long-term support releases get 3 years of updates.' },
        { k: 'mc', q: 'What does the compiler turn an async method into?', o: ['A state machine', 'A thread', 'A lambda only', 'A struct with no methods'], a: 0, e: 'The await points become states.' }
      ]}
    ]
  });
})();
