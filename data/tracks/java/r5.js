/* Java — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('java', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Style guides and formatters',
        b: R`
Code is read far more often than it is written. A shared **style** means anyone on the team can read any file without tripping over personal habits.

### Java naming conventions
- Classes, interfaces, records and enums: «UpperCamelCase» («ChessPlayer», «MoveGenerator»).
- Methods and variables: «lowerCamelCase» («addPoints», «playerRating»).
- Constants («static final»): «UPPER_SNAKE_CASE» («MAX_RATING»).
- Packages: all lower case, usually a reversed domain («com.checkmate.engine»).

~~~java
// Hard to read
class chess_player { int R; String N; void UpdateR(int x){R=R+x;} }

// Following common Java style
class ChessPlayer {
    private static final int MAX_RATING = 3500;
    private final String name;
    private int rating;

    ChessPlayer(String name, int rating) {
        this.name = name;
        this.rating = rating;
    }

    void addPoints(int points) {
        rating = Math.min(rating + points, MAX_RATING);
    }
}
~~~

### Always use braces
Indentation means nothing to the compiler. Without braces only the first statement belongs to the «if»:

~~~java
// Misleading: logMove() always runs
if (inCheck)
    moveKing();
    logMove();

// Clear
if (inCheck) {
    moveKing();
    logMove();
}
~~~

### Style guides
The **Google Java Style Guide** is widely used, and many teams adapt it. What matters most is that the whole team agrees and a tool enforces it.

### Let tools do the arguing
- A **formatter** rewrites layout automatically: **google-java-format**, or your IDE's formatter with a shared settings file.
- **Spotless** is a Maven and Gradle plugin that runs a formatter and can fail the build when files are not formatted.
- **Checkstyle** checks style rules (naming, imports, Javadoc) and reports violations.
- An «.editorconfig» file shares basics such as indentation across editors.

~~~bash
./gradlew spotlessApply      # format every file
./gradlew spotlessCheck      # fail if anything is unformatted (use in CI)
mvn spotless:apply           # the Maven equivalent
mvn checkstyle:check         # report style violations
~~~

With formatting automated, code reviews can focus on behaviour instead of spaces.`,
        m: ['Mixing styles in one codebase, which makes diffs noisy and code harder to scan.', 'Leaving out braces on one-line «if» bodies; a later edit adds a second line that silently runs every time.', 'Arguing about formatting in code reviews instead of letting a formatter decide.'],
        s: 'Follow Java naming conventions (UpperCamelCase types, lowerCamelCase members, UPPER_SNAKE_CASE constants, lower-case packages), always use braces, agree on a style guide such as Google\'s, and enforce it with google-java-format, Spotless and Checkstyle.',
        q: [
          { k: 'mc', q: 'Which name follows Java conventions for a constant?', o: ['MAX_RATING', 'maxRating', 'MaxRating', 'max_rating'], a: 0, e: 'static final constants use UPPER_SNAKE_CASE.' },
          { k: 'mc', q: 'What is the difference between a formatter and a style checker like Checkstyle?', o: ['A formatter rewrites the layout; Checkstyle reports rule violations', 'They are the same tool', 'A formatter finds bugs; Checkstyle compiles code', 'Checkstyle only works on Kotlin'], a: 0, e: 'Formatters fix layout automatically; checkers report problems such as bad names.' },
          {
            k: 'out',
            code: R`boolean late = false;
int penalties = 0;
if (late)
    penalties++;
    penalties += 10;
System.out.println(penalties);`,
            o: ['10', '0', '11', '1'],
            a: 0,
            e: 'Only «penalties++» belongs to the if. The indented «+= 10» always runs. This is why braces matter.'
          },
          { k: 'fill', q: 'Name the variable for "player rating" using Java conventions.', code: 'int ___ = 1500;', a: ['playerRating'], e: 'Variables use lowerCamelCase.' },
          {
            k: 'bug',
            code: R`class ChessPlayer {
    private final String name;
    ChessPlayer(String name) {
        name = name;
    }
}`,
            a: 4,
            e: 'The parameter shadows the field, so this assigns the parameter to itself and the final field is never set (a compile error).',
            fix: '        this.name = name;'
          }
        ],
        p: { task: 'Add Spotless with google-java-format to a small Maven or Gradle project, run the check, fix the violations with apply, and rename three badly named identifiers by hand.' }
      },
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
- Write Javadoc for public APIs.

### What those habits look like
~~~java
public final class Player {                        // final: no surprise subclasses
    private final String name;                     // final fields: immutable
    private final List<String> openings;

    public Player(String name, List<String> openings) {
        this.name = Objects.requireNonNull(name, "name");   // fail fast
        this.openings = List.copyOf(openings);     // defensive, unmodifiable copy
    }

    public String name() { return name; }

    /** Returns the openings this player knows; never null, possibly empty. */
    public List<String> openings() { return openings; }
}
~~~

