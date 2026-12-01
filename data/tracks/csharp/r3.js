/* C# — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('csharp', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Classes, records and interfaces',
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
        m: ['Public fields instead of properties.', 'Mutable structs (surprising copies).', 'Inheritance where an interface would do.'],
        s: 'Classes with properties, abstract members and interfaces; records for immutable data with value equality and with-expressions; structs for small values; generics with constraints.',
        q: [
          { k: 'mc', q: 'What does «record» give you automatically?', o: ['Value-based equality and a nice ToString', 'A database table', 'Thread safety', 'Async methods'], a: 0, e: 'Records compare by content.' },
          { k: 'mc', q: 'What does a «with» expression do on a record?', o: ['Creates a copy with some properties changed', 'Mutates the record', 'Deletes properties', 'Locks the record'], a: 0, e: 'Non-destructive mutation.' },
          { k: 'mc', q: 'What does «sealed» do?', o: ['Prevents inheriting from the class', 'Makes it static', 'Encrypts it', 'Makes it a struct'], a: 0, e: 'sealed classes cannot be subclassed.' }
        ],
        p: { task: 'Create an interface IPiece with Value and two records implementing it; sum the values of a list.' }
      },
      {
        t: 'Projects, NuGet and testing',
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
        m: ['Putting everything in one project.', 'Tests that depend on the real database or the clock.', 'Not using «internal» to hide implementation details.'],
        s: 'Organise solutions into projects and namespaces, pull libraries from NuGet, and test with xUnit [Fact]/[Theory].',
        q: [
          { k: 'mc', q: 'Which xUnit attribute runs a test with multiple data rows?', o: ['[Theory] with [InlineData]', '[Fact]', '[Test]', '[Rows]'], a: 0, e: 'Theories are parameterised tests.' },
          { k: 'mc', q: 'Where do .NET packages come from?', o: ['NuGet', 'npm', 'PyPI', 'Maven Central'], a: 0, e: 'nuget.org.' },
          { k: 'fill', q: 'Run all tests.', code: 'dotnet ___', a: ['test'], e: 'dotnet test.' }
        ],
        p: { task: 'Create a solution with a class library and an xUnit project and write one Fact.' }
      },
      {
        t: 'Algorithms with LINQ and generics',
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
        m: ['BinarySearch on unsorted arrays.', 'O(n²) nested LINQ queries over big lists — build a Dictionary first.', 'Sorting with OrderBy repeatedly instead of ThenBy.'],
        s: 'Use BinarySearch, OrderBy/ThenBy, HashSet and Queue for BFS, and PriorityQueue for weighted searches.',
        q: [
          { k: 'mc', q: 'Which method adds a secondary sort key?', o: ['ThenBy', 'OrderBy again', 'GroupBy', 'Select'], a: 0, e: 'ThenBy keeps the primary order.' },
          { k: 'mc', q: 'HashSet.Add returns false when…', o: ['The item is already present', 'The set is full', 'The item is null', 'Never'], a: 0, e: 'Handy for "seen" checks.' },
          { k: 'mc', q: 'Which collection supports Dijkstra\'s algorithm efficiently?', o: ['PriorityQueue', 'Stack', 'List', 'string'], a: 0, e: 'Always pop the smallest distance.' }
        ],
        p: { task: 'Use KnightDistance to compute a1→h8 (0,0)→(7,7). Expected: 6.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Do C# tuples like (1, 2) compare by value?', o: ['Yes', 'No', 'Only in Unity', 'Only if records'], a: 0, e: 'ValueTuple implements value equality.' },
      { k: 'mc', q: 'Which modifier limits visibility to the same assembly?', o: ['internal', 'private', 'protected', 'public'], a: 0, e: 'internal = same project/assembly.' }
    ]
  });
})();
