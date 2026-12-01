/* Rust — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('rust', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Traits and generics',
        b: R`
**Traits** define shared behaviour (like interfaces).

~~~rust
trait Piece {
    fn value(&self) -> u32;
    fn symbol(&self) -> char;
    fn describe(&self) -> String {               // default method
        format!("{} worth {}", self.symbol(), self.value())
    }
}

struct Rook;
impl Piece for Rook {
    fn value(&self) -> u32 { 5 }
    fn symbol(&self) -> char { '♜' }
}

struct Knight;
impl Piece for Knight {
    fn value(&self) -> u32 { 3 }
    fn symbol(&self) -> char { '♞' }
}

// Static dispatch with generics (zero cost)
fn show<P: Piece>(p: &P) { println!("{}", p.describe()); }

// Dynamic dispatch with trait objects
fn total(pieces: &[Box<dyn Piece>]) -> u32 {
    pieces.iter().map(|p| p.value()).sum()
}

fn main() {
    show(&Rook);
    let army: Vec<Box<dyn Piece>> = vec![Box::new(Rook), Box::new(Knight)];
    println!("{}", total(&army));   // 8
}
~~~

Common standard traits: «Debug», «Clone», «PartialEq», «Display», «Iterator», «From/Into», «Default». Many can be derived with «#[derive(...)]».

### Generic functions with bounds
A **trait bound** says what a generic type must be able to do. Without «PartialOrd», the compiler would not let you compare with «>».
~~~rust
use std::fmt::Display;

fn largest<T: PartialOrd + Copy>(items: &[T]) -> T {
    let mut best = items[0];
    for &item in items {
        if item > best {
            best = item;
        }
    }
    best
}

fn announce(item: impl Display) -> String {     // short form of <T: Display>
    format!("Best: {item}")
}

fn main() {
    println!("{}", largest(&[3, 9, 5]));                    // 9
    println!("{}", largest(&[1.5, 0.5]));                   // 1.5
    println!("{}", announce(largest(&['a', 'q', 'c'])));    // Best: q
}
~~~
Long bound lists read better in a «where» clause: «fn f<T>(x: T) where T: Display + Clone».`,
        m: ['Using Box<dyn Trait> when generics would be simpler and faster.', 'Over-constraining generics with many bounds.', 'Forgetting that trait objects need the trait to be object-safe.', 'Comparing generic values without a PartialOrd bound.'],
        s: 'Traits define behaviour with optional defaults; generics with trait bounds give static dispatch; dyn Trait gives dynamic dispatch; derive common traits.',
        q: [
          { k: 'mc', q: 'What does «impl Piece for Rook» do?', o: ['Implements the Piece trait for Rook', 'Makes Rook inherit a class', 'Creates a Rook variable', 'Imports Piece'], a: 0, e: 'Trait implementation.' },
          { k: 'mc', q: 'Which uses dynamic dispatch?', o: ['Box<dyn Piece>', 'fn show<P: Piece>(p: &P)', 'impl Piece in argument position', 'A const fn'], a: 0, e: 'dyn uses a vtable at runtime.' },
          {
            k: 'fill',
            q: 'Derive debug printing for a struct.',
            code: R`#[derive(___)]
struct Square { file: u8, rank: u8 }`,
            a: ['Debug'],
            e: '#[derive(Debug)].'
          },
          {
            k: 'out',
            code: R`trait Speak {
    fn hi(&self) -> String { String::from("...") }
}
struct Pawn;
struct King;
impl Speak for Pawn {}
impl Speak for King {
    fn hi(&self) -> String { String::from("Check!") }
}

fn main() {
    println!("{} {}", Pawn.hi(), King.hi());
}`,
            o: ['... Check!', 'Check! Check!', '... ...', 'Error: Pawn has no hi'],
            a: 0,
            e: 'Pawn uses the default method; King overrides it.'
          },
          {
            k: 'bug',
            code: R`fn biggest<T>(a: T, b: T) -> T {
    if a > b { a } else { b }
}`,
            a: 1,
            e: 'Comparing with > needs the PartialOrd bound on T.',
            fix: 'fn biggest<T: PartialOrd>(a: T, b: T) -> T {'
          }
        ],
        p: { task: 'Implement Display for a Square struct so it prints like "e4".' }
      },
      {
        t: 'Implementing standard traits',
        b: R`
The standard library's traits are the shared language of Rust. Implement them and your types work with «println!», «==», «sort», «+», «into()» and thousands of crates.

### Display, From and Default
~~~rust
use std::fmt;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
struct Square {
    file: u8,   // 0 = a … 7 = h
    rank: u8,   // 0 = rank 1 … 7 = rank 8
}

impl fmt::Display for Square {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{}{}", (b'a' + self.file) as char, self.rank + 1)
    }
}

impl From<(u8, u8)> for Square {
    fn from((file, rank): (u8, u8)) -> Self {
        Square { file, rank }
    }
}

fn main() {
    let e4 = Square::from((4, 3));
    let a1: Square = (0u8, 0u8).into();             // Into comes free with From
    println!("{e4} {a1}");                           // e4 a1
    println!("{}", Square::default());              // a1 (both fields 0)
    println!("{}", e4 == Square { file: 4, rank: 3 });   // true
    let name = e4.to_string();                      // Display gives to_string()
    println!("{}", name.len());                     // 2
}
~~~

### Comparing and operators
Derived «PartialOrd»/«Ord» on an enum order the variants as written. Operators like «+» are traits in «std::ops»:
~~~rust
use std::ops::Add;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Material(i32);

impl Add for Material {
    type Output = Material;
    fn add(self, other: Material) -> Material {
        Material(self.0 + other.0)
    }
}

#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]
enum Piece { Pawn, Knight, Bishop, Rook, Queen }

fn main() {
    let total = Material(3) + Material(5);
    println!("{:?}", total);                        // Material(8)
    println!("{}", Piece::Queen > Piece::Rook);     // true (declared later)
    let mut hand = vec![Piece::Rook, Piece::Pawn, Piece::Queen];
    hand.sort();
    println!("{:?}", hand);                         // [Pawn, Rook, Queen]
}
~~~
Rule of thumb: derive «Debug» on almost everything; add «Clone», «PartialEq», «Eq», «Hash», «Default» when they make sense; write «Display» by hand for user-facing text.`,
        m: ['Printing inside fmt with println! instead of writing to the formatter with write!.', 'Implementing Into directly — implement From and get Into for free.', 'Deriving Ord on a struct whose field order does not match the order you want.'],
        s: 'Implement Display for {} and to_string, From for conversions (Into comes free), Default for starting values, derive PartialEq/Ord for comparisons, and std::ops traits like Add for operators.',
        p: { task: 'Give a Rating(u32) newtype a Display impl that prints "1500 Elo", a From<u32> impl, and an Add impl, then print Rating::from(1500) + Rating::from(25).' },
        q: [
          { k: 'mc', q: 'What do you get by implementing Display for a type?', o: ['{} printing and a to_string() method', 'Debug printing with {:?}', 'Sorting', 'Comparison with =='], a: 0, e: 'ToString is implemented automatically for every Display type.' },
          { k: 'mc', q: 'If you implement From<A> for B, what else do you get?', o: ['A.into() can produce a B', 'B can be printed', 'A becomes Copy', 'Nothing else'], a: 0, e: 'The standard library has a blanket impl of Into based on From.' },
          {
            k: 'out',
            code: R`#[derive(Debug, PartialEq, PartialOrd)]
enum Outcome { Loss, Draw, Win }

fn main() {
    println!("{}", Outcome::Win > Outcome::Draw);
    println!("{:?}", Outcome::Loss);
}`,
            o: ['true\nLoss', 'false\nLoss', 'true\n0', 'Error'],
            a: 0,
            e: 'Derived ordering follows declaration order, so Win > Draw; Debug prints the variant name.'
          },
          { k: 'fill', q: 'Make Square printable with {}.', code: R`impl fmt::___ for Square {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{}{}", self.file, self.rank)
    }
}`, a: ['Display'], e: 'fmt::Display controls {} formatting.' },
          {
            k: 'bug',
            code: R`use std::fmt;
struct Rating(u32);
impl fmt::Display for Rating {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        println!("{}", self.0)
    }
}`,
            a: 5,
            e: 'fmt must write into the formatter and return fmt::Result; println! returns ().',
            fix: '        write!(f, "{}", self.0)'
          }
        ]
      },
      {
        t: 'Closures and iterators in depth',
        b: R`
Rust borrows many ideas from **functional programming**: functions as values, and data pipelines instead of hand-written loops.

### Closures capture their surroundings
A **closure** is an anonymous function that can use variables from where it was created. Each closure implements one of three traits:
- «Fn» — only reads what it captured; can be called many times.
- «FnMut» — changes what it captured.
- «FnOnce» — consumes (moves out) what it captured; can be called once.
~~~rust
fn apply_twice<F: Fn(i32) -> i32>(f: F, x: i32) -> i32 {
    f(f(x))
}

fn make_bonus(points: i32) -> impl Fn(i32) -> i32 {
    move |rating| rating + points       // move: the closure owns points
}

fn main() {
    let double = |x: i32| x * 2;
    println!("{}", apply_twice(double, 5));    // 20

    let bonus = make_bonus(15);
    println!("{}", bonus(1500));               // 1515

    let mut count = 0;
    let mut tick = || count += 1;              // FnMut: it changes count
    tick();
    tick();
    println!("{count}");                       // 2
}
~~~

### Writing your own iterator
Implement «Iterator» (just «type Item» and «next») and you get «map», «filter», «sum» and every other adapter for free:
~~~rust
struct Counter {
    step: u32,
    max: u32,
}

impl Iterator for Counter {
    type Item = u32;
    fn next(&mut self) -> Option<u32> {
        if self.step >= self.max {
            return None;
        }
        self.step += 1;
        Some(self.step)
    }
}

fn main() {
    let evens: Vec<u32> = Counter { step: 0, max: 5 }.filter(|n| n % 2 == 0).collect();
    println!("{:?}", evens);                                   // [2, 4]
    let total: u32 = Counter { step: 0, max: 4 }.map(|n| n * n).sum();
    println!("{total}");                                       // 30
}
~~~
More adapters worth knowing: «fold», «zip», «take», «skip», «chain», «flat_map», «windows» (on slices), «any», «all», «position».`,
        m: ['Forgetting mut on a variable holding an FnMut closure.', 'Returning a closure that borrows a local variable instead of moving it in.', 'Writing long index-based loops where an iterator chain is clearer.'],
        s: 'Closures capture variables and implement Fn, FnMut or FnOnce; move transfers ownership into them; impl Fn returns closures; implementing Iterator (Item + next) unlocks every adapter.',
        p: { task: 'Write a struct Squares that iterates over the 64 square names a1, b1 … h8 by implementing Iterator, then print how many of them are on the e-file using filter and count.' },
        q: [
          { k: 'mc', q: 'A closure that changes a captured variable implements which trait?', o: ['FnMut', 'Fn', 'Copy', 'Display'], a: 0, e: 'Mutating captured state requires FnMut.' },
          { k: 'mc', q: 'What does the move keyword do on a closure?', o: ['Makes the closure take ownership of the variables it uses', 'Moves the closure to another thread automatically', 'Makes it run immediately', 'Makes it FnOnce'], a: 0, e: 'Captured variables are moved (or copied) into the closure.' },
          {
            k: 'out',
            code: R`let v = [1, 2, 3, 4];
let r = v.iter().fold(0, |acc, x| acc * 10 + x);
println!("{r}");`,
            o: ['1234', '10', '4321', '24'],
            a: 0,
            e: 'fold builds 1, 12, 123, then 1234.'
          },
          {
            k: 'out',
            code: R`let a = ["e4", "d4"];
let b = [1, 2];
let pairs: Vec<String> = a.iter().zip(b.iter()).map(|(m, n)| format!("{n}.{m}")).collect();
println!("{}", pairs.join(" "));`,
            o: ['1.e4 2.d4', 'e4.1 d4.2', '1.e4', '1.d4 2.e4'],
            a: 0,
            e: 'zip pairs the items in order: ("e4", 1) and ("d4", 2).'
          },
          { k: 'fill', q: 'Name the type an iterator produces.', code: R`impl Iterator for Counter {
    type ___ = u32;
    fn next(&mut self) -> Option<u32> { None }
}`, a: ['Item'], e: 'Every Iterator declares its associated type Item.' },
          {
            k: 'bug',
            code: R`fn main() {
    let mut total = 0;
    let add = |x: i32| total += x;
    add(5);
    println!("{total}");
}`,
            a: 3,
            e: 'add changes total, so it is FnMut, and calling an FnMut closure needs a mutable binding.',
            fix: '    let mut add = |x: i32| total += x;'
          }
        ]
      },
      {
        t: 'Modules, crates and testing',
        b: R`
~~~text
chess/
├── Cargo.toml
└── src/
    ├── main.rs
    ├── lib.rs
    └── elo.rs
~~~

~~~rust
// src/elo.rs
pub fn expected(a: f64, b: f64) -> f64 {
    1.0 / (1.0 + 10f64.powf((b - a) / 400.0))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn equal_ratings_give_half() {
        assert!((expected(1500.0, 1500.0) - 0.5).abs() < 1e-9);
    }

    #[test]
    #[should_panic]
    fn panics_example() { panic!("boom"); }
}

// src/lib.rs
pub mod elo;
~~~

- «pub» makes items public; everything is private by default.
- «pub mod elo;» in «lib.rs» tells Rust to load «src/elo.rs» as the module «elo».
- **Crates** are packages; add dependencies in «Cargo.toml» or with «cargo add serde».
- «cargo test» runs unit tests, integration tests (in «tests/») and **doc tests** (code in «///» comments!).
- «cargo doc --open» builds documentation.

### Using the library from the binary and from tests
A package can hold a library («lib.rs») and a binary («main.rs»). The binary uses the library through the package name, exactly as other crates would:
~~~rust
// src/main.rs
use chess::elo::expected;

fn main() {
    let p = expected(1600.0, 1400.0);
    println!("{:.2}", p);      // 0.76
}
~~~
~~~rust
// tests/elo_test.rs — an integration test sees only the public API
use chess::elo::expected;

#[test]
fn stronger_player_is_favourite() {
    assert!(expected(2000.0, 1500.0) > 0.5);
}
~~~`,
        m: ['Forgetting pub on items used from other modules.', 'Comparing floats with assert_eq!.', 'Putting everything in main.rs.'],
        s: 'Organise with mod and pub, publish/consume crates via Cargo, and test with #[test], integration tests and doc tests.',
        q: [
          { k: 'mc', q: 'What is the default visibility of Rust items?', o: ['Private', 'Public', 'Crate-wide', 'Protected'], a: 0, e: 'Use pub to expose.' },
          { k: 'mc', q: 'Which command runs unit, integration and doc tests?', o: ['cargo test', 'cargo run', 'cargo check', 'rustc --test-all'], a: 0, e: 'cargo test.' },
          { k: 'fill', q: 'Add the serde crate.', code: 'cargo ___ serde', a: ['add'], e: 'cargo add edits Cargo.toml.' },
          { k: 'fill', q: 'Mark a function as a unit test.', code: R`#[___]
fn adds_up() {
    assert_eq!(2 + 2, 4);
}`, a: ['test'], e: '#[test] tells cargo test to run the function.' },
          {
            k: 'bug',
            code: R`// src/lib.rs
mod elo;

// src/main.rs
use chess::elo::expected;`,
            a: 2,
            e: 'The elo module is private to the library, so main.rs cannot reach it. Declare it pub.',
            fix: 'pub mod elo;'
          }
        ],
        p: { task: 'Create an elo module with expected() and two #[test] functions.' }
      },
      {
        t: 'Cargo.toml, dependencies and workspaces',
        b: R`
Cargo is Rust's package manager and build tool. Its settings live in «Cargo.toml»:
~~~toml
[package]
name = "chess"
version = "0.1.0"
edition = "2021"

[dependencies]
regex = "1"
serde = { version = "1", features = ["derive"] }

[dev-dependencies]
criterion = "0.5"          # only for tests, examples and benchmarks

[features]
pgn = []                   # an optional feature, off by default
~~~

### Versions and Cargo.lock
Crates on **crates.io** follow **semantic versioning**. «regex = "1"» means "any 1.x version": Cargo will never jump to 2.0 by itself. «Cargo.lock» records the exact versions chosen, so every build is the same. Commit it for applications (and, today, for libraries too). «cargo update» moves to the newest compatible versions.

### Using a dependency
~~~rust
use regex::Regex;

fn main() {
    let square = Regex::new(r"^[a-h][1-8]$").unwrap();
    println!("{}", square.is_match("e4"));   // true
    println!("{}", square.is_match("z9"));   // false
}
~~~

### Features: optional code
~~~rust
// src/lib.rs
pub fn perft(depth: u32) -> u64 {
    if depth == 0 { 1 } else { 20 * perft(depth - 1) }   // toy numbers
}

#[cfg(feature = "pgn")]          // compiled only with --features pgn
pub mod pgn {
    pub fn header(event: &str) -> String {
        format!("[Event \"{event}\"]")
    }
}
~~~

### Handy commands
~~~bash
cargo add regex            # add a dependency
cargo tree                 # show the dependency tree
cargo update               # refresh Cargo.lock within semver limits
cargo build --features pgn
cargo run --release
~~~

### Workspaces
Several related crates (an engine, a CLI, a web server) can share one «Cargo.lock» and «target» folder in a **workspace**:
~~~toml
[workspace]
members = ["engine", "cli"]
resolver = "2"
~~~`,
        m: ['Using "*" as a version, which accepts breaking releases.', 'Putting test-only crates in [dependencies] instead of [dev-dependencies].', 'Deleting Cargo.lock to "fix" a build, which silently changes versions.'],
        s: 'Cargo.toml declares the package, dependencies (semver ranges from crates.io), dev-dependencies and features; Cargo.lock pins exact versions; cargo add/tree/update manage them; workspaces group related crates.',
        p: { task: 'Create a workspace with two members: engine (a library with pub fn best_move() -> &\'static str returning "e4") and cli (a binary that depends on engine with engine = { path = "../engine" } and prints the move).' },
        q: [
          { k: 'mc', q: 'What does regex = "1.2" in Cargo.toml allow?', o: ['Any semver-compatible version from 1.2.0 up to (not including) 2.0.0', 'Exactly 1.2.0', 'Any version at all', 'Only 1.2.x'], a: 0, e: 'Cargo uses caret requirements by default.' },
          { k: 'mc', q: 'What is Cargo.lock for?', o: ['Recording the exact dependency versions used', 'Locking the files against editing', 'Storing passwords for crates.io', 'Listing features'], a: 0, e: 'It makes builds reproducible.' },
          { k: 'mc', q: 'Where do crates used only by tests and benchmarks go?', o: ['[dev-dependencies]', '[dependencies]', '[features]', '[workspace]'], a: 0, e: 'dev-dependencies are not part of the normal build.' },
          {
            k: 'out',
            code: R`// run with: cargo run   (a debug build)
fn main() {
    if cfg!(debug_assertions) {
        println!("debug build");
    } else {
        println!("release build");
    }
}`,
            o: ['debug build', 'release build', 'Nothing', 'Error'],
            a: 0,
            e: 'debug_assertions is on in the default (debug) profile; cargo run --release would print the other line.'
          },
          { k: 'fill', q: 'Build with the optional pgn feature.', code: 'cargo build --___ pgn', a: ['features'], e: '--features turns on named features.' },
          {
            k: 'bug',
            code: R`[package]
name = "chess"
version = "0.1"
edition = "2021"`,
            a: 3,
            e: 'A package version must be full semver with three numbers.',
            fix: 'version = "0.1.0"'
          }
        ]
      },
      {
        t: 'Writing good tests',
        b: R`
Tests are your sparring partner: they find weaknesses before an opponent does. Rust's test framework is built in, so there is nothing to install.

### Unit tests
~~~rust
pub fn is_valid_square(s: &str) -> bool {
    let b = s.as_bytes();
    b.len() == 2 && (b'a'..=b'h').contains(&b[0]) && (b'1'..=b'8').contains(&b[1])
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_corners() {
        assert!(is_valid_square("a1"));
        assert!(is_valid_square("h8"));
    }

    #[test]
    fn rejects_bad_input() {
        for bad in ["", "i1", "a9", "e44", "E4"] {
            assert!(!is_valid_square(bad), "{bad} should be invalid");
        }
    }

    #[test]
    fn parse_works() -> Result<(), std::num::ParseIntError> {
        let n: u32 = "64".parse()?;     // a test may return Result and use ?
        assert_eq!(n, 8 * 8);
        Ok(())
    }
}
~~~
«#[cfg(test)]» means the module is compiled only for «cargo test», not in your real program.

### Doc tests
Examples in doc comments are run as tests, so documentation never goes stale:
~~~rust
/// Converts a 0-based file number into its letter.
///
/// ${"```"}
/// assert_eq!(chess::file_letter(4), 'e');
/// ${"```"}
pub fn file_letter(file: u8) -> char {
    (b'a' + file) as char
}
~~~

### Running tests
~~~bash
cargo test                       # everything
cargo test rejects               # only tests whose name contains "rejects"
cargo test -- --nocapture        # show println! output from passing tests
cargo test --doc                 # only doc tests
~~~
More tools: «#[should_panic(expected = "...")]» for code that must panic, «#[ignore]» for slow tests (run with «cargo test -- --ignored»), and «assert_ne!».

### What to test
Normal cases, edges (empty, first, last), and bad input. One idea per test, with a name that says what should happen.`,
        m: ['Testing only the happy path.', 'Using assert! on equality, which hides the two values; assert_eq! prints both on failure.', 'Forgetting use super::*; inside the tests module.', 'Tests that depend on each other or on run order (they run in parallel).'],
        s: 'Write #[test] functions in a #[cfg(test)] module, use assert!/assert_eq!/should_panic, let tests return Result, keep doc examples as doc tests, and filter or show output with cargo test options.',
        p: { task: 'Write fn knight_moves(file: i32, rank: i32) -> usize (legal knight moves on an empty board) and tests for a corner (2), an edge square and the centre (8).' },
        q: [
          { k: 'mc', q: 'What extra help does assert_eq!(a, b) give over assert!(a == b) when it fails?', o: ['It prints both values', 'It retries the test', 'It ignores the failure', 'It runs faster'], a: 0, e: 'The left and right values appear in the failure message.' },
          { k: 'mc', q: 'How do you see println! output from tests that pass?', o: ['cargo test -- --nocapture', 'cargo test --verbose-print', 'cargo run --tests', 'It is always shown'], a: 0, e: 'By default the harness captures output of passing tests.' },
          {
            k: 'out',
            code: R`fn double(n: i32) -> i32 { n * 2 }

fn main() {
    assert_eq!(double(2), 4);
    println!("passed");
    assert_eq!(double(3), 7);
    println!("never printed?");
}`,
            o: ['passed', 'passed\nnever printed?', 'never printed?', 'Nothing'],
            a: 0,
            e: 'The first assertion holds, so "passed" prints; the second fails (6 is not 7) and the program panics before the last line. The panic message goes to stderr.'
          },
          { k: 'fill', q: 'Require a specific panic message.', code: R`#[test]
#[should_panic(___ = "out of range")]
fn bad_square_panics() { square(9, 9); }`, a: ['expected'], e: 'expected checks that the panic message contains that text.' },
          {
            k: 'bug',
            code: R`pub fn value(p: char) -> u32 { if p == 'Q' { 9 } else { 0 } }

#[cfg(test)]
mod tests {
    #[test]
    fn queen_is_nine() {
        assert_eq!(value('Q'), 9);
    }
}`,
            a: 7,
            e: 'The tests module is a child module and cannot see value without a path (or use super::*;).',
            fix: "        assert_eq!(super::value('Q'), 9);"
          }
        ]
      },
      {
        t: 'Algorithms and lifetimes',
        b: R`
### Sorting and searching
~~~rust
let mut ratings = vec![2100, 1500, 2400, 1800];
ratings.sort();
println!("{:?}", ratings.binary_search(&1800));   // Ok(1)

#[derive(Debug)]
struct Player { name: String, rating: u32 }
let mut ps = vec![
    Player { name: "Ada".into(), rating: 2810 },
    Player { name: "Bo".into(), rating: 2765 },
];
ps.sort_by(|a, b| b.rating.cmp(&a.rating));       // descending
ps.sort_by_key(|p| p.name.clone());
~~~

### Lifetimes
Sometimes the compiler needs to know how long references live:
~~~rust
fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}
~~~
«'a» says "the result lives as long as both inputs". Most of the time lifetimes are inferred (**elision**).

### BFS knight distance
~~~rust
use std::collections::VecDeque;
fn knight_distance(from: (i32, i32), to: (i32, i32)) -> Option<u32> {
    let jumps = [(1,2),(2,1),(-1,2),(-2,1),(1,-2),(2,-1),(-1,-2),(-2,-1)];
    let mut seen = [[false; 8]; 8];
    let mut q = VecDeque::from([(from, 0)]);
    seen[from.0 as usize][from.1 as usize] = true;
    while let Some((sq, d)) = q.pop_front() {
        if sq == to { return Some(d); }
        for (df, dr) in jumps {
            let (f, r) = (sq.0 + df, sq.1 + dr);
            if (0..8).contains(&f) && (0..8).contains(&r) && !seen[f as usize][r as usize] {
                seen[f as usize][r as usize] = true;
                q.push_back(((f, r), d + 1));
            }
        }
    }
    None
}
~~~`,
        m: ['Sorting floats with sort() (f64 is not Ord) — use sort_by(|a, b| a.total_cmp(b)).', 'Adding explicit lifetimes everywhere when elision works.', 'Using Vec::remove(0) as a queue (O(n)) instead of VecDeque.'],
        s: 'sort, sort_by, binary_search and VecDeque cover classic algorithms; lifetimes describe how long references are valid.',
        q: [
          { k: 'mc', q: 'What does binary_search return when found?', o: ['Ok(index)', 'Some(index)', 'true', 'The value'], a: 0, e: 'Err(insert_pos) when missing.' },
          { k: 'mc', q: 'Which collection is an efficient FIFO queue?', o: ['VecDeque', 'Vec with remove(0)', 'HashMap', 'String'], a: 0, e: 'O(1) push_back/pop_front.' },
          { k: 'mc', q: 'Why can\'t you call .sort() on Vec<f64>?', o: ['f64 is not totally ordered (NaN)', 'Floats are immutable', 'Vec cannot hold f64', 'You can'], a: 0, e: 'Use total_cmp or partial_cmp.' },
          {
            k: 'out',
            code: R`let v = [10, 20, 30];
println!("{:?} {:?}", v.binary_search(&20), v.binary_search(&25));`,
            o: ['Ok(1) Err(2)', 'Ok(1) None', 'Some(1) None', 'Ok(2) Err(3)'],
            a: 0,
            e: '20 is at index 1; 25 is missing and would be inserted at index 2.'
          },
          {
            k: 'bug',
            code: R`fn longer(a: &str, b: &str) -> &str {
    if a.len() >= b.len() { a } else { b }
}`,
            a: 1,
            e: 'With two reference inputs, elision cannot tell which one the result borrows from; name a lifetime.',
            fix: "fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {"
          },
          { k: 'fill', q: 'Sort ratings from highest to lowest.', code: 'ratings.sort_by(|a, b| b.___(a));', a: ['cmp'], e: 'Comparing b with a reverses the natural order.' }
        ],
        p: { task: 'Call knight_distance((0,0), (7,7)) and print the result (Some(6)).' }
      },
      {
        t: 'Complexity and choosing collections',
        b: R`
**Big-O notation** describes how the work grows as the input grows. For n items:
- O(1): constant — the same speed for 10 or 10 million items.
- O(log n): halving each step, like binary search.
- O(n): one pass over the data.
- O(n log n): a good sort.
- O(n²): every item against every other item — fine for 100, painful for 1,000,000.

### Picking the right collection
- «Vec»: index and push O(1); «contains» and insert at the front O(n).
- «VecDeque»: push and pop at both ends O(1) — queues.
- «HashMap» / «HashSet»: insert and lookup O(1) on average, no order.
- «BTreeMap» / «BTreeSet»: O(log n), always sorted, good for ranges.
- «BinaryHeap»: O(log n) push and pop, always gives the largest first.

### From O(n²) to O(n)
~~~rust
use std::collections::HashSet;

fn has_repeat_slow(moves: &[&str]) -> bool {     // O(n²)
    for i in 0..moves.len() {
        for j in i + 1..moves.len() {
            if moves[i] == moves[j] {
                return true;
            }
        }
    }
    false
}

fn has_repeat_fast(moves: &[&str]) -> bool {     // O(n)
    let mut seen = HashSet::new();
    for m in moves {
        if !seen.insert(m) {     // insert returns false if it was already there
            return true;
        }
    }
    false
}

fn main() {
    let game = ["Nf3", "Nf6", "Ng1", "Ng8", "Nf3"];
    println!("{} {}", has_repeat_slow(&game), has_repeat_fast(&game));   // true true
}
~~~

### Priority queues
~~~rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;

fn main() {
    let mut best = BinaryHeap::new();          // a max-heap
    for score in [30, 90, 50] {
        best.push(score);
    }
    println!("{:?}", best.pop());               // Some(90)

    let mut soonest = BinaryHeap::new();       // Reverse makes it a min-heap
    for t in [30, 90, 50] {
        soonest.push(Reverse(t));
    }
    if let Some(Reverse(t)) = soonest.pop() {
        println!("{t}");                        // 30
    }
}
~~~
Engines use exactly these ideas: hash tables to remember positions, heaps to explore the most promising moves first.`,
        m: ['Calling Vec::contains inside a loop, turning O(n) into O(n²) — use a HashSet.', 'Using binary_search on data that is not sorted.', 'Picking HashMap when you need the keys in order.'],
        s: 'Big-O describes growth; choose Vec for sequences, VecDeque for queues, HashMap/HashSet for fast lookup, BTreeMap/BTreeSet for order, BinaryHeap for priorities, and replace nested loops with a set or map when you can.',
        p: { task: 'Given a Vec of 10,000 move strings, find the most frequent move using a HashMap<&str, usize> in O(n). Then print the five most frequent moves sorted by count.' },
        q: [
          { k: 'mc', q: 'What is the average cost of a lookup in a HashMap?', o: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], a: 0, e: 'Hashing jumps almost straight to the right slot.' },
          { k: 'mc', q: 'What is the complexity of slice::sort?', o: ['O(n log n)', 'O(n)', 'O(n²)', 'O(1)'], a: 0, e: 'Rust\'s stable sort is a merge-sort-style algorithm with O(n log n) worst case.' },
          { k: 'mc', q: 'Which collection always hands you the largest item next?', o: ['BinaryHeap', 'VecDeque', 'HashSet', 'Vec'], a: 0, e: 'BinaryHeap is a max-heap; wrap items in Reverse for a min-heap.' },
          {
            k: 'out',
            code: R`use std::collections::HashSet;
let mut seen = HashSet::new();
let a = seen.insert("e4");
let b = seen.insert("e4");
println!("{a} {b} {}", seen.len());`,
            o: ['true false 1', 'true true 2', 'false false 1', 'true true 1'],
            a: 0,
            e: 'The first insert adds the value; the second finds it already there and returns false.'
          },
          { k: 'fill', q: 'Create a max-heap.', code: 'let mut heap = std::collections::___::new();', a: ['BinaryHeap'], e: 'BinaryHeap pops the largest element first.' },
          {
            k: 'bug',
            code: R`fn main() {
    let ratings = vec![2100, 1500, 2400, 1800];
    match ratings.binary_search(&1800) {
        Ok(i) => println!("found at {i}"),
        Err(_) => println!("not found"),
    }
}`,
            a: 2,
            e: 'binary_search needs sorted data; on this unsorted Vec it reports "not found" even though 1800 is there.',
            fix: '    let ratings = vec![1500, 1800, 2100, 2400];'
          }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'What does lifetime elision mean?', o: ['The compiler infers common lifetime patterns', 'Lifetimes are removed at runtime', 'References live forever', 'Memory is leaked'], a: 0, e: 'You only annotate unusual cases.' },
      { k: 'mc', q: 'Generic functions with trait bounds use…', o: ['Static dispatch (monomorphisation)', 'Dynamic dispatch', 'Reflection', 'Garbage collection'], a: 0, e: 'A copy is compiled per concrete type.' },
      {
        k: 'out',
        code: R`fn pick<T: PartialOrd>(a: T, b: T) -> T { if a < b { a } else { b } }

fn main() {
    println!("{} {}", pick(4, 9), pick("rook", "bishop"));
}`,
        o: ['4 bishop', '9 rook', '4 rook', '9 bishop'],
        a: 0,
        e: 'pick returns the smaller value; "bishop" sorts before "rook".'
      },
      { k: 'fill', q: 'Allow two Squares to be compared with ==.', code: R`#[derive(Debug, ___)]
struct Square { file: u8, rank: u8 }`, a: ['PartialEq', 'PartialEq, Eq'], e: 'PartialEq provides == and !=.' },
      { k: 'mc', q: 'Which trait must your type implement to be printed with {}?', o: ['std::fmt::Display', 'std::fmt::Debug', 'Clone', 'ToOwned'], a: 0, e: 'Display is for user-facing output; Debug is for {:?}.' },
      {
        k: 'out',
        code: R`let words = ["pawn", "rook", "queen"];
let lens: Vec<usize> = words.iter().map(|w| w.len()).filter(|&n| n > 4).collect();
println!("{:?}", lens);`,
        o: ['[5]', '[4, 4, 5]', '[]', '["queen"]'],
        a: 0,
        e: 'The lengths are 4, 4 and 5; only 5 is greater than 4.'
      },
      { k: 'mc', q: 'Which closure trait can be called only once?', o: ['FnOnce', 'Fn', 'FnMut', 'Iterator'], a: 0, e: 'An FnOnce closure may move its captured values out when called.' },
      {
        k: 'bug',
        code: R`#[cfg(test)]
mod tests {
    use super::*;

    fn adds_two() {
        assert_eq!(2 + 2, 4);
    }
}`,
        a: 5,
        e: 'Without #[test], cargo test never runs the function, so the check silently does nothing.',
        fix: '    #[test] fn adds_two() {'
      },
      { k: 'mc', q: 'Which command prints the dependency tree of a project?', o: ['cargo tree', 'cargo deps', 'cargo list --all', 'rustup tree'], a: 0, e: 'cargo tree shows every dependency and why it is there.' },
      { k: 'fill', q: 'Refresh Cargo.lock to the newest semver-compatible versions.', code: 'cargo ___', a: ['update'], e: 'cargo update rewrites Cargo.lock within the ranges in Cargo.toml.' },
      { k: 'mc', q: 'Where do integration tests live in a Cargo package?', o: ['In the tests/ directory next to src/', 'In src/main.rs', 'In Cargo.toml', 'In target/'], a: 0, e: 'Each file in tests/ is compiled as its own crate that uses your public API.' },
      {
        k: 'out',
        code: R`let mut v = vec![("Bo", 2765), ("Ada", 2810), ("Cy", 2700)];
v.sort_by(|a, b| b.1.cmp(&a.1));
println!("{}", v[0].0);`,
        o: ['Ada', 'Bo', 'Cy', '2810'],
        a: 0,
        e: 'Sorting by rating, highest first, puts Ada (2810) at the front.'
      },
      {
        k: 'bug',
        code: R`fn main() {
    let mut scores = vec![0.5, 1.0, 0.0];
    scores.sort();
    println!("{:?}", scores);
}`,
        a: 3,
        e: 'f64 is not Ord because of NaN, so sort() does not compile. total_cmp gives a full ordering.',
        fix: '    scores.sort_by(|a, b| a.total_cmp(b));'
      },
      { k: 'mc', q: 'What does removing the first element of a Vec with n items cost?', o: ['O(n), because every other element shifts left', 'O(1)', 'O(log n)', 'O(n²)'], a: 0, e: 'Use VecDeque::pop_front for O(1).' },
      {
        k: 'out',
        code: R`use std::collections::BTreeSet;
let s: BTreeSet<i32> = [5, 1, 5, 3].into_iter().collect();
println!("{:?}", s);`,
        o: ['{1, 3, 5}', '{5, 1, 3}', '[1, 3, 5, 5]', '{1, 3, 5, 5}'],
        a: 0,
        e: 'A set drops the duplicate 5, and BTreeSet keeps its items sorted.'
      }
    ]
  });
})();
