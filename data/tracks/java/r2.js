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

«List.of(...)» and «Map.of(...)» create **immutable** collections.

### Changing a list
~~~java
List<String> line = new ArrayList<>(List.of("e4", "e5", "Nf3"));
line.remove("e5");                    // remove by value
line.add(0, "d4");                    // insert at index 0
System.out.println(line);             // [d4, e4, Nf3]
System.out.println(line.contains("Nf3"));   // true
System.out.println(line.indexOf("e4"));     // 1
~~~

Careful with «List<Integer>»: «nums.remove(1)» removes the element at **index** 1, while «nums.remove(Integer.valueOf(1))» removes the **value** 1.`,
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
          { k: 'fill', q: 'Read a map value, falling back to 0 if missing.', code: 'int r = elo.___("Zed", 0);', a: ['getOrDefault'], e: 'getOrDefault avoids null.' },
          {
            k: 'bug',
            code: R`List<String> squares = List.of("e4", "d4");
squares.add("c4");
System.out.println(squares);`,
            a: 1,
            e: '«List.of» makes an immutable list, so «add» throws UnsupportedOperationException. Copy it into an ArrayList.',
            fix: 'List<String> squares = new ArrayList<>(List.of("e4", "d4"));'
          },
          {
            k: 'out',
            code: R`List<Integer> nums = new ArrayList<>(List.of(10, 20, 30));
nums.remove(1);
System.out.println(nums);`,
            o: ['[10, 30]', '[20, 30]', '[10, 20, 30]', '[10, 20]'],
            a: 0,
            e: 'With an int argument, «remove» removes by index, so 20 (index 1) goes.'
          }
        ],
        p: { task: 'Count how many times each opening move appears in a List<String> using a HashMap (hint: «merge(key, 1, Integer::sum)»).' }
      },
      {
        t: 'Queues, stacks and sorted maps',
        b: R`
«ArrayList», «HashMap» and «HashSet» cover most needs, but «java.util» has more pieces for special jobs.

### Stacks and queues with ArrayDeque
A **stack** is last in, first out (LIFO), like an undo history. A **queue** is first in, first out (FIFO), like players waiting for a board. «ArrayDeque» does both well.

~~~java
import java.util.*;

Deque<String> undo = new ArrayDeque<>();     // used as a stack
undo.push("e4");
undo.push("e5");
undo.push("Nf3");
System.out.println(undo.pop());     // Nf3 (the last move is undone first)
System.out.println(undo.peek());    // e5  (look without removing)

Queue<String> waiting = new ArrayDeque<>();  // used as a queue
waiting.offer("Ada");
waiting.offer("Boris");
System.out.println(waiting.poll()); // Ada (first come, first served)
~~~

«pop()» on an empty deque throws NoSuchElementException; «poll()» returns «null» instead.

### Sorted and ordered maps and sets
- «TreeMap» and «TreeSet» keep their keys **sorted**.
- «LinkedHashMap» and «LinkedHashSet» keep **insertion order**.
- «HashMap» and «HashSet» promise **no order** at all.

~~~java
TreeMap<String, Integer> elo = new TreeMap<>();
elo.put("Magnus", 2830);
elo.put("Alireza", 2760);
elo.put("Hikaru", 2800);
System.out.println(elo);              // {Alireza=2760, Hikaru=2800, Magnus=2830}
System.out.println(elo.firstKey());   // Alireza

PriorityQueue<Integer> clocks = new PriorityQueue<>(List.of(300, 45, 120));
System.out.println(clocks.poll());    // 45 (smallest first)
~~~

### Choosing a collection
- Need items by position? «ArrayList».
- Need to look up by key? «HashMap» (or «TreeMap» if you need sorted keys).
- Need uniqueness? «HashSet» / «TreeSet».
- Need LIFO or FIFO? «ArrayDeque».
- Always want the smallest (or largest) next? «PriorityQueue».

The old «Stack» class still exists but «ArrayDeque» is the recommended replacement.`,
        m: ['Expecting a HashMap or HashSet to print in sorted or insertion order. Use TreeMap or LinkedHashMap.', 'Printing a PriorityQueue and expecting sorted output. Only «poll()» gives elements in priority order.', 'Using the legacy «Stack» or «Vector» classes in new code instead of «ArrayDeque» and «ArrayList».'],
        s: '«ArrayDeque» works as a stack (push/pop/peek) or queue (offer/poll). «TreeMap»/«TreeSet» keep keys sorted, «LinkedHashMap» keeps insertion order, and «PriorityQueue» always hands out the smallest element next.',
        q: [
          {
            k: 'out',
            code: R`Deque<Integer> stack = new ArrayDeque<>();
