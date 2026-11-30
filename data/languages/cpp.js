/* C++ — full track (quiz-based). */
(function () {
  var R = String.raw;
  CC.registerTrack({
    id: 'cpp', name: 'C++', lang: 'cpp',
    ranks: [
      /* ============ ♙ PAWN ============ */
      { title: 'First moves', lessons: [
        { t: 'Your first C++ program',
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
          m: ["Forgetting «std::» (or writing «using namespace std;» in headers, which pollutes every file that includes them).", "Missing semicolons.", "Compiling as C (gcc) instead of C++ (g++)."],
          s: "C++ programs start at main, print with std::cout << value, and are compiled with g++ or clang++ using a modern standard flag like -std=c++20.",
          q: [
            { k: 'out', code: R`std::cout << "e" << 4 << '\n';`, o: ['e4', 'e 4', '"e"4', 'Error'], a: 0, e: 'Each << appends to the output with no spaces.' },
            { k: 'mc', q: 'What does «std::» refer to?', o: ['The standard library namespace', 'A pointer', 'A comment style', 'A compiler flag'], a: 0, e: 'Standard library names live in namespace std.' },
            { k: 'fill', q: 'Include the header for std::cout.', code: R`#include <___>`, a: ['iostream'], e: '<iostream> provides cout and cin.' }
          ],
          p: { task: 'Compile and run hello.cpp with -std=c++20, then print your name with std::format.' } },

        { t: 'Variables, types and auto',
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
          m: ["Using C strings (char*) when std::string would be safer.", "Uninitialised local variables.", "Narrowing conversions hidden by «=» initialisation."],
          s: "C++ has the C types plus std::string, auto deduction, const/constexpr and references; brace initialisation prevents narrowing.",
          q: [
            { k: 'out', code: R`int a = 3;
int& r = a;
r = 7;
std::cout << a << '\n';`, o: ['7', '3', '10', 'Error'], a: 0, e: 'r is another name for a.' },
            { k: 'mc', q: 'What does «constexpr» mean?', o: ['The value can be computed at compile time', 'The variable is on the heap', 'It is a pointer', 'It is mutable'], a: 0, e: 'constexpr values are known during compilation.' },
            { k: 'mc', q: 'How do you compare two std::string values?', o: ['«a == b»', '«strcmp(a, b)»', '«a.equals(b)»', '«&a == &b»'], a: 0, e: 'std::string overloads ==.' }
          ],
          p: { task: 'Declare a player name, rating and a reference to the rating; update the rating through the reference and print it.' } },

        { t: 'Operators and input',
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
          m: ["Mixing «cin >> x» and «getline» without clearing the leftover newline.", "Integer division surprises.", "Using «piece[10]» past the end (no bounds check; use «.at(10)» to get an exception)."],
          s: "Arithmetic works like C; std::string has size(), indexing and more; read input with cin >> and getline.",
          q: [
            { k: 'out', code: R`std::string s = "knight";
std::cout << s.substr(1, 3) << '\n';`, o: ['nig', 'kni', 'night', 'ni'], a: 0, e: 'substr(pos, count): 3 characters from index 1.' },
            { k: 'mc', q: 'Which access checks bounds and throws std::out_of_range?', o: ['«s.at(i)»', '«s[i]»', '«*(s + i)»', '«s.get(i)»'], a: 0, e: 'at() is bounds-checked.' },
            { k: 'fill', q: 'Read a full line into name.', code: R`std::___(std::cin, name);`, a: ['getline'], e: 'std::getline reads up to the newline.' }
          ],
          p: { task: 'Ask for a player name and rating, then print "<name> needs <2000 - rating> points to reach 2000".' } }
      ], exam: [
        { k: 'out', code: R`int a = 7, b = 2;
std::cout << a / b << ' ' << static_cast<double>(a) / b << '\n';`, o: ['3 3.5', '3.5 3.5', '3 3', '4 3.5'], a: 0, e: 'Cast before dividing to get 3.5.' },
        { k: 'mc', q: 'Which keyword asks the compiler to deduce a variable\'s type?', o: ['auto', 'var', 'let', 'deduce'], a: 0, e: 'auto.' }
      ]},

      /* ============ ♘ KNIGHT ============ */
      { title: 'Control the board', lessons: [
        { t: 'Conditions',
          b: R`
~~~cpp
int rating = 1350;
if (rating >= 2000) {
    std::cout << "Expert\n";
} else if (rating >= 1200) {
    std::cout << "Club player\n";
} else {
    std::cout << "Beginner\n";
}

// C++17: if with an initialiser
if (auto diff = 2000 - rating; diff > 0) {
    std::cout << diff << " to go\n";
}

char piece = 'N';
switch (piece) {
    case 'N': [[fallthrough]];
    case 'B': std::cout << "minor piece\n"; break;
    case 'R': std::cout << "rook\n"; break;
    default:  std::cout << "?\n";
}
~~~
«[[fallthrough]]» documents intentional fall-through so the compiler does not warn.

Logical operators: «&&», «||», «!» (also spelled «and», «or», «not»).`,
          m: ["«=» instead of «==».", "Forgetting break in switch.", "Switching on a std::string (not allowed — switch needs integers, chars or enums)."],
          s: "if / else if / else (with optional initialisers), switch with break or [[fallthrough]], and the ternary operator.",
          q: [
            { k: 'out', code: R`int x = 4;
std::cout << (x % 2 == 0 ? "even" : "odd") << '\n';`, o: ['even', 'odd', '0', '1'], a: 0, e: '4 % 2 is 0.' },
            { k: 'mc', q: 'Can you switch on a std::string?', o: ['No', 'Yes', 'Only in C++23', 'Only with auto'], a: 0, e: 'switch needs an integral or enum type.' },
            { k: 'mc', q: 'What does «if (auto d = f(); d > 0)» do?', o: ['Declares d scoped to the if, then tests it', 'Loops while d > 0', 'Is a syntax error', 'Declares d globally'], a: 0, e: 'C++17 if-with-initialiser.' }
          ],
          p: { task: 'Use an enum class Piece { Pawn, Knight, Bishop, Rook, Queen } and a switch to print each value.' } },

        { t: 'Loops and ranges',
          b: R`
~~~cpp
for (int i = 1; i <= 3; ++i) std::cout << "Move " << i << '\n';

std::vector<int> ratings{1500, 1720, 1610};   // #include <vector>
int total = 0;
for (int r : ratings) total += r;              // range-based for
std::cout << total / static_cast<int>(ratings.size()) << '\n';

for (auto& r : ratings) r += 10;               // & lets us modify elements

int clock = 3;
while (clock > 0) std::cout << clock-- << '\n';
~~~

### Algorithms instead of raw loops
~~~cpp
#include <algorithm>
#include <numeric>
auto best = *std::max_element(ratings.begin(), ratings.end());
auto sum = std::accumulate(ratings.begin(), ratings.end(), 0);
std::ranges::sort(ratings);                    // C++20 ranges
~~~`,
          m: ["«for (auto r : v)» copies each element — use «const auto&» for big objects.", "Modifying a vector (push_back) while iterating it — iterators may be invalidated.", "Comparing signed int with size_t (compiler warning)."],
          s: "Use range-based for (with & to modify, const& to avoid copies) and standard algorithms like max_element, accumulate and ranges::sort.",
          q: [
            { k: 'out', code: R`std::vector<int> v{1, 2, 3};
for (auto x : v) x *= 10;
std::cout << v[0] << '\n';`, o: ['1', '10', '0', 'Error'], a: 0, e: 'auto x is a copy; the vector is unchanged.' },
            { k: 'mc', q: 'Best loop variable for reading large objects without copying?', o: ['«const auto&»', '«auto»', '«auto*»', '«auto&&» always'], a: 0, e: 'A const reference avoids copies and prevents changes.' },
            { k: 'fill', q: 'Sum a vector with the numeric library.', code: R`int s = std::___(v.begin(), v.end(), 0);`, a: ['accumulate'], e: 'std::accumulate folds a range.' }
          ],
          p: { task: 'Print the 64 squares a1…h8 with nested loops.' } },

        { t: 'Functions',
          b: R`
~~~cpp
int pieceValue(char p) {
    switch (p) {
        case 'P': return 1; case 'N': case 'B': return 3;
        case 'R': return 5; case 'Q': return 9; default: return 0;
    }
}

// Pass by const reference: no copy, no modification
void printName(const std::string& name) { std::cout << name << '\n'; }

// Pass by reference to modify the caller's variable
void addPoints(int& score, int pts = 10) { score += pts; }  // default argument

// Overloading
double average(int a, int b) { return (a + b) / 2.0; }
double average(double a, double b) { return (a + b) / 2; }

// Lambdas
auto doubled = [](int n) { return n * 2; };
int bonus = 5;
auto withBonus = [bonus](int n) { return n + bonus; };   // captures bonus by value
~~~

Parameter guide: small types by value («int»), large read-only by «const T&», outputs by «T&».`,
          m: ["Passing big objects by value (expensive copies).", "Returning a reference to a local variable (dangling).", "Lambdas capturing by reference ([&]) that outlive the captured variables."],
          s: "Choose value, const& or & parameters deliberately; use default arguments, overloading and lambdas with explicit captures.",
          q: [
            { k: 'out', code: R`void f(int& x) { x += 1; }
// main:
int a = 1;
f(a); f(a);
std::cout << a << '\n';`, o: ['3', '1', '2', 'Error'], a: 0, e: 'Passed by reference twice: 1 → 2 → 3.' },
            { k: 'out', code: R`int k = 2;
auto g = [k](int n) { return n * k; };
k = 10;
std::cout << g(3) << '\n';`, o: ['6', '30', '3', 'Error'], a: 0, e: 'k was captured by value (2) when the lambda was created.' },
            { k: 'bug', code: R`const std::string& name() {
    std::string n = "Carlsen";
    return n;
}`, a: 3, e: 'Returning a reference to a local creates a dangling reference.', fix: 'Return by value: std::string name()' }
          ],
          p: { task: 'Write «bool isLightSquare(int file, int rank)» and a lambda that counts light squares on the board.' } }
      ], exam: [
        { k: 'mc', q: 'Best way to pass a large std::vector you only read?', o: ['«const std::vector<int>&»', '«std::vector<int>»', '«std::vector<int>*» always', '«auto»'], a: 0, e: 'const reference avoids copying.' },
        { k: 'mc', q: 'What does [&] in a lambda do?', o: ['Captures used variables by reference', 'Captures nothing', 'Copies everything', 'Makes it static'], a: 0, e: 'Be careful about lifetimes.' }
      ]},

      /* ============ ♗ BISHOP ============ */
      { title: 'Long diagonals', lessons: [
        { t: 'STL containers',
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

Choosing: «vector» by default; «unordered_map» for fast lookups; «map» when you need order; «array» for fixed sizes.`,
          m: ["Using «elo[\"x\"]» to check existence — operator[] inserts a default value! Use find or contains (C++20).", "Holding iterators/pointers into a vector across push_back (may reallocate).", "std::list for everything — vector is usually faster."],
          s: "vector, array, map, unordered_map and set cover most needs; use find/contains to check keys; prefer vector by default.",
          q: [
            { k: 'out', code: R`std::map<std::string, int> m;
std::cout << m["x"] << ' ' << m.size() << '\n';`, o: ['0 1', '0 0', 'Error', '1 1'], a: 0, e: 'operator[] inserts "x" with value 0.' },
            { k: 'mc', q: 'Which container has average O(1) lookup?', o: ['unordered_map', 'map', 'vector', 'list'], a: 0, e: 'Hash table.' },
            { k: 'fill', q: 'C++20: check if a key exists.', code: R`if (elo.___("Ada")) { }`, a: ['contains'], e: 'contains() returns bool without inserting.' }
          ],
          p: { task: 'Count opening moves in a vector<string> using an unordered_map and print them sorted by count.' } },

        { t: 'Exceptions and error handling',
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
          m: ["Catching by value (slicing) instead of by const reference.", "Throwing from destructors.", "Using exceptions for normal control flow."],
          s: "Throw standard exception types, catch by const&, and use optional/expected for expected absence or failure.",
          q: [
            { k: 'mc', q: 'How should you catch exceptions?', o: ['By const reference', 'By value', 'By pointer', 'By auto'], a: 0, e: 'Avoids slicing and copies.' },
            { k: 'mc', q: 'Which type represents "a value or nothing"?', o: ['std::optional', 'std::variant only', 'std::pair', 'void*'], a: 0, e: 'std::optional<T>.' },
            { k: 'mc', q: 'std::stoi("abc") throws…', o: ['std::invalid_argument', 'std::out_of_range', 'nothing, returns 0', 'std::bad_alloc'], a: 0, e: 'No digits → invalid_argument.' }
          ],
          p: { task: 'Write «std::optional<int> pieceValue(char c)» that returns nullopt for unknown pieces.' } },

        { t: 'Files and streams',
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

«std::filesystem» handles paths, directories, sizes and existence checks portably.`,
          m: ["Not checking that the stream opened.", "Calling close() manually everywhere instead of relying on RAII.", "Using C's fopen in C++ without good reason."],
          s: "ofstream/ifstream read and write files, getline reads lines, std::filesystem handles paths, and RAII closes resources automatically.",
          q: [
            { k: 'mc', q: 'What does RAII guarantee?', o: ['Resources are released when the owning object is destroyed', 'Faster I/O', 'Thread safety', 'Garbage collection'], a: 0, e: 'Destructors clean up.' },
            { k: 'mc', q: 'Which class writes to a file?', o: ['std::ofstream', 'std::ifstream', 'std::cin', 'std::filesystem'], a: 0, e: 'o = output.' },
            { k: 'fill', q: 'Check if a file exists.', code: R`if (std::filesystem::___("games.txt")) { }`, a: ['exists'], e: 'fs::exists.' }
          ],
          p: { task: 'Read a PGN file line by line and count lines that start with "[".' } }
      ], exam: [
        { k: 'mc', q: 'Why prefer std::vector over std::list in most cases?', o: ['Contiguous memory is cache-friendly', 'Lists are deprecated', 'Vectors never reallocate', 'Lists cannot hold ints'], a: 0, e: 'Cache locality usually wins.' },
        { k: 'mc', q: 'What is a structured binding?', o: ['«auto [k, v] = pair;»', 'A template', 'A macro', 'A lambda'], a: 0, e: 'Unpacks tuples, pairs and structs.' }
      ]},

      /* ============ ♖ ROOK ============ */
      { title: 'Open files', lessons: [
        { t: 'Classes, RAII and the rule of zero',
          b: R`
~~~cpp
class Piece {
public:
    explicit Piece(char color) : color_(color) {}
    virtual ~Piece() = default;              // virtual destructor for base classes
    virtual int value() const = 0;           // pure virtual → abstract
    char color() const { return color_; }
private:
    char color_;
};

class Rook : public Piece {
public:
    using Piece::Piece;                      // inherit constructor
    int value() const override { return 5; }
};

std::vector<std::unique_ptr<Piece>> pieces;
pieces.push_back(std::make_unique<Rook>('w'));
for (const auto& p : pieces) std::cout << p->value() << '\n';  // polymorphism
~~~

### Smart pointers
- «std::unique_ptr» — single owner, freed automatically.
- «std::shared_ptr» — shared ownership with reference counting.
- Raw «new/delete» — avoid in modern code.

### Rule of zero
If your class only holds well-behaved members (strings, vectors, smart pointers), you do not need to write a destructor, copy or move operations at all. If you do manage a resource manually, follow the **rule of five**.

### Operator overloading
~~~cpp
struct Square { int file, rank;
    bool operator==(const Square&) const = default;   // C++20
};
~~~`,
          m: ["Missing virtual destructor in a polymorphic base class.", "Raw new/delete leading to leaks.", "Forgetting «override» (typos silently create new functions)."],
          s: "Classes with constructors, virtual functions and override; smart pointers own memory; follow the rule of zero; default comparisons in C++20.",
          q: [
            { k: 'mc', q: 'Which smart pointer has exactly one owner?', o: ['unique_ptr', 'shared_ptr', 'weak_ptr', 'auto_ptr'], a: 0, e: 'unique_ptr is move-only.' },
            { k: 'mc', q: 'Why make a base class destructor virtual?', o: ['So deleting via a base pointer runs the derived destructor', 'For speed', 'To make it abstract', 'It is required for all classes'], a: 0, e: 'Otherwise behaviour is undefined.' },
            { k: 'mc', q: 'What does «= 0» on a virtual function mean?', o: ['Pure virtual — must be overridden', 'Returns zero', 'Deleted', 'Inline'], a: 0, e: 'Makes the class abstract.' }
          ],
          p: { task: 'Create Piece/Knight/Bishop classes and store them in a vector<unique_ptr<Piece>>; print the total value.' } },

        { t: 'Templates, modules and testing',
          b: R`
### Templates
~~~cpp
template <typename T>
T maxOf(const std::vector<T>& v) {
    return *std::max_element(v.begin(), v.end());
}

// C++20 concepts constrain templates
template <std::integral T>
T square(T x) { return x * x; }
~~~

### Code organisation
Headers («.hpp») declare, sources («.cpp») define, **namespaces** prevent name clashes. C++20 **modules** («export module chess;» / «import chess;») are the modern replacement for headers as compiler support matures.

### Building
**CMake** is the standard build generator; **vcpkg** or **Conan** manage libraries.

### Testing
**GoogleTest** and **Catch2** are the most popular frameworks:
~~~cpp
#include <gtest/gtest.h>
TEST(Elo, EqualRatingsGiveHalf) {
    EXPECT_DOUBLE_EQ(expected(1500, 1500), 0.5);
}
~~~`,
          m: ["Putting template definitions in .cpp files (they usually must be visible in headers).", "«using namespace std;» in headers.", "Unreadable template error messages — use concepts to improve them."],
          s: "Templates and concepts give generic code; namespaces and modules organise it; CMake builds it; GoogleTest or Catch2 test it.",
          q: [
            { k: 'mc', q: 'What do concepts (C++20) do?', o: ['Constrain template parameters with readable requirements', 'Create threads', 'Replace classes', 'Manage memory'], a: 0, e: 'Concepts give clearer errors.' },
            { k: 'mc', q: 'Where must most template definitions live?', o: ['In headers (visible to users)', 'In .cpp files only', 'In main', 'In comments'], a: 0, e: 'The compiler needs them at instantiation.' },
            { k: 'mc', q: 'Which is a C++ test framework?', o: ['GoogleTest', 'pytest', 'JUnit', 'Mocha'], a: 0, e: 'Also Catch2 and doctest.' }
          ],
          p: { task: 'Write a template function «clampRating» that works for int and double.' } },

        { t: 'STL algorithms and complexity',
          b: R`
~~~cpp
std::vector<int> r{2100, 1500, 2400, 1800};
std::ranges::sort(r);                                 // O(n log n)
bool has = std::ranges::binary_search(r, 1800);       // O(log n)
auto strong = r | std::views::filter([](int x) { return x >= 2000; });
for (int x : strong) std::cout << x << ' ';

struct Player { std::string name; int rating; };
std::vector<Player> ps{{"Ada", 2810}, {"Bo", 2765}};
std::ranges::sort(ps, std::greater{}, &Player::rating); // sort by a member
~~~

Learn the guarantees: «vector::push_back» amortised O(1), «map» O(log n), «unordered_map» average O(1), «std::sort» O(n log n).

### Classic: BFS for knight moves
~~~cpp
int knightDistance(int f1, int r1, int f2, int r2) {
    std::array<std::array<int, 8>, 8> dist;
    for (auto& row : dist) row.fill(-1);
    std::queue<std::pair<int, int>> q;
    dist[f1][r1] = 0; q.push({f1, r1});
    const int df[] = {1, 2, 2, 1, -1, -2, -2, -1}, dr[] = {2, 1, -1, -2, -2, -1, 1, 2};
    while (!q.empty()) {
        auto [f, r] = q.front(); q.pop();
        if (f == f2 && r == r2) return dist[f][r];
        for (int i = 0; i < 8; ++i) {
            int nf = f + df[i], nr = r + dr[i];
            if (nf < 0 || nf > 7 || nr < 0 || nr > 7 || dist[nf][nr] != -1) continue;
            dist[nf][nr] = dist[f][r] + 1; q.push({nf, nr});
        }
    }
    return -1;
}
~~~`,
          m: ["Writing hand-rolled loops when an algorithm exists.", "binary_search on unsorted data.", "Ignoring iterator invalidation rules."],
          s: "Ranges and algorithms express intent clearly; know container complexities; BFS finds shortest paths.",
          q: [
            { k: 'mc', q: 'Complexity of std::map lookups?', o: ['O(log n)', 'O(1)', 'O(n)', 'O(n log n)'], a: 0, e: 'map is a balanced tree.' },
            { k: 'mc', q: 'What does std::views::filter return?', o: ['A lazy view', 'A new vector', 'A sorted copy', 'An int'], a: 0, e: 'Views compute elements on demand.' },
            { k: 'mc', q: 'push_back on a vector is…', o: ['Amortised O(1)', 'Always O(n)', 'O(log n)', 'O(n²)'], a: 0, e: 'Occasional reallocations average out.' }
          ],
          p: { task: 'Sort a vector of Player by rating descending, then by name.' } }
      ], exam: [
        { k: 'mc', q: 'Which keyword ensures a function really overrides a base virtual function?', o: ['override', 'virtual', 'final', 'explicit'], a: 0, e: 'override makes the compiler check.' },
        { k: 'mc', q: 'make_unique<T>() returns…', o: ['std::unique_ptr<T>', 'T*', 'std::shared_ptr<T>', 'T&'], a: 0, e: 'A unique_ptr owning a new T.' }
      ]},

      /* ============ ♕ QUEEN ============ */
      { title: 'Command the centre', lessons: [
        { t: 'Performance: moves, memory and cache',
          b: R`
### Move semantics
Moving transfers resources instead of copying them:
~~~cpp
std::vector<std::string> history = loadHistory();     // moved, not copied (or elided)
std::string big(1'000'000, 'x');
std::string taken = std::move(big);                     // big is now empty (valid but unspecified)
~~~

### Avoid unnecessary work
- Reserve capacity: «v.reserve(n)».
- Pass «const&», return by value (copy elision makes it cheap).
- Prefer contiguous containers for cache locality.
- Use «std::string_view» for read-only string parameters.
- Measure with profilers (perf, VTune, Instruments) and benchmark with Google Benchmark.

### Compile-time computation
~~~cpp
constexpr int factorial(int n) { return n <= 1 ? 1 : n * factorial(n - 1); }
static_assert(factorial(5) == 120);
~~~

### Bitboards
Chess engines like Stockfish represent positions as 64-bit integers and use instructions like popcount: «std::popcount(bitboard)» (C++20, «<bit>»).`,
          m: ["Using an object after std::move.", "Returning «std::move(local)» (prevents copy elision).", "Allocating inside hot loops."],
          s: "Move semantics, reserve, string_view, contiguous data and constexpr help performance — but profile first.",
          q: [
            { k: 'mc', q: 'What does std::move actually do?', o: ['Casts to an rvalue so a move can happen', 'Copies memory', 'Frees memory', 'Moves a file'], a: 0, e: 'It enables, but does not perform, the move.' },
            { k: 'mc', q: 'std::string_view is good for…', o: ['Read-only string parameters without copying', 'Owning strings', 'Thread safety', 'Formatting'], a: 0, e: 'It is a non-owning view.' },
            { k: 'mc', q: 'What does v.reserve(1000) do?', o: ['Allocates capacity without changing size', 'Adds 1000 zeros', 'Shrinks the vector', 'Sorts it'], a: 0, e: 'Avoids repeated reallocations.' }
          ],
          p: { task: 'Explain why returning a local std::vector by value is cheap in modern C++.' } },

        { t: 'Concurrency',
          b: R`
~~~cpp
#include <thread>
#include <mutex>
#include <atomic>
#include <future>

std::atomic<int> nodes{0};
std::mutex logMutex;

void search(int depth) {
    nodes += 1000 * depth;
    std::lock_guard lock(logMutex);         // RAII lock
    std::cout << "depth " << depth << " done\n";
}

int main() {
    std::jthread a(search, 3), b(search, 4); // C++20: joins automatically
}

auto f = std::async(std::launch::async, [] { return 42; });
int result = f.get();
~~~

### Tools
- «std::thread / std::jthread», «std::mutex», «std::lock_guard / std::scoped_lock».
- «std::atomic» for simple shared counters.
- «std::condition_variable» for waiting.
- «std::async» and futures for results.
- Parallel algorithms: «std::sort(std::execution::par, ...)».

Data races are undefined behaviour. Use ThreadSanitizer («-fsanitize=thread»).`,
          m: ["Sharing data without locks or atomics.", "Locking multiple mutexes in different orders — use std::scoped_lock.", "Forgetting to join std::thread (std::terminate is called)."],
          s: "Use jthread, RAII locks, atomics, futures and parallel algorithms; avoid races and deadlocks; test with ThreadSanitizer.",
          q: [
            { k: 'mc', q: 'What happens if a joinable std::thread is destroyed?', o: ['std::terminate is called', 'It detaches silently', 'It joins automatically', 'Nothing'], a: 0, e: 'Use jthread or join explicitly.' },
            { k: 'mc', q: 'Which locks several mutexes without deadlock?', o: ['std::scoped_lock', 'two lock_guards in any order', 'std::atomic', 'sleep'], a: 0, e: 'scoped_lock uses a deadlock-avoidance algorithm.' },
            { k: 'mc', q: 'std::atomic<int> is useful for…', o: ['Simple shared counters without a mutex', 'Large data structures', 'Files', 'Strings'], a: 0, e: 'Atomics give lock-free single-variable operations.' }
          ],
          p: { task: 'Use std::async to evaluate three positions in parallel and sum the results.' } },

        { t: 'Design patterns and architecture',
          b: R`
### Strategy with std::function or templates
~~~cpp
using Evaluator = std::function<int(const Position&)>;
class Engine {
public:
    explicit Engine(Evaluator e) : eval_(std::move(e)) {}
    int score(const Position& p) const { return eval_(p); }
private:
    Evaluator eval_;
};
~~~
Templates give **static** polymorphism with zero overhead; virtual functions give **dynamic** polymorphism.

### PIMPL
Hide implementation details behind a pointer to speed up builds and keep ABIs stable:
~~~cpp
class Board { public: Board(); ~Board(); private: struct Impl; std::unique_ptr<Impl> impl_; };
~~~

### Variants: type-safe unions
~~~cpp
using Move = std::variant<NormalMove, Castle, Promotion>;
std::visit([](const auto& m) { describe(m); }, move);
~~~

### Architecture
Layer engine, rules, UI and I/O; keep the domain free of platform code; prefer value types and clear ownership (who owns, who borrows).`,
          m: ["Deep inheritance hierarchies.", "Unclear ownership with raw pointers everywhere.", "Over-templating code that is not performance-critical."],
          s: "Strategy via std::function or templates, PIMPL for stable interfaces, std::variant for closed sets of types, and clear ownership-driven architecture.",
          q: [
            { k: 'mc', q: 'Static polymorphism in C++ usually uses…', o: ['Templates', 'virtual functions', 'macros', 'exceptions'], a: 0, e: 'Resolved at compile time.' },
            { k: 'mc', q: 'What does PIMPL help with?', o: ['Hiding implementation and reducing rebuilds', 'Faster loops', 'Thread safety', 'Exceptions'], a: 0, e: 'Pointer to IMPLementation.' },
            { k: 'mc', q: 'std::visit is used with…', o: ['std::variant', 'std::vector', 'std::thread', 'std::string'], a: 0, e: 'It dispatches on the active alternative.' }
          ],
          p: { task: 'Model a chess Move as std::variant of three structs and print each with std::visit.' } }
      ], exam: [
        { k: 'mc', q: 'After «auto b = std::move(a);» for a std::string, a is…', o: ['Valid but unspecified (usually empty)', 'Destroyed', 'Undefined behaviour to touch at all', 'Unchanged'], a: 0, e: 'You may reassign or destroy it.' },
        { k: 'mc', q: 'std::jthread differs from std::thread because it…', o: ['Joins automatically on destruction', 'Is faster', 'Cannot share data', 'Runs on the GPU'], a: 0, e: 'Also supports cooperative stop tokens.' }
      ]},

      /* ============ ♔ KING ============ */
      { title: 'Rule the board', lessons: [
        { t: 'Best practices and tooling',
          b: R`
Follow the **C++ Core Guidelines**. Highlights:
- No raw «new/delete»; use RAII and smart pointers.
- Prefer «const», «constexpr», value types and «std::span» / «string_view» for views.
- Make interfaces hard to misuse (strong types, «explicit» constructors, «enum class»).
- Warnings on: «-Wall -Wextra -Wpedantic -Werror».

### Toolkit
- **CMake** + **vcpkg/Conan**.
- **clang-format**, **clang-tidy**, **cppcheck**.
- Sanitizers: address, undefined, thread.
- **GoogleTest/Catch2**, **Google Benchmark**.
- Compiler Explorer (godbolt.org) to see generated assembly.`,
          m: ["Mixing C-style casts into C++ (use static_cast and friends).", "Ignoring sanitizer output.", "Huge headers included everywhere (slow builds)."],
          s: "Core Guidelines, RAII, const-correctness, strong types, strict warnings, static analysis and sanitizers define professional C++.",
          q: [
            { k: 'mc', q: 'Which cast should replace most C-style casts?', o: ['static_cast', 'reinterpret_cast', 'const_cast', '(T)x'], a: 0, e: 'static_cast is explicit and checked.' },
            { k: 'mc', q: 'Why use «enum class» over plain enum?', o: ['Scoped names and no implicit int conversion', 'Smaller size', 'Faster switch', 'Required in C++20'], a: 0, e: 'Stronger typing.' },
            { k: 'mc', q: 'Which website shows compiled assembly for C++ snippets?', o: ['Compiler Explorer (godbolt)', 'npm', 'PyPI', 'Stack Overflow'], a: 0, e: 'godbolt.org.' }
          ],
          p: { task: 'Add clang-tidy and sanitizers to a CMake project (sketch the commands/flags).' } },

        { t: 'Code review and shipping',
          b: R`
### Review checklist
- Ownership and lifetimes clear? Any dangling references/iterators?
- Exception safety: what happens if this line throws?
- Unnecessary copies? Missing «const»? Missing «override»?
- Thread safety?
- Tests and benchmarks for performance claims.

### Shipping
~~~bash
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --parallel
ctest --test-dir build
cpack --config build/CPackConfig.cmake   # installers/packages
~~~
Ship libraries with a stable API, semantic versions and CMake package configs so others can «find_package» them.

### Project idea
Write a small chess engine: board representation, legal move generation (test it with "perft" counts), a minimax search with alpha-beta pruning, and a UCI interface so chess GUIs can play against it.`,
          m: ["Approving code with unclear ownership.", "Shipping Debug builds.", "Breaking ABI without bumping the major version."],
          s: "Review lifetimes, exception safety, copies and threading; build Release with CMake; package and version carefully.",
          q: [
            { k: 'mc', q: 'What is "perft" in chess programming?', o: ['Counting legal move paths to verify a move generator', 'A rating formula', 'A GUI', 'A compiler flag'], a: 0, e: 'Perft results are compared to known numbers.' },
            { k: 'mc', q: 'Which build type enables optimisations?', o: ['Release', 'Debug', 'Trace', 'Check'], a: 0, e: 'Release turns on -O2/-O3.' },
            { k: 'mc', q: 'Alpha-beta pruning improves…', o: ['Minimax search speed by skipping hopeless branches', 'Graphics', 'Memory safety', 'Compile times'], a: 0, e: 'It avoids exploring moves that cannot matter.' }
          ],
          p: { task: 'Outline the modules of a tiny UCI chess engine.' } },

        { t: 'Interview preparation',
          b: R`
Frequent C++ topics:
- Value vs reference vs pointer; const correctness.
- RAII, smart pointers, rule of zero/three/five.
- Virtual functions, vtables, virtual destructors.
- Move semantics and rvalue references.
- Templates vs virtual dispatch.
- STL complexity and iterator invalidation.
- Undefined behaviour examples.

~~~cpp
// Reverse a singly linked list (with unique_ptr ownership)
struct Node { int val; std::unique_ptr<Node> next; };
std::unique_ptr<Node> reverse(std::unique_ptr<Node> head) {
    std::unique_ptr<Node> prev;
    while (head) {
        auto next = std::move(head->next);
        head->next = std::move(prev);
        prev = std::move(head);
        head = std::move(next);
    }
    return prev;
}
~~~
Explain lifetimes as you code — interviewers love hearing who owns what.`,
          m: ["Forgetting virtual destructors in examples.", "Hand-waving about undefined behaviour.", "Not stating complexity."],
          s: "Know memory/ownership, polymorphism, move semantics, templates, STL guarantees and UB — and narrate ownership.",
          q: [
            { k: 'mc', q: 'What is a vtable?', o: ['A table of function pointers used for virtual dispatch', 'A vector of tables', 'A template', 'A debugger view'], a: 0, e: 'Each polymorphic class has one.' },
            { k: 'mc', q: 'The rule of five covers…', o: ['Destructor, copy/move constructors and copy/move assignment', 'Five classes', 'Five threads', 'Five headers'], a: 0, e: 'Special member functions.' },
            { k: 'mc', q: 'Signed integer overflow in C++ is…', o: ['Undefined behaviour', 'Defined to wrap', 'A compile error', 'An exception'], a: 0, e: 'Unsigned wraps; signed overflow is UB.' }
          ],
          p: { task: 'Explain out loud what happens to ownership at each line of the reverse() function.' } }
      ], exam: [
        { k: 'mc', q: 'Which guideline set is maintained by Stroustrup and Sutter?', o: ['C++ Core Guidelines', 'PEP 8', 'MISRA Java', 'Effective Go'], a: 0, e: 'isocpp.github.io/CppCoreGuidelines.' },
        { k: 'mc', q: 'Iterators to a vector may be invalidated by…', o: ['push_back causing reallocation', 'reading elements', 'calling size()', 'const access'], a: 0, e: 'Reallocation moves the elements.' }
      ]}
    ]
  });
})();
