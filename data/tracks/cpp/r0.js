/* C++ — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('cpp', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Your first C++ program',
        b: R`
C++ is C's powerful descendant: just as fast, with classes, templates and a huge standard library. Game engines, browsers and trading systems run on it.

~~~cpp
#include <iostream>

int main() {
    std::cout << "Hello, World!\n";
    std::cout << 2 + 3 << '\n';     // 5
    return 0;
}
~~~

«std::cout» is the standard output stream and «<<» sends values into it. «std::» means the name lives in the **standard namespace**.

~~~bash
g++ -std=c++20 -Wall -Wextra hello.cpp -o hello
./hello
~~~

Modern C++ (C++20 and C++23) even has «std::format» and «std::print»:
~~~cpp
#include <format>
std::cout << std::format("{} is rated {}\n", "Ada", 2810);
~~~`,
        m: ['Forgetting «std::» (or writing «using namespace std;» in headers, which pollutes every file that includes them).', 'Missing semicolons.', 'Compiling as C (gcc) instead of C++ (g++).'],
        s: 'C++ programs start at main, print with std::cout << value, and are compiled with g++ or clang++ using a modern standard flag like -std=c++20.',
        q: [
          { k: 'out', code: 'std::cout << "e" << 4 << \'\\n\';', o: ['e4', 'e 4', '"e"4', 'Error'], a: 0, e: 'Each << appends to the output with no spaces.' },
          { k: 'mc', q: 'What does «std::» refer to?', o: ['The standard library namespace', 'A pointer', 'A comment style', 'A compiler flag'], a: 0, e: 'Standard library names live in namespace std.' },
          { k: 'fill', q: 'Include the header for std::cout.', code: '#include <___>', a: ['iostream'], e: '<iostream> provides cout and cin.' },
          { k: 'mc', q: 'Where does every C++ program start running?', o: ['In the function «main»', 'At the first «#include»', 'In a function called «start»', 'At the last line of the file'], a: 0, e: 'The operating system calls «main»; everything else is called from there.' },
          {
            k: 'bug',
            code: R`#include <iostream>
int main() {
    std::cout << "Check!\n"
    return 0;
}`,
            a: 3,
            e: 'Every statement must end with a semicolon. The compiler reports "expected \';\'".',
            fix: '    std::cout << "Check!\\n";'
          }
        ],
        p: { task: 'Compile and run hello.cpp with -std=c++20, then print your name with std::format.' }
      },
      {
        t: 'C++ today: compilers and toolchains',
        b: R`
Bjarne Stroustrup began C++ in 1979 as "C with Classes" at Bell Labs. It was renamed C++ in 1983 and became an ISO standard in 1998. Since C++11 a new version arrives every three years: C++14, C++17, C++20, C++23, and C++26, finished by the committee in 2026 and awaiting ISO publication, is next.

### Where C++ is used today
- **Games** — Unreal Engine and most big console games.
- **Browsers** — Chrome and Firefox are largely C++.
- **Finance** — low-latency trading systems.
- **Tools and systems** — compilers (LLVM), databases, Adobe's creative apps.
- **Chess engines** — Stockfish, the strongest engine in the world, is written in C++.

### Compilers
C++ is **compiled**: a compiler turns your text into a machine-code program before it runs. The three big compilers are:
- **GCC** — command «g++», standard on Linux.
- **Clang** — command «clang++», the default on macOS.
- **MSVC** — Microsoft's compiler, part of Visual Studio on Windows.

~~~bash
# macOS: installs clang++
xcode-select --install
# Ubuntu / Debian: installs g++
sudo apt install g++
# check what you have
g++ --version
clang++ --version
~~~

No install? [Compiler Explorer](https://godbolt.org) compiles C++ right in your browser.

### Which standard am I using?
The macro «__cplusplus» holds a number for the language version. Ask for one with «-std=c++20».

~~~cpp
#include <iostream>

int main() {
    std::cout << "Standard: " << __cplusplus << '\n';   // 202002 with -std=c++20
#if __cplusplus >= 202002L
    std::cout << "C++20 features are on\n";
#endif
}
~~~

### From source to program
Building happens in three steps:
1. The **preprocessor** handles lines starting with «#» (like «#include»).
2. The **compiler** turns each «.cpp» file into an object file.
3. The **linker** joins object files and libraries into one program.

~~~cpp
// square.cpp — compile with: clang++ -std=c++20 square.cpp -o square
#include <iostream>

int main() {
    int side = 8;
    std::cout << side * side << " squares\n";   // 64 squares
}
~~~`,
        m: ['Forgetting «-std=c++20» on older compilers, which may default to an old standard and reject modern code.', 'Running «./hello» before compiling again — you run the old program, not your edited code.', 'Thinking C++ runs line by line like Python; nothing runs until the whole file compiles.'],
        s: 'C++ is a compiled language used in games, browsers, finance and engines like Stockfish. GCC (g++), Clang (clang++) and MSVC are the main compilers; building means preprocessing, compiling and linking.',
        q: [
          { k: 'mc', q: 'Who created C++?', o: ['Bjarne Stroustrup', 'Guido van Rossum', 'Dennis Ritchie', 'James Gosling'], a: 0, e: 'Stroustrup started "C with Classes" at Bell Labs in 1979. Ritchie created C.' },
          { k: 'mc', q: 'Which of these is a C++ compiler command?', o: ['clang++', 'javac', 'pip', 'node'], a: 0, e: 'clang++ (and g++) compile C++. javac is Java, pip installs Python packages, node runs JavaScript.' },
          { k: 'out', code: R`std::cout << (__cplusplus >= 202002L ? "C++20 or later" : "older") << '\n';`, o: ['C++20 or later', 'older', '202002', 'Error'], a: 0, e: 'Compiled with -std=c++20, «__cplusplus» is 202002, so the condition is true.' },
          { k: 'fill', q: 'Ask g++ to use the C++20 standard.', code: 'g++ -std=___ hello.cpp -o hello', a: ['c++20', 'gnu++20'], e: '«-std=c++20» selects C++20 («gnu++20» adds GNU extensions).' },
          { k: 'mc', q: 'What does the linker do?', o: ['Joins object files and libraries into one program', 'Checks your spelling', 'Runs the program', 'Downloads libraries'], a: 0, e: 'Compiling makes object files; linking combines them into an executable.' },
          {
            k: 'bug',
            code: R`#include <iostream>
int Main() {
    std::cout << "Ready\n";
    return 0;
}`,
            a: 2,
            e: 'C++ is case-sensitive. There is no «main», so the linker fails with an undefined symbol.',
            fix: 'int main() {'
          }
        ],
        p: {
          task: 'Install a compiler (or open Compiler Explorer), then compile and run a program that prints the value of «__cplusplus» with and without «-std=c++20».',
          code: R`#include <iostream>

int main() {
    std::cout << __cplusplus << '\n';
}`
        }
      },
      {
        t: 'Comments and program structure',
        b: R`
Every C++ program has the same skeleton. Let us label each part:

~~~cpp
#include <iostream>   // 1. preprocessor directive: bring in the I/O library

// 2. main is where the program starts
int main() {          // 3. "int" means main returns a whole number
    std::cout << "White to move\n";   // 4. a statement ends with ;
    return 0;         // 5. 0 tells the system "all went well"
}                     // 6. braces { } group statements into a block
~~~

### Comments
Comments are notes for humans. The compiler ignores them.
- «//» comments run to the end of the line.
- «/* … */» comments can span several lines, but they **cannot be nested**.