stack.push(1);
stack.push(2);
stack.push(3);
stack.pop();
System.out.println(stack.peek());`,
            o: ['2', '3', '1', '[1, 2]'],
            a: 0,
            e: 'pop removes 3 (the last pushed), so 2 is now on top.'
          },
          { k: 'mc', q: 'Which map keeps its keys in sorted order?', o: ['TreeMap', 'HashMap', 'LinkedHashMap', 'Map.of'], a: 0, e: 'TreeMap stores keys in a sorted tree.' },
          { k: 'mc', q: 'Players join a waiting list and are served in the order they arrived. Which structure fits?', o: ['A queue (FIFO)', 'A stack (LIFO)', 'A TreeSet', 'A 2D array'], a: 0, e: 'First in, first out is a queue.' },
          { k: 'fill', q: 'Create a FIFO queue of names.', code: 'Queue<String> q = new ___<>();', a: ['ArrayDeque', 'LinkedList'], e: 'ArrayDeque (or LinkedList) implements Queue.' },
          {
            k: 'bug',
            q: 'The names must print in alphabetical order. Which line is wrong?',
            code: R`Map<String, Integer> elo = new HashMap<>();
elo.put("Magnus", 2830);
elo.put("Alireza", 2760);
System.out.println(elo.keySet());`,
            a: 1,
            e: 'A HashMap has no defined order. A TreeMap keeps its keys sorted.',
            fix: 'Map<String, Integer> elo = new TreeMap<>();'
          },
          {
            k: 'out',
            code: R`TreeMap<String, Integer> m = new TreeMap<>();
m.put("c", 3);
m.put("a", 1);
m.put("b", 2);
System.out.println(m.firstKey() + m.lastKey());`,
            o: ['ac', 'ca', 'cb', '4'],
            a: 0,
            e: 'Keys are sorted: a, b, c. The first is "a" and the last is "c", joined as text.'
          }
        ],
        p: { task: 'Build an undo feature: push each move onto an ArrayDeque, then "undo" the last two moves and print what is left.' }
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
          { k: 'mc', q: 'What is Optional for?', o: ['Representing a value that may be absent', 'Optional method parameters', 'Making fields private', 'Speeding up loops'], a: 0, e: 'Optional makes "might be missing" explicit.' },
          { k: 'fill', q: 'Throw an exception for a bad argument.', code: '___ new IllegalArgumentException("Illegal square");', a: ['throw'], e: '«throw» raises an exception object; «throws» (with an s) declares one in a method signature.' },
          {
            k: 'bug',
            q: 'parse should return 0 when the text is not a number. Which line is wrong?',
            code: R`static int parse(String s) {
    try {
        return Integer.parseInt(s);
    } catch (NullPointerException e) {
        return 0;
    }
}`,
            a: 4,
            e: '«parseInt("abc")» throws NumberFormatException, which this catch block does not handle, so the program crashes.',
            fix: '    } catch (NumberFormatException e) {'
          }
        ],
        p: { task: 'Write a method that divides two ints and throws IllegalArgumentException when the divisor is 0.' }
      },
      {
        t: 'Optional and null safety',
        b: R`
«null» means "no object here". Calling a method on «null» throws a **NullPointerException** (NPE), the most famous Java crash. Its inventor, Tony Hoare, later called null references his "billion-dollar mistake".

### Optional: say "maybe" out loud
«Optional<T>» is a small box that either holds a value or is empty. Returning one tells the caller "this might be missing, deal with it".

~~~java
import java.util.Optional;

static Optional<String> openingFor(String firstMove) {
    if (firstMove.equals("e4")) return Optional.of("King's Pawn");
    if (firstMove.equals("d4")) return Optional.of("Queen's Pawn");
    return Optional.empty();
}

// in main:
System.out.println(openingFor("e4").orElse("Unknown"));   // King's Pawn
System.out.println(openingFor("a3").orElse("Unknown"));   // Unknown
System.out.println(openingFor("d4").isPresent());         // true
~~~

