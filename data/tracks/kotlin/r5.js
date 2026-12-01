/* Kotlin — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('kotlin', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Style guides and formatting',
        b: R`
Code is read far more often than it is written. A shared style means the whole team can read any file without slowing down.

### The official conventions
JetBrains publishes the **Kotlin coding conventions**, and Android has a very similar Kotlin style guide. The main points:
- 4 spaces for indentation, no tabs.
- «camelCase» for functions, properties and local variables.
- «PascalCase» for classes, interfaces and objects.
- «SCREAMING_SNAKE_CASE» for «const val» and other true constants.
- Packages in lowercase without underscores: «club.chess.rating».
- Opening braces at the end of the line; spaces around operators and after commas.

~~~kotlin
// ❌ hard to read
fun calc(L:List<Int>):Int{var t=0;for(x in L){t+=x};return t}

// ✅ official style, with clear names
fun totalRating(ratings: List<Int>): Int {
    var total = 0
    for (rating in ratings) {
        total += rating
    }
    return total
}
~~~

### Trailing commas and long parameter lists
When parameters do not fit on one line, put each on its own line. Kotlin allows a **trailing comma** after the last one, so adding a parameter later changes only one line in the diff:

~~~kotlin
const val MAX_PLAYERS = 64

class TournamentTable(
    val name: String,
    val rounds: Int,
) {
    fun isFull(players: Int) = players >= MAX_PLAYERS
}
~~~

### Let tools do the formatting
- **IntelliJ IDEA**: Reformat Code applies the official style. Put «kotlin.code.style=official» in «gradle.properties» so everyone's IDE agrees.
- **ktlint** checks and fixes formatting from the command line («ktlint --format») or through a Gradle plugin, and reads settings from «.editorconfig».
- Run the formatter in CI, so style is never argued about in code review.`,
        m: ['Arguing about formatting in code review instead of letting ktlint or the IDE decide.', 'Using abbreviations and single letters (calc, L, t) instead of names that say what things are.', 'Mixing styles in one project because some developers never enabled the shared settings.'],
        s: 'Follow the official Kotlin conventions: 4-space indents, camelCase members, PascalCase types, SCREAMING_SNAKE_CASE constants, lowercase packages and trailing commas in long lists. Set kotlin.code.style=official, format with IntelliJ or ktlint, and enforce it in CI.',
        q: [
          { k: 'mc', q: 'How should a «const val» for the board size be named?', o: ['BOARD_SIZE', 'boardSize', 'BoardSize', 'board_size'], a: 0, e: 'Constants use SCREAMING_SNAKE_CASE.' },
          { k: 'mc', q: 'What does ktlint do?', o: ['Checks and fixes Kotlin formatting against the official style', 'Compiles Kotlin to JavaScript', 'Runs unit tests', 'Publishes libraries'], a: 0, e: 'ktlint is a linter and formatter that can run from Gradle or the command line.' },
          { k: 'out', code: R`fun main() {
    val openings = listOf(
        "Ruy Lopez",
        "Sicilian",
    )
    println(openings.size)
}`, o: ['2', '3', 'Error: unexpected comma', '1'], a: 0, e: 'A trailing comma is allowed and adds no element, so the list has 2 items.' },
          { k: 'fill', q: 'In gradle.properties, ask IntelliJ to use the official Kotlin style.', code: 'kotlin.code.style=___', a: ['official'], e: 'kotlin.code.style=official makes the IDE formatter follow the Kotlin coding conventions.' },
          {
            k: 'bug',
            code: R`const val MAX_PLAYERS = 64

class Table {
    const val ROUNDS = 7
}`,
            a: 4,
            e: 'const val is only allowed at the top level or inside an object (including a companion object), not directly in a class.',
            fix: '    companion object { const val ROUNDS = 7 }'
          }
        ],
        p: { task: 'Take a messy 20-line Kotlin file, run ktlint --format (or Reformat Code in IntelliJ), then rename every unclear variable. Compare the before and after.' }
      },
      {
        t: 'Best practices and tooling',
        b: R`
- Follow the official **Kotlin coding conventions**: «camelCase» functions and properties, «PascalCase» classes, «SCREAMING_CASE» constants.
- Format with **ktlint** or IntelliJ's formatter; analyse with **detekt**.
- Prefer «val», immutable collections and data classes.
- Avoid «!!»; model absence with nullable types.
- Use expression bodies and «when» for clarity.
- Scope functions — use them when they make code clearer:
  - «apply» configures an object and returns it.
  - «let» transforms a nullable value.
  - «also» adds a side effect (like logging).
  - «run» / «with» group calls on one object.

~~~kotlin
val player = Player("Ada").apply { rating = 2810 }
val upper = nickname?.let { it.uppercase() } ?: "ANON"
~~~

### Scope functions side by side
The difference is what the block sees («this» or «it») and what it returns (the object itself or the block's result):

~~~kotlin
data class Player(val name: String, var rating: Int = 0)

fun main() {
    val p = Player("Ada").apply { rating = 2810 }    // this = p, returns p
    val len = p.name.let { it.length * 2 }           // it = name, returns 6
    p.also { println("created ${"${"}it.name}") }         // it = p, returns p
    val summary = with(p) { "$name: $rating" }       // this = p, returns the text
    println(len)                                     // 6
    println(summary)                                 // Ada: 2810
}
// created Ada
// 6
// Ada: 2810
~~~
**detekt** flags code smells such as overly long functions, deep nesting and magic numbers; run it from Gradle alongside ktlint.`,
        m: ['Chaining many scope functions until code is unreadable.', 'Ignoring detekt/ktlint warnings.', 'Mutable public properties everywhere.'],
        s: 'Follow the conventions, run ktlint and detekt, prefer immutability, avoid !!, and use scope functions sparingly.',
        q: [
          { k: 'mc', q: 'Which scope function returns the object itself after configuring it?', o: ['apply', 'let', 'run', 'map'], a: 0, e: 'apply returns the receiver.' },
          { k: 'mc', q: 'Which tool is a static analyser for Kotlin?', o: ['detekt', 'pylint', 'clippy', 'gofmt'], a: 0, e: 'detekt finds code smells.' },
          {
            k: 'out',
            code: R`val s: String? = "rook"
println(s?.let { it.length } ?: 0)`,
            o: ['4', '0', 'null', 'rook'],
            a: 0,
            e: 's is not null, so let returns 4.'
          },
          {
            k: 'out',
            code: R`fun main() {
    val list = mutableListOf(1, 2).apply { add(3) }
    val n = list.let { it.size * 10 }
    println("$list $n")
}`,
            o: ['[1, 2, 3] 30', '[1, 2] 20', '[1, 2, 3] 3', 'kotlin.Unit 30'],
            a: 0,
            e: 'apply adds 3 and returns the list itself; let returns its block\'s result, 3 * 10.'
          },
          { k: 'fill', q: 'Configure the new object and get the object back.', code: 'val p = Player("Bo").___ { rating = 2765 }', a: ['apply', 'also'], e: 'apply runs the block with this = the object and returns the object (also works too, using it.rating).' },
          {
            k: 'bug',
            code: R`fun greet(nickname: String?) {
    println("Hi, " + nickname!!.uppercase())
}

fun main() {
    greet(null)
}`,
            a: 2,
            e: '!! throws NullPointerException when nickname is null. Handle the null case instead.',
            fix: '    println("Hi, " + (nickname?.uppercase() ?: "ANON"))'
          }
        ],
        p: { task: 'Add ktlint to a Gradle project and fix every formatting issue it reports.' }
      },
      {
        t: 'Continuous integration',
        b: R`
**Continuous integration (CI)** means a server builds and tests every push and pull request automatically. Broken code is caught in minutes, not weeks.

### The Gradle side
CI should run the same command you run locally. «./gradlew check» runs the tests plus any verification tasks that plugins add (such as detekt or ktlint). Always commit the **Gradle wrapper** («gradlew», «gradlew.bat» and «gradle/wrapper/»), so every machine uses the same Gradle version.

~~~kotlin
// build.gradle.kts
plugins {
    kotlin("jvm") version "2.1.0"
    id("io.gitlab.arturbosch.detekt") version "1.23.8"   // use the current stable detekt release
}

repositories {
    mavenCentral()
}

dependencies {
    testImplementation(kotlin("test"))
}

tasks.test {
    useJUnitPlatform()
}

kotlin {
    jvmToolchain(21)      // compile and test with JDK 21 everywhere
}
~~~

### The CI side: GitHub Actions
~~~text
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 21
      - uses: gradle/actions/setup-gradle@v4
      - run: ./gradlew check
~~~
«setup-gradle» also caches downloaded dependencies, so later builds are faster. GitLab CI, Jenkins and TeamCity (from JetBrains) work the same way.

### What CI runs
~~~kotlin
import kotlin.test.Test
import kotlin.test.assertEquals

class EloTest {
    @Test
    fun ${"`"}equal ratings expect half a point${"`"}() {
        assertEquals(0.5, expected(1500.0, 1500.0), 1e-9)
    }
}
~~~
If any test fails, the pull request shows a red cross and should not be merged. Protect the main branch so a green build is required.

A good pipeline grows step by step: compile and test, then lint (ktlint, detekt), then test coverage (**Kover**, JetBrains' Kotlin coverage tool), then packaging and deployment.`,
        m: ['Not committing the Gradle wrapper, so CI and developers use different Gradle versions.', 'Letting the main branch stay red ("it\'s just a flaky test") until nobody trusts CI.', 'Running different commands in CI than on your own machine.'],
        s: 'CI builds and tests every change automatically. Commit the Gradle wrapper, pin the JDK with jvmToolchain, run ./gradlew check (tests plus linters) in a GitHub Actions workflow with actions/setup-java and gradle/actions/setup-gradle, and require a green build before merging.',
        q: [
          { k: 'mc', q: 'What is the main job of continuous integration?', o: ['Automatically building and testing every change', 'Writing code for you', 'Designing the user interface', 'Replacing code review'], a: 0, e: 'CI catches broken builds and failing tests early.' },
          { k: 'mc', q: 'Why commit the Gradle wrapper to the repository?', o: ['So every developer and CI machine uses the same Gradle version', 'It makes the app smaller', 'Gradle refuses to run otherwise', 'It contains your passwords'], a: 0, e: './gradlew downloads and runs the exact version listed in gradle/wrapper/gradle-wrapper.properties.' },
          { k: 'mc', q: 'What does «jvmToolchain(21)» in build.gradle.kts do?', o: ['Makes Gradle compile and test with JDK 21, whatever JDK runs Gradle itself', 'Upgrades Kotlin to version 21', 'Limits the build to 21 seconds', 'Runs 21 tests in parallel'], a: 0, e: 'Toolchains make builds consistent across machines.' },
          { k: 'fill', q: 'Run tests plus all verification tasks, as CI does.', code: './gradlew ___', a: ['check', 'build'], e: 'check runs tests and verification tasks; build runs check and also assembles the outputs.' },
          {
            k: 'bug',
            code: R`plugins {
    kotlin("jvm") version "2.1.0"
}

kotlin {
    jvmToolchain("21")
}`,
            a: 6,
            e: 'jvmToolchain takes a number (or a configuration block), not a String, so the build script does not compile.',
            fix: '    jvmToolchain(21)'
          }
        ],
        p: { task: 'Write a GitHub Actions workflow outline that runs ./gradlew test on every push.' }
      },
      {
        t: 'Documentation and public APIs',
        b: R`
Libraries live or die by their documentation and by how carefully their public API changes.

### KDoc
KDoc comments start with «/**». They use Markdown, can link to other declarations with square brackets, and have tags such as «@param», «@return», «@throws» and «@sample»:

~~~kotlin
import kotlin.math.pow

/**
 * Calculates the expected score of a player against an opponent,
 * using the Elo formula. See also [updateRating].
 *
 * @param rating the player's Elo rating.
 * @param opponent the opponent's Elo rating.
 * @return a value between 0.0 and 1.0.
 * @throws IllegalArgumentException if a rating is negative.
 */
