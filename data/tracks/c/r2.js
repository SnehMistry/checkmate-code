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
«typedef struct { ... } Player;» lets you write «Player» instead of «struct Player».

### Structs are copied by value
Assigning or passing a struct copies **all** its fields. To let a function change the original, pass a pointer:

~~~c
#include <stdio.h>

typedef struct { int file, rank; } Square;

void move_up(Square *s) { s->rank++; }   // changes the caller's struct

int main(void) {
    Square a = {5, 2};       // e2
    Square b = a;            // a full copy
    move_up(&a);
    printf("%d%d %d%d\n", a.file, a.rank, b.file, b.rank);   // 53 52
    return 0;
}
~~~`,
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
          },
          {
            k: 'out',
            code: R`struct P { int r; };
struct P a = {1500};
struct P b = a;
b.r = 1600;
printf("%d %d\n", a.r, b.r);`,
            o: ['1500 1600', '1600 1600', '1500 1500', '1600 1500'],
            a: 0,
            e: 'Struct assignment copies the fields; changing b does not touch a.'
          },
          { k: 'fill', q: 'Make p point to the variable «king_sq».', code: 'int *p = ___king_sq;', a: ['&'], e: 'The address-of operator «&».' },
          {
            k: 'out',
            code: R`int x = 5;
int *p = &x;
*p += 2;
printf("%d %d\n", x, *p);`,
            o: ['7 7', '5 7', '7 5', '5 5'],
            a: 0,
            e: 'p points at x, so changing *p changes x.'
          }
        ],
        p: { task: 'Define a struct Move with from and to squares (char[3] each) and print a move.' }
      },
      {
        t: 'Pointers in depth',
        b: R`
Pointers are C's most powerful piece — and the one that blunders most often. Let's study them properly.

### Pointer arithmetic
Adding 1 to a pointer moves it to the **next element**, not the next byte. The compiler multiplies by the element size for you. Subtracting two pointers into the same array gives the number of elements between them.

~~~c
#include <stdio.h>

int main(void) {
    int ranks[] = {1, 2, 3, 4, 5, 6, 7, 8};
    int *first = ranks;
    int *last = ranks + 7;
    printf("%d %d\n", *first, *last);       // 1 8
    printf("%td\n", last - first);          // 7 (elements apart)

    for (int *p = ranks; p < ranks + 8; p++) {
        *p *= 10;                           // walk the array with a pointer
    }
    printf("%d\n", ranks[3]);               // 40
    return 0;
}
~~~

### NULL
«NULL» is a pointer to nothing. Use it to mean "no value", and **check before dereferencing**: reading through «NULL» crashes the program (it is undefined behaviour).

### const and pointers
- «const int *p» — you cannot change the int through p (read-only view).
- «int *const p» — p itself cannot be pointed elsewhere.
Use «const» on parameters you only read: «int count(const int *a, size_t n)».

### Pointers to pointers
A function that must change *which address* a caller's pointer holds needs a pointer to that pointer:

~~~c
#include <stdio.h>
#include <stdlib.h>

void make_board(int **out) {           // out points at the caller's pointer
    *out = calloc(64, sizeof **out);   // write a new address into it
}

int main(void) {
    int *board = NULL;
    make_board(&board);
    if (board == NULL) return 1;
    board[63] = 7;
    printf("%d %d\n", board[0], board[63]);   // 0 7
    free(board);
    return 0;
}
~~~

### void pointers
A «void *» can hold the address of any object type. You must convert it back to a real type before using it. «malloc» returns one, and generic functions like «qsort» take them.

### Debugging basics
When a pointer program misbehaves:
- Compile with «-g -Wall -Wextra -fsanitize=address,undefined». The sanitizer stops at the exact bad line and explains it.
- Add temporary «printf» lines to print values (and «%p» for addresses) at each step.
- Make the failing case as small as possible before you hunt the cause.`,
        m: ['Dereferencing a pointer that is NULL, uninitialised or already freed.', 'Thinking «p + 1» adds one byte — it moves one whole element.', 'Changing a local copy of a pointer inside a function and expecting the caller\'s pointer to change (use a pointer to pointer).'],
        s: 'Pointer arithmetic moves by elements and pointer differences count elements. Check for NULL, use const for read-only views, use pointers to pointers to change a caller\'s pointer, and debug with sanitizers and printf.',
        q: [
          {
            k: 'out',
            code: R`int a[] = {5, 10, 15, 20};