### Working with an Optional
- «orElse(x)» gives the value or a fallback.
- «map(f)» transforms the value if there is one.
- «ifPresent(action)» runs code only when there is a value.
- «orElseThrow()» gives the value or throws NoSuchElementException.
- «Optional.ofNullable(x)» wraps a value that might be null; «Optional.of(null)» throws an NPE.

~~~java
Optional<String> player = Optional.ofNullable(System.getenv("PLAYER"));
String shown = player.map(String::toUpperCase).orElse("GUEST");
player.ifPresent(p -> System.out.println("Hello " + p));
~~~

### Other null-safety habits
~~~java
import java.util.Objects;

String move = null;
System.out.println("e4".equals(move));                         // false, no crash
System.out.println(Objects.equals(move, null));                // true
System.out.println(Objects.requireNonNullElse(move, "none"));  // none (Java 9+)

static String greet(String name) {
    Objects.requireNonNull(name, "name must not be null");   // fail fast with a clear message
    return "Hello " + name;
}
~~~

- Put the known constant first: «"e4".equals(move)» is safe even when «move» is null.
- Return empty collections, not null.
- «Map.get» returns null for missing keys; prefer «getOrDefault».
- Use Optional for **return values**, not for fields or parameters.`,
        m: ['Calling «get()» on an Optional without checking; it throws when empty. Prefer «orElse» or «orElseThrow».', 'Writing «move.equals("e4")» when move might be null. Write «"e4".equals(move)».', 'Using «Optional.of(x)» when x may be null; use «Optional.ofNullable(x)».'],
        s: 'Calling methods on null throws NullPointerException. Return «Optional<T>» when a result may be missing and unwrap it with orElse, map, ifPresent or orElseThrow. Compare with the constant first, use «Objects» helpers and return empty collections.',
        q: [
          {
            k: 'out',
            code: R`Optional<String> a = Optional.of("rook");
Optional<String> b = Optional.empty();
System.out.println(a.map(String::length).orElse(0) + " " + b.map(String::length).orElse(0));`,
            o: ['4 0', 'rook 0', '4 null', '0 4'],
            a: 0,
            e: '«map» turns "rook" into 4; the empty Optional stays empty, so «orElse» gives 0.'
          },
          { k: 'mc', q: 'What does «Optional.ofNullable(null)» return?', o: ['An empty Optional', 'null', 'It throws NullPointerException', 'Optional.of("null")'], a: 0, e: '«ofNullable» turns null into an empty Optional; «of(null)» would throw.' },
          { k: 'fill', q: 'Get the value or "none" if the Optional is empty.', code: 'String s = opt.___("none");', a: ['orElse'], e: '«orElse» supplies a fallback value.' },
          {
            k: 'bug',
            code: R`String move = null;
if (move.equals("e4")) {
    System.out.println("King's pawn");
}`,
            a: 2,
            e: 'Calling equals on null throws NullPointerException. Put the constant first.',
            fix: 'if ("e4".equals(move)) {'
          },
          { k: 'mc', q: 'Where is Optional intended to be used?', o: ['As a method return type for results that may be missing', 'For every field in a class', 'As a parameter type everywhere', 'Inside collections instead of values'], a: 0, e: 'Optional was designed for return values.' },
          {
            k: 'out',
            code: R`String s = null;
System.out.println(Objects.requireNonNullElse(s, "empty"));`,
            o: ['empty', 'null', 'NullPointerException', 'nothing is printed'],
            a: 0,
            e: '«requireNonNullElse» returns the first argument unless it is null, in which case it returns the second.'
          }
        ],
        p: { task: 'Write «static Optional<Integer> findRating(Map<String, Integer> club, String name)» and print either the rating or "not a member" for two names.' }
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
          { k: 'fill', q: 'Create a Path for "games.txt".', code: 'Path p = Path.___("games.txt");', a: ['of'], e: 'Path.of (Java 11+).' },
          {
            k: 'out',
            code: R`String text = "1. e4 e5\n2. Nf3 Nc6\n";
System.out.println(text.lines().count());`,
            o: ['2', '3', '4', '1'],
            a: 0,
            e: '«lines()» splits at line breaks; a trailing line break does not create an extra empty line.'
          },
          {
            k: 'bug',
            code: R`public static void main(String[] args) {
    List<String> lines = Files.readAllLines(Path.of("games.txt"));
    System.out.println(lines.size());
}`,
            a: 1,
            e: '«readAllLines» throws the checked IOException, so main must catch it or declare it.',
            fix: 'public static void main(String[] args) throws IOException {'
          }
        ],
        p: { task: 'Write a program that writes three moves to a file, reads them back and prints the count.' }
      },
      {
        t: 'Imports and the standard library',
        b: R`
