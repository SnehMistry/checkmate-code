/* C — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('c', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Arrays, pointers and structs',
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
        m: ['Reading or writing past the end of an array (buffer overflow).', 'Dereferencing a NULL or uninitialised pointer.', 'Using «sizeof» on an array parameter inside a function (it is just a pointer there).'],
        s: 'Arrays are fixed-size and unchecked; pointers hold addresses (& takes one, * follows one); structs group fields, accessed with . or ->.',
        q: [
          {
            k: 'out',
            code: R`int a[] = {10, 20, 30};
int *p = a;
printf("%d\n", *(p + 2));`,
            o: ['30', '20', '10', '12'],
            a: 0,
            e: 'p + 2 points at the third element.'
          },
          { k: 'mc', q: 'Which operator accesses a struct field through a pointer?', o: ['->', '.', '::', '*.'], a: 0, e: 'p->field is shorthand for (*p).field.' },
          {
            k: 'bug',
            code: R`int board[8];
for (int i = 0; i <= 8; i++) {
    board[i] = 0;
}`,
            a: 2,
            e: 'i reaches 8, writing past the end of the array.',
            fix: 'for (int i = 0; i < 8; i++) {'
          }
        ],
        p: { task: 'Define a struct Move with from and to squares (char[3] each) and print a move.' }
      },
      {
        t: 'Dynamic memory and error handling',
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
        m: ['Not checking malloc\'s return value.', 'Memory leaks (missing free).', 'Use-after-free and double free.'],
        s: 'malloc/calloc/realloc allocate heap memory and free releases it; check every return value; C reports errors with return codes and errno.',
        q: [
          { k: 'mc', q: 'What should you do right after malloc?', o: ['Check whether it returned NULL', 'Call free', 'Print the pointer', 'Nothing'], a: 0, e: 'Allocation can fail.' },
          { k: 'mc', q: 'What is a memory leak?', o: ['Allocated memory that is never freed', 'Reading uninitialised memory', 'A stack overflow', 'A slow loop'], a: 0, e: 'Leaked memory stays reserved until the program exits.' },
          { k: 'fill', q: 'Compile with AddressSanitizer.', code: 'gcc app.c -fsanitize=___', a: ['address'], e: '-fsanitize=address detects many memory errors.' }
        ],
        p: { task: 'Write code that allocates an array of n ratings, fills it, prints the average and frees it.' }
      },
      {
        t: 'Files',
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
        m: ['Not checking whether fopen returned NULL.', 'Forgetting fclose.', 'Using gets or scanf("%s") without a width limit (buffer overflows).'],
        s: 'fopen/fprintf/fgets/fclose handle files; check every call; read lines safely with fgets and a size.',
        q: [
          { k: 'mc', q: 'What does fopen return on failure?', o: ['NULL', '-1', '0 bytes', 'An exception'], a: 0, e: 'Always check for NULL.' },
          { k: 'mc', q: 'Why is fgets safer than gets?', o: ['It takes a maximum size', 'It is faster', 'It reads binary', 'It allocates memory'], a: 0, e: 'fgets will not write past the buffer.' },
          { k: 'fill', q: 'Open a file for appending.', code: 'FILE *f = fopen("log.txt", "___");', a: ['a'], e: '"a" appends.' }
        ],
        p: { task: 'Write a program that counts the lines in a text file given on the command line (argv[1]).' }
      }
    ],
    exam: [
      { k: 'mc', q: 'What does the & operator do in «&rating»?', o: ['Gets the address of rating', 'Bitwise AND', 'Logical AND', 'Dereferences'], a: 0, e: 'Unary & takes an address.' },
      { k: 'mc', q: 'Every successful malloc should be matched by…', o: ['one free', 'two frees', 'a realloc', 'nothing'], a: 0, e: 'Exactly one free.' }
    ]
  });
})();