int *p = a + 1;
p++;
printf("%d %td\n", *p, p - a);`,
            o: ['15 2', '10 1', '15 8', '20 3'],
            a: 0,
            e: 'p starts at a[1], moves to a[2] (15), which is 2 elements after a.'
          },
          { k: 'mc', q: 'With «const int *p», what can you NOT do?', o: ['Change the int through p («*p = 5»)', 'Point p at another int', 'Read «*p»', 'Compare p with NULL'], a: 0, e: 'The pointed-to data is read-only through p.' },
          {
            k: 'bug',
            code: R`int *find(int *a, int n, int x) {
    for (int i = 0; i < n; i++)
        if (a[i] == x) return &a[i];
    return NULL;
}
// in main:
int v[] = {1, 2, 3};
int *hit = find(v, 3, 9);
printf("%d\n", *hit);`,
            a: 9,
            e: 'find returns NULL when the value is missing, and dereferencing NULL is undefined behaviour. Check first.',
            fix: 'if (hit) printf("%d\\n", *hit);'
          },
          { k: 'fill', q: 'Declare a parameter that lets the function change the caller\'s int pointer.', code: 'void reset(int ___out);', a: ['**'], e: 'A pointer to a pointer to int.' },
          {
            k: 'out',
            code: R`char s[] = "rook";
char *p = s;
while (*p) p++;
printf("%td\n", p - s);`,
            o: ['4', '5', '3', '0'],
            a: 0,
            e: 'p stops on the terminating «\'\\0\'», four characters after the start.'
          },
          { k: 'mc', q: 'Which compiler flag catches out-of-bounds and use-after-free errors at run time?', o: ['-fsanitize=address', '-O3', '-std=c17', '-lm'], a: 0, e: 'AddressSanitizer instruments memory accesses.' }
        ],
        p: { task: 'Write «void swap(int *a, int *b)» and «void min_max(const int *v, size_t n, int *lo, int *hi)», then test both from main.' }
      },
      {
        t: 'Strings and <string.h>',
        b: R`
A C string is a «char» array ending in «'\0'». The functions in «<string.h>» all rely on that terminator.

~~~c
#include <stdio.h>
#include <string.h>

int main(void) {
    char name[32] = "Magnus";
    printf("%zu\n", strlen(name));            // 6 (not counting '\0')

    strcat(name, " C.");                      // append (must fit!)
    printf("%s\n", name);                     // Magnus C.

    char copy[32];
    strcpy(copy, name);                       // copy (must fit!)
    printf("%d\n", strcmp(copy, name) == 0);  // 1 — equal text

    printf("%d\n", strcmp("e4", "d4") > 0);   // 1 — "e4" sorts after "d4"
    char *dot = strchr(name, '.');            // find a character
    if (dot) printf("dot at %td\n", dot - name);   // dot at 8
    return 0;
}
~~~

### Useful functions
- «strlen(s)» — length without the terminator.
- «strcmp(a, b)» — negative, 0 or positive, like a dictionary order.
- «strncmp(a, b, n)» — compare only the first n characters.
- «strcpy», «strcat» — copy and append, **no bounds checking**.
- «strchr», «strstr» — find a character or a substring (return NULL if missing).
- «memcpy», «memset» — copy or fill raw bytes.

### Safer building with snprintf
«snprintf» never writes more than the size you give, and always adds «'\0'»:

~~~c
#include <stdio.h>

int main(void) {
    char move[8];
    snprintf(move, sizeof move, "%c%d%c%d", 'e', 2, 'e', 4);
    printf("%s\n", move);                     // e2e4

    char tiny[4];
    int needed = snprintf(tiny, sizeof tiny, "%s", "Queen");
    printf("%s %d\n", tiny, needed);          // Que 5  (truncated, but safe)
    return 0;
}
~~~

### Characters with <ctype.h>
«isdigit», «isalpha», «isupper», «toupper» and «tolower» classify and convert single characters. Pass them an «unsigned char» value (or EOF) to stay safe with non-ASCII bytes.

