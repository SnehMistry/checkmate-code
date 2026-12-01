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
«if (x = 0)» assigns 0 and is always false. Compilers warn with «-Wall». Some programmers write «if (0 == x)» so a typo becomes a compile error.

### Always use braces
Without braces, «if» controls only the **next single statement**. The indentation does not matter to the compiler:

~~~c
int material = -2;
if (material > 0)
    printf("Winning\n");
    printf("Keep pressing\n");   // runs ALWAYS — it is not inside the if!
~~~

Writing «{ }» even around one line avoids this trap.`,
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
          { k: 'mc', q: 'In C, which value is false?', o: ['0', '-1', '1', '\'0\''], a: 0, e: 'Only zero is false. The character \'0\' is 48.' },
          {
            k: 'bug',
            code: R`int score = 7;
if (score == 7)
    printf("Lucky\n");
else if (score = 10)
    printf("Ten\n");`,
            a: 4,
            e: '«score = 10» assigns instead of comparing. Use «==».',
            fix: 'else if (score == 10)'
          },
          { k: 'fill', q: 'Pick between two values in one expression.', code: 'int bonus = isWhite ___ 1 : 0;', a: ['?'], e: 'The ternary operator is «condition ? a : b».' },
          {
            k: 'out',
            code: R`int m = -1;
if (m > 0)
    printf("A");
    printf("B");
printf("\n");`,
            o: ['B', 'AB', 'A', 'Nothing'],
            a: 0,
            e: 'Without braces only the first printf belongs to the if. «B» is always printed.'
          }
        ],
        p: { task: 'Write an if/else chain that prints "Winning", "Equal" or "Losing" for a material score.' }
      },
      {
        t: 'Logical operators and truth',
        b: R`
To combine conditions, C has three **logical operators**:

- «&&» — and: true only if both sides are true
- «||» — or: true if at least one side is true
- «!» — not: flips true and false

They always produce «1» (true) or «0» (false).

~~~c
#include <stdio.h>

int main(void) {
    int file = 5, rank = 9;
    int on_board = file >= 1 && file <= 8 && rank >= 1 && rank <= 8;
    printf("%d\n", on_board);          // 0  (rank 9 is off the board)

    int is_king = 1, in_check = 0;
    if (is_king && !in_check) {
        printf("Safe to castle?\n");   // printed
    }
    printf("%d %d\n", !0, !7);         // 1 0
    return 0;
}
~~~

### Short-circuit evaluation
C stops as soon as it knows the answer. For «a && b», if «a» is false, «b» is **never evaluated**. For «a || b», if «a» is true, «b» is skipped. This lets you guard dangerous checks:

~~~c
#include <stdio.h>

int main(void) {
    int games = 0, wins = 0;
    // games != 0 is checked first, so we never divide by zero
    if (games != 0 && wins / games > 0) {
        printf("Winning record\n");
    } else {
        printf("No games yet\n");      // printed
    }
    return 0;
}
~~~

### Precedence
«!» binds tightest, then comparisons, then «&&», then «||». So «a || b && c» means «a || (b && c)». Add brackets to make your intent obvious.

### Logical vs bitwise
«&&» and «||» work on truth values. «&» and «|» work on individual bits and do **not** short-circuit. «2 && 1» is «1», but «2 & 1» is «0».`,
        m: ['Using «&» or «|» where you meant «&&» or «||».', 'Writing «1 <= x <= 8» as in maths. C reads it as «(1 <= x) <= 8», which is always true.', 'Putting a check that can crash before the guard, e.g. «wins / games > 0 && games != 0».'],
        s: '«&&», «||» and «!» combine conditions and give 1 or 0. They short-circuit, so put guards first. Use brackets for clarity and do not mix them up with the bitwise «&» and «|».',
        q: [
          { k: 'out', code: R`printf("%d %d %d\n", 3 > 2 && 2 > 1, 0 || 0, !5);`, o: ['1 0 0', '1 0 1', 'true false false', '3 0 5'], a: 0, e: 'Logical operators always give 1 or 0.' },
          {
            k: 'out',
            code: R`int calls = 0;
