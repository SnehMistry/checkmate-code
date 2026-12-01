/* C++ — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('cpp', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'The memory model: storage, lifetime and undefined behaviour',
        b: R`
C++ gives you direct control over memory. To use that power safely you need a clear picture of **where objects live** and **when they die**.

### Four storage durations
- **Automatic** — local variables. Created when the line runs, destroyed at the closing brace. Usually on the **stack**.
- **Static** — globals and «static» locals. Live for the whole program.
- **Dynamic** — created with «new» (usually via «make_unique» or a container) on the **heap**. Live until their owner frees them.
- **Thread** — «thread_local» variables, one copy per thread.

~~~cpp
#include <iostream>
#include <memory>
#include <string>
#include <utility>

struct Tracer {
    std::string name;
    explicit Tracer(std::string n) : name(std::move(n)) { std::cout << "+" << name << ' '; }
    ~Tracer() { std::cout << "-" << name << ' '; }
};

Tracer global("global");                  // static: before main, destroyed after main

int main() {
    std::cout << "| ";
    Tracer a("a");                         // automatic: dies at the end of main
    {
        Tracer b("b");                     // dies at this closing brace
        static Tracer s("static");         // created once, destroyed after main returns
    }
    auto h = std::make_unique<Tracer>("heap");   // dynamic: lives until its owner frees it
    h.reset();                             // freed right now
    std::cout << "| ";
}
// +global | +a +b +static -b +heap -heap | -a -static -global
~~~

Objects are destroyed in the **reverse** order they were created. RAII builds on exactly this guarantee.

### Layout: size, alignment and padding
Every type has a «sizeof» and an «alignof». The compiler inserts **padding** so members stay aligned, so member order can change a struct's size.

### Undefined behaviour
Some mistakes have **undefined behaviour** (UB): the standard makes no promise at all. The program might work, crash, or quietly compute nonsense — and optimisers assume UB never happens, so results can be surprising. Common sources: reading out of bounds, using an object after its lifetime ended (dangling pointers, references, views and iterators), signed integer overflow, and data races.

~~~cpp
#include <iostream>
#include <string>
#include <string_view>
#include <vector>

struct Tight { char a; char b; int n; };   // 1 + 1 + 2 padding + 4
struct Loose { char a; int n; char b; };   // 1 + 3 padding + 4 + 1 + 3 padding

std::string_view firstMove() {
    std::string s = "e4";
    return s;          // ❌ the view points into s, which dies here: dangling
}

int main() {
    std::cout << sizeof(Tight) << ' ' << sizeof(Loose) << '\n';   // 8 12 on common platforms
    std::cout << alignof(int) << '\n';                             // 4 on common platforms

    std::vector<int> v{1, 2, 3};
    int* p = &v[0];
    v.push_back(4);    // may reallocate, so p may now dangle
    // std::cout << *p; // ❌ undefined behaviour if the storage moved
}
~~~`,
        m: ['Keeping a pointer, reference, iterator or string_view to something that has been destroyed or reallocated.', 'Assuming "it worked when I ran it" means code without UB — UB can appear to work until the compiler or input changes.', 'Ordering struct members carelessly in large arrays, wasting memory on padding.'],
        s: 'Objects have automatic, static, dynamic or thread storage, and are destroyed in reverse order of creation. sizeof and alignof describe layout, padding keeps alignment, and using objects outside their lifetime is undefined behaviour.',
        q: [
          {
            k: 'out',
            code: R`#include <iostream>
struct T {
    char c;
    explicit T(char ch) : c(ch) {}
    ~T() { std::cout << c; }
};
int main() {
    T a('a');
    T b('b');
    { T c('c'); }
    std::cout << '|';
}`,
            o: ['c|ba', 'c|ab', '|abc', 'abc|'],
            a: 0,
            e: 'c dies at its block\'s brace; at the end of main, b and a are destroyed in reverse order of creation.'
          },
          { k: 'mc', q: 'Which storage duration does a «static» local variable have?', o: ['Static — it lives for the whole program', 'Automatic', 'Dynamic', 'Thread'], a: 0, e: 'It is initialised the first time control passes its declaration and destroyed after main returns.' },
          { k: 'mc', q: 'What does "undefined behaviour" mean?', o: ['The standard places no requirements on what happens', 'The program always crashes', 'The compiler reports an error', 'The result is random but harmless'], a: 0, e: 'Anything may happen, and optimisers assume it never occurs.' },
          { k: 'fill', q: 'Print how many bytes a Loose object takes.', code: 'std::cout << ___(Loose) << \'\\n\';', a: ['sizeof'], e: 'sizeof gives the size of a type in bytes, including padding.' },
          { k: 'mc', q: 'Why can «struct { char a; int n; char b; }» be larger than «struct { char a; char b; int n; }»?', o: ['Padding is added to keep the int aligned', 'chars take 4 bytes each', 'Member order never matters', 'The first struct stores a hidden pointer'], a: 0, e: 'Grouping small members together reduces padding.' },
          {
            k: 'bug',
            code: R`std::vector<std::string> names{"Ada"};
const std::string& first = names[0];
names.push_back("Bo");
std::cout << first << '\n';`,
            a: 2,
            e: 'push_back may reallocate, leaving the reference dangling. Copy the value (or re-read names[0] after the push).',
            fix: 'const std::string first = names[0];   // a copy, not a reference'
          }
        ],
        p: {
          task: 'Add a Tracer to a function, a loop body and a vector element. Predict the +/- output order on paper, then run it to check.',
          code: R`#include <iostream>
#include <string>
#include <vector>

struct Tracer {
    std::string name;
    explicit Tracer(std::string n) : name(n) { std::cout << "+" << name << ' '; }
    ~Tracer() { std::cout << "-" << name << ' '; }
};

int main() {
    for (int i = 0; i < 2; ++i) {
        Tracer t("loop" + std::to_string(i));
    }
}`
        }
      },
      {
        t: 'Move semantics and value categories',
        b: R`
Every expression has a **value category**. The two you need are:
- **lvalue** — something with a name and an address that lives on: «x», «v[0]», «*p».
- **rvalue** — a temporary that is about to disappear: «x + 1», «std::string("d4")», a function's returned value.

C++11 added **rvalue references** («T&&»), which bind only to rvalues. A class can then offer two ways to be built from another object:
- **copy** («const T&») — duplicate the resources;
- **move** («T&&») — *steal* the resources, because the source is about to die anyway.

~~~cpp
#include <cstddef>
#include <iostream>
#include <utility>

class Buffer {
public:
    explicit Buffer(std::size_t n) : size_(n), data_(new int[n]{}) {}
    ~Buffer() { delete[] data_; }

    Buffer(const Buffer& o) : size_(o.size_), data_(new int[o.size_]) {   // copy: duplicate
        for (std::size_t i = 0; i < size_; ++i) data_[i] = o.data_[i];
        std::cout << "copy\n";
    }
    Buffer(Buffer&& o) noexcept                                             // move: steal
        : size_(std::exchange(o.size_, 0)), data_(std::exchange(o.data_, nullptr)) {
        std::cout << "move\n";
    }
    Buffer& operator=(Buffer o) noexcept {        // copy-and-swap covers both assignments
        std::swap(size_, o.size_);
        std::swap(data_, o.data_);
        return *this;
    }
    std::size_t size() const { return size_; }

private:
    std::size_t size_;
    int* data_;
};

int main() {
    Buffer a(1000);
    Buffer b = a;               // copy
    Buffer c = std::move(a);    // move — a is left empty
    std::cout << a.size() << ' ' << b.size() << ' ' << c.size() << '\n';   // 0 1000 1000
}
~~~

This class manages a raw resource, so it follows the **rule of five** (destructor, copy constructor, copy assignment, move constructor, move assignment). Most classes should instead hold a «std::vector» and follow the rule of zero.

### std::move does not move
«std::move(x)» is only a cast to an rvalue. It says "you may steal from x"; the move constructor does the stealing. After a move, the source is **valid but unspecified** — you may assign to it or destroy it, but do not rely on its value (unless the type documents it, like «unique_ptr», which becomes null).

~~~cpp
#include <iostream>
#include <string>
#include <utility>
#include <vector>

void take(const std::string&) { std::cout << "lvalue\n"; }
void take(std::string&&)      { std::cout << "rvalue\n"; }

std::vector<int> makeBoard() {
    std::vector<int> v(64, 0);
    return v;                     // elided or moved automatically — never deep-copied
}

int main() {
    std::string s = "e4";
    take(s);                      // lvalue: it has a name
    take(std::string("d4"));      // rvalue: a temporary
    take(std::move(s));           // rvalue: std::move is just a cast
    auto board = makeBoard();
    std::cout << board.size() << '\n';   // 64
}
~~~

Mark move operations «noexcept»: «std::vector» only moves elements during reallocation if their move constructor cannot throw; otherwise it copies them to stay safe.`,
        m: ['Using a variable after «std::move» as if it still held its old value.', 'Forgetting «noexcept» on move constructors, so vectors copy instead of move when they grow.', 'Writing «std::move» on a const object — it silently copies, because a const rvalue cannot be moved from.'],
        s: 'lvalues have names; rvalues are temporaries. T&& binds rvalues so classes can move (steal) instead of copy. std::move is a cast, moved-from objects are valid but unspecified, and move operations should be noexcept.',
        q: [
          {
            k: 'out',
            code: R`#include <iostream>
#include <string>
#include <utility>
void f(const std::string&) { std::cout << 'L'; }
void f(std::string&&) { std::cout << 'R'; }
int main() {
    std::string a = "x";
    f(a);
    f(a + "y");
    f(std::move(a));
    std::cout << '\n';
}`,
            o: ['LRR', 'LLR', 'LRL', 'RRR'],
            a: 0,
            e: 'a is an lvalue; a + "y" is a temporary; std::move(a) casts a to an rvalue.'
          },
          {
            k: 'out',
            code: R`#include <iostream>
#include <memory>
#include <utility>
int main() {
    auto a = std::make_unique<int>(7);
    auto b = std::move(a);
    std::cout << (a == nullptr) << ' ' << *b << '\n';
}`,
            o: ['1 7', '0 7', '1 0', 'Error'],
            a: 0,
            e: 'Moving a unique_ptr transfers ownership; the source is guaranteed to become null.'
          },
          { k: 'mc', q: 'Why should move constructors be «noexcept»?', o: ['So std::vector uses them (instead of copying) when it reallocates', 'They run faster at compile time', 'The compiler requires it', 'To stop the object being copied ever'], a: 0, e: 'vector needs a non-throwing move to keep its strong exception guarantee.' },
          { k: 'mc', q: 'Which of these expressions is an rvalue?', o: ['«x + 1»', '«x»', '«v[0]»', '«*p»'], a: 0, e: 'x + 1 produces a temporary with no name.' },
          { k: 'fill', q: 'Declare Buffer\'s move constructor.', code: 'Buffer(Buffer___ other) noexcept;', a: ['&&'], e: 'An rvalue reference parameter (Buffer&&) marks the move constructor.' },
          {
            k: 'bug',
            code: R`std::string name = "Carlsen";
std::vector<std::string> v;
v.push_back(std::move(name));
std::cout << name.size() << '\n';   // expected 7`,
            a: 3,
            e: 'After the move, name is valid but unspecified (in practice usually empty). Copy it if you still need it.',
            fix: 'v.push_back(name);   // copy, because name is still used'
          }
        ],
        p: {
          task: 'Add a counter to the Buffer class for copies and moves. Push five Buffers into a vector (with and without reserve) and compare the counts. Then remove «noexcept» and compare again.',
          code: R`std::vector<Buffer> boards;
// boards.reserve(5);
for (int i = 0; i < 5; ++i) boards.push_back(Buffer(64));`
        }
      },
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
          { k: 'mc', q: 'What does v.reserve(1000) do?', o: ['Allocates capacity without changing size', 'Adds 1000 zeros', 'Shrinks the vector', 'Sorts it'], a: 0, e: 'Avoids repeated reallocations.' },
          {
            k: 'out',
            code: R`#include <bit>
#include <cstdint>
#include <iostream>
int main() {
    std::uint64_t rank2 = 0xFF00;   // white pawns on a2..h2
    std::cout << std::popcount(rank2) << ' ' << std::countr_zero(rank2) << '\n';
}`,
            o: ['8 8', '8 0', '16 8', '2 8'],
            a: 0,
            e: '0xFF00 has eight 1 bits (bits 8–15), and the lowest set bit is bit 8.'
          },
          { k: 'fill', q: 'Allocate room for 1000 moves once, before the loop.', code: 'moves.___(1000);', a: ['reserve'], e: 'reserve sets capacity so push_back does not reallocate.' },
          {
            k: 'bug',
            code: R`std::string_view engineName() {
    std::string s = "Stockfish";
    return s;
}`,
            a: 1,
            e: 'The view points into a local string that is destroyed when the function returns. Return an owning std::string.',
            fix: 'std::string engineName() {'
          }
        ],
        p: { task: 'Explain why returning a local std::vector by value is cheap in modern C++.' }
      },
      {
        t: 'Profiling and benchmarking',
        b: R`
"Premature optimisation is the root of all evil" — but *measured* optimisation is how engines like Stockfish search millions of positions per second. The rule: **measure, change one thing, measure again**.

### Measure the right build
Always profile an optimised build: «-O2» (or «-O3») plus «-g» so the profiler can show function names and lines. Debug builds («-O0») are slow in different places and mislead you.

### Quick timing with std::chrono
~~~cpp
#include <chrono>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<long long> v(10'000'000);
    std::iota(v.begin(), v.end(), 0);                     // 0, 1, 2, …

    auto start = std::chrono::steady_clock::now();        // steady: never jumps backwards
    long long sum = std::accumulate(v.begin(), v.end(), 0LL);
    auto stop = std::chrono::steady_clock::now();

    auto ms = std::chrono::duration_cast<std::chrono::milliseconds>(stop - start);
    std::cout << "sum " << sum << " in " << ms.count() << " ms\n";   // sum 49999995000000 in … ms
}
~~~

### Profilers: where does the time go?
A **sampling profiler** interrupts your program thousands of times a second and records what it was doing.
- **perf** on Linux, **Instruments** (Time Profiler) on macOS, **Intel VTune**, and the **Visual Studio** profiler on Windows.
- **Valgrind's callgrind** counts instructions exactly (slowly); view the results in KCachegrind.
- **Flame graphs** show the call stacks as stacked bars — the widest bars are where time goes.

~~~bash
clang++ -std=c++20 -O2 -g -fno-omit-frame-pointer engine.cpp -o engine
perf record -g ./engine          # Linux: sample with call stacks
perf report                      # browse the hottest functions
valgrind --tool=callgrind ./engine
~~~

### Micro-benchmarks with Google Benchmark
For one small function, use **Google Benchmark**. It repeats the code until the timing is stable and reports the time per iteration.

~~~cpp
#include <benchmark/benchmark.h>
#include <algorithm>
#include <vector>

static void BM_SortRatings(benchmark::State& state) {
    std::vector<int> base(state.range(0));
    for (int i = 0; i < static_cast<int>(base.size()); ++i) base[i] = (i * 7919) % 3000;
    for (auto _ : state) {
        auto v = base;                         // a fresh unsorted copy each time
        std::sort(v.begin(), v.end());
        benchmark::DoNotOptimize(v.data());    // stop the optimiser deleting the work
    }
}
BENCHMARK(BM_SortRatings)->Range(1 << 10, 1 << 16);
BENCHMARK_MAIN();
~~~

### Amdahl's law
If a function takes 10% of the run time, making it infinitely fast saves at most 10%. Optimise the hot spots the profiler shows, not the code you suspect.`,
        m: ['Profiling or benchmarking a Debug (-O0) build.', 'Timing code whose result is unused, so the optimiser removes it and the benchmark measures nothing.', 'Optimising code that the profiler shows is not hot.'],
        s: 'Measure optimised builds with -O2 -g. Use std::chrono::steady_clock for quick timings, perf/Instruments/VTune/callgrind to find hot spots, and Google Benchmark (with DoNotOptimize) for micro-benchmarks. Amdahl\'s law tells you where effort pays.',
        q: [
          { k: 'mc', q: 'What should you do before optimising code?', o: ['Profile an optimised build to find the real hot spots', 'Rewrite it in assembly', 'Switch every vector to a list', 'Turn off compiler optimisations'], a: 0, e: 'Measurement shows where time is actually spent.' },
          { k: 'mc', q: 'Which clock is best for measuring how long something took?', o: ['std::chrono::steady_clock', 'std::chrono::system_clock', 'The wall clock on your desk', 'std::time(nullptr)'], a: 0, e: 'steady_clock is monotonic: it never jumps when the system time is adjusted.' },
          { k: 'fill', q: 'Stop the optimiser from deleting the benchmarked work.', code: 'benchmark::___(result);', a: ['DoNotOptimize'], e: 'DoNotOptimize forces the value to be treated as used.' },
          {
            k: 'out',
            code: R`#include <chrono>
#include <iostream>
int main() {
    using namespace std::chrono;
    auto t = milliseconds(2500);
    std::cout << duration_cast<seconds>(t).count() << ' ' << t.count() << '\n';
}`,
            o: ['2 2500', '2.5 2500', '3 2500', '2500 2'],
            a: 0,
            e: 'duration_cast to seconds truncates 2.5 s to 2; count() of the original is 2500 ms.'
          },
          { k: 'mc', q: 'A function uses 10% of total run time. If you make it twice as fast, the whole program gets about…', o: ['5% faster', '50% faster', '10% faster', 'twice as fast'], a: 0, e: 'Amdahl\'s law: only the 10% part shrinks, by half.' },
          {
            k: 'bug',
            code: R`clang++ -std=c++20 -O0 -g engine.cpp -o engine
perf record -g ./engine
perf report`,
            a: 1,
            e: 'Profiling an unoptimised build points you at the wrong hot spots. Build with optimisations (and keep -g).',
            fix: 'clang++ -std=c++20 -O2 -g engine.cpp -o engine'
          }
        ],
        p: {
          task: 'Time summing 10 million ints stored in a std::vector versus a std::list using std::chrono. Explain the difference in terms of cache locality.',
          code: R`#include <chrono>
#include <iostream>
#include <list>
#include <numeric>
#include <vector>

int main() {
    // build both containers, time std::accumulate on each
}`
        }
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

Data races are undefined behaviour. Use ThreadSanitizer («-fsanitize=thread»).

### Threads, atomics and the memory model
The C++ **memory model** defines what one thread is guaranteed to see of another thread's writes. Mutexes and atomics create that guarantee; plain variables shared without them do not. Atomic operations default to the strongest ordering («std::memory_order_seq_cst»); a simple counter can use «memory_order_relaxed».

~~~cpp
#include <atomic>
#include <iostream>
#include <mutex>
#include <thread>
#include <vector>

int main() {
    std::atomic<long> nodes{0};
    long total = 0;                       // protected by m
    std::mutex m;

    std::vector<std::thread> workers;
    for (int t = 0; t < 4; ++t) {
        workers.emplace_back([&] {
            for (int i = 0; i < 100'000; ++i) nodes.fetch_add(1, std::memory_order_relaxed);
            std::lock_guard lock(m);
            total += 100'000;
        });
    }
    for (auto& w : workers) w.join();     // wait for every thread
    std::cout << nodes << ' ' << total << '\n';   // 400000 400000
}
~~~

Note: «std::jthread» is standard C++20, but some standard library versions (for example Apple's libc++ in current Xcode releases) still need «-fexperimental-library» to enable it. Plain «std::thread» with «join()» works everywhere.`,
        m: ['Sharing data without locks or atomics.', 'Locking multiple mutexes in different orders — use std::scoped_lock.', 'Forgetting to join std::thread (std::terminate is called).'],
        s: 'Use jthread, RAII locks, atomics, futures and parallel algorithms; avoid races and deadlocks; test with ThreadSanitizer.',
        q: [
          { k: 'mc', q: 'What happens if a joinable std::thread is destroyed?', o: ['std::terminate is called', 'It detaches silently', 'It joins automatically', 'Nothing'], a: 0, e: 'Use jthread or join explicitly.' },
          { k: 'mc', q: 'Which locks several mutexes without deadlock?', o: ['std::scoped_lock', 'two lock_guards in any order', 'std::atomic', 'sleep'], a: 0, e: 'scoped_lock uses a deadlock-avoidance algorithm.' },
          { k: 'mc', q: 'std::atomic<int> is useful for…', o: ['Simple shared counters without a mutex', 'Large data structures', 'Files', 'Strings'], a: 0, e: 'Atomics give lock-free single-variable operations.' },
          {
            k: 'out',
            code: R`#include <atomic>
#include <iostream>
#include <thread>
int main() {
    std::atomic<int> count{0};
    std::thread a([&] { for (int i = 0; i < 1000; ++i) ++count; });
    std::thread b([&] { for (int i = 0; i < 1000; ++i) ++count; });
    a.join();
    b.join();
    std::cout << count << '\n';
}`,
            o: ['2000', '1000', 'Anything up to 2000', '0'],
            a: 0,
            e: 'Atomic increments never get lost, and join waits for both threads, so the result is always 2000.'
          },
          { k: 'fill', q: 'Make nodes safe to increment from many threads.', code: 'std::___<int> nodes{0};', a: ['atomic'], e: 'std::atomic makes each ++ indivisible.' },
          {
            k: 'bug',
            code: R`int total = 0;
std::mutex m;
auto work = [&] {
    for (int i = 0; i < 1000; ++i) ++total;
};
std::thread a(work), b(work);
a.join(); b.join();`,
            a: 4,
            e: 'Two threads change total with no synchronisation: a data race (undefined behaviour). The mutex exists but is never locked.',
            fix: '    for (int i = 0; i < 1000; ++i) { std::lock_guard lock(m); ++total; }'
          }
        ],
        p: { task: 'Use std::async to evaluate three positions in parallel and sum the results.' }
      },
      {
        t: 'Advanced templates: concepts, constexpr and variadics',
        b: R`
Templates are C++'s compile-time power tool. Modern C++ makes them far friendlier.

### Your own concepts
A **concept** names a set of requirements. A **requires expression** lists what must compile. **Variadic templates** accept any number of arguments, and **fold expressions** combine them. «if constexpr» picks a branch at compile time.

~~~cpp
#include <concepts>
#include <iostream>
#include <string>

template <typename T>
concept HasValue = requires(const T& t) {
    { t.value() } -> std::convertible_to<int>;
};

struct Knight { int value() const { return 3; } };
struct Rook   { int value() const { return 5; } };

int total(const HasValue auto&... pieces) {     // abbreviated template + parameter pack
    return (0 + ... + pieces.value());           // fold expression (C++17)
}

template <typename T>
std::string describe(const T& x) {
    if constexpr (std::integral<T>) return "integer " + std::to_string(x);
    else if constexpr (HasValue<T>) return "piece worth " + std::to_string(x.value());
    else return "something else";
}

int main() {
    std::cout << total(Knight{}, Rook{}, Rook{}) << '\n';   // 13
    std::cout << describe(42) << '\n';                      // integer 42
    std::cout << describe(Knight{}) << '\n';                // piece worth 3
    std::cout << describe(2.5) << '\n';                     // something else
    // total(42);   // error: int does not satisfy HasValue (a short, readable message)
}
~~~

### Compile-time code and perfect forwarding
- «constexpr» functions *may* run at compile time; «consteval» (C++20) functions *must*.
- «static_assert» checks a condition while compiling.
- «std::forward» passes arguments on exactly as they came (lvalue stays lvalue, rvalue stays rvalue). This is **perfect forwarding**, used by «make_unique» and «emplace_back».

~~~cpp
#include <array>
#include <iostream>
#include <memory>
#include <string>
#include <utility>

consteval int squareCount(int n) { return n * n; }      // compile time only (C++20)

constexpr std::array<int, 8> knightDf{1, 2, 2, 1, -1, -2, -2, -1};
constexpr int sumOf(const std::array<int, 8>& a) {
    int s = 0;
    for (int x : a) s += x;
    return s;
}
static_assert(sumOf(knightDf) == 0);                      // checked by the compiler

template <typename T, typename... Args>
std::unique_ptr<T> build(Args&&... args) {                // perfect forwarding
    return std::make_unique<T>(std::forward<Args>(args)...);
}

int main() {
    constexpr int squares = squareCount(8);
    std::cout << squares << '\n';                          // 64
    auto name = build<std::string>(3, 'Q');                // std::string(3, 'Q')
    std::cout << *name << '\n';                            // QQQ
}
~~~`,
        m: ['Using unconstrained templates that produce pages of errors deep inside the library instead of a clear concept failure.', 'Forgetting «std::forward» in a forwarding function, so rvalues are copied instead of moved.', 'Writing a plain «if» where «if constexpr» is needed, so a branch that does not compile for this type is still checked.'],
        s: 'Concepts and requires expressions constrain templates readably; variadic templates with fold expressions handle any number of arguments; if constexpr picks branches at compile time; constexpr/consteval and static_assert move work into the compiler; std::forward forwards perfectly.',
        q: [
          {
            k: 'out',
            code: R`#include <iostream>
template <typename... Ts>
int sum(Ts... xs) { return (xs + ... + 0); }
int main() {
    std::cout << sum(1, 3, 3, 5, 9) << ' ' << sum() << '\n';
}`,
            o: ['21 0', '21', '9 0', 'Error: empty pack'],
            a: 0,
            e: 'The fold adds every argument plus the initial 0, so an empty pack gives 0.'
          },
          {
            k: 'out',
            code: R`#include <iostream>
#include <type_traits>
template <typename T>
const char* kind(T) {
    if constexpr (std::is_floating_point_v<T>) return "float";
    else return "other";
}
int main() {
    std::cout << kind(1.5) << ' ' << kind('x') << '\n';
}`,
            o: ['float other', 'other other', 'float float', 'other float'],
            a: 0,
            e: '1.5 is a double (floating point); \'x\' is a char.'
          },
          { k: 'mc', q: 'How does «consteval» differ from «constexpr» on a function?', o: ['consteval functions must be evaluated at compile time; constexpr ones may also run at run time', 'They are identical', 'consteval functions run only at run time', 'consteval is for variables only'], a: 0, e: 'consteval makes an "immediate function" (C++20).' },
          { k: 'fill', q: 'Pass each argument on exactly as it came in.', code: 'template <typename... Args>\nvoid log(Args&&... args) { print(std::___<Args>(args)...); }', a: ['forward'], e: 'std::forward<Args>(args) preserves lvalue/rvalue-ness.' },
          { k: 'mc', q: 'Inside «template <typename... Ts>», what is «sizeof...(Ts)»?', o: ['The number of types in the pack', 'The total size in bytes of all types', 'The size of the first type', 'A syntax error'], a: 0, e: 'sizeof... counts the elements of a parameter pack.' },
          {
            k: 'bug',
            code: R`constexpr int squares(int n) { return n * n; }
static_assert(squares(8) == 64);
static_assert(squares(3) == 6);`,
            a: 3,
            e: '3 × 3 is 9, so the static_assert fails and the program does not compile.',
            fix: 'static_assert(squares(3) == 9);'
          }
        ],
        p: {
          task: 'Write a concept «Evaluator» for types with «int evaluate(const std::string& fen) const», and a variadic function that returns the average score of any number of evaluators.',
          code: R`#include <concepts>
#include <string>

template <typename T>
concept Evaluator = requires(const T& e, const std::string& fen) {
    { e.evaluate(fen) } -> std::convertible_to<int>;
};`
        }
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
          { k: 'mc', q: 'std::visit is used with…', o: ['std::variant', 'std::vector', 'std::thread', 'std::string'], a: 0, e: 'It dispatches on the active alternative.' },
          {
            k: 'out',
            code: R`#include <iostream>
#include <string>
#include <variant>
struct Castle { bool kingside; };
struct Normal { std::string uci; };
using Move = std::variant<Normal, Castle>;
std::string show(const Move& m) {
    if (auto* c = std::get_if<Castle>(&m)) return c->kingside ? "O-O" : "O-O-O";
    return std::get<Normal>(m).uci;
}
int main() {
    Move a = Castle{false};
    Move b = Normal{"e2e4"};
    std::cout << show(a) << ' ' << show(b) << ' ' << a.index() << '\n';
}`,
            o: ['O-O-O e2e4 1', 'O-O e2e4 1', 'O-O-O e2e4 0', 'O-O-O e2e4 2'],
            a: 0,
            e: 'a holds a Castle with kingside false (O-O-O); Castle is alternative number 1 (counting from 0).'
          },
          { k: 'fill', q: 'Call the lambda with whichever alternative the variant holds.', code: 'std::___([](const auto& m) { describe(m); }, move);', a: ['visit'], e: 'std::visit applies a callable to the active alternative.' },
          {
            k: 'bug',
            code: R`std::function<int(int)> eval;
int score = eval(5);
std::cout << score << '\n';`,
            a: 1,
            e: 'Calling an empty std::function throws std::bad_function_call. Give it a target first.',
            fix: 'std::function<int(int)> eval = [](int x) { return x * 2; };'
          }
        ],
        p: { task: 'Model a chess Move as std::variant of three structs and print each with std::visit.' }
      },
      {
        t: 'Debugging in depth: gdb, lldb and sanitizers',
        b: R`
The Bishop rank introduced breakpoints and backtraces. Professionals go further: they make the computer find the bug for them.

### Sanitizers: let the compiler instrument your code
Sanitizers add run-time checks and stop at the first problem with a precise report.
- **AddressSanitizer** («-fsanitize=address»): out-of-bounds access, use-after-free, double free, leaks (on Linux).
- **UndefinedBehaviorSanitizer** («-fsanitize=undefined»): signed overflow, bad shifts, null dereference, misaligned access.
- **ThreadSanitizer** («-fsanitize=thread»): data races. It cannot be combined with ASan, so use a separate build.
- **MemorySanitizer** («-fsanitize=memory», Clang on Linux): reads of uninitialised memory.

~~~cpp
// overflow.cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> ranks(8);
    for (int i = 0; i <= 8; ++i) ranks[i] = i + 1;   // writes ranks[8]: one past the end
    std::cout << ranks[7] << '\n';
}
~~~

~~~bash
clang++ -std=c++20 -g -fsanitize=address,undefined overflow.cpp -o overflow && ./overflow
~~~

~~~text
==40583==ERROR: AddressSanitizer: heap-buffer-overflow on address 0x603000001c20 ...
WRITE of size 4 at 0x603000001c20 thread T0
    #0 0x000100278a2c in main overflow.cpp:7
0x603000001c20 is located 0 bytes after 32-byte region [0x603000001c00,0x603000001c20)
~~~

Without the sanitizer this program may print 8 and "work" — that is what makes undefined behaviour so dangerous.

### Advanced debugger moves
~~~cpp
// score.cpp — who keeps changing score?
#include <iostream>

int score = 0;
void apply(int delta) { score += delta; }

int main() {
    for (int move = 1; move <= 5; ++move) apply(move % 2 == 0 ? -1 : 3);
    std::cout << score << '\n';   // 7
}
~~~

~~~bash
clang++ -std=c++20 -g -O0 score.cpp -o score
gdb ./score
(gdb) watch score                 # watchpoint: stop whenever score changes
(gdb) break apply if delta < 0    # conditional breakpoint
(gdb) run
(gdb) bt                          # how did we get here?
(gdb) up                          # move to the caller's frame
(gdb) info locals                 # every local variable in this frame
# lldb: watchpoint set variable score, breakpoint set -n apply -c 'delta < 0', frame variable
~~~

### More tools
- **Core dumps**: after «ulimit -c unlimited», a crash leaves a core file; «gdb ./prog core» opens the crash scene.
- **Valgrind** (memcheck) finds memory errors without recompiling (Linux, slower than ASan).
- **rr** (Linux) records a run so you can replay it and even step *backwards*.
- IDEs (Visual Studio, CLion, VS Code) put a graphical face on the same debuggers.`,
        m: ['Only testing without sanitizers, so memory bugs hide until production.', 'Trying to build with ASan and TSan at the same time — they are incompatible; use separate builds.', 'Stepping line by line for ages when a watchpoint or conditional breakpoint would stop at the exact moment.'],
        s: 'Sanitizers (address, undefined, thread, memory) report bugs at the exact line. In gdb/lldb, use watchpoints, conditional breakpoints, frames and info locals; analyse core dumps; and reach for Valgrind or rr when needed.',
        q: [
          { k: 'mc', q: 'What does a watchpoint do?', o: ['Stops the program when a variable\'s value changes', 'Stops at a given line', 'Prints the time', 'Watches for new files'], a: 0, e: 'watch score (gdb) or watchpoint set variable score (lldb).' },
          { k: 'mc', q: 'Which sanitizer finds data races between threads?', o: ['ThreadSanitizer', 'AddressSanitizer', 'UndefinedBehaviorSanitizer', 'MemorySanitizer'], a: 0, e: '-fsanitize=thread.' },
          { k: 'fill', q: 'Ask Clang to detect undefined behaviour such as signed overflow.', code: 'clang++ -g -fsanitize=___ app.cpp', a: ['undefined'], e: '-fsanitize=undefined enables UBSan.' },
          {
            k: 'out',
            code: R`#include <iostream>
int score = 0;
void apply(int delta) { score += delta; }
int main() {
    for (int move = 1; move <= 5; ++move) apply(move % 2 == 0 ? -1 : 3);
    std::cout << score << '\n';
}`,
            o: ['7', '5', '11', '3'],
            a: 0,
            e: 'Odd moves add 3 and even moves subtract 1: 3 − 1 + 3 − 1 + 3 = 7.'
          },
          { k: 'mc', q: 'Can you combine AddressSanitizer and ThreadSanitizer in one build?', o: ['No — build them separately', 'Yes, always', 'Only on Windows', 'Only with -O3'], a: 0, e: 'They use incompatible memory layouts.' },
          {
            k: 'bug',
            code: R`std::vector<int> ranks(8);
for (int i = 0; i <= 8; ++i) ranks[i] = i + 1;
std::cout << ranks[7] << '\n';`,
            a: 2,
            e: 'i reaches 8 and writes one past the end — exactly what AddressSanitizer reports as heap-buffer-overflow.',
            fix: 'for (int i = 0; i < 8; ++i) ranks[i] = i + 1;'
          }
        ],
        p: {
          task: 'Build one of your earlier programs with -fsanitize=address,undefined and run its tests. Then deliberately add an off-by-one bug and read the sanitizer report.',
          code: R`clang++ -std=c++20 -g -O1 -fsanitize=address,undefined main.cpp -o main
./main`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'After «auto b = std::move(a);» for a std::string, a is…', o: ['Valid but unspecified (usually empty)', 'Destroyed', 'Undefined behaviour to touch at all', 'Unchanged'], a: 0, e: 'You may reassign or destroy it.' },
      { k: 'mc', q: 'std::jthread differs from std::thread because it…', o: ['Joins automatically on destruction', 'Is faster', 'Cannot share data', 'Runs on the GPU'], a: 0, e: 'Also supports cooperative stop tokens.' },
      {
        k: 'out',
        code: R`#include <iostream>
#include <memory>
struct Log { int id; explicit Log(int i) : id(i) {} ~Log() { std::cout << id; } };
int main() {
    auto a = std::make_unique<Log>(1);
    {
        auto b = std::make_unique<Log>(2);
        a.reset();
    }
    Log c(3);
    std::cout << '|';
}`,
        o: ['12|3', '21|3', '|123', '2|31'],
        a: 0,
        e: 'reset destroys Log 1 immediately, b dies at its brace (2), then c dies at the end of main after the bar is printed.'
      },
      {
        k: 'out',
        code: R`#include <iostream>
#include <memory>
#include <utility>
#include <vector>
int main() {
    std::vector<std::unique_ptr<int>> v;
    auto p = std::make_unique<int>(5);
    v.push_back(std::move(p));
    std::cout << v.size() << ' ' << (p ? "full" : "empty") << ' ' << *v[0] << '\n';
}`,
        o: ['1 empty 5', '1 full 5', '0 empty 5', 'Error'],
        a: 0,
        e: 'Ownership moved into the vector; a moved-from unique_ptr is null.'
      },
      {
        k: 'out',
        code: R`#include <iostream>
constexpr int fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }
int main() {
    constexpr int f = fib(10);
    static_assert(f == 55);
    std::cout << f << '\n';
}`,
        o: ['55', '89', '34', 'Error: static_assert failed'],
        a: 0,
        e: 'fib(10) is 55, computed at compile time and checked by static_assert.'
      },
      {
        k: 'out',
        code: R`#include <future>
#include <iostream>
int main() {
    auto a = std::async(std::launch::async, [] { return 20; });
    auto b = std::async(std::launch::async, [] { return 22; });
    std::cout << a.get() + b.get() << '\n';
}`,
        o: ['42', '2022', '20', '22'],
        a: 0,
        e: 'get() waits for each task and returns its result.'
      },
      {
        k: 'out',
        code: R`#include <cstddef>
#include <iostream>
template <typename... Ts>
constexpr std::size_t count(Ts...) { return sizeof...(Ts); }
int main() {
    std::cout << count(1, 'a', 2.0) << count() << '\n';
}`,
        o: ['30', '3', '130', '0'],
        a: 0,
        e: 'The first pack has 3 elements; the empty call has 0.'
      },
      { k: 'fill', q: 'Lock m for the rest of the scope.', code: 'std::lock_guard<std::___> lock(m);', a: ['mutex'], e: 'lock_guard is templated on the mutex type.' },
      { k: 'fill', q: 'Record a CPU profile with call stacks on Linux.', code: 'perf ___ -g ./engine', a: ['record'], e: 'perf record samples; perf report shows the results.' },
      {
        k: 'bug',
        code: R`template <typename T>
concept Scorable = requires(const T& t) { t.score(); };
struct Pos { int eval() const { return 10; } };
static_assert(Scorable<Pos>);`,
        a: 3,
        e: 'Pos has no score() member, so it does not satisfy Scorable and the static_assert fails.',
        fix: 'struct Pos { int score() const { return 10; } };'
      },
      {
        k: 'bug',
        code: R`std::mutex m;
int shared = 0;
void add() {
    std::lock_guard<std::mutex>{m};
    ++shared;
}`,
        a: 4,
        e: 'This creates a temporary lock_guard that unlocks at the end of the same statement, so ++shared is unprotected. Give the guard a name.',
        fix: '    std::lock_guard<std::mutex> lock{m};'
      },
      { k: 'mc', q: 'Which tool samples where CPU time goes in a Linux program?', o: ['perf', 'clang-format', 'ctest', 'vcpkg'], a: 0, e: 'perf is the standard Linux sampling profiler.' },
      { k: 'mc', q: 'Why is code with undefined behaviour dangerous even if it "works" today?', o: ['The standard promises nothing, so a new compiler, flag or input can change the result', 'It always runs slowly', 'It cannot be compiled with optimisations', 'It leaks memory every time'], a: 0, e: 'Optimisers assume UB never happens and may transform code in surprising ways.' },
      { k: 'mc', q: 'Which Linux tool records a program run so you can replay it and step backwards?', o: ['rr', 'perf', 'cmake', 'clang-tidy'], a: 0, e: 'rr is a record-and-replay debugger that works with gdb.' }
    ]
  });
})();
