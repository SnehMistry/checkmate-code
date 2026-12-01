/* C# — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('csharp', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Conditions and pattern matching',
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
        m: ['Forgetting the discard «_» case, leaving the switch non-exhaustive.', 'Using «=» instead of «==».', 'Deep nesting instead of early returns.'],
        s: 'Use if/else, switch expressions with relational and logical patterns, ternaries, and null operators ?. ?? ??=.',
        q: [
          {
            k: 'out',
            code: R`int n = 7;
Console.WriteLine(n switch { < 5 => "low", < 10 => "mid", _ => "high" });`,
            o: ['mid', 'low', 'high', 'Error'],
            a: 0,
            e: 'Patterns are checked top to bottom: 7 is not < 5 but is < 10.'
          },
          { k: 'mc', q: 'What does «_» mean in a switch expression?', o: ['Any other value (discard)', 'Null only', 'Zero', 'An error'], a: 0, e: 'The discard pattern matches everything.' },
          {
            k: 'out',
            code: R`string? name = null;
Console.WriteLine(name?.Length ?? -1);`,
            o: ['-1', '0', 'null', 'Exception'],
            a: 0,
            e: '?. yields null, ?? gives -1.'
          }
        ],
        p: { task: 'Write a switch expression that maps "1-0", "0-1", "1/2-1/2" to "White wins", "Black wins", "Draw".' }
      },
      {
        t: 'Loops',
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
        m: ['Modifying a List while foreach-ing over it (InvalidOperationException).', 'Off-by-one with «<=» and Length.', 'Re-enumerating expensive LINQ queries repeatedly (call ToList once).'],
        s: 'for, foreach, while and do-while loop; LINQ (Where, Select, OrderBy, Sum, Average) replaces many loops.',
        q: [
          {
            k: 'out',
            code: R`int sum = 0;
for (int i = 0; i < 5; i++) { if (i == 3) break; sum += i; }
Console.WriteLine(sum);`,
            o: ['3', '6', '10', '0'],
            a: 0,
            e: '0 + 1 + 2 = 3, then break at 3.'
          },
          {
            k: 'out',
            code: R`var v = new[] { 1, 2, 3, 4 }.Where(n => n % 2 == 0).Sum();
Console.WriteLine(v);`,
            o: ['6', '10', '4', '2'],
            a: 0,
            e: '2 + 4 = 6.'
          },
          { k: 'fill', q: 'Loop over every element.', code: '___ (var move in moves) { }', a: ['foreach'], e: 'foreach iterates collections.' }
        ],
        p: { task: 'Print all 64 squares using nested loops over "abcdefgh" and 1..8.' }
      },
      {
        t: 'Methods',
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
        m: ['Overusing ref/out — returning a tuple «(bool ok, int value)» is often clearer.', 'Forgetting «static» when calling from static Main.', 'Long methods doing many things.'],
        s: 'Methods support expression bodies, defaults, named arguments, params, ref/out, local functions and lambdas (Func/Action).',
        q: [
          {
            k: 'out',
            code: R`static void Inc(int x) { x++; }
int a = 1; Inc(a);
Console.WriteLine(a);`,
            o: ['1', '2', '0', 'Error'],
            a: 0,
            e: 'int is passed by value unless you use ref.'
          },
          { k: 'mc', q: 'Which delegate type represents a function returning a value?', o: ['Func<...>', 'Action<...>', 'Task', 'void'], a: 0, e: 'Action returns void; Func returns a value.' },
          { k: 'mc', q: 'What does «params int[] nums» allow?', o: ['Calling with any number of int arguments', 'Only arrays', 'Optional names', 'Generic types'], a: 0, e: 'params gathers arguments into an array.' }
        ],
        p: { task: 'Write «static (int hours, int minutes) Split(int total)» returning a tuple.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which keyword passes a variable by reference so the method can change it?', o: ['ref', 'in', 'params', 'const'], a: 0, e: 'ref (or out for outputs).' },
      { k: 'out', code: R`Console.WriteLine(new[] { 3, 1, 2 }.OrderBy(x => x).First());`, o: ['1', '3', '2', '6'], a: 0, e: 'Sorted ascending, first is 1.' }
    ]
  });
})();