public fun expectedScore(rating: Int, opponent: Int): Double {
    require(rating >= 0 && opponent >= 0) { "ratings must not be negative" }
    return 1 / (1 + 10.0.pow((opponent - rating) / 400.0))
}
~~~
**Dokka** is the official tool that turns KDoc into an HTML website (or Javadoc-style output). It runs as a Gradle plugin; in Dokka 2 the main task is «dokkaGenerate» (Dokka 1 used «dokkaHtml»).

### Changing an API without breaking users
Mark old functions with «@Deprecated». «ReplaceWith» lets IntelliJ fix callers automatically. Over a few releases, raise the level from WARNING to ERROR and finally HIDDEN:

~~~kotlin
@Deprecated(
    message = "Use expectedScore instead",
    replaceWith = ReplaceWith("expectedScore(a, b)"),
    level = DeprecationLevel.WARNING,
)
fun winChance(a: Int, b: Int): Double = expectedScore(a, b)
~~~

### Explicit API mode
Everything in Kotlin is public by default, which makes it easy to publish things by accident. **Explicit API mode** forces library authors to write a visibility modifier and return type for every public declaration:

~~~kotlin
// build.gradle.kts
kotlin {
    explicitApi()
}
~~~
For published libraries, the **binary-compatibility-validator** Gradle plugin records the public API in a file and fails the build when it changes unexpectedly.