int x = 0;
if (x != 0 && ++calls) printf("yes\n");
printf("%d\n", calls);`,
            o: ['0', '1', 'yes\n1', 'yes\n0'],
            a: 0,
            e: 'The left side is false, so «&&» short-circuits and «++calls» never runs.'
          },
          { k: 'mc', q: 'What does «1 <= x <= 8» do in C when x is 20?', o: ['It is true, because (1 <= x) gives 1, and 1 <= 8', 'It is false', 'It does not compile', 'It checks the range correctly'], a: 0, e: 'Write «x >= 1 && x <= 8» instead.' },
          { k: 'fill', q: 'True when the square is light OR the piece is a bishop.', code: 'if (light ___ isBishop)', a: ['||'], e: '«||» is logical or.' },
          {
            k: 'bug',
            code: R`int rank = 9;
if (rank < 1 && rank > 8)
    printf("off the board\n");
else
    printf("on the board\n");`,
            a: 2,
            e: 'No number is both below 1 and above 8, so the condition is never true and rank 9 is reported as on the board. Use «||».',
            fix: 'if (rank < 1 || rank > 8)'
          },
          { k: 'mc', q: 'In «a || b», when is b NOT evaluated?', o: ['When a is true', 'When a is false', 'Never — both always run', 'When b is a function call'], a: 0, e: 'If a is already true, the result is true no matter what b is.' }
        ],
        p: {
          task: 'Write «int knight_can_land(int file, int rank)» that returns 1 only when both values are between 1 and 8. Test it with a few squares.',
          code: R`#include <stdio.h>

int knight_can_land(int file, int rank) {
    return 0; /* replace with a condition using && */
}

int main(void) {
    printf("%d %d\n", knight_can_land(1, 8), knight_can_land(0, 3));
    return 0;
}`
        }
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
~~~

A «for» loop has three parts: **start**; **condition**; **step**. A «while» loop only has a condition, so you update the variable yourself. A «do-while» checks the condition *after* the body, so the body runs at least once.

### Nested loops
A loop inside a loop is perfect for a grid like a chessboard:

~~~c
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
          { k: 'mc', q: 'Which loop checks its condition after the body?', o: ['do-while', 'while', 'for', 'none'], a: 0, e: 'do-while runs the body first.' },
          {
            k: 'out',
            code: R`int n = 10;
do {
    printf("%d\n", n);
} while (n < 5);`,
            o: ['10', 'Nothing', '10\n11\n12', '5'],
            a: 0,
            e: 'The body runs once before the condition is checked; 10 < 5 is false so it stops.'
          },
          { k: 'fill', q: 'Count down from 8 to 1.', code: 'for (int r = 8; r >= 1; ___)', a: ['r--', '--r', 'r -= 1', 'r = r - 1'], e: 'Each step must make r smaller.' },
          {
            k: 'out',
            code: R`for (int r = 0; r < 2; r++) {
    for (int f = 0; f < 3; f++) printf("*");
    printf("\n");
}`,
            o: ['***\n***', '**\n**\n**', '******', '***'],
            a: 0,
            e: 'The outer loop runs 2 times; each time the inner loop prints 3 stars.'
          }
        ],
        p: { task: 'Print an 8x8 board of # and . characters using nested loops.' }
      },
      {
        t: 'Loop control: break, continue and patterns',
        b: R`
Most loops follow a handful of **patterns**. Recognise them and many problems become easy.

### break and continue
- «break» jumps out of the innermost loop (or switch) immediately.
- «continue» skips the rest of this pass and goes on to the next one.

~~~c
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 10; i++) {
        if (i % 2 == 0) continue;   // skip even numbers
        if (i > 7) break;           // stop completely after 7
        printf("%d ", i);
    }
    printf("\n");                   // 1 3 5 7
    return 0;
}
~~~

### The four classic patterns
1. **Counting** — how many items match? Start a counter at 0 and add 1.
2. **Summing** — start a total at 0 and add each value.
3. **Finding the best** — keep the best so far, update when you see a better one.
4. **Searching** — stop with «break» when you find what you want.

~~~c
#include <stdio.h>

int main(void) {
    int ratings[] = {1500, 2100, 1800, 2400, 1950};
    int n = 5;
    int strong = 0, total = 0, best = ratings[0], found = -1;

    for (int i = 0; i < n; i++) {
        if (ratings[i] >= 2000) strong++;          // counting
        total += ratings[i];                       // summing
        if (ratings[i] > best) best = ratings[i];  // best so far
    }
    for (int i = 0; i < n; i++) {
        if (ratings[i] == 1800) { found = i; break; }  // searching
    }
    printf("%d strong, average %d, best %d, 1800 at %d\n",
           strong, total / n, best, found);
    // 2 strong, average 1950, best 2400, 1800 at 2
    return 0;
}
~~~

