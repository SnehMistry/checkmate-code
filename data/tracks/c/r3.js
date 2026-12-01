/* C — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('c', 3, {
    title: 'Open files',
    lessons: [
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
C is procedural, but you can hide data behind functions using **opaque pointers** («typedef struct Board Board;» in the header, fields only in the .c file) — encapsulation without classes.`,
        m: ['Defining (not just declaring) functions or variables in headers, causing duplicate symbols.', 'Missing include guards.', 'Forgetting «-lm» when using math.h functions on Linux.'],
        s: 'Headers declare, sources define; include guards prevent double inclusion; Make/CMake build multi-file projects; opaque pointers give encapsulation.',
        q: [
          { k: 'mc', q: 'What is an include guard for?', o: ['Preventing a header from being included twice', 'Security', 'Speeding up linking', 'Hiding functions'], a: 0, e: '#ifndef ... #endif around the header.' },
          { k: 'mc', q: 'Which tool generates build files for many platforms?', o: ['CMake', 'gdb', 'valgrind', 'printf'], a: 0, e: 'CMake is a cross-platform build generator.' },
          { k: 'mc', q: 'elo_expected(1500, 1500) returns…', o: ['0.5', '1.0', '0', '400'], a: 0, e: 'Equal ratings → 1 / (1 + 1).' }
        ],
        p: { task: 'Split a "board" module into board.h and board.c with an opaque struct and create/destroy functions.' }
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

### Sanitizers and static analysis
«-fsanitize=address,undefined» catches overflows and undefined behaviour at run time. «clang-tidy» and «cppcheck» find bugs without running the code.`,
        m: ['Putting side effects inside assert (they vanish with NDEBUG).', 'Debugging optimised builds without -g.', 'Ignoring sanitizer reports.'],
        s: 'Test with assert or a framework, debug with gdb and -g, and catch memory/UB bugs with sanitizers and static analysers.',
        q: [
          { k: 'mc', q: 'Which flag adds debug information?', o: ['-g', '-O3', '-Wall', '-lm'], a: 0, e: '-g includes symbols for the debugger.' },
          { k: 'mc', q: 'Which gdb command shows the call stack?', o: ['backtrace', 'print', 'next', 'list'], a: 0, e: 'bt / backtrace.' },
          { k: 'mc', q: 'What happens to assert() when compiled with -DNDEBUG?', o: ['It is removed', 'It becomes fatal', 'It prints warnings', 'It runs twice'], a: 0, e: 'NDEBUG disables assertions.' }
        ],
        p: { task: 'Write three assert-based tests for an is_valid_square(const char *s) function.' }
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
          { k: 'mc', q: 'Average complexity of qsort?', o: ['O(n log n)', 'O(n)', 'O(n²)', 'O(log n)'], a: 0, e: 'Typical implementations are O(n log n) on average.' }
        ],
        p: { task: 'Sort an array of struct Player by rating (descending) with qsort.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Header files should mainly contain…', o: ['Declarations', 'Function bodies', 'main()', 'Global variable definitions'], a: 0, e: 'Definitions go in .c files.' },
      { k: 'mc', q: 'What does valgrind help find?', o: ['Memory leaks and invalid accesses', 'Syntax errors', 'Slow SQL', 'CSS bugs'], a: 0, e: 'It instruments memory usage.' }
    ]
  });
})();