Follow **semantic versioning**: breaking changes need a new major version (2.0.0), new features a minor one (1.3.0), fixes a patch (1.2.1).`,
        m: ['Documenting what the code obviously does instead of what callers need: parameters, return values, errors.', 'Removing or renaming a public function in a minor release, which breaks users\' builds.', 'Leaving helper functions public by accident; explicit API mode and internal prevent this.'],
        s: 'Write KDoc with @param, @return, @throws and [links], and publish it with Dokka. Evolve APIs with @Deprecated and ReplaceWith, use explicit API mode and the binary-compatibility-validator for libraries, and follow semantic versioning.',
        q: [
          { k: 'mc', q: 'What does Dokka do?', o: ['Generates documentation websites from KDoc comments', 'Formats Kotlin code', 'Runs coroutines in tests', 'Shrinks Android apps'], a: 0, e: 'Dokka is the official documentation engine for Kotlin.' },
          { k: 'mc', q: 'What does explicit API mode require?', o: ['Visibility modifiers and return types on public declarations', 'All classes to be data classes', 'No use of nullable types', 'A KDoc comment on every private function'], a: 0, e: 'It stops you from making things public by accident.' },
          { k: 'mc', q: 'Why add ReplaceWith to @Deprecated?', o: ['IntelliJ can then rewrite callers to the new API automatically', 'It deletes the old function', 'It makes the function faster', 'It hides the warning'], a: 0, e: 'Users get a quick-fix instead of only a warning.' },
          { k: 'fill', q: 'Document a parameter in KDoc.', code: R`/**
 * @___ rating the player's Elo rating.
 */`, a: ['param'], e: '@param name describes one parameter.' },
          {
            k: 'bug',
            code: R`@Deprecated(level = DeprecationLevel.WARNING)
