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

// switch expression (C# 8+) with relational patterns (C# 9+)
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

«&&», «||», «!» short-circuit. The ternary «cond ? a : b» picks a value. Null helpers: «?.» (safe access), «??» (fallback), «??=» (assign if null).

~~~csharp
int moveNumber = 12;
string phase = moveNumber < 10 ? "opening" : "middlegame";

string? nickname = null;
nickname ??= "Anonymous";                 // only assigns because it was null
Console.WriteLine($"{phase} {nickname}"); // middlegame Anonymous
~~~

### The classic switch statement
Each «case» section must end with «break» (or «return»/«throw»). C# does not let one case silently "fall through" into the next.

~~~csharp
char square = 'e';
switch (square)
{
    case 'd':
    case 'e':
        Console.WriteLine("Centre file");
        break;
    default:
        Console.WriteLine("Other file");
        break;
}
~~~`,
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
Console.WriteLine(name?.Length ?? 99);`,
            o: ['99', '0', 'null', 'Exception'],
            a: 0,
            e: '?. yields null instead of crashing, and ?? then gives 99.'
          },
          { k: 'fill', q: 'Assign a default only when the variable is null.', code: R`string? title = null;
title ___ "Guest";`, a: ['??='], e: '??= assigns the right side only if the left side is null.' },
          {
            k: 'bug',
            code: R`switch (piece)
{
    case 'K':
        Console.WriteLine("King");
    case 'Q':
        Console.WriteLine("Queen");
        break;
}`,
            a: 4,
            e: 'C# does not allow falling through from one case to the next (error CS0163). End the section with break.',
            fix: '        Console.WriteLine("King"); break;'
          },
          { k: 'mc', q: 'What does «a && b» do when a is false?', o: ['Returns false without evaluating b', 'Evaluates b anyway', 'Throws an exception', 'Returns b'], a: 0, e: '&& short-circuits: if the left side is false, the answer is already false.' }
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
          { k: 'fill', q: 'Loop over every element.', code: '___ (var move in moves) { }', a: ['foreach'], e: 'foreach iterates collections.' },
          { k: 'mc', q: 'Which loop always runs its body at least once?', o: ['do … while', 'while', 'for', 'foreach'], a: 0, e: 'do-while checks the condition after the body.' },
          {
            k: 'bug',
            code: R`string[] moves = { "e4", "e5", "Nf3" };
for (int i = 0; i <= moves.Length; i++)
{
    Console.WriteLine(moves[i]);
}`,
            a: 2,
            e: 'Valid indexes are 0 to Length - 1; «<=» reads moves[3] and throws IndexOutOfRangeException.',
            fix: 'for (int i = 0; i < moves.Length; i++)'
          },
          {
            k: 'out',
            code: R`for (int i = 1; i <= 5; i++)
{
    if (i % 2 == 0) continue;
    Console.Write(i);
}`,
            o: ['135', '12345', '24', '1'],
            a: 0,
            e: 'continue skips the even numbers, so only 1, 3 and 5 are printed.'
          }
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
~~~

### Methods inside a class, and overloading
In top-level programs the methods above are **local functions**. In larger programs, methods live in classes. A class can have several methods with the same name but different parameters (**overloading**):

~~~csharp
Console.WriteLine(Describe.Player("Ada"));     // player Ada
Console.WriteLine(Describe.Player(2810));      // rated 2810

static class Describe
{
    public static string Player(string name) => $"player {name}";
    public static string Player(int rating) => $"rated {rating}";
}
~~~

A method with return type «void» returns nothing; any other return type means every path must «return» a value.`,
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
          { k: 'mc', q: 'What does «params int[] nums» allow?', o: ['Calling with any number of int arguments', 'Only arrays', 'Optional names', 'Generic types'], a: 0, e: 'params gathers arguments into an array.' },
          { k: 'fill', q: 'This method prints but returns nothing. Fill the return type.', code: R`static ___ Announce(string move) { Console.WriteLine(move); }`, a: ['void'], e: 'void means "returns no value".' },
          {
            k: 'bug',
            code: R`static int Square(int n)
{
    n * n;
}
Console.WriteLine(Square(4));`,
            a: 3,
            e: 'A method returning int must return a value; «n * n;» alone is not even a valid statement.',
            fix: '    return n * n;'
          },
          {
            k: 'out',
            code: R`static int Add(int a, int b = 10) => a + b;
