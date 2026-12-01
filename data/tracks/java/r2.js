/* Java — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('java', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Arrays and collections',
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
        m: ['Using «List<int>» — use the wrapper «Integer».', 'Adding to «List.of(...)» — it is immutable and throws UnsupportedOperationException.', 'Comparing Integer objects with == (works for small values only).'],
        s: 'Arrays are fixed-size; ArrayList, HashMap and HashSet are the everyday collections; generics specify element types.',
        q: [
          {
            k: 'out',
            code: R`List<Integer> a = new ArrayList<>(List.of(3, 1, 2));
a.add(5);
System.out.println(a.size() + " " + a.get(1));`,
            o: ['4 1', '4 3', '3 1', '5 2'],
            a: 0,
            e: 'Four elements; index 1 is 1.'
          },
          { k: 'mc', q: 'Which collection keeps only unique values?', o: ['HashSet', 'ArrayList', 'LinkedList', 'int[]'], a: 0, e: 'Sets reject duplicates.' },
          { k: 'fill', q: 'Read a map value, falling back to 0 if missing.', code: 'int r = elo.___("Zed", 0);', a: ['getOrDefault'], e: 'getOrDefault avoids null.' }
        ],
        p: { task: 'Count how many times each opening move appears in a List<String> using a HashMap (hint: «merge(key, 1, Integer::sum)»).' }
      },
      {
        t: 'Exceptions',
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
        m: ['Catching «Exception» everywhere and hiding real problems.', 'Empty catch blocks.', 'Returning null instead of Optional or an empty collection.'],
        s: 'Use try / catch / finally, know checked vs unchecked exceptions, throw meaningful exceptions, and avoid nulls with Optional.',
        q: [
          {
            k: 'out',
            code: R`try {
    int[] a = new int[2];
    a[5] = 1;
    System.out.println("ok");
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println("caught");
} finally {
    System.out.println("done");
}`,
            o: ['caught\ndone', 'ok\ndone', 'done', 'caught'],
            a: 0,
            e: 'Index 5 is out of bounds; the catch then finally run.'
          },
          { k: 'mc', q: 'Which exception must be caught or declared?', o: ['IOException (checked)', 'NullPointerException', 'IllegalArgumentException', 'ArithmeticException'], a: 0, e: 'Checked exceptions are enforced by the compiler.' },
          { k: 'mc', q: 'What is Optional for?', o: ['Representing a value that may be absent', 'Optional method parameters', 'Making fields private', 'Speeding up loops'], a: 0, e: 'Optional makes "might be missing" explicit.' }
        ],
        p: { task: 'Write a method that divides two ints and throws IllegalArgumentException when the divisor is 0.' }
      },
      {
        t: 'Files and I/O',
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
        m: ['Forgetting to close streams (use try-with-resources).', 'Ignoring IOException with an empty catch.', 'Reading a huge file fully into memory instead of streaming with «Files.lines».'],
        s: 'Use Path and Files for file I/O, try-with-resources for automatic closing, Scanner for console input, and Jackson/Gson for JSON.',
        q: [
          { k: 'mc', q: 'What does try-with-resources do?', o: ['Automatically closes resources', 'Retries on failure', 'Runs in a thread', 'Catches all errors'], a: 0, e: 'Resources declared in try ( ) are closed after the block.' },
          { k: 'mc', q: 'Which class has static helpers like readAllLines and writeString?', o: ['Files', 'Path', 'Scanner', 'System'], a: 0, e: 'java.nio.file.Files.' },
          { k: 'fill', q: 'Create a Path for "games.txt".', code: 'Path p = Path.___("games.txt");', a: ['of'], e: 'Path.of (Java 11+).' }
        ],
        p: { task: 'Write a program that writes three moves to a file, reads them back and prints the count.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Why can\'t you write «List<int>»?', o: ['Generics need object types; use Integer', 'int is too small', 'Lists cannot store numbers', 'It is allowed'], a: 0, e: 'Primitives are boxed into wrapper classes.' },
      { k: 'mc', q: 'Which exception is unchecked?', o: ['NullPointerException', 'IOException', 'FileNotFoundException', 'SQLException'], a: 0, e: 'It extends RuntimeException.' }
    ]
  });
})();
