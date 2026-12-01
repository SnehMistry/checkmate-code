/* C++ — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('cpp', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Performance: moves, memory and cache',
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
        m: ['Using an object after std::move.', 'Returning «std::move(local)» (prevents copy elision).', 'Allocating inside hot loops.'],
        s: 'Move semantics, reserve, string_view, contiguous data and constexpr help performance — but profile first.',
        q: [
          { k: 'mc', q: 'What does std::move actually do?', o: ['Casts to an rvalue so a move can happen', 'Copies memory', 'Frees memory', 'Moves a file'], a: 0, e: 'It enables, but does not perform, the move.' },
          { k: 'mc', q: 'std::string_view is good for…', o: ['Read-only string parameters without copying', 'Owning strings', 'Thread safety', 'Formatting'], a: 0, e: 'It is a non-owning view.' },
          { k: 'mc', q: 'What does v.reserve(1000) do?', o: ['Allocates capacity without changing size', 'Adds 1000 zeros', 'Shrinks the vector', 'Sorts it'], a: 0, e: 'Avoids repeated reallocations.' }
        ],
        p: { task: 'Explain why returning a local std::vector by value is cheap in modern C++.' }
      },
      {
        t: 'Concurrency',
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
        m: ['Sharing data without locks or atomics.', 'Locking multiple mutexes in different orders — use std::scoped_lock.', 'Forgetting to join std::thread (std::terminate is called).'],
        s: 'Use jthread, RAII locks, atomics, futures and parallel algorithms; avoid races and deadlocks; test with ThreadSanitizer.',
        q: [
          { k: 'mc', q: 'What happens if a joinable std::thread is destroyed?', o: ['std::terminate is called', 'It detaches silently', 'It joins automatically', 'Nothing'], a: 0, e: 'Use jthread or join explicitly.' },
          { k: 'mc', q: 'Which locks several mutexes without deadlock?', o: ['std::scoped_lock', 'two lock_guards in any order', 'std::atomic', 'sleep'], a: 0, e: 'scoped_lock uses a deadlock-avoidance algorithm.' },
          { k: 'mc', q: 'std::atomic<int> is useful for…', o: ['Simple shared counters without a mutex', 'Large data structures', 'Files', 'Strings'], a: 0, e: 'Atomics give lock-free single-variable operations.' }
        ],
        p: { task: 'Use std::async to evaluate three positions in parallel and sum the results.' }
      },
      {
        t: 'Design patterns and architecture',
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
        m: ['Deep inheritance hierarchies.', 'Unclear ownership with raw pointers everywhere.', 'Over-templating code that is not performance-critical.'],
        s: 'Strategy via std::function or templates, PIMPL for stable interfaces, std::variant for closed sets of types, and clear ownership-driven architecture.',
        q: [
          { k: 'mc', q: 'Static polymorphism in C++ usually uses…', o: ['Templates', 'virtual functions', 'macros', 'exceptions'], a: 0, e: 'Resolved at compile time.' },
          { k: 'mc', q: 'What does PIMPL help with?', o: ['Hiding implementation and reducing rebuilds', 'Faster loops', 'Thread safety', 'Exceptions'], a: 0, e: 'Pointer to IMPLementation.' },
          { k: 'mc', q: 'std::visit is used with…', o: ['std::variant', 'std::vector', 'std::thread', 'std::string'], a: 0, e: 'It dispatches on the active alternative.' }
        ],
        p: { task: 'Model a chess Move as std::variant of three structs and print each with std::visit.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'After «auto b = std::move(a);» for a std::string, a is…', o: ['Valid but unspecified (usually empty)', 'Destroyed', 'Undefined behaviour to touch at all', 'Unchanged'], a: 0, e: 'You may reassign or destroy it.' },
      { k: 'mc', q: 'std::jthread differs from std::thread because it…', o: ['Joins automatically on destruction', 'Is faster', 'Cannot share data', 'Runs on the GPU'], a: 0, e: 'Also supports cooperative stop tokens.' }
    ]
  });
})();
