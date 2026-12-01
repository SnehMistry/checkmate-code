/* C++ — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('cpp', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Structs and enum classes',
        b: R`
A «struct» bundles related values into one new type — a player has a name, a rating and maybe a title. Each value inside is a **member** (or field), reached with a dot.

~~~cpp
#include <iostream>
#include <string>

struct Player {
    std::string name;
    int rating = 1200;        // default member value
    bool titled = false;
};                            // note the semicolon!

int main() {
    Player a{"Ada", 2810, true};
    Player b{.name = "Bo", .rating = 1650};   // C++20 designated initialisers
    Player c{"Cy"};                           // rating 1200, titled false
    b.rating += 25;
    std::cout << a.name << ' ' << b.rating << ' ' << c.rating << '\n';   // Ada 1675 1200

    auto [name, rating, titled] = a;          // structured binding unpacks the members
    std::cout << name << (titled ? " (GM)" : "") << '\n';               // Ada (GM)
}
~~~

Designated initialisers («.name = …») must follow the order the members are declared in.

### enum class: a fixed set of named choices
An «enum class» gives names to a small set of values. Its names are **scoped** («Color::White») and do not silently turn into integers, which prevents mix-ups.

~~~cpp
#include <iostream>

enum class Color { White, Black };
enum class PieceType : char { Pawn = 'P', Knight = 'N', Bishop = 'B', Rook = 'R', Queen = 'Q', King = 'K' };

struct Piece {
    PieceType type;
    Color color;
};

Color opponent(Color c) { return c == Color::White ? Color::Black : Color::White; }

int main() {
    Piece p{PieceType::Knight, Color::White};
    std::cout << static_cast<char>(p.type) << '\n';             // N
    std::cout << (opponent(p.color) == Color::Black) << '\n';   // 1
    // int n = Color::White;                // error: no implicit conversion
    std::cout << static_cast<int>(Color::Black) << '\n';        // 1
}
~~~

«: char» after the enum name picks the **underlying type** that stores the values.`,
        m: ['Forgetting the semicolon after the closing brace of a struct.', 'Using a plain «enum» whose names leak into the surrounding scope and convert to int silently.', 'Writing designated initialisers out of declaration order.'],
        s: 'Structs group named members with optional defaults; initialise them with braces or designated initialisers and unpack them with structured bindings. enum class gives scoped, type-safe named values.',
        q: [
          {
            k: 'out',
            code: R`struct S { int a = 1; int b = 2; };
S s{5};
std::cout << s.a << s.b << '\n';`,
            o: ['52', '12', '55', '50'],
            a: 0,
            e: 'The first member gets 5; b keeps its default value of 2.'
          },
          {
            k: 'out',
            code: R`enum class Dir { North, East, South, West };
std::cout << static_cast<int>(Dir::South) << '\n';`,
            o: ['2', '3', '1', 'South'],
            a: 0,
            e: 'Enumerators count from 0: North 0, East 1, South 2.'
          },
          { k: 'mc', q: 'Given «enum class Color { White, Black };», how do you name White?', o: ['«Color::White»', '«White»', '«Color.White»', '«Color[0]»'], a: 0, e: 'enum class names are scoped, so you write the enum name and ::.' },
          { k: 'fill', q: 'Declare a type with two public members.', code: '___ Square { int file; int rank; };', a: ['struct'], e: 'A struct\'s members are public by default.' },
          { k: 'mc', q: 'What does «auto [n, r] = player;» do?', o: ['Copies the members of player into n and r (a structured binding)', 'Creates an array of two players', 'Captures player in a lambda', 'Is a syntax error'], a: 0, e: 'Structured bindings unpack structs, pairs and tuples.' },
          {
            k: 'bug',
            code: R`struct Square {
    int file;
    int rank;
}
Square e4{4, 3};`,
            a: 4,
            e: 'A struct definition must end with a semicolon after the closing brace.',
            fix: '};'
          }
        ],
        p: {
          task: 'Define a «struct Move { char fromFile; int fromRank; char toFile; int toRank; }» and a function that prints it as "e2-e4".',
          code: R`#include <iostream>

struct Move {
    char fromFile; int fromRank;
    char toFile;   int toRank;
};

void print(const Move& m) {
    // your code
}

int main() {
    print(Move{'e', 2, 'e', 4});
}`
        }
      },
      {
        t: 'Pointers and dynamic memory',
        b: R`
Every variable lives somewhere in memory, at an **address**. A **pointer** is a variable that stores an address.
- «&x» gives the address of x.
- «int* p» declares a pointer to an int.
- «*p» **dereferences** the pointer: it means "the thing p points at".
- «nullptr» means "points at nothing".

~~~cpp
#include <iostream>

int main() {
    int rating = 1500;
    int* p = &rating;          // p holds the address of rating
    *p += 100;                 // change rating through the pointer
    std::cout << rating << ' ' << *p << '\n';   // 1600 1600

    int* none = nullptr;       // points nowhere — never dereference it
    if (none == nullptr) std::cout << "no target\n";

    int& ref = rating;         // a reference: another name, never null, cannot be re-pointed
    ref = 1700;
    std::cout << *p << '\n';   // 1700
}
~~~

### Stack and heap
Local variables live on the **stack** and disappear at the end of their block. Memory from the **heap** stays until someone frees it. «new» asks for heap memory and «delete» gives it back — forget «delete» and you **leak**; use the memory after «delete» and you get undefined behaviour.

Modern C++ almost never writes «delete» by hand. Containers (vector, string) and **smart pointers** free memory for you.

~~~cpp
#include <iostream>
#include <memory>
#include <string>

struct Player { std::string name; int rating; };

int main() {
    // Old style: you must remember delete
    Player* raw = new Player{"Ada", 2810};
    std::cout << raw->name << '\n';      // Ada   (p->name means (*p).name)
    delete raw;

    // Modern style: unique_ptr deletes automatically
    auto owned = std::make_unique<Player>(Player{"Bo", 2765});
    std::cout << owned->rating << '\n';  // 2765
}   // owned's Player is freed here
~~~`,
        m: ['Dereferencing a null or uninitialised pointer.', 'Using memory after «delete» or returning the address of a local variable (dangling pointers).', 'Writing «new» without a matching «delete» — prefer «std::make_unique» or a container.'],
        s: 'A pointer stores an address: & takes one, * follows one, -> reaches members, nullptr means none. Heap memory from new must be deleted, so modern code uses containers and unique_ptr instead.',
        q: [
          {
            k: 'out',
            code: R`int a = 5;
int* p = &a;
*p = *p * 2;
std::cout << a << '\n';`,
            o: ['10', '5', 'an address', 'Error'],
            a: 0,
            e: '*p is a itself, so a becomes 10.'
          },
          {
            k: 'out',
            code: R`int arr[] = {10, 20, 30};
int* p = arr;
++p;
std::cout << *p << ' ' << *(p + 1) << '\n';`,
            o: ['20 30', '10 20', '11 12', '20 21'],
            a: 0,
            e: 'An array name gives a pointer to its first element; ++p moves to the next int.'
          },
          { k: 'mc', q: 'What does «nullptr» mean?', o: ['A pointer that points at nothing', 'The number zero stored on the heap', 'A deleted object', 'An empty string'], a: 0, e: 'Check for nullptr before dereferencing.' },
          { k: 'fill', q: 'Make p point at rating.', code: 'int* p = ___rating;', a: ['&'], e: '& gives the address of a variable.' },
          { k: 'mc', q: 'Which type owns heap memory and frees it automatically?', o: ['std::unique_ptr', 'int*', 'int&', 'void*'], a: 0, e: 'Smart pointers delete their object in their destructor.' },
          {
            k: 'bug',
            code: R`struct Player { std::string name; };
Player* p = new Player{"Ada"};
std::cout << p.name << '\n';
delete p;`,
            a: 3,
            e: 'p is a pointer, so members are reached with -> (or (*p).name).',
            fix: 'std::cout << p->name << \'\\n\';'
          }
        ],
        p: {
          task: 'Write «void swapRatings(int* a, int* b)» that swaps two ratings through pointers, then rewrite it with references and compare.',
          code: R`#include <iostream>

void swapRatings(int* a, int* b) {
    // your code
}

int main() {
    int x = 1500, y = 2100;
    swapRatings(&x, &y);
    std::cout << x << ' ' << y << '\n';   // 2100 1500
}`
        }
      },
      {
        t: 'STL containers',
        b: R`
~~~cpp
#include <vector>
#include <map>
#include <unordered_map>
#include <set>
#include <array>

std::vector<std::string> moves{"e4", "e5"};
moves.push_back("Nf3");
moves.emplace_back("Nc6");               // constructs in place

std::array<int, 8> rank{};               // fixed size, on the stack

std::unordered_map<std::string, int> elo{{"Ada", 2810}};
elo["Boris"] = 2765;
if (auto it = elo.find("Chen"); it == elo.end()) std::cout << "no Chen\n";

std::map<std::string, int> sorted(elo.begin(), elo.end()); // ordered by key
std::set<char> files{'e', 'd', 'e'};     // {'d', 'e'}

for (const auto& [name, r] : sorted)     // structured bindings
    std::cout << name << ' ' << r << '\n';
~~~

Choosing: «vector» by default; «unordered_map» for fast lookups; «map» when you need order; «array» for fixed sizes.

### map and set in action
~~~cpp
#include <iostream>
#include <map>
#include <set>
#include <string>

int main() {
    std::map<std::string, int> wins{{"Bo", 3}, {"Ada", 5}};
    wins["Cy"] += 1;                       // creates Cy with 0, then adds 1
    for (const auto& [name, w] : wins) std::cout << name << '=' << w << ' ';
    std::cout << '\n';                     // Ada=5 Bo=3 Cy=1 (sorted by key)

    std::set<int> seen{5, 1, 5, 3};        // duplicates are dropped
    std::cout << seen.size() << ' ' << *seen.begin() << '\n';   // 3 1
    std::cout << wins.contains("Dee") << '\n';                  // 0
}
~~~`,
        m: ['Using «elo["x"]» to check existence — operator[] inserts a default value! Use find or contains (C++20).', 'Holding iterators/pointers into a vector across push_back (may reallocate).', 'std::list for everything — vector is usually faster.'],
        s: 'vector, array, map, unordered_map and set cover most needs; use find/contains to check keys; prefer vector by default.',
        q: [
          {
            k: 'out',
            code: R`std::map<std::string, int> m;
std::cout << m["x"] << ' ' << m.size() << '\n';`,
            o: ['0 1', '0 0', 'Error', '1 1'],
            a: 0,
            e: 'operator[] inserts "x" with value 0.'
          },
          { k: 'mc', q: 'Which container has average O(1) lookup?', o: ['unordered_map', 'map', 'vector', 'list'], a: 0, e: 'Hash table.' },
          { k: 'fill', q: 'C++20: check if a key exists.', code: 'if (elo.___("Ada")) { }', a: ['contains'], e: 'contains() returns bool without inserting.' },
          {
            k: 'out',
            code: R`std::set<int> s{4, 2, 4, 8, 2};
for (int x : s) std::cout << x << ' ';
std::cout << '\n';`,
            o: ['2 4 8', '4 2 8', '4 2 4 8 2', '2 2 4 4 8'],
            a: 0,
            e: 'A set keeps one copy of each value, in sorted order.'
          },
          {
            k: 'bug',
            code: R`int lookup(const std::map<std::string, int>& elo, const std::string& name) {
    return elo[name];
}`,
            a: 2,
            e: 'operator[] may insert, so it is not allowed on a const map. Use at() (throws if missing) or find().',
            fix: '    return elo.at(name);'
          }
        ],
        p: { task: 'Count opening moves in a vector<string> using an unordered_map and print them sorted by count.' }
      },
      {
        t: 'Iterators and standard algorithms',
        b: R`
An **iterator** marks a position inside a container, a bit like a finger on a square. Every container offers two:
- «begin()» — the first element.
- «end()» — one step **past** the last element (a "stop here" marker you must not dereference).

«*it» reads the element and «++it» moves to the next one. The algorithms in «<algorithm>» take a pair of iterators, so they work with any container.

~~~cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> r{1800, 2100, 1500, 2400};
    for (auto it = r.begin(); it != r.end(); ++it) std::cout << *it << ' ';
    std::cout << '\n';                                     // 1800 2100 1500 2400

    auto it = std::find(r.begin(), r.end(), 1500);
    if (it != r.end()) std::cout << "found at " << (it - r.begin()) << '\n';   // found at 2

    std::sort(r.begin(), r.end(), [](int a, int b) { return a > b; });        // descending
    std::cout << r.front() << ' ' << r.back() << '\n';     // 2400 1500
}
~~~

### Algorithms with lambdas
Many algorithms take a small function — usually a lambda — that decides what counts:

~~~cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> moves{"e4", "Nf3", "Bb5", "O-O", "Nc3"};

    auto knightMoves = std::count_if(moves.begin(), moves.end(),
        [](const std::string& m) { return m[0] == 'N'; });
    std::cout << knightMoves << '\n';                      // 2

    std::vector<std::size_t> lengths(moves.size());
    std::transform(moves.begin(), moves.end(), lengths.begin(),
        [](const std::string& m) { return m.size(); });
    std::cout << lengths[3] << '\n';                       // 3

    std::erase_if(moves, [](const std::string& m) { return m[0] == 'N'; });   // C++20
    std::cout << moves.size() << '\n';                     // 3

    std::reverse(moves.begin(), moves.end());
    std::cout << moves[0] << '\n';                         // O-O
}
~~~

Useful names to know: «find», «count», «count_if», «sort», «reverse», «min_element», «max_element», «transform», «any_of», «all_of», and C++20's «std::erase_if».`,
        m: ['Dereferencing «end()» — it is past the last element.', 'Forgetting to check «find» against «end()» before using the result.', 'Sorting with a comparator that uses «<=» instead of «<» (it must be a strict ordering).'],
        s: 'Iterators mark positions from begin() up to (not including) end(). Algorithms such as find, sort, count_if and transform work on any iterator range, often with a lambda.',
        q: [
          {
            k: 'out',
            code: R`std::vector<int> v{4, 1, 3};
std::sort(v.begin(), v.end());
std::cout << v[0] << v[1] << v[2] << '\n';`,
            o: ['134', '413', '431', '143'],
            a: 0,
            e: 'std::sort orders ascending by default.'
          },
          {
            k: 'out',
            code: R`std::vector<int> v{2, 7, 1, 8};
auto it = std::max_element(v.begin(), v.end());
std::cout << *it << ' ' << (it - v.begin()) << '\n';`,
            o: ['8 3', '8 4', '7 1', '3 8'],
            a: 0,
            e: 'max_element returns an iterator to 8, which is at index 3.'
          },
          { k: 'mc', q: 'What does «end()» refer to?', o: ['The position one past the last element', 'The last element', 'The first element', 'A null pointer'], a: 0, e: 'Ranges are half-open: [begin, end).' },
          { k: 'fill', q: 'Flip the order of the vector.', code: 'std::___(v.begin(), v.end());', a: ['reverse'], e: 'std::reverse reverses a range in place.' },
          { k: 'mc', q: 'What does «std::erase_if(v, pred)» (C++20) do?', o: ['Removes every element for which pred returns true', 'Erases only the first match', 'Returns a new vector', 'Sorts the vector first'], a: 0, e: 'It removes all matching elements and shrinks the container.' },
          {
            k: 'bug',
            code: R`std::vector<int> v{1, 2, 3};
auto it = std::find(v.begin(), v.end(), 9);
if (it != nullptr) std::cout << *it << '\n';`,
            a: 3,
            e: 'find returns end() when nothing matches; an iterator is not compared with nullptr.',
            fix: 'if (it != v.end()) std::cout << *it << \'\\n\';'
          }
        ],
        p: {
          task: 'Given a vector of ratings, use algorithms (no raw loops) to print the highest, the lowest and how many are 2000 or above.',
          code: R`#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> ratings{1850, 2210, 1490, 2005, 1730};
    // your code
}`
        }
      },
      {
        t: 'Exceptions and error handling',
        b: R`
~~~cpp
#include <stdexcept>

int parseRating(const std::string& s) {
    try {
        return std::stoi(s);
    } catch (const std::invalid_argument& e) {
        std::cerr << "not a number: " << s << '\n';
        return 0;
    }
}

void move(const std::string& sq) {
    if (sq.size() != 2) throw std::invalid_argument("illegal square: " + sq);
}
~~~
Catch exceptions **by const reference**. Standard types: «std::runtime_error», «std::logic_error», «std::out_of_range», «std::invalid_argument».

### Alternatives
- «std::optional<T>» — a value that may be missing.
- «std::expected<T, E>» (C++23) — a value or an error, without exceptions.

~~~cpp
std::optional<int> findRating(const std::string& name);
if (auto r = findRating("Ada")) std::cout << *r << '\n';
~~~

### noexcept
Mark functions that never throw with «noexcept» — especially move constructors, so containers can use them.`,
        m: ['Catching by value (slicing) instead of by const reference.', 'Throwing from destructors.', 'Using exceptions for normal control flow.'],
        s: 'Throw standard exception types, catch by const&, and use optional/expected for expected absence or failure.',
        q: [
          { k: 'mc', q: 'How should you catch exceptions?', o: ['By const reference', 'By value', 'By pointer', 'By auto'], a: 0, e: 'Avoids slicing and copies.' },
          { k: 'mc', q: 'Which type represents "a value or nothing"?', o: ['std::optional', 'std::variant only', 'std::pair', 'void*'], a: 0, e: 'std::optional<T>.' },
          { k: 'mc', q: 'std::stoi("abc") throws…', o: ['std::invalid_argument', 'std::out_of_range', 'nothing, returns 0', 'std::bad_alloc'], a: 0, e: 'No digits → invalid_argument.' },
          {
            k: 'out',
            code: R`try {
    std::vector<int> v{1, 2};
    std::cout << v.at(5);
} catch (const std::out_of_range&) {
    std::cout << "caught";
}
std::cout << '\n';`,
            o: ['caught', '0', '2', 'nothing is printed'],
            a: 0,
            e: 'at(5) throws std::out_of_range before anything is printed, and the catch block runs.'
          },
          {
            k: 'out',
            code: R`std::optional<int> r;
std::cout << r.has_value() << ' ' << r.value_or(1200) << '\n';`,
            o: ['0 1200', '1 1200', '0 0', 'Error'],
            a: 0,
            e: 'An empty optional has no value, so value_or returns the fallback.'
          },
          { k: 'fill', q: 'Signal an error with a standard exception type.', code: 'throw std::___("illegal move");', a: ['runtime_error', 'invalid_argument', 'logic_error', 'domain_error'], e: 'Throw a type from <stdexcept> with a helpful message.' },
          {
            k: 'bug',
            code: R`try {
    throw std::runtime_error("illegal square");
} catch (std::exception e) {
    std::cout << e.what() << '\n';   // expected: illegal square
}`,
            a: 3,
            e: 'Catching by value slices the runtime_error down to a plain std::exception, losing the message.',
            fix: '} catch (const std::exception& e) {'
          }
        ],
        p: { task: 'Write «std::optional<int> pieceValue(char c)» that returns nullopt for unknown pieces.' }
      },
      {
        t: 'Files and streams',
        b: R`
~~~cpp
#include <fstream>
#include <filesystem>
namespace fs = std::filesystem;

int main() {
    {
        std::ofstream out("games.txt");     // opens for writing
        out << "1. e4 e5\n2. Nf3 Nc6\n";
    }                                        // closed automatically here (RAII)

    std::ifstream in("games.txt");
    if (!in) { std::cerr << "cannot open\n"; return 1; }
    std::string line;
    int count = 0;
    while (std::getline(in, line)) ++count;
    std::cout << count << " lines, " << fs::file_size("games.txt") << " bytes\n";
}
~~~

**RAII** (Resource Acquisition Is Initialisation) is C++'s superpower: objects release their resources in their destructor, so files close and memory frees automatically when objects go out of scope.

«std::filesystem» handles paths, directories, sizes and existence checks portably.

### String streams
«std::istringstream» reads from a string exactly as «cin» reads from the keyboard, and «std::ostringstream» builds a string with «<<». They are perfect for parsing one line of a file.

~~~cpp
#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::istringstream line("Ada 2810 GM");
    std::string name, title;
    int rating;
    line >> name >> rating >> title;          // split on spaces, convert types

    std::ostringstream out;
    out << name << " (" << title << ") " << rating;
    std::cout << out.str() << '\n';           // Ada (GM) 2810
}
~~~`,
        m: ['Not checking that the stream opened.', 'Calling close() manually everywhere instead of relying on RAII.', 'Using C\'s fopen in C++ without good reason.'],
        s: 'ofstream/ifstream read and write files, getline reads lines, std::filesystem handles paths, and RAII closes resources automatically.',
        q: [
          { k: 'mc', q: 'What does RAII guarantee?', o: ['Resources are released when the owning object is destroyed', 'Faster I/O', 'Thread safety', 'Garbage collection'], a: 0, e: 'Destructors clean up.' },
          { k: 'mc', q: 'Which class writes to a file?', o: ['std::ofstream', 'std::ifstream', 'std::cin', 'std::filesystem'], a: 0, e: 'o = output.' },
          { k: 'fill', q: 'Check if a file exists.', code: 'if (std::filesystem::___("games.txt")) { }', a: ['exists'], e: 'fs::exists.' },
          {
            k: 'out',
            code: R`std::istringstream in("e4 e5 Nf3");
std::string m;
int n = 0;
while (in >> m) ++n;
std::cout << n << '\n';`,
            o: ['3', '1', '9', '0'],
            a: 0,
            e: 'Each >> reads one space-separated word until the stream runs out.'
          },
          {
            k: 'bug',
            code: R`std::ifstream out("log.txt");
out << "game over\n";`,
            a: 1,
            e: 'ifstream is for reading; it has no << for writing. Use ofstream.',
            fix: 'std::ofstream out("log.txt");'
          }
        ],
        p: { task: 'Read a PGN file line by line and count lines that start with "[".' }
      },
      {
        t: 'Headers, namespaces and multi-file programs',
        b: R`
Real programs are split across many files. C++ uses two kinds:
- **Headers** («.hpp» or «.h») hold **declarations**: "this function exists, here is its signature".
- **Source files** («.cpp») hold **definitions**: the actual bodies.

Each «.cpp» is compiled on its own; the linker joins them. Other files «#include» your header to learn what they can call.

~~~cpp
// elo.hpp — the interface
#pragma once   // include this header only once per .cpp file

namespace elo {
    double expectedScore(int ratingA, int ratingB);
    int newRating(int rating, double expected, double actual, int k = 20);
}
~~~

~~~cpp
// elo.cpp — the implementation
#include "elo.hpp"   // quotes: look in this project first
#include <cmath>     // angle brackets: system and library headers

namespace elo {
    double expectedScore(int a, int b) {
        return 1.0 / (1.0 + std::pow(10.0, (b - a) / 400.0));
    }
    int newRating(int rating, double expected, double actual, int k) {
        return static_cast<int>(std::lround(rating + k * (actual - expected)));
    }
}
~~~

~~~bash
# main.cpp includes "elo.hpp" and calls elo::newRating(...)
clang++ -std=c++20 -Wall main.cpp elo.cpp -o elo
./elo
~~~

### The one-definition rule
A normal function may be **defined** only once in the whole program. If you put a body in a header that two «.cpp» files include, the linker complains about a duplicate. Mark such functions «inline» (templates and «constexpr» functions are fine in headers).

Older code uses **include guards** instead of «#pragma once»: «#ifndef ELO_HPP», «#define ELO_HPP» … «#endif».

### Namespaces
~~~cpp
#include <iostream>

namespace engine::eval {            // nested namespace (C++17)
    int material() { return 39; }
}

namespace {                          // anonymous: visible only in this file
    int helper() { return 1; }
}

int main() {
    namespace ev = engine::eval;     // a short alias
    using engine::eval::material;    // bring in one name
    std::cout << material() + helper() << ' ' << ev::material() << '\n';   // 40 39
}
~~~`,
        m: ['Defining non-inline functions in a header included by several files (duplicate symbol at link time).', 'Writing «using namespace std;» in a header, forcing it on every file that includes it.', 'Forgetting to add the new «.cpp» file to the compile command or CMake target, which causes "undefined reference" errors.'],
        s: 'Headers declare, .cpp files define, #pragma once (or include guards) prevents double inclusion, and the one-definition rule means header functions must be inline. Namespaces group names and avoid clashes.',
        q: [
          { k: 'mc', q: 'What does «#pragma once» at the top of a header do?', o: ['Stops the header from being included twice in one translation unit', 'Compiles the header once per program', 'Makes every function inline', 'Runs the header first'], a: 0, e: 'It is a widely supported alternative to include guards.' },
          { k: 'mc', q: 'Where should the body of an ordinary (non-inline, non-template) function usually go?', o: ['In a .cpp file', 'In the header', 'In main', 'In a comment'], a: 0, e: 'Headers declare; one .cpp file defines, satisfying the one-definition rule.' },
          { k: 'fill', q: 'Include your own header elo.hpp from the same folder.', code: '#include ___', a: ['"elo.hpp"'], e: 'Quotes search your project first; angle brackets are for system and library headers.' },
          {
            k: 'out',
            code: R`#include <iostream>
namespace a { int v() { return 1; } }
namespace b { int v() { return 2; } }
int main() {
    std::cout << a::v() << b::v() << '\n';
}`,
            o: ['12', '11', '22', 'Error: v defined twice'],
            a: 0,
            e: 'The two v functions live in different namespaces, so the names do not clash.'
          },
          { k: 'mc', q: 'What does an anonymous namespace («namespace { … }») do?', o: ['Makes its names visible only inside that .cpp file', 'Makes its names global everywhere', 'Deletes the names at runtime', 'Turns functions into lambdas'], a: 0, e: 'It gives internal linkage, avoiding clashes with other files.' },
          {
            k: 'bug',
            code: R`// board.hpp — included by main.cpp and engine.cpp
#pragma once
int boardSize() { return 8; }`,
            a: 3,
            e: 'Each .cpp that includes the header gets its own definition, so the linker reports a duplicate symbol. inline allows one shared definition.',
            fix: 'inline int boardSize() { return 8; }'
          }
        ],
        p: {
          task: 'Split a program into «square.hpp», «square.cpp» and «main.cpp»: the header declares «std::string squareName(int file, int rank)», the source defines it, and main prints squareName(4, 4).',
          code: R`// square.hpp
#pragma once
#include <string>

std::string squareName(int file, int rank);`
        }
      },
      {
        t: 'Debugging basics: assert, prints and debuggers',
        b: R`
Every programmer writes bugs. Good ones find them quickly with a routine:
1. **Reproduce** the bug with the smallest input you can.
2. **Look** at what the program actually does: print values, or use a debugger.
3. **Form a guess**, change one thing, and test again.

### Print debugging and assert
Write diagnostics to «std::cerr» (the error stream), so they do not mix with real output. «assert» from «<cassert>» checks something that must always be true and stops the program with the file and line if it is not.

~~~cpp
#include <cassert>
#include <iostream>

int squareIndex(char file, int rank) {
    assert(file >= 'a' && file <= 'h' && "file out of range");
    assert(rank >= 1 && rank <= 8);
    return (rank - 1) * 8 + (file - 'a');
}

int main() {
    std::cout << squareIndex('e', 4) << '\n';   // 28
    std::cerr << "debug: computed e4\n";       // goes to stderr
    // squareIndex('z', 1);                    // would stop with "Assertion failed"
}
~~~

Asserts are removed when «NDEBUG» is defined (CMake's Release builds do this), so never put real work inside one.

### Using a debugger
A debugger pauses your program so you can look inside. Compile with «-g» (debug information) and «-O0» (no optimisation, so lines match the code). The two main debuggers are **gdb** (GNU) and **lldb** (LLVM, the default on macOS).

~~~cpp
// average.cpp — prints 1500, but we expected 1500.5
#include <iostream>
#include <vector>

double average(const std::vector<int>& v) {
    int sum = 0;
    for (std::size_t i = 0; i < v.size(); ++i) sum += v[i];
    return sum / v.size();       // suspicious line
}

int main() {
    std::cout << average({1500, 1501}) << '\n';
}
~~~

~~~bash
clang++ -std=c++20 -g -O0 average.cpp -o average
lldb ./average        # or: gdb ./average
(lldb) b average      # breakpoint at the function (same in gdb: break average)
(lldb) run            # start the program
(lldb) next           # run one line, stepping over calls (gdb: next)
(lldb) p sum          # print a variable (gdb: print sum)
(lldb) bt             # backtrace: the chain of calls that got here
~~~

Stepping shows «sum» is 3001 and «v.size()» is 2: integer division throws away the .5. The fix is «static_cast<double>(sum) / v.size()».

### Sanitizers
Add «-fsanitize=address,undefined» while testing. AddressSanitizer reports out-of-bounds reads and use-after-free; UBSan reports undefined behaviour like signed overflow — with the exact line.`,
        m: ['Changing several things at once, so you cannot tell which change fixed (or caused) the bug.', 'Putting side effects inside «assert(...)», which disappear in Release builds.', 'Debugging an optimised build (-O2) and being confused when lines are skipped or variables are "optimised out".'],
        s: 'Reproduce, observe, guess, test. Use std::cerr and assert for quick checks, gdb or lldb with -g -O0 to step through code and print variables, and sanitizers to catch memory errors and undefined behaviour.',
        q: [
          { k: 'mc', q: 'What does the «-g» compiler flag do?', o: ['Adds debug information so a debugger can show lines and variables', 'Makes the program faster', 'Enables all warnings', 'Builds a GUI'], a: 0, e: 'Without -g the debugger only sees machine code.' },
          { k: 'mc', q: 'In gdb or lldb, what does «bt» show?', o: ['The backtrace — the chain of function calls that led here', 'The binary size', 'The breakpoint table only', 'The bytes of a variable'], a: 0, e: 'bt is the first command to run after a crash.' },
          {
            k: 'out',
            code: R`#include <cassert>
#include <iostream>
int main() {
    int moves = 3;
    assert(moves > 0);
    std::cout << "ok " << moves << '\n';
}`,
            o: ['ok 3', 'Assertion failed', 'ok', 'nothing'],
            a: 0,
            e: 'The assertion is true, so the program continues normally.'
          },
          { k: 'fill', q: 'Include the header that provides assert.', code: '#include <___>', a: ['cassert', 'assert.h'], e: '<cassert> is the C++ name for the C header assert.h.' },
          { k: 'mc', q: 'What happens to «assert(...)» when NDEBUG is defined?', o: ['It is removed and does nothing', 'It becomes a compile error', 'It prints a warning instead', 'It throws an exception'], a: 0, e: 'That is why Release builds skip asserts — and why side effects inside them are dangerous.' },
          {
            k: 'bug',
            code: R`double average(const std::vector<int>& v) {
    int sum = 0;
    for (int x : v) sum += x;
    return sum / v.size();
}`,
            a: 4,
            e: 'sum / v.size() divides two integers, dropping the fraction before it becomes a double.',
            fix: '    return static_cast<double>(sum) / v.size();'
          }
        ],
        p: {
          task: 'Compile the average.cpp example with -g -O0, set a breakpoint in average with gdb or lldb, step through it, print sum, and fix the bug.',
          code: R`clang++ -std=c++20 -g -O0 average.cpp -o average
lldb ./average`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Why prefer std::vector over std::list in most cases?', o: ['Contiguous memory is cache-friendly', 'Lists are deprecated', 'Vectors never reallocate', 'Lists cannot hold ints'], a: 0, e: 'Cache locality usually wins.' },
      { k: 'mc', q: 'What is a structured binding?', o: ['«auto [k, v] = pair;»', 'A template', 'A macro', 'A lambda'], a: 0, e: 'Unpacks tuples, pairs and structs.' },
      {
        k: 'out',
        code: R`struct Sq { char file; int rank; };
Sq s{'c', 5};
s.rank += 2;
std::cout << s.file << s.rank << '\n';`,
        o: ['c7', 'c5', '997', 'c52'],
        a: 0,
        e: 'Members are initialised in order, then rank is increased to 7.'
      },
      {
        k: 'out',
        code: R`int x = 3;
int* p = &x;
int& r = x;
r += 1;
*p *= 5;
std::cout << x << '\n';`,
        o: ['20', '16', '4', '15'],
        a: 0,
        e: 'Both r and *p refer to x: 3 + 1 = 4, then 4 × 5 = 20.'
      },
      {
        k: 'out',
        code: R`std::map<char, int> count;
for (char c : std::string("abracadabra")) ++count[c];
std::cout << count['a'] << count['b'] << count.size() << '\n';`,
        o: ['525', '524', '5211', '515'],
        a: 0,
        e: 'a appears 5 times, b twice, and there are 5 distinct letters: a, b, c, d, r.'
      },
      {
        k: 'out',
        code: R`std::vector<int> v{5, 2, 9, 1};
std::sort(v.begin(), v.end());
std::reverse(v.begin(), v.end());
std::cout << v.front() << v.back() << '\n';`,
        o: ['91', '19', '51', '95'],
        a: 0,
        e: 'Sorted 1 2 5 9, reversed 9 5 2 1: front 9, back 1.'
      },
      {
        k: 'out',
        code: R`try {
    std::stoi("xyz");
    std::cout << "number";
} catch (const std::invalid_argument&) {
    std::cout << "bad";
}
std::cout << '\n';`,
        o: ['bad', 'number', 'numberbad', '0'],
        a: 0,
        e: 'stoi throws invalid_argument, so "number" is never printed.'
      },
      { k: 'fill', q: 'Open games.pgn for reading.', code: 'std::___ in("games.pgn");', a: ['ifstream'], e: 'ifstream = input file stream.' },
      { k: 'fill', q: 'Stop a header from being included twice.', code: '#pragma ___', a: ['once'], e: '#pragma once is the modern alternative to include guards.' },
      {
        k: 'bug',
        code: R`std::map<std::string, int> elo{{"Ada", 2810}};
auto it = elo.find("Bo");
std::cout << it->second << '\n';`,
        a: 3,
        e: 'Bo is missing, so find returns end(); dereferencing it is undefined behaviour. Check first.',
        fix: 'if (it != elo.end()) std::cout << it->second << \'\\n\';'
      },
      {
        k: 'bug',
        code: R`enum class Piece { Pawn = 1, Knight = 3 };
int value = Piece::Knight;
std::cout << value << '\n';`,
        a: 2,
        e: 'enum class values do not convert to int implicitly; cast explicitly.',
        fix: 'int value = static_cast<int>(Piece::Knight);'
      },
      { k: 'mc', q: 'Your program crashes. Which debugger command shows the chain of calls that led to the crash?', o: ['bt (backtrace)', 'run', 'next', 'quit'], a: 0, e: 'bt prints the call stack in both gdb and lldb.' },
      { k: 'mc', q: '«-fsanitize=address» helps you find…', o: ['Out-of-bounds accesses and use-after-free bugs', 'Spelling mistakes in comments', 'Slow functions', 'Missing semicolons'], a: 0, e: 'AddressSanitizer checks memory accesses at runtime and reports the exact line.' },
      { k: 'mc', q: 'Which class lets you read words and numbers out of a std::string with «>>»?', o: ['std::istringstream', 'std::ofstream', 'std::string_view', 'std::cout'], a: 0, e: 'String streams treat a string like an input stream.' }
    ]
  });
})();
