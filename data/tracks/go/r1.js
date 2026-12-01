/* Go — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('go', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Conditions and switch',
        b: R`
~~~go
rating := 1350
if rating >= 2000 {
    fmt.Println("Expert")
} else if rating >= 1200 {
    fmt.Println("Club player")
} else {
    fmt.Println("Beginner")
}

// if with a short statement
if diff := 2000 - rating; diff > 0 {
    fmt.Println(diff, "to go")
}

piece := 'N'
switch piece {
case 'N', 'B':
    fmt.Println("minor piece")
case 'R':
    fmt.Println("rook")
default:
    fmt.Println("?")
}

// switch with no condition = clean if/else chain
switch {
case rating > 2500:
    fmt.Println("GM strength")
case rating > 2000:
    fmt.Println("Expert")
}
~~~

No parentheses around conditions, braces always required. Go's switch does **not** fall through (use «fallthrough» explicitly if you must). There is no ternary operator — use if/else.

### Combining conditions
«&&» means "and", «||» means "or", and «!» means "not". Go stops early: if the left side of «&&» is false, the right side is never evaluated.

~~~go
hasQueen := true
material := 12
if hasQueen && material > 10 {
    fmt.Println("attack!")
}
if !hasQueen || material < 5 {
    fmt.Println("defend")
}
// prints only: attack!
~~~`,
        m: ['Adding parentheses out of habit (allowed but gofmt removes them).', 'Expecting fall-through in switch.', 'Looking for a ?: operator.'],
        s: 'if (with optional short statement), else if, and switch (no fall-through, multiple values per case, condition-less form).',
        q: [
          {
            k: 'out',
            code: R`x := 2
switch x {
case 1:
    fmt.Println("one")
case 2:
    fmt.Println("two")
case 3:
    fmt.Println("three")
}`,
            o: ['two', 'two\nthree', 'one\ntwo', 'Nothing'],
            a: 0,
            e: 'Go cases do not fall through.'
          },
          { k: 'mc', q: 'Does Go have a ternary operator (a ? b : c)?', o: ['No', 'Yes', 'Only for ints', 'Only in Go 2'], a: 0, e: 'Use if/else.' },
          {
            k: 'bug',
            code: R`if rating > 2000
{
    fmt.Println("Expert")
}`,
            a: 1,
            e: 'The opening brace must be on the same line as the if.',
            fix: 'if rating > 2000 {'
          },
          {
            k: 'out',
            code: R`rating := 1600
if diff := 2000 - rating; diff > 500 {
    fmt.Println("long way")
} else {
    fmt.Println(diff, "to go")
}`,
            o: ['400 to go', 'long way', '-400 to go', 'Error: diff is undefined in else'],
            a: 0,
            e: 'diff is 400, so the else branch runs. Variables from the short statement are visible in every branch.'
          },
          { k: 'fill', q: 'Continue into the next case on purpose.', code: R`case 'Q':
    fmt.Println("queen")
    ___`, a: ['fallthrough'], e: 'fallthrough must be written explicitly; Go never falls through by default.' },
          { k: 'mc', q: 'A «switch» with no expression after it behaves like…', o: ['switch true: the first true case runs', 'switch 0', 'A loop', 'A compile error'], a: 0, e: 'Each case is a boolean condition, tried from top to bottom.' }
        ],
        p: { task: 'Use a condition-less switch to print the title for a rating (GM ≥ 2500, IM ≥ 2400, FM ≥ 2300, else "Player").' }
      },
      {
        t: 'Loops: just for',
        b: R`
Go has only one loop keyword: «for». It does everything.

~~~go
for i := 1; i <= 3; i++ {         // classic
    fmt.Println("Move", i)
}

clock := 3
for clock > 0 {                   // like while
    fmt.Println(clock)
    clock--
}

for {                             // forever (until break)
    break
}

ratings := []int{1500, 1720, 1610}
total := 0
for _, r := range ratings {       // range gives index, value
    total += r
}
fmt.Println(total / len(ratings))

for i := range 3 {                // Go 1.22+: range over an integer
    fmt.Println(i)                // 0 1 2
}
~~~

Use «_» to ignore a value you do not need. Labels let you break out of nested loops: «outer: for ... { for ... { break outer } }».

### Labels in action
~~~go
board := [][]string{{"", "N"}, {"K", ""}}
outer:
for r, row := range board {
    for c, sq := range row {
        if sq == "K" {
            fmt.Println("king at", r, c) // king at 1 0
            break outer
        }
    }
}
~~~

Since **Go 1.22** every loop iteration gets a fresh copy of the loop variable, which removes a classic bug when goroutines or closures capture it.`,
        m: ['Declaring the index and not using it (use _).', 'Modifying the range value variable and expecting the slice to change.', 'Infinite loops without a break condition.'],
        s: 'for is Go\'s only loop: classic, while-style, infinite, and range over slices, maps, strings, channels and integers.',
        q: [
          {
            k: 'out',
            code: R`s := 0
for i := 0; i < 5; i++ {
    if i%2 == 1 {
        continue
    }
    s += i
}
fmt.Println(s)`,
            o: ['6', '4', '10', '9'],
            a: 0,
            e: '0 + 2 + 4 = 6.'
          },
          {
            k: 'out',
            code: R`nums := []int{1, 2, 3}
for _, n := range nums {
    n *= 10
}
fmt.Println(nums)`,
            o: ['[1 2 3]', '[10 20 30]', '[]', 'Error'],
            a: 0,
            e: 'n is a copy of each element.'
          },
          { k: 'mc', q: 'How do you write a while loop in Go?', o: ['«for cond { }»', '«while cond { }»', '«loop cond { }»', '«do { } while cond»'], a: 0, e: 'for with only a condition.' },
          { k: 'fill', q: 'Loop i = 0, 1, 2 using Go 1.22 syntax.', code: 'for i := ___ 3 {', a: ['range'], e: 'Go 1.22 added range over an integer.' },
          {
            k: 'bug',
            code: R`moves := []string{"e4", "e5", "Nf3"}
for i := 0; i <= len(moves); i++ {
    fmt.Println(moves[i])
}`,
            a: 2,
            e: 'Valid indexes are 0 to len-1. With <= the last pass reads moves[3] and panics.',
            fix: 'for i := 0; i < len(moves); i++ {'
          },
          { k: 'mc', q: 'What does «break outer» do inside two nested loops?', o: ['Leaves the loop labelled outer', 'Leaves only the inner loop', 'Restarts the outer loop', 'Exits the program'], a: 0, e: 'A label names which loop to break out of.' }
        ],
        p: { task: 'Print the squares of the first rank with «for _, f := range "abcdefgh"».' }
      },
      {
        t: 'Functions and multiple returns',
        b: R`
~~~go
func pieceValue(p rune) int {
    switch p {
    case 'P':
        return 1
    case 'N', 'B':
        return 3
    case 'R':
        return 5
    case 'Q':
        return 9
    }
    return 0
}

// Multiple return values — the Go way to report errors
func divide(a, b float64) (float64, error) {
    if b == 0 {
        return 0, errors.New("division by zero")
    }
    return a / b, nil
}

// Variadic
func sum(nums ...int) int {
    t := 0
    for _, n := range nums { t += n }
    return t
}

func main() {
    if q, err := divide(9, 3); err == nil {
        fmt.Println(q)
    }
    fmt.Println(sum(1, 2, 3))
    double := func(n int) int { return n * 2 }   // function value
    fmt.Println(double(4))
}
~~~
Functions are values and can be closures. Go has no default parameters and no overloading — keep it simple.

### Named results
You can name the results. They start at their zero values, and a bare «return» returns them. Use this for short functions only:

~~~go
func minMax(xs []int) (lo, hi int) {
    lo, hi = xs[0], xs[0]
    for _, x := range xs[1:] {
        if x < lo {
            lo = x
        }
        if x > hi {
            hi = x
        }
    }
    return
}

// lo, hi := minMax([]int{1610, 1500, 1720})  → 1500 1720
// sum(xs...) passes a slice to a variadic function
~~~`,
        m: ['Ignoring the returned error with _.', 'Expecting default parameter values (Go has none).', 'Very long functions — split them.'],
        s: 'Functions can return several values (often a result and an error), accept variadic arguments, and be passed around as values.',
        q: [
          {
            k: 'out',
            code: R`package main

import "fmt"

func swap(a, b string) (string, string) { return b, a }

func main() {
    x, y := swap("e4", "e5")
    fmt.Println(x, y)
}`,
            o: ['e5 e4', 'e4 e5', 'e5', 'Error'],
            a: 0,
            e: 'Multiple return values are swapped.'
          },
          { k: 'mc', q: 'What does a nil error mean?', o: ['No error happened', 'An unknown error', 'The program crashed', 'A timeout'], a: 0, e: 'nil = success.' },
          { k: 'fill', q: 'Accept any number of ints.', code: 'func sum(nums ___int) int', a: ['...'], e: 'Variadic parameters use ...T.' },
          {
            k: 'bug',
            code: R`func divide(a, b int) (int, error) {
    if b == 0 {
        return 0, errors.New("division by zero")
    }
    return a / b
}`,
            a: 5,
            e: 'The function promises two results, so every return must give two values.',
            fix: '    return a / b, nil'
          },
          {
            k: 'out',
            code: R`package main

import "fmt"

func sum(nums ...int) int {
    t := 0
    for _, n := range nums {
        t += n
    }
    return t
}

func main() {
    xs := []int{1, 2, 3}
    fmt.Println(sum(), sum(xs...))
}`,
            o: ['0 6', '6 6', 'Error', '0 [1 2 3]'],
            a: 0,
            e: 'With no arguments nums is empty (sum 0); xs... spreads the slice into the variadic parameter.'
          },
          { k: 'mc', q: 'Can two functions in the same Go package have the same name but different parameters?', o: ['No, Go has no overloading', 'Yes, like Java', 'Only if one is exported', 'Only with generics'], a: 0, e: 'Each name in a package refers to one function.' }
        ],
        p: { task: 'Write «func isLightSquare(file, rank int) bool» and count light squares with nested loops (answer: 32).' }
      },
      {
        t: 'Scope and shadowing',
        b: R`
**Scope** is the part of the program where a name can be used. In Go, scope follows the **braces**: a variable lives from where it is declared to the end of the block «{ ... }» that contains it.

- **Package scope**: declared outside any function, visible in every file of the package.
- **Function scope**: parameters and variables inside a function.
- **Block scope**: variables inside «if», «for», «switch» or a bare «{ }» block, including the short statement of «if x := ...; cond».

~~~go
package main

import "fmt"

var games = 0 // package scope: every function in the package can use it

func play() {
    games++
}

func main() {
    play()
    play()
    fmt.Println(games) // 2

    if bonus := 50; games > 1 {
        fmt.Println("bonus", bonus) // bonus 50
    }
    // fmt.Println(bonus)  // would not compile: undefined: bonus
}
~~~

### Shadowing
«:=» always declares a **new** variable in the current block. If an outer variable has the same name, the new one hides (**shadows**) it until the block ends:

~~~go
rating := 1500
if rating > 1000 {
    rating := 2000      // a NEW variable that hides the outer one
    fmt.Println(rating) // 2000
}
fmt.Println(rating)     // 1500, the outer one never changed
~~~

To change the outer variable, assign with «=» instead of declaring with «:=». Shadowing «err» inside an «if» is one of the most common Go bugs, and linters such as **golangci-lint** can be configured to warn about it.

### Exported or not
At package level, the first letter matters: «Games» (capital) is exported and visible to other packages; «games» is private to its package.`,
        m: ['Using := inside a block when you meant to update an outer variable with =.', 'Trying to use a variable after the block that declared it has closed.', 'Relying on package-level variables for everything; pass values to functions instead.'],
        s: 'A name is visible from its declaration to the end of its block; := in an inner block creates a new variable that shadows an outer one, so use = to update; capitalised package-level names are exported.',
        q: [
          {
            k: 'out',
            code: R`x := 1
{
    x := 2
    fmt.Println(x)
}
fmt.Println(x)`,
            o: ['2\n1', '2\n2', '1\n1', 'Compile error: x redeclared'],
            a: 0,
            e: 'The inner x is a new variable in the inner block; the outer x is still 1.'
          },
          {
            k: 'bug',
            code: R`total := 0
for _, v := range []int{3, 5} {
    total := total + v
    fmt.Println(total)
}
fmt.Println(total)`,
            a: 3,
            e: ':= declares a new total inside the loop, so the outer total stays 0. Update it with +=.',
            fix: '    total += v'
          },
          { k: 'mc', q: 'Where can you use a variable declared in an if statement\'s short statement?', o: ['Inside the if and all its else branches', 'Anywhere in the function', 'Only in the first branch', 'Only after the if'], a: 0, e: 'Its scope is the whole if/else statement.' },
          { k: 'fill', q: 'Change the existing outer variable instead of declaring a new one.', code: 'rating ___ 2000', a: ['='], e: '= assigns; := declares.' },
          { k: 'mc', q: 'Who can use a package-level variable named «games»?', o: ['Only code in the same package', 'Any package that imports it', 'Only the function below it', 'Nobody, it is a compile error'], a: 0, e: 'Lowercase names are unexported.' },
          { k: 'mc', q: 'What is shadowing?', o: ['An inner variable with the same name hiding an outer one', 'Copying a slice', 'A goroutine running in the background', 'Deleting a variable'], a: 0, e: 'The outer variable still exists but cannot be reached by that name inside the block.' }
        ],
        p: { task: 'Write a function that finds the best rating in a slice. Introduce a shadowing bug on purpose, see the wrong answer, then fix it.' }
      },
      {
        t: 'Arrays and slices',
        b: R`
Go has two list-like types:

- An **array** has a fixed length that is part of its type: «[8]string» is always exactly 8 strings.
- A **slice** («[]string») is a flexible list that can grow. You will use slices almost all the time.

### Arrays
~~~go
var rank [8]string            // eight empty strings
rank[0] = "R"
rank[7] = "R"
fmt.Println(len(rank), rank[0]) // 8 R

copyRank := rank              // arrays are copied when assigned
copyRank[0] = "Q"
fmt.Println(rank[0], copyRank[0]) // R Q
~~~

### Slices
~~~go
moves := []string{"e4", "e5"}       // slice literal
moves = append(moves, "Nf3", "Nc6") // append returns the new slice
fmt.Println(len(moves), moves)      // 4 [e4 e5 Nf3 Nc6]
fmt.Println(moves[len(moves)-1])    // Nc6
fmt.Println(moves[1:3])             // [e5 Nf3]  (from 1 up to, not including, 3)

for i, m := range moves {
    fmt.Println(i+1, m)             // 1 e4, 2 e5, ...
}

scores := make([]int, 3)            // [0 0 0]
scores[1] = 5
fmt.Println(scores, slices.Contains(moves, "e5")) // [0 5 0] true
~~~

«make([]int, 3)» creates a slice of three zeros. The «slices» package (Go 1.21+) adds helpers such as «slices.Contains», «slices.Index» and «slices.Max».

### A board is an array of arrays
~~~go
var board [8][8]rune
for f := range 8 {
    board[1][f] = 'P'               // white pawns on the second rank
}
fmt.Println(string(board[1][4]))    // P
~~~

Reading or writing past the end («moves[10]» when there are 4) causes a **panic**: «index out of range».`,
        m: ['Calling append without assigning the result: «moves = append(moves, x)».', 'Using an index equal to len(s); the last valid index is len(s)-1.', 'Expecting an array assignment to share data; arrays are copied (slices share, as you will see at Bishop rank).'],
        s: 'Arrays have a fixed length and are copied on assignment; slices grow with append (always assign the result), slice with s[a:b], loop with range and are created with literals or make.',
        q: [
          {
            k: 'out',
            code: R`s := []int{10, 20, 30}
s = append(s, 40)
fmt.Println(len(s), s[3])`,
            o: ['4 40', '3 30', '4 30', 'panic'],
            a: 0,
            e: 'append adds a fourth element at index 3.'
          },
          {
            k: 'out',
            code: R`a := [3]int{1, 2, 3}
b := a
b[0] = 9
fmt.Println(a[0], b[0])`,
            o: ['1 9', '9 9', '1 1', '9 1'],
            a: 0,
            e: 'Assigning an array copies all of its elements.'
          },
          {
            k: 'bug',
            code: R`moves := []string{"e4"}
append(moves, "e5")
fmt.Println(moves)`,
            a: 2,
            e: 'append returns a new slice; calling it without using the result does not compile.',
            fix: 'moves = append(moves, "e5")'
          },
          { k: 'fill', q: 'Get the last element of the slice.', code: 'last := moves[___]', a: ['len(moves)-1', 'len(moves) - 1'], e: 'Indexes run from 0 to len-1.' },
          { k: 'mc', q: 'What is the main difference between «[8]int» and «[]int»?', o: ['[8]int has a fixed length; []int is a growable slice', 'There is no difference', '[]int can only hold 8 items', '[8]int is faster to append to'], a: 0, e: 'The array length is part of its type.' },
          { k: 'mc', q: 'What happens when you read «s[5]» from a slice of length 3?', o: ['A runtime panic: index out of range', 'It returns 0', 'It returns nil', 'The slice grows'], a: 0, e: 'Go checks bounds and panics.' }
        ],
        p: { task: 'Store the moves of a short game in a slice, append three more moves, then print every move with its number.', code: R`moves := []string{"e4", "e5"}
// append three moves, then print "1. e4" style lines` }
      },
      {
        t: 'Maps: lookup and counting',
        b: R`
A **map** connects keys to values, like a dictionary connects words to meanings. «map[string]int» maps strings to ints.

~~~go
elo := map[string]int{
    "Ada": 2810,
    "Bo":  2765,
}
elo["Chen"] = 2700            // add a key
elo["Bo"] += 5                // update
delete(elo, "Ada")            // remove
fmt.Println(len(elo), elo["Bo"]) // 2 2770

rating, ok := elo["Zed"]      // "comma ok": is the key there?
fmt.Println(rating, ok)       // 0 false
fmt.Println(elo)              // map[Bo:2770 Chen:2700]
~~~

A missing key gives the **zero value** (0 here). Use the «comma ok» form when 0 could be a real value. «fmt.Println» prints maps with their keys sorted, which makes output easy to read.

### Counting things
A map of counters is one of the most useful patterns in programming:

~~~go
moves := []string{"e4", "e5", "Nf3", "Nc6", "e4"}
count := map[string]int{}
for _, m := range moves {
    count[m]++            // a missing key starts at 0
}
fmt.Println(count["e4"], count["d4"]) // 2 0
~~~

### Order is not guaranteed
Looping with «for k, v := range m» visits keys in an unpredictable order that changes from run to run. When order matters, collect and sort the keys:

~~~go
keys := make([]string, 0, len(count))
for k := range count {
    keys = append(keys, k)
}
slices.Sort(keys)
for _, k := range keys {
    fmt.Println(k, count[k])
}
~~~

### nil maps
«var m map[string]int» declares a **nil** map. You can read from it, but writing panics. Create maps with a literal «map[string]int{}» or «make(map[string]int)».`,
        m: ['Writing to a nil map (declared with var but never made).', 'Expecting range over a map to give the same order every time.', 'Treating a missing key\'s zero value as a real value instead of checking ok.'],
        s: 'Maps store key-value pairs: add or update with m[k] = v, remove with delete, check presence with v, ok := m[k]; missing keys give zero values; iteration order is random; create maps before writing.',
        q: [
          {
            k: 'out',
            code: R`count := map[string]int{}
for _, w := range []string{"N", "B", "N"} {
    count[w]++
}
fmt.Println(count)`,
            o: ['map[B:1 N:2]', 'map[N:2 B:1]', '[N:2 B:1]', 'map[N:1 B:1 N:1]'],
            a: 0,
            e: 'N is counted twice and B once; fmt prints map keys in sorted order.'
          },
          {
            k: 'out',
            code: R`m := map[string]bool{"e4": true}
_, ok := m["d4"]
fmt.Println(len(m), ok)`,
            o: ['1 false', '2 false', '1 true', '0 false'],
            a: 0,
            e: 'Reading a missing key does not add it; ok reports that it is absent.'
          },
          {
            k: 'bug',
            code: R`var wins map[string]int
wins["Ada"] = 3
fmt.Println(wins)`,
            a: 1,
            e: 'wins is a nil map, so the assignment panics. Make the map first.',
            fix: 'wins := make(map[string]int)'
          },
          { k: 'fill', q: 'Remove Ada from the map.', code: '___(elo, "Ada")', a: ['delete'], e: 'delete(m, key) removes a key (and does nothing if it is missing).' },
          { k: 'mc', q: 'In what order does «for k := range m» visit a map\'s keys?', o: ['An unspecified order that can change between runs', 'Sorted order', 'Insertion order', 'Reverse insertion order'], a: 0, e: 'Sort the keys yourself when order matters.' },
          { k: 'mc', q: 'What does reading a missing key return?', o: ['The zero value of the value type', 'nil always', 'A panic', 'An error'], a: 0, e: 'For map[string]int that is 0.' }
        ],
        p: { task: 'Count how many times each piece letter appears in "RNBQKBNR" and print the counts in sorted key order.' }
      },
      {
        t: 'Function values and closures',
        b: R`
In Go, functions are **values**: you can store them in variables, pass them to other functions and return them.

~~~go
package main

import "fmt"

func apply(xs []int, f func(int) int) []int {
    out := make([]int, 0, len(xs))
    for _, x := range xs {
        out = append(out, f(x))
    }
    return out
}

func main() {
    double := func(n int) int { return n * 2 } // an anonymous function
    fmt.Println(apply([]int{1, 2, 3}, double))  // [2 4 6]
}
~~~

The parameter type «func(int) int» means "a function that takes an int and returns an int".

### Closures
A **closure** is a function that remembers variables from the place where it was created, even after that place has returned:

~~~go
package main

import "fmt"

func counter() func() int {
    n := 0
    return func() int {
        n++
        return n
    }
}

func main() {
    next := counter()
    next()
    next()
    fmt.Println(next())  // 3
    other := counter()
    fmt.Println(other()) // 1 (it has its own n)
}
~~~

### Recursion
A function can call itself. Always include a **base case** that stops the calls:

~~~go
func factorial(n int) int {
    if n <= 1 {
        return 1 // base case
    }
    return n * factorial(n-1)
}
// factorial(5) == 120
~~~

### Closures in loops (Go 1.22+)
Since Go 1.22 each loop iteration has its own copy of the loop variable, so closures created in a loop remember different values: collecting «func() int { return i }» for «i := range 3» gives 0, 1 and 2. In older Go versions they all saw the final value.`,
        m: ['Recursion without a base case, which runs until the stack overflows.', 'Forgetting that every call to counter() creates a separate n.', 'Reading old articles about the loop-variable capture bug and adding «i := i» copies that Go 1.22 no longer needs.'],
        s: 'Functions are values with types like func(int) int; anonymous functions and closures capture surrounding variables; recursion needs a base case; Go 1.22 gives each loop iteration its own variable.',
        q: [
          {
            k: 'out',
            code: R`package main

import "fmt"

func counter() func() int {
    n := 0
    return func() int {
        n++
        return n
    }
}

func main() {
    a := counter()
    b := counter()
    a()
    fmt.Println(a(), b())
}`,
            o: ['2 1', '1 1', '2 2', '3 1'],
            a: 0,
            e: 'a has been called twice (2); b has its own n and has been called once (1).'
          },
          { k: 'mc', q: 'What is a closure?', o: ['A function that captures variables from where it was defined', 'A function that closes files', 'The last line of a function', 'A function without a return value'], a: 0, e: 'The captured variables live as long as the closure needs them.' },
          { k: 'fill', q: 'Declare a parameter that is a function from int to int.', code: 'func apply(xs []int, f ___(int) int) []int', a: ['func'], e: 'Function types are written func(params) results.' },
          {
            k: 'bug',
            code: R`func countdown(n int) {
    if n < 0 {
        return
    }
    fmt.Println(n)
    countdown(n + 1)
}`,
            a: 6,
            e: 'n grows forever, so the base case is never reached and the stack overflows. Count down instead.',
            fix: '    countdown(n - 1)'
          },
          {
            k: 'out',
            code: R`package main

import "fmt"

func fact(n int) int {
    if n <= 1 {
        return 1
    }
    return n * fact(n-1)
}

func main() {
    fmt.Println(fact(4))
}`,
            o: ['24', '10', '4', '120'],
            a: 0,
            e: '4 × 3 × 2 × 1 = 24.'
          },
          { k: 'mc', q: 'What did Go 1.22 change about «for» loop variables?', o: ['Each iteration gets a new variable, so closures capture different values', 'Loop variables became constants', 'Loops can no longer use closures', 'Nothing'], a: 0, e: 'Before 1.22 one variable was shared by all iterations.' }
        ],
        p: { task: 'Write «filter(xs []int, keep func(int) bool) []int» and use it with a closure to keep only ratings above a threshold variable.' }
      },
      {
        t: 'Problem solving in Go',
        b: R`
Writing code is like planning a chess move: look first, then act. A simple routine works for most problems:

1. **Restate** the problem in your own words.
2. Write down a few **examples** with their expected answers, including edge cases (empty input, the biggest value).
3. Split the job into **small functions** with clear inputs and outputs.
4. Write the code, then **run your examples** and compare.

### Example: count material
Problem: given the board part of a FEN string (the standard text notation for a chess position), add up each side's material. Capital letters are white, lowercase are black; digits are empty squares.

~~~go
package main

import (
    "fmt"
    "unicode"
)

var values = map[rune]int{'p': 1, 'n': 3, 'b': 3, 'r': 5, 'q': 9}

// material returns white's and black's material for a FEN board.
func material(board string) (white, black int) {
    for _, ch := range board {
        v := values[unicode.ToLower(ch)] // digits, '/' and kings count 0
        if unicode.IsUpper(ch) {
            white += v
        } else {
            black += v
        }
    }
    return white, black
}

func main() {
    w, b := material("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR")
    fmt.Println(w, b) // 39 39
}
~~~

Each side has 8 + 6 + 6 + 10 + 9 = 39 points: a good example to check against.

### Example: square colour
Turn a square name into numbers, then use arithmetic:

~~~go
func squareColour(sq string) string {
    file := int(sq[0] - 'a') // 'a'..'h' becomes 0..7
    rank := int(sq[1] - '1') // '1'..'8' becomes 0..7
    if (file+rank)%2 == 0 {
        return "dark"
    }
    return "light"
}
// squareColour("a1") == "dark"
// squareColour("e4") == "light"
~~~

Subtracting the byte «'a'» from a letter gives its position in the alphabet, a trick you will use often.`,
        m: ['Starting to type before you have worked through an example by hand.', 'Writing one huge main function instead of small, testable functions.', 'Only testing the happy path and forgetting empty or unusual input.'],
        s: 'Restate the problem, write examples with expected answers, split the work into small functions, then check your examples; byte arithmetic like sq[0] - \'a\' turns letters into numbers.',
        q: [
          {
            k: 'out',
            code: R`sq := "c3"
file := int(sq[0] - 'a')
rank := int(sq[1] - '1')
fmt.Println(file, rank, (file+rank)%2 == 0)`,
            o: ['2 2 true', '3 3 false', '2 3 false', '99 51 true'],
            a: 0,
            e: "'c' - 'a' is 2 and '3' - '1' is 2; 4 is even, so c3 is a dark square."
          },
          { k: 'mc', q: 'What is a good first step before writing code?', o: ['Work through a few examples by hand with expected answers', 'Choose variable names', 'Write the tests last', 'Optimise for speed'], a: 0, e: 'Examples show what the code must do and later check it.' },
          {
            k: 'bug',
            code: R`func countPawns(board string) int {
    n := 0
    for _, ch := range board {
        if ch == 'P' || ch == 'p' {
            n++
        }
    }
    return 0
}`,
            a: 8,
            e: 'The function always returns 0 instead of the count it built.',
            fix: '    return n'
          },
          { k: 'fill', q: 'Turn the rank character into 0..7.', code: R`rank := int(sq[1] - ___)`, a: ["'1'", '49'], e: "Subtracting the byte '1' (49) maps '1'..'8' to 0..7." },
          { k: 'mc', q: 'Why split a solution into small functions?', o: ['Each one is easier to understand and test', 'Go requires functions under 10 lines', 'It makes the binary smaller', 'Small functions cannot have bugs'], a: 0, e: 'Small pieces can be checked one at a time.' },
          {
            k: 'out',
            code: R`total := 0
for _, ch := range "QRr" {
    if ch == 'Q' {
        total += 9
    } else if ch == 'R' {
        total += 5
    } else {
        total -= 5
    }
}
fmt.Println(total)`,
            o: ['9', '19', '14', '-1'],
            a: 0,
            e: '+9 for Q, +5 for R, -5 for r: 9.'
          }
        ],
        p: { task: 'Write «isValidSquare(sq string) bool» that accepts "a1".."h8" and rejects anything else. List six examples (including "", "i1" and "a9") before you code.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'How many loop keywords does Go have?', o: ['One: for', 'Three', 'Two', 'None'], a: 0, e: 'Just for.' },
      { k: 'mc', q: 'Idiomatic Go reports errors by…', o: ['Returning an error value', 'Throwing exceptions', 'Printing and exiting', 'Global error codes'], a: 0, e: 'value, err := f().' },
      {
        k: 'out',
        code: R`switch n := 1; n {
case 1:
    fmt.Println("one")
    fallthrough
case 2:
    fmt.Println("two")
case 3:
    fmt.Println("three")
}`,
        o: ['one\ntwo', 'one', 'one\ntwo\nthree', 'two'],
        a: 0,
        e: 'fallthrough moves into the next case only, without checking it.'
      },
      {
        k: 'out',
        code: R`for i := range 4 {
    if i == 2 {
        break
    }
    fmt.Print(i)
}`,
        o: ['01', '012', '0123', '12'],
        a: 0,
        e: 'The loop prints 0 and 1, then breaks when i is 2.'
      },
      { k: 'fill', q: 'Skip the rest of this iteration and go to the next one.', code: R`if sq == "" {
    ___
}`, a: ['continue'], e: 'continue jumps to the next iteration.' },
      {
        k: 'bug',
        code: R`func half(n int) float64 {
    return n / 2
}`,
        a: 2,
        e: 'n / 2 is an int, and Go will not convert it to float64 automatically.',
        fix: '    return float64(n) / 2'
      },
      {
        k: 'out',
        code: R`n := 5
if n := 10; n > 7 {
    fmt.Println(n)
}
fmt.Println(n)`,
        o: ['10\n5', '10\n10', '5\n5', '5'],
        a: 0,
        e: 'The n in the if statement shadows the outer n only inside the if.'
      },
      { k: 'out', code: R`s := []string{"a", "b", "c"}
fmt.Println(s[1:], len(s[:1]))`, o: ['[b c] 1', '[a b] 1', '[b c] 2', '[b] 1'], a: 0, e: 's[1:] is everything from index 1; s[:1] holds one element.' },
      {
        k: 'bug',
        code: R`seen := map[string]bool{}
for _, m := range []string{"e4", "e4"} {
    if seen[m] {
        fmt.Println("repeat:", m)
    }
    seen[m] = false
}`,
        a: 6,
        e: 'Marking the move as false means it is never seen, so the repeat is not reported.',
        fix: '    seen[m] = true'
      },
      {
        k: 'out',
        code: R`add := func(a int) func(int) int {
    return func(b int) int { return a + b }
}
plus3 := add(3)
fmt.Println(plus3(4))`,
        o: ['7', '3', '4', '12'],
        a: 0,
        e: 'plus3 remembers a = 3 and adds its argument 4.'
      },
      { k: 'mc', q: 'What does «for i, r := range "e4"» give you on each pass?', o: ['The byte index and the rune (character)', 'The rune and its length', 'Only bytes', 'The line number'], a: 0, e: 'range over a string decodes UTF-8 runes.' },
      { k: 'mc', q: 'Which statement about «var scores [8]int» is true?', o: ['It always holds exactly 8 ints, starting at 0', 'It can grow with append', 'It is nil until made', 'It holds 0 to 8 ints'], a: 0, e: 'An array\'s length is fixed and its elements start at the zero value.' },
      { k: 'fill', q: 'Check whether a key exists in the map (use the usual name for the flag).', code: 'v, ___ := elo["Ada"]', a: ['ok'], e: 'The comma-ok form returns a bool telling whether the key was present (ok is the usual name).' },
      { k: 'mc', q: 'Why write down examples with expected answers before coding?', o: ['They define what correct means and become your first tests', 'Go needs them to compile', 'They make the code run faster', 'They replace error handling'], a: 0, e: 'You can check your code against them straight away.' }
    ]
  });
})();