Java's classes are grouped into **packages**, such as «java.util» or «java.time». To use a class from another package you either write its full name or **import** it once at the top of the file.

~~~java
import java.util.List;               // one class
import java.util.Map;
import static java.lang.Math.max;    // a static method, used without "Math."

public class Imports {
    public static void main(String[] args) {
        List<String> files = List.of("a", "b");
        System.out.println(max(3, 7));                     // 7
        java.time.LocalDate d = java.time.LocalDate.of(2024, 1, 1);   // full name, no import
        System.out.println(d);                             // 2024-01-01
    }
}
~~~

### Import rules
- «java.lang» (String, Math, Integer, System…) is imported automatically.
- «import java.util.*;» imports every public class in «java.util», but **not** sub-packages such as «java.util.concurrent».
- If two packages have a class with the same name (for example «java.util.List» and «java.awt.List»), import one and write the other's full name.
- Imports only save typing. They do not copy code into your program or slow it down.

### A tour of the standard library
The JDK is split into **modules**; the core one, «java.base», is always available. Some highlights:
- «java.util» — collections, Scanner, Optional, Random.
- «java.time» — dates, times and durations.
- «java.nio.file» — files and paths.
- «java.math» — «BigInteger» and «BigDecimal» for huge or exact numbers.
- «java.util.regex» — regular expressions.
- «java.net.http» — «HttpClient» for web requests (Java 11+).

~~~java
import java.math.BigInteger;

// Grains on the whole chessboard: 2^64 - 1
BigInteger total = BigInteger.TWO.pow(64).subtract(BigInteger.ONE);
System.out.println(total);            // 18446744073709551615

System.out.println(Math.sqrt(64));    // 8.0
System.out.println(Math.pow(2, 10));  // 1024.0
System.out.println(Math.round(2.5));  // 3
~~~

«BigInteger» and «BigDecimal» are objects, so you use methods such as «add», «multiply» and «pow» instead of «+» and «*». Use «BigDecimal» for money, where «double» rounding errors are not acceptable.

Your own projects can define modules too with a «module-info.java» file, but most applications start without one.`,
        m: ['Forgetting an import and getting "cannot find symbol" for a class such as List or Scanner.', 'Using «+» or «*» on BigInteger or BigDecimal; they need «add» and «multiply».', 'Expecting «import java.util.*;» to include «java.util.concurrent» classes.'],
        s: 'Imports let you use classes from other packages by their short names; «java.lang» is automatic, and static imports bring in static members. The standard library covers collections, time, files, big numbers, regex and HTTP.',
        q: [
          { k: 'mc', q: 'Which package is imported automatically into every Java file?', o: ['java.lang', 'java.util', 'java.io', 'java.time'], a: 0, e: 'That is why String and Math need no import.' },
          { k: 'mc', q: 'What does «import java.util.*;» bring in?', o: ['All public classes in java.util, but not its sub-packages', 'Every class in the JDK', 'java.util and java.util.concurrent', 'Only interfaces'], a: 0, e: 'Wildcards do not reach into sub-packages.' },
          { k: 'fill', q: 'Import Math.max so you can call max(a, b) directly.', code: 'import ___ java.lang.Math.max;', a: ['static'], e: 'A static import brings in static members.' },
          {
            k: 'out',
            code: R`System.out.println(Math.max(4, 9) + Math.abs(-3));`,
            o: ['12', '93', '6', '13'],
            a: 0,
            e: 'max gives 9 and abs gives 3; both are ints, so they are added.'
          },
          {
            k: 'bug',
            code: R`import java.math.BigInteger;

BigInteger a = BigInteger.valueOf(10);
BigInteger b = a + BigInteger.ONE;
System.out.println(b);`,
            a: 4,
            e: 'Java has no + operator for BigInteger objects; use the add method.',
            fix: 'BigInteger b = a.add(BigInteger.ONE);'
          },
          {
            k: 'out',
            code: R`System.out.println(Math.pow(2, 3));`,
            o: ['8.0', '8', '6.0', '9'],
            a: 0,
            e: '«Math.pow» always returns a double, which prints with «.0».'
          }
        ],
        p: { task: 'Use BigInteger to print how many grains of wheat are on each of squares 60 to 64 of the chessboard (2 to the power of square - 1).' }
      },
      {
        t: 'Dates and times with java.time',
        b: R`