~~~java
static Optional<Player> findByName(List<Player> players, String name) {
    return players.stream().filter(p -> p.name().equals(name)).findFirst();
}

static List<String> openingsFor(String eco) {
    return List.of();          // nothing found: an empty list, never null
}
~~~`,
        m: ['Returning null collections.', 'Catching and logging the same exception at many layers.', 'Using old Date/Calendar instead of java.time.'],
        s: 'Use an LTS JDK, a build tool, static analysis and solid testing libraries; prefer immutability, composition and clear APIs.',
        q: [
          { k: 'mc', q: 'What should a method return when there are no results?', o: ['An empty collection', 'null', '-1', 'An exception'], a: 0, e: 'Empty collections avoid NullPointerExceptions.' },
          { k: 'mc', q: 'Which API should you use for dates and times?', o: ['java.time', 'java.util.Date', 'Calendar', 'System.currentTime'], a: 0, e: 'java.time (Java 8+) is modern and immutable.' },
          { k: 'mc', q: 'Testcontainers is used to…', o: ['Run real services like databases in Docker during tests', 'Package JARs', 'Format code', 'Draw UML'], a: 0, e: 'It spins up throwaway containers for integration tests.' },
          {
            k: 'out',
            code: R`List<String> source = new ArrayList<>(List.of("e4"));
List<String> copy = List.copyOf(source);
source.add("d4");
System.out.println(copy.size() + " " + source.size());`,
            o: ['1 2', '2 2', '1 1', '2 1'],
            a: 0,
            e: 'List.copyOf makes an independent unmodifiable copy, so later changes to source do not affect it.'
          },
          { k: 'fill', q: 'Reject a null name immediately with a clear message.', code: 'this.name = Objects.___(name, "name");', a: ['requireNonNull'], e: 'requireNonNull throws NullPointerException with your message if the value is null.' },
          {
            k: 'bug',
            q: 'Squad is meant to be immutable. Which line breaks that?',
            code: R`public final class Squad {
    private final List<String> names;
    public Squad(List<String> names) { this.names = names; }
    public List<String> names() { return List.copyOf(names); }
}`,
            a: 3,
            e: 'Storing the caller\'s list means the caller can still change it later. Copy it on the way in.',
            fix: '    public Squad(List<String> names) { this.names = List.copyOf(names); }'
          }
        ],
        p: { task: 'List the tools you would add to a new Java project and why.' }
      },
      {
        t: 'Continuous integration',
        b: R`
**Continuous integration (CI)** means every push and pull request is built and tested automatically on a clean machine. If anything fails, the team knows within minutes, before the change is merged.

### What CI runs for a Java project
1. Check out the code.
2. Install the right JDK.
3. Build, run unit tests, run integration tests and static checks.
4. Report the result on the pull request.

### Unit tests and integration tests
Unit tests are fast and need nothing outside the JVM:

~~~java
class EloTest {
    @Test
    void winnerGainsPoints() {
        int after = Elo.newRating(1500, 1500, 1.0);
        assertTrue(after > 1500);
    }
}
~~~

Integration tests check real collaborators. **Testcontainers** starts a real database in Docker for the test and throws it away afterwards:

~~~java
@Testcontainers
class PlayerRepositoryIT {
    @Container
    static PostgreSQLContainer<?> db = new PostgreSQLContainer<>("postgres:16");

    @Test
    void savesAndLoadsAPlayer() {
        var repo = new PlayerRepository(db.getJdbcUrl(), db.getUsername(), db.getPassword());
        repo.save(new Player("Ada", 2810));
        assertEquals(2810, repo.find("Ada").orElseThrow().rating());
    }
}
~~~

In Maven, the **Surefire** plugin runs unit tests during «mvn test», and the **Failsafe** plugin runs classes ending in «IT» during «mvn verify».

### A GitHub Actions workflow
Save this as «.github/workflows/build.yml»:

