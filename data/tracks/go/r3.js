/* Go — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('go', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Methods, interfaces and composition',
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
        m: ['Value receivers on methods that should mutate the struct.', 'Defining huge interfaces — Go prefers small ones (io.Reader has one method).', 'Trying to inherit; compose instead.'],
        s: 'Types get methods, interfaces are satisfied implicitly, pointer receivers mutate, and embedding composes behaviour.',
        q: [
          { k: 'mc', q: 'How does a type implement an interface in Go?', o: ['By having all its methods — no keyword needed', 'With «implements»', 'With «extends»', 'With a decorator'], a: 0, e: 'Implicit satisfaction.' },
          { k: 'mc', q: 'Which receiver lets a method modify the struct?', o: ['Pointer receiver (*T)', 'Value receiver (T)', 'Interface receiver', 'Any receiver'], a: 0, e: 'Value receivers work on a copy.' },
          { k: 'mc', q: 'Idiomatic Go interfaces are usually…', o: ['Small (one or two methods)', 'Large', 'Generic only', 'Exported fields'], a: 0, e: '"The bigger the interface, the weaker the abstraction."' },
          {
            k: 'out',
            code: R`package main

import "fmt"

type Counter struct{ n int }

func (c Counter) IncValue()    { c.n++ }
func (c *Counter) IncPointer() { c.n++ }

func main() {
    c := Counter{}
    c.IncValue()
    c.IncPointer()
    c.IncPointer()
    fmt.Println(c.n)
}`,
            o: ['2', '3', '0', '1'],
            a: 0,
            e: 'IncValue changes a copy; only the two pointer-receiver calls change c.'
          },
          {
            k: 'bug',
            code: R`type Player struct{ Rating int }

func (p Player) Win() {
    p.Rating += 10
}`,
            a: 3,
            e: 'With a value receiver Win changes a copy, so the caller\'s rating never goes up.',
            fix: 'func (p *Player) Win() {'
          },
          { k: 'fill', q: 'Embed Clock so Game gets its Tick method.', code: R`type Game struct {
    ___
    Moves []string
}`, a: ['Clock', '*Clock'], e: 'A field with only a type name is embedded, and its methods are promoted.' }
        ],
        p: { task: 'Add a Queen type implementing Piece and compute the total value of a slice of pieces.' }
      },
      {
        t: 'Interfaces in depth',
        b: R`
An interface value holds two things: a **concrete type** and a **value** of that type. You can ask which type is inside.

### any and type assertions
«any» is another name for «interface{}», the interface with no methods, so it can hold anything.

~~~go
var x any = "e4"
s, ok := x.(string)   // type assertion with comma ok
fmt.Println(s, ok)    // e4 true
n, ok := x.(int)
fmt.Println(n, ok)    // 0 false
// n := x.(int) without ok would panic
~~~

### Type switches
~~~go
func describe(v any) string {
    switch t := v.(type) {
    case int:
        return fmt.Sprintf("int %d", t)
    case string:
        return "string " + t
    case nil:
        return "nothing"
    default:
        return fmt.Sprintf("other %T", t)
    }
}
// describe(3) == "int 3"; describe(2.5) == "other float64"
~~~

### Small standard interfaces
Some one-method interfaces appear everywhere:

- «fmt.Stringer»: «String() string» controls how fmt prints your type.
- «error»: «Error() string».
- «io.Reader» and «io.Writer»: read or write bytes. Files, network connections, «bytes.Buffer» and «os.Stdout» all satisfy them.

~~~go
type Square struct{ File, Rank int }

func (s Square) String() string {
    return fmt.Sprintf("%c%d", 'a'+s.File, s.Rank+1)
}

func writeMoves(w io.Writer, moves []string) {
    for i, m := range moves {
        fmt.Fprintf(w, "%d. %s\n", i+1, m)
    }
}

func main() {
    fmt.Println(Square{4, 3})              // e4
    writeMoves(os.Stdout, []string{"e4"})  // to the terminal: 1. e4
    var buf bytes.Buffer
    writeMoves(&buf, []string{"d4"})       // into memory, handy in tests
    fmt.Print(buf.String())                // 1. d4
}
~~~

Because «writeMoves» accepts an «io.Writer», it works with anything that can be written to.

### Compile-time checks
«var _ fmt.Stringer = Square{}» fails to compile if Square ever stops satisfying the interface. It is a cheap safety net.`,
        m: ['Using x.(T) without the comma-ok form when the type might differ, which panics.', 'Defining String() on a pointer receiver and then printing a plain value: fmt will not find the method.', 'Using any everywhere and losing the help of the type checker. Prefer concrete types or generics.'],
        s: 'Interface values carry a type and a value; type assertions (with comma ok) and type switches inspect them; tiny interfaces like Stringer, error, io.Reader and io.Writer make code reusable.',
        q: [
          {
            k: 'out',
            code: R`var v any = 42
n, ok := v.(int)
s, ok2 := v.(string)
fmt.Println(n, ok, s == "", ok2)`,
            o: ['42 true true false', '42 true false false', '0 false true true', 'panic'],
            a: 0,
            e: 'The int assertion succeeds; the string one fails safely with the zero value "" and false.'
          },
          {
            k: 'out',
            code: R`package main

import "fmt"

type Square struct{ File, Rank int }

func (s Square) String() string {
    return fmt.Sprintf("%c%d", 'a'+s.File, s.Rank+1)
}

func main() {
    fmt.Println(Square{0, 0}, Square{7, 7})
}`,
            o: ['a1 h8', '{0 0} {7 7}', 'a0 h7', '97 104'],
            a: 0,
            e: 'Println calls String(); file 0 is a, rank 0 prints as 1.'
          },
          {
            k: 'bug',
            code: R`package main

import "fmt"

type Sq struct{ F, R int }

func (s *Sq) String() string { return fmt.Sprintf("%c%d", 'a'+s.F, s.R+1) }

func main() {
    fmt.Println(Sq{4, 3}) // want e4
}`,
            a: 7,
            e: 'Only *Sq has String(). Println receives a plain Sq value, so it prints {4 3}. Use a value receiver.',
            fix: 'func (s Sq) String() string { return fmt.Sprintf("%c%d", \'a\'+s.F, s.R+1) }'
          },
          { k: 'fill', q: 'Start a type switch.', code: 'switch t := v.(___) {', a: ['type'], e: 'v.(type) is only allowed in a type switch.' },
          { k: 'mc', q: 'What is «any»?', o: ['An alias for interface{}', 'A generic constraint for numbers', 'A keyword for dynamic typing', 'A package'], a: 0, e: 'Since Go 1.18, any means interface{}.' },
          { k: 'mc', q: 'Why make a function accept io.Writer instead of *os.File?', o: ['It then works with files, buffers, network connections and test doubles', 'It is faster', 'io.Writer is required by gofmt', '*os.File cannot be written to'], a: 0, e: 'Small interfaces make functions reusable and testable.' }
        ],
        p: { task: 'Give your Piece types a String() method and write «func printBoard(w io.Writer, pieces []Piece)». Test it by writing into a bytes.Buffer.' }
      },
      {
        t: 'Go modules and versions',
        b: R`
A **module** is a versioned collection of packages, described by «go.mod». The go command downloads, verifies and caches dependencies for you.

~~~text
module github.com/ada/chessbot

go 1.23

require (
    github.com/google/uuid v1.6.0
    golang.org/x/sync v0.8.0
)
~~~

### Packages inside your module
Import your own packages with the module path plus the folder:

~~~go
// file: internal/board/board.go
package board

// Start is the starting position in FEN.
const Start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
~~~

~~~go
// file: cmd/chessbot/main.go
package main

import (
    "fmt"

    "github.com/ada/chessbot/internal/board"
)

func main() {
    fmt.Println(board.Start)
}
~~~

### Using a dependency
«golang.org/x/sync/errgroup» runs functions concurrently and returns the first error:

~~~go
package main

import (
    "fmt"

    "golang.org/x/sync/errgroup"
)

func main() {
    var g errgroup.Group
    for _, name := range []string{"Ada", "Bo"} {
        g.Go(func() error {
            fmt.Println("loading", name) // order may vary
            return nil
        })
    }
    if err := g.Wait(); err != nil {
        fmt.Println("failed:", err)
    }
}
~~~

### Versions
- Versions follow **semantic versioning**: «vMAJOR.MINOR.PATCH». A new major version means breaking changes.
- From v2 on, the major version is part of the import path: «example.com/lib/v2».
- Go uses **minimal version selection**: it picks the lowest version that satisfies every requirement, so builds are repeatable without a lock file.
- Downloads go through the module proxy (proxy.golang.org by default) and are checked against the checksum database.

~~~bash
go get github.com/google/uuid@v1.6.0   # a specific version
go get -u ./...                         # upgrade dependencies to newer minor/patch versions
go list -m all                          # every module in the build
go mod why golang.org/x/sync            # which import needs it?
go mod tidy                             # sync go.mod/go.sum with your imports
~~~

### Local development
- A «replace» directive in go.mod points a module at a local folder while you work on both.
- **Workspaces** («go work init ./app ./lib», Go 1.18+) let you develop several modules together without editing go.mod.`,
        m: ['Releasing breaking changes as v1.x instead of a new major version with a /v2 path.', 'Committing a replace directive that points at a folder only you have.', 'Editing go.sum by hand; let go mod tidy manage it.'],
        s: 'go.mod names the module and lists requirements; import your packages by module path; semantic versioning with /v2 paths for new majors; minimal version selection, the proxy and checksums make builds repeatable; replace and go work help local development.',
        q: [
          { k: 'mc', q: 'What must the import path of a module\'s version 2 end with?', o: ['/v2', '@v2', '-v2', 'Nothing changes'], a: 0, e: 'Semantic import versioning puts the major version in the path from v2 on.' },
          { k: 'mc', q: 'Which version of a dependency does minimal version selection choose?', o: ['The lowest version that satisfies all requirements', 'Always the newest release', 'A random compatible version', 'The version in your GOPATH'], a: 0, e: 'This makes builds repeatable without a separate lock file.' },
          { k: 'fill', q: 'List every module in the build.', code: 'go list -m ___', a: ['all'], e: '«go list -m all» prints the module graph\'s selected versions.' },
          {
            k: 'bug',
            code: R`module github.com/ada/chessbot

go 1.23

require github.com/ada/rules/v2 v1.4.0`,
            a: 5,
            e: 'A /v2 module path must use v2.x.y versions; v1.4.0 does not match.',
            fix: 'require github.com/ada/rules/v2 v2.4.0'
          },
          { k: 'mc', q: 'What is a replace directive in go.mod for?', o: ['Pointing a dependency at another location, such as a local folder', 'Replacing Go with a newer version', 'Renaming your module', 'Deleting unused packages'], a: 0, e: 'Useful while developing two modules together.' },
          { k: 'mc', q: 'What does «go work init ./app ./lib» set up?', o: ['A workspace that builds several local modules together', 'A new module', 'A CI pipeline', 'A vendor folder'], a: 0, e: 'Workspaces (Go 1.18+) avoid temporary replace directives.' }
        ],
        p: { task: 'Make a module with an internal/board package and a cmd/chessbot program, add golang.org/x/sync, and use «go mod why» to see why it is needed.' }
      },
      {
        t: 'Packages, modules and testing',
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
        m: ['Huge packages named util or common.', 'Circular imports (Go forbids them).', 'Forgetting the _test.go suffix.'],
        s: 'Modules contain packages; capital letters export; go test runs _test.go files with table-driven tests, -race and -cover.',
        q: [
          { k: 'mc', q: 'Which name is exported from a package?', o: ['Expected', 'expected', '_Expected', 'expected_'], a: 0, e: 'Capitalised identifiers are exported.' },
          { k: 'mc', q: 'Which flag detects data races in tests?', o: ['-race', '-cover', '-v', '-short'], a: 0, e: 'go test -race.' },
          { k: 'fill', q: 'Run tests in all packages.', code: 'go test ___', a: ['./...'], e: './... matches every package.' },
          {
            k: 'bug',
            code: R`func TestExpected(t testing.T) {
    if got := Expected(1500, 1500); got != 0.5 {
        t.Errorf("got %v", got)
    }
}`,
            a: 1,
            e: 'Test functions must take a pointer: «t *testing.T». go test rejects the wrong signature.',
            fix: 'func TestExpected(t *testing.T) {'
          },
          { k: 'mc', q: 'What is the difference between t.Errorf and t.Fatalf?', o: ['Fatalf stops the test immediately; Errorf records a failure and continues', 'Errorf stops the whole test run', 'They are identical', 'Fatalf only logs'], a: 0, e: 'Use Fatalf when the rest of the test cannot run meaningfully.' },
          {
            k: 'out',
            code: R`package main

import (
    "fmt"
    "math"
)

func Expected(a, b float64) float64 {
    return 1 / (1 + math.Pow(10, (b-a)/400))
}

func main() {
    fmt.Println(Expected(1500, 1500), Expected(1900, 1500) > 0.9)
}`,
            o: ['0.5 true', '0.5 false', '1 true', '0 true'],
            a: 0,
            e: 'Equal ratings give 1/(1+1) = 0.5; a 400-point edge gives 1/1.1 ≈ 0.909.'
          }
        ],
        p: { task: 'Write a table-driven test for a pieceValue function.' }
      },
      {
        t: 'Testing in depth',
        b: R`
The «testing» package does far more than single checks.

### Subtests with t.Run
~~~go
func TestPieceValue(t *testing.T) {
    tests := []struct {
        name  string
        piece rune
        want  int
    }{
        {"pawn", 'P', 1},
        {"knight", 'N', 3},
        {"queen", 'Q', 9},
    }
    for _, tc := range tests {
        t.Run(tc.name, func(t *testing.T) {
            if got := pieceValue(tc.piece); got != tc.want {
                t.Errorf("pieceValue(%q) = %d, want %d", tc.piece, got, tc.want)
            }
        })
    }
}
~~~

~~~bash
go test -run 'TestPieceValue/queen' -v   # run one subtest
go test -coverprofile=cover.out ./...    # record coverage
go tool cover -html=cover.out            # view it in a browser
~~~

### Helpers
- «t.Helper()» in a helper function makes failures point at the caller's line.
- «t.Cleanup(f)» runs f when the test ends; «t.TempDir()» gives a fresh folder that is removed automatically.
- «t.Parallel()» lets independent tests run at the same time.
- Files in a «testdata» folder are ignored by the build: a good home for sample PGN files.

### Examples are tests too
~~~go
func ExampleSquare_String() {
    fmt.Println(Square{4, 3})
    // Output: e4
}
~~~
go test runs it and compares the printed text with the «// Output:» comment. It also appears in the documentation.

### Benchmarks and fuzzing
~~~go
func BenchmarkPieceValue(b *testing.B) {
    for i := 0; i < b.N; i++ { // Go 1.24+ can write: for b.Loop() {
        pieceValue('Q')
    }
}

func FuzzParseSquare(f *testing.F) {
    f.Add("e4") // seed input
    f.Fuzz(func(t *testing.T, s string) {
        sq, err := ParseSquare(s)
        if err == nil && sq.String() != s {
            t.Errorf("round trip %q gave %q", s, sq.String())
        }
    })
}
~~~

«go test -bench=.» runs benchmarks. «go test -fuzz=FuzzParseSquare» (Go 1.18+) generates random inputs from the seeds and saves any failing input under testdata so it becomes a permanent test.`,
        m: ['Forgetting t.Helper() in assertion helpers, so failures point at the wrong line.', 'Tests that depend on each other\'s order or shared global state.', 'Calling t.Fatal from a goroutine other than the test goroutine; report with t.Error or channels instead.'],
        s: 'Use t.Run for named subtests, t.Helper, t.Cleanup and t.TempDir for tidy helpers, Example functions with // Output: comments, benchmarks with -bench, coverage profiles, and fuzzing with -fuzz.',
        q: [
          { k: 'mc', q: 'What does t.Run give you?', o: ['Named subtests that can be run and reported individually', 'Parallel goroutines automatically', 'A benchmark', 'A way to skip tests'], a: 0, e: 'go test -run Parent/child selects one subtest.' },
          { k: 'fill', q: 'Make go test check what this example prints.', code: R`func ExampleHello() {
    fmt.Println("hi")
    // ___: hi
}`, a: ['Output'], e: 'The // Output: comment turns an example into a test.' },
          {
            k: 'bug',
            code: R`func assertEqual(t *testing.T, got, want int) {
    t.Helper()
    if got != want {
        t.Errorf("got %d, want %d", want, got)
    }
}`,
            a: 4,
            e: 'The arguments are swapped, so failure messages report the values the wrong way round and mislead whoever reads them.',
            fix: '        t.Errorf("got %d, want %d", got, want)'
          },
          { k: 'mc', q: 'What does t.Helper() change?', o: ['Failures are reported at the caller\'s line, not inside the helper', 'The test runs faster', 'The helper runs in parallel', 'It skips the test'], a: 0, e: 'It marks the function as a helper in failure output.' },
          { k: 'mc', q: 'What does fuzzing do?', o: ['Generates many random inputs from seed values to find failures', 'Measures speed', 'Formats test files', 'Checks coverage'], a: 0, e: 'Failing inputs are saved to testdata as regression tests.' },
          { k: 'fill', q: 'Start fuzzing FuzzParseSquare.', code: 'go test ___=FuzzParseSquare', a: ['-fuzz'], e: 'The -fuzz flag selects the fuzz target.' }
        ],
        p: { task: 'Write ParseSquare(s string) (Square, error), a table-driven test with subtests, an Example, and a fuzz test that checks the round trip with String().' }
      },
      {
        t: 'Generics and algorithms',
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
        m: ['Overusing generics where an interface or concrete type is clearer.', 'Binary searching unsorted slices.', 'Using sort.Slice comparators that are inconsistent.'],
        s: 'Generics with type parameters and constraints; slices.Sort/BinarySearch/SortFunc; structs as map keys make BFS easy.',
        q: [
          { k: 'mc', q: 'What does the constraint «~int» mean?', o: ['int or any type whose underlying type is int', 'Exactly int', 'Not int', 'A pointer to int'], a: 0, e: '~ includes named types based on int.' },
          { k: 'mc', q: 'Can a struct be a map key in Go?', o: ['Yes, if all its fields are comparable', 'No', 'Only pointers', 'Only strings'], a: 0, e: 'Comparable structs work as keys.' },
          { k: 'mc', q: 'What does «cmp.Compare(b, a)» in SortFunc produce?', o: ['Descending order', 'Ascending order', 'Random order', 'An error'], a: 0, e: 'Swapping the arguments reverses the order.' },
          {
            k: 'out',
            code: R`package main

import "fmt"

func Map[T, U any](xs []T, f func(T) U) []U {
    out := make([]U, 0, len(xs))
    for _, x := range xs {
        out = append(out, f(x))
    }
    return out
}

func main() {
    lens := Map([]string{"e4", "Nf3"}, func(s string) int { return len(s) })
    fmt.Println(lens)
}`,
            o: ['[2 3]', '[e4 Nf3]', '[3 2]', '5'],
            a: 0,
            e: 'Map turns each string into its length; T is string and U is int.'
          },
          { k: 'fill', q: 'Constrain T to types that support < and >.', code: 'func Max[T ___.Ordered](a, b T) T', a: ['cmp'], e: 'cmp.Ordered (Go 1.21+) covers integers, floats and strings.' },
          {
            k: 'bug',
            code: R`func Sum[T any](xs []T) T {
    var t T
    for _, x := range xs {
        t += x
    }
    return t
}`,
            a: 1,
            e: 'any does not allow +. The constraint must list types that support addition.',
            fix: 'func Sum[T int | float64](xs []T) T {'
          }
        ],
        p: { task: 'Write a generic «Filter[T any](xs []T, keep func(T) bool) []T».' }
      },
      {
        t: 'Complexity and classic algorithms',
        b: R`
**Big-O notation** describes how the work grows as the input grows. It ignores constant factors and focuses on the shape:

- **O(1)**: constant, like a map lookup or indexing a slice.
- **O(log n)**: halves the problem each step, like binary search.
- **O(n)**: one pass over the data.
- **O(n log n)**: good general sorting, like «slices.Sort».
- **O(n²)**: a loop inside a loop over the same data. Fine for 100 items, painful for a million.

### Binary search by hand
~~~go
func search(xs []int, target int) int {
    lo, hi := 0, len(xs)-1
    for lo <= hi {
        mid := lo + (hi-lo)/2 // avoids overflow of lo+hi
        switch {
        case xs[mid] == target:
            return mid
        case xs[mid] < target:
            lo = mid + 1
        default:
            hi = mid - 1
        }
    }
    return -1
}
// search([]int{1200, 1500, 1800, 2100}, 1800) == 2
~~~

### Trading memory for speed
Checking every pair is O(n²). Remembering what you have seen in a map makes it O(n):

~~~go
// pairWithSum reports two ratings that add up to target.
func pairWithSum(ratings []int, target int) (int, int, bool) {
    seen := map[int]bool{}
    for _, r := range ratings {
        if seen[target-r] {
            return target - r, r, true
        }
        seen[r] = true
    }
    return 0, 0, false
}
~~~

### Merge sort: divide and conquer
~~~go
func mergeSort(xs []int) []int {
    if len(xs) <= 1 {
        return xs
    }
    mid := len(xs) / 2
    left, right := mergeSort(xs[:mid]), mergeSort(xs[mid:])
    out := make([]int, 0, len(xs))
    i, j := 0, 0
    for i < len(left) && j < len(right) {
        if left[i] <= right[j] {
            out = append(out, left[i])
            i++
        } else {
            out = append(out, right[j])
            j++
        }
    }
    out = append(out, left[i:]...)
    return append(out, right[j:]...)
}
~~~

Split in half (log n levels), merge each level in O(n): O(n log n) in total. In real code use «slices.Sort» and «slices.BinarySearch»; writing these yourself builds intuition and is a favourite interview topic. Measure with benchmarks rather than guessing.`,
        m: ['Writing «lo = mid» instead of «lo = mid + 1», which can loop forever.', 'Searching a slice inside a loop (O(n²)) when a map lookup would do.', 'Optimising without measuring; a benchmark tells you if the change helped.'],
        s: 'Big-O describes growth: O(1), O(log n), O(n), O(n log n), O(n²). Binary search halves a sorted range, maps trade memory for speed, and merge sort divides and conquers; use the slices package in production.',
        q: [
          { k: 'mc', q: 'What is the time complexity of binary search?', o: ['O(log n)', 'O(n)', 'O(1)', 'O(n²)'], a: 0, e: 'Each step halves the remaining range.' },
          { k: 'mc', q: 'Two nested loops over the same n items usually take…', o: ['O(n²)', 'O(n)', 'O(log n)', 'O(2n)'], a: 0, e: 'n passes of n steps each.' },
          {
            k: 'out',
            code: R`xs := []int{1200, 1500, 1800, 2100}
lo, hi := 0, len(xs)-1
steps := 0
for lo <= hi {
    steps++
    mid := lo + (hi-lo)/2
    if xs[mid] == 2100 {
        fmt.Println(mid, steps)
        break
    } else if xs[mid] < 2100 {
        lo = mid + 1
    } else {
        hi = mid - 1
    }
}`,
            o: ['3 3', '3 2', '4 3', '3 4'],
            a: 0,
            e: 'mid goes 1, then 2, then 3, where 2100 is found on the third step.'
          },
          {
            k: 'bug',
            code: R`for lo <= hi {
    mid := lo + (hi-lo)/2
    if xs[mid] == target {
        return mid
    } else if xs[mid] < target {
        lo = mid
    } else {
        hi = mid - 1
    }
}`,
            a: 6,
            e: 'When lo == hi and the value is too small, lo never moves and the loop runs forever.',
            fix: '        lo = mid + 1'
          },
          { k: 'fill', q: 'The average cost of a map lookup.', code: '// value, ok := m[key] costs O(___) on average', a: ['1'], e: 'Hash maps find keys in constant time on average.' },
          { k: 'mc', q: 'Why write «mid := lo + (hi-lo)/2» instead of «(lo+hi)/2»?', o: ['lo+hi can overflow for very large indexes', 'It is required by gofmt', 'It rounds up', 'It is faster on every CPU'], a: 0, e: 'The subtraction keeps the numbers small.' }
        ],
        p: { task: 'Write a benchmark comparing a nested-loop pairWithSum with the map version for 10,000 ratings, and explain the result in Big-O terms.' }
      },
      {
        t: 'Stacks, queues and heaps',
        b: R`
Go has no built-in stack or queue type: a slice does both jobs.

### Stack (last in, first out)
~~~go
stack := []string{}
stack = append(stack, "e4", "e5", "Nf3") // push
top := stack[len(stack)-1]               // peek
stack = stack[:len(stack)-1]             // pop
fmt.Println(top, stack)                  // Nf3 [e4 e5]
~~~

Undoing moves in a chess program is a perfect stack: the last move made is the first undone.

A generic stack type keeps the details in one place:

~~~go
type Stack[T any] struct{ items []T }

func (s *Stack[T]) Push(v T) { s.items = append(s.items, v) }

func (s *Stack[T]) Pop() (T, bool) {
    var zero T
    if len(s.items) == 0 {
        return zero, false
    }
    v := s.items[len(s.items)-1]
    s.items = s.items[:len(s.items)-1]
    return v, true
}
~~~

### Queue (first in, first out)
«queue = append(queue, x)» adds to the back; «x, queue = queue[0], queue[1:]» takes from the front. You used this for BFS in the knight-distance search.

### Heap (priority queue)
A **heap** always gives you the smallest (or largest) item quickly: O(log n) to add or remove. «container/heap» works on any type that implements its interface:

~~~go
package main

import (
    "container/heap"
    "fmt"
)

type MinHeap []int

func (h MinHeap) Len() int           { return len(h) }
func (h MinHeap) Less(i, j int) bool { return h[i] < h[j] }
func (h MinHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *MinHeap) Push(x any)        { *h = append(*h, x.(int)) }
func (h *MinHeap) Pop() any {
    old := *h
    n := len(old)
    x := old[n-1]
    *h = old[:n-1]
    return x
}

func main() {
    h := &MinHeap{5, 2, 8}
    heap.Init(h)
    heap.Push(h, 1)
    for h.Len() > 0 {
        fmt.Print(heap.Pop(h), " ") // 1 2 5 8
    }
    fmt.Println()
}
~~~

Use a heap for "always process the most promising position next", for example in a tournament scheduler or a best-first search. «container/list» provides a doubly linked list, though slices are usually faster in practice.`,
        m: ['Popping from the front of a slice when you wanted a stack (last element).', 'Calling h.Pop() directly instead of heap.Pop(h), which skips the reordering.', 'Popping from an empty stack without checking the length first (panic).'],
        s: 'Slices make stacks (append and s[:len-1]) and queues (append and s[1:]); a generic Stack[T] wraps the details; container/heap gives a priority queue in O(log n); container/list is a linked list.',
        q: [
          {
            k: 'out',
            code: R`s := []int{1, 2, 3}
s = append(s, 4)
top := s[len(s)-1]
s = s[:len(s)-1]
fmt.Println(top, len(s))`,
            o: ['4 3', '1 3', '4 4', '3 3'],
            a: 0,
            e: 'Push 4, peek 4, then pop it: three items remain.'
          },
          {
            k: 'out',
            code: R`q := []string{"a", "b"}
q = append(q, "c")
first := q[0]
q = q[1:]
fmt.Println(first, q)`,
            o: ['a [b c]', 'c [a b]', 'a [a b c]', 'b [c]'],
            a: 0,
            e: 'A queue removes from the front.'
          },
          { k: 'mc', q: 'Which structure is first in, first out?', o: ['Queue', 'Stack', 'Heap', 'Map'], a: 0, e: 'A stack is last in, first out.' },
          { k: 'fill', q: 'Arrange an existing slice into heap order.', code: 'heap.___(h)', a: ['Init'], e: 'heap.Init establishes the heap property in O(n).' },
          {
            k: 'bug',
            code: R`func pop(s []int) ([]int, int) {
    v := s[0]
    return s[:len(s)-1], v
}`,
            a: 2,
            e: 'A stack pops its last element, but this reads the first one.',
            fix: '    v := s[len(s)-1]'
          },
          { k: 'mc', q: 'Which standard package provides a doubly linked list?', o: ['container/list', 'container/heap', 'slices', 'sort'], a: 0, e: 'container/list; container/ring is a circular list.' }
        ],
        p: { task: 'Use Stack[string] to support "undo" in a move list, and a MinHeap to always pick the lowest-rated player waiting for a game.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'What file name suffix marks Go tests?', o: ['_test.go', '.test.go', 'Test.go', '.spec.go'], a: 0, e: 'go test finds *_test.go.' },
      { k: 'mc', q: 'Go\'s answer to inheritance is…', o: ['Composition via embedding and interfaces', 'extends', 'mixins', 'prototypes'], a: 0, e: 'Compose small pieces.' },
      {
        k: 'out',
        code: R`package main

import "fmt"

type Piece interface{ Value() int }
type Rook struct{}
type Pawn struct{}

func (Rook) Value() int { return 5 }
func (Pawn) Value() int { return 1 }

func main() {
    total := 0
    for _, p := range []Piece{Rook{}, Pawn{}, Pawn{}} {
        total += p.Value()
    }
    fmt.Println(total)
}`,
        o: ['7', '6', '11', '3'],
        a: 0,
        e: '5 + 1 + 1 = 7; each call dispatches to the concrete type\'s method.'
      },
      {
        k: 'out',
        code: R`for _, v := range []any{1, "e4", true} {
    switch v.(type) {
    case int:
        fmt.Print("i")
    case string:
        fmt.Print("s")
    default:
        fmt.Print("?")
    }
}`,
        o: ['is?', 'iss', 'i??', '???'],
        a: 0,
        e: 'int, then string, then bool falls to default.'
      },
      {
        k: 'bug',
        code: R`type Piece interface{ Value() int }
type Queen struct{}

func (q *Queen) Value() int { return 9 }

var p Piece = Queen{}`,
        a: 6,
        e: 'Value has a pointer receiver, so only *Queen satisfies Piece.',
        fix: 'var p Piece = &Queen{}'
      },
      { k: 'fill', q: 'Create go.mod for a new module.', code: 'go mod ___ example.com/chess', a: ['init'], e: 'go mod init writes go.mod.' },
      { k: 'mc', q: 'You release breaking changes to github.com/ada/rules. What should the new import path be?', o: ['github.com/ada/rules/v2', 'github.com/ada/rules', 'github.com/ada/rules-new', 'github.com/ada/v2/rules'], a: 0, e: 'Major versions from 2 on add /vN to the module path.' },
      { k: 'mc', q: 'Which flag runs only the tests whose names match a pattern?', o: ['-run', '-bench', '-cover', '-count'], a: 0, e: 'go test -run TestPieceValue.' },
      { k: 'fill', q: 'Start a named subtest.', code: R`t.___("queen", func(t *testing.T) {`, a: ['Run'], e: 't.Run creates a subtest.' },
      {
        k: 'out',
        code: R`package main

import "fmt"

func Last[T any](xs []T) T {
    return xs[len(xs)-1]
}

func main() {
    fmt.Println(Last([]int{1, 2, 3}), Last([]string{"e4", "e5"}))
}`,
        o: ['3 e5', '1 e4', '3 e4', 'Error: T is ambiguous'],
        a: 0,
        e: 'T is inferred as int, then string; each call returns the last element.'
      },
      { k: 'mc', q: 'What is the average time to look up a key in a Go map?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 0, e: 'Maps are hash tables.' },
      {
        k: 'bug',
        code: R`ratings := []int{2100, 1500, 1800}
_, found := slices.BinarySearch(ratings, 1500)
fmt.Println(found)`,
        a: 2,
        e: 'BinarySearch needs sorted input; on this slice it reports false. Use Contains (or sort first).',
        fix: 'found := slices.Contains(ratings, 1500)'
      },
      {
        k: 'out',
        code: R`stack := []string{}
for _, m := range []string{"e4", "e5", "Nf3"} {
    stack = append(stack, m)
}
for len(stack) > 0 {
    fmt.Print(stack[len(stack)-1])
    stack = stack[:len(stack)-1]
}`,
        o: ['Nf3e5e4', 'e4e5Nf3', 'Nf3', 'e4'],
        a: 0,
        e: 'A stack gives items back in reverse order.'
      },
      { k: 'mc', q: 'Which method makes fmt.Println print your type in a custom way?', o: ['String() string', 'Print()', 'Format() error', 'ToString() string'], a: 0, e: 'Implementing fmt.Stringer is enough.' }
    ]
  });
})();
