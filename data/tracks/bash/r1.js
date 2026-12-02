/* Bash — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('bash', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Making decisions with if',
        b: R`
In most languages «if» checks whether something is true. In Bash, «if» runs a **command** and looks at its **exit status**: 0 (success) takes the «then» branch, anything else takes «else».

~~~bash
if grep -q "Magnus" players.txt; then
  echo "Magnus is registered"
else
  echo "Magnus is missing"
fi
~~~

«grep -q» searches quietly and only reports through its exit status, which makes it perfect for «if». Note the shape: «if», a command, «; then», the body, and «fi» («if» backwards) to close.

### Testing values with [[ ]]
To compare values you use a **test command**. Modern Bash scripts use «[[ ... ]]», a Bash keyword. It returns status 0 when the test is true:

~~~bash
#!/usr/bin/env bash
read -r -p "Rating: " rating

if [[ $rating -ge 2500 ]]; then
  echo "Grandmaster strength"
elif [[ $rating -ge 2000 ]]; then
  echo "Expert"
else
  echo "Keep practising"
fi
~~~

- «elif» means "else if" and can be repeated.
- The spaces inside the brackets are required: «[[$x» is an error.

### [ ] and test: the older form
«[ ... ]» (a single bracket) is an older command, also called «test». It works in every POSIX shell, but it is a normal command, so unquoted variables inside it are split into words. «[[ ]]» is safer and has more features, so prefer it in Bash scripts and keep «[ ]» for scripts that must run in plain «sh».

~~~bash
name=""
[ -z "$name" ] && echo "empty"     # old style, quotes needed
[[ -z $name ]] && echo "empty"     # Bash style, no splitting inside [[ ]]
~~~`,
        m: ['Leaving out the spaces: «if [[$x -gt 3]]» is read as a command called «[[$x». Write «[[ $x -gt 3 ]]».', 'Forgetting «then», or writing «fi» as «end» or «endif».', 'Using «[ $name = "Ada" ]» with an unquoted empty variable, which becomes «[ = Ada ]» and fails with «unary operator expected».', 'Thinking «if» checks true/false values. It checks the exit status of a command.'],
        s: '«if command; then … elif …; else …; fi» runs the branch that matches the command\'s exit status (0 means success). «[[ … ]]» is Bash\'s safe test keyword; «[ … ]» (also called «test») is the older POSIX version, where variables must be quoted.',
        p: {
          task: 'Write a script that reads a number of moves and prints «Miniature» if it is under 25, «Normal game» if it is under 60, and «Marathon» otherwise.',
          code: R`#!/usr/bin/env bash
read -r -p "Moves: " moves
if [[ $moves -lt 25 ]]; then
  echo "Miniature"
elif [[ $moves -lt 60 ]]; then
  echo "Normal game"
else
  echo "Marathon"
fi`
        },
        q: [
          { k: 'out', code: R`x=7
if [[ $x -gt 5 ]]; then
  echo "big"
else
  echo "small"
fi`, o: ['big', 'small', 'big\nsmall', '7'], a: 0, e: '7 is greater than 5, so the test succeeds and the «then» branch runs.' },
          { k: 'mc', q: 'What does Bash\'s «if» actually check?', o: ['The exit status of a command: 0 means take the then-branch', 'Whether a variable equals the word true', 'Whether a number is positive', 'Whether the output is non-empty'], a: 0, e: '«if» runs a command and branches on its exit status.' },
          { k: 'fill', q: 'Close the if statement.', code: R`if [[ -n $name ]]; then
  echo "Hi $name"
___`, a: ['fi'], e: 'An «if» block ends with «fi».' },
          { k: 'bug', code: R`score=10
if [[$score -gt 5 ]]; then
  echo "passed"
fi`, a: 2, e: '«[[» needs a space after it. Without it Bash looks for a command called «[[10».', fix: 'if [[ $score -gt 5 ]]; then' },
          { k: 'mc', q: 'Why is «[[ ]]» usually preferred to «[ ]» in Bash scripts?', o: ['It does not word-split variables and supports extra features like pattern matching', 'It is the only one that works on Linux', 'It runs on every POSIX shell', 'It can only compare numbers'], a: 0, e: '«[[ ]]» is a Bash keyword with safer parsing. «[ ]» is a plain command that is portable to «sh».' },
          { k: 'out', code: R`n=3
if [[ $n -eq 1 ]]; then echo "one"
elif [[ $n -eq 3 ]]; then echo "three"
else echo "other"
fi`, o: ['three', 'one', 'other', 'one\nthree'], a: 0, e: 'The first test fails, the «elif» test succeeds, and the rest is skipped.' }
        ]
      },
      {
        t: 'Tests for strings, numbers and files',
        b: R`
### Comparing strings
- «==» (or «=») equal, «!=» not equal
- «-z $s» true if the string is empty, «-n $s» true if it is not empty
- «<» and «>» compare in alphabetical order (inside «[[ ]]»)

~~~bash
colour="white"
[[ $colour == "white" ]] && echo "You move first"
[[ -z $winner ]] && echo "No winner yet"
[[ $1 == *.pgn ]] && echo "A PGN file"     # right side is a pattern
~~~

### Comparing numbers
Inside «[[ ]]» numbers use letter operators: «-eq» (equal), «-ne», «-lt» (less than), «-le», «-gt», «-ge». The neater way is **arithmetic evaluation**, «(( ))», which uses normal symbols:

~~~bash
rating=1850
(( rating >= 1800 )) && echo "Club strength"
if (( rating > 2000 && rating < 2200 )); then echo "Candidate master range"; fi
~~~

Do not use «<» for numbers inside «[[ ]]»: it compares as text, so «[[ 10 < 9 ]]» is *true* because "1" sorts before "9".

### Testing files
- «-e path» exists, «-f path» is a regular file, «-d path» is a directory
- «-r», «-w», «-x» readable, writable, executable
- «-s path» exists and is not empty

~~~bash
if [[ -f games.pgn ]]; then
  echo "Found the games file"
elif [[ -d games ]]; then
  echo "Found a games folder instead"
fi
[[ -x deploy.sh ]] || echo "deploy.sh is not executable"
~~~

### Combining tests
Inside «[[ ]]» use «&&» (and), «||» (or) and «!» (not): «[[ -f $f && -r $f ]]». Between whole commands you can do the same: «[[ -f a ]] && [[ -f b ]]».`,
        m: ['Using «<» or «>» for numbers inside «[[ ]]». They compare text. Use «-lt», «-gt» or «(( ))».', 'Using «-eq» to compare words: «[[ abc -eq abc ]]» treats both sides as arithmetic, not text. Use «==» for strings.', 'Quoting the pattern on the right of «==»: «[[ $f == "*.txt" ]]» checks for a literal star. Leave patterns unquoted.', 'Writing «-a» and «-o» inside «[[ ]]». Use «&&» and «||» there.'],
        s: 'Strings use «==», «!=», «-z» and «-n»; the right side of «==» in «[[ ]]» is a glob pattern. Numbers use «-eq -ne -lt -le -gt -ge» or, more readably, «(( a > b ))». File tests include «-e», «-f», «-d», «-r», «-w», «-x» and «-s». Combine with «&&», «||» and «!».',
        p: {
          task: 'Write a script that takes a file name in a variable and prints whether it is missing, a folder, an empty file or a file with content.',
          code: R`#!/usr/bin/env bash
path="notes.txt"
if [[ ! -e $path ]]; then
  echo "missing"
elif [[ -d $path ]]; then
  echo "folder"
elif [[ ! -s $path ]]; then
  echo "empty file"
else
  echo "file with content"
fi`
        },
        q: [
          { k: 'out', code: R`[[ 10 < 9 ]] && echo "text: yes" || echo "text: no"
(( 10 < 9 )) && echo "number: yes" || echo "number: no"`, o: ['text: yes\nnumber: no', 'text: no\nnumber: no', 'text: yes\nnumber: yes', 'text: no\nnumber: yes'], a: 0, e: 'Inside «[[ ]]», «<» compares text, and "10" sorts before "9". «(( ))» compares numbers.' },
          { k: 'out', code: R`f="game.pgn"
[[ $f == *.pgn ]] && echo "pgn"
[[ $f == "*.pgn" ]] && echo "literal"
echo "end"`, o: ['pgn\nend', 'pgn\nliteral\nend', 'end', 'literal\nend'], a: 0, e: 'An unquoted right side is a pattern and matches. A quoted one must match the text «*.pgn» exactly, which it does not.' },
          { k: 'mc', q: 'Which test is true when «$path» is an existing directory?', o: ['«[[ -d $path ]]»', '«[[ -f $path ]]»', '«[[ -z $path ]]»', '«[[ -x $path ]]» only'], a: 0, e: '«-d» tests for a directory; «-f» is for regular files.' },
          { k: 'fill', q: 'Test whether «$name» is an empty string.', code: '[[ ___ $name ]] && echo "no name"', a: ['-z'], e: '«-z» is true for a zero-length string.' },
          { k: 'bug', code: R`a=12
b=9
if [[ $a > $b ]]; then
  echo "$a is bigger"
fi`, a: 3, e: '«>» compares text, and "12" sorts before "9", so the message never prints. Compare numbers with «-gt» or «(( ))».', fix: 'if (( a > b )); then' },
          { k: 'mc', q: 'What does «[[ -s report.txt ]]» test?', o: ['The file exists and is not empty', 'The file is a symbolic link', 'The file is small', 'The file is a socket'], a: 0, e: '«-s» is true for a file whose size is greater than zero.' }
        ]
      },
      {
        t: 'case and pattern matching',
        b: R`
When one value can match many choices, a chain of «elif» gets long. «case» is neater. It compares a word against **patterns**, top to bottom, and runs the first match:

~~~bash
#!/usr/bin/env bash
read -r -p "Piece letter: " letter
case $letter in
  K) echo "King" ;;
  Q) echo "Queen" ;;
  R) echo "Rook" ;;
  B|N) echo "Minor piece" ;;    # | means "or"
  [a-h]) echo "A pawn file" ;;  # any one letter from a to h
  *) echo "Unknown" ;;          # * matches anything: the default
esac
~~~

- Each branch ends with «;;».
- The whole statement ends with «esac» («case» backwards).
- Patterns use the same **glob** rules as file names: «*» any text, «?» one character, «[abc]» one of these characters.

### A classic use: command-line options
~~~bash
action=$1
case $action in
  start|run)  echo "Starting the engine" ;;
  stop)       echo "Stopping" ;;
  -h|--help)  echo "Usage: engine.sh start|stop" ;;
  *)          echo "Unknown action: $action" >&2; exit 1 ;;
esac
~~~

### Regular expressions with =~
For more power, «[[ $s =~ regex ]]» matches an **extended regular expression**. The parts in brackets are saved in the array «BASH_REMATCH»:

~~~bash
move="Nf3"
if [[ $move =~ ^([KQRBN])([a-h][1-8])$ ]]; then
  echo "Piece ${"${"}BASH_REMATCH[1]} to ${"${"}BASH_REMATCH[2]}"   # Piece N to f3
fi
~~~

Keep the regex unquoted (or store it in a variable). If you quote it, Bash matches it as plain text.`,
        m: ['Forgetting «;;» at the end of a branch, which gives a syntax error.', 'Putting the default «*)» first. Branches are tried in order, so it would catch everything.', 'Quoting the regex in «[[ $s =~ "^[0-9]+$" ]]», which turns it into plain text and stops it matching.', 'Ending with «end» or «endcase» instead of «esac».'],
        s: '«case word in pattern) commands ;; … esac» runs the first branch whose glob pattern matches. Use «|» for alternatives and «*)» as the default at the end. «[[ $s =~ regex ]]» matches an unquoted extended regular expression and stores captured groups in «BASH_REMATCH».',
        p: {
          task: 'Write a script that reads a yes/no answer and uses «case» to accept «y», «Y», «yes» or «Yes» as yes, «n» or «no» as no, and prints «Please answer yes or no» for anything else.',
          code: R`#!/usr/bin/env bash
read -r -p "Play again? " answer
case $answer in
  [Yy]|[Yy]es) echo "Setting up the board" ;;
  [Nn]|[Nn]o)  echo "Good game!" ;;
  *)           echo "Please answer yes or no" ;;
esac`
        },
        q: [
          { k: 'out', code: R`move="Bc4"
case $move in
  N*) echo "knight" ;;
  B*) echo "bishop" ;;
  *)  echo "other" ;;
esac`, o: ['bishop', 'knight', 'other', 'bishop\nother'], a: 0, e: '«Bc4» starts with B, so the second branch runs. Only the first match runs.' },
          { k: 'out', code: R`sq="e4"
if [[ $sq =~ ^([a-h])([1-8])$ ]]; then
  echo "file ${"${"}BASH_REMATCH[1]}, rank ${"${"}BASH_REMATCH[2]}"
fi`, o: ['file e, rank 4', 'file e4, rank 4', 'e4', 'file 4, rank e'], a: 0, e: 'Group 1 captures the letter and group 2 the digit. «BASH_REMATCH[0]» would be the whole match.' },
          { k: 'fill', q: 'Finish the case statement.', code: R`case $x in
  *) echo "anything" ;;
___`, a: ['esac'], e: 'A «case» statement ends with «esac».' },
          { k: 'mc', q: 'What does the pattern «[0-9]» match in a case branch?', o: ['Exactly one digit', 'Any number of digits', 'The text "0-9"', 'Nothing: case does not support brackets'], a: 0, e: 'Square brackets match one character from the set or range.' },
          { k: 'bug', code: R`case $level in
  easy) echo "Depth 2" ;;
  hard) echo "Depth 12"
  *) echo "unknown level" ;;
esac`, a: 3, e: 'The «hard» branch is missing its closing «;;», so Bash reports a syntax error near «)».', fix: '  hard) echo "Depth 12" ;;' },
          { k: 'mc', q: 'Where are the captured groups from «=~» stored?', o: ['In the array BASH_REMATCH', 'In $1, $2 and so on', 'In the variable MATCH', 'They are printed automatically'], a: 0, e: '«BASH_REMATCH[1]» holds the first group, «[2]» the second, and so on.' }
        ]
      },
      {
        t: 'for loops',
        b: R`
A **loop** repeats commands. The «for» loop runs once for each word in a list:

~~~bash
for piece in king queen rook bishop knight pawn; do
  echo "Setting up the $piece"
done
~~~

The body sits between «do» and «done». On each turn, «piece» holds the next word.

### Where lists come from
~~~bash
for n in {1..8}; do printf "%s " "$n"; done; echo   # brace expansion: 1 2 3 ... 8
for f in {a..h}; do printf "%s " "$f"; done; echo   # letters too: a b c ... h
for file in *.txt; do echo "Text file: $file"; done  # every .txt file here
for arg in "$@"; do echo "Argument: $arg"; done      # every script argument
~~~

**Brace expansion** («{1..8}») generates a sequence before the loop starts. **Globbing** («*.txt») expands to matching file names. Both are covered more in the Bishop rank.

Note: if no file matches «*.txt», Bash leaves the pattern as it is, and the loop runs once with the literal text «*.txt». Check with «[[ -e $file ]] || continue» inside the loop, or turn on «shopt -s nullglob».

### The C-style for loop
When you need a counter, Bash also has an arithmetic loop:

~~~bash
for (( i = 1; i <= 3; i++ )); do
  echo "Round $i"
done
~~~

~~~text
Round 1
Round 2
Round 3
~~~

### Do not loop over ls
«for f in $(ls)» breaks names with spaces into pieces. Use a glob («for f in *») instead: Bash hands each name over whole.`,
        m: ['Forgetting «do» or «done», which gives «syntax error near unexpected token».', 'Looping over «$(ls)» or an unquoted variable. File names with spaces break into separate words.', 'Using a variable in a brace range: «{1..$n}» does not work because braces expand before variables. Use «for (( i=1; i<=n; i++ ))».', 'Forgetting that an unmatched glob stays literal, so the loop runs once with «*.txt».'],
        s: '«for name in list; do …; done» runs once per word. Lists come from words you type, brace expansion like «{1..8}», globs like «*.txt», or «"$@"». The C-style «for (( i=0; i<n; i++ ))» handles counters. Never loop over «$(ls)».',
        p: {
          task: 'Print the eight files of a chessboard as «a1 b1 … h1» on one line using a loop over «{a..h}», then use a C-style loop to print the ranks 8 down to 1.',
          code: R`for f in {a..h}; do
  printf "%s1 " "$f"
done
echo
for (( r = 8; r >= 1; r-- )); do
  echo "Rank $r"
done`
        },
        q: [
          { k: 'out', code: R`for p in K Q R; do
  echo "piece $p"
done`, o: ['piece K\npiece Q\npiece R', 'piece K Q R', 'piece p\npiece p\npiece p', 'K\nQ\nR'], a: 0, e: 'The body runs once for each word, with «p» set to that word.' },
          { k: 'out', code: R`for (( i = 0; i < 6; i += 2 )); do
  printf "%d " "$i"
done
echo`, o: ['0 2 4', '0 2 4 6', '2 4 6', '0 1 2 3 4 5'], a: 0, e: 'i takes 0, 2 and 4. At 6 the condition «i < 6» fails and the loop stops.' },
          { k: 'fill', q: 'Loop over the numbers 1 to 5 with brace expansion.', code: 'for n in ___; do echo "$n"; done', a: ['{1..5}', '1 2 3 4 5'], e: '«{1..5}» expands to «1 2 3 4 5».' },
          { k: 'mc', q: 'Why is «for f in $(ls)» a bad idea?', o: ['File names containing spaces are split into separate words', 'ls is too slow to run', 'It only lists hidden files', 'Bash does not allow $( ) in a for loop'], a: 0, e: 'Use a glob such as «for f in *» so each file name arrives whole.' },
          { k: 'bug', code: R`n=4
for i in {1..$n}; do
  echo "Move $i"
done`, a: 2, e: 'Brace expansion happens before variables are expanded, so this loops once with the text «{1..4}». Use a C-style loop.', fix: 'for (( i = 1; i <= n; i++ )); do' },
          { k: 'out', code: R`total=0
for n in 3 4 5; do
  (( total += n ))
done
echo "$total"`, o: ['12', '345', '5', '0'], a: 0, e: 'The loop adds 3, 4 and 5 to «total».' }
        ]
      },
      {
        t: 'while, until, break and continue',
        b: R`
### while: repeat as long as a command succeeds
«while» runs a command, and if it succeeds (status 0), runs the body and tries again:

~~~bash
count=3
while (( count > 0 )); do
  echo "$count..."
  (( count-- ))
done
echo "Go!"
~~~

~~~text
3...
2...
1...
Go!
~~~

«until» is the opposite: it repeats as long as the command *fails*. «until (( count == 0 ))» does the same job as the loop above.

### Reading a file line by line
This is the most common «while» loop in real scripts. Learn its exact shape:

~~~bash
while IFS= read -r line; do
  echo "Move: $line"
done < moves.txt
~~~

- «< moves.txt» after «done» feeds the file into the loop.
- «read -r» keeps backslashes; «IFS=» keeps leading and trailing spaces.
- «read» fails at the end of the file, which ends the loop.

### break and continue
- «break» leaves the loop at once.
- «continue» skips the rest of this turn and starts the next one.

~~~bash
for n in 1 2 3 4 5 6; do
  (( n % 2 == 0 )) && continue   # skip even numbers
  (( n > 4 )) && break           # stop after 4
  echo "$n"
done
~~~

~~~text
1
3
~~~

### Endless loops
«while true; do … done» runs forever until something inside calls «break» or «exit». Press Ctrl+C to stop a runaway loop.`,
        m: ['Forgetting to change the counter inside a «while» loop, so it never ends.', 'Writing «while read line» without «-r» and «IFS=», which silently changes backslashes and spaces.', 'Piping into a «while» loop («cat f | while read …») and expecting variables set inside to survive. The loop runs in a subshell (Bishop rank).', 'Mixing up the meanings: «while» repeats on success, «until» repeats on failure.'],
        s: '«while cmd; do …; done» repeats while the command succeeds; «until» repeats while it fails. Read files with «while IFS= read -r line; do …; done < file». «break» leaves a loop, «continue» skips to the next turn, and «while true» loops until a «break» or «exit».',
        p: {
          task: 'Write a guessing game: store a secret number, then loop with «while true», read a guess, print «higher» or «lower», and «break» when the guess is right.',
          code: R`#!/usr/bin/env bash
secret=7
while true; do
  read -r -p "Guess: " guess
  if (( guess < secret )); then echo "higher"
  elif (( guess > secret )); then echo "lower"
  else echo "Correct!"; break
  fi
done`
        },
        q: [
          { k: 'out', code: R`i=1
while (( i <= 4 )); do
  printf "%d " "$i"
  (( i *= 2 ))
done
echo`, o: ['1 2 4', '1 2 3 4', '1 2 4 8', '2 4'], a: 0, e: 'i goes 1, 2, 4, then 8, which fails the condition «i <= 4».' },
          { k: 'out', code: R`for n in 1 2 3 4 5; do
  (( n == 2 )) && continue
  (( n == 4 )) && break
  echo "$n"
done`, o: ['1\n3', '1\n3\n5', '1\n2\n3', '1'], a: 0, e: '2 is skipped by «continue», and the loop ends at 4 with «break».' },
          { k: 'fill', q: 'Leave the loop immediately.', code: R`while true; do
  ___
done`, a: ['break'], e: '«break» exits the nearest loop.' },
          { k: 'mc', q: 'When does an «until» loop stop?', o: ['When its command succeeds', 'When its command fails', 'After exactly 10 turns', 'Only when break is used'], a: 0, e: '«until» keeps going while the command fails and stops as soon as it succeeds.' },
          { k: 'bug', code: R`n=5
while (( n > 0 )); do
  echo "$n"
done
echo "Liftoff"`, a: 3, e: '«n» never changes, so the loop never ends. The body must count down.', fix: '  echo "$n"; (( n-- ))' },
          { k: 'out', code: R`n=0
until (( n >= 3 )); do
  (( n++ ))
done
echo "$n"`, o: ['3', '2', '4', '0'], a: 0, e: 'The loop adds one until «n >= 3» succeeds, which happens at 3.' }
        ]
      },
      {
        t: 'Functions and local variables',
        b: R`
A **function** is a named group of commands. Define it once, then call it like any other command:

~~~bash
greet() {
  echo "Hello, $1! You play $2."
}

greet "Ada" "white"     # Hello, Ada! You play white.
greet "Bobby" "black"   # Hello, Bobby! You play black.
~~~

Inside a function, «$1», «$2» and so on are the **function's** arguments, not the script's. «$#» is how many were given, and «"$@"» is all of them.

### Local variables
Variables in Bash are **global** by default, even inside functions. «local» keeps a variable inside the function, so it cannot clobber anything outside:

~~~bash
counter=10
bump() {
  local counter=1
  echo "inside: $counter"
}
bump
echo "outside: $counter"
~~~

~~~text
inside: 1
outside: 10
~~~

Make every variable in a function «local» unless you really want to change a global.

### Returning results
A Bash function has two ways to give something back:
- Its **exit status**, set with «return N» (0 to 255). Use it for yes/no answers.
- Its **output**. To get a value back, print it and capture it with «$( )».

~~~bash
is_even() {
  (( $1 % 2 == 0 ))         # the status of the last command is returned
}
square() {
  echo $(( $1 * $1 ))
}
if is_even 6; then echo "6 is even"; fi
area=$(square 8)
echo "Board area: $area"    # Board area: 64
~~~

Functions must be defined *before* the line that calls them runs, so put them near the top of your script.`,
        m: ['Trying to return text with «return "hello"». «return» only takes a number from 0 to 255; print text and capture it with «$( )».', 'Forgetting «local», so a function quietly overwrites a variable with the same name elsewhere.', 'Calling a function with brackets: «greet("Ada")» is a syntax error. Write «greet "Ada"».', 'Calling a function before the line that defines it has run.'],
        s: 'Define functions with «name() { …; }» and call them like commands with space-separated arguments, which appear inside as «$1», «$2», «"$@"». Use «local» for variables inside. Return success or failure with «return N» and return data by printing it and capturing with «$( )».',
        p: {
          task: 'Write a function «points» that takes a piece letter (P, N, B, R, Q) and prints its value (1, 3, 3, 5, 9). Use it to add up the material of «Q R R N P P».',
          code: R`#!/usr/bin/env bash
points() {
  case $1 in
    P) echo 1 ;;
    N|B) echo 3 ;;
    R) echo 5 ;;
    Q) echo 9 ;;
    *) echo 0 ;;
  esac
}
total=0
for p in Q R R N P P; do
  (( total += $(points "$p") ))
done
echo "Material: $total"`
        },
        q: [
          { k: 'out', code: R`x=1
f() {
  local x=2
  echo "$x"
}
f
echo "$x"`, o: ['2\n1', '2\n2', '1\n1', '1\n2'], a: 0, e: '«local» creates a separate «x» inside the function. The global «x» stays 1.' },
          { k: 'out', code: R`x=1
f() {
  x=2
}
f
echo "$x"`, o: ['2', '1', '(an empty line)', 'x'], a: 0, e: 'Without «local», the function changes the global variable.' },
          { k: 'out', code: R`double() {
  echo $(( $1 * 2 ))
}
r=$(double 21)
echo "r=$r"`, o: ['r=42', 'r=', 'r=21', '42\nr='], a: 0, e: 'The function prints 42, and «$( )» captures that output into «r».' },
          { k: 'fill', q: 'Keep «tmp» inside the function only.', code: R`f() {
  ___ tmp="scratch"
}`, a: ['local', 'declare'], e: '«local» (or «declare» inside a function) makes a function-scoped variable.' },
          { k: 'mc', q: 'What can a function\'s «return» give back?', o: ['An exit status from 0 to 255', 'Any string', 'An array', 'A floating-point number'], a: 0, e: '«return» sets the status only. Print data to return it.' },
          { k: 'bug', code: R`show() {
  echo "Move: $1"
}
show("e4")`, a: 4, e: 'Bash functions are called like commands, with arguments separated by spaces, not in brackets.', fix: 'show "e4"' }
        ]
      },
      {
        t: 'Exit status and exit codes',
        b: R`
You met exit status in the Pawn rank. Now you will use it on purpose, because **it is how shell programs talk to each other**: every command, function and script reports success (0) or failure (1 to 255).

### Setting the status of your script
«exit N» ends the script with status N. If you do not call it, the script's status is that of its last command.

~~~bash
#!/usr/bin/env bash
file=$1
if [[ ! -f $file ]]; then
  echo "error: $file not found" >&2   # >&2 sends the message to stderr
  exit 1
fi
echo "Processing $file"
exit 0
~~~

Error messages should go to **standard error** («>&2»), not normal output, so that someone piping your output into another program does not receive them as data.

### Checking status
~~~bash
if ! mkdir backups; then
  echo "could not create backups" >&2
  exit 1
fi

cp game.pgn archive/ && echo "copied" || echo "copy failed"

grep -q "e4" moves.txt
status=$?              # save it right away: the next command replaces $?
echo "grep said $status"
~~~

«!» flips a status: success becomes failure and failure becomes success.

### Common status codes
- 0: success
- 1: general failure
- 2: wrong usage (many tools, and Bash builtins, use 2 for bad arguments)
- 126: found but not executable
- 127: command not found
- 128 + N: killed by signal N (for example 130 after Ctrl+C, which is signal 2)

Some tools give extra meaning to their codes. «grep» returns 0 when it finds a match, 1 when it finds none, and 2 when something went wrong, such as an unreadable file.

### A small trap: «a && b || c» is not if-else
In «cmd && echo yes || echo no», if «echo yes» itself fails, «echo no» runs too. For real branching, use «if».`,
        m: ['Reading «$?» after an «echo» or test has already replaced it. Save it in a variable straight away.', 'Printing error messages to standard output instead of standard error with «>&2».', 'Using «exit» inside a function when you meant «return». «exit» ends the whole script.', 'Assuming every non-zero status means "error". For «grep», 1 simply means "no match".'],
        s: 'Every command returns a status: 0 success, 1–255 failure. «exit N» sets a script\'s status and «return N» a function\'s; «$?» holds the last one, so save it at once. Send error messages to stderr with «>&2», flip a status with «!», and remember 126, 127 and 128+N.',
        p: {
          task: 'Write «need.sh» that takes a command name as «$1» and checks it with «command -v». Print «found» and exit 0 if it exists; otherwise print an error to stderr and exit 1. Test it with «git» and «nosuchtool», checking «echo $?» each time.',
          code: R`#!/usr/bin/env bash
if command -v "$1" > /dev/null; then
  echo "found: $1"
  exit 0
else
  echo "missing: $1" >&2
  exit 1
fi`
        },
        q: [
          { k: 'out', code: R`check() {
  return 3
}
check
echo "status $?"`, o: ['status 3', 'status 0', 'status 1', '3'], a: 0, e: '«return 3» sets the function\'s status, which «$?» reports straight afterwards.' },
          { k: 'out', code: R`false
echo "first $?"
echo "second $?"`, o: ['first 1\nsecond 0', 'first 1\nsecond 1', 'first 0\nsecond 0', 'first 1\nsecond 2'], a: 0, e: 'The first «echo» succeeds, so by the second line «$?» is 0.' },
          { k: 'out', code: R`if ! false; then
  echo "flipped"
fi`, o: ['flipped', '(nothing)', 'false', 'error'], a: 0, e: '«!» turns the failure of «false» into success.' },
          { k: 'mc', q: 'Where should a script print its error messages?', o: ['To standard error, with >&2', 'To standard output, like everything else', 'Into a file called error.txt', 'Nowhere: exit codes are enough'], a: 0, e: 'stderr keeps errors out of the data stream that other programs read from stdout.' },
          { k: 'fill', q: 'End the script and report failure.', code: R`echo "config missing" >&2
___ 1`, a: ['exit'], e: '«exit 1» ends the script with status 1.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
grep -q "Kasparov" players.txt
echo "search finished"
if [[ $? -eq 0 ]]; then echo "found him"; fi`, a: 4, e: 'By line 4, «$?» is the status of «echo», which is always 0. Save the status right after «grep», or put «grep» directly in the «if».', fix: 'if grep -q "Kasparov" players.txt; then echo "found him"; fi' }
        ]
      },
      {
        t: 'Script arguments: $1, $@ and shift',
        b: R`
Scripts become useful when they take **arguments**: «./backup.sh games 7». Inside the script, Bash gives you **positional parameters**:

- «$0» the script's name
- «$1», «$2», … the arguments; from 10 onwards write «${"${"}10}»
- «$#» how many arguments there are
- «"$@"» all of them, each kept as a separate word
- «"$*"» all of them joined into one string

~~~bash
#!/usr/bin/env bash
# usage: ./match.sh WHITE BLACK [ROUNDS]
if (( $# < 2 )); then
  echo "usage: $0 WHITE BLACK [ROUNDS]" >&2
  exit 2
fi
white=$1
black=$2
rounds=${"${"}3:-1}          # use 1 if no third argument was given
echo "$white vs $black, $rounds round(s)"
~~~

~~~text
$ ./match.sh Ada Bobby
Ada vs Bobby, 1 round(s)
$ ./match.sh Ada
usage: ./match.sh WHITE BLACK [ROUNDS]
~~~

«${"${"}3:-1}» means "use «$3», or 1 if it is unset or empty". It is a **parameter expansion**, and you will meet many more in the Rook rank.

### "$@" versus $*
Always write «"$@"» with the quotes when passing arguments on. It keeps each argument exactly as given, spaces included:

~~~bash
set -- "Magnus Carlsen" "Hikaru Nakamura"   # set positional parameters by hand
for p in "$@"; do echo "[$p]"; done          # [Magnus Carlsen] [Hikaru Nakamura]
for p in $*; do echo "[$p]"; done            # four pieces: [Magnus] [Carlsen] ...
~~~

### shift: move along the arguments
«shift» throws away «$1» and moves everything down by one, so «$2» becomes «$1». It is handy for processing arguments one at a time:

~~~bash
while (( $# > 0 )); do
  echo "Processing $1"
  shift
done
~~~

«shift 2» drops two at once.`,
        m: ['Writing «$10» for the tenth argument. Bash reads it as «$1» followed by «0». Use «${10}».', 'Using «$@» or «$*» without quotes, which splits arguments containing spaces.', 'Not checking «$#», so a missing argument silently becomes an empty string.', 'Forgetting that «$0» is the script name, not the first argument.'],
        s: 'Positional parameters hold the arguments: «$0» the script name, «$1»… the values («${10}» from ten), «$#» the count. Pass them on with «"$@"» (quoted). «${1:-default}» fills in missing values, «shift» moves along the list, and «set --» sets the parameters by hand.',
        p: {
          task: 'Write «sum.sh» that adds up all its arguments with a «while» loop and «shift», printing a usage message to stderr and exiting 2 if no arguments are given.',
          code: R`#!/usr/bin/env bash
if (( $# == 0 )); then
  echo "usage: $0 NUMBER..." >&2
  exit 2
fi
total=0
while (( $# > 0 )); do
  (( total += $1 ))
  shift
done
echo "$total"`
        },
        q: [
          { k: 'out', code: R`set -- "a b" c
for x in "$@"; do
  echo "[$x]"
done`, o: ['[a b]\n[c]', '[a]\n[b]\n[c]', '[a b c]', '[a b]'], a: 0, e: 'Quoted «"$@"» keeps each argument whole, so there are two turns.' },
          { k: 'out', code: R`set -- e4 e5 Nf3
shift
echo "$# $1"`, o: ['2 e5', '3 e4', '2 e4', '3 e5'], a: 0, e: '«shift» drops «e4», leaving two arguments with «e5» first.' },
          { k: 'out', code: R`set -- Ada
echo "${"${"}1:-nobody} vs ${"${"}2:-nobody}"`, o: ['Ada vs nobody', 'Ada vs', 'nobody vs nobody', 'Ada vs Ada'], a: 0, e: '«$2» is unset, so «${2:-nobody}» falls back to «nobody».' },
          { k: 'fill', q: 'Print how many arguments the script received.', code: 'echo "Got ___ arguments"', a: ['$#', '${#}'], e: '«$#» is the number of positional parameters.' },
          { k: 'mc', q: 'Which form passes every argument on unchanged, spaces included?', o: ['«"$@"»', '«$*»', '«$@»', '«"$*"»'], a: 0, e: '«"$@"» expands to one word per argument. «"$*"» joins them into one word.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
# copy every file given on the command line into backup/
mkdir -p backup
for f in $@; do
  cp "$f" backup/
done`, a: 4, e: 'Unquoted «$@» splits a file name such as «my game.pgn» into two words. Quote it.', fix: 'for f in "$@"; do' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`x=""
if [[ -z $x ]]; then echo "empty"; else echo "set"; fi
x="0"
if [[ -n $x ]]; then echo "set"; else echo "empty"; fi`, o: ['empty\nset', 'empty\nempty', 'set\nset', 'set\nempty'], a: 0, e: '«-z» is true for an empty string, and «-n» is true for any non-empty string, even «0».' },
      { k: 'out', code: R`for w in pawn knight; do
  for n in 1 2; do
    printf "%s%d " "$w" "$n"
  done
done
echo`, o: ['pawn1 pawn2 knight1 knight2', 'pawn1 knight1 pawn2 knight2', 'pawn1 pawn2', 'pawn12 knight12'], a: 0, e: 'The inner loop runs fully for each turn of the outer loop.' },
      { k: 'out', code: R`f() {
  echo "result"
  return 1
}
out=$(f)
echo "$out $?"`, o: ['result 1', 'result 0', '1 result', 'result'], a: 0, e: 'The status of an assignment with «$( )» is the status of the command inside, so «$?» is 1.' },
      { k: 'out', code: R`count_args() {
  echo "$#"
}
count_args "a b" c
count_args "a b c"`, o: ['2\n1', '3\n3', '2\n3', '1\n1'], a: 0, e: 'Quoted text is one argument, so the first call gets 2 and the second gets 1.' },
      { k: 'out', code: R`n=10
case $n in
  [0-9]) echo "one digit" ;;
  [0-9][0-9]) echo "two digits" ;;
  *) echo "many" ;;
esac`, o: ['two digits', 'one digit', 'many', 'one digit\ntwo digits'], a: 0, e: '«10» is two characters, so only «[0-9][0-9]» matches it.' },
      { k: 'mc', q: 'Which loop is the right way to read a file line by line?', o: ['«while IFS= read -r line; do …; done < file»', '«for line in $(cat file); do …; done»', '«for line in file; do …; done»', '«while line in file; do …; done»'], a: 0, e: 'The «for $(cat)» form splits on every space, not just new lines.' },
      { k: 'mc', q: 'What does «${10}» mean in a script?', o: ['The tenth positional argument', 'The first argument followed by 0', 'The number 10', 'The last argument'], a: 0, e: 'Braces are required for positional parameters above 9.' },
      { k: 'mc', q: 'What does exit status 130 usually tell you?', o: ['The program was stopped by Ctrl+C (signal 2, 128 + 2)', 'The command was not found', 'The script succeeded', 'The file was not executable'], a: 0, e: 'Statuses above 128 mean "killed by signal N", where N is the status minus 128.' },
      { k: 'fill', q: 'Compare two numbers with arithmetic evaluation.', code: 'if ___ a > b )); then echo "a wins"; fi', a: ['(('], e: '«(( … ))» evaluates arithmetic and succeeds when the result is non-zero.' },
      { k: 'fill', q: 'Skip to the next turn of the loop.', code: R`for f in *; do
  [[ -d $f ]] && ___
  echo "$f"
done`, a: ['continue'], e: '«continue» jumps to the next item, skipping folders here.' },
      { k: 'bug', code: R`players=3
if [[ $players -eq 2 ]]
  echo "ready to play"
fi`, a: 2, e: 'The condition must be followed by «then». Without it Bash reports a syntax error at «fi».', fix: 'if [[ $players -eq 2 ]]; then' },
      { k: 'bug', code: R`log() {
  echo "[log] $1"
}
total=$(( 2 + 3 ))
log "total is $total
echo "done"`, a: 5, e: 'The closing quote is missing, so the string runs on into the next line and Bash reports an unexpected end of file.', fix: 'log "total is $total"' },
      { k: 'bug', code: R`#!/usr/bin/env bash
best=0
for score in 7 12 5; do
  if [[ $score > $best ]]; then best=$score; fi
done
echo "best: $best"`, a: 4, e: '«>» compares text: "7" sorts after "12", so the result is 7, not 12. Compare numbers with «(( ))» or «-gt».', fix: '  if (( score > best )); then best=$score; fi' }
    ]
  });
})();
