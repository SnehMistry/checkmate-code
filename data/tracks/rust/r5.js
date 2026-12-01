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
- Avoid «unwrap» outside tests and prototypes.`,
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
          }
        ],
        p: { task: 'Run cargo clippy on a small project and fix every warning.' }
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
        m: ['Publishing without docs or examples.', 'Semver-breaking changes in minor versions.', 'Shipping debug builds.'],
        s: 'Review allocations, errors, API shape and unsafe; ship release builds, publish crates, cross-compile and target WebAssembly.',
        q: [
          { k: 'mc', q: 'Where are Rust libraries published?', o: ['crates.io', 'npm', 'PyPI', 'NuGet'], a: 0, e: 'crates.io.' },
          { k: 'mc', q: 'Which tool helps package Rust for WebAssembly on the web?', o: ['wasm-pack', 'clippy', 'rustfmt', 'cargo-audit'], a: 0, e: 'wasm-pack builds npm-ready packages.' },
          { k: 'mc', q: 'Which crate is popular for command-line argument parsing?', o: ['clap', 'tokio', 'rand', 'regex'], a: 0, e: 'clap.' }
        ],
        p: { task: 'Write the Cargo.toml for a CLI crate named chess-tools with clap as a dependency.' }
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
Talk about ownership choices as you code: "I borrow the slice because I do not need to own it."`,
        m: ['Saying Rust has a garbage collector.', 'Confusing Rc (single-thread) and Arc (multi-thread).', 'Not explaining why a borrow error happens.'],
        s: 'Explain ownership, borrowing, lifetimes, smart pointers, traits and error handling — and narrate your ownership decisions.',
        q: [
          { k: 'mc', q: 'Does Rust use a garbage collector?', o: ['No — ownership frees memory deterministically', 'Yes, a tracing GC', 'Only for Strings', 'Only in debug mode'], a: 0, e: 'Values are dropped when their owner goes out of scope.' },
          { k: 'mc', q: 'RefCell gives…', o: ['Interior mutability with runtime borrow checks', 'Thread safety', 'Heap allocation only', 'Faster code'], a: 0, e: 'Borrow rules enforced at runtime (panics on violation).' },
          { k: 'mc', q: 'Monomorphisation means…', o: ['Generic code is compiled separately for each concrete type', 'Only one type is allowed', 'Types are erased', 'Using dyn'], a: 0, e: 'That is why generics are zero-cost.' }
        ],
        p: { task: 'Explain out loud why «let s2 = s1;» invalidates s1 for a String but not for an i32.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which command type-checks fastest without producing a binary?', o: ['cargo check', 'cargo build --release', 'cargo run', 'cargo doc'], a: 0, e: 'cargo check skips code generation.' },
      { k: 'mc', q: 'Which is single-threaded reference counting?', o: ['Rc', 'Arc', 'Mutex', 'Box'], a: 0, e: 'Rc is not Send.' }
    ]
  });
})();
