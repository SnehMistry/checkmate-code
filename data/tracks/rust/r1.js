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
«match» must cover **every** possible value — the compiler checks. That makes it a powerful safety tool.

### Matching text, tuples and guards
~~~rust
fn main() {
    let result = "1/2-1/2";
    let message = match result {
        "1-0" => "White wins",
        "0-1" => "Black wins",
        "1/2-1/2" => "Draw",
        _ => "Unknown result",
    };
    println!("{message}");                     // Draw

    let square = (4, 4);
    match square {
        (0, 0) => println!("corner a1"),
        (x, y) if x == y => println!("on the long diagonal"),
        _ => println!("somewhere else"),
    }                                          // on the long diagonal
}
~~~
«if x == y» after a pattern is a **guard**: the arm is chosen only when the pattern fits *and* the condition is true. Both branches of an «if» used as a value must have the same type.`,
        m: ['Parentheses around conditions (allowed but warned).', 'Non-boolean conditions: «if 1 {}» is an error.', 'Forgetting a match arm (compile error) — use _ when appropriate.', 'Returning different types from the if and else branches of an if expression.'],
        s: 'if/else are expressions; match compares against patterns (values, ranges, alternatives, tuples, guards) and must be exhaustive.',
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
          },
          {
            k: 'out',
            code: R`let n = 6;
let s = match n {
    x if x % 2 == 0 => "even",
    _ => "odd",
};
println!("{s}");`,
            o: ['even', 'odd', '6', 'Error: x is unused'],
            a: 0,
            e: 'The first arm binds x = 6 and its guard x % 2 == 0 is true.'
          },
          { k: 'fill', q: 'Choose a value with an if expression.', code: R`let colour = ___ white_to_move { "White" } else { "Black" };`, a: ['if'], e: 'if is an expression in Rust, so it can produce a value.' },
          {
            k: 'bug',
            code: R`let rating = 1500;
let label = if rating > 2000 { "master" } else { 0 };
println!("{label}");`,
            a: 2,
            e: 'The branches of an if expression must have the same type; here one is &str and the other an integer.',
            fix: 'let label = if rating > 2000 { "master" } else { "player" };'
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
          { k: 'mc', q: 'Which loop keyword can return a value via break?', o: ['loop', 'for', 'while', 'match'], a: 0, e: 'break value; in a loop.' },
          { k: 'fill', q: 'Loop from 1 to 5, including 5.', code: R`for i in 1 ___ 5 {
    println!("{i}");
}`, a: ['..='], e: '..= makes an inclusive range; .. would stop at 4.' },
          {
            k: 'bug',
            code: R`let v = vec![1, 2, 3];
let doubled: Vec<i32> = v.iter().map(|x| x * 2);
println!("{:?}", doubled);`,
            a: 2,
            e: 'map returns a lazy iterator, not a Vec. collect() runs it and builds the Vec.',
            fix: 'let doubled: Vec<i32> = v.iter().map(|x| x * 2).collect();'
          }
        ],
        p: { task: 'Print a1 … h1 by iterating over "abcdefgh".chars().' }
      },
      {
        t: 'Break, continue and loop labels',
        b: R`
Sometimes you want to leave a loop early, or skip one turn. Two keywords do that:
- «break» stops the loop completely.
- «continue» skips the rest of this turn and jumps to the next one.

~~~rust
fn main() {
    for n in 1..=10 {
        if n % 2 == 0 {
            continue;          // skip even numbers
        }
        if n > 7 {
            break;             // stop the loop completely
        }
        print!("{n} ");
    }
    println!();                // printed: 1 3 5 7
}
~~~

### Labels for nested loops
A plain «break» only leaves the innermost loop. Give the outer loop a **label** (a name starting with an apostrophe) to leave both at once, like a rook sliding straight off the board:
~~~rust
fn main() {
    let board = [[0, 0, 0], [0, 9, 0], [0, 0, 0]];
    let mut found = None;
    'search: for (r, row) in board.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            if cell == 9 {
                found = Some((r, c));
                break 'search;     // leave BOTH loops
            }
        }
    }
    println!("{:?}", found);       // Some((1, 1))
}
~~~
«continue 'label» works too: it jumps to the next turn of the labelled loop.

