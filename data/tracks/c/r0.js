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
«\n» is a newline. Format specifiers insert values: «%d» int, «%f» double, «%c» char, «%s» string.

### Several lines, one program
Every statement inside «main» runs in order, top to bottom, like moves in a game record. «puts» is a simpler cousin of «printf»: it prints a string and adds the newline for you.

~~~c
#include <stdio.h>

int main(void) {
    puts("1. e4 e5");              // puts adds "\n" itself
    puts("2. Nf3 Nc6");
    printf("Squares: %d\n", 8 * 8); // Squares: 64
    printf("Pieces: %d + %d\n", 16, 16);
    return 0;
}
~~~

Output:
~~~text
1. e4 e5
2. Nf3 Nc6
Squares: 64
Pieces: 16 + 16
~~~`,
        m: ['Forgetting «\\n», so output runs together.', 'Missing semicolons.', 'Ignoring compiler warnings.'],
        s: 'C programs start at «main», use «#include» for libraries, are compiled with gcc or clang, and print with printf and format specifiers.',
        q: [
          { k: 'out', code: 'printf("%d-%d\\n", 3, 4 * 2);', o: ['3-8', '3-4*2', '%d-%d', '3 8'], a: 0, e: 'Each %d is replaced by the next argument.' },
          { k: 'mc', q: 'What does «return 0;» from main usually mean?', o: ['The program succeeded', 'An error happened', 'Print zero', 'Restart'], a: 0, e: 'Exit status 0 means success.' },
          { k: 'fill', q: 'Include the standard input/output header.', code: '#include <___>', a: ['stdio.h'], e: 'stdio.h declares printf and friends.' },
          {
            k: 'bug',
            code: R`#include <stdio.h>

int main(void) {
    printf("Check!\n")
    return 0;
}`,
            a: 4,
            e: 'Every statement in C ends with a semicolon. The compiler reports "expected \';\'".',
            fix: '    printf("Check!\\n");'
          },
          {
            k: 'out',
            code: R`puts("e4");
puts("e5");`,
            o: ['e4\ne5', 'e4e5', 'e4 e5', '"e4"\n"e5"'],
            a: 0,
            e: '«puts» prints the string and then a newline, so each move is on its own line.'
          },
          { k: 'mc', q: 'Where does every C program start running?', o: ['In the «main» function', 'On the first line of the file', 'In «printf»', 'In the last function written'], a: 0, e: 'The operating system calls «main» to start the program.' }
        ],
        p: {
          task: 'Install gcc or clang (or use an online compiler such as Compiler Explorer), compile the hello program with -Wall, and print your name.',
          code: R`#include <stdio.h>

int main(void) {
    printf("My name is ...\n");
    return 0;
}`
        }
      },
      {
        t: 'C today: compilers and where C runs',
        b: R`
C was created by **Dennis Ritchie** at Bell Labs in the early 1970s to write the Unix operating system. More than fifty years later it is still everywhere:

- **Operating systems** — the Linux kernel and large parts of Windows and macOS.
- **Embedded devices** — washing machines, cars, routers and Arduino boards run C (or C++).
- **Databases and tools** — SQLite, Redis, Git and curl are written in C.
- **Other languages** — the main Python interpreter (CPython) and the Ruby interpreter are C programs.

C is standardised by ISO. The versions are named after years: C89 (first an ANSI standard, adopted by ISO as C90), C99, C11, **C17** (what this course uses) and the newest, C23.

### Getting a compiler
- **Linux:** install «gcc» or «clang» with your package manager, e.g. «sudo apt install build-essential».
- **macOS:** run «xcode-select --install» to get Apple's clang (the command «gcc» is also clang there).
- **Windows:** use MSYS2 (gcc), Visual Studio (MSVC) or WSL.
- **No install:** online tools such as Compiler Explorer (godbolt.org) compile C in the browser.

~~~bash
clang --version                 # check it is installed
clang -std=c17 -Wall -Wextra hello.c -o hello
./hello
~~~

### The four steps of a build
When you compile, several stages run one after another:

1. **Preprocessor** — handles lines starting with «#», such as «#include».
2. **Compiler** — turns C into assembly / machine code.
3. **Assembler** — makes an object file («.o»).
4. **Linker** — joins your object files with libraries into one program.

~~~c
#include <stdio.h>

