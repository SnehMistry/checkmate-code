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
          { k: 'mc', q: 'Which pillar hides internal state behind methods?', o: ['Encapsulation', 'Inheritance', 'Polymorphism', 'Recursion'], a: 0, e: 'Encapsulation protects state.' }
        ],
        p: { task: 'Create an interface «Piece» with «int value()» and two records Knight and Rook implementing it.' }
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
          { k: 'fill', q: 'Assert that code throws.', code: '___(IllegalArgumentException.class, () -> f(-1));', a: ['assertThrows'], e: 'assertThrows checks the exception type.' }
        ],
        p: { task: 'Write two JUnit tests for a «pieceValue(char)» method.' }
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
          { k: 'mc', q: 'Average time to look up a key in a HashMap?', o: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], a: 0, e: 'Hash tables give constant average lookups.' }
        ],
        p: { task: 'Use a stream to find the names of players rated over 2700, sorted alphabetically.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Can a Java stream be reused after «.toList()»?', o: ['No — streams are single-use', 'Yes, any number of times', 'Only if parallel', 'Only with records'], a: 0, e: 'A consumed stream throws IllegalStateException.' },
      { k: 'mc', q: 'What do records generate automatically?', o: ['Constructor, accessors, equals, hashCode, toString', 'Only getters', 'Setters', 'Database tables'], a: 0, e: 'Records reduce boilerplate.' }
    ]
  });
})();
