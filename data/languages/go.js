/* Go — full track (quiz-based). */
(function () {
  var R = String.raw;
  CC.registerTrack({
    id: 'go', name: 'Go', lang: 'go',
    ranks: [
      /* ============ ♙ PAWN ============ */
      { title: 'First moves', lessons: [
        { t: 'Your first Go program',
          b: R`
Go (often called Golang) was designed at Google to be simple, fast to compile and great for servers. Docker and Kubernetes are written in Go.

~~~go
package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
    fmt.Println(2 + 3) // 5
}
~~~

- «package main» + «func main()» = an executable program.
- «import "fmt"» brings in the formatting package.
- No semicolons needed; the formatter «gofmt» sets the style for everyone.

~~~bash
go mod init example.com/hello
go run .
go build      # produces a single binary
~~~
Try it online at the [Go Playground](https://go.dev/play/).`,
          m: ["Unused imports or variables — Go refuses to compile them.", "Putting the opening brace on a new line (Go's automatic semicolons break it).", "Lowercase «fmt.println» — exported names start with a capital letter."],
          s: "Go programs live in package main with func main; fmt.Println prints; go run runs and go build makes a single binary.",
          q: [
            { k: 'out', code: R`fmt.Println("e", 4)
fmt.Print("x")
fmt.Print("y\n")`, o: ['e 4\nxy', 'e4\nxy', 'e 4\nx\ny', 'e4 xy'], a: 0, e: 'Println puts spaces between operands and a newline; Print does neither.' },
            { k: 'mc', q: 'What happens if you import a package and never use it?', o: ['Compile error', 'A warning', 'Nothing', 'It is removed at runtime'], a: 0, e: 'Go treats unused imports as errors.' },
            { k: 'fill', q: 'Name the package of an executable program.', code: R`package ___`, a: ['main'], e: 'Executables use package main.' }
          ],
          p: { task: 'Run the hello program in the Go Playground and print your name and favourite opening.' } },

        { t: 'Variables and types',
          b: R`
~~~go
var rating int = 1450
var player = "Ada"        // type inferred
winRate := 0.62           // short declaration (inside functions only)
isChampion := false
const boardSize = 8

var moves int             // zero value: 0
var name string           // zero value: ""
var ok bool               // zero value: false

fmt.Println(rating, player, winRate, isChampion, moves, name == "", ok)
fmt.Printf("%T %T\n", rating, winRate)   // int float64
~~~

Every type has a **zero value**, so Go variables are never "garbage".

### Basic types
«int», «int64», «uint8» («byte»), «float64», «bool», «string», «rune» (a Unicode character).

### Conversions are explicit
~~~go
a, b := 7, 2
fmt.Println(a / b)                    // 3
fmt.Println(float64(a) / float64(b))  // 3.5
n, err := strconv.Atoi("42")          // string -> int, with an error value
~~~`,
          m: ["Using := outside a function.", "Mixing int and float64 without converting.", "Ignoring the error from strconv.Atoi."],
          s: "Declare with var or :=, constants with const; every type has a zero value; conversions between types are always explicit.",
          q: [
            { k: 'out', code: R`var x int
var s string
fmt.Println(x, s == "")`, o: ['0 true', '0 false', 'nil true', 'Error'], a: 0, e: 'Zero values: 0 and "".' },
            { k: 'mc', q: 'Where can you use «:=»?', o: ['Only inside functions', 'Anywhere', 'Only at package level', 'Only in loops'], a: 0, e: 'Package-level declarations need var.' },
            { k: 'bug', code: R`a := 7
b := 2.5
c := a * b`, a: 3, e: 'int and float64 cannot be multiplied directly.', fix: 'c := float64(a) * b' }
          ],
          p: { task: 'Declare variables for a player\'s name, rating and win rate and print them with fmt.Printf.' } },

        { t: 'Operators, strings and formatting',
          b: R`
~~~go
x := 17
fmt.Println(x/5, x%5)      // 3 2
x += 3
x++                        // a statement, not an expression

piece := "queen"
fmt.Println(len(piece), piece[0], string(piece[0]))   // 5 113 q
fmt.Println(strings.ToUpper(piece))                   // QUEEN
fmt.Println(strings.Contains(piece, "ee"))            // true
fmt.Println(piece[1:3])                               // ue

msg := fmt.Sprintf("%s is rated %d (%.1f%%)", "Ada", 2810, 62.34)
fmt.Println(msg)          // Ada is rated 2810 (62.3%)
~~~

### Strings are bytes
«len(s)» counts **bytes**, not characters. «♞» takes 3 bytes in UTF-8. To loop over characters, use «range», which yields **runes**:

~~~go
for i, r := range "♞e4" {
    fmt.Println(i, string(r))   // 0 ♞, 3 e, 4 4
}
~~~`,
          m: ["Expecting len(\"♞\") to be 1 (it is 3).", "Using x++ inside an expression — it is a statement in Go.", "Building strings with += in big loops — use strings.Builder."],
          s: "Arithmetic works as expected with integer division; strings are UTF-8 bytes; use the strings package, fmt.Sprintf and range for runes.",
          q: [
            { k: 'out', code: R`fmt.Println(len("♞"))`, o: ['3', '1', '2', '4'], a: 0, e: 'The knight symbol uses 3 bytes in UTF-8.' },
            { k: 'out', code: R`s := "knight"
fmt.Println(s[1:4])`, o: ['nig', 'kni', 'nigh', 'igh'], a: 0, e: 'Slicing from index 1 up to (not including) 4.' },
            { k: 'fill', q: 'Format a string without printing it.', code: R`s := fmt.___("%d moves", 40)`, a: ['Sprintf'], e: 'Sprintf returns the formatted string.' }
          ],
          p: { task: 'Print "1h 35m" for 95 minutes with fmt.Printf.' } }
      ], exam: [
        { k: 'mc', q: 'Which tool formats all Go code the same way?', o: ['gofmt', 'golint only', 'go vet', 'prettier'], a: 0, e: 'gofmt (or go fmt).' },
        { k: 'out', code: R`a, b := 9, 4
fmt.Println(a/b, a%b)`, o: ['2 1', '2.25 1', '2 2', '3 1'], a: 0, e: 'Integer division 9/4 = 2, remainder 1.' }
      ]},

      /* ============ ♘ KNIGHT ============ */
      { title: 'Control the board', lessons: [
        { t: 'Conditions and switch',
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
          m: ["Adding parentheses out of habit (allowed but gofmt removes them).", "Expecting fall-through in switch.", "Looking for a ?: operator."],
          s: "if (with optional short statement), else if, and switch (no fall-through, multiple values per case, condition-less form).",
          q: [
            { k: 'out', code: R`x := 2
switch x {
case 1:
    fmt.Println("one")
case 2:
    fmt.Println("two")
case 3:
    fmt.Println("three")
}`, o: ['two', 'two\nthree', 'one\ntwo', 'Nothing'], a: 0, e: 'Go cases do not fall through.' },
            { k: 'mc', q: 'Does Go have a ternary operator (a ? b : c)?', o: ['No', 'Yes', 'Only for ints', 'Only in Go 2'], a: 0, e: 'Use if/else.' },
            { k: 'bug', code: R`if rating > 2000
{
    fmt.Println("Expert")
}`, a: 1, e: 'The opening brace must be on the same line as the if.', fix: 'if rating > 2000 {' }
          ],
          p: { task: 'Use a condition-less switch to print the title for a rating (GM ≥ 2500, IM ≥ 2400, FM ≥ 2300, else "Player").' } },

        { t: 'Loops: just for',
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
          m: ["Declaring the index and not using it (use _).", "Modifying the range value variable and expecting the slice to change.", "Infinite loops without a break condition."],
          s: "for is Go's only loop: classic, while-style, infinite, and range over slices, maps, strings, channels and integers.",
          q: [
            { k: 'out', code: R`s := 0
for i := 0; i < 5; i++ {
    if i%2 == 1 {
        continue
    }
    s += i
}
fmt.Println(s)`, o: ['6', '4', '10', '9'], a: 0, e: '0 + 2 + 4 = 6.' },
            { k: 'out', code: R`nums := []int{1, 2, 3}
for _, n := range nums {
    n *= 10
}
fmt.Println(nums)`, o: ['[1 2 3]', '[10 20 30]', '[]', 'Error'], a: 0, e: 'n is a copy of each element.' },
            { k: 'mc', q: 'How do you write a while loop in Go?', o: ['«for cond { }»', '«while cond { }»', '«loop cond { }»', '«do { } while cond»'], a: 0, e: 'for with only a condition.' }
          ],
          p: { task: 'Print the squares of the first rank with «for _, f := range "abcdefgh"».' } },

        { t: 'Functions and multiple returns',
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
          m: ["Ignoring the returned error with _.", "Expecting default parameter values (Go has none).", "Very long functions — split them."],
          s: "Functions can return several values (often a result and an error), accept variadic arguments, and be passed around as values.",
          q: [
            { k: 'out', code: R`func swap(a, b string) (string, string) { return b, a }
// main:
x, y := swap("e4", "e5")
fmt.Println(x, y)`, o: ['e5 e4', 'e4 e5', 'e5', 'Error'], a: 0, e: 'Multiple return values are swapped.' },
            { k: 'mc', q: 'What does a nil error mean?', o: ['No error happened', 'An unknown error', 'The program crashed', 'A timeout'], a: 0, e: 'nil = success.' },
            { k: 'fill', q: 'Accept any number of ints.', code: R`func sum(nums ___int) int`, a: ['...'], e: 'Variadic parameters use ...T.' }
          ],
          p: { task: 'Write «func isLightSquare(file, rank int) bool» and count light squares with nested loops (answer: 32).' } }
      ], exam: [
        { k: 'mc', q: 'How many loop keywords does Go have?', o: ['One: for', 'Three', 'Two', 'None'], a: 0, e: 'Just for.' },
        { k: 'mc', q: 'Idiomatic Go reports errors by…', o: ['Returning an error value', 'Throwing exceptions', 'Printing and exiting', 'Global error codes'], a: 0, e: 'value, err := f().' }
      ]},

      /* ============ ♗ BISHOP ============ */
      { title: 'Long diagonals', lessons: [
        { t: 'Slices, maps and structs',
          b: R`
~~~go
var rank [8]string                    // array: fixed size
moves := []string{"e4", "e5"}         // slice: flexible view over an array
moves = append(moves, "Nf3")
fmt.Println(len(moves), cap(moves), moves[1:])

elo := map[string]int{"Ada": 2810}
elo["Boris"] = 2765
r, ok := elo["Chen"]                  // "comma ok": ok is false if missing
fmt.Println(r, ok)
delete(elo, "Boris")

type Player struct {
    Name   string
    Rating int
}
ada := Player{Name: "Ada", Rating: 2810}
ada.Rating += 10
p := &ada                             // pointer
p.Rating++                            // auto-dereferenced
fmt.Println(ada)                      // {Ada 2821}
~~~

### Slices share memory
Slicing does not copy; two slices can see the same underlying array. Use «copy» or «slices.Clone» when you need independence.

The «slices» and «maps» packages (Go 1.21+) add helpers: «slices.Sort», «slices.Contains», «maps.Keys».`,
          m: ["Writing to a nil map (panic) — create it with make or a literal.", "Forgetting to assign the result of append.", "Expecting map iteration order to be stable (it is random)."],
          s: "Arrays are fixed; slices grow with append and share memory; maps need initialising and use comma-ok lookups; structs group fields.",
          q: [
            { k: 'out', code: R`a := []int{1, 2, 3}
b := a[:2]
b[0] = 9
fmt.Println(a)`, o: ['[9 2 3]', '[1 2 3]', '[9 2]', 'Error'], a: 0, e: 'b shares a\'s underlying array.' },
            { k: 'mc', q: 'What happens when you write to a nil map?', o: ['Runtime panic', 'It creates the map', 'Compile error', 'Nothing'], a: 0, e: 'Initialise with make(map[K]V) first.' },
            { k: 'out', code: R`m := map[string]int{"a": 1}
v, ok := m["z"]
fmt.Println(v, ok)`, o: ['0 false', 'nil false', '0 true', 'panic'], a: 0, e: 'Missing keys give the zero value and ok=false.' }
          ],
          p: { task: 'Count opening moves in a slice using a map[string]int and print each count.' } },

        { t: 'Errors, panic and defer',
          b: R`
~~~go
type IllegalMoveError struct{ Move string }
func (e *IllegalMoveError) Error() string { return "illegal move: " + e.Move }

var ErrNotFound = errors.New("not found")          // sentinel error

func findGame(id int) (string, error) {
    if id != 1 {
        return "", fmt.Errorf("find game %d: %w", id, ErrNotFound)   // wrap with %w
    }
    return "1. e4 e5", nil
}

func main() {
    _, err := findGame(7)
    if errors.Is(err, ErrNotFound) {
        fmt.Println("missing:", err)
    }
    var ime *IllegalMoveError
    err = &IllegalMoveError{"Ke9"}
    if errors.As(err, &ime) {
        fmt.Println(ime.Move)
    }
}
~~~

### defer
«defer» runs a call when the function returns — perfect for clean-up:
~~~go
f, err := os.Open("games.pgn")
if err != nil { return err }
defer f.Close()
~~~
Deferred calls run in reverse order (last in, first out).

### panic and recover
«panic» is for truly unrecoverable bugs (like an index out of range). Normal failures should be returned as errors.`,
          m: ["Ignoring errors with _.", "Using panic for ordinary errors.", "Comparing wrapped errors with == instead of errors.Is."],
          s: "Errors are values: create with errors.New/fmt.Errorf, wrap with %w, inspect with errors.Is/As; defer cleans up; panic only for real bugs.",
          q: [
            { k: 'out', code: R`defer fmt.Println("1")
defer fmt.Println("2")
fmt.Println("3")`, o: ['3\n2\n1', '1\n2\n3', '3\n1\n2', '2\n1\n3'], a: 0, e: 'Defers run last-in-first-out after the function body.' },
            { k: 'mc', q: 'Which verb in fmt.Errorf wraps an error?', o: ['%w', '%v', '%e', '%s'], a: 0, e: '%w keeps the original for errors.Is/As.' },
            { k: 'bug', code: R`f, err := os.Open("games.pgn")
if err == nil {
    return err
}
defer f.Close()`, a: 2, e: 'The check is inverted: return when err != nil.', fix: 'if err != nil {' }
          ],
          p: { task: 'Write a function that parses a rating string with strconv.Atoi and wraps the error with context.' } },

        { t: 'Files and JSON',
          b: R`
~~~go
package main

import (
    "bufio"
    "encoding/json"
    "fmt"
    "os"
)

type Player struct {
    Name   string ` + '`json:"name"`' + R`
    Rating int    ` + '`json:"rating"`' + R`
}

func main() {
    if err := os.WriteFile("games.txt", []byte("1. e4 e5\n2. Nf3 Nc6\n"), 0o644); err != nil {
        panic(err)
    }

    f, err := os.Open("games.txt")
    if err != nil { panic(err) }
    defer f.Close()
    sc := bufio.NewScanner(f)
    lines := 0
    for sc.Scan() { lines++ }
    fmt.Println(lines, "lines")

    data, _ := json.Marshal(Player{"Ada", 2810})
    fmt.Println(string(data))            // {"name":"Ada","rating":2810}
    var p Player
    _ = json.Unmarshal(data, &p)
    fmt.Println(p.Rating)
}
~~~

**Struct tags** (the backtick text) tell encoding/json which field names to use. Only **exported** (capitalised) fields are encoded.`,
          m: ["Lowercase struct fields — json ignores unexported fields.", "Forgetting defer f.Close().", "Not checking sc.Err() after scanning."],
          s: "os.ReadFile/WriteFile for whole files, bufio.Scanner for lines, encoding/json with struct tags for JSON.",
          q: [
            { k: 'mc', q: 'Why would json.Marshal skip a field named «rating»?', o: ['Lowercase fields are unexported', 'It is an int', 'Tags are missing', 'It is too long'], a: 0, e: 'Only exported fields are visible to other packages.' },
            { k: 'mc', q: 'Which type reads a file line by line?', o: ['bufio.Scanner', 'json.Decoder', 'os.Args', 'strings.Builder'], a: 0, e: 'Scanner splits input into lines by default.' },
            { k: 'fill', q: 'Turn a struct into JSON bytes.', code: R`data, err := json.___(p)`, a: ['Marshal'], e: 'json.Marshal.' }
          ],
          p: { task: 'Read players.json into a []Player and print the highest rated.' } }
      ], exam: [
        { k: 'mc', q: 'What does append return?', o: ['The (possibly new) slice — you must assign it', 'Nothing', 'An error', 'The length'], a: 0, e: 'Always write s = append(s, x).' },
        { k: 'mc', q: 'Which function checks if an error wraps a target?', o: ['errors.Is', 'errors.New', 'fmt.Errorf', 'panic'], a: 0, e: 'errors.Is walks the wrap chain.' }
      ]},

      /* ============ ♖ ROOK ============ */
      { title: 'Open files', lessons: [
        { t: 'Methods, interfaces and composition',
          b: R`
Go has no classes or inheritance. It has **types with methods**, **interfaces** and **embedding**.

~~~go
type Piece interface {
    Value() int
    Symbol() string
}

type Rook struct{ White bool }
func (r Rook) Value() int { return 5 }
func (r Rook) Symbol() string {
    if r.White { return "♖" }
    return "♜"
}

type Knight struct{ White bool }
func (Knight) Value() int     { return 3 }
func (Knight) Symbol() string { return "♞" }

func total(ps []Piece) int {
    t := 0
    for _, p := range ps { t += p.Value() }
    return t
}
// total([]Piece{Rook{true}, Knight{false}}) == 8
~~~

Interfaces are satisfied **implicitly**: Rook never says "implements Piece".

### Pointer receivers
Use «func (p *Player) Win()» when the method must modify the struct (or the struct is large).

### Embedding
~~~go
type Clock struct{ Seconds int }
func (c *Clock) Tick() { c.Seconds-- }
type Game struct {
    Clock          // embedded: Game gets Tick()
    Moves []string
}
~~~`,
          m: ["Value receivers on methods that should mutate the struct.", "Defining huge interfaces — Go prefers small ones (io.Reader has one method).", "Trying to inherit; compose instead."],
          s: "Types get methods, interfaces are satisfied implicitly, pointer receivers mutate, and embedding composes behaviour.",
          q: [
            { k: 'mc', q: 'How does a type implement an interface in Go?', o: ['By having all its methods — no keyword needed', 'With «implements»', 'With «extends»', 'With a decorator'], a: 0, e: 'Implicit satisfaction.' },
            { k: 'mc', q: 'Which receiver lets a method modify the struct?', o: ['Pointer receiver (*T)', 'Value receiver (T)', 'Interface receiver', 'Any receiver'], a: 0, e: 'Value receivers work on a copy.' },
            { k: 'mc', q: 'Idiomatic Go interfaces are usually…', o: ['Small (one or two methods)', 'Large', 'Generic only', 'Exported fields'], a: 0, e: '"The bigger the interface, the weaker the abstraction."' }
          ],
          p: { task: 'Add a Queen type implementing Piece and compute the total value of a slice of pieces.' } },

        { t: 'Packages, modules and testing',
          b: R`
~~~text
chess/
├── go.mod            (module example.com/chess)
├── elo/
│   ├── elo.go        (package elo)
│   └── elo_test.go
└── main.go           (package main)
~~~

Capitalised names are **exported** (public); lowercase names are private to the package.

~~~go
// elo/elo.go
package elo

import "math"

func Expected(a, b float64) float64 {
    return 1 / (1 + math.Pow(10, (b-a)/400))
}
~~~

### Testing is built in
~~~go
// elo/elo_test.go
package elo

import "testing"

func TestExpectedEqual(t *testing.T) {
    if got := Expected(1500, 1500); got != 0.5 {
        t.Errorf("Expected(1500,1500) = %v, want 0.5", got)
    }
}

func TestTable(t *testing.T) {
    cases := []struct{ a, b, min, max float64 }{
        {1800, 1400, 0.9, 1},
        {1400, 1800, 0, 0.1},
    }
    for _, c := range cases {
        if got := Expected(c.a, c.b); got < c.min || got > c.max {
            t.Errorf("Expected(%v,%v) = %v", c.a, c.b, got)
        }
    }
}
~~~
Run with «go test ./...». Add «-race» to detect data races and «-cover» for coverage. Benchmarks are functions named «BenchmarkXxx(b *testing.B)».`,
          m: ["Huge packages named util or common.", "Circular imports (Go forbids them).", "Forgetting the _test.go suffix."],
          s: "Modules contain packages; capital letters export; go test runs _test.go files with table-driven tests, -race and -cover.",
          q: [
            { k: 'mc', q: 'Which name is exported from a package?', o: ['Expected', 'expected', '_Expected', 'expected_'], a: 0, e: 'Capitalised identifiers are exported.' },
            { k: 'mc', q: 'Which flag detects data races in tests?', o: ['-race', '-cover', '-v', '-short'], a: 0, e: 'go test -race.' },
            { k: 'fill', q: 'Run tests in all packages.', code: R`go test ___`, a: ['./...'], e: './... matches every package.' }
          ],
          p: { task: 'Write a table-driven test for a pieceValue function.' } },

        { t: 'Generics and algorithms',
          b: R`
### Generics (Go 1.18+)
~~~go
func Map[T, U any](xs []T, f func(T) U) []U {
    out := make([]U, 0, len(xs))
    for _, x := range xs { out = append(out, f(x)) }
    return out
}

type Number interface{ ~int | ~float64 }
func Sum[T Number](xs []T) T {
    var t T
    for _, x := range xs { t += x }
    return t
}
~~~

### Sorting and searching
~~~go
ratings := []int{2100, 1500, 2400, 1800}
slices.Sort(ratings)
i, found := slices.BinarySearch(ratings, 1800)   // 1 true

type Player struct{ Name string; Rating int }
ps := []Player{{"Ada", 2810}, {"Bo", 2765}}
slices.SortFunc(ps, func(a, b Player) int { return cmp.Compare(b.Rating, a.Rating) })
~~~

### BFS: knight distance
~~~go
func knightDist(f1, r1, f2, r2 int) int {
    type sq struct{ f, r int }
    jumps := []sq{{1, 2}, {2, 1}, {-1, 2}, {-2, 1}, {1, -2}, {2, -1}, {-1, -2}, {-2, -1}}
    dist := map[sq]int{{f1, r1}: 0}
    queue := []sq{{f1, r1}}
    for len(queue) > 0 {
        cur := queue[0]
        queue = queue[1:]
        if cur == (sq{f2, r2}) { return dist[cur] }
        for _, j := range jumps {
            n := sq{cur.f + j.f, cur.r + j.r}
            if n.f < 0 || n.f > 7 || n.r < 0 || n.r > 7 { continue }
            if _, seen := dist[n]; seen { continue }
            dist[n] = dist[cur] + 1
            queue = append(queue, n)
        }
    }
    return -1
}
~~~`,
          m: ["Overusing generics where an interface or concrete type is clearer.", "Binary searching unsorted slices.", "Using sort.Slice comparators that are inconsistent."],
          s: "Generics with type parameters and constraints; slices.Sort/BinarySearch/SortFunc; structs as map keys make BFS easy.",
          q: [
            { k: 'mc', q: 'What does the constraint «~int» mean?', o: ['int or any type whose underlying type is int', 'Exactly int', 'Not int', 'A pointer to int'], a: 0, e: '~ includes named types based on int.' },
            { k: 'mc', q: 'Can a struct be a map key in Go?', o: ['Yes, if all its fields are comparable', 'No', 'Only pointers', 'Only strings'], a: 0, e: 'Comparable structs work as keys.' },
            { k: 'mc', q: 'What does «cmp.Compare(b, a)» in SortFunc produce?', o: ['Descending order', 'Ascending order', 'Random order', 'An error'], a: 0, e: 'Swapping the arguments reverses the order.' }
          ],
          p: { task: 'Write a generic «Filter[T any](xs []T, keep func(T) bool) []T».' } }
      ], exam: [
        { k: 'mc', q: 'What file name suffix marks Go tests?', o: ['_test.go', '.test.go', 'Test.go', '.spec.go'], a: 0, e: 'go test finds *_test.go.' },
        { k: 'mc', q: 'Go\'s answer to inheritance is…', o: ['Composition via embedding and interfaces', 'extends', 'mixins', 'prototypes'], a: 0, e: 'Compose small pieces.' }
      ]},

      /* ============ ♕ QUEEN ============ */
      { title: 'Command the centre', lessons: [
        { t: 'Goroutines and channels',
          b: R`
Concurrency is Go's signature move. A **goroutine** is a very cheap thread started with «go». **Channels** pass values between goroutines.

~~~go
func analyse(pos string, out chan<- string) {
    time.Sleep(100 * time.Millisecond)   // pretend to think
    out <- pos + ": +0.3"
}

func main() {
    positions := []string{"e4", "d4", "c4"}
    results := make(chan string)
    for _, p := range positions {
        go analyse(p, results)
    }
    for range positions {
        fmt.Println(<-results)            // order may vary
    }
}
~~~

"Do not communicate by sharing memory; share memory by communicating."

### sync tools
~~~go
var wg sync.WaitGroup
var mu sync.Mutex
count := 0
for i := 0; i < 100; i++ {
    wg.Add(1)
    go func() {
        defer wg.Done()
        mu.Lock()
        count++
        mu.Unlock()
    }()
}
wg.Wait()
fmt.Println(count)   // 100
~~~

### select and context
«select» waits on several channels; «context.Context» carries deadlines and cancellation through your program:
~~~go
ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
defer cancel()
select {
case r := <-results:
    fmt.Println(r)
case <-ctx.Done():
    fmt.Println("timeout:", ctx.Err())
}
~~~`,
          m: ["Goroutine leaks — goroutines blocked forever on a channel nobody reads.", "Sharing variables without a mutex (run tests with -race).", "Closing a channel from the receiver side, or twice (panic)."],
          s: "go starts goroutines, channels communicate, WaitGroup waits, Mutex protects, select multiplexes and context cancels.",
          q: [
            { k: 'mc', q: 'What does «go f()» do?', o: ['Runs f concurrently in a new goroutine', 'Calls f and waits', 'Compiles f', 'Jumps to f like goto'], a: 0, e: 'Goroutines are lightweight threads.' },
            { k: 'mc', q: 'Which waits for a group of goroutines to finish?', o: ['sync.WaitGroup', 'sync.Mutex', 'time.Sleep', 'select'], a: 0, e: 'Add, Done, Wait.' },
            { k: 'mc', q: 'Sending on an unbuffered channel with no receiver…', o: ['Blocks', 'Drops the value', 'Panics immediately', 'Returns an error'], a: 0, e: 'Unbuffered sends wait for a receiver.' }
          ],
          p: { task: 'Build a worker pool: 3 goroutines read jobs from a channel and send results to another.' } },

        { t: 'Performance and profiling',
          b: R`
- Benchmarks: «func BenchmarkX(b *testing.B) { for i := 0; i < b.N; i++ { ... } }» then «go test -bench=. -benchmem».
- Profiling: «pprof» (CPU, memory, goroutines, blocking) via «go test -cpuprofile» or «net/http/pprof».
- Execution tracer: «go tool trace».

### Common wins
~~~go
moves := make([]string, 0, 200)          // preallocate capacity
var sb strings.Builder                   // efficient string building
for _, m := range moves { sb.WriteString(m); sb.WriteByte(' ') }
pgn := sb.String()
~~~
- Reduce allocations (check «-benchmem» allocs/op).
- Reuse buffers with «sync.Pool» in hot paths.
- Avoid unnecessary conversions between «[]byte» and «string».
- Understand **escape analysis**: «go build -gcflags=-m» shows what moves to the heap.
- The GC is tuned for low latency; «GOGC» and «GOMEMLIMIT» adjust it.`,
          m: ["Guessing instead of profiling.", "Appending to slices without preallocating in hot loops.", "Premature use of sync.Pool."],
          s: "Benchmark with testing.B and -benchmem, profile with pprof, preallocate, use strings.Builder, and watch heap escapes.",
          q: [
            { k: 'mc', q: 'Which flag shows allocations per operation in benchmarks?', o: ['-benchmem', '-race', '-v', '-short'], a: 0, e: 'Reports B/op and allocs/op.' },
            { k: 'mc', q: 'Which tool profiles CPU and memory in Go?', o: ['pprof', 'gofmt', 'go vet', 'golint'], a: 0, e: 'go tool pprof.' },
            { k: 'fill', q: 'Create a slice with length 0 and capacity 64.', code: R`s := make([]int, 0, ___)`, a: ['64'], e: 'make(type, len, cap).' }
          ],
          p: { task: 'Write a benchmark comparing string += with strings.Builder for 10,000 moves.' } },

        { t: 'Design and architecture',
          b: R`
### Accept interfaces, return structs
~~~go
type GameStore interface {
    Save(ctx context.Context, g Game) error
}

type Service struct{ store GameStore }               // depends on a small interface
func NewService(s GameStore) *Service { return &Service{store: s} }
~~~
In tests, pass a fake that implements «Save».

### Functional options
~~~go
type Server struct{ addr string; timeout time.Duration }
type Option func(*Server)
func WithTimeout(d time.Duration) Option { return func(s *Server) { s.timeout = d } }
func NewServer(addr string, opts ...Option) *Server {
    s := &Server{addr: addr, timeout: 5 * time.Second}
    for _, o := range opts { o(s) }
    return s
}
~~~

### Project layout
«cmd/<app>/main.go» for executables, «internal/» for private packages, packages organised by **domain** (games, players), not by technical layer. Keep «main» thin: parse config, wire dependencies, start the server.

### HTTP is in the standard library
~~~go
http.HandleFunc("GET /players/{id}", func(w http.ResponseWriter, r *http.Request) {
    fmt.Fprintf(w, "player %s", r.PathValue("id"))
})
log.Fatal(http.ListenAndServe(":8080", nil))
~~~`,
          m: ["Defining interfaces on the producer side before they are needed.", "Packages named by layer (models, controllers) causing import cycles.", "Global state shared across packages."],
          s: "Accept small interfaces and return concrete types, use functional options, organise by domain with cmd/ and internal/, and lean on net/http.",
          q: [
            { k: 'mc', q: 'What does the «internal/» directory do?', o: ['Restricts imports to code inside the parent module tree', 'Hides files from git', 'Makes code faster', 'Marks tests'], a: 0, e: 'The compiler enforces it.' },
            { k: 'mc', q: 'The Go proverb "accept interfaces, return structs" helps with…', o: ['Flexible, testable APIs', 'Faster compile times', 'Smaller binaries', 'Generics'], a: 0, e: 'Callers can pass any implementation.' },
            { k: 'mc', q: 'Functional options are useful for…', o: ['Optional configuration without many constructors', 'Error handling', 'Concurrency', 'Testing only'], a: 0, e: 'NewServer(addr, WithTimeout(...)).' }
          ],
          p: { task: 'Design a GameStore interface and an in-memory implementation for tests.' } }
      ], exam: [
        { k: 'mc', q: 'What does context.WithTimeout give you?', o: ['A context cancelled automatically after a duration', 'A faster goroutine', 'A mutex', 'A channel buffer'], a: 0, e: 'Use ctx.Done() to stop work.' },
        { k: 'mc', q: 'A goroutine blocked forever on a channel is a…', o: ['Goroutine leak', 'Data race', 'Panic', 'Deadlock always detected at compile time'], a: 0, e: 'It consumes memory forever.' }
      ]},

      /* ============ ♔ KING ============ */
      { title: 'Rule the board', lessons: [
        { t: 'Best practices and tooling',
          b: R`
- «gofmt» / «goimports» — always formatted.
- «go vet» — catches suspicious code; **staticcheck** and **golangci-lint** go further.
- «go test -race -cover ./...» in CI.
- «govulncheck» — known vulnerabilities in dependencies.
- Read **Effective Go** and the Go Code Review Comments wiki.

### Style
- Short, clear names («i», «r», «srv») in small scopes; descriptive names for exported APIs.
- Handle errors where they happen; add context with «fmt.Errorf("...: %w", err)».
- Document exported identifiers with comments starting with the name: «// Expected returns ...».
- Avoid «init()» magic and global state.
- Structured logging with «log/slog».

~~~go
logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
logger.Info("rating updated", "player", "Ada", "rating", 2820)
~~~`,
          m: ["Unformatted code.", "Swallowing errors.", "Stuttering names like «elo.EloCalculator»."],
          s: "gofmt, go vet, staticcheck/golangci-lint, race-tested CI, govulncheck, contextual errors and slog logging.",
          q: [
            { k: 'mc', q: 'Which tool checks dependencies for known vulnerabilities?', o: ['govulncheck', 'gofmt', 'go doc', 'go mod tidy'], a: 0, e: 'govulncheck uses the Go vulnerability database.' },
            { k: 'mc', q: 'Which standard package provides structured logging?', o: ['log/slog', 'fmt', 'os', 'expvar'], a: 0, e: 'slog (Go 1.21+).' },
            { k: 'mc', q: 'Why avoid the name elo.EloCalculator?', o: ['It stutters — elo.Calculator reads better', 'It is too short', 'Go forbids it', 'It is unexported'], a: 0, e: 'Package names already give context.' }
          ],
          p: { task: 'Set up golangci-lint and go test -race in a CI checklist.' } },

        { t: 'Code review and shipping',
          b: R`
### Review checklist
- Errors checked and wrapped with context?
- Goroutines always terminate? Channels closed by the sender?
- Context passed as the first parameter («ctx context.Context»)?
- Shared state protected? Tests with -race?
- Exported API documented and minimal?

### Shipping a single binary
~~~bash
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o chess-api ./cmd/api
~~~
Go cross-compiles easily and produces static binaries, so containers can be tiny:
~~~text
FROM golang:1.23 AS build
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -o /app ./cmd/api

FROM gcr.io/distroless/static
COPY --from=build /app /app
ENTRYPOINT ["/app"]
~~~
Tools like **GoReleaser** build binaries for every platform and publish releases.

### Project idea
Build a lichess-style puzzle API: HTTP handlers, a SQLite store, a worker pool that validates puzzles, graceful shutdown with context, tests with -race, and a tiny Docker image.`,
          m: ["Shipping without graceful shutdown.", "Huge container images.", "Context stored in structs instead of passed explicitly."],
          s: "Review errors, goroutine lifetimes and contexts; ship static, cross-compiled binaries in tiny containers with GoReleaser.",
          q: [
            { k: 'mc', q: 'Which environment variables choose the target OS/CPU when building?', o: ['GOOS and GOARCH', 'GOPATH and GOROOT', 'CGO and CC', 'PATH and HOME'], a: 0, e: 'Cross-compilation is built in.' },
            { k: 'mc', q: 'By convention, ctx context.Context is…', o: ['The first parameter', 'A global variable', 'Stored in structs', 'The last return value'], a: 0, e: 'func DoThing(ctx context.Context, ...).' },
            { k: 'mc', q: 'A multi-stage Dockerfile helps by…', o: ['Shipping only the final binary in a tiny image', 'Running tests twice', 'Encrypting code', 'Adding a GUI'], a: 0, e: 'Build tools stay in the first stage.' }
          ],
          p: { task: 'Write the main.go skeleton for an HTTP server with graceful shutdown on Ctrl+C.' } },

        { t: 'Interview preparation',
          b: R`
Go interview favourites:
- Goroutines vs OS threads; the scheduler (G-M-P model).
- Buffered vs unbuffered channels; select; closing channels.
- Slices: length, capacity, append behaviour, shared arrays.
- Interfaces: implicit implementation; nil interface vs interface holding a nil pointer.
- Errors vs panics; defer order.
- Maps are not safe for concurrent writes.

~~~go
// Classic gotcha: an interface holding a nil pointer is not nil
type MyErr struct{}
func (*MyErr) Error() string { return "boom" }
func mayFail() error {
    var e *MyErr = nil
    return e          // returns a non-nil error interface!
}
// mayFail() != nil  → true
~~~

Practise: worker pools, rate limiters (time.Ticker), concurrent web crawlers with depth limits, LRU caches.`,
          m: ["Not knowing that nil-pointer-in-interface is non-nil.", "Claiming maps are concurrency-safe.", "Forgetting to mention context cancellation."],
          s: "Know goroutines, channels, slices, interfaces (including the nil gotcha), errors/defer and map safety; practise concurrent patterns.",
          q: [
            { k: 'mc', q: 'Is a Go map safe for concurrent writes?', o: ['No — use a mutex or sync.Map', 'Yes', 'Only small maps', 'Only with generics'], a: 0, e: 'Concurrent writes can crash the program.' },
            { k: 'out', code: R`s := make([]int, 2, 10)
s = append(s, 7)
fmt.Println(len(s), cap(s))`, o: ['3 10', '3 3', '2 10', '1 10'], a: 0, e: 'Length grows to 3; capacity stays 10.' },
            { k: 'mc', q: 'Can a function returning error return a non-nil error that wraps a nil *MyErr?', o: ['Yes — the interface has a type, so it is not nil', 'No, Go converts it to nil', 'Compile error', 'Only with generics'], a: 0, e: 'Interface values are (type, value) pairs.' }
          ],
          p: { task: 'Implement a rate limiter that allows 5 moves per second using time.Ticker.' } }
      ], exam: [
        { k: 'mc', q: 'Which command lints Go code with many analysers at once?', o: ['golangci-lint run', 'go fmt', 'go build', 'go clean'], a: 0, e: 'golangci-lint aggregates linters.' },
        { k: 'mc', q: 'Who should close a channel?', o: ['The sender', 'The receiver', 'Anyone', 'Nobody ever'], a: 0, e: 'Receivers cannot know if more sends are coming.' }
      ]}
    ]
  });
})();
