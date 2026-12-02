/* Bash — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('bash', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Indexed arrays',
        b: R`
A normal variable holds one string. An **array** holds a numbered list of strings. Arrays are the right way to store a list of file names or arguments, because each item keeps its spaces.

~~~bash
pieces=(king queen "light bishop" knight)
echo "${"${"}pieces[0]}"        # king       (counting starts at 0)
echo "${"${"}pieces[2]}"        # light bishop
echo "${"${"}#pieces[@]}"       # 4          (number of items)
pieces+=(rook)             # add to the end
pieces[1]="QUEEN"          # replace one item
~~~

The braces are required: «$pieces[1]» means «${"${"}pieces[0]}» followed by the text «[1]».

### Looping over an array
«"${"${"}arr[@]}"» (with the quotes) expands to every item as a separate word, exactly like «"$@"»:

~~~bash
openings=("Ruy Lopez" "Sicilian Defence" "Queen's Gambit")
for o in "${"${"}openings[@]}"; do
  echo "- $o"
done
for i in "${"${"}!openings[@]}"; do      # ${"${"}!arr[@]} gives the indexes
  echo "$i: ${"${"}openings[i]}"
done
~~~

~~~text
- Ruy Lopez
- Sicilian Defence
- Queen's Gambit
0: Ruy Lopez
1: Sicilian Defence
2: Queen's Gambit
~~~

### More array tricks
- «"${"${"}arr[@]:1:2}"» takes a slice: 2 items starting at index 1.
- «unset 'arr[1]'» removes one item. The other indexes do **not** move up, so arrays can have gaps.
- «"${"${"}arr[-1]}"» is the last item (**bash 4.3+**). In older Bash use «"${"${"}arr[${"${"}#arr[@]}-1]}"».
- Building a command in an array is the safe way to add optional arguments:

~~~bash
args=(--archive --verbose)
[[ $dry_run == yes ]] && args+=(--dry-run)
rsync "${"${"}args[@]}" games/ backup/
~~~

Bash 4 and newer also have **associative arrays** (keys that are strings). They are covered in the Queen rank.`,
        m: ['Writing «$arr» and expecting the whole array. It only gives the first item. Use «"${arr[@]}"».', 'Forgetting the quotes in «"${arr[@]}"», which splits items that contain spaces.', 'Using «${arr[*]}» to loop. Quoted, it joins all items into one string.', 'Assuming indexes close up after «unset». They do not; loop over «"${!arr[@]}"» if there may be gaps.'],
        s: 'Create arrays with «arr=(a b "c d")», read items with «${arr[i]}», count with «${#arr[@]}», append with «arr+=(x)» and loop with «for x in "${arr[@]}"». «${!arr[@]}» lists the indexes and «${arr[@]:start:count}» slices. Arrays are the safe way to hold lists with spaces.',
        p: {
          task: 'Store five players in an array (some with spaces in their names). Print how many there are, the first and the last, then print each one numbered from 1.',
          code: R`players=("Magnus Carlsen" "Ding Liren" "Alireza Firouzja" "Hou Yifan" "Judit Polgar")
echo "Count: ${"${"}#players[@]}"
echo "First: ${"${"}players[0]}"
echo "Last:  ${"${"}players[${"${"}#players[@]}-1]}"
for i in "${"${"}!players[@]}"; do
  echo "$(( i + 1 )). ${"${"}players[i]}"
done`
        },
        q: [
          { k: 'out', code: R`a=(e4 e5 Nf3)
echo "${"${"}a[1]} ${"${"}#a[@]}"`, o: ['e5 3', 'e4 3', 'e5 2', 'e4 e5 Nf3 3'], a: 0, e: 'Indexes start at 0, so «a[1]» is «e5», and there are 3 items.' },
          { k: 'out', code: R`a=("one two" three)
for x in "${"${"}a[@]}"; do echo "[$x]"; done
for x in ${"${"}a[@]}; do echo "<$x>"; done`, o: ['[one two]\n[three]\n<one>\n<two>\n<three>', '[one two]\n[three]\n<one two>\n<three>', '[one]\n[two]\n[three]\n<one>\n<two>\n<three>', '[one two three]\n<one two three>'], a: 0, e: 'Quoted «"${a[@]}"» keeps each item whole. Unquoted, the items are word-split again.' },
          { k: 'out', code: R`a=(a b c d e)
echo "${"${"}a[@]:1:3}"`, o: ['b c d', 'a b c', 'b c', 'c d e'], a: 0, e: 'The slice starts at index 1 and takes 3 items.' },
          { k: 'fill', q: 'Add «Qh5» to the end of the «moves» array.', code: 'moves___(Qh5)', a: ['+='], e: '«arr+=(item)» appends.' },
          { k: 'mc', q: 'What does «$arr» (with no index) give for an array?', o: ['Only the first item', 'All items joined with spaces', 'The number of items', 'An error'], a: 0, e: '«$arr» is the same as «${arr[0]}».' },
          { k: 'bug', code: R`files=("game 1.pgn" "game 2.pgn")
for f in ${"${"}files[@]}; do
  echo "Reading $f"
done`, a: 2, e: 'Without quotes each name is split at its space, giving four turns instead of two.', fix: 'for f in "${files[@]}"; do' }
        ]
      },
      {
        t: 'Redirection: stdin, stdout and stderr',
        b: R`
Every program starts with three open **streams**, each with a number called a **file descriptor**:

- **0 standard input** (stdin): where input comes from, normally the keyboard.
- **1 standard output** (stdout): normal results, normally the screen.
- **2 standard error** (stderr): error and progress messages, also the screen.

**Redirection** connects these streams to files instead.

~~~bash
echo "e4 e5" > game.txt        # > writes stdout to a file (replacing it)
echo "Nf3 Nc6" >> game.txt     # >> appends to the end
sort < names.txt               # < reads stdin from a file
ls /nope 2> errors.txt         # 2> sends stderr to a file
ls /nope 2> /dev/null          # /dev/null swallows anything written to it
~~~

### Both streams together
~~~bash
make > build.log 2>&1   # stdout to the file, then stderr to where stdout goes
make &> build.log       # Bash shortcut for the same thing
echo "warning!" >&2     # send this message to stderr
~~~

Order matters. «> file 2>&1» means "point stdout at the file, then point stderr at wherever stdout now points" (the file). «2>&1 > file» does it the other way round: stderr still goes to the screen.

### Protecting files
«>» empties a file before the command even starts. That is why «sort data.txt > data.txt» leaves you with an **empty** file: the shell truncates it before «sort» reads it. Write to a new file and rename it instead:

~~~bash
sort data.txt > data.sorted && mv data.sorted data.txt
set -o noclobber     # now > refuses to overwrite existing files
echo hi >| file.txt  # >| overrides noclobber deliberately
~~~

### Redirecting a whole block
You can redirect a group of commands, a loop or a function at once:

~~~bash
{
  echo "Report"
  date
  uptime
} > report.txt
~~~`,
        m: ['Writing «2>&1 > file» and expecting both streams in the file. Redirections run left to right, so put «> file» first.', 'Reading and writing the same file in one command («sort f > f»), which empties it.', 'Using «>» when you meant «>>» and wiping a log file.', 'Adding a space in «2 > file». That passes «2» as an argument and redirects stdout.'],
        s: 'Programs have stdin (0), stdout (1) and stderr (2). «>» writes, «>>» appends, «<» reads, «2>» redirects errors, «2>&1» joins stderr to stdout, «&>» is the Bash shortcut, and «/dev/null» discards output. Order matters, and «>» empties the file first.',
        p: {
          task: 'Run «ls» on one folder that exists and one that does not. Send the normal listing to «found.txt» and the error to «errors.txt». Then run it again so both go into «all.txt».',
          code: R`ls . /no/such/folder > found.txt 2> errors.txt
cat found.txt
cat errors.txt
ls . /no/such/folder > all.txt 2>&1`
        },
        q: [
          { k: 'out', code: R`{ echo "out"; echo "err" >&2; } 2> /dev/null`, o: ['out', 'out\nerr', 'err', '(nothing)'], a: 0, e: 'The message sent to stderr goes to /dev/null. Only stdout is shown.' },
          { k: 'out', code: R`f=$(mktemp)
echo "e4" > "$f"
echo "e5" >> "$f"
echo "d4" > "$f"
cat "$f"
rm "$f"`, o: ['d4', 'e4\ne5\nd4', 'e4\ne5', 'e5\nd4'], a: 0, e: 'The last «>» replaces the whole file, so only «d4» remains.' },
          { k: 'fill', q: 'Send stderr to the same place as stdout.', code: 'make > build.log ___', a: ['2>&1'], e: '«2>&1» points file descriptor 2 at wherever 1 currently goes.' },
          { k: 'mc', q: 'What is «/dev/null»?', o: ['A special file that throws away everything written to it', 'A folder for temporary files', 'The file where errors are logged', 'An empty variable'], a: 0, e: 'Writing to /dev/null discards the data; reading from it gives end-of-file at once.' },
          { k: 'mc', q: 'Why does «sort scores.txt > scores.txt» leave an empty file?', o: ['The shell empties the file for > before sort reads it', 'sort deletes its input', 'sort cannot read files', 'Bash forbids writing to the same name'], a: 0, e: 'Redirections are set up before the command runs. Write to a new file, then move it.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
log="build.log"
echo "Build started" > "$log"
make >> "$log" 2>&1
echo "Build finished" > "$log"`, a: 5, e: 'The single «>» replaces the log, wiping the earlier lines. Append with «>>».', fix: 'echo "Build finished" >> "$log"' }
        ]
      },
      {
        t: 'Pipes and subshells',
        b: R`
A **pipe** «|» connects the stdout of one command to the stdin of the next. This is the heart of the Unix philosophy: small tools that each do one thing, joined together.

~~~bash
cat games.txt | grep "1-0" | wc -l     # how many games did White win?
history | tail -n 20                   # your last 20 commands
ls -l | sort -k5 -n | tail -n 3        # the three biggest files here
~~~

All commands in a pipeline run **at the same time**, passing data along as it is produced, like pieces moving together in a combination.

«tee» copies its input to a file *and* to stdout, so you can save the middle of a pipeline:

~~~bash
./run-tests.sh 2>&1 | tee test.log | grep FAIL
~~~

### Pipeline status
A pipeline's exit status is the status of the **last** command. Earlier failures are hidden. The array «PIPESTATUS» holds all of them, and «set -o pipefail» makes the pipeline fail if any part fails (Rook rank):

~~~bash
false | true
echo "${"${"}PIPESTATUS[@]}"    # 1 0
~~~

### Subshells: the copy problem
Each part of a pipeline runs in a **subshell**, a copy of the shell. Changes to variables in a subshell vanish when it ends:

~~~bash
count=0
printf 'a\nb\nc\n' | while read -r line; do (( count++ )); done
echo "$count"     # 0 !  the loop ran in a subshell

count=0
while read -r line; do (( count++ )); done < <(printf 'a\nb\nc\n')
echo "$count"     # 3    process substitution keeps the loop in this shell
~~~

«< <(command)» is **process substitution**, explained fully in the Rook rank. Redirecting from a file («done < file») also avoids the problem.

Brackets «( … )» create a subshell on purpose, which is handy for changing directory without affecting the rest of the script:

~~~bash
(cd /tmp && ls)   # runs in a copy; afterwards you are still where you were
pwd
~~~`,
        m: ['Setting variables inside «… | while read» and expecting them afterwards. Use «done < file» or «done < <(cmd)».', 'Assuming a pipeline fails when an early command fails. Only the last status counts unless «pipefail» is on.', 'Writing «cat file | grep x» everywhere. It works, but «grep x file» does the same with one fewer process.', 'Confusing «|» (pipe output to a command) with «>» (write output to a file).'],
        s: '«a | b» feeds a\'s stdout into b\'s stdin, and all parts run at once. «tee» saves a copy midway. A pipeline\'s status is its last command\'s; «PIPESTATUS» holds them all. Pipeline parts and «( … )» run in subshells, so variable changes there are lost.',
        p: {
          task: 'Count how many lines of «/etc/passwd» (or any text file) contain the word «bash», first with a pipe through «wc -l», then with «grep -c» alone. Next, write a «while read» loop that counts lines and make sure the count survives after the loop.',
          code: R`grep "bash" /etc/passwd | wc -l
grep -c "bash" /etc/passwd
count=0
while IFS= read -r line; do (( count++ )); done < /etc/passwd
echo "Lines: $count"`
        },
        q: [
          { k: 'out', code: R`echo "e4" | read -r move
echo "[$move]"`, o: ['[]', '[e4]', '[move]', 'e4'], a: 0, e: '«read» runs in a subshell at the end of the pipe, so «move» is set only in that copy.' },
          { k: 'out', code: R`x=1
(x=2; echo "inside $x")
echo "outside $x"`, o: ['inside 2\noutside 1', 'inside 2\noutside 2', 'inside 1\noutside 1', 'outside 1'], a: 0, e: 'Brackets run commands in a subshell. Its change to «x» is thrown away.' },
          { k: 'out', code: R`true | false | true
echo "${"${"}PIPESTATUS[@]}"`, o: ['0 1 0', '0', '1', '0 0 0'], a: 0, e: '«PIPESTATUS» lists the status of every command in the last pipeline.' },
          { k: 'mc', q: 'Without «pipefail», what is the exit status of «false | true»?', o: ['0, the status of the last command', '1, because false failed', '2', 'It depends on the shell version'], a: 0, e: 'A pipeline reports only its last command\'s status by default.' },
          { k: 'fill', q: 'Save the output to «log.txt» and still show it on screen.', code: './build.sh | ___ log.txt', a: ['tee'], e: '«tee» writes its input to a file and to stdout.' },
          { k: 'bug', code: R`total=0
printf '3\n4\n5\n' | while read -r n; do
  (( total += n ))
done
echo "Total: $total"`, a: 2, e: 'The piped loop runs in a subshell, so «total» is still 0 afterwards. Feed the loop with process substitution instead.', fix: "while read -r n; do (( total += n )); done < <(printf '3\\n4\\n5\\n')" }
        ]
      },
      {
        t: 'Here-documents and here-strings',
        b: R`
### Here-documents
A **here-document** feeds several lines of text into a command's stdin, written right inside the script. It starts with «<<WORD» and ends at a line containing only «WORD»:

~~~bash
player="Ada"
cat <<EOF
Welcome to the club, $player!
Today's date: $(date +%F)
Board: $(( 8 * 8 )) squares
EOF
~~~

Variables, command substitutions and arithmetic are expanded, just like inside double quotes. The end word is often «EOF» but can be anything.

### Quoting the delimiter turns expansion off
If you quote the first delimiter («<<'EOF'»), the text is taken literally. That is perfect for writing out another script or a config file containing «$»:

~~~bash
cat > hello.sh <<'EOF'
#!/usr/bin/env bash
echo "Hello, $USER"
EOF
chmod +x hello.sh
~~~

### Indented here-documents
«<<-EOF» removes leading **tab** characters (not spaces) from each line, so you can indent the text inside a function. Many editors turn tabs into spaces, which silently breaks this, so use it with care.

### Here-strings
A **here-string** «<<<» feeds a single string (plus a new line) to a command:

~~~bash
tr 'a-z' 'A-Z' <<< "checkmate"           # CHECKMATE
read -r from to <<< "e2 e4"
echo "From $from to $to"                 # From e2 to e4
grep -c "x" <<< "Bxf7+"                  # 1
~~~

Here-strings are a Bash feature (not POSIX «sh»). They are a cleaner replacement for «echo "$s" | command» and, unlike a pipe, a «read» fed by «<<<» runs in the current shell, so its variables survive.`,
        m: ['Indenting the closing delimiter with spaces: «  EOF». The end line must contain only the word (or tabs with «<<-»).', 'Forgetting to quote the delimiter when the text contains «$» that should stay literal.', 'Expecting «<<-» to strip spaces. It only strips tabs.', 'Putting a space or other text after the closing «EOF», so Bash never sees the end and complains about end of file.'],
        s: 'A here-document «<<EOF … EOF» feeds lines into a command\'s stdin with expansions like double quotes; «<<\'EOF\'» keeps the text literal; «<<-» strips leading tabs. A here-string «<<< "text"» feeds one string, and keeps «read» in the current shell.',
        p: {
          task: 'Write a script that uses a here-document to create a «config.ini» file containing the player name from a variable and a literal line «path=$HOME/games» (the «$HOME» must stay as text). Print the file afterwards.',
          code: R`#!/usr/bin/env bash
name="Ada"
cat > config.ini <<EOF
[player]
name=$name
EOF
cat >> config.ini <<'EOF'
path=$HOME/games
EOF
cat config.ini`
        },
        q: [
          { k: 'out', code: R`p="Judit"
cat <<EOF
Hi $p
Total: $(( 2 + 3 ))
EOF`, o: ['Hi Judit\nTotal: 5', 'Hi $p\nTotal: $(( 2 + 3 ))', 'Hi Judit\nTotal: 2 + 3', 'Hi $p\nTotal: 5'], a: 0, e: 'An unquoted delimiter means variables and arithmetic are expanded.' },
          { k: 'out', code: R`p="Judit"
cat <<'EOF'
Hi $p
EOF`, o: ['Hi $p', 'Hi Judit', 'Hi', "Hi 'Judit'"], a: 0, e: 'Quoting the delimiter turns off all expansion inside the here-document.' },
          { k: 'out', code: R`read -r a b <<< "Nf3 Nc6"
echo "$b $a"`, o: ['Nc6 Nf3', 'Nf3 Nc6', 'Nc6', '(an empty line)'], a: 0, e: 'The here-string feeds «read» in the current shell, so both variables keep their values.' },
          { k: 'fill', q: 'Feed the string to «wc -c» as a here-string.', code: 'wc -c ___ "e4"', a: ['<<<'], e: '«<<<» is the here-string operator.' },
          { k: 'mc', q: 'What does «<<-EOF» do differently from «<<EOF»?', o: ['It strips leading tab characters from each line', 'It strips all spaces', 'It turns off variable expansion', 'It appends to a file'], a: 0, e: '«<<-» removes leading tabs so the text can be indented. Quoting the word turns off expansion.' },
          { k: 'bug', code: R`cat <<EOF
Server: chess.example.com
Port: 8080
EOF.`, a: 4, e: 'The end line must be exactly «EOF». «EOF.» does not match, so the here-document never ends.', fix: 'EOF' }
        ]
      },
      {
        t: 'Text tools: grep, cut, sort, uniq and wc',
        b: R`
Bash itself is slow at handling text, but it is brilliant at **combining** fast specialist tools. These are the ones you will use every day.

### grep: find lines
~~~bash
grep "Carlsen" games.txt        # lines containing Carlsen
grep -i "carlsen" games.txt     # -i: ignore case
grep -v "^#" config.txt         # -v: lines that do NOT match (skip comments)
grep -c "1-0" games.txt         # -c: count matching lines
grep -n "draw" games.txt        # -n: show line numbers
grep -r "TODO" src/             # -r: search a whole folder
grep -E "^(e4|d4)" moves.txt    # -E: extended regular expressions
grep -o "[KQRBN][a-h][1-8]" game.pgn   # -o: print only the matching part
~~~

A **regular expression** (regex) describes a text pattern: «^» start of line, «$» end of line, «.» any character, «[a-h]» one character from a range, «*» zero or more of the previous item, «+» one or more (with «-E»).

### cut, sort, uniq, wc and tr
~~~bash
cut -d',' -f2 results.csv        # field 2 of each line, fields split by commas
cut -c1-3 moves.txt              # characters 1 to 3
sort names.txt                   # alphabetical
sort -n scores.txt               # numeric (so 9 comes before 10)
sort -rn scores.txt | head -n 3  # top three
sort -t',' -k3 -n results.csv    # sort by field 3, comma-separated
sort -u names.txt                # sort and remove duplicates
uniq -c                          # count runs of identical lines (sort first!)
wc -l file.txt                   # count lines (-w words, -c bytes)
tr 'a-z' 'A-Z'                   # translate characters
tr -d '\r'                       # delete characters (here, Windows line endings)
~~~

### Putting it together
The classic "top N" pipeline counts how often each value appears:

~~~bash
cut -d',' -f1 results.csv | sort | uniq -c | sort -rn | head -n 5
~~~

Read it left to right: take the first column, sort so equal names sit together, count each run, sort by the count (highest first), keep five.

**Remember:** «uniq» only removes **adjacent** duplicates, so it almost always follows «sort».`,
        m: ['Using «uniq» on unsorted input. It only merges neighbouring lines, so sort first.', 'Using plain «sort» on numbers: «10» sorts before «9». Use «sort -n».', 'Forgetting «-E» and wondering why «+» or «|» in a grep pattern do not work.', 'Parsing «wc -l» output by eye in scripts: some versions pad it with spaces. Use «$(( $(wc -l < file) ))» or «awk» if you need a clean number.'],
        s: '«grep» finds lines («-i», «-v», «-c», «-n», «-r», «-E», «-o»); «cut» picks fields or characters; «sort» orders lines («-n», «-r», «-u», «-k», «-t»); «uniq» merges adjacent duplicates (sort first); «wc» counts; «tr» translates characters. Pipelines of these tools solve most text jobs.',
        p: {
          task: 'Create a small «results.csv» with lines like «Ada,win» and «Bobby,loss». Use a pipeline to print each player with their number of wins, most wins first.',
          code: R`cat > results.csv <<'EOF'
Ada,win
Bobby,loss
Ada,win
Judit,win
Bobby,win
Ada,draw
EOF
grep ",win$" results.csv | cut -d',' -f1 | sort | uniq -c | sort -rn`
        },
        q: [
          { k: 'out', code: R`printf '10\n9\n100\n' | sort
echo "--"
printf '10\n9\n100\n' | sort -n`, o: ['10\n100\n9\n--\n9\n10\n100', '9\n10\n100\n--\n9\n10\n100', '10\n100\n9\n--\n10\n100\n9', '100\n10\n9\n--\n9\n10\n100'], a: 0, e: 'Plain «sort» compares text, character by character. «sort -n» compares numbers.' },
          { k: 'out', code: R`printf 'b\na\nb\nb\n' | uniq`, o: ['b\na\nb', 'b\na', 'a\nb', 'b\na\nb\nb'], a: 0, e: '«uniq» only merges neighbouring duplicates. The first «b» is not next to the last two.' },
          { k: 'out', code: R`echo "Ada,1850,London" | cut -d',' -f2`, o: ['1850', 'Ada', 'London', 'Ada,1850'], a: 0, e: '«-d,» splits on commas and «-f2» picks the second field.' },
          { k: 'out', code: R`printf 'e4\n# comment\nd4\n' | grep -v '^#'`, o: ['e4\nd4', '# comment', 'e4\n# comment\nd4', 'e4'], a: 0, e: '«-v» prints the lines that do not match. «^#» matches lines starting with «#».' },
          { k: 'fill', q: 'Count how many lines of «games.txt» contain «1-0».', code: 'grep ___ "1-0" games.txt', a: ['-c', '--count'], e: '«grep -c» prints the number of matching lines.' },
          { k: 'mc', q: 'Why is «sort» placed before «uniq -c» in most pipelines?', o: ['uniq only merges adjacent identical lines', 'uniq refuses unsorted input', 'sort makes uniq faster but changes nothing else', 'uniq -c needs numbers'], a: 0, e: 'Sorting groups equal lines together so «uniq» can count each group once.' },
          { k: 'bug', code: R`# show the 3 highest scores
cut -d',' -f2 scores.csv | sort -r | head -n 3`, a: 2, e: 'Without «-n», «sort» compares text, so «9» would rank above «10». Use a numeric reverse sort.', fix: "cut -d',' -f2 scores.csv | sort -rn | head -n 3" }
        ]
      },
      {
        t: 'sed and awk essentials',
        b: R`
### sed: the stream editor
«sed» edits text as it flows past, line by line. Its most famous command is **substitute**: «s/old/new/».

~~~bash
echo "e4 e5 e6" | sed 's/e/E/'       # E4 e5 e6   (first match on each line)
echo "e4 e5 e6" | sed 's/e/E/g'      # E4 E5 E6   (g: every match)
sed -n '5p' file.txt                 # print only line 5
sed '/^#/d' config.txt               # delete comment lines
sed -E 's/([a-h])([1-8])/\2\1/' <<< "e4"   # 4e   (-E: extended regex, \1 \2 groups)
sed 's|/usr/local|/opt|' paths.txt   # any character can be the separator
~~~

**Editing a file in place** differs between systems. GNU «sed» (Linux) uses «sed -i 's/a/b/' file»; BSD «sed» (macOS) needs «sed -i '' 's/a/b/' file». The form «sed -i.bak 's/a/b/' file», which keeps a backup, works on both.

### awk: a tiny language for columns
«awk» splits each line into **fields**: «$1», «$2», …, «$NF» (the last), with «NF» the number of fields and «NR» the line number. A program is a list of «pattern { action }» pairs:

~~~bash
awk '{ print $1 }' games.txt                  # first column
awk -F',' '{ print $2, $1 }' players.csv      # -F sets the separator
awk '$3 > 2700 { print $1 }' ratings.txt      # only rows where field 3 > 2700
awk 'NR > 1' data.csv                         # skip the header line
awk '{ sum += $2 } END { print sum }' scores  # add up a column
awk '{ printf "%-10s %5.1f\n", $1, $2 / 10 }' # awk can do decimals!
~~~

~~~text
$ printf 'Ada 12\nBobby 9\nJudit 15\n' | awk '{ sum += $2 } END { print "Total:", sum, "Average:", sum/NR }'
Total: 36 Average: 12
~~~

### Which tool when?
- Find lines: «grep».
- Replace text: «sed».
- Work with columns, totals or decimals: «awk».
- Anything with real logic, nested data or JSON: switch to a proper language (or «jq» for JSON).

Always put «sed» and «awk» programs in **single quotes**, so Bash does not expand their «$» signs.`,
        m: ['Using double quotes around an awk program: Bash replaces «$1» with the script\'s own first argument before awk sees it.', 'Forgetting the «g» flag and replacing only the first match on each line.', 'Using «sed -i» without a backup suffix in a script meant for both Linux and macOS.', 'Doing decimal maths in Bash instead of handing it to «awk».'],
        s: '«sed \'s/old/new/g\'» substitutes text; «-n \'Np\'» prints a line, «/re/d» deletes lines, «-E» enables extended regex. In-place editing differs between GNU and BSD; «-i.bak» works on both. «awk» splits lines into fields «$1…$NF» with «NR» and «NF», runs «pattern { action }» rules, can sum in «END» and does decimal maths.',
        p: {
          task: 'Given lines of «name rating» text, use awk to print only players rated above 2000, then print the average rating of everyone with one decimal place. Finally use sed to replace every space with a comma.',
          code: R`data='Ada 1850
Bobby 2785
Judit 2735
Max 1990'
awk '$2 > 2000 { print $1 }' <<< "$data"
awk '{ s += $2 } END { printf "%.1f\n", s / NR }' <<< "$data"
sed 's/ /,/g' <<< "$data"`
        },
        q: [
          { k: 'out', code: R`echo "a-b-c" | sed 's/-/+/'
echo "a-b-c" | sed 's/-/+/g'`, o: ['a+b-c\na+b+c', 'a+b+c\na+b+c', 'a+b-c\na+b-c', 'a-b-c\na+b+c'], a: 0, e: 'Without «g» only the first match on the line is replaced.' },
          { k: 'out', code: R`printf 'Ada 3\nBob 4\n' | awk '{ s += $2 } END { print s }'`, o: ['7', '34', 'Ada Bob', '3\n4'], a: 0, e: 'awk adds field 2 of each line to «s» and prints it once at the end.' },
          { k: 'out', code: R`echo "Carlsen Magnus 2830" | awk '{ print $NF, $1 }'`, o: ['2830 Carlsen', 'Carlsen 2830', '3 Carlsen', '2830Carlsen'], a: 0, e: '«$NF» is the last field. A comma in «print» puts a space between values.' },
          { k: 'out', code: R`printf 'a\nb\nc\n' | sed -n '2p'`, o: ['b', 'a\nb\nc', 'a\nc', '2'], a: 0, e: '«-n» turns off automatic printing, and «2p» prints line 2 only.' },
          { k: 'fill', q: 'Make awk split fields on colons.', code: "awk ___':' '{ print $1 }' /etc/passwd", a: ['-F'], e: '«-F» sets the field separator.' },
          { k: 'mc', q: 'Which tool is the best fit for "average of column 3, to two decimal places"?', o: ['awk', 'grep', 'tr', 'Bash $(( ))'], a: 0, e: 'awk handles columns and decimals. Bash arithmetic is integer only.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
# print the second column of the file given as $1
awk "{ print $2 }" "$1"`, a: 3, e: 'In double quotes Bash expands «$2» (the script\'s second argument, probably empty) before awk runs, so awk prints whole lines. Use single quotes.', fix: "awk '{ print $2 }' \"$1\"" }
        ]
      },
      {
        t: 'Globbing and brace expansion',
        b: R`
### Globbing: wildcards for file names
Before running a command, Bash replaces **glob patterns** with the matching file names:

- «*» any text (including none)
- «?» exactly one character
- «[abc]» one of these characters; «[0-9]» a range; «[!0-9]» anything but a digit

~~~bash
ls *.pgn           # all PGN files
rm game-?.pgn      # game-1.pgn … game-9.pgn, but not game-10.pgn
cp [A-C]*.txt archive/
echo *             # a quick way to list the current folder
~~~

The **command never sees the star**. Bash expands it first and passes the names, sorted alphabetically. Some details to know:

- «*» does not match names starting with a dot (hidden files) unless you write «.*» or turn on «shopt -s dotglob».
- If nothing matches, the pattern is left as it is. «shopt -s nullglob» makes it vanish instead, and «shopt -s failglob» makes it an error.
- «**» matches folders recursively after «shopt -s globstar» (**bash 4+**): «for f in **/*.sh».
- With «shopt -s extglob», extra patterns appear: «!(*.bak)» everything except backups, «+(a|b)» one or more.

