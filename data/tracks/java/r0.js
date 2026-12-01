/* Java — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('java', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Your first Java program',
        b: R`
Java code lives inside **classes**. Every program starts running at a special method called «main».

~~~java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
        System.out.println(2 + 3);      // 5
        // a single-line comment
        /* a multi-line
           comment */
    }
}
~~~

### How Java runs
1. You write «Main.java».
2. The compiler «javac» turns it into **bytecode** («Main.class»).
3. The **Java Virtual Machine (JVM)** runs the bytecode on any operating system.

~~~bash
javac Main.java
java Main
# Java 11+ can also run a single file directly:
java Main.java
~~~

Statements end with «;» and blocks use «{ }». The file name must match the public class name.`,
        m: ['Naming the file differently from the public class (class Main must be in Main.java).', 'Forgetting a semicolon at the end of a statement.', 'Writing «system.out.println» — Java is case-sensitive: «System».'],
        s: 'Java programs are classes with a «main» method. «javac» compiles to bytecode, the JVM runs it, and «System.out.println» prints a line.',
        q: [
          {
            k: 'out',
            code: R`System.out.println("e4");
System.out.println(1 + 2 + "3");`,
            o: ['e4\n33', 'e4\n123', 'e4\n6', 'e4 33'],
            a: 0,
            e: 'Left to right: 1 + 2 = 3, then 3 + "3" joins to "33".'
          },
          { k: 'mc', q: 'What runs Java bytecode?', o: ['The JVM', 'The browser', 'javac', 'The CPU directly'], a: 0, e: 'The Java Virtual Machine executes bytecode.' },
          { k: 'fill', q: 'Complete the entry-point signature.', code: 'public static void ___(String[] args) {', a: ['main'], e: 'The JVM looks for «main».' }
        ],
        p: { task: 'Write a program that prints your name and your favourite opening on two lines, then run it with «java Main.java».' }
      },
      {
        t: 'Variables and primitive types',
        b: R`
Java is **statically typed**: every variable has a type that never changes.

~~~java
int rating = 1450;           // whole number (32-bit)
long games = 3_000_000_000L; // big whole number (64-bit)
double winRate = 0.62;       // decimal
boolean isChampion = false;
char file = 'e';             // a single character (single quotes)
String player = "Ada";       // text (a class, not a primitive)

var opening = "Sicilian";    // 'var' infers the type (Java 10+)
final int BOARD_SIZE = 8;    // final = cannot be reassigned
~~~

### The 8 primitives
«byte», «short», «int», «long», «float», «double», «char», «boolean». Everything else (like «String») is an **object**.

### Casting
~~~java
double d = 7.9;
int i = (int) d;             // 7 (the decimal part is cut off)
int fromText = Integer.parseInt("42");
String back = String.valueOf(42);
~~~`,
        m: ['Using double quotes for a char: «char c = "e";» is an error.', 'Integer overflow: an int maxes out at about 2.1 billion.', 'Expecting «(int) 7.9» to round — it truncates to 7.'],
        s: 'Java has 8 primitive types plus objects like String. Use «var» for inference and «final» for constants.',
        q: [
          {
            k: 'out',
            code: R`int a = 7;
int b = 2;
System.out.println(a / b);
System.out.println((double) a / b);`,
            o: ['3\n3.5', '3.5\n3.5', '3\n3', '3.5\n3'],
            a: 0,
            e: 'int / int gives an int; casting one side first gives a double.'
          },
          { k: 'mc', q: 'Which is NOT a primitive type?', o: ['String', 'int', 'boolean', 'char'], a: 0, e: 'String is a class.' },
          {
            k: 'bug',
            code: R`final int MAX = 8;
int moves = 0;
MAX = 9;`,
            a: 3,
            e: 'A final variable cannot be reassigned.',
            fix: 'Remove the reassignment (or drop final).'
          }
        ],
        p: { task: 'Declare variables for a player\'s name, rating and win rate, then print them in one sentence.' }
      },
      {
        t: 'Operators and strings',
        b: R`
~~~java
int x = 17;
System.out.println(x / 5);   // 3
System.out.println(x % 5);   // 2
x += 3;                      // 20
x++;                         // 21

String piece = "queen";
System.out.println(piece.toUpperCase());     // QUEEN
System.out.println(piece.length());          // 5  (a method, with brackets)
System.out.println(piece.charAt(0));         // q
System.out.println(piece.substring(1, 3));   // ue
System.out.println(piece.contains("ee"));    // true

String msg = String.format("%s is worth %d points", "Rook", 5);
System.out.println(msg);
~~~

### Comparing strings
Use «.equals()», never «==». «==» checks whether two references point to the same object.

~~~java
String a = new String("e4");
String b = new String("e4");
System.out.println(a == b);       // false
System.out.println(a.equals(b));  // true
~~~

### Text blocks (Java 15+)
~~~java
String pgn = """
    1. e4 e5
    2. Nf3 Nc6
    """;
~~~`,
        m: ['Comparing strings with «==».', 'Calling «length» without brackets on a String (it is «length()»; arrays use «length» without brackets).', 'Forgetting that Strings are immutable — «s.toUpperCase()» returns a new string.'],
        s: 'Arithmetic works like maths with integer division; Strings have methods like length(), charAt(), substring(); compare them with equals().',
        q: [
          {
            k: 'out',
            code: R`String s = "knight";
System.out.println(s.substring(1, 4).toUpperCase());`,
            o: ['NIG', 'KNI', 'NIGH', 'nig'],
            a: 0,
            e: 'substring(1, 4) is "nig", uppercased "NIG".'
          },
          { k: 'mc', q: 'How should you check if two Strings have the same text?', o: ['«a.equals(b)»', '«a == b»', '«a = b»', '«a.same(b)»'], a: 0, e: 'equals compares content.' },
          { k: 'fill', q: 'Get the number of characters in s.', code: 'int n = s.___();', a: ['length'], e: 'Strings use the method length().' }
        ],
        p: { task: 'Given 95 minutes, print it as "1h 35m" using / and %.' }
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`int x = 10;
x %= 4;
System.out.println(x);`,
        o: ['2', '2.5', '0', '4'],
        a: 0,
        e: '10 % 4 = 2.'
      },
      { k: 'mc', q: 'Which keyword makes a variable a constant?', o: ['final', 'const', 'static', 'let'], a: 0, e: 'Java uses final (const is reserved but unused).' }
    ]
  });
})();
