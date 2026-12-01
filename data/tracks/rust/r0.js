/* Rust — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('rust', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Meet Rust',
        b: R`
Rust is a programming language for building **fast and reliable** software. It runs as quickly as C and C++, but its compiler checks your code so carefully that whole families of crashes simply cannot happen.

### Where Rust is used today
- **Browsers and operating systems:** parts of Firefox, Windows, Android and the Linux kernel are written in Rust.
- **Cloud and web:** companies such as Amazon, Cloudflare, Discord and Dropbox use it for fast, safe servers.
- **Command-line tools:** popular tools like ripgrep and fd are Rust programs.
- **WebAssembly and embedded:** Rust runs in web browsers and on tiny microcontrollers.

Rust started as Graydon Hoare's side project, grew up at Mozilla and reached version 1.0 in **2015**. Today it is looked after by the Rust project and the Rust Foundation. A new stable version comes out **every six weeks**.

### Editions
Every few years Rust bundles opt-in changes into an **edition**: 2015, 2018, 2021 and 2024. This course uses the **2021 edition**, which still works perfectly in every new compiler. (Rust 1.85 introduced the 2024 edition; we point out its changes when they matter.)

### Installing Rust
Install with **rustup**, the official toolchain installer, from rust-lang.org. On macOS and Linux:
~~~bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
rustc --version     # the compiler
cargo --version     # the build tool and package manager
rustup update       # get the newest stable Rust later
~~~
On Windows, download «rustup-init.exe» from the same site. No install yet? Use the free [Rust Playground](https://play.rust-lang.org/) in your browser.

### A first taste
~~~rust
fn main() {
    println!("Rust is ready to play!");
}
~~~

Rust can calculate for you too:
~~~rust
fn main() {
    let squares = 8 * 8;
    println!("A chessboard has {} squares.", squares);   // 64
}
~~~
Every Rust program starts running at «fn main()», just as every chess game starts from the same position.`,
        m: ['Installing Rust from a random website instead of using rustup from rust-lang.org.', 'Thinking Rust is only for experts: the compiler is strict, but its messages teach you as you go.', 'Mixing up rustc (the compiler) with cargo (the build tool you normally use).'],
        s: 'Rust is a fast, memory-safe language used in browsers, operating systems, cloud servers and tools; install it with rustup, check it with rustc --version, and every program starts at fn main.',
        p: { task: 'Install Rust with rustup (or open the Rust Playground) and print the sentence "I am learning Rust" followed by 8 * 8 on a second line.', code: R`fn main() {
    // your code here
}` },
        q: [
          { k: 'mc', q: 'Which tool installs and updates the Rust toolchain?', o: ['rustup', 'cargo', 'crates.io', 'clippy'], a: 0, e: 'rustup installs rustc, cargo and friends, and keeps them up to date.' },
          { k: 'mc', q: 'How often is a new stable version of Rust released?', o: ['Every six weeks', 'Once a year', 'Every five years', 'Only when a new edition arrives'], a: 0, e: 'Rust follows a six-week release train.' },
          { k: 'mc', q: 'What is a Rust edition?', o: ['An opt-in set of language changes chosen per project', 'A paid version of Rust', 'A different compiler', 'A list of crates'], a: 0, e: 'Editions (2015, 2018, 2021, 2024) let Rust evolve without breaking old code.' },
          { k: 'out', code: R`fn main() {
    println!("{}", 8 * 8);
}`, o: ['64', '8 * 8', '{}', '88'], a: 0, e: 'The expression 8 * 8 is evaluated and the result 64 replaces {}.' },
          { k: 'fill', q: 'Print the version of the Rust compiler.', code: 'rustc ___', a: ['--version', '-V'], e: 'rustc --version (or -V) prints something like rustc 1.80.0.' },
          { k: 'bug', code: R`fn main {
    println!("Hello, Rust!");
}`, a: 1, e: 'A function needs parentheses for its parameter list, even when it has none.', fix: 'fn main() {' }
        ]
      },
      {
        t: 'Your first Rust program',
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

### Several lines, one program
Statements run from top to bottom, like moves in a game record. «print!» is like «println!» but does **not** add a newline.
~~~rust
fn main() {
    println!("1. e4 e5");
    println!("2. Nf3 Nc6");
    print!("Check");       // no newline yet
    println!("mate!");
}
~~~
Output:
~~~text
1. e4 e5
2. Nf3 Nc6
Checkmate!
~~~

### Cargo: Rust's build tool and package manager
~~~bash
cargo new hello_chess
cd hello_chess
cargo run          # compile + run
cargo build --release
~~~
«cargo new» creates «Cargo.toml» (the project settings) and «src/main.rs» (your code). Or use the free [Rust Playground](https://play.rust-lang.org/). Install Rust with «rustup» from rust-lang.org.`,
        m: ['Forgetting the «!» in println!.', 'Missing semicolons at the end of statements.', 'Fighting the compiler instead of reading its (excellent) error messages.'],
        s: 'Rust programs start at fn main, print with the println! macro using {} placeholders, and are built and run with Cargo.',
        q: [
          {
            k: 'out',
            code: R`let x = 4;
println!("e{}", x);
println!("{x}{x}");`,
            o: ['e4\n44', 'e 4\nxx', 'e4\n{x}{x}', 'Error'],
            a: 0,
            e: '{} and {x} are replaced by the value of x.'
          },
          { k: 'mc', q: 'Why does println! have an exclamation mark?', o: ['It is a macro', 'It is urgent', 'It returns a bool', 'It is unsafe'], a: 0, e: 'Macros are invoked with !.' },
          { k: 'fill', q: 'Create a new project with Cargo.', code: 'cargo ___ hello_chess', a: ['new'], e: 'cargo new creates a project.' },
          {
            k: 'bug',
            code: R`fn main() {
    println!("e4")
    println!("e5");
}`,
            a: 2,
            e: 'A statement that is followed by more code must end with a semicolon; the compiler reports "expected ;".',
            fix: '    println!("e4");'
          },
          {
            k: 'out',
            code: R`print!("a");
print!("b");
println!("c");
println!("d");`,
            o: ['abc\nd', 'a\nb\nc\nd', 'abcd', 'ab\nc\nd'],
            a: 0,
            e: 'print! adds no newline, so a, b and c share a line; println! then ends that line and prints d on the next.'
          }
        ],
        p: { task: 'Open the Rust Playground and print your name and your rating with inline {} arguments.' }
      },
      {
        t: 'Comments and code style',
        b: R`
Comments are notes for humans. The compiler ignores them.

~~~rust
// A line comment runs to the end of the line.
fn main() {
    let moves = 2; // a comment can follow code
    /* A block comment
       can span several lines. */
    println!("{moves}");
}
~~~