### Breaking out of nested loops
«break» only leaves the **inner** loop. To stop both, use a flag variable checked by the outer loop, or put the loops in a function and «return».

### Loops that wait for good input
A «while (1)» loop with a «break» is a common way to keep asking until something is valid.`,
        m: ['Expecting «break» to leave every nested loop at once — it only leaves the innermost one.', 'Starting a "best so far" variable at 0 when all values could be negative; start with the first element instead.', 'Putting «continue» in a while loop before the counter update, creating an infinite loop.'],
        s: 'break leaves the innermost loop and continue skips to the next pass. Most loops count, sum, find the best or search; learn these patterns and the flag trick for nested loops.',
        q: [
          {
            k: 'out',
            code: R`for (int i = 0; i < 6; i++) {
    if (i == 2) continue;
    if (i == 4) break;
    printf("%d", i);
}
printf("\n");`,
            o: ['013', '0123', '01345', '01'],
            a: 0,
            e: '2 is skipped by continue; at 4 the loop stops.'
          },
          {
            k: 'out',
            code: R`int v[] = {4, -2, 9, -7, 3};
int neg = 0;
for (int i = 0; i < 5; i++) if (v[i] < 0) neg++;
printf("%d\n", neg);`,
            o: ['2', '3', '-9', '5'],
            a: 0,
            e: 'The counting pattern: -2 and -7 are negative.'
          },
          { k: 'mc', q: 'Inside two nested loops, what does «break» in the inner loop do?', o: ['Leaves only the inner loop', 'Leaves both loops', 'Ends the program', 'Restarts the outer loop'], a: 0, e: 'break affects only the innermost enclosing loop.' },
          {
            k: 'bug',
            code: R`int v[] = {-5, -2, -9};
int best = 0;
for (int i = 0; i < 3; i++)
    if (v[i] > best) best = v[i];
printf("%d\n", best);   // should print -2`,
            a: 2,
            e: 'Starting at 0 means no negative value is ever bigger, so it prints 0. Start with the first element.',
            fix: 'int best = v[0];'
          },
          { k: 'fill', q: 'Skip the rest of this pass and go to the next one.', code: 'if (square_is_empty) ___;', a: ['continue'], e: '«continue» jumps to the next iteration.' },
          { k: 'mc', q: 'Which pattern finds the highest rating in a list?', o: ['Keep the best so far and update it', 'Count the items', 'Use continue on every item', 'Sum the items'], a: 0, e: 'Compare each item with the best seen so far.' }
        ],
        p: {
          task: 'Given an array of move times in seconds, print how many moves took over 60 seconds, the total time and the slowest move.',
          code: R`#include <stdio.h>

int main(void) {
    int times[] = {12, 75, 30, 120, 5, 64};
    int n = 6;
    /* count, total and slowest */
    return 0;
}`
        }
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
Local variables vanish when a function returns. A «static» local keeps its value between calls. A «static» function is private to its file.

### void
A function that returns nothing has return type «void». A function that takes nothing should say «(void)» in its parameter list:

~~~c
#include <stdio.h>

void print_banner(void) {
    printf("== Checkmate Code ==\n");
}

double average(int total, int count) {
    return count == 0 ? 0.0 : (double)total / count;
}

int main(void) {
    print_banner();
    printf("%.1f\n", average(7, 2));   // 3.5
    return 0;
}
~~~`,
        m: ['Calling a function before declaring it (add a prototype or define it first).', 'Returning a pointer to a local variable — it no longer exists after return.', 'Expecting a function to change an argument passed by value.'],
        s: 'Declare functions with prototypes, define them once, remember pass-by-value, and use pointers when a function must modify the caller\'s data.',
        q: [
          {
            k: 'out',
            code: R`#include <stdio.h>

void inc(int x) { x++; }

int main(void) {
    int a = 1;
    inc(a);
    printf("%d\n", a);
    return 0;
}`,
            o: ['1', '2', '0', 'Error'],
            a: 0,
            e: 'inc gets a copy; the original is unchanged.'
          },
          {
            k: 'out',
            code: R`#include <stdio.h>

