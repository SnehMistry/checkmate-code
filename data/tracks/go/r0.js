/* Go — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('go', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Your first Go program',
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
        m: ['Unused imports or variables — Go refuses to compile them.', 'Putting the opening brace on a new line (Go\'s automatic semicolons break it).', 'Lowercase «fmt.println» — exported names start with a capital letter.'],
        s: 'Go programs live in package main with func main; fmt.Println prints; go run runs and go build makes a single binary.',
        q: [
          {
            k: 'out',
            code: R`fmt.Println("e", 4)
fmt.Print("x")
fmt.Print("y\n")`,
            o: ['e 4\nxy', 'e4\nxy', 'e 4\nx\ny', 'e4 xy'],
            a: 0,
            e: 'Println puts spaces between operands and a newline; Print does neither.'
          },
          { k: 'mc', q: 'What happens if you import a package and never use it?', o: ['Compile error', 'A warning', 'Nothing', 'It is removed at runtime'], a: 0, e: 'Go treats unused imports as errors.' },
          { k: 'fill', q: 'Name the package of an executable program.', code: 'package ___', a: ['main'], e: 'Executables use package main.' }
        ],
        p: { task: 'Run the hello program in the Go Playground and print your name and favourite opening.' }
      },
      {
        t: 'Variables and types',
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
        m: ['Using := outside a function.', 'Mixing int and float64 without converting.', 'Ignoring the error from strconv.Atoi.'],
        s: 'Declare with var or :=, constants with const; every type has a zero value; conversions between types are always explicit.',
        q: [
          {
            k: 'out',
            code: R`var x int
var s string
fmt.Println(x, s == "")`,
            o: ['0 true', '0 false', 'nil true', 'Error'],
            a: 0,
            e: 'Zero values: 0 and "".'
          },
          { k: 'mc', q: 'Where can you use «:=»?', o: ['Only inside functions', 'Anywhere', 'Only at package level', 'Only in loops'], a: 0, e: 'Package-level declarations need var.' },
          {
            k: 'bug',
            code: R`a := 7
b := 2.5
c := a * b`,
            a: 3,
            e: 'int and float64 cannot be multiplied directly.',
            fix: 'c := float64(a) * b'
          }
        ],
        p: { task: 'Declare variables for a player\'s name, rating and win rate and print them with fmt.Printf.' }
      },
      {
        t: 'Operators, strings and formatting',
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
        m: ['Expecting len("♞") to be 1 (it is 3).', 'Using x++ inside an expression — it is a statement in Go.', 'Building strings with += in big loops — use strings.Builder.'],
        s: 'Arithmetic works as expected with integer division; strings are UTF-8 bytes; use the strings package, fmt.Sprintf and range for runes.',
        q: [
          { k: 'out', code: 'fmt.Println(len("♞"))', o: ['3', '1', '2', '4'], a: 0, e: 'The knight symbol uses 3 bytes in UTF-8.' },
          {
            k: 'out',
            code: R`s := "knight"
fmt.Println(s[1:4])`,
            o: ['nig', 'kni', 'nigh', 'igh'],
            a: 0,
            e: 'Slicing from index 1 up to (not including) 4.'
          },
          { k: 'fill', q: 'Format a string without printing it.', code: 's := fmt.___("%d moves", 40)', a: ['Sprintf'], e: 'Sprintf returns the formatted string.' }
        ],
        p: { task: 'Print "1h 35m" for 95 minutes with fmt.Printf.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which tool formats all Go code the same way?', o: ['gofmt', 'golint only', 'go vet', 'prettier'], a: 0, e: 'gofmt (or go fmt).' },
      {
        k: 'out',
        code: R`a, b := 9, 4
fmt.Println(a/b, a%b)`,
        o: ['2 1', '2.25 1', '2 2', '3 1'],
        a: 0,
        e: 'Integer division 9/4 = 2, remainder 1.'
      }
    ]
  });
})();