~~~yaml
name: build
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '21'
          cache: maven
      - run: ./mvnw -B verify
~~~

«-B» runs Maven in batch mode (no interactive prompts, cleaner logs). GitLab CI and Jenkins work the same way with different file formats.

### Good CI habits
- Keep the main branch green; fix or revert a broken build at once.
- Make the build fast so people do not skip it: cache dependencies and split slow tests.
- Add formatting and static analysis checks (Spotless, Checkstyle, SpotBugs) to the pipeline.
- Let a bot such as **Dependabot** or **Renovate** open pull requests for dependency updates, so CI tests each one.`,
        m: ['Tests that pass on your machine but fail in CI because they depend on local files, time zones or test order.', 'Using a different JDK version in CI from the one the project targets.', 'Letting the build stay red for days, so new failures hide among old ones.'],
        s: 'CI builds and tests every change on a clean machine. For Java that means setting up the right JDK (for example with actions/setup-java), running «./mvnw -B verify» or «./gradlew build», using Testcontainers for integration tests, and keeping the main branch green.',
        q: [
          { k: 'mc', q: 'What is continuous integration?', o: ['Automatically building and testing every change on a clean machine', 'Writing code without breaks', 'Deploying straight to production with no tests', 'Merging only once a year'], a: 0, e: 'CI gives fast feedback on every push and pull request.' },
          { k: 'mc', q: 'Which Maven command also runs integration tests through the Failsafe plugin?', o: ['mvn verify', 'mvn compile', 'mvn clean', 'mvn validate'], a: 0, e: 'verify comes after the integration-test phase in the Maven lifecycle.' },
          { k: 'fill', q: 'Set the JDK version for a Java 21 project in GitHub Actions.', code: "java-version: '___'", a: ['21'], e: 'CI should use the same version the project targets.' },
          {
            k: 'bug',
            q: 'The project uses records and switch pattern matching. Which line breaks the CI build?',
            code: R`- uses: actions/checkout@v4
- uses: actions/setup-java@v4
  with:
    distribution: temurin
    java-version: '8'
