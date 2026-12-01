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
          }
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

«break» exits a loop, «continue» skips to the next iteration. You can label outer loops to break out of nested loops: «outer: for (...) { for (...) { break outer; } }».`,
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
          { k: 'fill', q: 'Loop over every value in the array.', code: 'for (int r ___ ratings) { }', a: [':'], e: 'Enhanced for uses a colon.' }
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
Java always passes **copies of values**. For objects the copied value is a reference, so a method can change an object's contents but not make the caller's variable point to a new object.`,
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
          }
        ],
        p: { task: 'Write «static boolean isLightSquare(int file, int rank)» (a=1); a1 is dark.' }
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
      { k: 'mc', q: 'What is the return type of a method that returns nothing?', o: ['void', 'null', 'none', 'empty'], a: 0, e: 'void.' }
    ]
  });
})();
