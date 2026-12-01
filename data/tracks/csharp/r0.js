/* C# — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('csharp', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Meet C#',
        b: R`
**C#** (said "C sharp") is a general-purpose programming language made by Microsoft. A team led by **Anders Hejlsberg** designed it, and it was released in 2002 together with the first version of **.NET**. The name comes from music: a sharp note is a half-step higher, so C# is "a step up" from C and C++.

Microsoft began open-sourcing the compiler and runtime in 2014, and since .NET Core 1.0 in 2016 the platform has been **free, open source** and able to run on Windows, macOS and Linux. The compiler (called **Roslyn**) and the runtime are developed in public on GitHub.

### Where is C# used today?
- **Web services and APIs** with ASP.NET Core, used by banks, shops and many large companies.
- **Games**: Unity, one of the most popular game engines, is scripted in C#. Godot supports it too.
- **Desktop apps** for Windows (WPF, WinForms, WinUI) and cross-platform apps with .NET MAUI and Avalonia.
- **Cloud and tools**: much of Microsoft Azure's tooling, and many command-line tools.

### A first look
~~~csharp
Console.WriteLine("Welcome to the board!");

int moves = 40;
string opening = "Queen's Gambit";
Console.WriteLine(opening + " after " + moves + " moves");
// prints: Queen's Gambit after 40 moves
~~~

C# is **statically typed**: every variable has a type (whole number, text, true/false…) and the compiler checks it *before* the program runs. That catches many mistakes early, like a referee checking the pieces before the game begins.

~~~csharp
int rating = 1500;
rating = rating + 100;      // fine: still a number
// rating = "high";         // would not compile: text is not an int
Console.WriteLine(rating);  // 1600
~~~

### Versions
A new .NET version comes out every November. Even-numbered versions (8, 10…) are **long-term support (LTS)** releases with three years of fixes. This course targets **.NET 8 with C# 12**, and everything here also works on newer versions.

### C# is not C, C++ or Java
C# looks a lot like Java and C++ (curly braces, semicolons), but it is its own language with its own library and tools.`,
        m: ['Thinking C# only runs on Windows. Modern .NET runs on Windows, macOS and Linux.', 'Learning from very old tutorials about the ".NET Framework" (version 4.x). Prefer material for .NET 6 or newer.', 'Confusing C# with C or C++. They share some syntax but are different languages.'],
        s: 'C# is a statically typed, open-source language from Microsoft that runs on .NET across Windows, macOS and Linux. It powers web APIs, Unity games, desktop apps and cloud tools; this course uses .NET 8 and C# 12.',
        q: [
          { k: 'mc', q: 'Which game engine is scripted mainly in C#?', o: ['Unity', 'Unreal Engine', 'GameMaker', 'Roblox Studio'], a: 0, e: 'Unity uses C# for game scripts; Unreal uses C++ and Blueprints.' },
          { k: 'mc', q: 'On which systems does modern .NET run?', o: ['Windows, macOS and Linux', 'Only Windows', 'Only Windows and Xbox', 'Only in a web browser'], a: 0, e: 'Since .NET Core, the platform is cross-platform and open source.' },
          { k: 'mc', q: 'What does "statically typed" mean?', o: ['Types are checked by the compiler before the program runs', 'Variables can never change value', 'The program cannot use the internet', 'Every variable is text'], a: 0, e: 'The compiler knows each variable\'s type and rejects mismatches.' },
          {
            k: 'out',
            code: R`string lang = "C#";
int version = 12;
Console.WriteLine(lang + " " + version);`,
            o: ['C# 12', 'C#12', 'lang version', '12 C#'],
            a: 0,
            e: '+ joins the pieces of text in order, including the space in quotes.'
          },
          { k: 'fill', q: 'Print a line of text.', code: R`Console.___("Hello, board!");`, a: ['WriteLine', 'Write'], e: 'WriteLine prints and moves to a new line; Write prints without the line break.' },
          {
            k: 'bug',
            code: R`int rating = 1500;
rating = "high";
Console.WriteLine(rating);`,
            a: 2,
            e: 'rating is an int, so it cannot hold text. The compiler reports error CS0029.',
            fix: 'rating = 1600;'
          }
        ],
        p: { task: 'Write down three apps or games you think might use C#. Then change the message below to your own greeting.', code: R`Console.WriteLine("Welcome to the board!");` }
      },
      {
        t: 'Installing .NET and your editor',
        b: R`
To write C# on your own computer you need the **.NET SDK** (Software Development Kit). It contains the compiler, the runtime and the «dotnet» command-line tool.

### Getting the SDK
- Download it from **dot.net** (dotnet.microsoft.com). Choose the latest LTS SDK.
- Or use a package manager, for example «winget install Microsoft.DotNet.SDK.8» on Windows or «brew install --cask dotnet-sdk» on macOS.

Check it worked:

~~~bash
dotnet --version
dotnet --list-sdks
~~~

### No install? Try a playground
**.NET Fiddle** (dotnetfiddle.net) runs small C# programs in the browser. **SharpLab** (sharplab.io) shows what the compiler turns your code into. Both are great for a quick try.

### Your first project
~~~bash
dotnet new console -o HelloBoard
cd HelloBoard
dotnet run
~~~

The template creates two important files. «Program.cs» holds your code:

~~~csharp
// See https://aka.ms/new-console-template for more information
Console.WriteLine("Hello, World!");
~~~

and «HelloBoard.csproj» describes the project. Two settings in it matter for this course: «ImplicitUsings» (common namespaces such as «System» and «System.Linq» are imported for you) and «Nullable» (the compiler warns about possible null values). Both are switched on in new projects.

Change «Program.cs» and run again:

~~~csharp
string player = "Ada";
int wins = 3;
Console.WriteLine($"{player} has {wins} wins");   // Ada has 3 wins
~~~

«dotnet watch» reruns the program every time you save a file.

### Editors
- **Visual Studio** (Windows): a full IDE, with a free Community edition.
- **VS Code** with the **C# Dev Kit** extension: light and cross-platform.
- **JetBrains Rider**: a cross-platform IDE, free for non-commercial use.

All three underline errors as you type and include a debugger. The snippets in this course assume a new console project, so you can paste them straight into «Program.cs».`,
        m: ['Installing only the .NET runtime, which runs apps but cannot build them. Install the SDK.', 'Running «dotnet run» outside the project folder, so it cannot find a project file.', 'Deleting the .csproj file. A project needs it to build.'],
        s: 'Install the .NET SDK, check it with «dotnet --version», create a project with «dotnet new console», and run it with «dotnet run». Use Visual Studio, VS Code with C# Dev Kit, or Rider, or try code online with .NET Fiddle.',
        q: [
          { k: 'mc', q: 'What do you need to install to build C# programs?', o: ['The .NET SDK', 'Only the .NET runtime', 'Java', 'A web browser plug-in'], a: 0, e: 'The SDK includes the compiler and the dotnet tool; the runtime alone can only run finished apps.' },
          { k: 'mc', q: 'Which file describes a C# project and its settings?', o: ['The .csproj file', 'Program.cs', 'package.json', 'README.md'], a: 0, e: 'The .csproj file holds the target framework, packages and options such as Nullable.' },
          { k: 'fill', q: 'Show the installed SDK version.', code: R`dotnet ___`, a: ['--version'], e: '«dotnet --version» prints the SDK version in use.' },
          {
            k: 'out',
            code: R`string player = "Bo";
int wins = 2;
Console.WriteLine($"{player} has {wins} wins");`,
            o: ['Bo has 2 wins', '{player} has {wins} wins', 'Bo has wins', 'player has wins'],
            a: 0,
            e: 'The $ before the quotes fills in the values inside the braces.'
          },
          { k: 'mc', q: 'What does «dotnet watch» do?', o: ['Rebuilds and reruns the app when you save a file', 'Shows a clock', 'Downloads updates for Windows', 'Records your screen'], a: 0, e: 'It watches your files and restarts the app on changes.' },
          {
            k: 'bug',
            code: R`dotnet new console -o HelloBoard
cd HelloBord
dotnet run`,
            a: 2,
            e: 'The folder name is misspelt, so «cd» fails and «dotnet run» then finds no project file.',
            fix: 'cd HelloBoard'
          }
        ],
        p: { task: 'Install the .NET SDK (or open .NET Fiddle), create a console project and make it print your name and your favourite chess piece.' }
      },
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
          { k: 'fill', q: 'Print a line.', code: 'Console.___("Check!");', a: ['WriteLine'], e: 'Console.WriteLine adds a newline.' },
          {
            k: 'bug',
            code: R`Console.WriteLine("Hello")
Console.WriteLine("World");`,
            a: 1,
            e: 'Every C# statement ends with a semicolon; the compiler reports CS1002 "; expected".',
            fix: 'Console.WriteLine("Hello");'
          },
          { k: 'mc', q: 'What does the C# compiler produce from your code?', o: ['IL (intermediate language) that the .NET runtime runs', 'JavaScript', 'Python bytecode', 'An HTML page'], a: 0, e: 'The JIT compiler then turns IL into machine code while the program runs.' },
          {
            k: 'out',
            code: R`Console.WriteLine("3" + 1 + 2);`,
            o: ['312', '6', '33', '3 1 2'],
            a: 0,
            e: 'Once the left side is text, each + joins more text: "31", then "312".'
          }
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

~~~csharp
int a = 5;
int b = a;          // copies the value
b = 9;
Console.WriteLine(a);          // 5

int[] boardA = { 1, 2, 3 };
int[] boardB = boardA;         // copies the reference: both names point at one array
boardB[0] = 9;
Console.WriteLine(boardA[0]);  // 9
~~~

### Nullable
«int? maybe = null;» allows a value type to be null. With **nullable reference types** enabled (default in new projects), «string?» means "may be null" and the compiler warns when you forget to check.

### Converting between types
~~~csharp
int whole = 7;
double d = whole;            // fine: no information lost (implicit)
int back = (int)9.99;        // explicit cast: cuts off the fraction, gives 9
string text = whole.ToString();
Console.WriteLine(back);     // 9
~~~`,
        m: ['Using double for money — use decimal.', 'int.Parse on user input (throws) — use TryParse.', 'Ignoring nullable warnings.'],
        s: 'C# has value types (int, double, bool, struct) and reference types (string, class); var infers types; use decimal for money and TryParse for input.',
        q: [
          {
            k: 'out',
            code: R`int a = 7, b = 2;
Console.WriteLine(a / b);
Console.WriteLine((double)a / b * 2);`,
            o: ['3\n7', '3.5\n7', '3\n6', '4\n7'],
            a: 0,
            e: 'Integer division truncates to 3. With a cast to double, 7 / 2 is 3.5, and 3.5 * 2 is 7.'
          },
          { k: 'mc', q: 'Which type is best for money?', o: ['decimal', 'double', 'float', 'int only'], a: 0, e: 'decimal avoids binary rounding errors.' },
          { k: 'fill', q: 'Safely parse text without exceptions.', code: 'if (int.___(text, out int n)) { }', a: ['TryParse'], e: 'TryParse returns bool.' },
          {
            k: 'bug',
            code: R`int moves = 40;
int rating = 1450.5;
Console.WriteLine(moves + rating);`,
            a: 2,
            e: '1450.5 is a double, and C# will not silently drop the fraction into an int (error CS0266).',
            fix: 'double rating = 1450.5;'
          },
          {
            k: 'out',
            code: R`int[] first = { 1, 2, 3 };
int[] second = first;
second[0] = 9;
Console.WriteLine(first[0]);`,
            o: ['9', '1', '0', 'Error'],
            a: 0,
            e: 'Arrays are reference types: both variables point at the same array.'
          },
          { k: 'mc', q: 'What type does «var x = 3.5;» give x?', o: ['double', 'decimal', 'float', 'var'], a: 0, e: 'A number with a decimal point and no suffix is a double; var takes that type.' }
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

Raw string literals (C# 11): «"""…"""» keep quotes and newlines as-is.

### Comparisons and logic
~~~csharp
int white = 1500, black = 1620;
bool closeGame = Math.Abs(white - black) < 200;   // True
bool upset = white < black && closeGame;          // && = and, || = or, ! = not
Console.WriteLine(upset);                         // True

var sb = new System.Text.StringBuilder();
sb.Append("e4 ").Append("e5 ").Append("Nf3");
Console.WriteLine(sb.ToString());                 // e4 e5 Nf3
~~~

«x++» gives the old value and then adds one; «++x» adds one first.`,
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
          { k: 'fill', q: 'Fill the prefix that enables {name} interpolation.', code: 'Console.WriteLine(___"Hi {name}");', a: ['$'], e: 'The $ prefix.' },
          {
            k: 'bug',
            code: R`string piece = "bishop";
int n = piece.Length();
Console.WriteLine(n);`,
            a: 2,
            e: 'Length is a property, not a method, so it has no brackets (error CS1955).',
            fix: 'int n = piece.Length;'
          },
          {
            k: 'out',
            code: R`int a = 5;
int b = a++;
int c = ++a;
Console.WriteLine($"{a} {b} {c}");`,
            o: ['7 5 7', '7 6 7', '6 5 6', '7 5 6'],
            a: 0,
            e: 'a++ gives 5 then a becomes 6; ++a makes a 7 and gives 7.'
          },
          { k: 'mc', q: 'What is 17 % 5?', o: ['2', '3', '3.4', '12'], a: 0, e: '% gives the remainder: 17 = 3 × 5 + 2.' }
        ],
        p: { task: 'Print "1h 35m" for 95 minutes using / and % with interpolation.' }
      },
      {
        t: 'Printing and formatting output',
        b: R`
«Console.WriteLine» prints and then moves to a new line. «Console.Write» prints without the line break, so the next output continues on the same line.

~~~csharp
Console.Write("e4 ");
Console.Write("e5 ");
Console.WriteLine("Nf3");     // e4 e5 Nf3
Console.WriteLine();          // an empty line
~~~

### Interpolation with alignment and formats
Inside «$"…"» you can add an **alignment** after a comma and a **format** after a colon:

~~~csharp
string[] names = { "Ada", "Boris" };
int[] points = { 7, 12 };
for (int i = 0; i < names.Length; i++)
    Console.WriteLine($"{names[i],-6}|{points[i],3}");
// Ada   |  7
// Boris | 12

Console.WriteLine($"{7:D3}");      // 007  (at least 3 digits)
Console.WriteLine($"{255:X}");     // FF   (hexadecimal)
~~~

A positive alignment pads on the left (right-aligns); a negative one pads on the right.

### Escape sequences and special strings
- «\n» new line, «\t» tab, «\"» a quote, «\\» a backslash.
- A **verbatim** string «@"C:\games\new"» treats backslashes as plain characters.
- A **raw** string literal starts and ends with three quotes and keeps everything inside exactly as written.

~~~csharp
Console.WriteLine("Move:\t\"e4\"");     // Move:   "e4"  (a tab before the quote)
Console.WriteLine(@"C:\games\new");     // C:\games\new
Console.WriteLine("Rook".PadLeft(6, '.'));   // ..Rook
~~~

### A word about culture
Numbers with decimals and dates are printed using the computer's **culture** (language and region settings). «3.5» may appear as «3,5» in Germany. For files and data that machines read, format with «CultureInfo.InvariantCulture».`,
        m: ['Forgetting the «$» so the braces are printed literally.', R`Using a single backslash in a normal string path such as «"C:\new"», where «\n» becomes a new line. Use «@"…"» or a doubled backslash.`, 'Assuming numbers with decimals look the same on every computer. They follow the culture settings.'],
        s: 'Write prints without a newline and WriteLine with one. Interpolation supports alignment ({x,5} or {x,-5}) and formats ({n:D3}, {n:X}). Use escape sequences, verbatim @"…" strings or raw strings, and remember that decimals and dates follow the culture.',
        q: [
          {
            k: 'out',
            code: R`Console.Write("a");
Console.Write("b");
Console.WriteLine("c");
Console.Write("d");`,
            o: ['abc\nd', 'a\nb\nc\nd', 'abcd', 'abc d'],
            a: 0,
            e: 'Write keeps the same line; only WriteLine ends it.'
          },
          {
            k: 'out',
            code: R`Console.WriteLine($"[{7,3}]");
Console.WriteLine($"[{7:D3}]");`,
            o: ['[  7]\n[007]', '[7  ]\n[007]', '[007]\n[  7]', '[7]\n[7]'],
            a: 0,
            e: ',3 pads to width 3 on the left; :D3 pads with zeros to 3 digits.'
          },
          { k: 'mc', q: 'What does «{name,-8}» do inside an interpolated string?', o: ['Left-aligns name in a column 8 characters wide', 'Cuts name to 8 characters', 'Subtracts 8', 'Prints name 8 times'], a: 0, e: 'A negative alignment pads on the right, so the text sits on the left.' },
          { k: 'mc', q: 'Why might «Console.WriteLine(3.5)» print «3,5»?', o: ['The computer\'s culture uses a comma as the decimal separator', 'It is a bug in .NET', 'Because 3.5 is a decimal', 'Because WriteLine rounds'], a: 0, e: 'Number formatting follows the current culture unless you choose InvariantCulture.' },
          { k: 'fill', q: 'Make the backslashes plain characters (a verbatim string).', code: R`string path = ___"C:\games\new";`, a: ['@'], e: 'The @ prefix makes a verbatim string.' },
          {
            k: 'bug',
            code: R`string player = "Ada";
int rating = 2810;
Console.WriteLine("{player} is rated {rating}");`,
            a: 3,
            e: 'Without the $ prefix the braces are printed as plain text instead of the values.',
            fix: 'Console.WriteLine($"{player} is rated {rating}");'
          }
        ],
        p: { task: 'Print a small score table for three players with names left-aligned in 8 columns and scores right-aligned in 4 columns.', code: R`string[] names = { "Ada", "Boris", "Chen" };
int[] scores = { 7, 12, 9 };
// print one row per player` }
      },
      {
        t: 'Reading input from the console',
        b: R`
«Console.ReadLine()» waits for the user to type a line and press Enter, then gives you that line as a string.

~~~csharp
Console.Write("Your name: ");
string? name = Console.ReadLine();
Console.WriteLine($"Welcome to the club, {name}!");
~~~

The type is «string?» (string *or null*). ReadLine returns «null» when there is no more input, for example when input comes from a file that has ended. The compiler reminds you to handle that.

### Turning text into numbers
Everything typed is text. Convert it with «int.TryParse», which never crashes: it returns «true» or «false» and puts the number in an «out» variable.

~~~csharp
Console.Write("Your rating: ");
string? input = Console.ReadLine();

if (int.TryParse(input, out int rating))
{
    Console.WriteLine($"Next goal: {rating + 100}");
}
else
{
    Console.WriteLine("That is not a whole number.");
}
~~~

«int.Parse» also converts text, but it **throws** a «FormatException» on input like «abc». Use it only when you are sure the text is valid.

### Cleaning input
~~~csharp
string move = (Console.ReadLine() ?? "").Trim().ToLower();
if (move == "resign")
    Console.WriteLine("Game over.");
~~~

«?? ""» swaps a null for an empty string, «Trim» removes spaces at both ends, and «ToLower» ignores capital letters.

### Command-line arguments
Top-level programs can read the words typed after «dotnet run --» through «args»:

~~~csharp
// dotnet run -- e4 e5
Console.WriteLine(args.Length);   // 2
Console.WriteLine(args[0]);       // e4
~~~`,
        m: ['Using int.Parse on user input and crashing when someone types a letter. Use TryParse.', 'Forgetting that ReadLine can return null; use «?? ""» or check for null.', 'Comparing «"Resign"» with «"resign"» without trimming or lowering the case first.'],
        s: 'Console.ReadLine returns a string? line; convert it with int.TryParse, clean it with Trim and ToLower, and replace null with ?? "". Command-line words arrive in args.',
        q: [
          { k: 'mc', q: 'What type does «Console.ReadLine()» return?', o: ['string? (text, or null at end of input)', 'int', 'char', 'bool'], a: 0, e: 'Input is always text; null means no more input.' },
          { k: 'mc', q: 'What does «int.TryParse("abc", out int n)» return?', o: ['false, and n is 0', 'true, and n is 0', 'It throws FormatException', 'null'], a: 0, e: 'TryParse reports failure with false instead of throwing.' },
          {
            k: 'out',
            code: R`string text = "  Resign ";
string move = text.Trim().ToLower();
Console.WriteLine(move == "resign");`,
            o: ['True', 'False', 'resign', 'Error'],
            a: 0,
            e: 'Trim removes the spaces and ToLower makes "resign", so the comparison is True.'
          },
          { k: 'fill', q: 'Read one line typed by the user.', code: R`string? line = Console.___();`, a: ['ReadLine'], e: 'Console.ReadLine reads up to Enter.' },
          {
            k: 'bug',
            code: R`Console.Write("Rating: ");
string? input = Console.ReadLine();
int rating = input;
Console.WriteLine(rating + 100);`,
            a: 3,
            e: 'A string cannot be stored in an int. Convert it first, for example with int.Parse or TryParse.',
            fix: 'int rating = int.Parse(input ?? "0");'
          },
          {
            k: 'out',
            code: R`bool ok = int.TryParse("42", out int n);
Console.WriteLine(ok);
Console.WriteLine(n + 1);`,
            o: ['True\n43', 'False\n0', 'True\n421', '42\n43'],
            a: 0,
            e: '"42" is a valid number, so TryParse returns True and n is 42.'
          }
        ],
        p: { task: 'Ask for two players\' ratings and print who is higher rated. If either input is not a number, print a friendly message instead of crashing.', code: R`Console.Write("White rating: ");
string? w = Console.ReadLine();
// your code here` }
      },
      {
        t: 'Comments and reading error messages',
        b: R`
### Comments
Comments are notes for people; the compiler ignores them.

~~~csharp
// A single-line comment.
int depth = 4;   // a comment at the end of a line

/* A block comment
   can cover several lines. */

