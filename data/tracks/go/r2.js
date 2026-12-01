/* Go — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('go', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Slices, maps and structs',
        b: R`
~~~go
var rank [8]string                    // array: fixed size
fmt.Println(len(rank))                // 8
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

~~~go
a := []int{1, 2, 3}
view := a[:2]          // shares a's array
clone := slices.Clone(a)
view[0] = 9
fmt.Println(a, clone)  // [9 2 3] [1 2 3]

// length vs capacity
s := make([]int, 0, 4)
fmt.Println(len(s), cap(s)) // 0 4: room for 4 before append must reallocate
~~~

The «slices» and «maps» packages (Go 1.21+) add helpers: «slices.Sort», «slices.Contains», «maps.Clone». From Go 1.23, «slices.Sorted(maps.Keys(m))» returns a map's keys in sorted order.`,
        m: ['Writing to a nil map (panic) — create it with make or a literal.', 'Forgetting to assign the result of append.', 'Expecting map iteration order to be stable (it is random).'],
        s: 'Arrays are fixed; slices grow with append and share memory; maps need initialising and use comma-ok lookups; structs group fields.',
        q: [
          {
            k: 'out',
            code: R`a := []int{1, 2, 3}
b := a[:2]
b[0] = 9
fmt.Println(a)`,
            o: ['[9 2 3]', '[1 2 3]', '[9 2]', 'Error'],
            a: 0,
            e: 'b shares a\'s underlying array.'
          },
          { k: 'mc', q: 'What happens when you write to a nil map?', o: ['Runtime panic', 'It creates the map', 'Compile error', 'Nothing'], a: 0, e: 'Initialise with make(map[K]V) first.' },
          {
            k: 'out',
            code: R`m := map[string]int{"a": 1}
v, ok := m["z"]
fmt.Println(v, ok)`,
            o: ['0 false', 'nil false', '0 true', 'panic'],
            a: 0,
            e: 'Missing keys give the zero value and ok=false.'
          },
          {
            k: 'out',
            code: R`type P struct{ R int }
a := P{1}
b := a
b.R = 2
fmt.Println(a.R, b.R)`,
            o: ['1 2', '2 2', '1 1', 'Error'],
            a: 0,
            e: 'Assigning a struct copies all its fields; a and b are separate.'
          },
          {
            k: 'bug',
            code: R`type Player struct {
    Name   string
    Rating int
}
p := Player{"Ada"}
fmt.Println(p)`,
            a: 5,
            e: 'A positional struct literal must list every field. Name the fields to set only some of them.',
            fix: 'p := Player{Name: "Ada"}'
          },
          { k: 'fill', q: 'Make an independent copy of slice a.', code: 'b := slices.___(a)', a: ['Clone'], e: 'slices.Clone copies the elements into a new array.' }
        ],
        p: { task: 'Count opening moves in a slice using a map[string]int and print each count.' }
      },
      {
        t: 'Pointers and values',
        b: R`
A **pointer** holds the memory address of a value. Instead of carrying the whole value around, you carry directions to where it lives.

- «&x» means "the address of x".
- «*int» is the type "pointer to an int".
- «*p» means "the value p points to" (this is called **dereferencing**).

~~~go
rating := 1500
p := &rating              // p has type *int
*p += 100                 // change rating through the pointer
fmt.Println(rating)       // 1600
fmt.Println(p == &rating) // true
~~~

### Why pointers? Go passes copies
When you pass a value to a function, Go copies it. To let a function change the caller's value, pass a pointer:

~~~go
package main

import "fmt"

type Player struct {
    Name   string
    Rating int
}

func winByValue(p Player)    { p.Rating += 10 } // changes a copy
func winByPointer(p *Player) { p.Rating += 10 } // changes the original

func main() {
    ada := Player{Name: "Ada", Rating: 2810}
    winByValue(ada)
    fmt.Println(ada.Rating) // 2810
    winByPointer(&ada)
    fmt.Println(ada.Rating) // 2820
}
~~~

Notice «p.Rating» works on a pointer too: Go dereferences struct pointers for you.

### nil pointers
A pointer that points nowhere is «nil». Reading through it panics with «invalid memory address or nil pointer dereference», so check first:

~~~go
var best *Player
if best == nil {
    fmt.Println("no player yet")
}
~~~

### Good to know
- It is safe to return «&local» from a function; Go moves the value to the heap when needed.
- «new(int)» returns a pointer to a fresh zero value.
- There is no pointer arithmetic in normal Go code.
- Slices and maps already contain internal pointers, so you rarely need a pointer to them.`,
        m: ['Dereferencing a nil pointer, which panics at run time.', 'Expecting a function to change a struct you passed by value.', 'Writing «n = n * 2» when n is a pointer; you need «*n = *n * 2».'],
        s: '&x takes an address, *T is a pointer type and *p reads or writes the target; Go passes copies, so use pointers to let functions modify values; check for nil before dereferencing.',
        q: [
          {
            k: 'out',
            code: R`x := 5
p := &x
*p = 8
fmt.Println(x)`,
            o: ['8', '5', 'an address like 0xc000012345', 'Error'],
            a: 0,
            e: 'Writing through p changes x itself.'
          },
          {
            k: 'out',
            code: R`package main

import "fmt"

func reset(n *int) { *n = 0 }

func main() {
    score := 7
    reset(&score)
    fmt.Println(score)
}`,
            o: ['0', '7', 'nil', 'Error'],
            a: 0,
            e: 'reset receives the address of score and sets it to 0.'
          },
          {
            k: 'bug',
            code: R`func double(n *int) {
    n = n * 2
}`,
            a: 2,
            e: 'n is a pointer; you must dereference it to read and write the int.',
            fix: '    *n = *n * 2'
          },
          { k: 'fill', q: 'Take the address of rating.', code: 'p := ___rating', a: ['&'], e: '& gives the address of a variable.' },
          { k: 'mc', q: 'What happens when you read a field through a nil *Player?', o: ['A runtime panic (nil pointer dereference)', 'You get the zero value', 'A compile error', 'Go creates a Player'], a: 0, e: 'nil points nowhere, so there is nothing to read.' },
          { k: 'mc', q: 'Is «return &Player{Name: "Ada"}» from a function safe?', o: ['Yes, Go keeps the value alive on the heap', 'No, the value is destroyed', 'Only inside main', 'Only with new()'], a: 0, e: 'Escape analysis moves values that outlive the function to the heap.' }
        ],
        p: { task: 'Write «func promote(p *Player, bonus int)» that raises a rating, and show the difference from a version that takes Player by value.' }
      },
      {
        t: 'The strings and strconv packages',
        b: R`
Text processing is everyday work, and Go's standard library covers most of it.

### strings: search, split and join
~~~go
pgn := "1. e4 e5 2. Nf3 Nc6"
fields := strings.Fields(pgn)                         // split on any whitespace
fmt.Println(len(fields), fields[1])                   // 6 e4
fmt.Println(strings.Split("a,b,c", ","))              // [a b c]
fmt.Println(strings.Join([]string{"e4", "e5"}, ", ")) // e4, e5
fmt.Println(strings.HasPrefix(pgn, "1."))             // true
fmt.Println(strings.Count(pgn, "."))                  // 2
fmt.Println(strings.Index("knight", "g"))             // 3
fmt.Println(strings.Repeat("-", 5))                   // -----
fmt.Println(strings.ReplaceAll("e4 e5", "e", "E"))    // E4 E5
~~~

### strconv: text to numbers and back
~~~go
n, err := strconv.Atoi("1500")
fmt.Println(n+1, err)                  // 1501 <nil>
f, _ := strconv.ParseFloat("0.5", 64)
fmt.Println(f * 2)                     // 1
fmt.Println(strconv.Itoa(42) + "!")    // 42!
_, err = strconv.Atoi("12a")
fmt.Println(err)                       // strconv.Atoi: parsing "12a": invalid syntax
~~~

Never write «string(42)» to turn a number into text: that converts the number to the **character** with code 42, which is «*». «go vet» warns about it.

### Building strings efficiently
Strings are **immutable** (they cannot be changed), so «s += x» in a loop copies the whole string every time. «strings.Builder» grows a buffer instead:

~~~go
var sb strings.Builder
for i := 1; i <= 3; i++ {
    fmt.Fprintf(&sb, "%d. move ", i)
}
fmt.Println(strings.TrimSpace(sb.String())) // 1. move 2. move 3. move
~~~

To count characters rather than bytes, use «utf8.RuneCountInString("♞e4")» (3) from «unicode/utf8».`,
        m: ['Using «string(n)» to convert an int to text; use strconv.Itoa or fmt.Sprint.', 'Using strings.Split(s, " ") on text with repeated spaces; strings.Fields handles any amount of whitespace.', 'Building long strings with += in a loop instead of strings.Builder.'],
        s: 'strings splits, joins, searches and replaces; strconv converts between text and numbers with errors you must check; never use string(n) for numbers; build big strings with strings.Builder.',
        q: [
          { k: 'out', code: R`fmt.Println(strings.Split("e4-e5-Nf3", "-"))`, o: ['[e4 e5 Nf3]', '[e4-e5-Nf3]', 'e4 e5 Nf3', '["e4" "e5" "Nf3"]'], a: 0, e: 'Split returns a slice, which Println shows in square brackets.' },
          { k: 'out', code: R`fmt.Println(len(strings.Fields("  a  b   c ")), strings.ToUpper("nf3"))`, o: ['3 NF3', '7 NF3', '3 Nf3', '11 NF3'], a: 0, e: 'Fields ignores repeated whitespace and returns three words.' },
          {
            k: 'bug',
            code: R`moves := 42
label := string(moves) + " moves"
fmt.Println(label)`,
            a: 2,
            e: 'string(42) gives the character «*», not "42". Use strconv.Itoa.',
            fix: 'label := strconv.Itoa(moves) + " moves"'
          },
          { k: 'fill', q: 'Join the parts with spaces.', code: 'line := strings.___(parts, " ")', a: ['Join'], e: 'strings.Join puts a separator between the elements.' },
          { k: 'mc', q: 'Which function counts characters rather than bytes?', o: ['utf8.RuneCountInString', 'len', 'strings.Count', 'cap'], a: 0, e: 'len counts bytes; a rune count counts Unicode characters.' },
          { k: 'mc', q: 'Why is strings.Builder faster than += in a long loop?', o: ['It appends to a growing buffer instead of copying the whole string each time', 'It uses goroutines', 'It skips UTF-8 checks', 'It compresses the text'], a: 0, e: 'Strings are immutable, so += creates a new string on every pass.' }
        ],
        p: { task: 'Parse "1. e4 e5 2. Nf3 Nc6 3. Bb5" into a slice of moves without the move numbers, then print them joined by commas.' }
      },
      {
        t: 'Errors, panic and defer',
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
«panic» is for truly unrecoverable bugs (like an index out of range). Normal failures should be returned as errors.

«recover», called inside a deferred function, stops a panic and returns its value. Servers use it so one bad request cannot crash everything:

~~~go
func safeDivide(a, b int) (q int, err error) {
    defer func() {
        if r := recover(); r != nil {
            err = fmt.Errorf("recovered: %v", r)
        }
    }()
    return a / b, nil
}
// safeDivide(1, 0) returns 0 and "recovered: runtime error: integer divide by zero"
~~~`,
        m: ['Ignoring errors with _.', 'Using panic for ordinary errors.', 'Comparing wrapped errors with == instead of errors.Is.'],
        s: 'Errors are values: create with errors.New/fmt.Errorf, wrap with %w, inspect with errors.Is/As; defer cleans up; panic only for real bugs.',
        q: [
          {
            k: 'out',
            code: R`defer fmt.Println("1")
defer fmt.Println("2")
fmt.Println("3")`,
            o: ['3\n2\n1', '1\n2\n3', '3\n1\n2', '2\n1\n3'],
            a: 0,
            e: 'Defers run last-in-first-out after the function body.'
          },
          { k: 'mc', q: 'Which verb in fmt.Errorf wraps an error?', o: ['%w', '%v', '%e', '%s'], a: 0, e: '%w keeps the original for errors.Is/As.' },
          {
            k: 'bug',
            code: R`f, err := os.Open("games.pgn")
if err == nil {
    return err
}
defer f.Close()`,
            a: 2,
            e: 'The check is inverted: return when err != nil.',
            fix: 'if err != nil {'
          },
          {
            k: 'out',
            code: R`package main

import (
    "errors"
    "fmt"
)

var ErrNotFound = errors.New("not found")

func main() {
    err := fmt.Errorf("load game 7: %w", ErrNotFound)
    fmt.Println(err)
    fmt.Println(errors.Is(err, ErrNotFound), err == ErrNotFound)
}`,
            o: ['load game 7: not found\ntrue false', 'load game 7: not found\ntrue true', 'not found\ntrue false', 'load game 7: %w\nfalse false'],
            a: 0,
            e: 'The wrapped error prints with its context. errors.Is unwraps and finds the sentinel; == compares only the outer error.'
          },
          { k: 'fill', q: 'Close the file when the function returns.', code: 'defer f.___()', a: ['Close'], e: 'defer f.Close() right after a successful open.' },
          { k: 'mc', q: 'Where must «recover» be called to stop a panic?', o: ['Inside a deferred function', 'Anywhere in main', 'Before the panic, at the top of the function', 'In a separate goroutine'], a: 0, e: 'Only deferred calls run while a panic unwinds the stack.' }
        ],
        p: { task: 'Write a function that parses a rating string with strconv.Atoi and wraps the error with context.' }
      },
      {
        t: 'Files and JSON',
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
    Name   string ${"`"}json:"name"${"`"}
    Rating int    ${"`"}json:"rating"${"`"}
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

**Struct tags** (the backtick text) tell encoding/json which field names to use. Only **exported** (capitalised) fields are encoded.

### Reading a whole JSON file
~~~go
type Player struct {
    Name   string ${"`"}json:"name"${"`"}
    Rating int    ${"`"}json:"rating"${"`"}
    Title  string ${"`"}json:"title,omitempty"${"`"} // left out when empty
}

func loadPlayers(path string) ([]Player, error) {
    data, err := os.ReadFile(path)
    if err != nil {
        return nil, fmt.Errorf("read %s: %w", path, err)
    }
    var players []Player
    if err := json.Unmarshal(data, &players); err != nil {
        return nil, fmt.Errorf("parse %s: %w", path, err)
    }
    return players, nil
}
~~~

«json.MarshalIndent(v, "", "  ")» produces pretty, indented JSON. For large files or network streams, «json.NewDecoder(r).Decode(&v)» reads directly from an «io.Reader».`,
        m: ['Lowercase struct fields — json ignores unexported fields.', 'Forgetting defer f.Close().', 'Not checking sc.Err() after scanning.'],
        s: 'os.ReadFile/WriteFile for whole files, bufio.Scanner for lines, encoding/json with struct tags for JSON.',
        q: [
          { k: 'mc', q: 'Why would json.Marshal skip a field named «rating»?', o: ['Lowercase fields are unexported', 'It is an int', 'Tags are missing', 'It is too long'], a: 0, e: 'Only exported fields are visible to other packages.' },
          { k: 'mc', q: 'Which type reads a file line by line?', o: ['bufio.Scanner', 'json.Decoder', 'os.Args', 'strings.Builder'], a: 0, e: 'Scanner splits input into lines by default.' },
          { k: 'fill', q: 'Turn a struct into JSON bytes.', code: 'data, err := json.___(p)', a: ['Marshal'], e: 'json.Marshal.' },
          {
            k: 'out',
            code: R`type Move struct {
    From string ${"`"}json:"from"${"`"}
    To   string ${"`"}json:"to"${"`"}
}
data, _ := json.Marshal(Move{"e2", "e4"})
fmt.Println(string(data))`,
            o: ['{"from":"e2","to":"e4"}', '{"From":"e2","To":"e4"}', '{from: e2, to: e4}', '[e2 e4]'],
            a: 0,
            e: 'The tags rename the fields, and Marshal writes compact JSON with no spaces.'
          },
          {
            k: 'bug',
            code: R`var p Player
err := json.Unmarshal(data, p)
if err != nil {
    log.Fatal(err)
}`,
            a: 2,
            e: 'Unmarshal needs a pointer so it can fill p; with a plain value it returns an error.',
            fix: 'err := json.Unmarshal(data, &p)'
          },
          { k: 'mc', q: 'What does «,omitempty» in a json tag do?', o: ['Leaves the field out when it holds its zero value', 'Makes the field required', 'Hides the field from Go code', 'Encrypts the field'], a: 0, e: 'An empty Title is simply not written.' }
        ],
        p: { task: 'Read players.json into a []Player and print the highest rated.' }
      },
      {
        t: 'Imports and third-party packages',
        b: R`
Every Go file lists the packages it uses in an «import» block. An **import path** says where the package comes from:

- Standard library: short paths like «"fmt"», «"strings"», «"net/http"».
- Other modules: a path starting with a domain, like «"github.com/google/uuid"».

The **package name** you type in code is the last part of the path: «"math/rand/v2"» is used as «rand».

~~~go
package main

import (
    "fmt"
    "math/rand/v2" // standard library, Go 1.22+
    "strings"

    "github.com/google/uuid" // third-party module
)

func main() {
    fmt.Println(strings.ToUpper("checkmate"))
    fmt.Println(rand.IntN(6) + 1)  // a die roll from 1 to 6
    fmt.Println(uuid.NewString())  // a random unique ID
}
~~~

### Adding a dependency
~~~bash
go get github.com/google/uuid@latest   # adds it to go.mod
go mod tidy                            # adds missing and removes unused requirements
~~~

«go.mod» lists the modules you need and their versions; «go.sum» stores **checksums** so every download can be verified. Commit both files. Search for packages on [pkg.go.dev](https://pkg.go.dev/), which also shows their documentation and licence.

### Aliases and special imports
~~~go
package main

import (
    "fmt"
    str "strings" // alias: use str.ToUpper
)

func main() {
    fmt.Println(str.ToUpper("rook")) // ROOK
}
~~~

- An **alias** solves name clashes, such as «crand "crypto/rand"» next to «"math/rand/v2"».
- A **blank import** «import _ "image/png"» runs a package's setup code only (here, it registers the PNG decoder).
- Avoid dot imports («import . "fmt"»); they hide where names come from.
- Prefer the standard library when it is enough. Every dependency is code you must trust and update.`,
        m: ['Using the full path in code («math/rand/v2.IntN»); use the package name «rand».', 'Forgetting to commit go.sum, so others cannot verify downloads.', 'Adding a large dependency for something the standard library already does.'],
        s: 'Import standard packages by short path and modules by domain path; go get adds dependencies and go mod tidy cleans them; go.sum holds checksums; aliases fix clashes and blank imports run setup code.',
        q: [
          { k: 'mc', q: 'After «import "math/rand/v2"», what name do you use in code?', o: ['rand', 'v2', 'math', 'randv2'], a: 0, e: 'The package declares itself as package rand.' },
          { k: 'fill', q: 'Add a dependency to your module.', code: 'go ___ github.com/google/uuid', a: ['get'], e: 'go get updates go.mod (and go.sum).' },
          {
            k: 'bug',
            code: R`import (
    "fmt"
    "strings"
)

func main() {
    fmt.Println(string.ToUpper("e4"))
}`,
            a: 7,
            e: 'The package is called strings (plural). «string» is a type, not a package.',
            fix: '    fmt.Println(strings.ToUpper("e4"))'
          },
          { k: 'mc', q: 'What is go.sum for?', o: ['Checksums that verify downloaded modules', 'Your test results', 'A list of Go versions', 'Compiler settings'], a: 0, e: 'It protects against tampered or changed downloads.' },
          {
            k: 'out',
            code: R`package main

import (
    "fmt"
    str "strings"
)

func main() {
    fmt.Println(str.Repeat("ab", 2), str.ToUpper("k"))
}`,
            o: ['abab K', 'ab ab K', 'abab k', 'Error: unknown package str'],
            a: 0,
            e: 'str is an alias for strings, so Repeat and ToUpper work as usual.'
          },
          { k: 'mc', q: 'What does «import _ "image/png"» do?', o: ['Runs the package\'s initialisation only, e.g. registering a decoder', 'Imports nothing', 'Imports every name without a prefix', 'Marks the import as optional'], a: 0, e: 'The blank identifier means you will not use its names directly.' }
        ],
        p: { task: 'Create a module, add github.com/google/uuid with go get, print three IDs, then run go mod tidy and look at go.mod and go.sum.' }
      },
      {
        t: 'Standard library tour',
        b: R`
Go ships with a large, well-documented **standard library**. Before reaching for a third-party package, check [pkg.go.dev/std](https://pkg.go.dev/std).

### math, slices and sort
~~~go
fmt.Println(math.Sqrt(16), math.Max(3, 7), math.Abs(-2.5)) // 4 7 2.5
fmt.Println(math.MaxInt8)                                   // 127

ratings := []int{1720, 1500, 1610}
slices.Sort(ratings)
fmt.Println(ratings, slices.Max(ratings))                   // [1500 1610 1720] 1720

names := []string{"bo", "Ada", "chen"}
sort.Strings(names)                                         // older sort package
fmt.Println(names)                                          // [Ada bo chen]
~~~

Strings sort by byte value, so capital letters come before lowercase ones.

### time
~~~go
clock := 5 * time.Minute
clock -= 90 * time.Second
fmt.Println(clock)           // 3m30s
fmt.Println(clock.Seconds()) // 210

start := time.Now()
// ... think about a move ...
fmt.Println("took", time.Since(start))

d := time.Date(2024, time.March, 9, 0, 0, 0, 0, time.UTC)
fmt.Println(d.Format("2006-01-02"), d.Weekday()) // 2024-03-09 Saturday
~~~

Go formats dates with a **reference time**: «Mon Jan 2 15:04:05 MST 2006». Write the layout as that moment would look: «"02/01/2006"» gives day/month/year.

### More highlights
- «os»: files, environment variables («os.Getenv»), exit codes.
- «math/rand/v2»: random numbers (use «crypto/rand» for secrets).
- «unicode»: «unicode.IsUpper», «unicode.IsDigit».
- «net/http»: a production-ready web server and client.
- «encoding/json», «encoding/csv»: data formats.
- «log/slog»: structured logging (Go 1.21+).`,
        m: ['Writing date layouts like "YYYY-MM-DD"; Go needs the reference date "2006-01-02".', 'Multiplying a time.Duration by an int variable without converting it: «time.Duration(n) * time.Second».', 'Using math/rand for passwords or tokens; use crypto/rand.'],
        s: 'Lean on the standard library: math for maths, slices and sort for ordering, time for durations and dates (formatted with the 2006-01-02 reference layout), plus os, unicode, net/http and encoding packages.',
        q: [
          { k: 'out', code: R`d := 2*time.Minute + 5*time.Second
fmt.Println(d)`, o: ['2m5s', '125s', '2:05', '125'], a: 0, e: 'A Duration prints in hours, minutes and seconds.' },
          { k: 'out', code: R`xs := []int{3, 1, 2}
slices.Sort(xs)
fmt.Println(xs, slices.Index(xs, 3))`, o: ['[1 2 3] 2', '[3 1 2] 0', '[1 2 3] 3', '[1 2 3] -1'], a: 0, e: 'After sorting, 3 is at index 2.' },
          { k: 'mc', q: 'Which reference time does Go use for date layouts?', o: ['Mon Jan 2 15:04:05 MST 2006', '1970-01-01 00:00:00', 'The current time', 'YYYY-MM-DD hh:mm:ss'], a: 0, e: 'Each part of the layout is written as that moment would appear.' },
          { k: 'fill', q: 'Format a date as year-month-day.', code: 'd.Format("___-01-02")', a: ['2006'], e: '2006 stands for the four-digit year.' },
          {
            k: 'bug',
            code: R`timeout := 5
time.Sleep(timeout * time.Second)`,
            a: 2,
            e: 'timeout is an int and time.Second is a Duration; Go will not mix them without a conversion.',
            fix: 'time.Sleep(time.Duration(timeout) * time.Second)'
          },
          { k: 'mc', q: 'Which package should you use to generate a secret token?', o: ['crypto/rand', 'math/rand/v2', 'time', 'strconv'], a: 0, e: 'crypto/rand uses a cryptographically secure source.' }
        ],
        p: { task: 'Write a chess clock: start with 3 minutes, subtract the thinking time of five moves given as seconds, and print what is left as a Duration.' }
      },
      {
        t: 'Debugging basics',
        b: R`
Debugging is detective work: form a guess, gather evidence, narrow it down.

### 1. Read the panic
A panic prints the reason and a stack trace. Find the first line that points into **your** code, open that file at that line, and ask "which value was not what I expected?".

### 2. Print the right thing
The fmt verbs show values in different levels of detail:

~~~go
type Player struct {
    Name   string
    Rating int
}
p := Player{"Ada", 2810}
fmt.Printf("%v\n", p)  // {Ada 2810}
fmt.Printf("%+v\n", p) // {Name:Ada Rating:2810}
fmt.Printf("%#v\n", p) // main.Player{Name:"Ada", Rating:2810}
fmt.Printf("%T\n", p)  // main.Player
fmt.Printf("%q\n", "e4 ") // "e4 "  (quotes reveal hidden spaces)
~~~

### 3. Use the log package
«log» writes to standard error with a timestamp, so debug lines do not mix with real output:

~~~go
log.Printf("evaluating %d positions", 120)
if err != nil {
    log.Fatalf("cannot open %s: %v", path, err) // prints, then exits with status 1
}
~~~

### 4. Narrow it down
- Make the smallest input that still shows the bug.
- Split the problem in half: check the value in the middle of the pipeline, then search the half that is wrong (like binary search).
- Write a failing test that captures the bug before you fix it.

### 5. Let tools look
- «go vet ./...» finds mistakes such as Printf arguments in the wrong order.
- The **Delve** debugger («dlv debug») lets you pause the program, step line by line and inspect variables. VS Code and GoLand use it behind their debug buttons. You will use it in depth at Queen rank.`,
        m: ['Changing several things at once, so you never learn which change fixed it.', 'Printing with %v when %q or %+v would reveal the problem (hidden spaces, field names).', 'Leaving debug prints in committed code; remove them or use proper logging.'],
        s: 'Read the panic and stack trace, print with %+v, %#v, %T and %q, log to stderr, shrink the input and split the problem in half, and let go vet and Delve help.',
        q: [
          {
            k: 'out',
            code: R`type Move struct {
    From, To string
}
fmt.Printf("%+v\n", Move{"e2", "e4"})`,
            o: ['{From:e2 To:e4}', '{e2 e4}', 'main.Move{From:"e2", To:"e4"}', 'Move{e2, e4}'],
            a: 0,
            e: '%+v adds the field names; %#v would add the type and quotes.'
          },
          { k: 'mc', q: 'What does «log.Fatalf» do?', o: ['Prints the message and exits with status 1', 'Prints a warning and continues', 'Starts the debugger', 'Panics with a stack trace'], a: 0, e: 'It calls os.Exit(1) after logging, so deferred calls do not run.' },
          { k: 'fill', q: 'Print the type of x.', code: 'fmt.Printf("%___\\n", x)', a: ['T'], e: '%T prints the Go type, such as int or main.Player.' },
          {
            k: 'bug',
            code: R`name := "Ada"
rating := 2810
fmt.Printf("%s is rated %d\n", rating, name)`,
            a: 3,
            e: 'The arguments are in the wrong order for the verbs; the output is garbled with %!s(int=2810). go vet reports it.',
            fix: 'fmt.Printf("%s is rated %d\n", name, rating)'
          },
          { k: 'mc', q: 'Which verb would reveal a hidden trailing space in a string?', o: ['%q', '%v', '%d', '%T'], a: 0, e: '%q prints the string in quotes, so spaces at the end become visible.' },
          { k: 'mc', q: 'Which tool lets you pause a Go program and inspect variables line by line?', o: ['Delve (dlv)', 'gofmt', 'go mod', 'godoc'], a: 0, e: 'Delve is the standard Go debugger.' }
        ],
        p: { task: 'Take a function with a deliberate bug (for example, an off-by-one in a loop). Find it using only %+v prints and a smaller input, then write down each step you took.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'What does append return?', o: ['The (possibly new) slice — you must assign it', 'Nothing', 'An error', 'The length'], a: 0, e: 'Always write s = append(s, x).' },
      { k: 'mc', q: 'Which function checks if an error wraps a target?', o: ['errors.Is', 'errors.New', 'fmt.Errorf', 'panic'], a: 0, e: 'errors.Is walks the wrap chain.' },
      {
        k: 'out',
        code: R`type C struct{ N int }
c := C{1}
p := &c
p.N = 5
fmt.Println(c.N)`,
        o: ['5', '1', '0', 'Error'],
        a: 0,
        e: 'p points to c, so changing p.N changes c.'
      },
      {
        k: 'bug',
        code: R`type Board struct {
    pieces map[string]string
}
b := Board{}
b.pieces["e1"] = "K"`,
        a: 4,
        e: 'The map field starts as nil, so the write on line 5 panics. Create the map when building the struct.',
        fix: 'b := Board{pieces: map[string]string{}}'
      },
      {
        k: 'out',
        code: R`for i := range 3 {
    defer fmt.Print(i)
}
fmt.Print("go:")`,
        o: ['go:210', 'go:012', '012go:', '210go:'],
        a: 0,
        e: 'Deferred calls wait until the function returns, then run last-in-first-out.'
      },
      { k: 'out', code: R`fmt.Println(strings.Join(strings.Split("a b c", " "), "-"))`, o: ['a-b-c', 'a b c', '[a b c]', '-a-b-c-'], a: 0, e: 'Split makes [a b c]; Join puts dashes between them.' },
      { k: 'fill', q: 'Pass p so Unmarshal can fill it.', code: 'err := json.Unmarshal(data, ___p)', a: ['&'], e: 'Unmarshal needs a pointer.' },
      { k: 'mc', q: 'What does a struct tag like «json:"rating"» control?', o: ['The key name used in JSON', 'The field\'s Go type', 'Whether the field is exported', 'The field\'s default value'], a: 0, e: 'encoding/json reads the tag to choose the JSON name.' },
      { k: 'out', code: R`n, _ := strconv.Atoi("7")
fmt.Println(strconv.Itoa(n*6) + "!")`, o: ['42!', '76!', '7*6!', '42 !'], a: 0, e: '7 × 6 = 42, turned back into text and joined with "!".' },
      { k: 'mc', q: 'What does «go mod tidy» do?', o: ['Adds missing and removes unused module requirements', 'Formats your code', 'Deletes the module cache', 'Upgrades Go itself'], a: 0, e: 'It makes go.mod and go.sum match the imports in your code.' },
      {
        k: 'bug',
        code: R`d := time.Date(2024, time.May, 1, 0, 0, 0, 0, time.UTC)
fmt.Println(d.Format("YYYY-MM-DD"))`,
        a: 2,
        e: 'Go layouts use the reference date, not letters. "YYYY-MM-DD" is printed literally.',
        fix: 'fmt.Println(d.Format("2006-01-02"))'
      },
      { k: 'fill', q: 'Print a struct with its field names.', code: 'fmt.Printf("%___v\\n", p)', a: ['+'], e: '%+v includes field names.' },
      { k: 'mc', q: 'What happens to a panic if a deferred function calls recover()?', o: ['The panic stops and the function returns normally', 'The panic is printed twice', 'The program exits with status 1', 'Nothing; recover only works in main'], a: 0, e: 'recover returns the panic value and normal execution resumes in the caller.' },
      { k: 'out', code: R`err := fmt.Errorf("save: %w", errors.New("disk full"))
fmt.Println(err)`, o: ['save: disk full', 'save: %w', 'disk full', 'save: &{disk full}'], a: 0, e: '%w formats like %v and also records the wrapped error.' }
    ]
  });
})();