int counter(void) { static int n = 0; return ++n; }

int main(void) {
    counter(); counter();
    printf("%d\n", counter());
    return 0;
}`,
            o: ['3', '1', '0', '2'],
            a: 0,
            e: 'A static local keeps its value between calls.'
          },
          { k: 'fill', q: 'Pass the address of s so the function can modify it.', code: 'add_points(___s, 5);', a: ['&'], e: '& gives the address.' },
          {
            k: 'bug',
            code: R`int square(int x) {
    int result = x * x;
}`,
            a: 2,
            e: 'The function promises an int but never returns one. Using its result is undefined behaviour.',
            fix: '    return x * x;'
          },
          { k: 'mc', q: 'What return type does a function have when it gives nothing back?', o: ['void', 'int', 'null', 'empty'], a: 0, e: '«void» means "no value".' },
          {
            k: 'out',
            code: R`#include <stdio.h>

int twice(int x) { return x * 2; }
int add1(int x) { return x + 1; }

int main(void) {
    printf("%d\n", twice(add1(3)));
    return 0;
}`,
            o: ['8', '7', '6', '4'],
            a: 0,
            e: 'add1(3) is 4, then twice(4) is 8.'
          }
        ],
        p: { task: 'Write «int is_light_square(int file, int rank)» (a=1) returning 1 for light squares.' }
      },
      {
        t: 'Scope and lifetime',
        b: R`
**Scope** is *where* in the code a name can be used. **Lifetime** is *how long* the variable exists while the program runs.

### Block scope
A variable declared inside «{ }» exists only inside that block. A «for» loop's counter lives only inside the loop.

~~~c
#include <stdio.h>

int main(void) {
    int total = 0;
    for (int i = 0; i < 3; i++) {
        int bonus = i * 10;      // new each pass
        total += bonus;
    }
    // printf("%d", i);          // error: i does not exist here
    // printf("%d", bonus);      // error: bonus does not exist here
    printf("%d\n", total);       // 30
    return 0;
}
~~~

### Shadowing
An inner variable with the same name **hides** the outer one. This is legal but confusing, so avoid it.

~~~c
#include <stdio.h>

int moves = 100;                 // global: file scope, lives for the whole program

void show(void) {
    printf("global %d\n", moves);
}

int main(void) {
    int moves = 5;               // local: hides the global inside main
    {
        int moves = 1;           // hides the local one inside this block
        printf("inner %d\n", moves);   // inner 1
    }
    printf("local %d\n", moves);       // local 5
    show();                            // global 100
    return 0;
}
~~~

### Storage durations
- **Automatic** — ordinary locals. Created when the block starts, gone when it ends. Not initialised for you.
- **Static** — globals and «static» locals. Exist for the whole run and start at zero if you do not initialise them.
- **Allocated** — memory from «malloc», which lives until you «free» it (next rank).

### Why avoid globals?
Any function can change a global, so bugs are hard to trace. Pass values as parameters instead and keep globals for true constants.`,
        m: ['Using a loop counter after the loop when it was declared in the «for» header.', 'Shadowing a variable by accident and changing the wrong one.', 'Returning the address of a local variable — its lifetime has ended.'],
        s: 'Scope decides where a name is visible; lifetime decides how long it exists. Locals live in their block, globals and static variables live for the whole run and start at zero, and inner names can shadow outer ones.',
        q: [
          {
            k: 'out',
            code: R`int x = 1;
{
    int x = 2;
    printf("%d ", x);
}
printf("%d\n", x);`,
            o: ['2 1', '2 2', '1 1', '1 2'],
            a: 0,
            e: 'The inner x shadows the outer one only inside its block.'
          },
          { k: 'mc', q: 'What value does a global int start with if you do not initialise it?', o: ['0', 'Garbage', '-1', 'It must be initialised or it will not compile'], a: 0, e: 'Static-storage variables are zero-initialised.' },
          {
            k: 'bug',
            code: R`int sum = 0;
