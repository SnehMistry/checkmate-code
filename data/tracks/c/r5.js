/* C — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('c', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Best practices and tooling',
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
~~~

### Small habits, big payoff
A clean, defensive function in professional style:

~~~c
#include <stdio.h>
#include <stddef.h>
#include <stdbool.h>

/* Copies at most dst_size - 1 chars and always terminates.
   Returns false if src did not fit. */
static bool copy_str(char *dst, size_t dst_size, const char *src) {
    if (dst == NULL || src == NULL || dst_size == 0) return false;
    size_t i = 0;
    for (; i + 1 < dst_size && src[i] != '\0'; i++) dst[i] = src[i];
    dst[i] = '\0';
    return src[i] == '\0';
}

int main(void) {
    char name[6];
    bool ok = copy_str(name, sizeof name, "Kasparov");
    printf("%s %d\n", name, ok);     // Kaspa 0
    return 0;
}
~~~

Notice: «const» on input, «size_t» for sizes, a NULL check, a documented contract, a return value that reports truncation, and «static» because nothing else needs it.

### A .clang-format file
Put a «.clang-format» file at the project root (for example «BasedOnStyle: LLVM» with «IndentWidth: 4») and run «clang-format -i src/*.c». Then nobody argues about braces in code review again.`,
        m: ['Using sprintf without a size limit.', 'Building without warnings enabled.', 'Relying on implementation-defined behaviour without documenting it.'],
        s: 'Warnings as errors, sanitizers, fuzzing, formatters, static analysers, safe string functions and coding standards make professional C.',
        q: [
          { k: 'mc', q: 'Which is safer for formatting into a buffer?', o: ['snprintf', 'sprintf', 'gets', 'strcpy'], a: 0, e: 'snprintf takes the buffer size.' },
          { k: 'mc', q: 'What does -Werror do?', o: ['Treats warnings as errors', 'Hides errors', 'Enables debugging', 'Optimises'], a: 0, e: 'The build fails on any warning.' },
          { k: 'mc', q: 'Fuzzing means…', o: ['Feeding random/mutated inputs to find crashes', 'Formatting code', 'Profiling', 'Linking'], a: 0, e: 'Fuzzers explore weird inputs automatically.' },
          { k: 'fill', q: 'Reformat a file in place with clang-format.', code: 'clang-format ___ src/engine.c', a: ['-i'], e: '«-i» edits the file in place instead of printing to stdout.' },
          {
            k: 'out',
            code: R`char buf[8];
int n = snprintf(buf, sizeof buf, "%s", "Nimzowitsch");
printf("%s %d %d\n", buf, n, (size_t)n >= sizeof buf);`,
            o: ['Nimzowi 11 1', 'Nimzowitsch 11 0', 'Nimzowi 7 0', 'Nimzowit 8 1'],
            a: 0,
            e: 'snprintf writes 7 chars plus the terminator and returns the full length (11), which signals truncation.'
          },
          {
            k: 'bug',
            code: R`char line[32];
const char *who = "Tal";
sprintf(line, "Player %s rated %d", who, 2700);
puts(line);`,
            a: 3,
            e: 'sprintf has no size limit; a longer name overflows line. Use snprintf with the buffer size.',
            fix: 'snprintf(line, sizeof line, "Player %s rated %d", who, 2700);'
          }
        ],
        p: { task: 'Write a CMakeLists.txt sketch that builds a library and an executable with warnings enabled.' }
      },
      {
        t: 'Continuous integration for C projects',
        b: R`
**Continuous integration (CI)** builds and tests every push automatically, so a broken build is caught in minutes, not weeks. GitHub Actions, GitLab CI and similar services all work the same way: a config file describes jobs that run on fresh machines.

### A GitHub Actions workflow
~~~yaml
# .github/workflows/ci.yml
name: ci
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        cc: [gcc, clang]
    steps:
      - uses: actions/checkout@v4
      - name: Configure
        run: cmake -B build -DCMAKE_C_COMPILER=${"${{"} matrix.cc }} -DCMAKE_BUILD_TYPE=Debug -DCMAKE_C_FLAGS="-Wall -Wextra -Werror -fsanitize=address,undefined"
      - name: Build
        run: cmake --build build
      - name: Test
        run: ctest --test-dir build --output-on-failure
~~~

The **matrix** runs the job twice, once per compiler — gcc and clang catch different things. Add macOS and Windows runners when your code must be portable.

### Tests that CI understands
CI only knows "pass" or "fail" through the **exit code**. A test program returns 0 on success and anything else on failure:

~~~c
/* tests/test_elo.c — registered in CMake with add_test(NAME elo COMMAND test_elo) */
#include <stdio.h>
#include <math.h>

static double elo_expected(int a, int b) {
    return 1.0 / (1.0 + pow(10.0, (b - a) / 400.0));
}

int main(void) {
    int failed = 0;
    if (fabs(elo_expected(1500, 1500) - 0.5) > 1e-9) { puts("FAIL equal"); failed++; }
    if (elo_expected(2000, 1600) <= 0.9)              { puts("FAIL favourite"); failed++; }
    printf("%s\n", failed ? "tests failed" : "all tests passed");
    return failed ? 1 : 0;                  // CI reads this
}
~~~

