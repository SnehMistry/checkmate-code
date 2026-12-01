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

Common standard traits: «Debug», «Clone», «PartialEq», «Display», «Iterator», «From/Into», «Default». Many can be derived with «#[derive(...)]».`,
        m: ['Using Box<dyn Trait> when generics would be simpler and faster.', 'Over-constraining generics with many bounds.', 'Forgetting that trait objects need the trait to be object-safe.'],
        s: 'Traits define behaviour with optional defaults; generics give static dispatch; dyn Trait gives dynamic dispatch; derive common traits.',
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
          }
        ],
        p: { task: 'Implement Display for a Square struct so it prints like "e4".' }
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
- **Crates** are packages; add dependencies in «Cargo.toml» or with «cargo add serde».
- «cargo test» runs unit tests, integration tests (in «tests/») and **doc tests** (code in «///» comments!).
- «cargo doc --open» builds documentation.`,
        m: ['Forgetting pub on items used from other modules.', 'Comparing floats with assert_eq!.', 'Putting everything in main.rs.'],
        s: 'Organise with mod and pub, publish/consume crates via Cargo, and test with #[test], integration tests and doc tests.',
        q: [
          { k: 'mc', q: 'What is the default visibility of Rust items?', o: ['Private', 'Public', 'Crate-wide', 'Protected'], a: 0, e: 'Use pub to expose.' },
          { k: 'mc', q: 'Which command runs unit, integration and doc tests?', o: ['cargo test', 'cargo run', 'cargo check', 'rustc --test-all'], a: 0, e: 'cargo test.' },
          { k: 'fill', q: 'Add the serde crate.', code: 'cargo ___ serde', a: ['add'], e: 'cargo add edits Cargo.toml.' }
        ],
        p: { task: 'Create an elo module with expected() and two #[test] functions.' }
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
          { k: 'mc', q: 'Why can\'t you call .sort() on Vec<f64>?', o: ['f64 is not totally ordered (NaN)', 'Floats are immutable', 'Vec cannot hold f64', 'You can'], a: 0, e: 'Use total_cmp or partial_cmp.' }
        ],
        p: { task: 'Call knight_distance((0,0), (7,7)) and print the result (Some(6)).' }
      }
    ],
    exam: [
      { k: 'mc', q: 'What does lifetime elision mean?', o: ['The compiler infers common lifetime patterns', 'Lifetimes are removed at runtime', 'References live forever', 'Memory is leaked'], a: 0, e: 'You only annotate unusual cases.' },
      { k: 'mc', q: 'Generic functions with trait bounds use…', o: ['Static dispatch (monomorphisation)', 'Dynamic dispatch', 'Reflection', 'Garbage collection'], a: 0, e: 'A copy is compiled per concrete type.' }
    ]
  });
})();
