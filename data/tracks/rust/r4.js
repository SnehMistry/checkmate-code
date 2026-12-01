/* Rust — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('rust', 4, {
    title: 'Command the centre',
    lessons: [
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
- **Tokio** is the most popular async runtime for network servers («async fn», «.await»).`,
        m: ['Using Rc across threads (not Send) — use Arc.', 'Holding a MutexGuard across an .await or long work.', 'Deadlocks from locking in different orders (Rust prevents races, not deadlocks).'],
        s: 'Arc + Mutex share state, channels pass messages, Send/Sync are compiler-checked, Rayon parallelises data, Tokio runs async I/O.',
        q: [
          { k: 'mc', q: 'Which smart pointer shares ownership across threads?', o: ['Arc', 'Rc', 'Box', 'Cell'], a: 0, e: 'Atomic reference counting.' },
          { k: 'mc', q: 'Does Rust prevent deadlocks at compile time?', o: ['No — it prevents data races, not deadlocks', 'Yes', 'Only with Rayon', 'Only in release mode'], a: 0, e: 'Lock ordering is still your job.' },
          { k: 'mc', q: 'What does «move» before a closure do?', o: ['Moves captured variables into the closure', 'Moves the closure to a thread', 'Makes it async', 'Copies the stack'], a: 0, e: 'Needed so the thread owns its data.' }
        ],
        p: { task: 'Use Rayon (par_iter) in a Cargo project to sum piece values for a large Vec.' }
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

### unsafe
«unsafe» blocks unlock raw pointers, FFI calls to C and a few other operations the compiler cannot verify. They do not turn off the borrow checker — they mark places where *you* promise correctness. Keep them tiny, documented («// SAFETY: ...») and wrapped in safe APIs.`,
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
          }
        ],
        p: { task: 'Write a bitboard for the four centre squares (d4, e4, d5, e5) and count its bits.' }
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
          { k: 'mc', q: 'Which error crate is typical for applications?', o: ['anyhow', 'thiserror only', 'serde', 'rand'], a: 0, e: 'anyhow for apps, thiserror for libraries.' }
        ],
        p: { task: 'Add a Game<Finished>::result(&self) method and show that play() cannot be called on it.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which traits mark thread-safety in Rust?', o: ['Send and Sync', 'Copy and Clone', 'Debug and Display', 'Read and Write'], a: 0, e: 'Auto traits checked by the compiler.' },
      { k: 'mc', q: 'What should every unsafe block have?', o: ['A SAFETY comment explaining why it is sound', 'A panic', 'A mutex', 'A test named unsafe'], a: 0, e: 'Document your promise.' }
    ]
  });
})();
