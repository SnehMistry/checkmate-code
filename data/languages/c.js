/* C — full track (quiz-based; a C compiler is not free/light enough to bundle in the browser). */
(function () {
  var R = String.raw;
  CC.registerTrack({
    id: 'c', name: 'C', lang: 'c',
    ranks: [
      /* ============ ♙ PAWN ============ */
      { title: 'First moves', lessons: [
        { t: 'Your first C program',
          b: R`
C is small, fast and close to the hardware. Operating systems, databases and microcontrollers are written in it.

~~~c
#include <stdio.h>          // gives us printf

int main(void) {            // the program starts here
    printf("Hello, World!\n");
    printf("%d\n", 2 + 3);  // 5
    return 0;               // 0 means "success"
}
~~~

### Compile, then run
C is **compiled**: a compiler turns your text into a machine-code program.
~~~bash
gcc hello.c -o hello -Wall -Wextra
./hello
~~~
«-Wall -Wextra» turn on helpful warnings. Treat warnings like threats on the board — deal with them!

### printf
«\n» is a newline. Format specifiers insert values: «%d» int, «%f» double, «%c» char, «%s» string.`,
          m: ["Forgetting «\\n», so output runs together.", "Missing semicolons.", "Ignoring compiler warnings."],
          s: "C programs start at «main», use «#include» for libraries, are compiled with gcc or clang, and print with printf and format specifiers.",
          q: [
            { k: 'out', code: R`printf("%d-%d\n", 3, 4 * 2);`, o: ['3-8', '3-4*2', '%d-%d', '3 8'], a: 0, e: 'Each %d is replaced by the next argument.' },
            { k: 'mc', q: 'What does «return 0;» from main usually mean?', o: ['The program succeeded', 'An error happened', 'Print zero', 'Restart'], a: 0, e: 'Exit status 0 means success.' },
            { k: 'fill', q: 'Include the standard input/output header.', code: R`#include <___>`, a: ['stdio.h'], e: 'stdio.h declares printf and friends.' }
          ],
          p: { task: 'Install gcc or clang (or use an online compiler such as Compiler Explorer), compile the hello program with -Wall, and print your name.' } },

        { t: 'Variables and types',
          b: R`
~~~c
int rating = 1450;          // whole number (usually 32-bit)
long long games = 3000000000LL;
double winRate = 0.62;      // decimal
char file = 'e';            // one character (a small integer!)
_Bool done = 0;             // or #include <stdbool.h> and use bool, true, false
const int BOARD = 8;        // read-only

printf("%d %lld %.2f %c\n", rating, games, winRate, file);
printf("%zu bytes in an int\n", sizeof(int));
~~~

### Sizes are not fixed
The C standard only guarantees minimum sizes. Use «<stdint.h>» for exact sizes: «int32_t», «uint8_t», «int64_t».

### Integers and division
«7 / 2» is «3». Mix in a double to get «3.5»: «7 / 2.0».

### Uninitialised variables
A local variable that you do not set contains **garbage** — whatever was in memory. Always initialise.`,
          m: ["Using a variable before giving it a value (undefined behaviour).", "Wrong printf specifier, like «%d» for a double.", "Assuming int is always 32 bits."],
          s: "C has int, long, double, char and more; sizes vary by platform (use stdint.h); integer division truncates; always initialise variables.",
          q: [
            { k: 'out', code: R`int a = 7, b = 2;
printf("%d %.1f\n", a / b, a / 2.0);`, o: ['3 3.5', '3.5 3.5', '3 3.0', '4 3.5'], a: 0, e: 'int division truncates; 2.0 forces floating-point.' },
            { k: 'mc', q: 'What is the value of an uninitialised local int?', o: ['Indeterminate (garbage)', 'Always 0', 'Always -1', 'NULL'], a: 0, e: 'Locals are not automatically zeroed.' },
            { k: 'bug', code: R`double avg = 2.5;
printf("%d\n", avg);`, a: 2, e: '%d expects an int. Use %f (or %.1f) for a double.', fix: 'printf("%.1f\\n", avg);' }
          ],
          p: { task: 'Print the size in bytes of char, int, long and double on your machine using sizeof and %zu.' } },

        { t: 'Operators and characters',
          b: R`
~~~c
int x = 17;
printf("%d %d\n", x / 5, x % 5);   // 3 2
x += 3;                            // 20
x++;                               // 21

char c = 'a';
printf("%c %d\n", c + 1, c);       // b 97  (chars are numbers: ASCII)
printf("%c\n", 'a' + 4);           // e

// Bitwise operators work on the bits of integers
unsigned int flags = 0;
flags |= 1u << 3;                  // set bit 3
printf("%u\n", flags);             // 8
printf("%d\n", (flags & 8) != 0);  // 1 (true)
~~~

### Strings are char arrays
C has no string type. A string is an array of chars ending with the special **null character** «'\0'»:

~~~c
char name[] = "Ada";               // 4 bytes: 'A' 'd' 'a' '\0'
printf("%s has %zu letters\n", name, strlen(name)); // needs <string.h>
~~~`,
          m: ["Forgetting room for the «'\\0'» terminator.", "Comparing strings with «==» (compares addresses). Use «strcmp».", "Confusing «&» (bitwise and) with «&&» (logical and)."],
          s: "Arithmetic and bitwise operators work on integers; chars are small numbers; strings are null-terminated char arrays.",
          q: [
            { k: 'out', code: R`printf("%c\n", 'a' + 2);`, o: ['c', 'a2', '99', 'b'], a: 0, e: 'a is 97; 99 is c.' },
            { k: 'mc', q: 'How many bytes does «char s[] = "rook";» use?', o: ['5', '4', '8', '1'], a: 0, e: 'Four letters plus the null terminator.' },
            { k: 'mc', q: 'How do you compare two C strings for equal text?', o: ['«strcmp(a, b) == 0»', '«a == b»', '«a.equals(b)»', '«a === b»'], a: 0, e: 'strcmp returns 0 when equal.' }
          ],
          p: { task: 'Print the 8 files a–h by looping a char from \'a\' to \'h\'.' } }
      ], exam: [
        { k: 'out', code: R`int x = 10;
x /= 3;
printf("%d %d\n", x, 10 % 3);`, o: ['3 1', '3.33 1', '3 3', '4 1'], a: 0, e: 'Integer division: 10 / 3 = 3. The remainder 10 % 3 = 1.' },
        { k: 'mc', q: 'Which header gives exact-width integers like int32_t?', o: ['stdint.h', 'stdio.h', 'math.h', 'stdlib.h'], a: 0, e: 'stdint.h.' }
      ]},

      /* ============ ♘ KNIGHT ============ */
      { title: 'Control the board', lessons: [
        { t: 'Conditions',
          b: R`
~~~c
int rating = 1350;
if (rating >= 2000) {
    printf("Expert\n");
} else if (rating >= 1200) {
    printf("Club player\n");
} else {
    printf("Beginner\n");
}
~~~

In C, **0 is false and anything else is true**. Comparisons produce 1 or 0.

~~~c
char piece = 'N';
switch (piece) {
    case 'N':
    case 'B': printf("3 points\n"); break;
    case 'R': printf("5 points\n"); break;
    default:  printf("?\n");
}

int inCheck = 1;
printf("%s\n", inCheck ? "Move the king" : "Develop");
~~~

### The classic trap
«if (x = 0)» assigns 0 and is always false. Compilers warn with «-Wall». Some programmers write «if (0 == x)» so a typo becomes a compile error.`,
          m: ["«=» instead of «==» in conditions.", "Missing «break» in switch cases (fall-through).", "Using «&» instead of «&&»."],
          s: "if / else if / else, switch with break, and the ternary operator control flow. 0 is false; non-zero is true.",
          q: [
            { k: 'out', code: R`int x = 0;
if (x = 5) printf("yes\n"); else printf("no\n");`, o: ['yes', 'no', 'Error', 'Nothing'], a: 0, e: 'x = 5 assigns 5, which is non-zero (true).' },
            { k: 'out', code: R`int n = 2;
switch (n) {
    case 1: printf("a");
    case 2: printf("b");
    case 3: printf("c");
}
printf("\n");`, o: ['bc', 'b', 'abc', 'c'], a: 0, e: 'Without break, execution falls through from case 2 into case 3.' },
            { k: 'mc', q: 'In C, which value is false?', o: ['0', '-1', '1', '\'0\''], a: 0, e: 'Only zero is false. The character \'0\' is 48.' }
          ],
          p: { task: 'Write an if/else chain that prints "Winning", "Equal" or "Losing" for a material score.' } },

        { t: 'Loops',
          b: R`
~~~c
for (int i = 1; i <= 3; i++) {
    printf("Move %d\n", i);
}

int clock = 3;
while (clock > 0) {
    printf("%d...\n", clock--);
}

int n;
do {
    n = 0;              // runs at least once
} while (n != 0);

// Nested loops: print an 8x8 board pattern
for (int r = 0; r < 8; r++) {
    for (int f = 0; f < 8; f++) {
        putchar((r + f) % 2 ? '#' : '.');
    }
    putchar('\n');
}
~~~

«break» leaves the innermost loop; «continue» skips to the next iteration.`,
          m: ["Off-by-one errors with «<=» on arrays.", "Infinite loops from forgetting to update the counter.", "Using a «;» right after for(...) — «for (...);» has an empty body!"],
          s: "C has for, while and do-while loops with break and continue; nested loops handle grids like a chessboard.",
          q: [
            { k: 'out', code: R`int s = 0;
for (int i = 0; i < 4; i++) s += i;
printf("%d\n", s);`, o: ['6', '10', '4', '3'], a: 0, e: '0 + 1 + 2 + 3 = 6.' },
            { k: 'bug', code: R`int total = 0;
for (int i = 0; i < 3; i++);
{
    total += 1;
}
printf("%d\n", total);`, a: 2, e: 'The semicolon ends the for loop with an empty body; the block runs only once.', fix: 'for (int i = 0; i < 3; i++)' },
            { k: 'mc', q: 'Which loop checks its condition after the body?', o: ['do-while', 'while', 'for', 'none'], a: 0, e: 'do-while runs the body first.' }
          ],
          p: { task: 'Print an 8x8 board of # and . characters using nested loops.' } },

        { t: 'Functions',
          b: R`
~~~c
#include <stdio.h>

int piece_value(char p);          // prototype (declaration)

int main(void) {
    printf("%d\n", piece_value('R'));
    return 0;
}

int piece_value(char p) {         // definition
    switch (p) {
        case 'P': return 1;
        case 'N': case 'B': return 3;
        case 'R': return 5;
        case 'Q': return 9;
        default: return 0;
    }
}
~~~

### Pass by value
C always copies arguments. To let a function change a caller's variable, pass its **address** (a pointer — more in the next rank):

~~~c
void add_points(int *score, int pts) { *score += pts; }
int s = 10;
add_points(&s, 5);   // s is now 15
~~~

### static and scope
Local variables vanish when a function returns. A «static» local keeps its value between calls. A «static» function is private to its file.`,
          m: ["Calling a function before declaring it (add a prototype or define it first).", "Returning a pointer to a local variable — it no longer exists after return.", "Expecting a function to change an argument passed by value."],
          s: "Declare functions with prototypes, define them once, remember pass-by-value, and use pointers when a function must modify the caller's data.",
          q: [
            { k: 'out', code: R`void inc(int x) { x++; }
// in main:
int a = 1;
inc(a);
printf("%d\n", a);`, o: ['1', '2', '0', 'Error'], a: 0, e: 'inc gets a copy; the original is unchanged.' },
            { k: 'out', code: R`int counter(void) { static int n = 0; return ++n; }
// in main:
counter(); counter();
printf("%d\n", counter());`, o: ['3', '1', '0', '2'], a: 0, e: 'A static local keeps its value between calls.' },
            { k: 'fill', q: 'Pass the address of s so the function can modify it.', code: R`add_points(___s, 5);`, a: ['&'], e: '& gives the address.' }
          ],
          p: { task: 'Write «int is_light_square(int file, int rank)» (a=1) returning 1 for light squares.' } }
      ], exam: [
        { k: 'mc', q: 'What is a function prototype?', o: ['A declaration of its name, return type and parameters', 'A test version', 'A macro', 'An inline function'], a: 0, e: 'Prototypes tell the compiler how to call the function.' },
        { k: 'out', code: R`int i = 0;
while (1) { if (++i == 4) break; }
printf("%d\n", i);`, o: ['4', '3', '5', 'Infinite loop'], a: 0, e: 'The loop breaks when i reaches 4.' }
      ]},

      /* ============ ♗ BISHOP ============ */
      { title: 'Long diagonals', lessons: [
        { t: 'Arrays, pointers and structs',
          b: R`
### Arrays
~~~c
int scores[5] = {3, 1, 4, 1, 5};
size_t n = sizeof scores / sizeof scores[0];   // 5
for (size_t i = 0; i < n; i++) printf("%d ", scores[i]);
~~~
C does **not** check array bounds. Writing past the end corrupts memory — a classic security bug.

### Pointers
A **pointer** stores a memory address.
~~~c
int rating = 1500;
int *p = &rating;        // p points to rating
*p = 1600;               // change rating through the pointer
printf("%d\n", rating);  // 1600
~~~
An array name usually "decays" to a pointer to its first element: «scores[2]» is the same as «*(scores + 2)».

### Structs
~~~c
struct Player {
    char name[32];
    int rating;
};

struct Player ada = {"Ada", 2810};
struct Player *pp = &ada;
pp->rating += 10;        // -> accesses a field through a pointer
printf("%s %d\n", ada.name, ada.rating);
~~~
«typedef struct { ... } Player;» lets you write «Player» instead of «struct Player».`,
          m: ["Reading or writing past the end of an array (buffer overflow).", "Dereferencing a NULL or uninitialised pointer.", "Using «sizeof» on an array parameter inside a function (it is just a pointer there)."],
          s: "Arrays are fixed-size and unchecked; pointers hold addresses (& takes one, * follows one); structs group fields, accessed with . or ->.",
          q: [
            { k: 'out', code: R`int a[] = {10, 20, 30};
int *p = a;
printf("%d\n", *(p + 2));`, o: ['30', '20', '10', '12'], a: 0, e: 'p + 2 points at the third element.' },
            { k: 'mc', q: 'Which operator accesses a struct field through a pointer?', o: ['->', '.', '::', '*.'], a: 0, e: 'p->field is shorthand for (*p).field.' },
            { k: 'bug', code: R`int board[8];
for (int i = 0; i <= 8; i++) {
    board[i] = 0;
}`, a: 2, e: 'i reaches 8, writing past the end of the array.', fix: 'for (int i = 0; i < 8; i++) {' }
          ],
          p: { task: 'Define a struct Move with from and to squares (char[3] each) and print a move.' } },

        { t: 'Dynamic memory and error handling',
          b: R`
When you do not know the size in advance, ask for memory on the **heap**:

~~~c
#include <stdlib.h>

size_t n = 64;
int *board = malloc(n * sizeof *board);
if (board == NULL) {                 // always check!
    fprintf(stderr, "out of memory\n");
    return 1;
}
for (size_t i = 0; i < n; i++) board[i] = 0;
/* ... use it ... */
free(board);                         // give it back
board = NULL;                        // avoid using a dangling pointer
~~~

- «calloc» allocates zeroed memory; «realloc» resizes.
- Every «malloc» needs exactly one «free».
- Forgetting «free» = **memory leak**; freeing twice or using after free = crashes and security holes.

### Error handling in C
C has no exceptions. Functions return error codes (often -1 or NULL) and set «errno»:
~~~c
#include <errno.h>
#include <string.h>
FILE *f = fopen("missing.pgn", "r");
if (!f) {
    fprintf(stderr, "open failed: %s\n", strerror(errno));
}
~~~
Tools like **Valgrind** and compiler sanitizers («-fsanitize=address,undefined») catch memory bugs.`,
          m: ["Not checking malloc's return value.", "Memory leaks (missing free).", "Use-after-free and double free."],
          s: "malloc/calloc/realloc allocate heap memory and free releases it; check every return value; C reports errors with return codes and errno.",
          q: [
            { k: 'mc', q: 'What should you do right after malloc?', o: ['Check whether it returned NULL', 'Call free', 'Print the pointer', 'Nothing'], a: 0, e: 'Allocation can fail.' },
            { k: 'mc', q: 'What is a memory leak?', o: ['Allocated memory that is never freed', 'Reading uninitialised memory', 'A stack overflow', 'A slow loop'], a: 0, e: 'Leaked memory stays reserved until the program exits.' },
            { k: 'fill', q: 'Compile with AddressSanitizer.', code: R`gcc app.c -fsanitize=___`, a: ['address'], e: '-fsanitize=address detects many memory errors.' }
          ],
          p: { task: 'Write code that allocates an array of n ratings, fills it, prints the average and frees it.' } },

        { t: 'Files',
          b: R`
~~~c
#include <stdio.h>

int main(void) {
    FILE *f = fopen("games.txt", "w");
    if (!f) { perror("fopen"); return 1; }
    fprintf(f, "1. e4 e5\n2. Nf3 Nc6\n");
    fclose(f);

    f = fopen("games.txt", "r");
    if (!f) { perror("fopen"); return 1; }
    char line[256];
    int count = 0;
    while (fgets(line, sizeof line, f)) {
        count++;
        printf("%s", line);
    }
    fclose(f);
    printf("%d lines\n", count);
    return 0;
}
~~~

Modes: «"r"» read, «"w"» write (truncate), «"a"» append, add «b» for binary («"rb"»).

### Reading input safely
Use «fgets» to read a line with a size limit, then parse it with «strtol» or «sscanf». Never use the removed «gets» function — it cannot limit input size.`,
          m: ["Not checking whether fopen returned NULL.", "Forgetting fclose.", "Using gets or scanf(\"%s\") without a width limit (buffer overflows)."],
          s: "fopen/fprintf/fgets/fclose handle files; check every call; read lines safely with fgets and a size.",
          q: [
            { k: 'mc', q: 'What does fopen return on failure?', o: ['NULL', '-1', '0 bytes', 'An exception'], a: 0, e: 'Always check for NULL.' },
            { k: 'mc', q: 'Why is fgets safer than gets?', o: ['It takes a maximum size', 'It is faster', 'It reads binary', 'It allocates memory'], a: 0, e: 'fgets will not write past the buffer.' },
            { k: 'fill', q: 'Open a file for appending.', code: R`FILE *f = fopen("log.txt", "___");`, a: ['a'], e: '"a" appends.' }
          ],
          p: { task: 'Write a program that counts the lines in a text file given on the command line (argv[1]).' } }
      ], exam: [
        { k: 'mc', q: 'What does the & operator do in «&rating»?', o: ['Gets the address of rating', 'Bitwise AND', 'Logical AND', 'Dereferences'], a: 0, e: 'Unary & takes an address.' },
        { k: 'mc', q: 'Every successful malloc should be matched by…', o: ['one free', 'two frees', 'a realloc', 'nothing'], a: 0, e: 'Exactly one free.' }
      ]},

      /* ============ ♖ ROOK ============ */
      { title: 'Open files', lessons: [
        { t: 'Modular C: headers and the build',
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
          m: ["Defining (not just declaring) functions or variables in headers, causing duplicate symbols.", "Missing include guards.", "Forgetting «-lm» when using math.h functions on Linux."],
          s: "Headers declare, sources define; include guards prevent double inclusion; Make/CMake build multi-file projects; opaque pointers give encapsulation.",
          q: [
            { k: 'mc', q: 'What is an include guard for?', o: ['Preventing a header from being included twice', 'Security', 'Speeding up linking', 'Hiding functions'], a: 0, e: '#ifndef ... #endif around the header.' },
            { k: 'mc', q: 'Which tool generates build files for many platforms?', o: ['CMake', 'gdb', 'valgrind', 'printf'], a: 0, e: 'CMake is a cross-platform build generator.' },
            { k: 'mc', q: 'elo_expected(1500, 1500) returns…', o: ['0.5', '1.0', '0', '400'], a: 0, e: 'Equal ratings → 1 / (1 + 1).' }
          ],
          p: { task: 'Split a "board" module into board.h and board.c with an opaque struct and create/destroy functions.' } },

        { t: 'Testing and debugging C',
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
          m: ["Putting side effects inside assert (they vanish with NDEBUG).", "Debugging optimised builds without -g.", "Ignoring sanitizer reports."],
          s: "Test with assert or a framework, debug with gdb and -g, and catch memory/UB bugs with sanitizers and static analysers.",
          q: [
            { k: 'mc', q: 'Which flag adds debug information?', o: ['-g', '-O3', '-Wall', '-lm'], a: 0, e: '-g includes symbols for the debugger.' },
            { k: 'mc', q: 'Which gdb command shows the call stack?', o: ['backtrace', 'print', 'next', 'list'], a: 0, e: 'bt / backtrace.' },
            { k: 'mc', q: 'What happens to assert() when compiled with -DNDEBUG?', o: ['It is removed', 'It becomes fatal', 'It prints warnings', 'It runs twice'], a: 0, e: 'NDEBUG disables assertions.' }
          ],
          p: { task: 'Write three assert-based tests for an is_valid_square(const char *s) function.' } },

        { t: 'Algorithms: sorting and searching',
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
          m: ["Comparator «return x - y» can overflow for large values.", "Calling bsearch on unsorted data.", "Computing «(lo + hi) / 2» with huge indexes (overflow)."],
          s: "Use qsort and bsearch with careful comparators, write overflow-safe binary searches, and reason with Big-O.",
          q: [
            { k: 'mc', q: 'Why use «lo + (hi - lo) / 2»?', o: ['To avoid integer overflow', 'It is faster', 'It rounds up', 'Style only'], a: 0, e: 'lo + hi may exceed INT_MAX.' },
            { k: 'mc', q: 'What must a qsort comparator return when a < b?', o: ['A negative number', 'Zero', 'A positive number', 'true'], a: 0, e: 'Negative, zero or positive.' },
            { k: 'mc', q: 'Average complexity of qsort?', o: ['O(n log n)', 'O(n)', 'O(n²)', 'O(log n)'], a: 0, e: 'Typical implementations are O(n log n) on average.' }
          ],
          p: { task: 'Sort an array of struct Player by rating (descending) with qsort.' } }
      ], exam: [
        { k: 'mc', q: 'Header files should mainly contain…', o: ['Declarations', 'Function bodies', 'main()', 'Global variable definitions'], a: 0, e: 'Definitions go in .c files.' },
        { k: 'mc', q: 'What does valgrind help find?', o: ['Memory leaks and invalid accesses', 'Syntax errors', 'Slow SQL', 'CSS bugs'], a: 0, e: 'It instruments memory usage.' }
      ]},

      /* ============ ♕ QUEEN ============ */
      { title: 'Command the centre', lessons: [
        { t: 'Performance and the machine',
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
          m: ["Optimising before profiling.", "Iterating 2D arrays column by column.", "Relying on undefined behaviour 'because it worked' — optimisers will break it."],
          s: "Use -O2/-O3 and a profiler, access memory sequentially for the cache, and consider data-oriented layouts like bitboards.",
          q: [
            { k: 'mc', q: 'Why is row-by-row traversal of a C 2D array faster?', o: ['It matches memory layout, so caches are used well', 'Rows are shorter', 'The compiler requires it', 'It is not faster'], a: 0, e: 'C arrays are row-major.' },
            { k: 'mc', q: 'A bitboard represents squares as…', o: ['Bits of a 64-bit integer', 'A string', 'A linked list', 'A 3D array'], a: 0, e: '64 squares, 64 bits.' },
            { k: 'mc', q: 'Which tool profiles programs on Linux?', o: ['perf', 'gcc -Wall', 'make', 'ls'], a: 0, e: 'perf samples where time is spent.' }
          ],
          p: { task: 'Write the bitboard for the white back rank pieces (rank 1) as a hex constant.' } },

        { t: 'Concurrency with threads',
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
          m: ["Sharing variables between threads without synchronisation.", "Forgetting pthread_join (the program may exit early).", "Locking in different orders in different threads (deadlock)."],
          s: "pthreads create threads; mutexes and atomics protect shared data; ThreadSanitizer finds races; avoid deadlocks with consistent lock order.",
          q: [
            { k: 'mc', q: 'What does pthread_join do?', o: ['Waits for a thread to finish', 'Starts a thread', 'Locks a mutex', 'Joins two strings'], a: 0, e: 'join blocks until the thread ends.' },
            { k: 'mc', q: 'Which flag detects data races?', o: ['-fsanitize=thread', '-O3', '-g', '-lm'], a: 0, e: 'ThreadSanitizer.' },
            { k: 'mc', q: 'Two threads each lock A then B, or B then A. Risk?', o: ['Deadlock', 'Memory leak', 'Overflow', 'None'], a: 0, e: 'Inconsistent lock ordering can deadlock.' }
          ],
          p: { task: 'Rewrite the counter example using «atomic_long» and «atomic_fetch_add» instead of a mutex.' } },

        { t: 'Design patterns and architecture in C',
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
          m: ["Unclear ownership — nobody knows who should free memory.", "Global variables shared everywhere.", "Huge files with hundreds of functions."],
          s: "Function pointers enable strategies and interfaces; clear ownership conventions prevent leaks; opaque types and static functions enforce modularity.",
          q: [
            { k: 'mc', q: 'What does «typedef int (*Evaluator)(const char *)» declare?', o: ['A function pointer type', 'An array type', 'A struct', 'A macro'], a: 0, e: 'Evaluator points to functions taking const char* and returning int.' },
            { k: 'mc', q: 'What does «static» on a top-level function do?', o: ['Makes it private to its file', 'Makes it faster', 'Keeps its value', 'Exports it'], a: 0, e: 'Internal linkage.' },
            { k: 'mc', q: 'A struct of function pointers is C\'s way to get…', o: ['Polymorphism/interfaces', 'Garbage collection', 'Exceptions', 'Generics only'], a: 0, e: 'Different implementations behind the same struct.' }
          ],
          p: { task: 'Design create/destroy functions for an opaque «Game» type and explain who owns the memory.' } }
      ], exam: [
        { k: 'mc', q: 'A data race in C is…', o: ['Undefined behaviour', 'A compile error', 'Always harmless', 'A warning only'], a: 0, e: 'Races are UB.' },
        { k: 'mc', q: 'Which optimisation level is a common release default?', o: ['-O2', '-O0', '-g', '-Wall'], a: 0, e: '-O2 balances speed and size.' }
      ]},

      /* ============ ♔ KING ============ */
      { title: 'Rule the board', lessons: [
        { t: 'Best practices and tooling',
          b: R`
- Compile with «-Wall -Wextra -Werror -std=c17» (or c23).
- Use sanitizers in testing and fuzzers (libFuzzer, AFL++) for parsers.
- Format with **clang-format**; analyse with **clang-tidy** and **cppcheck**.
- Build with **CMake** or **Meson**; use version control from day one.
- Prefer «size_t» for sizes, «const» for read-only pointers, and bounded functions («snprintf», «strncpy» carefully, or better your own safe helpers).
- Check every return value; free every allocation; document ownership.
- Follow a coding standard such as **CERT C** or **MISRA C** in safety-critical code.

~~~c
char buf[16];
int n = snprintf(buf, sizeof buf, "%s:%d", "rating", 1500);
if (n < 0 || (size_t)n >= sizeof buf) { /* truncated! */ }
~~~`,
          m: ["Using sprintf without a size limit.", "Building without warnings enabled.", "Relying on implementation-defined behaviour without documenting it."],
          s: "Warnings as errors, sanitizers, fuzzing, formatters, static analysers, safe string functions and coding standards make professional C.",
          q: [
            { k: 'mc', q: 'Which is safer for formatting into a buffer?', o: ['snprintf', 'sprintf', 'gets', 'strcpy'], a: 0, e: 'snprintf takes the buffer size.' },
            { k: 'mc', q: 'What does -Werror do?', o: ['Treats warnings as errors', 'Hides errors', 'Enables debugging', 'Optimises'], a: 0, e: 'The build fails on any warning.' },
            { k: 'mc', q: 'Fuzzing means…', o: ['Feeding random/mutated inputs to find crashes', 'Formatting code', 'Profiling', 'Linking'], a: 0, e: 'Fuzzers explore weird inputs automatically.' }
          ],
          p: { task: 'Write a CMakeLists.txt sketch that builds a library and an executable with warnings enabled.' } },

        { t: 'Code review and shipping',
          b: R`
### Review checklist for C
- Every allocation freed on every path (including error paths).
- Bounds checked on every buffer write.
- Return values checked.
- No undefined behaviour (signed overflow, uninitialised reads, aliasing).
- Thread safety of shared state.
- Clear ownership comments.

### Shipping
~~~bash
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build
ctest --test-dir build
cmake --install build --prefix /usr/local
~~~
Libraries ship headers plus static («.a») or shared («.so», «.dylib», «.dll») binaries. Version your ABI carefully: changing a struct layout breaks programs compiled against the old one.

### Project idea
Write a command-line PGN parser that counts openings and results, with unit tests, sanitizer-clean runs and a fuzz target. Or program a microcontroller (Arduino uses C/C++) to run a chess clock!`,
          m: ["Leaking memory on error paths.", "Breaking the ABI in a minor release.", "Shipping debug builds with -O0."],
          s: "Review for memory safety, UB and error paths; build releases with CMake; ship headers and libraries with a stable ABI.",
          q: [
            { k: 'mc', q: 'What is an ABI?', o: ['The binary interface between compiled code', 'A testing tool', 'A C keyword', 'A debugger'], a: 0, e: 'Application Binary Interface: layouts, calling conventions, symbols.' },
            { k: 'mc', q: 'Which file extension is a Linux shared library?', o: ['.so', '.a', '.exe', '.h'], a: 0, e: 'Shared object.' },
            { k: 'mc', q: 'A great C review focuses on…', o: ['Error paths and memory ownership', 'Only variable names', 'Emoji in comments', 'Line count'], a: 0, e: 'Most C bugs hide in error paths.' }
          ],
          p: { task: 'Review this idea: a function allocates two buffers and returns early if the second malloc fails. What leaks, and how do you fix it?' } },

        { t: 'Interview preparation',
          b: R`
Typical C interview topics:
- Pointers, pointer arithmetic, and arrays vs pointers.
- Stack vs heap; malloc/free; memory leaks.
- «const» placement: «const int *p» (data is const) vs «int *const p» (pointer is const).
- «volatile», «static», «extern».
- Undefined behaviour examples.
- Endianness and bit manipulation.
- Implement strlen, strcpy, reverse a string, reverse a linked list.

~~~c
void reverse(char *s) {
    size_t n = strlen(s);
    for (size_t i = 0; i < n / 2; i++) {
        char t = s[i];
        s[i] = s[n - 1 - i];
        s[n - 1 - i] = t;
    }
}

int is_power_of_two(unsigned x) { return x && !(x & (x - 1)); }
~~~

Explain your memory reasoning out loud and test with empty strings and edge values.`,
          m: ["Mixing up const int * and int * const.", "Forgetting the empty-string case.", "Not mentioning undefined behaviour risks."],
          s: "Know pointers, memory, const, static/extern/volatile, UB and bit tricks; practise string and list exercises out loud.",
          q: [
            { k: 'mc', q: 'In «int *const p», what is constant?', o: ['The pointer itself', 'The int it points to', 'Both', 'Neither'], a: 0, e: 'Read right to left: p is a const pointer to int.' },
            { k: 'out', code: R`unsigned x = 12;
printf("%u\n", x & (x - 1));`, o: ['8', '12', '0', '4'], a: 0, e: '12 = 1100, 11 = 1011, AND = 1000 = 8 (clears the lowest set bit).' },
            { k: 'mc', q: 'Where do local (automatic) variables live?', o: ['On the stack', 'On the heap', 'In the CPU cache only', 'On disk'], a: 0, e: 'Automatic storage is typically the stack.' }
          ],
          p: { task: 'Implement «size_t my_strlen(const char *s)» and explain its complexity.' } }
      ], exam: [
        { k: 'mc', q: 'Which function should replace gets()?', o: ['fgets', 'scanf("%s")', 'puts', 'getc only'], a: 0, e: 'fgets has a size limit.' },
        { k: 'out', code: R`int a[3] = {1, 2, 3};
printf("%zu\n", sizeof a / sizeof a[0]);`, o: ['3', '12', '4', '1'], a: 0, e: '12 bytes / 4 bytes per int = 3 elements (with 4-byte ints).' }
      ]}
    ]
  });
})();
