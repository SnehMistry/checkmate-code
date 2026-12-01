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

Arrays have fixed size; «List<T>» grows; «Dictionary<K,V>» gives O(1) average lookups; ranges «moves[1..3]» slice.`,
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
          { k: 'mc', q: 'When does a LINQ query like «list.Where(...)» actually run?', o: ['When it is enumerated (deferred execution)', 'Immediately', 'At compile time', 'Never'], a: 0, e: 'ToList(), foreach, Count() etc. trigger it.' }
        ],
        p: { task: 'Group a list of games by opening and print the count per opening, highest first.' }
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
«using var file = File.OpenRead(path);» disposes the resource automatically at the end of the scope (like Python's with).`,
        m: ['«throw ex;» which resets the stack trace.', 'Catching Exception everywhere.', 'Using exceptions for normal control flow.'],
        s: 'try/catch/finally, specific exception types, filters with when, «throw;» to rethrow, and «using» for disposal.',
        q: [
          { k: 'mc', q: 'How should you rethrow inside a catch?', o: ['«throw;»', '«throw ex;»', '«return ex;»', '«rethrow ex;»'], a: 0, e: '«throw;» preserves the original stack trace.' },
          { k: 'mc', q: 'What does «using var f = ...;» do?', o: ['Disposes f at the end of the scope', 'Imports a namespace', 'Makes f readonly', 'Runs f async'], a: 0, e: 'IDisposable cleanup.' },
          { k: 'mc', q: 'int.Parse("abc") throws…', o: ['FormatException', 'ArgumentNullException', 'OverflowException', 'Nothing'], a: 0, e: 'Invalid format.' }
        ],
        p: { task: 'Write a method that validates a square string and throws ArgumentException for bad input.' }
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
«await» pauses a method until slow I/O finishes without blocking the thread. Async methods return «Task» or «Task<T>».`,
        m: ['Building paths with string concatenation instead of Path.Combine.', 'Reading huge files with ReadAllText when ReadLines would stream.', 'Blocking on async code with .Result (deadlock risk).'],
        s: 'File.* methods read and write text, System.Text.Json serialises objects, Path handles paths, and async I/O keeps apps responsive.',
        q: [
          { k: 'mc', q: 'Which namespace has the built-in JSON serializer?', o: ['System.Text.Json', 'Newtonsoft.Only', 'System.IO.Json', 'Json.Net.Core'], a: 0, e: 'System.Text.Json (Newtonsoft.Json is a popular third-party library).' },
          { k: 'mc', q: 'An async method that returns an int has return type…', o: ['Task<int>', 'int', 'async int', 'Future<int>'], a: 0, e: 'Task<T>.' },
          { k: 'fill', q: 'Combine folder and file name portably.', code: 'var p = Path.___("data", "games.txt");', a: ['Combine'], e: 'Path.Combine.' }
        ],
        p: { task: 'Serialize a list of Player records to players.json and read it back.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which collection gives fast key lookups?', o: ['Dictionary<TKey, TValue>', 'List<T>', 'Queue<T>', 'array'], a: 0, e: 'Hash-based.' },
      { k: 'mc', q: 'Which interface does «using» work with?', o: ['IDisposable', 'IEnumerable', 'IComparable', 'IAsyncResult'], a: 0, e: 'using calls Dispose.' }
    ]
  });
})();
