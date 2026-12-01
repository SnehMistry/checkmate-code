/* C++ — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('cpp', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Classes, RAII and the rule of zero',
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
        m: ['Missing virtual destructor in a polymorphic base class.', 'Raw new/delete leading to leaks.', 'Forgetting «override» (typos silently create new functions).'],
        s: 'Classes with constructors, virtual functions and override; smart pointers own memory; follow the rule of zero; default comparisons in C++20.',
        q: [
          { k: 'mc', q: 'Which smart pointer has exactly one owner?', o: ['unique_ptr', 'shared_ptr', 'weak_ptr', 'auto_ptr'], a: 0, e: 'unique_ptr is move-only.' },
          { k: 'mc', q: 'Why make a base class destructor virtual?', o: ['So deleting via a base pointer runs the derived destructor', 'For speed', 'To make it abstract', 'It is required for all classes'], a: 0, e: 'Otherwise behaviour is undefined.' },
          { k: 'mc', q: 'What does «= 0» on a virtual function mean?', o: ['Pure virtual — must be overridden', 'Returns zero', 'Deleted', 'Inline'], a: 0, e: 'Makes the class abstract.' }
        ],
        p: { task: 'Create Piece/Knight/Bishop classes and store them in a vector<unique_ptr<Piece>>; print the total value.' }
      },
      {
        t: 'Templates, modules and testing',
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
        m: ['Putting template definitions in .cpp files (they usually must be visible in headers).', '«using namespace std;» in headers.', 'Unreadable template error messages — use concepts to improve them.'],
        s: 'Templates and concepts give generic code; namespaces and modules organise it; CMake builds it; GoogleTest or Catch2 test it.',
        q: [
          { k: 'mc', q: 'What do concepts (C++20) do?', o: ['Constrain template parameters with readable requirements', 'Create threads', 'Replace classes', 'Manage memory'], a: 0, e: 'Concepts give clearer errors.' },
          { k: 'mc', q: 'Where must most template definitions live?', o: ['In headers (visible to users)', 'In .cpp files only', 'In main', 'In comments'], a: 0, e: 'The compiler needs them at instantiation.' },
          { k: 'mc', q: 'Which is a C++ test framework?', o: ['GoogleTest', 'pytest', 'JUnit', 'Mocha'], a: 0, e: 'Also Catch2 and doctest.' }
        ],
        p: { task: 'Write a template function «clampRating» that works for int and double.' }
      },
      {
        t: 'STL algorithms and complexity',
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
        m: ['Writing hand-rolled loops when an algorithm exists.', 'binary_search on unsorted data.', 'Ignoring iterator invalidation rules.'],
        s: 'Ranges and algorithms express intent clearly; know container complexities; BFS finds shortest paths.',
        q: [
          { k: 'mc', q: 'Complexity of std::map lookups?', o: ['O(log n)', 'O(1)', 'O(n)', 'O(n log n)'], a: 0, e: 'map is a balanced tree.' },
          { k: 'mc', q: 'What does std::views::filter return?', o: ['A lazy view', 'A new vector', 'A sorted copy', 'An int'], a: 0, e: 'Views compute elements on demand.' },
          { k: 'mc', q: 'push_back on a vector is…', o: ['Amortised O(1)', 'Always O(n)', 'O(log n)', 'O(n²)'], a: 0, e: 'Occasional reallocations average out.' }
        ],
        p: { task: 'Sort a vector of Player by rating descending, then by name.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which keyword ensures a function really overrides a base virtual function?', o: ['override', 'virtual', 'final', 'explicit'], a: 0, e: 'override makes the compiler check.' },
      { k: 'mc', q: 'make_unique<T>() returns…', o: ['std::unique_ptr<T>', 'T*', 'std::shared_ptr<T>', 'T&'], a: 0, e: 'A unique_ptr owning a new T.' }
    ]
  });
})();
