/* Bash — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('bash', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Strict mode: set -euo pipefail',
        b: R`
By default Bash is very forgiving: a failed command is ignored and the script carries on, an unset variable quietly becomes empty, and a failure in the middle of a pipeline is hidden. For small interactive jobs that is fine. For scripts that deploy, delete or back up, it is dangerous. Many scripts therefore start with:

~~~bash
#!/usr/bin/env bash
set -euo pipefail
~~~

- **«-e» (errexit)**: stop the script when a command fails.
- **«-u» (nounset)**: treat an unset variable as an error.
- **«-o pipefail»**: a pipeline fails if *any* command in it fails, not only the last.

~~~bash
#!/usr/bin/env bash
set -euo pipefail
cd "$build_dir"            # -u: stops here if build_dir was never set
rm -rf ./output            # never runs in the wrong folder
grep "ERROR" app.log | sort > errors.txt   # pipefail: a missing app.log is noticed
echo "done"
~~~

### Working with -u
Give optional variables an explicit default so «-u» stays happy: «"${"${"}DEBUG:-0}"», «"${"${"}1:-}"».

### The caveats of -e (read these!)
«set -e» is useful, but its rules are surprising, and it is **not** a replacement for real error handling:

- It is **ignored** inside the condition of «if», «while» and «until», on the left of «&&» and «||», and after «!». That applies to everything a function called there runs, too.
- «local x=$(cmd)» hides the failure of «cmd», because the status is that of «local», which succeeds. Write «local x» and then «x=$(cmd)» on its own line.
- «(( count++ ))» when «count» is 0 returns status 1, so in modern Bash (4.1+) it stops the script. Use «count=$(( count + 1 ))» or «(( count++ )) || true».
- With «pipefail», «producer | head -n 1» can fail because «head» exits early and the producer is killed by SIGPIPE.
- In Bash older than 4.4, «-u» treats an empty array «"${"${"}arr[@]}"» as unset and stops the script.

~~~bash
set -e
check() { false; echo "check carried on"; }
if check; then echo "check passed"; fi   # both lines print: -e is off inside if
~~~

Use strict mode as a safety net, and still check the commands that matter with «if» or «|| { …; exit 1; }».`,
        m: ['Believing «set -e» catches every failure. It is switched off in conditions, «&&»/«||» lists and functions called from them.', 'Writing «local out=$(command)» and expecting a failure to stop the script.', 'Adding strict mode to an old script without testing: «(( n++ ))», «grep» with no matches and empty arrays can suddenly stop it.', 'Putting «set -euo pipefail» in a file that other scripts «source», which changes their behaviour too.'],
        s: '«set -euo pipefail» makes scripts stop on failed commands («-e»), unset variables («-u») and failures anywhere in a pipeline («pipefail»). Its caveats matter: «-e» is ignored in conditions and «&&»/«||» lists, «local x=$(cmd)» hides failures, «(( n++ ))» can stop the script, and old Bash treats empty arrays as unset.',
        p: {
          task: 'Take an old script of yours (or the starter below), add strict mode, and run it. Fix every place where it now stops for the wrong reason, using defaults like «${1:-}» and «|| true» only where a failure is truly acceptable.',
          code: R`#!/usr/bin/env bash
set -euo pipefail
target=${"${"}1:-games}
count=0
for f in "$target"/*.pgn; do
  [[ -e $f ]] || continue
  count=$(( count + 1 ))
done
matches=$(grep -c "1-0" "$target"/*.pgn || true)
echo "$count files"`
        },
        q: [
          { k: 'out', code: R`set -e
f() {
  false
  echo "after false"
}
if f; then echo "ok"; fi`, o: ['after false\nok', '(nothing)', 'after false', 'ok'], a: 0, e: 'Inside an «if» condition, «set -e» is ignored for everything the function runs, so it carries on past «false».' },
          { k: 'out', code: R`set -e
f() {
  local x=$(false)
  echo "still here"
}
f`, o: ['still here', '(nothing)', 'false', 'still here\nfalse'], a: 0, e: 'The status of the line is the status of «local», which succeeds. The failure of «false» is hidden.' },
          { k: 'out', code: R`set -o pipefail
false | true
echo "status $?"`, o: ['status 1', 'status 0', 'status 2', 'status 127'], a: 0, e: 'With «pipefail», the pipeline fails if any part fails.' },
          { k: 'mc', q: 'What does «set -u» do?', o: ['Makes using an unset variable an error', 'Makes all variables uppercase', 'Runs the script as another user', 'Unsets every variable'], a: 0, e: '«-u» (nounset) stops the script when it expands an unset variable.' },
          { k: 'fill', q: 'Give «$1» an empty default so «set -u» does not stop the script.', code: 'arg=${1___}', a: [':-', '-'], e: '«${1:-}» expands to an empty string when «$1» is unset.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
set -euo pipefail
load() {
  local data=$(curl -fsS "$1")
  echo "$data"
}
load "https://example.com/data"`, a: 4, e: '«local» succeeds even when «curl» fails, so «set -e» never notices. Declare the variable first and assign it on a separate line.', fix: '  local data; data=$(curl -fsS "$1")' }
        ]
      },
      {
        t: 'Cleaning up with trap',
        b: R`
A **trap** runs a command when the shell receives a **signal** or reaches a special event. The most useful one is «EXIT», which runs when the script ends, *however* it ends: normally, through «exit», after an error with «set -e», or when interrupted.

~~~bash
#!/usr/bin/env bash
set -euo pipefail

workdir=$(mktemp -d)
cleanup() {
  rm -rf -- "$workdir"
  echo "cleaned up" >&2
}
trap cleanup EXIT

curl -fsSL "https://example.com/games.zip" -o "$workdir/games.zip"
unzip -q "$workdir/games.zip" -d "$workdir"
cp "$workdir"/*.pgn ./library/
~~~

Whatever happens after the «trap» line, the temporary folder is removed. This is the standard pattern for temporary files.

### Common events and signals
- «EXIT»: the shell is exiting (a Bash pseudo-signal).
- «INT»: Ctrl+C was pressed (signal 2).
- «TERM»: a polite request to stop, sent by «kill» and by service managers (signal 15).
- «ERR»: a command failed (Bash only; follows the same rules as «set -e»).
- «KILL» (9) and «STOP» can **never** be trapped.

~~~bash
trap 'echo "Interrupted!" >&2; exit 130' INT TERM
trap 'echo "Failed at line $LINENO" >&2' ERR
trap - INT          # reset INT to its default behaviour
trap '' INT         # ignore Ctrl+C completely (use with care)
~~~

### Quoting the trap command
The command string is expanded **when the trap fires** if you use single quotes, and **when the trap is set** if you use double quotes. Single quotes are almost always what you want, or simply name a function as above.

### One EXIT trap only
Setting a new «EXIT» trap replaces the old one. If several parts of a script need cleaning up, keep one «cleanup» function that handles everything.`,
        m: ['Using double quotes in «trap "rm -rf $dir" EXIT» before «dir» is set. The value is fixed when the trap is created, so it removes nothing (or the wrong thing).', 'Setting a second «EXIT» trap and accidentally replacing the first one.', 'Trying to trap «KILL» (signal 9). It cannot be caught, so cleanup will not run after «kill -9».', 'Forgetting to «exit» in an «INT» trap, so the script carries on after Ctrl+C.'],
        s: '«trap \'commands\' EVENT» runs commands when a signal or event arrives. «EXIT» fires whenever the script ends and is ideal for removing temporary files made with «mktemp». «INT» is Ctrl+C, «TERM» a polite stop, «ERR» a failed command; «KILL» cannot be trapped. Prefer single quotes or a named function, and keep one EXIT trap.',
        p: {
          task: 'Write a script that creates a temporary file with «mktemp», writes some text to it, sleeps for 30 seconds, and removes the file in an EXIT trap. Run it, press Ctrl+C during the sleep, and check that the file has gone.',
          code: R`#!/usr/bin/env bash
set -euo pipefail
tmp=$(mktemp)
trap 'rm -f -- "$tmp"; echo "removed $tmp" >&2' EXIT
echo "work in progress" > "$tmp"
echo "Temp file: $tmp (press Ctrl+C)"
sleep 30`
        },
        q: [
          { k: 'out', code: R`trap 'echo "cleanup"' EXIT
echo "working"
exit 3`, o: ['working\ncleanup', 'working', 'cleanup\nworking', 'working\n3'], a: 0, e: 'The EXIT trap runs after the last command, even when «exit 3» ends the script.' },
          { k: 'out', code: R`set -e
trap 'echo "tidy"' EXIT
echo "start"
false
echo "never"`, o: ['start\ntidy', 'start\nnever\ntidy', 'start', 'tidy'], a: 0, e: '«false» stops the script under «set -e», and the EXIT trap still runs.' },
          { k: 'mc', q: 'Which signal can never be trapped?', o: ['KILL (9)', 'INT (2)', 'TERM (15)', 'HUP (1)'], a: 0, e: 'KILL and STOP are handled by the kernel and cannot be caught or ignored.' },
          { k: 'fill', q: 'Run «cleanup» whenever the script ends.', code: 'trap cleanup ___', a: ['EXIT', '0'], e: 'The «EXIT» pseudo-signal (also written 0) fires when the shell exits.' },
          { k: 'mc', q: 'Why are single quotes recommended around a trap command?', o: ['Variables are expanded when the trap runs, not when it is set', 'Double quotes are a syntax error in trap', 'Single quotes make the trap run faster', 'They stop the trap from running twice'], a: 0, e: 'With double quotes, «$var» is fixed at the moment you write the trap line.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
trap "rm -rf -- $workdir" EXIT
workdir=$(mktemp -d)
echo "building in $workdir"`, a: 2, e: 'The double-quoted trap expands «$workdir» immediately, while it is still empty, so the folder is never removed. Use single quotes (or set the trap after creating the folder).', fix: "trap 'rm -rf -- \"$workdir\"' EXIT" }
        ]
      },
      {
        t: 'Parsing options with getopts',
        b: R`
Real tools take options: «backup.sh -v -d /mnt/usb games». The builtin «getopts» parses short options for you, in a standard way.

~~~bash
#!/usr/bin/env bash
set -euo pipefail

usage() { echo "usage: $0 [-v] [-d DEST] SOURCE..." >&2; exit 2; }

verbose=0
dest="backup"
while getopts ":vd:h" opt; do
  case $opt in
    v) verbose=1 ;;
    d) dest=$OPTARG ;;
    h) usage ;;
    :) echo "option -$OPTARG needs a value" >&2; usage ;;
    \?) echo "unknown option -$OPTARG" >&2; usage ;;
  esac
done
shift $(( OPTIND - 1 ))     # remove the options; "$@" is now the sources

(( $# > 0 )) || usage
(( verbose )) && echo "Copying $# item(s) to $dest"
cp -r -- "$@" "$dest"/
~~~

### How it works
- The **option string** «":vd:h"» lists allowed letters. A colon *after* a letter («d:») means it takes a value, which arrives in «OPTARG».
- A colon at the *start* turns on **silent mode**: instead of printing its own messages, «getopts» sets «opt» to «?» for an unknown option and «:» for a missing value, so you can write your own.
- Each call handles one option; the loop ends at the first non-option argument or at «--».
- «OPTIND» is the index of the next argument to process, so «shift $(( OPTIND - 1 ))» drops everything already parsed.

Users can group options («-vd /mnt/usb») and attach values («-d/mnt/usb»); «getopts» handles both.

### Long options
«getopts» only supports short options. For «--verbose» style options, write a «while»/«case» loop yourself:

~~~bash
while (( $# > 0 )); do
  case $1 in
    -v|--verbose) verbose=1; shift ;;
    -d|--dest)    dest=${"${"}2:?--dest needs a value}; shift 2 ;;
    --)           shift; break ;;
    -*)           echo "unknown option $1" >&2; exit 2 ;;
    *)            break ;;
  esac
done
~~~

There is also an external «getopt» program (without the s) that handles long options, but the GNU and BSD versions behave differently, so the hand-written loop is more portable.`,
        m: ['Forgetting «shift $(( OPTIND - 1 ))», so the options are still in «"$@"» after parsing.', 'Leaving out the colon after a letter that needs a value, so «OPTARG» is empty and the value is treated as a normal argument.', 'Expecting «getopts» to parse «--long» options.', 'Not writing a «\\?)» branch, so typos in options are silently ignored.'],
        s: '«while getopts ":ab:" opt; do case $opt in …; esac; done» parses short options. A colon after a letter means it takes a value in «OPTARG»; a leading colon gives silent mode with «?» and «:» cases. Finish with «shift $(( OPTIND - 1 ))». For long options, write a «while»/«case» loop with «shift».',
        p: {
          task: 'Write «greet.sh» that accepts «-n NAME» (default «world»), «-l» to print in capitals, and «-h» for help. Print «unknown option» and exit 2 for anything else. Any remaining arguments are printed afterwards as «extra: …».',
          code: R`#!/usr/bin/env bash
set -euo pipefail
name="world"; loud=0
while getopts ":n:lh" opt; do
  case $opt in
    n) name=$OPTARG ;;
    l) loud=1 ;;
    h) echo "usage: $0 [-n NAME] [-l]"; exit 0 ;;
    *) echo "unknown option" >&2; exit 2 ;;
  esac
done
shift $(( OPTIND - 1 ))
msg="Hello, $name!"
(( loud )) && msg=$(tr 'a-z' 'A-Z' <<< "$msg")
echo "$msg"
(( $# )) && echo "extra: $*"
exit 0`
        },
        q: [
          { k: 'out', code: R`set -- -v -n 3 games
v=0
while getopts "vn:" opt; do
  case $opt in
    v) v=1 ;;
    n) n=$OPTARG ;;
  esac
done
shift $(( OPTIND - 1 ))
echo "$v $n $1"`, o: ['1 3 games', '1 3 -v', '0 3 games', '1 games 3'], a: 0, e: '«-v» sets v, «-n 3» puts 3 in OPTARG, and after the shift «$1» is «games».' },
          { k: 'out', code: R`set -- -x
while getopts ":ab" opt; do
  case $opt in
    \?) echo "unknown -$OPTARG" ;;
  esac
done`, o: ['unknown -x', 'unknown -?', 'illegal option -- x', '(nothing)'], a: 0, e: 'In silent mode (leading colon), an unknown option sets «opt» to «?» and the letter goes into «OPTARG».' },
          { k: 'mc', q: 'In the option string «"ab:c"», which option takes a value?', o: ['-b', '-a', '-c', 'All three'], a: 0, e: 'The colon after «b» means «-b» needs an argument.' },
          { k: 'fill', q: 'Remove the parsed options so «"$@"» holds only the remaining arguments.', code: 'shift $(( ___ - 1 ))', a: ['OPTIND', '$OPTIND'], e: '«OPTIND» is the index of the first argument not yet processed.' },
          { k: 'mc', q: 'What is the usual way to support «--verbose» in a Bash script?', o: ['A while loop with case over "$1" and shift', 'getopts with a double colon', 'getopts --long', 'Bash cannot accept long options'], a: 0, e: 'The builtin getopts only handles short options, so long options are parsed by hand.' },
          { k: 'bug', code: R`while getopts "o:v" opt; do
  case $opt in
    o) output=$opt ;;
    v) verbose=1 ;;
  esac
done`, a: 3, e: '«$opt» is the letter «o». The value given after «-o» is in «OPTARG».', fix: '    o) output=$OPTARG ;;' }
        ]
      },
      {
        t: 'Parameter expansion: defaults and checks',
        b: R`
**Parameter expansion** is everything that happens inside «${"${"} … }». Beyond plain «${"${"}name}», Bash has many built-in operators that save you from calling external programs. This lesson covers the ones that deal with missing values.

### Defaults and required values
~~~bash
echo "${"${"}editor:-nano}"      # use nano if editor is unset or empty
: "${"${"}PORT:=8080}"           # assign 8080 if PORT is unset or empty
echo "${"${"}1:?missing file}"   # stop with an error if $1 is unset or empty
echo "${"${"}debug:+--verbose}"  # --verbose only if debug is set and non-empty
echo "${"${"}#player}"           # length of the value
~~~

- «:-» **use** a default but leave the variable alone.
- «:=» use a default **and assign** it. The «:» command does nothing, so «: "${"${"}x:=y}"» is a common way to set defaults.
- «:?» **fail** with a message. In a script this prints the message to stderr and exits; ideal for required settings.
- «:+» use the **alternative** only when the value is set. Perfect for optional flags.

### With or without the colon
Without the colon, the operators only check whether the variable is **unset**. With it, they also treat an **empty** variable as missing:

~~~bash
empty=""
echo "[${"${"}empty-default}]"    # []         set (to empty), so no default
echo "[${"${"}empty:-default}]"   # [default]  empty counts as missing
echo "[${"${"}unset-default}]"    # [default]
~~~

### A safer «rm»
The «:?» operator is a classic safety belt:

~~~bash
rm -rf -- "${"${"}build_dir:?build_dir is not set}/"*
~~~

If «build_dir» is ever empty, the script stops instead of running «rm -rf /*».

### Indirection
«${"${"}!name}» expands the variable whose *name* is stored in «name»:

~~~bash
white="Magnus"; black="Hikaru"
side="black"
echo "${"${"}!side}"    # Hikaru
~~~`,
        m: ['Using «:-» when you meant «:=»: «:-» does not change the variable, so later lines still see it empty.', 'Writing «${var:-1}» when you meant the last character «${var: -1}». Without the space it is a default value.', 'Forgetting the colon and being surprised that an empty string does not trigger the default.', 'Using «$var» in «rm -rf "$var/"» without a «:?» guard.'],
        s: '«${v:-d}» uses a default, «${v:=d}» also assigns it, «${v:?msg}» stops with an error, and «${v:+alt}» gives «alt» only when «v» is set. Without the colon only unset values count as missing. «${#v}» is the length and «${!name}» is indirection. «${dir:?}» protects dangerous commands.',
        p: {
          task: 'Write a script that reads its settings from environment variables: «HOST» (required, stop with a clear message if missing), «PORT» (default 8080, assigned), and «VERBOSE» (when set, add «--verbose» to the command). Print the final command it would run.',
          code: R`#!/usr/bin/env bash
set -euo pipefail
: "${"${"}HOST:?set HOST to the server name}"
: "${"${"}PORT:=8080}"
echo "would run: connect $HOST $PORT ${"${"}VERBOSE:+--verbose}"`
        },
        q: [
          { k: 'out', code: R`unset name
echo "${"${"}name:-guest}"
echo "[${"${"}name}]"
: "${"${"}name:=player}"
echo "$name"`, o: ['guest\n[]\nplayer', 'guest\n[guest]\nplayer', 'guest\n[]\nguest', '[]\n[]\nplayer'], a: 0, e: '«:-» only substitutes a value; «:=» also assigns it.' },
          { k: 'out', code: R`a=""
echo "[${"${"}a-x}] [${"${"}a:-x}]"`, o: ['[] [x]', '[x] [x]', '[] []', '[x] []'], a: 0, e: 'Without the colon only unset variables get the default. With the colon, empty ones do too.' },
          { k: 'out', code: R`v="abc"
echo "${"${"}v:-1} ${"${"}v: -1} ${"${"}#v}"`, o: ['abc c 3', 'c c 3', 'abc abc 3', '1 c 3'], a: 0, e: '«:-1» is a default value (not needed, as «v» is set). With a space, «: -1» is the last character.' },
          { k: 'out', code: R`debug=1
echo "run ${"${"}debug:+--verbose} game.pgn"
unset debug
echo "run ${"${"}debug:+--verbose}game.pgn"`, o: ['run --verbose game.pgn\nrun game.pgn', 'run --verbose game.pgn\nrun --verbosegame.pgn', 'run 1 game.pgn\nrun game.pgn', 'run game.pgn\nrun game.pgn'], a: 0, e: '«:+» produces the alternative only while «debug» is set and non-empty.' },
          { k: 'fill', q: 'Stop the script with a message if «$1» is missing.', code: 'file=${1___"usage: $0 FILE"}', a: [':?'], e: '«${1:?msg}» prints the message and exits when «$1» is unset or empty.' },
          { k: 'mc', q: 'What does «${!ref}» do when «ref="score"»?', o: ['Expands the variable named score', 'Negates the value of ref', 'Prints the length of ref', 'Prints the text score'], a: 0, e: '«${!name}» is indirection: it uses the value of «name» as a variable name.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
set -u
port=${"${"}PORT:-8080}
echo "Listening on ${"${"}PORT}"`, a: 4, e: 'With «set -u», «${PORT}» stops the script when PORT is unset. The default was stored in «port», so use that.', fix: 'echo "Listening on ${port}"' }
        ]
      },
      {
        t: 'Parameter expansion: trimming and replacing',
        b: R`
These operators cut and change text without starting a single extra process, which makes them much faster than calling «sed», «basename» or «cut» in a loop.

### Removing a prefix or suffix
- «${"${"}v#pattern}» removes the **shortest** match from the **start**
- «${"${"}v##pattern}» removes the **longest** match from the start
- «${"${"}v%pattern}» removes the shortest match from the **end**
- «${"${"}v%%pattern}» removes the longest match from the end

A memory trick: on a keyboard «#» is to the left of «$» and «%» is to the right, so «#» trims the left and «%» trims the right.

~~~bash
path="/home/ada/games/round1.tar.gz"
echo "${"${"}path##*/}"     # round1.tar.gz      (like basename)
echo "${"${"}path%/*}"      # /home/ada/games    (like dirname)
echo "${"${"}path%.gz}"     # /home/ada/games/round1.tar
echo "${"${"}path%%.*}"     # /home/ada/games/round1
file="${"${"}path##*/}"
echo "${"${"}file#*.}"      # tar.gz             (everything after the first dot)
echo "${"${"}file##*.}"     # gz                 (the last extension)
~~~

### Search and replace
~~~bash
line="e4 e5 e4 e5"
echo "${"${"}line/e4/d4}"     # d4 e5 e4 e5   (first match)
echo "${"${"}line//e4/d4}"    # d4 e5 d4 e5   (every match)
echo "${"${"}line/#e4/c4}"    # c4 e5 e4 e5   (only at the start)
echo "${"${"}line/%e5/c5}"    # e4 e5 e4 c5   (only at the end)
echo "${"${"}line// /}"       # e4e5e4e5      (delete every space)
~~~

### Substrings
«${"${"}v:offset:length}» takes part of a string. Offsets start at 0, and a negative offset counts from the end (put a space before the minus):

~~~bash
sq="e4xd5"
echo "${"${"}sq:0:2}"   # e4
echo "${"${"}sq:3}"     # d5
echo "${"${"}sq: -2}"   # d5
~~~

### Changing case (bash 4+)
«${"${"}v^^}» makes everything uppercase, «${"${"}v,,}» lowercase and «${"${"}v^}» capitalises the first letter. They do not exist in Bash 3.2 (macOS), where you use «tr» instead.

### Renaming many files
~~~bash
for f in *.txt; do
  mv -- "$f" "${"${"}f%.txt}.md"
done
~~~`,
        m: ['Mixing up «#» (front) and «%» (back).', 'Using one «#» or «%» when you need the longest match: «${file#*.}» on «a.tar.gz» leaves «tar.gz», not «gz».', 'Forgetting that the patterns are globs, not regular expressions: «.*» means "a dot then anything".', 'Using «${v,,}» or «${v^^}» in a script that must run on macOS\'s Bash 3.2.'],
        s: '«#»/«##» remove the shortest/longest prefix match and «%»/«%%» the shortest/longest suffix match; patterns are globs. «${v/a/b}» replaces the first match, «//» all, «/#» at the start and «/%» at the end. «${v:off:len}» slices, «${v: -n}» counts from the end, and «${v^^}»/«${v,,}» change case in Bash 4+.',
        p: {
          task: 'Given «file="/srv/chess/2026/round-07.pgn"», use only parameter expansion to print the folder, the file name, the name without extension, the round number («07») and the name with «round» replaced by «game».',
          code: R`file="/srv/chess/2026/round-07.pgn"
dir=${"${"}file%/*}
name=${"${"}file##*/}
base=${"${"}name%.pgn}
num=${"${"}base#round-}
echo "$dir"
echo "$name"
echo "$base"
echo "$num"
echo "${"${"}name/round/game}"`
        },
        q: [
          { k: 'out', code: R`f="archive.tar.gz"
echo "${"${"}f%.*} ${"${"}f%%.*} ${"${"}f#*.} ${"${"}f##*.}"`, o: ['archive.tar archive tar.gz gz', 'archive archive.tar gz tar.gz', 'archive.tar archive gz tar.gz', 'archive archive tar.gz gz'], a: 0, e: '«%» and «#» remove the shortest match, «%%» and «##» the longest.' },
          { k: 'out', code: R`p="/home/ada/notes.txt"
echo "${"${"}p##*/}"
echo "${"${"}p%/*}"`, o: ['notes.txt\n/home/ada', '/home/ada\nnotes.txt', 'notes.txt\n/home', 'home/ada/notes.txt\n/home/ada'], a: 0, e: '«##*/» removes everything up to the last slash (basename); «%/*» removes the last slash onwards (dirname).' },
          { k: 'out', code: R`m="Nf3 Nc6 Nf3"
echo "${"${"}m/Nf3/Bb5}"
echo "${"${"}m//Nf3/Bb5}"`, o: ['Bb5 Nc6 Nf3\nBb5 Nc6 Bb5', 'Bb5 Nc6 Bb5\nBb5 Nc6 Bb5', 'Bb5 Nc6 Nf3\nBb5 Nc6 Nf3', 'Nf3 Nc6 Bb5\nBb5 Nc6 Bb5'], a: 0, e: 'One slash replaces the first match; two slashes replace every match.' },
          { k: 'out', code: R`s="checkmate"
echo "${"${"}s:0:5} ${"${"}s:5} ${"${"}s: -4:2}"`, o: ['check mate ma', 'check mate te', 'chec kmate ma', 'check mate mate'], a: 0, e: '«0:5» takes 5 characters, «5» takes the rest, and «-4:2» takes 2 characters starting 4 from the end.' },
          { k: 'fill', q: 'Remove the «.log» ending from «$f».', code: 'echo "${f___.log}"', a: ['%'], e: '«%» removes a matching suffix.' },
          { k: 'mc', q: 'Why use «${path##*/}» in a loop rather than «$(basename "$path")»?', o: ['It runs inside Bash without starting a new process, so it is much faster', 'basename does not exist on Linux', 'It handles regular expressions', 'basename cannot handle spaces'], a: 0, e: 'Each «$( )» with an external command forks a process; parameter expansion does not.' },
          { k: 'bug', code: R`for f in *.jpeg; do
  mv -- "$f" "${"${"}f#.jpeg}.jpg"
done`, a: 2, e: '«#» removes a prefix, but «.jpeg» is a suffix, so nothing is removed and files become «x.jpeg.jpg». Use «%».', fix: '  mv -- "$f" "${f%.jpeg}.jpg"' }
        ]
      },
      {
        t: 'Process substitution and command grouping',
        b: R`
### Process substitution
Some commands only accept **file names**, but your data comes from other commands. **Process substitution** turns a command's output into something that looks like a file:

- «<(command)» gives a file name you can read from.
- «>(command)» gives a file name you can write to.

~~~bash
diff <(sort old-players.txt) <(sort new-players.txt)   # compare sorted versions
comm -13 <(sort a.txt) <(sort b.txt)                   # lines only in b.txt
paste <(cut -d, -f1 games.csv) <(cut -d, -f3 games.csv)
~~~

Behind the scenes Bash runs the command and passes a path such as «/dev/fd/63». No temporary file is written.

### Feeding loops without a subshell
You saw this in the Bishop rank. Piping into «while» runs the loop in a subshell; process substitution keeps it in your shell, so variables survive:

~~~bash
declare -i errors=0
while IFS= read -r line; do
  [[ $line == *ERROR* ]] && errors+=1
done < <(journalctl -u chess-server --since today)
echo "Errors today: $errors"
~~~

Note the **space** between the two «<» signs: «< <(cmd)» is a redirection from a process substitution.

Writing to «>(…)» is handy for sending one stream to two places:

~~~bash
./build.sh 2> >(tee build-errors.log >&2)   # errors still show, and are saved
~~~

### Grouping commands
- «{ cmd1; cmd2; }» groups commands in the **current shell**. Note the spaces and the final «;».
- «( cmd1; cmd2 )» groups them in a **subshell**: changes to variables, «cd» or «set» stay inside.

~~~bash
{ echo "Report for $(date +%F)"; df -h; free -m; } > report.txt
( cd /var/log && tar -czf ~/logs.tgz ./*.log )   # cd only affects the subshell
[[ -f config ]] || { echo "config missing" >&2; exit 1; }
~~~

The last line is a common idiom: «|| { …; exit 1; }» runs several commands on failure and exits the *script*. With «( … )» the «exit» would only leave the subshell.

Process substitution is a Bash (and zsh, ksh) feature. It does not exist in POSIX «sh».`,
        m: ['Writing «<<(cmd)» or «< (cmd)». The correct forms are «<(cmd)» as a file name and «< <(cmd)» for redirection.', 'Using «( … ; exit 1 )» to stop the script. «exit» only leaves the subshell.', 'Forgetting the spaces and final semicolon in «{ cmd; }».', 'Using process substitution in a script that is run with «sh».'],
        s: '«<(cmd)» and «>(cmd)» let a command\'s output or input act like a file, ideal for «diff», «comm» and «paste». «done < <(cmd)» keeps a «while read» loop in the current shell. «{ …; }» groups commands in the current shell; «( … )» uses a subshell, so «cd» and variables there do not leak out.',
        p: {
          task: 'Make two unsorted lists of player names that partly overlap. Without creating any sorted files, use «comm» and process substitution to print the names in both lists, then the names only in the second list.',
          code: R`printf 'Ada\nJudit\nBobby\n' > club-a.txt
printf 'Judit\nMagnus\nAda\n' > club-b.txt
echo "In both:"
comm -12 <(sort club-a.txt) <(sort club-b.txt)
echo "Only in b:"
comm -13 <(sort club-a.txt) <(sort club-b.txt)`
        },
        q: [
          { k: 'out', code: R`comm -12 <(printf 'a\nb\nc\n') <(printf 'b\nc\nd\n')`, o: ['b\nc', 'a\nd', 'a\nb\nc\nd', 'a'], a: 0, e: '«comm -12» hides column 1 (only in the first) and column 2 (only in the second), leaving the shared lines.' },
          { k: 'out', code: R`n=0
while read -r x; do
  n=$(( n + x ))
done < <(printf '4\n5\n')
echo "$n"`, o: ['9', '0', '45', '5'], a: 0, e: 'The loop runs in the current shell, so «n» keeps its total.' },
          { k: 'out', code: R`x=1
{ x=2; }
echo "$x"
( x=3 )
echo "$x"`, o: ['2\n2', '3\n3', '1\n1', '2\n3'], a: 0, e: 'Braces run in the current shell and change «x»; brackets run in a subshell and do not.' },
          { k: 'mc', q: 'What does «<(sort a.txt)» expand to?', o: ['A file name (such as /dev/fd/63) from which sort\'s output can be read', 'The sorted text itself', 'A temporary file saved in the current folder', 'The exit status of sort'], a: 0, e: 'Process substitution passes a path to a pipe connected to the command.' },
          { k: 'fill', q: 'Compare the sorted versions of two files without creating new files.', code: 'diff ___(sort a.txt) <(sort b.txt)', a: ['<'], e: '«<(cmd)» turns the output into a readable file name.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
[[ -r settings.conf ]] || ( echo "cannot read settings" >&2; exit 1 )
source settings.conf
echo "Loaded"`, a: 2, e: 'The «exit» runs inside a subshell created by the brackets, so the script continues. Use braces.', fix: '[[ -r settings.conf ]] || { echo "cannot read settings" >&2; exit 1; }' }
        ]
      },
      {
        t: 'Structuring a script project',
        b: R`
A 20-line script can be a flat list of commands. A 300-line tool needs structure, just like a game needs a plan beyond the opening.

### A solid script template
~~~bash
#!/usr/bin/env bash
#
# backup-games: copy PGN files to a dated archive folder.
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${"${"}BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT_DIR   # set first, then lock: see the local x=$(cmd) caveat
readonly DEFAULT_DEST="$HOME/chess-archive"

log()  { printf '[%s] %s\n' "$(date +%H:%M:%S)" "$*" >&2; }
die()  { log "ERROR: $*"; exit 1; }
usage() {
  cat <<EOF
Usage: ${"${"}0##*/} [-d DEST] SOURCE_DIR
Copies every .pgn file from SOURCE_DIR into DEST/YYYY-MM-DD.
EOF
}

main() {
  local dest=$DEFAULT_DEST opt
  while getopts ":d:h" opt; do
    case $opt in
      d) dest=$OPTARG ;;
      h) usage; exit 0 ;;
      *) usage >&2; exit 2 ;;
    esac
  done
  shift $(( OPTIND - 1 ))
  (( $# == 1 )) || { usage >&2; exit 2; }

  local target
  target="$dest/$(date +%F)"
  mkdir -p -- "$target"
  cp -- "$1"/*.pgn "$target"/ || die "copy failed"
  log "Archived to $target"
}

main "$@"
~~~

Key habits:
- **Everything in functions**, with a «main» called at the very bottom. Bash reads the whole file before running «main», so the order of the functions does not matter, and a file cut off half-way during download will not run half a script.
- **Constants** in UPPERCASE with «readonly»; local variables in lowercase with «local».
- **Logs and errors to stderr**, real output to stdout.
- A **usage** message and clear exit codes (0 success, 1 failure, 2 bad usage).

### Splitting into files with source
«source file» (or its POSIX spelling «. file») runs another file **in the current shell**, so its functions and variables become available. Find the library relative to the script, not the current folder:

~~~bash
# bin/chessctl
source "$(dirname -- "${"${"}BASH_SOURCE[0]}")/../lib/common.sh"
~~~

A typical layout for a shell tool:

~~~text
chessctl/
  bin/chessctl          the entry point (executable)
  lib/common.sh         shared functions (sourced, not executable)
  test/chessctl.bats    tests
  README.md
  .shellcheckrc
~~~

### Library files
A file meant to be sourced should only **define** things: no «set -e», no «exit», no work done at load time. Then it is safe to source from scripts, tests and interactive shells. A guard lets one file act as both library and script:

~~~bash
if [[ ${"${"}BASH_SOURCE[0]} == "$0" ]]; then
  main "$@"      # only when run directly, not when sourced
fi
~~~`,
        m: ['Sourcing a library with a path relative to the current folder («source lib/x.sh»), which breaks when the script is run from somewhere else.', 'Running «./lib.sh» when you meant «source lib.sh». Running it starts a new shell, so its functions disappear afterwards.', 'Putting «exit» or «set -euo pipefail» in a sourced library, which affects or kills the caller.', 'Writing top-level code between function definitions, so the script does work before all functions exist.'],
        s: 'Structure larger scripts as functions with a «main "$@"» call at the bottom, «readonly» UPPERCASE constants, «local» variables, «log»/«die» helpers writing to stderr, a usage message and clear exit codes. «source» loads a library into the current shell; locate it via «${BASH_SOURCE[0]}». Libraries should only define functions, and «[[ ${BASH_SOURCE[0]} == "$0" ]]» detects direct runs.',
        p: {
          task: 'Turn one of your earlier scripts into the template shape: move the logic into functions, add «main "$@"», «log» and «die» helpers, a usage message and «readonly» constants. Move «log» and «die» into «lib/common.sh» and source it using «BASH_SOURCE».',
          code: R`#!/usr/bin/env bash
set -euo pipefail
source "$(dirname -- "${"${"}BASH_SOURCE[0]}")/lib/common.sh"

main() {
  (( $# > 0 )) || die "usage: ${"${"}0##*/} NAME"
  log "Greeting $1"
  echo "Hello, $1"
}

main "$@"`
        },
        q: [
          { k: 'mc', q: 'Why do many scripts put all code in functions and call «main "$@"» on the last line?', o: ['Bash then reads every definition first, and a half-downloaded file will not run half a script', 'Bash requires a function called main', 'It makes variables global automatically', 'It is the only way to read arguments'], a: 0, e: 'Nothing runs until the final line, so order of definitions does not matter and truncated files fail safely.' },
          { k: 'out', code: R`log() { echo "[log] $*" >&2; }
result() { echo "42"; log "computed"; }
x=$(result 2> /dev/null)
echo "x=$x"`, o: ['x=42', 'x=42 [log] computed', '[log] computed\nx=42', 'x='], a: 0, e: 'The log line goes to stderr, which is discarded; only stdout is captured into «x».' },
          { k: 'out', code: R`p="/opt/tools/bin/chessctl"
echo "${"${"}p##*/}"`, o: ['chessctl', '/opt/tools/bin', 'bin/chessctl', '/opt/tools/bin/chessctl'], a: 0, e: '«${0##*/}» is the usual way to print a script\'s own name without its path in a usage message.' },
          { k: 'fill', q: 'Load the functions from «common.sh» into the current shell.', code: '___ "$dir/common.sh"', a: ['source', '.'], e: '«source» (or «.») runs the file in the current shell.' },
          { k: 'mc', q: 'What should a library file that is meant to be sourced avoid?', o: ['Calling exit or changing shell options like set -e', 'Defining functions', 'Using local variables', 'Having comments'], a: 0, e: 'Those would affect, or end, whatever shell sources it.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
main() {
  greet "Ada"
}
main "$@"
greet() { echo "Hello, $1"; }`, a: 5, e: '«main» runs before «greet» has been defined, so Bash reports «greet: command not found». The call must be the last line.', fix: 'main "$@"   (moved below the greet definition, as the last line)' }
        ]
      },
      {
        t: 'Testing shell scripts with bats',
        b: R`
Shell scripts deserve tests too, especially ones that deploy or delete. The standard tool is **bats-core** (Bash Automated Testing System). A test file ends in «.bats» and looks like Bash with a few extras.

### Installing
- macOS: «brew install bats-core»
- Debian/Ubuntu: «apt install bats»
- npm: «npm install -g bats»
- Or add it to a project as a git submodule, together with the helper libraries **bats-support** and **bats-assert**.

### A first test file
~~~bash
#!/usr/bin/env bats
# test/greet.bats

setup() {
  # runs before every test
  SCRIPT="$BATS_TEST_DIRNAME/../bin/greet.sh"
}

@test "greets the given name" {
  run "$SCRIPT" -n Ada
  [ "$status" -eq 0 ]
  [ "$output" = "Hello, Ada!" ]
}

@test "fails with usage on an unknown option" {
  run "$SCRIPT" -z
  [ "$status" -eq 2 ]
  [[ $output == *"unknown option"* ]]
}
~~~

Run it with «bats test/». Each «@test» block is a separate test. Inside, every command must succeed, so a failing «[ … ]» fails the test.

### run, status, output and lines
«run cmd args» runs a command and captures:
- «$status»: its exit status
- «$output»: stdout and stderr together
- «${"${"}lines[@]}»: the output split into lines

«run» never fails itself, so you check the results afterwards. Use «setup» and «teardown» for code that runs before and after each test, and «$BATS_TEST_TMPDIR» for a fresh temporary folder per test.

### Testing functions directly
Because a well-structured script can be sourced without running «main» (previous lesson), tests can load it and call its functions:

~~~bash
setup() {
  load 'test_helper/bats-support/load'
  load 'test_helper/bats-assert/load'
  source "$BATS_TEST_DIRNAME/../lib/common.sh"
}

@test "slugify makes file-safe names" {
  run slugify "Queen's Gambit"
  assert_success
  assert_output "queens-gambit"
}
~~~

«bats-assert» gives readable helpers such as «assert_success», «assert_failure», «assert_output» and «assert_line», with clear messages when something fails.

### A testing checklist
- Run ShellCheck on scripts and tests in CI.
- Test the happy path, bad options, missing files and names with spaces.
- Keep tests independent: create what you need in a temporary folder, never in your real home folder.`,
        m: ['Checking «$?» after «run». «run» itself succeeds; read «$status» instead.', 'Running a command without «run» and then looking at «$output», which is only set by «run».', 'Letting tests write to real folders instead of «$BATS_TEST_TMPDIR», so tests interfere with each other or with your files.', 'Writing scripts that do all their work at load time, which makes their functions impossible to test separately.'],
        s: 'bats-core tests live in «.bats» files with «@test "name" { … }» blocks. «run cmd» captures «$status», «$output» and «${lines[@]}»; plain «[ … ]» checks or bats-assert helpers verify them. «setup» and «teardown» run around each test, and «$BATS_TEST_TMPDIR» gives a clean folder. Structure scripts so their functions can be sourced and tested.',
        p: {
          task: 'Write a function «is_square» that succeeds when its argument is a chess square like «e4» and fails otherwise. Put it in «lib/squares.sh» and write a «.bats» file with tests for «e4», «h8», «i9», «e» and an empty string.',
          code: R`# lib/squares.sh
is_square() {
  [[ $1 =~ ^[a-h][1-8]$ ]]
}

# test/squares.bats
#   setup() { source "$BATS_TEST_DIRNAME/../lib/squares.sh"; }
#   @test "e4 is a square" { run is_square e4; [ "$status" -eq 0 ]; }
#   @test "i9 is not"      { run is_square i9; [ "$status" -ne 0 ]; }`
        },
        q: [
          { k: 'mc', q: 'What is bats-core?', o: ['A testing framework for Bash scripts', 'A Bash linter', 'A package manager for shell libraries', 'A faster Bash interpreter'], a: 0, e: 'bats-core runs «@test» blocks and reports which pass and fail.' },
          { k: 'mc', q: 'After «run my_script», where is the exit status?', o: ['In $status', 'In $?', 'In $output', 'In $result'], a: 0, e: '«run» stores the status in «$status» and always succeeds itself.' },
          { k: 'fill', q: 'Capture the command\'s status and output in a bats test.', code: R`@test "shows help" {
  ___ ./tool.sh -h
  [ "$status" -eq 0 ]
}`, a: ['run'], e: '«run» runs a command and sets «$status», «$output» and «$lines».' },
          { k: 'out', code: R`is_square() { [[ $1 =~ ^[a-h][1-8]$ ]]; }
for s in e4 i9 h8 e; do
  is_square "$s" && echo "$s yes" || echo "$s no"
done`, o: ['e4 yes\ni9 no\nh8 yes\ne no', 'e4 yes\ni9 yes\nh8 yes\ne no', 'e4 yes\ni9 no\nh8 yes\ne yes', 'e4 yes\ni9 no\nh8 no\ne no'], a: 0, e: 'The regex needs exactly one letter a–h and one digit 1–8.' },
          { k: 'mc', q: 'Which helper library adds «assert_output» and «assert_success»?', o: ['bats-assert', 'shellcheck', 'shfmt', 'bats-runner'], a: 0, e: 'bats-assert (with bats-support) provides the assert_* helpers.' },
          { k: 'bug', code: R`@test "fails without arguments" {
  run ./backup.sh
  [ "$status" -eq 0 ]
  [[ $output == *usage* ]]
}`, a: 3, e: 'The test says the script should fail, but it checks for status 0 (success). It should check for a non-zero status.', fix: '  [ "$status" -ne 0 ]' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`set -e
f() {
  false
  echo "in f"
}
f || echo "f failed"
echo "end"`, o: ['in f\nend', 'f failed\nend', 'in f\nf failed\nend', '(nothing)'], a: 0, e: 'Because «f» is on the left of «||», «set -e» is ignored inside it, so «false» does not stop it and «f» succeeds.' },
      { k: 'out', code: R`set -u
echo "${"${"}name:-guest}"
echo "after"`, o: ['guest\nafter', 'guest', '(nothing)', 'after'], a: 0, e: 'A default expansion does not count as using an unset variable, so «set -u» is happy.' },
      { k: 'out', code: R`url="https://example.com/files/games.zip"
echo "${"${"}url#*://}"
echo "${"${"}url##*.}"`, o: ['example.com/files/games.zip\nzip', 'https\nzip', 'example.com/files/games.zip\ncom/files/games.zip', 'files/games.zip\nzip'], a: 0, e: '«#*://» removes the scheme; «##*.» removes everything up to the last dot.' },
      { k: 'out', code: R`set -- -a -b value rest
while getopts "ab:" o; do
  echo "$o ${"${"}OPTARG:-none}"
done`, o: ['a none\nb value', 'a none\nb none', 'a\nb', 'a none\nb value\nrest none'], a: 0, e: '«-a» takes no value, so OPTARG is unset; «-b» takes «value». Parsing stops at «rest».' },
      { k: 'out', code: R`trap 'echo "bye"' EXIT
f() { echo "in f"; exit 0; echo "unreachable"; }
f
echo "after f"`, o: ['in f\nbye', 'in f\nafter f\nbye', 'in f\nunreachable\nbye', 'in f'], a: 0, e: '«exit» inside a function ends the whole script, and the EXIT trap still runs.' },
      { k: 'out', code: R`s="2026-12-01"
y=${"${"}s%%-*}
d=${"${"}s##*-}
echo "$d/$y"`, o: ['01/2026', '2026/01', '12-01/2026', '01/2026-12'], a: 0, e: '«%%-*» keeps everything before the first dash; «##*-» keeps everything after the last one.' },
      { k: 'mc', q: 'Which signal does a service manager usually send to ask a program to stop?', o: ['TERM', 'KILL', 'INT', 'EXIT'], a: 0, e: 'TERM is the polite stop. KILL comes later if the program ignores it.' },
      { k: 'mc', q: 'Why might «set -o pipefail» make «long_command | head -n 1» fail?', o: ['head exits early, so long_command is killed by SIGPIPE and returns non-zero', 'head is not allowed in pipelines', 'pipefail forbids more than one pipe', 'head always fails'], a: 0, e: 'When the reader closes the pipe, the writer gets SIGPIPE and its failure is reported.' },
      { k: 'mc', q: 'What does «source lib.sh» do that «bash lib.sh» does not?', o: ['Runs the file in the current shell, so its functions and variables stay available', 'Checks the file for syntax errors only', 'Makes the file executable', 'Runs it in the background'], a: 0, e: '«bash lib.sh» starts a new shell, which forgets everything when it ends.' },
      { k: 'fill', q: 'Assign the default 4 to «JOBS» if it is unset or empty.', code: ': "${JOBS___4}"', a: [':='], e: '«:=» uses and assigns the default.' },
      { k: 'fill', q: 'Feed the loop from a command without using a pipe.', code: 'while read -r f; do echo "$f"; done < ___(ls)', a: ['<'], e: '«< <(cmd)» is a redirection from a process substitution.' },
      { k: 'bug', code: R`#!/usr/bin/env bash
set -euo pipefail
dest=$1
rm -rf -- "${"${"}dest}/"*
echo "cleared $dest"`, a: 4, e: 'If «dest» is empty (for example an empty argument), this becomes «rm -rf /*». Guard it with «:?».', fix: 'rm -rf -- "${dest:?dest is empty}/"*' },
      { k: 'bug', code: R`#!/usr/bin/env bash
set -e
count=0
for f in *.pgn; do
  (( count++ ))
done
echo "$count files"`, a: 5, e: 'On the first turn «count++» evaluates to 0, which is status 1, so in modern Bash «set -e» stops the script silently.', fix: '  count=$(( count + 1 ))' },
      { k: 'mc', q: 'In bats, what does «$output» contain after «run cmd»?', o: ['Everything cmd printed to stdout and stderr', 'Only stderr', 'Only the first line', 'The exit status as text'], a: 0, e: 'By default «run» merges both streams into «$output».' }
    ]
  });
})();