fun winChance(a: Int, b: Int) = 0.5`,
            a: 1,
            e: 'The message argument of @Deprecated is required; it tells users what to do instead.',
            fix: '@Deprecated("Use expectedScore instead", level = DeprecationLevel.WARNING)'
          }
        ],
        p: { task: 'Add KDoc to three public functions of a small library, apply the Dokka Gradle plugin, generate the HTML docs and open them in a browser.' }
      },
      {
        t: 'Code review and shipping',
        b: R`
### Review checklist
- Null handling without «!!»?
- Coroutines in the right scope and dispatcher; cancellation respected?
- Immutable state; no leaking mutable collections?
- Tests for new logic; no business logic in UI code?
- Clear names and small functions?

### Review in practice
A reviewer reads for correctness first, then clarity. A typical round of comments, shown as before and after:

~~~kotlin
// Before: crashes on unknown ids, leaks work with GlobalScope, exposes a mutable list
fun load(id: String): Player = repo.find(id)!!
fun saveLater(p: Player) = GlobalScope.launch { repo.save(p) }
val players: MutableList<Player> = mutableListOf()

// After: absence is explicit, work is tied to a scope, the list is read-only outside
fun load(id: String): Player? = repo.find(id)
fun saveLater(scope: CoroutineScope, p: Player) = scope.launch { repo.save(p) }
private val _players = mutableListOf<Player>()
val players: List<Player> get() = _players
~~~
Be kind and specific: explain *why*, suggest a fix, and separate must-fix issues from personal taste.

### Shipping
~~~bash
./gradlew test
./gradlew assembleRelease     # Android APK
./gradlew bundleRelease       # Android App Bundle for Google Play
./gradlew installDist         # JVM command-line app
~~~
- Android apps go to **Google Play** (App Bundle, signed) with R8 shrinking enabled.
- Server apps ship as JARs or Docker images.
- Set up CI with GitHub Actions to build and test every pull request.

### Packaging a JVM application
Gradle's «application» plugin creates start scripts and a distribution. Top-level «main» in «Main.kt» compiles to a class called «MainKt»:

~~~kotlin
// build.gradle.kts
plugins {
    kotlin("jvm") version "2.1.0"
    application
}

application {
    mainClass.set("club.chess.MainKt")
}
~~~
«./gradlew installDist» then puts a runnable app in «build/install/». Ktor and Spring Boot have their own plugins that build a single "fat" JAR or a container image.