### while let
«while let» keeps looping as long as a pattern matches. It is perfect for emptying a stack:
~~~rust
fn main() {
    let mut stack = vec!["e4", "d4", "c4"];
    while let Some(m) = stack.pop() {
        println!("{m}");           // c4, then d4, then e4
    }
}
~~~`,
        m: ['Expecting a plain break inside a nested loop to leave the outer loop too.', 'Forgetting the apostrophe in a label: it is \'outer, not outer.', 'Putting the counter update after a continue in a while loop, so it never runs and the loop never ends.'],
        s: 'break leaves a loop, continue skips to the next turn, labels like \'search let you control outer loops, and while let loops while a pattern keeps matching.',
        p: { task: 'Loop over the numbers 1 to 64 (the squares of a board). Skip multiples of 8 with continue, and break as soon as the running total of the others is above 100. Print the last number added.' },
        q: [
          { k: 'mc', q: 'What does continue do inside a loop?', o: ['Skips the rest of this turn and starts the next one', 'Stops the loop completely', 'Restarts the loop from the beginning', 'Exits the function'], a: 0, e: 'continue jumps straight to the next iteration.' },
          { k: 'mc', q: 'How do you leave an outer loop from inside an inner loop?', o: ['Label the outer loop and use break \'label', 'Use break twice on one line', 'Use return false', 'It is impossible in Rust'], a: 0, e: 'Loop labels like \'outer let break and continue target a specific loop.' },
          {
            k: 'out',
            code: R`let mut total = 0;
for n in 1..=10 {
    if n == 5 { break; }
    total += n;
}
println!("{total}");`,
            o: ['10', '15', '55', '5'],
            a: 0,
            e: 'The loop stops when n is 5, so only 1 + 2 + 3 + 4 = 10 is added.'
          },
          {
            k: 'out',
            code: R`let mut stack = vec![1, 2, 3];
