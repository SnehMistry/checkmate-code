/* C++ — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('cpp', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Best practices and tooling',
        b: R`
Follow the **C++ Core Guidelines**. Highlights:
- No raw «new/delete»; use RAII and smart pointers.
- Prefer «const», «constexpr», value types and «std::span» / «string_view» for views.
- Make interfaces hard to misuse (strong types, «explicit» constructors, «enum class»).
- Warnings on: «-Wall -Wextra -Wpedantic -Werror».

### Interfaces that are hard to misuse
~~~cpp
#include <iostream>
#include <span>
#include <vector>

enum class Colour { White, Black };
struct Rating { int value; };                  // a strong type: not just any int

// std::span (C++20): a non-owning view of contiguous elements
int best(std::span<const int> ratings) {
    int top = 0;
    for (int r : ratings) top = r > top ? r : top;
    return top;
}

void announce(Colour side, Rating r) {
    std::cout << (side == Colour::White ? "White" : "Black") << ' ' << r.value << '\n';
}

int main() {
    std::vector<int> club{1500, 2100, 1800};
    int juniors[] = {900, 1200};
    std::cout << best(club) << ' ' << best(juniors) << '\n';   // 2100 1200
    announce(Colour::Black, Rating{2100});                      // Black 2100
    // announce(2100, Colour::Black);   // error: the arguments cannot be swapped by accident
}
~~~

### Say what you mean with casts
~~~cpp
#include <iostream>

int main() {
    double avg = 1847.6;
    int a = static_cast<int>(avg);   // explicit, easy to search for, checked by the compiler
    int b = (int)avg;                // C-style: can silently become a const_cast or reinterpret_cast
    const int limit = 3000;
    // int* p = static_cast<int*>(&limit);   // error: static_cast will not drop const
    std::cout << a << ' ' << b << ' ' << limit << '\n';   // 1847 1847 3000
}
~~~

### Toolkit
- **CMake** + **vcpkg/Conan**.
- **clang-format**, **clang-tidy**, **cppcheck**.
- Sanitizers: address, undefined, thread.
- **GoogleTest/Catch2**, **Google Benchmark**.
- Compiler Explorer (godbolt.org) to see generated assembly.`,
        m: ['Mixing C-style casts into C++ (use static_cast and friends).', 'Ignoring sanitizer output.', 'Huge headers included everywhere (slow builds).'],
        s: 'Core Guidelines, RAII, const-correctness, strong types, strict warnings, static analysis and sanitizers define professional C++.',
        q: [
          { k: 'mc', q: 'Which cast should replace most C-style casts?', o: ['static_cast', 'reinterpret_cast', 'const_cast', '(T)x'], a: 0, e: 'static_cast is explicit and checked.' },
          { k: 'mc', q: 'Why use «enum class» over plain enum?', o: ['Scoped names and no implicit int conversion', 'Smaller size', 'Faster switch', 'Required in C++20'], a: 0, e: 'Stronger typing.' },
          { k: 'mc', q: 'Which website shows compiled assembly for C++ snippets?', o: ['Compiler Explorer (godbolt)', 'npm', 'PyPI', 'Stack Overflow'], a: 0, e: 'godbolt.org.' },
          {
            k: 'out',
            code: R`#include <iostream>
#include <span>
int main() {
    int a[] = {1, 2, 3, 4, 5};
    std::span<int> s(a);
    std::cout << s.size() << ' ' << s.subspan(1, 2)[1] << '\n';
}`,
            o: ['5 3', '5 2', '2 3', '5 4'],
            a: 0,
            e: 'The span covers all 5 ints; subspan(1, 2) views {2, 3}, and element 1 of that is 3.'
          },
          { k: 'fill', q: 'Turn every warning into an error.', code: 'clang++ -std=c++20 -Wall -Wextra -Wpedantic ___ main.cpp', a: ['-Werror'], e: '-Werror makes the build fail on any warning, so warnings cannot pile up.' },
          {
            k: 'bug',
            code: R`void analyse() {
    int* scores = new int[64];
    scores[0] = 1;
    // ... more work ...
}`,
            a: 2,
            e: 'The array is never deleted, so every call leaks memory (and an exception would leak it too). Let a container own it.',
            fix: '    std::vector<int> scores(64);'
          }
        ],
        p: { task: 'Add clang-tidy and sanitizers to a CMake project (sketch the commands/flags).' }
      },
      {
        t: 'Style guides, clang-format and clang-tidy',
        b: R`
On a team, code should look as if one person wrote it. That frees reviewers to discuss *what* the code does, not where the braces go.

### Style guides
Popular choices are the **Google C++ Style Guide**, the **LLVM Coding Standards** and the naming advice in the **C++ Core Guidelines**. Which one matters less than applying it consistently — and letting tools apply it for you.

### clang-format: layout, automatically
A «.clang-format» file in the project root describes the layout. Every developer and the CI server then produce identical formatting.

~~~yaml
# .clang-format
BasedOnStyle: LLVM
IndentWidth: 4
ColumnLimit: 100
PointerAlignment: Left
~~~

~~~bash
clang-format -i src/*.cpp include/chess/*.hpp      # rewrite files in place
clang-format --dry-run --Werror src/main.cpp        # CI: fail if anything would change
~~~

### clang-tidy: a linter that understands C++
clang-tidy uses the real compiler front end, so it finds bugs and outdated patterns, and can often fix them. Checks are grouped: «bugprone-*», «modernize-*», «performance-*», «readability-*», «cppcoreguidelines-*». It needs to know your compile flags, which CMake can export:

~~~bash
cmake -S . -B build -DCMAKE_EXPORT_COMPILE_COMMANDS=ON   # writes build/compile_commands.json
clang-tidy -p build src/main.cpp --checks='-*,bugprone-*,modernize-*,performance-*'
~~~

This program compiles, but clang-tidy would flag two lines:

~~~cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{3, 1, 2};
    // modernize-loop-convert: use a range-based for loop instead
    for (std::vector<int>::size_type i = 0; i < v.size(); ++i) std::cout << v[i];
    std::cout << '\n';
    // modernize-use-nullptr: use nullptr instead of NULL
    int* p = NULL;
    std::cout << (p == nullptr) << '\n';
}
~~~

After applying the fixes («clang-tidy --fix»), the intent is clearer:

~~~cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{3, 1, 2};
    for (int x : v) std::cout << x;          // 312
    std::cout << '\n';
    int* p = nullptr;
    std::cout << (p == nullptr) << '\n';     // 1
}
~~~

**cppcheck** is another free static analyser, and most IDEs (CLion, Visual Studio, VS Code with clangd) show these warnings as you type. Commit the «.clang-format» and «.clang-tidy» files so everyone uses the same rules.`,
        m: ['Arguing about formatting in code review instead of letting clang-format decide.', 'Running clang-tidy without a compile_commands.json, so it guesses the flags and reports nonsense.', 'Turning on every clang-tidy check at once and drowning in noise — start with bugprone and modernize, then add more.'],
        s: 'Pick a style guide and enforce it with a committed .clang-format file. Run clang-tidy (with compile_commands.json from CMAKE_EXPORT_COMPILE_COMMANDS) for bugprone, modernize and performance checks, and check both in CI.',
        q: [
          { k: 'mc', q: 'What does clang-format change?', o: ['Only layout: spacing, line breaks, brace position', 'The behaviour of the program', 'Variable names', 'Which headers are included'], a: 0, e: 'It is a formatter, not a refactoring tool.' },
          { k: 'mc', q: 'How do you give clang-tidy your project\'s compile flags with CMake?', o: ['Configure with -DCMAKE_EXPORT_COMPILE_COMMANDS=ON and pass -p build', 'Copy the flags into every source file', 'clang-tidy reads CMakeLists.txt directly', 'It does not need them'], a: 0, e: 'compile_commands.json lists the exact command for each file.' },
          { k: 'fill', q: 'Reformat main.cpp in place.', code: 'clang-format ___ src/main.cpp', a: ['-i'], e: '-i edits the file in place; without it the result goes to standard output.' },
          { k: 'mc', q: 'Which clang-tidy check group suggests newer language features (range-for, nullptr, auto)?', o: ['modernize-*', 'bugprone-*', 'performance-*', 'llvm-header-guard'], a: 0, e: 'modernize checks upgrade older code patterns.' },
          {
            k: 'out',
            code: R`int* p = NULL;
std::cout << (p == nullptr) << '\n';`,
            o: ['1', '0', 'NULL', 'Error'],
            a: 0,
            e: 'NULL is a null pointer constant, so p compares equal to nullptr (but prefer writing nullptr).'
          },
          {
            k: 'bug',
            code: R`std::vector<std::string> names{"Ada", "Bo"};
for (auto name : names)    // add "!" to every name
    name += "!";
std::cout << names[0] << '\n';`,
            a: 2,
            e: 'auto makes a copy of each string, so the vector never changes (clang-tidy and reviewers often catch this).',
            fix: 'for (auto& name : names)    // add "!" to every name'
          }
        ],
        p: {
          task: 'Add a .clang-format and a .clang-tidy file to one of your projects, export compile_commands.json, then fix every bugprone and modernize warning.',
          code: R`# .clang-tidy
Checks: '-*,bugprone-*,modernize-*,performance-*'
WarningsAsErrors: 'bugprone-*'`
        }
      },
      {
        t: 'Continuous integration for C++',
        b: R`
**Continuous integration** (CI) builds and tests every push and pull request on clean machines. For C++ that matters even more than usual, because each compiler and platform accepts slightly different code.

### What a good C++ pipeline checks
1. **A compiler matrix** — GCC, Clang and MSVC; Linux, macOS and Windows.
2. **Debug and Release** builds, with warnings treated as errors.
3. **Tests** with «ctest».
4. **A sanitizer job** (ASan + UBSan, and a separate TSan job for threaded code).
5. **Formatting and linting** — «clang-format --dry-run --Werror» and clang-tidy.

~~~cpp
// portable.cpp — CI builds this with three compilers
#include <cstdint>
#include <iostream>

static_assert(sizeof(std::uint64_t) == 8, "bitboards need 64 bits");

int main() {
#if defined(_MSC_VER)
    std::cout << "MSVC\n";
#elif defined(__clang__)
    std::cout << "Clang\n";
#elif defined(__GNUC__)
    std::cout << "GCC\n";
#endif
}
~~~

CI decides "pass" or "fail" from **exit codes**: 0 means success, anything else fails the job. Test runners like ctest do this for you; a hand-written check must do it too.

~~~cpp
// smoke_test.cpp — a non-zero exit code fails the CI job
#include <iostream>

int squareIndex(char file, int rank) { return (rank - 1) * 8 + (file - 'a'); }

int main() {
    int failures = 0;
    if (squareIndex('a', 1) != 0)  { std::cerr << "a1 wrong\n"; ++failures; }
    if (squareIndex('h', 8) != 63) { std::cerr << "h8 wrong\n"; ++failures; }
    std::cout << failures << " failures\n";   // 0 failures
    return failures == 0 ? 0 : 1;
}
~~~

### A GitHub Actions workflow
~~~yaml
# .github/workflows/ci.yml
name: ci
on: [push, pull_request]
jobs:
  build:
    strategy:
      matrix:
        os: [ubuntu-latest, macos-latest, windows-latest]
        build_type: [Debug, Release]
    runs-on: ${"${"}{ matrix.os }}
    steps:
      - uses: actions/checkout@v4
      - name: Configure
        run: cmake -S . -B build -DCMAKE_BUILD_TYPE=${"${"}{ matrix.build_type }} -DCMAKE_COMPILE_WARNING_AS_ERROR=ON
      - name: Build
        run: cmake --build build --config ${"${"}{ matrix.build_type }} --parallel
      - name: Test
        run: ctest --test-dir build -C ${"${"}{ matrix.build_type }} --output-on-failure
~~~

A sanitizer job adds «-DCMAKE_CXX_FLAGS="-fsanitize=address,undefined -fno-omit-frame-pointer"». GitLab CI, Azure Pipelines and Jenkins express the same steps in their own formats.

### Keep CI fast
C++ builds are slow, so cache: **ccache** (or sccache) via «-DCMAKE_CXX_COMPILER_LAUNCHER=ccache», and vcpkg or Conan binary caches so dependencies are not rebuilt every run.`,
        m: ['Testing on only one compiler, then discovering MSVC or GCC rejects the code after release.', 'A test program that prints failures but still returns 0, so CI shows green.', 'No caching, so every CI run rebuilds all dependencies from scratch.'],
        s: 'CI builds every change across a compiler and OS matrix, in Debug and Release, with warnings as errors, tests, sanitizer jobs and format/lint checks. Exit codes decide pass or fail; ccache and package caches keep it fast.',
        q: [
          { k: 'mc', q: 'Why build C++ in CI with several compilers?', o: ['Each compiler accepts, rejects and warns about slightly different code', 'It makes the program faster', 'GitHub requires it', 'To produce three different programs to ship'], a: 0, e: 'Portable code needs proof that GCC, Clang and MSVC all accept it.' },
          { k: 'mc', q: 'How does a CI job decide that a test step failed?', o: ['The command returned a non-zero exit code', 'It found the word "error" in a comment', 'The step took longer than a minute', 'A reviewer clicked "fail"'], a: 0, e: 'Exit code 0 means success; anything else fails the step.' },
          { k: 'fill', q: 'Cache compilation results between CI runs.', code: 'cmake -S . -B build -DCMAKE_CXX_COMPILER_LAUNCHER=___', a: ['ccache', 'sccache'], e: 'A compiler launcher wraps each compile and reuses cached results.' },
          {
            k: 'out',
            code: R`#include <iostream>
int squareIndex(char file, int rank) { return (rank - 1) * 8 + (file - 'a'); }
int main() {
    int failures = 0;
    if (squareIndex('a', 1) != 0) ++failures;
    if (squareIndex('h', 8) != 63) ++failures;
    if (squareIndex('e', 4) != 27) ++failures;
    std::cout << failures << " failures\n";
}`,
            o: ['1 failures', '0 failures', '2 failures', '3 failures'],
            a: 0,
            e: 'e4 is index 28, not 27, so exactly one check fails (here the test itself is wrong).'
          },
          { k: 'mc', q: 'Why is ThreadSanitizer usually run as its own CI job?', o: ['It cannot be combined with AddressSanitizer in one build', 'It only works on Windows', 'It needs a GPU', 'It replaces unit tests'], a: 0, e: 'ASan and TSan are incompatible, so each gets its own build.' },
          {
            k: 'bug',
            code: R`int main() {
    int failures = runAllTests();
    std::cout << failures << " failures\n";
    return 0;
}`,
            a: 4,
            e: 'The program always exits with 0, so CI reports success even when tests fail.',
            fix: '    return failures == 0 ? 0 : 1;'
          }
        ],
        p: {
          task: 'Write a GitHub Actions workflow for one of your CMake projects with a three-OS matrix, a test step and a separate ASan+UBSan job on Ubuntu.',
          code: R`name: ci
on: [push, pull_request]
jobs:
  sanitizers:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      # configure with -fsanitize=address,undefined, build, run ctest`
        }
      },
      {
        t: 'Code review and shipping',
        b: R`
### Review checklist
- Ownership and lifetimes clear? Any dangling references/iterators?
- Exception safety: what happens if this line throws?
- Unnecessary copies? Missing «const»? Missing «override»?
- Thread safety?
- Tests and benchmarks for performance claims.

### A review in practice
~~~cpp
// Before review: a reviewer should spot three problems
#include <string>
#include <vector>

class Engine {
public:
    Engine(int depth) : depth_(depth) {}                        // 1. allows Engine e = 12;
    std::vector<std::string> history() { return history_; }     // 2. copies; not const
    void play(std::string move) { history_.push_back(move); }   // 3. copies the string again
private:
    int depth_;
    std::vector<std::string> history_;
};
~~~

~~~cpp
// After review
#include <iostream>
#include <string>
#include <utility>
#include <vector>

class Engine {
public:
    explicit Engine(int depth) : depth_(depth) {}
    const std::vector<std::string>& history() const { return history_; }
    void play(std::string move) { history_.push_back(std::move(move)); }   // "sink" parameter
    int depth() const { return depth_; }
private:
    int depth_;
    std::vector<std::string> history_;
};

int main() {
    Engine e(12);
    e.play("e4");
    e.play("e5");
    std::cout << e.history().size() << ' ' << e.depth() << '\n';   // 2 12
}
~~~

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
        m: ['Approving code with unclear ownership.', 'Shipping Debug builds.', 'Breaking ABI without bumping the major version.'],
        s: 'Review lifetimes, exception safety, copies and threading; build Release with CMake; package and version carefully.',
        q: [
          { k: 'mc', q: 'What is "perft" in chess programming?', o: ['Counting legal move paths to verify a move generator', 'A rating formula', 'A GUI', 'A compiler flag'], a: 0, e: 'Perft results are compared to known numbers.' },
          { k: 'mc', q: 'Which build type enables optimisations?', o: ['Release', 'Debug', 'Trace', 'Check'], a: 0, e: 'Release turns on -O2/-O3.' },
          { k: 'mc', q: 'Alpha-beta pruning improves…', o: ['Minimax search speed by skipping hopeless branches', 'Graphics', 'Memory safety', 'Compile times'], a: 0, e: 'It avoids exploring moves that cannot matter.' },
          {
            k: 'out',
            code: R`#include <iostream>
#include <string>
#include <utility>
#include <vector>
int main() {
    std::vector<std::string> history;
    std::string move = "Nf3";
    history.push_back(move);
    history.push_back(std::move(move));
    std::cout << history.size() << ' ' << history[0] << ' ' << history[1] << '\n';
}`,
            o: ['2 Nf3 Nf3', '1 Nf3', '2 Nf3', '2 Nf3 Nf3Nf3'],
            a: 0,
            e: 'The first push copies, the second moves; both elements hold "Nf3".'
          },
          { k: 'fill', q: 'Configure an optimised build for shipping.', code: 'cmake -B build -DCMAKE_BUILD_TYPE=___', a: ['Release', 'RelWithDebInfo', 'MinSizeRel'], e: 'Release (or RelWithDebInfo / MinSizeRel) turns on optimisations.' },
          {
            k: 'bug',
            code: R`const std::vector<std::string>& recentMoves() const {
    std::vector<std::string> last(history_.end() - 3, history_.end());
    return last;
}`,
            a: 1,
            e: 'The function returns a reference to a local vector that is destroyed on return. Return by value.',
            fix: 'std::vector<std::string> recentMoves() const {'
          }
        ],
        p: { task: 'Outline the modules of a tiny UCI chess engine.' }
      },
      {
        t: 'Security and safe C++',
        b: R`
Most serious security bugs in C and C++ programs are **memory-safety** bugs: buffer overflows, use-after-free, and reading uninitialised memory. Government security agencies now openly recommend memory-safe languages for new projects, so professional C++ developers must show they write safe code.

### Prefer safe building blocks
- «std::string», «std::vector», «std::span» and «.at()» instead of raw arrays and pointer arithmetic.
- «std::format» or streams instead of «sprintf»; never pass user text as a format string.
- Smart pointers instead of «new/delete».

~~~cpp
#include <cstring>
#include <iostream>
#include <string>

int main() {
    const char* input = "Magnus Carlsen, World Champion";
    char name[8];
    // std::strcpy(name, input);                   // ❌ writes 31 bytes into 8: buffer overflow
    std::strncpy(name, input, sizeof name - 1);    // C-style fix: truncate…
    name[sizeof name - 1] = '\0';                  // …and remember the terminator yourself
    std::string safe = input;                      // ✅ std::string sizes itself
    std::cout << name << "| " << safe.size() << '\n';   // Magnus | 30
}
~~~

### Treat all input as hostile
Files, network messages and command lines can contain anything. Validate lengths and ranges, and check arithmetic that could overflow.

~~~cpp
#include <charconv>
#include <iostream>
#include <limits>
#include <optional>
#include <string_view>

// Parse an untrusted search depth: reject junk, out-of-range and huge values
std::optional<int> parseDepth(std::string_view text) {
    int value = 0;
    auto [ptr, ec] = std::from_chars(text.data(), text.data() + text.size(), value);
    if (ec != std::errc{} || ptr != text.data() + text.size()) return std::nullopt;
    if (value < 1 || value > 64) return std::nullopt;
    return value;
}

bool safeAdd(int a, int b, int& out) {
    if ((b > 0 && a > std::numeric_limits<int>::max() - b) ||
        (b < 0 && a < std::numeric_limits<int>::min() - b)) return false;   // would overflow
    out = a + b;
    return true;
}

int main() {
    std::cout << parseDepth("12").value_or(-1) << ' '
              << parseDepth("12abc").value_or(-1) << ' '
              << parseDepth("999999999999").value_or(-1) << '\n';      // 12 -1 -1
    int sum = 0;
    std::cout << safeAdd(2'000'000'000, 2'000'000'000, sum) << '\n';   // 0
}
~~~

### Hardening and fuzzing
~~~bash
# Hardening flags for release builds (GCC/Clang on Linux)
clang++ -std=c++20 -O2 -D_FORTIFY_SOURCE=2 -fstack-protector-strong -fPIE -pie app.cpp -o app
# Fuzzing with libFuzzer (LLVM Clang): random inputs until something crashes
clang++ -std=c++20 -g -O1 -fsanitize=fuzzer,address fen_fuzz.cpp parse_fen.cpp -o fen_fuzz
./fen_fuzz
~~~

A **fuzzer** feeds millions of generated inputs to a function such as «extern "C" int LLVMFuzzerTestOneInput(const uint8_t* data, size_t size)», and with ASan every overflow becomes a crash with a report. **AFL++** is another popular fuzzer. Standard libraries also offer checked modes («_GLIBCXX_ASSERTIONS» for libstdc++, hardening modes in libc++), and C++26 standardises a hardened standard library mode.`,
        m: ['Copying untrusted data into fixed-size buffers with strcpy, sprintf or memcpy.', 'Passing user-controlled text as a printf format string.', 'Trusting lengths, counts and indexes that come from a file or the network without checking them.'],
        s: 'Memory-safety bugs cause most C++ vulnerabilities. Use std::string, vector, span and at(), validate every input (from_chars, range checks, overflow checks), build with hardening flags, and fuzz parsers with libFuzzer or AFL++ under sanitizers.',
        q: [
          { k: 'mc', q: 'What should replace «strcpy» into a fixed «char» array in modern C++?', o: ['std::string', 'memcpy', 'a bigger char array', 'gets'], a: 0, e: 'std::string grows to fit and cannot overflow.' },
          { k: 'mc', q: 'What is fuzzing?', o: ['Automatically feeding huge numbers of generated inputs to find crashes', 'Blurring screenshots', 'Formatting code', 'Encrypting a binary'], a: 0, e: 'Fuzzers such as libFuzzer and AFL++ explore inputs a human would never think of.' },
          { k: 'fill', q: 'Name libFuzzer\'s entry point.', code: 'extern "C" int ___(const uint8_t* data, size_t size) {\n    parseFen(std::string(reinterpret_cast<const char*>(data), size));\n    return 0;\n}', a: ['LLVMFuzzerTestOneInput'], e: 'libFuzzer calls LLVMFuzzerTestOneInput once per generated input.' },
          {
            k: 'out',
            code: R`#include <charconv>
#include <iostream>
#include <string_view>
int main() {
    std::string_view s = "42x";
    int v = 0;
    auto [ptr, ec] = std::from_chars(s.data(), s.data() + s.size(), v);
    std::cout << v << ' ' << (ptr - s.data()) << ' ' << (ec == std::errc{}) << '\n';
}`,
            o: ['42 2 1', '42 3 1', '0 0 0', '42 2 0'],
            a: 0,
            e: 'from_chars parses "42", stops at x (2 characters consumed) and reports success — so you must check ptr yourself.'
          },
          { k: 'mc', q: 'What does «-fstack-protector-strong» do?', o: ['Adds canaries that detect stack buffer overflows before a function returns', 'Makes the stack bigger', 'Encrypts local variables', 'Disables recursion'], a: 0, e: 'If the canary value is overwritten, the program aborts instead of being hijacked.' },
          {
            k: 'bug',
            code: R`char line[16];
int rating = 2850;
std::sprintf(line, "Rating of player: %d", rating);`,
            a: 3,
            e: 'The text needs 23 bytes but the buffer holds 16: a buffer overflow. Use a size-limited call (or std::format into a std::string).',
            fix: 'std::snprintf(line, sizeof line, "Rating: %d", rating);'
          }
        ],
        p: {
          task: 'Write «std::optional<Square> parseSquare(std::string_view text)» that rejects anything except two characters a–h and 1–8. Then write a libFuzzer target for it and run it under ASan (Linux, LLVM Clang).',
          code: R`#include <optional>
#include <string_view>

struct Square { int file; int rank; };

std::optional<Square> parseSquare(std::string_view text) {
    // validate length and ranges first
    return std::nullopt;
}`
        }
      },
      {
        t: 'The C++ ecosystem and community',
        b: R`
### Who decides what C++ is?
C++ is an ISO standard maintained by a committee called **WG21**, made up of volunteers from companies, universities and national bodies. A new standard ships every three years. C++23 added «std::expected», «std::print» and more; C++26 adds major features including static **reflection** and **contracts**. Compilers implement features gradually — check the compiler support tables on cppreference before relying on something new.

~~~cpp
#include <iostream>
#include <version>      // feature-test macros for the standard library

int main() {
#ifdef __cpp_lib_format
    std::cout << "std::format: yes\n";
#else
    std::cout << "std::format: no\n";
#endif
#ifdef __cpp_lib_print
    std::cout << "std::print (C++23): yes\n";
#else
    std::cout << "std::print (C++23): not in this mode\n";
#endif
    std::cout << "__cplusplus = " << __cplusplus << '\n';
}
~~~

With «-std=c++20» on a recent compiler, «std::format» is available but «std::print» is not — it is C++23:

~~~cpp
// C++23 — compile with -std=c++23 (recent GCC, Clang and MSVC)
#include <expected>
#include <print>
#include <string>

std::expected<int, std::string> pieceValue(char c) {
    switch (c) {
        case 'P': return 1;
        case 'N': case 'B': return 3;
        case 'R': return 5;
        case 'Q': return 9;
        default:  return std::unexpected(std::string("unknown piece: ") + c);
    }
}

int main() {
    for (char c : {'Q', 'X'}) {
        if (auto v = pieceValue(c)) std::println("{} = {}", c, *v);   // Q = 9
        else std::println("error: {}", v.error());                    // error: unknown piece: X
    }
}
~~~

### Resources
- **cppreference.com** — the reference everyone uses.
- **isocpp.org** — news and the Standard C++ Foundation; the **C++ Core Guidelines**.
- **Compiler Explorer** (godbolt.org) and **C++ Insights** (cppinsights.io), which shows what the compiler generates from your code.
- Conferences with free talk recordings: **CppCon**, **Meeting C++**, **C++Now**, **ACCU** and **C++ on Sea**.

### Libraries worth knowing
**Boost** (a large collection, many parts later standardised), **Qt** (GUI and application framework), **Abseil** (Google), **fmt** (the origin of «std::format»), **spdlog** (logging), **Eigen** (linear algebra), **nlohmann/json**, plus GoogleTest and Catch2.

### Where the jobs are — honestly
C++ remains one of the most used languages. It dominates game engines, high-frequency trading, embedded and automotive software, browsers, databases, compilers, and high-performance computing, and Stockfish leads computer chess. For new systems code, Rust is a serious competitor because of memory safety, and experiments like Google's **Carbon** and Herb Sutter's **cppfront** explore C++'s future. Huge existing C++ codebases mean skilled C++ developers will be needed for decades.`,
        m: ['Using a brand-new feature without checking that every compiler you ship with supports it.', 'Learning C++ from outdated tutorials that teach raw new/delete and C-style arrays.', 'Pulling in a huge library (all of Boost) for one small function.'],
        s: 'WG21 publishes a new ISO standard every three years; check compiler support and feature-test macros before using new features. cppreference, isocpp.org, godbolt and conference talks are the key resources; Boost, Qt, Abseil, fmt and friends form the library ecosystem.',
        q: [
          { k: 'mc', q: 'Who standardises C++?', o: ['The ISO committee WG21', 'Microsoft', 'The Linux Foundation', 'Bjarne Stroustrup alone'], a: 0, e: 'WG21 is the ISO working group for C++.' },
          { k: 'mc', q: 'Which website is the standard reference for the language and library?', o: ['cppreference.com', 'w3schools.com', 'pypi.org', 'npmjs.com'], a: 0, e: 'cppreference also has compiler support tables.' },
          { k: 'mc', q: 'Which of these is a major C++ conference?', o: ['CppCon', 'PyCon', 'JSConf', 'RubyConf'], a: 0, e: 'CppCon, Meeting C++, C++Now, ACCU and C++ on Sea publish their talks online.' },
          { k: 'fill', q: 'Include the header that defines the library feature-test macros.', code: '#include <___>', a: ['version'], e: '<version> (C++20) defines macros like __cpp_lib_format.' },
          {
            k: 'out',
            code: R`std::cout << (__cplusplus > 201703L) << '\n';`,
            o: ['1', '0', '201703', 'Error'],
            a: 0,
            e: 'In C++20 mode, __cplusplus is 202002, which is greater than the C++17 value 201703.'
          },
          {
            k: 'bug',
            code: R`cmake_minimum_required(VERSION 3.20)
project(app LANGUAGES CXX)
add_executable(app main.cpp)   # main.cpp uses std::println
target_compile_features(app PRIVATE cxx_std_20)`,
            a: 4,
            e: 'std::println is C++23, so the target must request C++23.',
            fix: 'target_compile_features(app PRIVATE cxx_std_23)'
          }
        ],
        p: { task: 'Pick one C++23 feature (std::expected, std::print, deducing this, std::ranges::to). Check cppreference\'s compiler support table, write a small example, and compile it with -std=c++23.' }
      },
      {
        t: 'Interview preparation',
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
Explain lifetimes as you code — interviewers love hearing who owns what.

### A classic with a hash map
~~~cpp
#include <iostream>
#include <optional>
#include <unordered_map>
#include <utility>
#include <vector>

// Find two ratings that add up to target. O(n) time, O(n) extra space.
std::optional<std::pair<int, int>> twoSum(const std::vector<int>& v, int target) {
    std::unordered_map<int, int> seen;                 // value → index
    for (int i = 0; i < static_cast<int>(v.size()); ++i) {
        if (auto it = seen.find(target - v[i]); it != seen.end()) return std::pair{it->second, i};
        seen[v[i]] = i;
    }
    return std::nullopt;
}

int main() {
    if (auto r = twoSum({1500, 1200, 1800, 2100}, 3900))
        std::cout << r->first << ' ' << r->second << '\n';   // 2 3
}
~~~
State the brute-force O(n²) idea first, then improve it — interviewers want to hear the reasoning.`,
        m: ['Forgetting virtual destructors in examples.', 'Hand-waving about undefined behaviour.', 'Not stating complexity.'],
        s: 'Know memory/ownership, polymorphism, move semantics, templates, STL guarantees and UB — and narrate ownership.',
        q: [
          { k: 'mc', q: 'What is a vtable?', o: ['A table of function pointers used for virtual dispatch', 'A vector of tables', 'A template', 'A debugger view'], a: 0, e: 'Each polymorphic class has one.' },
          { k: 'mc', q: 'The rule of five covers…', o: ['Destructor, copy/move constructors and copy/move assignment', 'Five classes', 'Five threads', 'Five headers'], a: 0, e: 'Special member functions.' },
          { k: 'mc', q: 'Signed integer overflow in C++ is…', o: ['Undefined behaviour', 'Defined to wrap', 'A compile error', 'An exception'], a: 0, e: 'Unsigned wraps; signed overflow is UB.' },
          {
            k: 'out',
            code: R`#include <iostream>
struct Base {
    Base() { hello(); }
    virtual ~Base() = default;
    virtual void hello() const { std::cout << "Base "; }
};
struct Derived : Base {
    void hello() const override { std::cout << "Derived "; }
};
int main() {
    Derived d;
    d.hello();
    std::cout << '\n';
}`,
            o: ['Base Derived', 'Derived Derived', 'Base Base', 'Derived Base'],
            a: 0,
            e: 'During Base\'s constructor the object is still only a Base, so the virtual call uses Base::hello. Afterwards it is a full Derived.'
          },
          { k: 'fill', q: 'Name the rule.', code: '// This class only holds std::string and std::vector members,\n// so it declares no destructor, copy or move: the rule of ___', a: ['zero', '0'], e: 'Well-behaved members manage themselves.' },
          {
            k: 'bug',
            code: R`std::vector<int> v{1, 2, 3, 4};
for (auto it = v.begin(); it != v.end(); ) {
    if (*it % 2 == 0) v.erase(it);
    else ++it;
}`,
            a: 3,
            e: 'erase invalidates it; using it afterwards is undefined behaviour. erase returns the next valid iterator.',
            fix: '    if (*it % 2 == 0) it = v.erase(it);'
          }
        ],
        p: { task: 'Explain out loud what happens to ownership at each line of the reverse() function.' }
      },
      {
        t: 'Capstone: build a UCI chess engine',
        b: R`
Time to combine everything into one real project: a chess engine that any chess GUI can play against. Engines talk to GUIs through **UCI** (Universal Chess Interface), a simple text protocol over standard input and output.

### The plan
1. **Board** — start with a simple 8×8 array (a "mailbox"); move to **bitboards** («std::uint64_t» per piece type) later for speed.
2. **Move generation** — all legal moves, including castling, en passant and promotion. Test it with **perft**: from the start position there are exactly 20 moves at depth 1, 400 at depth 2, 8,902 at depth 3 and 197,281 at depth 4.
3. **Evaluation** — material plus piece-square tables (bonuses for good squares).
4. **Search** — negamax with **alpha-beta pruning**, then iterative deepening, move ordering and a time limit.
5. **UCI loop** — read commands, answer, print «bestmove».
6. **Engineering** — CMake, GoogleTest or Catch2 for perft and FEN parsing, CI with sanitizers, clang-format and clang-tidy.

### The UCI loop
~~~cpp
#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::string line;
    while (std::getline(std::cin, line)) {
        std::istringstream in(line);
        std::string cmd;
        in >> cmd;
        if (cmd == "uci") {
            std::cout << "id name PawnStorm\nid author You\nuciok\n";
        } else if (cmd == "isready") {
            std::cout << "readyok\n";
        } else if (cmd == "position") {
            // parse "startpos" or "fen …", then "moves e2e4 e7e5 …"
        } else if (cmd == "go") {
            std::cout << "bestmove e2e4\n";     // replace with a real search
        } else if (cmd == "quit") {
            break;
        }
        std::cout.flush();                      // the GUI waits for our reply
    }
}
~~~

### Alpha-beta in miniature
This search runs on a tiny hand-made tree. Leaves hold scores for the side to move; negamax flips the sign at each level. Alpha-beta finds the same answer as plain minimax while skipping a branch the opponent would never allow.

~~~cpp
#include <algorithm>
#include <iostream>
#include <vector>

struct Node { int score = 0; std::vector<Node> children; };
int nodesVisited = 0;

int negamax(const Node& n, int alpha, int beta) {
    ++nodesVisited;
    if (n.children.empty()) return n.score;
    for (const Node& child : n.children) {
        int score = -negamax(child, -beta, -alpha);
        if (score >= beta) return beta;         // cut-off: the opponent avoids this line
        alpha = std::max(alpha, score);
    }
    return alpha;
}

int main() {
    Node root{0, {Node{0, {Node{3}, Node{5}}}, Node{0, {Node{2}, Node{9}}}}};
    int best = negamax(root, -1'000'000, 1'000'000);
    std::cout << "best " << best << ", visited " << nodesVisited << " of 7 nodes\n";
    // best 3, visited 6 of 7 nodes
}
~~~

### Playing your engine
Load it into a UCI GUI such as Arena or Cute Chess, run engine-versus-engine matches with «cutechess-cli» to measure each improvement, and connect it to Lichess as a bot with the open-source lichess-bot project. Measure speed in nodes per second, and only keep changes that win more games.`,
        m: ['Writing search before move generation passes perft — every later bug becomes impossible to trace.', 'Forgetting to flush output, so the GUI waits forever for «readyok» or «bestmove».', 'Judging an "improvement" from a handful of games instead of a large engine-versus-engine match.'],
        s: 'A UCI engine needs a board, legal move generation verified by perft, an evaluation, an alpha-beta search and a UCI loop — built with CMake, tested, checked in CI with sanitizers, and measured with engine matches.',
        q: [
          { k: 'mc', q: 'What is UCI?', o: ['A text protocol that lets chess engines talk to chess GUIs', 'A C++ compiler', 'A board representation', 'A rating system'], a: 0, e: 'The GUI sends commands like "position" and "go"; the engine replies with "bestmove".' },
          { k: 'mc', q: 'How many legal moves does White have in the starting position (perft 1)?', o: ['20', '16', '32', '40'], a: 0, e: '16 pawn moves plus 4 knight moves. Perft 2 is 400.' },
          {
            k: 'out',
            code: R`#include <algorithm>
#include <iostream>
#include <vector>
int main() {
    std::vector<std::vector<int>> replies{{3, 5}, {2, 9}, {4, 6}};
    int best = -1000;
    for (const auto& r : replies) best = std::max(best, *std::min_element(r.begin(), r.end()));
    std::cout << best << '\n';
}`,
            o: ['4', '9', '3', '2'],
            a: 0,
            e: 'Minimax: the opponent picks the minimum of each list (3, 2, 4), and we pick the maximum of those, 4.'
          },
          { k: 'fill', q: 'Reply to the GUI\'s "isready" command.', code: 'if (cmd == "isready") std::cout << "___\\n";', a: ['readyok'], e: 'UCI requires the engine to answer isready with readyok.' },
          { k: 'mc', q: 'Which tool runs automated engine-versus-engine matches?', o: ['cutechess-cli', 'clang-tidy', 'ctest', 'vcpkg'], a: 0, e: 'Cute Chess and its command-line runner are widely used for engine testing.' },
          {
            k: 'bug',
            code: R`int negamax(const Node& n, int alpha, int beta) {
    if (n.children.empty()) return n.score;
    for (const Node& child : n.children) {
        int score = negamax(child, -beta, -alpha);
        if (score >= beta) return beta;
        alpha = std::max(alpha, score);
    }
    return alpha;
}`,
            a: 4,
            e: 'Negamax must negate the child\'s score, because a good position for the opponent is bad for us.',
            fix: '        int score = -negamax(child, -beta, -alpha);'
          }
        ],
        p: {
          task: 'Build the engine in milestones: (1) board + FEN parsing with tests, (2) move generation passing perft to depth 4, (3) material evaluation + alpha-beta search, (4) the UCI loop, (5) play it in Cute Chess against your previous version.',
          code: R`chess-engine/
  CMakeLists.txt
  src/board.cpp  src/movegen.cpp  src/search.cpp  src/uci.cpp  src/main.cpp
  tests/perft_test.cpp  tests/fen_test.cpp
  .clang-format  .clang-tidy  .github/workflows/ci.yml`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which guideline set is maintained by Stroustrup and Sutter?', o: ['C++ Core Guidelines', 'PEP 8', 'MISRA Java', 'Effective Go'], a: 0, e: 'isocpp.github.io/CppCoreGuidelines.' },
      { k: 'mc', q: 'Iterators to a vector may be invalidated by…', o: ['push_back causing reallocation', 'reading elements', 'calling size()', 'const access'], a: 0, e: 'Reallocation moves the elements.' },
      {
        k: 'out',
        code: R`std::string_view sv = "Stockfish";
std::cout << sv.substr(0, 5) << ' ' << sv.size() << '\n';`,
        o: ['Stock 9', 'Stockf 9', 'Stock 5', 'Stockfish 9'],
        a: 0,
        e: 'substr(0, 5) views the first five characters; the full view has 9.'
      },
      {
        k: 'out',
        code: R`int x = 5;
int& r = x;
int* p = &r;
*p = 8;
std::cout << x << r << '\n';`,
        o: ['88', '58', '85', '55'],
        a: 0,
        e: 'r is x, and p points at x, so writing through p changes both names.'
      },
      {
        k: 'out',
        code: R`std::cout << std::clamp(99, 1, 64) << ' ' << std::clamp(-3, 1, 64) << '\n';`,
        o: ['64 1', '99 -3', '64 -3', '1 64'],
        a: 0,
        e: 'std::clamp limits untrusted values to a safe range.'
      },
      {
        k: 'out',
        code: R`std::vector<int> v;
v.reserve(10);
v.push_back(1);
std::cout << v.size() << ' ' << (v.capacity() >= 10) << '\n';`,
        o: ['1 1', '10 1', '1 0', '11 1'],
        a: 0,
        e: 'reserve changes capacity, not size.'
      },
      { k: 'fill', q: 'Make CMake write compile_commands.json for clang-tidy.', code: 'set(CMAKE_EXPORT_COMPILE_COMMANDS ___)', a: ['ON', 'TRUE', '1'], e: 'Turning it on writes compile_commands.json into the build folder.' },
      { k: 'fill', q: 'Build a CI job that looks for data races.', code: 'clang++ -g -fsanitize=___ engine.cpp', a: ['thread'], e: 'ThreadSanitizer needs its own build.' },
      {
        k: 'bug',
        code: R`void logMove(const std::string& userText) {
    std::printf(userText.c_str());
}`,
        a: 2,
        e: 'User text used as a format string lets "%s" or "%n" read or write memory: a classic vulnerability.',
        fix: '    std::printf("%s", userText.c_str());'
      },
      {
        k: 'bug',
        code: R`int nodes = 2'000'000'000;
int more = 1'000'000'000;
long long total = nodes + more;`,
        a: 3,
        e: 'nodes + more is computed in int and overflows (undefined behaviour) before it is widened.',
        fix: 'long long total = static_cast<long long>(nodes) + more;'
      },
      { k: 'mc', q: 'Which large library collection inspired many parts of the C++ standard library?', o: ['Boost', 'NumPy', 'jQuery', 'Spring'], a: 0, e: 'smart pointers, optional, filesystem and more began in Boost.' },
      { k: 'mc', q: 'Under semantic versioning, a release that breaks the public API should bump…', o: ['The major version', 'The minor version', 'The patch version', 'Nothing'], a: 0, e: 'MAJOR.MINOR.PATCH: breaking changes bump MAJOR.' },
      { k: 'mc', q: 'Compared with plain minimax, alpha-beta pruning…', o: ['Returns the same best score while visiting fewer nodes', 'Finds a better move', 'Always searches every node', 'Only works on bitboards'], a: 0, e: 'It skips branches that cannot change the result.' },
      { k: 'mc', q: 'Which of these does clang-tidy do that clang-format does not?', o: ['Finds likely bugs and suggests modern replacements', 'Indents code', 'Sorts include lines', 'Wraps long lines'], a: 0, e: 'clang-format handles layout; clang-tidy analyses meaning.' }
    ]
  });
})();