### What a good C pipeline runs
1. Build with warnings as errors on several compilers.
2. Unit tests under ASan and UBSan.
3. A separate job under ThreadSanitizer if you use threads.
4. Static analysis: «clang-tidy», «cppcheck», or GCC's «-fanalyzer».
5. A formatting check: «clang-format --dry-run --Werror».
6. Optionally, short fuzzing runs and code coverage (gcov / llvm-cov).

### Fail fast, fix fast
Keep the main branch green. If CI fails, fixing it comes before new features — like answering a check before planning your attack.

~~~c
#include <stdio.h>

/* A build-time guard: CI compiles with -std=c17, so catch older settings early. */
#if !defined(__STDC_VERSION__) || __STDC_VERSION__ < 201710L
#error "This project needs C17 or newer"
#endif

int main(void) {
    printf("C standard %ld\n", (long)__STDC_VERSION__);
    return 0;
}
~~~`,
        m: ['Tests that print "FAIL" but still return 0, so CI shows green.', 'Testing with only one compiler and one operating system.', 'Letting a red CI build sit while new work is merged on top.'],
        s: 'CI builds and tests every change on fresh machines. For C, use a compiler matrix, warnings as errors, sanitizer test runs, static analysis and format checks. Tests talk to CI through their exit code.',
        q: [
          { k: 'mc', q: 'How does a CI system know a C test program failed?', o: ['It returned a non-zero exit code', 'It printed the word FAIL', 'It took too long to compile', 'It produced a .o file'], a: 0, e: 'Exit status 0 means success; anything else means failure.' },
          { k: 'mc', q: 'Why run the CI job with both gcc and clang?', o: ['Each compiler warns about different problems', 'One of them is always faster', 'GitHub requires it', 'To produce two licences'], a: 0, e: 'Different diagnostics catch more bugs.' },
          { k: 'fill', q: 'Run all registered CMake tests and show the output of failures.', code: 'ctest --test-dir build ___', a: ['--output-on-failure'], e: 'This flag prints the output of failing tests.' },
          {
            k: 'bug',
            code: R`int main(void) {
    int failed = 0;
    if (2 + 2 != 4) failed++;
    if (10 / 4 != 2) failed++;
    printf("%d failed\n", failed);
    return 0;
}`,
            a: 6,
            e: 'The program always exits with 0, so CI would pass even when tests fail.',
            fix: '    return failed ? 1 : 0;'
          },
          {
            k: 'out',
            code: R`#include <stdio.h>

#if __STDC_VERSION__ >= 201710L
#define STD "C17+"
#else
#define STD "old"
#endif

int main(void) {
    printf("%s\n", STD);
    return 0;
}`,
            o: ['C17+', 'old', '201710', 'Compile error'],
            a: 0,
            e: 'Compiled with -std=c17, __STDC_VERSION__ is 201710L.'
          },
          { k: 'mc', q: 'Which check belongs in CI for code style?', o: ['«clang-format --dry-run --Werror»', '«gdb ./app»', '«valgrind --version»', '«rm -rf build»'], a: 0, e: 'A dry run with --Werror fails if any file is not formatted.' }
        ],
        p: { task: 'Write a GitHub Actions workflow for your chess project that builds with gcc and clang, runs ctest under AddressSanitizer, and checks formatting.' }
      },
      {
        t: 'Secure C: the classic vulnerabilities',
        b: R`
C is behind a large share of serious security bugs, because the language trusts you completely. Microsoft and Google have each reported that roughly 70% of their severe security bugs were memory-safety issues. Learn the classic attacks so you can defend against them.

### 1. Buffer overflows
Writing past a buffer can overwrite other data or the return address. Always bound writes by the real buffer size.

### 2. Format string bugs
Never pass user text as the format string. «%n» and «%x» in the input would let an attacker read or write memory.

~~~c
#include <stdio.h>

void log_name(const char *user_input) {
    // printf(user_input);        // DANGEROUS: input like "%x %x %n" is interpreted
    printf("%s\n", user_input);   // SAFE: input is only ever data
}

int main(void) {
    log_name("100% sure %d");     // prints the text literally
    return 0;
}
~~~

### 3. Integer overflow in size calculations
«malloc(count * size)» can wrap around to a tiny number, and later writes overflow the small block. Check first, or let «calloc» do the check:

~~~c
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>

void *alloc_array(size_t count, size_t size) {
    if (size != 0 && count > SIZE_MAX / size) return NULL;   // would overflow
    return malloc(count * size);
}

int main(void) {
    void *ok  = alloc_array(64, sizeof(int));
    void *bad = alloc_array(SIZE_MAX / 2, 4);
    printf("%d %d\n", ok != NULL, bad != NULL);   // 1 0
    free(ok);
    return 0;
}
~~~

### 4. Off-by-one and missing terminators
«strncpy» does **not** add «'\0'» when the source is too long. Many overflows start with a string that is not terminated.

### 5. Use-after-free and double free
Set pointers to NULL after freeing and keep ownership simple.

### 6. Trusting input
Validate lengths, ranges and formats of everything from files, networks and users. A PGN file is untrusted input!

