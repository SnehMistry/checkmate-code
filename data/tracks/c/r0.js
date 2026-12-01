/* C — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('c', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Your first C program',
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
        m: ['Forgetting «\\n», so output runs together.', 'Missing semicolons.', 'Ignoring compiler warnings.'],
        s: 'C programs start at «main», use «#include» for libraries, are compiled with gcc or clang, and print with printf and format specifiers.',
        q: [
          { k: 'out', code: 'printf("%d-%d\\n", 3, 4 * 2);', o: ['3-8', '3-4*2', '%d-%d', '3 8'], a: 0, e: 'Each %d is replaced by the next argument.' },
          { k: 'mc', q: 'What does «return 0;» from main usually mean?', o: ['The program succeeded', 'An error happened', 'Print zero', 'Restart'], a: 0, e: 'Exit status 0 means success.' },
          { k: 'fill', q: 'Include the standard input/output header.', code: '#include <___>', a: ['stdio.h'], e: 'stdio.h declares printf and friends.' }
        ],
        p: { task: 'Install gcc or clang (or use an online compiler such as Compiler Explorer), compile the hello program with -Wall, and print your name.' }
      },
      {
        t: 'Variables and types',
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
        m: ['Using a variable before giving it a value (undefined behaviour).', 'Wrong printf specifier, like «%d» for a double.', 'Assuming int is always 32 bits.'],
        s: 'C has int, long, double, char and more; sizes vary by platform (use stdint.h); integer division truncates; always initialise variables.',
        q: [
          {
            k: 'out',
            code: R`int a = 7, b = 2;
printf("%d %.1f\n", a / b, a / 2.0);`,
            o: ['3 3.5', '3.5 3.5', '3 3.0', '4 3.5'],
            a: 0,
            e: 'int division truncates; 2.0 forces floating-point.'
          },
          { k: 'mc', q: 'What is the value of an uninitialised local int?', o: ['Indeterminate (garbage)', 'Always 0', 'Always -1', 'NULL'], a: 0, e: 'Locals are not automatically zeroed.' },
          {
            k: 'bug',
            code: R`double avg = 2.5;
printf("%d\n", avg);`,
            a: 2,
            e: '%d expects an int. Use %f (or %.1f) for a double.',
            fix: 'printf("%.1f\\n", avg);'
          }
        ],
        p: { task: 'Print the size in bytes of char, int, long and double on your machine using sizeof and %zu.' }
      },
      {
        t: 'Operators and characters',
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
        m: ['Forgetting room for the «\'\\0\'» terminator.', 'Comparing strings with «==» (compares addresses). Use «strcmp».', 'Confusing «&» (bitwise and) with «&&» (logical and).'],
        s: 'Arithmetic and bitwise operators work on integers; chars are small numbers; strings are null-terminated char arrays.',
        q: [
          { k: 'out', code: 'printf("%c\\n", \'a\' + 2);', o: ['c', 'a2', '99', 'b'], a: 0, e: 'a is 97; 99 is c.' },
          { k: 'mc', q: 'How many bytes does «char s[] = "rook";» use?', o: ['5', '4', '8', '1'], a: 0, e: 'Four letters plus the null terminator.' },
          { k: 'mc', q: 'How do you compare two C strings for equal text?', o: ['«strcmp(a, b) == 0»', '«a == b»', '«a.equals(b)»', '«a === b»'], a: 0, e: 'strcmp returns 0 when equal.' }
        ],
        p: { task: 'Print the 8 files a–h by looping a char from \'a\' to \'h\'.' }
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`int x = 10;
x /= 3;
printf("%d %d\n", x, 10 % 3);`,
        o: ['3 1', '3.33 1', '3 3', '4 1'],
        a: 0,
        e: 'Integer division: 10 / 3 = 3. The remainder 10 % 3 = 1.'
      },
      { k: 'mc', q: 'Which header gives exact-width integers like int32_t?', o: ['stdint.h', 'stdio.h', 'math.h', 'stdlib.h'], a: 0, e: 'stdint.h.' }
    ]
  });
})();