~~~cpp
#include <iostream>

/*
   Prints the first move of the Italian Game.
   Written for the Pawn rank.
*/
int main() {
    std::cout << "1. e4 e5\n";          // the first move pair
    // std::cout << "2. Nf3\n";         // switched off for now
    std::cout << "Done" << std::endl;   // endl = newline + flush
}
~~~

### Small rules that matter
- C++ is **case-sensitive**: «Main» and «main» are different names.
- Spaces and line breaks between tokens do not matter, so indent for readers.
- Inside «main», «return 0;» is optional — falling off the end returns 0.
- «'\n'» and «std::endl» both end a line; «'\n'» is faster because it does not force a flush.`,
        m: ['Nesting «/* */» comments — the first «*/» ends the comment and the rest becomes broken code.', 'Putting a semicolon after «#include <iostream>»; preprocessor lines do not take one.', 'Commenting what the code does instead of why it does it.'],
        s: 'A program is #include lines, then main with statements ending in semicolons, grouped by braces. Use // and /* */ comments (not nested) to explain why.',
        q: [
          {
            k: 'out',
            code: R`// std::cout << "hidden\n";
std::cout << "shown\n"; /* std::cout << "also hidden\n"; */`,
            o: ['shown', 'hidden\nshown', 'shown\nalso hidden', 'Error'],
            a: 0,
            e: 'Both other print statements are inside comments, so only "shown" runs.'
          },
          { k: 'mc', q: 'What does «#include <iostream>» do?', o: ['Pastes in the declarations from the iostream header before compiling', 'Downloads a library from the internet', 'Starts the program', 'Prints a message'], a: 0, e: 'The preprocessor copies the header text into your file.' },
          { k: 'fill', q: 'Start a comment that can span several lines.', code: '___ engine settings\n   depth = 12 */', a: ['/*'], e: 'Block comments start with /* and end with */.' },
          { k: 'mc', q: 'What does «return 0;» at the end of main mean?', o: ['The program finished successfully', 'The program printed zero', 'The program crashed', 'Start again from the top'], a: 0, e: 'An exit code of 0 means success; other values signal errors.' },
          {
            k: 'out',
            code: R`std::cout << "a" << std::endl << "b\n";`,
            o: ['a\nb', 'ab', 'a b', 'aendlb'],
            a: 0,
            e: 'std::endl writes a newline (and flushes), so "b" appears on the next line.'
          },
          {
            k: 'bug',
            code: R`#include <iostream>