### Hardening flags
Compilers and systems add defences — they reduce damage but do not fix bugs:
- «-fstack-protector-strong» — detects many stack smashes.
- «-D_FORTIFY_SOURCE=2» with optimisation — checked versions of some library calls.
- Position-independent executables and ASLR make addresses hard to guess.

Follow the **SEI CERT C Coding Standard** for detailed rules, and fuzz every parser.`,
        m: ['Calling «printf(input)» instead of «printf("%s", input)».', 'Multiplying sizes for malloc without an overflow check.', 'Assuming «strncpy» always terminates the destination.'],
        s: 'Most C vulnerabilities are memory-safety bugs: overflows, format strings, integer overflow in sizes, missing terminators, use-after-free and unchecked input. Bound every write, never use input as a format, check size maths, harden builds and fuzz parsers.',
        q: [
          { k: 'mc', q: 'Why is «printf(user_input)» dangerous?', o: ['Format codes in the input are interpreted, which can leak or overwrite memory', 'It is slower', 'It cannot print long strings', 'It adds a newline'], a: 0, e: 'Always use a fixed format: printf("%s", user_input).' },
          {
            k: 'out',
            code: R`char dst[4];
strncpy(dst, "Rook", sizeof dst);
printf("%d\n", dst[3] == 'k');`,
            o: ['1', '0', 'Rook', 'Rok'],
            a: 0,
            e: 'strncpy copied 4 chars and had no room for a terminator — dst is not a valid string.'
          },
          {
            k: 'bug',
            code: R`void greet(const char *name) {
    char msg[64];
    snprintf(msg, sizeof msg, "Welcome %s", name);
    printf(msg);
}`,
            a: 4,
            e: 'msg contains user data, so using it as a format string is a format-string vulnerability.',
            fix: '    printf("%s", msg);'
          },
          { k: 'fill', q: 'Enable the stack protector for most functions.', code: 'clang ___ app.c', a: ['-fstack-protector-strong', '-fstack-protector-all', '-fstack-protector'], e: 'Stack canaries detect many stack buffer overflows.' },
          {
            k: 'out',
            code: R`size_t count = SIZE_MAX / 2 + 1;
size_t bytes = count * 2;
printf("%zu\n", bytes);`,
            o: ['0', '18446744073709551616', 'SIZE_MAX', '1'],
            a: 0,
            e: 'size_t is unsigned, so the product wraps around to 0 — malloc(0) followed by writes would be a disaster.'
          },
          { k: 'mc', q: 'Which coding standard focuses on secure C?', o: ['SEI CERT C', 'PEP 8', 'Google Java Style', 'POSIX.1'], a: 0, e: 'CERT C lists rules and recommendations for secure C code.' }
        ],
        p: { task: 'Audit a small PGN tag parser: list every place it trusts input lengths, then fix each one and add a fuzz target with libFuzzer («-fsanitize=fuzzer,address»).' }
      },
      {
        t: 'Code review and shipping',
        b: R`
### Review checklist for C
- Every allocation freed on every path (including error paths).
- Bounds checked on every buffer write.
- Return values checked.
- No undefined behaviour (signed overflow, uninitialised reads, aliasing).
- Thread safety of shared state.
- Clear ownership comments.

### A review in practice
Here is a function a reviewer should stop:

~~~c
#include <stdlib.h>
#include <string.h>

char *join_moves(const char *a, const char *b) {
    char *buf = malloc(strlen(a) + strlen(b) + 2);    // +1 space, +1 '\0'
    if (!buf) return NULL;
    char *tmp = malloc(16);
    if (!tmp) return NULL;            // REVIEW: leaks buf! free(buf) first
    strcpy(buf, a);
    strcat(buf, " ");
    strcat(buf, b);
    free(tmp);
    return buf;                       // caller must free — say so in the header
}
~~~

Good review comments are specific and kind: "If the second malloc fails, «buf» leaks — could we free it here or use a cleanup label?"

### Shipping
~~~bash
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build
ctest --test-dir build
cmake --install build --prefix /usr/local
~~~
Libraries ship headers plus static («.a») or shared («.so», «.dylib», «.dll») binaries. Version your ABI carefully: changing a struct layout breaks programs compiled against the old one.

### Versioning a library's API
Expose the version in the header and as a function, so callers can check what they compiled against *and* what they run with:

~~~c
/* chesslib.h */
#define CHESSLIB_VERSION_MAJOR 2
#define CHESSLIB_VERSION_MINOR 1
#define CHESSLIB_VERSION_PATCH 0

int chesslib_version(void);   /* returns major*10000 + minor*100 + patch */

/* chesslib.c */
int chesslib_version(void) {
    return CHESSLIB_VERSION_MAJOR * 10000 + CHESSLIB_VERSION_MINOR * 100 + CHESSLIB_VERSION_PATCH;
}
~~~

Follow **semantic versioning**: bump MAJOR for breaking API/ABI changes, MINOR for new features, PATCH for fixes.

