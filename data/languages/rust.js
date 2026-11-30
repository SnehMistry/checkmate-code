/* Rust — full track (quiz-based). */
(function () {
  var R = String.raw;
  CC.registerTrack({
    id: 'rust', name: 'Rust', lang: 'rust',
    ranks: [
      /* ============ ♙ PAWN ============ */
      { title: 'First moves', lessons: [
        { t: 'Your first Rust program',
          b: R`
Rust is fast like C++ but **memory-safe**: its compiler refuses programs that could crash from dangling pointers or data races.

~~~rust
fn main() {
    println!("Hello, World!");
    println!("{} + {} = {}", 2, 3, 2 + 3);
    let name = "Ada";
    println!("Hi, {name}!");        // inline format arguments
}
~~~

«println!» ends with «!» because it is a **macro**, not a function.

### Cargo: Rust's build tool and package manager
~~~bash
cargo new hello_chess
cd hello_chess
cargo run          # compile + run
cargo build --release
~~~
Or use the free [Rust Playground](https://play.rust-lang.org/). Install Rust with «rustup» from rust-lang.org.`,
          m: ["Forgetting the «!» in println!.", "Missing semicolons at the end of statements.", "Fighting the compiler instead of reading its (excellent) error messages."],
          s: "Rust programs start at fn main, print with the println! macro using {} placeholders, and are built and run with Cargo.",
          q: [
            { k: 'out', code: R`let x = 4;
println!("e{}", x);
println!("{x}{x}");`, o: ['e4\n44', 'e 4\nxx', 'e4\n{x}{x}', 'Error'], a: 0, e: '{} and {x} are replaced by the value of x.' },
            { k: 'mc', q: 'Why does println! have an exclamation mark?', o: ['It is a macro', 'It is urgent', 'It returns a bool', 'It is unsafe'], a: 0, e: 'Macros are invoked with !.' },
            { k: 'fill', q: 'Create a new project with Cargo.', code: R`cargo ___ hello_chess`, a: ['new'], e: 'cargo new creates a project.' }
          ],
          p: { task: 'Open the Rust Playground and print your name and your rating with inline {} arguments.' } },

        { t: 'Variables, mutability and types',
          b: R`
Variables are **immutable by default**. Add «mut» to change them.

~~~rust
let rating = 1450;              // i32 inferred
let mut moves = 0;              // mutable
moves += 1;

let win_rate: f64 = 0.62;
let is_champion: bool = false;
let file: char = 'e';
let player: &str = "Ada";       // string slice
let owned: String = String::from("Ada");   // owned, growable string
const BOARD_SIZE: usize = 8;

// Shadowing: a new variable with the same name
let input = "1500";
let input: i32 = input.parse().unwrap();
println!("{}", input + 10);
~~~

### Integer types
«i8 i16 i32 i64 i128 isize» (signed) and «u8 … usize» (unsigned). «usize» is used for indexes and lengths. In debug builds, overflow **panics** instead of silently wrapping.

### Conversions are explicit
~~~rust
let a: i32 = 7;
let b: f64 = a as f64 / 2.0;   // 3.5
~~~`,
          m: ["Trying to change a variable without mut.", "Mixing i32 and f64 without «as».", "Using unwrap() on user input in real programs (it panics on bad input)."],
          s: "let creates immutable bindings, mut allows changes, shadowing re-declares, types are inferred or annotated, and conversions use «as».",
          q: [
            { k: 'mc', q: 'What happens with «let x = 5; x = 6;»?', o: ['Compile error: cannot assign twice to immutable variable', 'x becomes 6', 'Runtime panic', 'Warning only'], a: 0, e: 'Add mut to allow reassignment.' },
            { k: 'out', code: R`let x = 5;
let x = x * 2;
println!("{x}");`, o: ['10', '5', 'Error', '55'], a: 0, e: 'Shadowing creates a new x = 10.' },
            { k: 'bug', code: R`fn main() {
    let count = 0;
    count += 1;
    println!("{count}");
}`, a: 2, e: 'count must be declared mutable.', fix: '    let mut count = 0;' }
          ],
          p: { task: 'Declare a mutable rating, add 25 to it in a loop of 3 rounds and print it.' } },

        { t: 'Operators, strings and formatting',
          b: R`
~~~rust
let x = 17;
println!("{} {}", x / 5, x % 5);   // 3 2
let half = 7.0 / 2.0;              // 3.5

let piece = "queen";
println!("{}", piece.to_uppercase());   // QUEEN
println!("{}", piece.len());            // 5 (bytes)
println!("{}", piece.contains("ee"));   // true
println!("{}", &piece[1..3]);           // ue  (byte range)

let mut s = String::from("e4");
s.push_str(" e5");
s.push('!');
let joined = format!("{s} — {}", "Open Game");
println!("{joined}");

println!("{:>6}|{:<6}|{:^6}|", "r", "l", "c");   // alignment
println!("{:.2}", 3.14159);                      // 3.14
println!("{:?}", vec![1, 2, 3]);                 // debug format: [1, 2, 3]
~~~

### &str vs String
«&str» is a borrowed view of text; «String» owns its text and can grow. Functions usually take «&str» so they accept both.`,
          m: ["Indexing a string with s[0] — not allowed (UTF-8). Use .chars().nth(0).", "Slicing in the middle of a multi-byte character (panics).", "Forgetting {:?} for types that do not implement Display."],
          s: "Arithmetic and formatting via format!/println!; &str borrows text, String owns it; use {:?} for debug output.",
          q: [
            { k: 'out', code: R`let s = "knight";
println!("{}", &s[1..4]);`, o: ['nig', 'kni', 'nigh', 'Error'], a: 0, e: 'Byte range 1 up to (not including) 4.' },
            { k: 'mc', q: 'Which type owns growable text?', o: ['String', '&str', 'char', '&String'], a: 0, e: 'String is heap-allocated and owned.' },
            { k: 'fill', q: 'Print a Vec using the debug formatter.', code: R`println!("{___}", v);`, a: [':?'], e: '{:?} uses the Debug trait.' }
          ],
          p: { task: 'Build the string "Ada (2810)" with format! and print it.' } }
      ], exam: [
        { k: 'mc', q: 'Which integer type is used for indexing and lengths?', o: ['usize', 'i32', 'u8', 'f64'], a: 0, e: 'usize matches pointer size.' },
        { k: 'out', code: R`let a = 9;
let b = 2;
println!("{}", a / b);`, o: ['4', '4.5', '5', 'Error'], a: 0, e: 'Integer division truncates.' }
      ]},

      /* ============ ♘ KNIGHT ============ */
      { title: 'Control the board', lessons: [
        { t: 'Conditions and match',
          b: R`
~~~rust
let rating = 1350;
if rating >= 2000 {
    println!("Expert");
} else if rating >= 1200 {
    println!("Club player");
} else {
    println!("Beginner");
}

// if is an expression: it returns a value
let advice = if rating < 1000 { "learn tactics" } else { "study endgames" };

// match: exhaustive pattern matching
let piece = 'N';
let value = match piece {
    'P' => 1,
    'N' | 'B' => 3,
    'R' => 5,
    'Q' => 9,
    _ => 0,            // catch-all
};

let level = match rating {
    0..=999 => "beginner",
    1000..=1999 => "club",
    _ => "expert",
};
println!("{advice} {value} {level}");
~~~
«match» must cover **every** possible value — the compiler checks. That makes it a powerful safety tool.`,
          m: ["Parentheses around conditions (allowed but warned).", "Non-boolean conditions: «if 1 {}» is an error.", "Forgetting a match arm (compile error) — use _ when appropriate."],
          s: "if/else are expressions; match compares against patterns (values, ranges, alternatives) and must be exhaustive.",
          q: [
            { k: 'out', code: R`let n = 7;
let s = match n { 0..=4 => "low", 5..=9 => "mid", _ => "high" };
println!("{s}");`, o: ['mid', 'low', 'high', 'Error'], a: 0, e: '7 is in 5..=9.' },
            { k: 'mc', q: 'What must a match expression be?', o: ['Exhaustive', 'Sorted', 'Numeric', 'Recursive'], a: 0, e: 'Every possible value must be handled.' },
            { k: 'bug', code: R`let moves = 3;
if moves {
    println!("playing");
}`, a: 2, e: 'Rust conditions must be bool. Use moves > 0.', fix: 'if moves > 0 {' }
          ],
          p: { task: 'Use match to convert a result string ("1-0", "0-1", "1/2-1/2") into a message.' } },

        { t: 'Loops and iterators',
          b: R`
~~~rust
for i in 1..=3 {                  // 1, 2, 3 (inclusive range)
    println!("Move {i}");
}

let ratings = [1500, 1720, 1610];
let mut total = 0;
for r in ratings.iter() {
    total += r;
}
println!("{}", total / ratings.len() as i32);

let mut clock = 3;
while clock > 0 {
    println!("{clock}");
    clock -= 1;
}

let mut tries = 0;
let found = loop {                // loop can return a value with break
    tries += 1;
    if tries == 4 { break tries * 10; }
};
println!("{found}");              // 40
~~~

### Iterator adapters
~~~rust
let v = vec![3, 7, 1, 9];
let doubled: Vec<i32> = v.iter().map(|x| x * 2).collect();
let big: Vec<&i32> = v.iter().filter(|x| **x > 2).collect();
let sum: i32 = v.iter().sum();
println!("{doubled:?} {big:?} {sum}");
for (i, x) in v.iter().enumerate() { println!("{i}: {x}"); }
~~~
Iterators are **lazy** and compile down to code as fast as hand-written loops.`,
          m: ["Forgetting .collect() — iterator adapters do nothing until consumed.", "Confusing 1..3 (exclusive) and 1..=3 (inclusive).", "Fighting reference levels in closures (|x| vs |&x|)."],
          s: "for over ranges and iterators, while, and loop (which can return values); map/filter/sum/enumerate/collect build pipelines.",
          q: [
            { k: 'out', code: R`let s: i32 = (1..4).sum();
println!("{s}");`, o: ['6', '10', '3', '4'], a: 0, e: '1..4 is 1, 2, 3.' },
            { k: 'out', code: R`let v: Vec<i32> = (1..=5).filter(|n| n % 2 == 1).collect();
println!("{:?}", v);`, o: ['[1, 3, 5]', '[2, 4]', '[1, 2, 3, 4, 5]', '[1, 3]'], a: 0, e: 'Odd numbers from 1 to 5.' },
            { k: 'mc', q: 'Which loop keyword can return a value via break?', o: ['loop', 'for', 'while', 'match'], a: 0, e: 'break value; in a loop.' }
          ],
          p: { task: 'Print a1 … h1 by iterating over "abcdefgh".chars().' } },

        { t: 'Functions',
          b: R`
~~~rust
fn piece_value(p: char) -> u32 {
    match p {
        'P' => 1,
        'N' | 'B' => 3,
        'R' => 5,
        'Q' => 9,
        _ => 0,
    }                       // no semicolon: this expression is the return value
}

fn is_light_square(file: u8, rank: u8) -> bool {
    (file + rank) % 2 == 1
}

fn divide(a: f64, b: f64) -> Option<f64> {
    if b == 0.0 { None } else { Some(a / b) }
}

fn main() {
    println!("{}", piece_value('R'));
    println!("{}", is_light_square(1, 1));
    match divide(9.0, 3.0) {
        Some(q) => println!("{q}"),
        None => println!("undefined"),
    }
    let add = |a: i32, b: i32| a + b;     // closure
    println!("{}", add(2, 3));
}
~~~

Parameter types are required; return types use «->». The last expression without a semicolon is returned (or use «return» early).`,
          m: ["Adding a semicolon to the final expression, which returns () instead.", "Omitting parameter types.", "Returning references to local variables (the borrow checker stops you)."],
          s: "fn declares functions with typed parameters and -> return types; the final expression is returned; Option models optional results; closures use |args|.",
          q: [
            { k: 'bug', code: R`fn square(n: i32) -> i32 {
    n * n;
}`, a: 2, e: 'The semicolon turns the expression into a statement, so the function returns () instead of i32.', fix: '    n * n' },
            { k: 'out', code: R`fn f(x: i32) -> i32 { if x > 0 { x } else { -x } }
println!("{}", f(-4));`, o: ['4', '-4', '0', 'Error'], a: 0, e: 'It returns the absolute value.' },
            { k: 'mc', q: 'Which type represents "maybe a value"?', o: ['Option<T>', 'Result<T, E>', 'Box<T>', 'Vec<T>'], a: 0, e: 'Some(value) or None.' }
          ],
          p: { task: 'Write fn knight_moves_from_corner() -> usize that counts legal knight moves from a1 (answer: 2).' } }
      ], exam: [
        { k: 'mc', q: 'What does 1..=3 include?', o: ['1, 2 and 3', '1 and 2', '0 to 3', '2 and 3'], a: 0, e: '..= is inclusive.' },
        { k: 'mc', q: 'Are iterator adapters like map lazy?', o: ['Yes, until consumed', 'No', 'Only in release', 'Only for Vec'], a: 0, e: 'Nothing happens without a consumer like collect or sum.' }
      ]},

      /* ============ ♗ BISHOP ============ */
      { title: 'Long diagonals', lessons: [
        { t: 'Ownership and borrowing',
          b: R`
Rust's big idea: every value has **one owner**. When the owner goes out of scope, the value is freed — no garbage collector needed.

~~~rust
let a = String::from("Sicilian");
let b = a;                 // ownership MOVES to b
// println!("{a}");        // ❌ a no longer owns the string
let c = b.clone();         // explicit deep copy
println!("{b} {c}");
~~~
Simple types like integers are «Copy», so they are copied instead of moved.

### Borrowing
Instead of moving, lend a **reference**:
~~~rust
fn length(s: &String) -> usize { s.len() }          // shared borrow
fn shout(s: &mut String) { s.push('!'); }            // mutable borrow

let mut opening = String::from("Ruy Lopez");
println!("{}", length(&opening));
shout(&mut opening);
println!("{opening}");
~~~

### The borrowing rules
1. Any number of shared references («&T») **or** exactly one mutable reference («&mut T») at a time.
2. References must never outlive the value they point to.

These two rules eliminate data races and dangling pointers at compile time.`,
          m: ["Using a value after moving it.", "Cloning everything to silence the borrow checker (sometimes fine, often a sign to restructure).", "Holding a shared borrow while trying to mutate."],
          s: "Each value has one owner; assignment moves non-Copy values; borrow with & or &mut following the one-writer-or-many-readers rule.",
          q: [
            { k: 'mc', q: 'After «let b = a;» with a: String, can you use a?', o: ['No — it was moved', 'Yes', 'Only to read', 'Only with unsafe'], a: 0, e: 'String is not Copy.' },
            { k: 'mc', q: 'How many mutable references to a value can exist at once?', o: ['One', 'Unlimited', 'Two', 'Zero'], a: 0, e: 'Exactly one &mut at a time (and no shared ones).' },
            { k: 'out', code: R`let x = 5;
let y = x;
println!("{x} {y}");`, o: ['5 5', 'Error: x moved', '5', '0 5'], a: 0, e: 'i32 is Copy, so x is still valid.' }
          ],
          p: { task: 'Write fn add_move(moves: &mut Vec<String>, m: &str) and call it twice.' } },

        { t: 'Collections, structs and enums',
          b: R`
~~~rust
use std::collections::{HashMap, HashSet};

let mut moves: Vec<&str> = vec!["e4", "e5"];
moves.push("Nf3");
println!("{} {:?}", moves.len(), moves.last());   // 3 Some("Nf3")

let mut elo: HashMap<&str, i32> = HashMap::new();
elo.insert("Ada", 2810);
*elo.entry("Boris").or_insert(0) += 2765;
if let Some(r) = elo.get("Ada") { println!("{r}"); }

let captured: HashSet<&str> = ["pawn", "pawn", "rook"].into_iter().collect();

#[derive(Debug, Clone, PartialEq)]
struct Player { name: String, rating: u32 }

impl Player {
    fn new(name: &str) -> Self { Player { name: name.to_string(), rating: 800 } }
    fn win(&mut self) { self.rating += 10; }
}

#[derive(Debug)]
enum Piece { Pawn, Knight, Bishop, Rook, Queen, King }

enum Move {
    Normal { from: String, to: String },
    Castle(bool),                 // true = kingside
    Resign,
}
~~~
Rust **enums** can hold data in each variant — perfect with «match».`,
          m: ["Indexing a Vec out of bounds (panics) — use .get(i) for an Option.", "Forgetting #[derive(Debug)] when printing with {:?}.", "Using HashMap when you need sorted keys (use BTreeMap)."],
          s: "Vec, HashMap, HashSet and BTreeMap store data; structs with impl blocks hold behaviour; enums with data model alternatives.",
          q: [
            { k: 'mc', q: 'What does v.get(10) return on a 3-element Vec?', o: ['None', 'A panic', '0', 'An error string'], a: 0, e: 'get returns Option<&T>.' },
            { k: 'mc', q: 'What is special about Rust enums?', o: ['Variants can carry data', 'They are just integers', 'They cannot be matched', 'They are mutable globals'], a: 0, e: 'Algebraic data types.' },
            { k: 'fill', q: 'Insert a default if a key is missing.', code: R`*map.entry(k).___(0) += 1;`, a: ['or_insert'], e: 'entry().or_insert(default).' }
          ],
          p: { task: 'Define enum Piece and a function value(&Piece) -> u32 using match.' } },

        { t: 'Error handling and files',
          b: R`
Rust has no exceptions. Functions that can fail return «Result<T, E>».

~~~rust
use std::fs;
use std::io;
use std::num::ParseIntError;

fn parse_rating(s: &str) -> Result<u32, ParseIntError> {
    s.trim().parse::<u32>()
}

fn read_games(path: &str) -> io::Result<usize> {
    let text = fs::read_to_string(path)?;     // ? returns early on error
    Ok(text.lines().count())
}

fn main() {
    match parse_rating("15x0") {
        Ok(r) => println!("rating {r}"),
        Err(e) => println!("bad rating: {e}"),
    }
    fs::write("games.txt", "1. e4 e5\n2. Nf3 Nc6\n").expect("write failed");
    match read_games("games.txt") {
        Ok(n) => println!("{n} lines"),
        Err(e) => eprintln!("error: {e}"),
    }
}
~~~

The «?» operator is the heart of Rust error handling: it unwraps «Ok» values and returns «Err» to the caller.

«unwrap()» and «expect()» panic on errors — fine for quick scripts and tests, not for production paths. In applications, crates like **anyhow** and **thiserror** make errors ergonomic.`,
          m: ["unwrap() everywhere in production code.", "Using ? in a function that does not return Result/Option.", "Ignoring a Result (the compiler warns: unused Result)."],
          s: "Result<T, E> for recoverable errors, ? to propagate, match/if let to handle, panic! only for bugs; fs::read_to_string and fs::write for files.",
          q: [
            { k: 'mc', q: 'What does the ? operator do on an Err?', o: ['Returns the error from the current function', 'Panics', 'Ignores it', 'Retries'], a: 0, e: 'Early return with the error.' },
            { k: 'mc', q: 'What does unwrap() do on Err?', o: ['Panics', 'Returns a default', 'Returns None', 'Logs and continues'], a: 0, e: 'unwrap crashes on Err/None.' },
            { k: 'fill', q: 'Read a whole file into a String.', code: R`let text = std::fs::___("games.pgn")?;`, a: ['read_to_string'], e: 'fs::read_to_string.' }
          ],
          p: { task: 'Write fn count_wins(path: &str) -> io::Result<usize> that counts lines containing "1-0".' } }
      ], exam: [
        { k: 'mc', q: 'Which trait lets a type be copied implicitly instead of moved?', o: ['Copy', 'Clone', 'Debug', 'Send'], a: 0, e: 'Copy types are duplicated bitwise.' },
        { k: 'mc', q: 'Result has which two variants?', o: ['Ok and Err', 'Some and None', 'True and False', 'Left and Right'], a: 0, e: 'Result<T, E> = Ok(T) | Err(E).' }
      ]},

      /* ============ ♖ ROOK ============ */
      { title: 'Open files', lessons: [
        { t: 'Traits and generics',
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

Common standard traits: «Debug», «Clone», «PartialEq», «Display», «Iterator», «From/Into», «Default». Many can be derived with «#[derive(...)]».`,
          m: ["Using Box<dyn Trait> when generics would be simpler and faster.", "Over-constraining generics with many bounds.", "Forgetting that trait objects need the trait to be object-safe."],
          s: "Traits define behaviour with optional defaults; generics give static dispatch; dyn Trait gives dynamic dispatch; derive common traits.",
          q: [
            { k: 'mc', q: 'What does «impl Piece for Rook» do?', o: ['Implements the Piece trait for Rook', 'Makes Rook inherit a class', 'Creates a Rook variable', 'Imports Piece'], a: 0, e: 'Trait implementation.' },
            { k: 'mc', q: 'Which uses dynamic dispatch?', o: ['Box<dyn Piece>', 'fn show<P: Piece>(p: &P)', 'impl Piece in argument position', 'A const fn'], a: 0, e: 'dyn uses a vtable at runtime.' },
            { k: 'fill', q: 'Derive debug printing for a struct.', code: R`#[derive(___)]
struct Square { file: u8, rank: u8 }`, a: ['Debug'], e: '#[derive(Debug)].' }
          ],
          p: { task: 'Implement Display for a Square struct so it prints like "e4".' } },

        { t: 'Modules, crates and testing',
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
- **Crates** are packages; add dependencies in «Cargo.toml» or with «cargo add serde».
- «cargo test» runs unit tests, integration tests (in «tests/») and **doc tests** (code in «///» comments!).
- «cargo doc --open» builds documentation.`,
          m: ["Forgetting pub on items used from other modules.", "Comparing floats with assert_eq!.", "Putting everything in main.rs."],
          s: "Organise with mod and pub, publish/consume crates via Cargo, and test with #[test], integration tests and doc tests.",
          q: [
            { k: 'mc', q: 'What is the default visibility of Rust items?', o: ['Private', 'Public', 'Crate-wide', 'Protected'], a: 0, e: 'Use pub to expose.' },
            { k: 'mc', q: 'Which command runs unit, integration and doc tests?', o: ['cargo test', 'cargo run', 'cargo check', 'rustc --test-all'], a: 0, e: 'cargo test.' },
            { k: 'fill', q: 'Add the serde crate.', code: R`cargo ___ serde`, a: ['add'], e: 'cargo add edits Cargo.toml.' }
          ],
          p: { task: 'Create an elo module with expected() and two #[test] functions.' } },

        { t: 'Algorithms and lifetimes',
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
          m: ["Sorting floats with sort() (f64 is not Ord) — use sort_by(|a, b| a.total_cmp(b)).", "Adding explicit lifetimes everywhere when elision works.", "Using Vec::remove(0) as a queue (O(n)) instead of VecDeque."],
          s: "sort, sort_by, binary_search and VecDeque cover classic algorithms; lifetimes describe how long references are valid.",
          q: [
            { k: 'mc', q: 'What does binary_search return when found?', o: ['Ok(index)', 'Some(index)', 'true', 'The value'], a: 0, e: 'Err(insert_pos) when missing.' },
            { k: 'mc', q: 'Which collection is an efficient FIFO queue?', o: ['VecDeque', 'Vec with remove(0)', 'HashMap', 'String'], a: 0, e: 'O(1) push_back/pop_front.' },
            { k: 'mc', q: 'Why can\'t you call .sort() on Vec<f64>?', o: ['f64 is not totally ordered (NaN)', 'Floats are immutable', 'Vec cannot hold f64', 'You can'], a: 0, e: 'Use total_cmp or partial_cmp.' }
          ],
          p: { task: 'Call knight_distance((0,0), (7,7)) and print the result (Some(6)).' } }
      ], exam: [
        { k: 'mc', q: 'What does lifetime elision mean?', o: ['The compiler infers common lifetime patterns', 'Lifetimes are removed at runtime', 'References live forever', 'Memory is leaked'], a: 0, e: 'You only annotate unusual cases.' },
        { k: 'mc', q: 'Generic functions with trait bounds use…', o: ['Static dispatch (monomorphisation)', 'Dynamic dispatch', 'Reflection', 'Garbage collection'], a: 0, e: 'A copy is compiled per concrete type.' }
      ]},

      /* ============ ♕ QUEEN ============ */
      { title: 'Command the centre', lessons: [
        { t: 'Fearless concurrency',
          b: R`
The ownership rules also prevent **data races**. If it compiles, threads cannot corrupt shared data.

~~~rust
use std::sync::{Arc, Mutex, mpsc};
use std::thread;

fn main() {
    let nodes = Arc::new(Mutex::new(0u64));    // shared, thread-safe counter
    let mut handles = vec![];
    for depth in 1..=4 {
        let nodes = Arc::clone(&nodes);
        handles.push(thread::spawn(move || {
            *nodes.lock().unwrap() += 1000 * depth;
        }));
    }
    for h in handles { h.join().unwrap(); }
    println!("{}", *nodes.lock().unwrap());     // 10000

    // Channels: message passing
    let (tx, rx) = mpsc::channel();
    for id in 0..3 {
        let tx = tx.clone();
        thread::spawn(move || tx.send(format!("engine {id} ready")).unwrap());
    }
    drop(tx);
    for msg in rx { println!("{msg}"); }
}
~~~

- «Arc» = atomically reference-counted shared ownership.
- «Mutex» / «RwLock» = exclusive / shared-read access.
- «Send» and «Sync» traits mark what is safe to move or share between threads; the compiler checks them.
- **Rayon** makes data parallelism trivial: «v.par_iter().map(score).sum()».
- **Tokio** is the most popular async runtime for network servers («async fn», «.await»).`,
          m: ["Using Rc across threads (not Send) — use Arc.", "Holding a MutexGuard across an .await or long work.", "Deadlocks from locking in different orders (Rust prevents races, not deadlocks)."],
          s: "Arc + Mutex share state, channels pass messages, Send/Sync are compiler-checked, Rayon parallelises data, Tokio runs async I/O.",
          q: [
            { k: 'mc', q: 'Which smart pointer shares ownership across threads?', o: ['Arc', 'Rc', 'Box', 'Cell'], a: 0, e: 'Atomic reference counting.' },
            { k: 'mc', q: 'Does Rust prevent deadlocks at compile time?', o: ['No — it prevents data races, not deadlocks', 'Yes', 'Only with Rayon', 'Only in release mode'], a: 0, e: 'Lock ordering is still your job.' },
            { k: 'mc', q: 'What does «move» before a closure do?', o: ['Moves captured variables into the closure', 'Moves the closure to a thread', 'Makes it async', 'Copies the stack'], a: 0, e: 'Needed so the thread owns its data.' }
          ],
          p: { task: 'Use Rayon (par_iter) in a Cargo project to sum piece values for a large Vec.' } },

        { t: 'Performance and unsafe',
          b: R`
- Always benchmark **release** builds: «cargo build --release».
- Benchmark with **criterion**; profile with «perf», «cargo flamegraph» or Instruments.
- Avoid needless allocations: borrow «&str» / «&[T]» instead of owning; reuse buffers; «Vec::with_capacity».
- Iterators are zero-cost abstractions — often faster than index loops (no bounds checks).
- Choose data layouts that are cache-friendly (struct of arrays for hot data).

~~~rust
let mut bb: u64 = 0;
bb |= 1 << 12;                       // set e2 (square index 12)
println!("{}", bb.count_ones());     // popcount: 1
~~~

### unsafe
«unsafe» blocks unlock raw pointers, FFI calls to C and a few other operations the compiler cannot verify. They do not turn off the borrow checker — they mark places where *you* promise correctness. Keep them tiny, documented («// SAFETY: ...») and wrapped in safe APIs.`,
          m: ["Benchmarking debug builds (often 10–50× slower).", "Cloning large data in hot loops.", "Large unsafe blocks without SAFETY comments."],
          s: "Benchmark release builds with criterion, profile with flamegraphs, avoid allocations, trust zero-cost iterators, and keep unsafe tiny and justified.",
          q: [
            { k: 'mc', q: 'Which crate is the standard for Rust benchmarks?', o: ['criterion', 'serde', 'tokio', 'clap'], a: 0, e: 'criterion gives statistically sound results.' },
            { k: 'mc', q: 'Does «unsafe» disable the borrow checker?', o: ['No', 'Yes, entirely', 'Only for Strings', 'Only in tests'], a: 0, e: 'It only unlocks specific extra powers.' },
            { k: 'out', code: R`let x: u64 = 0b1011;
println!("{}", x.count_ones());`, o: ['3', '4', '11', '2'], a: 0, e: '1011 has three 1 bits.' }
          ],
          p: { task: 'Write a bitboard for the four centre squares (d4, e4, d5, e5) and count its bits.' } },

        { t: 'Design patterns and architecture',
          b: R`
### Type-state pattern
Encode states in types so invalid transitions do not compile:
~~~rust
struct Waiting; struct Playing; struct Finished;
struct Game<S> { moves: Vec<String>, _state: std::marker::PhantomData<S> }

impl Game<Waiting> {
    fn start(self) -> Game<Playing> { Game { moves: vec![], _state: Default::default() } }
}
impl Game<Playing> {
    fn play(mut self, m: &str) -> Self { self.moves.push(m.into()); self }
    fn resign(self) -> Game<Finished> { Game { moves: self.moves, _state: Default::default() } }
}
// Game<Finished> has no play() method — you cannot move after resigning!
~~~

### Builder and newtype
- **Builder** for many optional settings.
- **Newtype**: «struct PlayerId(u64);» prevents mixing IDs.

### Architecture
- Library crate with the core logic + thin binary crates (CLI, server).
- Cargo **workspaces** for multiple crates.
- Traits at boundaries (storage, clock) for testing with fakes.
- Errors: «thiserror» for libraries, «anyhow» for applications.`,
          m: ["Fighting the borrow checker with Rc<RefCell<...>> everywhere (often a design smell).", "One giant crate.", "Using String for every ID."],
          s: "Type-state, builder and newtype patterns use the type system for safety; workspaces and traits at boundaries keep architecture clean.",
          q: [
            { k: 'mc', q: 'The type-state pattern prevents…', o: ['Calling methods in invalid states, at compile time', 'Memory leaks', 'Slow code', 'Panics in threads'], a: 0, e: 'Methods exist only on valid states.' },
            { k: 'mc', q: 'What is a newtype?', o: ['A tuple struct wrapping one value for type safety', 'A new Rust edition', 'A macro', 'A trait object'], a: 0, e: 'struct Meters(f64);' },
            { k: 'mc', q: 'Which error crate is typical for applications?', o: ['anyhow', 'thiserror only', 'serde', 'rand'], a: 0, e: 'anyhow for apps, thiserror for libraries.' }
          ],
          p: { task: 'Add a Game<Finished>::result(&self) method and show that play() cannot be called on it.' } }
      ], exam: [
        { k: 'mc', q: 'Which traits mark thread-safety in Rust?', o: ['Send and Sync', 'Copy and Clone', 'Debug and Display', 'Read and Write'], a: 0, e: 'Auto traits checked by the compiler.' },
        { k: 'mc', q: 'What should every unsafe block have?', o: ['A SAFETY comment explaining why it is sound', 'A panic', 'A mutex', 'A test named unsafe'], a: 0, e: 'Document your promise.' }
      ]},

      /* ============ ♔ KING ============ */
      { title: 'Rule the board', lessons: [
        { t: 'Best practices and tooling',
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
- Avoid «unwrap» outside tests and prototypes.`,
          m: ["Ignoring clippy warnings.", "Public APIs that take String when &str would do.", "Unpinned toolchains in teams."],
          s: "rustfmt, clippy, check, audit, rust-analyzer and idiomatic APIs (borrowed inputs, owned outputs, Option/Result combinators).",
          q: [
            { k: 'mc', q: 'Which tool provides extra lints for idiomatic Rust?', o: ['clippy', 'rustfmt', 'cargo run', 'rustup'], a: 0, e: 'cargo clippy.' },
            { k: 'mc', q: 'Code examples in /// doc comments are…', o: ['Compiled and run as tests', 'Ignored', 'Only HTML', 'Deleted on build'], a: 0, e: 'Doc tests keep docs correct.' },
            { k: 'out', code: R`let r: Option<u32> = None;
println!("{}", r.map(|x| x + 1).unwrap_or(800));`, o: ['800', '801', '1', 'panic'], a: 0, e: 'map on None stays None; unwrap_or gives 800.' }
          ],
          p: { task: 'Run cargo clippy on a small project and fix every warning.' } },

        { t: 'Code review and shipping',
          b: R`
### Review checklist
- Unnecessary clones or allocations?
- Error handling: no stray unwraps; errors carry context?
- Public API: borrowed inputs, documented, minimal?
- unsafe justified with SAFETY comments?
- Tests including edge cases; clippy clean?

### Shipping
~~~bash
cargo build --release
cargo test --all-features
cargo publish          # to crates.io (libraries)
cargo install --path . # install a CLI locally
~~~
Rust binaries are self-contained; cross-compile with «cross» or «cargo-zigbuild». Rust also compiles to **WebAssembly** («wasm-pack»), so it can run in browsers — chess engines often do exactly that!

### Project idea
Build a chess move generator crate with perft tests, a CLI with «clap», and a WebAssembly build that a small web page calls to suggest moves.`,
          m: ["Publishing without docs or examples.", "Semver-breaking changes in minor versions.", "Shipping debug builds."],
          s: "Review allocations, errors, API shape and unsafe; ship release builds, publish crates, cross-compile and target WebAssembly.",
          q: [
            { k: 'mc', q: 'Where are Rust libraries published?', o: ['crates.io', 'npm', 'PyPI', 'NuGet'], a: 0, e: 'crates.io.' },
            { k: 'mc', q: 'Which tool helps package Rust for WebAssembly on the web?', o: ['wasm-pack', 'clippy', 'rustfmt', 'cargo-audit'], a: 0, e: 'wasm-pack builds npm-ready packages.' },
            { k: 'mc', q: 'Which crate is popular for command-line argument parsing?', o: ['clap', 'tokio', 'rand', 'regex'], a: 0, e: 'clap.' }
          ],
          p: { task: 'Write the Cargo.toml for a CLI crate named chess-tools with clap as a dependency.' } },

        { t: 'Interview preparation',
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
Talk about ownership choices as you code: "I borrow the slice because I do not need to own it."`,
          m: ["Saying Rust has a garbage collector.", "Confusing Rc (single-thread) and Arc (multi-thread).", "Not explaining why a borrow error happens."],
          s: "Explain ownership, borrowing, lifetimes, smart pointers, traits and error handling — and narrate your ownership decisions.",
          q: [
            { k: 'mc', q: 'Does Rust use a garbage collector?', o: ['No — ownership frees memory deterministically', 'Yes, a tracing GC', 'Only for Strings', 'Only in debug mode'], a: 0, e: 'Values are dropped when their owner goes out of scope.' },
            { k: 'mc', q: 'RefCell gives…', o: ['Interior mutability with runtime borrow checks', 'Thread safety', 'Heap allocation only', 'Faster code'], a: 0, e: 'Borrow rules enforced at runtime (panics on violation).' },
            { k: 'mc', q: 'Monomorphisation means…', o: ['Generic code is compiled separately for each concrete type', 'Only one type is allowed', 'Types are erased', 'Using dyn'], a: 0, e: 'That is why generics are zero-cost.' }
          ],
          p: { task: 'Explain out loud why «let s2 = s1;» invalidates s1 for a String but not for an i32.' } }
      ], exam: [
        { k: 'mc', q: 'Which command type-checks fastest without producing a binary?', o: ['cargo check', 'cargo build --release', 'cargo run', 'cargo doc'], a: 0, e: 'cargo check skips code generation.' },
        { k: 'mc', q: 'Which is single-threaded reference counting?', o: ['Rc', 'Arc', 'Mutex', 'Box'], a: 0, e: 'Rc is not Send.' }
      ]}
    ]
  });
})();