int main() {
    /* rating /* old value */ new value */
    std::cout << 1500 << '\n';
}`,
            a: 3,
            e: 'Block comments do not nest. The first «*/» ends the comment, leaving «new value */» as broken code.',
            fix: '    /* rating (old value) new value */'
          }
        ],
        p: {
          task: 'Take a small program and add a header comment explaining what it does, plus one comment that explains *why* a line exists.',
          code: R`#include <iostream>

int main() {
    int moves = 40;
    std::cout << moves * 2 << '\n';
}`
        }
      },
      {
        t: 'Variables, types and auto',
        b: R`
~~~cpp
int rating = 1450;
double winRate = 0.62;
bool isChampion = false;
char file = 'e';
std::string player = "Ada";         // #include <string>
auto opening = std::string{"Sicilian"}; // auto deduces the type
const int boardSize = 8;            // read-only
constexpr int squares = 8 * 8;      // computed at compile time

int moves{10};                      // brace initialisation
// int bad{3.7};                    // ❌ narrowing is a compile error with braces
~~~

### References
A **reference** is another name for an existing variable:
~~~cpp
int score = 10;
int& alias = score;
alias += 5;          // score is now 15
~~~

### Strings
«std::string» manages its own memory: «s.size()», «s + "!"», «s.substr(1, 3)», «s.find("ee")». Compare with «==» — it compares the text (unlike C).`,
        m: ['Using C strings (char*) when std::string would be safer.', 'Uninitialised local variables.', 'Narrowing conversions hidden by «=» initialisation.'],
        s: 'C++ has the C types plus std::string, auto deduction, const/constexpr and references; brace initialisation prevents narrowing.',
        q: [
          {
            k: 'out',
            code: R`int a = 3;