### Project idea
Write a command-line PGN parser that counts openings and results, with unit tests, sanitizer-clean runs and a fuzz target. Or program a microcontroller (Arduino uses C/C++) to run a chess clock!`,
        m: ['Leaking memory on error paths.', 'Breaking the ABI in a minor release.', 'Shipping debug builds with -O0.'],
        s: 'Review for memory safety, UB and error paths; build releases with CMake; ship headers and libraries with a stable ABI.',
        q: [
          { k: 'mc', q: 'What is an ABI?', o: ['The binary interface between compiled code', 'A testing tool', 'A C keyword', 'A debugger'], a: 0, e: 'Application Binary Interface: layouts, calling conventions, symbols.' },
          { k: 'mc', q: 'Which file extension is a Linux shared library?', o: ['.so', '.a', '.exe', '.h'], a: 0, e: 'Shared object.' },
          { k: 'mc', q: 'A great C review focuses on…', o: ['Error paths and memory ownership', 'Only variable names', 'Emoji in comments', 'Line count'], a: 0, e: 'Most C bugs hide in error paths.' },
          {
            k: 'bug',
            code: R`int load(const char *path) {
    FILE *f = fopen(path, "r");
    if (!f) return -1;
    char *buf = malloc(4096);
    if (!buf) return -1;
    /* ... read ... */
    free(buf);
    fclose(f);
    return 0;
}`,
            a: 5,
            e: 'If malloc fails, the open file is never closed — a resource leak on the error path.',
            fix: '    if (!buf) { fclose(f); return -1; }'
          },
          {
            k: 'out',
            code: R`#define V_MAJOR 3
#define V_MINOR 4
#define V_PATCH 1
printf("%d\n", V_MAJOR * 10000 + V_MINOR * 100 + V_PATCH);`,
            o: ['30401', '341', '3.4.1', '30041'],
            a: 0,
            e: '3 * 10000 + 4 * 100 + 1 = 30401.'
          },
          { k: 'fill', q: 'Configure a CMake build optimised for release.', code: 'cmake -B build -DCMAKE_BUILD_TYPE=___', a: ['Release', 'RelWithDebInfo', 'MinSizeRel'], e: 'Release turns on optimisation and turns off debug assertions.' }
        ],
        p: { task: 'Review this idea: a function allocates two buffers and returns early if the second malloc fails. What leaks, and how do you fix it?' }
      },
      {
        t: 'Portability: standards, platforms and endianness',
        b: R`
"Portable C" compiles and behaves the same on Linux, macOS, Windows and tiny microcontrollers. It is a skill, not an accident.

### Know which C you are writing
- **ISO C** (C89, C99, C11, C17, C23) — what every conforming compiler supports.
- **POSIX** — extra functions on Unix-like systems: «pthread_create», «clock_gettime», «strtok_r», «getline». Not standard C, and not available everywhere (notably MSVC on Windows).
- **Compiler extensions** — «__builtin_popcountll», «__attribute__», statement expressions. Wrap them in macros with a fallback.

~~~c
#include <stdio.h>
#include <stdint.h>

static int popcount64(uint64_t x) {
#if defined(__GNUC__) || defined(__clang__)
    return __builtin_popcountll(x);
#else
    int n = 0;
    while (x) { x &= x - 1; n++; }   // portable fallback
    return n;
#endif
}

int main(void) {
    printf("%d\n", popcount64(0xFF00ULL));   // 8
    return 0;
}
~~~

### Type sizes
«int» is 16 bits on some microcontrollers, «long» is 32 bits on 64-bit Windows but 64 on Linux. Use «<stdint.h>» types when size matters, and the «<inttypes.h>» macros to print them:

~~~c
#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

int main(void) {
    int64_t nodes = 5000000000;
    uint32_t key = 0xDEADBEEF;
    printf("%" PRId64 " %" PRIx32 "\n", nodes, key);   // 5000000000 deadbeef
    return 0;
}
~~~

### Endianness
Multi-byte numbers are stored lowest byte first (**little-endian**, e.g. x86 and most ARM systems) or highest byte first (**big-endian**, network byte order). Never write a raw «int» to a file or socket and read it elsewhere. Encode bytes explicitly with shifts — that works the same on every machine:

~~~c
#include <stdio.h>
#include <stdint.h>

static void put_u32_be(unsigned char *p, uint32_t v) {
    p[0] = v >> 24; p[1] = v >> 16; p[2] = v >> 8; p[3] = v;
}

static uint32_t get_u32_be(const unsigned char *p) {
    return (uint32_t)p[0] << 24 | (uint32_t)p[1] << 16 | (uint32_t)p[2] << 8 | p[3];
}

int main(void) {
    unsigned char buf[4];
    put_u32_be(buf, 2830);
    printf("%02x %02x %02x %02x -> %u\n", buf[0], buf[1], buf[2], buf[3],
           (unsigned)get_u32_be(buf));            // 00 00 0b 0e -> 2830
    return 0;
}
~~~

### Other traps
- Plain «char» may be signed or unsigned.
- Path separators («/» vs «\»), line endings («\n» vs «\r\n» in text mode on Windows).
- Test on every platform you claim to support — CI makes that cheap.`,
        m: ['Using «long» for 64-bit values and getting 32 bits on Windows.', 'Writing structs or ints straight to files and expecting another machine to read them.', 'Calling POSIX functions and assuming they exist with MSVC on Windows.'],
        s: 'Separate ISO C from POSIX and compiler extensions, use stdint.h types and inttypes.h print macros, encode multi-byte values with shifts instead of raw memory, and test on every platform you support.',
        q: [
          { k: 'mc', q: 'Is «pthread_create» part of ISO standard C?', o: ['No — it is POSIX', 'Yes, since C89', 'Yes, in stdio.h', 'Only in C23'], a: 0, e: 'POSIX adds threads and much more on Unix-like systems.' },
          {
            k: 'out',
            code: R`unsigned char b[2] = {0x01, 0x02};
