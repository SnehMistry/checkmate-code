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
Try it online at the [Go Playground](https://go.dev/play/).

### Print, Println and Printf
The «fmt» package has three printing functions you will use every day:

~~~go
package main

import "fmt"

func main() {
    fmt.Print("e", "4", "\n")              // e4      (no spaces between strings, no newline added)
    fmt.Println("Move", 1, "is", "e4")     // Move 1 is e4
    fmt.Printf("%s plays %d moves\n", "Ada", 40) // Ada plays 40 moves
}
~~~

- «Println» puts a space between each value and ends the line.
- «Print» adds no newline (and only adds spaces between two values when neither is a string).
- «Printf» fills in a **format string**: «%s» for text, «%d» for whole numbers, «\n» for a new line.`,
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
          { k: 'fill', q: 'Name the package of an executable program.', code: 'package ___', a: ['main'], e: 'Executables use package main.' },
          { k: 'mc', q: 'Which function runs first when a Go program starts?', o: ['«main» in package main', 'The first function in the file', '«init» in package fmt', '«start»'], a: 0, e: 'Execution begins at func main in package main (after any package initialisation).' },
          { k: 'mc', q: 'Which command compiles and runs your program in one step?', o: ['«go run .»', '«go build»', '«go fmt»', '«go vet»'], a: 0, e: '«go run» compiles to a temporary binary and runs it; «go build» only builds.' },
          {
            k: 'bug',
            code: R`package main

import "fmt"

func main() {
    fmt.println("Hello")
}`,
            a: 6,
            e: 'The function is «Println» with a capital P. Lowercase names are not exported, so «fmt.println» does not compile.',
            fix: '    fmt.Println("Hello")'
          }
        ],
        p: { task: 'Run the hello program in the Go Playground and print your name and favourite opening.', code: R`package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
}` }
      },
      {
        t: 'Installing Go and running code',
        b: R`
Go is one free download. It gives you the compiler **and** a whole toolbox behind one command: «go».

