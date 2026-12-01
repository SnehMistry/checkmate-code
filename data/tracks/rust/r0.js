/* Rust — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('rust', 0, {
    title: 'First moves',
    lessons: [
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

### Cargo: Rust's build tool and package manager
~~~bash
cargo new hello_chess
cd hello_chess
cargo run          # compile + run
cargo build --release
~~~
Or use the free [Rust Playground](https://play.rust-lang.org/). Install Rust with «rustup» from rust-lang.org.`,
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
          { k: 'fill', q: 'Create a new project with Cargo.', code: 'cargo ___ hello_chess', a: ['new'], e: 'cargo new creates a project.' }
        ],
        p: { task: 'Open the Rust Playground and print your name and your rating with inline {} arguments.' }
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
          }
        ],
        p: { task: 'Declare a mutable rating, add 25 to it in a loop of 3 rounds and print it.' }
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
«&str» is a borrowed view of text; «String» owns its text and can grow. Functions usually take «&str» so they accept both.`,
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
          { k: 'fill', q: 'Print a Vec using the debug formatter.', code: 'println!("{___}", v);', a: [':?'], e: '{:?} uses the Debug trait.' }
        ],
        p: { task: 'Build the string "Ada (2810)" with format! and print it.' }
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
      }
    ]
  });
})();