unsigned v = (unsigned)b[0] << 8 | b[1];
printf("%u\n", v);`,
            o: ['258', '513', '3', '12'],
            a: 0,
            e: 'Big-endian decoding: 0x0102 = 256 + 2 = 258, the same on every machine.'
          },
          { k: 'fill', q: 'Print an int64_t portably.', code: 'printf("%" ___ "\\n", nodes);', a: ['PRId64'], e: 'PRId64 from inttypes.h expands to the right specifier.' },
          {
            k: 'bug',
            code: R`#include <stdio.h>
#include <stdint.h>
int main(void) {
    uint64_t positions = 20000000000ULL;
    printf("%ld\n", positions);
    return 0;
}`,
            a: 5,
            e: '«%ld» is for long, which may be 32 bits and is signed. Use the matching inttypes.h macro (PRIu64).',
            fix: '    printf("%llu\\n", (unsigned long long)positions);'
          },
          { k: 'mc', q: 'What is "network byte order"?', o: ['Big-endian', 'Little-endian', 'Alphabetical', 'Random'], a: 0, e: 'Internet protocols send the most significant byte first.' },
          {
            k: 'out',
            code: R`uint32_t v = 0x11223344;
unsigned char lo = v & 0xFF, hi = v >> 24;
printf("%x %x\n", lo, hi);`,
            o: ['44 11', '11 44', '33 22', '4 1'],
            a: 0,
            e: 'Masking and shifting work on values, not memory, so the result is the same on any machine.'
          }
        ],
        p: { task: 'Write «save_score» and «load_score» that store a struct of three int32_t values in a file as 12 little-endian bytes, independent of the machine\'s own byte order.' }
      },
      {
        t: 'The C ecosystem and community',
        b: R`
C is over fifty years old and still near the top of popularity rankings such as TIOBE. Here is an honest view of where it lives and where it is heading.

### Where C is used today
- **Operating systems and kernels** — Linux, the BSDs, large parts of Windows and macOS, and many real-time OSes (FreeRTOS, Zephyr).
- **Embedded and IoT** — cars, medical devices, routers, appliances. This is the largest C job market.
- **Infrastructure software** — SQLite, Redis, PostgreSQL, nginx, curl, Git, OpenSSL.
- **Language runtimes** — CPython, Ruby (CRuby), Lua, PHP, and many virtual machines.
- **Games and graphics** — mostly C++ today, but many engine cores and libraries expose C APIs.

### C as the common language
Nearly every language can call C functions (Python's «ctypes» and C extensions, Rust's «extern "C"», Go's cgo, Java's JNI). So libraries are often written in C, or expose a C interface, to be usable from everywhere.

~~~c
/* libelo.c — build a shared library:
   clang -shared -fPIC libelo.c -o libelo.so   (libelo.dylib on macOS) */
#include <math.h>

double elo_expected(double a, double b) {          /* plain C types: easy to call from any language */
    return 1.0 / (1.0 + pow(10.0, (b - a) / 400.0));
}
~~~

### Using a famous C library
SQLite is a single C file that runs in billions of devices. Its API is a classic model of clean C design:

~~~c
#include <stdio.h>
#include <sqlite3.h>                    // build: clang app.c -lsqlite3

int main(void) {
    printf("SQLite %s\n", sqlite3_libversion());
    sqlite3 *db = NULL;
    if (sqlite3_open(":memory:", &db) != SQLITE_OK) return 1;
    sqlite3_exec(db, "CREATE TABLE games(result TEXT);", NULL, NULL, NULL);
    sqlite3_close(db);
    return 0;
}
~~~

### The competition, honestly
For new security-sensitive code, many organisations now prefer **memory-safe languages** such as Rust; the Linux kernel accepts Rust for some drivers. C++ dominates games and high-performance applications. C remains the default for small embedded targets, kernels and code that must be callable from everything — and there are decades of C code to maintain.

### Community and learning
- The C standard is developed by ISO working group **WG14**; C23 is the latest edition.
- Classic books: *The C Programming Language* (Kernighan & Ritchie) and *Modern C* (Jens Gustedt).
- Reference: cppreference.com has a full C section.
- Read real code: SQLite, Redis and the Linux kernel are great teachers.`,
        m: ['Assuming C is "dead" — it runs most embedded devices and core infrastructure.', 'Assuming C is right for every new project — memory-safe languages are often a better fit for new network-facing code.', 'Exposing C++ or compiler-specific types in a library API meant to be called from other languages.'],
        s: 'C powers kernels, embedded systems, infrastructure and language runtimes, and its ABI is the common language between programming languages. Memory-safe languages are rising for new code, but C remains essential. WG14 maintains the standard; K&R, Modern C and real codebases teach it.',
        q: [
          { k: 'mc', q: 'Which area is the largest job market for C developers today?', o: ['Embedded systems and firmware', 'Front-end web design', 'Spreadsheet macros', 'Mobile app UI design'], a: 0, e: 'Microcontrollers and devices are overwhelmingly programmed in C.' },
          { k: 'mc', q: 'Why do many libraries offer a C interface?', o: ['Almost every language can call C functions', 'C has garbage collection', 'C code cannot crash', 'C interfaces are required by law'], a: 0, e: 'The C ABI is the lingua franca between languages.' },
          { k: 'fill', q: 'Make position-independent code for a shared library.', code: 'clang -shared ___ libelo.c -o libelo.so', a: ['-fPIC', '-fpic'], e: '-fPIC is needed for shared libraries on most platforms.' },
          { k: 'mc', q: 'Which group develops the ISO C standard?', o: ['WG14', 'W3C', 'TC39', 'The Python Software Foundation'], a: 0, e: 'ISO/IEC JTC1/SC22/WG14 maintains C.' },
          {
            k: 'out',
            code: R`#include <stdio.h>
