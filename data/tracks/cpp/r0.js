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
          { k: 'fill', q: 'Include the header for std::cout.', code: '#include <___>', a: ['iostream'], e: '<iostream> provides cout and cin.' }
        ],
        p: { task: 'Compile and run hello.cpp with -std=c++20, then print your name with std::format.' }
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
          { k: 'mc', q: 'How do you compare two std::string values?', o: ['«a == b»', '«strcmp(a, b)»', '«a.equals(b)»', '«&a == &b»'], a: 0, e: 'std::string overloads ==.' }
        ],
        p: { task: 'Declare a player name, rating and a reference to the rating; update the rating through the reference and print it.' }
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
          { k: 'fill', q: 'Read a full line into name.', code: 'std::___(std::cin, name);', a: ['getline'], e: 'std::getline reads up to the newline.' }
        ],
        p: { task: 'Ask for a player name and rating, then print "<name> needs <2000 - rating> points to reach 2000".' }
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
      { k: 'mc', q: 'Which keyword asks the compiler to deduce a variable\'s type?', o: ['auto', 'var', 'let', 'deduce'], a: 0, e: 'auto.' }
    ]
  });
})();