int main(void) {
    // __STDC_VERSION__ tells you which C standard you compiled with
    printf("%ld\n", __STDC_VERSION__);   // 201710 with -std=c17
    return 0;
}
~~~

### Exit codes
The value «main» returns becomes the program's **exit status**. Shells use it to tell whether a program worked.

~~~c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    printf("Something went wrong\n");
    return EXIT_FAILURE;        // usually 1; EXIT_SUCCESS is 0
}
~~~

~~~bash
./a.out; echo $?              # prints the exit status: 1
~~~`,
        m: ['Running the old program because you forgot to recompile after editing the source.', 'Typing «./hello» before «hello» exists — the compile step must succeed first.', 'Forgetting «-o name», then looking for a file that is really called «a.out».'],
        s: 'C runs operating systems, embedded devices, databases and other languages. Install gcc or clang (or use Compiler Explorer), compile with «-std=c17 -Wall -Wextra», and remember the build has preprocess, compile, assemble and link stages.',
        q: [
          { k: 'mc', q: 'Who created C?', o: ['Dennis Ritchie at Bell Labs', 'Guido van Rossum', 'Bjarne Stroustrup at Google', 'Alan Turing'], a: 0, e: 'Ritchie designed C in the early 1970s to write Unix.' },
          { k: 'mc', q: 'Which build stage handles «#include» lines?', o: ['The preprocessor', 'The linker', 'The assembler', 'The operating system'], a: 0, e: 'Lines starting with # are preprocessor directives.' },
          { k: 'fill', q: 'Name the output file «hello» when compiling.', code: 'clang hello.c ___ hello', a: ['-o'], e: '«-o» sets the output file name; without it you get «a.out».' },
          {
            k: 'out',
            code: R`#include <stdio.h>
#include <stdlib.h>

int main(void) {
    printf("%d %d\n", EXIT_SUCCESS, EXIT_FAILURE);
    return 0;
}`,
            o: ['0 1', '1 0', '0 -1', 'true false'],
            a: 0,
            e: 'EXIT_SUCCESS is 0 and EXIT_FAILURE is 1 on common systems.'
          },
          { k: 'mc', q: 'Which of these is written in C?', o: ['The Linux kernel', 'Microsoft Excel formulas', 'CSS', 'HTML'], a: 0, e: 'Linux is one of the largest C projects in the world.' },
          {
            k: 'bug',
            code: R`clang -std=c17 -Wall hello.c -o hello
./hello.c`,
            a: 2,
            e: 'You run the compiled program, not the source file.',
            fix: './hello'
          }
        ],
        p: { task: 'Install a compiler, run «clang --version» (or «gcc --version»), then compile and run a program that prints the value of __STDC_VERSION__.' }
      },
      {
        t: 'Anatomy of a program: comments, statements and names',
        b: R`
Let's look at the parts of a C program like a coach looks at a chess position.

~~~c
/* A block comment can
   span several lines. */
#include <stdio.h>               // a preprocessor directive

int main(void)                   // a function header
{                                // a block starts
    int moves = 40;              // a declaration (a statement)
    printf("%d moves\n", moves); // a statement
    return 0;                    // another statement
}                                // the block ends
~~~

- **Comments** are for humans. «// ...» runs to the end of the line; «/* ... */» can cover many lines.
- **Statements** end with a semicolon «;».
- **Blocks** group statements with curly braces «{ }».
- **Whitespace** (spaces, tabs, new lines) mostly does not matter, but tidy indentation makes code readable.

### Names (identifiers)
A name can use letters, digits and underscores, but cannot start with a digit. C is **case-sensitive**: «score», «Score» and «SCORE» are three different names.

~~~c
int queen_value = 9;     // fine
int queenValue2 = 9;     // fine
int _temp = 0;           // legal, but leading underscores are best avoided
// int 2nd_move = 0;     // error: cannot start with a digit
// int int = 5;          // error: int is a keyword
~~~

**Keywords** such as «int», «return», «if», «while» and «char» are reserved by the language.

