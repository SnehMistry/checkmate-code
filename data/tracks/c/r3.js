/* C — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('c', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'The preprocessor and macros',
        b: R`
Before the compiler proper sees your code, the **preprocessor** rewrites it. Every line starting with «#» is an instruction to the preprocessor. It works on text, knows nothing about types, and is both handy and dangerous.

### #include and #define
«#include» pastes another file in. «#define» creates a **macro**: a name the preprocessor replaces with text.

~~~c
#include <stdio.h>

#define BOARD_SIZE 8
#define SQUARES (BOARD_SIZE * BOARD_SIZE)
#define SQUARE(x) ((x) * (x))          // a function-like macro
#define MAX(a, b) ((a) > (b) ? (a) : (b))

int main(void) {
    printf("%d\n", SQUARES);           // 64
    printf("%d\n", SQUARE(2 + 1));     // 9 — thanks to the brackets
    printf("%d\n", MAX(3, 7));         // 7
    return 0;
}
~~~

### Why all the brackets?
Macros are pure text substitution. Without brackets, «#define BAD(x) x * x» turns «BAD(2 + 1)» into «2 + 1 * 2 + 1», which is 5, not 9. Also, arguments may be evaluated twice: «MAX(i++, j)» can increment i twice. Prefer «static inline» functions or «const»/«enum» constants when you can.

### Conditional compilation
«#if», «#ifdef», «#ifndef», «#else» and «#endif» include or remove code before compiling. Use them for debug output, platform differences and include guards.

~~~c
#include <stdio.h>

#ifndef NDEBUG
#define LOG(msg) fprintf(stderr, "[%s:%d] %s\n", __FILE__, __LINE__, msg)
#else
#define LOG(msg) ((void)0)
#endif

int main(void) {
    LOG("starting search");        // removed when compiled with -DNDEBUG
#ifdef _WIN32
    printf("Windows\n");
#else
    printf("not Windows\n");
#endif
    return 0;
}
~~~

### Handy predefined macros
«__FILE__», «__LINE__», «__func__» (strictly a predefined identifier), «__DATE__» and «__STDC_VERSION__». Pass your own on the command line with «-D»: «clang -DDEPTH=6 engine.c».

### # and ##
Inside a macro, «#x» turns an argument into a string and «a##b» glues two tokens into one. Use sparingly.

To see what the preprocessor produced, run «clang -E file.c».`,
        m: ['Leaving out brackets around macro parameters and the whole macro body.', 'Passing expressions with side effects (like «i++») to a macro that uses its argument twice.', 'Ending a «#define» with a semicolon, which then gets pasted into every use.'],
        s: 'The preprocessor handles «#» lines as text: #include pastes files, #define makes constants and function-like macros (bracket everything), and #if/#ifdef choose code at build time. Prefer inline functions and enums when possible; inspect output with -E.',
        q: [
          {
            k: 'out',
            code: R`#include <stdio.h>
#define DOUBLE(x) x + x

int main(void) {
    printf("%d\n", 3 * DOUBLE(2));
    return 0;
}`,
            o: ['8', '12', '6', '10'],
            a: 0,
            e: 'The text becomes 3 * 2 + 2 = 8. Wrap the body in brackets: ((x) + (x)).'
          },
          { k: 'mc', q: 'Which compiler flag shows the code after preprocessing?', o: ['-E', '-g', '-O2', '-c'], a: 0, e: '«-E» stops after the preprocessor and prints the result.' },
          { k: 'fill', q: 'Define the macro DEPTH as 4 from the command line.', code: 'clang ___DEPTH=4 engine.c', a: ['-D'], e: '«-D» defines a macro for the build.' },
          {
            k: 'bug',
            code: R`#include <stdio.h>
#define RANKS 8;

int main(void) {
    int board[RANKS];
    printf("%zu\n", sizeof board);
    return 0;
}`,
            a: 2,
            e: 'The semicolon is pasted into «int board[8;]», which does not compile.',
            fix: '#define RANKS 8'
          },
          {
            k: 'out',
            code: R`#include <stdio.h>
#define STR(x) #x

int main(void) {
    printf("%s\n", STR(e4 e5));
    return 0;
}`,
            o: ['e4 e5', 'x', 'STR(e4 e5)', '"e4 e5"'],
            a: 0,
            e: 'The # operator turns the macro argument into a string literal.'
          },
          { k: 'mc', q: 'What is the main danger of «#define MAX(a,b) ((a)>(b)?(a):(b))»?', o: ['An argument with side effects may be evaluated twice', 'It is slower than a function call', 'It only works with ints', 'It cannot be used in printf'], a: 0, e: 'MAX(i++, j) may increment i twice.' }
        ],
        p: { task: 'Write a «CLAMP(x, lo, hi)» macro and an equivalent «static inline int clamp(int x, int lo, int hi)» function. Show a call where the macro misbehaves and the function does not.' }
      },
      {
        t: 'Modular C: headers and the build',
        b: R`
Split code into a **header** (declarations) and a **source** file (definitions):

~~~c
/* elo.h */
#ifndef ELO_H
#define ELO_H
double elo_expected(int a, int b);
#endif

