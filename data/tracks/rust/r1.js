/* Rust — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('rust', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Conditions and match',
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
        m: ['Parentheses around conditions (allowed but warned).', 'Non-boolean conditions: «if 1 {}» is an error.', 'Forgetting a match arm (compile error) — use _ when appropriate.'],
        s: 'if/else are expressions; match compares against patterns (values, ranges, alternatives) and must be exhaustive.',
        q: [
          {
            k: 'out',
            code: R`let n = 7;
let s = match n { 0..=4 => "low", 5..=9 => "mid", _ => "high" };
println!("{s}");`,
            o: ['mid', 'low', 'high', 'Error'],
            a: 0,
            e: '7 is in 5..=9.'
          },
          { k: 'mc', q: 'What must a match expression be?', o: ['Exhaustive', 'Sorted', 'Numeric', 'Recursive'], a: 0, e: 'Every possible value must be handled.' },
          {
            k: 'bug',
            code: R`let moves = 3;
if moves {
    println!("playing");
}`,
            a: 2,
            e: 'Rust conditions must be bool. Use moves > 0.',
            fix: 'if moves > 0 {'
          }
        ],
        p: { task: 'Use match to convert a result string ("1-0", "0-1", "1/2-1/2") into a message.' }
      },
      {
        t: 'Loops and iterators',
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
        m: ['Forgetting .collect() — iterator adapters do nothing until consumed.', 'Confusing 1..3 (exclusive) and 1..=3 (inclusive).', 'Fighting reference levels in closures (|x| vs |&x|).'],
        s: 'for over ranges and iterators, while, and loop (which can return values); map/filter/sum/enumerate/collect build pipelines.',
        q: [
          {
            k: 'out',
            code: R`let s: i32 = (1..4).sum();
println!("{s}");`,
            o: ['6', '10', '3', '4'],
            a: 0,
            e: '1..4 is 1, 2, 3.'
          },
          {
            k: 'out',
            code: R`let v: Vec<i32> = (1..=5).filter(|n| n % 2 == 1).collect();
println!("{:?}", v);`,
            o: ['[1, 3, 5]', '[2, 4]', '[1, 2, 3, 4, 5]', '[1, 3]'],
            a: 0,
            e: 'Odd numbers from 1 to 5.'
          },
          { k: 'mc', q: 'Which loop keyword can return a value via break?', o: ['loop', 'for', 'while', 'match'], a: 0, e: 'break value; in a loop.' }
        ],
        p: { task: 'Print a1 … h1 by iterating over "abcdefgh".chars().' }
      },
      {
        t: 'Functions',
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
        m: ['Adding a semicolon to the final expression, which returns () instead.', 'Omitting parameter types.', 'Returning references to local variables (the borrow checker stops you).'],
        s: 'fn declares functions with typed parameters and -> return types; the final expression is returned; Option models optional results; closures use |args|.',
        q: [
          {
            k: 'bug',
            code: R`fn square(n: i32) -> i32 {
    n * n;
}`,
            a: 2,
            e: 'The semicolon turns the expression into a statement, so the function returns () instead of i32.',
            fix: '    n * n'
          },
          {
            k: 'out',
            code: R`fn f(x: i32) -> i32 { if x > 0 { x } else { -x } }
println!("{}", f(-4));`,
            o: ['4', '-4', '0', 'Error'],
            a: 0,
            e: 'It returns the absolute value.'
          },
          { k: 'mc', q: 'Which type represents "maybe a value"?', o: ['Option<T>', 'Result<T, E>', 'Box<T>', 'Vec<T>'], a: 0, e: 'Some(value) or None.' }
        ],
        p: { task: 'Write fn knight_moves_from_corner() -> usize that counts legal knight moves from a1 (answer: 2).' }
      }
    ],
    exam: [
      { k: 'mc', q: 'What does 1..=3 include?', o: ['1, 2 and 3', '1 and 2', '0 to 3', '2 and 3'], a: 0, e: '..= is inclusive.' },
      { k: 'mc', q: 'Are iterator adapters like map lazy?', o: ['Yes, until consumed', 'No', 'Only in release', 'Only for Vec'], a: 0, e: 'Nothing happens without a consumer like collect or sum.' }
    ]
  });
})();