Console.WriteLine(Pieces.Value('Q'));   // 9

static class Pieces
{
    /// <summary>Returns the value of a piece in pawns.</summary>
    public static int Value(char piece) => piece == 'Q' ? 9 : 1;
}
~~~

Comments that start with «///» are **XML documentation comments**. Editors show them as tooltips when you use the method. Good comments explain *why*, not what the code obviously does.

### Three kinds of problems
**Compile-time errors** stop the build. Each has a code that starts with «CS», plus the file, line and column:

~~~text
Program.cs(3,30): error CS1002: ; expected
Program.cs(5,9): error CS0103: The name 'ratng' does not exist in the current context
Program.cs(7,14): error CS0029: Cannot implicitly convert type 'string' to 'int'
~~~

Read them from the top: the first error often causes the others. «(3,30)» means line 3, column 30. You can search the code (for example "CS0103") online for a full explanation.

**Warnings** (such as «CS8602: Dereference of a possibly null reference») do not stop the build, but they usually point at a real risk.

**Runtime exceptions** happen while the program runs:

~~~csharp
int games = 0;
int wins = 10;
Console.WriteLine(wins / games);
~~~

~~~text
Unhandled exception. System.DivideByZeroException: Attempted to divide by zero.
   at Program.<Main>$(String[] args) in Program.cs:line 3
