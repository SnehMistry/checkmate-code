/* C — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('c', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Memory layout: stack, heap and static data',
        b: R`
To master C you need a picture of where your data lives. A running program's memory is usually split into regions:

- **Text (code)** — the machine instructions, usually read-only.
- **Read-only data** — string literals and many «const» globals.
- **Data and BSS** — globals and «static» variables. BSS holds the ones that start at zero.
- **Heap** — memory from «malloc», which you manage by hand.
- **Stack** — one **frame** per active function call, holding locals, parameters and the return address.

(The standard only talks about *storage durations*; "stack" and "heap" are how real systems implement them.)

~~~c
#include <stdio.h>
#include <stdlib.h>

int games_played;                 // static storage, zero-initialised (BSS)
const char *opening = "Sicilian"; // the pointer is data; the text is read-only

int *make_counter(void) {
    int local = 5;                // automatic: lives in this call's stack frame
    int *heap = malloc(sizeof *heap);
    if (heap) *heap = local;      // copy the value to the heap
    return heap;                  // OK: heap memory outlives the call
    // return &local;             // WRONG: the frame is gone after return
}

int main(void) {
    int *c = make_counter();
    if (!c) return 1;
    printf("%d %d %s\n", games_played, *c, opening);   // 0 5 Sicilian
    free(c);
    return 0;
}
~~~

### Stack vs heap
- The stack is fast (allocating is just moving a pointer) but small — often around 8 MB on Linux and macOS for the main thread, less for other threads. Huge local arrays can overflow it.
- The heap is large and flexible, but each allocation costs time and must be freed.

~~~c
#include <stdio.h>
#include <stdlib.h>

#define BIG (10 * 1000 * 1000)

int main(void) {
    // int scores[BIG];                     // 40 MB on the stack: likely crash
    int *scores = malloc(BIG * sizeof *scores);   // fine on the heap
    if (!scores) return 1;
    scores[BIG - 1] = 1;
    printf("%d\n", scores[BIG - 1]);        // 1
    free(scores);

    static int table[BIG];                  // also fine: static storage
    printf("%d\n", table[0]);               // 0
    return 0;
}
~~~

### Lifetime bugs
- **Dangling pointer** — a pointer to memory whose lifetime has ended (a returned local, a freed block).
- **Leak** — heap memory nobody frees.
- **Stack overflow** — too-deep recursion or giant local arrays.`,
        m: ['Returning the address of a local variable.', 'Putting very large arrays on the stack.', 'Assuming string literals are writable because they are not marked const in C.'],
        s: 'Programs have code, read-only data, static data (data/BSS), a heap and a stack. Locals die with their frame, statics live for the whole run, heap blocks live until freed. Keep big data off the stack and never keep pointers past a lifetime.',
        q: [
          { k: 'mc', q: 'Where do a function\'s ordinary local variables usually live?', o: ['In its stack frame', 'On the heap', 'In the BSS segment', 'In the CPU cache only'], a: 0, e: 'Automatic variables live in the call\'s frame.' },
          {
            k: 'bug',
            code: R`int *best_move(void) {
    int move = 42;
    return &move;
}`,
            a: 3,
            e: 'move dies when the function returns, so the caller gets a dangling pointer. Return the value (or heap memory) instead.',
            fix: '    int *p = malloc(sizeof *p); if (p) *p = move; return p;'
          },
          {
            k: 'out',
            code: R`#include <stdio.h>

int calls(void) {
    static int n;
    int fresh = 0;
    fresh++;
    return ++n * 10 + fresh;
}

int main(void) {
    calls();
    printf("%d\n", calls());
    return 0;
}`,
            o: ['21', '11', '22', '20'],
            a: 0,
            e: 'The static n becomes 2 on the second call, while fresh is 1 every time: 2 * 10 + 1.'
          },
          { k: 'fill', q: 'Uninitialised globals and statics live in the zero-filled segment called…', code: '___', a: ['BSS', '.bss', 'bss'], e: 'The BSS segment is zeroed when the program starts.' },
          { k: 'mc', q: 'Why might «int big[10000000];» inside main crash?', o: ['It is about 40 MB on a stack that is often only a few MB', 'Arrays cannot be that big in C', 'int is too small', 'It needs free'], a: 0, e: 'Large data belongs on the heap or in static storage.' },
          {
            k: 'out',
            code: R`#include <stdio.h>

int total;

void add(int x) { int local = x * 2; total += local; }

int main(void) {
    add(1); add(2); add(3);
    printf("%d\n", total);
    return 0;
}`,
            o: ['12', '6', '0', '2'],
            a: 0,
            e: 'Each call makes a new local; the global accumulates 2 + 4 + 6.'
          }
        ],
        p: { task: 'Write a program that prints the address («%p») of a global, a static local, a normal local and a heap block. Compare which addresses are close together and explain why.' }
      },
      {
        t: 'Performance and the machine',
        b: R`
C gives you control, so performance depends on how you use memory.

### Optimisation flags
«-O2» or «-O3» let the compiler inline functions, unroll loops and vectorise. Always **measure** with a profiler such as «perf» or «gprof».

### Cache-friendly code
The CPU loads memory in **cache lines** (often 64 bytes). Walking memory in order is much faster than jumping around:

~~~c
// Fast: row-major order matches how C stores 2D arrays
for (int r = 0; r < N; r++)
    for (int c = 0; c < N; c++)
        sum += grid[r][c];
~~~
Swap the loops and it can be several times slower on large arrays.

### Data-oriented design
Store what you process together. A chess engine often represents the board as **bitboards**: one 64-bit integer per piece type, where each bit is a square. Moves become fast bit operations.

~~~c
#include <stdint.h>
uint64_t white_pawns = 0x000000000000FF00ULL;   // rank 2
int count = __builtin_popcountll(white_pawns);   // 8 (GCC/Clang)
~~~

### Measure, do not guess
Profile first (**perf** on Linux, **Instruments** on macOS, gprof with «-pg»), then optimise the hot spot. For a quick timing, use «clock_gettime» with «CLOCK_MONOTONIC» (POSIX):

~~~c
#include <stdio.h>
#include <time.h>

int main(void) {
    struct timespec t0, t1;
    clock_gettime(CLOCK_MONOTONIC, &t0);
    volatile unsigned long sum = 0;            // volatile: stop the loop being removed
    for (unsigned long i = 0; i < 50000000UL; i++) sum += i;
    clock_gettime(CLOCK_MONOTONIC, &t1);
    double ms = (t1.tv_sec - t0.tv_sec) * 1e3 + (t1.tv_nsec - t0.tv_nsec) / 1e6;
    printf("%.1f ms\n", ms);
    return 0;
}
~~~

Benchmark optimised builds, repeat runs, and beware that the compiler may delete work whose result you never use.`,
        m: ['Optimising before profiling.', 'Iterating 2D arrays column by column.', 'Relying on undefined behaviour \'because it worked\' — optimisers will break it.'],
        s: 'Use -O2/-O3 and a profiler, access memory sequentially for the cache, and consider data-oriented layouts like bitboards.',
        q: [
          { k: 'mc', q: 'Why is row-by-row traversal of a C 2D array faster?', o: ['It matches memory layout, so caches are used well', 'Rows are shorter', 'The compiler requires it', 'It is not faster'], a: 0, e: 'C arrays are row-major.' },
          { k: 'mc', q: 'A bitboard represents squares as…', o: ['Bits of a 64-bit integer', 'A string', 'A linked list', 'A 3D array'], a: 0, e: '64 squares, 64 bits.' },
          { k: 'mc', q: 'Which tool profiles programs on Linux?', o: ['perf', 'gcc -Wall', 'make', 'ls'], a: 0, e: 'perf samples where time is spent.' },
          {
            k: 'out',
            code: R`uint64_t rank1 = 0xFFULL;
uint64_t e1 = 1ULL << 4;
printf("%d %d\n", (rank1 & e1) != 0, (int)((rank1 >> 4) & 0xF));`,
            o: ['1 15', '0 15', '1 4', '1 16'],
            a: 0,
            e: 'Bit 4 (e1) is inside the rank-1 mask, and shifting the 8 set bits right by 4 leaves 0xF = 15.'
          },
          {
            k: 'bug',
            code: R`uint64_t board = 0;
int sq = 40;
board |= 1 << sq;
printf("%d\n", board != 0);`,
            a: 3,
            e: '«1» is an int; shifting it by 40 bits is undefined behaviour. Use a 64-bit one: 1ULL.',
            fix: 'board |= 1ULL << sq;'
          },
          { k: 'fill', q: 'Optimisation level that is a common release default.', code: 'clang ___ engine.c -o engine', a: ['-O2'], e: '«-O2» enables most optimisations without large code growth.' }
        ],
        p: { task: 'Write the bitboard for the white back rank pieces (rank 1) as a hex constant.' }
      },
      {
        t: 'Undefined behaviour and the optimiser',
        b: R`
**Undefined behaviour (UB)** means the C standard places **no requirements** on what happens. The program might crash, print nonsense, or seem to work today and break with the next compiler. Optimisers *assume UB never happens* and transform code on that assumption — which is why UB bugs can be so strange.

### Common sources of UB
- Signed integer overflow («INT_MAX + 1»).
- Reading or writing outside an array.
- Using a pointer after «free», or dereferencing NULL.
- Reading an uninitialised local variable.
- Shifting by a negative amount or by at least the type's width.
- Modifying a variable twice without a sequence point («i = i++»).
- Data races between threads.

### Well-defined cousins
Some things look dangerous but are fully defined:
- **Unsigned** arithmetic wraps around modulo 2ⁿ.
- Converting an out-of-range value *to* an unsigned type wraps too.

~~~c
#include <stdio.h>
#include <limits.h>

int main(void) {
    unsigned u = UINT_MAX;
    u = u + 1;                       // defined: wraps to 0
    printf("%u\n", u);               // 0

    unsigned char c = 300;           // defined: 300 mod 256
    printf("%d\n", c);               // 44

    // int s = INT_MAX; s = s + 1;   // UB! Never do this.
    return 0;
}
~~~

### How the optimiser exploits UB
Because signed overflow "cannot happen", a compiler may simplify «x + 1 > x» to «1» for a signed x. A check written *after* the overflow can be deleted. Always check **before** the operation:

~~~c
#include <stdio.h>
#include <limits.h>
#include <stdbool.h>

bool safe_add(int a, int b, int *out) {
    if ((b > 0 && a > INT_MAX - b) || (b < 0 && a < INT_MIN - b))
        return false;                // would overflow: refuse
    *out = a + b;
    return true;
}

int main(void) {
    int r;
    printf("%d\n", safe_add(INT_MAX, 1, &r));   // 0
    printf("%d\n", safe_add(40, 2, &r) ? r : -1); // 42
    return 0;
}
~~~

GCC and Clang also offer «__builtin_add_overflow(a, b, &r)», and C23 standardises «ckd_add» in «<stdckdint.h>» (C23 only).

### Unspecified and implementation-defined
- **Implementation-defined**: the compiler must choose and document, e.g. the size of «int».
- **Unspecified**: one of several allowed results, not documented, e.g. the order in which «f() + g()» calls f and g.

### Your defence
Compile with «-Wall -Wextra», test with «-fsanitize=undefined,address», and read your compiler's warnings like a coach reads blunders.`,
        m: ['Believing UB is fine because "it printed the right answer on my machine".', 'Checking for signed overflow after doing the addition — the check may be optimised away.', 'Confusing implementation-defined behaviour (documented) with undefined behaviour (no rules at all).'],
        s: 'Undefined behaviour has no rules and optimisers assume it never happens. Know the usual sources (signed overflow, out-of-bounds, use-after-free, uninitialised reads, bad shifts, data races), use unsigned wrap or pre-checks, and catch the rest with UBSan.',
        q: [
          { k: 'mc', q: 'Which of these is undefined behaviour in C?', o: ['Signed int overflow', 'Unsigned int wrap-around', 'Dividing two doubles', 'Comparing two pointers to the same array'], a: 0, e: 'Unsigned arithmetic wraps by definition; signed overflow is UB.' },
          { k: 'out', code: R`unsigned char c = 250;
c += 10;
printf("%d\n", c);`, o: ['4', '260', '0', '255'], a: 0, e: 'unsigned char wraps modulo 256: 260 - 256 = 4.' },
          {
            k: 'bug',
            code: R`int add_bonus(int score, int bonus) {
    int total = score + bonus;
    if (total < score) return -1;   // overflow?
    return total;
}`,
            a: 2,
            e: 'The addition itself may overflow (UB) before the check, and the compiler may delete the check. Test before adding.',
            fix: '    if (bonus > 0 && score > INT_MAX - bonus) return -1; int total = score + bonus;'
          },
          { k: 'fill', q: 'Enable the undefined-behaviour sanitizer.', code: 'clang -fsanitize=___ app.c', a: ['undefined'], e: 'UBSan reports UB as the program runs.' },
          { k: 'mc', q: 'The size of «int» is an example of…', o: ['Implementation-defined behaviour', 'Undefined behaviour', 'A syntax error', 'Unspecified behaviour with no documentation'], a: 0, e: 'Each implementation chooses and documents it.' },
          {
            k: 'out',
            code: R`unsigned a = 3, b = 5;
printf("%u\n", a - b > 0 ? 1u : 0u);`,
            o: ['1', '0', '-2', '4294967294'],
            a: 0,
            e: 'a - b is unsigned, so it wraps to a huge positive number, which is greater than 0.'
          }
        ],
        p: { task: 'Write «bool safe_mul(int a, int b, int *out)» that refuses to overflow. Test it with INT_MAX, INT_MIN, -1 and 0, and run it under -fsanitize=undefined.' }
      },
      {
        t: 'Structs in memory: alignment, padding, unions and bit-fields',
        b: R`
### Alignment and padding
Most CPUs read data fastest at addresses that are multiples of its size. So compilers **align** each field and may insert unused **padding** bytes. The exact layout is implementation-defined, but on typical 64-bit systems:

~~~c
#include <stdio.h>
#include <stddef.h>

struct Loose { char piece; double eval; char colour; };   // often 24 bytes
struct Tight { double eval; char piece; char colour; };   // often 16 bytes

int main(void) {
    printf("%zu %zu\n", sizeof(struct Loose), sizeof(struct Tight));
    printf("%zu\n", offsetof(struct Loose, eval));        // often 8
    printf("%zu\n", _Alignof(double));                    // often 8
    return 0;
}
~~~

Ordering fields from largest to smallest usually removes padding. That matters when you store millions of positions in a transposition table.

### Unions
A **union** stores *one of* several members in the same memory. Its size is at least the size of the largest member. Pair it with a tag that says which member is active — a **tagged union**:

~~~c
#include <stdio.h>

typedef enum { MOVE_NORMAL, MOVE_PROMOTION, MOVE_CASTLE } MoveKind;

typedef struct {
    MoveKind kind;
    union {
        struct { int from, to; } normal;
        struct { int from, to; char piece; } promo;
        int kingside;                     // for castling
    } as;
} Move;

void print_move(const Move *m) {
    switch (m->kind) {
        case MOVE_NORMAL:    printf("%d-%d\n", m->as.normal.from, m->as.normal.to); break;
        case MOVE_PROMOTION: printf("%d-%d=%c\n", m->as.promo.from, m->as.promo.to, m->as.promo.piece); break;
        case MOVE_CASTLE:    printf("%s\n", m->as.kingside ? "O-O" : "O-O-O"); break;
    }
}

int main(void) {
    Move a = { .kind = MOVE_PROMOTION, .as.promo = { 52, 60, 'Q' } };
    Move b = { .kind = MOVE_CASTLE, .as.kingside = 1 };
    print_move(&a);                       // 52-60=Q
    print_move(&b);                       // O-O
    return 0;
}
~~~

Reading a member other than the one last written reinterprets the bytes ("type punning"). C allows it through a union, but the result depends on the representation — keep to the tag.

### Bit-fields
A bit-field packs small integers into a few bits:

~~~c
struct Flags {
    unsigned white_can_castle : 2;   // 0..3
    unsigned en_passant_file  : 4;   // 0..15
    unsigned side_to_move     : 1;   // 0 or 1
};
~~~

Their layout in memory is implementation-defined, so do not use them for file formats or network packets — use masks and shifts on fixed-width integers instead.`,
        m: ['Assuming «sizeof» a struct is the sum of its fields — padding is common.', 'Reading a union member other than the active one and expecting portable results.', 'Using bit-fields or raw struct dumps for data exchanged between machines.'],
        s: 'Compilers align fields and add padding (order large to small to save space; check with sizeof, offsetof and _Alignof). Unions share memory between members — use a tag. Bit-fields save space but have implementation-defined layout.',
        q: [
          { k: 'mc', q: 'Why might a struct be bigger than the sum of its fields?', o: ['The compiler adds padding for alignment', 'C stores a hidden type name', 'Structs always round up to 64 bytes', 'Because of the null terminator'], a: 0, e: 'Padding keeps each field aligned.' },
          {
            k: 'out',
            code: R`union U { int i; char c[8]; };
printf("%d\n", sizeof(union U) >= 8);`,
            o: ['1', '0', '8', '12'],
            a: 0,
            e: 'A union is at least as large as its largest member, here 8 chars.'
          },
          { k: 'fill', q: 'Get the byte offset of the field «eval» inside struct Pos.', code: 'size_t off = ___(struct Pos, eval);', a: ['offsetof'], e: 'offsetof is defined in stddef.h.' },
          {
            k: 'out',
            code: R`struct F { unsigned side : 1; unsigned file : 3; };
struct F f = {0, 0};
f.file = 7;
f.side = 1;
printf("%u %u\n", f.side, f.file);`,
            o: ['1 7', '0 7', '1 3', '1 0'],
            a: 0,
            e: 'A 1-bit field holds 0 or 1; a 3-bit field holds 0 to 7.'
          },
          {
            k: 'bug',
            code: R`typedef enum { INT_VAL, TEXT_VAL } Kind;
typedef struct { Kind kind; union { int n; const char *s; } as; } Value;
// ...
Value v = { .kind = INT_VAL, .as.n = 5 };
printf("%s\n", v.as.s);`,
            a: 5,
            e: 'The active member is n (the tag says INT_VAL). Reading s treats an int as a pointer and will likely crash.',
            fix: 'printf("%d\\n", v.as.n);'
          },
          { k: 'mc', q: 'Which field order usually wastes the least space?', o: ['Largest fields first, smallest last', 'Smallest first', 'Alphabetical', 'It never matters'], a: 0, e: 'Large-to-small ordering reduces padding holes.' }
        ],
        p: { task: 'Design a compact 32-bit move encoding: 6 bits from, 6 bits to, 4 bits promotion piece, 4 bits flags. Write «encode» and «decode» with shifts and masks, and print a round trip.' }
      },
      {
        t: 'Concurrency with threads',
        b: R`
C11 added «<threads.h>», but POSIX threads (**pthreads**) are the most common:

~~~c
#include <pthread.h>
#include <stdio.h>

static long total = 0;
static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;

void *worker(void *arg) {
    long n = (long)arg;
    for (long i = 0; i < n; i++) {
        pthread_mutex_lock(&lock);
        total++;
        pthread_mutex_unlock(&lock);
    }
    return NULL;
}

int main(void) {
    pthread_t a, b;
    pthread_create(&a, NULL, worker, (void *)100000);
    pthread_create(&b, NULL, worker, (void *)100000);
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    printf("%ld\n", total);   // 200000
}
~~~
Compile with «-pthread».

### Data races
Without the mutex, two threads can read the same «total» and both write +1, losing updates. A data race is **undefined behaviour** in C. Use mutexes or C11 atomics («<stdatomic.h>», «atomic_fetch_add»). «-fsanitize=thread» detects races.

### Atomics
For a simple shared counter, an atomic is lighter than a mutex:

~~~c
#include <pthread.h>
#include <stdatomic.h>
#include <stdio.h>

static atomic_long nodes = 0;              // positions searched by all threads

void *search(void *arg) {
    (void)arg;
    for (int i = 0; i < 100000; i++)
        atomic_fetch_add(&nodes, 1);       // indivisible read-modify-write
    return NULL;
}

int main(void) {
    pthread_t t[4];
    for (int i = 0; i < 4; i++) pthread_create(&t[i], NULL, search, NULL);
    for (int i = 0; i < 4; i++) pthread_join(t[i], NULL);
    printf("%ld\n", atomic_load(&nodes));  // 400000
    return 0;
}
~~~

Real chess engines search in parallel this way (the "Lazy SMP" approach shares one transposition table between threads).`,
        m: ['Sharing variables between threads without synchronisation.', 'Forgetting pthread_join (the program may exit early).', 'Locking in different orders in different threads (deadlock).'],
        s: 'pthreads create threads; mutexes and atomics protect shared data; ThreadSanitizer finds races; avoid deadlocks with consistent lock order.',
        q: [
          { k: 'mc', q: 'What does pthread_join do?', o: ['Waits for a thread to finish', 'Starts a thread', 'Locks a mutex', 'Joins two strings'], a: 0, e: 'join blocks until the thread ends.' },
          { k: 'mc', q: 'Which flag detects data races?', o: ['-fsanitize=thread', '-O3', '-g', '-lm'], a: 0, e: 'ThreadSanitizer.' },
          { k: 'mc', q: 'Two threads each lock A then B, or B then A. Risk?', o: ['Deadlock', 'Memory leak', 'Overflow', 'None'], a: 0, e: 'Inconsistent lock ordering can deadlock.' },
          {
            k: 'out',
            code: R`#include <stdatomic.h>
#include <stdio.h>

int main(void) {
    atomic_int n = 5;
    int old = atomic_fetch_add(&n, 3);
    printf("%d %d\n", old, atomic_load(&n));
    return 0;
}`,
            o: ['5 8', '8 8', '5 5', '8 5'],
            a: 0,
            e: 'atomic_fetch_add returns the value before the addition.'
          },
          {
            k: 'bug',
            code: R`void *worker(void *arg) {
    (void)arg;
    pthread_mutex_lock(&lock);
    total++;
    return NULL;
}`,
            a: 5,
            e: 'The mutex is never unlocked, so the next thread blocks forever. Unlock before returning.',
            fix: '    pthread_mutex_unlock(&lock); return NULL;'
          },
          { k: 'fill', q: 'Link the threads library when compiling.', code: 'clang engine.c ___ -o engine', a: ['-pthread', '-lpthread'], e: '«-pthread» sets up both compiling and linking for threads.' }
        ],
        p: { task: 'Rewrite the counter example using «atomic_long» and «atomic_fetch_add» instead of a mutex.' }
      },
      {
        t: 'Modern C: designated initialisers, compound literals, _Generic and variadics',
        b: R`
C has quietly gained many useful features since C89. Here are the ones professionals use every day.

### Designated initialisers (C99)
Name the fields or indexes you set; everything else becomes zero:

~~~c
#include <stdio.h>

typedef struct { int depth; int threads; double time_limit; } Options;

int main(void) {
    Options o = { .threads = 4, .depth = 12 };          // time_limit = 0.0
    int value[128] = { ['P'] = 1, ['N'] = 3, ['B'] = 3, ['R'] = 5, ['Q'] = 9 };
    printf("%d %d %.1f\n", o.depth, o.threads, o.time_limit);  // 12 4 0.0
    printf("%d %d\n", value['R'], value['K']);                 // 5 0
    return 0;
}
~~~

### Compound literals (C99)
Create an unnamed struct or array value on the spot: «(Options){ .depth = 6 }». Handy for passing small structs to functions.

### _Generic (C11)
Pick an expression based on the **type** of an argument, at compile time. It lets you build type-aware macros:

~~~c
#include <stdio.h>

#define type_name(x) _Generic((x), \
    int: "int", double: "double", char *: "string", default: "other")

typedef struct { int file, rank; } Sq;

static int sq_index(Sq s) { return (s.rank - 1) * 8 + (s.file - 1); }

int main(void) {
    printf("%s %s %s\n", type_name(42), type_name(2.5), type_name("e4")); // int double string
    printf("%d\n", sq_index((Sq){ .file = 5, .rank = 4 }));              // 28 (e4)
    return 0;
}
~~~

### Variadic functions
Functions like printf take a variable number of arguments using «<stdarg.h>». You need some way to know how many arguments there are — here, a count:

~~~c
#include <stdio.h>
#include <stdarg.h>

int sum_values(int count, ...) {
    va_list ap;
    va_start(ap, count);
    int total = 0;
    for (int i = 0; i < count; i++) total += va_arg(ap, int);
    va_end(ap);
    return total;
}

int main(void) {
    printf("%d\n", sum_values(4, 1, 3, 3, 5));   // 12
    return 0;
}
~~~

### Also worth knowing
- «static_assert(sizeof(int) == 4, "need 32-bit int");» (C11, via «<assert.h>») checks at compile time.
- «inline» functions (C99), «restrict» pointers (C99), «_Noreturn» (C11).
- **C23 only:** «bool», «true», «false» and «nullptr» are keywords, «auto» type inference, «constexpr» objects, «typeof», «[[nodiscard]]» attributes and binary literals like «0b1010». Check your compiler supports «-std=c23» before relying on them.`,
        m: ['Passing the wrong type to «va_arg» (e.g. asking for an int when a double was passed) — undefined behaviour.', 'Forgetting that a variadic function cannot discover how many arguments it got.', 'Using C23 features while still compiling with «-std=c17».'],
        s: 'Designated initialisers name the fields you set, compound literals make values inline, _Generic selects by type, stdarg.h powers variadic functions and static_assert checks at compile time. C23 adds more, clearly marked as C23.',
        q: [
          { k: 'out', code: R`int a[5] = { [3] = 7, [1] = 2 };
printf("%d %d %d\n", a[0], a[1], a[3]);`, o: ['0 2 7', '7 2 0', '2 7 0', '0 0 7'], a: 0, e: 'Designated elements are set; the rest are zero.' },
          {
            k: 'out',
            code: R`#include <stdio.h>
#define kind(x) _Generic((x), int: 1, double: 2, default: 3)

int main(void) {
    printf("%d %d %d\n", kind(1), kind(1.0), kind('a'));
    return 0;
}`,
            o: ['1 2 1', '1 2 3', '1 1 1', '3 2 1'],
            a: 0,
            e: "In C, a character constant like 'a' has type int, so it selects the int branch."
          },
          { k: 'fill', q: 'Fetch the next int argument in a variadic function.', code: 'int v = ___(ap, int);', a: ['va_arg'], e: 'va_arg reads the next argument with the given type.' },
          {
            k: 'bug',
            code: R`#include <stdarg.h>
double avg(int count, ...) {
    va_list ap;
    va_start(ap, count);
    double s = 0;
    for (int i = 0; i < count; i++) s += va_arg(ap, double);
    return count ? s / count : 0;
}`,
            a: 7,
            e: 'Every va_start must be matched by va_end before the function returns.',
            fix: '    va_end(ap); return count ? s / count : 0;'
          },
          { k: 'mc', q: 'Which of these is a C23-only feature?', o: ['«nullptr» as a keyword', 'Designated initialisers', '«_Generic»', '«//» comments'], a: 0, e: 'nullptr arrived in C23; the others are C99 or C11.' },
          {
            k: 'out',
            code: R`typedef struct { int x, y; } P;
P p = (P){ .y = 3 };
printf("%d %d\n", p.x, p.y);`,
            o: ['0 3', '3 0', '3 3', 'garbage 3'],
            a: 0,
            e: 'Fields not named in the compound literal are zero-initialised.'
          }
        ],
        p: { task: 'Write a «log_msg(int level, const char *fmt, ...)» function that prefixes "[INFO]" or "[WARN]" and forwards the rest to «vfprintf(stderr, fmt, ap)».' }
      },
      {
        t: 'Design patterns and architecture in C',
        b: R`
### Function pointers: strategy in C
~~~c
typedef int (*Evaluator)(const char *fen);

int material_eval(const char *fen) { (void)fen; return 0; }
int mobility_eval(const char *fen) { (void)fen; return 1; }

int search(const char *fen, Evaluator eval) {
    return eval(fen);
}
// search(fen, material_eval);
~~~

### Interfaces via structs of function pointers
~~~c
typedef struct {
    int  (*open)(void *self, const char *path);
    void (*close)(void *self);
} Storage;
~~~
This is how the Linux kernel implements "drivers" — a form of polymorphism.

### Ownership rules
Document who allocates and who frees. A common convention: «thing_create()» returns memory the caller must release with «thing_destroy()».

### Callbacks with a context pointer
Library functions that call back into your code usually pass a «void *ctx» so the callback can reach your data without globals:

~~~c
#include <stdio.h>

typedef void (*MoveVisitor)(const char *move, void *ctx);

void for_each_move(const char **moves, int n, MoveVisitor visit, void *ctx) {
    for (int i = 0; i < n; i++) visit(moves[i], ctx);
}

static void count_captures(const char *move, void *ctx) {
    int *count = ctx;
    for (const char *p = move; *p; p++) if (*p == 'x') { (*count)++; break; }
}

int main(void) {
    const char *game[] = {"e4", "d5", "exd5", "Qxd5", "Nc3"};
    int captures = 0;
    for_each_move(game, 5, count_captures, &captures);
    printf("%d\n", captures);   // 2
    return 0;
}
~~~

### Architecture
Keep modules small with clear headers, hide internals with «static» and opaque types, separate pure logic from I/O, and keep platform-specific code behind thin interfaces.`,
        m: ['Unclear ownership — nobody knows who should free memory.', 'Global variables shared everywhere.', 'Huge files with hundreds of functions.'],
        s: 'Function pointers enable strategies and interfaces; clear ownership conventions prevent leaks; opaque types and static functions enforce modularity.',
        q: [
          { k: 'mc', q: 'What does «typedef int (*Evaluator)(const char *)» declare?', o: ['A function pointer type', 'An array type', 'A struct', 'A macro'], a: 0, e: 'Evaluator points to functions taking const char* and returning int.' },
          { k: 'mc', q: 'What does «static» on a top-level function do?', o: ['Makes it private to its file', 'Makes it faster', 'Keeps its value', 'Exports it'], a: 0, e: 'Internal linkage.' },
          { k: 'mc', q: 'A struct of function pointers is C\'s way to get…', o: ['Polymorphism/interfaces', 'Garbage collection', 'Exceptions', 'Generics only'], a: 0, e: 'Different implementations behind the same struct.' },
          {
            k: 'out',
            code: R`#include <stdio.h>

int add(int a, int b) { return a + b; }
int mul(int a, int b) { return a * b; }

int main(void) {
    int (*ops[2])(int, int) = { add, mul };
    printf("%d %d\n", ops[0](3, 4), ops[1](3, 4));
    return 0;
}`,
            o: ['7 12', '12 7', '7 7', '34 12'],
            a: 0,
            e: 'An array of function pointers: index 0 adds, index 1 multiplies.'
          },
          { k: 'fill', q: 'Declare a pointer «f» to a function taking an int and returning void.', code: 'void (___f)(int);', a: ['*'], e: 'The star in brackets makes f a pointer to a function.' },
          {
            k: 'bug',
            code: R`typedef void (*Visitor)(int sq, void *ctx);
static void count(int sq, void *ctx) {
    (void)sq;
    int *n = ctx;
    n++;
}`,
            a: 5,
            e: 'This moves the local pointer instead of incrementing the counter it points to.',
            fix: '    (*n)++;'
          }
        ],
        p: { task: 'Design create/destroy functions for an opaque «Game» type and explain who owns the memory.' }
      },
      {
        t: 'Debugging like a pro: watchpoints, core dumps and sanitizers',
        b: R`
Print statements only get you so far. Experts combine a debugger, sanitizers and memory tools to find bugs quickly.

### Beyond breakpoints in gdb and lldb
~~~bash
clang -g -O0 engine.c -o engine
gdb ./engine
(gdb) break search if depth == 0      # conditional breakpoint
(gdb) run
(gdb) watch best_score                # stop whenever best_score changes
(gdb) info locals                     # show all local variables
(gdb) frame 2                         # look at a caller's variables
(gdb) finish                          # run until this function returns
~~~
lldb (the default on macOS) has equivalents: «breakpoint set -n search -c 'depth == 0'», «watchpoint set variable best_score», «frame variable», «up».

### Post-mortem with core dumps
On Linux, allow core files with «ulimit -c unlimited». After a crash, «gdb ./engine core» opens the program *as it was when it died*, and «backtrace» shows how it got there.

### AddressSanitizer reports
~~~c
#include <stdlib.h>

int main(void) {
    int *moves = malloc(4 * sizeof *moves);
    if (!moves) return 1;
    moves[4] = 1;          // one past the end
    free(moves);
    return 0;
}
~~~
Built with «-g -fsanitize=address», the program stops with **heap-buffer-overflow**, the exact line of the bad write, and where the block was allocated. Read the first stack trace in the report: it points to your bug.

### The sanitizer family
- «-fsanitize=address» — out-of-bounds, use-after-free, double free, leaks (LeakSanitizer is included on Linux).
- «-fsanitize=undefined» — signed overflow, bad shifts, misaligned access and more.
- «-fsanitize=thread» — data races (cannot be combined with address).
- «-fsanitize=memory» — uninitialised reads (Clang on Linux only).

### Valgrind
«valgrind --leak-check=full ./engine» runs the program on a simulated CPU, finding leaks and invalid accesses without recompiling. It is slower than ASan but needs no special build. (Support on recent macOS is limited; it shines on Linux.)

### Narrow it down
- Reproduce the bug reliably, then make the input smaller.
- Use «git bisect» to find the commit that introduced it.
- Check invariants with «assert» so bugs fail loudly and early.

~~~c
#include <assert.h>
#include <stdio.h>

typedef struct { int pieces[2]; } Position;

static void check(const Position *p) {
    assert(p->pieces[0] >= 1 && p->pieces[0] <= 16);   // a king is always there
    assert(p->pieces[1] >= 1 && p->pieces[1] <= 16);
}

int main(void) {
    Position p = { {16, 16} };
    check(&p);
    printf("position ok\n");
    return 0;
}
~~~`,
        m: ['Debugging an optimised build without «-g», where variables show as "optimized out".', 'Ignoring the first sanitizer report and reading only the last lines.', 'Trying to combine ThreadSanitizer and AddressSanitizer in one build — build them separately.'],
        s: 'Use conditional breakpoints, watchpoints and core dumps in gdb or lldb; build test runs with ASan, UBSan and TSan; use Valgrind on Linux; and shrink, bisect and assert to corner bugs.',
        q: [
          { k: 'mc', q: 'Which gdb command stops when a variable\'s value changes?', o: ['watch', 'break', 'print', 'finish'], a: 0, e: 'A watchpoint triggers on writes to the variable.' },
          { k: 'mc', q: 'What does ASan report for writing one element past a malloc\'d array?', o: ['heap-buffer-overflow', 'stack-overflow', 'data race', 'nothing'], a: 0, e: 'The write lands outside the heap block.' },
          { k: 'fill', q: 'Run a program under Valgrind with a full leak report.', code: 'valgrind ___ ./engine', a: ['--leak-check=full'], e: '«--leak-check=full» lists each leaked block and where it was allocated.' },
          {
            k: 'bug',
            code: R`clang -g -fsanitize=address,thread engine.c -o engine
./engine`,
            a: 1,
            e: 'AddressSanitizer and ThreadSanitizer cannot be combined. Build two separate test binaries.',
            fix: 'clang -g -fsanitize=address,undefined engine.c -o engine'
          },
          {
            k: 'out',
            code: R`#include <stdio.h>

int main(void) {
    int depth = 0, nodes = 0;
    for (int d = 1; d <= 4; d++) {
        depth = d;
        nodes += d * d;
    }
    printf("%d %d\n", depth, nodes);
    return 0;
}`,
            o: ['4 30', '5 30', '4 16', '4 10'],
            a: 0,
            e: 'A watchpoint on nodes would stop four times: 1, 5, 14, 30.'
          },
          { k: 'mc', q: 'What does a core dump let you do?', o: ['Inspect the program\'s state at the moment it crashed', 'Speed up the program', 'Remove memory leaks automatically', 'Compile without errors'], a: 0, e: 'Open it with the debugger and run backtrace.' }
        ],
        p: { task: 'Take a program with an off-by-one heap write and a leak. Find both, first with -fsanitize=address, then with Valgrind (or lldb on macOS), and note which tool gave the clearer report.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'A data race in C is…', o: ['Undefined behaviour', 'A compile error', 'Always harmless', 'A warning only'], a: 0, e: 'Races are UB.' },
      { k: 'mc', q: 'Which optimisation level is a common release default?', o: ['-O2', '-O0', '-g', '-Wall'], a: 0, e: '-O2 balances speed and size.' },
      { k: 'mc', q: 'Which memory region holds memory returned by malloc?', o: ['The heap', 'The stack', 'The text segment', 'BSS'], a: 0, e: 'Dynamic allocations come from the heap.' },
      {
        k: 'out',
        code: R`unsigned x = 0;
x--;
printf("%d\n", x == UINT32_MAX || x > 60000u);`,
        o: ['1', '0', '-1', 'Undefined'],
        a: 0,
        e: 'Unsigned arithmetic wraps: 0 - 1 becomes the largest unsigned value.'
      },
      {
        k: 'bug',
        code: R`int *scores_new(int n) {
    int scores[64];
    for (int i = 0; i < n && i < 64; i++) scores[i] = 0;
    return scores;
}`,
        a: 2,
        e: 'Returning a local array gives a dangling pointer. Allocate it on the heap.',
        fix: '    int *scores = calloc(64, sizeof *scores); if (!scores) return NULL;'
      },
      { k: 'fill', q: 'Check at compile time that a Move fits in 4 bytes (C11).', code: '___(sizeof(Move) <= 4, "Move too big");', a: ['static_assert', '_Static_assert'], e: 'static_assert fails the build if the condition is false.' },
      {
        k: 'out',
        code: R`#include <stdio.h>
#include <stdarg.h>

int maxof(int n, ...) {
    va_list ap; va_start(ap, n);
    int m = va_arg(ap, int);
    for (int i = 1; i < n; i++) { int v = va_arg(ap, int); if (v > m) m = v; }
    va_end(ap);
    return m;
}

int main(void) {
    printf("%d\n", maxof(4, 3, 9, 5, 1));
    return 0;
}`,
        o: ['9', '4', '3', '1'],
        a: 0,
        e: 'The first argument is the count; the largest of 3, 9, 5, 1 is 9.'
      },
      { k: 'mc', q: 'What is a tagged union?', o: ['A union paired with a field that records which member is active', 'A union with a name', 'A union of tags', 'A union that cannot be copied'], a: 0, e: 'The tag tells code which member it may safely read.' },
      {
        k: 'bug',
        code: R`#include <limits.h>
int next_id(int id) {
    if (id + 1 < id) return 0;      // detect overflow
    return id + 1;
}`,
        a: 3,
        e: 'If id is INT_MAX, id + 1 already overflows (UB), and the compiler may remove this check. Compare with INT_MAX first.',
        fix: '    if (id == INT_MAX) return 0;'
      },
      { k: 'mc', q: 'Which sanitizer finds data races?', o: ['ThreadSanitizer (-fsanitize=thread)', 'AddressSanitizer', 'UBSan', 'clang-format'], a: 0, e: 'TSan instruments memory accesses between threads.' },
      {
        k: 'out',
        code: R`#include <stdio.h>

static int score(int x) { return x * 2; }
static int bonus(int x) { return x + 10; }

int main(void) {
    int (*pick)(int) = 1 > 2 ? score : bonus;
    printf("%d\n", pick(5));
    return 0;
}`,
        o: ['15', '10', '5', '20'],
        a: 0,
        e: 'The condition is false, so pick points to bonus: 5 + 10.'
      },
      { k: 'fill', q: 'Atomically add 1 to the shared counter «nodes».', code: '___(&nodes, 1);', a: ['atomic_fetch_add'], e: 'atomic_fetch_add performs an indivisible addition.' },
      { k: 'mc', q: 'Why does walking memory in order help performance?', o: ['Each cache line fetched is fully used', 'It avoids the stack', 'It skips the optimiser', 'It uses fewer registers'], a: 0, e: 'Sequential access makes good use of cache lines and prefetching.' },
      {
        k: 'out',
        code: R`struct S { int a; int b; int c; };
struct S s = { .c = 3, .a = 1 };
printf("%d%d%d\n", s.a, s.b, s.c);`,
        o: ['103', '130', '310', '123'],
        a: 0,
        e: 'Designated fields can be in any order; b is not named, so it is 0.'
      }
    ]
  });
})();
