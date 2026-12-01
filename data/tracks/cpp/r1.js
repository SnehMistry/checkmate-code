/* C++ — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('cpp', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Conditions',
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
        m: ['«=» instead of «==».', 'Forgetting break in switch.', 'Switching on a std::string (not allowed — switch needs integers, chars or enums).'],
        s: 'if / else if / else (with optional initialisers), switch with break or [[fallthrough]], and the ternary operator.',
        q: [
          {
            k: 'out',
            code: R`int x = 4;
std::cout << (x % 2 == 0 ? "even" : "odd") << '\n';`,
            o: ['even', 'odd', '0', '1'],
            a: 0,
            e: '4 % 2 is 0.'
          },
          { k: 'mc', q: 'Can you switch on a std::string?', o: ['No', 'Yes', 'Only in C++23', 'Only with auto'], a: 0, e: 'switch needs an integral or enum type.' },
          { k: 'mc', q: 'What does «if (auto d = f(); d > 0)» do?', o: ['Declares d scoped to the if, then tests it', 'Loops while d > 0', 'Is a syntax error', 'Declares d globally'], a: 0, e: 'C++17 if-with-initialiser.' }
        ],
        p: { task: 'Use an enum class Piece { Pawn, Knight, Bishop, Rook, Queen } and a switch to print each value.' }
      },
      {
        t: 'Loops and ranges',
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
        m: ['«for (auto r : v)» copies each element — use «const auto&» for big objects.', 'Modifying a vector (push_back) while iterating it — iterators may be invalidated.', 'Comparing signed int with size_t (compiler warning).'],
        s: 'Use range-based for (with & to modify, const& to avoid copies) and standard algorithms like max_element, accumulate and ranges::sort.',
        q: [
          {
            k: 'out',
            code: R`std::vector<int> v{1, 2, 3};
for (auto x : v) x *= 10;
std::cout << v[0] << '\n';`,
            o: ['1', '10', '0', 'Error'],
            a: 0,
            e: 'auto x is a copy; the vector is unchanged.'
          },
          { k: 'mc', q: 'Best loop variable for reading large objects without copying?', o: ['«const auto&»', '«auto»', '«auto*»', '«auto&&» always'], a: 0, e: 'A const reference avoids copies and prevents changes.' },
          { k: 'fill', q: 'Sum a vector with the numeric library.', code: 'int s = std::___(v.begin(), v.end(), 0);', a: ['accumulate'], e: 'std::accumulate folds a range.' }
        ],
        p: { task: 'Print the 64 squares a1…h8 with nested loops.' }
      },
      {
        t: 'Functions',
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
        m: ['Passing big objects by value (expensive copies).', 'Returning a reference to a local variable (dangling).', 'Lambdas capturing by reference ([&]) that outlive the captured variables.'],
        s: 'Choose value, const& or & parameters deliberately; use default arguments, overloading and lambdas with explicit captures.',
        q: [
          {
            k: 'out',
            code: R`void f(int& x) { x += 1; }
// main:
int a = 1;
f(a); f(a);
std::cout << a << '\n';`,
            o: ['3', '1', '2', 'Error'],
            a: 0,
            e: 'Passed by reference twice: 1 → 2 → 3.'
          },
          {
            k: 'out',
            code: R`int k = 2;
auto g = [k](int n) { return n * k; };
k = 10;
std::cout << g(3) << '\n';`,
            o: ['6', '30', '3', 'Error'],
            a: 0,
            e: 'k was captured by value (2) when the lambda was created.'
          },
          {
            k: 'bug',
            code: R`const std::string& name() {
    std::string n = "Carlsen";
    return n;
}`,
            a: 3,
            e: 'Returning a reference to a local creates a dangling reference.',
            fix: 'Return by value: std::string name()'
          }
        ],
        p: { task: 'Write «bool isLightSquare(int file, int rank)» and a lambda that counts light squares on the board.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Best way to pass a large std::vector you only read?', o: ['«const std::vector<int>&»', '«std::vector<int>»', '«std::vector<int>*» always', '«auto»'], a: 0, e: 'const reference avoids copying.' },
      { k: 'mc', q: 'What does [&] in a lambda do?', o: ['Captures used variables by reference', 'Captures nothing', 'Copies everything', 'Makes it static'], a: 0, e: 'Be careful about lifetimes.' }
    ]
  });
})();