### String literals are read-only
«char *s = "pawn";» points at a literal that you must not modify. «char s[] = "pawn";» makes a writable copy.`,
        m: ['Forgetting room for «\'\\0\'» — a 5-letter word needs 6 chars.', 'Modifying a string literal through a «char *» — undefined behaviour.', 'Using «strcpy»/«strcat» without making sure the destination is big enough.'],
        s: 'C strings are null-terminated char arrays handled by string.h: strlen, strcmp, strcpy, strcat, strchr, strstr. Prefer snprintf for building strings safely, use ctype.h for characters, and never modify a string literal.',
        q: [
          { k: 'out', code: R`printf("%zu\n", strlen("Bishop"));`, o: ['6', '7', '8', '5'], a: 0, e: 'strlen counts characters before the terminator.' },
          { k: 'mc', q: 'What does «strcmp(a, b)» return when the strings are equal?', o: ['0', '1', 'true', '-1'], a: 0, e: 'Zero means "no difference".' },
          {
            k: 'out',
            code: R`char buf[6];
snprintf(buf, sizeof buf, "%s", "Knight");
printf("%s\n", buf);`,
            o: ['Knigh', 'Knight', 'Kni', 'Error'],
            a: 0,
            e: 'With 6 bytes, snprintf writes 5 characters plus the terminator.'
          },
          {
            k: 'bug',
            code: R`char piece[5];
strcpy(piece, "queen");
printf("%s\n", piece);`,
            a: 1,
            e: '"queen" needs 6 bytes including the terminator, so strcpy overflows a 5-byte array.',
            fix: 'char piece[6];'
          },
          { k: 'fill', q: 'Find the substring "x" (a capture) inside a move.', code: 'char *hit = ___(move, "x");', a: ['strstr'], e: 'strstr searches for a substring.' },
          {
            k: 'out',
            code: R`char s[] = "nf3";
for (int i = 0; s[i]; i++) s[i] = toupper((unsigned char)s[i]);
printf("%s\n", s);`,
            o: ['NF3', 'Nf3', 'nf3', 'NF'],
            a: 0,
            e: 'toupper converts letters and leaves the digit unchanged.'
          }
        ],
        p: {
          task: 'Write «int count_char(const char *s, char c)» and use it to count the captures («x») in a game written like "exd5 Nxd5 Qxd5".',
          code: R`#include <stdio.h>

int count_char(const char *s, char c) {
    int n = 0;
    /* walk s until '\0' */
    return n;
}