int& r = a;
r = 7;
std::cout << a << '\n';`,
            o: ['7', '3', '10', 'Error'],
            a: 0,
            e: 'r is another name for a.'
          },
          { k: 'mc', q: 'What does «constexpr» mean?', o: ['The value can be computed at compile time', 'The variable is on the heap', 'It is a pointer', 'It is mutable'], a: 0, e: 'constexpr values are known during compilation.' },
          { k: 'mc', q: 'How do you compare two std::string values?', o: ['«a == b»', '«strcmp(a, b)»', '«a.equals(b)»', '«&a == &b»'], a: 0, e: 'std::string overloads ==.' },
          { k: 'fill', q: 'Make boardSize read-only.', code: '___ int boardSize = 8;', a: ['const', 'constexpr'], e: 'const (or constexpr) stops the value from changing after initialisation.' },
          {
            k: 'out',
            code: R`auto x = 7 / 2;
auto y = 7 / 2.0;
std::cout << x << ' ' << y << '\n';`,
            o: ['3 3.5', '3.5 3.5', '3 3', '4 3.5'],
            a: 0,
            e: 'auto deduces int for 7 / 2 (integer division) and double for 7 / 2.0.'
          },
          {
            k: 'bug',
            code: R`const int boardSize = 8;
boardSize = 10;
std::cout << boardSize << '\n';`,
            a: 2,
            e: 'You cannot assign to a const variable; the compiler rejects line 2.',
            fix: 'int biggerBoard = 10;   // use a new variable instead'
          }
        ],
        p: { task: 'Declare a player name, rating and a reference to the rating; update the rating through the reference and print it.' }
      },
      {
        t: 'Numbers in depth: integers, floats and casts',
        b: R`
C++ gives you several number types. Picking the right one is like picking the right piece for the job.

### Integer types
- «int» — the everyday whole number, usually 32 bits (about ±2.1 billion).
- «long long» — at least 64 bits, for big counts.
- «unsigned» types hold only zero and positive values.
- «std::size_t» — the type of sizes, like «s.size()».
- «std::int64_t», «std::uint8_t» … — exact widths, from «<cstdint>».

~~~cpp
#include <cstdint>
#include <iostream>
#include <limits>

int main() {
    std::int64_t positions = 1'000'000'000'000;   // ' separates digits (C++14)
    std::cout << positions << '\n';               // 1000000000000
    std::cout << std::numeric_limits<int>::max() << '\n';   // 2147483647 on common systems
    std::cout << sizeof(int) << " bytes\n";       // 4 bytes on common systems
}
~~~

### Floating-point
«double» stores decimals with about 15–16 significant digits; «float» has about 7. Decimals are approximate: «0.1 + 0.2» is not exactly «0.3».

### Converting with static_cast
«static_cast<T>(value)» converts on purpose. Converting a decimal to an integer **truncates** toward zero.

~~~cpp
#include <cmath>
#include <iostream>

int main() {
    double avg = 1847.6;
    int shown = static_cast<int>(avg);            // 1847 (truncated)
    long rounded = std::lround(avg);              // 1848 (rounded)
    std::cout << shown << ' ' << rounded << '\n';
    std::cout << std::sqrt(64.0) << ' ' << std::pow(2, 10) << '\n';   // 8 1024
}
~~~

### Overflow
Going past the largest «int» is **undefined behaviour** — the program may do anything. Unsigned numbers instead wrap around: «0u - 1» becomes the largest unsigned value. Choose types big enough for your data.`,
        m: ['Dividing two ints and expecting a decimal: «7 / 2» is 3.', 'Comparing doubles with «==» after arithmetic — check that the difference is tiny instead.', 'Mixing signed and unsigned numbers in comparisons: «-1 < v.size()» can be false.'],
        s: 'Use int for everyday whole numbers, fixed-width types from <cstdint> when size matters, double for decimals, and static_cast for deliberate conversions. Signed overflow is undefined; unsigned wraps.',
        q: [
          {
            k: 'out',
            code: R`std::cout << static_cast<int>(3.99) << ' ' << static_cast<int>(-3.99) << '\n';`,
            o: ['3 -3', '4 -4', '3 -4', '4 -3'],
            a: 0,
            e: 'Converting to int truncates toward zero, it does not round.'
          },
          { k: 'mc', q: 'Which header provides «std::int64_t»?', o: ['«<cstdint>»', '«<iostream>»', '«<string>»', '«<int64>»'], a: 0, e: 'Fixed-width integer types live in <cstdint>.' },
          { k: 'fill', q: 'Print the largest int value.', code: 'std::cout << std::___<int>::max() << \'\\n\';', a: ['numeric_limits'], e: 'std::numeric_limits<T> (from <limits>) describes each number type.' },
          { k: 'mc', q: 'What does «1\'000\'000» mean in C++14 and later?', o: ['One million — the quotes just separate digits', 'A character literal', 'Three numbers', 'A compile error'], a: 0, e: 'Digit separators make long numbers readable and do not change the value.' },
          {
            k: 'out',
            code: R`unsigned int u = 0;
