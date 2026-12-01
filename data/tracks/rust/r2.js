/* Rust — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('rust', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Ownership and borrowing',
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
        m: ['Using a value after moving it.', 'Cloning everything to silence the borrow checker (sometimes fine, often a sign to restructure).', 'Holding a shared borrow while trying to mutate.'],
        s: 'Each value has one owner; assignment moves non-Copy values; borrow with & or &mut following the one-writer-or-many-readers rule.',
        q: [
          { k: 'mc', q: 'After «let b = a;» with a: String, can you use a?', o: ['No — it was moved', 'Yes', 'Only to read', 'Only with unsafe'], a: 0, e: 'String is not Copy.' },
          { k: 'mc', q: 'How many mutable references to a value can exist at once?', o: ['One', 'Unlimited', 'Two', 'Zero'], a: 0, e: 'Exactly one &mut at a time (and no shared ones).' },
          {
            k: 'out',
            code: R`let x = 5;
let y = x;
println!("{x} {y}");`,
            o: ['5 5', 'Error: x moved', '5', '0 5'],
            a: 0,
            e: 'i32 is Copy, so x is still valid.'
          }
        ],
        p: { task: 'Write fn add_move(moves: &mut Vec<String>, m: &str) and call it twice.' }
      },
      {
        t: 'Collections, structs and enums',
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
        m: ['Indexing a Vec out of bounds (panics) — use .get(i) for an Option.', 'Forgetting #[derive(Debug)] when printing with {:?}.', 'Using HashMap when you need sorted keys (use BTreeMap).'],
        s: 'Vec, HashMap, HashSet and BTreeMap store data; structs with impl blocks hold behaviour; enums with data model alternatives.',
        q: [
          { k: 'mc', q: 'What does v.get(10) return on a 3-element Vec?', o: ['None', 'A panic', '0', 'An error string'], a: 0, e: 'get returns Option<&T>.' },
          { k: 'mc', q: 'What is special about Rust enums?', o: ['Variants can carry data', 'They are just integers', 'They cannot be matched', 'They are mutable globals'], a: 0, e: 'Algebraic data types.' },
          { k: 'fill', q: 'Insert a default if a key is missing.', code: '*map.entry(k).___(0) += 1;', a: ['or_insert'], e: 'entry().or_insert(default).' }
        ],
        p: { task: 'Define enum Piece and a function value(&Piece) -> u32 using match.' }
      },
      {
        t: 'Error handling and files',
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
        m: ['unwrap() everywhere in production code.', 'Using ? in a function that does not return Result/Option.', 'Ignoring a Result (the compiler warns: unused Result).'],
        s: 'Result<T, E> for recoverable errors, ? to propagate, match/if let to handle, panic! only for bugs; fs::read_to_string and fs::write for files.',
        q: [
          { k: 'mc', q: 'What does the ? operator do on an Err?', o: ['Returns the error from the current function', 'Panics', 'Ignores it', 'Retries'], a: 0, e: 'Early return with the error.' },
          { k: 'mc', q: 'What does unwrap() do on Err?', o: ['Panics', 'Returns a default', 'Returns None', 'Logs and continues'], a: 0, e: 'unwrap crashes on Err/None.' },
          { k: 'fill', q: 'Read a whole file into a String.', code: 'let text = std::fs::___("games.pgn")?;', a: ['read_to_string'], e: 'fs::read_to_string.' }
        ],
        p: { task: 'Write fn count_wins(path: &str) -> io::Result<usize> that counts lines containing "1-0".' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which trait lets a type be copied implicitly instead of moved?', o: ['Copy', 'Clone', 'Debug', 'Send'], a: 0, e: 'Copy types are duplicated bitwise.' },
      { k: 'mc', q: 'Result has which two variants?', o: ['Ok and Err', 'Some and None', 'True and False', 'Left and Right'], a: 0, e: 'Result<T, E> = Ok(T) | Err(E).' }
    ]
  });
})();