int main(void) {
    printf("%d\n", count_char("exd5 Nxd5 Qxd5", 'x'));
    return 0;
}`
        }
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
Tools like **Valgrind** and compiler sanitizers («-fsanitize=address,undefined») catch memory bugs.

### Cleaning up on every path
When a function grabs several resources, a single exit point with «goto» labels is a common and accepted C idiom:

~~~c
#include <stdio.h>
#include <stdlib.h>

int load_two(void) {
    int status = -1;
    int *a = malloc(100 * sizeof *a);
    if (!a) goto done;
    int *b = malloc(100 * sizeof *b);
    if (!b) goto free_a;
    /* ... work with a and b ... */
    status = 0;
    free(b);
free_a:
    free(a);
done:
    return status;
}

int main(void) {
    printf("%d\n", load_two());   // 0 when both allocations worked
    return 0;
}
~~~`,
        m: ['Not checking malloc\'s return value.', 'Memory leaks (missing free).', 'Use-after-free and double free.'],
        s: 'malloc/calloc/realloc allocate heap memory and free releases it; check every return value; C reports errors with return codes and errno.',
        q: [
          { k: 'mc', q: 'What should you do right after malloc?', o: ['Check whether it returned NULL', 'Call free', 'Print the pointer', 'Nothing'], a: 0, e: 'Allocation can fail.' },
          { k: 'mc', q: 'What is a memory leak?', o: ['Allocated memory that is never freed', 'Reading uninitialised memory', 'A stack overflow', 'A slow loop'], a: 0, e: 'Leaked memory stays reserved until the program exits.' },
          { k: 'fill', q: 'Compile with AddressSanitizer.', code: 'gcc app.c -fsanitize=___', a: ['address'], e: '-fsanitize=address detects many memory errors.' },
          {
            k: 'out',
            code: R`int *v = calloc(4, sizeof *v);
if (!v) return 1;
v[1] = 5;
printf("%d %d\n", v[0], v[1]);
free(v);`,
            o: ['0 5', 'garbage 5', '5 5', '0 0'],
            a: 0,
            e: 'calloc zeroes the memory, so v[0] is 0.'
          },
          {
            k: 'bug',
            code: R`int n = 10;
int *moves = malloc(n);
if (!moves) return 1;
for (int i = 0; i < n; i++) moves[i] = 0;
free(moves);`,
            a: 2,
            e: 'malloc takes a size in bytes. This asks for 10 bytes, not 10 ints, so the loop writes past the end.',
            fix: 'int *moves = malloc(n * sizeof *moves);'
          },
          {
            k: 'out',
            code: R`int *a = malloc(2 * sizeof *a);
if (!a) return 1;
a[0] = 1; a[1] = 2;
int *b = realloc(a, 3 * sizeof *b);
if (!b) { free(a); return 1; }
b[2] = 3;
printf("%d%d%d\n", b[0], b[1], b[2]);
free(b);`,
            o: ['123', '003', '12garbage', '3'],
            a: 0,
            e: 'realloc keeps the old contents when it grows the block.'
          }
        ],
        p: { task: 'Write code that allocates an array of n ratings, fills it, prints the average and frees it.' }
      },
      {
        t: 'Linked lists and dynamic arrays',
        b: R`
C has no built-in list or vector, so you build them. Two shapes cover most needs.

### A growable (dynamic) array
Keep a pointer, a **length** and a **capacity**. When it is full, double the capacity with «realloc». Doubling makes adding an item cheap on average (amortised O(1)).

~~~c
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int *data;
    size_t len, cap;
} IntVec;

int vec_push(IntVec *v, int x) {
    if (v->len == v->cap) {
        size_t ncap = v->cap ? v->cap * 2 : 4;
        int *p = realloc(v->data, ncap * sizeof *p);
        if (!p) return -1;               // the old block is still valid
        v->data = p;
        v->cap = ncap;
    }
    v->data[v->len++] = x;
    return 0;
}

int main(void) {
    IntVec v = {0};                      // data NULL, len 0, cap 0
    for (int i = 1; i <= 10; i++) vec_push(&v, i * i);
    printf("%zu %zu %d\n", v.len, v.cap, v.data[9]);   // 10 16 100
    free(v.data);
    return 0;
}
~~~

Note «int *p = realloc(...)»: never write «v->data = realloc(v->data, ...)» directly, or a failure loses your only pointer to the old block.

### A singly linked list
Each **node** holds a value and a pointer to the next node. The last node points to «NULL».

~~~c
#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    char move[8];
    struct Node *next;
} Node;

Node *push_front(Node *head, const char *m) {
    Node *n = malloc(sizeof *n);
    if (!n) return head;
    snprintf(n->move, sizeof n->move, "%s", m);
    n->next = head;
    return n;                            // the new node is the new head
}

int main(void) {
    Node *head = NULL;
    head = push_front(head, "e4");
    head = push_front(head, "Nf3");
    for (Node *p = head; p; p = p->next) printf("%s ", p->move);
    printf("\n");                        // Nf3 e4

    while (head) {                       // free every node
        Node *next = head->next;
        free(head);
        head = next;
    }
    return 0;
}
~~~

### Which one?
- **Dynamic array** — fast indexing, cache-friendly, cheap to add at the end. The usual choice.
- **Linked list** — cheap to insert or remove in the middle when you already hold the node, but slow to index and scattered in memory.

Stacks (last in, first out) are easy on top of either one; a move history with undo is a perfect stack.`,
        m: ['Writing «p = realloc(p, n)» and leaking the block when realloc fails.', 'Freeing a node and then reading «node->next» — save next first.', 'Growing a dynamic array by 1 each time, which makes adding n items O(n²).'],
        s: 'Build growable arrays with data, len and cap, doubling with realloc via a temporary pointer. Linked lists chain malloc\'d nodes ending in NULL; free them carefully. Prefer dynamic arrays unless you need cheap middle insertions.',
        q: [
          { k: 'mc', q: 'Why grow a dynamic array by doubling its capacity?', o: ['Adding an item becomes O(1) on average', 'It uses less memory', 'realloc requires it', 'It keeps the array sorted'], a: 0, e: 'Copies happen rarely, so the cost averages out.' },
          {
            k: 'out',
            code: R`#include <stdio.h>

typedef struct Node { int v; struct Node *next; } Node;

int main(void) {
    Node c = {3, NULL}, b = {2, &c}, a = {1, &b};
    int sum = 0;
    for (Node *p = &a; p; p = p->next) sum += p->v;
    printf("%d\n", sum);
    return 0;
}`,
            o: ['6', '1', '3', '5'],
            a: 0,
            e: 'The loop follows a → b → c and stops at NULL: 1 + 2 + 3.'
          },
          {
            k: 'bug',
            code: R`void free_list(Node *head) {
    while (head) {
        Node *next = head->next;
        free(head);
        head = head->next;
    }
}`,
            a: 5,
            e: 'After free(head), reading head->next is a use-after-free. The next pointer was already saved, so use it.',
            fix: '        head = next;'
          },
          { k: 'fill', q: 'The last node of a linked list points to…', code: 'last->next = ___;', a: ['NULL', '0'], e: 'NULL marks the end of the list.' },
          { k: 'mc', q: 'Which structure gives O(1) access to element number i?', o: ['A dynamic array', 'A singly linked list', 'Both', 'Neither'], a: 0, e: 'A list must walk from the head, which is O(i).' },
          {
            k: 'out',
            code: R`int stack[8];
int top = 0;
stack[top++] = 1;
stack[top++] = 2;
stack[top++] = 3;
int a = stack[--top];
int b = stack[--top];
printf("%d %d %d\n", a, b, top);`,
            o: ['3 2 1', '1 2 1', '3 2 3', '2 3 1'],
            a: 0,
            e: 'A stack pops the most recent value first: 3, then 2, leaving one item.'
          }
        ],
        p: { task: 'Build a move-history stack of strings with «push», «pop» and «size» on top of a growable array, then use it to undo the last two moves.' }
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
Use «fgets» to read a line with a size limit, then parse it with «strtol» or «sscanf». Never use the removed «gets» function — it cannot limit input size.

### Binary files
«fwrite» and «fread» copy raw bytes, which is fast and compact. They return how many **items** they handled, so compare with what you asked for:

~~~c
#include <stdio.h>

typedef struct { int white, black; } Score;

int main(void) {
    Score s = {3, 2};
    FILE *f = fopen("score.bin", "wb");
    if (!f) { perror("fopen"); return 1; }
    if (fwrite(&s, sizeof s, 1, f) != 1) { perror("fwrite"); fclose(f); return 1; }
    fclose(f);

    Score back = {0, 0};
    f = fopen("score.bin", "rb");
    if (!f) { perror("fopen"); return 1; }
    if (fread(&back, sizeof back, 1, f) == 1)
        printf("%d-%d\n", back.white, back.black);   // 3-2
    fclose(f);
    return 0;
}
~~~

Binary files written this way depend on the machine (sizes, padding, byte order). For files shared between systems, prefer a text format or define the byte layout yourself.

### stdin, stdout and stderr
These three «FILE *» streams are open when the program starts. Print errors to «stderr» with «fprintf(stderr, ...)», so they are not mixed into normal output that might be piped to another program.`,
        m: ['Not checking whether fopen returned NULL.', 'Forgetting fclose.', 'Using gets or scanf("%s") without a width limit (buffer overflows).'],
        s: 'fopen/fprintf/fgets/fclose handle files; check every call; read lines safely with fgets and a size.',
        q: [
          { k: 'mc', q: 'What does fopen return on failure?', o: ['NULL', '-1', '0 bytes', 'An exception'], a: 0, e: 'Always check for NULL.' },
          { k: 'mc', q: 'Why is fgets safer than gets?', o: ['It takes a maximum size', 'It is faster', 'It reads binary', 'It allocates memory'], a: 0, e: 'fgets will not write past the buffer.' },
          { k: 'fill', q: 'Open a file for appending.', code: 'FILE *f = fopen("log.txt", "___");', a: ['a'], e: '"a" appends.' },
          { k: 'mc', q: 'Where should error messages go?', o: ['stderr', 'stdout', 'stdin', 'A file named error.txt'], a: 0, e: 'stderr keeps errors separate from normal output.' },
          {
            k: 'bug',
            code: R`FILE *f = fopen("pgn.txt", "r");
char line[128];
while (fgets(line, sizeof line, f))
    printf("%s", line);
fclose(f);`,
            a: 1,
            e: 'If the file is missing, f is NULL and fgets crashes. Check the result of fopen.',
            fix: 'FILE *f = fopen("pgn.txt", "r"); if (!f) return 1;'
          },
          {
            k: 'out',
            code: R`FILE *f = tmpfile();
if (!f) return 1;
fputs("e4\nd4\nc4\n", f);
rewind(f);
char line[16];
int n = 0;
while (fgets(line, sizeof line, f)) n++;
fclose(f);
printf("%d\n", n);`,
            o: ['3', '1', '0', '9'],
            a: 0,
            e: 'tmpfile makes a temporary file; after rewinding, fgets reads its three lines.'
          }
        ],
        p: { task: 'Write a program that counts the lines in a text file given on the command line (argv[1]).' }
      },
      {
        t: 'Parsing data: arguments, numbers and text formats',
        b: R`
Real programs read data: command-line options, numbers typed by users, CSV files of games. C gives you sharp but simple tools.

### Command-line arguments
«main» can receive the words typed after the program name. «argc» is the count and «argv» is an array of strings. «argv[0]» is the program's own name.

~~~c
#include <stdio.h>

int main(int argc, char *argv[]) {
    printf("%d arguments\n", argc - 1);
    for (int i = 1; i < argc; i++) {
        printf("argv[%d] = %s\n", i, argv[i]);
    }
    return 0;
}
~~~

~~~bash
./args e4 e5 Nf3
# 3 arguments
# argv[1] = e4 ...
~~~

### Text to numbers: strtol
«atoi» cannot report errors. «strtol» tells you where parsing stopped, so you can reject bad input:

~~~c
#include <stdio.h>
#include <stdlib.h>
#include <errno.h>

int parse_int(const char *s, long *out) {
    char *end;
    errno = 0;
    long v = strtol(s, &end, 10);         // base 10
    if (end == s || *end != '\0' || errno == ERANGE) return 0;
    *out = v;
    return 1;
}

int main(void) {
    long r;
    printf("%d\n", parse_int("1850", &r));   // 1
    printf("%ld\n", r);                      // 1850
    printf("%d\n", parse_int("18x", &r));    // 0 — stops at 'x'
    return 0;
}
~~~

### Splitting lines: sscanf and strtok
For a fixed shape such as «Carlsen,2830», «sscanf» with a **scanset** works well: «%31[^,]» means "up to 31 characters that are not a comma".

~~~c
#include <stdio.h>

int main(void) {
    const char *line = "Carlsen,2830";
    char name[32];
    int rating;
    if (sscanf(line, "%31[^,],%d", name, &rating) == 2)
        printf("%s has %d\n", name, rating);   // Carlsen has 2830
    return 0;
}
~~~

«strtok» splits a string on delimiters, but it **modifies** the string and remembers its place in hidden state, so it is not safe to use for two strings at once. POSIX offers «strtok_r» for that.

### Formats in the wild
- **CSV** — simple for numbers and names; real CSV with quoted commas needs a proper parser.
- **JSON** — C has no built-in support; projects use small libraries such as cJSON or jansson.
- **PGN** — chess games are plain text, perfect for practising with fgets and sscanf.`,
        m: ['Using «atoi», which returns 0 for both "0" and "abc".', 'Using «%s» or «%[...]» in sscanf without a width limit.', 'Calling strtok on a string literal — it writes into the string.'],
        s: 'Read options from argc/argv, convert text to numbers with strtol and check where it stopped, and split lines with sscanf scansets or strtok. Use libraries for complex formats like JSON.',
        q: [
          { k: 'mc', q: 'If you run «./app e4 e5», what is argc?', o: ['3', '2', '1', '4'], a: 0, e: 'The program name counts too: ./app, e4, e5.' },
          {
            k: 'out',
            code: R`char *end;
long v = strtol("64squares", &end, 10);
printf("%ld %s\n", v, end);`,
            o: ['64 squares', '64 64squares', '0 64squares', '64 '],
            a: 0,
            e: 'strtol reads the digits and sets end to the first character it did not use.'
          },
          {
            k: 'out',
            code: R`char name[16];
int elo = 0;
int n = sscanf("Hou,2630", "%15[^,],%d", name, &elo);
printf("%d %s %d\n", n, name, elo);`,
            o: ['2 Hou 2630', '1 Hou,2630 0', '2 Hou, 2630', '0  0'],
            a: 0,
            e: 'The scanset reads up to the comma, then %d reads the rating.'
          },
          { k: 'fill', q: 'Declare main so it receives command-line arguments.', code: 'int main(int argc, char *___[])', a: ['argv'], e: 'By convention the array is called argv.' },
          {
            k: 'bug',
            code: R`int main(int argc, char *argv[]) {
    printf("Opening %s\n", argv[1]);
    if (argc < 2) return 1;
    return 0;
}`,
            a: 2,
            e: 'argv[1] is used before checking that it exists. With no arguments it is NULL.',
            fix: '    if (argc < 2) return 1; printf("Opening %s\\n", argv[1]);'
          },
          { k: 'mc', q: 'Why is strtol preferred to atoi?', o: ['It reports where parsing stopped and range errors', 'It is shorter to type', 'It reads floats', 'It allocates memory'], a: 0, e: 'atoi cannot tell an error from a real 0.' }
        ],
        p: { task: 'Write «elo_avg» that takes ratings as command-line arguments, rejects any that are not whole numbers (using strtol) and prints their average.' }
      },
      {
        t: 'A tour of the standard library',
        b: R`
C's standard library is small, but you will use it in every program. You bring a part in with «#include <header.h>»; that is C's version of importing a module.

The headers you will use most:
- «stdio.h» — printf, scanf, files.
- «stdlib.h» — malloc/free, strtol, qsort, bsearch, abs, exit, rand.
- «string.h» — string and memory functions.
- «ctype.h» — isdigit, isalpha, toupper.
- «math.h» — sqrt, pow, fabs, floor (link with «-lm» on Linux).
- «stdint.h», «stdbool.h», «stddef.h» — exact-width integers, bool, size_t.
- «limits.h», «float.h» — the range of each type: INT_MAX, CHAR_BIT, DBL_MAX.
- «time.h» — clocks and dates.
- «assert.h», «errno.h» — checks and error codes.

~~~c
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <limits.h>
#include <ctype.h>

int main(void) {
    printf("%d\n", abs(-5));                 // 5
    printf("%.1f\n", sqrt(64.0));            // 8.0
    printf("%.0f\n", pow(2, 10));            // 1024
    printf("%d\n", INT_MAX > 2000000000);    // 1
    printf("%d\n", isdigit('7') != 0);       // 1
    printf("%c\n", tolower('Q'));            // q
    return 0;
}
~~~

### Random numbers
«rand()» returns a pseudo-random number from 0 to «RAND_MAX». Seed it once with «srand», often from the time. It is fine for games, **never** for passwords or tokens.

~~~c
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int main(void) {
    srand((unsigned)time(NULL));            // seed once
    int die = rand() % 6 + 1;               // 1..6 (slightly uneven, fine for games)
    printf("You rolled %d\n", die);

    clock_t start = clock();
    volatile long sum = 0;
    for (long i = 0; i < 10000000; i++) sum += i;
    double secs = (double)(clock() - start) / CLOCKS_PER_SEC;
    printf("Loop took %.3f s of CPU time\n", secs);
    return 0;
}
~~~

### Know what is NOT there
No lists, hash maps, regex, JSON or networking in standard C. Those come from POSIX (on Linux and macOS), the operating system, or libraries. Knowing what is missing saves you from searching for functions that do not exist.`,
        m: ['Forgetting «-lm» when linking maths functions with gcc on Linux.', 'Calling «srand» inside a loop, which can give the same number again and again.', 'Using «abs» on a long or a double — use «labs» or «fabs».'],
        s: 'Each header is a module: stdio, stdlib, string, ctype, math, limits, stdint, time, assert, errno. rand is for games only, clock measures CPU time, and standard C has no containers or networking — those come from POSIX or libraries.',
        q: [
          { k: 'mc', q: 'Which header declares malloc, qsort and strtol?', o: ['stdlib.h', 'stdio.h', 'string.h', 'memory.h'], a: 0, e: 'stdlib.h holds general utilities.' },
          { k: 'out', code: R`printf("%.1f %d\n", floor(2.7), abs(-3));`, o: ['2.0 3', '3.0 3', '2.7 -3', '2 3'], a: 0, e: 'floor rounds down to 2.0; abs gives 3.' },
          { k: 'fill', q: 'Seed the random generator from the current time.', code: '___((unsigned)time(NULL));', a: ['srand'], e: 'srand sets the starting seed for rand.' },
          {
            k: 'bug',
            code: R`#include <stdio.h>
#include <math.h>

int main(void) {
    double d = -2.5;
    printf("%.1f\n", abs(d));
    return 0;
}`,
            a: 6,
            e: 'abs takes an int (and is declared in stdlib.h). For a double use fabs from math.h.',
            fix: '    printf("%.1f\\n", fabs(d));'
          },
          { k: 'out', code: R`#include <stdio.h>
#include <limits.h>
#include <ctype.h>

int main(void) {
    printf("%d %d\n", CHAR_BIT, isalpha('3') != 0);
    return 0;
}`, o: ['8 0', '8 1', '16 0', '1 0'], a: 0, e: 'A byte has 8 bits on all mainstream systems, and «3» is not a letter.' },
          { k: 'mc', q: 'Is a hash map part of the C standard library?', o: ['No — you write one or use a library', 'Yes, in map.h', 'Yes, in stdlib.h', 'Only in C17'], a: 0, e: 'Standard C provides no container types.' }
        ],
        p: { task: 'Write a dice game: roll two dice for White and Black ten times with rand, and print who won more rolls.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'What does the & operator do in «&rating»?', o: ['Gets the address of rating', 'Bitwise AND', 'Logical AND', 'Dereferences'], a: 0, e: 'Unary & takes an address.' },
      { k: 'mc', q: 'Every successful malloc should be matched by…', o: ['one free', 'two frees', 'a realloc', 'nothing'], a: 0, e: 'Exactly one free.' },
      {
        k: 'out',
        code: R`typedef struct { int f, r; } Sq;
Sq s = {4, 4};
Sq *p = &s;
p->f += 1;
printf("%d %d\n", s.f, (*p).r);`,
        o: ['5 4', '4 4', '5 5', '4 5'],
        a: 0,
        e: 'p->f changes s.f; (*p).r is the same as p->r.'
      },
      {
        k: 'out',
        code: R`int a[] = {2, 4, 6, 8};
int *p = &a[3];
printf("%d %d\n", *(p - 1), *a);`,
        o: ['6 2', '8 2', '6 8', '4 2'],
        a: 0,
        e: 'p - 1 is a[2]; *a is the first element.'
      },
      { k: 'fill', q: 'Compare the first 2 characters of two moves.', code: 'if (___(m1, m2, 2) == 0)', a: ['strncmp', 'memcmp'], e: 'strncmp compares at most n characters.' },
      {
        k: 'bug',
        code: R`char *s = "pawn";
s[0] = 'P';
printf("%s\n", s);`,
        a: 1,
        e: 'A string literal is read-only; writing to it is undefined behaviour. Make a writable array.',
        fix: 'char s[] = "pawn";'
      },
      { k: 'mc', q: 'Why use a temporary pointer with realloc?', o: ['If realloc fails, you still have the old block to free', 'realloc requires two pointers', 'It is faster', 'To avoid a compiler warning only'], a: 0, e: 'Overwriting your only pointer with NULL leaks the old block.' },
      {
        k: 'out',
        code: R`char out[16];
int n = snprintf(out, sizeof out, "%s-%d", "Nf3", 7);
printf("%s %d\n", out, n);`,
        o: ['Nf3-7 5', 'Nf3-7 16', 'Nf3 7', 'Nf3-7 6'],
        a: 0,
        e: 'snprintf returns the number of characters written (not counting the terminator).'
      },
      { k: 'mc', q: 'Which pair of functions copies raw bytes to and from a binary file?', o: ['fwrite and fread', 'fprintf and fscanf', 'puts and gets', 'memcpy and strcpy'], a: 0, e: 'fwrite/fread work with bytes and item counts.' },
      {
        k: 'bug',
        code: R`int *v = malloc(5 * sizeof *v);
if (!v) return 1;
for (int i = 0; i < 5; i++) v[i] = i;
free(v);
free(v);`,
        a: 5,
        e: 'Freeing the same block twice (double free) is undefined behaviour and a security hole.',
        fix: 'v = NULL;'
      },
      {
        k: 'out',
        code: R`long v = strtol("  42", NULL, 10);
printf("%ld\n", v + 1);`,
        o: ['43', '421', '1', '0'],
        a: 0,
        e: 'strtol skips leading spaces and reads 42.'
      },
      { k: 'mc', q: 'What marks the end of a singly linked list?', o: ['A next pointer equal to NULL', 'A node with value 0', 'The string "END"', 'A negative length'], a: 0, e: 'Walk until p becomes NULL.' },
      { k: 'fill', q: 'The largest value an int can hold (from limits.h).', code: 'int big = ___;', a: ['INT_MAX'], e: 'INT_MAX is in limits.h.' },
      {
        k: 'out',
        code: R`char w[] = "e2e4";
w[2] = '\0';
printf("%s %zu\n", w, strlen(w));`,
        o: ['e2 2', 'e2e4 4', 'e2 4', 'e 1'],
        a: 0,
        e: 'Writing a terminator at index 2 ends the string after "e2".'
      }
    ]
  });
})();