~~~

The first line names the exception type and message; the lines below (the **stack trace**) show where it happened.

### A debugging habit
When something is wrong, read the first error slowly, go to that exact line, and check spelling, semicolons, brackets and types.`,
        m: ['Fixing the last error in the list first. Start with the first one; later errors are often side effects.', 'Ignoring warnings. Nullable warnings in particular often predict a crash.', 'Writing comments that repeat the code instead of explaining the reason behind it.'],
        s: 'Use //, /* */ and /// comments. Compile errors have CS codes with a line and column; warnings flag risks; runtime exceptions print a type, message and stack trace. Fix the first error first.',
        q: [
          {
            k: 'out',
            code: R`// Console.WriteLine("A");
Console.WriteLine("B"); // Console.WriteLine("C");
/* Console.WriteLine("D"); */`,
            o: ['B', 'A\nB', 'B\nC', 'B\nC\nD'],
            a: 0,
            e: 'Everything after // on a line, and everything between /* and */, is ignored.'
          },
          { k: 'mc', q: 'In «Program.cs(5,9): error CS0103», what does «(5,9)» mean?', o: ['Line 5, column 9', '5 errors, 9 warnings', 'Version 5.9', 'Lines 5 to 9'], a: 0, e: 'The compiler gives the line and column of the problem.' },
          { k: 'mc', q: 'Which error code means a name (such as a misspelt variable) does not exist?', o: ['CS0103', 'CS1002', 'CS0029', 'CS8602'], a: 0, e: 'CS0103: The name does not exist in the current context.' },
          { k: 'fill', q: 'Start an XML documentation comment.', code: R`___ <summary>Scores a position.</summary>`, a: ['///'], e: 'Three slashes start a documentation comment.' },
          {
            k: 'bug',
            code: R`int moves = 40;