### Documentation comments
Three slashes, «///», make a **doc comment**. It describes the item below it, and «cargo doc» turns it into a web page.
~~~rust
/// Returns the value of a knight, measured in pawns.
fn knight_value() -> u32 {
    3
}

fn main() {
    println!("{}", knight_value()); // 3
}
~~~
«//!» at the top of a file documents the whole module or crate.

### Style
Rust has one official style, and a tool applies it for you:
~~~bash
cargo fmt      # rustfmt reformats every file in the project
~~~
Naming rules (the compiler warns if you break them):
- «snake_case» for variables and functions: «best_move».
- «CamelCase» for types: «ChessBoard».
- «SCREAMING_SNAKE_CASE» for constants: «BOARD_SIZE».

Good comments explain **why**, not what. «// add 1» above «x += 1» helps nobody; «// ranks are 1-based on the board» does.`,
        m: ['Writing a single «/» instead of «//», which is a syntax error.', 'Comments that repeat the code instead of explaining why.', 'Leaving out-of-date comments after changing the code.', 'Arguing about formatting instead of running cargo fmt.'],
        s: 'Use // for line comments, /* */ for blocks, /// for doc comments that cargo doc publishes; follow snake_case, CamelCase and SCREAMING_SNAKE_CASE, and let cargo fmt handle layout.',
        p: { task: 'Write a small program with a /// doc comment on a function rook_value() that returns 5, a // comment explaining why, and run cargo fmt on it.', code: R`fn rook_value() -> u32 {
    5
}

fn main() {
    println!("{}", rook_value());
}` },
        q: [
          { k: 'mc', q: 'Which comment style is turned into documentation by cargo doc?', o: ['///', '//', '/* */', '#'], a: 0, e: 'Doc comments start with three slashes.' },
          { k: 'mc', q: 'Which name follows Rust style for a function?', o: ['best_move', 'BestMove', 'BEST_MOVE', 'bestMove'], a: 0, e: 'Functions and variables use snake_case.' },
          {
            k: 'out',
            code: R`fn main() {
    // println!("one");
    println!("two"); // println!("three");
}`,
            o: ['two', 'one\ntwo', 'two\nthree', 'one\ntwo\nthree'],
            a: 0,
            e: 'Everything after // on a line is ignored, so only "two" is printed.'
          },
          { k: 'fill', q: 'Reformat the whole project in the official style.', code: 'cargo ___', a: ['fmt'], e: 'cargo fmt runs rustfmt on every file.' },
          {
            k: 'bug',
            code: R`fn main() {
    / print a greeting
    println!("Hi");
}`,
            a: 2,
            e: 'A single slash is not a comment; it is a syntax error.',
            fix: '    // print a greeting'
          }
        ]
      },
      {
        t: 'Variables, mutability and types',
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
        m: ['Trying to change a variable without mut.', 'Mixing i32 and f64 without «as».', 'Using unwrap() on user input in real programs (it panics on bad input).'],
        s: 'let creates immutable bindings, mut allows changes, shadowing re-declares, types are inferred or annotated, and conversions use «as».',
        q: [
          { k: 'mc', q: 'What happens with «let x = 5; x = 6;»?', o: ['Compile error: cannot assign twice to immutable variable', 'x becomes 6', 'Runtime panic', 'Warning only'], a: 0, e: 'Add mut to allow reassignment.' },
          {
            k: 'out',
            code: R`let x = 5;
let x = x * 2;
println!("{x}");`,
            o: ['10', '5', 'Error', '55'],
            a: 0,
            e: 'Shadowing creates a new x = 10.'
          },
          {
            k: 'bug',
            code: R`fn main() {
    let count = 0;
    count += 1;
    println!("{count}");
}`,
            a: 2,
            e: 'count must be declared mutable.',
            fix: '    let mut count = 0;'
          },
          { k: 'fill', q: 'Make the score changeable.', code: R`let ___ score = 0;
score += 3;`, a: ['mut'], e: 'mut makes a binding mutable.' },
          {
            k: 'out',
            code: R`let a: i32 = 7;
let b = a as f64 / 2.0;
println!("{b}");`,
            o: ['3.5', '3', '4', 'Error: mismatched types'],
            a: 0,
            e: 'a is converted to 7.0 first, so the division is floating-point.'
          }
        ],
        p: { task: 'Declare a mutable rating, add 25 to it in a loop of 3 rounds and print it.' }
      },
      {
        t: 'Numbers, booleans and chars',
        b: R`
### Integers that cannot overflow quietly
Every integer type has a range. A «u8» holds 0 to 255. If a calculation goes past the edge at run time, a **debug** build stops with a panic ("attempt to add with overflow"); a release build wraps around. When overflow is possible, say what you want:

~~~rust
fn main() {
    let small: u8 = 250;
    println!("{:?}", small.checked_add(10));    // None  (would overflow)
    println!("{}", small.wrapping_add(10));     // 4     (wraps past 255)
    println!("{}", small.saturating_add(10));   // 255   (sticks at the max)
    println!("{}", i32::MAX);                    // 2147483647
}
~~~

### Floats
«f64» is the usual floating-point type. Like in every language, floats are approximate: «0.1 + 0.2 == 0.3» is «false». Compare with a small tolerance instead.

### Booleans and characters
«bool» is «true» or «false», combined with «&&» (and), «||» (or) and «!» (not). A «char» is one Unicode character in **single** quotes and takes 4 bytes.

~~~rust
fn main() {
    let in_check = true;
    let has_moves = false;
    let checkmate = in_check && !has_moves;
    println!("{checkmate}");                      // true

    let file = 'e';
    println!("{}", file.is_alphabetic());         // true
    println!("{}", '7'.to_digit(10).unwrap());    // 7
    println!("{}", (file as u8 - b'a') + 1);      // 5  (e is the 5th file)
}
~~~
«b'a'» is a **byte literal**: the number 97 as a «u8».`,
        m: ['Writing a char with double quotes: "N" is a &str, \'N\' is a char.', 'Assuming overflow wraps silently like in C: debug builds panic.', 'Comparing floats with == after arithmetic.'],
        s: 'Integers have fixed ranges, so use checked_, wrapping_ or saturating_ methods when overflow is possible; f64 is approximate; bool uses && || !; char is a 4-byte Unicode character in single quotes.',
        p: { task: 'Start with let hp: u8 = 10; and subtract 15 using saturating_sub and checked_sub. Print both results and explain the difference.', code: R`fn main() {
    let hp: u8 = 10;
    // your code here
}` },
        q: [
          { k: 'mc', q: 'In a debug build, what happens when a u8 calculation goes above 255 at run time?', o: ['The program panics', 'It silently wraps to 0', 'It becomes a u16', 'It becomes None'], a: 0, e: 'Debug builds check for overflow and panic; release builds wrap unless you ask otherwise.' },
          { k: 'mc', q: 'How many bytes does a Rust char take?', o: ['4', '1', '2', 'It depends on the letter'], a: 0, e: 'A char is any Unicode scalar value, stored in 4 bytes.' },
          { k: 'out', code: R`let x: u8 = 200;
println!("{}", x.saturating_add(100));`, o: ['255', '300', '44', 'panic'], a: 0, e: 'saturating_add stops at the maximum value, 255.' },
          { k: 'out', code: R`let a = 5;
println!("{}", a > 3 && a < 5);`, o: ['false', 'true', '5', 'Error'], a: 0, e: '5 > 3 is true but 5 < 5 is false, and true && false is false.' },
          { k: 'fill', q: 'Add 1, getting None instead of overflowing.', code: 'let next = moves.___(1);', a: ['checked_add'], e: 'checked_add returns Some(sum) or None on overflow.' },
          {
            k: 'bug',
            code: R`fn main() {
    let piece: char = "N";
    println!("{piece}");
}`,
            a: 2,
            e: 'Double quotes make a &str. A char needs single quotes.',
            fix: "    let piece: char = 'N';"
          }
        ]
      },
      {
        t: 'Operators, strings and formatting',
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
«&str» is a borrowed view of text; «String» owns its text and can grow. Functions usually take «&str» so they accept both.

### Building text step by step
~~~rust
fn main() {
    let name = "Magnus";
    let rating = 2830;
    let line = format!("{name} ({rating})");
    println!("{line}");          // Magnus (2830)
    println!("{}", line.len());  // 13
    for c in "e4!".chars() {
        print!("[{c}]");
    }
    println!();                  // [e][4][!]
}
~~~
«.chars()» walks through the characters one by one, which is the safe way to look at each letter.`,
        m: ['Indexing a string with s[0] — not allowed (UTF-8). Use .chars().nth(0).', 'Slicing in the middle of a multi-byte character (panics).', 'Forgetting {:?} for types that do not implement Display.'],
        s: 'Arithmetic and formatting via format!/println!; &str borrows text, String owns it; use {:?} for debug output.',
        q: [
          {
            k: 'out',
            code: R`let s = "knight";
println!("{}", &s[1..4]);`,
            o: ['nig', 'kni', 'nigh', 'Error'],
            a: 0,
            e: 'Byte range 1 up to (not including) 4.'
          },
          { k: 'mc', q: 'Which type owns growable text?', o: ['String', '&str', 'char', '&String'], a: 0, e: 'String is heap-allocated and owned.' },
          { k: 'fill', q: 'Print a Vec using the debug formatter.', code: 'println!("{___}", v);', a: [':?'], e: '{:?} uses the Debug trait.' },
          {
            k: 'bug',
            code: R`fn main() {
    let mut s = "e4";
    s.push_str(" e5");
    println!("{s}");
}`,
            a: 2,
            e: 'A string literal is a borrowed &str, which cannot grow. push_str needs an owned String.',
            fix: '    let mut s = String::from("e4");'
          },
          { k: 'out', code: R`println!("[{:>4}]", "ab");`, o: ['[  ab]', '[ab  ]', '[ ab ]', '[ab]'], a: 0, e: '{:>4} right-aligns in a field 4 wide, so two spaces come first.' }
        ],
        p: { task: 'Build the string "Ada (2810)" with format! and print it.' }
      },
      {
        t: 'Reading keyboard input',
        b: R`
Programs get more fun when they listen. «std::io::stdin()» reads what the user types.

~~~rust
use std::io;

fn main() {
    println!("What is your name?");
    let mut name = String::new();
    io::stdin()
        .read_line(&mut name)
        .expect("failed to read line");
    println!("Hello, {}!", name.trim());
}
~~~

Step by step:
1. «String::new()» makes an empty, growable string. It must be «mut» because «read_line» writes into it.
2. «read_line(&mut name)» lends the string to «read_line» so it can **append** the line, including the Enter key's «\n».
3. «read_line» returns a «Result» (success or failure). «.expect(...)» stops the program with that message if reading failed.
4. «.trim()» removes the newline and any spaces at the ends.

### Turning text into numbers
Everything typed arrives as text. «parse» converts it, and can fail, so we «match» on the answer:
~~~rust
use std::io;

fn main() {
    println!("Enter your rating:");
    let mut line = String::new();
    io::stdin().read_line(&mut line).expect("read failed");
    match line.trim().parse::<u32>() {
        Ok(rating) => println!("Next goal: {}", rating + 100),
        Err(_) => println!("That is not a whole number."),
    }
}
~~~

The Rust Playground cannot send keyboard input, so run these with «cargo run» on your own machine. If you use «print!» for a prompt (no newline), call «io::stdout().flush()» (with «use std::io::Write;») so the prompt appears before the program waits.`,
        m: ['Forgetting «mut» on the String passed to read_line.', 'Parsing without trim(): "42\\n" is not a number, so parse fails.', 'Reusing the same String in a loop without clear(): read_line appends, it does not replace.'],
        s: 'Create a mutable String, call io::stdin().read_line(&mut s), handle the Result, trim() the newline and parse() into numbers with a match for bad input.',
        p: { task: 'Ask for two ratings, read them with read_line, parse them as i32 and print their difference.', code: R`use std::io;

fn main() {
    let mut a = String::new();
    io::stdin().read_line(&mut a).expect("read failed");
    // read the second rating, parse both, print a - b
}` },
        q: [
          { k: 'mc', q: 'Why do we call trim() after read_line?', o: ['To remove the newline (and spaces) at the end', 'To make the text uppercase', 'To convert it to a number', 'To free the memory'], a: 0, e: 'read_line keeps the Enter key as \\n at the end of the string.' },
          { k: 'mc', q: 'What does read_line return?', o: ['A Result holding the number of bytes read', 'The line as a String', 'A bool', 'Nothing'], a: 0, e: 'It appends to your String and returns io::Result<usize>.' },
          { k: 'fill', q: 'Lend the string mutably to read_line.', code: 'io::stdin().read_line(___ line).expect("read failed");', a: ['&mut'], e: 'read_line needs a mutable borrow so it can write into the string.' },
          {
            k: 'bug',
            code: R`use std::io;

fn main() {
    let line = String::new();
    io::stdin().read_line(&mut line).expect("read failed");
    println!("{}", line.trim());
}`,
            a: 4,
            e: 'You cannot borrow an immutable variable as mutable. The String must be declared mut.',
            fix: '    let mut line = String::new();'
          },
          {
            k: 'out',
            code: R`let line = String::from("  42\n");
let n: i32 = line.trim().parse().unwrap();
println!("{}", n * 2);`,
            o: ['84', '4242', 'panic', '42'],
            a: 0,
            e: 'trim removes the spaces and newline, "42" parses to 42, and 42 * 2 = 84.'
          }
        ]
      },
      {
        t: 'Reading compiler errors',
        b: R`
The Rust compiler is strict, but it is also a patient coach. Learning to read its messages is the fastest way to improve.

### Anatomy of an error
This program tries to change an immutable variable (it does **not** compile):
~~~rust
fn main() {
    let x = 5;
    x = 6;
    println!("{x}");
}
~~~
«cargo build» answers with something like:
~~~text
error[E0384]: cannot assign twice to immutable variable ${"`"}x${"`"}
 --> src/main.rs:3:5
  |
2 |     let x = 5;
  |         - first assignment to ${"`"}x${"`"}
3 |     x = 6;
  |     ^^^^^ cannot assign twice to immutable variable
  |
help: consider making this binding mutable
~~~
Read it in order:
1. **What** went wrong: the first line, with an error code like «E0384».
2. **Where**: file, line and column («src/main.rs:3:5»).
3. **Why**: the arrows and labels point at the exact code.
4. **How to fix**: the «help:» lines often suggest the fix.

For a longer explanation, run «rustc --explain E0384». «cargo check» finds errors much faster than a full build because it skips producing a program.

### Warnings vs errors
Warnings (like an unused variable) do not stop the build, but read them: they often point at real mistakes.

### Panics: errors while running
Some problems can only be found while the program runs. Then it **panics**: it stops and prints a message.
~~~rust
fn main() {
    let moves = vec!["e4", "e5"];
    println!("{}", moves.len());   // 2
    println!("{}", moves[5]);      // compiles, but panics here
}
~~~
It prints something like this (recent Rust versions also show a thread ID, as in «thread 'main' (12345) panicked at …»):
~~~text
thread 'main' panicked at src/main.rs:4:20:
index out of bounds: the len is 2 but the index is 5
~~~
Run with «RUST_BACKTRACE=1 cargo run» to see the chain of function calls that led to the panic.`,
        m: ['Reading only the last line of the output; the first error is usually the real cause.', 'Ignoring the help: suggestions.', 'Treating warnings as noise.', 'Confusing a compile error (no program is produced) with a panic (the program started and then stopped).'],
        s: 'Compiler errors say what, where, why and often how to fix; use rustc --explain for error codes and cargo check for speed; panics are run-time stops, and RUST_BACKTRACE=1 shows how you got there.',
        p: { task: 'Write a program that uses an unused variable and assigns to an immutable one. Read both messages, run rustc --explain on the error code, then fix the program.' },
        q: [
          { k: 'mc', q: 'Which command explains an error code such as E0384 in detail?', o: ['rustc --explain E0384', 'cargo doc E0384', 'rustup explain E0384', 'cargo fix --code E0384'], a: 0, e: 'rustc --explain prints a long description with examples.' },
          { k: 'mc', q: 'What is the difference between a compile error and a panic?', o: ['A compile error stops the build; a panic stops a running program', 'They are the same', 'A panic is only a warning', 'Compile errors happen in release builds only'], a: 0, e: 'With a compile error no program exists; a panic happens at run time.' },
          { k: 'mc', q: 'Why use cargo check while writing code?', o: ['It finds errors quickly without producing a program', 'It runs the tests', 'It formats the code', 'It publishes the crate'], a: 0, e: 'cargo check skips code generation, so it is much faster.' },
          { k: 'out', code: R`fn main() {
    let unused = 3;
    println!("ok");
}`, o: ['ok', 'Compile error: unused variable', '3', 'Nothing'], a: 0, e: 'An unused variable is only a warning; the program still compiles and prints ok.' },
          { k: 'fill', q: 'Show a backtrace when the program panics.', code: 'RUST_BACKTRACE=___ cargo run', a: ['1', 'full'], e: 'RUST_BACKTRACE=1 (or full) prints the call chain.' },
          {
            k: 'bug',
            code: R`fn main() {
    let rating: i32 = "1500";
    println!("{rating}");
}`,
            a: 2,
            e: 'error[E0308]: mismatched types. "1500" is text, but rating is declared as i32.',
            fix: '    let rating: i32 = 1500;'
          }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'Which integer type is used for indexing and lengths?', o: ['usize', 'i32', 'u8', 'f64'], a: 0, e: 'usize matches pointer size.' },
      {
        k: 'out',
        code: R`let a = 9;
let b = 2;
println!("{}", a / b);`,
        o: ['4', '4.5', '5', 'Error'],
        a: 0,
        e: 'Integer division truncates.'
      },
      { k: 'mc', q: 'In which year did Rust reach version 1.0?', o: ['2015', '2010', '2021', '1995'], a: 0, e: 'Rust 1.0 was released in May 2015.' },
      { k: 'mc', q: 'Which file holds a Cargo project\'s name, version and dependencies?', o: ['Cargo.toml', 'main.rs', 'Cargo.lock only', 'rustfmt.toml'], a: 0, e: 'Cargo.toml is the manifest created by cargo new.' },
      { k: 'out', code: R`print!("Nf");
print!("3");
println!("+");`, o: ['Nf3+', 'Nf\n3\n+', 'Nf 3 +', 'Nf3\n+'], a: 0, e: 'print! adds no newline, so all three pieces land on one line.' },
      { k: 'fill', q: 'Write a doc comment for the function below.', code: R`___ Returns the number of squares on a board.
fn squares() -> u32 { 64 }`, a: ['///'], e: 'Three slashes make a doc comment that cargo doc publishes.' },
      {
        k: 'bug',
        code: R`fn main() {
    let total: i32 = 10;
    let avg: f64 = total / 4.0;
    println!("{avg}");
}`,
        a: 3,
        e: 'Rust never mixes i32 and f64 automatically. Convert with as first.',
        fix: '    let avg: f64 = total as f64 / 4.0;'
      },
      { k: 'out', code: R`let x: u8 = 255;
println!("{}", x.wrapping_add(1));`, o: ['0', '256', '255', 'panic'], a: 0, e: 'wrapping_add wraps past the maximum back to 0, without panicking.' },
      { k: 'out', code: R`let s = String::from("rook");
println!("{}", s.to_uppercase() + "!");`, o: ['ROOK!', 'rook!', 'Rook!', 'Error'], a: 0, e: 'to_uppercase returns a new String, and String + &str appends.' },
      { k: 'fill', q: 'Build a String without printing it.', code: 'let title = ___!("{} vs {}", white, black);', a: ['format'], e: 'format! works like println! but returns a String.' },
      { k: 'mc', q: 'The user types e4 and presses Enter. What does read_line put into the empty String?', o: ['"e4" followed by a newline', '"e4" only', 'The number 4', 'Nothing until trim is called'], a: 0, e: 'read_line keeps the line ending, which is why we trim.' },
      {
        k: 'bug',
        code: R`use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).expect("read failed");
    let n: u32 = line.parse().unwrap();
    println!("{}", n + 1);
}`,
        a: 6,
        e: 'line still ends with a newline, so parse fails and unwrap panics. Trim first.',
        fix: '    let n: u32 = line.trim().parse().unwrap();'
      },
      { k: 'mc', q: 'In "error[E0308]: mismatched types", what is E0308?', o: ['An error code you can look up with rustc --explain', 'The line number', 'The number of errors', 'A memory address'], a: 0, e: 'Every error kind has a code with a detailed explanation.' }
    ]
  });
})();
