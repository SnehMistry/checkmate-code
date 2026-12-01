/* C# — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('csharp', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Collections and LINQ',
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

Arrays have fixed size; «List<T>» grows; «Dictionary<K,V>» gives O(1) average lookups; ranges «moves[1..3]» slice.

### Counting with a dictionary
~~~csharp
string[] results = { "1-0", "0-1", "1-0", "1/2-1/2", "1-0" };
var counts = new Dictionary<string, int>();
foreach (var r in results)
    counts[r] = counts.GetValueOrDefault(r) + 1;
Console.WriteLine(counts["1-0"]);          // 3

var seen = new HashSet<char> { 'K', 'Q' };
Console.WriteLine(seen.Add('Q'));          // False: already there
Console.WriteLine(seen.Contains('K'));     // True
~~~

Do not rely on the order in which a «Dictionary» or «HashSet» lists its items. When order matters, sort with LINQ or use a sorted collection.`,
        m: ['Reading a missing dictionary key with [] (KeyNotFoundException) — use TryGetValue.', 'Calling .Count() (LINQ, enumerates) instead of .Count (property) on lists.', 'Deferred execution surprises: LINQ runs when enumerated.'],
        s: 'List, Dictionary, HashSet, Queue and Stack cover most needs; LINQ filters, sorts, groups and projects data.',
        q: [
          {
            k: 'out',
            code: R`var l = new List<int> { 5, 6, 7 };
Console.WriteLine(l[^1] + l[0]);`,
            o: ['12', '11', '13', 'Error'],
            a: 0,
            e: '^1 is the last element (7) + 5.'
          },
          { k: 'mc', q: 'What happens reading «dict["missing"]»?', o: ['KeyNotFoundException', 'Returns null', 'Returns 0', 'Adds the key'], a: 0, e: 'Use TryGetValue or GetValueOrDefault.' },
          { k: 'mc', q: 'When does a LINQ query like «list.Where(...)» actually run?', o: ['When it is enumerated (deferred execution)', 'Immediately', 'At compile time', 'Never'], a: 0, e: 'ToList(), foreach, Count() etc. trigger it.' },
          {
            k: 'out',
            code: R`var pieces = new HashSet<string> { "pawn", "pawn", "rook" };
pieces.Add("rook");
Console.WriteLine(pieces.Count);`,
            o: ['2', '3', '4', '1'],
            a: 0,
            e: 'A HashSet keeps only distinct items: pawn and rook.'
          },
          { k: 'fill', q: 'Look up a key safely without an exception.', code: R`if (elo.___("Dara", out int rating)) Console.WriteLine(rating);`, a: ['TryGetValue'], e: 'TryGetValue returns false when the key is missing.' },
          {
            k: 'bug',
            code: R`var moves = new List<string> { "e4", "??", "Nf3" };
foreach (var m in moves)
    if (m == "??") moves.Remove(m);
Console.WriteLine(moves.Count);`,
            a: 2,
            e: 'Changing a list while foreach walks over it throws InvalidOperationException. Loop over a copy (or use RemoveAll).',
            fix: 'foreach (var m in moves.ToList())'
          }
        ],
        p: { task: 'Group a list of games by opening and print the count per opening, highest first.' }
      },
      {
        t: 'Queues, stacks and sorted collections',
        b: R`
Some problems need items in a particular order of arrival.

### Queue<T>: first in, first out
Like players waiting for a board at a club: whoever arrived first plays first.

~~~csharp
var waiting = new Queue<string>();
waiting.Enqueue("Ada");
waiting.Enqueue("Bo");
waiting.Enqueue("Cy");
Console.WriteLine(waiting.Dequeue());   // Ada
Console.WriteLine(waiting.Peek());      // Bo (look without removing)
Console.WriteLine(waiting.Count);       // 2
~~~

### Stack<T>: last in, first out
Perfect for an "undo" list: the last move made is the first one taken back.

~~~csharp
var undo = new Stack<string>();
undo.Push("e4");
undo.Push("e5");
undo.Push("Nf3");
Console.WriteLine(undo.Pop());          // Nf3
Console.WriteLine(undo.Peek());         // e5
~~~

«Dequeue», «Pop» and «Peek» throw «InvalidOperationException» on an empty collection. «TryDequeue» and «TryPop» return «false» instead.

### Sorted collections
«SortedDictionary<K,V>» and «SortedSet<T>» always keep their items in key order:

~~~csharp
var board = new SortedDictionary<int, string> { [3] = "Chen", [1] = "Ada", [2] = "Bo" };
foreach (var (number, player) in board)
    Console.WriteLine($"Board {number}: {player}");
// Board 1: Ada
// Board 2: Bo
// Board 3: Chen

var ratings = new SortedSet<int> { 1800, 1500, 2100, 1500 };
Console.WriteLine(string.Join(" ", ratings));    // 1500 1800 2100
Console.WriteLine(ratings.Max);                  // 2100
~~~

### PriorityQueue<TElement, TPriority>
Removes the item with the **smallest** priority first:

~~~csharp
var todo = new PriorityQueue<string, int>();
todo.Enqueue("tidy notes", 3);
todo.Enqueue("check for blunders", 1);
todo.Enqueue("reply to Ada", 2);
while (todo.TryDequeue(out var job, out int priority))
    Console.WriteLine($"{priority} {job}");
// 1 check for blunders
// 2 reply to Ada
// 3 tidy notes
~~~`,
        m: ['Calling Dequeue or Pop on an empty collection. Check Count or use TryDequeue/TryPop.', 'Expecting PriorityQueue to give the largest priority first; it gives the smallest.', 'Using a List and RemoveAt(0) as a queue, which shifts every item each time. Use Queue<T>.'],
        s: 'Queue<T> is first-in-first-out, Stack<T> is last-in-first-out, SortedDictionary and SortedSet keep keys in order, and PriorityQueue hands out the smallest priority first.',
        q: [
          {
            k: 'out',
            code: R`var s = new Stack<int>();
s.Push(1); s.Push(2); s.Push(3);
Console.Write(s.Pop());
Console.Write(s.Pop());
Console.Write(s.Count);`,
            o: ['321', '123', '322', '311'],
            a: 0,
            e: 'Pop returns 3, then 2; one item (1) is left, so Count is 1.'
          },
          {
            k: 'out',
            code: R`var set = new SortedSet<int> { 5, 1, 3, 1 };
Console.WriteLine(string.Join(" ", set));`,
            o: ['1 3 5', '5 1 3 1', '5 1 3', '1 1 3 5'],
            a: 0,
            e: 'A SortedSet drops the duplicate and keeps the rest in ascending order.'
          },
          { k: 'mc', q: 'Which collection fits "players wait for the next free board in arrival order"?', o: ['Queue<T>', 'Stack<T>', 'HashSet<T>', 'SortedSet<T>'], a: 0, e: 'A queue serves the first arrival first.' },
          { k: 'mc', q: 'Which item does PriorityQueue<string, int>.Dequeue return?', o: ['The one with the smallest priority', 'The one with the largest priority', 'The first one added', 'A random one'], a: 0, e: 'It is a min-priority queue.' },
          { k: 'fill', q: 'Take back the most recent move from the undo stack.', code: R`string last = undo.___();`, a: ['Pop'], e: 'Pop removes and returns the top item.' },
          {
            k: 'bug',
            code: R`var q = new Queue<int>();
q.Enqueue(5);
q.Dequeue();
Console.WriteLine(q.Dequeue());`,
            a: 4,
            e: 'The queue is empty after the first Dequeue, so the second one throws InvalidOperationException.',
            fix: 'Console.WriteLine(q.TryDequeue(out int x) ? x : 0);'
          }
        ],
        p: { task: 'Use a Stack<string> to record moves typed by the user, and let "undo" pop the last one. Print the remaining moves at the end.' }
      },
      {
        t: 'Exceptions',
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
«using var file = File.OpenRead(path);» disposes the resource automatically at the end of the scope (like Python's with).

### Catching the right thing
~~~csharp
int[] board = new int[64];
try
{
    board[64] = 1;                        // one past the end
}
catch (IndexOutOfRangeException)
{
    Console.WriteLine("Off the board!");
}
finally
{
    Console.WriteLine("Done");            // runs whether or not something failed
}
// Off the board!
// Done
~~~

Put specific «catch» blocks before general ones: the first matching block wins, and the compiler rejects a specific catch that comes after «catch (Exception)».`,
        m: ['«throw ex;» which resets the stack trace.', 'Catching Exception everywhere.', 'Using exceptions for normal control flow.'],
        s: 'try/catch/finally, specific exception types, filters with when, «throw;» to rethrow, and «using» for disposal.',
        q: [
          { k: 'mc', q: 'How should you rethrow inside a catch?', o: ['«throw;»', '«throw ex;»', '«return ex;»', '«rethrow ex;»'], a: 0, e: '«throw;» preserves the original stack trace.' },
          { k: 'mc', q: 'What does «using var f = ...;» do?', o: ['Disposes f at the end of the scope', 'Imports a namespace', 'Makes f readonly', 'Runs f async'], a: 0, e: 'IDisposable cleanup.' },
          { k: 'mc', q: 'int.Parse("abc") throws…', o: ['FormatException', 'ArgumentNullException', 'OverflowException', 'Nothing'], a: 0, e: 'Invalid format.' },
          {
            k: 'out',
            code: R`try
{
    Console.Write("A");
    throw new InvalidOperationException();
}
catch (InvalidOperationException) { Console.Write("C"); }
finally { Console.Write("D"); }`,
            o: ['ACD', 'AD', 'ACDB', 'CD'],
            a: 0,
            e: 'A prints, the throw jumps to the matching catch (C), and finally always runs (D).'
          },
          { k: 'fill', q: 'Only catch the exception when a condition holds (an exception filter).', code: R`catch (FormatException ex) ___ (text.Length > 0) { }`, a: ['when'], e: 'catch … when (condition) is an exception filter.' },
          {
            k: 'bug',
            code: R`static int Parse(string s)
{
    try { return int.Parse(s); }
    catch (FormatException) { Console.WriteLine("bad"); }
}`,
            a: 4,
            e: 'If the catch runs, the method ends without returning an int (error CS0161).',
            fix: '    catch (FormatException) { return 0; }'
          }
        ],
        p: { task: 'Write a method that validates a square string and throws ArgumentException for bad input.' }
      },
      {
        t: 'Null safety and nullable reference types',
        b: R`
«null» means "no object here". Using a member of null («name.Length» when name is null) throws a **NullReferenceException**, one of the most common crashes in any C# program.

### Nullable reference types
New projects switch on **nullable reference types** («<Nullable>enable</Nullable>»). Then:
- «string» means "never null".
- «string?» means "might be null".

The compiler tracks this and **warns** when you might use a null:

~~~csharp
string name = "Ada";          // never null
string? nickname = null;      // may be null

// Console.WriteLine(nickname.Length);  // warning CS8602: possible null dereference
if (nickname is not null)
    Console.WriteLine(nickname.Length);  // safe: the compiler knows it is not null here

Console.WriteLine(nickname?.Length ?? 0);   // 0
nickname ??= "The Bishop";
Console.WriteLine(nickname.Length);          // 10
~~~

### Tools for null
- «x?.Member» gives null instead of crashing.
- «x ?? fallback» uses the fallback when x is null; «x ??= value» assigns only when null.
- «x is null» / «x is not null» test safely.
- «x!» (the **null-forgiving** operator) tells the compiler "trust me". It does not check anything at run time, so use it rarely.
- «ArgumentNullException.ThrowIfNull(x)» rejects null arguments at the start of a method.

### Nullable value types
Value types such as «int» cannot be null unless you add «?»:

~~~csharp
int? bestScore = null;
Console.WriteLine(bestScore.HasValue);             // False
Console.WriteLine(bestScore.GetValueOrDefault());  // 0
bestScore = 7;
Console.WriteLine(bestScore.Value + 1);            // 8
// Reading .Value while it is null throws InvalidOperationException.

static int Length(string? text)
{
    ArgumentNullException.ThrowIfNull(text);
    return text.Length;
}
Console.WriteLine(Length("rook"));                 // 4
~~~`,
        m: ['Silencing every warning with «!» instead of handling the null case.', 'Turning nullable warnings off. They point at real crashes waiting to happen.', 'Reading «.Value» of an empty «int?»; use «??», HasValue or GetValueOrDefault.'],
        s: 'With nullable reference types, «string?» may be null and «string» may not, and the compiler warns about risky uses. Use ?., ??, ??=, «is not null» and ThrowIfNull; use «!» sparingly; «int?» adds null to value types.',
        q: [
          {
            k: 'out',
            code: R`int? best = null;
Console.WriteLine(best.HasValue);
best = 7;
Console.WriteLine(best.Value + 1);`,
            o: ['False\n8', 'True\n8', 'False\n7', 'null\n8'],
            a: 0,
            e: 'An empty int? has HasValue false; after assigning 7, Value is 7.'
          },
          {
            k: 'out',
            code: R`string? s = null;
s ??= "e4";
s ??= "d4";
Console.WriteLine(s);`,
            o: ['e4', 'd4', 'e4d4', 'null'],
            a: 0,
            e: 'The first ??= assigns because s is null; the second does nothing because s is no longer null.'
          },
          { k: 'mc', q: 'With nullable reference types enabled, what does «string?» mean?', o: ['The variable might hold null', 'The string is optional to type', 'The string is a question', 'The variable can hold any type'], a: 0, e: 'The ? marks a reference that may be null.' },
          { k: 'mc', q: 'What does the null-forgiving operator «name!» do at run time?', o: ['Nothing; it only silences the compiler warning', 'Throws if name is null', 'Replaces null with ""', 'Makes name read-only'], a: 0, e: 'It is a promise to the compiler, not a check.' },
          { k: 'fill', q: 'Test safely that the value is present.', code: R`if (player is ___ null) Console.WriteLine(player.Length);`, a: ['not'], e: '«is not null» is a safe null check.' },
          {
            k: 'bug',
            code: R`int? moves = null;
int total = moves;
Console.WriteLine(total);`,
            a: 2,
            e: 'An int? cannot be put into an int without saying what to do about null (error CS0266).',
            fix: 'int total = moves ?? 0;'
          }
        ],
        p: { task: 'Write «static string Describe(string? opening)» that returns "Unknown opening" for null or empty input and the opening name otherwise, without any compiler warnings.' }
      },
      {
        t: 'Files, JSON and async I/O',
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
«await» pauses a method until slow I/O finishes without blocking the thread. Async methods return «Task» or «Task<T>».

### Folders, appending and streams
~~~csharp
string folder = Path.Combine("data", "games");
Directory.CreateDirectory(folder);                 // does nothing if it already exists
string file = Path.Combine(folder, "game1.pgn");

File.WriteAllText(file, "1. e4 e5");
File.AppendAllText(file, " 2. Nf3");
Console.WriteLine(File.ReadAllText(file));         // 1. e4 e5 2. Nf3
Console.WriteLine(File.Exists(file));              // True

using (var writer = new StreamWriter(Path.Combine(folder, "log.txt")))
{
    writer.WriteLine("game started");              // the file is closed at the end of the block
}
~~~`,
        m: ['Building paths with string concatenation instead of Path.Combine.', 'Reading huge files with ReadAllText when ReadLines would stream.', 'Blocking on async code with .Result (deadlock risk).'],
        s: 'File.* methods read and write text, System.Text.Json serialises objects, Path handles paths, and async I/O keeps apps responsive.',
        q: [
          { k: 'mc', q: 'Which namespace has the built-in JSON serializer?', o: ['System.Text.Json', 'Newtonsoft.Only', 'System.IO.Json', 'Json.Net.Core'], a: 0, e: 'System.Text.Json (Newtonsoft.Json is a popular third-party library).' },
          { k: 'mc', q: 'An async method that returns an int has return type…', o: ['Task<int>', 'int', 'async int', 'Future<int>'], a: 0, e: 'Task<T>.' },
          { k: 'fill', q: 'Combine folder and file name portably.', code: 'var p = Path.___("data", "games.txt");', a: ['Combine'], e: 'Path.Combine.' },
          {
            k: 'out',
            code: R`File.WriteAllLines("moves.txt", new[] { "e4", "e5", "Nf3" });
string[] lines = File.ReadAllLines("moves.txt");
Console.WriteLine(lines.Length + lines[2]);`,
            o: ['3Nf3', '3 Nf3', '2Nf3', 'Nf33'],
            a: 0,
            e: 'Three lines are written and read back; 3 joined with "Nf3" gives "3Nf3".'
          },
          {
            k: 'out',
            code: R`using System.Text.Json;
Console.WriteLine(JsonSerializer.Serialize(new[] { 1, 2, 3 }));`,
            o: ['[1,2,3]', '[1, 2, 3]', '{1,2,3}', 'System.Int32[]'],
            a: 0,
            e: 'Arrays become JSON arrays, written compactly without spaces by default.'
          },
          {
            k: 'bug',
            code: R`using System.Text.Json;
var p = new Player("Ada", 2810);
string json = JsonSerializer.Serialize(p);
Player? back = JsonSerializer.Deserialize(json);
Console.WriteLine(back?.Name);
record Player(string Name, int Rating);`,
            a: 4,
            e: 'Deserialize needs to know the target type, given as a type argument.',
            fix: 'Player? back = JsonSerializer.Deserialize<Player>(json);'
          }
        ],
        p: { task: 'Serialize a list of Player records to players.json and read it back.' }
      },
      {
        t: 'Namespaces and the base class library',
        b: R`
.NET ships with a huge **base class library** (BCL): thousands of ready-made types grouped into **namespaces**. A namespace is like a folder name for types: «System.Text.StringBuilder» is the «StringBuilder» type in the «System.Text» namespace.

### using directives
A «using» directive at the top of a file lets you write short names:

~~~csharp
using System.Text;                                // StringBuilder lives here
using static System.Math;                         // use Max, Abs… without "Math."
using Json = System.Text.Json.JsonSerializer;     // an alias

var sb = new StringBuilder("Best: ");
sb.Append(Max(3, 9));
Console.WriteLine(sb);                            // Best: 9
Console.WriteLine(Json.Serialize(new[] { "e4", "e5" }));   // ["e4","e5"]
~~~

**Implicit usings** (on by default) already import the most common namespaces for console apps: «System», «System.Collections.Generic», «System.IO», «System.Linq», «System.Net.Http», «System.Threading» and «System.Threading.Tasks». A «global using» line in any file applies to the whole project.

### Your own namespaces
~~~csharp
// File: Ratings/Elo.cs
namespace ChessClub.Ratings;          // file-scoped namespace (C# 10)

public static class Elo
{
    public static int Clamp(int rating) => Math.Clamp(rating, 100, 3000);
}

// Elsewhere:  using ChessClub.Ratings;   then   Elo.Clamp(5000) gives 3000
~~~

### A quick tour of the BCL
- «System.Math»: Max, Min, Abs, Clamp, Round, Sqrt, Pow.
- «System.Text»: StringBuilder, Encoding.
- «System.Text.RegularExpressions»: Regex for patterns.
- «System.Text.Json»: JSON.
- «System.Diagnostics»: Stopwatch, Debug, Process.
- «Random.Shared», «Guid.NewGuid()», «Environment».

~~~csharp
using System.Diagnostics;
using System.Text.RegularExpressions;

Console.WriteLine(Regex.IsMatch("e4", "^[a-h][1-8]$"));   // True
var watch = Stopwatch.StartNew();
int roll = Random.Shared.Next(1, 7);                       // 1 to 6
Console.WriteLine($"took {watch.ElapsedMilliseconds} ms");
~~~

Before writing a helper yourself, search the BCL documentation: it is very likely already there.`,
        m: ['Forgetting a using directive and getting CS0246 "type or namespace could not be found".', 'Writing your own version of something the BCL already has (sorting, parsing, regex, JSON).', 'Putting using directives after code; they must come first in the file.'],
        s: 'Types live in namespaces; using directives (plain, static, alias and global) bring them into scope, and implicit usings cover common ones. File-scoped namespaces organise your own code, and the base class library covers maths, text, regex, JSON, diagnostics and more.',
        q: [
          {
            k: 'out',
            code: R`using static System.Math;
Console.WriteLine(Max(2, Clamp(12, 0, 7)));`,
            o: ['7', '12', '2', '0'],
            a: 0,
            e: 'Clamp(12, 0, 7) limits 12 to 7, and Max(2, 7) is 7.'
          },
          {
            k: 'out',
            code: R`using System.Text.RegularExpressions;
Console.WriteLine(Regex.IsMatch("e4", "^[a-h][1-8]$"));
Console.WriteLine(Regex.IsMatch("i9", "^[a-h][1-8]$"));`,
            o: ['True\nFalse', 'True\nTrue', 'False\nFalse', 'e4\ni9'],
            a: 0,
            e: 'The pattern needs a file a–h followed by a rank 1–8; "i9" fails both.'
          },
          { k: 'mc', q: 'What do implicit usings do?', o: ['Import common namespaces such as System and System.Linq automatically', 'Download NuGet packages', 'Make every class public', 'Remove unused code'], a: 0, e: 'The SDK adds global using directives for the project type.' },
          { k: 'mc', q: 'In which namespace is StringBuilder?', o: ['System.Text', 'System.IO', 'System.Linq', 'System.Strings'], a: 0, e: 'Its full name is System.Text.StringBuilder.' },
          { k: 'fill', q: 'Use Math members without writing "Math.".', code: R`using ___ System.Math;`, a: ['static'], e: '«using static» imports a type\'s static members.' },
          {
            k: 'bug',
            code: R`using System.Text.Json;
var sb = new StringBuilder();
sb.Append("e4");
Console.WriteLine(sb);`,
            a: 1,
            e: 'StringBuilder is in System.Text, which implicit usings do not import, so the compiler cannot find it (CS0246).',
            fix: 'using System.Text;'
          }
        ],
        p: { task: 'Create a file-scoped namespace «ChessClub.Tools» with a static class «Squares» and a method «IsValid(string)» that uses Regex. Call it from Program.cs with a using directive.' }
      },
      {
        t: 'Dates and times',
        b: R`
.NET has several types for time. Pick the one that matches what you mean:
- «DateOnly»: a calendar date such as a tournament day.
- «TimeOnly»: a time of day such as 19:30.
- «DateTime»: a date and a time together.
- «DateTimeOffset»: a date and time plus its offset from UTC. Good for moments recorded on servers.
- «TimeSpan»: a length of time, such as a clock of 90 minutes.

~~~csharp
var tournamentDay = new DateOnly(2024, 2, 28);
var nextDay = tournamentDay.AddDays(1);
Console.WriteLine(nextDay.Day);          // 29 (2024 is a leap year)
Console.WriteLine(nextDay.DayOfWeek);    // Thursday

TimeSpan clock = TimeSpan.FromMinutes(95);
Console.WriteLine(clock.Hours);          // 1
Console.WriteLine(clock.Minutes);        // 35
Console.WriteLine(clock);                // 01:35:00
~~~

### Arithmetic
Subtracting two DateTimes gives a TimeSpan:

~~~csharp
var start = new DateTime(2024, 3, 1, 10, 0, 0);
var end = start.AddHours(3).AddMinutes(20);
TimeSpan length = end - start;
Console.WriteLine(length.TotalMinutes);  // 200
Console.WriteLine(end.Hour);             // 13
~~~

### UTC and formatting
- Store and compare moments in **UTC** («DateTime.UtcNow» or «DateTimeOffset.UtcNow»). Convert to local time only to show it to a person.
- Printing a date with «ToString()» follows the computer's culture. For files and APIs use an exact format and the invariant culture:

~~~csharp
using System.Globalization;

var day = new DateOnly(2024, 7, 14);
Console.WriteLine(day.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture));   // 2024-07-14
var parsed = DateOnly.ParseExact("2024-02-29", "yyyy-MM-dd", CultureInfo.InvariantCulture);
Console.WriteLine(parsed.Month);   // 2
~~~

### Testing code that uses "now"
Code that calls «DateTime.Now» directly is hard to test. .NET 8 adds «TimeProvider»: pass one in, and tests can supply a fake clock.`,
        m: ['Using DateTime.Now for stored timestamps; servers in different time zones then disagree. Use UTC.', 'Formatting or parsing dates without a culture and getting different results on another computer.', 'Mixing up «TimeSpan.Minutes» (the minutes part, 0–59) and «TotalMinutes» (the whole length in minutes).'],
        s: 'Use DateOnly, TimeOnly, DateTime, DateTimeOffset and TimeSpan for the right job. Store moments in UTC, format and parse with an explicit format and InvariantCulture, and use TimeProvider to make time testable.',
        q: [
          {
            k: 'out',
            code: R`TimeSpan t = TimeSpan.FromMinutes(150);
Console.WriteLine($"{t.Hours}:{t.Minutes}");`,
            o: ['2:30', '150:0', '2:50', '1:50'],
            a: 0,
            e: '150 minutes is 2 hours and 30 minutes.'
          },
          {
            k: 'out',
            code: R`var d = new DateOnly(2023, 12, 31).AddDays(1);
Console.WriteLine(d.Year + " " + d.Month + " " + d.Day);`,
            o: ['2024 1 1', '2023 12 32', '2023 13 1', '2024 12 1'],
            a: 0,
            e: 'The day after 31 December 2023 is 1 January 2024.'
          },
          { k: 'mc', q: 'Why store timestamps in UTC?', o: ['UTC is the same everywhere, so times from different servers compare correctly', 'UTC is faster to print', 'Local time cannot store seconds', 'C# requires it'], a: 0, e: 'Local times depend on time zones and daylight saving changes.' },
          { k: 'mc', q: 'What does «TimeSpan.FromMinutes(95).TotalMinutes» give?', o: ['95', '35', '1', '5700'], a: 0, e: 'TotalMinutes is the whole length; Minutes would be just the 35 left over.' },
          { k: 'fill', q: 'Create a 90-minute time control.', code: R`TimeSpan clock = TimeSpan.___(90);`, a: ['FromMinutes'], e: 'TimeSpan.FromMinutes builds a span from minutes.' },
          {
            k: 'bug',
            code: R`var final = new DateTime(2024, 2, 30);
Console.WriteLine(final.Day);`,
            a: 1,
            e: 'February never has 30 days, so the constructor throws ArgumentOutOfRangeException.',
            fix: 'var final = new DateTime(2024, 2, 29);'
          }
        ],
        p: { task: 'A tournament starts on 2024-06-01 and has a round every 7 days for 5 rounds. Print the date of each round in yyyy-MM-dd format using InvariantCulture.' }
      },
      {
        t: 'Debugging basics',
        b: R`
A **debugger** lets you pause a running program and look inside it. Visual Studio, VS Code (with C# Dev Kit) and Rider all have one, with similar keys:
- **F9** sets a **breakpoint** on the current line: the program pauses there.
- **F5** starts debugging (or continues to the next breakpoint).
- **F10** steps **over** a line; **F11** steps **into** a method call; **Shift+F11** steps **out**.
- The **Locals** and **Watch** windows show variable values; the **Call Stack** shows which methods led here.
- **Conditional breakpoints** pause only when a condition holds, such as «i == 40».

### Print and assert while you investigate
~~~csharp
using System.Diagnostics;

int[] ratings = { 1500, 1720, 1610 };
int best = 0;
foreach (int r in ratings)
{
    Debug.WriteLine($"checking {r}, best so far {best}");   // appears in the debugger's Output window
    if (r > best) best = r;
}
Debug.Assert(best == 1720, "best should be the maximum");
Console.WriteLine(best);   // 1720
~~~

«Debug.WriteLine» and «Debug.Assert» only run in **Debug** builds; the compiler removes them from **Release** builds.

### A worked example
This method should average the numbers, but it gives 3 for «{ 2, 4, 6 }» instead of 4:

~~~csharp
static int Average(int[] xs)
{
    int total = 0;
    for (int i = 1; i < xs.Length; i++)   // a breakpoint here shows i starting at 1
        total += xs[i];
    return total / xs.Length;
}
Console.WriteLine(Average(new[] { 2, 4, 6 }));   // 3: the first item was skipped
~~~

Stepping through shows «total» becoming 4, then 10, never including the 2. The fix: start at «i = 0».

### A calm routine
1. Reproduce the bug reliably.
2. Form a guess ("the loop skips something").
3. Check it with a breakpoint or a print, not by staring.
4. Fix one thing, rerun, and add a test so it stays fixed.

Explaining the code line by line to someone (or to a rubber duck) also finds many bugs.`,
        m: ['Changing lots of code at random instead of checking one guess at a time.', 'Leaving temporary Console.WriteLine debugging lines in finished code. Use Debug.WriteLine or remove them.', 'Debugging a Release build and wondering why variables look "optimised away".'],
        s: 'Use breakpoints (F9), stepping (F10, F11, Shift+F11), Locals, Watch and the Call Stack to see what really happens. Debug.WriteLine and Debug.Assert help in Debug builds; reproduce, guess, check, fix and add a test.',
        q: [
          { k: 'mc', q: 'What is the difference between "step over" (F10) and "step into" (F11)?', o: ['Step into enters the method being called; step over runs it in one go', 'They are the same', 'Step over skips the line without running it', 'Step into restarts the program'], a: 0, e: 'Step over still runs the call, just without pausing inside it.' },
          { k: 'mc', q: 'What happens to Debug.Assert calls in a Release build?', o: ['They are removed by the compiler', 'They throw every time', 'They print to the console', 'They make the build fail'], a: 0, e: 'Debug methods are marked [Conditional("DEBUG")].' },
          {
            k: 'out',
            code: R`int[] xs = { 2, 4, 6 };
int total = 0;
for (int i = 1; i < xs.Length; i++) total += xs[i];
Console.WriteLine(total);`,
            o: ['10', '12', '6', '4'],
            a: 0,
            e: 'The loop starts at index 1, so only 4 and 6 are added.'
          },
          { k: 'fill', q: 'Check an assumption while debugging.', code: R`Debug.___(best > 0, "best must be positive");`, a: ['Assert'], e: 'Debug.Assert stops in the debugger when the condition is false.' },
          {
            k: 'bug',
            code: R`int[] scores = { 5, 9, 7 };
int max = scores[0];
for (int i = 1; i < scores.Length; i++)
    if (scores[i] < max) max = scores[i];
Console.WriteLine(max);`,
            a: 4,
            e: 'The comparison is the wrong way round, so the loop finds the minimum (5) instead of the maximum.',
            fix: '    if (scores[i] > max) max = scores[i];'
          },
          { k: 'mc', q: 'Which window shows the chain of method calls that led to the current line?', o: ['Call Stack', 'Locals', 'Output', 'Solution Explorer'], a: 0, e: 'The call stack lists each method that is waiting for the one below it.' }
        ],
        p: { task: 'Set a breakpoint inside a loop that sums a list of ratings, step through it with F10, and watch the total change. Then add a conditional breakpoint that only stops on the third item.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which collection gives fast key lookups?', o: ['Dictionary<TKey, TValue>', 'List<T>', 'Queue<T>', 'array'], a: 0, e: 'Hash-based.' },
      { k: 'mc', q: 'Which interface does «using» work with?', o: ['IDisposable', 'IEnumerable', 'IComparable', 'IAsyncResult'], a: 0, e: 'using calls Dispose.' },
      {
        k: 'out',
        code: R`var q = new Queue<string>();
q.Enqueue("a"); q.Enqueue("b"); q.Enqueue("c");
q.Dequeue();
Console.WriteLine(q.Peek() + q.Count);`,
        o: ['b2', 'a3', 'c2', 'b3'],
        a: 0,
        e: 'Dequeue removes "a"; Peek shows "b" and two items remain.'
      },
      {
        k: 'out',
        code: R`var counts = new Dictionary<char, int>();
foreach (char c in "abca")
    counts[c] = counts.GetValueOrDefault(c) + 1;
Console.WriteLine(counts['a'] + counts['c']);`,
        o: ['3', '2', '4', '1'],
        a: 0,
        e: '"a" appears twice and "c" once: 2 + 1 = 3.'
      },
      {
        k: 'out',
        code: R`static string Check(string s)
{
    try { return int.Parse(s) > 0 ? "pos" : "zero"; }
    catch (FormatException) { return "bad"; }
}
Console.WriteLine(Check("5") + Check("x"));`,
        o: ['posbad', 'pos', 'badbad', 'posx'],
        a: 0,
        e: '"5" parses to a positive number; "x" throws FormatException, caught as "bad".'
      },
      {
        k: 'out',
        code: R`string? player = null;
Console.WriteLine(player?.ToUpper() ?? "none");`,
        o: ['none', 'NONE', 'null', 'NullReferenceException'],
        a: 0,
        e: '?. gives null instead of calling ToUpper, and ?? substitutes "none".'
      },
      {
        k: 'out',
        code: R`var start = new DateTime(2024, 1, 1, 9, 0, 0);
var end = new DateTime(2024, 1, 1, 11, 30, 0);
Console.WriteLine((end - start).TotalMinutes);`,
        o: ['150', '230', '2', '30'],
        a: 0,
        e: '2 hours 30 minutes is 150 minutes.'
      },
      { k: 'mc', q: 'Which type best represents a tournament date without a time?', o: ['DateOnly', 'TimeSpan', 'TimeOnly', 'Stopwatch'], a: 0, e: 'DateOnly stores just a calendar date.' },
      { k: 'mc', q: 'Which debugger key sets a breakpoint in Visual Studio and VS Code?', o: ['F9', 'F1', 'F12', 'Ctrl+S'], a: 0, e: 'F9 toggles a breakpoint on the current line.' },
      { k: 'fill', q: 'Read all lines of a file into a string array.', code: R`string[] lines = File.___("games.txt");`, a: ['ReadAllLines'], e: 'File.ReadAllLines returns one string per line.' },
      { k: 'fill', q: 'Add an item to a stack.', code: R`var undo = new Stack<string>();
undo.___("e4");`, a: ['Push'], e: 'Push puts an item on top of the stack.' },
      {
        k: 'bug',
        code: R`try
{
    int[] board = new int[64];
    board[64] = 1;
}
catch (DivideByZeroException)
{
    Console.WriteLine("Off the board!");
}`,
        a: 6,
        e: 'An out-of-range index throws IndexOutOfRangeException, so this catch never matches and the program crashes.',
        fix: 'catch (IndexOutOfRangeException)'
      },
      {
        k: 'bug',
        code: R`string? name = "ada";
string upper = name.ToUpper();
int? best = null;
int b = best.Value;
Console.WriteLine(upper + b);`,
        a: 4,
        e: 'best is null, so reading .Value throws InvalidOperationException. Supply a fallback instead.',
        fix: 'int b = best ?? 0;'
      }
    ]
  });
})();
