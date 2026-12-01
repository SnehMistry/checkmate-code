/* C++ — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('cpp', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Classes and encapsulation',
        b: R`
A «class» is a struct that guards its data. Members are **private** by default (a struct's are public), so outside code must go through the public **member functions**. That lets the class keep its **invariants** — rules that are always true, like "a chess clock never shows negative time".

~~~cpp
#include <iostream>
#include <stdexcept>

class ChessClock {
public:
    explicit ChessClock(int seconds) : remaining_(seconds) {   // member initialiser list
        if (seconds <= 0) throw std::invalid_argument("time must be positive");
    }
    void spend(int seconds) {
        remaining_ = seconds >= remaining_ ? 0 : remaining_ - seconds;
    }
    int remaining() const { return remaining_; }   // const: promises not to change the object
    bool flagged() const { return remaining_ == 0; }

private:
    int remaining_;   // invariant: never negative
};

int main() {
    ChessClock white(300);
    white.spend(120);
    std::cout << white.remaining() << ' ' << white.flagged() << '\n';   // 180 0
    white.spend(500);
    std::cout << white.remaining() << ' ' << white.flagged() << '\n';   // 0 1
    // white.remaining_ = 999;   // error: remaining_ is private
}
~~~

### Key ideas
- **Constructors** set up a valid object. Initialise members in the **initialiser list** («: remaining_(seconds)»), not by assigning in the body.
- «explicit» stops a one-argument constructor from being used for silent conversions («ChessClock c = 300;» will not compile).
- A «const» member function can be called on const objects and references.
- «this» points to the current object; returning «*this» lets calls chain.
- A «static» member belongs to the class, not to each object.

~~~cpp
#include <iostream>
#include <string>
#include <utility>

class Player {
public:
    Player() = default;                                       // uses the member defaults
    Player(std::string name, int rating) : name_(std::move(name)), rating_(rating) { ++count_; }

    Player& addPoints(int pts) { rating_ += pts; return *this; }   // chainable
    const std::string& name() const { return name_; }
    int rating() const { return rating_; }
    static int count() { return count_; }

private:
    std::string name_ = "Anonymous";
    int rating_ = 1200;
    static inline int count_ = 0;                             // C++17 inline static member
};

int main() {
    Player guest;
    Player ada("Ada", 2800);
    ada.addPoints(5).addPoints(5);
    std::cout << guest.name() << ' ' << guest.rating() << '\n';   // Anonymous 1200
    std::cout << ada.name() << ' ' << ada.rating() << '\n';       // Ada 2810
    std::cout << Player::count() << '\n';                         // 1
}
~~~`,
        m: ['Forgetting «const» on member functions that only read, so they cannot be called on const references.', 'Assigning members in the constructor body instead of using the initialiser list (const and reference members cannot be assigned at all).', 'Making every member public with getters and setters for everything — that is a struct with extra steps, not encapsulation.'],
        s: 'Classes hide data behind public member functions so invariants hold. Use initialiser lists, explicit single-argument constructors, const member functions, and static members for class-wide data.',
        q: [
          { k: 'mc', q: 'What is the only language difference between «class» and «struct»?', o: ['Default access: class members are private, struct members are public', 'Only classes can have functions', 'Structs cannot have constructors', 'Classes are stored on the heap'], a: 0, e: 'Apart from default access (and default inheritance), they are the same.' },
          {
            k: 'out',
            code: R`#include <iostream>
class Counter {
public:
    explicit Counter(int start) : n_(start) {}
    void bump() { n_ += 2; }
    int value() const { return n_; }
private:
    int n_;
};
int main() {
    Counter c(5);
    c.bump(); c.bump();
    std::cout << c.value() << '\n';
}`,
            o: ['9', '5', '7', '2'],
            a: 0,
            e: 'n_ starts at 5 and two bumps add 4.'
          },
          { k: 'fill', q: 'Promise that this getter does not modify the object.', code: 'int rating() ___ { return rating_; }', a: ['const'], e: 'A const member function can be called on const objects.' },
          { k: 'mc', q: 'What does «explicit» on a one-argument constructor prevent?', o: ['Implicit conversions such as «ChessClock c = 300;»', 'Copying the object', 'Inheritance', 'Calling the constructor at all'], a: 0, e: 'It forces callers to construct the type on purpose.' },
          { k: 'mc', q: 'Why keep data members private?', o: ['So the class can enforce its invariants', 'Private members are faster', 'The compiler requires it', 'To save memory'], a: 0, e: 'If anyone can write the data, nobody can guarantee it stays valid.' },
          {
            k: 'bug',
            code: R`class Board {
public:
    int pieces() { return 32; }
};
void show(const Board& b) {
    std::cout << b.pieces() << '\n';
}`,
            a: 3,
            e: 'b is a const reference, so only const member functions can be called on it.',
            fix: '    int pieces() const { return 32; }'
          }
        ],
        p: {
          task: 'Write a «class Score» that stores wins, draws and losses privately, with «addWin()», «addDraw()», «addLoss()» and a const «points()» (win 1, draw 0.5).',
          code: R`#include <iostream>

class Score {
public:
    // your member functions
private:
    int wins_ = 0, draws_ = 0, losses_ = 0;
};

int main() {
    Score s;
    // s.addWin(); s.addDraw();
    // std::cout << s.points() << '\n';   // 1.5
}`
        }
      },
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
          { k: 'mc', q: 'What does «= 0» on a virtual function mean?', o: ['Pure virtual — must be overridden', 'Returns zero', 'Deleted', 'Inline'], a: 0, e: 'Makes the class abstract.' },
          {
            k: 'out',
            code: R`#include <iostream>
#include <memory>
struct Piece {
    virtual ~Piece() { std::cout << "~Piece "; }
    virtual int value() const { return 0; }
};
struct Queen : Piece {
    ~Queen() override { std::cout << "~Queen "; }
    int value() const override { return 9; }
};
int main() {
    {
        std::unique_ptr<Piece> p = std::make_unique<Queen>();
        std::cout << p->value() << ' ';
    }
    std::cout << '\n';
}`,
            o: ['9 ~Queen ~Piece', '9 ~Piece', '0 ~Piece', '9 ~Piece ~Queen'],
            a: 0,
            e: 'The virtual call picks Queen::value. At the closing brace unique_ptr deletes the Queen: the derived destructor runs first, then the base one.'
          },
          { k: 'fill', q: 'Create a Rook owned by a unique_ptr.', code: 'auto p = std::___<Rook>(\'w\');', a: ['make_unique'], e: 'std::make_unique allocates the object and returns a unique_ptr that owns it.' },
          {
            k: 'bug',
            code: R`struct Piece {
    ~Piece() = default;
    virtual int value() const = 0;
};
struct Rook : Piece { std::string name = "rook"; int value() const override { return 5; } };
std::unique_ptr<Piece> p = std::make_unique<Rook>();`,
            a: 2,
            e: 'Deleting a Rook through a Piece pointer without a virtual destructor is undefined behaviour (Rook\'s string is never destroyed properly).',
            fix: '    virtual ~Piece() = default;'
          }
        ],
        p: { task: 'Create Piece/Knight/Bishop classes and store them in a vector<unique_ptr<Piece>>; print the total value.' }
      },
      {
        t: 'Inheritance and polymorphism in depth',
        b: R`
**Inheritance** says "a Knight *is a* Piece". The derived class gets the base's members and can **override** its virtual functions. **Polymorphism** means one call — «p->value()» — runs different code depending on the real type of the object.

~~~cpp
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Piece {
public:
    explicit Piece(char colour) : colour_(colour) {}
    virtual ~Piece() = default;
    virtual std::string name() const { return "piece"; }
    virtual int value() const = 0;
    std::string describe() const {               // not virtual, but calls virtual functions
        return std::string(1, colour_) + " " + name() + " (" + std::to_string(value()) + ")";
    }
protected:
    char colour_;                                // visible to derived classes, not to outsiders
};

class Knight : public Piece {
public:
    using Piece::Piece;                          // reuse Piece's constructor
    std::string name() const override { return "knight"; }
    int value() const override { return 3; }
};

class Queen final : public Piece {               // final: nothing may derive from Queen
public:
    using Piece::Piece;
    std::string name() const override { return "queen"; }
    int value() const override { return 9; }
};

int main() {
    std::vector<std::unique_ptr<Piece>> army;
    army.push_back(std::make_unique<Knight>('w'));
    army.push_back(std::make_unique<Queen>('b'));
    for (const auto& p : army) std::cout << p->describe() << '\n';
    // w knight (3)
    // b queen (9)
}
~~~

### How it works
Each class with virtual functions has a hidden table of function pointers (the **vtable**). A call through a pointer or reference looks up the right function at run time. Constructors run base-first; destructors run derived-first.

### Slicing
Polymorphism only works through **pointers or references**. Copying a derived object into a base *value* keeps only the base part — the object is **sliced**.

~~~cpp
#include <iostream>

struct Base {
    virtual ~Base() = default;
    virtual const char* who() const { return "Base"; }
};
struct Derived : Base {
    const char* who() const override { return "Derived"; }
};

void byValue(Base b)      { std::cout << b.who() << '\n'; }   // copies only the Base part
void byRef(const Base& b) { std::cout << b.who() << '\n'; }

int main() {
    Derived d;
    byValue(d);   // Base    ← sliced!
    byRef(d);     // Derived
}
~~~

### Composition over inheritance
Use inheritance for true "is-a" relationships with a shared interface. When one thing simply *has* another (a Game has a Board and two Clocks), store it as a member instead. Deep hierarchies are hard to change.`,
        m: ['Passing polymorphic objects by value, which slices them.', 'Changing a signature slightly (dropping «const») so the function hides instead of overrides — «override» catches this.', 'Calling virtual functions from a constructor and expecting the derived version (it is not used yet).'],
        s: 'Public inheritance models is-a; virtual functions plus override give run-time polymorphism through pointers and references; protected shares with derived classes; final stops further overriding; prefer composition for has-a.',
        q: [
          {
            k: 'out',
            code: R`#include <iostream>
struct A { virtual int f() const { return 1; } virtual ~A() = default; };
struct B : A { int f() const override { return 2; } };
int main() {
    B b;
    A& r = b;
    A copy = b;
    std::cout << r.f() << copy.f() << '\n';
}`,
            o: ['21', '22', '11', '12'],
            a: 0,
            e: 'The reference sees the real B (2); the copy was sliced into a plain A (1).'
          },
          {
            k: 'out',
            code: R`#include <iostream>
struct Base { Base() { std::cout << "B"; } ~Base() { std::cout << "~B"; } };
struct Derived : Base { Derived() { std::cout << "D"; } ~Derived() { std::cout << "~D"; } };
int main() {
    { Derived d; }
    std::cout << '\n';
}`,
            o: ['BD~D~B', 'DB~B~D', 'BD~B~D', 'D~D'],
            a: 0,
            e: 'Construction goes base then derived; destruction goes in reverse.'
          },
          { k: 'mc', q: 'Who can access a «protected» member?', o: ['The class itself and classes derived from it', 'Everyone', 'Only the class itself', 'Only friends'], a: 0, e: 'protected sits between public and private.' },
          { k: 'mc', q: 'What does «class Queen final : public Piece» mean?', o: ['No class may inherit from Queen', 'Queen cannot be created', 'Queen\'s members are constant', 'Queen is abstract'], a: 0, e: 'final on a class (or a virtual function) blocks further derivation (or overriding).' },
          { k: 'fill', q: 'Make Bishop publicly inherit from Piece.', code: 'class Bishop : ___ Piece {', a: ['public'], e: 'Public inheritance keeps Piece\'s public interface public in Bishop.' },
          {
            k: 'bug',
            code: R`struct Piece {
    virtual ~Piece() = default;
    virtual int value() const { return 0; }
};
struct Rook : Piece {
    int value() override { return 5; }
};`,
            a: 6,
            e: 'Without const the signature differs, so nothing is overridden; override turns that into a compile error.',
            fix: '    int value() const override { return 5; }'
          }
        ],
        p: {
          task: 'Add Bishop and Rook classes to the lesson\'s Piece hierarchy. Then write a «Game» class that *has* a vector of pieces (composition) and a «material()» function.',
          code: R`class Game {
public:
    void add(std::unique_ptr<Piece> p) { pieces_.push_back(std::move(p)); }
    int material() const;   // sum of values
private:
    std::vector<std::unique_ptr<Piece>> pieces_;
};`
        }
      },
      {
        t: 'Operator overloading and value types',
        b: R`
A **value type** behaves like an «int»: you can copy it, compare it and combine it with operators. C++ lets your own types do the same by defining functions named «operator+», «operator==» and so on.

~~~cpp
#include <compare>
#include <iostream>

struct Square {
    int file = 0;   // 0..7 = a..h
    int rank = 0;   // 0..7 = 1..8
    auto operator<=>(const Square&) const = default;   // C++20: ==, !=, <, <=, >, >=
};

struct Offset { int df, dr; };

Square operator+(Square s, Offset o) { return {s.file + o.df, s.rank + o.dr}; }

std::ostream& operator<<(std::ostream& os, const Square& s) {
    return os << static_cast<char>('a' + s.file) << s.rank + 1;
}

int main() {
    Square e2{4, 1};
    Square e4 = e2 + Offset{0, 2};
    std::cout << e2 << " -> " << e4 << '\n';                         // e2 -> e4
    std::cout << (e4 == Square{4, 3}) << ' ' << (e2 < e4) << '\n';   // 1 1
}
~~~

The defaulted **spaceship operator** «<=>» compares members in declaration order and gives you all six comparisons.

### Conventions that avoid surprises
- Keep the usual meaning: «+» adds, «==» compares. Never make «+» print or delete.
- Write «+=» as a member that returns «*this» by reference, then build «+» from it.
- Make symmetric operators (like «+» and «==») non-members or «friend»s, so both sides convert the same way.
- «operator<<» takes and returns «std::ostream&», so calls chain.

~~~cpp
#include <iostream>

class Points {                       // stored in half-points: 1.5 points = 3
public:
    constexpr explicit Points(int halves = 0) : halves_(halves) {}
    Points& operator+=(Points other) { halves_ += other.halves_; return *this; }
    friend Points operator+(Points a, Points b) { return a += b; }    // + built from +=
    friend bool operator==(const Points&, const Points&) = default;
    friend std::ostream& operator<<(std::ostream& os, Points p) {
        os << p.halves_ / 2;
        if (p.halves_ % 2) os << ".5";
        return os;
    }
private:
    int halves_;
};

int main() {
    const Points win{2}, draw{1};
    Points total;
    total += win;
    total = total + draw + draw;
    std::cout << total << '\n';                   // 2
    std::cout << (draw + draw == win) << '\n';    // 1
    std::cout << (total + draw) << '\n';          // 2.5
}
~~~`,
        m: ['Giving an operator a surprising meaning, which makes code hard to read.', 'Forgetting to return the stream from «operator<<», so chaining breaks (and the function has undefined behaviour).', 'Writing «==» and «<» by hand member by member when «= default» would do it correctly.'],
        s: 'Overload operators so value types read naturally: default <=> (C++20) for comparisons, += as a member returning *this, + built from +=, and operator<< returning the stream.',
        q: [
          {
            k: 'out',
            code: R`#include <iostream>
struct V { int x, y; };
V operator+(V a, V b) { return {a.x + b.x, a.y + b.y}; }
int main() {
    V v = V{1, 2} + V{3, 4};
    std::cout << v.x << ',' << v.y << '\n';
}`,
            o: ['4,6', '3,7', '10', '1,2'],
            a: 0,
            e: 'operator+ adds the matching members: 1 + 3 and 2 + 4.'
          },
          {
            k: 'out',
            code: R`#include <compare>
#include <iostream>
struct Sq {
    int file, rank;
    auto operator<=>(const Sq&) const = default;
};
int main() {
    std::cout << (Sq{1, 5} < Sq{2, 0}) << (Sq{3, 3} == Sq{3, 3}) << '\n';
}`,
            o: ['11', '01', '10', '00'],
            a: 0,
            e: 'Members compare in order: file 1 < 2 decides the first test; equal members make the second true.'
          },
          { k: 'mc', q: 'What does «auto operator<=>(const T&) const = default;» give you?', o: ['All six comparison operators, comparing members in declaration order', 'Only ==', 'A hash function', 'A copy constructor'], a: 0, e: 'The defaulted spaceship operator (C++20) generates <, <=, >, >= and also a defaulted ==.' },
          { k: 'fill', q: 'Let Square be printed with std::cout.', code: 'std::ostream& operator___(std::ostream& os, const Square& s);', a: ['<<'], e: 'Stream output is operator<< taking and returning std::ostream&.' },
          { k: 'mc', q: 'Why build «+» from «+=»?', o: ['The logic lives in one place, so the two cannot disagree', 'It is required by the compiler', '+ cannot be a member', 'It avoids all copies'], a: 0, e: 'One implementation, two operators — less code and fewer bugs.' },
          {
            k: 'bug',
            code: R`std::ostream& operator<<(std::ostream& os, const Square& s) {
    os << char('a' + s.file) << s.rank + 1;
}`,
            a: 2,
            e: 'The function promises to return std::ostream& but returns nothing — undefined behaviour, and chaining breaks.',
            fix: '    return os << char(\'a\' + s.file) << s.rank + 1;'
          }
        ],
        p: {
          task: 'Write a value type «Rating» with operator+= (int), operator+ , a defaulted <=>, and operator<<. Sort a vector<Rating> with std::sort.',
          code: R`#include <compare>
#include <iostream>

class Rating {
public:
    explicit Rating(int v) : v_(v) {}
    // your operators
private:
    int v_;
};`
        }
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
          { k: 'mc', q: 'Which is a C++ test framework?', o: ['GoogleTest', 'pytest', 'JUnit', 'Mocha'], a: 0, e: 'Also Catch2 and doctest.' },
          {
            k: 'out',
            code: R`#include <iostream>
#include <string>
template <typename T>
T twice(T x) { return x + x; }
int main() {
    std::cout << twice(21) << ' ' << twice(std::string("ab")) << '\n';
}`,
            o: ['42 abab', '42 ab', '2121 abab', 'Error'],
            a: 0,
            e: 'The template is instantiated for int (21 + 21) and for std::string ("ab" + "ab").'
          },
          { k: 'fill', q: 'Declare a template type parameter.', code: 'template <___ T>\nT identity(T x) { return x; }', a: ['typename', 'class'], e: 'typename and class mean the same thing here.' },
          {
            k: 'bug',
            code: R`#include <concepts>
// square must work for ints and doubles
template <std::integral T>
T square(T x) { return x * x; }
double area = square(2.5);`,
            a: 3,
            e: 'std::integral rejects double, so square(2.5) does not compile. Loosen the constraint.',
            fix: 'template <typename T>   // or: requires std::is_arithmetic_v<T>'
          }
        ],
        p: { task: 'Write a template function «clampRating» that works for int and double.' }
      },
      {
        t: 'CMake projects and package managers',
        b: R`
Once a project has more than a couple of files, you need a **build system**. In C++ that almost always means **CMake**: you describe *targets* (libraries and programs) in «CMakeLists.txt», and CMake generates the real build files for Ninja, Make, Visual Studio or Xcode.

### A typical layout
~~~text
chess-tools/
  CMakeLists.txt
  include/chess/elo.hpp      public headers
  src/elo.cpp                library code
  src/main.cpp               the command-line program
  tests/elo_test.cpp         unit tests
~~~

~~~cpp
// include/chess/elo.hpp
#pragma once

namespace chess {
    // Expected score of A against B, from 0.0 to 1.0
    double expectedScore(int ratingA, int ratingB);
}
~~~

~~~cpp
// src/main.cpp
#include <format>
#include <iostream>
#include "chess/elo.hpp"

int main() {
    std::cout << std::format("{:.2f}\n", chess::expectedScore(1700, 1500));   // 0.76
}
~~~

~~~cmake
cmake_minimum_required(VERSION 3.20)
project(chess_tools VERSION 0.1.0 LANGUAGES CXX)

add_library(chess src/elo.cpp)
target_include_directories(chess PUBLIC include)    # users of chess see include/
target_compile_features(chess PUBLIC cxx_std_20)

add_executable(elo_cli src/main.cpp)
target_link_libraries(elo_cli PRIVATE chess)        # also gives elo_cli the include path
~~~

~~~bash
cmake -S . -B build -DCMAKE_BUILD_TYPE=Debug   # configure (once)
cmake --build build                             # compile
./build/elo_cli
~~~

**PUBLIC** settings pass on to anything that links the target; **PRIVATE** settings stay inside it. Think in targets, not global flags.

### Getting libraries
C++ has no single official package manager, but two are widely used:
- **vcpkg** (from Microsoft): list dependencies in a «vcpkg.json» manifest and point CMake at vcpkg's toolchain file.
- **Conan**: list dependencies in «conanfile.txt» (or «conanfile.py»), run «conan install», then use the generated toolchain.

~~~json
{
  "name": "chess-tools",
  "version": "0.1.0",
  "dependencies": [ "fmt" ]
}
~~~

~~~bash
cmake -S . -B build -DCMAKE_TOOLCHAIN_FILE=$VCPKG_ROOT/scripts/buildsystems/vcpkg.cmake
~~~

Then in CMake: «find_package(fmt CONFIG REQUIRED)» and «target_link_libraries(elo_cli PRIVATE fmt::fmt)». CMake's own «FetchContent» module can also download a dependency (such as GoogleTest) at configure time.`,
        m: ['Using global commands like «include_directories» and «add_definitions» instead of per-target «target_*» commands.', 'Building inside the source folder instead of a separate «build/» directory.', 'Committing the build folder or vcpkg/Conan downloads to version control.'],
        s: 'CMake describes targets in CMakeLists.txt: add_library, add_executable, target_link_libraries with PUBLIC/PRIVATE. Configure with cmake -S . -B build, build with cmake --build build, and get libraries with vcpkg, Conan or FetchContent.',
        q: [
          { k: 'mc', q: 'What does «target_link_libraries(elo_cli PRIVATE chess)» do?', o: ['Links elo_cli against chess and gives it chess\'s PUBLIC include paths', 'Copies chess\'s source into elo_cli', 'Downloads chess from the internet', 'Makes chess private to everyone'], a: 0, e: 'Linking a target also passes on its PUBLIC usage requirements.' },
          { k: 'mc', q: 'What is the difference between PUBLIC and PRIVATE in «target_include_directories»?', o: ['PUBLIC also applies to targets that link this one; PRIVATE applies only to this target', 'PRIVATE headers are encrypted', 'PUBLIC means the folder is on GitHub', 'There is no difference'], a: 0, e: 'Use PUBLIC for headers your users need, PRIVATE for internal details.' },
          { k: 'fill', q: 'Compile a project that was configured into the build folder.', code: 'cmake --___ build', a: ['build'], e: 'cmake --build <dir> runs the underlying build tool.' },
          { k: 'mc', q: 'In vcpkg\'s manifest mode, which file lists your dependencies?', o: ['vcpkg.json', 'package.json', 'requirements.txt', 'Cargo.toml'], a: 0, e: 'vcpkg.json sits next to CMakeLists.txt.' },
          { k: 'mc', q: 'Why build in a separate «build/» folder?', o: ['Generated files stay out of the source tree and can be deleted safely', 'CMake refuses to build otherwise', 'It makes the program faster', 'It is required by Git'], a: 0, e: 'Out-of-source builds keep your project clean; you can have Debug and Release folders side by side.' },
          {
            k: 'bug',
            code: R`cmake_minimum_required(VERSION 3.20)
project(chess LANGUAGES CXX)
add_executable(engine src/main.cpp)
target_link_libraries(chess PRIVATE fmt::fmt)`,
            a: 4,
            e: 'There is no target called chess (that is the project name); the executable target is engine.',
            fix: 'target_link_libraries(engine PRIVATE fmt::fmt)'
          }
        ],
        p: {
          task: 'Create the chess-tools layout from the lesson with a library target and an executable target, then configure and build it with CMake.',
          code: R`cmake_minimum_required(VERSION 3.20)
project(chess_tools LANGUAGES CXX)
# add_library(...)
# add_executable(...)
# target_link_libraries(...)`
        }
      },
      {
        t: 'Unit testing with GoogleTest and Catch2',
        b: R`
A **unit test** is a small program that calls one piece of your code and checks the answer. Tests let you change code without fear — like checking a variation before you play it.

Each test follows **Arrange, Act, Assert**: set up the input, call the code, check the result. Here is the function we will test:

~~~cpp
// src/square.cpp
#include <stdexcept>
#include <string>

int squareIndex(const std::string& sq) {
    if (sq.size() != 2 || sq[0] < 'a' || sq[0] > 'h' || sq[1] < '1' || sq[1] > '8')
        throw std::invalid_argument("bad square: " + sq);
    return (sq[1] - '1') * 8 + (sq[0] - 'a');     // a1 = 0 … h8 = 63
}
~~~

### GoogleTest
~~~cpp
#include <gtest/gtest.h>
#include <stdexcept>
#include "chess/square.hpp"

TEST(SquareIndex, CornersAreZeroAndSixtyThree) {
    EXPECT_EQ(squareIndex("a1"), 0);
    EXPECT_EQ(squareIndex("h8"), 63);
}

TEST(SquareIndex, RejectsBadInput) {
    EXPECT_THROW(squareIndex("z9"), std::invalid_argument);
}
~~~

«EXPECT_*» records a failure and carries on; «ASSERT_*» stops the current test. Use «EXPECT_DOUBLE_EQ» or «EXPECT_NEAR» for decimals. **Fixtures** («TEST_F») share setup code between tests.

### Catch2 (version 3)
~~~cpp
#include <catch2/catch_test_macros.hpp>
#include <stdexcept>
#include "chess/square.hpp"

TEST_CASE("squareIndex maps names to 0..63") {
    REQUIRE(squareIndex("a1") == 0);
    SECTION("middle of the board") {
        CHECK(squareIndex("e4") == 28);
        CHECK(squareIndex("d5") == 35);
    }
    REQUIRE_THROWS_AS(squareIndex(""), std::invalid_argument);
}
~~~

Catch2 uses plain C++ expressions inside «REQUIRE» (stops on failure) and «CHECK» (continues).

### Wiring tests into CMake
~~~cmake
include(FetchContent)
FetchContent_Declare(googletest
  GIT_REPOSITORY https://github.com/google/googletest.git
  GIT_TAG v1.15.2)   # pin a release tag; check GitHub for the newest
FetchContent_MakeAvailable(googletest)

enable_testing()
add_executable(chess_tests tests/square_test.cpp)
target_link_libraries(chess_tests PRIVATE chess GTest::gtest_main)
include(GoogleTest)
gtest_discover_tests(chess_tests)
~~~

~~~bash
cmake --build build && ctest --test-dir build --output-on-failure
~~~

### Writing testable code
Pure functions (same input → same output, no hidden state) are the easiest to test. Keep input/output, time and randomness at the edges of the program so the core logic can be tested directly.`,
        m: ['Testing only the "happy path" and never the edge cases or error cases.', 'Comparing doubles with «EXPECT_EQ» instead of «EXPECT_DOUBLE_EQ» or «EXPECT_NEAR».', 'Tests that depend on each other or on the order they run in.'],
        s: 'Unit tests follow Arrange-Act-Assert. GoogleTest uses TEST with EXPECT_/ASSERT_ macros; Catch2 uses TEST_CASE with REQUIRE/CHECK and SECTIONs. Register tests with CMake and run them with ctest.',
        q: [
          { k: 'mc', q: 'In GoogleTest, how does «ASSERT_EQ» differ from «EXPECT_EQ»?', o: ['ASSERT_EQ stops the current test on failure; EXPECT_EQ records it and continues', 'They are identical', 'ASSERT_EQ only works in Release builds', 'EXPECT_EQ stops the whole program'], a: 0, e: 'Use ASSERT when later checks make no sense after a failure.' },
          { k: 'mc', q: 'Which command runs the tests registered with CMake?', o: ['ctest', 'cmake --test', 'gtest run', 'make check-all'], a: 0, e: 'ctest ships with CMake and runs every registered test.' },
          { k: 'fill', q: 'Check that bad input throws std::invalid_argument in GoogleTest.', code: '___(squareIndex("z9"), std::invalid_argument);', a: ['EXPECT_THROW', 'ASSERT_THROW'], e: 'EXPECT_THROW(statement, exception_type) checks the exception type.' },
          {
            k: 'out',
            code: R`#include <iostream>
int checks = 0, failures = 0;
void expectEq(int got, int want) { ++checks; if (got != want) ++failures; }
int add(int a, int b) { return a + b; }
int main() {
    expectEq(add(2, 2), 4);
    expectEq(add(-1, 1), 0);
    expectEq(add(2, 3), 6);
    std::cout << failures << "/" << checks << " failed\n";
}`,
            o: ['1/3 failed', '0/3 failed', '2/3 failed', '3/3 failed'],
            a: 0,
            e: 'Only the last check is wrong: 2 + 3 is 5, not 6.'
          },
          { k: 'mc', q: 'What are the three steps of a well-shaped unit test?', o: ['Arrange, Act, Assert', 'Compile, Link, Run', 'Write, Delete, Rewrite', 'Plan, Push, Pray'], a: 0, e: 'Set up, call the code, check the result.' },
          {
            k: 'bug',
            code: R`TEST_CASE("corner squares") {
    REQUIRE(squareIndex("a1") == 0);
    REQUIRE(squareIndex("h1") == 63);
    REQUIRE(squareIndex("h8") == 63);
}`,
            a: 3,
            e: 'h1 is the last square of the first rank: index 7. The test itself is wrong.',
            fix: '    REQUIRE(squareIndex("h1") == 7);'
          }
        ],
        p: {
          task: 'Write GoogleTest or Catch2 tests for a «bool isLightSquare(const std::string& sq)» function: two corners, one middle square and one invalid input.',
          code: R`#include <catch2/catch_test_macros.hpp>

TEST_CASE("isLightSquare") {
    // REQUIRE(...);
}`
        }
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
          { k: 'mc', q: 'push_back on a vector is…', o: ['Amortised O(1)', 'Always O(n)', 'O(log n)', 'O(n²)'], a: 0, e: 'Occasional reallocations average out.' },
          {
            k: 'out',
            code: R`#include <iostream>
#include <ranges>
#include <vector>
int main() {
    std::vector<int> v{1, 2, 3, 4, 5, 6};
    for (int x : v | std::views::filter([](int n) { return n % 2 == 0; })
                   | std::views::transform([](int n) { return n * n; }))
        std::cout << x << ' ';
    std::cout << '\n';
}`,
            o: ['4 16 36', '1 9 25', '2 4 6', '1 4 9 16 25 36'],
            a: 0,
            e: 'filter keeps 2, 4 and 6; transform squares each one.'
          },
          { k: 'fill', q: 'Sort the whole vector r with C++20 ranges.', code: 'std::ranges::___(r);', a: ['sort'], e: 'std::ranges::sort takes the container directly.' },
          {
            k: 'bug',
            code: R`std::vector<int> r{2100, 1500, 2400, 1800};
std::ranges::sort(r, std::greater{});
bool has = std::ranges::binary_search(r, 1800);`,
            a: 2,
            e: 'binary_search with the default comparison needs ascending order; sorted descending, it can miss 1800.',
            fix: 'std::ranges::sort(r);'
          }
        ],
        p: { task: 'Sort a vector of Player by rating descending, then by name.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which keyword ensures a function really overrides a base virtual function?', o: ['override', 'virtual', 'final', 'explicit'], a: 0, e: 'override makes the compiler check.' },
      { k: 'mc', q: 'make_unique<T>() returns…', o: ['std::unique_ptr<T>', 'T*', 'std::shared_ptr<T>', 'T&'], a: 0, e: 'A unique_ptr owning a new T.' },
      {
        k: 'out',
        code: R`#include <iostream>
class Game {
public:
    Game() { ++played; }
    static int played;
};
int Game::played = 0;
int main() {
    Game a, b;
    { Game c; }
    std::cout << Game::played << '\n';
}`,
        o: ['3', '2', '0', '1'],
        a: 0,
        e: 'The static counter is shared: three Game objects were constructed.'
      },
      {
        k: 'out',
        code: R`#include <iostream>
#include <memory>
struct Piece { virtual ~Piece() = default; virtual char sym() const { return '?'; } };
struct Rook : Piece { char sym() const override { return 'R'; } };
struct Pawn : Piece {};
int main() {
    std::unique_ptr<Piece> a = std::make_unique<Rook>();
    std::unique_ptr<Piece> b = std::make_unique<Pawn>();
    std::cout << a->sym() << b->sym() << '\n';
}`,
        o: ['R?', '??', 'RP', 'R'],
        a: 0,
        e: 'Rook overrides sym; Pawn does not, so it uses the base version.'
      },
      {
        k: 'out',
        code: R`#include <iostream>
struct Score {
    int v;
    Score& operator+=(int x) { v += x; return *this; }
};
int main() {
    Score s{1};
    (s += 2) += 3;
    std::cout << s.v << '\n';
}`,
        o: ['6', '3', '4', '1'],
        a: 0,
        e: 'operator+= returns a reference to s, so the second += also changes s: 1 + 2 + 3.'
      },
      {
        k: 'out',
        code: R`#include <iostream>
template <typename T>
T half(T x) { return x / 2; }
int main() {
    std::cout << half(7) << ' ' << half(7.0) << '\n';
}`,
        o: ['3 3.5', '3.5 3.5', '3 3', '4 3.5'],
        a: 0,
        e: 'T is int for half(7) (integer division) and double for half(7.0).'
      },
      { k: 'fill', q: 'Ask the compiler for all six comparisons (C++20).', code: 'auto operator___(const Square&) const = default;', a: ['<=>'], e: 'The defaulted three-way comparison operator generates the relational operators.' },
      { k: 'fill', q: 'Require C++20 for this CMake target and its users.', code: 'target_compile_features(chess PUBLIC cxx_std____)', a: ['20'], e: 'cxx_std_20 asks CMake for a C++20-capable compiler mode.' },
      {
        k: 'bug',
        code: R`class Piece {
public:
    explicit Piece(char colour) : colour_(colour) {}
private:
    char colour_;
};
class Bishop : public Piece {
public:
    Bishop() {}
};`,
        a: 9,
        e: 'Piece has no default constructor, so Bishop must call Piece(char) in its initialiser list.',
        fix: '    Bishop() : Piece(\'w\') {}'
      },
      {
        k: 'bug',
        code: R`TEST(Elo, EqualRatings) {
    double e = expectedScore(1500, 1500);
    EXPECT_EQ(e, 0.6);
}`,
        a: 3,
        e: 'Equal ratings give an expected score of 0.5, and doubles should be compared with EXPECT_DOUBLE_EQ.',
        fix: '    EXPECT_DOUBLE_EQ(e, 0.5);'
      },
      { k: 'mc', q: 'You need to look up ratings by player name many times, and order does not matter. Best container?', o: ['std::unordered_map', 'std::vector with a linear search', 'std::list', 'std::array'], a: 0, e: 'Hash lookups are O(1) on average.' },
      { k: 'mc', q: 'What do vcpkg and Conan do?', o: ['Download, build and integrate C++ libraries into your build', 'Format your code', 'Run your unit tests', 'Debug crashes'], a: 0, e: 'They are the two most widely used C++ package managers.' },
      { k: 'mc', q: 'What is object slicing?', o: ['Copying a derived object into a base value, losing the derived part', 'Splitting a class across files', 'Deleting half an array', 'Calling a virtual function from a constructor'], a: 0, e: 'Use references or pointers to keep polymorphic behaviour.' },
      { k: 'mc', q: 'In CMake, what is a "target"?', o: ['Something to build, such as a library or executable, with its own settings', 'A compiler flag', 'A test case', 'The build folder'], a: 0, e: 'Modern CMake is organised around targets and their usage requirements.' }
    ]
  });
})();
