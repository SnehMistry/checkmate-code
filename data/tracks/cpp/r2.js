/* C++ — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('cpp', 2, {
    title: 'Long diagonals',
    lessons: [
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

Choosing: «vector» by default; «unordered_map» for fast lookups; «map» when you need order; «array» for fixed sizes.`,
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
          { k: 'fill', q: 'C++20: check if a key exists.', code: 'if (elo.___("Ada")) { }', a: ['contains'], e: 'contains() returns bool without inserting.' }
        ],
        p: { task: 'Count opening moves in a vector<string> using an unordered_map and print them sorted by count.' }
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
          { k: 'mc', q: 'std::stoi("abc") throws…', o: ['std::invalid_argument', 'std::out_of_range', 'nothing, returns 0', 'std::bad_alloc'], a: 0, e: 'No digits → invalid_argument.' }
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

«std::filesystem» handles paths, directories, sizes and existence checks portably.`,
        m: ['Not checking that the stream opened.', 'Calling close() manually everywhere instead of relying on RAII.', 'Using C\'s fopen in C++ without good reason.'],
        s: 'ofstream/ifstream read and write files, getline reads lines, std::filesystem handles paths, and RAII closes resources automatically.',
        q: [
          { k: 'mc', q: 'What does RAII guarantee?', o: ['Resources are released when the owning object is destroyed', 'Faster I/O', 'Thread safety', 'Garbage collection'], a: 0, e: 'Destructors clean up.' },
          { k: 'mc', q: 'Which class writes to a file?', o: ['std::ofstream', 'std::ifstream', 'std::cin', 'std::filesystem'], a: 0, e: 'o = output.' },
          { k: 'fill', q: 'Check if a file exists.', code: 'if (std::filesystem::___("games.txt")) { }', a: ['exists'], e: 'fs::exists.' }
        ],
        p: { task: 'Read a PGN file line by line and count lines that start with "[".' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Why prefer std::vector over std::list in most cases?', o: ['Contiguous memory is cache-friendly', 'Lists are deprecated', 'Vectors never reallocate', 'Lists cannot hold ints'], a: 0, e: 'Cache locality usually wins.' },
      { k: 'mc', q: 'What is a structured binding?', o: ['«auto [k, v] = pair;»', 'A template', 'A macro', 'A lambda'], a: 0, e: 'Unpacks tuples, pairs and structs.' }
    ]
  });
})();