#include <math.h>

double elo_expected(double a, double b) {
    return 1.0 / (1.0 + pow(10.0, (b - a) / 400.0));
}

int main(void) {
    printf("%.2f %.2f\n", elo_expected(1600, 1200), elo_expected(1200, 1600));
    return 0;
}`,
            o: ['0.91 0.09', '0.50 0.50', '0.09 0.91', '0.75 0.25'],
            a: 0,
            e: 'A 400-point favourite is expected to score 10/11 ≈ 0.91.'
          },
          {
            k: 'bug',
            code: R`#include <stdio.h>
#include <sqlite3.h>
int main(void) {
    sqlite3 *db;
    sqlite3_open(":memory:", db);
    sqlite3_close(db);
    return 0;
}`,
            a: 5,
            e: 'sqlite3_open needs the address of the pointer (sqlite3 **) so it can fill it in.',
            fix: '    sqlite3_open(":memory:", &db);'
          }
        ],
        p: { task: 'Build «libelo» as a shared library and call «elo_expected» from another language you know (for example Python\'s ctypes). Note what you had to tell that language about the parameter and return types.' }
      },
      {
        t: 'Interview preparation',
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

### Reverse a linked list
A favourite whiteboard question. Walk the list once, turning each «next» pointer around:

~~~c
#include <stdio.h>

typedef struct Node { int v; struct Node *next; } Node;

Node *reverse_list(Node *head) {
    Node *prev = NULL;
    while (head) {
        Node *next = head->next;   // remember the rest
        head->next = prev;         // turn this arrow around
        prev = head;
        head = next;
    }
    return prev;                   // the old tail is the new head
}

int main(void) {
    Node c = {3, NULL}, b = {2, &c}, a = {1, &b};
    for (Node *p = reverse_list(&a); p; p = p->next) printf("%d ", p->v);
    printf("\n");                  // 3 2 1
    return 0;
}
~~~
O(n) time, O(1) extra memory. Say both out loud.

Explain your memory reasoning out loud and test with empty strings and edge values.`,
        m: ['Mixing up const int * and int * const.', 'Forgetting the empty-string case.', 'Not mentioning undefined behaviour risks.'],
        s: 'Know pointers, memory, const, static/extern/volatile, UB and bit tricks; practise string and list exercises out loud.',
        q: [
          { k: 'mc', q: 'In «int *const p», what is constant?', o: ['The pointer itself', 'The int it points to', 'Both', 'Neither'], a: 0, e: 'Read right to left: p is a const pointer to int.' },
          {
            k: 'out',
            code: R`unsigned x = 12;
printf("%u\n", x & (x - 1));`,
            o: ['8', '12', '0', '4'],
            a: 0,
            e: '12 = 1100, 11 = 1011, AND = 1000 = 8 (clears the lowest set bit).'
          },
          { k: 'mc', q: 'Where do local (automatic) variables live?', o: ['On the stack', 'On the heap', 'In the CPU cache only', 'On disk'], a: 0, e: 'Automatic storage is typically the stack.' },
          {
            k: 'bug',
            code: R`size_t my_strlen(const char *s) {
    size_t n = 0;
    while (s[n] != '\0') n++;
    return n + 1;
}`,
            a: 4,
            e: 'The length does not include the terminator; n is already correct.',
            fix: '    return n;'
          },
          { k: 'fill', q: 'Tell the compiler a hardware register may change at any time.', code: '___ uint32_t *status_reg;', a: ['volatile'], e: 'volatile forces every read and write to really happen.' },
          {
            k: 'out',
            code: R`unsigned x = 0xB4;
int n = 0;
while (x) { n += x & 1; x >>= 1; }
printf("%d\n", n);`,
            o: ['4', '3', '5', '180'],
            a: 0,
            e: '0xB4 is 1011 0100 in binary, which has four set bits.'
          }
        ],
        p: { task: 'Implement «size_t my_strlen(const char *s)» and explain its complexity.' }
      },
      {
        t: 'Capstone: a chess move generator in C',
        b: R`
Time to put everything together. Your capstone is a **move generator**: given a position, list every legal move. It is the heart of every chess engine and uses everything from this course — arrays, structs, bits, recursion, testing and performance.

### Step 1: represent the board
Start simple: 64 squares, index «sq = rank * 8 + file», with a char per square («'.'» for empty, uppercase for White, lowercase for Black). Later, switch to bitboards for speed.

### Step 2: generate piece moves
Leapers (knight, king) use fixed offsets; sliders (bishop, rook, queen) walk in a direction until blocked. Check the board edges by working with file and rank, not raw indexes:

~~~c
#include <stdio.h>

static const int KNIGHT[8][2] = {{1,2},{2,1},{2,-1},{1,-2},{-1,-2},{-2,-1},{-2,1},{-1,2}};

int knight_moves(int file, int rank, int out[8]) {
    int n = 0;
    for (int i = 0; i < 8; i++) {
        int f = file + KNIGHT[i][0], r = rank + KNIGHT[i][1];
        if (f >= 0 && f < 8 && r >= 0 && r < 8) out[n++] = r * 8 + f;
    }
    return n;
}

int main(void) {
    int moves[8];
    printf("%d %d\n", knight_moves(0, 0, moves), knight_moves(3, 3, moves)); // 2 8
    int n = knight_moves(6, 0, moves);                                       // knight on g1
    for (int i = 0; i < n; i++) printf("%c%d ", 'a' + moves[i] % 8, moves[i] / 8 + 1);
    printf("\n");                                                            // h3 e2 f3
    return 0;
}
~~~

### Step 3: legality and perft
A move is legal if it does not leave your own king in check: make the move, test for attacks on the king, then undo it. To **test** a move generator, programmers use **perft**: count all leaf positions to a fixed depth and compare with published numbers. From the starting position: depth 1 → 20, depth 2 → 400, depth 3 → 8,902, depth 4 → 197,281.

~~~c
/* Sketch: perft is a short recursive function. */
unsigned long long perft(Position *pos, int depth) {
    if (depth == 0) return 1;
    Move list[256];
    int n = generate_legal(pos, list);
    unsigned long long nodes = 0;
    for (int i = 0; i < n; i++) {
        make_move(pos, list[i]);
        nodes += perft(pos, depth - 1);
        undo_move(pos, list[i]);
    }
    return nodes;
}
~~~

### Step 4: make it professional
- Split into modules: «board.c», «movegen.c», «fen.c» (parse positions in FEN), «perft.c».
- A CMake build, unit tests for each piece, and perft tests in CI under ASan and UBSan.
- Profile with perf or Instruments, then try bitboards and compare speed.
- Stretch goals: a tiny minimax search and the UCI protocol, so GUIs like Cute Chess can play against it.

Like a king walk in the endgame, take it one safe square at a time — and enjoy it. Checkmate!`,
        m: ['Computing moves with raw indexes («sq + 17») and wrapping from the h-file to the a-file.', 'Skipping perft tests, so subtle bugs in castling or en passant stay hidden.', 'Optimising with bitboards before the simple version is correct.'],
        s: 'Build a move generator: a 64-square board, offset tables for leapers, rays for sliders, legality by make/test/undo, and perft to verify against known counts. Then modularise, test in CI and profile.',
        q: [
          {
            k: 'out',
            code: R`#include <stdio.h>

int king_moves(int file, int rank) {
    int n = 0;
    for (int df = -1; df <= 1; df++)
        for (int dr = -1; dr <= 1; dr++) {
            if (df == 0 && dr == 0) continue;
            int f = file + df, r = rank + dr;
            if (f >= 0 && f < 8 && r >= 0 && r < 8) n++;
        }
    return n;
}

int main(void) {
    printf("%d %d %d\n", king_moves(0, 0), king_moves(0, 4), king_moves(4, 4));
    return 0;
}`,
            o: ['3 5 8', '3 3 8', '8 8 8', '2 5 8'],
            a: 0,
            e: 'A corner king has 3 moves, an edge king 5, and a central king 8.'
          },
          { k: 'mc', q: 'What does a perft test count?', o: ['Leaf positions reachable at a fixed depth', 'The best move', 'Time per move', 'Pieces on the board'], a: 0, e: 'Matching published perft counts shows the generator is correct.' },
          { k: 'fill', q: 'Convert file and rank (0-7) into a square index.', code: 'int sq = rank * ___ + file;', a: ['8'], e: 'Each rank holds 8 squares.' },
          {
            k: 'bug',
            code: R`int rook_moves_right(const char *board, int file, int rank) {
    int n = 0;
    for (int f = file + 1; f <= 8; f++) {
        if (board[rank * 8 + f] != '.') break;
        n++;
    }
    return n;
}`,
            a: 3,
            e: 'Files run 0 to 7, so f <= 8 reads the first square of the next rank (or past the board).',
            fix: '    for (int f = file + 1; f < 8; f++) {'
          },
          { k: 'mc', q: 'How many legal moves does White have in the starting position?', o: ['20', '16', '32', '40'], a: 0, e: '16 pawn moves plus 4 knight moves: perft(1) = 20.' },
          {
            k: 'out',
            code: R`int sq = 28;
printf("%c%d\n", 'a' + sq % 8, sq / 8 + 1);`,
            o: ['e4', 'd4', 'e3', 'd5'],
            a: 0,
            e: '28 % 8 = 4 (the e-file) and 28 / 8 = 3, so rank 4.'
          }
        ],
        p: {
          task: 'Extend the generator with sliding pieces: write «int slide(const char *board, int sq, int df, int dr, int out[])» that walks one direction, stops at the edge, includes an enemy piece as a capture, and stops before a friendly one. Use it for bishop, rook and queen.',
          code: R`#include <ctype.h>

int slide(const char *board, int sq, int df, int dr, int out[]) {
    int n = 0;
    int f = sq % 8 + df, r = sq / 8 + dr;
    int white = isupper((unsigned char)board[sq]);
    while (f >= 0 && f < 8 && r >= 0 && r < 8) {
        char p = board[r * 8 + f];
        /* empty: add and continue; enemy: add and stop; friend: stop */
        (void)p; (void)white;
        f += df; r += dr;
    }
    return n;
}`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which function should replace gets()?', o: ['fgets', 'scanf("%s")', 'puts', 'getc only'], a: 0, e: 'fgets has a size limit.' },
      {
        k: 'out',
        code: R`int a[3] = {1, 2, 3};
printf("%zu\n", sizeof a / sizeof a[0]);`,
        o: ['3', '12', '4', '1'],
        a: 0,
        e: '12 bytes / 4 bytes per int = 3 elements (with 4-byte ints).'
      },
      { k: 'mc', q: 'Which tool checks C code for bugs without running it?', o: ['clang-tidy', 'clang-format', 'ctest', 'make'], a: 0, e: 'clang-tidy (like cppcheck) is a static analyser.' },
      {
        k: 'bug',
        code: R`void log_move(const char *move) {
    char line[32];
    snprintf(line, sizeof line, "move: %s\n", move);
    fprintf(stderr, line);
}`,
        a: 4,
        e: 'line contains outside data, so using it as a format string is a format-string vulnerability.',
        fix: '    fputs(line, stderr);'
      },
      { k: 'fill', q: 'Treat every warning as an error.', code: 'clang -Wall -Wextra ___ app.c', a: ['-Werror'], e: '-Werror fails the build on any warning.' },
      { k: 'mc', q: 'In semantic versioning, which number changes for a breaking API change?', o: ['MAJOR', 'MINOR', 'PATCH', 'None'], a: 0, e: 'Breaking changes require a new major version.' },
      {
        k: 'out',
        code: R`uint32_t v = 0x0A0B0C0D;
unsigned char b[4];
for (int i = 0; i < 4; i++) b[i] = (v >> (8 * i)) & 0xFF;
printf("%x %x\n", b[0], b[3]);`,
        o: ['d a', 'a d', 'c b', '0 0'],
        a: 0,
        e: 'Shifting extracts bytes lowest first: b[0] = 0x0D, b[3] = 0x0A — on any machine.'
      },
      { k: 'mc', q: 'Why might a team choose Rust over C for a new network service?', o: ['Rust prevents many memory-safety bugs at compile time', 'Rust has no compiler', 'C cannot open sockets', 'Rust programs are always smaller'], a: 0, e: 'Memory-safety bugs are the main source of C vulnerabilities.' },
      {
        k: 'bug',
        code: R`int *make_board(size_t rows, size_t cols) {
    if (cols != 0 && rows > SIZE_MAX / cols) return NULL;
    int *b = malloc(rows * cols);
    return b;
}`,
        a: 3,
        e: 'The size is in bytes, so multiply by sizeof(int) too (and check that product for overflow). calloc does both safely.',
        fix: '    int *b = calloc(rows * cols, sizeof *b);'
      },
      {
        k: 'out',
        code: R`#include <stdio.h>
#include <stdlib.h>

typedef struct N { int v; struct N *next; } N;

int main(void) {
    N c = {3, NULL}, b = {2, &c}, a = {1, &b};
    N *prev = NULL, *cur = &a;
    while (cur) { N *nx = cur->next; cur->next = prev; prev = cur; cur = nx; }
    printf("%d %d\n", prev->v, prev->next->v);
    return 0;
}`,
        o: ['3 2', '1 2', '3 1', '2 3'],
        a: 0,
        e: 'After reversal the list is 3 → 2 → 1.'
      },
      { k: 'fill', q: 'The C99 header with printf macros such as PRIu64.', code: '#include <___>', a: ['inttypes.h'], e: 'inttypes.h provides portable format specifiers for stdint types.' },
      { k: 'mc', q: 'A CI job builds and tests but the test binary always returns 0. What is the risk?', o: ['Failures never turn the build red', 'The build is slower', 'Tests run twice', 'Nothing'], a: 0, e: 'CI reads the exit code.' },
      {
        k: 'out',
        code: R`int n = 0;
for (int f = 0; f < 8; f++)
    for (int r = 0; r < 8; r++)
        if ((f + r) % 2 == 0) n++;
printf("%d\n", n);`,
        o: ['32', '64', '16', '31'],
        a: 0,
        e: 'Exactly half of the 64 squares share one colour.'
      },
      { k: 'mc', q: 'What does «-D_FORTIFY_SOURCE=2» (with optimisation) add?', o: ['Checked versions of some library calls that catch overflows', 'Faster code', 'Debug symbols', 'C23 features'], a: 0, e: 'It is a hardening option on glibc-based systems and others.' }
    ]
  });
})();