for (int i = 1; i <= 3; i++) {
    sum += i;
}
printf("%d %d\n", sum, i);`,
            a: 5,
            e: '«i» only exists inside the loop, so this does not compile.',
            fix: 'printf("%d\\n", sum);'
          },
          { k: 'fill', q: 'Make this local keep its value between calls.', code: '___ int games_played = 0;', a: ['static'], e: 'A static local has static lifetime.' },
          {
            k: 'out',
            code: R`#include <stdio.h>

int level;

void up(void) { level++; }

int main(void) {
    up(); up(); up();
    printf("%d\n", level);
    return 0;
}`,
            o: ['3', '0', '1', 'Garbage'],
            a: 0,
            e: 'The global starts at 0 and each call adds 1.'
          },
          { k: 'mc', q: 'When does an automatic (ordinary local) variable stop existing?', o: ['When its block ends', 'When the program ends', 'When free is called', 'Never'], a: 0, e: 'Automatic storage ends with the enclosing block.' }
        ],
        p: { task: 'Write a function «int next_move_number(void)» that returns 1, 2, 3, … on successive calls without using a global variable.' }
      },
      {
        t: 'Arrays: rows of values',
        b: R`
An **array** stores several values of the same type side by side. Think of a rank on the board: eight squares in a row, numbered from 0.

~~~c
#include <stdio.h>

int main(void) {
    int values[6] = {1, 3, 3, 5, 9, 0};   // P N B R Q K
    printf("%d\n", values[4]);            // 9 (indexes start at 0)
    values[5] = 100;                      // change an element

    int sum = 0;
    for (int i = 0; i < 6; i++) sum += values[i];
    printf("%d\n", sum);                  // 121

    int zeros[8] = {0};                   // all eight are 0
    printf("%d\n", zeros[7]);             // 0
    return 0;
}
~~~

### Length with sizeof
«sizeof array» is the size in bytes. Divide by the size of one element to get the count — but only where the array was declared:

~~~c
int moves[] = {10, 20, 30, 40};
size_t n = sizeof moves / sizeof moves[0];   // 4
~~~

### Bounds are not checked
C will not stop you from reading «values[6]» or «values[-1]». That is **undefined behaviour**: it may crash, print garbage or silently corrupt other data. Valid indexes are «0» to «n - 1».

### Two-dimensional arrays
An 8×8 board is an array of 8 rows, each holding 8 values:

~~~c
#include <stdio.h>

int main(void) {
    char board[8][8];
    for (int r = 0; r < 8; r++)
        for (int f = 0; f < 8; f++)
            board[r][f] = '.';
    board[0][4] = 'K';          // white king on e1
    board[7][4] = 'k';          // black king on e8
    for (int r = 7; r >= 0; r--) {
        for (int f = 0; f < 8; f++) putchar(board[r][f]);
        putchar('\n');
    }
    return 0;
}
~~~

