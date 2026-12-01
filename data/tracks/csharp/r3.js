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
var m1 = new Move("e2", "e4");
var m2 = m1 with { To = "e3" };                  // non-destructive copy
Console.WriteLine(m1 == new Move("e2", "e4"));   // True
Console.WriteLine(new Rook('w'));                // w Rook

// Type declarations come after the top-level statements:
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

public struct Square { public int File; public int Rank; }   // value type
~~~

**Properties** («{ get; set; }») wrap fields. Access modifiers: «public», «private», «protected», «internal».

### Generics
«class Stack<T>», «List<T>», and constraints like «where T : IComparable<T>».

### Encapsulation with properties
A class guards its own data. Here the rating can be read by anyone but changed only by the class itself:

~~~csharp
var player = new Player("Ada", 2810);
player.Win();
Console.WriteLine(player);          // Ada (2820)
// player.Rating = 3000;            // error CS0272: the setter is private

class Player
{
    public string Name { get; }
    public int Rating { get; private set; }

    public Player(string name, int rating)
    {
        Name = name;
        Rating = rating;
    }

    public void Win() => Rating += 10;
    public override string ToString() => $"{Name} ({Rating})";
}
~~~`,
        m: ['Public fields instead of properties.', 'Mutable structs (surprising copies).', 'Inheritance where an interface would do.'],
        s: 'Classes with properties, abstract members and interfaces; records for immutable data with value equality and with-expressions; structs for small values; generics with constraints.',
        q: [
          { k: 'mc', q: 'What does «record» give you automatically?', o: ['Value-based equality and a nice ToString', 'A database table', 'Thread safety', 'Async methods'], a: 0, e: 'Records compare by content.' },
          { k: 'mc', q: 'What does a «with» expression do on a record?', o: ['Creates a copy with some properties changed', 'Mutates the record', 'Deletes properties', 'Locks the record'], a: 0, e: 'Non-destructive mutation.' },
          { k: 'mc', q: 'What does «sealed» do?', o: ['Prevents inheriting from the class', 'Makes it static', 'Encrypts it', 'Makes it a struct'], a: 0, e: 'sealed classes cannot be subclassed.' },
          {
            k: 'out',
            code: R`var a = new Move("e2", "e4");
var b = a with { To = "e3" };
Console.WriteLine(a == b);
Console.WriteLine(b.From + b.To);

record Move(string From, string To);`,
            o: ['False\ne2e3', 'True\ne2e3', 'False\ne2e4', 'True\ne2e4'],
            a: 0,
            e: 'b is a copy with To changed, so the two records differ; b keeps From = "e2".'
          },
          { k: 'fill', q: 'Make a property that can be read and written.', code: R`public int Rating { get; ___; }`, a: ['set'], e: 'get and set accessors make a read-write auto-property.' },
          {
            k: 'bug',
            code: R`var p = new Player("Ada");
p.Name = "Bo";
Console.WriteLine(p.Name);

class Player(string name)
{
    public string Name { get; } = name;
}`,
            a: 2,
            e: 'Name has only a getter, so it cannot be assigned from outside (error CS0200).',
            fix: 'p = new Player("Bo");'
          }
        ],
        p: { task: 'Create an interface IPiece with Value and two records implementing it; sum the values of a list.' }
      },
      {
        t: 'Inheritance and polymorphism',
        b: R`
**Inheritance** lets a class reuse and extend another: «class Rook : Piece» means a Rook *is a* Piece. **Polymorphism** means code written for «Piece» works with any kind of piece, and each one behaves in its own way.

~~~csharp
Piece[] army = { new Rook(), new Knight() };
foreach (Piece p in army)
    Console.WriteLine($"{p.Name}: {p.Value}");
// Rook: 5
// Knight: 3

abstract class Piece
{
    public abstract int Value { get; }               // every piece must say
    public virtual string Name => GetType().Name;    // may be replaced
}
class Rook : Piece   { public override int Value => 5; }
class Knight : Piece { public override int Value => 3; }
~~~

- «abstract»: no body here; derived classes must override it. An abstract class cannot be created with «new».
- «virtual»: has a body, and derived classes *may* «override» it.
- «sealed»: stops further inheritance or overriding.
- A class has **one** base class but can implement **many** interfaces.

