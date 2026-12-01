/* Java — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('java', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Tooling and best practices',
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
        m: ['Returning null collections.', 'Catching and logging the same exception at many layers.', 'Using old Date/Calendar instead of java.time.'],
        s: 'Use an LTS JDK, a build tool, static analysis and solid testing libraries; prefer immutability, composition and clear APIs.',
        q: [
          { k: 'mc', q: 'What should a method return when there are no results?', o: ['An empty collection', 'null', '-1', 'An exception'], a: 0, e: 'Empty collections avoid NullPointerExceptions.' },
          { k: 'mc', q: 'Which API should you use for dates and times?', o: ['java.time', 'java.util.Date', 'Calendar', 'System.currentTime'], a: 0, e: 'java.time (Java 8+) is modern and immutable.' },
          { k: 'mc', q: 'Testcontainers is used to…', o: ['Run real services like databases in Docker during tests', 'Package JARs', 'Format code', 'Draw UML'], a: 0, e: 'It spins up throwaway containers for integration tests.' }
        ],
        p: { task: 'List the tools you would add to a new Java project and why.' }
      },
      {
        t: 'Code review and shipping',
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
        m: ['Huge PRs mixing refactoring with features.', 'Shipping without health checks or logs.', 'Hard-coding secrets in source code (use environment variables).'],
        s: 'Review for correctness, safety and tests; ship as a JAR or container; never commit secrets.',
        q: [
          { k: 'mc', q: 'What is a fat (uber) JAR?', o: ['A JAR that includes all dependencies', 'A slow JAR', 'A JAR with comments', 'A compressed JDK'], a: 0, e: 'It runs with just «java -jar».' },
          { k: 'mc', q: 'Where should API keys live?', o: ['Environment variables or a secrets manager', 'In the source code', 'In comments', 'In the README'], a: 0, e: 'Never commit secrets.' },
          { k: 'mc', q: 'Which is a strong review comment?', o: ['"This HashMap is shared between threads — should it be ConcurrentHashMap?"', '"Meh."', '"Rewrite in Kotlin."', '"LGTM" without reading'], a: 0, e: 'Specific and constructive.' }
        ],
        p: { task: 'Write a short PR description template: summary, how to test, risks.' }
      },
      {
        t: 'Interview preparation',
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
        m: ['Confusing final, finally and finalize.', 'Not mentioning complexity.', 'Forgetting edge cases like empty input.'],
        s: 'Master equals/hashCode, HashMap internals, exceptions, OOP, immutability, memory and concurrency basics — and explain your reasoning.',
        q: [
          { k: 'mc', q: 'If two objects are equal by equals(), their hashCodes must be…', o: ['equal', 'different', 'zero', 'random'], a: 0, e: 'That is the equals/hashCode contract.' },
          { k: 'mc', q: 'What does «volatile» guarantee?', o: ['Visibility of writes across threads', 'Atomic increments', 'Faster code', 'Immutability'], a: 0, e: 'volatile ensures reads see the latest write, but ++ is still not atomic.' },
          { k: 'mc', q: 'Why are Java Strings immutable?', o: ['Safety, caching (string pool) and thread-safety', 'To save typing', 'Because of the JIT', 'They are not'], a: 0, e: 'Immutability enables sharing.' }
        ],
        p: { task: 'Explain out loud how a HashMap stores and finds a key.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which keyword ensures a block runs after try/catch?', o: ['finally', 'final', 'finalize', 'ensure'], a: 0, e: 'finally always runs.' },
      { k: 'mc', q: 'Can interfaces have method bodies in modern Java?', o: ['Yes, default and static methods', 'No, never', 'Only private fields', 'Only constructors'], a: 0, e: 'Since Java 8.' }
    ]
  });
})();
