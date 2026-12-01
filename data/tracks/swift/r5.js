/* Swift — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('swift', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Style guides, swift-format and SwiftLint',
        b: R`
Professional teams agree on one style and let tools enforce it, so code reviews can focus on behaviour instead of spaces.

### The API Design Guidelines
Swift.org publishes the **API Design Guidelines**. Their core ideas:
- **Clarity at the point of use** matters most. Calls should read like English phrases: «board.move(piece, to: square)», «players.remove(at: 2)».
- Name things by their **role**, not their type: «var opponent: Player», not «var playerObject».
- Methods with side effects are verbs («sort()», «append(_:)»); their non-mutating twins use «-ed» or «-ing» («sorted()», «appending(_:)»).
- Booleans read as assertions: «isEmpty», «hasCastled», «canMove».
- Omit needless words, but never at the cost of clarity.

~~~swift
// Before: unclear names, needless words, force unwrap
func calc(p: [Int]) -> Int { p.max()! - p.min()! }

// After: role-based names, safe, reads well at the call site
func ratingSpread(of ratings: [Int]) -> Int {
    guard let high = ratings.max(), let low = ratings.min() else { return 0 }
    return high - low
}
print(ratingSpread(of: [1500, 2100, 1800]))   // 600
print(ratingSpread(of: []))                   // 0
~~~

### swift-format
**swift-format** is the official formatter and linter, included in the toolchain since Swift 6 as «swift format»:
~~~bash
swift format --in-place --recursive Sources Tests     # reformat files
swift format lint --strict --recursive Sources         # report problems, fail on warnings
swift format dump-configuration > .swift-format        # start a config file
~~~
The «.swift-format» JSON file sets options such as «lineLength» and «indentation».

### SwiftLint
**SwiftLint** (originally from Realm) is the most popular community linter, with hundreds of rules:
~~~bash
brew install swiftlint
swiftlint                  # lint the current folder
swiftlint --fix            # auto-correct what it can
~~~
Configure it with «.swiftlint.yml», for example enabling opt-in rules such as «force_unwrapping» and disabling rules your team does not want. It runs as an Xcode build phase or as a SwiftPM build-tool plugin, so warnings appear right in the editor.

~~~swift
// Typical SwiftLint findings:
let value = Int("42")!            // force_unwrapping (opt-in rule)
let id = 1; let ID = 2            // identifier_name rules complain about very short or odd names
// swiftlint:disable:next force_cast
let n = (5 as Any) as! Int        // force_cast, silenced for this line on purpose
print(value, id, ID, n)           // 42 1 2 5
~~~
Many teams use **both**: swift-format for layout, SwiftLint for extra rules. Whatever you choose, run it in CI so the main branch never drifts.`,
        m: ['Arguing about style in reviews instead of encoding it in .swift-format or .swiftlint.yml.', 'Silencing lint rules for a whole file when one line needed an exception.', 'Naming by type (stringValue, playerArray) instead of by role.', 'Formatting only locally, so unformatted code still reaches the main branch.'],
        s: 'Follow the Swift API Design Guidelines (clarity at the point of use, role-based names, verb vs -ed/-ing pairs, assertive Booleans); format with swift format (bundled since Swift 6) and lint with SwiftLint; keep configuration in the repository and enforce it in CI.',
        p: { task: 'Take a 50-line Swift file you wrote earlier, run swift format --in-place on it and swiftlint on it, fix every warning (or justify a disable comment), and rename at least three identifiers to follow the API Design Guidelines.' },
        q: [
          { k: 'mc', q: 'Which name follows the API Design Guidelines for a non-mutating version of «reverse()»?', o: ['reversed()', 'reverseCopy()', 'getReverse()', 'doReverse()'], a: 0, e: 'Non-mutating twins use -ed or -ing forms.' },
          { k: 'mc', q: 'Since which Swift version is swift-format included in the toolchain as «swift format»?', o: ['Swift 6', 'Swift 3', 'Swift 5.0', 'It is never included'], a: 0, e: 'Swift 6 toolchains ship swift-format.' },
          { k: 'mc', q: 'Which file configures SwiftLint?', o: ['.swiftlint.yml', 'Package.resolved', '.swift-version', 'Info.plist'], a: 0, e: 'SwiftLint reads .swiftlint.yml from the project.' },
          { k: 'out', code: R`func spread(of xs: [Int]) -> Int {
    guard let hi = xs.max(), let lo = xs.min() else { return 0 }
    return hi - lo
}
print(spread(of: [7, 2, 9]), spread(of: []))`, o: ['7 0', '9 0', '7 7', 'crash'], a: 0, e: '9 - 2 = 7; the empty array hits the guard and returns 0 instead of crashing.' },
          { k: 'fill', q: 'Let SwiftLint fix the problems it can.', code: R`swiftlint ___`, a: ['--fix'], e: 'swiftlint --fix applies automatic corrections.' },
          { k: 'bug', code: R`func highest(_ xs: [Int]) -> Int {
    return xs.max()!
}
print(highest([]))`, a: 2, e: 'max() is nil for an empty array, so the force unwrap crashes. Handle the nil case.', fix: '    return xs.max() ?? 0' }
        ]
      },
      {
        t: 'Continuous integration and code review',
        b: R`
**Continuous integration (CI)** builds and tests every change automatically, so problems are caught before they reach the main branch.

### A GitHub Actions workflow
~~~bash
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  linux:
    runs-on: ubuntu-latest
    container: swift:6.0          # official Swift Docker image
    steps:
      - uses: actions/checkout@v4
      - run: swift build
      - run: swift test --parallel
  macos:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v4
      - run: swift format lint --strict --recursive Sources Tests
      - run: xcodebuild test -scheme ChessApp -destination 'platform=iOS Simulator,name=iPhone 16'
~~~
- Testing on **Linux and macOS** catches code that accidentally depends on Apple-only frameworks.
- For iOS apps, «xcodebuild test» runs tests in a simulator. The simulator name must exist on the runner.
- Apple's **Xcode Cloud** is CI built into Xcode and App Store Connect; **fastlane** automates screenshots, signing and uploads on any CI.
- Cache «.build» (SwiftPM) or DerivedData to speed builds.

### What a CI pipeline should check
1. It builds in debug and release.
2. All tests pass (and are not flaky).
3. Formatting and lint are clean.
4. Optionally: Thread Sanitizer runs, code coverage («swift test --enable-code-coverage»), documentation builds.

CI only cares about the **exit code**: zero means success, anything else fails the job. Even a plain Swift script can act as a smoke test:
~~~swift
// Scripts/smoke.swift, run in CI with: swift Scripts/smoke.swift
func knightMoveCount(file: Int, rank: Int) -> Int {
    let jumps = [(1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2)]
    return jumps.filter { (0..<8).contains(file + $0.0) && (0..<8).contains(rank + $0.1) }.count
}
precondition(knightMoveCount(file: 3, rank: 3) == 8, "centre knight")
precondition(knightMoveCount(file: 0, rank: 0) == 2, "corner knight")
print("smoke test passed")   // a failed precondition stops with a non-zero exit code
~~~
Real projects put these checks in test targets, but the principle is the same.

### Code review
A **pull request** is a proposal; reviewers read it before it merges. Good Swift reviews look for:
~~~swift
// Review comments in practice:

// 1. Force unwraps on data from outside:  let id = Int(param)!
//    -> guard let id = Int(param) else { throw Abort(.badRequest) }

// 2. Retain cycles in stored closures:    onUpdate = { self.refresh() }
//    -> onUpdate = { [weak self] in self?.refresh() }

// 3. Shared mutable state across tasks:   class Cache { var items = [String: Data]() }
//    -> make it an actor, or protect it with a Mutex

// 4. Missing tests for new behaviour, and public API without doc comments.
let checklist = ["force unwraps", "retain cycles", "concurrency", "tests", "docs"]
print(checklist.count)      // 5
~~~
As an author: keep PRs **small**, explain *why* in the description, and review your own diff first. As a reviewer: be specific and kind, separate must-fix issues from preferences ("nit:"), and approve when it is better than before, not when it is perfect.`,
        m: ['Testing only on macOS, then discovering Linux build failures in production.', 'Ignoring flaky tests until nobody trusts CI any more.', 'Opening huge pull requests that nobody can review properly.', 'Review comments about personal taste that a formatter should handle.'],
        s: 'CI (GitHub Actions with the swift Docker image and macOS runners, Xcode Cloud, fastlane) builds, tests, lints and sanitises every change on all target platforms; reviews focus on force unwraps, retain cycles, concurrency safety, tests and docs, with small PRs and kind, specific comments.',
        p: { task: 'Add a GitHub Actions workflow to one of your Swift packages that builds and tests on ubuntu-latest (swift:6.0 container) and macos-latest, and fails if swift format lint --strict reports anything.' },
        q: [
          { k: 'mc', q: 'Why run Swift package CI on Linux as well as macOS?', o: ['To catch code that depends on Apple-only frameworks or behaviour', 'Linux is faster at running Xcode', 'macOS cannot run swift test', 'It is required by SwiftPM'], a: 0, e: 'Foundation and platform differences show up only when you test on each platform.' },
          { k: 'mc', q: 'Which command runs an iOS app\'s tests from the command line?', o: ['xcodebuild test', 'swift run test', 'xcrun simctl test', 'instruments test'], a: 0, e: 'xcodebuild test with a scheme and destination runs tests in a simulator.' },
          { k: 'mc', q: 'What is Xcode Cloud?', o: ['Apple\'s CI/CD service integrated with Xcode and App Store Connect', 'A cloud IDE that replaces Xcode', 'A crash reporting tool', 'A package registry'], a: 0, e: 'Xcode Cloud builds, tests and distributes apps.' },
          { k: 'out', code: R`let results = ["build": true, "test": true, "lint": false]
let failed = results.filter { !$0.value }.map { $0.key }
print(failed)`, o: ['["lint"]', '["build", "test"]', '[]', 'lint'], a: 0, e: 'Only lint has false; with a single failing entry the order is not an issue.' },
          { k: 'fill', q: 'Collect code coverage while testing.', code: R`swift test --enable-code-___`, a: ['coverage'], e: '--enable-code-coverage produces coverage data.' },
          { k: 'bug', code: R`enum ParamError: Error { case invalid }
func handle(param: String) throws -> Int {
    let id = Int(param)!
    return id * 2
}`, a: 3, e: 'param comes from outside, so it may not be a number; force-unwrapping crashes the server. Validate and throw instead.', fix: '    guard let id = Int(param) else { throw ParamError.invalid }' }
        ]
      },
      {
        t: 'Security in Swift apps and servers',
        b: R`
Swift is **memory-safe by default**: bounds-checked arrays, no uninitialised variables, no null pointers, and (in Swift 6 mode) no data races. That removes whole classes of attacks. Security bugs still happen at the **edges**: input, storage, secrets and unsafe code.

### Validate everything from outside
Treat network data, files, URLs and user input as hostile. Parse into well-typed values early, and reject anything unexpected:
~~~swift
struct Username {
    let value: String
    init?(_ raw: String) {
        let allowed = Set("abcdefghijklmnopqrstuvwxyz0123456789_")
        guard (3...20).contains(raw.count),
              raw.allSatisfy({ allowed.contains($0) }) else { return nil }
        value = raw
    }
}
print(Username("magnus_c")?.value ?? "rejected")          // magnus_c
print(Username("x'; DROP TABLE--")?.value ?? "rejected")  // rejected
~~~

### Secrets and storage
- Never commit API keys or passwords to source control. Anything shipped in an app binary can be extracted.
- On Apple platforms store tokens and passwords in the **Keychain** (Security framework, or a small wrapper), not in UserDefaults or plain files.
- Use **Data Protection** file attributes so files are encrypted when the device is locked.
- **App Transport Security** forces HTTPS by default; do not add blanket exceptions.

### Cryptography: never roll your own
Use **CryptoKit** on Apple platforms, or **swift-crypto** (the same API, «import Crypto») on Linux:
~~~swift
import CryptoKit
import Foundation

let digest = SHA256.hash(data: Data("e4 e5 Nf3".utf8))
print(digest.compactMap { String(format: "%02x", $0) }.joined().count)   // 64 hex characters

let key = SymmetricKey(size: .bits256)
let sealed = try AES.GCM.seal(Data("secret plan".utf8), using: key)
let opened = try AES.GCM.open(sealed, using: key)
print(String(decoding: opened, as: UTF8.self))                          // secret plan
~~~
For passwords on a server, use a slow password hash such as bcrypt (Vapor provides «Bcrypt.hash» and «Bcrypt.verify»), never plain SHA-256.

### Server-side checklist
- Use parameterised queries (Fluent, or SQLKit's «\(bind: value)» interpolation), never string-built SQL.
- Rate-limit logins, keep dependencies updated, and run behind TLS.
- Log without secrets (Rank 4's privacy annotations).

### Unsafe code and privacy
- APIs with «Unsafe» in the name («UnsafeMutablePointer», «unsafeBitCast») switch off Swift's safety checks. Keep them small, reviewed and tested with Address Sanitizer.
- Apple requires a **privacy manifest** («PrivacyInfo.xcprivacy») declaring data collection and use of certain APIs, and apps must request permission (camera, location) with a clear purpose string.`,
        m: ['Hard-coding API keys in the app, where anyone can extract them from the binary.', 'Storing tokens in UserDefaults instead of the Keychain.', 'Building SQL by string interpolation on a server.', 'Hashing passwords with a fast hash like SHA-256 instead of bcrypt or another slow password hash.'],
        s: 'Swift is memory-safe by default, so focus on the edges: validate input into typed values, keep secrets out of source and in the Keychain, use CryptoKit or swift-crypto rather than home-made crypto, bcrypt for passwords, parameterised SQL on servers, minimal reviewed unsafe code, and an accurate privacy manifest.',
        p: { task: 'Write a failable initialiser for a struct Email that rejects strings without exactly one @ and with spaces, and a function that hashes a game record with SHA256 (CryptoKit or swift-crypto) and prints the hex digest. Explain in a comment why you would not use SHA256 for passwords.' },
        q: [
          { k: 'out', code: R`struct Rank {
    let n: Int
    init?(_ s: String) {
        guard let v = Int(s), (1...8).contains(v) else { return nil }
        n = v
    }
}
print(Rank("5")?.n ?? 0, Rank("0")?.n ?? 0, Rank("x")?.n ?? 0)`, o: ['5 0 0', '5 0 -1', '5 1 0', '0 0 0'], a: 0, e: 'Only "5" passes the checks; the failable initialiser returns nil for the others.' },
          { k: 'mc', q: 'Where should an iOS app store a user\'s authentication token?', o: ['In the Keychain', 'In UserDefaults', 'In a text file in Documents', 'Hard-coded in the source'], a: 0, e: 'The Keychain is encrypted, access-controlled secure storage.' },
          { k: 'mc', q: 'Which library gives CryptoKit\'s API on Linux?', o: ['swift-crypto', 'OpenSSL.swift', 'Foundation.Crypto', 'SwiftNIO'], a: 0, e: 'swift-crypto (import Crypto) mirrors CryptoKit.' },
          { k: 'mc', q: 'Why is SHA-256 a poor choice for storing passwords?', o: ['It is fast, so attackers can try billions of guesses quickly', 'It cannot hash text', 'It is not available in Swift', 'It produces different output every time'], a: 0, e: 'Password hashes like bcrypt are deliberately slow and salted.' },
          { k: 'fill', q: 'Bind the value safely in an SQLKit query.', code: R`try await db.raw("SELECT * FROM players WHERE name = \(___: name)").all()`, a: ['bind'], e: 'SQLKit\'s \\(bind:) interpolation sends the value as a parameter, not as SQL text.' },
          { k: 'bug', code: R`import Foundation
struct Config {
    static let apiKey = "sk_live_9f8e7d6c5b4a"
    static let baseURL = "https://api.example.com"
}`, a: 3, e: 'A live secret key is hard-coded into source control and the shipped binary. Load it from the environment or a secure store instead.', fix: '    static let apiKey = ProcessInfo.processInfo.environment["API_KEY"] ?? ""' }
        ]
      },
      {
        t: 'Shipping apps: SwiftUI, signing and the App Store',
        b: R`
Most Swift code ships as apps for Apple platforms. Here is the honest path from code to customers.

### SwiftUI in one screen
**SwiftUI** (2019) is Apple's declarative UI framework: you describe what the screen should look like for the current state, and it updates when the state changes. **UIKit** (iOS) and **AppKit** (macOS) are the older imperative frameworks, still used in many large apps; the two mix freely.
~~~swift
import SwiftUI

@main
struct ChessClockApp: App {
    var body: some Scene {
        WindowGroup { ClockView() }
    }
}

struct ClockView: View {
    @State private var whiteSeconds = 300
    @State private var running = false

    var body: some View {
        VStack(spacing: 16) {
            Text("\(whiteSeconds / 60):\(String(format: "%02d", whiteSeconds % 60))")
                .font(.system(size: 64, design: .monospaced))
            Button(running ? "Pause" : "Start") { running.toggle() }
                .buttonStyle(.borderedProminent)
        }
        .task(id: running) {
            while running && whiteSeconds > 0 {
                try? await Task.sleep(for: .seconds(1))
                whiteSeconds -= 1
            }
        }
    }
}

#Preview { ClockView() }
~~~
The «#Preview» macro shows the view live in Xcode's canvas.

### Versions, signing and distribution
- Every build has a **version** (marketing, such as 1.2.0) and a **build number** that must increase with each upload.
- Apps must be **code-signed** with a certificate and a provisioning profile. Xcode's "Automatically manage signing" handles this once you join the **Apple Developer Program** (a yearly fee).
- **Product, Archive** builds a release archive; the **Organizer** window uploads it to **App Store Connect**.
- **TestFlight** distributes beta builds to internal testers and to external testers (after a light review).
- **App Review** checks the final submission against Apple's guidelines; plan for it in your schedule.
- Mac apps can also be distributed outside the Mac App Store, signed with a Developer ID and **notarised** by Apple:
~~~bash
xcodebuild archive -scheme ChessClock -archivePath build/ChessClock.xcarchive
xcrun notarytool submit ChessClock.zip --keychain-profile "notary" --wait
xcrun stapler staple ChessClock.app
~~~

### Logic you can test anywhere
Keep the clock maths in plain Swift so it can be unit-tested and shared:
~~~swift
func format(seconds: Int) -> String {
    let m = seconds / 60, s = seconds % 60
    return "\(m):" + (s < 10 ? "0\(s)" : "\(s)")
}
print(format(seconds: 305))    // 5:05
print(format(seconds: 59))     // 0:59
~~~
After release, watch **crash reports** and **metrics** in Xcode's Organizer, and ship fixes quickly.`,
        m: ['Forgetting to increase the build number, so App Store Connect rejects the upload.', 'Putting all logic inside SwiftUI views, making it impossible to test.', 'Leaving App Review time out of the release plan.', 'Distributing a Mac app outside the App Store without notarisation, so Gatekeeper blocks it.'],
        s: 'SwiftUI describes screens declaratively from state (@State, #Preview) and mixes with UIKit/AppKit; shipping needs a Developer Program membership, code signing, an increasing build number, Archive and upload to App Store Connect, TestFlight betas and App Review; Mac apps outside the store are notarised with notarytool.',
        p: { task: 'Build the two-player chess clock in SwiftUI with a model type holding both clocks, unit-test the model\'s tick and format logic, and archive a build. If you have a developer account, send it to TestFlight.' },
        q: [
          { k: 'out', code: R`func format(seconds: Int) -> String {
    let m = seconds / 60, s = seconds % 60
    return "\(m):" + (s < 10 ? "0\(s)" : "\(s)")
}
print(format(seconds: 125), format(seconds: 600))`, o: ['2:05 10:00', '2:5 10:0', '2:05 10:0', '125 600'], a: 0, e: '125 s is 2 minutes 5 seconds (padded); 600 s is 10 minutes 0 seconds, padded to 00.' },
          { k: 'mc', q: 'Which service distributes beta builds of iOS apps to testers?', o: ['TestFlight', 'Xcode Previews', 'Instruments', 'Swift Package Index'], a: 0, e: 'TestFlight handles beta distribution through App Store Connect.' },
          { k: 'mc', q: 'What must change with every upload of the same app version to App Store Connect?', o: ['The build number', 'The bundle identifier', 'The app name', 'The Swift version'], a: 0, e: 'Each upload needs a higher build number.' },
          { k: 'mc', q: 'What does notarisation do for a Mac app distributed outside the App Store?', o: ['Apple scans it and issues a ticket so Gatekeeper allows it to open', 'It translates the app into other languages', 'It makes the app run on iOS', 'It removes the need for code signing'], a: 0, e: 'Notarised, Developer ID-signed apps pass Gatekeeper checks.' },
          { k: 'fill', q: 'Mark the app\'s entry point.', code: R`@___
struct ChessApp: App {
    var body: some Scene { WindowGroup { ContentView() } }
}`, a: ['main'], e: '@main marks the type whose main() starts the program.' },
          { k: 'bug', code: R`import SwiftUI
struct CounterView: View {
    private var count = 0
    var body: some View {
        Button("Taps: \(count)") { count += 1 }
    }
}`, a: 3, e: 'A SwiftUI view is a struct whose body cannot mutate plain properties; view-owned state must be marked @State.', fix: '    @State private var count = 0' }
        ]
      },
      {
        t: 'Server-side Swift with Vapor',
        b: R`
Swift runs well on **Linux servers**: it compiles to native code, uses little memory compared with JVM or scripting runtimes, and starts fast. Apple itself runs Swift services in production, and the **Swift Server Workgroup** guides the ecosystem.

### The stack
- **SwiftNIO**: Apple's low-level, event-driven networking library that everything else builds on.
- **Vapor**: the most popular web framework (routing, middleware, the **Fluent** ORM, authentication, WebSockets).
- **Hummingbird**: a lighter, modular framework built on SwiftNIO and structured concurrency.
- **AsyncHTTPClient**, **swift-log**, **swift-metrics**, **swift-service-lifecycle** and **PostgresNIO** cover the rest.

### A small Vapor API
~~~bash
brew install vapor            # the Vapor Toolbox (on Linux, build it from source)
vapor new ChessAPI -n         # create a project with default answers
cd ChessAPI && swift run      # serves on http://127.0.0.1:8080
~~~
~~~swift
import Vapor

struct Player: Content {          // Content = Codable + HTTP body encoding
    let id: Int
    let name: String
    let rating: Int
}

func routes(_ app: Application) throws {
    let players = [Player(id: 1, name: "Ada", rating: 2100),
                   Player(id: 2, name: "Bo", rating: 1850)]

    app.get("health") { _ in "ok" }

    app.get("players", ":id") { req async throws -> Player in
        guard let id = req.parameters.get("id", as: Int.self),
              let player = players.first(where: { $0.id == id }) else {
            throw Abort(.notFound)
        }
        return player                 // encoded as JSON automatically
    }

    app.post("players") { req async throws -> HTTPStatus in
        let new = try req.content.decode(Player.self)   // 400 Bad Request if invalid
        req.logger.info("new player \(new.name)")
        return .created
    }
}
~~~
Try it with «curl http://127.0.0.1:8080/players/1».

### Keep the domain logic framework-free
Put game rules and validation in a separate target with no Vapor dependency, then test it with plain unit tests:
~~~swift
struct Pairing { let white: String; let black: String }

func roundRobin(_ players: [String]) -> [Pairing] {
    var result: [Pairing] = []
    for i in players.indices {
        for j in players.indices where j > i {
            result.append(Pairing(white: players[i], black: players[j]))
        }
    }
    return result
}
let round = roundRobin(["Ada", "Bo", "Cy"])
print(round.count, round[0].white, round[0].black)   // 3 Ada Bo
~~~

### Deploying
- Build inside the official **swift Docker image** and ship a slim runtime image; Vapor's template includes a Dockerfile.
- «swift build -c release --static-swift-stdlib» bundles the Swift runtime into the binary; the **Static Linux SDK** (Swift 6) can build fully static Linux executables.
- Configure with environment variables, log with swift-log, and run behind a reverse proxy or load balancer that terminates TLS.`,
        m: ['Putting business logic inside route closures, which makes it hard to test.', 'Using force unwraps on request data, which crashes the whole server process.', 'Blocking the event loop with slow synchronous work (sleep, heavy CPU) inside a handler.', 'Forgetting to test on Linux before deploying a server built on a Mac.'],
        s: 'Server-side Swift runs on Linux with SwiftNIO underneath, Vapor (routing, Content, Fluent) or Hummingbird on top, and libraries such as swift-log and AsyncHTTPClient; keep domain logic in framework-free targets, throw Abort errors for bad input, and deploy via Docker with static or bundled runtimes.',
        p: { task: 'Create a Vapor project with routes GET /players, GET /players/:id and POST /players backed by an actor that stores players in memory. Write tests with XCTVapor or VaporTesting, and build a Docker image.' },
        q: [
          { k: 'out', code: R`func route(_ path: String) -> String {
    let parts = path.split(separator: "/")
    switch parts.count {
    case 0: return "home"
    case 1: return "list \(parts[0])"
    default: return "show \(parts[0]) \(parts[1])"
    }
}
print(route("/"), route("/players"), route("/players/7"), separator: " | ")`, o: ['home | list players | show players 7', 'home | home | home', ' | list players | show players 7', 'home | list /players | show players 7'], a: 0, e: 'split drops empty pieces, so "/" gives no parts, "/players" one and "/players/7" two.' },
          { k: 'mc', q: 'Which library is the networking foundation under Vapor and Hummingbird?', o: ['SwiftNIO', 'URLSession', 'Alamofire', 'Combine'], a: 0, e: 'SwiftNIO provides the event-driven network core.' },
          { k: 'mc', q: 'In Vapor, what does conforming a struct to Content give you?', o: ['Codable encoding and decoding of HTTP bodies', 'A database table', 'A SwiftUI view', 'Thread safety'], a: 0, e: 'Content extends Codable for requests and responses.' },
          { k: 'mc', q: 'What is the Swift Server Workgroup?', o: ['A group that guides and endorses server-side Swift libraries', 'Apple\'s cloud hosting company', 'A Vapor plugin', 'The App Review team'], a: 0, e: 'The SSWG promotes and incubates server ecosystem packages.' },
          { k: 'fill', q: 'Return a 404 when the player does not exist.', code: R`throw ___(.notFound)`, a: ['Abort'], e: 'Abort carries an HTTP status that Vapor turns into a response.' },
          { k: 'bug', code: R`app.get("players", ":id") { req async throws -> Player in
    let id = req.parameters.get("id", as: Int.self)!
    return try await store.player(id: id)
}`, a: 2, e: 'A request with a non-numeric id makes the force unwrap crash the server. Guard and throw a 400 instead.', fix: '    guard let id = req.parameters.get("id", as: Int.self) else { throw Abort(.badRequest) }' }
        ]
      },
      {
        t: 'Swift beyond Apple: Linux, Windows, embedded and interop',
        b: R`
Swift is no longer Apple-only. The open-source project ships and tests toolchains for several platforms.

### Linux
Official toolchains support Ubuntu, Debian, Fedora, Amazon Linux and others; **swiftly** installs and switches toolchains, and Docker images are published for each release. The standard library and Foundation (now one Swift implementation, *swift-foundation*) work there; Apple UI frameworks do not.
~~~swift
#if canImport(FoundationNetworking)
import FoundationNetworking        // URLSession lives here on Linux
#endif
import Foundation

#if os(Linux)
print("Running on Linux")
#elseif os(macOS)
print("Running on macOS")
#elseif os(Windows)
print("Running on Windows")
#endif
~~~
**Conditional compilation** («#if os(...)», «#if canImport(...)») keeps one codebase portable.

### Windows
Install with «winget install --id Swift.Toolchain -e» or from swift.org. The Browser Company built its Arc browser for Windows in Swift, and the toolchain supports VS Code with the official Swift extension.

### Embedded Swift (experimental)
**Embedded Swift** (introduced alongside Swift 6) compiles a subset of the language for microcontrollers such as the Raspberry Pi Pico and ESP32 boards, producing tiny binaries with no runtime dependencies. It leaves out features that need a heavy runtime, such as most «any» existentials and reflection. Treat it as experimental, enabled with «-enable-experimental-feature Embedded».

### WebAssembly
Swift can compile to **WebAssembly**; Swift 6.2 made Wasm an officially supported target via a Swift SDK, building on years of community work in the SwiftWasm project.

### Talking to C and C++
Swift imports **C** libraries directly through a module map, with no binding code:
~~~swift
#if canImport(Darwin)
import Darwin
#else
import Glibc
#endif

print(abs(-7), Int(sqrt(16.0)))     // 7 4   (C library functions)
let pid = getpid()
print(pid > 0)                      // true
~~~
Since Swift 5.9 **C++ interoperability** lets Swift call C++ types and functions directly; turn it on per target in Package.swift with «swiftSettings: [.interoperabilityMode(.Cxx)]». Objective-C interop has always been built in on Apple platforms (bridging headers, «@objc»). Swift is also used by Apple inside its own operating systems, and an increasing amount of the Swift compiler itself is written in Swift.

### Cross-compiling with Swift SDKs
~~~bash
swift sdk install <url-of-static-linux-sdk>     # from swift.org's install page
swift build --swift-sdk x86_64-swift-linux-musl -c release   # fully static Linux binary, from a Mac
~~~`,
        m: ['Assuming Foundation behaves identically everywhere; test on each platform you ship to.', 'Using UIKit or SwiftUI in code meant to run on Linux or Windows.', 'Forgetting import FoundationNetworking for URLSession on Linux.', 'Treating Embedded Swift as production-ready without checking which features it supports.'],
        s: 'Swift ships official toolchains for macOS, Linux and Windows (swiftly, winget, Docker); #if os() and canImport() keep code portable; Embedded Swift targets microcontrollers experimentally and Wasm is supported since Swift 6.2; Swift calls C directly and C++ via interoperabilityMode(.Cxx); Swift SDKs cross-compile, including fully static Linux binaries.',
        p: { task: 'Write a small command-line tool that prints the current platform with #if os(...), reads a file passed as an argument (CommandLine.arguments), and counts its lines. Build it on your machine and, if you have Docker, inside the swift:6.0 image.' },
        q: [
          { k: 'out', code: R`#if os(Linux) || os(macOS) || os(Windows)
let desktop = true
#else
let desktop = false
#endif
print(desktop ? "desktop OS" : "other")`, o: ['desktop OS', 'other', 'true', 'error'], a: 0, e: 'The snippet is compiled on macOS (or Linux), so the first branch is chosen at compile time.' },
          { k: 'mc', q: 'Which tool installs and switches Swift toolchains on Linux?', o: ['swiftly', 'rustup', 'brew cask', 'xcode-select'], a: 0, e: 'swiftly is the official toolchain manager.' },
          { k: 'mc', q: 'How do you enable C++ interoperability for a SwiftPM target?', o: ['swiftSettings: [.interoperabilityMode(.Cxx)]', 'import CPlusPlus', 'A bridging header only', 'It is impossible'], a: 0, e: 'Swift 5.9+ supports C++ interop through this setting.' },
          { k: 'mc', q: 'What is Embedded Swift?', o: ['An experimental compilation mode for microcontrollers with tiny binaries', 'Swift running inside a web page', 'A Swift interpreter for iOS', 'A debugging mode in Xcode'], a: 0, e: 'It compiles a subset of Swift without the full runtime.' },
          { k: 'fill', q: 'Only import the module when it exists on this platform.', code: R`#if ___(FoundationNetworking)
import FoundationNetworking
#endif`, a: ['canImport'], e: 'canImport checks for a module at compile time.' },
          { k: 'bug', code: R`#if os(Linux)
import Glibc
#elif os(macOS)
import Darwin
#endif`, a: 3, e: 'The keyword for an alternative branch in Swift conditional compilation is #elseif, not #elif.', fix: '#elseif os(macOS)' }
        ]
      },
      {
        t: 'Ecosystem, libraries and community',
        b: R`
### Publishing a library
A good Swift library is a package with a small, well-named **public API**, tests, documentation and **semantic versioning**:
- **MAJOR** (2.0.0): breaking changes to public API.
- **MINOR** (1.4.0): new features, backwards compatible.
- **PATCH** (1.4.1): bug fixes only.
SwiftPM versions are **Git tags**: «git tag 1.4.0 && git push --tags» publishes a release. There is no central upload step; add the repository to the **Swift Package Index** so people can find it, see compatibility with each Swift version and platform, and read hosted docs.

### Documentation with DocC
**DocC** turns your «///» comments plus optional articles and tutorials into a documentation site:
~~~swift
/// A square on the chessboard.
///
/// Create squares from algebraic notation:
///
/// ~~~
/// let e4 = Square("e4")
/// ~~~
public struct Square: Hashable, Sendable {
    /// The file, from 0 (a) to 7 (h).
    public let file: Int
    /// The rank, from 0 (first) to 7 (eighth).
    public let rank: Int

    /// Creates a square from notation such as "e4", or returns nil.
    public init?(_ notation: String) {
        guard notation.count == 2,
              let f = notation.first?.asciiValue, (97...104).contains(f),
              let r = notation.last?.wholeNumberValue, (1...8).contains(r) else { return nil }
        file = Int(f) - 97
        rank = r - 1
    }
}

print(Square("e4").map { "\($0.file),\($0.rank)" } ?? "nil")   // 4,3
~~~
In Xcode choose Product, Build Documentation; on the command line add the **swift-docc-plugin** package and run «swift package generate-documentation».

### API stability for library authors
- Adding a requirement to a **public protocol** breaks every conformer; add it with a default implementation in an extension instead.
- Adding a case to a **public enum** breaks clients' exhaustive switches. Library evolution mode marks enums as non-frozen, so clients should handle them with «@unknown default».
- Use the «package» access level for helpers shared between your own modules.
- «swift package diagnose-api-breaking-changes 1.3.0» compares your API with an earlier tag.

### The community
- **swift.org**: downloads, the language guide (*The Swift Programming Language* book), and workgroups (server, Swift on Android, C++ interop, documentation, and more).
- **Swift Evolution**: every language change starts as a public proposal (SE-0001 onward), reviewed on the **Swift Forums** (forums.swift.org). Reading proposals is the best way to understand *why* a feature exists.
- Apple's **WWDC** videos (free, every June) and the **Swift Student Challenge**.
- Popular open-source packages: swift-argument-parser, swift-collections, swift-algorithms, swift-async-algorithms, Vapor, The Composable Architecture, Kingfisher, Alamofire.

~~~swift
// swift-collections and swift-algorithms are official Apple packages; the standard
// library alone already covers a lot:
let moves = ["e4", "e5", "Nf3", "Nc6", "Bb5"]
let pairs = stride(from: 0, to: moves.count, by: 2).map { i in
    moves[i..<min(i + 2, moves.count)].joined(separator: " ")
}
print(pairs)        // ["e4 e5", "Nf3 Nc6", "Bb5"]
~~~
(With swift-algorithms you would write «moves.chunks(ofCount: 2)».)`,
        m: ['Releasing breaking API changes in a minor version, which breaks everyone who depends on from: "1.0.0".', 'Adding a requirement to a public protocol without a default implementation.', 'Shipping a library with no documentation comments on its public API.', 'Ignoring Swift Evolution discussions and then being surprised by a language change.'],
        s: 'Libraries are packages versioned by Git tags with semantic versioning, discovered on the Swift Package Index and documented with DocC; protect API stability (defaults for new protocol requirements, @unknown default for non-frozen enums, diagnose-api-breaking-changes); the community lives on swift.org, Swift Evolution, the Swift Forums and WWDC.',
        p: { task: 'Turn your chess Square type into a library package with doc comments on every public declaration, a DocC article explaining notation, tests, and a 1.0.0 Git tag. Then add a new feature and decide whether the next tag is 1.1.0 or 2.0.0.' },
        q: [
          { k: 'out', code: R`let v = "1.4.2".split(separator: ".").compactMap { Int($0) }
let next = "\(v[0]).\(v[1] + 1).0"
print(next)`, o: ['1.5.0', '1.4.3', '2.0.0', '1.5.2'], a: 0, e: 'A new backwards-compatible feature bumps the minor version and resets the patch.' },
          { k: 'mc', q: 'What does a MAJOR version bump (1.x to 2.0.0) signal?', o: ['Breaking changes to the public API', 'Only bug fixes', 'Only new documentation', 'A new Swift version'], a: 0, e: 'Semantic versioning reserves major bumps for breaking changes.' },
          { k: 'mc', q: 'Where are proposed changes to the Swift language discussed and reviewed?', o: ['Swift Evolution proposals on the Swift Forums', 'Private Apple mailing lists only', 'The App Store', 'Stack Overflow'], a: 0, e: 'Swift Evolution is a public process.' },
          { k: 'mc', q: 'How does a SwiftPM package publish a new version?', o: ['By pushing a semantic-version Git tag', 'By uploading a zip to swift.org', 'By editing Package.resolved', 'By running swift publish'], a: 0, e: 'SwiftPM resolves versions from Git tags.' },
          { k: 'fill', q: 'Handle enum cases a library might add in the future.', code: R`switch status {
case .active: print("active")
case .closed: print("closed")
@unknown ___: print("something new")
}`, a: ['default'], e: '@unknown default handles future cases while still warning about known missing ones.' },
          { k: 'bug', code: R`public protocol Piece {
    var symbol: Character { get }
}
public struct Rook: Piece {
    let symbol: Character = "R"
    public init() {}
}`, a: 5, e: 'A public type conforming to a public protocol must make the requirement public too; an internal symbol does not compile here.', fix: '    public let symbol: Character = "R"' }
        ]
      },
      {
        t: 'Interview questions and capstone project',
        b: R`
### Questions you will be asked
Swift interviews mix language knowledge, platform knowledge and problem solving. Be ready to explain, with a small example each:
1. **Struct vs class**: value vs reference semantics, copy-on-write, when to choose each.
2. **Optionals**: what «nil» means, if let / guard let / ??, why force unwraps are risky.
3. **ARC**: strong, weak, unowned, retain cycles, «[weak self]».
4. **Protocols**: protocol extensions, «some» vs «any», associated types.
5. **Concurrency**: async/await, actors, «@MainActor», Sendable, what Swift 6 mode changes.
6. **Error handling**: throws, Result, typed throws.
7. **Escaping closures**: why a stored closure parameter needs «@escaping».

A classic trick question is **static vs dynamic dispatch** of protocol extension methods:
~~~swift
protocol Greeter {}
extension Greeter {
    func greet() -> String { "hello from the extension" }   // not a requirement
}
struct Knight: Greeter {
    func greet() -> String { "hello from Knight" }
}

let k = Knight()
let g: any Greeter = k
print(k.greet())     // hello from Knight
print(g.greet())     // hello from the extension
~~~
Because «greet» is **not declared in the protocol**, calls through the protocol type are dispatched statically to the extension. Add «func greet() -> String» to the protocol itself and both lines print "hello from Knight".

### A typical coding exercise
"Given a list of moves, return the most frequent one, breaking ties alphabetically":
~~~swift
func mostFrequent(_ moves: [String]) -> String? {
    let counts = moves.reduce(into: [:]) { $0[$1, default: 0] += 1 }
    return counts.max { a, b in
        a.value != b.value ? a.value < b.value : a.key > b.key
    }?.key
}
print(mostFrequent(["e4", "d4", "e4", "c4", "d4"]) ?? "-")   // d4
print(mostFrequent([]) ?? "-")                               // -
~~~
Talk through it: O(n) counting, a deterministic tie-break (never rely on dictionary order), and the empty-input case.

### Capstone: a chess move validator
Bring everything together in one project:
1. **Package**: a library target «ChessCore» (board, pieces, move generation, FEN parsing), an executable «chess-cli» using swift-argument-parser, and tests.
2. **Modelling**: «enum Piece», «struct Square: Hashable, Sendable», «struct Board» with copy-on-write storage, «enum MoveError: Error».
3. **Algorithms**: legal move generation, check detection, and a perft test (counting positions to depth 3 from the start: 8,902) to prove correctness.
4. **Testing**: Swift Testing with parameterised tests over known positions.
5. **Concurrency**: an «actor» engine that evaluates moves in a task group.
6. **Quality**: swift-format and SwiftLint, GitHub Actions on Linux and macOS, DocC documentation, a 1.0.0 tag.
7. **Stretch**: a SwiftUI board for iOS/macOS, or a Vapor API that validates moves for a web front end.

~~~swift
// A first test for the capstone, in Swift Testing style (in Tests/ChessCoreTests):
// @Test(arguments: [("a1", 0, 0), ("h8", 7, 7), ("e4", 4, 3)])
// func parsesSquares(text: String, file: Int, rank: Int) throws {
//     let sq = try #require(Square(text))
//     #expect(sq.file == file && sq.rank == rank)
// }
let perftDepth1 = 20            // White has 20 legal first moves
print("expected perft(1) = \(perftDepth1)")   // expected perft(1) = 20
~~~
Checkmate is not about knowing every move; it is about combining a few well-understood ideas precisely. The same is true of shipping Swift.`,
        m: ['Memorising definitions without being able to write a tiny example to prove them.', 'Relying on dictionary order to break ties in interview code.', 'Forgetting edge cases such as empty input in coding exercises.', 'Starting a capstone with the UI instead of a tested core library.'],
        s: 'Prepare to explain structs vs classes, optionals, ARC, protocols (including static dispatch of extension-only methods), concurrency and errors with small examples; solve coding tasks with clear complexity and deterministic tie-breaks; and prove your skills with a tested, documented, CI-checked chess package.',
        p: { task: 'Build the capstone ChessCore package: Square parsing, knight and king move generation, and perft(1) = 20 from the starting position, with Swift Testing tests and a GitHub Actions workflow.' },
        q: [
          { k: 'out', code: R`protocol P {}
extension P { func name() -> String { "P" } }
struct S: P { func name() -> String { "S" } }
let x: any P = S()
print(x.name(), S().name())`, o: ['P S', 'S S', 'P P', 'S P'], a: 0, e: 'name is not a protocol requirement, so calling it through any P uses the extension; calling on S directly uses S\'s method.' },
          { k: 'out', code: R`protocol P { func name() -> String }
extension P { func name() -> String { "P" } }
struct S: P { func name() -> String { "S" } }
let x: any P = S()
print(x.name(), S().name())`, o: ['S S', 'P S', 'P P', 'S P'], a: 0, e: 'Now name is a requirement, so the call is dynamically dispatched to S\'s implementation.' },
          { k: 'mc', q: 'Why must a closure parameter that is stored for later be marked @escaping?', o: ['It outlives the function call, which affects memory and capture rules', 'It runs faster', 'It can throw errors', 'It runs on the main actor'], a: 0, e: 'Non-escaping closures are guaranteed not to outlive the call; escaping ones are not.' },
          { k: 'mc', q: 'An interviewer asks which is safer for UI state shared across tasks in Swift 6. Best answer?', o: ['Isolate it to @MainActor so the compiler enforces main-thread access', 'Use a global var', 'Use unowned references', 'Use try!'], a: 0, e: 'Main-actor isolation makes UI state access checked at compile time.' },
          { k: 'fill', q: 'Mark the stored completion handler parameter.', code: R`func load(completion: ___ () -> Void) {
    handlers.append(completion)
}`, a: ['@escaping'], e: 'Storing a closure means it escapes the function.' },
          { k: 'bug', code: R`func mostFrequent(_ xs: [String]) -> String {
    let counts = xs.reduce(into: [:]) { $0[$1, default: 0] += 1 }
    return counts.max { $0.value < $1.value }!.key
}
print(mostFrequent([]))`, a: 3, e: 'For empty input max returns nil, and the force unwrap crashes. Return an optional or a fallback.', fix: '    return counts.max { $0.value < $1.value }?.key ?? ""' }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'According to the API Design Guidelines, what matters most?', o: ['Clarity at the point of use', 'The shortest possible names', 'Matching Objective-C names', 'Using abbreviations consistently'], a: 0, e: 'Clarity at the call site is the first principle.' },
      { k: 'mc', q: 'Which command checks formatting with the toolchain\'s formatter and fails on any finding?', o: ['swift format lint --strict', 'swift build --lint', 'swiftc -format', 'xcodebuild format'], a: 0, e: 'swift format lint --strict exits non-zero on warnings.' },
      { k: 'mc', q: 'Which Docker image is the usual base for Swift CI and server builds on Linux?', o: ['The official swift image, such as swift:6.0', 'node:20', 'python:3.12', 'ubuntu with Xcode'], a: 0, e: 'swift.org publishes official Docker images.' },
      { k: 'mc', q: 'Which framework underpins Vapor\'s networking?', o: ['SwiftNIO', 'Combine', 'UIKit', 'Network.framework only'], a: 0, e: 'Vapor is built on SwiftNIO.' },
      { k: 'mc', q: 'What should you use for cryptographic hashing in a Swift server on Linux?', o: ['swift-crypto', 'A hand-written hash function', 'String.hashValue', 'UUID()'], a: 0, e: 'swift-crypto provides vetted implementations; hashValue is randomly seeded and not cryptographic.' },
      { k: 'out', code: R`let tags = ["1.2.0", "1.10.0", "1.9.3"]
let latest = tags.max { a, b in
    a.split(separator: ".").map { Int($0)! }.lexicographicallyPrecedes(b.split(separator: ".").map { Int($0)! })
}
print(latest ?? "")`, o: ['1.10.0', '1.9.3', '1.2.0', '1.10.0, 1.9.3'], a: 0, e: 'Comparing numerically part by part, 10 > 9 > 2, so 1.10.0 is the newest (a plain string comparison would get this wrong).' },
      { k: 'out', code: R`func check(_ name: String) -> Bool {
    !name.isEmpty && name.count <= 12 && name.allSatisfy { $0.isLetter || $0.isNumber }
}
print(check("Magnus1"), check("x y"), check(""))`, o: ['true false false', 'true true false', 'false false false', 'true false true'], a: 0, e: 'Only "Magnus1" is non-empty, short and alphanumeric; "x y" contains a space.' },
      { k: 'out', code: R`protocol Speaker {}
extension Speaker { func speak() -> String { "..." } }
struct Bot: Speaker { func speak() -> String { "beep" } }
let list: [any Speaker] = [Bot()]
print(list[0].speak(), Bot().speak())`, o: ['... beep', 'beep beep', '... ...', 'beep ...'], a: 0, e: 'speak is not a protocol requirement, so the call through any Speaker is statically dispatched to the extension.' },
      { k: 'fill', q: 'Upload a Mac app for notarisation.', code: R`xcrun ___ submit App.zip --keychain-profile "notary" --wait`, a: ['notarytool'], e: 'notarytool submits builds to Apple\'s notary service.' },
      { k: 'fill', q: 'Make the code compile only when the module exists.', code: R`#if ___(UIKit)
import UIKit
#endif`, a: ['canImport'], e: 'canImport is the portable compile-time check.' },
      { k: 'bug', code: R`import Vapor
func routes(_ app: Application) {
    app.get("rating", ":name") { req -> String in
        let name = req.parameters.get("name")!
        let sql = "SELECT rating FROM players WHERE name = '\(name)'"
        return sql
    }
}`, a: 5, e: 'Building SQL by interpolating request data allows SQL injection. Use bound parameters (SQLKit \\(bind:) or Fluent queries).', fix: '        let sql: SQLQueryString = "SELECT rating FROM players WHERE name = \\(bind: name)"' },
      { k: 'bug', code: R`#if os(Linux)
import Glibc
#else if os(macOS)
import Darwin
#endif`, a: 3, e: 'Swift conditional compilation uses #elseif as one word.', fix: '#elseif os(macOS)' },
      { k: 'mc', q: 'Which is the best first step for a capstone chess app?', o: ['A tested core library with no UI dependencies', 'Designing the app icon', 'Writing the App Store description', 'Choosing a SwiftUI colour scheme'], a: 0, e: 'A tested core can then power a CLI, a SwiftUI app and a server.' },
      { k: 'mc', q: 'What does semantic versioning say a PATCH release (1.4.1) may contain?', o: ['Only backwards-compatible bug fixes', 'New features', 'Breaking API changes', 'A new package name'], a: 0, e: 'Patch releases are for bug fixes.' }
    ]
  });
})();