### Constructors and base
~~~csharp
var q = new Queen();
Console.WriteLine(q.Describe());
// Piece built
// Queen built
// a piece, the strongest

class Piece
{
    public Piece() => Console.WriteLine("Piece built");
    public virtual string Describe() => "a piece";
}
class Queen : Piece
{
    public Queen() => Console.WriteLine("Queen built");
    public override string Describe() => base.Describe() + ", the strongest";
}
~~~

The base constructor always runs first. «base.Describe()» calls the parent's version.

### Checking types
~~~csharp
static string HowItMoves(object p) => p switch
{
    Rook => "straight lines",
    Knight => "L-shapes",
    _ => "unknown"
};
// if (p is Rook r) { … }   tests and casts in one step
~~~

Prefer interfaces and small class trees. Deep inheritance chains are hard to change; many designers "favour composition over inheritance".`,
        m: ['Forgetting «virtual» on the base method, so «override» does not compile.', 'Using «new» to hide a method when you meant to override it; calls through the base type then use the old version.', 'Building deep inheritance trees where an interface or composition would be simpler.'],
        s: 'A derived class extends one base class and can implement many interfaces. abstract members must be overridden, virtual ones may be, and base calls the parent. Calls through a base reference use the most derived override.',
        q: [
          {
            k: 'out',
            code: R`A x = new B();
Console.WriteLine(x.Name());

class A { public virtual string Name() => "A"; }
class B : A { public override string Name() => "B"; }`,
            o: ['B', 'A', 'AB', 'Error'],
            a: 0,
            e: 'With virtual/override, the object\'s real type (B) decides which method runs.'
          },
          {
            k: 'out',
            code: R`A x = new B();
Console.WriteLine(x.Name() + new B().Name());

class A { public string Name() => "A"; }
class B : A { public new string Name() => "B"; }`,
            o: ['AB', 'BB', 'AA', 'BA'],
            a: 0,
            e: '«new» hides the method instead of overriding it, so a call through an A reference uses A\'s version.'
          },
          { k: 'mc', q: 'How many base classes can a C# class have?', o: ['One (plus any number of interfaces)', 'Any number', 'None', 'Two'], a: 0, e: 'C# has single inheritance of classes.' },
          { k: 'mc', q: 'What is true of an abstract class?', o: ['You cannot create it with new; derived classes fill in the abstract members', 'It cannot have any methods with bodies', 'It cannot have constructors', 'It is the same as an interface'], a: 0, e: 'Abstract classes can have code, but are completed by subclasses.' },
          { k: 'fill', q: 'Call the parent class\'s version of the method.', code: R`public override string Describe() => ___.Describe() + "!";`, a: ['base'], e: 'base refers to the parent class implementation.' },
          {
            k: 'bug',
            code: R`class Piece { public int Value() => 0; }
class Rook : Piece { public override int Value() => 5; }`,
            a: 1,
            e: 'Only virtual, abstract or override members can be overridden (error CS0506).',
            fix: 'class Piece { public virtual int Value() => 0; }'
          }
        ],
        p: { task: 'Create an abstract class Piece with an abstract «bool CanMove(int df, int dr)» and implement it for Rook, Bishop and Knight. Test each with a few moves.' }
      },
      {
        t: 'Enums and structs',
        b: R`
### Enums: named choices
An **enum** gives names to a fixed set of values. Under the hood each name is a number, starting at 0.

~~~csharp
var piece = PieceKind.Rook;
Console.WriteLine(piece);                  // Rook
Console.WriteLine((int)piece);             // 3
Console.WriteLine((PieceKind)1);           // Knight
Console.WriteLine(Enum.Parse<PieceKind>("Queen") == PieceKind.Queen);   // True

enum PieceKind { Pawn, Knight, Bishop, Rook, Queen, King }
~~~

A «[Flags]» enum combines several choices, with each value a power of two:

~~~csharp
var rights = Castling.WhiteKingside | Castling.WhiteQueenside;
Console.WriteLine(rights);                                   // WhiteKingside, WhiteQueenside
Console.WriteLine(rights.HasFlag(Castling.BlackKingside));   // False

[Flags]
enum Castling { None = 0, WhiteKingside = 1, WhiteQueenside = 2, BlackKingside = 4, BlackQueenside = 8 }
~~~