while let Some(top) = stack.pop() {
    print!("{top}");
}
println!();`,
            o: ['321', '123', '3', '32'],
            a: 0,
            e: 'pop takes from the end, so 3, 2, 1 come out; then pop returns None and the loop ends.'
          },
          {
            k: 'fill',
            q: 'Leave both loops at once.',
            code: R`'outer: for a in 0..3 {
    for b in 0..3 {
        if a + b == 3 { break ___; }
    }
}`,
            a: ["'outer"],
            e: 'break \'outer exits the loop with that label.'
          },
          {
            k: 'bug',
            code: R`outer: for i in 0..3 {
    for j in 0..3 {
        if i * j == 2 { break 'outer; }
    }
}`,
            a: 1,
            e: 'Loop labels must start with an apostrophe.',
            fix: "'outer: for i in 0..3 {"
          }
        ]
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

Parameter types are required; return types use «->». The last expression without a semicolon is returned (or use «return» early).

### Returning several values and returning early
~~~rust
fn material(white: u32, black: u32) -> (u32, i32) {
    let total = white + black;
    let diff = white as i32 - black as i32;
    (total, diff)                       // a tuple holds both answers
}

fn first_capture(moves: &[&str]) -> Option<usize> {
    for (i, m) in moves.iter().enumerate() {
        if m.contains('x') {
            return Some(i);             // early return
        }
    }
    None
}

fn main() {
    let (total, diff) = material(39, 36);
    println!("{total} {diff}");                               // 75 3
    println!("{:?}", first_capture(&["e4", "d5", "exd5"]));   // Some(2)
}
~~~
A function with no «->» returns «()», the empty "unit" value.`,
        m: ['Adding a semicolon to the final expression, which returns () instead.', 'Omitting parameter types.', 'Returning references to local variables (the borrow checker stops you).'],
        s: 'fn declares functions with typed parameters and -> return types; the final expression is returned; return exits early; tuples return several values; Option models optional results; closures use |args|.',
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
          { k: 'mc', q: 'Which type represents "maybe a value"?', o: ['Option<T>', 'Result<T, E>', 'Box<T>', 'Vec<T>'], a: 0, e: 'Some(value) or None.' },
          { k: 'fill', q: 'Declare the return type.', code: 'fn double(n: i32) ___ i32 { n * 2 }', a: ['->'], e: 'The arrow -> introduces the return type.' },
          {
            k: 'out',
            code: R`fn clamp_rating(r: i32) -> i32 {
    if r < 100 {
        return 100;
    }
    r
}

fn main() {
    println!("{} {}", clamp_rating(40), clamp_rating(1500));
}`,
            o: ['100 1500', '40 1500', '100 100', '40 100'],
            a: 0,
            e: '40 is below 100, so return 100 runs early; 1500 skips the if and is returned as the last expression.'
          }
        ],
        p: { task: 'Write fn knight_moves_from_corner() -> usize that counts legal knight moves from a1 (answer: 2).' }
      },
      {
        t: 'Scope, blocks and shadowing',
        b: R`
A **scope** is the region of code where a name can be used. In Rust, every pair of curly braces «{ }» makes a new scope. A variable lives from its «let» until the closing brace of its block.

~~~rust
fn main() {
    let rating = 1200;
    {
        let bonus = 50;                    // lives only inside this block
        println!("{}", rating + bonus);    // 1250
    }
    // println!("{bonus}");               // error: bonus is not in scope here
    println!("{rating}");                  // 1200
}
~~~
When a variable goes out of scope, Rust cleans it up automatically. (You will see in the Bishop rank why that matters so much.)

### Blocks are expressions
A block's last line without a semicolon becomes the block's value. Inside a block you may **shadow** a name; the outer one comes back afterwards:
~~~rust
fn main() {
    let x = 5;
    let y = {
        let x = x * 10;   // a new x, only inside this block
        x + 1             // no semicolon: the block's value
    };
    println!("{x} {y}");  // 5 51
}
~~~

### Functions and global constants
A function cannot see another function's local variables; pass them in as parameters. For values the whole program shares, use a «const» at the top of the file:
~~~rust
const BOARD_SIZE: usize = 8;

fn squares() -> usize {
    BOARD_SIZE * BOARD_SIZE
}

fn main() {
    println!("{}", squares());   // 64
}
~~~
Rust has global mutable variables («static mut») only behind «unsafe», so in practice you pass data around instead. That keeps programs easier to reason about.`,
        m: ['Using a variable after the block that declared it has closed.', 'Expecting a function to read a local variable from main: pass it as a parameter.', 'Ending a block with a semicolon when you wanted its value, which gives ().'],
        s: 'Each { } block is a scope; variables die at its closing brace; blocks are expressions whose last line is their value; shadowing inside a block is temporary; share program-wide values with const.',
        p: { task: 'Compute a player\'s new rating inside a block expression: let new_rating = { let k = 20; let change = k * 1; old + change }; then print both old and new.' },
        q: [
          { k: 'mc', q: 'When does a variable declared inside { } stop existing?', o: ['At the closing brace of that block', 'At the end of the program', 'When it is printed', 'Never'], a: 0, e: 'Its scope ends at the closing brace, and Rust cleans it up there.' },
          { k: 'mc', q: 'Can a helper function read a local variable declared in main?', o: ['No — pass it in as a parameter', 'Yes, always', 'Only if it is mut', 'Only if it is a number'], a: 0, e: 'Functions only see their own parameters, locals and global items.' },
          {
            k: 'out',
            code: R`let x = 1;
{
    let x = x + 1;
    println!("{x}");
}
println!("{x}");`,
            o: ['2\n1', '2\n2', '1\n1', '1\n2'],
            a: 0,
            e: 'The inner x (2) shadows the outer one only inside the block; afterwards the outer x (1) is visible again.'
          },
          { k: 'fill', q: 'Declare a program-wide constant.', code: '___ MAX_MOVES: u32 = 500;', a: ['const'], e: 'const items live for the whole program and need a type annotation.' },
          {
            k: 'bug',
            code: R`fn main() {
    let score = {
        let base = 10;
        base * 2;
    };
    println!("{}", score + 1);
}`,
            a: 4,
            e: 'The semicolon makes the block\'s value (), so score + 1 does not compile.',
            fix: '        base * 2'
          }
        ]
      },
      {
        t: 'Tuples and arrays',
        b: R`
### Tuples: a few values of different types
A **tuple** groups a fixed number of values that may have different types. Read parts with «.0», «.1», … or unpack them all at once (**destructuring**).
~~~rust
fn main() {
    let square: (char, u8) = ('e', 4);
    println!("{}{}", square.0, square.1);      // e4
    let (file, rank) = square;                  // destructuring
    println!("file {file}, rank {rank}");      // file e, rank 4
    let unit = ();                              // the empty tuple, "unit"
    println!("{:?}", unit);                     // ()
}
~~~

### Arrays: a fixed row of the same type
An **array** has a length fixed when the program is compiled. Its type includes the length: «[i32; 5]».
~~~rust
fn main() {
    let values = [1, 3, 3, 5, 9];          // type [i32; 5]
    println!("{}", values[4]);             // 9
    println!("{}", values.len());          // 5
    let mut rank = ['.'; 8];               // eight dots
    rank[0] = 'R';
    rank[7] = 'R';
    let text: String = rank.iter().collect();
    println!("{text}");                    // R......R
    let board = [[0u8; 8]; 8];             // an 8×8 grid
    println!("{}", board.len() * board[0].len());   // 64
}
~~~
Indexes start at 0. Reading past the end is never allowed: Rust stops it at compile time when it can, and otherwise **panics** at run time instead of reading random memory.

«[value; n]» repeats one value n times — handy for an empty board rank.`,
        m: ['Counting from 1: the last element of a 5-element array is at index 4.', 'Expecting arrays to grow — use a Vec for that.', 'Forgetting that tuples are indexed with .0, not [0].'],
        s: 'Tuples group a few mixed values (t.0, destructuring); arrays hold a fixed number of same-type values ([T; N], [v; n]), indexed from 0 with bounds checks.',
        p: { task: 'Create let mut rank = [\'.\'; 8]; put \'K\' on the e-file (index 4) and print the rank as a String.' },
        q: [
          { k: 'mc', q: 'How do you read the second value of the tuple t?', o: ['t.1', 't[1]', 't.2', 't.second()'], a: 0, e: 'Tuple fields are numbered from 0, so the second is .1.' },
          { k: 'mc', q: 'What is the type of [0u8; 8]?', o: ['[u8; 8]', 'Vec<u8>', '[8; u8]', '(u8, 8)'], a: 0, e: 'An array of 8 u8 values; the length is part of the type.' },
          { k: 'out', code: R`let t = (3, "knight", true);
println!("{} {}", t.1, t.0 * 2);`, o: ['knight 6', '3 knight', 'knight 3', 'true 6'], a: 0, e: 't.1 is "knight" and t.0 * 2 is 6.' },
          {
            k: 'out',
            code: R`let a = [2, 4, 6];
let mut sum = 0;
for x in a {
    sum += x;
}
println!("{sum}");`,
            o: ['12', '6', '246', '3'],
            a: 0,
            e: '2 + 4 + 6 = 12.'
          },
          { k: 'fill', q: 'Make an array of eight zeros.', code: 'let rank = [0; ___];', a: ['8'], e: '[value; count] repeats the value count times.' },
          {
            k: 'bug',
            code: R`fn main() {
    let pieces = ["K", "Q", "R"];
    pieces[0] = "N";
    println!("{:?}", pieces);
}`,
            a: 2,
            e: 'Changing an element changes the array, so it must be mut.',
            fix: '    let mut pieces = ["K", "Q", "R"];'
          }
        ]
      },
      {
        t: 'Vectors and slices',
        b: R`
A **Vec** («vector») is a list that can grow and shrink while the program runs. It is the collection you will use most.

~~~rust
fn main() {
    let mut moves: Vec<&str> = Vec::new();
    moves.push("e4");
    moves.push("e5");
    moves.push("Nf3");
    println!("{} moves: {:?}", moves.len(), moves);  // 3 moves: ["e4", "e5", "Nf3"]
    let last = moves.pop();                          // takes "Nf3" off the end
    println!("{:?}", last);                          // Some("Nf3")
    println!("{:?}", moves.get(9));                  // None (safe access)

    let mut ratings = vec![1800, 1500, 2100];        // vec! macro
    ratings.sort();
    println!("{:?}", ratings);                       // [1500, 1800, 2100]
    println!("{}", ratings.contains(&2100));         // true
}
~~~
«v[i]» panics if i is too big; «v.get(i)» returns an «Option» instead.

### Slices: a view into a sequence
A **slice** «&[T]» borrows part (or all) of an array or Vec without copying it. Functions that only read a list should take a slice, so they accept vectors, arrays and parts of either.
~~~rust
fn total(values: &[u32]) -> u32 {
    let mut sum = 0;
    for v in values {
        sum += v;
    }
    sum
}

fn main() {
    let army: Vec<u32> = vec![1, 1, 3, 3, 5, 9];
    let opening = &army[0..2];        // a slice of the first two
    println!("{}", total(&army));     // 22
    println!("{}", total(opening));   // 2
    println!("{}", total(&[9, 5]));   // 14 (arrays work too)
}
~~~
«&str» is the same idea for text: a slice of a string.`,
        m: ['Forgetting mut on a Vec you push to.', 'Using v[i] when i might be out of range — use v.get(i).', 'Writing functions that take &Vec<T> when &[T] would accept more callers.'],
        s: 'Vec<T> grows with push and shrinks with pop; vec![…] builds one; get(i) returns Option; slices &[T] borrow a range without copying and make flexible function parameters.',
        p: { task: 'Write fn average(ratings: &[u32]) -> f64 and call it with a Vec and with a slice of its first two elements.', code: R`fn average(ratings: &[u32]) -> f64 {
    // your code here
    0.0
}

fn main() {
    let r = vec![1500, 1700, 1900];
    println!("{}", average(&r));
}` },
        q: [
          { k: 'mc', q: 'What does pop() return on a Vec<T>?', o: ['Option<T>: Some(last element) or None if empty', 'The first element', 'Nothing', 'A panic when empty'], a: 0, e: 'pop removes the last element and wraps it in Some, or returns None for an empty Vec.' },
          { k: 'mc', q: 'Why prefer a &[T] parameter over &Vec<T>?', o: ['It accepts vectors, arrays and parts of them', 'It is mutable', 'It copies the data', 'It is required by the compiler'], a: 0, e: 'A slice is the most general read-only view of a sequence.' },
          {
            k: 'out',
            code: R`let mut v = vec![10, 20, 30];
v.push(40);
v.remove(0);
println!("{:?} {}", v, v.len());`,
            o: ['[20, 30, 40] 3', '[10, 20, 30, 40] 4', '[10, 20, 30] 3', '[20, 30, 40] 4'],
            a: 0,
            e: 'push adds 40 at the end; remove(0) takes away the 10.'
          },
          {
            k: 'out',
            code: R`let v = vec![5, 6, 7, 8, 9];
let s = &v[1..4];
println!("{:?} {}", s, s.len());`,
            o: ['[6, 7, 8] 3', '[5, 6, 7, 8] 4', '[6, 7, 8, 9] 4', '[5, 6, 7] 3'],
            a: 0,
            e: '1..4 takes indexes 1, 2 and 3.'
          },
          { k: 'fill', q: 'Create a vector with the macro.', code: 'let mut v = ___![1, 2, 3];', a: ['vec'], e: 'vec! builds a Vec from a list of values.' },
          {
            k: 'bug',
            code: R`fn main() {
    let v = Vec::new();
    v.push("e4");
    println!("{:?}", v);
}`,
            a: 2,
            e: 'push changes the vector, so it must be declared mut.',
            fix: '    let mut v = Vec::new();'
          }
        ]
      },
      {
        t: 'Problem solving with Rust',
        b: R`
You now know the basic moves. Good players also have a **plan**. For any programming problem:
1. **Understand** it: write two or three small examples by hand.
2. **Plan** the steps in plain words.
3. **Code** one small step, run it, then the next.
4. **Test** edge cases: an empty list, one item, the biggest value.

### Example: scanning a game
Count the captures (moves containing «x») and find the longest move:
~~~rust
fn main() {
    let moves = ["e4", "d5", "exd5", "Qxd5", "Nc3"];
    let mut captures = 0;
    let mut longest = "";
    for m in moves {
        if m.contains('x') {
            captures += 1;
        }
        if m.len() > longest.len() {
            longest = m;
        }
    }
    println!("{captures} captures, longest move {longest}");
    // 2 captures, longest move exd5
}
~~~
Because the test is «>» and not «>=», the first of two equally long moves wins.

### Example: is it a knight move?
Turn chess knowledge into arithmetic. A knight moves 1 file and 2 ranks, or 2 files and 1 rank:
~~~rust
fn is_knight_move(from: (i32, i32), to: (i32, i32)) -> bool {
    let df = (from.0 - to.0).abs();
    let dr = (from.1 - to.1).abs();
    (df == 1 && dr == 2) || (df == 2 && dr == 1)
}

fn main() {
    println!("{}", is_knight_move((1, 0), (2, 2)));   // true  (b1 to c3)
    println!("{}", is_knight_move((1, 0), (1, 2)));   // false (b1 to b3)
}
~~~

### Handy tools
«iter().max()», «min()», «sum()», «count()», «rev()», «any()» and «all()» solve many small problems in one line. «max()» returns an «Option» because an empty list has no maximum.`,
        m: ['Writing the whole program before running any of it.', 'Off-by-one errors in ranges such as 1..=v.len() used as indexes.', 'Forgetting the empty-input case (max() of nothing is None).'],
        s: 'Understand with small examples, plan in words, code and run in small steps, and test edge cases; iterator helpers like max, sum, count and rev solve many small problems neatly.',
        p: { task: 'Given let ratings = [1520, 1810, 1650, 1810];, print the highest rating and how many players have it, then the average as an f64.' },
        q: [
          { k: 'mc', q: 'What is a good first step for a new programming problem?', o: ['Work through small examples by hand', 'Write all the code at once', 'Look for a crate immediately', 'Optimise for speed'], a: 0, e: 'Small examples show you what the program must do.' },
          { k: 'mc', q: 'Why does iter().max() return an Option?', o: ['An empty collection has no maximum', 'Numbers can be negative', 'It might be slow', 'It returns a copy'], a: 0, e: 'For an empty list max() returns None.' },
          {
            k: 'out',
            code: R`let v = [3, 8, 2, 8, 1];
let max = v.iter().max().unwrap();
let count = v.iter().filter(|&&x| x == *max).count();
println!("{max} {count}");`,
            o: ['8 2', '8 1', '3 2', '8 5'],
            a: 0,
            e: 'The maximum is 8, and it appears twice.'
          },
          {
            k: 'out',
            code: R`let word = "rook";
let rev: String = word.chars().rev().collect();
println!("{rev}");`,
            o: ['koor', 'rook', 'kroo', 'Error'],
            a: 0,
            e: 'chars() then rev() walks the letters backwards; collect() joins them into a String.'
          },
          { k: 'fill', q: 'Count how many values are greater than 2.', code: 'let n = v.iter().filter(|x| **x > 2).___();', a: ['count'], e: 'count() consumes the iterator and returns how many items it produced.' },
          {
            k: 'bug',
            code: R`fn main() {
    let scores = [4, 7, 1];
    let mut best = scores[0];
    for i in 1..=scores.len() {
        if scores[i] > best { best = scores[i]; }
    }
    println!("{best}");
}`,
            a: 4,
            e: 'The range goes up to 3, but the last valid index is 2, so scores[3] panics.',
            fix: '    for i in 1..scores.len() {'
          }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'What does 1..=3 include?', o: ['1, 2 and 3', '1 and 2', '0 to 3', '2 and 3'], a: 0, e: '..= is inclusive.' },
      { k: 'mc', q: 'Are iterator adapters like map lazy?', o: ['Yes, until consumed', 'No', 'Only in release', 'Only for Vec'], a: 0, e: 'Nothing happens without a consumer like collect or sum.' },
      {
        k: 'out',
        code: R`let c = 'q';
let kind = match c {
    'a'..='h' => "file",
    '1'..='8' => "rank",
    _ => "other",
};
println!("{kind}");`,
        o: ['other', 'file', 'rank', 'Error'],
        a: 0,
        e: 'q comes after h, and it is not a digit, so the catch-all arm runs.'
      },
      {
        k: 'bug',
        code: R`let x = 5;
if x = 5 {
    println!("five");
}`,
        a: 2,
        e: '= is assignment; comparison needs ==.',
        fix: 'if x == 5 {'
      },
      {
        k: 'out',
        code: R`for i in 0..5 {
    if i == 1 || i == 3 { continue; }
    print!("{i}");
}
println!();`,
        o: ['024', '01234', '13', '0'],
        a: 0,
        e: '1 and 3 are skipped by continue; 0, 2 and 4 are printed.'
      },
      { k: 'mc', q: 'What value does «let v = loop { break 7; };» give v?', o: ['7', '()', 'true', 'It does not compile'], a: 0, e: 'break with a value makes the loop expression produce that value.' },
      { k: 'mc', q: 'What does a function without «->» return?', o: ['The unit value ()', 'Nothing at all, not even a value', 'Zero', 'An Option'], a: 0, e: 'Functions without a declared return type return (), the empty tuple.' },
      {
        k: 'out',
        code: R`let a = 2;
let b = {
    let a = a + 3;
    a * a
};
println!("{a} {b}");`,
        o: ['2 25', '5 25', '2 4', '5 10'],
        a: 0,
        e: 'Inside the block a is 5 and the block evaluates to 25; outside, a is still 2.'
      },
      { k: 'fill', q: 'square is (\'e\', 4). Read the rank.', code: 'let rank = square.___;', a: ['1'], e: 'Tuple fields are numbered from 0; the rank is the second field, .1.' },
      {
        k: 'bug',
        code: R`fn main() {
    let ranks = [1, 2, 3, 4, 5, 6, 7, 8];
    let i = ranks.len();
    println!("{}", ranks[i]);
}`,
        a: 4,
        e: 'len() is 8 but the last index is 7, so ranks[8] is out of bounds.',
        fix: '    println!("{}", ranks[i - 1]);'
      },
      {
        k: 'out',
        code: R`let mut v = vec![3, 1, 2];
v.sort();
v.reverse();
println!("{:?}", v);`,
        o: ['[3, 2, 1]', '[1, 2, 3]', '[2, 1, 3]', '[3, 1, 2]'],
        a: 0,
        e: 'sort gives [1, 2, 3]; reverse flips it.'
      },
      { k: 'mc', q: 'What is the main difference between an array and a Vec?', o: ['A Vec can grow at run time; an array\'s length is fixed when compiling', 'Arrays are slower', 'A Vec cannot be indexed', 'Arrays can hold mixed types'], a: 0, e: 'Arrays have their length in their type; Vec lives on the heap and can grow.' },
      { k: 'fill', q: 'Add up all the values.', code: 'let total: i32 = v.iter().___();', a: ['sum'], e: 'sum() consumes the iterator and adds the items.' },
      { k: 'mc', q: 'Which function signature accepts a Vec, an array and part of either?', o: ['fn total(v: &[i32]) -> i32', 'fn total(v: Vec<i32>) -> i32', 'fn total(v: [i32; 8]) -> i32', 'fn total(v: &Vec<i32>) -> i32'], a: 0, e: 'A slice parameter borrows any contiguous sequence.' }
    ]
  });
})();