### Project idea
Build a "Puzzle of the Day" Android app in Jetpack Compose: a ViewModel with StateFlow, puzzles loaded with Ktor, cached in Room, unit tests with kotlin.test and MockK — or a Ktor server that serves puzzles as JSON.`,
        m: ['Shipping without R8/minification.', 'No CI.', 'Hard-coded API keys in the app.'],
        s: 'Review nulls, coroutines and state; ship signed App Bundles to Google Play or JARs/containers for servers; automate with CI.',
        q: [
          { k: 'mc', q: 'Which format does Google Play expect for new apps?', o: ['Android App Bundle (.aab)', '.exe', '.dmg', '.zip of sources'], a: 0, e: 'bundleRelease produces it.' },
          { k: 'mc', q: 'R8 is used to…', o: ['Shrink and optimise Android code', 'Format code', 'Run tests', 'Design UIs'], a: 0, e: 'It replaced ProGuard.' },
          { k: 'mc', q: 'Where should secrets like API keys NOT go?', o: ['Hard-coded in source code', 'A secure secrets manager', 'CI secrets', 'Environment variables on the server'], a: 0, e: 'Apps can be decompiled.' },
          { k: 'fill', q: 'main is a top-level function in club/chess/Main.kt. Name the main class.', code: 'mainClass.set("club.chess.___")', a: ['MainKt'], e: 'Top-level functions in Main.kt compile into a class named MainKt.' },
          {
            k: 'bug',
            code: R`// A pawn promotes on rank 8 for White and rank 1 for Black.
fun isPromotion(rank: Int, white: Boolean): Boolean =
    if (white) rank == 8 else rank == 8`,
            a: 3,
            e: 'Both branches check rank 8, so Black pawns never promote. A reviewer comparing the code with the comment should catch it.',
            fix: '    if (white) rank == 8 else rank == 1'
          }
        ],
        p: { task: 'Write a GitHub Actions workflow outline that runs ./gradlew test on every push.' }
      },
      {
        t: 'Secure Kotlin',
        b: R`
Kotlin's null safety removes a whole family of crashes, but security still depends on you.

### Never build queries from user input
Putting input straight into SQL lets an attacker change the query (**SQL injection**). Use **parameterised queries**: JDBC «PreparedStatement», or libraries such as Exposed, jOOQ or Android's Room, which do this for you.

~~~kotlin
import java.sql.Connection

fun printPlayer(connection: Connection, name: String) {
    // ❌ never: "SELECT * FROM players WHERE name = '$name'"
    //    with name = x' OR '1'='1 it returns every player
    connection.prepareStatement("SELECT name FROM players WHERE name = ?").use { st ->
        st.setString(1, name)                 // sent as data, never as SQL
        st.executeQuery().use { rs ->
            while (rs.next()) println(rs.getString("name"))
        }
    }
}
~~~

### Validate input and use the right randomness
Check length and format at the edges of your system. For tokens, passwords and keys, use **SecureRandom**; «kotlin.random.Random» is fine for games but is predictable:

~~~kotlin
import java.security.SecureRandom
import java.util.Base64

fun newSessionToken(): String {
    val bytes = ByteArray(32)
    SecureRandom().nextBytes(bytes)
    return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes)
}

fun parseMove(input: String): String {
    require(input.length <= 7) { "move too long" }
    require(Regex("[a-hKQRBNxO0-9=+#-]+").matches(input)) { "unexpected characters" }
    return input
}
~~~

### More rules
- **Secrets** (API keys, database passwords) never go in source code or in the app. An Android APK can be decompiled, and R8 obfuscation does not hide strings. Keep secrets on a server and in CI secret stores.
- **Passwords**: never store them; store a slow hash made by a well-known library (bcrypt, scrypt or Argon2). Do not invent your own crypto.
- **Dependencies**: keep them updated (Dependabot or Renovate), and consider Gradle **dependency verification** («./gradlew --write-verification-metadata sha256 help») so tampered downloads fail the build.
- Use **HTTPS** everywhere, and on servers (Ktor, Spring) add authentication, rate limits and sensible error messages that do not leak stack traces.
- Untrusted JSON: decode into specific data classes with kotlinx.serialization, and validate values after decoding.`,
        m: ['Building SQL or shell commands with string templates from user input.', 'Using kotlin.random.Random or a timestamp for security tokens.', 'Hiding API keys in BuildConfig or resources and believing they are secret.'],
        s: 'Use parameterised queries, validate input at the edges, use SecureRandom for tokens, keep secrets out of code and apps, hash passwords with bcrypt, scrypt or Argon2, keep dependencies updated and verified, and use HTTPS with proper authentication.',
        q: [
          { k: 'mc', q: 'How do you prevent SQL injection?', o: ['Use parameterised queries (placeholders like ?)', 'Put the input in a string template', 'Convert the input to uppercase', 'Use a longer table name'], a: 0, e: 'Parameters are always treated as data, never as SQL code.' },
          { k: 'mc', q: 'Which should generate a password-reset token?', o: ['java.security.SecureRandom', 'kotlin.random.Random', 'System.currentTimeMillis()', 'The user\'s name reversed'], a: 0, e: 'SecureRandom is designed to be unpredictable.' },
          { k: 'mc', q: 'Is an API key safe if it is compiled into an Android app?', o: ['No, apps can be decompiled and strings extracted', 'Yes, R8 encrypts it', 'Yes, if the variable is private', 'Only on Android 14 and later'], a: 0, e: 'Keep secrets on a server you control.' },
          { k: 'fill', q: 'Use a placeholder so the name is sent as data.', code: 'connection.prepareStatement("SELECT * FROM players WHERE name = ___")', a: ['?'], e: 'Each ? is filled later with setString, setInt and so on.' },
          {
            k: 'bug',
            code: R`import kotlin.random.Random

