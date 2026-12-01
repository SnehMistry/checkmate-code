/* C — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('c', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Conditions',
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
        m: ['«=» instead of «==» in conditions.', 'Missing «break» in switch cases (fall-through).', 'Using «&» instead of «&&».'],
        s: 'if / else if / else, switch with break, and the ternary operator control flow. 0 is false; non-zero is true.',
        q: [
          {
            k: 'out',
            code: R`int x = 0;
if (x = 5) printf("yes\n"); else printf("no\n");`,
            o: ['yes', 'no', 'Error', 'Nothing'],
            a: 0,
            e: 'x = 5 assigns 5, which is non-zero (true).'
          },
          {
            k: 'out',
            code: R`int n = 2;
switch (n) {
    case 1: printf("a");
    case 2: printf("b");
    case 3: printf("c");
}
printf("\n");`,
            o: ['bc', 'b', 'abc', 'c'],
            a: 0,
            e: 'Without break, execution falls through from case 2 into case 3.'
          },
          { k: 'mc', q: 'In C, which value is false?', o: ['0', '-1', '1', '\'0\''], a: 0, e: 'Only zero is false. The character \'0\' is 48.' }
        ],
        p: { task: 'Write an if/else chain that prints "Winning", "Equal" or "Losing" for a material score.' }
      },
      {
        t: 'Loops',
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
        m: ['Off-by-one errors with «<=» on arrays.', 'Infinite loops from forgetting to update the counter.', 'Using a «;» right after for(...) — «for (...);» has an empty body!'],
        s: 'C has for, while and do-while loops with break and continue; nested loops handle grids like a chessboard.',
        q: [
          {
            k: 'out',
            code: R`int s = 0;
for (int i = 0; i < 4; i++) s += i;
printf("%d\n", s);`,
            o: ['6', '10', '4', '3'],
            a: 0,
            e: '0 + 1 + 2 + 3 = 6.'
          },
          {
            k: 'bug',
            code: R`int total = 0;
for (int i = 0; i < 3; i++);
{
    total += 1;
}
printf("%d\n", total);`,
            a: 2,
            e: 'The semicolon ends the for loop with an empty body; the block runs only once.',
            fix: 'for (int i = 0; i < 3; i++)'
          },
          { k: 'mc', q: 'Which loop checks its condition after the body?', o: ['do-while', 'while', 'for', 'none'], a: 0, e: 'do-while runs the body first.' }
        ],
        p: { task: 'Print an 8x8 board of # and . characters using nested loops.' }
      },
      {
        t: 'Functions',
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
        m: ['Calling a function before declaring it (add a prototype or define it first).', 'Returning a pointer to a local variable — it no longer exists after return.', 'Expecting a function to change an argument passed by value.'],
        s: 'Declare functions with prototypes, define them once, remember pass-by-value, and use pointers when a function must modify the caller\'s data.',
        q: [
          {
            k: 'out',
            code: R`void inc(int x) { x++; }
// in main:
int a = 1;
inc(a);
printf("%d\n", a);`,
            o: ['1', '2', '0', 'Error'],
            a: 0,
            e: 'inc gets a copy; the original is unchanged.'
          },
          {
            k: 'out',
            code: R`int counter(void) { static int n = 0; return ++n; }
// in main:
counter(); counter();
printf("%d\n", counter());`,
            o: ['3', '1', '0', '2'],
            a: 0,
            e: 'A static local keeps its value between calls.'
          },
          { k: 'fill', q: 'Pass the address of s so the function can modify it.', code: 'add_points(___s, 5);', a: ['&'], e: '& gives the address.' }
        ],
        p: { task: 'Write «int is_light_square(int file, int rank)» (a=1) returning 1 for light squares.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'What is a function prototype?', o: ['A declaration of its name, return type and parameters', 'A test version', 'A macro', 'An inline function'], a: 0, e: 'Prototypes tell the compiler how to call the function.' },
      {
        k: 'out',
        code: R`int i = 0;
while (1) { if (++i == 4) break; }
printf("%d\n", i);`,
        o: ['4', '3', '5', 'Infinite loop'],
        a: 0,
        e: 'The loop breaks when i reaches 4.'
      }
    ]
  });
})();
