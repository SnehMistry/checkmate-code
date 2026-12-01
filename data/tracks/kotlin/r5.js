/* Kotlin — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('kotlin', 5, {
    title: 'Rule the board',
    lessons: [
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
~~~`,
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
          }
        ],
        p: { task: 'Add ktlint to a Gradle project and fix every formatting issue it reports.' }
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

### Project idea
Build a "Puzzle of the Day" Android app in Jetpack Compose: a ViewModel with StateFlow, puzzles loaded with Ktor, cached in Room, unit tests with kotlin.test and MockK — or a Ktor server that serves puzzles as JSON.`,
        m: ['Shipping without R8/minification.', 'No CI.', 'Hard-coded API keys in the app.'],
        s: 'Review nulls, coroutines and state; ship signed App Bundles to Google Play or JARs/containers for servers; automate with CI.',
        q: [
          { k: 'mc', q: 'Which format does Google Play expect for new apps?', o: ['Android App Bundle (.aab)', '.exe', '.dmg', '.zip of sources'], a: 0, e: 'bundleRelease produces it.' },
          { k: 'mc', q: 'R8 is used to…', o: ['Shrink and optimise Android code', 'Format code', 'Run tests', 'Design UIs'], a: 0, e: 'It replaced ProGuard.' },
          { k: 'mc', q: 'Where should secrets like API keys NOT go?', o: ['Hard-coded in source code', 'A secure secrets manager', 'CI secrets', 'Environment variables on the server'], a: 0, e: 'Apps can be decompiled.' }
        ],
        p: { task: 'Write a GitHub Actions workflow outline that runs ./gradlew test on every push.' }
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
A **smart cast** happens when the compiler knows a type after a check: after «if (x is String)», you can call «x.length» directly.`,
        m: ['Mixing up launch and async.', 'Not knowing what a smart cast is.', 'Ignoring Java interop questions.'],
        s: 'Know null safety, class kinds, extensions, coroutines, collections, Java interop and smart casts; practise O(n) map-based solutions.',
        q: [
          { k: 'mc', q: 'What is a smart cast?', o: ['The compiler automatically treats a value as a type after a check like «is»', 'A manual cast with as', 'A cast that never fails', 'A Java feature only'], a: 0, e: 'if (x is String) x.length.' },
          { k: 'mc', q: 'Can Kotlin call Java libraries directly?', o: ['Yes — it is fully interoperable', 'No', 'Only on Android', 'Only via JSON'], a: 0, e: 'Both run on the JVM.' },
          { k: 'mc', q: 'launch vs async:', o: ['launch returns a Job; async returns a Deferred result', 'They are identical', 'async blocks the thread', 'launch returns a value'], a: 0, e: 'Use async when you need a result.' }
        ],
        p: { task: 'Explain val vs var and nullable types out loud using a chess player example.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which naming style is used for Kotlin classes?', o: ['PascalCase', 'snake_case', 'camelCase', 'kebab-case'], a: 0, e: 'class RatingCalculator.' },
      { k: 'mc', q: 'Which scope function is typical for doing something with a non-null value?', o: ['?.let { }', 'apply', 'with', 'repeat'], a: 0, e: 'x?.let { use(it) }.' }
    ]
  });
})();