Console.WriteLine(Add(1) + Add(1, 2));`,
            o: ['14', '13', '3', '111'],
            a: 0,
            e: 'Add(1) uses the default b = 10 → 11; Add(1, 2) → 3; 11 + 3 = 14.'
          }
        ],
        p: { task: 'Write «static (int hours, int minutes) Split(int total)» returning a tuple.' }
      },
      {
        t: 'Scope and variable lifetime',
        b: R`
A variable's **scope** is the part of the code where its name can be used. In C# the scope is the **block** (the pair of curly braces) where it is declared.

~~~csharp
int score = 0;
for (int i = 0; i < 3; i++)
{
    int bonus = i * 2;    // a new bonus on every pass
    score += bonus;
}
Console.WriteLine(score);     // 6
// Console.WriteLine(bonus);  // error CS0103: bonus only exists inside the loop
// Console.WriteLine(i);      // error CS0103: so does i
~~~

### No shadowing of locals
C# will not let you declare a local with the same name as one in an enclosing block. That stops a whole family of confusing bugs:

~~~csharp
int count = 5;
if (count > 0)
{
    // int count = 10;   // error CS0136: count is already used in an enclosing scope
    count = 10;          // fine: changes the outer variable
}
Console.WriteLine(count); // 10
~~~

Two *separate* blocks (two different loops, say) can each have their own «i».

### Capturing variables
A local function or lambda can use the variables around it. This is called **capturing**, and the result is a **closure**:

~~~csharp
int moves = 0;
void Play() => moves++;          // captures moves
Play();
Play();
Console.WriteLine(moves);        // 2

static int Twice(int n) => n * 2;  // static: may only use its own parameters
Console.WriteLine(Twice(moves));   // 4
~~~

Mark a local function «static» when it does not need outside variables; the compiler then guarantees it does not capture anything by accident.

### Lifetime
Locals disappear when their block ends. **Fields** of an object live as long as the object, and «static» fields live for the whole program.`,
        m: ['Trying to use a loop variable after the loop. Declare it before the loop if you need it afterwards.', 'Reusing a name from an enclosing block, which C# rejects with CS0136.', 'Forgetting that a lambda captures the variable itself, not a copy of its value at that moment.'],
        s: 'A variable lives in the block where it is declared. C# forbids reusing an enclosing local\'s name, local functions and lambdas capture outer variables (closures), and «static» local functions cannot capture.',
        q: [
          {
            k: 'out',
            code: R`int x = 1;
{
    int y = x + 1;
    x = y * 10;
}
Console.WriteLine(x);`,
            o: ['20', '1', '2', '10'],
            a: 0,
            e: 'y is 2 inside the block, and x (declared outside) becomes 20 and keeps that value.'
          },
          {
            k: 'out',
            code: R`var actions = new List<Action>();
for (int i = 0; i < 3; i++)
    actions.Add(() => Console.Write(i));
foreach (var act in actions) act();`,
            o: ['333', '012', '000', '222'],
            a: 0,
            e: 'All three lambdas capture the same for-loop variable i, which is 3 when they finally run.'
          },
          {
            k: 'bug',
            code: R`int count = 5;
