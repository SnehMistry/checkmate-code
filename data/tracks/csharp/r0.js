/* C# — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('csharp', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Your first C# program',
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
        m: ['Writing «console.writeline» — C# is case-sensitive.', 'Forgetting semicolons.', 'Mixing top-level statements with a Main method in the same project.'],
        s: 'C# runs on .NET; «dotnet new console» creates a project, «dotnet run» runs it, and Console.WriteLine prints a line.',
        q: [
          {
            k: 'out',
            code: R`Console.WriteLine("e" + 4);
Console.WriteLine(1 + 2 + "3");`,
            o: ['e4\n33', 'e4\n123', 'e 4\n6', 'Error'],
            a: 0,
            e: '"e" + 4 joins; 1 + 2 = 3, then "3" joins to "33".'
          },
          { k: 'mc', q: 'Which command creates a new console project?', o: ['«dotnet new console»', '«csc new»', '«npm init»', '«dotnet start»'], a: 0, e: 'dotnet new <template>.' },
          { k: 'fill', q: 'Print a line.', code: 'Console.___("Check!");', a: ['WriteLine'], e: 'Console.WriteLine adds a newline.' }
        ],
        p: { task: 'Install the .NET SDK, create a console app and print your name and favourite piece.' }
      },
      {
        t: 'Variables and types',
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
        m: ['Using double for money — use decimal.', 'int.Parse on user input (throws) — use TryParse.', 'Ignoring nullable warnings.'],
        s: 'C# has value types (int, double, bool, struct) and reference types (string, class); var infers types; use decimal for money and TryParse for input.',
        q: [
          {
            k: 'out',
            code: R`int a = 7, b = 2;
Console.WriteLine(a / b);
Console.WriteLine((double)a / b);`,
            o: ['3\n3.5', '3.5\n3.5', '3\n3', '4\n3.5'],
            a: 0,
            e: 'Integer division truncates.'
          },
          { k: 'mc', q: 'Which type is best for money?', o: ['decimal', 'double', 'float', 'int only'], a: 0, e: 'decimal avoids binary rounding errors.' },
          { k: 'fill', q: 'Safely parse text without exceptions.', code: 'if (int.___(text, out int n)) { }', a: ['TryParse'], e: 'TryParse returns bool.' }
        ],
        p: { task: 'Read a rating from the console with TryParse and print a message if it is invalid.' }
      },
      {
        t: 'Operators and strings',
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
        m: ['Forgetting the «$» before an interpolated string.', 'Calling «.Length()» with brackets.', 'Culture surprises when formatting numbers and dates.'],
        s: 'Arithmetic and strings work as expected; $"..." interpolates; Length is a property; strings are immutable.',
        q: [
          {
            k: 'out',
            code: R`string s = "knight";
Console.WriteLine(s.Substring(1, 3).ToUpper());`,
            o: ['NIG', 'KNI', 'NIGHT', 'nig'],
            a: 0,
            e: 'Substring(start, length): "nig" → "NIG".'
          },
          { k: 'mc', q: 'In C#, does «==» on two strings compare text?', o: ['Yes', 'No, it compares references', 'Only if interned', 'Only in Unity'], a: 0, e: 'string overloads == for value equality.' },
          { k: 'fill', q: 'Fill the prefix that enables {name} interpolation.', code: 'Console.WriteLine(___"Hi {name}");', a: ['$'], e: 'The $ prefix.' }
        ],
        p: { task: 'Print "1h 35m" for 95 minutes using / and % with interpolation.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which is a reference type?', o: ['string', 'int', 'bool', 'double'], a: 0, e: 'string is a class.' },
      {
        k: 'out',
        code: R`int? x = null;
Console.WriteLine(x ?? 5);`,
        o: ['5', 'null', '0', 'Error'],
        a: 0,
        e: '?? supplies a fallback for null.'
      }
    ]
  });
})();
