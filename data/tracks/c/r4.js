/* C — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('c', 4, {
    title: 'Command the centre',
    lessons: [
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
~~~`,
        m: ['Optimising before profiling.', 'Iterating 2D arrays column by column.', 'Relying on undefined behaviour \'because it worked\' — optimisers will break it.'],
        s: 'Use -O2/-O3 and a profiler, access memory sequentially for the cache, and consider data-oriented layouts like bitboards.',
        q: [
          { k: 'mc', q: 'Why is row-by-row traversal of a C 2D array faster?', o: ['It matches memory layout, so caches are used well', 'Rows are shorter', 'The compiler requires it', 'It is not faster'], a: 0, e: 'C arrays are row-major.' },
          { k: 'mc', q: 'A bitboard represents squares as…', o: ['Bits of a 64-bit integer', 'A string', 'A linked list', 'A 3D array'], a: 0, e: '64 squares, 64 bits.' },
          { k: 'mc', q: 'Which tool profiles programs on Linux?', o: ['perf', 'gcc -Wall', 'make', 'ls'], a: 0, e: 'perf samples where time is spent.' }
        ],
        p: { task: 'Write the bitboard for the white back rank pieces (rank 1) as a hex constant.' }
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
Without the mutex, two threads can read the same «total» and both write +1, losing updates. A data race is **undefined behaviour** in C. Use mutexes or C11 atomics («<stdatomic.h>», «atomic_fetch_add»). «-fsanitize=thread» detects races.`,
        m: ['Sharing variables between threads without synchronisation.', 'Forgetting pthread_join (the program may exit early).', 'Locking in different orders in different threads (deadlock).'],
        s: 'pthreads create threads; mutexes and atomics protect shared data; ThreadSanitizer finds races; avoid deadlocks with consistent lock order.',
        q: [
          { k: 'mc', q: 'What does pthread_join do?', o: ['Waits for a thread to finish', 'Starts a thread', 'Locks a mutex', 'Joins two strings'], a: 0, e: 'join blocks until the thread ends.' },
          { k: 'mc', q: 'Which flag detects data races?', o: ['-fsanitize=thread', '-O3', '-g', '-lm'], a: 0, e: 'ThreadSanitizer.' },
          { k: 'mc', q: 'Two threads each lock A then B, or B then A. Risk?', o: ['Deadlock', 'Memory leak', 'Overflow', 'None'], a: 0, e: 'Inconsistent lock ordering can deadlock.' }
        ],
        p: { task: 'Rewrite the counter example using «atomic_long» and «atomic_fetch_add» instead of a mutex.' }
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

### Architecture
Keep modules small with clear headers, hide internals with «static» and opaque types, separate pure logic from I/O, and keep platform-specific code behind thin interfaces.`,
        m: ['Unclear ownership — nobody knows who should free memory.', 'Global variables shared everywhere.', 'Huge files with hundreds of functions.'],
        s: 'Function pointers enable strategies and interfaces; clear ownership conventions prevent leaks; opaque types and static functions enforce modularity.',
        q: [
          { k: 'mc', q: 'What does «typedef int (*Evaluator)(const char *)» declare?', o: ['A function pointer type', 'An array type', 'A struct', 'A macro'], a: 0, e: 'Evaluator points to functions taking const char* and returning int.' },
          { k: 'mc', q: 'What does «static» on a top-level function do?', o: ['Makes it private to its file', 'Makes it faster', 'Keeps its value', 'Exports it'], a: 0, e: 'Internal linkage.' },
          { k: 'mc', q: 'A struct of function pointers is C\'s way to get…', o: ['Polymorphism/interfaces', 'Garbage collection', 'Exceptions', 'Generics only'], a: 0, e: 'Different implementations behind the same struct.' }
        ],
        p: { task: 'Design create/destroy functions for an opaque «Game» type and explain who owns the memory.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'A data race in C is…', o: ['Undefined behaviour', 'A compile error', 'Always harmless', 'A warning only'], a: 0, e: 'Races are UB.' },
      { k: 'mc', q: 'Which optimisation level is a common release default?', o: ['-O2', '-O0', '-g', '-Wall'], a: 0, e: '-O2 balances speed and size.' }
    ]
  });
})();