### Arrays and functions
When you pass an array to a function, the function receives a pointer to the first element, so it **can** change the caller's array. Always pass the length too: «int sum(const int a[], int n)».`,
        m: ['Using index «n» on an array of size n — the last valid index is «n - 1».', 'Using «sizeof» on an array parameter inside a function, which gives the size of a pointer.', 'Trying to copy an array with «=»; copy element by element or use «memcpy».'],
        s: 'Arrays hold a fixed number of same-type values indexed from 0. Get the length with sizeof where the array is declared, never go out of bounds, use 2D arrays for grids, and pass the length along with an array.',
        q: [
          { k: 'out', code: R`int a[5] = {2, 4, 6};
printf("%d %d\n", a[2], a[4]);`, o: ['6 0', '6 6', '4 0', '6 garbage'], a: 0, e: 'Missing initialisers are set to 0, so a[3] and a[4] are 0.' },
          { k: 'mc', q: 'What are the valid indexes of «int board[8]»?', o: ['0 to 7', '1 to 8', '0 to 8', '1 to 7'], a: 0, e: 'Indexes start at 0 and end at size - 1.' },
          { k: 'fill', q: 'Number of elements in the array «r».', code: 'size_t n = sizeof r / sizeof ___;', a: ['r[0]', '*r', '(r[0])'], e: 'Divide total bytes by the bytes of one element.' },
          {
            k: 'bug',
            code: R`int sq[3] = {1, 2, 3};
int total = 0;
for (int i = 1; i <= 3; i++)
    total += sq[i];
printf("%d\n", total);`,
            a: 3,
            e: 'The loop skips sq[0] and reads sq[3], which is out of bounds.',
            fix: 'for (int i = 0; i < 3; i++)'
          },
          {
            k: 'out',
            code: R`int g[2][3] = {{1, 2, 3}, {4, 5, 6}};
printf("%d %d\n", g[1][0], g[0][2]);`,
            o: ['4 3', '2 3', '4 6', '1 6'],
            a: 0,
            e: 'g[1][0] is the first value of the second row; g[0][2] is the last value of the first row.'
          },
          {
            k: 'out',
            code: R`#include <stdio.h>

void clear(int a[], int n) {
    for (int i = 0; i < n; i++) a[i] = 0;
}

int main(void) {
    int b[3] = {7, 8, 9};
    clear(b, 3);
    printf("%d\n", b[1]);
    return 0;
}`,
            o: ['0', '8', '7', 'Error'],
            a: 0,
            e: 'The function gets a pointer to the caller\'s array, so it changes the original.'
          }
        ],
        p: { task: 'Store the 8 ratings of a team in an array, then print the average, the highest and the index of the lowest.' }
      },
      {
        t: 'Problem solving step by step',
        b: R`
Good programmers do not start by typing. Like a strong player who looks at the position first, they **think**, then move.

### A simple method
1. **Understand** — what goes in, what comes out? Write two or three examples by hand.
2. **Plan** — describe the steps in plain words (pseudocode).
3. **Code** — one small piece at a time, compiling often.
4. **Test** — try normal cases and edge cases (0, 1, negative, the biggest value).

### Example: is a number prime?
*Understand:* 7 → yes, 8 → no, 1 → no, 2 → yes.
*Plan:* numbers below 2 are not prime. Try each divisor «d» from 2 while «d * d <= n». If one divides evenly, it is not prime.

~~~c
#include <stdio.h>
#include <stdbool.h>

bool is_prime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}

int main(void) {
    for (int n = 1; n <= 20; n++) {
        if (is_prime(n)) printf("%d ", n);
    }
    printf("\n");             // 2 3 5 7 11 13 17 19
    return 0;
}
~~~

### Example: the digits of a number
«n % 10» gives the last digit and «n / 10» removes it. Repeat until n is 0:

~~~c
#include <stdio.h>

int digit_sum(int n) {
    int sum = 0;
    while (n > 0) {
        sum += n % 10;        // take the last digit
        n /= 10;              // drop it
    }
    return sum;
}

int main(void) {
    printf("%d\n", digit_sum(2851));   // 16
    return 0;
}
~~~

### Trace by hand
When the output is wrong, play the program like a game on paper: write each variable's value after every line. For «digit_sum(2851)»: sum is 1, 5, 13, 16 while n becomes 285, 28, 2, 0.

### Break big problems up
Each function should do one job. Small functions are easier to test, like checking one piece at a time before trusting the whole position.`,
        m: ['Starting to code before you can solve a small example by hand.', 'Testing only the "normal" case and forgetting 0, 1 or negative numbers.', 'Writing one giant main function instead of small functions you can test.'],
        s: 'Understand with examples, plan in plain words, code in small compiled steps, and test edge cases. Patterns like «n % 10» and «n / 10» and tracing by hand solve many beginner problems.',
        q: [
          {
            k: 'out',
            code: R`int n = 407, count = 0;
while (n > 0) { count++; n /= 10; }
printf("%d\n", count);`,
            o: ['3', '407', '11', '2'],
            a: 0,
            e: 'Dividing by 10 three times reaches 0, so the number has 3 digits.'
          },
          { k: 'mc', q: 'What is the best first step when you get a new problem?', o: ['Work through a few small examples by hand', 'Type as fast as possible', 'Optimise the solution', 'Search for the full answer'], a: 0, e: 'Understanding the inputs and outputs prevents solving the wrong problem.' },
          { k: 'fill', q: 'Get the last digit of n.', code: 'int last = n ___ 10;', a: ['%'], e: 'The remainder after dividing by 10 is the last digit.' },
          {
            k: 'bug',
            code: R`int is_even(int n) {
    if (n % 2 == 1) return 1;
    return 0;
}`,
            a: 2,
            e: 'This returns 1 for odd numbers. An even number has remainder 0.',
            fix: '    if (n % 2 == 0) return 1;'
          },
          {
            k: 'out',
            code: R`int r = 0, n = 123;
while (n > 0) {
    r = r * 10 + n % 10;
    n /= 10;
}
printf("%d\n", r);`,
            o: ['321', '123', '6', '0'],
            a: 0,
            e: 'Each pass moves the last digit of n onto the end of r, reversing the number.'
          },
          { k: 'mc', q: 'Which inputs are good edge cases for an «is_prime» function?', o: ['0, 1 and 2', 'Only 7', 'Only large numbers', 'Only even numbers'], a: 0, e: 'The smallest values are where loops and conditions most often go wrong.' }
        ],
        p: {
          task: 'Print FizzBuzz for 1 to 30 with a chess twist: "Knight" for multiples of 3, "Rook" for multiples of 5 and "KnightRook" for multiples of both.',
          code: R`#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 30; i++) {
        /* your conditions here */
    }
    return 0;
}`
        }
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
      },
      {
        k: 'out',
        code: R`char p = 'Q';
switch (p) {
    case 'R': printf("5\n"); break;
    case 'Q': printf("9\n");
    default: printf("?\n");
}`,
        o: ['9\n?', '9', '?', '5\n9\n?'],
        a: 0,
        e: 'There is no break after case Q, so it falls through into default.'
      },
      { k: 'mc', q: 'Which expression checks that x is from 1 to 8 inclusive?', o: ['«x >= 1 && x <= 8»', '«1 <= x <= 8»', '«x >= 1 & x <= 8 || 0»', '«x > 1 && x < 8»'], a: 0, e: 'Two comparisons joined by && do the job.' },
      { k: 'out', code: R`int a = 0;
int b = (a != 0) || (a == 0);
printf("%d\n", b);`, o: ['1', '0', '2', 'true'], a: 0, e: 'The right side is true, so || gives 1.' },
      {
        k: 'bug',
        code: R`int count = 0;
int i = 0;
while (i < 5) {
    count += i;
}
printf("%d\n", count);`,
        a: 4,
        e: 'i is never updated, so the loop runs forever. Update the counter in the body.',
        fix: '    count += i++;'
      },
      { k: 'fill', q: 'Leave the loop as soon as the king is found.', code: 'if (board[i] == \'K\') ___;', a: ['break'], e: '«break» exits the loop.' },
      {
        k: 'out',
        code: R`int s = 0;
for (int i = 1; i <= 5; i++) {
    if (i % 2) continue;
    s += i;
}
printf("%d\n", s);`,
        o: ['6', '9', '15', '0'],
        a: 0,
        e: 'Odd values are skipped, so s = 2 + 4 = 6.'
      },
      { k: 'mc', q: 'Why can a function change the elements of an array argument?', o: ['It receives a pointer to the caller\'s first element', 'Arrays are always global', 'C copies arrays by reference automatically and back again', 'It cannot'], a: 0, e: 'Array parameters decay to pointers.' },
      { k: 'mc', q: 'A variable declared inside a «for» header can be used…', o: ['Only inside that loop', 'Anywhere in the function', 'Anywhere in the file', 'Only after the loop'], a: 0, e: 'Its scope is the loop.' },
      {
        k: 'out',
        code: R`#include <stdio.h>

int total;

int add(int x) { total += x; return total; }

int main(void) {
    add(3);
    printf("%d\n", add(4));
    return 0;
}`,
        o: ['7', '4', '3', '0'],
        a: 0,
        e: 'The global starts at 0, becomes 3 and then 7.'
      },
      {
        k: 'bug',
        code: R`int ranks[8];
for (int i = 0; i < 8; i++)
    ranks[i] = i + 1;
printf("%d\n", ranks[8]);   // last rank`,
        a: 4,
        e: 'The last element is ranks[7]; ranks[8] is out of bounds.',
        fix: 'printf("%d\\n", ranks[7]);'
      },
      { k: 'fill', q: 'Declare a 2D array for a chessboard of chars.', code: 'char board[8]___;', a: ['[8]'], e: 'Eight rows of eight columns.' },
      { k: 'mc', q: 'You want to test «digit_sum». Which input is an important edge case?', o: ['0', '1234', '5678', '42'], a: 0, e: 'With 0 the loop body never runs, which is easy to get wrong.' }
    ]
  });
})();