### Structs: small values that are copied
A **struct** is a value type: assigning it copies all of its data. Use structs for small, simple values such as a square or a colour. Make them **immutable** to avoid surprises; a «readonly record struct» gives you that plus value equality and a readable ToString:

~~~csharp
var a = new Square(4, 3);
var b = a with { Rank = 7 };          // a new copy; a is unchanged
Console.WriteLine(a);                 // Square { File = 4, Rank = 3 }
Console.WriteLine(a == new Square(4, 3));   // True

readonly record struct Square(int File, int Rank);
~~~

A mutable struct can trick you, because you often change a *copy*:

~~~csharp
var p = new Point { X = 1 };
var q = p;          // copy
q.X = 5;
Console.WriteLine(p.X);   // 1

struct Point { public int X; }
~~~

Choose a **class** when the object has an identity, is large, or is shared and changed; choose a **struct** for small immutable values.`,
        m: ['Making large or mutable structs; copies become slow or confusing.', 'Assigning a plain int to an enum without a cast.', 'Forgetting that an enum variable can hold numbers that have no name, such as (PieceKind)42.'],
        s: 'Enums name a set of numeric values ([Flags] for combinations, Enum.Parse to read them). Structs are copied on assignment, so keep them small and immutable; readonly record struct adds value equality and with-expressions.',
        q: [
          {
            k: 'out',
            code: R`var p = new Point { X = 1 };
var q = p;
q.X = 5;
Console.WriteLine(p.X + q.X);

struct Point { public int X; }`,
            o: ['6', '10', '2', '5'],
            a: 0,
            e: 'q is a copy, so p.X stays 1 and q.X is 5.'
          },
          {
            k: 'out',
            code: R`Console.WriteLine((int)PieceKind.Rook + " " + (PieceKind)1);

enum PieceKind { Pawn, Knight, Bishop, Rook, Queen, King }`,
            o: ['3 Knight', '4 Pawn', 'Rook Knight', '3 1'],
            a: 0,
            e: 'Enum values start at 0, so Rook is 3 and value 1 is Knight.'
          },
          { k: 'mc', q: 'When is a struct a good choice?', o: ['For a small, immutable value such as a board square', 'For a large object shared and changed by many parts of a program', 'Whenever you need inheritance', 'For every class'], a: 0, e: 'Structs are copied, so they suit small values.' },
          { k: 'mc', q: 'Why are [Flags] enum values powers of two (1, 2, 4, 8)?', o: ['So each choice uses its own bit and they can be combined with |', 'Because enums must be even', 'To save memory', 'C# requires it for every enum'], a: 0, e: 'Separate bits let a value hold any combination.' },
          { k: 'fill', q: 'Mark the enum as a set of combinable options.', code: R`[___]
enum Castling { None = 0, WhiteKingside = 1, WhiteQueenside = 2 }`, a: ['Flags'], e: 'The [Flags] attribute also makes ToString list combinations.' },
          {
            k: 'bug',
            code: R`int n = 3;
PieceKind k = n;
Console.WriteLine(k);

enum PieceKind { Pawn, Knight, Bishop, Rook }`,
            a: 2,
            e: 'An int does not convert to an enum implicitly; you need an explicit cast.',
            fix: 'PieceKind k = (PieceKind)n;'
          }
        ],
        p: { task: 'Define «enum Colour { White, Black }» and «readonly record struct Square(int File, int Rank)» with a method that returns the colour of the square (a1 is Black).' }
      },
      {
        t: 'Generics in depth',
        b: R`
**Generics** let you write code once for many types, while keeping full type checking. «List<T>» is generic: «List<int>» only holds ints, and no casts are needed.

### Generic methods and constraints
~~~csharp
static T Largest<T>(IEnumerable<T> items) where T : IComparable<T>
{
    T best = items.First();
    foreach (T item in items)
        if (item.CompareTo(best) > 0) best = item;
    return best;
}

Console.WriteLine(Largest(new[] { 3, 9, 4 }));          // 9
Console.WriteLine(Largest(new[] { "pawn", "rook" }));   // rook
~~~

The **constraint** «where T : IComparable<T>» promises that every T has CompareTo. Other constraints:
- «where T : class» (reference type) or «where T : struct» (value type).
- «where T : new()» (has a parameterless constructor).
- «where T : notnull», «where T : SomeBaseClass», «where T : ISomeInterface».