- run: ./mvnw -B verify`,
            a: 5,
            e: 'Java 8 cannot compile records or pattern matching for switch. Use the project\'s version.',
            fix: "    java-version: '21'"
          },
          { k: 'mc', q: 'Why use Testcontainers in CI?', o: ['To test against a real database that is created fresh for the tests', 'To make unit tests run faster', 'To replace JUnit', 'To deploy the application'], a: 0, e: 'Each run gets a clean, real service in Docker.' }
        ],
        p: { task: 'Add a GitHub Actions workflow to a Java project that runs «./mvnw -B verify» (or «./gradlew build») on Java 21 for every pull request, then deliberately break a test and watch the check fail.' }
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
### Review in practice
~~~java
// Before review: crashes with ArithmeticException on an empty list
public int average(List<Integer> ratings) {
    int sum = 0;
    for (int r : ratings) sum += r;
    return sum / ratings.size();
}

// After review: the empty case is explicit in the return type
public OptionalDouble average(List<Integer> ratings) {
    return ratings.stream().mapToInt(Integer::intValue).average();
}
~~~

~~~java
// Before: the reader leaks if readLine throws
BufferedReader in = Files.newBufferedReader(path);
String first = in.readLine();
in.close();

// After: always closed
try (BufferedReader reader = Files.newBufferedReader(path)) {
    String firstLine = reader.readLine();
}

// Secrets come from the environment, never from source code
String apiKey = System.getenv("CHESS_API_KEY");
~~~

A **fat JAR** contains your code and all dependencies. Spring Boot creates one automatically. Deploy to any cloud that runs containers.

### Project idea
Build a Spring Boot REST API for a chess club: players, games, ELO updates. Add JUnit tests, Testcontainers with PostgreSQL, a Dockerfile, and a GitHub Actions workflow.`,
        m: ['Huge PRs mixing refactoring with features.', 'Shipping without health checks or logs.', 'Hard-coding secrets in source code (use environment variables).'],
        s: 'Review for correctness, safety and tests; ship as a JAR or container; never commit secrets.',
        q: [
          { k: 'mc', q: 'What is a fat (uber) JAR?', o: ['A JAR that includes all dependencies', 'A slow JAR', 'A JAR with comments', 'A compressed JDK'], a: 0, e: 'It runs with just «java -jar».' },
          { k: 'mc', q: 'Where should API keys live?', o: ['Environment variables or a secrets manager', 'In the source code', 'In comments', 'In the README'], a: 0, e: 'Never commit secrets.' },
          { k: 'mc', q: 'Which is a strong review comment?', o: ['"This HashMap is shared between threads — should it be ConcurrentHashMap?"', '"Meh."', '"Rewrite in Kotlin."', '"LGTM" without reading'], a: 0, e: 'Specific and constructive.' },
          {
            k: 'bug',
            code: R`public class Config {
    static final String DB_URL = "jdbc:postgresql://db/chess";
    static final String DB_PASSWORD = "hunter2";
}`,
            a: 3,
            e: 'A password in source code ends up in Git history and every copy of the JAR. Read it from the environment or a secrets manager.',
            fix: '    static final String DB_PASSWORD = System.getenv("DB_PASSWORD");'
          },
          { k: 'fill', q: 'Run a packaged application JAR.', code: 'java ___ target/app.jar', a: ['-jar'], e: '«java -jar» runs the main class named in the JAR\'s manifest.' },
          {
            k: 'out',
            code: R`List<Integer> none = List.of();
System.out.println(none.stream().mapToInt(Integer::intValue).average().isPresent());`,
            o: ['false', 'true', '0.0', 'ArithmeticException'],
            a: 0,
            e: 'average() of an empty stream is an empty OptionalDouble, so there is no crash.'
          }
        ],
        p: { task: 'Write a short PR description template: summary, how to test, risks.' }
      },
      {
        t: 'Secure coding in Java',
        b: R`
Java protects you from some problems that plague other languages, such as buffer overflows, but security still depends on how you write code and which libraries you trust.

### SQL injection
Never glue user input into SQL. Use a **PreparedStatement** with «?» parameters, which are always treated as data:

~~~java
// DANGEROUS: name = "x' OR '1'='1" returns every player
String sql = "SELECT * FROM players WHERE name = '" + name + "'";
ResultSet bad = conn.createStatement().executeQuery(sql);

// SAFE: the driver sends the value separately from the SQL
PreparedStatement ps = conn.prepareStatement("SELECT * FROM players WHERE name = ?");
ps.setString(1, name);
ResultSet good = ps.executeQuery();
~~~

JPA, Hibernate and Spring Data use parameters too, as long as you do not build query strings by hand.

### Validate input at the edges
~~~java
static Square parseSquare(String input) {
    if (input == null || !input.matches("[a-h][1-8]")) {
        throw new IllegalArgumentException("Not a square");
    }
    return new Square(input.charAt(0), input.charAt(1) - '0');
}
~~~

Check type, length and format with an **allow-list** (what is permitted) rather than trying to list everything bad.

### Randomness, passwords and secrets
~~~java
import java.security.SecureRandom;
import java.util.Base64;

SecureRandom random = new SecureRandom();          // unpredictable, for security
byte[] bytes = new byte[32];
random.nextBytes(bytes);
String resetToken = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
~~~

- Use «SecureRandom», not «Random», for tokens and keys.
- Store passwords with a slow, salted hash such as **bcrypt** or **Argon2** (Spring Security provides both). Never store plain text or a fast hash like MD5.
- Keep secrets in environment variables or a secrets manager, and never log them.

### Dangerous features and dependencies
- Do not deserialize untrusted data with «ObjectInputStream»; it has led to remote code execution. Use JSON with a schema instead.
- Configure XML parsers to disable external entities (XXE attacks).
- Your dependencies are part of your attack surface. **Log4Shell** (CVE-2021-44228) let attackers run code through a log message in Log4j 2. Scan with **OWASP Dependency-Check** or GitHub's Dependabot alerts, and update quickly.
- Keep the JDK itself patched: update releases contain security fixes.`,
        m: ['Building SQL with string concatenation instead of PreparedStatement parameters.', 'Using «java.util.Random» or timestamps to make security tokens.', 'Ignoring dependency vulnerability alerts because "our code is fine".'],
        s: 'Use PreparedStatement parameters against SQL injection, validate input with allow-lists, use SecureRandom for tokens, bcrypt or Argon2 for passwords and keep secrets out of code and logs. Avoid deserializing untrusted data, harden XML parsers and keep the JDK and dependencies patched.',
        q: [
          { k: 'mc', q: 'What is the main defence against SQL injection in JDBC code?', o: ['PreparedStatement with ? parameters', 'Escaping quotes by hand', 'Using upper-case SQL', 'Catching SQLException'], a: 0, e: 'Parameters are never parsed as SQL.' },
          { k: 'mc', q: 'Which class should generate a password-reset token?', o: ['SecureRandom', 'Random', 'Math.random()', 'System.nanoTime()'], a: 0, e: 'Tokens must be unpredictable; SecureRandom is designed for that.' },
          { k: 'fill', q: 'Bind the first parameter of the prepared statement.', code: 'ps.___(1, name);', a: ['setString'], e: 'setString binds a String value to parameter 1.' },
          {
            k: 'bug',
            q: 'This creates password-reset tokens. Which line is insecure?',
            code: R`byte[] token = new byte[32];
Random random = new Random();
random.nextBytes(token);
String reset = Base64.getUrlEncoder().encodeToString(token);`,
            a: 2,
            e: 'java.util.Random is predictable: an attacker who sees some output can work out the rest.',
            fix: 'SecureRandom random = new SecureRandom();'
          },
          {
            k: 'out',
            code: R`String[] inputs = {"e4", "i9", "E4", "h8"};
int ok = 0;
for (String s : inputs) if (s.matches("[a-h][1-8]")) ok++;
System.out.println(ok);`,
            o: ['2', '3', '4', '1'],
            a: 0,
            e: 'Only "e4" and "h8" match; "i9" is off the board and "E4" is upper case.'
          },
          { k: 'mc', q: 'What lesson did Log4Shell teach Java teams?', o: ['Dependencies must be tracked, scanned and updated quickly', 'Logging should be turned off', 'Java is unsafe to use', 'Only the JDK needs patching'], a: 0, e: 'The flaw was in a popular library, not in application code.' }
        ],
        p: { task: 'Take a small JDBC program that builds SQL by concatenation, rewrite it with PreparedStatement, and add an allow-list check for player names (letters and spaces, 1 to 40 characters).' }
      },
      {
        t: 'The Java ecosystem and community',
        b: R`
Much of Java's strength is everything around the language: frameworks, libraries, tools and people.

### Frameworks
- **Spring Boot** — the most widely used framework for web services and back ends.
- **Quarkus** and **Micronaut** — newer frameworks focused on fast start-up and low memory, popular for containers.
- **Jakarta EE** — the community-run successor to Java EE, a set of enterprise specifications.

~~~java
@RestController
@RequestMapping("/players")
class PlayerController {
    private final PlayerService service;

    PlayerController(PlayerService service) { this.service = service; }   // injected by Spring

    @GetMapping("/{name}")
    Player byName(@PathVariable String name) {
        return service.find(name);
    }
}
~~~

### Everyday libraries
- **Jackson** (and Gson) for JSON; **Hibernate**/JPA and **jOOQ** for databases.
- **SLF4J** as the logging API, usually with **Logback** behind it.
- **Guava** and **Apache Commons** for extra utilities.

~~~java
private static final Logger log = LoggerFactory.getLogger(GameService.class);

ObjectMapper mapper = new ObjectMapper();
String json = mapper.writeValueAsString(new Move("e2", "e4"));   // records work with Jackson 2.12+
log.info("Sending move {}", json);                               // {} is filled in by SLF4J
~~~

Libraries are published to **Maven Central**, which both Maven and Gradle use by default.

### The JVM family
Other languages compile to JVM bytecode and can use every Java library: **Kotlin** (preferred for new Android apps), **Scala**, **Groovy** (Gradle's older build-script language) and **Clojure**. **GraalVM** can compile Java ahead of time into a native executable that starts in milliseconds.

### How Java evolves
Changes are proposed as **JEPs** (JDK Enhancement Proposals) in the OpenJDK project. Big features often arrive first as **preview** features that you must switch on with «--enable-preview», so the community can try them before they are final.

### Community
- dev.java (learning) and inside.java (news from the Java team at Oracle).
- Java User Groups (JUGs) in many cities, and conferences such as Devoxx.
- Open-source projects on GitHub, many of which welcome first-time contributors.`,
        m: ['Picking a framework before understanding plain Java; framework "magic" is much easier once you know the basics.', 'Using «String.format» style placeholders such as «%d» in SLF4J messages, which only understand «{}».', 'Adding a large library for one small helper method that the JDK already provides.'],
        s: 'Spring Boot dominates Java back ends, with Quarkus, Micronaut and Jakarta EE as alternatives. Jackson, Hibernate, SLF4J/Logback and Guava are everyday libraries from Maven Central. Kotlin, Scala, Groovy and Clojure share the JVM, and Java evolves through JEPs and preview features.',
        q: [
          { k: 'mc', q: 'What is Spring Boot mainly used for?', o: ['Building web services and back-end applications', 'Drawing graphics', 'Compiling Java to JavaScript', 'Replacing the JVM'], a: 0, e: 'It is the most widely used Java framework for back ends.' },
          { k: 'mc', q: 'What is a JEP?', o: ['A JDK Enhancement Proposal describing a change to Java', 'A Java Execution Program', 'A JSON parser', 'A kind of JAR file'], a: 0, e: 'Features such as records and virtual threads each had a JEP.' },
          { k: 'fill', q: 'Map this Spring method to HTTP GET requests.', code: '@___("/{name}")', a: ['GetMapping', 'RequestMapping'], e: '@GetMapping is the shortcut for a GET request mapping.' },
          {
            k: 'bug',
            code: R`private static final Logger log = LoggerFactory.getLogger(Club.class);
void join(String name, int rating) {
    log.info("{} joined with rating %d", name, rating);
}`,
            a: 3,
            e: 'SLF4J only replaces {} placeholders, so "%d" would be printed literally and the rating left out.',
            fix: '    log.info("{} joined with rating {}", name, rating);'
          },
          { k: 'mc', q: 'Which language also compiles to JVM bytecode and is preferred for new Android apps?', o: ['Kotlin', 'Swift', 'C#', 'Go'], a: 0, e: 'Kotlin runs on the JVM and interoperates fully with Java.' }
        ],
        p: { task: 'Generate a Spring Boot project at start.spring.io with the Web dependency, add a /players endpoint returning a list of records as JSON, and log each request with SLF4J.' }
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

Talk through your approach, state Big-O, and test edge cases (empty string, extra spaces).

### Classic: first unique character
~~~java
static char firstUnique(String s) {
    Map<Character, Integer> counts = new LinkedHashMap<>();   // keeps first-seen order
    for (char c : s.toCharArray()) counts.merge(c, 1, Integer::sum);
    for (var e : counts.entrySet()) {
        if (e.getValue() == 1) return e.getKey();
    }
    return '_';                                                // none found
}
// firstUnique("rookkeeper") -> 'p'   O(n) time, O(k) extra space
~~~`,
        m: ['Confusing final, finally and finalize.', 'Not mentioning complexity.', 'Forgetting edge cases like empty input.'],
        s: 'Master equals/hashCode, HashMap internals, exceptions, OOP, immutability, memory and concurrency basics — and explain your reasoning.',
        q: [
          { k: 'mc', q: 'If two objects are equal by equals(), their hashCodes must be…', o: ['equal', 'different', 'zero', 'random'], a: 0, e: 'That is the equals/hashCode contract.' },
          { k: 'mc', q: 'What does «volatile» guarantee?', o: ['Visibility of writes across threads', 'Atomic increments', 'Faster code', 'Immutability'], a: 0, e: 'volatile ensures reads see the latest write, but ++ is still not atomic.' },
          { k: 'mc', q: 'Why are Java Strings immutable?', o: ['Safety, caching (string pool) and thread-safety', 'To save typing', 'Because of the JIT', 'They are not'], a: 0, e: 'Immutability enables sharing.' },
          {
            k: 'out',
            code: R`String[] parts = "  the knight   jumps ".trim().split("\\s+");
System.out.println(parts.length);`,
            o: ['3', '5', '7', '1'],
            a: 0,
            e: 'trim removes the outer spaces and the regex \\s+ treats each run of spaces as one separator.'
          },
          { k: 'fill', q: 'If a.equals(b) is true, which method must return the same value for both?', code: 'if (a.equals(b)) assert a.hashCode() == b.___();', a: ['hashCode'], e: 'Equal objects must have equal hash codes.' },
          {
            k: 'bug',
            q: 'Two equal squares are both kept in a HashSet. Which line is wrong?',
            code: R`class Sq {
    int f, r;
    public boolean equals(Sq o) { return o.f == f && o.r == r; }
    @Override public int hashCode() { return 31 * f + r; }
}`,
            a: 3,
            e: 'equals(Sq) overloads instead of overriding equals(Object), so HashSet never calls it.',
            fix: '    @Override public boolean equals(Object o) { return o instanceof Sq s && s.f == f && s.r == r; }'
          }
        ],
        p: { task: 'Explain out loud how a HashMap stores and finds a key.' }
      },
      {
        t: 'Capstone: a chess club service',
        b: R`
Time to put everything together in one project you can show to an employer or a club: a **chess club rating service**.

### Features
- Register players and record game results.
- Update Elo ratings after each game.
- List players by rating and show a player's history.
- A REST API (Spring Boot), stored in PostgreSQL.

### Start with the domain, in plain Java
Keep the rules free of any framework, so they are easy to test:

~~~java
public record Rating(int value) {
    public Rating {
        if (value < 0) throw new IllegalArgumentException("negative rating");
    }

    /** Expected score against an opponent, between 0 and 1. */
    public double expectedAgainst(Rating other) {
        return 1.0 / (1 + Math.pow(10, (other.value - value) / 400.0));
    }

    /** New rating after scoring 1 (win), 0.5 (draw) or 0 (loss). */
    public Rating update(Rating opponent, double score, int k) {
        double change = k * (score - expectedAgainst(opponent));
        return new Rating((int) Math.round(value + change));
    }
}
~~~

### Test it first
~~~java
class RatingTest {
    @Test
    void equalPlayersExpectHalf() {
        assertEquals(0.5, new Rating(1500).expectedAgainst(new Rating(1500)), 1e-9);
    }

    @Test
    void winnerGainsSixteenWithK32() {
        Rating after = new Rating(1500).update(new Rating(1500), 1.0, 32);
        assertEquals(1516, after.value());
    }
}
~~~

### Milestones
1. **Domain**: records for Player, Game and Rating, with JUnit tests (Rook rank).
2. **Persistence**: a repository with Spring Data JPA, tested with Testcontainers.
3. **API**: controllers for /players and /games, with input validation (King rank security).
4. **Quality**: Spotless, Checkstyle and a GitHub Actions workflow running «./mvnw -B verify».
5. **Shipping**: a Dockerfile, health checks and environment-variable configuration.
6. **Stretch goals**: import games from PGN files, use virtual threads for bulk imports, publish live results over WebSockets, or build a native image with GraalVM.

### Show your work
Write a README that explains what the service does, how to build, test and run it, and the design decisions you made. Small, well-described commits and a green CI badge tell a reviewer more than a long feature list.`,
        m: ['Starting with the framework and database instead of the domain rules, so the core logic is hard to test.', 'Trying to build every feature at once; finish each milestone with tests before starting the next.', 'Skipping the README, so nobody can run or understand the project.'],
        s: 'Build a chess club rating service: a framework-free domain (Elo in a Rating record) with tests first, then persistence with Testcontainers, a validated REST API, CI with formatting and checks, and container-based shipping, documented in a clear README.',
        q: [
          {
            k: 'out',
            code: R`double expected = 1.0 / (1 + Math.pow(10, (1500 - 1500) / 400.0));
System.out.println(expected);`,
            o: ['0.5', '1.0', '0.0', '0.25'],
            a: 0,
            e: '10 to the power 0 is 1, so the expected score is 1 / (1 + 1) = 0.5.'
          },
          {
            k: 'out',
            code: R`int change = (int) Math.round(32 * (1.0 - 0.5));
System.out.println(1500 + change);`,
            o: ['1516', '1532', '1500', '1516.0'],
            a: 0,
            e: '32 × 0.5 = 16, so a win against an equal player adds 16 points.'
          },
          { k: 'mc', q: 'Where should the Elo calculation live in the capstone?', o: ['In a plain domain class with no framework dependencies', 'Inside the REST controller', 'In a SQL trigger', 'In the Dockerfile'], a: 0, e: 'Framework-free domain code is easy to unit test and reuse.' },
          { k: 'fill', q: 'Round the new rating to the nearest whole number.', code: 'return new Rating((int) Math.___(value + change));', a: ['round'], e: 'Math.round returns the nearest long, cast here to int.' },
          {
            k: 'bug',
            q: 'A 1500 player should expect a little less than 0.5 against a 1550 player, but this returns exactly 0.5. Which line is wrong?',
            code: R`public double expectedAgainst(Rating other) {
    return 1.0 / (1 + Math.pow(10, (other.value - value) / 400));
}`,
            a: 2,
            e: 'Dividing two ints truncates: 50 / 400 is 0. Divide by 400.0 to keep the fraction.',
            fix: '    return 1.0 / (1 + Math.pow(10, (other.value - value) / 400.0));'
          }
        ],
        p: { task: 'Build milestone 1 of the capstone: Player, Game and Rating records, an Elo update method and at least six JUnit tests, including draws and a big rating gap. Push it to GitHub with a README.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which keyword ensures a block runs after try/catch?', o: ['finally', 'final', 'finalize', 'ensure'], a: 0, e: 'finally always runs.' },
      { k: 'mc', q: 'Can interfaces have method bodies in modern Java?', o: ['Yes, default and static methods', 'No, never', 'Only private fields', 'Only constructors'], a: 0, e: 'Since Java 8.' },
      { k: 'mc', q: 'Which package name follows Java conventions?', o: ['com.checkmate.engine', 'Com.Checkmate.Engine', 'checkmate_Engine', 'ENGINE'], a: 0, e: 'Packages are lower case, usually a reversed domain name.' },
      {
        k: 'out',
        code: R`String a = "e4";
String b = "e4";
String c = new String("e4");
System.out.println((a == b) + " " + (a == c) + " " + a.equals(c));`,
        o: ['true false true', 'true true true', 'false false true', 'true false false'],
        a: 0,
        e: 'Identical literals share one pooled String; «new String» makes a separate object with equal content.'
      },
      {
        k: 'out',
        code: R`record Sq(char f, int r) {}
// in main:
Set<Sq> seen = new HashSet<>();
seen.add(new Sq('e', 4));
seen.add(new Sq('e', 4));
System.out.println(seen.size());`,
        o: ['1', '2', '0', 'An exception is thrown'],
        a: 0,
        e: 'Records implement equals and hashCode from their components, so the second add is a duplicate.'
      },
      {
        k: 'out',
        code: R`String s = "level";
System.out.println(new StringBuilder(s).reverse().toString().equals(s));`,
        o: ['true', 'false', 'level', 'levell'],
        a: 0,
        e: '"level" reads the same backwards, so it is a palindrome.'
      },
      { k: 'fill', q: 'Write the parameter placeholder for a PreparedStatement.', code: 'conn.prepareStatement("SELECT * FROM players WHERE name = ___");', a: ['?'], e: 'Each ? is bound later with setString, setInt and so on.' },
      { k: 'fill', q: 'Declare the resource so it is closed automatically.', code: 'try (___ in = Files.newBufferedReader(path)) { /* read */ }', a: ['var', 'BufferedReader'], e: 'Any AutoCloseable declared in try ( ) is closed at the end.' },
      {
        k: 'bug',
        code: R`void login(String user, String password) {
    log.info("Login attempt user={} password={}", user, password);
    authenticate(user, password);
}`,
        a: 2,
        e: 'Passwords must never be written to logs, which many people and systems can read.',
        fix: '    log.info("Login attempt user={}", user);'
      },
      {
        k: 'bug',
        code: R`String cmd = scanner.nextLine();
if (cmd == "resign") {
    endGame();
}`,
        a: 2,
        e: 'Text read at run time is a new String object, so == is false even when it says "resign".',
        fix: 'if (cmd.equals("resign")) {'
      },
      { k: 'mc', q: 'What does «mvn verify» run that «mvn test» does not?', o: ['Packaging and integration tests (Failsafe)', 'Only compilation', 'Nothing; they are identical', 'Deployment to production'], a: 0, e: 'verify runs later lifecycle phases, including integration-test.' },
      { k: 'mc', q: 'Which library is the standard logging facade in most Java projects?', o: ['SLF4J', 'JUnit', 'Jackson', 'Mockito'], a: 0, e: 'SLF4J is the API; Logback or Log4j 2 does the actual logging.' },
      { k: 'mc', q: 'How should user passwords be stored?', o: ['As a slow, salted hash such as bcrypt or Argon2', 'As plain text in the database', 'Encrypted with a key in the source code', 'As an MD5 hash'], a: 0, e: 'Slow salted hashes make stolen password databases hard to crack.' },
      { k: 'mc', q: 'What should the README of your capstone project explain first?', o: ['What it does and how to build, test and run it', 'Your favourite IDE theme', 'Every class in alphabetical order', 'Nothing; code should speak for itself'], a: 0, e: 'A reviewer should be able to run the project in minutes.' }
    ]
  });
})();