/* elo.c */
#include <math.h>
#include "elo.h"
double elo_expected(int a, int b) {
    return 1.0 / (1.0 + pow(10.0, (b - a) / 400.0));
}

/* main.c */
#include <stdio.h>
#include "elo.h"
int main(void) { printf("%.2f\n", elo_expected(1500, 1500)); }
~~~

The «#ifndef / #define / #endif» **include guard** prevents double inclusion.

### Building
~~~bash
gcc -c elo.c && gcc -c main.c
gcc elo.o main.o -o app -lm      # -lm links the maths library
~~~
Projects use **Make** or **CMake** to automate this.

### Paradigm: procedural, with OOP-like patterns
C is procedural, but you can hide data behind functions using **opaque pointers** («typedef struct Board Board;» in the header, fields only in the .c file) — encapsulation without classes.

### extern and static across files
A global defined in one file is shared with others by **declaring** it «extern» in a header. Mark helpers «static» to keep them private to their file:

~~~c
/* config.h */
extern int search_depth;            // declaration: "it exists somewhere"

/* config.c */
int search_depth = 4;               // the one definition

static int clamp_depth(int d) {     // private to config.c
    return d < 1 ? 1 : d > 20 ? 20 : d;
}

void set_depth(int d) { search_depth = clamp_depth(d); }
~~~

«<angle brackets>» search the system include paths; «"quotes"» search next to your file first. Add your own folders with «-I include».`,
        m: ['Defining (not just declaring) functions or variables in headers, causing duplicate symbols.', 'Missing include guards.', 'Forgetting «-lm» when using math.h functions on Linux.'],
        s: 'Headers declare, sources define; include guards prevent double inclusion; Make/CMake build multi-file projects; opaque pointers give encapsulation.',
        q: [
          { k: 'mc', q: 'What is an include guard for?', o: ['Preventing a header from being included twice', 'Security', 'Speeding up linking', 'Hiding functions'], a: 0, e: '#ifndef ... #endif around the header.' },
          { k: 'mc', q: 'Which tool generates build files for many platforms?', o: ['CMake', 'gdb', 'valgrind', 'printf'], a: 0, e: 'CMake is a cross-platform build generator.' },
          { k: 'mc', q: 'elo_expected(1500, 1500) returns…', o: ['0.5', '1.0', '0', '400'], a: 0, e: 'Equal ratings → 1 / (1 + 1).' },
          { k: 'fill', q: 'Declare (not define) a global that lives in another file.', code: '___ int search_depth;', a: ['extern'], e: '«extern» says the definition is elsewhere.' },
          {
            k: 'bug',
            code: R`/* board.h */
