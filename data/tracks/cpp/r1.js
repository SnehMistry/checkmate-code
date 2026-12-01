/* C++ — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('cpp', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Booleans and comparisons',
        b: R`
A «bool» holds one of two values: «true» or «false». Every decision a program makes comes down to a bool — like a referee answering "is this move legal?" with yes or no.

### Comparison and logical operators
- «==» equal, «!=» not equal, «<», «<=», «>», «>=».
- «&&» and, «||» or, «!» not (also spelled «and», «or», «not»).

~~~cpp
#include <iostream>

int main() {
    int rating = 1850;
    bool isMaster = rating >= 2200;
    bool canPlayOpen = rating >= 1600 && rating < 2200;
    std::cout << isMaster << ' ' << canPlayOpen << '\n';    // 0 1
    std::cout << std::boolalpha << isMaster << '\n';        // false
    std::cout << (!isMaster || rating > 3000) << '\n';      // true
}
~~~

By default «std::cout» prints bools as «1» and «0». «std::boolalpha» switches to the words «true» and «false».

### Short-circuit evaluation
«&&» stops as soon as the left side is false, and «||» stops as soon as the left side is true. That lets you guard a risky check with a safe one.

~~~cpp
#include <cmath>
#include <iostream>
#include <string>

int main() {
    std::string move = "";
    // Safe: if move is empty, move[0] is never looked at
    if (!move.empty() && move[0] == 'N') std::cout << "knight move\n";
    else std::cout << "not a knight move\n";

    double total = 0.1 + 0.2;
    std::cout << (total == 0.3) << ' '                      // 0 — decimals are approximate
              << (std::abs(total - 0.3) < 1e-9) << '\n';   // 1 — compare with a tolerance
}
~~~

### Numbers as bools
Any number converts to a bool: zero is «false» and everything else is «true».`,
        m: ['Writing «0 < x < 10» — it compiles but compares «(0 < x)» (0 or 1) with 10, so it is almost always true.', 'Comparing doubles with «==» after arithmetic.', 'Using «&» or «|» (bitwise operators) when you mean «&&» or «||».'],
        s: 'bool is true or false; comparisons and &&, ||, ! build conditions; && and || short-circuit; std::boolalpha prints words; compare decimals with a tolerance.',
        q: [
          {
            k: 'out',
            code: R`std::cout << std::boolalpha << (5 > 3) << ' ' << (2 == 3) << '\n';`,
            o: ['true false', '1 0', 'false true', 'true true'],
            a: 0,
            e: 'boolalpha prints bools as words: 5 > 3 is true, 2 == 3 is false.'
          },
          {
            k: 'out',
            code: R`bool b = 10;
std::cout << b << ' ' << (3 < 2 || 4 > 1) << '\n';`,
            o: ['1 1', '10 1', '1 0', '0 1'],
            a: 0,
            e: 'Any non-zero number becomes true (printed as 1); the second test is false || true, which is true.'
          },
          { k: 'mc', q: 'In «a && b», when is «b» not evaluated at all?', o: ['When a is false', 'When a is true', 'Never — both sides always run', 'When b is a function call'], a: 0, e: 'If a is false the whole expression is false, so && short-circuits.' },
          { k: 'fill', q: 'True only when the rating is in the range 1600–2199.', code: 'if (rating >= 1600 ___ rating < 2200) { }', a: ['&&', 'and'], e: 'Both conditions must hold, so use && (or the keyword and).' },
          { k: 'mc', q: 'Why might «0.1 + 0.2 == 0.3» be false?', o: ['Decimals are stored approximately in binary', 'C++ cannot add decimals', '== does not work on doubles', 'It needs std::boolalpha'], a: 0, e: 'Floating-point values are close approximations, so compare with a small tolerance.' },
          {
            k: 'bug',
            code: R`int x = 50;
if (0 < x < 10) std::cout << "in range\n";
else std::cout << "out of range\n";`,
            a: 2,
            e: '«0 < x» gives 1, and «1 < 10» is true, so 50 counts as "in range". Combine two comparisons with &&.',
            fix: 'if (0 < x && x < 10) std::cout << "in range\\n";'
          }
        ],
        p: {
          task: 'Write a program that decides whether a player can enter a tournament: rating between 1400 and 1999 inclusive, or any player with a wildcard.',
          code: R`#include <iostream>

int main() {
    int rating = 1350;
    bool wildcard = true;
    bool canEnter = false;   // replace with your condition
    std::cout << std::boolalpha << canEnter << '\n';
}`
        }
      },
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

Logical operators: «&&», «||», «!» (also spelled «and», «or», «not»).

### Enums, switch and the ternary operator
An «enum class» names a fixed set of choices. «switch» over it reads clearly, and the compiler warns (with «-Wall») if you forget a case. The ternary operator «cond ? a : b» picks one of two values.

~~~cpp
#include <iostream>

enum class Result { Win, Draw, Loss };

int points(Result r) {
    switch (r) {
        case Result::Win:  return 2;
        case Result::Draw: return 1;
        case Result::Loss: return 0;
    }
    return 0;
}

int main() {
    int total = points(Result::Win) + points(Result::Draw);
    std::cout << total << '\n';                                     // 3
    std::cout << (total >= 3 ? "qualified" : "try again") << '\n';  // qualified
}
~~~`,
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
          { k: 'mc', q: 'What does «if (auto d = f(); d > 0)» do?', o: ['Declares d scoped to the if, then tests it', 'Loops while d > 0', 'Is a syntax error', 'Declares d globally'], a: 0, e: 'C++17 if-with-initialiser.' },
          {
            k: 'out',
            code: R`int n = 1;
switch (n) {
    case 1: std::cout << "one ";
    case 2: std::cout << "two ";
    default: std::cout << "end";
}
std::cout << '\n';`,
            o: ['one two end', 'one', 'one end', 'two end'],
            a: 0,
            e: 'Without break, execution falls through into every following case.'
          },
          { k: 'fill', q: 'Stop the switch after printing "rook".', code: 'case \'R\': std::cout << "rook\\n"; ___;', a: ['break'], e: 'break leaves the switch.' },
          {
            k: 'bug',
            code: R`int rating = 1500;
if (rating = 2000) std::cout << "Expert\n";
else std::cout << "Keep going\n";`,
            a: 2,
            e: '«=» assigns 2000 (which is true), so it always prints "Expert". Use «==» to compare.',
            fix: 'if (rating == 2000) std::cout << "Expert\\n";'
          }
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
          { k: 'fill', q: 'Sum a vector with the numeric library.', code: 'int s = std::___(v.begin(), v.end(), 0);', a: ['accumulate'], e: 'std::accumulate folds a range.' },
          {
            k: 'out',
            code: R`int n = 0;
while (n < 10) n += 3;
std::cout << n << '\n';`,
            o: ['12', '9', '10', '3'],
            a: 0,
            e: 'n goes 0, 3, 6, 9, 12; the loop stops once n is no longer below 10.'
          },
          { k: 'mc', q: 'Which loop always runs its body at least once?', o: ['do { … } while (cond);', 'while (cond) { … }', 'for (;;) with a false condition', 'A range-based for over an empty vector'], a: 0, e: 'do-while tests the condition after the body.' },
          {
            k: 'bug',
            code: R`std::vector<int> v{4, 8, 15};
int sum = 0;
for (std::size_t i = 0; i <= v.size(); ++i) sum += v[i];
std::cout << sum << '\n';`,
            a: 3,
            e: 'With «<=» the loop reads v[3], one past the end — undefined behaviour. Valid indexes are 0 to size() - 1.',
            fix: 'for (std::size_t i = 0; i < v.size(); ++i) sum += v[i];'
          }
        ],
        p: { task: 'Print the 64 squares a1…h8 with nested loops.' }
      },
      {
        t: 'break, continue and nested loops',
        b: R`
Sometimes you want to leave a loop early, or skip one round. Two keywords handle that:
- «break» — leave the innermost loop (or switch) immediately.
- «continue» — skip the rest of this round and go to the next one.

~~~cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> ratings{1400, 1650, 2210, 1980, 2300};

    // Find the first player rated 2200 or more, then stop looking
    for (std::size_t i = 0; i < ratings.size(); ++i) {
        if (ratings[i] >= 2200) {
            std::cout << "First master at index " << i << '\n';   // 2
            break;
        }
    }

    // Skip anyone under 1500
    for (int r : ratings) {
        if (r < 1500) continue;
        std::cout << r << ' ';                 // 1650 2210 1980 2300
    }
    std::cout << '\n';
}
~~~

### Nested loops
A loop inside a loop is perfect for a chessboard: the outer loop walks the ranks, the inner loop walks the files.

~~~cpp
#include <iostream>

int main() {
    for (int rank = 8; rank >= 1; --rank) {
        for (char file = 'a'; file <= 'h'; ++file) {
            bool dark = (file - 'a' + rank) % 2 == 1;
            std::cout << (dark ? '#' : '.');
        }
        std::cout << '\n';
    }
}
~~~

«break» inside the inner loop only leaves the inner loop. To stop both loops, put them in a function and «return», or set a flag that the outer loop checks.

### do-while
A «do { … } while (cond);» loop checks the condition **after** the body, so it always runs at least once — handy for "ask again until the answer is valid".`,
        m: ['Expecting «break» in an inner loop to leave the outer loop too.', 'Using «continue» in a while loop before the counter is updated, which creates an infinite loop.', 'Forgetting the semicolon after «while (cond)» in a do-while.'],
        s: 'break leaves the innermost loop, continue jumps to the next round, nested loops walk grids like the board, and do-while always runs once.',
        q: [
          {
            k: 'out',
            code: R`for (int i = 1; i <= 6; ++i) {
    if (i == 3) continue;
    if (i == 5) break;
    std::cout << i;
}
std::cout << '\n';`,
            o: ['124', '1245', '12', '12456'],
            a: 0,
            e: '3 is skipped by continue, and the loop stops at 5 before printing it.'
          },
          {
            k: 'out',
            code: R`int count = 0;
for (int r = 0; r < 3; ++r)
    for (int f = 0; f < 4; ++f)
        ++count;
std::cout << count << '\n';`,
            o: ['12', '7', '4', '3'],
            a: 0,
            e: 'The inner loop runs 4 times for each of the 3 outer rounds: 3 × 4 = 12.'
          },
          { k: 'mc', q: 'A «break» inside an inner loop…', o: ['Leaves only the inner loop', 'Leaves both loops', 'Ends the program', 'Restarts the outer loop from zero'], a: 0, e: 'break affects only the innermost enclosing loop or switch.' },
          { k: 'fill', q: 'Skip the rest of this round for even squares.', code: 'if (sq % 2 == 0) ___;', a: ['continue'], e: 'continue jumps straight to the next iteration.' },
          { k: 'mc', q: 'What is a clean way to stop two nested loops at once?', o: ['Put them in a function and return', 'Write break twice on one line', 'Use continue', 'Call main() again'], a: 0, e: 'return leaves the whole function, including every loop inside it.' },
          {
            k: 'bug',
            code: R`int i = 0;
while (i < 5) {
    if (i == 2) continue;
    std::cout << i;
    ++i;
}`,
            a: 3,
            e: 'When i is 2, continue skips ++i, so i stays 2 forever: an infinite loop.',
            fix: '    if (i == 2) { ++i; continue; }'
          }
        ],
        p: {
          task: 'Print the board pattern from the lesson, but stop at the first rank where a "piece" square (file e, rank 4) is found and print its name.',
          code: R`#include <iostream>

int main() {
    for (int rank = 8; rank >= 1; --rank) {
        for (char file = 'a'; file <= 'h'; ++file) {
            // your code
        }
    }
}`
        }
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

// Lambdas (written inside a function such as main)
auto doubled = [](int n) { return n * 2; };
int bonus = 5;
auto withBonus = [bonus](int n) { return n + bonus; };   // captures bonus by value
~~~

Parameter guide: small types by value («int»), large read-only by «const T&», outputs by «T&».

### Declare before you call
The compiler reads top to bottom, so a function must be **declared** before it is used. A declaration (prototype) can come first and the definition later:

~~~cpp
#include <iostream>

// Declaration: name, parameters and return type
int material(int pawns, int knights, int bishops, int rooks, int queens);

int main() {
    std::cout << material(8, 2, 2, 2, 1) << '\n';   // 39
}

// Definition: the body
int material(int pawns, int knights, int bishops, int rooks, int queens) {
    return pawns + 3 * (knights + bishops) + 5 * rooks + 9 * queens;
}
~~~`,
        m: ['Passing big objects by value (expensive copies).', 'Returning a reference to a local variable (dangling).', 'Lambdas capturing by reference ([&]) that outlive the captured variables.'],
        s: 'Choose value, const& or & parameters deliberately; use default arguments, overloading and lambdas with explicit captures.',
        q: [
          {
            k: 'out',
            code: R`#include <iostream>
void f(int& x) { x += 1; }
int main() {
    int a = 1;
    f(a); f(a);
    std::cout << a << '\n';
}`,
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
          },
          { k: 'mc', q: 'You call «score()» in main, but «score» is defined further down the file with no declaration above main. What happens?', o: ['A compile error: score was not declared', 'It works because the linker finds it', 'It runs but returns 0', 'A runtime crash'], a: 0, e: 'The compiler reads top to bottom; add a prototype above main or move the definition up.' },
          { k: 'fill', q: 'Let the function change the caller\'s score.', code: 'void addPoints(int___ score) { score += 10; }', a: ['&'], e: 'int& makes score a reference to the caller\'s variable.' }
        ],
        p: { task: 'Write «bool isLightSquare(int file, int rank)» and a lambda that counts light squares on the board.' }
      },
      {
        t: 'Scope and lifetime',
        b: R`
A variable's **scope** is the part of the code where its name can be used. Its **lifetime** is how long the object exists. For ordinary local variables both end at the closing brace «}» of the block that declared them.

~~~cpp
#include <iostream>

int main() {
    int score = 10;
    {
        int bonus = 5;            // bonus exists only inside these braces
        score += bonus;
    }
    // std::cout << bonus;        // error: bonus is out of scope

    for (int i = 0; i < 3; ++i) {
        // i exists only inside the loop
    }
    std::cout << score << '\n';   // 15
}
~~~

### Shadowing
An inner variable with the same name **hides** (shadows) the outer one. It is legal but confusing; «-Wshadow» warns about it.

### static locals, globals and namespaces
- A «static» local variable is created once and keeps its value between calls.
- **Global** variables live for the whole program and can be changed from anywhere, which makes bugs hard to trace. Prefer passing values to functions.
- A «namespace» groups related names so they do not clash with other code.

~~~cpp
#include <iostream>

int nextGameId() {
    static int id = 0;    // initialised once, lives for the whole program
    return ++id;
}

namespace chess {
    constexpr int boardSize = 8;
}

int main() {
    nextGameId();
    nextGameId();
    std::cout << nextGameId() << '\n';       // 3
    std::cout << chess::boardSize << '\n';   // 8
}
~~~`,
        m: ['Using a variable after the block that declared it has closed.', 'Accidentally declaring a new variable inside a loop (shadowing) instead of updating the outer one.', 'Using global variables to pass data between functions.'],
        s: 'Local names live until the closing brace of their block. Inner names can shadow outer ones. static locals keep their value between calls, and namespaces group names safely.',
        q: [
          {
            k: 'out',
            code: R`int x = 1;
{
    int x = 2;
    std::cout << x;
}
std::cout << x << '\n';`,
            o: ['21', '22', '11', '12'],
            a: 0,
            e: 'Inside the block the inner x (2) shadows the outer one; after the block the outer x (1) is visible again.'
          },
          {
            k: 'out',
            code: R`#include <iostream>
int tick() { static int n = 0; n += 2; return n; }
int main() {
    tick(); tick();
    std::cout << tick() << '\n';
}`,
            o: ['6', '2', '0', '4'],
            a: 0,
            e: 'The static n keeps its value across calls: 2, 4, 6.'
          },
          { k: 'mc', q: 'When is an ordinary local variable destroyed?', o: ['At the closing brace of its block', 'When the program ends', 'When you call delete', 'Never'], a: 0, e: 'Automatic variables end their lifetime when their scope ends.' },
          { k: 'fill', q: 'Make calls keep its value between calls to the function.', code: '___ int calls = 0;', a: ['static'], e: 'A static local is initialised once and lives for the whole program.' },
          { k: 'mc', q: 'Why are global variables usually avoided?', o: ['Any code can change them, so bugs are hard to trace', 'They are slower to read', 'C++ does not allow them', 'They cannot hold strings'], a: 0, e: 'Hidden shared state makes programs hard to reason about and test.' },
          {
            k: 'bug',
            code: R`int total = 0;
for (int g = 0; g < 3; ++g) {
    int total = total + 10;
}
std::cout << total << '\n';   // expected 30`,
            a: 3,
            e: 'Line 3 declares a new total that shadows the outer one (and reads itself before it is initialised). Update the outer variable instead.',
            fix: '    total += 10;'
          }
        ],
        p: {
          task: 'Write a function «int movesPlayed()» that uses a static local counter and returns how many times it has been called.',
          code: R`#include <iostream>

int movesPlayed() {
    // your static counter here
    return 0;
}

int main() {
    movesPlayed(); movesPlayed();
    std::cout << movesPlayed() << '\n';   // should print 3
}`
        }
      },
      {
        t: 'std::vector and std::array basics',
        b: R`
A **collection** stores many values under one name. C++ has two you will use every day:
- «std::vector<T>» — a list that can grow and shrink («#include <vector>»).
- «std::array<T, N>» — exactly N values, fixed when you compile («#include <array>»).

~~~cpp
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> moves{"e4", "e5"};
    moves.push_back("Nf3");                     // add to the end
    std::cout << moves.size() << '\n';          // 3
    std::cout << moves[0] << ' ' << moves.back() << '\n';   // e4 Nf3
    moves.pop_back();                           // remove the last one
    std::cout << moves.size() << ' ' << moves.empty() << '\n';   // 2 0

    for (const auto& m : moves) std::cout << m << ' ';   // e4 e5
    std::cout << '\n';
}
~~~

Indexes start at 0, so valid positions are «0» to «size() - 1». «v[i]» does no checking; «v.at(i)» throws «std::out_of_range» if «i» is too big.

### std::array and 2D boards
~~~cpp
#include <array>
#include <iostream>

int main() {
    std::array<int, 5> values{1, 3, 3, 5, 9};   // pawn, knight, bishop, rook, queen
    int sum = 0;
    for (int v : values) sum += v;
    std::cout << sum << ' ' << values.size() << '\n';   // 21 5

    std::array<std::array<char, 8>, 8> board{};          // 8×8, all '\0'
    for (auto& row : board) row.fill('.');
    board[0][4] = 'K';                                    // white king on e1
    std::cout << board[0][4] << board[0][3] << '\n';      // K.
}
~~~

Pass collections to functions by «const std::vector<T>&» to avoid copying them.`,
        m: ['Assigning to «v[0]» on an empty vector — there is no element 0 yet; use «push_back».', 'Looping with «i <= v.size()», which reads one past the end.', 'Passing a vector by value to a function that only reads it.'],
        s: 'std::vector grows with push_back and shrinks with pop_back; std::array has a fixed size. Index from 0 to size() - 1, use at() for checked access, and pass by const& to read.',
        q: [
          {
            k: 'out',
            code: R`std::vector<int> v{3, 1, 4};
v.push_back(1);
v.pop_back();
v.push_back(5);
std::cout << v.size() << ' ' << v.back() << '\n';`,
            o: ['4 5', '5 5', '4 1', '3 4'],
            a: 0,
            e: 'push 1 → 4 items, pop → 3, push 5 → 4 items ending in 5.'
          },
          {
            k: 'out',
            code: R`std::array<int, 3> a{};
a[1] = 7;
std::cout << a[0] + a[1] + a[2] << ' ' << a.size() << '\n';`,
            o: ['7 3', '7 1', '0 3', 'Error'],
            a: 0,
            e: '{} sets every element to 0; only a[1] becomes 7. The size is always 3.'
          },
          { k: 'mc', q: 'What is the main difference between std::vector and std::array?', o: ['A vector can change size; an array\'s size is fixed at compile time', 'Arrays can only hold ints', 'Vectors cannot be indexed', 'Arrays are always slower'], a: 0, e: 'std::array<T, N> has N built into its type.' },
          { k: 'fill', q: 'Add "e4" to the end of the vector.', code: 'moves.___("e4");', a: ['push_back', 'emplace_back'], e: 'push_back (or emplace_back) appends an element.' },
          { k: 'mc', q: 'What does «v.at(10)» do on a vector with 3 elements?', o: ['Throws std::out_of_range', 'Returns 0', 'Adds elements up to index 10', 'Silently reads random memory'], a: 0, e: 'at() checks the index; operator[] does not.' },
          {
            k: 'bug',
            code: R`std::vector<int> scores;
scores[0] = 10;
std::cout << scores.size() << '\n';`,
            a: 2,
            e: 'The vector is empty, so there is no element 0 to assign — undefined behaviour.',
            fix: 'scores.push_back(10);'
          }
        ],
        p: {
          task: 'Store five game results ("W", "D" or "L") in a vector and print the total points (win 1, draw 0.5).',
          code: R`#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> results{"W", "D", "L", "W", "W"};
    double points = 0;
    // your loop here
    std::cout << points << '\n';   // 3.5
}`
        }
      },
      {
        t: 'Solving problems step by step',
        b: R`
Good programmers rarely type a solution in one go. They follow a plan, like a chess player who checks every candidate move:

1. **Understand** the input and the output. Write two or three examples by hand.
2. **Break** the problem into small jobs, one function each.
3. **Write** the simplest version that works.
4. **Test** with your hand-made examples, including edge cases (empty input, the largest value).
5. **Improve** names, remove repetition, then test again.

### Example: who is ahead in material?
Upper-case letters are White's pieces and lower-case are Black's.

~~~cpp
#include <cctype>
#include <iostream>
#include <string>

// Job 1: the value of one piece
int pieceValue(char p) {
    switch (std::tolower(p)) {
        case 'p': return 1;
        case 'n': case 'b': return 3;
        case 'r': return 5;
        case 'q': return 9;
        default:  return 0;   // kings and unknown letters
    }
}

// Job 2: combine the values
int materialBalance(const std::string& pieces) {
    int balance = 0;
    for (char c : pieces) {
        if (std::isupper(c)) balance += pieceValue(c);   // White
        else balance -= pieceValue(c);                   // Black
    }
    return balance;
}

int main() {
    // Job 3: test with cases you can check by hand
    std::cout << materialBalance("KQRkr") << '\n';   // 9
    std::cout << materialBalance("KPPkn") << '\n';   // -1
    std::cout << materialBalance("") << '\n';        // 0 (edge case)
}
~~~

### Recursion: a function that calls itself
Some problems shrink into a smaller copy of themselves. A **recursive** function needs a **base case** (when to stop) and a step that moves toward it. The famous wheat-and-chessboard legend puts 1 grain on the first square and doubles on every square:

~~~cpp
#include <iostream>

unsigned long long grainsOn(int square) {   // square 1..64
    if (square == 1) return 1;              // base case
    return 2 * grainsOn(square - 1);        // smaller problem
}

int main() {
    std::cout << grainsOn(10) << '\n';      // 512
    std::cout << grainsOn(64) << '\n';      // 9223372036854775808
}
~~~`,
        m: ['Starting to code before writing down a few example inputs and outputs.', 'Writing one giant main instead of small, testable functions.', 'A recursive function without a correct base case — it never stops (or returns the wrong value).'],
        s: 'Understand the problem with examples, split it into small functions, test with hand-checked and edge cases, and use recursion when a problem contains a smaller copy of itself.',
        q: [
          {
            k: 'out',
            code: R`#include <iostream>
int sumTo(int n) { return n == 0 ? 0 : n + sumTo(n - 1); }
int main() {
    std::cout << sumTo(4) << '\n';
}`,
            o: ['10', '4', '0', '24'],
            a: 0,
            e: '4 + 3 + 2 + 1 + 0 = 10; the base case n == 0 stops the recursion.'
          },
          {
            k: 'out',
            code: R`std::string rank8 = "rnbqkbnr";
int knights = 0;
for (char c : rank8) if (c == 'n') ++knights;
std::cout << knights << '\n';`,
            o: ['2', '1', '8', '0'],
            a: 0,
            e: 'The string contains two lower-case n characters.'
          },
          { k: 'mc', q: 'What is a base case in recursion?', o: ['The condition where the function stops calling itself', 'The first line of main', 'The largest input', 'A default argument'], a: 0, e: 'Without a base case, recursion never ends (and the stack overflows).' },
          { k: 'mc', q: 'What should you do before writing code for a new problem?', o: ['Work through a few example inputs and outputs by hand', 'Pick the fastest algorithm you know', 'Write all the code in main', 'Add comments to every line'], a: 0, e: 'Examples show you understand the task and become your first tests.' },
          { k: 'fill', q: 'Complete the recursive call.', code: 'long factorial(int n) {\n    if (n <= 1) return 1;\n    return n * ___(n - 1);\n}', a: ['factorial'], e: 'The function calls itself with a smaller n.' },
          {
            k: 'bug',
            code: R`int factorial(int n) {
    if (n == 0) return 0;
    return n * factorial(n - 1);
}`,
            a: 2,
            e: 'The base case returns 0, so every result is multiplied by 0. 0! is 1.',
            fix: '    if (n == 0) return 1;'
          }
        ],
        p: {
          task: 'Write «int countPieces(const std::string& fenRank, char piece)» and test it on "rnbqkbnr" and an empty string. Then write a recursive version.',
          code: R`#include <iostream>
#include <string>

int countPieces(const std::string& fenRank, char piece) {
    // your code
    return 0;
}

int main() {
    std::cout << countPieces("rnbqkbnr", 'b') << '\n';   // 2
    std::cout << countPieces("", 'b') << '\n';           // 0
}`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Best way to pass a large std::vector you only read?', o: ['«const std::vector<int>&»', '«std::vector<int>»', '«std::vector<int>*» always', '«auto»'], a: 0, e: 'const reference avoids copying.' },
      { k: 'mc', q: 'What does [&] in a lambda do?', o: ['Captures used variables by reference', 'Captures nothing', 'Copies everything', 'Makes it static'], a: 0, e: 'Be careful about lifetimes.' },
      {
        k: 'out',
        code: R`std::cout << (true && !false) << (false || false) << '\n';`,
        o: ['10', '11', '01', 'truefalse'],
        a: 0,
        e: 'true && true is true (1); false || false is false (0). Without boolalpha they print as digits.'
      },
      {
        k: 'out',
        code: R`char p = 'B';
switch (p) {
    case 'N':
    case 'B': std::cout << 3; break;
    case 'R': std::cout << 5; break;
    default: std::cout << 0;
}
std::cout << '\n';`,
        o: ['3', '35', '350', '0'],
        a: 0,
        e: 'B matches the case that prints 3, and break stops there.'
      },
      {
        k: 'out',
        code: R`int total = 0;
for (int i = 1; i <= 4; ++i) total += i * i;
std::cout << total << '\n';`,
        o: ['30', '10', '16', '14'],
        a: 0,
        e: '1 + 4 + 9 + 16 = 30.'
      },
      {
        k: 'out',
        code: R`int found = -1;
for (int i = 0; i < 5; ++i) {
    if (i * i > 6) { found = i; break; }
}
std::cout << found << '\n';`,
        o: ['3', '4', '-1', '2'],
        a: 0,
        e: '3 × 3 = 9 is the first square above 6, and break stops the loop.'
      },
      { k: 'fill', q: 'This function returns nothing.', code: '___ printBoard() {\n    std::cout << "board\\n";\n}', a: ['void'], e: 'void means "no return value".' },
      { k: 'fill', q: 'Loop over names without copying each string.', code: 'for (const auto___ name : names) std::cout << name;', a: ['&'], e: 'const auto& binds a reference to each element.' },
      {
        k: 'bug',
        code: R`std::vector<std::string> moves{"e4", "e5"};
for (int i = 0; i < 3; ++i)
    std::cout << moves.at(i) << '\n';`,
        a: 2,
        e: 'The vector has 2 elements, so at(2) throws std::out_of_range. Loop up to size().',
        fix: 'for (std::size_t i = 0; i < moves.size(); ++i)'
      },
      {
        k: 'bug',
        code: R`void promote(std::string piece) {
    piece = "Queen";
}
// later:
std::string p = "Pawn";
promote(p);
std::cout << p << '\n';   // expected Queen`,
        a: 1,
        e: 'The parameter is a copy, so the caller\'s string never changes. Take it by reference.',
        fix: 'void promote(std::string& piece) {'
      },
      { k: 'mc', q: 'What is special about «static int n = 0;» inside a function?', o: ['It is initialised once and keeps its value between calls', 'It resets to 0 on every call', 'It can be used from any file', 'It cannot be changed'], a: 0, e: 'Static locals live for the whole program.' },
      { k: 'mc', q: 'Which container\'s size is fixed when the program is compiled?', o: ['std::array', 'std::vector', 'std::string', 'std::map'], a: 0, e: 'std::array<T, N> has its size N in the type.' },
      {
        k: 'out',
        code: R`auto isEven = [](int n) { return n % 2 == 0; };
std::cout << isEven(4) + isEven(7) + isEven(10) << '\n';`,
        o: ['2', '3', '1', 'truefalsetrue'],
        a: 0,
        e: 'bools add as 1 and 0: true + false + true = 2.'
      },
      {
        k: 'out',
        code: R`std::vector<int> v{5, 3, 8};
std::cout << std::count_if(v.begin(), v.end(), [](int x) { return x > 4; }) << '\n';`,
        o: ['2', '1', '3', '13'],
        a: 0,
        e: '5 and 8 are greater than 4.'
      },
      { k: 'mc', q: 'How should you test a function like materialBalance?', o: ['With small inputs you can check by hand, including an empty one', 'Only with the largest possible input', 'By reading the code once', 'Tests are only for big companies'], a: 0, e: 'Hand-checked examples and edge cases catch most mistakes.' }
    ]
  });
})();