Dates are harder than they look: leap years, months of different lengths and time zones. The «java.time» package (Java 8+) handles them correctly, and all its objects are **immutable**.

### The main classes
- «LocalDate» — a date with no time or zone, such as 2024-11-25.
- «LocalTime» and «LocalDateTime» — a time, or a date plus a time.
- «ZonedDateTime» and «Instant» — an exact moment, with or without a time zone.
- «Duration» — an amount of time in seconds (good for chess clocks).
- «Period» — an amount in years, months and days.

~~~java
import java.time.*;

LocalDate start = LocalDate.of(2024, 11, 25);   // months are 1-12
LocalDate lastRound = start.plusDays(13);
System.out.println(lastRound);                  // 2024-12-08
System.out.println(lastRound.getDayOfWeek());   // SUNDAY
System.out.println(start.isBefore(lastRound));  // true

Period age = Period.between(LocalDate.of(2010, 5, 1), LocalDate.of(2024, 3, 1));
System.out.println(age.getYears());             // 13
~~~

### Durations for clocks
~~~java
Duration clock = Duration.ofMinutes(90);
clock = clock.plusSeconds(30 * 40);             // 30-second increment for 40 moves
System.out.println(clock.toMinutes());          // 110
~~~

### Formatting and parsing
~~~java
import java.time.format.DateTimeFormatter;

DateTimeFormatter uk = DateTimeFormatter.ofPattern("dd/MM/yyyy");
System.out.println(LocalDate.of(2024, 3, 9).format(uk));   // 09/03/2024
LocalDate parsed = LocalDate.parse("2024-07-14");          // ISO format by default
~~~

In patterns, «MM» is the month and «mm» is minutes; «yyyy» is the year.