fun newResetToken(): String {
    val bytes = Random.nextBytes(32)
    return bytes.joinToString("") { "%02x".format(it) }
}`,
            a: 4,
            e: 'kotlin.random.Random is not cryptographically secure, so attackers may predict tokens. Use SecureRandom.',
            fix: '    val bytes = ByteArray(32).also { java.security.SecureRandom().nextBytes(it) }'
          }
        ],
        p: { task: 'Review a small Ktor or JDBC program for security: find any query built with string templates, any hard-coded secret and any use of Random for tokens, and fix each one.' }
      },
      {
        t: 'The Kotlin ecosystem and community',
        b: R`
### Where Kotlin is used, honestly
- **Android** is the biggest market: most professional Android jobs expect Kotlin, Jetpack Compose and coroutines.
- **Back-end** use is solid and growing, mostly with **Spring Boot** (which supports Kotlin officially) and **Ktor**. Many Java shops add Kotlin gradually.
- **Kotlin Multiplatform (KMP)** has been stable since late 2023. Teams share business logic between Android and iOS; **Compose Multiplatform** shares UI too.
- Smaller niches: desktop apps, **Kotlin/Wasm** for the browser, data notebooks (**Kotlin Notebook** in IntelliJ), and Gradle build scripts.

### Sharing code with expect and actual
In KMP, common code declares what it needs with «expect», and each platform supplies an «actual» implementation:

~~~kotlin
// commonMain
expect fun platformName(): String

