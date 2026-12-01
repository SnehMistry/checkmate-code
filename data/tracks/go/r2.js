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
          }
        ],
        p: { task: 'Count opening moves in a slice using a map[string]int and print each count.' }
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
«panic» is for truly unrecoverable bugs (like an index out of range). Normal failures should be returned as errors.`,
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
          }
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

**Struct tags** (the backtick text) tell encoding/json which field names to use. Only **exported** (capitalised) fields are encoded.`,
        m: ['Lowercase struct fields — json ignores unexported fields.', 'Forgetting defer f.Close().', 'Not checking sc.Err() after scanning.'],
        s: 'os.ReadFile/WriteFile for whole files, bufio.Scanner for lines, encoding/json with struct tags for JSON.',
        q: [
          { k: 'mc', q: 'Why would json.Marshal skip a field named «rating»?', o: ['Lowercase fields are unexported', 'It is an int', 'Tags are missing', 'It is too long'], a: 0, e: 'Only exported fields are visible to other packages.' },
          { k: 'mc', q: 'Which type reads a file line by line?', o: ['bufio.Scanner', 'json.Decoder', 'os.Args', 'strings.Builder'], a: 0, e: 'Scanner splits input into lines by default.' },
          { k: 'fill', q: 'Turn a struct into JSON bytes.', code: 'data, err := json.___(p)', a: ['Marshal'], e: 'json.Marshal.' }
        ],
        p: { task: 'Read players.json into a []Player and print the highest rated.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'What does append return?', o: ['The (possibly new) slice — you must assign it', 'Nothing', 'An error', 'The length'], a: 0, e: 'Always write s = append(s, x).' },
      { k: 'mc', q: 'Which function checks if an error wraps a target?', o: ['errors.Is', 'errors.New', 'fmt.Errorf', 'panic'], a: 0, e: 'errors.Is walks the wrap chain.' }
    ]
  });
})();
