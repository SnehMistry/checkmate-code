/* Rust — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('rust', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Best practices and tooling',
        b: R`
- «cargo fmt» (rustfmt) — standard formatting.
- «cargo clippy» — hundreds of lints that teach idiomatic Rust.
- «cargo check» — fast type-check while coding.
- «cargo audit» / «cargo deny» — dependency vulnerabilities and licences.
- **rust-analyzer** in your editor.
- Pin a toolchain with «rust-toolchain.toml».

### Idioms
- Accept «&str», «&[T]» and «impl Trait» parameters; return owned types.
- Prefer iterators over index loops.
- Use «Option»/«Result» combinators («map», «and_then», «unwrap_or», «ok_or»).
- Derive common traits; implement «Display» for user-facing output.
- Document public items with «///» and include examples (they become tests).
- Avoid «unwrap» outside tests and prototypes.

### What clippy teaches
This compiles, but clippy flags four things: «&Vec» instead of a slice (ptr_arg), an index loop (needless_range_loop), «n = n + 1» (assign_op_pattern) and «return» at the end (needless_return):
~~~rust
fn count_long(names: &Vec<String>) -> usize {
    let mut n = 0;
    for i in 0..names.len() {
        if names[i].len() > 5 {
            n = n + 1;
        }
    }
    return n;
}
~~~
The idiomatic version is shorter and accepts more callers:
~~~rust
fn count_long(names: &[String]) -> usize {
    names.iter().filter(|name| name.len() > 5).count()
}

fn main() {
    let names = vec!["Carlsen".to_string(), "Tal".to_string(), "Kasparov".to_string()];
    println!("{}", count_long(&names));   // 2
}
~~~

### Combinators instead of nested matches
~~~rust
fn parse_rating(s: &str) -> Option<u32> {
    s.trim().parse().ok().filter(|r| *r <= 3500)
}

fn main() {
    let r = parse_rating(" 2750 ").map(|r| r + 10).unwrap_or(0);
    println!("{r}");                                   // 2760
    let missing = parse_rating("9999").ok_or("rating out of range");
    println!("{:?}", missing);                         // Err("rating out of range")
}
~~~`,
        m: ['Ignoring clippy warnings.', 'Public APIs that take String when &str would do.', 'Unpinned toolchains in teams.'],
        s: 'rustfmt, clippy, check, audit, rust-analyzer and idiomatic APIs (borrowed inputs, owned outputs, Option/Result combinators).',
        q: [
          { k: 'mc', q: 'Which tool provides extra lints for idiomatic Rust?', o: ['clippy', 'rustfmt', 'cargo run', 'rustup'], a: 0, e: 'cargo clippy.' },
          { k: 'mc', q: 'Code examples in /// doc comments are…', o: ['Compiled and run as tests', 'Ignored', 'Only HTML', 'Deleted on build'], a: 0, e: 'Doc tests keep docs correct.' },
          {
            k: 'out',
            code: R`let r: Option<u32> = None;
println!("{}", r.map(|x| x + 1).unwrap_or(800));`,
            o: ['800', '801', '1', 'panic'],
            a: 0,
            e: 'map on None stays None; unwrap_or gives 800.'
          },
          { k: 'fill', q: 'Pin the project\'s Rust version in a file named:', code: 'rust-toolchain.___', a: ['toml'], e: 'rust-toolchain.toml makes rustup use the same toolchain for everyone.' },
          {
            k: 'bug',
            code: R`fn names_upper(names: &[String]) -> Vec<String> {
    names.iter().map(|n| n.to_uppercase())
}`,
            a: 2,
            e: 'map returns an iterator, not a Vec; collect() builds the Vec.',
            fix: '    names.iter().map(|n| n.to_uppercase()).collect()'
          }
        ],
        p: { task: 'Run cargo clippy on a small project and fix every warning.' }
      },
      {
        t: 'API design and documentation',
        b: R`
A crate's public API is a promise. Good APIs are hard to misuse and easy to read about.

### Make invalid states impossible, and document everything
Private fields plus a checked constructor (here «FromStr», so «"e4".parse()» works) mean no caller can ever build square «z9»:
~~~rust
//! chess_core: board types and move validation.

use std::fmt;

/// A square on the board, from a1 to h8.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct Square {
    file: u8,   // private: callers cannot build an invalid square
    rank: u8,
}

/// The error returned when text is not a valid square.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ParseSquareError;

impl fmt::Display for ParseSquareError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "not a square (expected a1 to h8)")
    }
}

impl std::error::Error for ParseSquareError {}

impl std::str::FromStr for Square {
    type Err = ParseSquareError;

    fn from_str(s: &str) -> Result<Self, Self::Err> {
        match s.as_bytes() {
            [f @ b'a'..=b'h', r @ b'1'..=b'8'] => Ok(Square { file: f - b'a', rank: r - b'1' }),
            _ => Err(ParseSquareError),
        }
    }
}

impl fmt::Display for Square {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{}{}", (b'a' + self.file) as char, self.rank + 1)
    }
}
~~~

### Small attributes, big effects
~~~rust
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[non_exhaustive]              // we may add variants later without a breaking change
pub enum GameResult {
    WhiteWins,
    BlackWins,
    Draw,
}

/// Returns the points White scores.
#[must_use]                    // warn callers who ignore the result
pub fn white_points(result: GameResult) -> f32 {
    match result {
        GameResult::WhiteWins => 1.0,
        GameResult::Draw => 0.5,
        GameResult::BlackWins => 0.0,
    }
}

/// Accepts &str, String or anything else that can be viewed as a str.
pub fn greet(name: impl AsRef<str>) -> String {
    format!("Welcome, {}!", name.as_ref())
}

fn main() {
    println!("{}", white_points(GameResult::Draw));    // 0.5
    println!("{}", greet("Ada"));                      // Welcome, Ada!
    println!("{}", greet(String::from("Bo")));         // Welcome, Bo!
}
~~~

### Guidelines worth following
- The [Rust API Guidelines](https://rust-lang.github.io/api-guidelines/) collect the community's conventions.
- Naming: «as_» is a cheap borrowed view («as_str»), «to_» an expensive conversion («to_string»), «into_» consumes «self» («into_inner»). Constructors are «new» or «with_…».
- Implement common traits (Debug, Clone, PartialEq, Display, Default, FromStr, From) where they make sense.
- Doc sections: «# Examples», «# Errors», «# Panics», «# Safety». Add «#![warn(missing_docs)]» to lib.rs.
- Semver: adding items is a minor release; removing or changing public items needs a new major version. The third-party tool «cargo-semver-checks» catches accidental breaks.
- «cargo doc --open» shows exactly what users will see on docs.rs.`,
        m: ['Making struct fields pub, so callers can create invalid values.', 'Returning String errors instead of a proper error type implementing std::error::Error.', 'Breaking the public API in a minor release.', 'Doc examples that forget doc tests run as an external crate and need the crate path.'],
        s: 'Hide fields behind validated constructors, implement standard traits, follow as_/to_/into_ naming, use #[must_use] and #[non_exhaustive] deliberately, document with Examples/Errors/Panics sections, and respect semver.',
        p: { task: 'Design a small public API for a Clock type (new, remaining, press) with private fields, doc comments containing a runnable example, a custom error type for "flag fell", and #![warn(missing_docs)] passing cleanly.' },
        q: [
          { k: 'mc', q: 'A method named into_inner usually…', o: ['Takes self by value and returns the wrapped value', 'Returns a cheap reference', 'Clones the inner value', 'Is unsafe'], a: 0, e: 'into_ methods consume self; as_ methods borrow; to_ methods create new values.' },
          { k: 'mc', q: 'Which doc heading documents the situations in which a function panics?', o: ['# Panics', '# Errors', '# Safety', '# Returns'], a: 0, e: 'The standard sections are Examples, Errors, Panics and Safety.' },
          { k: 'mc', q: 'Your crate is at 1.4.0. You remove a public function. What is the next version?', o: ['2.0.0', '1.5.0', '1.4.1', '1.4.0 again'], a: 0, e: 'Removing public API is a breaking change and needs a new major version.' },
          {
            k: 'out',
            code: R`pub fn greet(name: impl AsRef<str>) -> String {
    format!("Hi {}", name.as_ref())
}

fn main() {
    let owned = String::from("Bo");
    println!("{} / {}", greet("Ada"), greet(&owned));
}`,
            o: ['Hi Ada / Hi Bo', 'Hi Ada / Hi &Bo', 'Error: &String is not str', 'Hi Ada'],
            a: 0,
            e: 'Both &str and &String implement AsRef<str>, so both calls work.'
          },
          { k: 'fill', q: 'Warn callers who ignore this function\'s result.', code: R`#[___]
pub fn white_points(result: GameResult) -> f32 { 0.0 }`, a: ['must_use'], e: '#[must_use] makes an unused return value a warning.' },
          {
            k: 'bug',
            code: R`/// Returns the square name.
///
/// ${"```"}
/// assert_eq!(square_name(4, 3), "e4");
/// ${"```"}
pub fn square_name(file: u8, rank: u8) -> String {
    format!("{}{}", (b'a' + file) as char, rank + 1)
}`,
            a: 4,
            e: 'Doc tests are compiled as a separate crate, so the function must be imported or named with the crate path (here the crate is chess_core).',
            fix: '/// assert_eq!(chess_core::square_name(4, 3), "e4");'
          }
        ]
      },
      {
        t: 'Continuous integration',
        b: R`
**Continuous integration (CI)** runs your checks on every push and pull request, so a broken build never reaches the main branch. A typical Rust pipeline: format check, clippy, tests, docs.

### A GitHub Actions workflow
Save as «.github/workflows/ci.yml»:
~~~yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@stable
        with:
          components: clippy, rustfmt
      - uses: Swatinem/rust-cache@v2
      - run: cargo fmt --all --check
      - run: cargo clippy --all-targets -- -D warnings
      - run: cargo test --all-features
      - run: cargo doc --no-deps
~~~
- «--check» fails instead of rewriting files.
- «-D warnings» turns every clippy warning into an error.
- Add a matrix over operating systems or toolchains (stable, beta, your **MSRV**) as the project grows.

### Lint policy in code
~~~rust
// src/lib.rs — crate-wide rules, enforced by every CI run
#![forbid(unsafe_code)]
#![warn(missing_docs)]
#![deny(clippy::unwrap_used)]

//! Chess engine core.

/// Adds two material scores.
pub fn add(a: i32, b: i32) -> i32 {
    a + b
}
~~~
Since Rust 1.74 the same rules can live in Cargo.toml under «[lints.rust]» and «[lints.clippy]», shared across a workspace. Declare your minimum supported Rust version with «rust-version = "1.80"» in «[package]».

### Tests that guard data
~~~rust
#[cfg(test)]
mod tests {
    #[test]
    fn opening_book_is_sorted() {
        let book = ["a3", "b3", "c4", "d4", "e4"];
        assert!(book.windows(2).all(|w| w[0] <= w[1]));
    }
}
~~~
Keep CI fast (caching, «cargo check» before slow jobs) so people never feel tempted to skip it.`,
        m: ['Running cargo fmt (which rewrites) in CI instead of cargo fmt --check.', 'Letting clippy warnings pile up because CI does not use -D warnings.', 'Testing only on the newest toolchain while promising an older MSRV.'],
        s: 'CI runs cargo fmt --check, cargo clippy -- -D warnings, cargo test and cargo doc on every change; lint policy lives in #![…] attributes or [lints] in Cargo.toml; rust-version declares the MSRV.',
        p: { task: 'Add a CI workflow to a Rust project that runs fmt --check, clippy with -D warnings and tests on ubuntu-latest and windows-latest. Break formatting on purpose and watch the job fail.' },
        q: [
          { k: 'mc', q: 'What does cargo fmt --check do?', o: ['Fails if any file is not formatted, without changing files', 'Formats every file', 'Checks types', 'Runs clippy'], a: 0, e: '--check is meant for CI.' },
          { k: 'mc', q: 'Why pass -D warnings to clippy in CI?', o: ['So any warning fails the build', 'To hide warnings', 'To speed clippy up', 'To enable debug output'], a: 0, e: '-D means deny: warnings become errors.' },
          { k: 'mc', q: 'What does rust-version = "1.80" in Cargo.toml declare?', o: ['The minimum supported Rust version (MSRV)', 'The crate\'s own version', 'The edition', 'The newest Rust it supports'], a: 0, e: 'Cargo refuses to build with an older compiler and says why.' },
          {
            k: 'out',
            code: R`let v = [1, 3, 2];
let ok = v.windows(2).all(|w| w[0] <= w[1]);
let pairs = v.windows(2).count();
println!("{ok} {pairs}");`,
            o: ['false 2', 'true 2', 'false 3', 'true 3'],
            a: 0,
            e: 'The windows are [1, 3] and [3, 2]; the second is out of order.'
          },
          { k: 'fill', q: 'Fail CI when the code is not formatted.', code: 'cargo fmt --all ___', a: ['--check'], e: '--check reports differences and exits with an error.' },
          {
            k: 'bug',
            code: R`#![forbid(unsafe_code)]

pub fn first(v: &[u8]) -> u8 {
    unsafe { *v.get_unchecked(0) }
}`,
            a: 4,
            e: 'The crate forbids unsafe code, so this does not compile (and it would be undefined behaviour on an empty slice anyway).',
            fix: '    v[0]'
          }
        ]
      },
      {
        t: 'Security and the supply chain',
        b: R`
Safe Rust removes whole classes of security bugs: buffer overflows, use-after-free and data races. It does **not** stop logic errors, injection, leaked secrets or a malicious dependency.

### Treat input as hostile
A panic on bad input lets anyone crash your server (denial of service). Validate instead:
~~~rust
fn parse_move(input: &str) -> Result<(u8, u8), String> {
    let bytes = input.as_bytes();
    if bytes.len() != 4 {
        return Err(format!("expected 4 characters, got {}", bytes.len()));
    }
    let square = |f: u8, r: u8| -> Result<u8, String> {
        if (b'a'..=b'h').contains(&f) && (b'1'..=b'8').contains(&r) {
            Ok((r - b'1') * 8 + (f - b'a'))
        } else {
            Err(String::from("square out of range"))
        }
    };
    Ok((square(bytes[0], bytes[1])?, square(bytes[2], bytes[3])?))
}

fn main() {
    println!("{:?}", parse_move("e2e4"));   // Ok((12, 28))
    println!("{:?}", parse_move("e2"));     // Err("expected 4 characters, got 2")
    println!("{:?}", parse_move("z9e4"));   // Err("square out of range")
}
~~~

### Integer overflow in release builds
Release builds **wrap** on overflow by default instead of panicking. When numbers come from users, use checked arithmetic:
~~~rust
fn total_seconds(minutes: u32, increment: u32, moves: u32) -> Option<u32> {
    let base = minutes.checked_mul(60)?;
    let extra = increment.checked_mul(moves)?;
    base.checked_add(extra)
}

fn main() {
    println!("{:?}", total_seconds(5, 3, 40));         // Some(420)
    println!("{:?}", total_seconds(u32::MAX, 0, 0));   // None, not a silent wrap
}
~~~
(You can also set «overflow-checks = true» under «[profile.release]».)

### The supply chain
~~~bash
cargo install cargo-audit
cargo audit              # check Cargo.lock against the RustSec advisory database
cargo install cargo-deny
cargo deny init          # create deny.toml
cargo deny check         # advisories, licences, banned and duplicate crates
~~~
- Commit «Cargo.lock» and review dependency updates like code.
- Prefer fewer, well-maintained crates; check downloads, maintainers and «unsafe» use.
- Keep secrets out of the repository: read them from environment variables or a secret manager.
- Use parameterised queries (sqlx and diesel do this) — Rust does not prevent SQL injection.
- Fuzz parsers with «cargo fuzz» (cargo-fuzz, on nightly) and run unsafe code under Miri.
- Add «#![forbid(unsafe_code)]» to crates that do not need unsafe.`,
        m: ['Believing "memory-safe" means "secure": logic bugs and injection still happen.', 'unwrap() or indexing on untrusted input, turning bad requests into crashes.', 'Adding dependencies without checking them, and never running cargo audit.', 'Forgetting that release builds wrap on integer overflow.'],
        s: 'Safe Rust prevents memory bugs but not logic flaws; validate untrusted input without panicking, use checked arithmetic, audit dependencies with cargo audit and cargo deny, keep secrets out of code, fuzz parsers and forbid unsafe where possible.',
        p: { task: 'Harden a function that parses "minutes+increment" (like "5+3") from a web request: it must never panic, must reject values above 180 minutes, and must use checked arithmetic. Then run cargo audit on the project.' },
        q: [
          { k: 'mc', q: 'What does cargo audit check?', o: ['Dependencies in Cargo.lock against the RustSec advisory database', 'Formatting', 'Unsafe blocks in your own code', 'Test coverage'], a: 0, e: 'It reports crates with known vulnerabilities.' },
          { k: 'mc', q: 'By default, what happens on integer overflow in a release build?', o: ['The value wraps around silently', 'The program panics', 'It becomes a bigger type', 'Compilation fails'], a: 0, e: 'Overflow checks are on in debug builds and off in release builds unless you enable them.' },
          { k: 'mc', q: 'Does safe Rust prevent SQL injection?', o: ['No — use parameterised queries', 'Yes, always', 'Only with unsafe', 'Only in release builds'], a: 0, e: 'Memory safety says nothing about how you build query strings.' },
          {
            k: 'out',
            code: R`let a: u8 = 200;
let b: u8 = 100;
println!("{:?} {:?}", a.checked_add(b), a.checked_sub(b));`,
            o: ['None Some(100)', 'Some(300) Some(100)', 'Some(44) Some(100)', 'panic'],
            a: 0,
            e: '300 does not fit in a u8, so checked_add gives None; 200 - 100 fits.'
          },
          { k: 'fill', q: 'Scan your dependencies for known vulnerabilities.', code: 'cargo ___', a: ['audit'], e: 'cargo audit uses the RustSec advisory database.' },
          {
            k: 'bug',
            code: R`fn handle(input: &str) -> u32 {
    let parts: Vec<&str> = input.split(':').collect();
    parts[1].parse().unwrap_or(0)
}`,
            a: 3,
            e: 'Input without a colon has only one part, so parts[1] panics: any client can crash the server.',
            fix: '    parts.get(1).and_then(|p| p.parse().ok()).unwrap_or(0)'
          }
        ]
      },
      {
        t: 'Code review and shipping',
        b: R`
### Review checklist
- Unnecessary clones or allocations?
- Error handling: no stray unwraps; errors carry context?
- Public API: borrowed inputs, documented, minimal?
- unsafe justified with SAFETY comments?
- Tests including edge cases; clippy clean?

### A review in practice
Before review — it works, but it takes an owned String, clones it, panics on a missing file and keeps empty lines:
~~~rust
pub fn load(path: String) -> Vec<String> {
    let text = std::fs::read_to_string(path.clone()).unwrap();
    text.lines().map(|l| l.to_string()).collect()
}
~~~
After review — borrowed input, errors returned to the caller, documented:
~~~rust
use std::fs;
use std::io;
use std::path::Path;

/// Reads a PGN file and returns its non-empty lines.
pub fn load(path: &Path) -> io::Result<Vec<String>> {
    let text = fs::read_to_string(path)?;
    Ok(text.lines().filter(|l| !l.is_empty()).map(String::from).collect())
}
~~~
Good review comments are specific and kind: "This unwrap will crash on a missing file; could we return io::Result?" beats "bad error handling".

### Shipping
~~~bash
cargo build --release
cargo test --all-features
cargo publish          # to crates.io (libraries)
cargo install --path . # install a CLI locally
~~~
Rust binaries are self-contained; cross-compile with «cross» or «cargo-zigbuild». Rust also compiles to **WebAssembly** («wasm-pack»), so it can run in browsers — chess engines often do exactly that!

### A CLI with clap
~~~rust
use clap::Parser;

/// Count the moves in a PGN file.
#[derive(Parser)]
#[command(version, about)]
struct Args {
    /// Path to the PGN file
    path: std::path::PathBuf,
    /// Only count captures
    #[arg(long)]
    captures: bool,
}

fn main() {
    let args = Args::parse();
    println!("{} {}", args.path.display(), args.captures);
}
~~~
«cargo add clap --features derive» adds it; «--help» and «--version» come for free.

### Project idea
Build a chess move generator crate with perft tests, a CLI with «clap», and a WebAssembly build that a small web page calls to suggest moves.`,
        m: ['Publishing without docs or examples.', 'Semver-breaking changes in minor versions.', 'Shipping debug builds.', 'Review comments that criticise the person instead of the code.'],
        s: 'Review allocations, errors, API shape and unsafe; ship release builds, publish crates, cross-compile and target WebAssembly.',
        q: [
          { k: 'mc', q: 'Where are Rust libraries published?', o: ['crates.io', 'npm', 'PyPI', 'NuGet'], a: 0, e: 'crates.io.' },
          { k: 'mc', q: 'Which tool helps package Rust for WebAssembly on the web?', o: ['wasm-pack', 'clippy', 'rustfmt', 'cargo-audit'], a: 0, e: 'wasm-pack builds npm-ready packages.' },
          { k: 'mc', q: 'Which crate is popular for command-line argument parsing?', o: ['clap', 'tokio', 'rand', 'regex'], a: 0, e: 'clap.' },
          { k: 'fill', q: 'Upload your library to crates.io.', code: 'cargo ___', a: ['publish'], e: 'cargo publish packages and uploads the crate (after cargo login).' },
          {
            k: 'bug',
            code: R`fn main() {
    let path = String::from("games.pgn");
    let text = std::fs::read_to_string(path);
    println!("{} {}", path, text.is_ok());
}`,
            a: 3,
            e: 'Passing path by value moves it into read_to_string, so it cannot be printed afterwards. Lend it instead.',
            fix: '    let text = std::fs::read_to_string(&path);'
          },
          {
            k: 'out',
            code: R`let version = "1.4.2";
let parts: Vec<u32> = version.split('.').map(|p| p.parse().unwrap()).collect();
let next_minor = format!("{}.{}.0", parts[0], parts[1] + 1);
println!("{next_minor}");`,
            o: ['1.5.0', '1.4.3', '2.0.0', '1.5.2'],
            a: 0,
            e: 'A minor release bumps the middle number and resets the patch to 0.'
          }
        ],
        p: { task: 'Write the Cargo.toml for a CLI crate named chess-tools with clap as a dependency.' }
      },
      {
        t: 'The Rust ecosystem and community',
        b: R`
### How Rust is made
- The **Rust Project** (volunteers and company-funded engineers in teams for the compiler, language, libraries, Cargo and more) builds Rust in the open on GitHub. The **Rust Foundation** supports it financially and legally.
- Big changes go through **RFCs** (Requests for Comments), discussed in public.
- Three channels: **stable** (every six weeks), **beta** (the next stable) and **nightly** (experimental features behind «#![feature]»).
- **Editions** bundle opt-in changes. The 2024 edition (Rust 1.85) changed, among other things, how temporaries in «if let» and tail expressions are dropped, made «extern» blocks require «unsafe», and reserved the «gen» keyword. «cargo fix --edition» migrates most code automatically.

### Crates you will meet everywhere
- **serde** (serialisation), **tokio** (async), **axum** (web servers), **reqwest** (HTTP), **sqlx** (databases)
- **clap** (CLIs), **rayon** (data parallelism), **anyhow** / **thiserror** (errors), **tracing** (logging)
- **bevy** (games), **embedded-hal** (microcontrollers), **wasm-bindgen** (WebAssembly)

Every crate on crates.io gets documentation on **docs.rs** automatically.

~~~rust
use tracing::{info, warn};

fn main() {
    tracing_subscriber::fmt::init();      // print events to the terminal
    info!(depth = 12, "search started");
    warn!("time is running low");
}
~~~

~~~rust
use rayon::prelude::*;

fn main() {
    let positions: Vec<u64> = (1..=1_000_000).collect();
    let total: u64 = positions.par_iter().map(|p| p % 7).sum();   // runs on all cores
    println!("{total}");                                          // 2999998
}
~~~

### Learning and community
- *The Rust Programming Language* ("the book"), *Rust by Example* and **Rustlings** exercises — all free.
- The users forum (users.rust-lang.org), the official Discord and Zulip, and the newsletter *This Week in Rust*.
- RustConf, RustNation UK, EuroRust and local meetups.

### An honest look at jobs
Rust has topped Stack Overflow's "most admired language" survey for years, and companies use it for infrastructure, cloud services, databases, browsers, security tools, embedded systems and blockchains. There are still fewer Rust jobs than Java, Python or JavaScript jobs, and many ask for systems experience. Rust skills combine well with C++, Go or cloud work.`,
        m: ['Using nightly-only features in a library meant for stable users.', 'Assuming every crate is maintained: check recent releases and open issues.', 'Learning alone: the forum and Discord are friendly to beginners.'],
        s: 'Rust is built in the open through RFCs by the Rust Project, supported by the Rust Foundation, released on stable/beta/nightly channels with editions every few years; serde, tokio, axum, clap, rayon and friends form the core ecosystem, documented on docs.rs.',
        p: { task: 'Pick three crates from the list, read their docs.rs front page, and write a ten-line program using one of them. Then post a question or answer on users.rust-lang.org or the Rust Discord.' },
        q: [
          { k: 'mc', q: 'Where is the documentation for crates.io crates published automatically?', o: ['docs.rs', 'rust-lang.org/crates', 'GitHub Pages', 'crates.io/docs only for paid crates'], a: 0, e: 'docs.rs builds docs for every published crate version.' },
          { k: 'mc', q: 'What are Rust\'s three release channels?', o: ['stable, beta and nightly', 'alpha, beta and gold', 'LTS, current and edge', 'debug, release and test'], a: 0, e: 'Nightly becomes beta, beta becomes stable, every six weeks.' },
          { k: 'mc', q: 'How are major changes to Rust proposed and discussed?', o: ['Through public RFCs', 'By a single company in private', 'By vote on crates.io', 'They never change'], a: 0, e: 'RFCs are discussed openly on GitHub before acceptance.' },
          {
            k: 'out',
            code: R`let editions = [2015, 2018, 2021, 2024];
let gaps: Vec<i32> = editions.windows(2).map(|w| w[1] - w[0]).collect();
println!("{:?}", gaps);`,
            o: ['[3, 3, 3]', '[2018, 2021, 2024]', '[3, 3]', '[9]'],
            a: 0,
            e: 'Three windows, each three years apart.'
          },
          { k: 'fill', q: 'Opt in to the newest edition in Cargo.toml.', code: 'edition = "___"', a: ['2024'], e: 'The 2024 edition was stabilised in Rust 1.85.' },
          {
            k: 'bug',
            code: R`use rayon::ThreadPool;

fn main() {
    let v: Vec<u64> = (1..=100).collect();
    let s: u64 = v.par_iter().sum();
    println!("{s}");
}`,
            a: 1,
            e: 'par_iter comes from a trait that must be in scope; rayon exports it through its prelude.',
            fix: 'use rayon::prelude::*;'
          }
        ]
      },
      {
        t: 'Interview preparation',
        b: R`
Topics you should explain clearly:
- Ownership, borrowing and lifetimes (with small examples).
- «String» vs «&str»; «Vec<T>» vs «&[T]».
- «Box», «Rc», «Arc», «RefCell», «Mutex»: when to use each.
- Traits vs generics vs trait objects.
- «Option» and «Result», and the «?» operator.
- «Send» / «Sync»; why Rust prevents data races.
- Zero-cost abstractions and monomorphisation.

~~~rust
// Two Sum in O(n)
use std::collections::HashMap;
fn two_sum(nums: &[i32], target: i32) -> Option<(usize, usize)> {
    let mut seen = HashMap::new();
    for (i, &n) in nums.iter().enumerate() {
        if let Some(&j) = seen.get(&(target - n)) { return Some((j, i)); }
        seen.insert(n, i);
    }
    None
}
~~~
Talk about ownership choices as you code: "I borrow the slice because I do not need to own it."

### Another classic, narrated
~~~rust
// Is the text a palindrome, ignoring case and spaces? O(n) time, O(n) extra space.
fn is_palindrome(s: &str) -> bool {
    let letters: Vec<char> = s
        .chars()
        .filter(|c| c.is_alphanumeric())
        .map(|c| c.to_ascii_lowercase())
        .collect();
    letters.iter().eq(letters.iter().rev())
}

fn main() {
    println!("{}", is_palindrome("Never odd or even"));   // true
    println!("{}", is_palindrome("Checkmate"));           // false
}
~~~
Say out loud: "I take &str so callers can pass literals or Strings; I collect into a Vec<char> because UTF-8 text cannot be indexed backwards by byte."`,
        m: ['Saying Rust has a garbage collector.', 'Confusing Rc (single-thread) and Arc (multi-thread).', 'Not explaining why a borrow error happens.'],
        s: 'Explain ownership, borrowing, lifetimes, smart pointers, traits and error handling — and narrate your ownership decisions.',
        q: [
          { k: 'mc', q: 'Does Rust use a garbage collector?', o: ['No — ownership frees memory deterministically', 'Yes, a tracing GC', 'Only for Strings', 'Only in debug mode'], a: 0, e: 'Values are dropped when their owner goes out of scope.' },
          { k: 'mc', q: 'RefCell gives…', o: ['Interior mutability with runtime borrow checks', 'Thread safety', 'Heap allocation only', 'Faster code'], a: 0, e: 'Borrow rules enforced at runtime (panics on violation).' },
          { k: 'mc', q: 'Monomorphisation means…', o: ['Generic code is compiled separately for each concrete type', 'Only one type is allowed', 'Types are erased', 'Using dyn'], a: 0, e: 'That is why generics are zero-cost.' },
          {
            k: 'out',
            code: R`use std::collections::HashMap;

fn two_sum(nums: &[i32], target: i32) -> Option<(usize, usize)> {
    let mut seen = HashMap::new();
    for (i, &n) in nums.iter().enumerate() {
        if let Some(&j) = seen.get(&(target - n)) { return Some((j, i)); }
        seen.insert(n, i);
    }
    None
}

fn main() {
    println!("{:?}", two_sum(&[2, 7, 11, 15], 9));
}`,
            o: ['Some((0, 1))', 'Some((1, 0))', 'None', 'Some((2, 7))'],
            a: 0,
            e: 'At i = 1 (value 7), 9 - 7 = 2 was seen at index 0.'
          },
          { k: 'fill', q: 'Complete the return type so it borrows from the inputs.', code: "fn longest<'a>(a: &'a str, b: &'a str) -> ___ str", a: ["&'a"], e: 'The result lives as long as the shorter-lived of the two inputs.' },
          {
            k: 'bug',
            code: R`use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let total = Arc::new(Mutex::new(0));
    let t = Arc::clone(&total);
    let h = thread::spawn(move || *t.lock().unwrap() += 1);
    h.join().unwrap();
    println!("{}", total.lock().unwrap() + 1);
}`,
            a: 9,
            e: 'lock().unwrap() gives a MutexGuard, which cannot be added to a number. Dereference it to reach the i32.',
            fix: '    println!("{}", *total.lock().unwrap() + 1);'
          }
        ],
        p: { task: 'Explain out loud why «let s2 = s1;» invalidates s1 for a String but not for an i32.' }
      },
      {
        t: 'Capstone: a chess move-validator crate',
        b: R`
Time to rule the board. Build a real, published-quality crate that brings together everything from Pawn to King.

### The plan
1. **Workspace** with «chess-core» (library), «chess-cli» (binary using clap) and later «chess-wasm».
2. **Core types**: Colour, Kind, Piece, Square, Board, Move. Private fields, «FromStr» and «Display» for squares and moves.
3. **Move generation** for every piece, then checks, castling, en passant and promotion.
4. **Perft tests**: count all legal move sequences to a depth and compare with known values. From the starting position: 20, 400, 8902 and 197281 for depths 1 to 4.
5. **Benchmarks** with criterion; a flame graph of perft(5).
6. **Quality**: docs with examples, clippy clean, CI, cargo audit.
7. **Ship**: publish to crates.io (or keep it private), and build for the browser with «wasm-pack build --target web».

### Step 1: core types
~~~rust
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Colour { White, Black }

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Kind { Pawn, Knight, Bishop, Rook, Queen, King }

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Piece { pub colour: Colour, pub kind: Kind }

pub struct Board {
    squares: [Option<Piece>; 64],     // index = rank * 8 + file; a1 = 0, h8 = 63
}

impl Board {
    pub fn empty() -> Self {
        Board { squares: [None; 64] }
    }

    pub fn put(&mut self, sq: usize, piece: Piece) {
        self.squares[sq] = Some(piece);
    }

    pub fn knight_targets(&self, sq: usize) -> Vec<usize> {
        let (f, r) = ((sq % 8) as i32, (sq / 8) as i32);
        let jumps = [(1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2)];
        jumps
            .iter()
            .map(|(df, dr)| (f + df, r + dr))
            .filter(|(nf, nr)| (0..8).contains(nf) && (0..8).contains(nr))
            .map(|(nf, nr)| (nr * 8 + nf) as usize)
            .collect()
    }
}
~~~

### Step 2: tests first
~~~rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn knight_in_corner_has_two_moves() {
        let board = Board::empty();
        let mut targets = board.knight_targets(0);     // a1
        targets.sort();
        assert_eq!(targets, vec![10, 17]);            // c2 and b3
    }

    #[test]
    fn knight_in_centre_has_eight_moves() {
        assert_eq!(Board::empty().knight_targets(27).len(), 8);   // d4
    }
}
~~~

### Stretch goals
- Replace the array with **bitboards** («u64» per piece type) and compare perft speed with criterion.
- Parse FEN strings and PGN files.
- Search with alpha-beta and a transposition table («HashMap» from position hash to score).
- Run perft in parallel with rayon.

Put the finished project on GitHub with a README, CI badge and docs. It is the kind of portfolio piece that interviewers love to discuss.`,
        m: ['Starting with search and evaluation before move generation is proven correct by perft.', 'Building everything in one giant main.rs instead of a library plus thin binaries.', 'Skipping tests because "it seems to play fine".'],
        s: 'The capstone is a workspace with a documented chess-core library, a clap CLI and a WebAssembly build, proven by perft tests (20, 400, 8902, 197281), measured with criterion, kept clean by CI and shipped with cargo publish or wasm-pack.',
        p: { task: 'Create the chess-core library with the types above, add king_targets alongside knight_targets, and write tests for a king in the corner (3 moves) and in the centre (8 moves). Then set up CI and publish the docs with cargo doc.' },
        q: [
          { k: 'mc', q: 'What is perft used for?', o: ['Counting all move sequences to a depth to verify a move generator', 'Measuring memory use', 'Formatting PGN files', 'Choosing the best move'], a: 0, e: 'Known perft values expose any missing or illegal moves.' },
          { k: 'mc', q: 'Where should the chess logic live in the workspace?', o: ['In the library crate, with thin binaries on top', 'In main.rs of the CLI', 'In build.rs', 'In the CI workflow'], a: 0, e: 'A library can be reused by the CLI, the WebAssembly build and tests.' },
          { k: 'mc', q: 'How many legal moves does White have in the starting position?', o: ['20', '16', '32', '40'], a: 0, e: '16 pawn moves plus 4 knight moves: perft(1) = 20.' },
          {
            k: 'out',
            code: R`fn index(file: usize, rank: usize) -> usize { rank * 8 + file }

fn main() {
    let e4 = index(4, 3);
    println!("{} {} {}", e4, e4 % 8, e4 / 8);
}`,
            o: ['28 4 3', '35 3 4', '28 3 4', '12 4 1'],
            a: 0,
            e: 'e is file 4 and rank 4 is index 3, so 3 * 8 + 4 = 28; % 8 and / 8 recover them.'
          },
          { k: 'fill', q: 'One slot per square.', code: 'squares: [Option<Piece>; ___],', a: ['64'], e: 'A board has 8 × 8 = 64 squares.' },
          {
            k: 'bug',
            code: R`#[derive(Debug, Clone, PartialEq)]
pub struct Piece { pub kind: u8 }

pub struct Board { squares: [Option<Piece>; 64] }

impl Board {
    pub fn empty() -> Self { Board { squares: [None; 64] } }
}`,
            a: 1,
            e: '[None; 64] copies the value 64 times, so Option<Piece> must be Copy, which needs Piece to be Copy.',
            fix: '#[derive(Debug, Clone, Copy, PartialEq)]'
          }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'Which command type-checks fastest without producing a binary?', o: ['cargo check', 'cargo build --release', 'cargo run', 'cargo doc'], a: 0, e: 'cargo check skips code generation.' },
      { k: 'mc', q: 'Which is single-threaded reference counting?', o: ['Rc', 'Arc', 'Mutex', 'Box'], a: 0, e: 'Rc is not Send.' },
      {
        k: 'out',
        code: R`let names = ["Tal", "Carlsen"];
let n = names.iter().filter(|n| n.len() > 5).count();
println!("{n}");`,
        o: ['1', '2', '0', '7'],
        a: 0,
        e: 'Only "Carlsen" (7 letters) is longer than 5.'
      },
      { k: 'fill', q: 'Install the linter component with rustup.', code: 'rustup component add ___', a: ['clippy'], e: 'clippy is a rustup component; run it with cargo clippy.' },
      { k: 'mc', q: 'By Rust naming conventions, which method gives a cheap borrowed view?', o: ['as_str()', 'to_string()', 'into_string()', 'clone_str()'], a: 0, e: 'as_ borrows cheaply; to_ allocates; into_ consumes.' },
      {
        k: 'bug',
        code: R`fn main() {
    let budget: u8 = 10;
    let spent: u8 = 250;
    let left = budget - spent;
    println!("{left}");
}`,
        a: 4,
        e: '10 - 250 overflows a u8 (here even rejected at compile time). Saturating subtraction stops at 0.',
        fix: '    let left = budget.saturating_sub(spent);'
      },
      { k: 'mc', q: 'Which set of checks belongs in a basic Rust CI pipeline?', o: ['cargo fmt --check, cargo clippy -- -D warnings, cargo test', 'cargo run only', 'cargo publish on every push', 'rustup update only'], a: 0, e: 'Formatting, lints and tests on every change.' },
      { k: 'fill', q: 'Make every clippy warning fail the CI job.', code: 'cargo clippy --all-targets -- -D ___', a: ['warnings'], e: '-D warnings denies all warnings.' },
      { k: 'mc', q: 'Besides security advisories, what does cargo deny check?', o: ['Licences, banned crates, duplicate versions and crate sources', 'Code formatting', 'Test coverage', 'Spelling in comments'], a: 0, e: 'It enforces a dependency policy written in deny.toml.' },
      {
        k: 'out',
        code: R`let current = (1, 4, 2);
let candidate = (1, 10, 0);
println!("{}", candidate > current);`,
        o: ['true', 'false', 'Error', '(1, 10, 0)'],
        a: 0,
        e: 'Tuples compare element by element: 1 equals 1, then 10 > 4 decides it.'
      },
      { k: 'mc', q: 'Which Rust version stabilised the 2024 edition?', o: ['1.85', '1.0', '1.56', '2.0'], a: 0, e: 'Rust 1.85 (February 2025) shipped the 2024 edition.' },
      {
        k: 'out',
        code: R`fn is_pal(s: &str) -> bool {
    let c: Vec<char> = s.chars().collect();
    c.iter().eq(c.iter().rev())
}

fn main() {
    println!("{} {}", is_pal("level"), is_pal("rook"));
}`,
        o: ['true false', 'false false', 'true true', 'false true'],
        a: 0,
        e: '"level" reads the same backwards; "rook" does not.'
      },
      { k: 'mc', q: 'Several threads must read the same configuration. Which type fits best?', o: ['Arc<Config>', 'Rc<Config>', 'Box<Config>', 'RefCell<Config>'], a: 0, e: 'Arc shares ownership across threads; read-only data needs no Mutex.' },
      {
        k: 'bug',
        code: R`pub fn knight_targets(sq: usize) -> Vec<usize> {
    let (f, r) = ((sq % 8) as i32, (sq / 8) as i32);
    let jumps = [(1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2)];
    jumps.iter()
        .map(|(df, dr)| (f + df, r + dr))
        .filter(|(nf, nr)| (0..=8).contains(nf) && (0..8).contains(nr))
        .map(|(nf, nr)| (nr * 8 + nf) as usize)
        .collect()
}`,
        a: 6,
        e: '0..=8 lets file 8 through, which wraps onto the next rank and creates illegal targets. Files are 0 to 7.',
        fix: '        .filter(|(nf, nr)| (0..8).contains(nf) && (0..8).contains(nr))'
      },
      { k: 'mc', q: 'What is perft(2) from the starting position?', o: ['400', '20', '8902', '40'], a: 0, e: '20 White moves × 20 Black replies = 400.' }
    ]
  });
})();