#ifndef BOARD_H
#define BOARD_H
int board_size = 8;
#endif`,
            a: 4,
            e: 'Defining a variable in a header gives every .c file that includes it its own definition, so the linker sees duplicates. Declare it here and define it in one .c file.',
            fix: 'extern int board_size;'
          },
          { k: 'mc', q: 'Which compiler flag only compiles to an object file, without linking?', o: ['-c', '-o', '-E', '-l'], a: 0, e: '«-c» produces a .o file.' }
        ],
        p: { task: 'Split a "board" module into board.h and board.c with an opaque struct and create/destroy functions.' }
      },
      {
        t: 'Build tools and dependencies: Make, CMake and friends',
        b: R`
C has no single official package manager like Python's pip. Instead you combine a **build tool** with your operating system's packages or a C/C++ package manager.

### Make
A «Makefile» lists **targets**, what they depend on, and the commands to build them. Make rebuilds only what changed. (Command lines must start with a **tab**.)

~~~make
CC = clang
CFLAGS = -std=c17 -Wall -Wextra -O2

app: main.o elo.o
	$(CC) main.o elo.o -o app -lm

%.o: %.c elo.h
	$(CC) $(CFLAGS) -c $< -o $@

clean:
	rm -f *.o app
~~~

### CMake
**CMake** is the most widely used build generator for C and C++. It writes Makefiles or Ninja files for you and works on Linux, macOS and Windows:

~~~cmake
cmake_minimum_required(VERSION 3.16)
project(chess C)
set(CMAKE_C_STANDARD 17)
add_library(elo src/elo.c)
target_include_directories(elo PUBLIC include)
add_executable(app src/main.c)
target_link_libraries(app PRIVATE elo m)
~~~

~~~bash
cmake -B build            # configure
cmake --build build       # compile
~~~

Meson (with Ninja) is a popular modern alternative.

### A typical project layout
~~~text
chess/
  CMakeLists.txt
  include/elo.h       public headers
  src/elo.c           implementation
  src/main.c
  tests/test_elo.c
~~~

### Getting libraries
- **System packages** — «apt install zlib1g-dev», «brew install zlib».
- **pkg-config** — tells you the flags to compile and link a library: «pkg-config --cflags --libs zlib».
- **vcpkg** and **Conan** — cross-platform package managers for C and C++.
- **Vendoring** — some small libraries are a single .c/.h pair you copy into your project.

~~~c
#include <stdio.h>
#include <zlib.h>                         // after installing zlib's dev package

int main(void) {
    printf("zlib %s\n", zlibVersion());   // build: clang app.c -lz
    return 0;
}
~~~

### Passing settings at build time
Build systems often pass values with «-D». Your code can provide a default:

~~~c
#include <stdio.h>

#ifndef VERSION
#define VERSION "dev"
#endif

int main(void) {
    printf("chess-tool %s\n", VERSION);   // clang -DVERSION='"1.2.0"' ...
    return 0;
}
~~~`,
        m: ['Indenting a Makefile command with spaces instead of a tab ("missing separator").', 'Listing a library before the files that use it on old linkers — put «-lz» after your sources.', 'Committing the generated «build/» folder to version control.'],
        s: 'Make rebuilds targets whose dependencies changed; CMake (or Meson) generates builds for every platform. Get libraries from system packages, pkg-config, vcpkg or Conan, and keep a clean include/src/tests layout.',
        q: [
          { k: 'mc', q: 'Which command configures a CMake project into a «build» folder?', o: ['«cmake -B build»', '«make cmake»', '«cmake --install»', '«gcc -cmake»'], a: 0, e: '«-B» chooses the build directory.' },
          { k: 'mc', q: 'Make says "missing separator". The usual cause?', o: ['A command line starts with spaces instead of a tab', 'A missing semicolon in C', 'No main function', 'The wrong compiler'], a: 0, e: 'Make requires recipe lines to start with a tab.' },
          { k: 'fill', q: 'Ask pkg-config for the link flags of zlib.', code: 'pkg-config ___ zlib', a: ['--libs', '--cflags --libs', '--libs --cflags'], e: '«--libs» prints the linker flags, such as «-lz».' },
          {
            k: 'out',
            code: R`#include <stdio.h>
#ifndef DEPTH
#define DEPTH 3
#endif

int main(void) {
    printf("%d\n", DEPTH * 2);
    return 0;
}`,
            o: ['6', '3', '0', 'Error: DEPTH undefined'],
            a: 0,
            e: 'Without «-DDEPTH=...» the default 3 is used.'
          },
          {
            k: 'bug',
            code: R`cmake_minimum_required(VERSION 3.16)
project(chess C)
add_executable(app src/main.c)
target_link_libraries(elo PRIVATE app)`,
            a: 4,
            e: 'The arguments are the wrong way round: the target that links comes first, then the libraries it needs.',
            fix: 'target_link_libraries(app PRIVATE elo)'
          },
          { k: 'mc', q: 'Which of these is a package manager for C and C++ libraries?', o: ['vcpkg', 'gdb', 'clang-format', 'valgrind'], a: 0, e: 'vcpkg (and Conan) install and build C/C++ libraries.' }
        ],
        p: { task: 'Write a Makefile for main.c and elo.c with «all», «clean» and «test» targets, then write the equivalent CMakeLists.txt.' }
      },
      {
        t: 'Abstract data types with opaque pointers',
        b: R`
C's main paradigm is **procedural**: data plus functions that act on it. The professional way to organise it is the **abstract data type (ADT)** — a type whose users only see functions, never the fields. It is encapsulation without classes, and it is how libraries like stdio («FILE *») work.

### The public header
~~~c
/* clock.h — a chess clock */
#ifndef CLOCK_H
#define CLOCK_H

typedef struct ChessClock ChessClock;     // incomplete type: fields hidden

ChessClock *clock_create(int seconds_each);
void        clock_destroy(ChessClock *c);
void        clock_spend(ChessClock *c, int seconds);   // current player
void        clock_switch(ChessClock *c);
int         clock_left(const ChessClock *c, int white);

#endif
~~~

### The private implementation
~~~c
/* clock.c */
#include <stdlib.h>
#include "clock.h"

struct ChessClock {          // only this file knows the layout
    int left[2];             // [0] black, [1] white
    int white_to_move;
};

ChessClock *clock_create(int seconds_each) {
    ChessClock *c = malloc(sizeof *c);
    if (!c) return NULL;
    c->left[0] = c->left[1] = seconds_each;
    c->white_to_move = 1;
    return c;
}

void clock_destroy(ChessClock *c) { free(c); }   // free(NULL) is fine

void clock_spend(ChessClock *c, int s) { c->left[c->white_to_move] -= s; }
void clock_switch(ChessClock *c)       { c->white_to_move = !c->white_to_move; }
int  clock_left(const ChessClock *c, int white) { return c->left[white ? 1 : 0]; }
~~~

### Why bother?
- Users **cannot** break the invariants by poking fields.
- You can change the struct later without recompiling users (a stable ABI).
- Naming every function with a prefix («clock_») acts like a namespace.

### Conventions worth copying
- «create»/«destroy» pairs make ownership obvious.
- Take «const T *» for functions that only read.
- Return error codes or NULL; never print from library code.
- Destroy functions should accept NULL, like «free».`,
        m: ['Putting the struct definition in the header "just for convenience", which exposes every field.', 'Forgetting to provide (or call) the destroy function, leaking memory.', 'Dereferencing an opaque pointer in user code — it will not compile, by design.'],
        s: 'An ADT hides its struct behind an incomplete type in the header and offers prefixed functions with create/destroy pairs. This gives encapsulation, stable ABIs and clear ownership in plain procedural C.',
        q: [
          { k: 'mc', q: 'What does «typedef struct Board Board;» in a header give users?', o: ['A type they can point to but whose fields they cannot see', 'A complete struct they can copy', 'A class with methods', 'A macro'], a: 0, e: 'It is an incomplete (opaque) type.' },
          {
            k: 'bug',
            code: R`#include "clock.h"

int main(void) {
    ChessClock *c = clock_create(300);
    c->left[1] -= 10;
    clock_destroy(c);
    return 0;
}`,
            a: 5,
            e: 'The struct is opaque outside clock.c, so its fields cannot be accessed. Use the public function.',
            fix: '    clock_spend(c, 10);'
          },
          {
            k: 'out',
            code: R`#include <stdio.h>
#include <stdlib.h>

typedef struct Counter Counter;
struct Counter { int n; };

Counter *counter_new(void) { return calloc(1, sizeof(Counter)); }
void counter_add(Counter *c) { c->n++; }
int counter_get(const Counter *c) { return c->n; }

int main(void) {
    Counter *c = counter_new();
    if (!c) return 1;
    counter_add(c); counter_add(c);
    printf("%d\n", counter_get(c));
    free(c);
    return 0;
}`,
            o: ['2', '0', '1', 'Garbage'],
            a: 0,
            e: 'calloc starts n at 0, and it is incremented twice.'
          },
          { k: 'fill', q: 'A read-only accessor takes a pointer to…', code: 'int clock_left(___ ChessClock *c, int white);', a: ['const'], e: 'const shows the function will not modify the clock.' },
          { k: 'mc', q: 'Which standard library type is a classic example of an opaque type?', o: ['FILE', 'int', 'size_t', 'double'], a: 0, e: 'You only use FILE * through functions like fopen and fclose.' },
          { k: 'mc', q: 'Why prefix every function name, e.g. «clock_start»?', o: ['C has no namespaces, so prefixes avoid name clashes', 'The compiler requires it', 'It makes code faster', 'It hides the functions'], a: 0, e: 'All non-static functions share one global namespace.' }
        ],
        p: { task: 'Turn the dynamic integer array from the Bishop rank into an opaque «IntVec» ADT with create, destroy, push, get and len.' }
      },
      {
        t: 'Testing and debugging C',
        b: R`
### assert
~~~c
#include <assert.h>
int piece_value(char p);

void test_piece_value(void) {
    assert(piece_value('R') == 5);
    assert(piece_value('Z') == 0);
}
~~~
«assert» aborts with a message when the condition is false. (It is disabled when compiled with «-DNDEBUG».)

### Test frameworks
**Unity**, **Check**, **cmocka** and **Criterion** add test runners and nicer reports.

### A tiny test runner of your own
For small projects, a macro that counts failures and keeps going is often enough:

~~~c
#include <stdio.h>

static int failures = 0;
#define CHECK(cond) do { if (!(cond)) { \
    printf("FAIL %s:%d: %s\n", __FILE__, __LINE__, #cond); failures++; } } while (0)

int piece_value(char p) {
    switch (p) { case 'P': return 1; case 'N': case 'B': return 3;
                 case 'R': return 5; case 'Q': return 9; default: return 0; }
}

int main(void) {
    CHECK(piece_value('Q') == 9);
    CHECK(piece_value('N') == 3);
    CHECK(piece_value('K') == 0);
    printf("%d failure(s)\n", failures);   // 0 failure(s)
    return failures != 0;                  // non-zero exit fails CI
}
~~~

### Debugging with gdb
~~~bash
gcc -g -O0 app.c -o app     # include debug info
gdb ./app
(gdb) break main
(gdb) run
(gdb) next
(gdb) print rating
(gdb) backtrace             # where did it crash?
~~~
On macOS the usual debugger is **lldb**, with very similar commands.

### Sanitizers and static analysis
«-fsanitize=address,undefined» catches overflows and undefined behaviour at run time. «clang-tidy» and «cppcheck» find bugs without running the code.`,
        m: ['Putting side effects inside assert (they vanish with NDEBUG).', 'Debugging optimised builds without -g.', 'Ignoring sanitizer reports.'],
        s: 'Test with assert or a framework, debug with gdb and -g, and catch memory/UB bugs with sanitizers and static analysers.',
        q: [
          { k: 'mc', q: 'Which flag adds debug information?', o: ['-g', '-O3', '-Wall', '-lm'], a: 0, e: '-g includes symbols for the debugger.' },
          { k: 'mc', q: 'Which gdb command shows the call stack?', o: ['backtrace', 'print', 'next', 'list'], a: 0, e: 'bt / backtrace.' },
          { k: 'mc', q: 'What happens to assert() when compiled with -DNDEBUG?', o: ['It is removed', 'It becomes fatal', 'It prints warnings', 'It runs twice'], a: 0, e: 'NDEBUG disables assertions.' },
          {
            k: 'bug',
            code: R`int pop(int *stack, int *top);
void test_pop(void) {
    int s[4] = {1, 2, 3}, top = 3;
    assert(pop(s, &top) == 3);
    assert(top == 2);
}`,
            a: 4,
            e: 'The pop call is inside assert. With -DNDEBUG it disappears, so top stays 3 and the program behaves differently. Call it first, then assert on the result.',
            fix: '    int v = pop(s, &top); assert(v == 3);'
          },
          {
            k: 'out',
            code: R`#include <stdio.h>
static int fails = 0;
#define CHECK(c) do { if (!(c)) fails++; } while (0)

int main(void) {
    CHECK(1 + 1 == 2);
    CHECK(2 * 3 == 5);
    CHECK(10 / 3 == 3);
    printf("%d\n", fails);
    return 0;
}`,
            o: ['1', '0', '2', '3'],
            a: 0,
            e: 'Only 2 * 3 == 5 is false; 10 / 3 is 3 in integer division.'
          },
          { k: 'fill', q: 'Set a breakpoint on the function «search» in gdb.', code: '(gdb) ___ search', a: ['break', 'b'], e: '«break» (or «b») stops when the function is entered.' }
        ],
        p: { task: 'Write three assert-based tests for an is_valid_square(const char *s) function.' }
      },
      {
        t: 'Recursion and backtracking',
        b: R`
A **recursive** function calls itself on a smaller version of the problem. Every recursion needs a **base case** that stops it.

~~~c
#include <stdio.h>

unsigned long long factorial(unsigned n) {
    if (n <= 1) return 1;                 // base case
    return n * factorial(n - 1);          // smaller problem
}

int fib(int n) {                          // slow: O(2^n) calls
    return n < 2 ? n : fib(n - 1) + fib(n - 2);
}

int main(void) {
    printf("%llu\n", factorial(10));      // 3628800
    printf("%d\n", fib(10));              // 55
    return 0;
}
~~~

Each call gets its own **stack frame**. Very deep recursion (hundreds of thousands of calls) can overflow the stack and crash, so turn deep recursions into loops.

### Backtracking: the eight queens
Backtracking tries a choice, recurses, and **undoes** the choice if it leads nowhere — like analysing a line, then taking the move back. Here we count the ways to place N queens so none attack each other.

~~~c
#include <stdio.h>
#include <stdlib.h>

#define N 8
static int col_of[N];                     // col_of[r] = column of the queen in row r

static int safe(int row, int col) {
    for (int r = 0; r < row; r++) {
        int c = col_of[r];
        if (c == col || abs(c - col) == row - r) return 0;   // same column or diagonal
    }
    return 1;
}

static int solve(int row) {
    if (row == N) return 1;               // all queens placed: one solution
    int count = 0;
    for (int col = 0; col < N; col++) {
        if (safe(row, col)) {
            col_of[row] = col;            // try
            count += solve(row + 1);      // explore
        }                                 // "undo" = overwrite on the next try
    }
    return count;
}

int main(void) {
    printf("%d\n", solve(0));             // 92
    return 0;
}
~~~

### Recursion vs iteration
Anything recursive can be written with a loop and an explicit stack. Recursion shines for trees, divide-and-conquer (merge sort, quicksort) and searches like chess engines' minimax.`,
        m: ['Forgetting the base case, causing infinite recursion and a stack overflow.', 'A recursive call that does not get closer to the base case.', 'Using naive recursive Fibonacci for large n — it repeats the same work exponentially.'],
        s: 'Recursion solves a problem through smaller copies of itself and needs a base case. Backtracking tries, recurses and undoes, as in N-queens. Watch stack depth and repeated work.',
        q: [
          {
            k: 'out',
            code: R`#include <stdio.h>

int sum_to(int n) { return n == 0 ? 0 : n + sum_to(n - 1); }

int main(void) {
    printf("%d\n", sum_to(5));
    return 0;
}`,
            o: ['15', '5', '10', '120'],
            a: 0,
            e: '5 + 4 + 3 + 2 + 1 + 0 = 15.'
          },
          { k: 'mc', q: 'What does every recursive function need?', o: ['A base case that stops the recursion', 'A global variable', 'A loop', 'Two parameters'], a: 0, e: 'Without a base case it never stops.' },
          {
            k: 'bug',
            code: R`int power(int b, int e) {
    if (e == 0) return 1;
    return b * power(b, e);
}`,
            a: 3,
            e: 'The exponent never decreases, so the base case is never reached.',
            fix: '    return b * power(b, e - 1);'
          },
          {
            k: 'out',
            code: R`#include <stdio.h>

void count(int n) {
    if (n == 0) return;
    count(n - 1);
    printf("%d", n);
}

int main(void) {
    count(3);
    printf("\n");
    return 0;
}`,
            o: ['123', '321', '3', '0123'],
            a: 0,
            e: 'The print happens after the recursive call returns, so the smallest number prints first.'
          },
          { k: 'fill', q: 'Complete the base case of factorial.', code: 'if (n <= 1) return ___;', a: ['1'], e: '0! and 1! are both 1.' },
          { k: 'mc', q: 'In backtracking, what happens when a choice leads to a dead end?', o: ['Undo it and try the next choice', 'Stop the program', 'Restart from the beginning', 'Keep it anyway'], a: 0, e: 'That is the "back" in backtracking.' }
        ],
        p: { task: 'Change the N-queens program so it prints the first solution as an 8×8 board of «Q» and «.», then count the solutions for N = 4 to 10.' }
      },
      {
        t: 'Algorithms: sorting and searching',
        b: R`
### qsort and bsearch
~~~c
#include <stdlib.h>

int cmp_int(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);      // avoids overflow of x - y
}

// inside a function:
int ratings[] = {2100, 1500, 2400, 1800};
size_t n = sizeof ratings / sizeof ratings[0];
qsort(ratings, n, sizeof ratings[0], cmp_int);

int key = 1800;
int *found = bsearch(&key, ratings, n, sizeof ratings[0], cmp_int);
if (found) printf("found at index %td\n", found - ratings);
~~~

### Write your own binary search
~~~c
int binary_search(const int *a, int n, int target) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;   // avoids overflow
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}
~~~

Big-O reminders: binary search O(log n), qsort O(n log n) on average, nested loops O(n²).`,
        m: ['Comparator «return x - y» can overflow for large values.', 'Calling bsearch on unsorted data.', 'Computing «(lo + hi) / 2» with huge indexes (overflow).'],
        s: 'Use qsort and bsearch with careful comparators, write overflow-safe binary searches, and reason with Big-O.',
        q: [
          { k: 'mc', q: 'Why use «lo + (hi - lo) / 2»?', o: ['To avoid integer overflow', 'It is faster', 'It rounds up', 'Style only'], a: 0, e: 'lo + hi may exceed INT_MAX.' },
          { k: 'mc', q: 'What must a qsort comparator return when a < b?', o: ['A negative number', 'Zero', 'A positive number', 'true'], a: 0, e: 'Negative, zero or positive.' },
          { k: 'mc', q: 'Average complexity of qsort?', o: ['O(n log n)', 'O(n)', 'O(n²)', 'O(log n)'], a: 0, e: 'Typical implementations are O(n log n) on average.' },
          {
            k: 'out',
            code: R`#include <stdio.h>
#include <stdlib.h>

int desc(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x < y) - (x > y);
}

int main(void) {
    int v[] = {3, 9, 1, 5};
    qsort(v, 4, sizeof v[0], desc);
    for (int i = 0; i < 4; i++) printf("%d ", v[i]);
    printf("\n");
    return 0;
}`,
            o: ['9 5 3 1', '1 3 5 9', '3 9 1 5', '9 3 5 1'],
            a: 0,
            e: 'The comparator is reversed, so the largest values come first.'
          },
          {
            k: 'bug',
            code: R`int binary_search(const int *a, int n, int t) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == t) return mid;
        if (a[mid] < t) lo = mid; else hi = mid - 1;
    }
    return -1;
}`,
            a: 6,
            e: 'Setting lo = mid can loop forever when lo == mid. The search must move past mid.',
            fix: '        if (a[mid] < t) lo = mid + 1; else hi = mid - 1;'
          },
          { k: 'fill', q: 'Sort the array «v» of n ints with the comparator cmp_int.', code: '___(v, n, sizeof v[0], cmp_int);', a: ['qsort'], e: 'qsort is the standard library sort.' }
        ],
        p: { task: 'Sort an array of struct Player by rating (descending) with qsort.' }
      },
      {
        t: 'Hash tables and complexity in practice',
        b: R`
A **hash table** finds items by key in O(1) time on average. C does not provide one, so knowing how to build one is a core skill — chess engines use them as **transposition tables** to remember positions they have already analysed.

### The idea
1. A **hash function** turns a key into a number.
2. «number % capacity» picks a **bucket**.
3. Different keys can land in the same bucket (a **collision**). Here we chain them in a linked list.

~~~c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define BUCKETS 64

typedef struct Entry {
    char key[16];
    int value;
    struct Entry *next;
} Entry;

static Entry *table[BUCKETS];

static unsigned long hash(const char *s) {        // djb2 by Dan Bernstein
    unsigned long h = 5381;
    for (; *s; s++) h = h * 33 + (unsigned char)*s;
    return h;
}

void put(const char *key, int value) {
    unsigned long b = hash(key) % BUCKETS;
    for (Entry *e = table[b]; e; e = e->next)
        if (strcmp(e->key, key) == 0) { e->value = value; return; }   // update
    Entry *e = malloc(sizeof *e);
    if (!e) return;
    snprintf(e->key, sizeof e->key, "%s", key);
    e->value = value;
    e->next = table[b];                            // insert at the front
    table[b] = e;
}

int get(const char *key, int *out) {
    for (Entry *e = table[hash(key) % BUCKETS]; e; e = e->next)
        if (strcmp(e->key, key) == 0) { *out = e->value; return 1; }
    return 0;
}

int main(void) {
    put("Carlsen", 2830);
    put("Ding", 2780);
    put("Carlsen", 2835);                          // update
    int r;
    if (get("Carlsen", &r)) printf("%d\n", r);     // 2835
    printf("%d\n", get("Tal", &r));                // 0
    for (int b = 0; b < BUCKETS; b++)              // tidy up
        while (table[b]) { Entry *n = table[b]->next; free(table[b]); table[b] = n; }
    return 0;
}
~~~

### Load factor and resizing
The **load factor** is items ÷ buckets. When it grows past about 0.75, a real table doubles its buckets and re-inserts everything, keeping lookups fast.

### Complexity at a glance
- Array index: O(1). Linear search: O(n). Binary search on sorted data: O(log n).
- Hash table lookup: O(1) on average, O(n) in the worst case (everything collides).
- Good sorts: O(n log n). Two nested loops over the data: O(n²).

~~~c
#include <stdio.h>

int main(void) {
    // Counting with a direct table: O(n), no hashing needed when keys are small
    const char *moves = "NBRNQKNB";
    int count[128] = {0};
    for (const char *p = moves; *p; p++) count[(unsigned char)*p]++;
    printf("N=%d B=%d\n", count['N'], count['B']);   // N=3 B=2
    return 0;
}
~~~

When the keys are small integers or characters, a plain array indexed by the key beats any hash table.`,
        m: ['Using a weak hash such as "first letter only", which puts most keys in the same bucket.', 'Never resizing, so long chains turn O(1) lookups into O(n).', 'Storing pointers to keys that are later freed or overwritten — copy the key.'],
        s: 'Hash tables map keys to buckets with a hash function and handle collisions by chaining or probing; keep the load factor low by resizing. Know the common complexities, and use a direct array when keys are small.',
        q: [
          { k: 'mc', q: 'What is a hash collision?', o: ['Two different keys mapping to the same bucket', 'Two equal keys', 'A crash in malloc', 'A full array'], a: 0, e: 'Collisions are normal; the table must handle them.' },
          {
            k: 'out',
            code: R`unsigned h = 0;
const char *s = "ab";
for (; *s; s++) h = h * 31 + (unsigned char)*s;
printf("%u %u\n", h, h % 10);`,
            o: ['3105 5', '195 5', '3105 0', '97 7'],
            a: 0,
            e: "'a' is 97 and 'b' is 98: 97 * 31 + 98 = 3105, and 3105 % 10 = 5."
          },
          { k: 'mc', q: 'Average time to look up a key in a well-sized hash table?', o: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], a: 0, e: 'Short chains mean constant time on average.' },
          { k: 'fill', q: 'Pick a bucket from a hash value.', code: 'size_t b = hash(key) ___ BUCKETS;', a: ['%'], e: 'The remainder keeps the index in range.' },
          {
            k: 'bug',
            code: R`int get(const char *key, int *out) {
    for (Entry *e = table[hash(key) % BUCKETS]; e; e = e->next)
        if (e->key == key) { *out = e->value; return 1; }
    return 0;
}`,
            a: 3,
            e: '«==» compares addresses, not text. Two equal strings in different places would not match.',
            fix: '        if (strcmp(e->key, key) == 0) { *out = e->value; return 1; }'
          },
          {
            k: 'out',
            code: R`int seen[10] = {0};
int v[] = {3, 7, 3, 1, 7, 3};
int dup = 0;
for (int i = 0; i < 6; i++) if (seen[v[i]]++) dup++;
printf("%d\n", dup);`,
            o: ['3', '2', '6', '0'],
            a: 0,
            e: 'The second and third 3 and the second 7 were already seen: 3 duplicates.'
          }
        ],
        p: { task: 'Add a «resize» step to the hash table: when items exceed 0.75 × buckets, allocate twice as many buckets and re-insert every entry.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Header files should mainly contain…', o: ['Declarations', 'Function bodies', 'main()', 'Global variable definitions'], a: 0, e: 'Definitions go in .c files.' },
      { k: 'mc', q: 'What does valgrind help find?', o: ['Memory leaks and invalid accesses', 'Syntax errors', 'Slow SQL', 'CSS bugs'], a: 0, e: 'It instruments memory usage.' },
      {
        k: 'out',
        code: R`#include <stdio.h>
#define SQ(x) ((x) * (x))

int main(void) {
    printf("%d\n", SQ(1 + 2) + 1);
    return 0;
}`,
        o: ['10', '6', '9', '16'],
        a: 0,
        e: 'With proper brackets SQ(1 + 2) is 9, plus 1 gives 10.'
      },
      { k: 'fill', q: 'Begin an include guard.', code: '#___ ENGINE_H\n#define ENGINE_H', a: ['ifndef'], e: '«#ifndef» checks the guard macro is not yet defined.' },
      { k: 'mc', q: 'Which tool generates Makefiles or Ninja files from a project description?', o: ['CMake', 'gdb', 'clang-format', 'pkg-config'], a: 0, e: 'CMake is a build-system generator.' },
      {
        k: 'bug',
        code: R`/* stack.h */
#ifndef STACK_H
#define STACK_H
typedef struct Stack Stack;
Stack *stack_create(void);
void stack_destroy(Stack *s)
#endif`,
        a: 6,
        e: 'The prototype is missing its semicolon, so every file that includes the header fails to compile.',
        fix: 'void stack_destroy(Stack *s);'
      },
      { k: 'mc', q: 'Why does an opaque type help a library keep a stable ABI?', o: ['Users never depend on the struct layout, so fields can change', 'It makes the struct smaller', 'It disables inlining', 'It removes the need for headers'], a: 0, e: 'Only the library code knows the size and fields.' },
      {
        k: 'out',
        code: R`#include <stdio.h>

int depth(int n) { return n <= 1 ? 0 : 1 + depth(n / 2); }

int main(void) {
    printf("%d\n", depth(64));
    return 0;
}`,
        o: ['6', '64', '5', '32'],
        a: 0,
        e: 'Halving 64 reaches 1 after 6 steps — that is log2(64).'
      },
      { k: 'mc', q: 'Which algorithm needs the data to be sorted first?', o: ['Binary search', 'Linear search', 'Counting with an array', 'Summing'], a: 0, e: 'Binary search relies on order to discard half each step.' },
      {
        k: 'bug',
        code: R`int cmp(const void *a, const void *b) {
    const int *x = a, *y = b;
    return *x < *y;
}`,
        a: 3,
        e: 'A qsort comparator must return negative, zero or positive. This returns only 0 or 1, so the sort is wrong.',
        fix: '    return (*x > *y) - (*x < *y);'
      },
      {
        k: 'out',
        code: R`#include <stdio.h>

int count_paths(int r, int c) {
    if (r == 0 || c == 0) return 1;
    return count_paths(r - 1, c) + count_paths(r, c - 1);
}

int main(void) {
    printf("%d\n", count_paths(2, 2));
    return 0;
}`,
        o: ['6', '4', '2', '8'],
        a: 0,
        e: 'A rook moving only up or right from one corner of a 3×3 grid to the other has C(4,2) = 6 paths.'
      },
      { k: 'fill', q: 'Run the program in the debugger.', code: '(gdb) ___', a: ['run', 'r'], e: '«run» starts the program inside gdb.' },
      { k: 'mc', q: 'What should a hash table do when its load factor gets high?', o: ['Grow the bucket array and re-insert the entries', 'Delete old entries at random', 'Switch to a linked list', 'Nothing'], a: 0, e: 'Resizing keeps chains short.' },
      { k: 'mc', q: 'How many solutions does the classic eight queens puzzle have?', o: ['92', '8', '64', '12'], a: 0, e: 'There are 92 solutions (12 up to rotation and reflection).' }
    ]
  });
})();
