/* Java — full track (quiz-based; a JVM is too heavy to run free in the browser). */
(function () {
  var R = String.raw;
  CC.registerTrack({
    id: 'java', name: 'Java', lang: 'java',
    ranks: [
      /* ============ ♙ PAWN ============ */
      { title: 'First moves', lessons: [
        { t: 'Your first Java program',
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
          m: ["Naming the file differently from the public class (class Main must be in Main.java).", "Forgetting a semicolon at the end of a statement.", "Writing «system.out.println» — Java is case-sensitive: «System»."],
          s: "Java programs are classes with a «main» method. «javac» compiles to bytecode, the JVM runs it, and «System.out.println» prints a line.",
          q: [
            { k: 'out', code: R`System.out.println("e4");
System.out.println(1 + 2 + "3");`, o: ['e4\n33', 'e4\n123', 'e4\n6', 'e4 33'], a: 0, e: 'Left to right: 1 + 2 = 3, then 3 + "3" joins to "33".' },
            { k: 'mc', q: 'What runs Java bytecode?', o: ['The JVM', 'The browser', 'javac', 'The CPU directly'], a: 0, e: 'The Java Virtual Machine executes bytecode.' },
            { k: 'fill', q: 'Complete the entry-point signature.', code: R`public static void ___(String[] args) {`, a: ['main'], e: 'The JVM looks for «main».' }
          ],
          p: { task: 'Write a program that prints your name and your favourite opening on two lines, then run it with «java Main.java».' } },

        { t: 'Variables and primitive types',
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
          m: ["Using double quotes for a char: «char c = \"e\";» is an error.", "Integer overflow: an int maxes out at about 2.1 billion.", "Expecting «(int) 7.9» to round — it truncates to 7."],
          s: "Java has 8 primitive types plus objects like String. Use «var» for inference and «final» for constants.",
          q: [
            { k: 'out', code: R`int a = 7;
int b = 2;
System.out.println(a / b);
System.out.println((double) a / b);`, o: ['3\n3.5', '3.5\n3.5', '3\n3', '3.5\n3'], a: 0, e: 'int / int gives an int; casting one side first gives a double.' },
            { k: 'mc', q: 'Which is NOT a primitive type?', o: ['String', 'int', 'boolean', 'char'], a: 0, e: 'String is a class.' },
            { k: 'bug', code: R`final int MAX = 8;
int moves = 0;
MAX = 9;`, a: 3, e: 'A final variable cannot be reassigned.', fix: 'Remove the reassignment (or drop final).' }
          ],
          p: { task: 'Declare variables for a player\'s name, rating and win rate, then print them in one sentence.' } },

        { t: 'Operators and strings',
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
          m: ["Comparing strings with «==».", "Calling «length» without brackets on a String (it is «length()»; arrays use «length» without brackets).", "Forgetting that Strings are immutable — «s.toUpperCase()» returns a new string."],
          s: "Arithmetic works like maths with integer division; Strings have methods like length(), charAt(), substring(); compare them with equals().",
          q: [
            { k: 'out', code: R`String s = "knight";
System.out.println(s.substring(1, 4).toUpperCase());`, o: ['NIG', 'KNI', 'NIGH', 'nig'], a: 0, e: 'substring(1, 4) is "nig", uppercased "NIG".' },
            { k: 'mc', q: 'How should you check if two Strings have the same text?', o: ['«a.equals(b)»', '«a == b»', '«a = b»', '«a.same(b)»'], a: 0, e: 'equals compares content.' },
            { k: 'fill', q: 'Get the number of characters in s.', code: R`int n = s.___();`, a: ['length'], e: 'Strings use the method length().' }
          ],
          p: { task: 'Given 95 minutes, print it as "1h 35m" using / and %.' } }
      ], exam: [
        { k: 'out', code: R`int x = 10;
x %= 4;
System.out.println(x);`, o: ['2', '2.5', '0', '4'], a: 0, e: '10 % 4 = 2.' },
        { k: 'mc', q: 'Which keyword makes a variable a constant?', o: ['final', 'const', 'static', 'let'], a: 0, e: 'Java uses final (const is reserved but unused).' }
      ]},

      /* ============ ♘ KNIGHT ============ */
      { title: 'Control the board', lessons: [
        { t: 'Conditions and switch',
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
          m: ["Using «=» in a condition — Java will not compile «if (x = 5)» for ints, but it is still a common typo.", "Forgetting «break» in old-style switch statements.", "Comparing Strings with == in conditions."],
          s: "Use if / else if / else, the ternary operator, short-circuit logic, and modern arrow switch expressions.",
          q: [
            { k: 'out', code: R`int x = 4;
String r = switch (x % 3) {
    case 0 -> "zero";
    case 1 -> "one";
    default -> "two";
};
System.out.println(r);`, o: ['one', 'zero', 'two', 'four'], a: 0, e: '4 % 3 is 1.' },
            { k: 'mc', q: 'In «a != null && a.length() > 0», why is it safe when a is null?', o: ['&& short-circuits, so length() is never called', 'Java ignores null', 'length() returns 0 for null', 'It is not safe'], a: 0, e: 'The right side is skipped when the left is false.' },
            { k: 'bug', code: R`int moves = 0;
if (moves == 0) {
    System.out.println("Start");
} else (moves > 0) {
    System.out.println("Playing");
}`, a: 4, e: 'A condition after else needs «else if».', fix: '} else if (moves > 0) {' }
          ],
          p: { task: 'Write a switch expression that converts "w"/"b" into "White"/"Black".' } },

        { t: 'Loops',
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
          m: ["Off-by-one: «i <= arr.length» goes past the last index (ArrayIndexOutOfBoundsException).", "Modifying a list while looping over it with for-each (ConcurrentModificationException).", "Infinite while loops."],
          s: "Java has for, enhanced for-each, while and do-while loops, plus break, continue and labelled breaks.",
          q: [
            { k: 'out', code: R`int sum = 0;
for (int i = 0; i < 5; i++) {
    if (i == 2) continue;
    sum += i;
}
System.out.println(sum);`, o: ['8', '10', '6', '3'], a: 0, e: '0 + 1 + 3 + 4 = 8 (2 is skipped).' },
            { k: 'mc', q: 'Which loop always runs at least once?', o: ['do-while', 'while', 'for', 'for-each'], a: 0, e: 'do-while checks the condition after the body.' },
            { k: 'fill', q: 'Loop over every value in the array.', code: R`for (int r ___ ratings) { }`, a: [':'], e: 'Enhanced for uses a colon.' }
          ],
          p: { task: 'Print the 8 squares of the first rank using a loop over the chars \'a\' to \'h\'.' } },

        { t: 'Methods',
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
          m: ["Missing return type (use «void» when nothing is returned).", "Forgetting «return» in a non-void method — a compile error.", "Calling an instance method from static «main» without creating an object."],
          s: "Methods have a return type, parameters and a body; Java supports overloading and varargs; arguments are passed by value.",
          q: [
            { k: 'out', code: R`static void change(int x) { x = 99; }
// in main:
int a = 1;
change(a);
System.out.println(a);`, o: ['1', '99', '0', 'Error'], a: 0, e: 'The method gets a copy of a.' },
            { k: 'mc', q: 'Two methods with the same name but different parameters is called…', o: ['overloading', 'overriding', 'hiding', 'casting'], a: 0, e: 'Overloading is chosen at compile time by parameter types.' },
            { k: 'bug', code: R`static int square(int n) {
    int r = n * n;
}`, a: 2, e: 'A method declared to return int must return a value.', fix: '    return n * n;' }
          ],
          p: { task: 'Write «static boolean isLightSquare(int file, int rank)» (a=1); a1 is dark.' } }
      ], exam: [
        { k: 'out', code: R`int i = 0;
while (i < 10) i += 3;
System.out.println(i);`, o: ['12', '9', '10', '3'], a: 0, e: '0 → 3 → 6 → 9 → 12, then the loop stops.' },
        { k: 'mc', q: 'What is the return type of a method that returns nothing?', o: ['void', 'null', 'none', 'empty'], a: 0, e: 'void.' }
      ]},

      /* ============ ♗ BISHOP ============ */
      { title: 'Long diagonals', lessons: [
        { t: 'Arrays and collections',
          b: R`
~~~java
import java.util.*;

int[] scores = new int[3];            // fixed size, filled with 0
String[] files = {"a", "b", "c"};
System.out.println(files.length);     // 3 (no brackets for arrays)

List<String> moves = new ArrayList<>();   // resizable list
moves.add("e4"); moves.add("e5");
System.out.println(moves.get(0) + " " + moves.size());

Map<String, Integer> elo = new HashMap<>();
elo.put("Ada", 2810);
elo.put("Boris", 2765);
System.out.println(elo.getOrDefault("Chen", 0));

Set<String> captured = new HashSet<>(List.of("pawn", "pawn", "rook"));
System.out.println(captured.size());  // 2

for (var e : elo.entrySet()) {
    System.out.println(e.getKey() + " = " + e.getValue());
}
~~~

### Generics
«List<String>» means "a list of Strings". Collections hold objects, so primitives are **boxed**: «List<Integer>», not «List<int>».

«List.of(...)» and «Map.of(...)» create **immutable** collections.`,
          m: ["Using «List<int>» — use the wrapper «Integer».", "Adding to «List.of(...)» — it is immutable and throws UnsupportedOperationException.", "Comparing Integer objects with == (works for small values only)."],
          s: "Arrays are fixed-size; ArrayList, HashMap and HashSet are the everyday collections; generics specify element types.",
          q: [
            { k: 'out', code: R`List<Integer> a = new ArrayList<>(List.of(3, 1, 2));
a.add(5);
System.out.println(a.size() + " " + a.get(1));`, o: ['4 1', '4 3', '3 1', '5 2'], a: 0, e: 'Four elements; index 1 is 1.' },
            { k: 'mc', q: 'Which collection keeps only unique values?', o: ['HashSet', 'ArrayList', 'LinkedList', 'int[]'], a: 0, e: 'Sets reject duplicates.' },
            { k: 'fill', q: 'Read a map value, falling back to 0 if missing.', code: R`int r = elo.___("Zed", 0);`, a: ['getOrDefault'], e: 'getOrDefault avoids null.' }
          ],
          p: { task: 'Count how many times each opening move appears in a List<String> using a HashMap (hint: «merge(key, 1, Integer::sum)»).' } },

        { t: 'Exceptions',
          b: R`
~~~java
static int parseRating(String text) {
    try {
        return Integer.parseInt(text);
    } catch (NumberFormatException e) {
        System.out.println("Not a number: " + text);
        return 0;
    } finally {
        System.out.println("parse attempted");
    }
}
~~~

### Checked vs unchecked
- **Checked** exceptions (like «IOException») must be caught or declared with «throws».
- **Unchecked** exceptions (subclasses of «RuntimeException», like «NullPointerException», «IllegalArgumentException») do not.

~~~java
static void move(String square) {
    if (!square.matches("[a-h][1-8]")) {
        throw new IllegalArgumentException("Illegal square: " + square);
    }
}

class IllegalMoveException extends Exception {
    IllegalMoveException(String msg) { super(msg); }
}
~~~

### NullPointerException
The most common Java crash. Check for null, or use «Optional<T>» for values that might be missing: «Optional.ofNullable(x).orElse("none")».`,
          m: ["Catching «Exception» everywhere and hiding real problems.", "Empty catch blocks.", "Returning null instead of Optional or an empty collection."],
          s: "Use try / catch / finally, know checked vs unchecked exceptions, throw meaningful exceptions, and avoid nulls with Optional.",
          q: [
            { k: 'out', code: R`try {
    int[] a = new int[2];
    a[5] = 1;
    System.out.println("ok");
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println("caught");
} finally {
    System.out.println("done");
}`, o: ['caught\ndone', 'ok\ndone', 'done', 'caught'], a: 0, e: 'Index 5 is out of bounds; the catch then finally run.' },
            { k: 'mc', q: 'Which exception must be caught or declared?', o: ['IOException (checked)', 'NullPointerException', 'IllegalArgumentException', 'ArithmeticException'], a: 0, e: 'Checked exceptions are enforced by the compiler.' },
            { k: 'mc', q: 'What is Optional for?', o: ['Representing a value that may be absent', 'Optional method parameters', 'Making fields private', 'Speeding up loops'], a: 0, e: 'Optional makes "might be missing" explicit.' }
          ],
          p: { task: 'Write a method that divides two ints and throws IllegalArgumentException when the divisor is 0.' } },

        { t: 'Files and I/O',
          b: R`
Modern Java file handling uses «java.nio.file»:

~~~java
import java.nio.file.*;
import java.io.IOException;
import java.util.List;

public class Games {
    public static void main(String[] args) throws IOException {
        Path file = Path.of("games.txt");
        Files.writeString(file, "1. e4 e5\n2. Nf3 Nc6\n");

        List<String> lines = Files.readAllLines(file);
        System.out.println(lines.size() + " lines");

        try (var stream = Files.lines(file)) {          // try-with-resources
            stream.filter(l -> l.contains("Nf3")).forEach(System.out::println);
        }
    }
}
~~~

**try-with-resources** («try (resource) { }») closes files automatically — like Python's «with».

### Reading input
~~~java
import java.util.Scanner;
Scanner in = new Scanner(System.in);
System.out.print("Your name? ");
String name = in.nextLine();
~~~

### JSON
Java has no built-in JSON library; popular choices are **Jackson** and **Gson**.`,
          m: ["Forgetting to close streams (use try-with-resources).", "Ignoring IOException with an empty catch.", "Reading a huge file fully into memory instead of streaming with «Files.lines»."],
          s: "Use Path and Files for file I/O, try-with-resources for automatic closing, Scanner for console input, and Jackson/Gson for JSON.",
          q: [
            { k: 'mc', q: 'What does try-with-resources do?', o: ['Automatically closes resources', 'Retries on failure', 'Runs in a thread', 'Catches all errors'], a: 0, e: 'Resources declared in try ( ) are closed after the block.' },
            { k: 'mc', q: 'Which class has static helpers like readAllLines and writeString?', o: ['Files', 'Path', 'Scanner', 'System'], a: 0, e: 'java.nio.file.Files.' },
            { k: 'fill', q: 'Create a Path for "games.txt".', code: R`Path p = Path.___("games.txt");`, a: ['of'], e: 'Path.of (Java 11+).' }
          ],
          p: { task: 'Write a program that writes three moves to a file, reads them back and prints the count.' } }
      ], exam: [
        { k: 'mc', q: 'Why can\'t you write «List<int>»?', o: ['Generics need object types; use Integer', 'int is too small', 'Lists cannot store numbers', 'It is allowed'], a: 0, e: 'Primitives are boxed into wrapper classes.' },
        { k: 'mc', q: 'Which exception is unchecked?', o: ['NullPointerException', 'IOException', 'FileNotFoundException', 'SQLException'], a: 0, e: 'It extends RuntimeException.' }
      ]},

      /* ============ ♖ ROOK ============ */
      { title: 'Open files', lessons: [
        { t: 'Object-oriented Java',
          b: R`
~~~java
public abstract class Piece {
    private final String color;           // encapsulation: private field
    protected Piece(String color) { this.color = color; }
    public String getColor() { return color; }
    public abstract int value();          // subclasses must implement
    @Override public String toString() { return color + " " + getClass().getSimpleName(); }
}

public class Rook extends Piece {
    public Rook(String color) { super(color); }
    @Override public int value() { return 5; }
}

public interface Movable { boolean canMoveTo(String square); }
~~~

The four pillars: **encapsulation**, **inheritance**, **polymorphism** and **abstraction**.

### Records (Java 16+)
Immutable data classes in one line:
~~~java
public record Move(String from, String to) {}
Move m = new Move("e2", "e4");
System.out.println(m.to());   // e4
System.out.println(m);        // Move[from=e2, to=e4]
~~~

### equals and hashCode
If you override «equals», also override «hashCode», or HashMaps and HashSets will misbehave. Records do this for you.`,
          m: ["Public mutable fields — keep fields private and expose methods.", "Overriding equals without hashCode.", "Deep inheritance trees — prefer composition and interfaces."],
          s: "Classes encapsulate state; abstract classes and interfaces define contracts; records give immutable data classes; always pair equals with hashCode.",
          q: [
            { k: 'mc', q: 'What does @Override do?', o: ['Asks the compiler to check you really override a parent method', 'Makes a method faster', 'Makes it static', 'Hides the method'], a: 0, e: 'It catches typos in overriding methods.' },
            { k: 'out', code: R`record Sq(char f, int r) {}
System.out.println(new Sq('e', 4).equals(new Sq('e', 4)));`, o: ['true', 'false', 'Error', 'Sq[f=e, r=4]'], a: 0, e: 'Records generate value-based equals.' },
            { k: 'mc', q: 'Which pillar hides internal state behind methods?', o: ['Encapsulation', 'Inheritance', 'Polymorphism', 'Recursion'], a: 0, e: 'Encapsulation protects state.' }
          ],
          p: { task: 'Create an interface «Piece» with «int value()» and two records Knight and Rook implementing it.' } },

        { t: 'Packages, Maven/Gradle and JUnit',
          b: R`
### Packages
~~~java
package com.checkmate.engine;   // folder: com/checkmate/engine/

import java.util.List;
import static java.lang.Math.max;
~~~

### Build tools
**Maven** («pom.xml») and **Gradle** («build.gradle») download libraries, compile, test and package your code.
~~~bash
mvn package        # or
./gradlew build
~~~

### Testing with JUnit 5
~~~java
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class RatingTest {
    @Test
    void equalRatingsGiveHalf() {
        assertEquals(0.5, Elo.expected(1500, 1500), 1e-9);
    }

    @Test
    void rejectsNegativeRating() {
        assertThrows(IllegalArgumentException.class, () -> Elo.expected(-1, 1500));
    }
}
~~~
Mocking libraries such as **Mockito** replace real dependencies with fakes.`,
          m: ["Putting everything in the default package.", "Tests that print results instead of asserting them.", "Comparing doubles with assertEquals without a tolerance."],
          s: "Organise code in packages, build with Maven or Gradle, and test with JUnit 5 assertions (and Mockito for fakes).",
          q: [
            { k: 'mc', q: 'Which annotation marks a JUnit 5 test?', o: ['@Test', '@Run', '@Check', '@JUnit'], a: 0, e: '@Test from org.junit.jupiter.api.' },
            { k: 'mc', q: 'Which file configures a Maven project?', o: ['pom.xml', 'package.json', 'build.xml only', 'Cargo.toml'], a: 0, e: 'Project Object Model.' },
            { k: 'fill', q: 'Assert that code throws.', code: R`___(IllegalArgumentException.class, () -> f(-1));`, a: ['assertThrows'], e: 'assertThrows checks the exception type.' }
          ],
          p: { task: 'Write two JUnit tests for a «pieceValue(char)» method.' } },

        { t: 'Streams, lambdas and algorithms',
          b: R`
### Lambdas and streams
~~~java
List<Integer> ratings = List.of(1500, 2100, 1720, 2400);

List<Integer> strong = ratings.stream()
    .filter(r -> r >= 2000)
    .sorted()
    .toList();                               // [2100, 2400]

double avg = ratings.stream().mapToInt(Integer::intValue).average().orElse(0);
int max = Collections.max(ratings);
~~~

### Sorting with comparators
~~~java
record Player(String name, int rating) {}
List<Player> ps = new ArrayList<>(List.of(new Player("Ada", 2810), new Player("Bo", 2765)));
ps.sort(Comparator.comparingInt(Player::rating).reversed());
~~~

### Binary search
«Collections.binarySearch(sortedList, key)» and «Arrays.binarySearch(sortedArray, key)» are O(log n). Remember Big-O: HashMap lookups O(1), sorting O(n log n), nested loops O(n²).`,
          m: ["Reusing a stream after a terminal operation (streams are single-use).", "Side effects inside stream lambdas.", "Binary searching an unsorted list."],
          s: "Lambdas and streams express filtering, mapping and reducing; Comparators sort objects; know the Big-O of common operations.",
          q: [
            { k: 'out', code: R`System.out.println(List.of(1, 2, 3, 4).stream()
    .filter(n -> n % 2 == 0)
    .map(n -> n * 10)
    .toList());`, o: ['[20, 40]', '[10, 30]', '[2, 4]', '60'], a: 0, e: 'Evens are 2 and 4, times 10.' },
            { k: 'mc', q: 'What does «Player::rating» mean?', o: ['A method reference', 'A static field', 'A package name', 'A generic'], a: 0, e: 'Method references are shorthand lambdas.' },
            { k: 'mc', q: 'Average time to look up a key in a HashMap?', o: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], a: 0, e: 'Hash tables give constant average lookups.' }
          ],
          p: { task: 'Use a stream to find the names of players rated over 2700, sorted alphabetically.' } }
      ], exam: [
        { k: 'mc', q: 'Can a Java stream be reused after «.toList()»?', o: ['No — streams are single-use', 'Yes, any number of times', 'Only if parallel', 'Only with records'], a: 0, e: 'A consumed stream throws IllegalStateException.' },
        { k: 'mc', q: 'What do records generate automatically?', o: ['Constructor, accessors, equals, hashCode, toString', 'Only getters', 'Setters', 'Database tables'], a: 0, e: 'Records reduce boilerplate.' }
      ]},

      /* ============ ♕ QUEEN ============ */
      { title: 'Command the centre', lessons: [
        { t: 'Performance and the JVM',
          b: R`
The JVM uses a **JIT (just-in-time) compiler**: frequently run code is compiled to fast machine code while the program runs. So Java "warms up".

### Measure properly
Use **JMH** (Java Microbenchmark Harness) for micro-benchmarks — naive timing with «System.nanoTime()» is fooled by warm-up and dead-code elimination. Profile real apps with **Java Flight Recorder** / **JDK Mission Control** or async-profiler.

### Memory and garbage collection
Objects live on the **heap**; the **garbage collector** frees unused ones. Modern collectors (G1, ZGC) keep pauses short. Reduce garbage in hot loops:

~~~java
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 10_000; i++) sb.append(i).append(',');
String csv = sb.toString();       // not s += i in a loop!
~~~

### Common wins
- Pick the right collection (ArrayList vs LinkedList: ArrayList is almost always faster).
- Avoid boxing in hot paths (use «int[]» or «IntStream» instead of «List<Integer>»).
- Size collections up front when you know the size.
- Cache expensive results.`,
          m: ["Benchmarking without warm-up.", "String concatenation with += inside large loops.", "Choosing LinkedList for random access."],
          s: "The JIT warms up hot code; benchmark with JMH, profile with JFR, reduce allocations, avoid boxing, and choose collections wisely.",
          q: [
            { k: 'mc', q: 'What does the JIT compiler do?', o: ['Compiles hot bytecode to machine code at runtime', 'Compiles .java to .class', 'Collects garbage', 'Formats code'], a: 0, e: 'Just-in-time compilation speeds up hot paths.' },
            { k: 'mc', q: 'Best tool for building a long string in a loop?', o: ['StringBuilder', 'String +=', 'String.concat in a loop', 'char[] only'], a: 0, e: 'StringBuilder appends without creating new Strings each time.' },
            { k: 'mc', q: 'Which tool is designed for Java micro-benchmarks?', o: ['JMH', 'JUnit', 'Maven', 'javadoc'], a: 0, e: 'JMH handles warm-up and JIT pitfalls.' }
          ],
          p: { task: 'Explain why «List<Integer>» can be slower than «int[]» for summing a million numbers.' } },

        { t: 'Concurrency',
          b: R`
### Threads and executors
~~~java
import java.util.concurrent.*;

try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    Future<Integer> f = pool.submit(() -> analysePosition("e4"));
    System.out.println(f.get());   // waits for the result
}
~~~

### Virtual threads (Java 21+)
Lightweight threads managed by the JVM — you can run millions:
~~~java
try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 10_000; i++) {
        int id = i;
        exec.submit(() -> fetchGame(id));
    }
}
~~~

### Shared state
~~~java
AtomicInteger moves = new AtomicInteger();
moves.incrementAndGet();                         // thread-safe

Map<String, Integer> counts = new ConcurrentHashMap<>();
counts.merge("e4", 1, Integer::sum);             // thread-safe update

synchronized (lock) { /* one thread at a time */ }
~~~

### CompletableFuture
Compose async steps: «CompletableFuture.supplyAsync(this::load).thenApply(this::analyse).thenAccept(System.out::println);»`,
          m: ["Using plain HashMap or «count++» from several threads (race conditions).", "Creating raw Threads manually instead of using executors.", "Deadlocks from acquiring locks in different orders."],
          s: "Use executors (or virtual threads) instead of raw threads, protect shared state with atomics, concurrent collections or synchronized, and compose with CompletableFuture.",
          q: [
            { k: 'mc', q: 'Why is «count++» unsafe across threads?', o: ['It is read-modify-write, so updates can be lost', 'It throws an exception', 'ints cannot be shared', 'It is slow'], a: 0, e: 'Two threads can read the same value and both write +1.' },
            { k: 'mc', q: 'What did Java 21 make standard for massive I/O concurrency?', o: ['Virtual threads', 'Green threads from 1997', 'Coroutines keyword', 'async/await'], a: 0, e: 'Project Loom delivered virtual threads.' },
            { k: 'mc', q: 'Which map is safe for concurrent updates?', o: ['ConcurrentHashMap', 'HashMap', 'TreeMap', 'LinkedHashMap'], a: 0, e: 'ConcurrentHashMap supports thread-safe operations.' }
          ],
          p: { task: 'Describe how you would analyse 1,000 games in parallel and combine the results safely.' } },

        { t: 'Design patterns and architecture',
          b: R`
### Builder
~~~java
Game g = new Game.Builder()
    .white("Ada").black("Boris")
    .timeControl("3+2")
    .build();
~~~

### Strategy with interfaces
~~~java
interface Evaluator { int score(Position p); }
class MaterialEvaluator implements Evaluator { public int score(Position p) { return p.material(); } }
class Engine {
    private final Evaluator eval;
    Engine(Evaluator eval) { this.eval = eval; }   // dependency injection
}
~~~

### Factory, Observer, Repository
- **Factory** — creates objects without exposing «new» details.
- **Observer** — listeners notified of events (GUI frameworks use it heavily).
- **Repository** — hides database access behind an interface.

### Architecture
Typical Spring Boot layering: **Controller → Service → Repository**. Keep domain rules in plain Java classes that do not depend on the framework ("hexagonal" or "clean" architecture), so they are easy to test.`,
          m: ["Singletons everywhere (global state in disguise).", "God classes that do everything.", "Business logic inside controllers."],
          s: "Builder, Strategy, Factory, Observer and Repository solve common problems; layer apps as Controller → Service → Repository with framework-free domain code.",
          q: [
            { k: 'mc', q: 'Which pattern builds complex objects step by step?', o: ['Builder', 'Singleton', 'Observer', 'Adapter'], a: 0, e: 'Builders avoid huge constructors.' },
            { k: 'mc', q: 'Where should business rules live in a layered app?', o: ['Service/domain layer', 'Controller', 'SQL scripts', 'HTML templates'], a: 0, e: 'Keep controllers thin.' },
            { k: 'mc', q: 'Passing an Evaluator into Engine\'s constructor is an example of…', o: ['Dependency injection', 'Inheritance', 'Reflection', 'Serialization'], a: 0, e: 'Dependencies are provided from outside.' }
          ],
          p: { task: 'Sketch the classes for a chess-club REST API: controllers, services and repositories.' } }
      ], exam: [
        { k: 'mc', q: 'Which class gives thread-safe counters without locks?', o: ['AtomicInteger', 'Integer', 'int', 'Counter'], a: 0, e: 'Atomics use CPU compare-and-swap.' },
        { k: 'mc', q: 'Why do JVM benchmarks need warm-up?', o: ['The JIT optimises code after it runs a while', 'The CPU must heat up', 'Garbage must fill', 'It is a tradition'], a: 0, e: 'Early runs are interpreted.' }
      ]},

      /* ============ ♔ KING ============ */
      { title: 'Rule the board', lessons: [
        { t: 'Tooling and best practices',
          b: R`
- **IDE**: IntelliJ IDEA (free Community edition), Eclipse or VS Code.
- **Build**: Maven or Gradle with dependency locking.
- **Quality**: Checkstyle, SpotBugs, PMD, Error Prone; formatters such as google-java-format or Spotless.
- **Testing**: JUnit 5, AssertJ, Mockito, Testcontainers (real databases in Docker for tests).
- **Version**: use an LTS JDK (17, 21, 25).

### Effective Java habits
- Make classes immutable when you can (final fields, records).
- Prefer composition over inheritance.
- Return empty collections, not null.
- Use «Optional» for return values that may be absent (not for fields or parameters).
- Validate arguments early with «Objects.requireNonNull».
- Write Javadoc for public APIs.`,
          m: ["Returning null collections.", "Catching and logging the same exception at many layers.", "Using old Date/Calendar instead of java.time."],
          s: "Use an LTS JDK, a build tool, static analysis and solid testing libraries; prefer immutability, composition and clear APIs.",
          q: [
            { k: 'mc', q: 'What should a method return when there are no results?', o: ['An empty collection', 'null', '-1', 'An exception'], a: 0, e: 'Empty collections avoid NullPointerExceptions.' },
            { k: 'mc', q: 'Which API should you use for dates and times?', o: ['java.time', 'java.util.Date', 'Calendar', 'System.currentTime'], a: 0, e: 'java.time (Java 8+) is modern and immutable.' },
            { k: 'mc', q: 'Testcontainers is used to…', o: ['Run real services like databases in Docker during tests', 'Package JARs', 'Format code', 'Draw UML'], a: 0, e: 'It spins up throwaway containers for integration tests.' }
          ],
          p: { task: 'List the tools you would add to a new Java project and why.' } },

        { t: 'Code review and shipping',
          b: R`
### Review checklist
- Correctness and edge cases (nulls, empty lists, time zones).
- Thread safety of shared state.
- Exceptions: specific, meaningful, not swallowed.
- Resource handling: try-with-resources.
- Tests that cover the change.
- Naming and readability.

### Packaging and shipping
~~~bash
./mvnw package                    # builds target/app.jar
java -jar target/app.jar
docker build -t chess-api .       # container image
~~~
A **fat JAR** contains your code and all dependencies. Spring Boot creates one automatically. Deploy to any cloud that runs containers.

### Project idea
Build a Spring Boot REST API for a chess club: players, games, ELO updates. Add JUnit tests, Testcontainers with PostgreSQL, a Dockerfile, and a GitHub Actions workflow.`,
          m: ["Huge PRs mixing refactoring with features.", "Shipping without health checks or logs.", "Hard-coding secrets in source code (use environment variables)."],
          s: "Review for correctness, safety and tests; ship as a JAR or container; never commit secrets.",
          q: [
            { k: 'mc', q: 'What is a fat (uber) JAR?', o: ['A JAR that includes all dependencies', 'A slow JAR', 'A JAR with comments', 'A compressed JDK'], a: 0, e: 'It runs with just «java -jar».' },
            { k: 'mc', q: 'Where should API keys live?', o: ['Environment variables or a secrets manager', 'In the source code', 'In comments', 'In the README'], a: 0, e: 'Never commit secrets.' },
            { k: 'mc', q: 'Which is a strong review comment?', o: ['"This HashMap is shared between threads — should it be ConcurrentHashMap?"', '"Meh."', '"Rewrite in Kotlin."', '"LGTM" without reading'], a: 0, e: 'Specific and constructive.' }
          ],
          p: { task: 'Write a short PR description template: summary, how to test, risks.' } },

        { t: 'Interview preparation',
          b: R`
Common Java questions:
- «==» vs «equals()»; the equals/hashCode contract.
- How does HashMap work? (array of buckets, hashing, collisions turn into trees in Java 8+)
- Checked vs unchecked exceptions.
- «final», «finally» and (deprecated) «finalize».
- Abstract class vs interface (default methods since Java 8).
- String immutability and the string pool.
- Garbage collection basics; stack vs heap.
- Concurrency: synchronized, volatile, atomics, executors.

### Classic: reverse words
~~~java
static String reverseWords(String s) {
    String[] parts = s.trim().split("\\s+");
    Collections.reverse(Arrays.asList(parts));
    return String.join(" ", parts);
}
// reverseWords("the knight jumps") -> "jumps knight the"
~~~

Talk through your approach, state Big-O, and test edge cases (empty string, extra spaces).`,
          m: ["Confusing final, finally and finalize.", "Not mentioning complexity.", "Forgetting edge cases like empty input."],
          s: "Master equals/hashCode, HashMap internals, exceptions, OOP, immutability, memory and concurrency basics — and explain your reasoning.",
          q: [
            { k: 'mc', q: 'If two objects are equal by equals(), their hashCodes must be…', o: ['equal', 'different', 'zero', 'random'], a: 0, e: 'That is the equals/hashCode contract.' },
            { k: 'mc', q: 'What does «volatile» guarantee?', o: ['Visibility of writes across threads', 'Atomic increments', 'Faster code', 'Immutability'], a: 0, e: 'volatile ensures reads see the latest write, but ++ is still not atomic.' },
            { k: 'mc', q: 'Why are Java Strings immutable?', o: ['Safety, caching (string pool) and thread-safety', 'To save typing', 'Because of the JIT', 'They are not'], a: 0, e: 'Immutability enables sharing.' }
          ],
          p: { task: 'Explain out loud how a HashMap stores and finds a key.' } }
      ], exam: [
        { k: 'mc', q: 'Which keyword ensures a block runs after try/catch?', o: ['finally', 'final', 'finalize', 'ensure'], a: 0, e: 'finally always runs.' },
        { k: 'mc', q: 'Can interfaces have method bodies in modern Java?', o: ['Yes, default and static methods', 'No, never', 'Only private fields', 'Only constructors'], a: 0, e: 'Since Java 8.' }
      ]}
    ]
  });
})();