Globs also work in «case» and on the right side of «==» inside «[[ ]]», without touching the file system.

### Brace expansion: generating words
**Brace expansion** creates text, whether or not files exist. It happens before any other expansion:

~~~bash
echo {a,b,c}.txt            # a.txt b.txt c.txt
echo {1..5}                 # 1 2 3 4 5
echo {e..a}                 # e d c b a
echo {a,b}{1,2}             # a1 a2 b1 b2
mkdir -p project/{src,tests,docs}
cp config.ini{,.bak}        # cp config.ini config.ini.bak
echo {1..10..3}             # 1 4 7 10  (step: bash 4+)
echo {01..03}               # 01 02 03  (zero padding: bash 4+)
~~~

The «cp file{,.bak}» trick is a favourite: the empty first choice gives the original name, the second adds «.bak».`,
        m: ['Quoting a glob you want expanded: «"*.txt"» is the literal text «*.txt».', 'Leaving a glob in a variable unquoted by accident, so text like «*» in user input expands to file names.', 'Expecting «*» to include hidden files.', 'Using variables inside braces: «{1..$n}» does not work, because brace expansion happens first.'],
        s: 'Globs («*», «?», «[…]») expand to sorted matching file names before the command runs; hidden files are skipped and unmatched patterns stay literal unless «nullglob» is set. «globstar» («**», bash 4+) and «extglob» add more patterns. Brace expansion («{a,b}», «{1..5}») generates words and happens before variables are expanded.',
        p: {
          task: 'In an empty practice folder, use brace expansion to create «round1.pgn» to «round5.pgn» and «notes.txt», then use globs to list only the PGN files, only rounds 1 to 3, and everything except «notes.txt».',
          code: R`touch round{1..5}.pgn notes.txt