«LocalDate.now()» gives today's date. Avoid the old «java.util.Date» and «Calendar» classes in new code: they are mutable and count months from 0.`,
        m: ['Calling «date.plusDays(1);» and ignoring the result. java.time objects never change; keep the returned value.', 'Writing «mm» (minutes) when you mean «MM» (month) in a format pattern.', 'Using LocalDateTime for moments shared across time zones; use ZonedDateTime or Instant.'],
        s: 'Use java.time: LocalDate, LocalTime and LocalDateTime for calendar values, ZonedDateTime and Instant for exact moments, Duration and Period for amounts, and DateTimeFormatter for text. Every object is immutable, so keep the results of plus and minus.',
        q: [
          {
            k: 'out',
            code: R`LocalDate d = LocalDate.of(2024, 1, 31);
System.out.println(d.plusDays(1));`,
            o: ['2024-02-01', '2024-01-32', '2024-02-31', '2024-1-32'],
            a: 0,
            e: 'java.time knows January has 31 days and rolls over to 1 February.'
          },
          { k: 'mc', q: 'What does «d.plusDays(1)» do to the LocalDate d?', o: ['Nothing; it returns a new LocalDate', 'Changes d to the next day', 'Throws an exception', 'Returns void'], a: 0, e: 'java.time objects are immutable.' },
          { k: 'fill', q: 'Create a 90-minute chess clock.', code: 'Duration clock = Duration.___(90);', a: ['ofMinutes'], e: '«Duration.ofMinutes» builds a duration from minutes.' },
          {
            k: 'bug',
            q: 'This should print 2024-03-08. Which line is wrong?',
            code: R`LocalDate start = LocalDate.of(2024, 3, 1);
start.plusWeeks(1);
System.out.println(start);`,
            a: 2,
            e: 'The result of plusWeeks is thrown away; start never changes.',
            fix: 'start = start.plusWeeks(1);'
          },
          { k: 'mc', q: 'In the pattern "dd/MM/yyyy HH:mm", what does «mm» mean?', o: ['Minutes', 'Months', 'Milliseconds', 'Midnight'], a: 0, e: 'Upper-case MM is the month; lower-case mm is minutes.' },
          {
            k: 'out',
            code: R`LocalDate d = LocalDate.of(2024, 2, 28);
System.out.println(d.plusDays(1).getDayOfMonth());`,
            o: ['29', '1', '28', '30'],
            a: 0,
            e: '2024 is a leap year, so the day after 28 February is the 29th.'
          }
        ],
        p: { task: 'A tournament starts on a date you choose and has one round every 2 days for 9 rounds. Print the date and day of the week of every round.' }
      },
      {
        t: 'Debugging basics',
        b: R`
Every programmer writes bugs. Good programmers find them quickly by **gathering evidence** instead of guessing.

### Read the stack trace from the top
~~~java
public class Board {
    static int valueOf(String piece) {
        return piece.length();
    }
    static int total(String[] pieces) {
        int sum = 0;
        for (String p : pieces) sum += valueOf(p);
        return sum;
    }
    public static void main(String[] args) {
        String[] pieces = {"queen", null, "rook"};
        System.out.println(total(pieces));
    }
}
~~~

~~~text
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.length()" ...
	at Board.valueOf(Board.java:3)
	at Board.total(Board.java:7)
	at Board.main(Board.java:12)
~~~

Read it like a story told backwards: «main» (line 12) called «total» (line 7), which called «valueOf», which crashed on line 3. Since Java 15 (Java 14 behind a flag), the NullPointerException message also says what was null (the exact wording depends on how the code was compiled). The bug is the «null» in the array.

When one exception wraps another, the trace has a «Caused by:» section. The deepest «Caused by» is usually the real problem.

### Print debugging
Printing values shows what the program really does. «System.err» keeps debug lines apart from normal output. Remove them when you are done.

~~~java
static int material(int[] values) {
    int total = 0;
    for (int i = 0; i < values.length; i++) {
        total += values[i];
        System.err.println("i=" + i + " total=" + total);   // temporary
    }
    assert total >= 0 : "material cannot be negative";
    return total;
}
~~~

«assert» checks an assumption, but only when assertions are switched on with «java -ea». They are off by default, so never use them for checks that must always run.

### Use a debugger
IDEs such as IntelliJ IDEA, Eclipse and VS Code have a built-in debugger:
- Click beside a line to set a **breakpoint**; run in Debug mode and the program pauses there.
- **Step over** runs the current line; **step into** enters the method being called.
- Hover over or **watch** variables to see their values.
- **Conditional breakpoints** pause only when an expression is true, such as «i == 500».

The JDK also ships a command-line debugger, «jdb».

### A debugging routine
1. Reproduce the bug reliably.
2. Read the error message and stack trace.
3. Form a guess and test it with a print or breakpoint.
4. Fix one thing, then re-run.
5. Explain the bug out loud ("rubber duck debugging") if you are stuck.`,
        m: ['Changing several things at once, so you never learn which change fixed it.', 'Leaving debug prints in finished code.', 'Relying on «assert» for important checks; assertions are disabled unless you run with «-ea».'],
        s: 'Read stack traces from the top to find the failing line and the chain of calls. Use temporary prints, assertions (with «-ea») and an IDE debugger with breakpoints, stepping and watches. Reproduce, hypothesise, test and fix one thing at a time.',
        q: [
          { k: 'mc', q: 'In a stack trace, which «at» line shows where the exception was actually thrown?', o: ['The first (top) one', 'The last one', 'The one for main', 'The longest one'], a: 0, e: 'Frames are listed with the most recent call first.' },
          { k: 'mc', q: 'What is a breakpoint?', o: ['A marked line where the debugger pauses the program', 'A line that always throws', 'A comment for the compiler', 'The end of a loop'], a: 0, e: 'While paused you can inspect variables and step through code.' },
          { k: 'fill', q: 'Run the program with assertions switched on.', code: 'java ___ Main', a: ['-ea', '-enableassertions'], e: 'Assertions are disabled by default.' },
          {
            k: 'out',
            code: R`int lives = -1;
assert lives >= 0 : "negative";
System.out.println("lives: " + lives);`,
            o: ['lives: -1', 'AssertionError: negative', 'lives: 0', 'negative'],
            a: 0,
            e: 'Run normally, assertions are off, so the assert line does nothing.'
          },
          {
            k: 'bug',
            q: 'average({1, 2}) should return 1.5. Which line is wrong?',
            code: R`static double average(int[] a) {
    int sum = 0;
    for (int x : a) sum += x;
    return sum / a.length;
}`,
            a: 4,
            e: 'int / int is integer division (3 / 2 = 1) before it becomes a double. Cast first.',
            fix: '    return (double) sum / a.length;'
          }
        ],
        p: { task: 'Take the Board program above, run it, read the stack trace, then set a breakpoint on line 7 in your IDE and watch «p» change until you find the null.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Why can\'t you write «List<int>»?', o: ['Generics need object types; use Integer', 'int is too small', 'Lists cannot store numbers', 'It is allowed'], a: 0, e: 'Primitives are boxed into wrapper classes.' },
      { k: 'mc', q: 'Which exception is unchecked?', o: ['NullPointerException', 'IOException', 'FileNotFoundException', 'SQLException'], a: 0, e: 'It extends RuntimeException.' },
      {
        k: 'out',
        code: R`Map<String, Integer> count = new HashMap<>();
for (String m : List.of("e4", "d4", "e4")) {
    count.merge(m, 1, Integer::sum);
}
System.out.println(count.get("e4") + " " + count.get("c4"));`,
        o: ['2 null', '2 0', '1 null', '2 1'],
        a: 0,
        e: '«merge» adds 1 for each occurrence; a missing key gives null from «get».'
      },
      {
        k: 'out',
        code: R`Set<String> seen = new TreeSet<>(List.of("rook", "pawn", "rook", "king"));
System.out.println(seen);`,
        o: ['[king, pawn, rook]', '[rook, pawn, rook, king]', '[rook, pawn, king]', '[king, pawn, rook, rook]'],
        a: 0,
        e: 'A set drops the duplicate and a TreeSet keeps the rest sorted.'
      },
      {
        k: 'out',
        code: R`static String test() {
    try {
        return "try";
    } finally {
        System.out.println("finally");
    }
}
// in main:
System.out.println(test());`,
        o: ['finally\ntry', 'try\nfinally', 'try', 'finally'],
        a: 0,
        e: 'The finally block runs before the method actually returns, so "finally" prints first.'
      },
      { k: 'fill', q: 'Open a reader that is closed automatically.', code: '___ (var reader = Files.newBufferedReader(path)) { /* read */ }', a: ['try'], e: 'try-with-resources closes the reader at the end of the block.' },
      {
        k: 'bug',
        code: R`Optional<String> best = Optional.empty();
String name = best.get();
System.out.println(name);`,
        a: 2,
        e: '«get()» on an empty Optional throws NoSuchElementException. Supply a fallback.',
        fix: 'String name = best.orElse("none");'
      },
      { k: 'mc', q: 'An ArrayDeque used only with push and pop behaves like…', o: ['A stack (last in, first out)', 'A queue (first in, first out)', 'A sorted set', 'A map'], a: 0, e: 'push and pop both work at the front of the deque.' },
      { k: 'mc', q: 'Which month is «LocalDate.of(2024, 1, 15)»?', o: ['January', 'February', 'December', 'It depends on the time zone'], a: 0, e: 'java.time counts months from 1, unlike the old Calendar class.' },
      {
        k: 'out',
        code: R`LocalDate d = LocalDate.of(2023, 12, 31);
System.out.println(d.plusMonths(2));`,
        o: ['2024-02-29', '2024-03-02', '2024-02-31', '2024-02-28'],
        a: 0,
        e: 'February 31 does not exist, so java.time uses the last valid day; 2024 is a leap year.'
      },
      { k: 'fill', q: 'Add two BigIntegers.', code: 'BigInteger sum = a.___(b);', a: ['add'], e: 'BigInteger uses methods, not the + operator.' },
      {
        k: 'bug',
        code: R`Map<String, Integer> elo = new HashMap<>();
elo.put("Ada", 2810);
int r = elo.get("Bo");
System.out.println(r);`,
        a: 3,
        e: '«get» returns null for a missing key, and unboxing null into an int throws NullPointerException.',
        fix: 'int r = elo.getOrDefault("Bo", 0);'
      },
      { k: 'mc', q: 'In a debugger, what does "step into" do?', o: ['Enters the method called on the current line', 'Skips to the end of the program', 'Runs the current line without entering methods', 'Restarts the program'], a: 0, e: '"Step over" runs the line; "step into" goes inside the call.' },
      {
        k: 'out',
        code: R`String csv = "a,b,,c";
System.out.println(csv.split(",").length);`,
        o: ['4', '3', '5', '6'],
        a: 0,
        e: 'The empty text between the two commas counts as an element: "a", "b", "", "c".'
      }
    ]
  });
})();
