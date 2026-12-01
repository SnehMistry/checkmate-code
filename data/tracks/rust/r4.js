/* Rust — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('rust', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Stack, heap and Drop',
        b: R`
To command the centre you need to know where your pieces really stand. In Rust that means knowing where values live in memory.

### Stack and heap
- The **stack** holds each function's local values. It is very fast, but every value's size must be known when compiling.
- The **heap** holds data whose size can change or is only known at run time: the contents of a «String», «Vec» or «Box». The stack keeps a small handle (pointer, length, capacity) that points to it.

~~~rust
use std::mem::size_of;

fn main() {
    println!("{}", size_of::<u8>());                // 1
    println!("{}", size_of::<[u64; 8]>());          // 64: stored inline
    println!("{}", size_of::<Box<[u64; 8]>>());     // 8 on 64-bit: just a pointer
    println!("{}", size_of::<String>());            // 24 on 64-bit: pointer, capacity, length
    println!("{}", size_of::<Option<Box<u8>>>());   // 8: None uses the null pointer
    let s = String::from("e4");
    println!("{} {}", s.len(), s.capacity() >= 2);  // 2 true
}
~~~

### Drop: cleanup at a known moment
When an owner goes out of scope, Rust calls «drop» on the value and frees its heap memory. Values in one scope are dropped in **reverse** order of declaration. You can run your own code at that moment by implementing the «Drop» trait. This pattern (resources tied to an owner's lifetime) is called **RAII**: files close, locks unlock and sockets disconnect automatically.
~~~rust
struct Clock {
    name: &'static str,
}

impl Drop for Clock {
    fn drop(&mut self) {
        println!("{} clock stopped", self.name);
    }
}

fn main() {
    let _white = Clock { name: "white" };
    {
        let _black = Clock { name: "black" };
        println!("inner block ends");
    }                                  // black is dropped here
    let blitz = Clock { name: "blitz" };
    drop(blitz);                       // drop early, by hand
    println!("main ends");
}                                      // white is dropped here
~~~
~~~text
inner block ends
black clock stopped
blitz clock stopped
main ends
white clock stopped
~~~
Careful: «let _ = value;» does not bind at all, so the value is dropped immediately. «let _name = value;» keeps it alive until the end of the scope.`,
        m: ['Calling value.drop() directly — call drop(value) instead.', 'Writing let _ = guard; and losing a lock guard or resource instantly.', 'Thinking Rust has a garbage collector: memory is freed at a precise, predictable point.'],
        s: 'Fixed-size values live inline on the stack; String, Vec and Box keep data on the heap; owners drop values at the end of their scope in reverse order, and the Drop trait (RAII) runs cleanup automatically.',
        p: { task: 'Write a struct Timer that prints how long it lived when dropped (use std::time::Instant). Create one at the start of a function that sums 1..=1_000_000 and watch the message appear when the function returns.' },
        q: [
          { k: 'mc', q: 'When is a value dropped?', o: ['When its owner goes out of scope, or when drop() is called on it', 'When the garbage collector runs', 'Only at the end of the program', 'When it is printed'], a: 0, e: 'Ownership makes the moment of cleanup predictable.' },
          { k: 'mc', q: 'In which order are variables of one scope dropped?', o: ['Reverse order of declaration', 'Declaration order', 'Alphabetical order', 'Random order'], a: 0, e: 'Later values may depend on earlier ones, so they go first.' },
          {
            k: 'out',
            code: R`struct Noisy(&'static str);
impl Drop for Noisy {
    fn drop(&mut self) { println!("drop {}", self.0); }
}

fn main() {
    let _a = Noisy("a");
    let _b = Noisy("b");
    println!("end");
}`,
            o: ['end\ndrop b\ndrop a', 'end\ndrop a\ndrop b', 'drop a\ndrop b\nend', 'end'],
            a: 0,
            e: 'Both live until the end of main and are dropped in reverse order.'
          },
          {
            k: 'out',
            code: R`struct Noisy(&'static str);
impl Drop for Noisy {
    fn drop(&mut self) { println!("drop {}", self.0); }
}

fn main() {
    let _ = Noisy("x");
    println!("after");
}`,
            o: ['drop x\nafter', 'after\ndrop x', 'after', 'drop x'],
            a: 0,
            e: 'let _ = does not bind the value, so it is dropped at the end of that statement.'
          },
          { k: 'fill', q: 'Free a value before the end of its scope.', code: 'std::mem::___(big_table);', a: ['drop'], e: 'drop takes ownership and lets the value go immediately.' },
          {
            k: 'bug',
            code: R`fn main() {
    let v = vec![1, 2, 3];
    v.drop();
    println!("freed");
}`,
            a: 3,
            e: 'Calling the destructor method directly is not allowed (error E0040). Use the drop function.',
            fix: '    drop(v);'
          }
        ]
      },
      {
        t: 'Smart pointers: Box, Rc and RefCell',
        b: R`
A **smart pointer** is a value that points to data and adds a rule about ownership.
- «Box<T>» — one owner, data on the heap.
- «Rc<T>» — several owners in one thread (reference counted).
- «Arc<T>» — like Rc, but safe across threads.
- «RefCell<T>» — **interior mutability**: borrow rules checked at run time instead of compile time.
- «Weak<T>» — a non-owning link, used to break Rc cycles.

### Box for recursive types
A type that contains itself would have infinite size. A «Box» has a fixed size (one pointer), so it breaks the loop:
~~~rust
#[derive(Debug)]
enum Line {
    End,
    Move(String, Box<Line>),     // a variation: a move, then the rest
}

fn length(line: &Line) -> usize {
    match line {
        Line::End => 0,
        Line::Move(_, rest) => 1 + length(rest),
    }
}

fn main() {
    let line = Line::Move("e4".into(), Box::new(Line::Move("e5".into(), Box::new(Line::End))));
    println!("{}", length(&line));      // 2
}
~~~

### Rc and RefCell: shared, changeable data
~~~rust
use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let shared_log = Rc::new(RefCell::new(Vec::new()));
    let white = Rc::clone(&shared_log);      // cheap: only bumps a counter
    let black = Rc::clone(&shared_log);

    white.borrow_mut().push("e4");
    black.borrow_mut().push("e5");

    println!("{:?}", shared_log.borrow());          // ["e4", "e5"]
    println!("{}", Rc::strong_count(&shared_log));  // 3
}
~~~
RefCell still enforces "many readers or one writer", but at run time: breaking the rule **panics** («already borrowed»). Two Rc values pointing at each other never reach a count of zero and leak; use «Weak» for back-links such as child-to-parent.`,
        m: ['Reaching for Rc<RefCell<T>> everywhere instead of rethinking ownership.', 'Holding a borrow() while calling borrow_mut() on the same RefCell (run-time panic).', 'Creating Rc cycles that never get freed — use Weak for back-references.'],
        s: 'Box puts one owner\'s data on the heap and makes recursive types possible; Rc shares ownership in one thread; RefCell moves borrow checks to run time; Weak breaks cycles; Arc is the thread-safe Rc.',
        p: { task: 'Model a tournament where several Game values share one Rc<RefCell<Vec<String>>> results log. Add a result from each game and print the log and Rc::strong_count.' },
        q: [
          { k: 'mc', q: 'Why does a recursive enum need Box?', o: ['Without it the type would have infinite size', 'Box makes it faster', 'Enums must live on the heap', 'To make it thread-safe'], a: 0, e: 'Box has a fixed size, so the compiler can lay out the enum.' },
          { k: 'mc', q: 'What happens if you call borrow_mut() on a RefCell that is already borrowed?', o: ['The program panics at run time', 'Compile error', 'It waits', 'It silently returns a copy'], a: 0, e: 'RefCell checks the borrowing rules while the program runs.' },
          {
            k: 'out',
            code: R`use std::rc::Rc;
let a = Rc::new(5);
let b = Rc::clone(&a);
{
    let _c = Rc::clone(&a);
    println!("{}", Rc::strong_count(&a));
}
println!("{} {}", Rc::strong_count(&a), *b + 1);`,
            o: ['3\n2 6', '3\n3 6', '2\n2 6', '1\n1 5'],
            a: 0,
            e: 'a, b and _c make 3; _c is dropped at the end of the block, leaving 2. *b is 5.'
          },
          { k: 'fill', q: 'Make another owner of the same Rc data.', code: 'let owner2 = Rc::___(&owner1);', a: ['clone'], e: 'Rc::clone increases the reference count; it does not copy the data.' },
          {
            k: 'bug',
            code: R`use std::cell::RefCell;

fn main() {
    let moves = RefCell::new(vec!["e4"]);
    let first = moves.borrow();
    moves.borrow_mut().push("e5");
    println!("{:?}", first);
}`,
            a: 5,
            e: 'first keeps a shared borrow alive, so borrow_mut panics with "already borrowed". Copy the &str out so the borrow ends at once.',
            fix: '    let first = moves.borrow()[0];'
          }
        ]
      },
      {
        t: 'Fearless concurrency',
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
- **Tokio** is the most popular async runtime for network servers («async fn», «.await»).

### Scoped threads: borrowing without Arc
«thread::scope» (Rust 1.63+) guarantees every thread finishes before the scope ends, so threads may borrow local data directly:
~~~rust
use std::thread;

fn main() {
    let positions = vec![20u64, 400, 8902, 197281];   // perft counts, depths 1–4
    let mut totals = [0u64; 2];
    thread::scope(|s| {
        let (left, right) = positions.split_at(2);
        let (t0, t1) = totals.split_at_mut(1);
        s.spawn(move || t0[0] = left.iter().sum());
        s.spawn(move || t1[0] = right.iter().sum());
    });                                            // both threads joined here
    println!("{}", totals[0] + totals[1]);         // 206603
}
~~~
Each thread gets its own non-overlapping «&mut» half, so the borrow checker can prove there is no race.`,
        m: ['Using Rc across threads (not Send) — use Arc.', 'Holding a MutexGuard across an .await or long work.', 'Deadlocks from locking in different orders (Rust prevents races, not deadlocks).', 'Forgetting move on a thread::spawn closure that uses local variables.'],
        s: 'Arc + Mutex share state, channels pass messages, scoped threads borrow local data, Send/Sync are compiler-checked, Rayon parallelises data, Tokio runs async I/O.',
        q: [
          { k: 'mc', q: 'Which smart pointer shares ownership across threads?', o: ['Arc', 'Rc', 'Box', 'Cell'], a: 0, e: 'Atomic reference counting.' },
          { k: 'mc', q: 'Does Rust prevent deadlocks at compile time?', o: ['No — it prevents data races, not deadlocks', 'Yes', 'Only with Rayon', 'Only in release mode'], a: 0, e: 'Lock ordering is still your job.' },
          { k: 'mc', q: 'What does «move» before a closure do?', o: ['Moves captured variables into the closure', 'Moves the closure to a thread', 'Makes it async', 'Copies the stack'], a: 0, e: 'Needed so the thread owns its data.' },
          { k: 'fill', q: 'Share a counter between threads.', code: 'let counter = ___::new(Mutex::new(0));', a: ['Arc', 'std::sync::Arc'], e: 'Arc lets several threads own the Mutex.' },
          {
            k: 'bug',
            code: R`use std::thread;

fn main() {
    let moves = vec!["e4", "e5"];
    let handle = thread::spawn(|| {
        println!("{:?}", moves);
    });
    handle.join().unwrap();
}`,
            a: 5,
            e: 'A spawned thread may outlive main\'s local variables, so the closure must own them.',
            fix: '    let handle = thread::spawn(move || {'
          },
          {
            k: 'out',
            code: R`use std::thread;
let mut count = 0;
thread::scope(|s| {
    s.spawn(|| count += 5);
});
println!("{count}");`,
            o: ['5', '0', 'It depends on scheduling', 'Error: count is borrowed'],
            a: 0,
            e: 'The scope waits for the thread, so the update is always finished before println! runs.'
          }
        ],
        p: { task: 'Use Rayon (par_iter) in a Cargo project to sum piece values for a large Vec.' }
      },
      {
        t: 'Async Rust with Tokio',
        b: R`
Threads are great for heavy calculation. But a chess server might hold 100,000 connections that are mostly **waiting**. One thread each would be too costly. **Async** code lets a few threads juggle thousands of waiting tasks.

### Futures and .await
An «async fn» returns a **future**: a value describing work that has not happened yet. Futures are **lazy**: nothing runs until you «.await» them. Rust has no built-in runtime; the community standard is **Tokio**.
~~~bash
cargo add tokio --features full
~~~
~~~rust
use std::time::Duration;
use tokio::time::sleep;

async fn think(engine: &str, ms: u64) -> String {
    sleep(Duration::from_millis(ms)).await;   // waits without blocking the thread
    format!("{engine} found a move")
}

#[tokio::main]
async fn main() {
    let (a, b) = tokio::join!(think("Stockfish", 200), think("Leela", 100));
    println!("{a}");
    println!("{b}");     // both finish after about 200 ms in total, not 300
}
~~~
«tokio::join!» runs futures concurrently and returns their results in the order you wrote them.

### Spawning tasks
~~~rust
use tokio::task;

#[tokio::main]
async fn main() {
    let mut handles = Vec::new();
    for depth in 1..=3u32 {
        handles.push(task::spawn(async move { depth * 10 }));
    }
    let mut total = 0;
    for h in handles {
        total += h.await.unwrap();      // a JoinHandle resolves to a Result
    }
    println!("{total}");                // 60
}
~~~

### Rules of thumb
- Async is for **I/O-bound** work (network, files, timers). For CPU-heavy work use threads or Rayon, or «tokio::task::spawn_blocking».
- Never call blocking functions like «std::thread::sleep» inside async code: they freeze the worker thread for every task on it.
- Do not hold a «std::sync::MutexGuard» across an «.await».
- Popular async crates: **axum** (web servers), **reqwest** (HTTP client), **sqlx** (databases).`,
        m: ['Calling an async fn without .await and wondering why nothing happened.', 'Blocking inside async code with std::thread::sleep or heavy loops.', 'Using async for CPU-bound work where threads or Rayon fit better.'],
        s: 'async fn returns a lazy future that runs when awaited; Tokio provides the runtime (#[tokio::main]), join! runs futures concurrently, spawn creates tasks; async suits I/O-bound work and must never block.',
        p: { task: 'With Tokio, write async fn fetch_rating(name: &str) -> u32 that sleeps 50 ms and returns a fake rating. Spawn five tasks for five players, await them all and print the total.' },
        q: [
          { k: 'mc', q: 'What happens when you call an async fn but never .await the result?', o: ['Nothing runs: futures are lazy (the compiler warns)', 'It runs in the background', 'It runs immediately and blocks', 'The program panics'], a: 0, e: 'A future does no work until it is polled, usually by .await.' },
          { k: 'mc', q: 'Which kind of program benefits most from async?', o: ['A server waiting on many network connections', 'A tight numeric loop', 'A program with no I/O', 'A single-shot calculator'], a: 0, e: 'Async shines when tasks spend most of their time waiting.' },
          { k: 'mc', q: 'Why avoid std::thread::sleep inside async code?', o: ['It blocks the worker thread and stalls the other tasks on it', 'It does not compile', 'It sleeps for zero time', 'It cancels the task'], a: 0, e: 'Use tokio::time::sleep(...).await instead.' },
          {
            k: 'out',
            code: R`#[tokio::main]
async fn main() {
    let fut = async { println!("inside"); 7 };
    println!("before");
    let n = fut.await;
    println!("after {n}");
}`,
            o: ['before\ninside\nafter 7', 'inside\nbefore\nafter 7', 'before\nafter 7', 'inside\nafter 7'],
            a: 0,
            e: 'Creating the async block runs nothing; its body runs only at .await.'
          },
          { k: 'fill', q: 'Wait for the future\'s result.', code: 'let page = fetch(url).___;', a: ['await'], e: '.await suspends until the future completes.' },
          {
            k: 'bug',
            code: R`async fn best_move() -> &'static str { "e4" }

#[tokio::main]
async fn main() {
    let m = best_move();
    println!("{m}");
}`,
            a: 5,
            e: 'best_move() returns a future, not a &str. Await it to get the value.',
            fix: '    let m = best_move().await;'
          }
        ]
      },
      {
        t: 'Performance and unsafe',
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

### Measuring with criterion
Put benchmarks in «benches/», add criterion as a dev-dependency and register the bench in «Cargo.toml» with «[[bench]] name = "eval"» and «harness = false». Then run «cargo bench».
~~~rust
// benches/eval.rs
use criterion::{criterion_group, criterion_main, Criterion};
use std::hint::black_box;

fn material(pieces: &[u32]) -> u32 {
    pieces.iter().sum()
}

fn bench_material(c: &mut Criterion) {
    let pieces = vec![1, 1, 1, 3, 3, 5, 9];
    c.bench_function("material", |b| b.iter(|| material(black_box(&pieces))));
}

criterion_group!(benches, bench_material);
criterion_main!(benches);
~~~
«black_box» stops the optimiser from deleting work whose result is never used.

### unsafe
«unsafe» blocks unlock raw pointers, FFI calls to C and a few other operations the compiler cannot verify. They do not turn off the borrow checker — they mark places where *you* promise correctness. Keep them tiny, documented («// SAFETY: ...») and wrapped in safe APIs.
~~~rust
fn main() {
    let v = vec![10, 20, 30];
    let i = 1;
    assert!(i < v.len());
    // SAFETY: the assert above guarantees i is in bounds.
    let x = unsafe { *v.get_unchecked(i) };
    println!("{x}");   // 20
}
~~~
Measure first: the bounds check you remove this way is rarely the bottleneck.`,
        m: ['Benchmarking debug builds (often 10–50× slower).', 'Cloning large data in hot loops.', 'Large unsafe blocks without SAFETY comments.'],
        s: 'Benchmark release builds with criterion, profile with flamegraphs, avoid allocations, trust zero-cost iterators, and keep unsafe tiny and justified.',
        q: [
          { k: 'mc', q: 'Which crate is the standard for Rust benchmarks?', o: ['criterion', 'serde', 'tokio', 'clap'], a: 0, e: 'criterion gives statistically sound results.' },
          { k: 'mc', q: 'Does «unsafe» disable the borrow checker?', o: ['No', 'Yes, entirely', 'Only for Strings', 'Only in tests'], a: 0, e: 'It only unlocks specific extra powers.' },
          {
            k: 'out',
            code: R`let x: u64 = 0b1011;
println!("{}", x.count_ones());`,
            o: ['3', '4', '11', '2'],
            a: 0,
            e: '1011 has three 1 bits.'
          },
          { k: 'fill', q: 'Build with optimisations before measuring.', code: 'cargo build ___', a: ['--release', '-r'], e: 'The release profile turns on optimisations.' },
          {
            k: 'bug',
            code: R`fn main() {
    let x = 5;
    let p = &x as *const i32;
    println!("{}", *p);
}`,
            a: 4,
            e: 'Creating a raw pointer is safe, but dereferencing it requires an unsafe block.',
            fix: '    println!("{}", unsafe { *p });'
          }
        ],
        p: { task: 'Write a bitboard for the four centre squares (d4, e4, d5, e5) and count its bits.' }
      },
      {
        t: 'Macros with macro_rules!',
        b: R`
A **macro** is code that writes code. It runs at compile time, before type checking. You have used many: «println!», «vec!», «format!», «assert_eq!».

### Declarative macros
«macro_rules!» matches patterns of code and expands them into new code:
~~~rust
macro_rules! square {
    ($file:expr, $rank:expr) => {
        format!("{}{}", $file, $rank)
    };
}

macro_rules! max_of {
    ($x:expr) => { $x };
    ($x:expr, $($rest:expr),+) => {{
        let a = $x;
        let b = max_of!($($rest),+);
        if a > b { a } else { b }
    }};
}

fn main() {
    println!("{}", square!("e", 4));       // e4
    println!("{}", max_of!(3, 9, 5));       // 9
}
~~~
- «$x:expr» captures an expression. Other fragment types: «ident», «ty», «literal», «pat», «block», «tt» (any token).
- «$( … ),+» repeats one or more times, separated by commas; «*» means zero or more.

### Accepting any number of items
~~~rust
macro_rules! board_row {
    ($($piece:expr),* $(,)?) => {{
        let mut row = Vec::new();
        $( row.push($piece); )*
        row
    }};
}

fn main() {
    let back_rank = board_row!['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
    let text: String = back_rank.iter().collect();
    println!("{text}");                    // RNBQKBNR
    println!("{}", back_rank.len());       // 8
}
~~~
«$(,)?» allows an optional trailing comma.

### Procedural macros
«#[derive(Debug)]», «#[tokio::main]» and serde's derives are **procedural macros**: Rust functions in a special «proc-macro» crate that receive tokens and return new tokens, usually written with the **syn** and **quote** crates. To see what any macro expands to, install the third-party tool «cargo-expand» and run «cargo expand».

Use a macro only when a function or generic cannot do the job: macros are harder to read, debug and document.`,
        m: ['Forgetting the ! when calling a macro.', 'Writing a macro where a generic function would do.', 'Expecting $x:expr to be pasted as plain text: it stays one grouped expression.'],
        s: 'macro_rules! matches token patterns with fragments like expr, ident and tt and repetitions like $(…),*; procedural macros (derive, attribute) transform tokens in a proc-macro crate; prefer functions when they suffice.',
        p: { task: 'Write a macro moves! that turns moves!("e4", "e5", "Nf3") into a Vec<String>, and a macro piece_value! that maps the identifiers pawn, knight, bishop, rook and queen to 1, 3, 3, 5 and 9.' },
        q: [
          { k: 'mc', q: 'When are macros expanded?', o: ['At compile time, before type checking', 'At run time', 'When the program starts', 'Only in debug builds'], a: 0, e: 'Expansion produces ordinary code that is then compiled.' },
          { k: 'mc', q: 'What kind of macro is #[derive(Debug)]?', o: ['A procedural (derive) macro', 'A macro_rules! macro', 'A function', 'A trait object'], a: 0, e: 'Derives are procedural macros that generate impl blocks.' },
          {
            k: 'out',
            code: R`macro_rules! twice {
    ($e:expr) => { $e * 2 };
}

fn main() {
    println!("{}", twice!(1 + 2));
}`,
            o: ['6', '5', '3', 'Error'],
            a: 0,
            e: 'An expr fragment stays grouped, so it means (1 + 2) * 2, not 1 + 2 * 2.'
          },
          { k: 'fill', q: 'Capture a name (identifier).', code: R`macro_rules! make_fn {
    ($name:___) => { fn $name() {} };
}`, a: ['ident'], e: 'ident matches an identifier such as a function or variable name.' },
          {
            k: 'bug',
            code: R`macro_rules! say {
    ($msg:expr) => { println!("{}", $msg) };
}

fn main() {
    say("check");
}`,
            a: 6,
            e: 'Macros are invoked with an exclamation mark; without it Rust looks for a function named say.',
            fix: '    say!("check");'
          }
        ]
      },
      {
        t: 'Design patterns and architecture',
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

~~~rust
#[derive(Debug, Clone, Copy, PartialEq)]
struct PlayerId(u64);                  // newtype: cannot be mixed up with other u64s

#[derive(Debug)]
struct TimeControl { base_min: u32, increment_s: u32, rated: bool }

struct TimeControlBuilder { base_min: u32, increment_s: u32, rated: bool }

impl TimeControlBuilder {
    fn new() -> Self { TimeControlBuilder { base_min: 10, increment_s: 0, rated: true } }
    fn base(mut self, m: u32) -> Self { self.base_min = m; self }
    fn increment(mut self, s: u32) -> Self { self.increment_s = s; self }
    fn casual(mut self) -> Self { self.rated = false; self }
    fn build(self) -> TimeControl {
        TimeControl { base_min: self.base_min, increment_s: self.increment_s, rated: self.rated }
    }
}

fn main() {
    let blitz = TimeControlBuilder::new().base(3).increment(2).build();
    let casual = TimeControlBuilder::new().casual().build();
    println!("{}+{} rated={}", blitz.base_min, blitz.increment_s, blitz.rated);  // 3+2 rated=true
    println!("{:?}", casual);  // TimeControl { base_min: 10, increment_s: 0, rated: false }
    println!("{:?}", PlayerId(42));   // PlayerId(42)
}
~~~

### Architecture
- Library crate with the core logic + thin binary crates (CLI, server).
- Cargo **workspaces** for multiple crates.
- Traits at boundaries (storage, clock) for testing with fakes.
- Errors: «thiserror» for libraries, «anyhow» for applications.`,
        m: ['Fighting the borrow checker with Rc<RefCell<...>> everywhere (often a design smell).', 'One giant crate.', 'Using String for every ID.'],
        s: 'Type-state, builder and newtype patterns use the type system for safety; workspaces and traits at boundaries keep architecture clean.',
        q: [
          { k: 'mc', q: 'The type-state pattern prevents…', o: ['Calling methods in invalid states, at compile time', 'Memory leaks', 'Slow code', 'Panics in threads'], a: 0, e: 'Methods exist only on valid states.' },
          { k: 'mc', q: 'What is a newtype?', o: ['A tuple struct wrapping one value for type safety', 'A new Rust edition', 'A macro', 'A trait object'], a: 0, e: 'struct Meters(f64);' },
          { k: 'mc', q: 'Which error crate is typical for applications?', o: ['anyhow', 'thiserror only', 'serde', 'rand'], a: 0, e: 'anyhow for apps, thiserror for libraries.' },
          {
            k: 'out',
            code: R`struct Meters(f64);
struct Feet(f64);

fn main() {
    let m = Meters(2.0);
    let f = Feet(m.0 * 3.0);
    println!("{}", f.0 + 1.0);
}`,
            o: ['7', '7.0', '6', '3'],
            a: 0,
            e: '2.0 * 3.0 + 1.0 = 7.0, and Display prints a whole-number f64 without a decimal part.'
          },
          {
            k: 'bug',
            code: R`impl TimeControlBuilder {
    fn base(mut self, m: u32) -> Self {
        self.base_min = m;
    }
}`,
            a: 3,
            e: 'A builder method must hand self back; this body returns () instead of Self.',
            fix: '        self.base_min = m; self'
          },
          { k: 'fill', q: 'Carry the state type without storing a value of it.', code: 'struct Game<S> { moves: Vec<String>, _state: std::marker::___<S> }', a: ['PhantomData'], e: 'PhantomData<S> is a zero-sized marker that "uses" the type parameter.' }
        ],
        p: { task: 'Add a Game<Finished>::result(&self) method and show that play() cannot be called on it.' }
      },
      {
        t: 'Debuggers, profilers and Miri',
        b: R`
«dbg!» goes a long way, but a Queen needs the full toolkit.

### Debuggers: rust-gdb and rust-lldb
rustup installs «rust-gdb» and «rust-lldb»: wrappers around GDB and LLDB that load pretty-printers, so Vec and String show their contents instead of raw pointers. In VS Code, the **CodeLLDB** extension gives the same with clickable breakpoints.
~~~rust
fn eval(board: &[i32]) -> i32 {
    let mut score = 0;
    for (i, piece) in board.iter().enumerate() {
        score += piece * (i as i32 % 3);     // set a breakpoint on this line
    }
    score
}

fn main() {
    let board = vec![1, 3, 3, 5, 9];
    println!("{}", eval(&board));            // 18
}
~~~
~~~bash
cargo build                          # debug build: symbols, no optimisation
rust-gdb target/debug/myapp          # or: rust-lldb target/debug/myapp
(gdb) break main.rs:4
(gdb) run
(gdb) print score
(gdb) next
(gdb) backtrace
~~~

### Profilers: where does the time go?
~~~bash
cargo install flamegraph
cargo flamegraph --bin myapp         # writes flamegraph.svg
~~~
Wide bars in a flame graph are the functions that use the most time. On Linux you can also use «perf»; on macOS, Instruments. Add «debug = true» under «[profile.release]» in Cargo.toml so optimised builds keep function names.

### Miri: catching undefined behaviour
**Miri** is an interpreter for Rust's mid-level code that checks every memory access. It finds use-after-free, out-of-bounds reads and invalid aliasing in «unsafe» code, even when the program seems to work:
~~~rust
fn main() {
    let v = vec![1, 2, 3];
    let p = v.as_ptr();
    drop(v);
    // Undefined behaviour: reading freed memory. It may even appear to work,
    // but Miri reports it as a use-after-free.
    let x = unsafe { *p };
    println!("{x}");
}
~~~
~~~bash
rustup +nightly component add miri
cargo +nightly miri run
cargo +nightly miri test
~~~
For unsafe-heavy crates, running the test suite under Miri in CI is a strong habit. Nightly Rust also offers sanitizers (for example AddressSanitizer with «-Zsanitizer=address»).`,
        m: ['Debugging an optimised release build and wondering why variables are "optimised out".', 'Profiling without symbols, so the flame graph shows only addresses.', 'Assuming unsafe code is correct because the tests pass — run it under Miri.'],
        s: 'Use rust-gdb/rust-lldb (or CodeLLDB) for breakpoints and backtraces on debug builds, cargo flamegraph or perf to find hot spots in release builds with debug info, and Miri on nightly to catch undefined behaviour in unsafe code.',
        p: { task: 'Take any program with a loop, set a breakpoint inside it with rust-gdb or rust-lldb, print a variable on three iterations, then produce a flame graph of a release build with cargo flamegraph.' },
        q: [
          { k: 'mc', q: 'What does Miri detect?', o: ['Undefined behaviour such as use-after-free and out-of-bounds access', 'Slow functions', 'Formatting problems', 'Outdated dependencies'], a: 0, e: 'Miri interprets the program and checks every memory operation.' },
          { k: 'mc', q: 'Which tool produces a flame graph of where a Rust program spends its time?', o: ['cargo flamegraph', 'cargo fmt', 'cargo tree', 'rustdoc'], a: 0, e: 'The flamegraph crate provides the cargo flamegraph command.' },
          { k: 'mc', q: 'What do rust-gdb and rust-lldb add to plain GDB and LLDB?', o: ['Pretty-printers that show Rust types like Vec and String readably', 'A garbage collector', 'Automatic bug fixes', 'Faster compilation'], a: 0, e: 'They are thin wrappers that load Rust-aware formatting.' },
          {
            k: 'out',
            code: R`fn eval(board: &[i32]) -> i32 {
    let mut score = 0;
    for (i, piece) in board.iter().enumerate() {
        score += piece * (i as i32 % 3);
    }
    score
}

fn main() {
    println!("{}", eval(&[1, 3, 3, 5, 9]));
}`,
            o: ['18', '21', '0', '15'],
            a: 0,
            e: 'The multipliers are 0, 1, 2, 0, 1, giving 0 + 3 + 6 + 0 + 9 = 18.'
          },
          { k: 'fill', q: 'Run the test suite under Miri.', code: 'cargo +nightly ___ test', a: ['miri'], e: 'Miri is a nightly component invoked as cargo miri.' },
          {
            k: 'bug',
            code: R`fn average(v: &[i32]) -> i32 {
    let mut sum = 0;
    for x in v {
        sum += x;
    }
    sum / (v.len() as i32 + 1)
}`,
            a: 6,
            e: 'The divisor is one too large, so every average comes out too small.',
            fix: '    sum / v.len() as i32'
          }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'Which traits mark thread-safety in Rust?', o: ['Send and Sync', 'Copy and Clone', 'Debug and Display', 'Read and Write'], a: 0, e: 'Auto traits checked by the compiler.' },
      { k: 'mc', q: 'What should every unsafe block have?', o: ['A SAFETY comment explaining why it is sound', 'A panic', 'A mutex', 'A test named unsafe'], a: 0, e: 'Document your promise.' },
      {
        k: 'out',
        code: R`struct D(u8);
impl Drop for D {
    fn drop(&mut self) { print!("{}", self.0); }
}

fn main() {
    let _a = D(1);
    {
        let _b = D(2);
    }
    let _c = D(3);
}`,
        o: ['231', '123', '321', '213'],
        a: 0,
        e: '_b is dropped at the end of its block (2); at the end of main, _c then _a are dropped in reverse order (3, 1).'
      },
      { k: 'mc', q: 'Which combination gives shared, changeable data in single-threaded code?', o: ['Rc<RefCell<T>>', 'Box<T>', 'Arc<T> alone', '&T'], a: 0, e: 'Rc shares ownership; RefCell allows mutation with run-time borrow checks.' },
      { k: 'fill', q: 'Put a value on the heap with a single owner.', code: 'let node = ___::new(Line::End);', a: ['Box'], e: 'Box<T> allocates on the heap and owns the value.' },
      { k: 'mc', q: 'What does std::thread::scope allow?', o: ['Threads that borrow local data, all joined before the scope ends', 'Unlimited threads without joining', 'Async tasks without a runtime', 'Sharing Rc between threads'], a: 0, e: 'Because every scoped thread finishes in time, borrowing locals is safe.' },
      {
        k: 'bug',
        code: R`use std::sync::Mutex;

fn main() {
    let score = Mutex::new(0);
    *score.lock() += 1;
    println!("{:?}", score.lock().unwrap());
}`,
        a: 5,
        e: 'lock() returns a LockResult (it fails if another thread panicked while holding the lock); unwrap it to get the guard.',
        fix: '    *score.lock().unwrap() += 1;'
      },
      {
        k: 'out',
        code: R`#[tokio::main]
async fn main() {
    let (a, b) = tokio::join!(async { 1 }, async { 2 });
    println!("{}", a * 10 + b);
}`,
        o: ['12', '21', '3', 'It depends on scheduling'],
        a: 0,
        e: 'join! returns results in the order the futures were written, whatever order they finish in.'
      },
      { k: 'mc', q: 'What is Tokio?', o: ['An async runtime that drives futures', 'A web framework', 'A test runner', 'A memory allocator'], a: 0, e: 'Rust has no built-in runtime; Tokio is the most widely used one.' },
      { k: 'fill', q: 'Write the conventional comment above an unsafe block.', code: R`// ___: i was bounds-checked on the line above
let x = unsafe { *v.get_unchecked(i) };`, a: ['SAFETY'], e: 'A // SAFETY: comment explains why the unsafe code is sound.' },
      {
        k: 'bug',
        code: R`fn main() {
    let v = vec![10, 20, 30];
    let i = 3;
    assert!(i <= v.len());
    // SAFETY: i was checked above
    let x = unsafe { *v.get_unchecked(i) };
    println!("{x}");
}`,
        a: 4,
        e: 'The check lets i equal the length, which is out of bounds: undefined behaviour that Miri would report.',
        fix: '    assert!(i < v.len());'
      },
      {
        k: 'out',
        code: R`macro_rules! count {
    () => { 0 };
    ($head:tt $($tail:tt)*) => { 1 + count!($($tail)*) };
}

fn main() {
    println!("{}", count!(a b c d));
}`,
        o: ['4', '0', '1', 'Error'],
        a: 0,
        e: 'Each step removes one token and adds 1, until the empty rule gives 0: 1 + 1 + 1 + 1 + 0.'
      },
      { k: 'mc', q: 'In the type-state pattern, why is PhantomData<S> used?', o: ['So the struct can carry a type parameter without storing a value of it', 'To allocate memory for S', 'To make the struct thread-safe', 'To hide the struct from other modules'], a: 0, e: 'PhantomData is zero-sized; it only exists for the type system.' },
      { k: 'mc', q: 'Which build should you profile to find real hot spots?', o: ['A release build with debug info kept', 'A debug build', 'A build with all optimisations off', 'The test build'], a: 0, e: 'Profile what users run, but keep symbols so the profile is readable.' }
    ]
  });
})();