if (count > 0)
{
    int count = 10;
    Console.WriteLine(count);
}`,
            a: 4,
            e: 'A local with the same name as one in an enclosing scope is an error (CS0136). Assign the existing variable instead.',
            fix: '    count = 10;'
          },
          { k: 'mc', q: 'Where can a variable declared inside an «if» block be used?', o: ['Only inside that block', 'Anywhere in the file', 'Anywhere after the if', 'Only in the else branch'], a: 0, e: 'Its scope ends at the closing brace of the block.' },
          { k: 'fill', q: 'Make this local function unable to capture outside variables.', code: R`___ int Triple(int n) => n * 3;`, a: ['static'], e: 'A static local function can only use its parameters and other static members.' },
          { k: 'mc', q: 'How long does a static field live?', o: ['For the whole run of the program', 'Until the method returns', 'Until the next loop pass', 'Until the object is copied'], a: 0, e: 'Static fields belong to the type, not to any one object or call.' }
        ],
        p: { task: 'Write a local function «Record(string move)» that adds to a counter declared outside it. Call it three times and print the counter. Then try marking it static and read the compiler error.' }
      },
      {
        t: 'Arrays: rows of values',
        b: R`
An **array** stores a fixed number of values of one type, numbered from **0**.

~~~csharp
int[] ratings = { 1500, 1720, 1610 };
string[] files = new string[8];      // 8 slots, all null
int[] counts = new int[3];           // 0, 0, 0

Console.WriteLine(ratings.Length);   // 3
Console.WriteLine(ratings[0]);       // 1500 (first)
Console.WriteLine(ratings[^1]);      // 1610 (last: ^1 counts from the end)
ratings[0] = 1550;                   // change a slot
~~~

Reading «ratings[3]» throws an «IndexOutOfRangeException»: the valid indexes are 0 to Length - 1.

### Useful helpers
~~~csharp
int[] scores = { 3, 1, 2 };
Array.Sort(scores);
Console.WriteLine(string.Join(", ", scores));   // 1, 2, 3
Array.Reverse(scores);
Console.WriteLine(string.Join(", ", scores));   // 3, 2, 1
Console.WriteLine(Array.IndexOf(scores, 2));    // 1
Console.WriteLine(scores.Contains(3));          // True
int[] firstTwo = scores[..2];                   // a new array: 3, 2
~~~

«Console.WriteLine(scores)» does **not** print the contents; it prints the type name «System.Int32[]». Use «string.Join».

### When the size changes: List<T>
An array's size is fixed. «List<T>» grows and shrinks:

~~~csharp
var moves = new List<string>();
moves.Add("e4");
moves.Add("e5");
moves.Remove("e4");
Console.WriteLine(moves.Count);     // 1
Console.WriteLine(moves[0]);        // e5
~~~

Arrays use «Length»; lists use «Count». You will meet more collections in the next rank.`,
        m: ['Reading index Length instead of Length - 1 (IndexOutOfRangeException).', 'Printing an array directly and getting «System.Int32[]». Use string.Join.', 'Using an array when items are added and removed; use List<T>.'],
        s: 'Arrays hold a fixed number of values indexed from 0; ^1 is the last element and ranges like [..2] copy a slice. Array.Sort, Array.Reverse, Array.IndexOf and string.Join help, and List<T> is the growable alternative.',
        q: [
          {
            k: 'out',
            code: R`int[] a = new int[3];
a[1] = 5;
Console.WriteLine(string.Join(",", a));`,
            o: ['0,5,0', '5,0,0', '0,0,5', ',5,'],
            a: 0,
            e: 'A new int array is filled with zeros; only index 1 is changed.'
          },
          {
            k: 'out',
            code: R`int[] squares = { 1, 4, 9, 16 };
Console.WriteLine(squares[^1] - squares[1]);`,
            o: ['12', '15', '7', '5'],
            a: 0,
            e: '^1 is the last element (16), and index 1 is 4: 16 - 4 = 12.'
          },
          { k: 'mc', q: 'What does «Console.WriteLine(new int[] { 1, 2 })» print?', o: ['System.Int32[]', '1, 2', '[1, 2]', '12'], a: 0, e: 'Arrays do not override ToString, so you see the type name.' },
          {
            k: 'bug',
            code: R`int[] pieces = { 1, 3, 3 };
