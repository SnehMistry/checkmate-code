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
~~~`,
        m: ['Using sprintf without a size limit.', 'Building without warnings enabled.', 'Relying on implementation-defined behaviour without documenting it.'],
        s: 'Warnings as errors, sanitizers, fuzzing, formatters, static analysers, safe string functions and coding standards make professional C.',
        q: [
          { k: 'mc', q: 'Which is safer for formatting into a buffer?', o: ['snprintf', 'sprintf', 'gets', 'strcpy'], a: 0, e: 'snprintf takes the buffer size.' },
          { k: 'mc', q: 'What does -Werror do?', o: ['Treats warnings as errors', 'Hides errors', 'Enables debugging', 'Optimises'], a: 0, e: 'The build fails on any warning.' },
          { k: 'mc', q: 'Fuzzing means…', o: ['Feeding random/mutated inputs to find crashes', 'Formatting code', 'Profiling', 'Linking'], a: 0, e: 'Fuzzers explore weird inputs automatically.' }
        ],
        p: { task: 'Write a CMakeLists.txt sketch that builds a library and an executable with warnings enabled.' }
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
        m: ['Leaking memory on error paths.', 'Breaking the ABI in a minor release.', 'Shipping debug builds with -O0.'],
        s: 'Review for memory safety, UB and error paths; build releases with CMake; ship headers and libraries with a stable ABI.',
        q: [
          { k: 'mc', q: 'What is an ABI?', o: ['The binary interface between compiled code', 'A testing tool', 'A C keyword', 'A debugger'], a: 0, e: 'Application Binary Interface: layouts, calling conventions, symbols.' },
          { k: 'mc', q: 'Which file extension is a Linux shared library?', o: ['.so', '.a', '.exe', '.h'], a: 0, e: 'Shared object.' },
          { k: 'mc', q: 'A great C review focuses on…', o: ['Error paths and memory ownership', 'Only variable names', 'Emoji in comments', 'Line count'], a: 0, e: 'Most C bugs hide in error paths.' }
        ],
        p: { task: 'Review this idea: a function allocates two buffers and returns early if the second malloc fails. What leaks, and how do you fix it?' }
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
          { k: 'mc', q: 'Where do local (automatic) variables live?', o: ['On the stack', 'On the heap', 'In the CPU cache only', 'On disk'], a: 0, e: 'Automatic storage is typically the stack.' }
        ],
        p: { task: 'Implement «size_t my_strlen(const char *s)» and explain its complexity.' }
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
      }
    ]
  });
})();