int captures = 5;
Console.WriteLine(moves + captres);`,
            a: 3,
            e: '«captres» is misspelt, so the compiler reports CS0103: the name does not exist.',
            fix: 'Console.WriteLine(moves + captures);'
          },
          { k: 'mc', q: 'Which exception does integer division by a zero variable throw?', o: ['DivideByZeroException', 'FormatException', 'NullReferenceException', 'It prints Infinity'], a: 0, e: 'Integer division by zero throws; floating-point division gives Infinity instead.' }
        ],
        p: { task: 'Write a short program with three deliberate mistakes (a missing semicolon, a misspelt name, text stored in an int). Build it, read each CS error, and fix them one by one.' }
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
      },
      { k: 'mc', q: 'Who led the team that designed C#?', o: ['Anders Hejlsberg', 'James Gosling', 'Guido van Rossum', 'Bjarne Stroustrup'], a: 0, e: 'Hejlsberg also created Turbo Pascal and TypeScript.' },
      { k: 'mc', q: 'Which tool lets you run small C# programs in a web browser?', o: ['.NET Fiddle', 'NuGet', 'Roslyn analyzers', 'dotnet-counters'], a: 0, e: '.NET Fiddle (dotnetfiddle.net) is an online playground.' },
      {
        k: 'out',
        code: R`int total = 95;
