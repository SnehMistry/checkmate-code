/* Bash — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('bash', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Meet Bash: the shell and the terminal',
        b: R`
A **terminal** is a window where you type commands instead of clicking. The program that reads those commands and runs them is called a **shell**. **Bash** is the most widely used shell in the world.

Bash was written by Brian Fox for the GNU Project and released in 1989. Its name means **Bourne-Again SHell**: it replaced the older Bourne shell («sh»), written by Stephen Bourne at Bell Labs in the 1970s. Bash is both an interactive shell (you type, it answers) and a **scripting language** (you save commands in a file and run them all at once).

### Where is Bash used today?
- **Linux servers and the cloud.** Almost every Linux machine has Bash. System administrators and DevOps engineers use it every day.
- **Automation.** Build scripts, backups, deployment steps and CI pipelines (GitHub Actions runs «run:» steps with Bash on Linux runners).
- **Containers.** Docker entrypoint scripts and install scripts («curl … | bash») are usually shell.
- **Your own computer.** On macOS the default interactive shell has been **zsh** since 2019, but Bash is still installed. On Windows you can use Bash through **WSL** (Windows Subsystem for Linux) or **Git Bash**.

### Your first commands
Open a terminal. The text before your cursor (often ending in «$») is the **prompt**. Type a command and press Enter:

~~~bash
echo "Hello, World!"    # prints: Hello, World!
bash --version          # shows which Bash you have
~~~

~~~text
Hello, World!
GNU bash, version 5.2.21(1)-release (x86_64-pc-linux-gnu)
~~~

Linux usually has Bash 5. macOS still ships the very old **Bash 3.2** from 2006, for licence reasons. This course teaches modern Bash 5 and clearly labels anything that needs **bash 4+**.

### Your first script
A **script** is a text file full of commands. Save this as «hello.sh»:

~~~bash
#!/usr/bin/env bash
# hello.sh: my first script. Lines starting with # are comments.
echo "Hello, World!"
echo "Every grandmaster was once a pawn."
~~~

The first line, «#!/usr/bin/env bash», is called the **shebang**. It tells the system which program should run the file. Now make the file executable and run it:

~~~bash
chmod +x hello.sh   # give the file permission to run
./hello.sh          # run it: ./ means "in this folder"
bash hello.sh       # or hand the file to bash directly
~~~`,
        m: ['Typing «hello.sh» instead of «./hello.sh». The shell only searches the folders listed in «PATH» for commands, and the current folder is not one of them.', 'Forgetting «chmod +x», which gives «Permission denied» when you run «./hello.sh».', 'Putting the shebang anywhere except the very first line, or adding a space or blank line before it. Then it is just a comment.', 'Assuming every shell is Bash. zsh, sh and fish look similar but have different rules.'],
        s: 'Bash (Bourne-Again SHell, 1989) reads commands in a terminal and runs scripts. It is everywhere on Linux servers, in CI pipelines and in containers. A script starts with the shebang «#!/usr/bin/env bash», is made executable with «chmod +x», and is run with «./name.sh» or «bash name.sh».',
        p: {
          task: 'Create «intro.sh» that prints your name on one line and your favourite chess piece on the next. Make it executable and run it with «./intro.sh».',
          code: R`#!/usr/bin/env bash
# intro.sh
echo "My name is Ada"
echo "My favourite piece is the knight"`
        },
        q: [
          { k: 'mc', q: 'What does the name "Bash" stand for?', o: ['Bourne-Again SHell', 'Basic Shell', 'Binary Automated Shell', 'Bell Labs Shell'], a: 0, e: 'Bash is the Bourne-Again SHell, a pun on the Bourne shell it replaced.' },
          { k: 'mc', q: 'What is the shebang line for?', o: ['It tells the system which program should run the script', 'It marks the end of the script', 'It makes the script run faster', 'It turns off comments'], a: 0, e: '«#!/usr/bin/env bash» on the first line says "run this file with bash".' },
          { k: 'out', code: R`echo "Hello, World!"
echo "Bash"`, o: ['Hello, World!\nBash', 'Hello, World! Bash', '"Hello, World!"\nBash', 'Hello, World!'], a: 0, e: 'Each «echo» prints its text and then a new line. The quotes are not printed.' },
          { k: 'fill', q: 'Give the script «hello.sh» permission to run.', code: '___ +x hello.sh', a: ['chmod'], e: '«chmod +x» adds the execute permission.' },
          { k: 'mc', q: 'Which Bash version does macOS ship by default?', o: ['Bash 3.2, from 2006', 'Bash 5.2', 'Bash 4.4', 'macOS has no Bash at all'], a: 0, e: 'Apple stopped updating Bash at 3.2 for licence reasons and made zsh the default interactive shell.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
echo "Hello, World!
echo "Ready"`, a: 2, e: 'The quote on line 2 is never closed, so Bash reads on into the next line and reports an unexpected end of file.', fix: 'echo "Hello, World!"' }
        ]
      },
      {
        t: 'Commands, options and help',
        b: R`
Every command line has the same shape: the **command name**, then **arguments**, separated by spaces.

~~~bash
ls                 # list the files here
ls -l              # -l is an option: "long" format
ls -l -a /etc      # two options and one argument (a folder)
ls -la /etc        # short options can be joined
ls --all           # long options start with two dashes
~~~

An **option** (also called a flag) changes how a command behaves. Short options are one dash and one letter («-l»). Long options are two dashes and a word («--all»). Everything else is an ordinary argument, such as a file name.

### Where do commands come from?
Some commands are **builtins**, part of Bash itself («echo», «cd», «read»). Most are separate **programs** stored in folders such as «/usr/bin». Bash finds them by searching the folders listed in the «PATH» variable. «type» tells you which is which:

~~~bash
type echo      # echo is a shell builtin
type ls        # ls is /bin/ls
echo "$PATH"   # the folders Bash searches, separated by colons
~~~

### Getting help
- «man ls» opens the **manual page** for «ls». Use the arrow keys, «/word» to search, and «q» to quit.
- «ls --help» prints a short summary for most GNU tools (on macOS the BSD tools often do not support «--help»).
- «help cd» explains a Bash builtin, because builtins have no separate man page.

### Running several commands
~~~bash
echo "one"; echo "two"         # ; runs one after the other
mkdir games && cd games        # && runs the second only if the first worked
cd games || echo "no folder"   # || runs the second only if the first failed
~~~

Bash also remembers what you typed: press the up arrow for earlier commands, Tab to complete names, and Ctrl+C to stop a running command.`,
        m: ['Forgetting the space between a command and its argument: «ls-l» is looked up as a command called «ls-l».', 'Using «--help» on a builtin like «cd». Use «help cd» instead.', 'Expecting GNU options (such as «ls --color») to work on macOS, which uses BSD versions of many tools.', 'Using «;» where you meant «&&». With «;» the next command runs even if the first one failed.'],
        s: 'A command line is a command name followed by options («-l», «--all») and arguments, separated by spaces. Builtins live inside Bash; other commands are programs found through «PATH». Use «man», «--help» and «help» to learn about them, and join commands with «;», «&&» and «||».',
        p: {
          task: 'Use «type» to find out whether «echo», «cd», «pwd» and «ls» are builtins. Then read «man ls» and find the option that sorts files by size.',
          code: R`type echo
type cd
type pwd
type ls
man ls    # search with /size and press q to quit`
        },
        q: [
          { k: 'mc', q: 'In «ls -l /etc», what is «-l»?', o: ['An option (flag) that changes how ls behaves', 'The name of a folder', 'A second command', 'A comment'], a: 0, e: 'Arguments that start with a dash are options. «/etc» is the ordinary argument.' },
          { k: 'mc', q: 'How do you get help for the builtin «cd»?', o: ['«help cd»', '«cd --help» always works', '«man bash cd»', '«info builtin»'], a: 0, e: 'Builtins are part of Bash, so Bash\'s own «help» command explains them.' },
          { k: 'out', code: R`echo "one" && echo "two"
false && echo "three"
false || echo "four"`, o: ['one\ntwo\nfour', 'one\ntwo\nthree\nfour', 'one\ntwo', 'one\nfour'], a: 0, e: '«&&» runs the next command only after success, «||» only after failure. «false» always fails, so "three" is skipped and "four" is printed.' },
          { k: 'fill', q: 'Find out whether «echo» is a builtin or a program.', code: '___ echo', a: ['type', 'type -t', 'command -V'], e: '«type echo» prints «echo is a shell builtin».' },
          { k: 'bug', code: R`mkdir games
cd games || echo "could not enter games"
ls-la`, a: 3, e: 'There must be a space between the command and its options. «ls-la» is looked up as a command and is not found.', fix: 'ls -la' },
          { k: 'mc', q: 'Which variable holds the folders Bash searches for commands?', o: ['PATH', 'HOME', 'PWD', 'SHELL'], a: 0, e: '«PATH» is a colon-separated list of folders, such as «/usr/local/bin:/usr/bin:/bin».' }
        ]
      },
      {
        t: 'Printing with echo and printf',
        b: R`
### echo
«echo» prints its arguments separated by single spaces, then a new line.

~~~bash
echo Hello World            # Hello World
echo "e4" "e5"              # e4 e5
echo -n "No new line... "   # -n: do not end with a new line
echo "done"
~~~

«echo» is simple but has quirks. Whether it understands «\n» or «-e» depends on the shell and the system, so scripts that need exact output should use «printf».

### printf: exact output
«printf» takes a **format string** and then values. Placeholders in the format are replaced by the values, one by one:

- «%s» a string
- «%d» a whole number (integer)
- «%f» a decimal number; «%.2f» rounds to two places
- «%5s» pads to 5 characters; «%-5s» pads on the right
- «\n» a new line, «\t» a tab, «%%» a percent sign

~~~bash
printf "Hello, %s!\n" "Magnus"           # Hello, Magnus!
printf "%s has %d points\n" "Ada" 12     # Ada has 12 points
printf "%.2f%%\n" 66.666                 # 66.67%
printf "%03d\n" 7                        # 007
~~~

«printf» never adds a new line by itself: you write «\n» where you want one.

### A handy trick: the format repeats
If you give more values than placeholders, «printf» reuses the format until the values run out. That makes lists easy:

~~~bash
printf "%s\n" pawn knight bishop
printf "%-8s|%3d\n" rook 5 queen 9
~~~

~~~text
pawn
knight
bishop
rook    |  5
queen   |  9
~~~`,
        m: ['Forgetting «\\n» at the end of a «printf» format, so the prompt appears on the same line as your output.', 'Relying on «echo -e» or «\\n» inside «echo». Different systems treat them differently; use «printf» when backslashes matter.', 'Putting a variable inside the format string («printf "$msg"»). If the text contains «%», it is treated as a placeholder. Use «printf "%s\n" "$msg"».'],
        s: '«echo» prints its arguments joined by spaces plus a new line; «-n» drops the new line. «printf» gives exact control with a format string: «%s», «%d», «%.2f», widths like «%5s» and «%-5s», and «\\n» for new lines. Extra values make the format repeat.',
        p: {
          task: 'Use «printf» to print a small scoreboard: three players with their points, names left-aligned in 10 characters and points right-aligned in 4.',
          code: R`printf "%-10s%4d\n" "Ada" 12 "Bobby" 9 "Judit" 15`
        },
        q: [
          { k: 'out', code: R`printf "%s-%s\n" a b c d`, o: ['a-b\nc-d', 'a-b c d', 'a-b-c-d', 'a-b'], a: 0, e: 'There are two placeholders and four values, so the format is used twice.' },
          { k: 'out', code: R`echo -n "Check"
echo "mate"`, o: ['Checkmate', 'Check\nmate', 'Check mate', '-n Check\nmate'], a: 0, e: '«-n» stops echo from adding a new line, so the next output continues on the same line.' },
          { k: 'mc', q: 'Why do many experienced scripters prefer «printf» to «echo»?', o: ['Its behaviour is the same everywhere and gives exact control over formatting', 'It is the only command that can print variables', 'It is faster to type', 'echo cannot print numbers'], a: 0, e: '«echo» options and backslash handling vary between systems; «printf» is standardised by POSIX.' },
          { k: 'fill', q: 'Print 3.14159 rounded to two decimal places.', code: 'printf "%___\\n" 3.14159', a: ['.2f'], e: '«%.2f» prints a decimal number with two digits after the point: 3.14.' },
          { k: 'bug', code: R`name="Ada"
printf "Player: %s" "$name"
printf "Rating: %d\n" 1500`, a: 2, e: 'The first format has no «\\n», so both lines run together: «Player: AdaRating: 1500».', fix: 'printf "Player: %s\\n" "$name"' },
          { k: 'mc', q: 'What does «%-6s» do in a printf format?', o: ['Prints a string padded with spaces on the right to 6 characters', 'Prints a negative number', 'Removes 6 characters', 'Prints the string 6 times'], a: 0, e: 'A width pads the value; the minus sign left-aligns it, so padding goes on the right.' }
        ]
      },
      {
        t: 'Variables',
        b: R`
A **variable** is a name that holds a value. In Bash you create one with «=» and **no spaces** around it:

~~~bash
player="Magnus"
rating=2830
echo "$player is rated $rating"     # Magnus is rated 2830
piece="rook"
echo "Two ${"${"}piece}s left"           # Two rooks: braces mark where the name ends
~~~

To **use** a variable, put «$» in front of its name. Writing «${"${"}name}» with braces does the same thing and lets you put letters straight after it.

### Everything is a string
Bash variables hold text. «rating=2830» stores the four characters «2830». Bash only treats them as a number when you ask for arithmetic (next lesson).

### Rules and habits
- Names use letters, digits and underscores, and cannot start with a digit.
- Names are case-sensitive: «score» and «Score» are different.
- A variable you never set is simply **empty**. Bash does not complain (unless you turn on «set -u», which you will meet in Rook).
- Use lowercase names for your own variables. UPPERCASE names are used for **environment variables** such as «HOME», «PATH» and «USER», and you do not want to overwrite them by accident.

~~~bash
echo "Home: $HOME"           # e.g. Home: /home/ada
unset player                 # remove a variable
echo "[$player]"             # [] : it is now empty
readonly BOARD_SIZE=8        # cannot be changed later
BOARD_SIZE=9                 # bash: BOARD_SIZE: readonly variable
~~~

### Passing variables to programs
A normal variable is only visible inside the current shell. «export» makes it an **environment variable**, so programs you start can see it too:

~~~bash
export EDITOR="nano"         # child programs now see EDITOR
LANG=C sort names.txt        # set a variable for one command only
~~~`,
        m: ['Putting spaces around «=»: «name = "Ada"» runs a command called «name» with the arguments «=» and «Ada», giving «command not found».', 'Using «$» when assigning: «$name="Ada"» is wrong. Write «name="Ada"» and use «$name» only to read it.', 'Writing «$players» when you meant «${player}s». Bash reads the longest valid name, «players», which is empty.', 'Reusing uppercase names like «PATH» for your own data, which breaks command lookup.'],
        s: 'Create a variable with «name=value» (no spaces) and read it with «$name» or «${name}». Values are strings; unset variables are empty. Lowercase names are yours, UPPERCASE names are usually environment variables, and «export» passes a variable to child programs.',
        p: {
          task: 'Store an opening name and the number of moves in two variables, then print «The Italian Game takes 3 moves» using them. Add a line that prints your home folder from «HOME».',
          code: R`opening="Italian Game"
moves=3
echo "The $opening takes $moves moves"
echo "My home is $HOME"`
        },
        q: [
          { k: 'out', code: R`piece="knight"
echo "$piece"
echo "${"${"}piece}s"
echo "$pieces"`, o: ['knight\nknights', 'knight\nknights\nknights', 'knight\nknights\n$pieces', 'knight\n${piece}s\n'], a: 0, e: '«$pieces» is a different, unset variable, so the last echo prints an empty line. The checker ignores trailing blank lines.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
opening = "Sicilian"
echo "Playing the $opening"`, a: 2, e: 'Spaces around «=» make Bash run a command called «opening». Assignments must have no spaces.', fix: 'opening="Sicilian"' },
          { k: 'mc', q: 'What does Bash print for a variable that was never set?', o: ['Nothing: it expands to an empty string', 'An error and the script stops', 'The word null', 'The variable name'], a: 0, e: 'By default an unset variable is empty. «set -u» turns this into an error.' },
          { k: 'fill', q: 'Make «EDITOR» visible to programs started from this shell.', code: '___ EDITOR="nano"', a: ['export'], e: '«export» turns a shell variable into an environment variable.' },
          { k: 'mc', q: 'Why should you use lowercase names for your own variables?', o: ['Uppercase names are used by environment variables like PATH and HOME', 'Uppercase names are slower', 'Bash does not allow uppercase names', 'Lowercase names are automatically exported'], a: 0, e: 'Overwriting «PATH» by accident would stop Bash finding commands.' },
          { k: 'out', code: R`a="e"
b=4
echo "$a$b ${"${"}a}5"`, o: ['e4 e5', 'e 4 e5', '$a$b e5', 'e4 e 5'], a: 0, e: 'Variables can be placed right next to each other. «${a}5» uses braces so the 5 is not part of the name.' }
        ]
      },
      {
        t: 'Arithmetic and command substitution',
        b: R`
### Doing sums with $(( ))
Because variables hold text, Bash needs a special place for maths: **arithmetic expansion**, «$(( ... ))». Inside it, you can drop the «$» before variable names.

~~~bash
a=7
b=2
echo $(( a + b ))     # 9
echo $(( a - b ))     # 5
echo $(( a * b ))     # 14
echo $(( a / b ))     # 3   (whole numbers only: the fraction is dropped)
echo $(( a % b ))     # 1   (remainder)
echo $(( 2 ** 10 ))   # 1024 (power)
~~~

Bash arithmetic uses **whole numbers (integers) only**. «$(( 7 / 2.5 ))» is a syntax error. For decimals, hand the job to a tool such as «awk» (Bishop rank).

To change a variable, use «(( ... ))» without the dollar, or assign the result:

~~~bash
moves=0
(( moves++ ))            # add one
(( moves += 5 ))         # add five
total=$(( moves * 2 ))
echo "$moves $total"     # 6 12
~~~

### Command substitution with $( )
**Command substitution** runs a command and puts its output into your line. Write the command inside «$( ... )»:

~~~bash
today=$(date +%Y-%m-%d)
echo "Today is $today"            # Today is 2026-12-01 (for example)
files=$(ls | wc -l)
echo "This folder holds $files entries"
~~~

Trailing new lines in the output are removed, which is why the result fits neatly inside a sentence. You may also meet the old form with backticks, «${"`"}date${"`"}». It does the same job but is harder to read and to nest, so prefer «$( )».`,
        m: ['Writing «echo $a + $b» and expecting a sum. That just prints «7 + 2». Use «$(( a + b ))».', 'Expecting decimals: «$(( 10 / 4 ))» is 2, not 2.5.', 'Confusing «$( )» (run a command) with «$(( ))» (do arithmetic).', 'Adding spaces in an assignment from a substitution: «today = $(date)» fails just like any other assignment with spaces.'],
        s: '«$(( ))» does whole-number arithmetic with «+ - * / % **»; «(( ))» changes variables, for example «(( n++ ))». «$( command )» runs a command and inserts its output, with trailing new lines removed. Prefer «$( )» to old-style backticks.',
        p: {
          task: 'Write a script that stores the number of squares on one side of a chessboard (8), then prints the total number of squares and how many squares each player\'s pieces fill at the start (16).',
          code: R`side=8
echo "Squares: $(( side * side ))"
echo "Each player starts with $(( side * 2 )) pieces"`
        },
        q: [
          { k: 'out', code: R`x=17
echo $(( x / 5 ))
echo $(( x % 5 ))`, o: ['3\n2', '3.4\n2', '3\n3', '4\n2'], a: 0, e: 'Bash uses whole numbers: 17 / 5 is 3 with the fraction dropped, and the remainder is 2.' },
          { k: 'out', code: R`a=3
b=4
echo $a + $b
echo $(( a + b ))`, o: ['3 + 4\n7', '7\n7', '3 + 4\n3 + 4', '34\n7'], a: 0, e: 'Outside «$(( ))» the plus sign is just text. Inside it, Bash adds the numbers.' },
          { k: 'fill', q: 'Store the output of the «whoami» command in «me».', code: 'me=___(whoami)', a: ['$'], e: '«$(command)» is command substitution.' },
          { k: 'mc', q: 'What is «$(( 2 ** 3 ))»?', o: ['8', '6', '9', '23'], a: 0, e: '«**» is the power operator: 2 to the power 3 is 8.' },
          { k: 'bug', code: R`wins=5
losses=2
total = $(( wins + losses ))
echo "$total games"`, a: 3, e: 'An assignment must have no spaces around «=», even when the value is an arithmetic expansion.', fix: 'total=$(( wins + losses ))' },
          { k: 'out', code: R`n=5
(( n++ ))
(( n *= 2 ))
echo "$n"`, o: ['12', '11', '10', '6'], a: 0, e: '«n++» makes 6, then «n *= 2» makes 12.' }
        ]
      },
      {
        t: 'Quoting and word splitting',
        b: R`
Quoting is the most important skill in Bash. It decides which characters are special and how many arguments a command receives.

### Three kinds of quoting
- **Single quotes** «'...'» make everything literal. No «$», no escapes, nothing.
- **Double quotes** «"..."» keep the text together as one argument but still expand «$var», «$(command)» and «$((maths))».
- **Backslash** «\» makes the next single character literal.

~~~bash
name="Ada"
echo 'Hello $name'      # Hello $name
echo "Hello $name"      # Hello Ada
echo "Price: \$5"       # Price: $5
echo "She said \"hi\""  # She said "hi"
~~~

### Word splitting: why unquoted variables bite
When a variable is **not** in double quotes, Bash splits its value into separate words at spaces, tabs and new lines, and then expands wildcards like «*». This is called **word splitting** and **globbing**.

~~~bash
file="my games.txt"
touch $file        # WRONG: creates two files, "my" and "games.txt"
touch "$file"      # right: one file called "my games.txt"

msg="a    lot   of   space"
echo $msg          # a lot of space
echo "$msg"        # a    lot   of   space
~~~

The golden rule: **always put variables and command substitutions in double quotes**, like «"$file"» and «"$(date)"», unless you have a specific reason not to.

### ANSI-C quoting
«$'...'» understands escapes such as «\n» and «\t», which is handy for special characters:

~~~bash
tab=$'\t'
printf '%s\n' $'one\ttwo'
~~~`,
        m: ['Leaving variables unquoted: a file name with a space becomes two arguments.', 'Using single quotes when you want a variable expanded: «\'$HOME\'» stays as the literal text «$HOME».', 'Trying to put a single quote inside single quotes. It is impossible; end the string, write «\\\'», and start again, or use double quotes.', 'Quoting a wildcard you want expanded: «ls "*.txt"» looks for a file literally named «*.txt».'],
        s: 'Single quotes make text literal, double quotes keep text together but still expand «$», and a backslash escapes one character. Unquoted variables are split into words and their wildcards expanded, so quote every variable: «"$var"». «$\'...\'» understands escapes like «\\n».',
        p: {
          task: 'Store «My Opening Notes.txt» in a variable and create the file with «touch». Then run «ls» to check that only one file was created. Finally print the sentence «It costs $5» using double quotes.',
          code: R`file="My Opening Notes.txt"
touch "$file"
ls
echo "It costs \$5"`
        },
        q: [
          { k: 'out', code: R`x="a   b"
echo $x
echo "$x"`, o: ['a b\na   b', 'a   b\na   b', 'a b\na b', 'a   b\na b'], a: 0, e: 'Unquoted, «$x» is split into two words and echo joins them with one space. Quoted, the spaces are kept.' },
          { k: 'out', code: R`name="Judit"
echo 'Hi $name'
echo "Hi $name"`, o: ['Hi $name\nHi Judit', 'Hi Judit\nHi Judit', 'Hi $name\nHi $name', 'Hi Judit\nHi $name'], a: 0, e: 'Single quotes keep «$name» literal; double quotes expand it.' },
          { k: 'mc', q: 'Which quotes expand variables but keep the text as one argument?', o: ['Double quotes', 'Single quotes', 'Backticks', 'No quotes'], a: 0, e: 'Double quotes expand «$» but stop word splitting and globbing.' },
          { k: 'bug', code: R`report="final report.txt"
echo "Saving..."
touch $report
echo "Saved $report"`, a: 3, e: 'Unquoted, «$report» splits into «final» and «report.txt», creating two files.', fix: 'touch "$report"' },
          { k: 'fill', q: 'Print a literal dollar sign before 10, inside double quotes.', code: 'echo "Entry fee: ___10"', a: ['\\$'], e: 'A backslash makes the «$» literal inside double quotes.' },
          { k: 'out', code: R`count=$(printf 'a b c' | wc -w)
echo "Words: $(( count ))"`, o: ['Words: 3', 'Words: a b c', 'Words: 1', 'Words: 5'], a: 0, e: '«wc -w» counts 3 words. Using «$(( ))» also removes the leading spaces some versions of «wc» print.' }
        ]
      },
      {
        t: 'Files and folders',
        b: R`
The **file system** is a tree of folders (also called **directories**) that hold files. On Linux and macOS the very top is «/», the **root**.

### Where am I?
- «pwd» prints the **working directory**, the folder you are in.
- «ls» lists what is in it. «ls -la» shows details and hidden files (names starting with a dot).
- «cd folder» changes directory. «cd ..» goes up one level, «cd ~» or just «cd» goes home, «cd -» goes back to the previous folder.

~~~bash
pwd                 # /home/ada
cd /usr/bin
pwd                 # /usr/bin
cd ..
pwd                 # /usr
cd                  # home again
~~~

### Absolute and relative paths
- An **absolute path** starts at the root: «/home/ada/games/notes.txt».
- A **relative path** starts from where you are: «games/notes.txt».
- «.» means "this folder", «..» means "the parent folder" and «~» means your home folder.

### Making and changing things
~~~bash
mkdir games                  # make a folder
mkdir -p games/2026/blitz    # -p: make parents too, no error if it exists
touch games/notes.txt        # make an empty file (or update its time)
cp games/notes.txt backup.txt
mv backup.txt old-notes.txt  # move or rename
rm old-notes.txt             # delete a file: there is no recycle bin!
rm -r games/2026             # delete a folder and everything in it
cat games/notes.txt          # print a file
less games/notes.txt         # read a long file page by page (q quits)
head -n 5 games/notes.txt    # first 5 lines
tail -n 5 games/notes.txt    # last 5 lines
~~~

«rm» deletes immediately and permanently. Read every «rm -r» twice before pressing Enter, and never run «rm -rf» with a variable that might be empty.`,
        m: ['Running «rm -rf "$dir/"» when «dir» is empty. It becomes «rm -rf /». Check variables first, or use «"${dir:?}"», which stops the script if it is empty.', 'Forgetting «-p» with «mkdir» for nested folders, giving «No such file or directory».', 'Confusing «/» (the root) with «~» (your home folder).', 'Using «cd» inside a script and expecting your terminal to move too. A script runs in its own shell.'],
        s: 'The file system is a tree starting at «/». «pwd» shows where you are, «cd» moves, «ls» lists. Paths are absolute (start with «/») or relative, with «.», «..» and «~» as shortcuts. «mkdir -p», «touch», «cp», «mv», «rm» and «cat» create, copy, move, delete and show files, and «rm» has no undo.',
        p: {
          task: 'In a practice folder, create «club/players» and «club/games», add an empty «roster.txt» inside «players», copy it to «games», then list the whole tree with «ls -R club».',
          code: R`mkdir -p club/players club/games
touch club/players/roster.txt
cp club/players/roster.txt club/games/
ls -R club`
        },
        q: [
          { k: 'out', code: R`cd /usr/bin
cd ..
pwd`, o: ['/usr', '/usr/bin', '/', '..'], a: 0, e: '«cd ..» moves up one level from «/usr/bin» to «/usr».' },
          { k: 'mc', q: 'Which path is absolute?', o: ['«/home/ada/notes.txt»', '«notes.txt»', '«../notes.txt»', '«games/notes.txt»'], a: 0, e: 'Absolute paths start at the root, «/».' },
          { k: 'fill', q: 'Create «a/b/c» in one go, including the missing parent folders.', code: 'mkdir ___ a/b/c', a: ['-p', '--parents'], e: '«-p» creates parent folders as needed.' },
          { k: 'mc', q: 'What does «cd ..» do?', o: ['Moves to the parent folder', 'Moves to the home folder', 'Moves to the root folder', 'Lists hidden files'], a: 0, e: '«..» always means the folder one level up.' },
          { k: 'bug', code: R`cd ~
mkdir backups/2026/december
cp notes.txt backups/2026/december/
ls backups/2026/december`, a: 2, e: 'If «backups» does not exist yet, «mkdir» fails with «No such file or directory». «-p» creates the missing parent folders.', fix: 'mkdir -p backups/2026/december' },
          { k: 'out', code: R`cd /
cd usr
cd ../usr/bin
pwd`, o: ['/usr/bin', '/usr/usr/bin', '/bin', '/'], a: 0, e: 'From «/usr», «../usr/bin» goes up to «/» and back down to «/usr/bin».' }
        ]
      },
      {
        t: 'Reading input and error messages',
        b: R`
### Asking the user with read
«read» waits for a line of input and stores it in a variable:

~~~bash
#!/usr/bin/env bash
read -r -p "Your name: " name
read -r -p "Your rating: " rating
echo "Welcome, $name ($rating)"
~~~

- «-p "text"» shows a prompt.
- «-r» keeps backslashes as they are. Always use it unless you have a reason not to.
- Give several names and «read» splits the line into words: the last name gets whatever is left.

~~~bash
read -r first second rest <<< "e4 e5 Nf3 Nc6"
echo "$first"    # e4
echo "$second"   # e5
echo "$rest"     # Nf3 Nc6
~~~

(«<<<» feeds a string to a command as input. You will meet it properly in the Bishop rank.)

### Exit status: did it work?
Every command finishes with an **exit status**, a number from 0 to 255. **0 means success**; anything else means failure. «$?» holds the status of the last command.

~~~bash
true;  echo $?     # 0
false; echo $?     # 1
nosuchcmd; echo $? # 127 (command not found)
~~~

### Reading error messages
Bash errors tell you the script, the line and the problem. Read them carefully, left to right:

~~~text
./play.sh: line 4: pritn: command not found
./play.sh: line 7: cd: games: No such file or directory
bash: ./play.sh: Permission denied
./play.sh: line 9: syntax error near unexpected token ${"`"}fi'
~~~

- **command not found** (status 127): a typo, or the program is not installed or not on «PATH».
- **No such file or directory**: the path is wrong. Check it with «ls» and «pwd».
- **Permission denied** (status 126): the file is not executable («chmod +x») or you lack access.
- **syntax error near unexpected token**: a missing «then», «do», «fi», «done» or quote, often on a line *before* the one reported.`,
        m: ['Forgetting «-r» on «read», so backslashes in the input disappear.', 'Checking «$?» after another command has already run. «$?» is replaced after every command, even «echo».', 'Looking only at the reported line for a syntax error. The real mistake (an unclosed quote or missing «then») is often earlier.', 'Thinking an exit status of 1 means "true". In the shell, 0 is success and non-zero is failure.'],
        s: '«read -r -p "prompt" var» reads a line of input; several names split it into words. Every command has an exit status: 0 for success, non-zero for failure, stored in «$?». Error messages name the script, line and problem: 127 means command not found, 126 means it could not be run.',
        p: {
          task: 'Write «greet.sh» that asks for a name and a favourite opening, then prints a sentence using both. Next, misspell «echo» on purpose, run the script, and read the error message it gives.',
          code: R`#!/usr/bin/env bash
read -r -p "Name: " name
read -r -p "Favourite opening: " opening
echo "$name likes the $opening"`
        },
        q: [
          { k: 'out', code: R`read -r a b <<< "Nf3 Nc6 Bb5"
echo "$b"`, o: ['Nc6 Bb5', 'Nc6', 'Bb5', 'Nf3 Nc6 Bb5'], a: 0, e: 'With two names, «a» gets the first word and «b» gets everything that is left.' },
          { k: 'out', code: R`true
echo $?
false
echo $?`, o: ['0\n1', '1\n0', 'true\nfalse', '0\n0'], a: 0, e: 'In the shell, success is 0. «true» succeeds and «false» fails with status 1.' },
          { k: 'mc', q: 'What does exit status 127 usually mean?', o: ['Command not found', 'Permission denied', 'Success', 'Syntax error'], a: 0, e: '127 means Bash could not find the command. 126 means it was found but could not be executed.' },
          { k: 'fill', q: 'Read a line into «move» without treating backslashes specially.', code: 'read ___ move', a: ['-r'], e: '«read -r» keeps backslashes literally.' },
          { k: 'mc', q: 'Bash reports «syntax error near unexpected token `fi\'» on line 9. Where is the mistake most likely?', o: ['On or before line 9, for example a missing «then» or quote', 'Always exactly on line 9', 'After line 9', 'In a different file'], a: 0, e: 'Bash only notices the problem when it reaches «fi»; the cause is usually earlier.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
read -r -p "Your move: " move
ehco "You played $move"`, a: 3, e: '«ehco» is a typo, so Bash prints «ehco: command not found».', fix: 'echo "You played $move"' }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'Who wrote Bash, and for which project?', o: ['Brian Fox, for the GNU Project', 'Stephen Bourne, at Bell Labs', 'Linus Torvalds, for Linux', 'Bill Joy, for BSD'], a: 0, e: 'Brian Fox wrote Bash for GNU in 1989. Stephen Bourne wrote the original sh; Bill Joy wrote csh.' },
      { k: 'mc', q: 'Why do you type «./play.sh» rather than «play.sh»?', o: ['The current folder is not in PATH, so you must give the path', 'The dot makes the script run faster', 'It is required by the shebang', 'Without it the script runs in zsh'], a: 0, e: 'Bash looks for bare command names only in the PATH folders.' },
      { k: 'out', code: R`printf "%s|" a b c
echo`, o: ['a|b|c|', 'a|', 'a b c|', 'a|b|c'], a: 0, e: 'The format repeats for each value, and the final «echo» just adds a new line.' },
      { k: 'out', code: R`side=8
echo "$(( side * side )) squares"`, o: ['64 squares', '8 * 8 squares', 'side * side squares', '16 squares'], a: 0, e: '«$(( ))» does the arithmetic before echo runs.' },
      { k: 'out', code: R`x=$(printf 'Kasparov\n\n\n')
echo "[$x]"`, o: ['[Kasparov]', '[Kasparov\n\n\n]', '[]', '[Kasparov ]'], a: 0, e: 'Command substitution removes all trailing new lines from the output.' },
      { k: 'out', code: R`p="Q"
echo '$p' "$p" \$p`, o: ['$p Q $p', 'Q Q Q', '$p Q Q', 'Q $p $p'], a: 0, e: 'Single quotes and a backslash both stop expansion; double quotes allow it.' },
      { k: 'out', code: R`echo $(( 9 / 2 )) $(( -9 / 2 ))`, o: ['4 -4', '4.5 -4.5', '4 -5', '5 -5'], a: 0, e: 'Bash integer division throws away the fraction, rounding toward zero in both directions.' },
      { k: 'fill', q: 'Show the folder you are currently in.', code: '___', a: ['pwd', 'echo $PWD', 'echo "$PWD"'], e: '«pwd» prints the working directory.' },
      { k: 'fill', q: 'Make a variable that can never be changed.', code: '___ MAX_PLAYERS=2', a: ['readonly', 'declare -r'], e: '«readonly» (or «declare -r») locks a variable.' },
      { k: 'fill', q: 'Show a prompt before reading the input.', code: 'read -r ___ "Move: " move', a: ['-p'], e: '«-p» prints a prompt for «read».' },
      { k: 'bug', code: R`#!/usr/bin/env bash
dir="my games"
mkdir -p "$dir"
cd $dir
echo "Now in $(pwd)"`, a: 4, e: 'Without quotes, «$dir» splits into «my» and «games», so «cd» gets two arguments.', fix: 'cd "$dir"' },
      { k: 'bug', code: R`score=10
bonus=5
echo "Total: $score + $bonus"
echo "Done"`, a: 3, e: 'Plus signs are just text outside «$(( ))», so it prints «Total: 10 + 5».', fix: 'echo "Total: $(( score + bonus ))"' },
      { k: 'mc', q: 'Which command prints the manual page for «grep»?', o: ['«man grep»', '«help grep»', '«grep manual»', '«type grep»'], a: 0, e: '«man» shows manual pages for programs. «help» is only for Bash builtins.' },
      { k: 'mc', q: 'What happens with «rm notes.txt»?', o: ['The file is deleted permanently, with no recycle bin', 'The file moves to the trash', 'Bash asks for confirmation every time', 'The file is hidden'], a: 0, e: '«rm» deletes immediately. Be careful, especially with «rm -r».' }
    ]
  });
})();