### Comments do not nest
A «/* */» comment ends at the first «*/». Putting one block comment inside another breaks it, so use «//» for short notes.`,
        m: ['Nesting «/* */» comments — the first «*/» ends the whole comment.', 'Writing the same name with different capital letters and expecting it to be the same variable.', 'Starting a name with a digit or using a keyword as a name.'],
        s: 'A program is made of directives, functions, blocks and statements. Statements end with «;», comments use «//» or «/* */», and names are case-sensitive and cannot start with a digit or be keywords.',
        q: [
          { k: 'mc', q: 'Which name is a valid C identifier?', o: ['«knight_moves»', '«2knights»', '«knight-moves»', '«return»'], a: 0, e: 'Letters, digits and underscores, not starting with a digit, and not a keyword.' },
          {
            k: 'out',
            code: R`int score = 3;
int Score = 5;
printf("%d\n", score + Score);`,
            o: ['8', '6', '10', 'Error: score already defined'],
            a: 0,
            e: 'C is case-sensitive, so «score» and «Score» are two different variables: 3 + 5 = 8.'
          },
          { k: 'fill', q: 'Start a comment that runs to the end of the line.', code: 'int pawns = 8; ___ eight per side', a: ['//'], e: '«//» begins a line comment.' },
          {
            k: 'bug',
            code: R`int rooks = 2;
int bishops = 2
int total = rooks + bishops;
printf("%d\n", total);`,
            a: 2,
            e: 'The declaration of bishops is missing its semicolon.',
            fix: 'int bishops = 2;'
          },
          {
            k: 'out',
            code: R`// printf("hidden\n");
printf("shown\n"); /* printf("also hidden\n"); */`,
            o: ['shown', 'hidden\nshown', 'shown\nalso hidden', 'Nothing'],
            a: 0,
            e: 'Both commented-out calls are ignored by the compiler.'
          },
          { k: 'mc', q: 'What groups several statements into one block?', o: ['Curly braces «{ }»', 'Parentheses «( )»', 'Square brackets «[ ]»', 'Indentation alone'], a: 0, e: 'Unlike Python, C uses braces, not indentation, to form blocks.' }
        ],
        p: {
          task: 'Write a program with a block comment at the top (your name and date), three variables with clear names, and a line comment explaining each.',
          code: R`/* Name:
   Date: */
#include <stdio.h>

int main(void) {
    int pawns = 8;      // pawns per side
    return 0;
}`
        }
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

~~~c
#include <stdio.h>
#include <stdbool.h>
#include <stdint.h>

int main(void) {
    int wins = 7, games = 2;
    printf("%d\n", wins / games);            // 3   (whole-number division)
    printf("%.1f\n", (double)wins / games);  // 3.5 (a cast makes it a double)

    bool white_to_move = true;               // true is 1, false is 0
    printf("%d\n", white_to_move);           // 1

    uint8_t square = 63;                     // exactly 8 bits, 0..255
    printf("%d\n", square + 1);              // 64
    return 0;
}
~~~