### Generic classes
~~~csharp
var history = new History<string>();
history.Add("e4");
history.Add("e5");
Console.WriteLine(history.Last);    // e5
Console.WriteLine(history.Count);   // 2

class History<T>
{
    private readonly List<T> _items = new();
    public void Add(T item) => _items.Add(item);
    public T Last => _items[^1];
    public int Count => _items.Count;
}
~~~

«default(T)» gives the default for any type: 0 for numbers, false for bool, null for references.

### Generic maths (.NET 7+)
Interfaces such as «INumber<T>» let one method work for int, long, double and decimal:

~~~csharp
using System.Numerics;

static T Sum<T>(IEnumerable<T> xs) where T : INumber<T>
{
    T total = T.Zero;
    foreach (T x in xs) total += x;
    return total;
}
Console.WriteLine(Sum(new[] { 1, 2, 3 }));   // 6
~~~

### Variance
«IEnumerable<string>» can be used where «IEnumerable<object>» is expected (it is **covariant**, marked «out T»). But «List<string>» is not a «List<object>»: otherwise someone could add a number to a list of strings.`,
        m: ['Using «object» and casts instead of generics, losing type safety and boxing value types.', 'Calling methods on T without a constraint that guarantees them.', 'Expecting List<Derived> to convert to List<Base>; use IEnumerable<Base> or IReadOnlyList<Base>.'],
        s: 'Generic methods and classes work for many types with full type checks. Constraints (where T : …) unlock members, default(T) gives a type\'s default, INumber<T> enables generic maths, and interfaces such as IEnumerable<out T> are covariant.',
        q: [
          {
            k: 'out',
            code: R`static T Pick<T>(bool first, T a, T b) => first ? a : b;
Console.WriteLine(Pick(false, "e4", "d4") + Pick(true, 1, 2));`,
            o: ['d41', 'e42', 'd42', 'e41'],
            a: 0,
            e: 'The first call returns "d4" and the second 1; string + int joins to "d41".'
          },
          {
            k: 'out',
            code: R`Console.WriteLine(default(int) + "|" + default(bool));`,
            o: ['0|False', 'null|null', '|', '0|0'],
            a: 0,
            e: 'The default int is 0 and the default bool is false (printed False).'
          },
          { k: 'mc', q: 'Why use generics instead of storing everything as object?', o: ['Type safety without casts, and no boxing of value types', 'Generics run without the .NET runtime', 'object cannot hold strings', 'Generics make code shorter to download'], a: 0, e: 'The compiler checks types and value types stay unboxed.' },
          { k: 'mc', q: 'Can a List<string> be passed where a List<object> is expected?', o: ['No, List<T> is invariant', 'Yes, always', 'Only in Release builds', 'Only if the list is empty'], a: 0, e: 'Use IEnumerable<object>, which is covariant, instead.' },
          { k: 'fill', q: 'Require T to have a parameterless constructor.', code: R`static T Make<T>() where T : ___() => new T();`, a: ['new'], e: 'The new() constraint allows «new T()».' },
          {
            k: 'bug',
            code: R`static T Max<T>(T a, T b)
{
    return a.CompareTo(b) > 0 ? a : b;
}
Console.WriteLine(Max(3, 8));`,
            a: 1,
            e: 'Without a constraint the compiler does not know T has CompareTo.',
            fix: 'static T Max<T>(T a, T b) where T : IComparable<T>'
          }
        ],
        p: { task: 'Write a generic class «Pair<TFirst, TSecond>» with a «Swap()» method that returns a «Pair<TSecond, TFirst>».' }
      },
      {
        t: 'Delegates, lambdas and events',
        b: R`
A **delegate** is a variable that holds a method. A **lambda** («x => x * 2») is a short way to write one. The built-in delegate types cover nearly every need:
- «Func<…, TResult>»: takes arguments, returns a value.
- «Action<…>»: takes arguments, returns nothing.
- «Predicate<T>»: takes a T, returns bool.

~~~csharp
Func<int, int, int> add = (a, b) => a + b;
Action<string> announce = msg => Console.WriteLine($"Arbiter: {msg}");
Predicate<int> isEven = n => n % 2 == 0;

announce($"score {add(2, 3)}");   // Arbiter: score 5
Console.WriteLine(isEven(4));     // True