int last = pieces[3];
Console.WriteLine(last);`,
            a: 2,
            e: 'The indexes are 0, 1 and 2, so pieces[3] throws IndexOutOfRangeException.',
            fix: 'int last = pieces[2];'
          },
          { k: 'fill', q: 'Get how many items the array holds.', code: R`int n = scores.___;`, a: ['Length'], e: 'Arrays have a Length property (lists use Count).' },
          { k: 'mc', q: 'When should you prefer List<T> over an array?', o: ['When the number of items changes', 'When you need index 0', 'When items are ints', 'Never'], a: 0, e: 'Lists grow and shrink; arrays have a fixed size.' }
        ],
        p: { task: 'Store five tournament scores in an array, sort them, and print the highest, the lowest and all of them joined with commas.', code: R`int[] scores = { 4, 7, 2, 9, 5 };
// your code here` }
      },
      {
        t: 'Two-dimensional arrays: the board',
        b: R`
A chessboard is a grid, so it fits naturally in a **two-dimensional array**. C# writes the size with a comma: «[rows, columns]».

~~~csharp
char[,] board = new char[8, 8];
for (int r = 0; r < 8; r++)
    for (int f = 0; f < 8; f++)
        board[r, f] = (r + f) % 2 == 0 ? '.' : '#';

Console.WriteLine(board.GetLength(0));  // 8 rows
Console.WriteLine(board.GetLength(1));  // 8 columns
Console.WriteLine(board.Length);        // 64 cells in total
Console.WriteLine(board[0, 1]);         // #
~~~

### Printing the grid
~~~csharp
int[,] grid = { { 1, 2, 3 }, { 4, 5, 6 } };
for (int r = 0; r < grid.GetLength(0); r++)
{
    for (int c = 0; c < grid.GetLength(1); c++)
        Console.Write(grid[r, c] + " ");
    Console.WriteLine();
}
// 1 2 3
// 4 5 6
~~~

### Jagged arrays: arrays of arrays
A **jagged** array «int[][]» is an array whose items are separate arrays, so each row can have a different length:

~~~csharp
int[][] rows = new int[3][];
rows[0] = new[] { 1 };
rows[1] = new[] { 1, 1 };
rows[2] = new[] { 1, 2, 1 };
Console.WriteLine(rows[2].Length);   // 3
Console.WriteLine(rows[2][1]);       // 2
~~~

Rectangular «[,]» uses one pair of brackets with a comma; jagged «[][]» uses two pairs.`,
        m: ['Writing «board[r][f]» on a rectangular «[,]» array. Use «board[r, f]».', 'Using «Length» as the number of rows. On a 2D array it is the total number of cells; use GetLength(0).', 'Forgetting to create each inner array of a jagged array, which leaves it null.'],
        s: 'A rectangular array «T[,]» stores a grid indexed with «[row, col]»; GetLength(0) and GetLength(1) give its sizes and Length gives the total. A jagged array «T[][]» is an array of arrays whose rows can differ in length.',
        q: [
          {
            k: 'out',
            code: R`int[,] grid = { { 1, 2, 3 }, { 4, 5, 6 } };
Console.WriteLine(grid[1, 0] + grid[0, 2]);`,
            o: ['7', '5', '6', '9'],
            a: 0,
            e: 'grid[1, 0] is 4 and grid[0, 2] is 3.'
          },
          {
            k: 'out',
            code: R`int[,] b = new int[2, 3];
Console.WriteLine(b.Length + " " + b.GetLength(1));`,
            o: ['6 3', '2 3', '6 2', '5 3'],
            a: 0,
            e: '2 × 3 = 6 cells in total; dimension 1 (the columns) has length 3.'
          },
          { k: 'mc', q: 'What is special about a jagged array «int[][]»?', o: ['Each row is its own array and can have a different length', 'It cannot hold ints', 'It is always 8 × 8', 'It is faster than every other array'], a: 0, e: 'Jagged arrays are arrays of arrays.' },
          {
            k: 'bug',
            code: R`int[,] board = new int[8, 8];
board[0][4] = 6;
Console.WriteLine(board[0, 4]);`,
            a: 2,
            e: 'A rectangular array is indexed with one pair of brackets and a comma.',
            fix: 'board[0, 4] = 6;'
          },
          { k: 'fill', q: 'Get the number of rows of a 2D array.', code: R`int rows = board.___(0);`, a: ['GetLength'], e: 'GetLength(dimension) gives the size of one dimension.' }
        ],
        p: { task: 'Fill an 8 × 8 char array with "." and place "N" at d4 (row 4, file 3). Print the board so row 8 appears at the top.' }
      },
      {
        t: 'Recursion: methods that call themselves',
        b: R`
A **recursive** method solves a problem by calling itself on a smaller version of the same problem. It needs:
1. A **base case** that stops (the smallest problem, answered directly).
2. A **recursive case** that moves closer to the base case.

~~~csharp
static int Factorial(int n) => n <= 1 ? 1 : n * Factorial(n - 1);

Console.WriteLine(Factorial(5));   // 120  (5 × 4 × 3 × 2 × 1)
~~~

### The wheat and the chessboard
Legend says a king offered a reward: one grain of wheat on the first square, two on the second, four on the third, doubling each time.

~~~csharp
static ulong Grains(int square) => square == 1 ? 1UL : 2 * Grains(square - 1);

Console.WriteLine(Grains(3));    // 4
Console.WriteLine(Grains(64));   // 9223372036854775808
~~~

«ulong» holds whole numbers up to about 18 quintillion, so even square 64 fits.

### Remembering answers (memoisation)
A naive recursive Fibonacci recomputes the same values again and again. Storing answers in a dictionary makes it fast:

~~~csharp
var memo = new Dictionary<int, long>();
long Fib(int n)
{
    if (n < 2) return n;
    if (memo.TryGetValue(n, out long known)) return known;
    long result = Fib(n - 1) + Fib(n - 2);
    memo[n] = result;
    return result;
}
Console.WriteLine(Fib(50));   // 12586269025
~~~

### Danger: no base case
Each call uses a little memory on the **call stack**. Recursion that never stops fills it and the process crashes with a **StackOverflowException**, which .NET cannot catch. When the depth could be large (thousands of levels), a loop is safer.`,
        m: ['Forgetting the base case, or writing one the recursion never reaches.', 'Using recursion for very deep problems and crashing with a stack overflow; use a loop instead.', 'Recomputing the same sub-results again and again; memoise them.'],
        s: 'Recursion breaks a problem into a smaller copy of itself. Always write a base case and make each call move towards it; memoise repeated work, and switch to a loop when the depth could be huge.',
        q: [
          {
            k: 'out',
            code: R`static int SumTo(int n) => n == 0 ? 0 : n + SumTo(n - 1);
Console.WriteLine(SumTo(4));`,
            o: ['10', '4', '24', '9'],
            a: 0,
            e: '4 + 3 + 2 + 1 + 0 = 10.'
          },
          {
            k: 'out',
            code: R`static void Count(int n)
{
    if (n == 0) return;
    Count(n - 1);
    Console.Write(n);
}
Count(3);`,
            o: ['123', '321', '3210', '0123'],
            a: 0,
            e: 'Each call prints after the smaller call returns, so the numbers come out from smallest to largest.'
          },
          {
            k: 'bug',
            code: R`static int Factorial(int n)
{
    return n * Factorial(n - 1);
}
Console.WriteLine(Factorial(5));`,
            a: 3,
            e: 'There is no base case, so the method calls itself forever and the stack overflows.',
            fix: '    return n <= 1 ? 1 : n * Factorial(n - 1);'
          },
          { k: 'mc', q: 'What is the base case of a recursive method?', o: ['The case answered directly, without another recursive call', 'The first line of the method', 'The largest input', 'The case that throws an exception'], a: 0, e: 'The base case stops the recursion.' },
          { k: 'mc', q: 'What happens when recursion never stops in .NET?', o: ['A StackOverflowException crashes the process', 'It returns 0', 'The compiler refuses to build it', 'It quietly runs forever using no memory'], a: 0, e: 'Each call uses stack space; a stack overflow cannot be caught.' },
          { k: 'fill', q: 'Complete the recursive call.', code: R`static int Power(int b, int e) => e == 0 ? 1 : b * ___(b, e - 1);`, a: ['Power'], e: 'The method calls itself with a smaller exponent.' }
        ],
        p: { task: 'Write a recursive method «Digits(int n)» that counts the digits of a positive number (Digits(2810) is 4).' }
      },
      {
        t: 'Problem solving step by step',
        b: R`
Good programmers don't start by typing. Like a chess player who looks at the position before moving, they think first:

1. **Understand** the problem. What goes in? What should come out?
2. **Work examples by hand**, including tricky ones (empty input, one item, the edge of the board).
3. **Plan in plain words**, then break the plan into small methods.
4. **Write and test** one small piece at a time.
5. **Check the edge cases** you wrote down in step 2.

### Example: counting material
*Problem:* given a string of pieces where capitals are White and lower case are Black (for example «"QRpp"»), work out White's material advantage.

Plan: give each letter a value; walk through the string; add for White, subtract for Black.

~~~csharp
static int PieceValue(char p) => char.ToUpper(p) switch
{
    'P' => 1, 'N' => 3, 'B' => 3, 'R' => 5, 'Q' => 9, _ => 0
};

static int Material(string pieces)
{
    int score = 0;
    foreach (char c in pieces)
        score += char.IsUpper(c) ? PieceValue(c) : -PieceValue(c);
    return score;
}

Console.WriteLine(Material("QRpp"));   // 12  (9 + 5 - 1 - 1)
Console.WriteLine(Material(""));       // 0   (edge case: no pieces)
~~~

### Example: knight moves from a square
*Problem:* how many legal squares can a knight jump to from a given square? Examples by hand: a corner gives 2, the centre gives 8.

~~~csharp
static int KnightMoves(int file, int rank)
{
    int[] df = { 1, 2, 2, 1, -1, -2, -2, -1 };
    int[] dr = { 2, 1, -1, -2, -2, -1, 1, 2 };
    int count = 0;
    for (int i = 0; i < 8; i++)
    {
        int f = file + df[i], r = rank + dr[i];
        if (f >= 0 && f < 8 && r >= 0 && r < 8) count++;
    }
    return count;
}

Console.WriteLine(KnightMoves(0, 0));   // 2  (a1)
Console.WriteLine(KnightMoves(3, 3));   // 8  (d4)
~~~

The hand-worked examples became checks. If the code disagrees with them, either the code or your example is wrong, and you have learned something either way.`,
        m: ['Starting to type before you can describe the answer for a simple example.', 'Testing only the "normal" case and missing empty input or board edges.', 'Writing one huge method instead of several small, testable ones.'],
        s: 'Understand the problem, work examples by hand, plan in plain words, build small methods and test them against your examples and edge cases.',
        q: [
          {
            k: 'out',
            code: R`string pieces = "PNBRQNB";
int minor = 0;
foreach (char c in pieces)
    if (c == 'N' || c == 'B') minor++;
Console.WriteLine(minor);`,
            o: ['4', '2', '3', '7'],
            a: 0,
            e: 'The string holds N, B, N and B: four minor pieces.'
          },
          { k: 'mc', q: 'What should you do before writing code for a new problem?', o: ['Work through a few examples by hand', 'Pick the fastest algorithm you know', 'Write the tests last', 'Copy a similar program'], a: 0, e: 'Hand examples show you understand the problem and become your tests.' },
          { k: 'mc', q: 'Which is a useful edge case for a method that counts pieces in a string?', o: ['An empty string', 'A string with exactly ten pieces', 'A string in capital letters only', 'A very long variable name'], a: 0, e: 'Empty input is a classic edge case.' },
          {
            k: 'bug',
            code: R`int[] scores = { 1, 2, 2 };
int total = 0;
foreach (int s in scores) total += s;
double avg = total / scores.Length;
Console.WriteLine(avg > 1.5);`,
            a: 4,
            e: 'total / scores.Length is integer division (5 / 3 = 1), so avg loses its fraction. Cast first.',
            fix: 'double avg = (double)total / scores.Length;'
          },
          { k: 'fill', q: 'Check whether a character is a capital letter.', code: R`if (char.___(c)) Console.WriteLine("White piece");`, a: ['IsUpper'], e: 'char.IsUpper returns true for upper-case letters.' }
        ],
        p: { task: 'Write «static bool OnBoard(string square)» that returns true for squares such as "e4" and false for "i9", "e" or "". List your hand examples first.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which keyword passes a variable by reference so the method can change it?', o: ['ref', 'in', 'params', 'const'], a: 0, e: 'ref (or out for outputs).' },
      { k: 'out', code: R`Console.WriteLine(new[] { 3, 1, 2 }.OrderBy(x => x).First());`, o: ['1', '3', '2', '6'], a: 0, e: 'Sorted ascending, first is 1.' },
      {
        k: 'out',
        code: R`int rating = 1800;
string label = rating switch
{
    >= 2000 => "Expert",
    >= 1600 => "Strong",
    _ => "Learning"
};
Console.WriteLine(label);`,
        o: ['Strong', 'Expert', 'Learning', 'Error'],
        a: 0,
        e: '1800 fails >= 2000 but matches >= 1600.'
      },
      {
        k: 'out',
        code: R`int n = 0;
while (n < 10) n += 4;
Console.WriteLine(n);`,
        o: ['12', '10', '8', '4'],
        a: 0,
        e: 'n goes 4, 8, 12; at 12 the condition is false.'
      },
      {
        k: 'out',
        code: R`int[,] g = new int[3, 3];
g[1, 1] = 5;
int sum = 0;
foreach (int v in g) sum += v;
Console.WriteLine(sum + g.Length);`,
        o: ['14', '5', '9', '6'],
        a: 0,
        e: 'Only one cell is 5, so the sum is 5; the array has 9 cells: 5 + 9 = 14.'
      },
      {
        k: 'out',
        code: R`static int Steps(int n) => n <= 1 ? 0 : 1 + Steps(n / 2);
Console.WriteLine(Steps(16));`,
        o: ['4', '3', '5', '16'],
        a: 0,
        e: '16 → 8 → 4 → 2 → 1 takes four halvings.'
      },
      { k: 'mc', q: 'What does «arr[^2]» return for «int[] arr = { 5, 6, 7 }»?', o: ['6', '7', '5', 'An exception'], a: 0, e: '^1 is the last item and ^2 the one before it.' },
      { k: 'mc', q: 'Why might you mark a local function «static»?', o: ['To guarantee it does not capture outer variables', 'To make it run faster than everything else', 'So it can be called from other files', 'To let it return void'], a: 0, e: 'Static local functions cannot use the enclosing method\'s locals.' },
      { k: 'fill', q: 'Skip the rest of this loop pass and move to the next one.', code: R`foreach (var m in moves)
{
    if (m == "") ___;
    Console.WriteLine(m);
}`, a: ['continue'], e: 'continue jumps to the next iteration; break would leave the loop.' },
      { k: 'fill', q: 'Turn an array into the text "1-2-3".', code: R`Console.WriteLine(string.___("-", new[] { 1, 2, 3 }));`, a: ['Join'], e: 'string.Join puts a separator between the items.' },
      {
        k: 'bug',
        code: R`static bool IsCentre(char file)
{
    if (file == 'd' || file == 'e') return true;
}
Console.WriteLine(IsCentre('a'));`,
        a: 3,
        e: 'When the condition is false the method reaches the end without returning a value (error CS0161).',
        fix: '    return file == \'d\' || file == \'e\';'
      },
      {
        k: 'bug',
        code: R`var moves = new List<string> { "e4", "e5" };
moves.Add("Nf3");
Console.WriteLine(moves.Length);`,
        a: 3,
        e: 'Lists have a Count property; Length belongs to arrays and strings.',
        fix: 'Console.WriteLine(moves.Count);'
      },
      { k: 'mc', q: 'What is a good first step for solving a new programming problem?', o: ['Work small examples by hand and note edge cases', 'Write the longest method you can', 'Avoid testing until the end', 'Choose recursion every time'], a: 0, e: 'Hand examples clarify the problem and become tests.' }
    ]
  });
})();
