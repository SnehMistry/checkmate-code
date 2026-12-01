/* Java — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('java', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Object-oriented Java',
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
        m: ['Public mutable fields — keep fields private and expose methods.', 'Overriding equals without hashCode.', 'Deep inheritance trees — prefer composition and interfaces.'],
        s: 'Classes encapsulate state; abstract classes and interfaces define contracts; records give immutable data classes; always pair equals with hashCode.',
        q: [
          { k: 'mc', q: 'What does @Override do?', o: ['Asks the compiler to check you really override a parent method', 'Makes a method faster', 'Makes it static', 'Hides the method'], a: 0, e: 'It catches typos in overriding methods.' },
          {
            k: 'out',
            code: R`record Sq(char f, int r) {}
System.out.println(new Sq('e', 4).equals(new Sq('e', 4)));`,
            o: ['true', 'false', 'Error', 'Sq[f=e, r=4]'],
            a: 0,
            e: 'Records generate value-based equals.'
          },
          { k: 'mc', q: 'Which pillar hides internal state behind methods?', o: ['Encapsulation', 'Inheritance', 'Polymorphism', 'Recursion'], a: 0, e: 'Encapsulation protects state.' },
          { k: 'fill', q: 'Make Rook a subclass of the abstract class Piece.', code: 'public class Rook ___ Piece {', a: ['extends'], e: 'Classes inherit from a class with «extends».' },
          {
            k: 'bug',
            code: R`public class Knight extends Piece {
    public Knight(String color) { super(color); }
    @Override public int valu() { return 3; }
}`,
            a: 3,
            e: '«valu» does not override anything, so @Override makes the compiler report an error (and Knight still lacks value()).',
            fix: '    @Override public int value() { return 3; }'
          }
        ],
        p: { task: 'Create an interface «Piece» with «int value()» and two records Knight and Rook implementing it.' }
      },
      {
        t: 'Interfaces and polymorphism',
        b: R`
An **interface** is a contract: a list of methods a class promises to provide. A class can **implement** many interfaces but **extend** only one class.

**Polymorphism** ("many shapes") means one call, such as «p.value()», runs different code depending on the real class of the object. The JVM picks the right method at run time; this is called **dynamic dispatch**.

~~~java
interface Piece {
    int value();                                   // abstract: each piece must provide it
    default String describe() {                    // default method (Java 8+)
        return getClass().getSimpleName() + " worth " + value();
    }
}
class Knight implements Piece { public int value() { return 3; } }
class Queen implements Piece { public int value() { return 9; } }

// in main:
List<Piece> army = List.of(new Knight(), new Queen(), new Knight());
int total = 0;
for (Piece p : army) total += p.value();           // each object runs its own value()
System.out.println(total);                         // 15
System.out.println(army.get(1).describe());        // Queen worth 9
~~~

Code that only knows about «Piece» works with every piece type, including ones written later. That is the real power of interfaces.

### Interface or abstract class?
- An **interface** describes what something can do. It has no instance fields, but can have default, static and private methods.
- An **abstract class** can hold shared state (fields) and constructors, but a class can extend only one.
- Prefer interfaces for contracts; use an abstract class when subclasses truly share state.

### Pattern matching for instanceof (Java 16+)
~~~java
Object o = new Queen();
if (o instanceof Queen q) {          // test and cast in one step
    System.out.println(q.value());   // 9
}
~~~

### Everyday JDK interfaces
«Comparable» (natural ordering), «Comparator», «Iterable» (usable in for-each), «Runnable» and «AutoCloseable» (usable in try-with-resources) are all interfaces you will implement.

~~~java
record Player(String name, int rating) implements Comparable<Player> {
    public int compareTo(Player other) {
        return Integer.compare(rating, other.rating);
    }
}
~~~`,
        m: ['Implementing an interface method without «public»; interface methods are public, so a weaker access level does not compile.', 'Checking types with long «instanceof» chains instead of letting polymorphism pick the method.', 'Using an abstract class just to share one helper method, which blocks the subclass from extending anything else.'],
        s: 'Interfaces define contracts that many classes can implement; polymorphism lets one call run each object\'s own version. Default methods share code, pattern-matching «instanceof» tests and casts at once, and JDK interfaces like Comparable plug your classes into the library.',
        q: [
          {
            k: 'out',
            code: R`interface Shape { int sides(); }
class Tri implements Shape { public int sides() { return 3; } }
class Sq implements Shape { public int sides() { return 4; } }
// in main:
Shape[] shapes = {new Tri(), new Sq(), new Sq()};
int n = 0;
for (Shape s : shapes) n += s.sides();
System.out.println(n);`,
            o: ['11', '9', '12', '3'],
            a: 0,
            e: 'Each object runs its own sides(): 3 + 4 + 4.'
          },
          { k: 'mc', q: 'What is polymorphism?', o: ['The same method call running different code depending on the object\'s real class', 'A class having many constructors', 'Copying code between classes', 'A variable changing its type'], a: 0, e: 'Dynamic dispatch picks the method at run time.' },
          { k: 'mc', q: 'How many interfaces can one Java class implement?', o: ['As many as it needs', 'Exactly one', 'At most two', 'None if it extends a class'], a: 0, e: 'Single inheritance applies to classes; interfaces can be combined freely.' },
          { k: 'fill', q: 'Piece is an interface. Complete the class header.', code: 'class Rook ___ Piece { public int value() { return 5; } }', a: ['implements'], e: 'Classes implement interfaces and extend classes.' },
          {
            k: 'bug',
            code: R`interface Piece { int value(); }
class Bishop implements Piece {
    int value() { return 3; }
}`,
            a: 3,
            e: 'Interface methods are public, and an implementation cannot be less visible.',
            fix: '    public int value() { return 3; }'
          },
          {
            k: 'out',
            code: R`interface Greeter { default String hi() { return "hi"; } }
class Loud implements Greeter { public String hi() { return "HI"; } }
class Quiet implements Greeter { }
// in main:
System.out.println(new Loud().hi() + new Quiet().hi());`,
            o: ['HIhi', 'hihi', 'HIHI', 'hiHI'],
            a: 0,
            e: 'Loud overrides the default method; Quiet inherits it.'
          }
        ],
        p: { task: 'Define an interface «Evaluator» with «int score(String fen)» and two implementations. Store both in a List<Evaluator> and print each score.' }
      },
      {
        t: 'Records, enums and sealed types',
        b: R`
Modern Java has three tools for modelling data precisely.

### Enums: a fixed set of values
~~~java
enum PieceType {
    PAWN(1), KNIGHT(3), BISHOP(3), ROOK(5), QUEEN(9), KING(0);

    private final int value;
    PieceType(int value) { this.value = value; }
    int value() { return value; }
}

// in main:
PieceType t = PieceType.valueOf("ROOK");
System.out.println(t + " " + t.value());         // ROOK 5
System.out.println(PieceType.values().length);   // 6
System.out.println(t.ordinal());                 // 3 (position, counting from 0)
~~~

Enums are type-safe: a method that takes a «PieceType» can never receive "rokk" by mistake. Compare enums with «==».

### Records with validation (Java 16+)
A **compact constructor** runs checks before the fields are set:

~~~java
record Square(char file, int rank) {
    Square {
        if (file < 'a' || file > 'h' || rank < 1 || rank > 8)
            throw new IllegalArgumentException("Off the board: " + file + rank);
    }
    String name() { return "" + file + rank; }
}

// in main:
System.out.println(new Square('e', 4).name());   // e4
~~~

### Sealed types and pattern matching (Java 17 and 21)
A «sealed» interface lists exactly which types may implement it. A switch over it can then be **exhaustive** without a «default» branch (pattern matching for switch and record patterns are standard from Java 21):

~~~java
sealed interface Move permits Normal, Castle, Promotion {}
record Normal(String from, String to) implements Move {}
record Castle(boolean kingSide) implements Move {}
record Promotion(String to, char piece) implements Move {}

static String notation(Move m) {
    return switch (m) {
        case Normal n -> n.from() + "-" + n.to();
        case Castle c -> c.kingSide() ? "O-O" : "O-O-O";
        case Promotion(String to, char piece) -> to + "=" + piece;   // record pattern
    };
}
// notation(new Promotion("e8", 'Q')) -> e8=Q
~~~

If someone adds a new kind of Move, every such switch stops compiling until it handles the new case. The compiler finds the places for you.`,
        m: ['Using int or String constants where an enum would be safer.', 'Trying to change a record field; records are immutable, so create a new record instead.', 'Adding a «default» branch to a switch over a sealed type, which hides missing cases when a new subtype is added.'],
        s: 'Enums model a fixed set of named values and can carry fields and methods. Records are immutable data carriers whose compact constructors can validate. Sealed types plus Java 21 pattern matching give exhaustive, compiler-checked switches.',
        q: [
          {
            k: 'out',
            code: R`enum Colour { WHITE, BLACK }
// in main:
Colour c = Colour.BLACK;
System.out.println(c + " " + c.ordinal());`,
            o: ['BLACK 1', 'BLACK 2', 'Black 1', 'BLACK 0'],
            a: 0,
            e: 'An enum prints its name; ordinal counts from 0, so BLACK is 1.'
          },
          { k: 'mc', q: 'What does «sealed interface Move permits A, B» do?', o: ['Only A and B may implement Move', 'Move cannot have methods', 'A and B become immutable', 'Move is hidden from other packages'], a: 0, e: 'Sealing restricts the list of subtypes.' },
          { k: 'mc', q: 'Why can a switch over a sealed interface skip the default branch?', o: ['The compiler knows every possible subtype, so it can check all are covered', 'Defaults are not allowed in Java 21', 'Sealed types cannot be null', 'Switches ignore missing cases'], a: 0, e: 'This is called an exhaustive switch.' },
          { k: 'fill', q: 'Declare a fixed set of two colours.', code: '___ Colour { WHITE, BLACK }', a: ['enum'], e: '«enum» declares an enumeration type.' },
          {
            k: 'bug',
            code: R`record Player(String name, int rating) {}
Player p = new Player("Ada", 2810);
p.rating = 2820;
System.out.println(p.rating());`,
            a: 3,
            e: 'Record fields are private and final, so they cannot be assigned. Make a new record.',
            fix: 'p = new Player(p.name(), 2820);'
          },
          {
            k: 'out',
            code: R`Object o = 42;
String s = switch (o) {
    case Integer i when i > 40 -> "big " + i;
    case Integer i -> "small " + i;
    default -> "other";
};
System.out.println(s);`,
            o: ['big 42', 'small 42', 'other', 'big 40'],
            a: 0,
            e: 'The first pattern matches an Integer and its «when» guard (42 > 40) is true. Guards are standard in Java 21.'
          }
        ],
        p: { task: 'Model chess results with «enum Result { WIN, DRAW, LOSS }» and write a switch expression that converts a result into points (1, 0.5, 0).' }
      },
      {
        t: 'Generics',
        b: R`
**Generics** let you write a class or method once and use it with many types, while the compiler still checks the types. «List<String>» is the generic «List<E>» with «E» set to «String».

### A generic class
~~~java
class Box<T> {                      // T is a type parameter
    private T item;
    void put(T item) { this.item = item; }
    T get() { return item; }
}

// in main:
Box<String> b = new Box<>();        // <> lets Java infer String
b.put("knight");
String s = b.get();                 // no cast needed
// b.put(42);                       // compile error: 42 is not a String

record Pair<A, B>(A first, B second) {}
Pair<String, Integer> p = new Pair<>("Ada", 2810);
~~~

### Generic methods and bounds
A generic method declares its type parameter before the return type. A **bound** («T extends Comparable<T>») says what the type must be able to do.

~~~java
static <T> T lastOf(List<T> list) {
    return list.get(list.size() - 1);
}

static <T extends Comparable<T>> T maxOf(List<T> list) {
    T best = list.get(0);
    for (T x : list) if (x.compareTo(best) > 0) best = x;
    return best;
}

// in main:
System.out.println(lastOf(List.of("e4", "e5")));   // e5
System.out.println(maxOf(List.of(3, 9, 4)));       // 9
~~~

### Wildcards
«List<Integer>» is **not** a «List<Number>», even though Integer is a Number. A wildcard accepts the whole family:

~~~java
static double sum(List<? extends Number> nums) {
    double total = 0;
    for (Number n : nums) total += n.doubleValue();
    return total;
}
// sum(List.of(1, 2, 3)) -> 6.0     sum(List.of(1.5, 2.5)) -> 4.0
~~~

A handy rule is **PECS**: "producer extends, consumer super". Use «? extends T» when you read items out and «? super T» when you put items in.

### Type erasure
Generic types exist only at compile time; the JVM sees plain «List». So you cannot write «new T()», «T[]» arrays easily, or «x instanceof List<String>», and primitives must be boxed («List<Integer>»).`,
        m: ['Using raw types such as «List list = new ArrayList();», which turns off type checking.', 'Expecting «List<Integer>» to be accepted where «List<Number>» is required; use «List<? extends Number>».', 'Trying «new T()» inside a generic class; erasure means the type is unknown at run time.'],
        s: 'Generic classes, records and methods take type parameters such as <T>, giving type safety without casts. Bounds («T extends Comparable<T>») require abilities, wildcards («? extends», «? super») accept families of types, and erasure removes generic types at run time.',
        q: [
          {
            k: 'out',
            code: R`record Pair<A, B>(A first, B second) {}
// in main:
Pair<String, Integer> p = new Pair<>("Ada", 2810);
System.out.println(p.first() + p.second());`,
            o: ['Ada2810', 'Ada 2810', 'Pair[first=Ada, second=2810]', '2810Ada'],
            a: 0,
            e: 'A String plus an Integer joins them as text with no space.'
          },
          { k: 'mc', q: 'What is the main benefit of generics?', o: ['Type errors are caught at compile time without casts', 'Programs run on more operating systems', 'Objects use less memory', 'Methods run in parallel'], a: 0, e: 'The compiler knows the element type, so wrong types are rejected.' },
          { k: 'mc', q: 'Which lists can be passed to «sum(List<? extends Number> nums)»?', o: ['List<Integer> and List<Double>', 'Only List<Number>', 'Only List<Object>', 'List<String>'], a: 0, e: 'The wildcard accepts any list of a Number subtype.' },
          { k: 'fill', q: 'Declare a generic method that returns the first element of a list.', code: 'static ___ T firstOf(List<T> list) { return list.get(0); }', a: ['<T>'], e: 'The type parameter list goes before the return type.' },
          {
            k: 'bug',
            code: R`List<String> names = new ArrayList<>();
names.add("Ada");
names.add(2810);`,
            a: 3,
            e: 'A List<String> only accepts Strings, so adding an int does not compile.',
            fix: 'names.add("2810");'
          },
          { k: 'mc', q: 'What does "type erasure" mean?', o: ['Generic type information is removed after compilation', 'Variables lose their values', 'Unused classes are deleted', 'Types are guessed at run time'], a: 0, e: 'At run time a List<String> is just a List.' }
        ],
        p: { task: 'Write a generic class «Stack<T>» backed by an ArrayList with push, pop and isEmpty, and use it with both Strings and Integers.' }
      },
      {
        t: 'Packages, Maven/Gradle and JUnit',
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
        m: ['Putting everything in the default package.', 'Tests that print results instead of asserting them.', 'Comparing doubles with assertEquals without a tolerance.'],
        s: 'Organise code in packages, build with Maven or Gradle, and test with JUnit 5 assertions (and Mockito for fakes).',
        q: [
          { k: 'mc', q: 'Which annotation marks a JUnit 5 test?', o: ['@Test', '@Run', '@Check', '@JUnit'], a: 0, e: '@Test from org.junit.jupiter.api.' },
          { k: 'mc', q: 'Which file configures a Maven project?', o: ['pom.xml', 'package.json', 'build.xml only', 'Cargo.toml'], a: 0, e: 'Project Object Model.' },
          { k: 'fill', q: 'Assert that code throws.', code: '___(IllegalArgumentException.class, () -> f(-1));', a: ['assertThrows'], e: 'assertThrows checks the exception type.' },
          {
            k: 'bug',
            q: 'This test fails even though the maths is right. Which line is wrong?',
            code: R`@Test
void addsDecimals() {
    assertEquals(0.3, 0.1 + 0.2);
}`,
            a: 3,
            e: '0.1 + 0.2 is 0.30000000000000004 in floating point. Compare doubles with a tolerance.',
            fix: '    assertEquals(0.3, 0.1 + 0.2, 1e-9);'
          },
          { k: 'mc', q: 'Why do projects commit «mvnw» or «gradlew» wrapper scripts?', o: ['Everyone builds with the same tool version without installing it first', 'They make the code run faster', 'They replace the JDK', 'They are required by javac'], a: 0, e: 'The wrapper downloads the pinned Maven or Gradle version.' }
        ],
        p: { task: 'Write two JUnit tests for a «pieceValue(char)» method.' }
      },
      {
        t: 'Testing in depth',
        b: R`
Good tests are your safety net: you can change code boldly because the tests tell you at once if something breaks.

### Shape of a test
Most tests follow **Arrange, Act, Assert**: set things up, do one action, check the result. Name tests after the behaviour they check.

### More JUnit 5
~~~java
import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import static org.junit.jupiter.api.Assertions.*;

class BoardTest {
    private Board board;

    @BeforeEach
    void setUp() { board = Board.startingPosition(); }   // a fresh board for every test

    @Test
    @DisplayName("White has 16 pieces at the start")
    void whiteStartsWithSixteenPieces() {
        assertEquals(16, board.countPieces(Colour.WHITE));
    }

    @ParameterizedTest
    @CsvSource({"P, 1", "N, 3", "B, 3", "R, 5", "Q, 9"})
    void pieceValues(char piece, int expected) {        // runs once per row
        assertEquals(expected, Pieces.value(piece));
    }
}
~~~

- «@BeforeEach» / «@AfterEach» run around every test; «@BeforeAll» runs once per class.
- «@ParameterizedTest» (from the «junit-jupiter-params» artifact) runs one test with many inputs.
- «assertAll» checks several things and reports every failure, not just the first.

### Fakes with Mockito, fluent checks with AssertJ
A **mock** is a fake object that returns what you tell it and records how it was called. It lets you test a class without a real database or network.

~~~java
import static org.mockito.Mockito.*;
import static org.assertj.core.api.Assertions.assertThat;

@Test
void recordingAWinAddsOneGame() {
    GameRepository repo = mock(GameRepository.class);   // a fake repository
    when(repo.countGames("Ada")).thenReturn(41);

    ResultService service = new ResultService(repo);
    int total = service.recordWin("Ada");

    assertThat(total).isEqualTo(42);                     // AssertJ style
    verify(repo).save(any());                            // was save() called?
}
~~~

### Running tests and measuring coverage
~~~bash
mvn test          # Maven
./gradlew test    # Gradle
~~~
Tools such as **JaCoCo** show which lines your tests run. High coverage is useful, but a test without a real assertion covers lines while checking nothing.

### Test-driven development (TDD)
1. **Red**: write a failing test for the next small behaviour.
2. **Green**: write just enough code to pass.
3. **Refactor**: tidy the code while the tests stay green.`,
        m: ['Tests that print values instead of asserting them, so they can never fail.', 'Tests that depend on each other or on run order; each test should set up its own state.', 'Mocking everything, including simple value objects, so the test only checks the mocks.'],
        s: 'Structure tests as Arrange-Act-Assert. Use @BeforeEach for fresh state, @ParameterizedTest for many inputs, Mockito mocks to replace dependencies and AssertJ for readable checks. Run them with Maven or Gradle and practise red-green-refactor.',
        q: [
          { k: 'mc', q: 'What does @BeforeEach do in JUnit 5?', o: ['Runs a method before every test in the class', 'Runs once before the whole program', 'Skips the next test', 'Runs tests in parallel'], a: 0, e: 'It gives each test fresh setup.' },
          { k: 'mc', q: 'What is the benefit of @ParameterizedTest?', o: ['One test method runs with many sets of inputs', 'It makes tests run faster', 'It mocks parameters automatically', 'It removes the need for assertions'], a: 0, e: 'Each row of data becomes its own test run.' },
          { k: 'fill', q: 'Tell the Mockito mock what to return.', code: 'when(repo.find("Ada")).___(player);', a: ['thenReturn'], e: '«when(...).thenReturn(...)» stubs a method call.' },
          {
            k: 'bug',
            q: 'This test can never fail. Which line is the problem?',
            code: R`@Test
void knightIsWorthThree() {
    int v = Pieces.value('N');
    System.out.println(v == 3);
}`,
            a: 4,
            e: 'Printing does not fail the test. An assertion does.',
            fix: '    assertEquals(3, v);'
          },
          { k: 'mc', q: 'In TDD, what comes right after writing a failing test?', o: ['Write just enough code to make it pass', 'Refactor everything', 'Delete the test', 'Write ten more tests'], a: 0, e: 'Red, then green, then refactor.' },
          { k: 'mc', q: 'Why use a mock repository in a service test?', o: ['To test the service without a real database', 'To make the database faster', 'To generate SQL', 'Because services cannot use real objects'], a: 0, e: 'Mocks isolate the code under test from slow or external dependencies.' }
        ],
        p: { task: 'Write a parameterized JUnit test for «isKnightMove(from, to)» with at least six rows of data, including two edge cases.' }
      },
      {
        t: 'Streams, lambdas and algorithms',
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
        m: ['Reusing a stream after a terminal operation (streams are single-use).', 'Side effects inside stream lambdas.', 'Binary searching an unsorted list.'],
        s: 'Lambdas and streams express filtering, mapping and reducing; Comparators sort objects; know the Big-O of common operations.',
        q: [
          {
            k: 'out',
            code: R`System.out.println(List.of(1, 2, 3, 4).stream()
    .filter(n -> n % 2 == 0)
    .map(n -> n * 10)
    .toList());`,
            o: ['[20, 40]', '[10, 30]', '[2, 4]', '60'],
            a: 0,
            e: 'Evens are 2 and 4, times 10.'
          },
          { k: 'mc', q: 'What does «Player::rating» mean?', o: ['A method reference', 'A static field', 'A package name', 'A generic'], a: 0, e: 'Method references are shorthand lambdas.' },
          { k: 'mc', q: 'Average time to look up a key in a HashMap?', o: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], a: 0, e: 'Hash tables give constant average lookups.' },
          { k: 'fill', q: 'Sort players by rating, lowest first.', code: 'ps.sort(Comparator.___(Player::rating));', a: ['comparingInt', 'comparing'], e: '«comparingInt» builds a Comparator from an int key (comparing also works, with boxing).' },
          {
            k: 'bug',
            code: R`Stream<Integer> s = Stream.of(1, 2, 3);
long n = s.count();
int total = s.mapToInt(Integer::intValue).sum();`,
            a: 3,
            e: 'The stream was already consumed by count(), so reusing it throws IllegalStateException. Create a new stream.',
            fix: 'int total = Stream.of(1, 2, 3).mapToInt(Integer::intValue).sum();'
          }
        ],
        p: { task: 'Use a stream to find the names of players rated over 2700, sorted alphabetically.' }
      },
      {
        t: 'Classic algorithms and Big-O',
        b: R`
**Big-O notation** describes how running time grows as the input size **n** grows. It ignores constant factors and focuses on the shape:
- **O(1)** constant: array index, HashMap get (on average).
- **O(log n)** logarithmic: binary search, TreeMap get.
- **O(n)** linear: one loop over the data, «ArrayList.contains».
- **O(n log n)**: good sorting, such as «List.sort» and «Arrays.sort».
- **O(n²)** quadratic: a loop inside a loop over the same data.

### Binary search
In a **sorted** array, look at the middle, then throw away the half that cannot contain the target. Each step halves the work, like a game of "higher or lower".

~~~java
static int binarySearch(int[] a, int target) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;     // avoids overflow of lo + hi
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;                            // not found
}
// binarySearch(new int[] {1200, 1500, 1720, 2100, 2400}, 2100) -> 3
~~~

### Breadth-first search: knight distance
**BFS** explores positions in rings: everything 1 move away, then 2, and so on. The first time it reaches the target is the shortest path.

~~~java
static int knightDistance(int fromCol, int fromRow, int toCol, int toRow) {
    int[][] dist = new int[8][8];
    for (int[] row : dist) Arrays.fill(row, -1);    // -1 = not visited
    int[] dc = {1, 2, 2, 1, -1, -2, -2, -1};
    int[] dr = {2, 1, -1, -2, -2, -1, 1, 2};
    Deque<int[]> queue = new ArrayDeque<>();
    queue.add(new int[] {fromCol, fromRow});
    dist[fromCol][fromRow] = 0;
    while (!queue.isEmpty()) {
        int[] sq = queue.poll();
        if (sq[0] == toCol && sq[1] == toRow) return dist[toCol][toRow];
        for (int k = 0; k < 8; k++) {
            int c = sq[0] + dc[k], r = sq[1] + dr[k];
            if (c >= 0 && c < 8 && r >= 0 && r < 8 && dist[c][r] == -1) {
                dist[c][r] = dist[sq[0]][sq[1]] + 1;
                queue.add(new int[] {c, r});
            }
        }
    }
    return -1;
}
// knightDistance(0, 0, 7, 7) -> 6   (a1 to h8)
~~~

### Sorting
You should understand a simple sort such as **insertion sort** (O(n²): insert each item into the sorted part to its left), but in real code call «Arrays.sort» or «List.sort». For objects they use **TimSort**, a stable O(n log n) merge-sort variant.

### Thinking in Big-O
Checking whether a list has duplicates with two nested loops is O(n²). Adding each item to a «HashSet» and checking «add»'s return value is O(n). Choosing the right data structure is often the biggest speed-up of all.`,
        m: ['Binary searching data that is not sorted; the answer is meaningless.', 'Writing «lo = mid» instead of «lo = mid + 1», which can loop forever.', 'Hiding an O(n) call such as «list.contains» inside a loop and accidentally making the whole thing O(n²).'],
        s: 'Big-O describes growth: O(1), O(log n), O(n), O(n log n), O(n²). Binary search halves a sorted range each step; BFS with a queue finds shortest paths in steps; use the library sorts and the right collections to keep algorithms fast.',
        q: [
          {
            k: 'out',
            code: R`int[] a = {2, 4, 6, 8, 10, 12, 14};
int lo = 0, hi = a.length - 1, steps = 0;
while (lo <= hi) {
    int mid = (lo + hi) / 2;
    steps++;
    if (a[mid] == 12) break;
    if (a[mid] < 12) lo = mid + 1; else hi = mid - 1;
}
System.out.println(steps);`,
            o: ['2', '6', '1', '3'],
            a: 0,
            e: 'Step 1 checks index 3 (8) and moves right; step 2 checks index 5 (12) and stops.'
          },
          { k: 'mc', q: 'What is the time complexity of binary search?', o: ['O(log n)', 'O(n)', 'O(1)', 'O(n²)'], a: 0, e: 'The search range halves every step.' },
          { k: 'mc', q: 'Why does BFS find the fewest knight moves?', o: ['It visits squares in order of distance, so the first visit is the shortest', 'It tries random moves', 'It always moves towards the target', 'It uses recursion'], a: 0, e: 'A queue processes all distance-1 squares before distance-2 squares, and so on.' },
          { k: 'fill', q: 'Compute the middle index without overflow.', code: 'int mid = lo + (hi - lo) ___ 2;', a: ['/'], e: 'Half the distance from lo to hi, added to lo.' },
          {
            k: 'bug',
            code: R`static int find(int[] a, int t) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (a[mid] == t) return mid;
        if (a[mid] < t) lo = mid;
        else hi = mid - 1;
    }
    return -1;
}`,
            a: 6,
            e: 'If lo = mid, the range may never shrink (try {1, 3} looking for 3), so the loop runs forever.',
            fix: '        if (a[mid] < t) lo = mid + 1;'
          },
          {
            k: 'out',
            code: R`int n = 4, ops = 0;
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++)
        ops++;
System.out.println(ops);`,
            o: ['16', '8', '4', '10'],
            a: 0,
            e: 'Two nested loops of n = 4 run 4 × 4 times: O(n²).'
          }
        ],
        p: { task: 'Write «static boolean hasDuplicate(int[] a)» twice: once with nested loops and once with a HashSet. Time both on an array of 50,000 numbers and explain the difference using Big-O.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Can a Java stream be reused after «.toList()»?', o: ['No — streams are single-use', 'Yes, any number of times', 'Only if parallel', 'Only with records'], a: 0, e: 'A consumed stream throws IllegalStateException.' },
      { k: 'mc', q: 'What do records generate automatically?', o: ['Constructor, accessors, equals, hashCode, toString', 'Only getters', 'Setters', 'Database tables'], a: 0, e: 'Records reduce boilerplate.' },
      {
        k: 'out',
        code: R`abstract class Piece {
    String name() { return "piece"; }
    String show() { return "[" + name() + "]"; }
}
class Rook extends Piece {
    @Override String name() { return "rook"; }
}
// in main:
System.out.println(new Rook().show());`,
        o: ['[rook]', '[piece]', 'rook', '[piece][rook]'],
        a: 0,
        e: 'show() is inherited, but the call to name() inside it is dispatched to Rook\'s override.'
      },
      {
        k: 'out',
        code: R`record Move(String from, String to) {}
// in main:
System.out.println(new Move("e2", "e4"));`,
        o: ['Move[from=e2, to=e4]', 'Move(e2, e4)', 'e2-e4', 'Move@1b6d3586'],
        a: 0,
        e: 'Records generate a toString of the form Name[component=value, ...].'
      },
      {
        k: 'out',
        code: R`enum Result { WIN, DRAW, LOSS }
// in main:
double points = 0;
for (Result r : List.of(Result.WIN, Result.DRAW, Result.WIN)) {
    points += switch (r) {
        case WIN -> 1;
        case DRAW -> 0.5;
        case LOSS -> 0;
    };
}
System.out.println(points);`,
        o: ['2.5', '2', '3.0', '2.0'],
        a: 0,
        e: '1 + 0.5 + 1 = 2.5, printed as a double.'
      },
      {
        k: 'out',
        code: R`System.out.println(Stream.of("rook", "pawn", "king", "queen")
    .filter(s -> s.length() == 4)
    .map(String::toUpperCase)
    .collect(Collectors.joining(",")));`,
        o: ['ROOK,PAWN,KING', 'ROOK,PAWN,KING,QUEEN', 'QUEEN', '[ROOK, PAWN, KING]'],
        a: 0,
        e: '"queen" has 5 letters and is filtered out; joining puts commas between the rest.'
      },
      { k: 'fill', q: 'Piece is an abstract class. Complete the header.', code: 'class Knight ___ Piece { int value() { return 3; } }', a: ['extends'], e: 'Subclasses extend a class (abstract or not).' },
      { k: 'fill', q: 'Require T to be comparable with itself.', code: 'static <T ___ Comparable<T>> T best(List<T> xs) { ... }', a: ['extends'], e: 'Bounds use «extends», even for interfaces.' },
      {
        k: 'bug',
        code: R`abstract class Piece { abstract int value(); }
class Pawn extends Piece { int value() { return 1; } }
Piece p = new Piece();
System.out.println(p.value());`,
        a: 3,
        e: 'An abstract class cannot be instantiated; create a concrete subclass.',
        fix: 'Piece p = new Pawn();'
      },
      {
        k: 'bug',
        q: 'The list should be sorted from highest to lowest. Which line is wrong?',
        code: R`List<Integer> r = new ArrayList<>(List.of(1500, 2100, 1720));
r.sort(Comparator.naturalOrder());
System.out.println(r);`,
        a: 2,
        e: 'naturalOrder sorts ascending. Reverse it for highest first.',
        fix: 'r.sort(Comparator.reverseOrder());'
      },
      { k: 'mc', q: 'In a standard Maven or Gradle project, where do unit tests live?', o: ['src/test/java', 'src/main/java', 'test/ at the project root only', 'target/test'], a: 0, e: 'Main code goes in src/main/java and tests in src/test/java.' },
      { k: 'mc', q: 'Which line is written in AssertJ style?', o: ['assertThat(total).isEqualTo(42);', 'assertEquals(42, total);', 'assert total == 42;', 'verify(total).equals(42);'], a: 0, e: 'AssertJ uses fluent assertThat(...) chains.' },
      { k: 'mc', q: 'What is the time complexity of «Collections.sort» / «List.sort»?', o: ['O(n log n)', 'O(n)', 'O(log n)', 'O(n³)'], a: 0, e: 'TimSort is an O(n log n) merge-sort variant.' },
      { k: 'mc', q: 'What is the time complexity of «contains» on an unsorted ArrayList?', o: ['O(n)', 'O(1)', 'O(log n)', 'O(n²)'], a: 0, e: 'It may need to check every element.' }
    ]
  });
})();