var ratings = new List<int> { 1800, 1500, 2100 };
ratings.Sort((x, y) => y.CompareTo(x));        // a lambda as the comparison
Console.WriteLine(string.Join(" ", ratings));  // 2100 1800 1500

Func<string, int> parse = int.Parse;           // a method group
Console.WriteLine(parse("42") + 1);            // 43
~~~

LINQ is built on this: «Where(r => r > 2000)» passes a Func<int, bool>.

### Events: "tell me when it happens"
An **event** is a delegate that outside code can only subscribe to («+=») or unsubscribe from («-=»). Only the owning class can raise it.

~~~csharp
var clock = new ChessClock();
clock.Flagged += (sender, player) => Console.WriteLine($"{player} ran out of time");
clock.Tick("White", 0);    // White ran out of time

class ChessClock
{
    public event EventHandler<string>? Flagged;

    public void Tick(string player, int secondsLeft)
    {
        if (secondsLeft <= 0)
            Flagged?.Invoke(this, player);   // ?. : no subscribers means null
    }
}
~~~

A delegate can hold several methods (it is **multicast**): «+=» adds one more, and calling it runs them all in order. UI frameworks such as WPF and MAUI use events for clicks and key presses.`,
        m: ['Raising an event with «Flagged.Invoke» instead of «Flagged?.Invoke»; with no subscribers it is null.', 'Subscribing with += and never unsubscribing, which keeps objects alive longer than expected.', 'Writing a custom delegate type when Func or Action would do.'],
        s: 'Delegates hold methods; lambdas write them inline. Func returns a value, Action returns nothing, Predicate returns bool. Events wrap delegates so outsiders can only += or -=; raise them with ?.Invoke.',
        q: [
          {
            k: 'out',
            code: R`Action a = () => Console.Write("x");
a += () => Console.Write("y");
a();`,
            o: ['xy', 'y', 'x', 'yx'],
            a: 0,
            e: 'The delegate is multicast: both methods run, in the order they were added.'
          },
          {
            k: 'out',
            code: R`Func<int, int> twice = n => n * 2;
Func<int, int> plusOne = n => n + 1;
Console.WriteLine(twice(plusOne(3)));`,
            o: ['8', '7', '6', '9'],
            a: 0,
            e: 'plusOne(3) is 4, then twice(4) is 8.'
          },
          { k: 'mc', q: 'What is the difference between Func and Action?', o: ['Func returns a value; Action returns nothing', 'Action is faster', 'Func cannot take arguments', 'They are identical'], a: 0, e: 'The last type argument of Func is the return type.' },
          { k: 'mc', q: 'What can code outside a class do with its public event?', o: ['Only subscribe (+=) or unsubscribe (-=)', 'Raise it whenever it likes', 'Replace all subscribers with =', 'Read its private fields'], a: 0, e: 'The event keyword restricts access to += and -=.' },
          { k: 'fill', q: 'Complete the lambda.', code: R`Func<int, bool> isEven = n ___ n % 2 == 0;`, a: ['=>'], e: 'The arrow separates a lambda\'s parameters from its body.' },
          {
            k: 'bug',
            code: R`class Clock
{
    public event EventHandler<string>? Flagged;
    public void Flag(string p) => Flagged.Invoke(this, p);
}`,
            a: 4,
            e: 'With no subscribers the event is null, so Invoke throws NullReferenceException.',
            fix: '    public void Flag(string p) => Flagged?.Invoke(this, p);'
          }
        ],
        p: { task: 'Add a «MoveMade» event to a Game class that passes the move text. Subscribe two handlers: one prints the move, one counts moves.' }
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

### The code under test
~~~csharp
// Chess.Core/Elo.cs
namespace Chess.Core;

public static class Elo
{
    public static double Expected(int a, int b) => 1.0 / (1 + Math.Pow(10, (b - a) / 400.0));
}

public static class Pieces
{
    public static int Value(char p) => p switch { 'P' => 1, 'N' or 'B' => 3, 'R' => 5, 'Q' => 9, _ => 0 };
}
~~~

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
          { k: 'fill', q: 'Run all tests.', code: 'dotnet ___', a: ['test'], e: 'dotnet test.' },
          { k: 'mc', q: 'Which command adds the NuGet package Serilog to the Chess.Core project?', o: ['«dotnet add Chess.Core package Serilog»', '«nuget get Serilog»', '«dotnet install Serilog»', '«npm install Serilog»'], a: 0, e: 'dotnet add <project> package <name> updates the .csproj.' },
          {
            k: 'bug',
            code: R`dotnet new sln -n Chess