### Getting Go
- Download the installer for your system from [go.dev/dl](https://go.dev/dl/).
- Or use a package manager: «brew install go» on macOS, or your Linux distribution's package (these can lag behind the newest version).
- No install yet? The [Go Playground](https://go.dev/play/) runs small programs in your browser.

~~~bash
go version          # prints the installed version, e.g. go1.23.x
go env GOPATH       # where downloaded modules are cached
~~~

A new Go version comes out roughly every six months, and each one is supported until two newer versions exist. The **Go 1 compatibility promise** means code written for older Go 1.x versions keeps compiling. This course targets **Go 1.22 or newer** and labels newer features.

### Your first module
A **module** is a folder of Go code with a «go.mod» file that names it.

~~~bash
mkdir hello && cd hello
go mod init example.com/hello    # creates go.mod
go run .                          # build + run every file in this package
~~~

All «.go» files in one folder belong to the same package and are compiled together:

~~~go
// main.go
package main

import "fmt"

func main() {
    fmt.Println(greeting("Ada"))
}
~~~

~~~go
// greet.go (same folder, same package)
package main

func greeting(name string) string {
    return "Welcome to the board, " + name + "!"
}
~~~

«go run .» prints «Welcome to the board, Ada!». But «go run main.go» fails with «undefined: greeting», because it only compiles the one file you named.

### The go command
- «go run» builds and runs; «go build» makes a binary.
- «go fmt» formats; «go vet» spots suspicious code; «go test» runs tests.
- «go doc fmt.Println» shows documentation in the terminal.

### Editors
**VS Code** with the official Go extension, or **GoLand** from JetBrains. Both use «gopls», the Go language server, for completion and instant error marks.`,
        m: ['Running «go run main.go» when the package has several files. Use «go run .».', 'Forgetting «go mod init»: newer Go versions expect every project to be a module.', 'Following very old tutorials that tell you to put all code inside a GOPATH folder. Modules replaced that workflow.'],
        s: 'Install Go from go.dev/dl (or use the Playground), check it with go version, create a module with go mod init, and run all files of a package with go run .; the go command also formats, vets, tests and shows docs.',
        q: [
          { k: 'mc', q: 'Which file does «go mod init example.com/hello» create?', o: ['go.mod', 'main.go', 'go.sum', 'Makefile'], a: 0, e: 'go.mod records the module path and the Go version.' },
          { k: 'mc', q: 'Why does «go run main.go» say «undefined: greeting» when greeting lives in greet.go?', o: ['Only main.go was compiled', 'greeting must be capitalised', 'Two files cannot share a package', 'greet.go needs its own main'], a: 0, e: 'Naming one file compiles just that file. «go run .» compiles the whole package.' },
          { k: 'fill', q: 'Print the installed Go version.', code: 'go ___', a: ['version'], e: '«go version» prints something like go1.23.x plus your OS and CPU.' },
          {
            k: 'out',
            code: R`package main

import "fmt"

func greeting(name string) string {
    return "Welcome, " + name + "!"
}

func main() {
    fmt.Println(greeting("Bo"))
}`,
            o: ['Welcome, Bo!', 'Welcome, name!', 'Welcome,Bo!', 'greeting(Bo)'],
            a: 0,
            e: 'The function joins the three strings with +, keeping the space after the comma.'
          },
          {
            k: 'bug',
            code: R`package Main

import "fmt"

func main() {
    fmt.Println("ready")
}`,
            a: 1,
            e: 'An executable must be in package «main» (lowercase). With «Main» the go tool says it is not a main package.',
            fix: 'package main'
          },
          { k: 'mc', q: 'What does the Go 1 compatibility promise mean?', o: ['Programs written for Go 1.x keep compiling on later Go 1 versions', 'Go never adds features', 'Every Go version runs in a browser', 'Old versions are supported forever'], a: 0, e: 'New releases add features without breaking existing Go 1 code.' }
        ],
        p: { task: 'Create a module, split a program into main.go and greet.go, and run it with go run . and then go build.' }
      },
      {
        t: 'Comments and code layout',
        b: R`
Comments are notes for humans. The compiler ignores them.

- «//» starts a comment that runs to the end of the line. This is what Go code uses almost everywhere.
- «/* ... */» wraps a block comment. It is handy for switching off a few lines while experimenting.

### Doc comments
A comment placed directly above a package, function or type becomes its **documentation**. «go doc» and pkg.go.dev show it. By convention it starts with the name it describes:

~~~go
// Package main runs a tiny chess clock demo.
package main

import "fmt"

/*
   Block comments are rare in finished Go code,
   but useful for temporarily hiding a few lines.
*/

// startingTime returns the clock time in minutes.
func startingTime() int {
    return 10 // a ten-minute rapid game
}

func main() {
    fmt.Println(startingTime(), "minutes") // 10 minutes
}
~~~

### gofmt decides the layout
Nobody argues about style in Go: «gofmt» indents with tabs, lines up comments and spaces operators. Run it and move on.

~~~bash
gofmt -l .        # list files that are not formatted
gofmt -w main.go  # rewrite a file in place
go fmt ./...      # format every package in the module
~~~

### Invisible semicolons
Go's grammar uses semicolons, but the compiler adds them for you at the end of a line that ends with a name, number, string, «)», «]» or «}». That is why the opening brace must stay on the same line, and why a long expression must break **after** an operator:

~~~go
total := 1 +
    2 +
    3              // fine: each line ends with +, so no semicolon is added
fmt.Println(total) // 6
~~~

If you wrote «total := 1» on one line and «+ 2» on the next, Go would end the statement after «1» and then complain that «+2» is not used.`,
        m: ['Putting «{» on its own line. The automatic semicolon ends the line first, so it does not compile.', 'Breaking a long expression before an operator instead of after it.', 'Writing comments that repeat the code («i++ // add one to i»). Explain why, not what.'],
        s: 'Use // comments (and /* */ for temporary blocks); doc comments start with the name they describe; gofmt fixes layout; automatic semicolons mean braces stay on the same line and long lines break after an operator.',
        q: [
          {
            k: 'out',
            code: R`fmt.Println("a") // fmt.Println("b")
/* fmt.Println("c") */ fmt.Println("d")`,
            o: ['a\nd', 'a\nb\nc\nd', 'a\nc\nd', 'd'],
            a: 0,
            e: 'Everything after // and everything between /* and */ is ignored, so only a and d print.'
          },
          { k: 'mc', q: 'Why must the opening brace of «func main()» stay on the same line?', o: ['Go inserts a semicolon at the end of the line, ending the statement early', 'It is only a style rule', 'Braces must always be at the end of a file', 'gofmt cannot move braces'], a: 0, e: 'Automatic semicolon insertion would cut «func main()» off from its body.' },
          { k: 'fill', q: 'Rewrite main.go in place with the formatter.', code: 'gofmt ___ main.go', a: ['-w'], e: '«-w» writes the result back to the file instead of printing it.' },
          {
            k: 'bug',
            code: R`rating := 1500 / starting rating
fmt.Println(rating)`,
            a: 1,
            e: 'A single slash is division, not a comment. Comments need two slashes.',
            fix: 'rating := 1500 // starting rating'
          },
          { k: 'mc', q: 'How should a doc comment for a function called «Expected» begin?', o: ['With the word «Expected»', 'With «TODO»', 'With «/**»', 'With the return type'], a: 0, e: 'Go doc comments start with the name of the thing they document.' },
          { k: 'mc', q: 'What does gofmt use for indentation?', o: ['Tabs', 'Two spaces', 'Four spaces', 'Whatever the file already uses'], a: 0, e: 'gofmt indents with tabs and aligns with spaces, the same for everyone.' }
        ],
        p: { task: 'Add a package doc comment and a doc comment for each function in your hello program, then run gofmt -l . to check the formatting.' }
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
fmt.Println(n, err)                   // 42 <nil>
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
          },
          { k: 'out', code: R`fmt.Printf("%T %T %T\n", 42, 4.2, "42")`, o: ['int float64 string', 'int float32 string', 'int int string', 'number number string'], a: 0, e: 'Untyped constants take their default types: whole numbers become int and decimals become float64.' },
          { k: 'fill', q: 'Declare and set a variable with the short form (inside a function).', code: 'moves ___ 0', a: [':='], e: '«:=» declares a new variable and infers its type from the value.' },
          { k: 'mc', q: 'What is the zero value of a bool?', o: ['false', 'true', 'nil', '0'], a: 0, e: 'An unset bool is false.' }
        ],
        p: { task: 'Declare variables for a player\'s name, rating and win rate and print them with fmt.Printf.', code: R`package main

import "fmt"

func main() {
    name := "Ada"
    // add rating and winRate, then print all three with Printf
    fmt.Println(name)
}` }
      },
      {
        t: 'Constants and iota',
        b: R`
A **constant** is a value fixed when the program is compiled. It can never change while the program runs.

~~~go
const startingRating = 1500
const (
    PawnValue   = 1
    KnightValue = 3
    RookValue   = 5
)

fmt.Println(startingRating + RookValue) // 1505
~~~

### Counting with iota
Inside a «const ( ... )» block, «iota» starts at 0 and goes up by one on every line. If you leave a line's value out, Go repeats the previous expression with the new iota. This is Go's way of making **enumerations** (named lists of options):

~~~go
type Piece int

const (
    Pawn   Piece = iota // 0
    Knight              // 1
    Bishop              // 2
    Rook                // 3
    Queen               // 4
    King                // 5
)

fmt.Println(Knight, Queen) // 1 4
~~~

You can skip a value with «_» and build patterns:

~~~go
const (
    _  = iota             // skip 0
    KB = 1 << (10 * iota) // iota is 1: 1 << 10
    MB                    // iota is 2: 1 << 20
)
fmt.Println(KB, MB) // 1024 1048576
~~~

### Untyped constants
«const half = 0.5» has no fixed type yet. It becomes whatever type it is used as, which is why «var f float64 = startingRating» works. A **typed** constant such as «const limit int = 10» follows the strict rules of int.

Constants must be known at compile time, so «const now = time.Now()» does not compile.`,
        m: ['Trying to change a constant later («bonus += 10»). Use a variable instead.', 'Setting a constant from a function call that runs at run time, such as time.Now().', 'Forgetting that iota restarts at 0 in every new const block.'],
        s: 'const declares compile-time values; iota counts 0, 1, 2… down a const block and repeats the last expression; untyped constants adapt to the type they meet.',
        q: [
          {
            k: 'out',
            code: R`const (
    A = iota
    B
    C
)
fmt.Println(A, B, C)`,
            o: ['0 1 2', '1 2 3', '0 0 0', 'A B C'],
            a: 0,
            e: 'iota is 0 on the first line and goes up by one per line.'
          },
          {
            k: 'out',
            code: R`const (
    X = iota * 10
    Y
    Z
)
fmt.Println(X, Y, Z)`,
            o: ['0 10 20', '0 1 2', '10 20 30', '0 0 0'],
            a: 0,
            e: 'The expression iota * 10 repeats with iota = 0, 1, 2.'
          },
          { k: 'mc', q: 'What happens if you assign a new value to a constant?', o: ['Compile error', 'The constant changes', 'A runtime panic', 'The assignment is ignored'], a: 0, e: 'Constants are fixed; the compiler rejects «cannot assign».' },
          { k: 'fill', q: 'Start an enumeration counter.', code: 'Pawn Piece = ___', a: ['iota'], e: 'iota is 0 on the first line of the const block.' },
          {
            k: 'bug',
            code: R`const bonus = 50
rating := 1500
bonus += 10
fmt.Println(rating + bonus)`,
            a: 3,
            e: 'bonus is a constant and cannot be changed. The intention was to raise the rating.',
            fix: 'rating += 10'
          },
          { k: 'mc', q: 'Why does «var f float64 = startingRating» work when startingRating is «const startingRating = 1500»?', o: ['Untyped constants take the type they are used as', 'Go converts every int automatically', 'Constants are always float64', 'It does not work'], a: 0, e: 'An untyped constant has no fixed type until it is used.' }
        ],
        p: { task: 'Use iota to number the files a to h (0 to 7) and print the number for the f-file.' }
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
          { k: 'fill', q: 'Format a string without printing it.', code: 's := fmt.___("%d moves", 40)', a: ['Sprintf'], e: 'Sprintf returns the formatted string.' },
          { k: 'out', code: 'fmt.Println(7 > 3 && 2 > 5, !false)', o: ['false true', 'true true', 'true false', 'false false'], a: 0, e: '«&&» needs both sides true (2 > 5 is false); «!false» is true.' },
          {
            k: 'bug',
            code: R`count := 3
msg := "Moves: " + count
fmt.Println(msg)`,
            a: 2,
            e: 'You cannot add an int to a string. Convert it first (strconv.Itoa) or use fmt.Sprint.',
            fix: 'msg := "Moves: " + strconv.Itoa(count)'
          },
          { k: 'mc', q: 'What does the «%v» verb do in Printf?', o: ['Prints a value in its default format', 'Prints only integers', 'Prints the variable name', 'Prints in hexadecimal'], a: 0, e: '%v works for any value; %d, %s and %f are more specific.' }
        ],
        p: { task: 'Print "1h 35m" for 95 minutes with fmt.Printf.', code: R`minutes := 95
fmt.Printf("%dh %dm\n", minutes/60, minutes%60)` }
      },
      {
        t: 'Reading input',
        b: R`
Programs become interesting when they react to the user. Go has three common ways to read input.

### 1. Command-line arguments
«os.Args» is a «[]string» (a list of strings). «os.Args[0]» is the program itself; the words you type after it follow.

~~~go
package main

import (
    "fmt"
    "os"
    "strconv"
)

func main() {
    if len(os.Args) < 2 {
        fmt.Println("usage: target RATING")
        os.Exit(1)
    }
    rating, err := strconv.Atoi(os.Args[1])
    if err != nil {
        fmt.Println("not a number:", os.Args[1])
        os.Exit(1)
    }
    fmt.Println("Next target:", rating+100)
}
~~~

~~~bash
go run . 1450
# Next target: 1550
~~~

### 2. Reading lines with bufio.Scanner
~~~go
package main

import (
    "bufio"
    "fmt"
    "os"
    "strings"
)

func main() {
    scanner := bufio.NewScanner(os.Stdin)
    fmt.Print("Your name: ")
    if scanner.Scan() {
        name := strings.TrimSpace(scanner.Text())
        fmt.Println("Hello,", name)
    }
}
~~~

«Scan» reads one line and returns false at the end of input. «Text» gives the line without its newline.

### 3. Quick numbers with fmt.Scan
~~~go
var a, b int
fmt.Scan(&a, &b)     // reads two numbers separated by spaces or newlines
fmt.Println(a + b)
~~~

The «&» passes the **address** of each variable so «Scan» can write into it. Everything you read arrives as text; convert it with «strconv.Atoi» (to int) or «strconv.ParseFloat» and always check the error. (The online Playground cannot read keyboard input, so try these on your own computer.)`,
        m: ['Passing «moves» instead of «&moves» to fmt.Scan, so nothing is stored.', 'Forgetting that os.Args[0] is the program name, not the first argument.', 'Ignoring the error from strconv.Atoi when the user types letters.'],
        s: 'Read command-line arguments from os.Args, lines from os.Stdin with bufio.Scanner, and quick values with fmt.Scan(&x); convert text with strconv and check every error.',
        q: [
          { k: 'mc', q: 'What is stored in «os.Args[0]»?', o: ['The program name or path', 'The first argument you typed', 'The number of arguments', 'The current folder'], a: 0, e: 'Your own arguments start at os.Args[1].' },
          { k: 'mc', q: 'Why is there an «&» in «fmt.Scan(&a)»?', o: ['Scan needs the variable\'s address to store the value', 'It converts a to a string', 'It makes a constant', 'It reads two values'], a: 0, e: 'With a pointer, Scan can write into your variable.' },
          { k: 'fill', q: 'Read lines from the keyboard.', code: 'scanner := bufio.NewScanner(os.___)', a: ['Stdin'], e: 'os.Stdin is standard input.' },
          {
            k: 'bug',
            code: R`var moves int
fmt.Scan(moves)
fmt.Println(moves * 2)`,
            a: 2,
            e: 'Scan receives a copy of moves and cannot fill it, so moves stays 0. Pass its address.',
            fix: 'fmt.Scan(&moves)'
          },
          {
            k: 'out',
            code: R`s := "  42\n"
n, err := strconv.Atoi(strings.TrimSpace(s))
fmt.Println(n+1, err)`,
            o: ['43 <nil>', '43 nil', '421 <nil>', '0 error'],
            a: 0,
            e: 'TrimSpace removes the spaces and newline, Atoi gives 42, and a nil error prints as <nil>.'
          },
          { k: 'mc', q: 'What does «strconv.Atoi("abc")» return?', o: ['0 and a non-nil error', 'A panic', '-1 and nil', '"abc" and nil'], a: 0, e: 'It reports invalid syntax through the error value.' }
        ],
        p: { task: 'Write a program that reads two ratings from os.Args and prints the difference between them, with a usage message when arguments are missing.' }
      },
      {
        t: 'Reading error messages',
        b: R`
Go's compiler is strict but friendly. Every message tells you **where** and **what**:

~~~text
./main.go:7:2: declared and not used: bonus
~~~

That means: file «main.go», line 7, column 2. Read the **first** error first; later ones are often side effects.

### Common compile errors
~~~go
package main

import (
    "fmt"
    "os"            // "os" imported and not used
)

func main() {
    rating := 1500
    bonus := 20     // declared and not used: bonus
    fmt.Println(ratin)  // undefined: ratin
}
~~~

- **imported and not used** / **declared and not used**: delete it or use it.
- **undefined: x**: a typo, or the name is in another package you forgot to import.
- **mismatched types int and float64**: convert one side, e.g. «float64(n)».
- **missing return**: some path through a function does not return a value.

### Runtime panics
Some mistakes are only found while the program runs. Go then **panics**: it stops and prints the reason plus a **stack trace** (the chain of function calls):

~~~go
moves := []string{"e4", "e5", "Nf3"}
i := 5
fmt.Println(moves[i])
~~~

~~~text
panic: runtime error: index out of range [5] with length 3

goroutine 1 [running]:
main.main()
	/home/ada/hello/main.go:8 +0x1d
exit status 2
~~~

Look for the first line that mentions **your** file: that is where to start.

### Let tools help
«go vet» catches bugs that compile fine, such as a «Printf» verb that does not match its argument. Editors running «gopls» underline errors as you type.`,
        m: ['Scrolling to the last error instead of fixing the first one.', 'Ignoring the file:line:column part of the message.', 'Thinking a program that compiles has no bugs. Run go vet and test it.'],
        s: 'Compiler messages give file:line:column and a short reason; fix the first one first. Panics print a reason and a stack trace: find the first line in your own code. go vet and gopls catch more.',
        q: [
          { k: 'mc', q: 'In «./main.go:7:2: undefined: total», what does 7:2 mean?', o: ['Line 7, column 2', 'Error 7 of 2', 'Go version 7.2', 'Seven errors, two warnings'], a: 0, e: 'Go reports file:line:column.' },
          {
            k: 'bug',
            code: R`rating := 1500
fmt.Println(ratin + 100)`,
            a: 2,
            e: 'ratin is a typo, so the compiler reports «undefined: ratin».',
            fix: 'fmt.Println(rating + 100)'
          },
          {
            k: 'out',
            code: R`x := 10
y := 0
if y != 0 {
    fmt.Println(x / y)
} else {
    fmt.Println("cannot divide by zero")
}`,
            o: ['cannot divide by zero', 'panic: runtime error: integer divide by zero', '0', 'Inf'],
            a: 0,
            e: 'The check stops the division from running, so no panic happens.'
          },
          { k: 'fill', q: 'Complete the panic message.', code: 'panic: runtime error: index out of ___ [5] with length 3', a: ['range'], e: 'Indexing past the end of a slice panics with «index out of range».' },
          { k: 'mc', q: 'Which tool finds a Printf verb that does not match its argument, even though the code compiles?', o: ['go vet', 'gofmt', 'go mod tidy', 'go version'], a: 0, e: 'go vet runs checks such as printf format matching.' },
          { k: 'mc', q: 'How do you fix «"os" imported and not used»?', o: ['Remove the import or use the package', 'Add a semicolon', 'Restart the editor', 'Rename the file'], a: 0, e: 'Go refuses unused imports; delete the line or use os.' }
        ],
        p: { task: 'Break your hello program on purpose four ways (typo, unused variable, unused import, missing brace), read each error, then fix them one by one.' }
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
      },
      { k: 'mc', q: 'Where was Go created?', o: ['At Google, released in 2009', 'At Microsoft in 1995', 'At Apple in 2014', 'At Mozilla in 2010'], a: 0, e: 'Robert Griesemer, Rob Pike and Ken Thompson designed it at Google.' },
      { k: 'mc', q: 'Which command builds a binary without running it?', o: ['go build', 'go run', 'go vet', 'go doc'], a: 0, e: 'go build writes an executable file.' },
      { k: 'fill', q: 'Turn this line into a comment.', code: '___ TODO: add castling', a: ['//'], e: 'Two slashes start a line comment.' },
      {
        k: 'out',
        code: R`var f float64
var ok bool
fmt.Println(f, ok)`,
        o: ['0 false', '0.0 false', 'nil nil', '0 true'],
        a: 0,
        e: 'Zero values are 0 and false; Println prints a zero float64 as 0.'
      },
      {
        k: 'bug',
        code: R`package main

import "fmt"

score := 10

func main() {
    fmt.Println(score)
}`,
        a: 5,
        e: '«:=» only works inside functions. Package-level variables need var.',
        fix: 'var score = 10'
      },
      {
        k: 'out',
        code: R`const (
    Low = iota + 1
    Mid
    High
)
fmt.Println(Low, High)`,
        o: ['1 3', '0 2', '1 1', '1 2'],
        a: 0,
        e: 'iota + 1 repeats with iota 0, 1, 2, giving 1, 2, 3.'
      },
      { k: 'out', code: R`fmt.Println(len("e4"), "e"+"4", 10%3)`, o: ['2 e4 1', '2 e 4 1', '1 e4 1', '2 e4 3'], a: 0, e: 'Two bytes, string joining, and remainder 1.' },
      { k: 'fill', q: 'Print 3.14159 with two decimal places.', code: 'fmt.Printf("%___f\\n", 3.14159)', a: ['.2'], e: '%.2f rounds to two decimals: 3.14.' },
      { k: 'mc', q: 'What is the type of «os.Args»?', o: ['[]string', 'string', '[]int', 'map[string]string'], a: 0, e: 'A slice of strings, one per argument.' },
      {
        k: 'bug',
        code: R`name := "Ada"
msg := fmt.Printf("Hi %s", name)
fmt.Println(msg)`,
        a: 2,
        e: 'Printf prints and returns two values (bytes written, error). Sprintf returns the formatted string.',
        fix: 'msg := fmt.Sprintf("Hi %s", name)'
      },
      { k: 'mc', q: 'The compiler says «declared and not used: x». What is wrong?', o: ['You created x but never read it', 'x has the wrong type', 'x is a reserved word', 'x was declared twice'], a: 0, e: 'Go refuses unused local variables.' },
      { k: 'out', code: R`fmt.Println(string(rune(65)))`, o: ['A', '65', 'a', 'Error'], a: 0, e: 'Converting the rune 65 to a string gives the character A.' }
    ]
  });
})();
