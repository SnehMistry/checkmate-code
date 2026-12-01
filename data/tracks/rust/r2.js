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
          },
          { k: 'fill', q: 'Let the function change the caller\'s String.', code: R`fn shout(s: ___ String) { s.push('!'); }`, a: ['&mut'], e: 'A mutable borrow (&mut) lets the function modify the value without owning it.' },
          {
            k: 'bug',
            code: R`fn shout(s: &mut String) { s.push('!'); }

fn main() {
    let opening = String::from("Ruy Lopez");
    shout(&mut opening);
    println!("{opening}");
}`,
            a: 4,
            e: 'You can only take a &mut borrow of a variable declared mut.',
            fix: '    let mut opening = String::from("Ruy Lopez");'
          },
          {
            k: 'out',
            code: R`let a = String::from("e4");
let b = a.clone();
let mut c = b.clone();
c.push('!');
println!("{a} {b} {c}");`,
            o: ['e4 e4 e4!', 'e4! e4! e4!', 'e4 e4! e4!', 'Error: a was moved'],
            a: 0,
            e: 'clone makes independent copies, so only c gets the "!".'
          }
        ],
        p: { task: 'Write fn add_move(moves: &mut Vec<String>, m: &str) and call it twice.' }
      },
      {
        t: 'Working with text',
        b: R`
Real programs read text: game records, settings, chat messages. Rust's «str» methods make that pleasant.

### Splitting and joining
~~~rust
fn main() {
    let pgn = "1. e4 e5 2. Nf3 Nc6";
    let words: Vec<&str> = pgn.split_whitespace().collect();
    println!("{}", words.len());                 // 6
    let moves: Vec<&str> = words
        .iter()
        .filter(|w| !w.ends_with('.'))           // drop "1." and "2."
        .copied()
        .collect();
    println!("{:?}", moves);                     // ["e4", "e5", "Nf3", "Nc6"]
    println!("{}", moves.join(" "));             // e4 e5 Nf3 Nc6
}
~~~
The pieces are «&str» slices that point into the original text: no copying.

### Searching, replacing and pairs
~~~rust
fn initials(name: &str) -> String {
    name.split(' ')
        .filter_map(|part| part.chars().next())
        .collect()
}

fn main() {
    let s = String::from("Judit Polgar");
    println!("{}", initials(&s));               // JP
    println!("{}", s.replace("Polgar", "P."));  // Judit P.
    println!("{}", s.starts_with("Jud"));       // true
    let caps = s.chars().filter(|c| c.is_uppercase()).count();
    println!("{caps}");                         // 2
    let line = "rating=2735";
    if let Some((key, value)) = line.split_once('=') {
        println!("{key} -> {value}");           // rating -> 2735
    }
}
~~~

### Bytes vs characters
Rust strings are UTF-8. «len()» counts **bytes**, so «"é".len()» is 2 while «"é".chars().count()» is 1. That is why you cannot write «s[0]»: byte 0 might be half a character. Use «chars()» to walk characters and «&s[a..b]» only on known ASCII boundaries.

Converting between the two string types: «s.as_str()» or «&s» gives a «&str»; «text.to_string()» or «String::from(text)» makes an owned «String».`,
        m: ['Indexing a String with s[0] — use s.chars().next() or .nth(i).', 'Assuming len() counts characters: it counts UTF-8 bytes.', 'Allocating new Strings for every piece when &str slices would do.'],
        s: 'split_whitespace, split, split_once, lines, replace, starts_with and join cover most text work; pieces are &str slices into the original; len() counts bytes and chars() walks characters.',
        p: { task: 'Given "1. d4 Nf6 2. c4 e6 3. Nc3 Bb4", collect only White\'s moves (d4, c4, Nc3) into a Vec<&str> and print them joined with commas.' },
        q: [
          { k: 'mc', q: 'What does split_whitespace() produce?', o: ['An iterator of &str pieces separated by any whitespace', 'A Vec<String>', 'A single String without spaces', 'The number of words'], a: 0, e: 'It yields slices; collect them if you need a Vec.' },
          { k: 'mc', q: 'Why is "é".len() equal to 2?', o: ['len() counts UTF-8 bytes, and é takes two', 'It counts the quote marks', 'A bug in Rust', 'Every char is 2 bytes'], a: 0, e: 'Use chars().count() to count characters.' },
          {
            k: 'out',
            code: R`let s = "a,b,,c";
let parts: Vec<&str> = s.split(',').collect();
println!("{}", parts.len());`,
            o: ['4', '3', '5', '6'],
            a: 0,
            e: 'split keeps empty pieces: "a", "b", "" and "c".'
          },
          {
            k: 'out',
            code: R`let line = "Nf3 Nc6";
println!("{}", line.to_lowercase().replace(' ', "-"));`,
            o: ['nf3-nc6', 'Nf3-Nc6', 'nf3 nc6', 'NF3-NC6'],
            a: 0,
            e: 'to_lowercase gives "nf3 nc6", then the space becomes a dash.'
          },
          { k: 'fill', q: 'Split "key=value" into two parts at the first =.', code: R`if let Some((k, v)) = line.___('=') {
    println!("{k}: {v}");
}`, a: ['split_once'], e: 'split_once returns Option<(&str, &str)>.' },
          {
            k: 'bug',
            code: R`fn main() {
    let name = String::from("Ada");
    let first: char = name[0];
    println!("{first}");
}`,
            a: 3,
            e: 'Strings cannot be indexed by position because UTF-8 characters vary in size.',
            fix: '    let first: char = name.chars().next().unwrap();'
          }
        ]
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
Rust **enums** can hold data in each variant — perfect with «match».

### Matching on enum data
~~~rust
enum Move {
    Normal { from: String, to: String },
    Castle(bool),
    Resign,
}

fn describe(m: &Move) -> String {
    match m {
        Move::Normal { from, to } => format!("{from} to {to}"),
        Move::Castle(true) => String::from("O-O"),
        Move::Castle(false) => String::from("O-O-O"),
        Move::Resign => String::from("resigns"),
    }
}

fn main() {
    let game = vec![
        Move::Normal { from: "e2".into(), to: "e4".into() },
        Move::Castle(true),
        Move::Resign,
    ];
    for m in &game {
        println!("{}", describe(m));   // e2 to e4, then O-O, then resigns
    }
}
~~~
«HashMap» and «HashSet» have **no fixed order** when you loop over them. When you need keys in sorted order, use «BTreeMap» or «BTreeSet».`,
        m: ['Indexing a Vec out of bounds (panics) — use .get(i) for an Option.', 'Forgetting #[derive(Debug)] when printing with {:?}.', 'Using HashMap when you need sorted keys (use BTreeMap).', 'Writing &self on a method that changes a field: it needs &mut self.'],
        s: 'Vec, HashMap, HashSet and BTreeMap store data; structs with impl blocks hold behaviour; enums with data model alternatives.',
        q: [
          { k: 'mc', q: 'What does v.get(10) return on a 3-element Vec?', o: ['None', 'A panic', '0', 'An error string'], a: 0, e: 'get returns Option<&T>.' },
          { k: 'mc', q: 'What is special about Rust enums?', o: ['Variants can carry data', 'They are just integers', 'They cannot be matched', 'They are mutable globals'], a: 0, e: 'Algebraic data types.' },
          { k: 'fill', q: 'Insert a default if a key is missing.', code: '*map.entry(k).___(0) += 1;', a: ['or_insert'], e: 'entry().or_insert(default).' },
          {
            k: 'out',
            code: R`use std::collections::BTreeMap;
let mut wins = BTreeMap::new();
wins.insert("Carlsen", 3);
wins.insert("Anand", 2);
wins.insert("Carlsen", 5);
for (name, w) in &wins {
    print!("{name}:{w} ");
}
println!();`,
            o: ['Anand:2 Carlsen:5', 'Carlsen:3 Anand:2 Carlsen:5', 'Carlsen:5 Anand:2', 'Anand:2 Carlsen:3'],
            a: 0,
            e: 'Inserting an existing key replaces its value, and BTreeMap iterates in sorted key order.'
          },
          {
            k: 'bug',
            code: R`struct Player { name: String, rating: u32 }

impl Player {
    fn win(&self) { self.rating += 10; }
}`,
            a: 4,
            e: 'Changing a field needs a mutable borrow of self.',
            fix: '    fn win(&mut self) { self.rating += 10; }'
          }
        ],
        p: { task: 'Define enum Piece and a function value(&Piece) -> u32 using match.' }
      },
      {
        t: 'Option and pattern matching',
        b: R`
Rust has no «null». A value that might be missing is an «Option<T>»: either «Some(value)» or «None». The compiler makes you handle both, so "forgot to check for null" bugs disappear.

~~~rust
fn find_piece(board: &[(&str, char)], square: &str) -> Option<char> {
    for &(sq, piece) in board {
        if sq == square {
            return Some(piece);
        }
    }
    None
}

fn main() {
    let board = [("e1", 'K'), ("d1", 'Q'), ("e8", 'k')];
    match find_piece(&board, "d1") {
        Some(p) => println!("found {p}"),          // found Q
        None => println!("empty square"),
    }
    if let Some(p) = find_piece(&board, "a1") {    // only cares about Some
        println!("found {p}");
    } else {
        println!("a1 is empty");                    // a1 is empty
    }
    let piece = find_piece(&board, "e8").unwrap_or('.');
    println!("{piece}");                            // k
}
~~~

### ?, combinators and let-else
~~~rust
fn file_index(square: &str) -> Option<u32> {
    let c = square.chars().next()?;          // ? returns None early
    if ('a'..='h').contains(&c) {
        Some(c as u32 - 'a' as u32)
    } else {
        None
    }
}

fn main() {
    println!("{:?}", file_index("e4"));                  // Some(4)
    println!("{:?}", file_index("z9"));                  // None
    println!("{:?}", file_index("c2").map(|i| i + 1));   // Some(3)

    let Some(i) = file_index("h1") else {
        println!("bad square");
        return;                                          // else must leave
    };
    println!("{i}");                                     // 7
}
~~~
- «map», «filter», «and_then», «unwrap_or», «ok_or» transform an Option without a full «match».
- «let … else» (Rust 1.65+) binds the value or runs an «else» block that must leave the function or loop.
- «matches!(x, Some(1..=5))» answers "does this pattern fit?" with a bool.`,
        m: ['Calling unwrap() on an Option that can really be None.', 'Comparing an Option<u32> directly with a number: unwrap or match first.', 'Writing a let-else whose else block does not return, break or panic.'],
        s: 'Option<T> replaces null with Some/None; handle it with match, if let, let-else, ? inside Option-returning functions, or combinators like map and unwrap_or.',
        p: { task: 'Write fn rank_of(square: &str) -> Option<u32> that returns 4 for "e4" and None for "e9" or "", using ? and to_digit.' },
        q: [
          { k: 'mc', q: 'What does «if let Some(x) = value { … }» do?', o: ['Runs the block only when value is Some, binding x', 'Assigns Some(x) to value', 'Panics when value is None', 'Loops over value'], a: 0, e: 'if let is a match with one interesting arm.' },
          { k: 'mc', q: 'Inside a function returning Option, what does ? do on None?', o: ['Returns None from the function immediately', 'Panics', 'Turns None into 0', 'Skips that line only'], a: 0, e: '? propagates the None to the caller.' },
          {
            k: 'out',
            code: R`let a: Option<i32> = Some(4);
let b: Option<i32> = None;
println!("{} {}", a.unwrap_or(0) * 2, b.unwrap_or(0) * 2);`,
            o: ['8 0', '8 None', '4 0', 'panic'],
            a: 0,
            e: 'a holds 4, so 8; b is None, so the default 0 is used.'
          },
          {
            k: 'out',
            code: R`let x = Some(3);
let y = x.map(|n| n * 10).filter(|n| *n > 50);
println!("{:?}", y);`,
            o: ['None', 'Some(30)', 'Some(3)', 'Some(50)'],
            a: 0,
            e: 'map gives Some(30); filter keeps it only if it is above 50, so the result is None.'
          },
          { k: 'fill', q: 'Handle only the Some case.', code: R`___ Some(p) = piece {
    println!("{p}");
}`, a: ['if let'], e: 'if let Some(p) = … runs the block when the pattern matches.' },
          {
            k: 'bug',
            code: R`fn main() {
    let rating: Option<u32> = Some(1500);
    if rating > 1000 {
        println!("strong");
    }
}`,
            a: 3,
            e: 'An Option<u32> is not a u32. Take the value out first.',
            fix: '    if rating.unwrap_or(0) > 1000 {'
          }
        ]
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

«unwrap()» and «expect()» panic on errors — fine for quick scripts and tests, not for production paths. In applications, crates like **anyhow** and **thiserror** make errors ergonomic.

### Mixing error types
When one function can fail in different ways, «Box<dyn Error>» accepts any error, and «?» converts each one automatically:
~~~rust
use std::error::Error;
use std::fs;

fn total_rating(path: &str) -> Result<u32, Box<dyn Error>> {
    let text = fs::read_to_string(path)?;          // io::Error
    let mut total = 0;
    for line in text.lines() {
        total += line.trim().parse::<u32>()?;      // ParseIntError
    }
    Ok(total)
}

fn main() {
    fs::write("ratings.txt", "1500\n1700\n").expect("write failed");
    match total_rating("ratings.txt") {
        Ok(t) => println!("total {t}"),            // total 3200
        Err(e) => eprintln!("error: {e}"),
    }
    if let Err(e) = total_rating("missing.txt") {
        eprintln!("error: {e}");                   // the file does not exist
    }
}
~~~
«main» itself may return «Result<(), Box<dyn Error>>», which lets you use «?» directly in main.`,
        m: ['unwrap() everywhere in production code.', 'Using ? in a function that does not return Result/Option.', 'Ignoring a Result (the compiler warns: unused Result).'],
        s: 'Result<T, E> for recoverable errors, ? to propagate, match/if let to handle, panic! only for bugs; fs::read_to_string and fs::write for files.',
        q: [
          { k: 'mc', q: 'What does the ? operator do on an Err?', o: ['Returns the error from the current function', 'Panics', 'Ignores it', 'Retries'], a: 0, e: 'Early return with the error.' },
          { k: 'mc', q: 'What does unwrap() do on Err?', o: ['Panics', 'Returns a default', 'Returns None', 'Logs and continues'], a: 0, e: 'unwrap crashes on Err/None.' },
          { k: 'fill', q: 'Read a whole file into a String.', code: 'let text = std::fs::___("games.pgn")?;', a: ['read_to_string'], e: 'fs::read_to_string.' },
          {
            k: 'out',
            code: R`let r: Result<u32, String> = "12".parse::<u32>().map_err(|e| e.to_string());
match r {
    Ok(n) => println!("ok {}", n + 1),
    Err(e) => println!("err {e}"),
}`,
            o: ['ok 13', 'ok 12', 'err 12', 'ok 121'],
            a: 0,
            e: '"12" parses successfully, so the Ok arm prints 12 + 1.'
          },
          {
            k: 'bug',
            code: R`use std::fs;

fn main() {
    let text = fs::read_to_string("games.pgn")?;
    println!("{}", text.len());
}`,
            a: 4,
            e: 'main returns (), so ? cannot be used there. Handle the error (or change main to return a Result).',
            fix: '    let text = fs::read_to_string("games.pgn").expect("cannot read games.pgn");'
          }
        ],
        p: { task: 'Write fn count_wins(path: &str) -> io::Result<usize> that counts lines containing "1-0".' }
      },
      {
        t: 'Reading data formats',
        b: R`
Data arrives as text in a format: CSV rows, JSON from a web service, TOML settings. You can parse simple formats by hand and use **serde** for the rest.

### By hand: a tiny CSV reader
~~~rust
#[derive(Debug)]
struct Player {
    name: String,
    rating: u32,
}

fn parse_line(line: &str) -> Option<Player> {
    let (name, rating) = line.split_once(',')?;
    let rating = rating.trim().parse().ok()?;
    Some(Player { name: name.trim().to_string(), rating })
}

fn main() {
    let csv = "name,rating\nAda,1850\nBoris, 1720\nbad line";
    let players: Vec<Player> = csv
        .lines()
        .skip(1)                    // skip the header row
        .filter_map(parse_line)     // keep only lines that parse
        .collect();
    for p in &players {
        println!("{} {}", p.name, p.rating);
    }
    // Ada 1850
    // Boris 1720
}
~~~
«.ok()» turns a «Result» into an «Option», so «?» can be used in a function returning «Option».

### With serde: JSON in one line
**serde** is Rust's standard way to serialise (turn data into text) and deserialise (the reverse). Add it to «Cargo.toml»:
~~~bash
cargo add serde --features derive
cargo add serde_json
~~~
~~~rust
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug)]
struct Game {
    white: String,
    black: String,
    result: String,
}

fn main() -> Result<(), serde_json::Error> {
    let json = r#"{"white":"Ada","black":"Boris","result":"1-0"}"#;
    let game: Game = serde_json::from_str(json)?;
    println!("{} beat {}", game.white, game.black);   // Ada beat Boris
    let back = serde_json::to_string(&game)?;
    println!("{back}");   // {"white":"Ada","black":"Boris","result":"1-0"}
    Ok(())
}
~~~
«r#"…"#» is a **raw string**: quotes inside it need no escaping. The same derive works with the «toml» and «csv» crates.`,
        m: ['Using unwrap() on every field, so one bad line crashes the whole import.', 'Forgetting to skip the CSV header row.', 'Splitting real CSV by commas by hand when fields may contain quoted commas — use the csv crate.'],
        s: 'Parse simple text with lines, split_once and parse, skipping bad rows with filter_map; for JSON, TOML and CSV, derive Serialize/Deserialize with serde and call from_str/to_string.',
        p: { task: 'Parse the lines "e4,1-0", "d4,1/2-1/2", "c4,0-1" into a Vec of (String, String) tuples and count how many games White won.' },
        q: [
          { k: 'mc', q: 'Which crate is Rust\'s standard framework for serialisation?', o: ['serde', 'tokio', 'clap', 'rayon'], a: 0, e: 'serde with format crates like serde_json, toml and csv.' },
          { k: 'mc', q: 'What does #[derive(Deserialize)] give a struct?', o: ['Generated code to build it from formats like JSON', 'A Debug printout', 'A database table', 'Thread safety'], a: 0, e: 'The derive macro writes the parsing code for you.' },
          {
            k: 'out',
            code: R`let line = "Carlsen;2830;NOR";
let fields: Vec<&str> = line.split(';').collect();
println!("{} {}", fields[2], fields.len());`,
            o: ['NOR 3', '2830 3', 'NOR 2', 'Carlsen 3'],
            a: 0,
            e: 'Three fields; index 2 is the third, "NOR".'
          },
          {
            k: 'out',
            code: R`let s = r#"say "check""#;
println!("{s}");`,
            o: ['say "check"', 'say check', 'r#"say "check""#', 'Error'],
            a: 0,
            e: 'A raw string keeps the inner quotes exactly as written.'
          },
          { k: 'fill', q: 'Deserialise a JSON string into a Game.', code: 'let game: Game = serde_json::___(json)?;', a: ['from_str'], e: 'serde_json::from_str parses JSON text.' },
          {
            k: 'bug',
            code: R`fn main() {
    let data = "1500,1600,abc";
    let nums: Vec<u32> = data.split(',').map(|s| s.parse().unwrap()).collect();
    println!("{:?}", nums);
}`,
            a: 3,
            e: '"abc" does not parse, so unwrap panics. filter_map with .ok() skips bad values.',
            fix: '    let nums: Vec<u32> = data.split(\',\').filter_map(|s| s.parse().ok()).collect();'
          }
        ]
      },
      {
        t: 'Modules, use and the standard library',
        b: R`
### Modules group code
A **module** («mod») is a named box of functions, types and constants. Everything inside is **private** unless marked «pub».
~~~rust
mod board {
    pub const SIZE: usize = 8;

    pub fn square_name(file: usize, rank: usize) -> String {
        let letter = (b'a' + file as u8) as char;
        format!("{letter}{}", rank + 1)
    }
}

use board::square_name;      // bring the name into scope

fn main() {
    println!("{}", board::SIZE);          // 8  (full path)
    println!("{}", square_name(4, 3));    // e4 (short name thanks to use)
}
~~~
In bigger projects each module lives in its own file; the Rook rank shows that layout.

### A tour of the standard library
The standard library («std») ships with Rust. A few modules you will use constantly:
- «std::collections» — HashMap, HashSet, BTreeMap, BTreeSet, VecDeque.
- «std::fs» and «std::io» — files, reading and writing.
- «std::env» — command-line arguments and environment variables.
- «std::cmp» — «min», «max», «Ordering».
- «std::time», «std::thread», «std::process».
~~~rust
use std::cmp::{max, min, Ordering};
use std::collections::BTreeSet;
use std::env;

fn main() {
    println!("{} {}", max(3, 9), min(3, 9));     // 9 3
    let mine: u32 = 1500;
    match mine.cmp(&1600) {
        Ordering::Less => println!("lower"),      // lower
        Ordering::Equal => println!("same"),
        Ordering::Greater => println!("higher"),
    }
    let files: BTreeSet<char> = "hgfedcba".chars().collect();
    println!("{:?}", files.first());             // Some('a')
    let args: Vec<String> = env::args().collect();
    println!("{} argument(s)", args.len());      // at least 1: the program's own path
}
~~~
«use std::io::{self, Write};» imports the module «io» itself plus the «Write» trait in one line. A small set of names («Vec», «String», «Option», «Some», «println!» …) is always available without «use»; this is called the **prelude**.`,
        m: ['Forgetting pub, then getting "function is private" errors.', 'Writing long paths everywhere instead of a use line.', 'Reaching for a crate before checking whether std already has it.'],
        s: 'mod groups code and is private by default; pub exposes items; use shortens paths; std provides collections, fs/io, env, cmp, time and thread, and the prelude is always in scope.',
        p: { task: 'Create a module elo with a pub fn expected(a: f64, b: f64) -> f64 and a private helper, then call it from main using a use line.' },
        q: [
          { k: 'mc', q: 'What is the visibility of a function inside a mod by default?', o: ['Private to that module (and its children)', 'Public to everyone', 'Public within the file only', 'Hidden from the module itself'], a: 0, e: 'Add pub to make it usable from outside.' },
          { k: 'mc', q: 'What does «use std::collections::HashMap;» do?', o: ['Lets you write HashMap instead of the full path', 'Downloads a crate', 'Creates a HashMap', 'Makes HashMap public'], a: 0, e: 'use brings a name into scope; it does not create anything.' },
          {
            k: 'out',
            code: R`mod scoring {
    pub fn points(result: &str) -> f32 {
        match result { "win" => 1.0, "draw" => 0.5, _ => 0.0 }
    }
}

fn main() {
    let total = scoring::points("win") + scoring::points("draw");
    println!("{total}");
}`,
            o: ['1.5', '1', '0.5', '2'],
            a: 0,
            e: '1.0 + 0.5 = 1.5.'
          },
          {
            k: 'out',
            code: R`use std::cmp::Ordering;
let a: u32 = 7;
let r = match a.cmp(&5) {
    Ordering::Less => "less",
    Ordering::Equal => "equal",
    Ordering::Greater => "greater",
};
println!("{r}");`,
            o: ['greater', 'less', 'equal', '7'],
            a: 0,
            e: '7 compared with 5 gives Ordering::Greater.'
          },
          { k: 'fill', q: 'Import the map type that keeps its keys sorted.', code: 'use std::collections::___;', a: ['BTreeMap'], e: 'BTreeMap stores keys in order.' },
          {
            k: 'bug',
            code: R`mod board {
    fn size() -> usize { 8 }
}

fn main() {
    println!("{}", board::size());
}`,
            a: 2,
            e: 'size is private to the board module; mark it pub.',
            fix: '    pub fn size() -> usize { 8 }'
          }
        ]
      },
      {
        t: 'Debugging basics',
        b: R`
Every player blunders. Debugging is finding out **where** the game went wrong.

### dbg!: print and keep going
«dbg!» prints an expression, its value, the file and the line to **stderr**, and then gives the value back, so you can wrap it around anything:
~~~rust
fn score(moves: u32) -> u32 {
    let base = dbg!(moves * 2);   // prints something like [src/main.rs:2:16] moves * 2 = 20
    base + 1
}

fn main() {
    let s = score(10);
    dbg!(s);                       // [src/main.rs:8:5] s = 21
}
~~~

### Debug formatting and assertions
~~~rust
#[derive(Debug)]
struct Position {
    to_move: char,
    move_number: u32,
}

fn main() {
    let p = Position { to_move: 'w', move_number: 12 };
    eprintln!("debug: {:?}", p);   // to stderr, one line
    println!("{:#?}", p);           // pretty, one field per line
    assert!(p.move_number > 0, "move numbers start at 1");
    debug_assert_eq!(p.to_move, 'w');
}
~~~
The pretty form looks like this:
~~~text
Position {
    to_move: 'w',
    move_number: 12,
}
~~~
- «assert!» and «assert_eq!» panic if a fact you rely on is false. «debug_assert!» checks only in debug builds.
- «eprintln!» writes to stderr, so it does not mix with normal output.

### A debugging routine
1. Reproduce the problem with the smallest input.
2. Read the whole message; for panics run «RUST_BACKTRACE=1 cargo run».
3. Add «dbg!» around suspicious values, or split the work until you find the first wrong value.
4. Fix it, and write a test so it never comes back.
Editors with **rust-analyzer** show types and errors as you type; real debuggers come in the Queen rank.`,
        m: ['Printing a struct with {:?} without #[derive(Debug)].', 'Leaving dbg! calls in finished code (cargo clippy can flag them).', 'Changing several things at once, so you never learn which change fixed the bug.'],
        s: 'dbg! prints and returns values with file and line, {:?} and {:#?} show Debug output, eprintln! writes to stderr, assert!/debug_assert! guard assumptions, and RUST_BACKTRACE=1 explains panics.',
        p: { task: 'Take a function that should average three ratings but returns the wrong answer (it divides by 2). Use dbg! to find the bad value, fix it and add an assert_eq! that checks average(1500, 1600, 1700) is 1600.' },
        q: [
          { k: 'mc', q: 'Where does dbg! print?', o: ['To stderr, with the file and line', 'To stdout only', 'To a log file', 'Nowhere in debug builds'], a: 0, e: 'dbg! writes to stderr so it does not mix with normal output.' },
          { k: 'mc', q: 'What does dbg!(x * 2) evaluate to?', o: ['The value of x * 2', '()', 'A String with the debug text', 'true'], a: 0, e: 'dbg! returns its value, so it can wrap expressions in place.' },
          { k: 'mc', q: 'When is debug_assert! checked?', o: ['Only in debug builds', 'Only in release builds', 'Always', 'Only during cargo test'], a: 0, e: 'Release builds remove debug_assert! checks.' },
          {
            k: 'out',
            code: R`#[derive(Debug)]
struct Sq { file: char, rank: u8 }

fn main() {
    let s = Sq { file: 'e', rank: 4 };
    println!("{:?}", s);
}`,
            o: ["Sq { file: 'e', rank: 4 }", 'e4', 'Sq(e, 4)', "{ file: 'e', rank: 4 }"],
            a: 0,
            e: 'Derived Debug prints the struct name and each field.'
          },
          { k: 'fill', q: 'Pretty-print a struct over several lines.', code: 'println!("{___}", position);', a: [':#?'], e: '{:#?} is the pretty Debug format.' },
          {
            k: 'bug',
            code: R`struct Move { from: u8, to: u8 }

fn main() {
    let m = Move { from: 12, to: 28 };
    println!("{:?}", m);
}`,
            a: 1,
            e: 'Move does not implement Debug, so {:?} does not compile.',
            fix: '#[derive(Debug)] struct Move { from: u8, to: u8 }'
          }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'Which trait lets a type be copied implicitly instead of moved?', o: ['Copy', 'Clone', 'Debug', 'Send'], a: 0, e: 'Copy types are duplicated bitwise.' },
      { k: 'mc', q: 'Result has which two variants?', o: ['Ok and Err', 'Some and None', 'True and False', 'Left and Right'], a: 0, e: 'Result<T, E> = Ok(T) | Err(E).' },
      {
        k: 'out',
        code: R`let s1 = String::from("Nf3");
let s2 = &s1;
let s3 = s1.clone() + "+";
println!("{s1} {s2} {s3}");`,
        o: ['Nf3 Nf3 Nf3+', 'Nf3+ Nf3+ Nf3+', 'Error: s1 moved', 'Nf3 Nf3+ Nf3+'],
        a: 0,
        e: 's2 only borrows s1, and the + works on a clone, so s1 is unchanged and still usable.'
      },
      { k: 'mc', q: 'Why can\'t you push to a Vec while you still use a reference to one of its elements?', o: ['push may move the elements to new memory, so the reference could dangle', 'Vec is read-only', 'References are always copies', 'push needs unsafe'], a: 0, e: 'The borrow checker forbids a &mut borrow while a shared borrow is alive.' },
      { k: 'fill', q: 'Collect the words of a line.', code: 'let words: Vec<&str> = line.___().collect();', a: ['split_whitespace'], e: 'split_whitespace yields the words between any whitespace.' },
      {
        k: 'out',
        code: R`println!("{} {}", "chess".len(), "échec".len());`,
        o: ['5 6', '5 5', '6 6', '5 10'],
        a: 0,
        e: 'len counts bytes; é takes two bytes in UTF-8.'
      },
      { k: 'mc', q: 'Which collection keeps its keys in sorted order?', o: ['BTreeMap', 'HashMap', 'HashSet', 'Vec'], a: 0, e: 'BTreeMap iterates in key order; HashMap has no defined order.' },
      {
        k: 'out',
        code: R`let v = vec![4, 9];
match v.get(5) {
    Some(x) => println!("{x}"),
    None => println!("none"),
}`,
        o: ['none', '9', 'panic', '4'],
        a: 0,
        e: 'get(5) is out of range, so it returns None instead of panicking.'
      },
      { k: 'fill', q: 'Use 0 when the Option is None.', code: 'let n = maybe.___(0);', a: ['unwrap_or'], e: 'unwrap_or returns the value or the given default.' },
      { k: 'mc', q: 'How can main use the ? operator?', o: ['Declare it as fn main() -> Result<(), Box<dyn Error>> and end with Ok(())', 'It always can', 'Wrap it in unsafe', 'Only with the anyhow crate'], a: 0, e: 'main may return a Result; an Err makes the program exit with an error.' },
      {
        k: 'bug',
        code: R`fn main() {
    let line = "Ada,1850";
    let (name, rating) = line.split_once(';').unwrap();
    println!("{name} {rating}");
}`,
        a: 3,
        e: 'There is no ; in the line, so split_once returns None and unwrap panics. The separator is a comma.',
        fix: "    let (name, rating) = line.split_once(',').unwrap();"
      },
      {
        k: 'out',
        code: R`let csv = "a,1\nb,2\nc,3";
let total: u32 = csv.lines()
    .filter_map(|l| l.split(',').nth(1))
    .map(|n| n.parse::<u32>().unwrap())
    .sum();
println!("{total}");`,
        o: ['6', '123', '3', 'abc'],
        a: 0,
        e: 'The second field of each line is 1, 2 and 3; their sum is 6.'
      },
      { k: 'mc', q: 'What does «use std::io::{self, Write};» import?', o: ['The io module itself and the Write trait', 'Only the Write trait', 'Everything in std', 'A crate called self'], a: 0, e: 'self inside braces names the module itself.' },
      { k: 'mc', q: 'Which macro prints an expression with its file and line and then returns its value?', o: ['dbg!', 'println!', 'assert!', 'format!'], a: 0, e: 'dbg! is made for quick debugging.' },
      {
        k: 'bug',
        code: R`fn main() {
    let ratings = vec![1500, 1700];
    let avg = ratings.iter().sum::<i32>() / ratings.len();
    println!("{avg}");
}`,
        a: 3,
        e: 'i32 cannot be divided by usize; convert the length first.',
        fix: '    let avg = ratings.iter().sum::<i32>() / ratings.len() as i32;'
      }
    ]
  });
})();