fun greeting() = "Hello from ${"${"}platformName()}"

// androidMain
actual fun platformName() = "Android"

// iosMain
actual fun platformName() = "iOS"
~~~

### A Ktor server in a few lines
~~~kotlin
import io.ktor.server.application.*
import io.ktor.server.engine.*
import io.ktor.server.netty.*
import io.ktor.server.response.*
import io.ktor.server.routing.*

fun main() {
    embeddedServer(Netty, port = 8080) {
        routing {
            get("/puzzle") {
                call.respondText("Mate in 2: Qh5+")
            }
        }
    }.start(wait = true)
}
~~~

### Libraries worth knowing
kotlinx.coroutines, kotlinx.serialization, kotlinx-datetime, Ktor (server and client), Exposed (SQL), Koin and Hilt (dependency injection), Arrow (functional programming), Kotest and MockK (testing), Room and Retrofit (Android).

### How the language evolves
- Language releases arrive roughly every six months (2.x.0), with tooling releases in between (2.x.20).
- Big changes are discussed publicly in **KEEP** (Kotlin Evolution and Enhancement Process) and tracked in JetBrains' YouTrack.
- The **Kotlin Foundation** (JetBrains, Google and other members) protects the language and trademark.
- Community: the official Kotlin Slack, **KotlinConf**, local user groups, and the blog on kotlinlang.org.`,
        m: ['Assuming Kotlin is Android-only, or that KMP means writing everything twice.', 'Putting platform code in commonMain; platform APIs belong in actual implementations.', 'Learning from old Android tutorials (Java views, AsyncTask) instead of Compose and coroutines.'],
        s: 'Kotlin dominates modern Android, is well established on servers with Spring Boot and Ktor, and shares code across platforms with Kotlin Multiplatform (expect/actual) and Compose Multiplatform. Know the key kotlinx and community libraries, and follow the language through KEEP, the Kotlin Foundation, KotlinConf and the Kotlin Slack.',
        q: [
          { k: 'mc', q: 'In Kotlin Multiplatform, what does «expect fun platformName(): String» in common code mean?', o: ['Each platform must provide an actual implementation', 'The function is optional', 'It runs only on Android', 'It throws an exception'], a: 0, e: 'The compiler checks that every target has a matching actual declaration.' },
          { k: 'mc', q: 'What is KEEP?', o: ['The public process for proposing and discussing Kotlin language changes', 'A Kotlin web framework', 'A memory profiler', 'The Kotlin package manager'], a: 0, e: 'KEEP stands for Kotlin Evolution and Enhancement Process.' },
          { k: 'mc', q: 'Which framework, made by JetBrains, builds Kotlin servers with coroutines?', o: ['Ktor', 'Django', 'Express', 'Rails'], a: 0, e: 'Spring Boot is the other popular choice for Kotlin servers.' },
          { k: 'fill', q: 'Declare in common code a function each platform will implement.', code: '___ fun deviceModel(): String', a: ['expect'], e: 'expect declares; actual implements on each platform.' },
          {
            k: 'bug',
            code: R`// commonMain
expect fun platformName(): String

// iosMain
fun platformName() = "iOS"`,
            a: 5,
            e: 'The platform implementation must be marked actual to match the expect declaration.',
            fix: 'actual fun platformName() = "iOS"'
          }
        ],
        p: { task: 'Create a Kotlin Multiplatform project with the KMP wizard on kotlinlang.org, add an expect function that returns the platform name, and show it on Android and on desktop or iOS.' }
      },
      {
        t: 'Interview preparation',
        b: R`
Common Kotlin interview topics:
- Null safety: «?», «?.», «?:», «!!», smart casts.
- val vs var; data, sealed and object classes.
- Extension functions and scope functions.
- Coroutines: suspend, launch vs async, structured concurrency, dispatchers, Flow.
- Collections: read-only vs mutable; sequences.
- Interoperability with Java («@JvmStatic», platform types).
- Android: lifecycle, ViewModel, Compose state.

~~~kotlin
// Two Sum in O(n)
fun twoSum(nums: IntArray, target: Int): Pair<Int, Int>? {
    val seen = HashMap<Int, Int>()
    for ((i, n) in nums.withIndex()) {
        seen[target - n]?.let { return it to i }
        seen[n] = i
    }
    return null
}
~~~
A **smart cast** happens when the compiler knows a type after a check: after «if (x is String)», you can call «x.length» directly.

### Explain while you code
Interviewers care about your reasoning. Say what each branch handles, as in this classic «when» over «Any?»:

~~~kotlin
fun describe(x: Any?): String = when (x) {
    null -> "nothing"
    is String -> "text of ${"${"}x.length}"           // smart cast to String
    is Int -> if (x > 0) "positive" else "not positive"
    else -> "other"
}

fun main() {
    println(describe(null))      // nothing
    println(describe("e4"))      // text of 2
    println(describe(-3))        // not positive
}
~~~

### Capstone
Bring the whole course together: a Ktor server that stores games with Exposed, serves puzzles as JSON with kotlinx.serialization, is tested with kotlin.test and MockK, checked by ktlint and detekt in GitHub Actions, and documented with Dokka. Add a Compose client (Android or Compose Multiplatform) when the server is done. It makes a strong portfolio piece to talk through in interviews.`,
        m: ['Mixing up launch and async.', 'Not knowing what a smart cast is.', 'Ignoring Java interop questions.'],
        s: 'Know null safety, class kinds, extensions, coroutines, collections, Java interop and smart casts; practise O(n) map-based solutions.',
        q: [
          { k: 'mc', q: 'What is a smart cast?', o: ['The compiler automatically treats a value as a type after a check like «is»', 'A manual cast with as', 'A cast that never fails', 'A Java feature only'], a: 0, e: 'if (x is String) x.length.' },
          { k: 'mc', q: 'Can Kotlin call Java libraries directly?', o: ['Yes — it is fully interoperable', 'No', 'Only on Android', 'Only via JSON'], a: 0, e: 'Both run on the JVM.' },
          { k: 'mc', q: 'launch vs async:', o: ['launch returns a Job; async returns a Deferred result', 'They are identical', 'async blocks the thread', 'launch returns a value'], a: 0, e: 'Use async when you need a result.' },
          {
            k: 'out',
            code: R`fun main() {
    val a = listOf(1, 2, 3)
    val b = a.toMutableList()
    b.add(4)
    println("${"${"}a.size} ${"${"}b.size}")
}`,
            o: ['3 4', '4 4', '3 3', 'Error: listOf is read-only'],
            a: 0,
            e: 'toMutableList makes a new copy; adding to b does not change a.'
          },
          { k: 'fill', q: 'Check the type so that x is smart-cast.', code: 'if (x ___ String) println(x.length)', a: ['is'], e: 'After an is check, the compiler treats x as a String in that branch.' },
          {
            k: 'bug',
            code: R`import kotlinx.coroutines.*

fun main() = runBlocking {
    val r = launch { 6 * 7 }
    println(r.await())
}`,
            a: 4,
            e: 'launch returns a Job with no result and no await. Use async to get a Deferred value.',
            fix: '    val r = async { 6 * 7 }'
          }
        ],
        p: { task: 'Explain val vs var and nullable types out loud using a chess player example.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which naming style is used for Kotlin classes?', o: ['PascalCase', 'snake_case', 'camelCase', 'kebab-case'], a: 0, e: 'class RatingCalculator.' },
      { k: 'mc', q: 'Which scope function is typical for doing something with a non-null value?', o: ['?.let { }', 'apply', 'with', 'repeat'], a: 0, e: 'x?.let { use(it) }.' },
      { k: 'out', code: R`fun main() {
    val s = StringBuilder().apply {
        append("Check")
        append("mate")
    }.toString()
    println(s)
}`, o: ['Checkmate', 'Check', 'mate', 'kotlin.Unit'], a: 0, e: 'apply returns the StringBuilder after both appends.' },
      { k: 'out', code: R`fun main() {
    val x: Any = "rook"
    if (x is String && x.length > 3) println(x.uppercase()) else println("short")
}`, o: ['ROOK', 'short', 'rook', 'Error: Any has no length'], a: 0, e: 'After x is String, the right side of && sees x as a String (smart cast). "rook" has length 4.' },
      { k: 'out', code: 'println(listOf(3, 1, 2).also { println(it.size) }.sorted())', o: ['3\n[1, 2, 3]', '[1, 2, 3]\n3', '[1, 2, 3]', '3\n[3, 1, 2]'], a: 0, e: 'also prints the size first and passes the list on unchanged, then sorted returns a sorted copy.' },
      { k: 'fill', q: 'Make Gradle require explicit visibility on public declarations.', code: R`kotlin {
    ___()
}`, a: ['explicitApi'], e: 'explicitApi() turns on explicit API mode for library authors.' },
      { k: 'fill', q: 'The Gradle task that runs tests and linters in CI.', code: './gradlew ___', a: ['check', 'build'], e: 'check runs verification tasks; build includes check.' },
      {
        k: 'bug',
        code: R`fun twoSum(nums: IntArray, target: Int): Pair<Int, Int>? {
    val seen = HashMap<Int, Int>()
    for ((i, n) in nums.withIndex()) {
        seen[n - target]?.let { return it to i }
        seen[n] = i
    }
    return null
}`,
        a: 4,
        e: 'The partner of n is target - n, not n - target, so most pairs are never found.',
        fix: '        seen[target - n]?.let { return it to i }'
      },
      {
        k: 'bug',
        code: R`data class Player(val name: String, var rating: Int = 0)

fun main() {
    val p = Player("Ada").let { it.rating = 2810 }
    println(p.name)
}`,
        a: 4,
        e: 'let returns the lambda\'s result (Unit here), so p is not a Player. apply returns the object.',
        fix: '    val p = Player("Ada").apply { rating = 2810 }'
      },
      { k: 'mc', q: 'A pull request turns red in CI. What should happen?', o: ['Fix the failure before merging', 'Merge it and fix later', 'Disable the failing test permanently', 'Delete the CI workflow'], a: 0, e: 'A trusted green main branch is the point of CI.' },
      { k: 'mc', q: 'Which code is vulnerable to SQL injection?', o: ['"SELECT * FROM players WHERE name = \'$name\'"', 'prepareStatement("... WHERE name = ?") with setString', 'A Room @Query with :name parameters', 'An Exposed query using eq(name)'], a: 0, e: 'A string template puts user input directly into the SQL text.' },
      { k: 'mc', q: 'What does Compose Multiplatform add on top of Kotlin Multiplatform?', o: ['Shared UI code across platforms', 'A new compiler', 'A database', 'Automatic iOS App Store uploads'], a: 0, e: 'KMP shares logic; Compose Multiplatform also shares the user interface.' },
      { k: 'mc', q: 'Which tool turns KDoc comments into a documentation website?', o: ['Dokka', 'detekt', 'R8', 'LeakCanary'], a: 0, e: 'Dokka is the official Kotlin documentation engine.' },
      { k: 'mc', q: 'In code review you see «GlobalScope.launch { save(game) }». What is the usual advice?', o: ['Launch in a structured scope (such as viewModelScope) so the work is cancelled with its owner', 'Replace it with Thread.sleep', 'It is always the best choice', 'Wrap it in !!'], a: 0, e: 'GlobalScope work is not tied to any lifecycle and can leak.' }
    ]
  });
})();