dotnet new classlib -o Chess.Core
dotnet new xunit -o Chess.Tests
dotnet add Chess.Core reference Chess.Tests`,
            a: 4,
            e: 'The reference points the wrong way: the test project must reference the library so tests can use its types.',
            fix: 'dotnet add Chess.Tests reference Chess.Core'
          },
          { k: 'mc', q: 'What is the difference between a solution (.sln) and a project (.csproj)?', o: ['A solution groups several projects; a project builds one assembly', 'They are the same file', 'A project groups solutions', 'Solutions are only for Unity'], a: 0, e: 'Each project produces one DLL or executable; the solution ties them together.' }
        ],
        p: { task: 'Create a solution with a class library and an xUnit project and write one Fact.' }
      },
      {
        t: 'Testing in depth',
        b: R`
Good tests are **fast**, **isolated** (no shared state, no real network or clock) and **readable**. A common layout is **Arrange, Act, Assert**.

~~~csharp
public class BoardTests
{
    [Fact]
    public void ParseSquare_RejectsSquaresOffTheBoard()
    {
        // Arrange
        string input = "z9";

        // Act and assert: the call must throw
        var ex = Assert.Throws<ArgumentException>(() => Board.ParseSquare(input));
        Assert.Contains("z9", ex.Message);
    }

    public static IEnumerable<object[]> Lines => new List<object[]>
    {
        new object[] { "e4 e5", 2 },
        new object[] { "d4 d5 c4", 3 },
    };

    [Theory]
    [MemberData(nameof(Lines))]
    public void CountMoves_CountsEachMove(string line, int expected) =>
        Assert.Equal(expected, Board.CountMoves(line));
}
~~~

xUnit creates a **new instance of the test class for every test**, so fields never leak between tests. Shared, expensive setup goes in a fixture («IClassFixture<T>»).

### Fakes for dependencies
Code that depends on an interface can be tested with a fake. **NSubstitute** and **Moq** create them:

~~~csharp
public interface IClock { DateTimeOffset Now { get; } }

public class GameTimerTests
{
    [Fact]
    public void IsFlagged_WhenDeadlineHasPassed()
    {
        var clock = Substitute.For<IClock>();                       // NSubstitute
        clock.Now.Returns(new DateTimeOffset(2024, 1, 1, 12, 0, 0, TimeSpan.Zero));
        var timer = new GameTimer(clock, deadline: new DateTimeOffset(2024, 1, 1, 11, 0, 0, TimeSpan.Zero));

        Assert.True(timer.IsFlagged);
    }
}
// Moq version: var mock = new Mock<IClock>(); mock.Setup(c => c.Now).Returns(...); use mock.Object
~~~

### Running and measuring
~~~bash
dotnet test --filter "FullyQualifiedName~BoardTests"   # run a subset
dotnet test --collect:"XPlat Code Coverage"            # coverage via coverlet
~~~

For ASP.NET Core apps, «WebApplicationFactory<T>» (package Microsoft.AspNetCore.Mvc.Testing) starts the app in memory for integration tests.`,
        m: ['Tests that call the real clock, network or database and fail at random.', 'Passing a value instead of a lambda to Assert.Throws, so the exception happens before the assert can see it.', 'Chasing 100% coverage with tests that assert nothing useful.'],
        s: 'Write fast, isolated Arrange-Act-Assert tests. Use [Theory] with InlineData or MemberData for many cases, Assert.Throws with a lambda for errors, NSubstitute or Moq for fakes, and dotnet test --filter and coverage collection to run and measure.',
        q: [
          { k: 'mc', q: 'What does Arrange, Act, Assert describe?', o: ['Set up the data, run the code under test, check the result', 'Three kinds of test framework', 'Compile, run, deploy', 'Three test attributes'], a: 0, e: 'AAA keeps each test easy to read.' },
          { k: 'mc', q: 'Why give a class an IClock instead of calling DateTimeOffset.Now directly?', o: ['Tests can supply a fake clock with a fixed time', 'It makes the code run faster', 'DateTimeOffset.Now does not work on Linux', 'The compiler requires it'], a: 0, e: 'Controlling time makes tests repeatable.' },
          { k: 'mc', q: 'How does xUnit keep tests in one class isolated?', o: ['It creates a new instance of the class for each test', 'It runs only one test per class', 'It resets the whole computer', 'It does not; tests share fields'], a: 0, e: 'Each test gets fresh fields; use fixtures for shared setup.' },
          { k: 'fill', q: 'Assert that the call throws an ArgumentException.', code: R`Assert.___<ArgumentException>(() => Board.ParseSquare("z9"));`, a: ['Throws'], e: 'Assert.Throws<T> runs the lambda and checks the exception type.' },
          {
            k: 'bug',
            code: R`[Fact]
