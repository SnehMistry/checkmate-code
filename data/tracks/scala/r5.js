/* Scala — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('scala', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Build tools: sbt, Scala CLI and Mill',
        b: R`
Professional Scala projects use one of three build tools. Each is fine; teams pick one per project.

### sbt
The long-standing standard, used by most open-source Scala libraries and many companies. Huge plugin ecosystem («sbt-assembly», «sbt-native-packager», «sbt-scalafmt», «sbt-jmh», ...).

~~~scala
// build.sbt: a project with two modules
ThisBuild / scalaVersion := "3.3.4"

lazy val core = project
  .settings(name := "chess-core")

lazy val cli = project
  .dependsOn(core)
  .settings(name := "chess-cli")
~~~

~~~bash
sbt core/test cli/run
~~~

### Scala CLI
Since Scala 3.5 it is the official «scala» command. Ideal for scripts, small tools, teaching and prototypes. Configuration lives in «//> using» directives in the source:

~~~scala
//> using scala 3.3
//> using options -Wunused:all
//> using test.dep org.scalameta::munit::<version>

@main def hello(): Unit = println("built with Scala CLI")
~~~

~~~bash
scala run .            # compile and run
scala test .           # run tests
scala fmt .            # format with scalafmt
scala-cli --power package . -o chess-tool --assembly   # one runnable JAR
~~~

Scala CLI can also export a project to sbt or Mill when it grows («scala-cli --power export --sbt»).

### Mill
A newer build tool whose build files are plain Scala objects. It is known for fast, cached incremental builds and a simple mental model (tasks are methods). Recent Mill versions use a «build.mill» file; older ones use «build.sc».

~~~scala
// build.mill (sketch)
package build
import mill.*, scalalib.*

object core extends ScalaModule:
  def scalaVersion = "3.3.4"
~~~

~~~bash
mill core.compile
mill core.test
~~~

### Choosing
- A script or a small single-module tool: **Scala CLI**.
- A library for the wider ecosystem, or a big existing codebase: **sbt**.
- A multi-module project where build speed and simplicity matter, and the team likes it: **Mill**.

Whatever you choose, pin the Scala version, commit the build files, and make the build reproducible in CI.`,
        m: ['Mixing build tools in one project; pick one and remove the others\' files.', 'Leaving dependency versions unpinned or floating, which makes builds non-reproducible.', 'Restarting sbt for every command instead of keeping the shell open (or using the sbt client) for fast feedback.'],
        s: 'sbt is the established build tool with the largest plugin ecosystem; Scala CLI (the scala command since 3.5) suits scripts and small tools with //> using directives and can package and export; Mill offers fast cached builds defined as Scala objects. Pick one per project and pin versions.',
        q: [
          { k: 'mc', q: 'Where does Scala CLI keep a file\'s configuration?', o: ['In //> using directives at the top of the source file', 'In build.sbt', 'In pom.xml', 'In environment variables only'], a: 0, e: 'Directives configure the Scala version, options and dependencies.' },
          { k: 'mc', q: 'What is a defining feature of Mill?', o: ['Build definitions are Scala objects whose tasks are cached methods', 'It only works with Java', 'It has no support for tests', 'It replaces the JVM'], a: 0, e: 'Mill models builds as cached tasks on Scala objects.' },
          { k: 'mc', q: 'Which tool is the established choice for publishing libraries to the wider ecosystem?', o: ['sbt', 'scalafmt', 'Scastie', 'JMH'], a: 0, e: 'Most published Scala libraries build with sbt.' },
          { k: 'fill', q: 'In build.sbt, make the cli module use code from core.', code: 'lazy val cli = project.___(core)', a: ['dependsOn'], e: 'dependsOn adds an inter-project dependency.' },
          {
            k: 'bug',
            code: R`// build.sbt
ThisBuild / scalaVersion = "3.3.4"

lazy val root = project.settings(name := "engine")`,
            a: 2,
            e: 'sbt settings are assigned with :=, not =.',
            fix: 'ThisBuild / scalaVersion := "3.3.4"'
          },
          {
            k: 'out',
            code: R`case class Module(name: String, deps: List[String])

@main def run(): Unit =
  val ms = List(Module("cli", List("core")), Module("core", Nil), Module("web", List("core", "cli")))
  println(ms.sortBy(_.deps.size).map(_.name).mkString(" -> "))`,
            o: ['core -> cli -> web', 'cli -> core -> web', 'web -> cli -> core', 'core -> web -> cli'],
            a: 0,
            e: 'Sorting by number of dependencies gives core (0), cli (1), web (2): a sensible build order here.'
          }
        ],
        p: { task: 'Take a single-file Scala CLI tool, add //> using directives for the Scala version and compiler options, package it as an assembly JAR, then export it to an sbt project and run sbt test.', code: R`//> using scala 3.3

@main def tool(args: String*): Unit =
  println(s"got ${"${"}args.size} arguments")` }
      },
      {
        t: 'Formatting with scalafmt',
        b: R`
**scalafmt** is the standard Scala code formatter. Teams use it so that nobody argues about spaces and line breaks in code review.

### Configuration
A «.scalafmt.conf» file at the project root. The «version» line is required, so everyone uses the same formatter:

~~~text
version = "<the scalafmt version your team pins>"
runner.dialect = scala3
maxColumn = 100
align.preset = more
rewrite.scala3.convertToNewSyntax = true
rewrite.scala3.removeOptionalBraces = true
~~~

- «runner.dialect = scala3» tells scalafmt to parse Scala 3 syntax.
- The «rewrite.scala3» options can migrate old syntax to the Scala 3 style: «if (x)» becomes «if x then», and optional braces become indentation.

### Running it
~~~bash
sbt scalafmtAll         # format main and test sources (sbt-scalafmt plugin)
sbt scalafmtCheckAll    # fail if anything is not formatted (for CI)
scala fmt .             # Scala CLI
~~~

Editors (IntelliJ IDEA, VS Code with Metals) can format on save using the same config.

### Before and after
~~~scala
// before
def score(w:Int,d:Int)={if(w>d) w*2 else d}
~~~

~~~scala
// after (Scala 3 dialect with new-syntax rewrites)
def score(w: Int, d: Int) =
  if w > d then w * 2 else d
~~~

### Style beyond formatting
A formatter fixes layout, not naming or design. Common Scala conventions:
- «UpperCamelCase» for types and objects, «lowerCamelCase» for values and methods; constants in objects often use «UpperCamelCase» too.
- Public methods get explicit return types.
- Prefer immutable data, small functions and descriptive names over clever one-liners.`,
        m: ['Leaving out «version» in «.scalafmt.conf»; scalafmt refuses to run without it.', 'Using the default dialect on Scala 3 code, which can fail to parse new syntax. Set «runner.dialect = scala3».', 'Reformatting the whole codebase inside a feature pull request. Do it in a separate commit so reviews stay readable.'],
        s: 'scalafmt formats Scala code from a .scalafmt.conf that pins its version and dialect (scala3). Run scalafmtAll locally and scalafmtCheckAll in CI, or scala fmt with Scala CLI. rewrite.scala3 options can migrate to Scala 3 syntax. Formatting does not replace good naming and design.',
        q: [
          { k: 'mc', q: 'Which setting must every .scalafmt.conf contain?', o: ['version', 'maxColumn', 'align.preset', 'rewrite.rules'], a: 0, e: 'Pinning the version keeps formatting identical on every machine.' },
          { k: 'mc', q: 'Which sbt command fails the build if code is not formatted?', o: ['scalafmtCheckAll', 'scalafmtAll', 'compile', 'scalafixAll'], a: 0, e: 'The Check variant only verifies; it is meant for CI.' },
          { k: 'fill', q: 'Tell scalafmt to parse Scala 3 syntax.', code: 'runner.dialect = ___', a: ['scala3'], e: 'The scala3 dialect understands indentation syntax, enums and givens.' },
          {
            k: 'bug',
            code: R`# CI job steps
steps:
  - uses: actions/checkout@v4
  - run: sbt scalafmtAll test`,
            a: 4,
            e: 'scalafmtAll silently reformats the files on the CI machine, so unformatted code still passes. CI must use the check task, which fails instead.',
            fix: '  - run: sbt scalafmtCheckAll test'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val lines = List("def f(x:Int)=x", "val longName = 1")
  val tooLong = lines.filter(_.length > 15)
  println(tooLong.size)`,
            o: ['1', '0', '2', '15'],
            a: 0,
            e: '"def f(x:Int)=x" has 14 characters; "val longName = 1" has 16, so only one exceeds 15.'
          },
          { k: 'mc', q: 'Why reformat a codebase in its own commit?', o: ['So feature reviews are not buried in formatting changes', 'Because scalafmt cannot run with other changes', 'To make the build faster', 'Git requires it'], a: 0, e: 'Separating mechanical changes keeps diffs reviewable.' }
        ],
        p: { task: 'Add a .scalafmt.conf to a project with the scala3 dialect and the rewrite.scala3 options, run the formatter, and look at how old-style if (...) and braces were rewritten.', code: R`object Old {
  def sign(n: Int): String = {
    if (n > 0) "plus" else if (n < 0) "minus" else "zero"
  }
}` }
      },
      {
        t: 'Linting: scalafix and compiler warnings',
        b: R`
### The compiler is your first linter
Scala 3 can warn about many problems. Turn the useful warnings on, then make them errors in CI:

~~~scala
// build.sbt
scalacOptions ++= Seq(
  "-deprecation",     // explain uses of deprecated APIs
  "-feature",         // warn about features that need an explicit import
  "-Wunused:all",     // unused imports, locals, privates, parameters...
  "-Wvalue-discard",  // a non-Unit value silently thrown away
  "-Werror"           // treat every warning as an error
)
~~~

With Scala CLI: «//> using options -deprecation -Wunused:all -Werror».

Example of what «-Wunused:all» catches:

~~~scala
import scala.collection.mutable   // warning: unused import

def area(w: Int, h: Int): Int =
  val unused = w + h               // warning: unused local definition
  w * h
~~~

«-explain» makes error messages longer and more educational, useful while learning.

### scalafix
**scalafix** is a refactoring and linting tool. Rules can **check** code or **rewrite** it:

~~~text
# .scalafix.conf
rules = [
  OrganizeImports,
  RemoveUnused,
  DisableSyntax
]
DisableSyntax.noVars = true
DisableSyntax.noNulls = true
~~~

- **OrganizeImports** sorts and groups imports.
- **RemoveUnused** deletes the unused imports and code that the compiler reported (it needs the matching «-Wunused» warnings).
- **DisableSyntax** bans constructs your team has agreed to avoid, such as «var», «null» or «return».

Semantic rules need **SemanticDB** information from the compiler: in sbt set «semanticdbEnabled := true».

~~~bash
sbt scalafixAll           # apply rules
sbt "scalafixAll --check" # only check, for CI
~~~

### Other tools
**WartRemover** is another linter with configurable "warts" to forbid. Whatever you use, start with a small set of rules everybody agrees on, and keep CI strict.`,
        m: ['Turning on «-Werror» in an old codebase all at once; fix warnings first, or enable it module by module.', 'Running scalafix semantic rules without SemanticDB enabled, which makes them fail.', 'Silencing warnings with «@nowarn» everywhere instead of fixing the cause.'],
        s: 'Enable compiler warnings such as -deprecation, -feature, -Wunused:all and -Wvalue-discard, and use -Werror to fail on them in CI. scalafix applies and checks rules like OrganizeImports, RemoveUnused and DisableSyntax, using SemanticDB for semantic rules. WartRemover is an alternative linter. Agree on rules and keep CI strict.',
        q: [
          { k: 'mc', q: 'What does «-Werror» do?', o: ['Turns every warning into a compilation error', 'Hides all warnings', 'Prints warnings in red', 'Writes errors to a file'], a: 0, e: '-Werror makes warnings fatal, keeping the codebase clean.' },
          { k: 'mc', q: 'What do scalafix semantic rules need from the compiler?', o: ['SemanticDB output (semanticdbEnabled := true)', 'A running database', 'The -Xprint flag', 'Nothing at all'], a: 0, e: 'Semantic rules read symbol information from SemanticDB.' },
          { k: 'fill', q: 'Enable warnings for unused imports, locals and parameters in Scala 3.', code: 'scalacOptions += "-Wunused:___"', a: ['all'], e: '-Wunused:all enables all unused-code warnings.' },
          {
            k: 'bug',
            code: R`// build.sbt
scalacOptions ++= Seq("-Wunused:all", "-Werror")
ThisBuild / semanticdbEnabled := false
// .scalafix.conf has: rules = [RemoveUnused]`,
            a: 3,
            e: 'RemoveUnused is a semantic rule, so SemanticDB must be enabled.',
            fix: 'ThisBuild / semanticdbEnabled := true'
          },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  val warnings = List("unused import", "deprecated", "unused local", "value discard")
  val unused = warnings.count(_.startsWith("unused"))
  println(s"$unused of ${"${"}warnings.size}")`,
            o: ['2 of 4', '1 of 4', '3 of 4', '2 of 3'],
            a: 0,
            e: 'Two entries start with "unused", out of four.'
          },
          { k: 'mc', q: 'Which scalafix rule can ban «var» and «null»?', o: ['DisableSyntax', 'OrganizeImports', 'RemoveUnused', 'ExplicitResultTypes'], a: 0, e: 'DisableSyntax has options such as noVars and noNulls.' }
        ],
        p: { task: 'Add -deprecation, -feature, -Wunused:all and -Werror to a project, fix every warning that appears, then add scalafix with OrganizeImports and RemoveUnused and run it in check mode.', code: R`import scala.collection.mutable
import scala.util.Try

def parse(s: String): Option[Int] =
  val trimmed = s.trim
  s.toIntOption` }
      },
      {
        t: 'CI, packaging, security and shipping',
        b: R`
### Continuous integration
Every push should compile, check formatting and linting, and run tests. A GitHub Actions workflow for an sbt project:

~~~text
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 21
          cache: sbt
      - uses: sbt/setup-sbt@v1
      - run: sbt scalafmtCheckAll "scalafixAll --check" test
~~~

### Packaging
- **sbt-assembly** builds one "fat" JAR with all dependencies: «sbt assembly», then «java -jar app.jar».
- **sbt-native-packager** builds zip files, Debian packages and Docker images («sbt Docker/publishLocal»).
- **Scala CLI** packages small tools: «scala-cli --power package . --assembly».
- **Scala Native** or **GraalVM native-image** produce native executables with fast start-up, handy for command-line tools.

Libraries are published to **Maven Central**, usually with the **sbt-ci-release** plugin from CI.

### Keeping dependencies up to date
**Scala Steward** is a bot that opens pull requests when your dependencies have new versions. Many Scala projects run it. Up-to-date dependencies are a security measure: the 2021 **Log4Shell** vulnerability in the Java logging library Log4j showed how a JVM dependency can expose every application that uses it.

### Security habits
- Validate input at the edges, and model valid data with types (opaque types, smart constructors returning Either).
- Use parameterised queries (for example doobie's «sql» interpolator, which turns «$x» into a bound parameter) instead of building SQL strings.
- Never log secrets; read them from the environment or a secret manager.
- Avoid Java serialization of untrusted data.

A smart constructor checks input once, at the edge, so the rest of the code can trust the type:

~~~scala
final case class Username private (value: String)

object Username:
  def from(raw: String): Either[String, Username] =
    val s = raw.trim
    if s.nonEmpty && s.length <= 20 && s.forall(_.isLetterOrDigit) then Right(Username(s))
    else Left("usernames are 1 to 20 letters or digits")

println(Username.from("Ada99").map(_.value))   // Right(Ada99)
println(Username.from("x'; DROP TABLE"))       // Left(usernames are 1 to 20 letters or digits)
~~~

~~~scala
// doobie: $name becomes a bound parameter, not string concatenation
def byName(name: String) =
  sql"SELECT id, rating FROM players WHERE name = $name".query[(Int, Int)]
~~~

### Code review
Good Scala reviews look for: correct types (no needless «Any»), exhaustive matches, no blocking inside Futures or effects, immutable data by default, clear error types, tests for edge cases, and readable names over clever tricks.`,
        m: ['Building SQL with string interpolation like «s"... WHERE name = \'$name\'"», which allows SQL injection. Use parameterised queries.', 'Shipping a fat JAR with conflicting duplicate files and ignoring the assembly merge errors; configure a merge strategy.', 'Ignoring dependency update PRs for months, then facing a huge risky upgrade.'],
        s: 'CI runs formatting, linting and tests on every push (GitHub Actions with setup-java and setup-sbt). Package with sbt-assembly, sbt-native-packager, Scala CLI, Scala Native or GraalVM; publish libraries with sbt-ci-release. Scala Steward keeps dependencies current. Validate input with types, use parameterised SQL, protect secrets, and review for exhaustiveness, blocking and immutability.',
        q: [
          { k: 'mc', q: 'What does sbt-assembly produce?', o: ['A single JAR containing the app and all its dependencies', 'A Docker image only', 'A native executable', 'A formatted source tree'], a: 0, e: 'A fat JAR runs with java -jar.' },
          { k: 'mc', q: 'What does Scala Steward do?', o: ['Opens pull requests to update dependencies', 'Formats code', 'Runs benchmarks', 'Hosts Scala documentation'], a: 0, e: 'It automates dependency updates.' },
          { k: 'mc', q: 'Why is «s"SELECT * FROM players WHERE name = \'$name\'"» dangerous?', o: ['User input becomes part of the SQL text, allowing SQL injection', 'The s interpolator is slow', 'It does not compile', 'SELECT * is not valid SQL'], a: 0, e: 'Use bound parameters instead of string building.' },
          { k: 'fill', q: 'Build a fat JAR with the sbt-assembly plugin.', code: 'sbt ___', a: ['assembly'], e: 'The assembly task builds the fat JAR.' },
          {
            k: 'bug',
            code: R`def findPlayer(name: String) =
  val clean = name.trim
  s"SELECT * FROM players WHERE name = '$clean'"`,
            a: 3,
            e: 'Building SQL text from input allows SQL injection even after trimming. Use a parameterised query.',
            fix: '  sql"SELECT * FROM players WHERE name = $clean"   // doobie bound parameter'
          },
          {
            k: 'out',
            code: R`def validName(s: String): Either[String, String] =
  if s.nonEmpty && s.forall(_.isLetter) then Right(s) else Left("invalid")

@main def run(): Unit =
  println(List("Ada", "x' OR 1=1", "").map(validName))`,
            o: ['List(Right(Ada), Left(invalid), Left(invalid))', 'List(Right(Ada), Right(x\' OR 1=1), Left(invalid))', 'List(Ada, invalid, invalid)', 'List(Right(Ada), Left(invalid), Right())'],
            a: 0,
            e: 'Only "Ada" is non-empty and all letters; the injection attempt and the empty string are rejected.'
          }
        ],
        p: { task: 'Write a GitHub Actions workflow for your project that checks formatting, runs scalafix in check mode and runs the tests. Then add sbt-assembly and build a runnable JAR.', code: R`// project/plugins.sbt
// addSbtPlugin(... sbt-assembly ...)
// addSbtPlugin(... sbt-scalafmt ...)` }
      },
      {
        t: 'Spark and data engineering',
        b: R`
**Apache Spark** is the best-known Scala project: a distributed engine for processing huge data sets across many machines. Spark is written in Scala, and its Scala API is first-class (Python, Java, R and SQL APIs exist too).

### Scala versions
Spark is built for **Scala 2.13** (and 2.12 in older releases), so Spark jobs are usually written in Scala 2.13. Scala 3 code can use the 2.13 artifacts, but some features, such as automatic encoders for case classes, need extra libraries. Check the compatibility before choosing Scala 3 for a Spark project.

### A first job
~~~scala
import org.apache.spark.sql.SparkSession
import org.apache.spark.sql.functions.*

object OpeningStats {
  def main(args: Array[String]): Unit = {
    val spark = SparkSession.builder()
      .appName("opening-stats")
      .master("local[*]")          // run locally on all cores
      .getOrCreate()

    val games = spark.read
      .option("header", "true")
      .csv("games.csv")

    games
      .groupBy("opening")
      .agg(count("*").as("games"))
      .orderBy(desc("games"))
      .show(5)

    spark.stop()
  }
}
~~~

(This uses Scala 2 style, which is what you will see in most Spark code.)

### Key ideas
- A **DataFrame** is a distributed table of rows with named columns. A **Dataset[T]** is the typed version, for example «Dataset[Game]» for a case class «Game».
- **Transformations** («select», «filter», «groupBy») are **lazy**: they build a plan.
- **Actions** («show», «count», «collect», «write») trigger the actual computation.
- Spark's optimiser (Catalyst) rewrites your plan, so the DataFrame API is often faster than hand-written RDD code.

### The same idea on local collections
The functional style you already know maps directly onto Spark:

~~~scala
case class Game(opening: String, result: String)

val games = List(Game("Sicilian", "1-0"), Game("French", "0-1"), Game("Sicilian", "1/2"))
val counts = games.groupBy(_.opening).view.mapValues(_.size).toList.sortBy(p => -p._2)
println(counts.head)   // (Sicilian,2)
~~~

### The wider data world
- **Apache Kafka** (event streaming) was originally written largely in Scala and Java.
- **Apache Flink** processes streams; its Scala API has been deprecated, so Scala teams usually call its Java API.
- **fs2**, **Akka Streams** / **Pekko Streams** and **ZIO Streams** handle streaming inside applications.
- Data engineering jobs ask for Spark, SQL, a cloud platform and solid Scala or Python.`,
        m: ['Calling «collect()» on a huge DataFrame, which pulls all the data onto one machine and can run out of memory.', 'Expecting a transformation to run immediately. Nothing happens until an action such as count, show or write.', 'Picking Scala 3 for a Spark project without checking library compatibility.'],
        s: 'Apache Spark, written in Scala, processes large data sets across a cluster. Spark targets Scala 2.13 (2.12 in older releases); Scala 3 can use it with extra work. DataFrames and typed Datasets use lazy transformations and run on actions, with the Catalyst optimiser planning the work. Kafka, Flink and streaming libraries complete the data-engineering picture.',
        q: [
          { k: 'mc', q: 'In Spark, when does a transformation like filter actually run?', o: ['When an action such as count, show or write is called', 'Immediately when it is called', 'Only when the program exits', 'Never; transformations are only for documentation'], a: 0, e: 'Transformations are lazy; actions trigger execution.' },
          { k: 'mc', q: 'Why is «collect()» on a very large DataFrame risky?', o: ['It brings all the data to the driver machine, which may run out of memory', 'It deletes the data', 'It is not a real Spark method', 'It only returns the first row'], a: 0, e: 'collect materialises everything in one JVM.' },
          { k: 'mc', q: 'Which Scala version is Spark primarily built for?', o: ['Scala 2.13 (2.12 in older releases)', 'Only Scala 3', 'Scala 2.10', 'Spark is not built with Scala'], a: 0, e: 'Spark publishes Scala 2 artifacts; Scala 3 can use the 2.13 ones with care.' },
          {
            k: 'out',
            code: R`case class Game(opening: String, moves: Int)

@main def run(): Unit =
  val gs = List(Game("French", 40), Game("Sicilian", 30), Game("French", 20))
  val french = gs.filter(_.opening == "French").map(_.moves)
  println(french.sum / french.size)`,
            o: ['30', '40', '60', '20'],
            a: 0,
            e: 'The French games have 40 and 20 moves: 60 / 2 = 30.'
          },
          { k: 'fill', q: 'Create or reuse the Spark session.', code: 'val spark = SparkSession.builder().appName("x").master("local[*]").___()', a: ['getOrCreate'], e: 'getOrCreate returns the existing session or builds a new one.' },
          {
            k: 'bug',
            code: R`case class Game(opening: String, result: String)

@main def run(): Unit =
  val gs = List(Game("French", "1-0"), Game("Sicilian", "0-1"))
  val whiteWins = gs.filter(_.result == "0-1").size
  println(whiteWins)`,
            a: 5,
            e: 'A white win is "1-0", not "0-1", so the count is wrong.',
            fix: '  val whiteWins = gs.filter(_.result == "1-0").size'
          }
        ],
        p: { task: 'Using plain Scala collections first, compute the win rate for White per opening from a list of Game records, sorted by rate. Then sketch the same thing with a Spark DataFrame using groupBy and agg.', code: R`case class Game(opening: String, result: String)

@main def run(): Unit =
  val games = List(Game("Sicilian", "1-0"), Game("Sicilian", "0-1"), Game("French", "1-0"))
  // win rate for White per opening` }
      },
      {
        t: 'Actors with Akka and Pekko',
        b: R`
The **actor model** is another way to handle concurrency. An **actor** is an object that:
- has private state that only it can touch,
- receives **messages** in a mailbox and processes them **one at a time**,
- can send messages to other actors and create new ones.

Because only the actor touches its state, there are no locks and no race conditions inside it.

### Akka and Apache Pekko
**Akka** made actors popular on the JVM and was for years a pillar of the Scala ecosystem (Akka HTTP, Akka Streams, Akka Cluster). In 2022 its owner changed Akka's licence to the Business Source License, which requires a paid licence for many commercial uses of newer versions. In response, the community forked the last Apache-licensed version as **Apache Pekko**, an Apache Software Foundation project. Pekko's APIs mirror Akka's with the package «org.apache.pekko» instead of «akka».

New open-source projects usually choose Pekko; companies with an Akka licence may stay on Akka.

### A typed actor (Pekko)
~~~scala
import org.apache.pekko.actor.typed.{ActorRef, ActorSystem, Behavior}
import org.apache.pekko.actor.typed.scaladsl.Behaviors

object Counter:
  sealed trait Command
  case object Increment extends Command
  final case class Get(replyTo: ActorRef[Int]) extends Command

  def apply(count: Int = 0): Behavior[Command] =
    Behaviors.receiveMessage {
      case Increment    => Counter(count + 1)
      case Get(replyTo) =>
        replyTo ! count
        Behaviors.same
    }
~~~

- Messages are a sealed trait of case classes and objects.
- «!» (tell) sends a message without waiting.
- Returning a new behaviour («Counter(count + 1)») is how the actor changes state, without any «var».

### The idea without a library
Processing messages one at a time is just a fold over the mailbox:

~~~scala
enum Msg:
  case Add(n: Int)
  case Reset

def step(state: Int, m: Msg): Int = m match
  case Msg.Add(n) => state + n
  case Msg.Reset  => 0

println(List(Msg.Add(3), Msg.Add(4), Msg.Reset, Msg.Add(5)).foldLeft(0)(step))   // 5
~~~

### When to use actors
Actors shine for long-lived stateful entities (game rooms, devices, user sessions), clustering across machines and event sourcing. For simple request/response services, Futures or an effect system are usually simpler.

### The wider ecosystem
Other widely used Scala libraries and frameworks include **Play Framework** (web), **http4s** (Typelevel HTTP), **Tapir** (describing HTTP endpoints as values), **Circe** (JSON), **doobie** and **Slick** (databases), and **Cats**.`,
        m: ['Sharing mutable objects inside messages; messages should be immutable.', 'Blocking inside an actor (for example with Await), which stalls its mailbox and wastes a thread.', 'Assuming Akka\'s licence is still Apache 2.0 for new versions. Check the licence, or use Apache Pekko.'],
        s: 'Actors own private state and process messages one at a time, avoiding locks. Akka popularised them on the JVM; after its 2022 move to the Business Source License, the community forked Apache Pekko, which keeps the same APIs under org.apache.pekko. Typed actors use sealed message traits and return new behaviours. Use actors for long-lived stateful entities.',
        q: [
          { k: 'mc', q: 'Why does an actor not need locks for its own state?', o: ['It processes one message at a time and nobody else touches its state', 'Its state is stored in a database', 'The JVM locks it automatically', 'Actors cannot have state'], a: 0, e: 'Sequential message handling gives exclusive access.' },
          { k: 'mc', q: 'What is Apache Pekko?', o: ['A community fork of Akka under the Apache License', 'A Scala formatter', 'A Spark plugin', 'A JSON library'], a: 0, e: 'Pekko continues the Apache-licensed Akka line.' },
          {
            k: 'out',
            code: R`enum Msg:
  case Add(n: Int)
  case Twice

def step(s: Int, m: Msg): Int = m match
  case Msg.Add(n) => s + n
  case Msg.Twice => s * 2

@main def run(): Unit =
  println(List(Msg.Add(2), Msg.Twice, Msg.Add(1), Msg.Twice).foldLeft(0)(step))`,
            o: ['10', '6', '12', '8'],
            a: 0,
            e: '0 + 2 = 2, doubled 4, plus 1 is 5, doubled 10.'
          },
          { k: 'fill', q: 'Send (tell) a message to an actor without waiting.', code: 'counter ___ Increment', a: ['!'], e: '! is the tell operator.' },
          {
            k: 'bug',
            code: R`// Pekko typed actor
def apply(count: Int = 0): Behavior[Command] =
  Behaviors.receiveMessage {
    case Increment => apply(count - 1)
    case Get(replyTo) =>
      replyTo ! count
      Behaviors.same
  }`,
            a: 4,
            e: 'Increment should add one, not subtract.',
            fix: '    case Increment => apply(count + 1)'
          },
          { k: 'mc', q: 'Which library is a Typelevel HTTP library?', o: ['http4s', 'Pekko', 'Slick', 'Spark'], a: 0, e: 'http4s is part of the Typelevel ecosystem, built on Cats Effect and fs2.' }
        ],
        p: { task: 'Model a chess game room as a pure step function over a sealed message type (Join, Move, Resign), folding a list of messages into the final state. Then, optionally, wrap it in a Pekko typed actor.', code: R`enum RoomMsg:
  case Join(player: String)
  case Move(san: String)
  case Resign(player: String)

case class Room(players: List[String], moves: List[String], over: Boolean)` }
      },
      {
        t: 'Scala interview questions',
        b: R`
Scala interviews mix language questions, functional programming ideas and practical coding. Here are favourites, with short answers.

### val, var, def and lazy val
- «val»: evaluated once, now; cannot be reassigned.
- «var»: can be reassigned.
- «def»: evaluated **every time** it is called.
- «lazy val»: evaluated once, on first use.

~~~scala
@main def run(): Unit =
  var n = 0
  def d: Int =
    n += 1
    n
  val v =
    n += 10
    n
  println(d + d + v)   // 33: v is 10, then d gives 11 and 12
~~~

### The "nothing" types
- «Unit»: the type of «()», "no useful value".
- «Null»: the type of «null» (avoid it).
- «Nothing»: the type with no values; «throw» has type Nothing, which is why it fits anywhere.
- «Nil»: the empty «List».
- «None»: the empty «Option».

~~~scala
def fail(msg: String): Nothing = throw new IllegalStateException(msg)
val x: Int = if true then 3 else fail("never")   // Nothing fits where Int is expected
~~~

### Classic questions
- **case class vs class?** Case classes are immutable data with structural equality, toString, copy and pattern matching.
- **trait vs abstract class?** A class can mix in many traits but extend one class; abstract classes are better for Java interop and constructor logic.
- **What does a for-comprehension become?** flatMap, map and withFilter calls.
- **What is variance?** How subtyping of A affects F[A]: +A, -A or invariant.
- **implicit vs given?** Scala 3 split implicit into given (provide) and using (require), plus extension methods and implicit conversions.
- **Future vs IO?** Future is eager and memoised; IO is a lazy description, run at the edge.
- **How to avoid stack overflows in recursion?** Tail recursion with an accumulator and @tailrec.
- **Why immutability?** Easier reasoning, safe sharing between threads, simpler tests.

### Coding questions
Expect list processing (fold, groupBy), recursion on lists and trees, Option/Either chaining, and sometimes a small type class. Talk through types first: "this takes a List[Int] and returns an Option[Int]".

~~~scala
def secondLargest(xs: List[Int]): Option[Int] =
  xs.distinct.sorted(Ordering[Int].reverse).drop(1).headOption

println(secondLargest(List(4, 9, 9, 2)))   // Some(4)
println(secondLargest(List(7)))            // None
~~~`,
        m: ['Saying «def» and «val» are the same. A def re-evaluates every call.', 'Mixing up «Nil», «None», «Null», «Nothing» and «Unit»; know each one\'s role.', 'Writing code before agreeing on the types. State input and output types first.'],
        s: 'Know val (once, now), var (reassignable), def (every call) and lazy val (once, on first use); Unit, Null, Nothing, Nil and None; case class vs class; trait vs abstract class; for-comprehension desugaring; variance; given/using vs implicit; Future vs IO; tail recursion; and why immutability matters. In coding rounds, state the types first.',
        q: [
          { k: 'mc', q: 'What is the type of «throw new Exception("x")»?', o: ['Nothing', 'Unit', 'Null', 'Exception'], a: 0, e: 'Nothing is a subtype of every type, so a throw fits anywhere.' },
          { k: 'mc', q: 'How does «def» differ from «val» for a value with no parameters?', o: ['def is re-evaluated on every access; val is evaluated once', 'def is evaluated once; val every time', 'They are identical', 'def cannot return values'], a: 0, e: 'A def is a method; each call runs its body.' },
          {
            k: 'out',
            code: R`@main def run(): Unit =
  var calls = 0
  def next: Int =
    calls += 1
    calls
  lazy val once =
    calls += 100
    calls
  println(next + once + once)`,
            o: ['203', '201', '3', '103'],
            a: 0,
            e: 'next makes calls 1 and returns 1. once runs once: calls becomes 101, and both uses give 101. 1 + 101 + 101 = 203.'
          },
          { k: 'fill', q: 'The empty List.', code: 'val empty: List[Int] = ___', a: ['Nil', 'List()', 'List.empty', 'List.empty[Int]'], e: 'Nil is the empty List.' },
          {
            k: 'bug',
            code: R`def secondLargest(xs: List[Int]): Option[Int] =
  xs.sorted.drop(1).headOption

@main def run(): Unit =
  println(secondLargest(List(1, 5, 9, 2)))`,
            a: 2,
            e: 'sorted is ascending, so this returns the second smallest: Some(2) instead of Some(5). Remove duplicates and sort descending.',
            fix: '  xs.distinct.sorted(Ordering[Int].reverse).drop(1).headOption'
          },
          { k: 'mc', q: 'Which statement about Future and IO is correct?', o: ['Future runs eagerly and caches its result; IO is a lazy description that can be rerun', 'IO runs eagerly; Future is lazy', 'Both are lazy', 'Neither can be composed with flatMap'], a: 0, e: 'This difference drives referential transparency.' }
        ],
        p: { task: 'Without looking, write short answers to: val vs lazy val vs def; Nil vs None vs Nothing; what for-comprehensions desugar to. Then implement a tail-recursive function that flattens a List[List[Int]] and explain its complexity.', code: R`import scala.annotation.tailrec

def flatten(xss: List[List[Int]]): List[Int] = ???` }
      },
      {
        t: 'Capstone: a chess move checker',
        b: R`
Bring everything together in one project: a command-line tool that reads moves and checks whether simple piece moves are legal on an empty board. It is small enough to finish, but touches every rank of this course.

### Suggested design
- **Types**: an «enum Piece» (King, Queen, Rook, Bishop, Knight); an opaque type or case class «Square» with a validating constructor returning «Either[String, Square]».
- **Logic**: pure functions such as «canMove(piece, from, to): Boolean». No printing inside the logic.
- **Errors**: parse input into «Either», collect problems with clear messages.
- **Edges**: a «@main» method that reads lines, calls the pure core and prints results.
- **Tests**: an MUnit suite for every piece, including edge squares.
- **Tooling**: scalafmt, «-Wunused:all -Werror», scalafix with OrganizeImports, and a CI workflow.
- **Stretch goals**: generate all legal knight moves with a for-comprehension; read moves from a file with «Using»; add a Pekko or Cats Effect front end; package with sbt-assembly or Scala CLI.

### Core sketch
~~~scala
enum Piece:
  case King, Queen, Rook, Bishop, Knight

final case class Square(file: Int, rank: Int)   // 0 to 7

object Square:
  def parse(s: String): Either[String, Square] =
    if s.length == 2 && s(0) >= 'a' && s(0) <= 'h' && s(1) >= '1' && s(1) <= '8'
    then Right(Square(s(0) - 'a', s(1) - '1'))
    else Left(s"bad square: $s")

def canMove(p: Piece, a: Square, b: Square): Boolean =
  val df = (a.file - b.file).abs
  val dr = (a.rank - b.rank).abs
  if df == 0 && dr == 0 then false
  else p match
    case Piece.King   => df <= 1 && dr <= 1
    case Piece.Rook   => df == 0 || dr == 0
    case Piece.Bishop => df == dr
    case Piece.Queen  => df == 0 || dr == 0 || df == dr
    case Piece.Knight => (df == 1 && dr == 2) || (df == 2 && dr == 1)
~~~

### Putting it together with Either
~~~scala
def check(p: Piece, from: String, to: String): Either[String, Boolean] =
  for
    a <- Square.parse(from)
    b <- Square.parse(to)
  yield canMove(p, a, b)

@main def run(): Unit =
  println(check(Piece.Knight, "g1", "f3"))   // Right(true)
  println(check(Piece.Bishop, "c1", "c4"))   // Right(false)
  println(check(Piece.Rook, "a1", "a9"))     // Left(bad square: a9)
~~~

### Generating moves
~~~scala
def knightTargets(s: Square): List[Square] =
  for
    (df, dr) <- List((1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1))
    f = s.file + df
    r = s.rank + dr
    if f >= 0 && f < 8 && r >= 0 && r < 8
  yield Square(f, r)

println(knightTargets(Square(0, 0)).size)   // 2: a knight in the corner has two moves
~~~

### What makes it professional
Small pure functions, types that make illegal states hard to build, exhaustive matches, tests, consistent formatting, strict warnings and CI. That is checkmate.`,
        m: ['Mixing printing into the move logic; keep the core pure so it is easy to test.', 'Using raw Strings for squares throughout; parse once into a validated type.', 'Leaving out edge-of-board tests, where most move-generation bugs hide.'],
        s: 'The capstone is a move checker built from an enum of pieces, a validated Square, pure canMove logic, Either-based parsing combined with a for-comprehension, an @main edge, MUnit tests and professional tooling (scalafmt, strict warnings, scalafix, CI). Stretch goals add move generation, files, effects or actors and packaging.',
        q: [
          { k: 'mc', q: 'Why keep canMove free of printing and input?', o: ['Pure functions are easy to test and reuse', 'Printing is not allowed in Scala', 'It makes the code compile faster', 'Because enums cannot print'], a: 0, e: 'Keep effects at the edges and logic in the pure core.' },
          { k: 'mc', q: 'Why does Square.parse return Either[String, Square]?', o: ['So invalid input gives a clear error instead of an exception or a bad Square', 'Because Square is a Java class', 'Because Either is faster than Option', 'To allow two squares at once'], a: 0, e: 'Either carries the reason for failure.' },
          {
            k: 'out',
            code: R`def bishopOk(f1: Int, r1: Int, f2: Int, r2: Int): Boolean =
  (f1 - f2).abs == (r1 - r2).abs && f1 != f2

@main def run(): Unit =
  println(List(bishopOk(2, 0, 5, 3), bishopOk(2, 0, 2, 3), bishopOk(0, 0, 7, 7)).count(identity))`,
            o: ['2', '3', '1', '0'],
            a: 0,
            e: 'c1 to f4 is diagonal (true), c1 to c4 is not (false), a1 to h8 is diagonal (true): two trues.'
          },
          { k: 'fill', q: 'Combine two Either parses so the first error stops the chain.', code: R`for
  a <- Square.parse(from)
  b <- Square.parse(to)
___ canMove(p, a, b)`, a: ['yield'], e: 'yield produces the final value inside Right.' },
          {
            k: 'bug',
            code: R`def kingOk(df: Int, dr: Int): Boolean =
  df <= 1 && dr <= 1

@main def run(): Unit =
  println(kingOk((4 - 4).abs, (0 - 0).abs))`,
            a: 2,
            e: 'With df = 0 and dr = 0 the king "moves" to its own square, which must be illegal.',
            fix: '  df <= 1 && dr <= 1 && (df + dr) > 0'
          },
          {
            k: 'out',
            code: R`def targets(f: Int, r: Int): Int =
  val ds = List((1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1))
  ds.count((df, dr) => f + df >= 0 && f + df < 8 && r + dr >= 0 && r + dr < 8)

@main def run(): Unit =
  println(s"${"${"}targets(0, 0)} ${"${"}targets(3, 3)}")`,
            o: ['2 8', '2 4', '8 8', '4 8'],
            a: 0,
            e: 'A knight in the corner (a1) has 2 moves; on d4 all 8 targets are on the board.'
          }
        ],
        p: { task: 'Build the move checker as a real project: sbt or Scala CLI, MUnit tests for every piece, scalafmt, -Wunused:all -Werror, and a CI workflow. Then add one stretch goal of your choice.', code: R`enum Piece:
  case King, Queen, Rook, Bishop, Knight

final case class Square(file: Int, rank: Int)

def canMove(p: Piece, a: Square, b: Square): Boolean = ???` }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which tool formats Scala source code?', o: ['scalafmt', 'scalafix', 'sbt-assembly', 'JMH'], a: 0, e: 'scalafmt formats; scalafix refactors and lints.' },
      { k: 'mc', q: 'What is the effect of adding «-Werror» to scalacOptions?', o: ['Compilation fails if there is any warning', 'Warnings are hidden', 'Only errors are printed in colour', 'The compiler runs faster'], a: 0, e: 'It turns warnings into errors.' },
      { k: 'mc', q: 'Why did Apache Pekko come into being?', o: ['Akka moved to the Business Source License, so the community forked the Apache-licensed code', 'Akka was rewritten in Java', 'Spark needed a new scheduler', 'Scala 3 removed actors from the standard library'], a: 0, e: 'Pekko keeps an Apache-licensed line of the Akka APIs.' },
      { k: 'mc', q: 'In Spark, which of these is an action?', o: ['count', 'filter', 'select', 'groupBy'], a: 0, e: 'Actions such as count trigger execution; the others are lazy transformations.' },
      {
        k: 'out',
        code: R`@main def run(): Unit =
  val warnings = Map("unused" -> 3, "deprecation" -> 1)
  val total = warnings.values.sum
  println(if total > 0 then s"FAIL ($total)" else "OK")`,
        o: ['FAIL (4)', 'OK', 'FAIL (3)', 'FAIL ($total)'],
        a: 0,
        e: '3 + 1 = 4 warnings, so the result is FAIL (4).'
      },
      {
        k: 'out',
        code: R`def parse(s: String): Either[String, Int] = s.toIntOption.toRight(s"bad: $s")

@main def run(): Unit =
  val r = for
    a <- parse("4")
    b <- parse("x")
    c <- parse("y")
  yield a + b + c
  println(r)`,
        o: ['Left(bad: x)', 'Left(bad: y)', 'Right(4)', 'Left(bad: x, bad: y)'],
        a: 0,
        e: 'Either stops at the first Left, so only the error for "x" is reported.'
      },
      {
        k: 'out',
        code: R`@main def run(): Unit =
  var n = 0
  def tick: Int =
    n += 1
    n
  val first = tick
  println(first + tick + first)`,
        o: ['4', '3', '6', '5'],
        a: 0,
        e: 'first is 1 (a val, computed once). tick then returns 2. 1 + 2 + 1 = 4.'
      },
      {
        k: 'out',
        code: R`case class Run(opening: String, ms: Int)

@main def run(): Unit =
  val rs = List(Run("e4", 30), Run("d4", 10), Run("e4", 50))
  val byOpening = rs.groupBy(_.opening)
  println(byOpening("e4").map(_.ms).max - byOpening("d4").head.ms)`,
        o: ['40', '20', '50', '10'],
        a: 0,
        e: 'The e4 runs have a max of 50; the d4 run has 10. 50 - 10 = 40.'
      },
      { k: 'fill', q: 'Check formatting in CI without changing files.', code: 'sbt ___', a: ['scalafmtCheckAll', 'scalafmtCheck'], e: 'The check task fails if any file is not formatted.' },
      { k: 'fill', q: 'Enable SemanticDB so scalafix semantic rules can run.', code: 'ThisBuild / semanticdbEnabled := ___', a: ['true'], e: 'Semantic rules read SemanticDB data.' },
      {
        k: 'bug',
        code: R`//> using options -Wunused:all -Werror

@main def run(): Unit =
  val greeting = "hello"
  println("hello")`,
        a: 5,
        e: 'greeting is never used, so -Wunused:all warns and -Werror fails the build. Use the value.',
        fix: '  println(greeting)'
      },
      {
        k: 'bug',
        code: R`import org.apache.spark.sql.SparkSession

val spark = SparkSession.builder().master("local[*]").getOrCreate()
val df = spark.read.option("header", "true").csv("huge.csv")
val all = df.collect()
println(all.length)`,
        a: 5,
        e: 'collect pulls the entire huge data set into the driver\'s memory. Use the count action instead.',
        fix: 'println(df.count())'
      },
      { k: 'mc', q: 'Which bot opens pull requests to keep Scala dependencies up to date?', o: ['Scala Steward', 'Scastie', 'Metals', 'Coursier'], a: 0, e: 'Scala Steward automates dependency update PRs.' },
      { k: 'mc', q: 'What is the type of an expression that always throws?', o: ['Nothing', 'Unit', 'Null', 'Any'], a: 0, e: 'Nothing has no values and is a subtype of every type.' }
    ]
  });
})();