Console.WriteLine($"{total / 60}h {total % 60}m");`,
        o: ['1h 35m', '1h 95m', '2h 35m', '1.58h 35m'],
        a: 0,
        e: '95 / 60 is 1 (integer division) and 95 % 60 is 35.'
      },
      {
        k: 'out',
        code: R`string s = "rook";
Console.WriteLine(s.Length + s.ToUpper());`,
        o: ['4ROOK', '4rook', 'ROOK4', 'Error'],
        a: 0,
        e: 'Length is 4; adding a string joins them as text.'
      },
      {
        k: 'out',
        code: R`Console.Write("1");
Console.WriteLine("2");
Console.WriteLine($"[{"ab",-4}]");`,
        o: ['12\n[ab  ]', '1\n2\n[ab  ]', '12\n[  ab]', '12\n[ab]'],
        a: 0,
        e: 'Write stays on the line; -4 left-aligns "ab" in four characters.'
      },
      { k: 'fill', q: 'Create a new console project in a folder called Board.', code: R`dotnet new ___ -o Board`, a: ['console'], e: '«console» is the template name.' },
      { k: 'fill', q: 'Store an exact money amount (fill the type).', code: R`___ prize = 99.95m;`, a: ['decimal', 'var'], e: 'The m suffix makes a decimal literal.' },
      {
        k: 'bug',
        code: R`string? line = "12";
if (int.TryParse(line, int n))
    Console.WriteLine(n * 2);`,
        a: 2,
        e: 'The second argument must be marked «out» so TryParse can fill it.',
        fix: 'if (int.TryParse(line, out int n))'
      },
      {
        k: 'bug',
        code: R`string piece = "Queen";
Console.Writeline(piece);`,
        a: 2,
        e: 'C# is case-sensitive: the method is WriteLine with a capital L.',
        fix: 'Console.WriteLine(piece);'
      },
      { k: 'mc', q: 'What do compile errors such as CS1002 do?', o: ['Stop the program from being built', 'Appear only while the program runs', 'Are harmless hints', 'Delete the file'], a: 0, e: 'Errors must be fixed before the build succeeds; warnings do not stop it.' },
      { k: 'mc', q: 'What is «x» after «var x = "8";»?', o: ['A string', 'An int', 'A char', 'Untyped'], a: 0, e: 'var takes the type of the value on the right, here string.' }
    ]
  });
})();