public void RejectsBadSquare()
{
    Assert.Throws<ArgumentException>(Board.ParseSquare("z9"));
}`,
            a: 4,
            e: 'The method is called immediately, so it throws before Assert.Throws runs (and the types do not match). Pass a lambda.',
            fix: '    Assert.Throws<ArgumentException>(() => Board.ParseSquare("z9"));'
          }
        ],
        p: { task: 'Write a [Theory] with five InlineData rows for a method that says whether a square string is valid, plus a Fact that checks null input throws.' }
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

Tuples have value equality, so they work as HashSet keys. «PriorityQueue<TElement, TPriority>» supports Dijkstra and A*.

### Big-O in one minute
Big-O describes how the work grows as the input grows:
- O(1): a dictionary lookup.
- O(log n): binary search, halving each step.
- O(n): one pass over the data.
- O(n log n): good sorting («Array.Sort», «OrderBy»).
- O(n²): a loop inside a loop over the same data.

~~~csharp
static int Find(int[] xs, int target)        // binary search by hand: O(log n)
{
    int lo = 0, hi = xs.Length - 1;
    while (lo <= hi)
    {
        int mid = lo + (hi - lo) / 2;
        if (xs[mid] == target) return mid;
        if (xs[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}
Console.WriteLine(Find(new[] { 1, 3, 5, 7, 9 }, 7));   // 3
~~~`,
        m: ['BinarySearch on unsorted arrays.', 'O(n²) nested LINQ queries over big lists — build a Dictionary first.', 'Sorting with OrderBy repeatedly instead of ThenBy.'],
        s: 'Use BinarySearch, OrderBy/ThenBy, HashSet and Queue for BFS, and PriorityQueue for weighted searches.',
        q: [
          { k: 'mc', q: 'Which method adds a secondary sort key?', o: ['ThenBy', 'OrderBy again', 'GroupBy', 'Select'], a: 0, e: 'ThenBy keeps the primary order.' },
          { k: 'mc', q: 'HashSet.Add returns false when…', o: ['The item is already present', 'The set is full', 'The item is null', 'Never'], a: 0, e: 'Handy for "seen" checks.' },
          { k: 'mc', q: 'Which collection supports Dijkstra\'s algorithm efficiently?', o: ['PriorityQueue', 'Stack', 'List', 'string'], a: 0, e: 'Always pop the smallest distance.' },
          {
            k: 'out',
            code: R`int[] xs = { 1, 3, 5, 7 };
Console.WriteLine(Array.BinarySearch(xs, 5) + Array.BinarySearch(xs, 7));`,
            o: ['5', '12', '3', '6'],
            a: 0,
            e: '5 is at index 2 and 7 at index 3: 2 + 3 = 5.'
          },
          { k: 'fill', q: 'Sort ratings from highest to lowest with a comparison lambda.', code: R`ratings.Sort((a, b) => b.___(a));`, a: ['CompareTo'], e: 'Comparing b to a reverses the natural order.' },
          {
            k: 'bug',
            code: R`static int Find(int[] xs, int target)
{
    int lo = 0, hi = xs.Length - 1;
    while (lo <= hi)
    {
        int mid = lo + (hi - lo) / 2;
        if (xs[mid] == target) return mid;
        if (xs[mid] < target) lo = mid;
        else hi = mid - 1;
    }
    return -1;
}`,
            a: 8,
            e: 'Setting lo = mid can leave the range unchanged, so the loop never ends (try {1, 3} looking for 3).',
            fix: '        if (xs[mid] < target) lo = mid + 1;'
          },
          { k: 'mc', q: 'What is the usual Big-O of a loop nested inside another loop over the same n items?', o: ['O(n²)', 'O(n)', 'O(log n)', 'O(1)'], a: 0, e: 'n passes of n steps each.' }
        ],
        p: { task: 'Use KnightDistance to compute a1→h8 (0,0)→(7,7). Expected: 6.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Do C# tuples like (1, 2) compare by value?', o: ['Yes', 'No', 'Only in Unity', 'Only if records'], a: 0, e: 'ValueTuple implements value equality.' },
      { k: 'mc', q: 'Which modifier limits visibility to the same assembly?', o: ['internal', 'private', 'protected', 'public'], a: 0, e: 'internal = same project/assembly.' },
      {
        k: 'out',
        code: R`Console.WriteLine(new Move("e2", "e4"));

record Move(string From, string To);`,
        o: ['Move { From = e2, To = e4 }', 'Move', 'e2e4', '(e2, e4)'],
        a: 0,
        e: 'Records generate a ToString that lists the type name and each property.'
      },
      {
        k: 'out',
        code: R`Piece p = new Knight();
Console.WriteLine(p.Value() + p.Kind());

class Piece
{
    public virtual int Value() => 0;
    public string Kind() => "piece";
}
class Knight : Piece { public override int Value() => 3; }`,
        o: ['3piece', '0piece', '3', 'Error'],
        a: 0,
        e: 'Value is virtual, so Knight\'s override (3) runs; Kind is inherited unchanged.'
      },
      {
        k: 'out',
        code: R`var rights = Castling.A | Castling.C;
Console.WriteLine((int)rights);

[Flags]
enum Castling { None = 0, A = 1, B = 2, C = 4 }`,
        o: ['5', '3', '4', 'A, C'],
        a: 0,
        e: '1 | 4 sets two bits, giving 5.'
      },
      {
        k: 'out',
        code: R`var calls = new List<string>();
Action<string> log = s => calls.Add(s);
log += s => calls.Add(s.ToUpper());
log("e4");
Console.WriteLine(string.Join(",", calls));`,
        o: ['e4,E4', 'E4', 'e4', 'E4,e4'],
        a: 0,
        e: 'The multicast delegate runs both lambdas in order.'
      },
      { k: 'mc', q: 'What does «where T : struct» require?', o: ['T must be a non-nullable value type', 'T must be a class', 'T must have a constructor', 'T must be a record'], a: 0, e: 'The struct constraint allows only value types.' },
      { k: 'mc', q: 'Which library creates fake objects for unit tests?', o: ['NSubstitute', 'BenchmarkDotNet', 'Serilog', 'Entity Framework Core'], a: 0, e: 'NSubstitute and Moq are the common mocking libraries.' },
      { k: 'mc', q: 'Which statement about structs is true?', o: ['Assigning a struct copies its data', 'Structs can inherit from classes', 'Structs are always stored by reference', 'Structs cannot have methods'], a: 0, e: 'Structs are value types.' },
      { k: 'fill', q: 'Declare a method that derived classes must implement.', code: R`public ___ int Value { get; }`, a: ['abstract'], e: 'abstract members have no body and must be overridden.' },
      { k: 'fill', q: 'Mark a test that takes data rows in xUnit.', code: R`[___]
[InlineData(1500, 1500)]
public void Works(int a, int b) { }`, a: ['Theory'], e: '[Theory] tests run once per data row.' },
      {
        k: 'bug',
        code: R`var h = new History<int>();
h.Add(5);
string s = h.Last;
Console.WriteLine(s);

class History<T>
{
    private readonly List<T> _items = new();
    public void Add(T item) => _items.Add(item);
    public T Last => _items[^1];
}`,
        a: 3,
        e: 'For History<int>, Last is an int and cannot be stored in a string variable.',
        fix: 'int s = h.Last;'
      },
      {
        k: 'bug',
        code: R`Piece p = new Piece();
Console.WriteLine(p.Value);

abstract class Piece { public abstract int Value { get; } }
class Pawn : Piece { public override int Value => 1; }`,
        a: 1,
        e: 'An abstract class cannot be instantiated (error CS0144). Create a concrete subclass such as Pawn.',
        fix: 'Piece p = new Pawn();'
      }
    ]
  });
})();
