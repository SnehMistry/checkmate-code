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
          { k: 'mc', q: 'Idiomatic Go interfaces are usually…', o: ['Small (one or two methods)', 'Large', 'Generic only', 'Exported fields'], a: 0, e: '"The bigger the interface, the weaker the abstraction."' }
        ],
        p: { task: 'Add a Queen type implementing Piece and compute the total value of a slice of pieces.' }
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
          { k: 'fill', q: 'Run tests in all packages.', code: 'go test ___', a: ['./...'], e: './... matches every package.' }
        ],
        p: { task: 'Write a table-driven test for a pieceValue function.' }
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
          { k: 'mc', q: 'What does «cmp.Compare(b, a)» in SortFunc produce?', o: ['Descending order', 'Ascending order', 'Random order', 'An error'], a: 0, e: 'Swapping the arguments reverses the order.' }
        ],
        p: { task: 'Write a generic «Filter[T any](xs []T, keep func(T) bool) []T».' }
      }
    ],
    exam: [
      { k: 'mc', q: 'What file name suffix marks Go tests?', o: ['_test.go', '.test.go', 'Test.go', '.spec.go'], a: 0, e: 'go test finds *_test.go.' },
      { k: 'mc', q: 'Go\'s answer to inheritance is…', o: ['Composition via embedding and interfaces', 'extends', 'mixins', 'prototypes'], a: 0, e: 'Compose small pieces.' }
    ]
  });
})();
