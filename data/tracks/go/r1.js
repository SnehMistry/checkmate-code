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

No parentheses around conditions, braces always required. Go's switch does **not** fall through (use «fallthrough» explicitly if you must). There is no ternary operator — use if/else.`,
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
          }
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

Use «_» to ignore a value you do not need. Labels let you break out of nested loops: «outer: for ... { for ... { break outer } }».`,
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
          { k: 'mc', q: 'How do you write a while loop in Go?', o: ['«for cond { }»', '«while cond { }»', '«loop cond { }»', '«do { } while cond»'], a: 0, e: 'for with only a condition.' }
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
Functions are values and can be closures. Go has no default parameters and no overloading — keep it simple.`,
        m: ['Ignoring the returned error with _.', 'Expecting default parameter values (Go has none).', 'Very long functions — split them.'],
        s: 'Functions can return several values (often a result and an error), accept variadic arguments, and be passed around as values.',
        q: [
          {
            k: 'out',
            code: R`func swap(a, b string) (string, string) { return b, a }
// main:
x, y := swap("e4", "e5")
fmt.Println(x, y)`,
            o: ['e5 e4', 'e4 e5', 'e5', 'Error'],
            a: 0,
            e: 'Multiple return values are swapped.'
          },
          { k: 'mc', q: 'What does a nil error mean?', o: ['No error happened', 'An unknown error', 'The program crashed', 'A timeout'], a: 0, e: 'nil = success.' },
          { k: 'fill', q: 'Accept any number of ints.', code: 'func sum(nums ___int) int', a: ['...'], e: 'Variadic parameters use ...T.' }
        ],
        p: { task: 'Write «func isLightSquare(file, rank int) bool» and count light squares with nested loops (answer: 32).' }
      }
    ],
    exam: [
      { k: 'mc', q: 'How many loop keywords does Go have?', o: ['One: for', 'Three', 'Two', 'None'], a: 0, e: 'Just for.' },
      { k: 'mc', q: 'Idiomatic Go reports errors by…', o: ['Returning an error value', 'Throwing exceptions', 'Printing and exiting', 'Global error codes'], a: 0, e: 'value, err := f().' }
    ]
  });
})();
