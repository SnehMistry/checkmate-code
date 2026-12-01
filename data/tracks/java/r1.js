/* Java — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('java', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Conditions and switch',
        b: R`
~~~java
int rating = 1350;
if (rating >= 2000) {
    System.out.println("Expert");
} else if (rating >= 1200) {
    System.out.println("Club player");
} else {
    System.out.println("Beginner");
}

boolean inCheck = true;
String advice = inCheck ? "Move the king" : "Develop";
~~~

Logic: «&&» (and), «||» (or), «!» (not). They **short-circuit**: in «a && b», b is only checked if a is true.

### Modern switch expressions (Java 14+)
~~~java
char piece = 'N';
int value = switch (piece) {
    case 'P' -> 1;
    case 'N', 'B' -> 3;
    case 'R' -> 5;
    case 'Q' -> 9;
    default -> 0;
};
System.out.println(value);   // 3
~~~
The arrow form never "falls through", unlike the old «case X:» style that needs «break».`,
        m: ['Using «=» in a condition — Java will not compile «if (x = 5)» for ints, but it is still a common typo.', 'Forgetting «break» in old-style switch statements.', 'Comparing Strings with == in conditions.'],
        s: 'Use if / else if / else, the ternary operator, short-circuit logic, and modern arrow switch expressions.',
        q: [
          {
            k: 'out',
            code: R`int x = 4;
String r = switch (x % 3) {
    case 0 -> "zero";
    case 1 -> "one";
    default -> "two";
};
System.out.println(r);`,
            o: ['one', 'zero', 'two', 'four'],
            a: 0,
            e: '4 % 3 is 1.'
          },
          { k: 'mc', q: 'In «a != null && a.length() > 0», why is it safe when a is null?', o: ['&& short-circuits, so length() is never called', 'Java ignores null', 'length() returns 0 for null', 'It is not safe'], a: 0, e: 'The right side is skipped when the left is false.' },
          {
            k: 'bug',
            code: R`int moves = 0;
if (moves == 0) {
    System.out.println("Start");
} else (moves > 0) {
    System.out.println("Playing");
}`,
            a: 4,
            e: 'A condition after else needs «else if».',
            fix: '} else if (moves > 0) {'
          },
          {
            k: 'out',
            code: R`int n = 1;
switch (n) {
    case 1:
        System.out.println("one");
    case 2:
        System.out.println("two");
        break;
    default:
        System.out.println("other");
}`,
            o: ['one\ntwo', 'one', 'one\ntwo\nother', 'two'],
            a: 0,
            e: 'Old-style «case 1:» has no break, so it falls through into case 2, which then breaks.'
          },
          { k: 'fill', q: 'True only when the rating is at least 1200 AND below 2000.', code: 'boolean club = rating >= 1200 ___ rating < 2000;', a: ['&&'], e: '«&&» is logical and; both sides must be true.' }
        ],
        p: { task: 'Write a switch expression that converts "w"/"b" into "White"/"Black".' }
      },
      {
        t: 'Loops',
        b: R`
~~~java
for (int i = 1; i <= 3; i++) {
    System.out.println("Move " + i);
}

int[] ratings = {1500, 1720, 1610};
int total = 0;
for (int r : ratings) {          // enhanced for-each
    total += r;
}
System.out.println(total / ratings.length);

int clock = 3;
while (clock > 0) {
    System.out.println(clock--);
}

do {
    System.out.println("runs at least once");
} while (false);
~~~

«break» exits a loop, «continue» skips to the next iteration. You can label outer loops to break out of nested loops: «outer: for (...) { for (...) { break outer; } }».

### Nested loops and labelled break
A loop inside a loop visits every combination, such as every square of the board. A plain «break» only leaves the inner loop; a **label** lets you leave both:

~~~java
outer:
for (int rank = 1; rank <= 8; rank++) {
    for (char file = 'a'; file <= 'h'; file++) {
        if (file == 'c' && rank == 2) {
            System.out.println("Found " + file + rank);   // Found c2
            break outer;
        }
    }
}
~~~`,
        m: ['Off-by-one: «i <= arr.length» goes past the last index (ArrayIndexOutOfBoundsException).', 'Modifying a list while looping over it with for-each (ConcurrentModificationException).', 'Infinite while loops.'],
        s: 'Java has for, enhanced for-each, while and do-while loops, plus break, continue and labelled breaks.',
        q: [
          {
            k: 'out',
            code: R`int sum = 0;
for (int i = 0; i < 5; i++) {
    if (i == 2) continue;
    sum += i;
}
System.out.println(sum);`,
            o: ['8', '10', '6', '3'],
            a: 0,
            e: '0 + 1 + 3 + 4 = 8 (2 is skipped).'
          },
          { k: 'mc', q: 'Which loop always runs at least once?', o: ['do-while', 'while', 'for', 'for-each'], a: 0, e: 'do-while checks the condition after the body.' },
          { k: 'fill', q: 'Loop over every value in the array.', code: 'for (int r ___ ratings) { }', a: [':'], e: 'Enhanced for uses a colon.' },
          {
            k: 'bug',
            code: R`int[] r = {1500, 1720, 1610};
for (int i = 0; i <= r.length; i++) {
    System.out.println(r[i]);
}`,
            a: 2,
            e: 'Indexes run from 0 to length - 1. With «<=» the loop reads r[3] and throws ArrayIndexOutOfBoundsException.',
            fix: 'for (int i = 0; i < r.length; i++) {'
          },
          { k: 'mc', q: 'What is the difference between «break» and «continue»?', o: ['break leaves the loop; continue skips to the next iteration', 'They do the same thing', 'continue leaves the loop; break skips one iteration', 'break only works in while loops'], a: 0, e: '«continue» keeps looping; «break» stops it.' }
        ],
        p: { task: 'Print the 8 squares of the first rank using a loop over the chars \'a\' to \'h\'.' }
      },
      {
        t: 'Methods',
        b: R`
A **method** is Java's name for a function that belongs to a class.

~~~java
public class Pieces {
    static int pieceValue(char p) {
        return switch (p) {
            case 'P' -> 1; case 'N', 'B' -> 3; case 'R' -> 5; case 'Q' -> 9;
            default -> 0;
        };
    }

    static int add(int a, int b) { return a + b; }
    static double add(double a, double b) { return a + b; }   // overloading

    static int sum(int... nums) {                              // varargs
        int t = 0;
        for (int n : nums) t += n;
        return t;
    }

    public static void main(String[] args) {
        System.out.println(pieceValue('R'));   // 5
        System.out.println(add(2, 3));          // 5
        System.out.println(add(2.5, 3));        // 5.5
        System.out.println(sum(1, 2, 3));       // 6
    }
}
~~~

### Pass-by-value
Java always passes **copies of values**. For objects the copied value is a reference, so a method can change an object's contents but not make the caller's variable point to a new object.

~~~java
static void clearFirst(int[] counts) { counts[0] = 0; }          // changes the shared array
static void replace(int[] counts) { counts = new int[] {9, 9}; }  // only changes the local copy

// in main:
int[] c = {5, 5};
clearFirst(c);   // c is now {0, 5}
replace(c);      // c is still {0, 5}
~~~`,
        m: ['Missing return type (use «void» when nothing is returned).', 'Forgetting «return» in a non-void method — a compile error.', 'Calling an instance method from static «main» without creating an object.'],
        s: 'Methods have a return type, parameters and a body; Java supports overloading and varargs; arguments are passed by value.',
        q: [
          {
            k: 'out',
            code: R`static void change(int x) { x = 99; }
// in main:
int a = 1;
change(a);
System.out.println(a);`,
            o: ['1', '99', '0', 'Error'],
            a: 0,
            e: 'The method gets a copy of a.'
          },
          { k: 'mc', q: 'Two methods with the same name but different parameters is called…', o: ['overloading', 'overriding', 'hiding', 'casting'], a: 0, e: 'Overloading is chosen at compile time by parameter types.' },
          {
            k: 'bug',
            code: R`static int square(int n) {
    int r = n * n;
}`,
            a: 2,
            e: 'A method declared to return int must return a value.',
            fix: '    return n * n;'
          },
          { k: 'fill', q: 'This method prints but returns nothing. Complete its return type.', code: 'static ___ greet(String name) { System.out.println("Hi " + name); }', a: ['void'], e: '«void» means the method returns no value.' },
          { k: 'mc', q: 'What does the parameter «int... nums» mean?', o: ['The method accepts any number of int arguments (varargs)', 'nums is optional', 'nums must be negative', 'It is a syntax error'], a: 0, e: 'Varargs arrive inside the method as an int array.' }
        ],
        p: { task: 'Write «static boolean isLightSquare(int file, int rank)» (a=1); a1 is dark.' }
      },
      {
        t: 'Scope and variable lifetime',
        b: R`
The **scope** of a variable is the part of the code where its name can be used. In Java, a variable declared inside a block «{ }» exists from its declaration until that block's closing brace. Think of it as a piece that only moves on its own part of the board.

### Locals and fields
A **local variable** lives inside a method. A **field** belongs to the class, and every method in the class can see it. Fields marked «static» are shared by the whole class.

~~~java
public class Club {
    static int gamesPlayed = 0;            // static field: every method can see it

    static void play() {
        gamesPlayed++;
        int moves = 40;                    // local: only exists inside play()
        System.out.println("Moves this game: " + moves);
    }

    public static void main(String[] args) {
        play();
        play();
        System.out.println(gamesPlayed);   // 2
        // System.out.println(moves);      // error: cannot find symbol
    }
}
~~~

### Block scope
Loop variables and variables declared inside «if» blocks disappear when the block ends.

~~~java
int total = 0;
for (int i = 1; i <= 3; i++) {
    int bonus = i * 10;     // a fresh bonus each time round
    total += bonus;
}
// i and bonus do not exist here
System.out.println(total);  // 60
~~~

If you need a value after the loop, declare the variable **before** the loop.

### Java's extra safety rules
- A local variable must be given a value before it is read. «int x; System.out.println(x);» fails with "variable x might not have been initialized".
- You cannot declare a local with the same name as another local that is still in scope. Inside a nested block, «int total = 5;» is an error if «total» already exists outside it.
- A parameter or local *can* have the same name as a field. It then **shadows** the field; inside objects you reach the field with «this.name».`,
        m: ['Using a loop variable after the loop has ended. Declare it before the loop if you need it later.', 'Reading a local variable before giving it a value: Java refuses to compile.', 'Turning everything into a static field to "make it visible". Pass values as parameters and return results instead.'],
        s: 'A variable lives from its declaration to the end of its block. Locals belong to a method, fields to a class. Java insists locals are assigned before use and forbids two locals with the same name in overlapping scopes.',
        q: [
          { k: 'mc', q: 'Where can a local variable declared inside an «if» block be used?', o: ['Only inside that block, after its declaration', 'Anywhere in the method', 'Anywhere in the class', 'Only before the if'], a: 0, e: 'Block scope ends at the closing brace.' },
          {
            k: 'out',
            code: R`int count = 0;
for (int i = 0; i < 3; i++) {
    int step = 2;
    count += step;
}
System.out.println(count);`,
            o: ['6', '2', '0', '3'],
            a: 0,
            e: '«count» is declared outside the loop, so it keeps adding 2 three times.'
          },
          {
            k: 'bug',
            code: R`int total = 0;
for (int i = 1; i <= 3; i++) {
    total += i;
}
System.out.println(i);`,
            a: 5,
            e: '«i» only exists inside the for loop, so this line does not compile. The result is in «total».',
            fix: 'System.out.println(total);'
          },
          { k: 'mc', q: 'An outer local «int x» is in scope. What happens if a nested block declares «int x» again?', o: ['Compile error: x is already defined', 'The inner x hides the outer one', 'Both share the same memory', 'The outer x is deleted'], a: 0, e: 'Java does not let one local shadow another local.' },
          { k: 'fill', q: 'Complete the compiler message for «int x; System.out.println(x);».', code: 'variable x might not have been ___', a: ['initialized', 'initialised'], e: 'Locals have no default value; they must be assigned before use.' }
        ],
        p: { task: 'Write a method «static int countLegalSquares()» that loops over a board and keeps its counter in the right scope. Then try to print the loop variable after the loop and read the compiler error.' }
      },
      {
        t: 'Arrays: rows of values',
        b: R`
An **array** stores a fixed number of values of the same type, side by side, like the 8 squares of a rank. Each value has an **index** starting at 0.

~~~java
String[] files = {"a", "b", "c", "d", "e", "f", "g", "h"};
System.out.println(files[0]);                  // a
System.out.println(files[files.length - 1]);   // h
System.out.println(files.length);              // 8 (no brackets for arrays)

int[] captures = new int[3];                   // {0, 0, 0}
captures[1] = 2;
~~~

New arrays are filled with **default values**: «0» for numbers, «false» for booleans, «'\u0000'» for chars and «null» for objects such as Strings.

### The Arrays helper class
Printing an array directly shows something like «[I@1b6d3586» (its type and a hash code). Use «java.util.Arrays»:

~~~java
import java.util.Arrays;

int[] ratings = {1720, 1500, 2100, 1610};
System.out.println(Arrays.toString(ratings));   // [1720, 1500, 2100, 1610]
Arrays.sort(ratings);
System.out.println(Arrays.toString(ratings));   // [1500, 1610, 1720, 2100]

int[] bigger = Arrays.copyOf(ratings, 6);       // [1500, 1610, 1720, 2100, 0, 0]
int[] row = new int[8];
Arrays.fill(row, 1);                            // eight 1s
~~~

### Arrays are references
An array variable holds a **reference** to the array, not the values themselves. Copying the variable shares the same array:

~~~java
int[] a = {1, 2, 3};
int[] b = a;          // same array, two names
b[0] = 99;
System.out.println(a[0]);   // 99
~~~

Use «Arrays.copyOf» or «a.clone()» when you want a separate copy. An array's size never changes; for a growing list you will meet «ArrayList» in the next rank.`,
        m: ['Using an index equal to the length: valid indexes are 0 to «length - 1».', 'Printing an array with println and getting «[I@...». Use «Arrays.toString».', 'Expecting «int[] b = a;» to copy the values. It only copies the reference.'],
        s: 'Arrays hold a fixed number of same-typed values indexed from 0, with «length» telling their size. New arrays get default values. «Arrays.toString», «sort», «fill» and «copyOf» help, and array variables are references.',
        q: [
          {
            k: 'out',
            code: R`int[] a = {3, 1, 2};
int[] b = a;
b[0] = 9;
System.out.println(a[0] + " " + a.length);`,
            o: ['9 3', '3 3', '9 4', '3 2'],
            a: 0,
            e: 'a and b refer to the same array, so changing b[0] changes a[0].'
          },
          { k: 'mc', q: 'What values does «new int[5]» contain?', o: ['Five zeros', 'Nothing; reading it crashes', 'Five nulls', 'Random numbers'], a: 0, e: 'Numeric array elements default to 0.' },
          { k: 'fill', q: 'Print the array contents in a readable form.', code: 'System.out.println(Arrays.___(ratings));', a: ['toString'], e: '«Arrays.toString» gives text like [1, 2, 3].' },
          {
            k: 'bug',
            code: R`int[] moves = new int[3];
moves[0] = 10;
moves[3] = 30;`,
            a: 3,
            e: 'An array of 3 has indexes 0, 1 and 2. Index 3 throws ArrayIndexOutOfBoundsException.',
            fix: 'moves[2] = 30;'
          },
          {
            k: 'out',
            code: R`int[] r = {4, 8, 15};
int sum = 0;
for (int x : r) sum += x;
System.out.println(sum / r.length);`,
            o: ['9', '27', '9.0', '3'],
            a: 0,
            e: 'The sum is 27 and 27 / 3 is 9 (integer division).'
          },
          { k: 'mc', q: 'Why does «System.out.println(arr)» print something like «[I@1b6d3586»?', o: ['Arrays do not override toString, so you see the type and a hash code', 'The array is corrupted', 'It is the memory address in binary', 'The array is empty'], a: 0, e: 'Use «Arrays.toString(arr)» to see the values.' }
        ],
        p: { task: 'Store the ratings of five club players in an array, sort it, and print the lowest, the highest and the average.' }
      },
      {
        t: 'Two-dimensional arrays: the board',
        b: R`
A chessboard is a grid, so it fits a **two-dimensional array**: an array of rows, where each row is itself an array.

~~~java
char[][] board = new char[8][8];            // 8 rows of 8 squares
for (int r = 0; r < 8; r++) {
    for (int c = 0; c < 8; c++) {
        board[r][c] = '.';
    }
}
board[0][4] = 'K';                           // row 0, column 4
board[7][4] = 'k';

for (char[] row : board) {
    System.out.println(new String(row));     // first line: ....K...
}
~~~

### Rows and columns
«board.length» is the number of rows. «board[r].length» is the length of row «r». Always use the row's own length for the inner loop.

~~~java
import java.util.Arrays;

int[][] grid = {
    {1, 2, 3},
    {4, 5, 6}
};
System.out.println(grid.length);                 // 2 rows
System.out.println(grid[0].length);              // 3 columns
System.out.println(grid[1][2]);                  // 6
System.out.println(Arrays.deepToString(grid));   // [[1, 2, 3], [4, 5, 6]]
~~~

### From "e4" to indexes
Chars are numbers underneath, so subtraction turns a square name into array positions:

~~~java
String square = "e4";
int col = square.charAt(0) - 'a';    // 'e' - 'a' = 4
int row = square.charAt(1) - '1';    // '4' - '1' = 3
System.out.println(col + "," + row); // 4,3
~~~

Rows do not all need the same length. A **jagged array** such as «int[][] tri = new int[3][];» lets you create each row separately.`,
        m: ['Using «grid.length» for the inner loop when the rows have a different length from the number of rows.', 'Mixing up the order: «board[row][col]», not «board[col][row]». Pick one meaning and stick to it.', 'Printing a 2D array with «Arrays.toString»; use «Arrays.deepToString» for nested arrays.'],
        s: 'A 2D array is an array of arrays: «grid[row][col]». Use «grid.length» for rows and «grid[r].length» for columns, nested loops to visit every cell, and «Arrays.deepToString» to print it.',
        q: [
          {
            k: 'out',
            code: R`int[][] g = {{1, 2}, {3, 4}, {5, 6}};
System.out.println(g.length + " " + g[0].length + " " + g[2][1]);`,
            o: ['3 2 6', '2 3 6', '3 2 5', '6 2 3'],
            a: 0,
            e: 'There are 3 rows of 2 values; row 2, column 1 holds 6.'
          },
          { k: 'mc', q: 'How many squares does «new char[8][8]» hold?', o: ['64', '16', '8', '88'], a: 0, e: '8 rows times 8 columns.' },
          { k: 'fill', q: 'Turn the file letter of a square such as "e4" into a column index 0–7.', code: "int col = square.charAt(0) - ___;", a: ["'a'", '97'], e: "Subtracting 'a' maps 'a' to 0, 'b' to 1 and so on." },
          {
            k: 'bug',
            code: R`int[][] g = new int[3][4];
for (int r = 0; r < g.length; r++) {
    for (int c = 0; c < g.length; c++) {
        g[r][c] = r + c;
    }
}`,
            a: 3,
            e: 'The grid has 4 columns but «g.length» is 3 (rows), so the last column is never filled.',
            fix: '    for (int c = 0; c < g[r].length; c++) {'
          },
          {
            k: 'out',
            code: R`int total = 0;
int[][] g = {{1, 2, 3}, {4, 5, 6}};
for (int[] row : g) {
    total += row[0];
}
System.out.println(total);`,
            o: ['5', '21', '6', '3'],
            a: 0,
            e: 'Only the first value of each row is added: 1 + 4.'
          }
        ],
        p: { task: 'Create an 8×8 char board filled with «.», place rooks («R») on a1 and h1 using the square-to-index trick, and print the board.' }
      },
      {
        t: 'Recursion: methods that call themselves',
        b: R`
A **recursive** method solves a problem by calling itself on a smaller version of the same problem. Every recursive method needs:
1. A **base case**: a simple input it answers directly, which stops the recursion.
2. A **recursive case**: it calls itself with input that moves closer to the base case.

~~~java
static int factorial(int n) {
    if (n <= 1) return 1;            // base case
    return n * factorial(n - 1);     // recursive case
}
// factorial(5) = 5 * 4 * 3 * 2 * 1 = 120
~~~

### The wheat and chessboard legend
A king promised one grain of wheat on the first square, two on the second, four on the third, doubling every time:

~~~java
static long grains(int square) {
    if (square == 1) return 1;
    return 2 * grains(square - 1);
}

public static void main(String[] args) {
    System.out.println(grains(10));   // 512
}
~~~

Square 64 needs 2 to the power 63 grains, one more than the largest «long» can hold, so it would overflow. «java.math.BigInteger» handles numbers that large.

### How the calls stack up
Each call waits for the one it made. Calls pile up on the **call stack**, then finish in reverse order:

~~~java
static void show(int n) {
    if (n == 0) return;
    show(n - 1);              // first go deeper
    System.out.print(n);      // then print on the way back
}
// show(3) prints 123
~~~

If the base case is missing or never reached, the stack fills up and Java throws **StackOverflowError**. Many recursive methods can also be written with a loop, which is often faster in Java.`,
        m: ['Forgetting the base case, causing StackOverflowError.', 'Recursing with an argument that does not move towards the base case (for example «n + 1» instead of «n - 1»).', 'Using recursion for very deep problems such as counting to a million; a loop is safer there.'],
        s: 'A recursive method has a base case that stops and a recursive case that shrinks the problem. Calls build up on the call stack and finish in reverse order; without a reachable base case you get StackOverflowError.',
        q: [
          {
            k: 'out',
            code: R`static int sum(int n) {
    if (n == 0) return 0;
    return n + sum(n - 1);
}
// in main:
System.out.println(sum(4));`,
            o: ['10', '4', '0', '24'],
            a: 0,
            e: '4 + 3 + 2 + 1 + 0 = 10.'
          },
          { k: 'mc', q: 'What is the base case of a recursive method?', o: ['The input it answers directly without calling itself', 'The first line of the class', 'The largest possible input', 'The return type'], a: 0, e: 'The base case stops the chain of calls.' },
          { k: 'mc', q: 'What happens when recursion never reaches its base case?', o: ['StackOverflowError', 'It returns 0', 'It loops forever with no error', 'The compiler refuses it'], a: 0, e: 'Each call uses stack space until the stack runs out.' },
          { k: 'fill', q: 'Complete the recursive factorial.', code: 'static int factorial(int n) { if (n <= 1) return 1; return n * ___(n - 1); }', a: ['factorial'], e: 'The method calls itself with a smaller n.' },
          {
            k: 'bug',
            code: R`static int countdown(int n) {
    if (n == 0) return 0;
    System.out.println(n);
    return countdown(n + 1);
}`,
            a: 4,
            e: 'Counting up never reaches 0 for a positive n, so the stack overflows.',
            fix: '    return countdown(n - 1);'
          },
          {
            k: 'out',
            code: R`static void show(int n) {
    if (n == 0) return;
    show(n - 1);
    System.out.print(n);
}
// in main:
show(3);`,
            o: ['123', '321', '3', '0123'],
            a: 0,
            e: 'The deepest call (n = 1) prints first, then each waiting call prints as it returns.'
          }
        ],
        p: { task: 'Write a recursive method «static int digitSum(int n)» that adds the digits of a number (digitSum(2810) is 11). Hint: use «n % 10» and «n / 10».' }
      },
      {
        t: 'Problem solving step by step',
        b: R`
Knowing loops and methods is like knowing how the pieces move. Winning needs a plan. A reliable plan for small programs:

1. **Understand** the problem. Say it in your own words.
2. **Work examples by hand**, including odd ones: empty input, zero, the largest value. These unusual inputs are **edge cases**.
3. **Break it down** into small methods, each doing one job.
4. **Write** the simplest version that works.
5. **Trace** it: follow the code line by line with a real example, writing down each variable's value.
6. **Test** it with your examples, especially the edge cases.

### Example: is this a knight move?
By hand: a knight moves 2 squares one way and 1 the other. So compare the file difference and the rank difference.

~~~java
static boolean isKnightMove(String from, String to) {
    int df = Math.abs(from.charAt(0) - to.charAt(0));   // file distance
    int dr = Math.abs(from.charAt(1) - to.charAt(1));   // rank distance
    return (df == 1 && dr == 2) || (df == 2 && dr == 1);
}
// isKnightMove("g1", "f3") -> true
// isKnightMove("g1", "g3") -> false
~~~

### Example: count the material
Break it down: loop over each piece letter, look up its value, add it up.

~~~java
static int material(String pieces) {
    int total = 0;
    for (int i = 0; i < pieces.length(); i++) {
        total += switch (pieces.charAt(i)) {
            case 'Q' -> 9;
            case 'R' -> 5;
            case 'B', 'N' -> 3;
            case 'P' -> 1;
            default -> 0;
        };
    }
    return total;
}
// material("QRRBNPPP") -> 28
// material("") -> 0   (edge case: no pieces)
~~~

### Tracing
To trace «material("RP")», write a little list: start total = 0; i = 0 reads 'R', total = 5; i = 1 reads 'P', total = 6; the loop ends and 6 is returned. Tracing like this finds most beginner bugs faster than guessing.`,
        m: ['Starting to type before understanding the problem or trying an example by hand.', 'Testing only the "normal" case and forgetting edge cases such as an empty string.', 'Writing one huge «main» instead of small methods that can be tested on their own.'],
        s: 'Understand the problem, work examples (including edge cases), break it into small methods, write a simple version, trace it line by line and test it.',
        q: [
          {
            k: 'out',
            code: R`int[] r = {1500, 2100, 1720};
int maxIndex = 0;
for (int i = 1; i < r.length; i++) {
    if (r[i] > r[maxIndex]) maxIndex = i;
}
System.out.println(maxIndex);`,
            o: ['1', '2100', '0', '2'],
            a: 0,
            e: 'The loop remembers the position of the largest value, 2100, which is at index 1.'
          },
          { k: 'mc', q: 'What is a good first step before writing code?', o: ['Work through a few examples by hand', 'Pick the longest variable names', 'Write all the code in main', 'Add as many comments as possible'], a: 0, e: 'Examples reveal what the program must actually do.' },
          { k: 'mc', q: 'Which of these is an edge case for a method that averages ratings?', o: ['An empty array', 'An array with three typical ratings', 'An array sorted in order', 'An array of club players'], a: 0, e: 'An empty array would cause a division by zero unless handled.' },
          { k: 'fill', q: 'Get the distance between two numbers, ignoring the sign.', code: 'int df = Math.___(a - b);', a: ['abs'], e: '«Math.abs» returns the absolute value.' },
          {
            k: 'bug',
            code: R`int[] nums = {2, 5, 8, 11};
int evens = 0;
for (int n : nums) {
    if (n % 2 == 1) evens++;
}
System.out.println(evens);`,
            a: 4,
            e: 'This counts odd numbers. An even number has remainder 0 when divided by 2.',
            fix: '    if (n % 2 == 0) evens++;'
          }
        ],
        p: { task: 'Write «static boolean isRookMove(String from, String to)»: true when both squares share a file or a rank (but are not the same square). List three edge cases and test them.' }
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`int i = 0;
while (i < 10) i += 3;
System.out.println(i);`,
        o: ['12', '9', '10', '3'],
        a: 0,
        e: '0 → 3 → 6 → 9 → 12, then the loop stops.'
      },
      { k: 'mc', q: 'What is the return type of a method that returns nothing?', o: ['void', 'null', 'none', 'empty'], a: 0, e: 'void.' },
      {
        k: 'out',
        code: R`int day = 6;
String type = switch (day) {
    case 6, 7 -> "weekend";
    default -> "weekday";
};
System.out.println(type);`,
        o: ['weekend', 'weekday', '6', 'weekendweekday'],
        a: 0,
        e: 'One case can list several values; 6 matches «case 6, 7».'
      },
      {
        k: 'out',
        code: R`int count = 0;
for (int i = 0; i < 3; i++) {
    for (int j = i; j < 3; j++) {
        count++;
    }
}
System.out.println(count);`,
        o: ['6', '9', '3', '5'],
        a: 0,
        e: 'The inner loop runs 3, then 2, then 1 times: 6 in total.'
      },
      { k: 'mc', q: 'A static field and a local variable: which can every method in the class see?', o: ['The static field', 'The local variable', 'Both', 'Neither'], a: 0, e: 'Locals are limited to their block; fields belong to the class.' },
      { k: 'fill', q: 'Create an array with one slot for every square of the board.', code: 'int[] squares = new int[___];', a: ['64', '8 * 8', '8*8'], e: 'A chessboard has 8 × 8 = 64 squares.' },
      {
        k: 'bug',
        code: R`int[][] board = new int[8][8];
board[8][0] = 1;`,
        a: 2,
        e: 'Valid row indexes are 0 to 7, so index 8 throws ArrayIndexOutOfBoundsException.',
        fix: 'board[7][0] = 1;'
      },
      {
        k: 'out',
        code: R`static int power(int b, int e) {
    if (e == 0) return 1;
    return b * power(b, e - 1);
}
// in main:
System.out.println(power(2, 5));`,
        o: ['32', '10', '25', '16'],
        a: 0,
        e: '2 multiplied by itself 5 times is 32; e == 0 is the base case.'
      },
      { k: 'mc', q: 'How does Java choose between overloaded methods «add(int, int)» and «add(double, double)»?', o: ['By the types of the arguments at compile time', 'At random', 'It always picks the first one written', 'By the return type only'], a: 0, e: 'Overload resolution looks at the argument types.' },
      {
        k: 'out',
        code: R`int[] a = {5, 3, 9, 1};
Arrays.sort(a);
System.out.println(a[0] + a[3]);`,
        o: ['10', '6', '51', '19'],
        a: 0,
        e: 'After sorting, a is [1, 3, 5, 9], so 1 + 9 = 10.'
      },
      {
        k: 'bug',
        code: R`public class Main {
    int twice(int n) { return n * 2; }
    public static void main(String[] args) {
        System.out.println(twice(4));
    }
}`,
        a: 2,
        e: 'Static main cannot call an instance method without an object. Making twice static fixes it.',
        fix: '    static int twice(int n) { return n * 2; }'
      },
      { k: 'fill', q: 'Complete the loop that always runs at least once.', code: 'do { x--; } ___ (x > 0);', a: ['while'], e: 'A do-while loop checks its condition at the end.' },
      { k: 'mc', q: 'In «a || b», when is b evaluated?', o: ['Only when a is false', 'Only when a is true', 'Always, before a', 'Never'], a: 0, e: 'If a is true the whole expression is already true, so || short-circuits.' },
      {
        k: 'out',
        code: R`int n = 10;
do {
    n -= 4;
} while (n > 3);
System.out.println(n);`,
        o: ['2', '6', '-2', '10'],
        a: 0,
        e: '10 becomes 6 (still above 3), then 2, and the loop stops.'
      }
    ]
  });
})();