echo *.pgn
echo round[1-3].pgn
shopt -s extglob
echo !(notes.txt)`
        },
        q: [
          { k: 'out', code: R`echo {K,Q}{a,b}`, o: ['Ka Kb Qa Qb', 'Ka Qb', 'KQab', 'Ka Qa Kb Qb'], a: 0, e: 'Each choice from the first brace is combined with each choice from the second, left to right.' },
          { k: 'out', code: R`echo pre{,fix,view}`, o: ['pre prefix preview', 'prefix preview', 'pre{,fix,view}', 'pre fix view'], a: 0, e: 'The empty first choice produces the plain «pre».' },
          { k: 'out', code: R`f="game-7.pgn"
case $f in
  game-?.pgn) echo "single digit" ;;
  *) echo "other" ;;
esac
[[ $f == *.txt ]] && echo "text" || echo "not text"`, o: ['single digit\nnot text', 'other\nnot text', 'single digit\ntext', 'other\ntext'], a: 0, e: '«?» matches exactly one character, here «7». The name does not end in «.txt».' },
          { k: 'out', code: R`cd "$(mktemp -d)" || exit
touch b.txt a.txt c.log
echo *.txt
echo *.md`, o: ['a.txt b.txt\n*.md', 'b.txt a.txt\n*.md', 'a.txt b.txt', 'a.txt b.txt c.log\n*.md'], a: 0, e: 'Matches are sorted alphabetically. With no match and no «nullglob», the pattern stays as literal text.' },
          { k: 'fill', q: 'Make unmatched globs expand to nothing.', code: 'shopt -s ___', a: ['nullglob'], e: '«nullglob» removes patterns that match no files.' },
          { k: 'mc', q: 'Which of these needs Bash 4 or newer?', o: ['«**» with globstar', '«*.txt»', '«{a,b}»', '«[0-9]»'], a: 0, e: '«globstar» arrived in Bash 4.0. The others work in Bash 3.2 too.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
# back up every log file
mkdir -p old
for f in "*.log"; do
  mv "$f" old/
done`, a: 4, e: 'The quotes make «*.log» literal text, so the loop tries to move a file literally named «*.log». Leave the glob unquoted.', fix: 'for f in *.log; do' }
        ]
      },
      {
        t: 'Debugging: set -x, bash -n and ShellCheck',
        b: R`
### Check the syntax without running
«bash -n script.sh» reads the whole script and reports syntax errors, but runs nothing. It is a safe first check for scripts that delete or deploy things.

### Trace every command with set -x
«set -x» (xtrace) prints each command **after expansion**, prefixed with «+», just before it runs. It goes to stderr, so it does not mix with your data:

~~~bash
#!/usr/bin/env bash
set -x
file="my game.pgn"
cp $file backup/
set +x            # turn tracing off again
~~~

~~~text
+ file='my game.pgn'
+ cp my game.pgn backup/
cp: cannot stat 'my': No such file or directory
cp: cannot stat 'game.pgn': No such file or directory
+ set +x
~~~

The trace shows «cp» receiving three arguments, so you can *see* the missing quotes. You can also trace a whole script without editing it: «bash -x script.sh».

Make the trace even more useful by including the line number:

~~~bash
export PS4='+ ${"${"}BASH_SOURCE}:${"${"}LINENO}: '
bash -x deploy.sh
~~~

### ShellCheck: a linter for shell scripts
**ShellCheck** is the standard static analysis tool for shell scripts. It finds bugs before you run anything. Install it with your package manager («apt install shellcheck», «brew install shellcheck») or try it at shellcheck.net.

~~~bash
shellcheck backup.sh
~~~

~~~text
In backup.sh line 4:
cp $file backup/
   ^---^ SC2086 (info): Double quote to prevent globbing and word splitting.
~~~

Every warning has a code with a wiki page explaining it. Common ones:
- **SC2086**: unquoted variable.
- **SC2164**: «cd» without «|| exit», so the script carries on in the wrong folder.
- **SC2181**: checking «$?» indirectly instead of «if command».
- **SC2034**: a variable that is set but never used (often a typo).

Run ShellCheck on every script you write. It teaches you Bash while it checks.

### Old-fashioned debugging
Printing values still works. Send debug messages to stderr so they never pollute real output: «echo "DEBUG: count=$count" >&2».`,
        m: ['Leaving «set -x» on in a script that handles passwords or tokens; the trace prints them.', 'Ignoring ShellCheck warnings because "it works on my machine". Most warnings are about inputs you have not tried yet, like names with spaces.', 'Printing debug messages to stdout, which corrupts output that another program reads.', 'Running a dangerous script to "see what happens" instead of checking it with «bash -n» and ShellCheck first.'],
        s: '«bash -n» checks syntax without running. «set -x» or «bash -x» traces each expanded command to stderr; «set +x» stops it, and «PS4» can add line numbers. ShellCheck finds real bugs (SC2086 unquoted variables, SC2164 unchecked «cd») and explains each one. Send debug prints to stderr.',
        p: {
          task: 'Write a short script with three deliberate mistakes: an unquoted variable holding a name with a space, a «cd» without «|| exit», and a variable that is set but never used. Run it with «bash -x» to watch the trace, then run ShellCheck on it and fix every warning.',
          code: R`#!/usr/bin/env bash
name="my notes.txt"
unused="oops"
cd games
touch $name`
        },
        q: [
          { k: 'mc', q: 'What does «bash -n script.sh» do?', o: ['Checks the syntax without running any commands', 'Runs the script without printing anything', 'Runs the script with no arguments', 'Creates a new script'], a: 0, e: '«-n» (noexec) reads commands but does not execute them.' },
          { k: 'mc', q: 'Where does «set -x» write its trace?', o: ['To stderr', 'To stdout', 'To a file called trace.log', 'To the system log'], a: 0, e: 'The trace goes to stderr, so redirected stdout stays clean.' },
          { k: 'out', code: R`{
  set -x
  echo "data"
  set +x
} 2> /dev/null`, o: ['data', '+ echo data\ndata', '+ echo data\ndata\n+ set +x', '(nothing)'], a: 0, e: 'The «+ …» trace lines go to stderr, which is discarded here. Only the real output remains.' },
          { k: 'fill', q: 'Run «deploy.sh» with tracing switched on, without editing the file.', code: 'bash ___ deploy.sh', a: ['-x'], e: '«bash -x» runs the script with xtrace on.' },
          { k: 'mc', q: 'ShellCheck reports SC2086 on a line. What is it most likely telling you?', o: ['A variable should be double-quoted to prevent splitting and globbing', 'The script has no shebang', 'A loop never ends', 'A file is missing'], a: 0, e: 'SC2086 is the classic "double quote to prevent globbing and word splitting" warning.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
# delete old builds
cd /srv/app/builds
rm -rf -- *`, a: 3, e: 'If «cd» fails, the script carries on and deletes everything in the current folder. ShellCheck flags this as SC2164.', fix: 'cd /srv/app/builds || exit 1' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`moves=(e4 e5 Nf3 Nc6)
moves+=(Bb5)
echo "${"${"}#moves[@]} ${"${"}moves[4]}"`, o: ['5 Bb5', '4 Bb5', '5 Nc6', '4 Nc6'], a: 0, e: 'After appending there are 5 items, and «Bb5» sits at index 4.' },
      { k: 'out', code: R`a=(x y z)
unset 'a[1]'
echo "${"${"}#a[@]} ${"${"}!a[@]}"`, o: ['2 0 2', '2 0 1', '3 0 1 2', '2 x z'], a: 0, e: '«unset» removes item 1 but the other indexes stay 0 and 2.' },
      { k: 'out', code: R`printf 'pear\napple\npear\nfig\napple\npear\n' | sort | uniq -c | awk '{ print $2, $1 }' | sort -k2 -rn | head -n 1`, o: ['pear 3', 'apple 2', '3 pear', 'fig 1'], a: 0, e: 'pear appears three times, more than any other line.' },
      { k: 'out', code: R`echo "Kasparov,Garry,2851" | awk -F',' '{ print $2 " " $1 }'`, o: ['Garry Kasparov', 'Kasparov Garry', 'Garry,Kasparov', '2851 Kasparov'], a: 0, e: 'Fields are split on commas; «$2 " " $1» joins them with a space.' },
      { k: 'out', code: R`tr 'a-h' 'A-H' <<< "e4 d5 exd5"`, o: ['E4 D5 ExD5', 'E4 D5 EXD5', 'e4 d5 exd5', 'E4 d5 exd5'], a: 0, e: '«tr» maps each letter from a to h to its capital; «x» is outside the range and is unchanged.' },
      { k: 'out', code: R`n=0
while read -r line; do (( n++ )); done <<EOF
e4
e5
Nf3
EOF
echo "$n"`, o: ['3', '0', '2', '4'], a: 0, e: 'Redirecting a here-document into the loop keeps it in the current shell, so «n» survives.' },
      { k: 'mc', q: 'Which redirection sends both stdout and stderr to «all.log»?', o: ['«> all.log 2>&1»', '«2>&1 > all.log»', '«2> all.log»', '«| all.log»'], a: 0, e: 'First point stdout at the file, then copy that destination to stderr.' },
      { k: 'mc', q: 'What portable form of in-place editing works with both GNU and BSD sed?', o: ['«sed -i.bak \'s/a/b/\' file»', '«sed -i \'s/a/b/\' file»', '«sed -i \'\' \'s/a/b/\' file»', '«sed --in-place file»'], a: 0, e: 'An attached backup suffix is accepted by both. The other forms work on only one of them.' },
      { k: 'mc', q: 'What is the safest way to build up optional arguments for a command?', o: ['Store them in an array and pass «"${args[@]}"»', 'Join them into one string and pass «$args»', 'Use eval on a string', 'Write them to a temporary file'], a: 0, e: 'An array keeps each argument intact, spaces and all.' },
      { k: 'fill', q: 'Keep the here-document text literal, with no expansion.', code: R`cat > run.sh <<___
echo "$HOME"
EOF`, a: ["'EOF'", '"EOF"', '\\EOF'], e: 'Quoting any part of the delimiter turns off expansion.' },
      { k: 'fill', q: 'Show only lines 3 to 5 of the file.', code: "sed -n '3,5___' notes.txt", a: ['p'], e: '«3,5p» prints that range; «-n» stops the other lines being printed.' },
      { k: 'bug', code: R`#!/usr/bin/env bash
names=("Hou Yifan" "Ju Wenjun")
for n in "${"${"}names[*]}"; do
  echo "Player: $n"
done`, a: 3, e: '«"${names[*]}"» joins every item into one word, so the loop runs once. Use «"${names[@]}"».', fix: 'for n in "${names[@]}"; do' },
      { k: 'bug', code: R`#!/usr/bin/env bash
# count error lines in a log
count=$(grep -c "ERROR" app.log)
echo "Errors: $count" > /dev/null`, a: 4, e: 'The report is written to /dev/null and disappears. Print it normally.', fix: 'echo "Errors: $count"' },
      { k: 'out', code: R`echo {3..1}-{a,b}`, o: ['3-a 3-b 2-a 2-b 1-a 1-b', '3-a 2-a 1-a 3-b 2-b 1-b', '1-a 1-b 2-a 2-b 3-a 3-b', '{3..1}-a {3..1}-b'], a: 0, e: 'Ranges can count down, and the first brace changes slowest.' }
    ]
  });
})();