u = u - 1;
std::cout << (u > 100) << '\n';`,
            o: ['1', '0', '-1', 'Error'],
            a: 0,
            e: 'Unsigned arithmetic wraps: 0 - 1 becomes the largest unsigned value, which is greater than 100, so true prints as 1.'
          },
          {
            k: 'bug',
            code: R`int wins = 7, games = 10;
double rate = wins / games;
std::cout << rate << '\n';   // expected 0.7`,
            a: 2,
            e: 'wins / games is integer division (0) before it is stored in the double.',
            fix: 'double rate = static_cast<double>(wins) / games;'
          }
        ],
        p: {
          task: 'Read a total score and number of games, then print the average both truncated with static_cast<int> and rounded with std::lround.',
          code: R`#include <cmath>
#include <iostream>

int main() {
    int total = 23, games = 4;
    double avg = static_cast<double>(total) / games;
    std::cout << static_cast<int>(avg) << ' ' << std::lround(avg) << '\n';
}`
        }
      },
      {
        t: 'Operators and input',
        b: R`
~~~cpp
int x = 17;
std::cout << x / 5 << ' ' << x % 5 << '\n';   // 3 2
x += 3; ++x;                                    // 21
double half = 7 / 2.0;                          // 3.5

std::string piece = "queen";
std::cout << piece.size() << ' ' << piece[0] << '\n';   // 5 q
for (char& c : piece) c = std::toupper(c);               // QUEEN (#include <cctype>)
~~~

### Reading input
~~~cpp
std::string name;
int age;
std::cout << "Name? ";
std::getline(std::cin, name);   // a whole line
std::cout << "Age? ";
std::cin >> age;                // one value
~~~

### Operator overloading
C++ lets your own types use operators — that is why «std::string» supports «+» and «==». You will write your own in the Rook rank.`,
        m: ['Mixing «cin >> x» and «getline» without clearing the leftover newline.', 'Integer division surprises.', 'Using «piece[10]» past the end (no bounds check; use «.at(10)» to get an exception).'],
        s: 'Arithmetic works like C; std::string has size(), indexing and more; read input with cin >> and getline.',
        q: [
          {
            k: 'out',
            code: R`std::string s = "knight";
std::cout << s.substr(1, 3) << '\n';`,
            o: ['nig', 'kni', 'night', 'ni'],
            a: 0,
            e: 'substr(pos, count): 3 characters from index 1.'
          },
          { k: 'mc', q: 'Which access checks bounds and throws std::out_of_range?', o: ['«s.at(i)»', '«s[i]»', '«*(s + i)»', '«s.get(i)»'], a: 0, e: 'at() is bounds-checked.' },
          { k: 'fill', q: 'Read a full line into name.', code: 'std::___(std::cin, name);', a: ['getline'], e: 'std::getline reads up to the newline.' },
          {
            k: 'out',
            code: R`int x = 5;
int y = x++ + 10;
std::cout << x << ' ' << y << '\n';`,
            o: ['6 15', '6 16', '5 15', '5 16'],
            a: 0,
            e: 'x++ uses the old value (5) in the expression, then increments x to 6.'
          },
          { k: 'mc', q: 'What does «std::cin >> rating;» do when the user types «1500 2000»?', o: ['Reads 1500 and leaves " 2000" waiting in the input', 'Reads both numbers', 'Reads the whole line as text', 'Fails immediately'], a: 0, e: '>> reads one value and stops at whitespace.' },
          {
            k: 'bug',
            code: R`int age;
std::cin >> age;
std::string name;
std::getline(std::cin, name);   // name is always empty!`,
            a: 4,
            e: 'cin >> leaves the newline in the input, so getline reads an empty line. Skip leading whitespace first with std::ws.',
            fix: 'std::getline(std::cin >> std::ws, name);'
          }
        ],
        p: { task: 'Ask for a player name and rating, then print "<name> needs <2000 - rating> points to reach 2000".' }
      },
      {
        t: 'Strings and characters',
        b: R`
A «char» holds one character in single quotes; a «std::string» holds text in double quotes.

### Building and searching strings
~~~cpp
#include <iostream>
#include <string>

int main() {
    std::string move = "Nf";
    move += '3';                          // add a char
    move = move + "+";                    // add text: "Nf3+"
    std::cout << move << ' ' << move.size() << '\n';   // Nf3+ 4

    std::size_t pos = move.find('3');     // 2
    if (move.find('x') == std::string::npos) std::cout << "not a capture\n";

    std::string rating = std::to_string(1500);   // number → text
    int value = std::stoi("2100");                // text → number
    std::cout << rating + "!" << ' ' << value + 1 << ' ' << pos << '\n';  // 1500! 2101 2
}
~~~

«find» returns the index of the first match, or the special value «std::string::npos» when there is none.

### Characters are small numbers
Each «char» is stored as a number (its character code), so you can do arithmetic with it. Letters «'a'» to «'h'» are consecutive, which is perfect for chess files.

~~~cpp
#include <cctype>
#include <iostream>

int main() {
    char file = 'a' + 4;                         // 'e'
    char rank = '1' + 3;                         // '4'
    std::cout << file << rank << '\n';           // e4
    std::cout << static_cast<char>(std::toupper(file)) << '\n';   // E
    std::cout << (std::isdigit(rank) ? "digit" : "letter") << '\n';  // digit
}
~~~

### Comparing
«==», «<» and friends compare strings letter by letter (like a dictionary): «"bishop" < "knight"» is true because «b» comes before «k».`,
        m: ['Adding two string literals: «"Hello, " + "World"» does not compile — at least one side must be a std::string.', 'Using double quotes for a char («"e"» is a string, «\'e\'» is a char).', 'Checking «find(...) == -1» instead of comparing with «std::string::npos».'],
        s: 'std::string supports +, +=, size, find (npos when missing), substr, to_string and stoi. Chars are small numbers, so «\'a\' + 4» is «\'e\'».',
        q: [
          {
            k: 'out',
            code: R`std::string sq;
sq += 'e';
sq += std::to_string(4);
std::cout << sq << ' ' << sq.size() << '\n';`,
            o: ['e4 2', 'e4 3', 'e 4 2', '101 2'],
            a: 0,
            e: 'One char plus the one-character string "4" makes "e4", size 2.'
          },
          {
            k: 'out',
            code: R`char f = 'a';
f += 3;
std::cout << f << '\n';`,
            o: ['d', 'c', '100', 'a3'],
            a: 0,
            e: 'Letters are consecutive codes: a, b, c, d.'
          },
          { k: 'mc', q: 'What does «s.find("Q")» return when there is no Q?', o: ['«std::string::npos»', '«-1» as an int', '«0»', 'It throws an exception'], a: 0, e: 'npos is a special huge size_t value meaning "not found".' },
          { k: 'fill', q: 'Turn the text "1500" into an int.', code: 'int r = std::___("1500");', a: ['stoi'], e: 'std::stoi converts a string to an int.' },
          { k: 'mc', q: 'Why is «"bishop" < "knight"» true?', o: ['Strings compare letter by letter and b comes before k', 'Shorter strings are always smaller', 'It compares memory addresses', 'Bishops are worth less'], a: 0, e: 'std::string comparison is lexicographic, like a dictionary.' },
          {
            k: 'bug',
            code: R`std::string name = "Ada";
std::string greeting = "Hello, " + "player ";
greeting += name;
std::cout << greeting << '\n';`,
            a: 2,
            e: 'Two string literals are plain char arrays and cannot be added with +.',
            fix: 'std::string greeting = std::string("Hello, ") + "player ";'
          }
        ],
        p: {
          task: 'Given a file letter and a rank number, build the square name (for example "g7") and print whether it is on the e-file.',
          code: R`#include <iostream>
#include <string>

int main() {
    char file = 'g';
    int rank = 7;
    std::string square = file + std::to_string(rank);
    std::cout << square << '\n';
}`
        }
      },
      {
        t: 'Reading compiler error messages',
        b: R`
Error messages look scary, but they follow a pattern. Read them like a chess notation: each part tells you *where* and *what*.

~~~cpp
#include <iostream>

int main() {
    int rating = 1500;
    std::cout << Rating << '\n';
}
~~~

Clang reports:

~~~text
game.cpp:5:18: error: use of undeclared identifier 'Rating'; did you mean 'rating'?
    5 |     std::cout << Rating << '\n';
      |                  ^~~~~~
~~~

- «game.cpp» — the file.
- «5:18» — line 5, column 18.
- «error:» — the program cannot be built. A «warning:» still builds but deserves attention.
- The message, often with a helpful hint.

### Habits that save time
1. **Fix the first error first.** One mistake can cause a cascade of later errors.
2. Look at the line *before* the reported one for missing «;» or «}».
3. Turn on warnings: «-Wall -Wextra». Many bugs show up as warnings.
4. Know the three kinds of failure: **compile errors** (syntax, types), **linker errors** ("undefined reference" / "Undefined symbols" — something was declared but never defined), and **runtime errors** (the program builds but crashes or prints wrong answers).

~~~cpp
#include <iostream>

int bonus(int rating);           // declared, never defined → linker error

int main() {
    int moves = 3.7;             // clang warns: implicit conversion from 'double' to 'int' changes value from 3.7 to 3
    std::cout << moves << '\n';  // 3
    // std::cout << bonus(5);    // uncommenting this gives a linker error
}
~~~

When a message is long (templates make long ones), search it for the first line containing «error:» and the line number in *your* file.`,
        m: ['Reading the last error first — later errors are often side-effects of the first.', 'Ignoring warnings because the program still compiles.', 'Confusing linker errors ("undefined reference") with syntax errors and staring at the wrong line.'],
        s: 'Messages give file:line:column, a kind (error or warning) and a description. Fix the first error first, enable -Wall -Wextra, and tell compile, linker and runtime errors apart.',
        q: [
          { k: 'mc', q: 'In «game.cpp:12:5: error: …», what is 12?', o: ['The line number', 'The column number', 'The number of errors', 'The error code'], a: 0, e: 'The format is file:line:column.' },
          { k: 'mc', q: 'The compiler prints 20 errors. Which should you fix first?', o: ['The first one', 'The last one', 'The longest one', 'Any — order does not matter'], a: 0, e: 'Later errors are often caused by the first.' },
          { k: 'mc', q: 'A message says "undefined reference to score()". What kind of error is it?', o: ['A linker error — score was declared but never defined', 'A syntax error', 'A runtime crash', 'A warning'], a: 0, e: 'The compiler accepted the call; the linker could not find the function body.' },
          { k: 'fill', q: 'Turn on the common set of warnings.', code: 'clang++ -std=c++20 ___ -Wextra game.cpp', a: ['-Wall'], e: '-Wall enables the most useful warnings; -Wextra adds more.' },
          {
            k: 'out',
            code: R`int x = 3.9;
std::cout << x << '\n';`,
            o: ['3', '3.9', '4', 'Error'],
            a: 0,
            e: 'This compiles (with a warning under -Wall); the decimal part is dropped.'
          },
          {
            k: 'bug',
            code: R`int rating = 1500;
std::cout << Rating << '\n';`,
            a: 2,
            e: 'Names are case-sensitive: «Rating» was never declared.',
            fix: 'std::cout << rating << \'\\n\';'
          }
        ],
        p: {
          task: 'Compile this program, read each error, and fix them one at a time starting from the first.',
          code: R`#include <iostream>

int main() {
    int moves = 10
    std::cout << Moves << '\n';
    return 0
}`
        }
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`int a = 7, b = 2;
std::cout << a / b << ' ' << static_cast<double>(a) / b << '\n';`,
        o: ['3 3.5', '3.5 3.5', '3 3', '4 3.5'],
        a: 0,
        e: 'Cast before dividing to get 3.5.'
      },
      { k: 'mc', q: 'Which keyword asks the compiler to deduce a variable\'s type?', o: ['auto', 'var', 'let', 'deduce'], a: 0, e: 'auto.' },
      { k: 'mc', q: 'Which of these is written in C++?', o: ['The Stockfish chess engine', 'Every website\'s CSS', 'Most Excel spreadsheets', 'Shell scripts'], a: 0, e: 'Stockfish, Unreal Engine, Chrome and LLVM are all C++ projects.' },
      {
        k: 'out',
        code: R`std::cout << "Rook" << '\n' << 5 << '\n';`,
        o: ['Rook\n5', 'Rook5', 'Rook 5', '"Rook"\n5'],
        a: 0,
        e: 'Each \'\\n\' ends a line.'
      },
      { k: 'fill', q: 'Name the function where the program starts.', code: 'int ___() {\n    return 0;\n}', a: ['main'], e: 'Every C++ program needs exactly one main.' },
      {
        k: 'bug',
        code: R`#include <iostream>
int main() {
    / print the opening move
    std::cout << "e4\n";
}`,
        a: 3,
        e: 'A line comment needs two slashes; one slash is the division operator.',
        fix: '    // print the opening move'
      },
      { k: 'mc', q: 'What type does the literal «2.5» have?', o: ['double', 'float', 'int', 'char'], a: 0, e: 'Decimal literals are double unless they end in f (2.5f is a float).' },
      {
        k: 'out',
        code: R`int x = 10;
x -= 3;
x *= 2;
std::cout << x % 4 << '\n';`,
        o: ['2', '14', '3', '0'],
        a: 0,
        e: '10 - 3 = 7, 7 * 2 = 14, 14 % 4 = 2.'
      },
      { k: 'fill', q: 'Print how many characters s holds.', code: 'std::cout << s.___() << \'\\n\';', a: ['size', 'length'], e: 'size() and length() both return the number of characters.' },
      {
        k: 'bug',
        code: R`int pawns = 8
int knights = 2;
std::cout << pawns + knights << '\n';`,
        a: 1,
        e: 'Line 1 is missing its semicolon (the compiler may point at line 2).',
        fix: 'int pawns = 8;'
      },
      {
        k: 'out',
        code: R`char c = 'B';
std::cout << static_cast<char>(c + 1) << static_cast<int>(c) << '\n';`,
        o: ['C66', 'B66', 'C67', 'CB'],
        a: 0,
        e: 'B + 1 is C; the character code of B is 66.'
      },
      { k: 'mc', q: 'The program compiles but prints the wrong answer. What kind of problem is it?', o: ['A runtime (logic) error', 'A syntax error', 'A linker error', 'A preprocessor error'], a: 0, e: 'Compile and link worked, so the mistake is in what the code does.' },
      {
        k: 'out',
        code: R`std::cout << std::stoi("42") + 1 << '\n';`,
        o: ['43', '421', '42', 'Error'],
        a: 0,
        e: 'stoi turns "42" into the number 42, then 1 is added.'
      },
      { k: 'mc', q: 'Which comment style may span several lines?', o: ['«/* … */»', '«//»', '«#»', '«--»'], a: 0, e: '// runs to the end of a line; /* */ can cover many lines (but cannot nest).' }
    ]
  });
})();