### Casts
Writing a type in brackets before a value, like «(double)wins», **converts** it. Converting a double to an int throws away the fraction: «(int)3.9» is «3».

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
          },
          {
            k: 'out',
            code: R`double d = 3.9;
int n = (int)d;
printf("%d\n", n);`,
            o: ['3', '4', '3.9', '0'],
            a: 0,
            e: 'Converting a double to an int drops the fractional part; it does not round.'
          },
          { k: 'fill', q: 'Declare a read-only variable.', code: '___ int BOARD_SIZE = 8;', a: ['const'], e: '«const» stops the variable from being changed later.' },
          { k: 'mc', q: 'Which header defines «bool», «true» and «false» in C17?', o: ['stdbool.h', 'stdio.h', 'bool.h', 'stdlib.h'], a: 0, e: 'In C17 you include <stdbool.h>. (In C23 they became keywords.)' }
        ],
        p: { task: 'Print the size in bytes of char, int, long and double on your machine using sizeof and %zu.' }
      },
      {
        t: 'Printing with printf: format specifiers',
        b: R`
«printf» means *print formatted*. The first argument is a **format string**; each «%» code inside it is replaced by the next argument.

The most common specifiers:
- «%d» — an «int» (also «%i»)
- «%u» — an «unsigned int»
- «%ld», «%lld» — «long», «long long»
- «%f» — a «double» (6 decimals by default)
- «%c» — one character
- «%s» — a string
- «%x» — an unsigned int in hexadecimal
- «%zu» — a «size_t» (what «sizeof» gives you)
- «%%» — a literal percent sign

~~~c
#include <stdio.h>

int main(void) {
    printf("%f\n", 2.5);        // 2.500000
    printf("%.2f\n", 2.5);      // 2.50   (2 decimal places)
    printf("%x\n", 255);        // ff
    printf("%d%%\n", 62);       // 62%
    printf("%c%d\n", 'e', 4);   // e4
    return 0;
}
~~~

### Width and alignment
A number after «%» sets a minimum **width**. Values are right-aligned; a minus sign left-aligns them. Great for tables:

~~~c
#include <stdio.h>

int main(void) {
    printf("[%5d]\n", 42);       // [   42]
    printf("[%-5d]\n", 42);      // [42   ]
    printf("[%05d]\n", 42);      // [00042]
    printf("%-8s%4d\n", "Carlsen", 2830);
    printf("%-8s%4d\n", "Ding", 2780);
    return 0;
}
~~~

Output of the last two lines:
~~~text
Carlsen 2830
Ding    2780
~~~

### Escape sequences
Inside quotes, a backslash starts an **escape**: «\n» new line, «\t» tab, «\"» a double quote, «\\» a backslash.

### Match the type!
The compiler cannot fix a wrong specifier for you. Passing a «double» to «%d» is undefined behaviour, and «-Wall» warns about it.`,
        m: ['Using «%d» for a double or «%f» for an int — the output is nonsense.', 'Writing a single «%» when you want a percent sign; use «%%».', 'Passing fewer arguments than there are «%» codes.'],
        s: 'printf replaces each % specifier with the next argument. Learn %d, %u, %f, %c, %s, %x, %zu and %%, use precision like %.2f and widths like %5d or %-8s, and always match the type.',
        q: [
          { k: 'out', code: R`printf("[%4d]\n", 7);`, o: ['[   7]', '[7   ]', '[0007]', '[7]'], a: 0, e: 'Width 4, right-aligned: three spaces then 7.' },
          { k: 'out', code: R`printf("%.3f\n", 1.5);`, o: ['1.500', '1.5', '1.500000', '2'], a: 0, e: '«.3» means exactly three digits after the decimal point.' },
          { k: 'fill', q: 'Print a value of type size_t.', code: 'printf("%___\\n", sizeof(int));', a: ['zu'], e: '«%zu» is the specifier for size_t.' },
          { k: 'mc', q: 'How do you print a literal percent sign with printf?', o: ['«%%»', '«\\%»', '«%p»', '«%s»'], a: 0, e: 'A doubled percent prints one «%».' },
          {
            k: 'bug',
            code: R`char piece = 'Q';
int value = 9;
printf("%s is worth %d\n", piece, value);`,
            a: 3,
            e: '«piece» is a single char, so it needs «%c». «%s» expects a string and will crash or print garbage.',
            fix: 'printf("%c is worth %d\\n", piece, value);'
          },
          { k: 'out', code: R`printf("%x %X\n", 31, 171);`, o: ['1f AB', '31 171', '1F ab', 'f1 BA'], a: 0, e: '31 is 0x1f; 171 is 0xAB. Capital «%X» uses capital letters.' }
        ],
        p: {
          task: 'Print a small leaderboard of three players with names left-aligned in 10 characters and ratings right-aligned in 5.',
          code: R`#include <stdio.h>

int main(void) {
    printf("%-10s%5d\n", "Hou", 2630);
    /* add two more rows */
    return 0;
}`
        }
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
~~~

### Precedence
Like in maths, «*», «/» and «%» happen before «+» and «-». Use brackets when in doubt:

~~~c
printf("%d\n", 2 + 3 * 4);     // 14
printf("%d\n", (2 + 3) * 4);   // 20
int i = 5;
printf("%d\n", i++);           // 5  (use, then add 1)
printf("%d\n", ++i);           // 7  (add 1, then use)
~~~

Never change the same variable twice in one expression (like «i = i++ + 1») — that is undefined behaviour.`,
        m: ['Forgetting room for the «\'\\0\'» terminator.', 'Comparing strings with «==» (compares addresses). Use «strcmp».', 'Confusing «&» (bitwise and) with «&&» (logical and).'],
        s: 'Arithmetic and bitwise operators work on integers; chars are small numbers; strings are null-terminated char arrays.',
        q: [
          { k: 'out', code: 'printf("%c\\n", \'a\' + 2);', o: ['c', 'a2', '99', 'b'], a: 0, e: 'a is 97; 99 is c.' },
          { k: 'mc', q: 'How many bytes does «char s[] = "rook";» use?', o: ['5', '4', '8', '1'], a: 0, e: 'Four letters plus the null terminator.' },
          { k: 'mc', q: 'How do you compare two C strings for equal text?', o: ['«strcmp(a, b) == 0»', '«a == b»', '«a.equals(b)»', '«a === b»'], a: 0, e: 'strcmp returns 0 when equal.' },
          {
            k: 'out',
            code: R`int i = 3;
int a = i++;
int b = ++i;
printf("%d %d %d\n", a, b, i);`,
            o: ['3 5 5', '4 5 5', '3 4 5', '4 4 4'],
            a: 0,
            e: '«i++» gives 3 then makes i 4; «++i» makes i 5 then gives 5.'
          },
          { k: 'fill', q: 'Get the remainder of 17 divided by 5.', code: 'int r = 17 ___ 5;', a: ['%'], e: 'The modulo operator «%» gives the remainder, 2.' },
          {
            k: 'bug',
            code: R`char file = 'a';
int index = file - 'b';
printf("%d\n", index);   // should print 0 for file a`,
            a: 2,
            e: 'To turn a file letter into 0..7 you subtract «\'a\'», not «\'b\'».',
            fix: "int index = file - 'a';"
          }
        ],
        p: { task: 'Print the 8 files a–h by looping a char from \'a\' to \'h\'.' }
      },
      {
        t: 'Reading input: scanf and fgets',
        b: R`
Programs become interesting when they react to the user. C reads from **standard input** (the keyboard, usually) with functions from «<stdio.h>».

### scanf
«scanf» is printf in reverse: it reads text and stores values. You pass the **address** of each variable with «&», so scanf can fill it in.

~~~c
#include <stdio.h>

int main(void) {
    int rating;
    printf("Your rating: ");
    if (scanf("%d", &rating) != 1) {      // scanf returns how many values it read
        printf("That was not a number.\n");
        return 1;
    }
    printf("Next goal: %d\n", rating + 100);
    return 0;
}
~~~

Always check scanf's **return value**. If the user types «abc», nothing is stored and the variable keeps its old (possibly garbage) value.

### fgets: read a whole line safely
«fgets» reads one line into a buffer and never writes more than the size you give it. Then you can pull numbers out of the text with «sscanf» (scanf from a string).

~~~c
#include <stdio.h>
#include <string.h>

int main(void) {
    char line[64];
    printf("Your name: ");
    if (fgets(line, sizeof line, stdin) == NULL) return 1;
    line[strcspn(line, "\n")] = '\0';     // remove the newline fgets keeps
    printf("Good luck, %s!\n", line);

    int file, rank;
    if (sscanf("5 4", "%d %d", &file, &rank) == 2) {
        printf("file %d, rank %d\n", file, rank);   // file 5, rank 4
    }
    return 0;
}
~~~

### Why not «scanf("%s")»?
A plain «%s» has no length limit, so a long word overflows the buffer. If you must use it, give a width: «scanf("%31s", name)» for a 32-byte array.`,
        m: ['Forgetting the «&» in «scanf("%d", &x)» — scanf needs an address.', 'Not checking scanf\'s return value, then using a variable that was never filled.', 'Forgetting that fgets keeps the «\\n» at the end of the line.'],
        s: 'Read numbers with scanf (pass addresses, check the return value) or, more safely, read whole lines with fgets and parse them with sscanf. Never use an unlimited «%s».',
        q: [
          { k: 'mc', q: 'What does scanf return?', o: ['How many values it successfully stored', 'The value it read', 'Always 0', 'The number of characters typed'], a: 0, e: 'Compare it with the number of values you expected.' },
          { k: 'fill', q: 'Read an int into «moves».', code: 'scanf("%d", ___moves);', a: ['&'], e: 'scanf needs the address of the variable.' },
          {
            k: 'out',
            code: R`int a = 0, b = 0;
int n = sscanf("12 x", "%d %d", &a, &b);
printf("%d %d %d\n", n, a, b);`,
            o: ['1 12 0', '2 12 0', '0 0 0', '1 12 x'],
            a: 0,
            e: 'The first number is read; «x» is not a number, so b is left at 0 and sscanf returns 1.'
          },
          {
            k: 'bug',
            code: R`int rating = 0;
printf("Rating: ");
scanf("%d", rating);
printf("%d\n", rating);`,
            a: 3,
            e: 'scanf must be given the address of rating, otherwise it writes to a random place in memory.',
            fix: 'scanf("%d", &rating);'
          },
          { k: 'mc', q: 'Why is fgets safer than «scanf("%s", buf)»?', o: ['It never writes more than the size you give it', 'It is faster', 'It converts to numbers', 'It removes spaces'], a: 0, e: 'An unlimited %s can overflow the buffer.' },
          {
            k: 'out',
            code: R`char s[] = "Nf3\n";
s[strcspn(s, "\n")] = '\0';
printf("[%s]\n", s);`,
            o: ['[Nf3]', '[Nf3\n]', '[Nf]', '[]'],
            a: 0,
            e: 'strcspn finds the position of the newline; writing «\'\\0\'» there ends the string early.'
          }
        ],
        p: {
          task: 'Ask for two ratings, read them safely, and print the difference. Print a friendly message if the input is not two numbers.',
          code: R`#include <stdio.h>

int main(void) {
    int a, b;
    printf("Two ratings: ");
    if (scanf("%d %d", &a, &b) != 2) {
        printf("Please type two numbers.\n");
        return 1;
    }
    /* print a - b */
    return 0;
}`
        }
      },
      {
        t: 'Reading compiler errors and warnings',
        b: R`
Every C programmer sees hundreds of compiler messages. Reading them calmly is a skill, like reading your opponent's threats.

A message looks like this:

~~~text
game.c:5:19: error: expected ';' after expression
    printf("e4\n")
                  ^
                  ;
~~~

- «game.c» — the file
- «5:19» — line 5, column 19
- «error» or «warning» — how serious it is
- then a description, the line, and a caret «^» pointing at the spot

### Errors vs warnings
An **error** stops the build: there is no program. A **warning** still builds a program, but something is probably wrong. With «-Wall -Wextra» the compiler spots far more mistakes, so always use them.

~~~c
#include <stdio.h>

int main(void) {
    int score = 10;
    if (score = 0) {                 // warning: using the result of an assignment as a condition without parentheses
        printf("zero\n");
    }
    printf("%d\n", 3.5);             // warning: format specifies type 'int' but the argument has type 'double'
    return 0;
}
~~~

### Common messages
- **expected ';'** — a missing semicolon, often on the line *above* the one reported.
- **use of undeclared identifier** — a typo in a name, or you used a variable before declaring it.
- **call to undeclared function** / **implicit declaration** — you forgot an «#include» or misspelt a function name.
- **undefined reference** (gcc) or **Undefined symbols** (clang on macOS) — a **linker** error: something was declared but never defined, or a library is missing (for maths functions on Linux, add «-lm»).

~~~c
#include <stdio.h>

int main(void) {
    int pawns = 8;
    printf("%d\n", Pawns);   // error: use of undeclared identifier 'Pawns'
    return 0;
}
~~~

### Fix the first error first
One mistake can cause a cascade of later messages. Fix the **first** error, recompile, and many of the others often disappear.`,
        m: ['Looking only at the last error message instead of the first one.', 'Ignoring warnings because "the program still compiled".', 'Searching only the reported line when a missing «;» or «}» is really on the line before.'],
        s: 'Compiler messages give file, line, column, severity and a description. Fix errors top-down, treat warnings seriously with «-Wall -Wextra», and know common ones: missing «;», undeclared identifier, implicit declaration and linker errors.',
        q: [
          { k: 'mc', q: 'In «board.c:12:7: error: ...», what is 12?', o: ['The line number', 'The column', 'The error code', 'The number of errors'], a: 0, e: 'The format is file:line:column.' },
          { k: 'mc', q: 'You get 30 errors after one change. What should you fix first?', o: ['The first error reported', 'The last error reported', 'The longest message', 'All warnings'], a: 0, e: 'Later errors are often caused by the first one.' },
          { k: 'mc', q: 'An "undefined reference to elo_expected" message comes from…', o: ['The linker', 'The preprocessor', 'printf', 'The operating system at run time'], a: 0, e: 'The linker could not find a definition of the function.' },
          { k: 'fill', q: 'Turn on the common warnings plus extra ones.', code: 'clang -Wall ___ game.c', a: ['-Wextra'], e: '«-Wextra» enables warnings that «-Wall» leaves out.' },
          {
            k: 'bug',
            code: R`#include <stdio.h>

int main(void) {
    int knights = 2;
    printf("%d\n", Knights);
    return 0;
}`,
            a: 5,
            e: 'C is case-sensitive: «Knights» was never declared, so the compiler reports an undeclared identifier.',
            fix: '    printf("%d\\n", knights);'
          },
          {
            k: 'out',
            code: R`int x = 4;
if (x == 4) printf("ok\n");
if (x = 0) printf("zero\n");
printf("%d\n", x);`,
            o: ['ok\n0', 'ok\nzero\n0', 'ok\n4', 'zero\n0'],
            a: 0,
            e: '«x = 0» assigns 0 and is false, so "zero" is not printed, but x is now 0. -Wall warns about this line.'
          }
        ],
        p: { task: 'Take a working program, remove one semicolon, misspell one variable and delete one #include. Compile after each change and write down what the compiler says.' }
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
      { k: 'mc', q: 'Which header gives exact-width integers like int32_t?', o: ['stdint.h', 'stdio.h', 'math.h', 'stdlib.h'], a: 0, e: 'stdint.h.' },
      { k: 'mc', q: 'Which build stage joins object files and libraries into a program?', o: ['The linker', 'The preprocessor', 'The formatter', 'The debugger'], a: 0, e: 'Linking is the last step of a build.' },
      { k: 'mc', q: 'Which C standard does this course target?', o: ['C17', 'C89 only', 'C++20', 'ANSI BASIC'], a: 0, e: 'We compile with «-std=c17»; C23 is the newest standard.' },
      { k: 'out', code: R`printf("%-4s|%3d|\n", "ab", 5);`, o: ['ab  |  5|', '  ab|5  |', 'ab|5|', 'ab  |005|'], a: 0, e: '«%-4s» left-aligns in 4 characters; «%3d» right-aligns in 3.' },
      { k: 'fill', q: 'Print a double with exactly one decimal place.', code: 'printf("%___\\n", 2.25 * 2);', a: ['.1f'], e: '«%.1f» prints 4.5.' },
      {
        k: 'bug',
        code: R`int total = 0;
int Move = 5;
total = total + move;
printf("%d\n", total);`,
        a: 3,
        e: 'The variable was declared as «Move». C is case-sensitive, so «move» is undeclared.',
        fix: 'total = total + Move;'
      },
      { k: 'mc', q: 'What does «/* outer /* inner */ still comment? */» do?', o: ['The comment ends at the first */, so the rest causes errors', 'It nests correctly', 'It is a preprocessor directive', 'It prints a warning only'], a: 0, e: 'Block comments do not nest in C.' },
      {
        k: 'out',
        code: R`char c = 'h';
printf("%d\n", c - 'a' + 1);`,
        o: ['8', '7', 'h', '104'],
        a: 0,
        e: '«h» is 7 letters after «a», so the file number is 8.'
      },
      { k: 'mc', q: 'Why is «scanf("%d", &n)» checked against 1?', o: ['scanf returns how many values it stored', 'It returns 1 for errors', 'It returns the number typed', 'To check n is positive'], a: 0, e: 'A result of 1 means one int was read successfully.' },
      {
        k: 'bug',
        code: R`char name[32];
printf("Name: ");
fgets(name, 320, stdin);
printf("Hi %s", name);`,
        a: 3,
        e: 'The size passed to fgets is larger than the buffer, so a long line overflows it. Use «sizeof name».',
        fix: 'fgets(name, sizeof name, stdin);'
      },
      {
        k: 'out',
        code: R`int a = 2 + 3 * 4;
int b = (2 + 3) * 4;
printf("%d %d\n", a, b);`,
        o: ['14 20', '20 20', '14 14', '20 14'],
        a: 0,
        e: 'Multiplication happens before addition unless brackets say otherwise.'
      },
      { k: 'mc', q: 'What does a compiler warning mean?', o: ['The program built, but something looks wrong', 'The build failed', 'The program crashed', 'Nothing important'], a: 0, e: 'Warnings point at likely bugs; treat them seriously.' },
      { k: 'fill', q: 'Convert an int to a double before dividing.', code: 'double avg = (___)points / games;', a: ['double'], e: 'A cast «(double)» forces floating-point division.' }
    ]
  });
})();
