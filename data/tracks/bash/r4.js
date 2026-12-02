/* Bash — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('bash', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Performance: fewer forks, more builtins',
        b: R`
Bash is slow at computing but fast at **delegating**. Most slow scripts are slow for one reason: they start thousands of tiny processes. Starting a process (a **fork** plus an **exec**) costs around a millisecond; a builtin costs microseconds. Inside a loop over 100,000 lines, that is the difference between a fraction of a second and several minutes.

### What starts a new process?
- Every **external command**: «sed», «cut», «basename», «date», «expr», «cat», …
- Every **command substitution** «$( … )», even of a builtin (it forks a subshell).
- Every **pipeline** part and «( … )» subshell.

### Swap external tools for builtins
~~~bash
name=$(basename "$path")         # slow: fork + exec
name=${"${"}path##*/}                 # fast: parameter expansion

n=$(expr $n + 1)                 # slow
(( n++ ))                        # fast

content=$(cat notes.txt)         # forks cat
content=$(< notes.txt)           # Bash reads the file itself

line=$(printf '%-10s|' "$x")     # forks a subshell
printf -v line '%-10s|' "$x"     # printf -v writes straight into a variable

first=$(echo "$row" | cut -d, -f1)   # two processes per call
IFS=, read -r first rest <<< "$row"  # builtin read splits for you
~~~

### Let one tool do the whole job
The biggest win is often to **stop looping in Bash**. A «while read» loop that calls «grep» per line forks once per line; one «awk» program reads the file once:

~~~bash
# slow: one grep per line
while IFS= read -r user; do
  grep -q "^$user:" /etc/passwd && echo "$user exists"
done < users.txt

# fast: one awk for everything
awk -F: 'NR == FNR { want[$1]; next } $1 in want { print $1 " exists" }' users.txt /etc/passwd
~~~

### Measure, do not guess
«time» measures a command; set «TIMEFORMAT» to control the report. For careful comparisons, the tool **hyperfine** runs commands many times and reports averages.

~~~bash
time ./report.sh
hyperfine './report-old.sh' './report-new.sh'
~~~

Profile before optimising: often one loop is responsible for nearly all the time.`,
        m: ['Calling «basename», «dirname», «expr» or «cut» inside a big loop instead of parameter expansion, «(( ))» and «read».', 'Writing «$(cat file)» when «$(< file)» does the same without a process.', 'Optimising lines that run once while a loop that runs a million times is the real cost. Measure first.', 'Trying to make Bash do heavy number-crunching. Hand it to «awk» or a real programming language.'],
        s: 'External commands, «$( )», pipelines and subshells each start processes, which is slow inside loops. Prefer parameter expansion, «(( ))», «printf -v», «read» with «IFS» and «$(< file)». Better still, let one «awk» or «grep» process the whole file. Measure with «time» or hyperfine before optimising.',
        p: {
          task: 'Create a file with 20,000 paths (use «seq» and «printf»). Time a loop that uses «$(basename …)» on each one, then the same loop with «${p##*/}». Compare the two «time» reports.',
          code: R`seq 1 20000 | sed 's|^|/data/games/round-|; s|$|.pgn|' > paths.txt
time while IFS= read -r p; do n=$(basename "$p"); done < paths.txt
time while IFS= read -r p; do n=${"${"}p##*/}; done < paths.txt`
        },
        q: [
          { k: 'out', code: R`printf -v line '%s-%s' e4 e5
echo "$line"`, o: ['e4-e5', 'e4 e5', '(an empty line)', 'line'], a: 0, e: '«printf -v var» stores the formatted text in «var» instead of printing it.' },
          { k: 'out', code: R`row="Ada,1850,London"
IFS=, read -r name rating city <<< "$row"
echo "$rating $name"`, o: ['1850 Ada', 'Ada 1850', '1850', 'Ada,1850,London'], a: 0, e: 'Setting «IFS» to a comma just for «read» splits the line into fields without starting «cut».' },
          { k: 'mc', q: 'Why is «$(basename "$f")» slow inside a loop of 100,000 files?', o: ['Each call starts a subshell and a new process', 'basename reads the whole file', 'It waits for the disk every time', 'Bash re-parses the script each time'], a: 0, e: 'Forking and executing a program costs far more than parameter expansion.' },
          { k: 'fill', q: 'Read a file into a variable without starting «cat».', code: 'text=$(___ notes.txt)', a: ['<'], e: '«$(< file)» is a Bash shortcut that reads the file directly.' },
          { k: 'mc', q: 'What does hyperfine do?', o: ['Benchmarks commands by running them many times and reporting statistics', 'Lints shell scripts', 'Runs commands in parallel on many machines', 'Formats Bash code'], a: 0, e: 'hyperfine is a command-line benchmarking tool.' },
          { k: 'bug', code: R`for name in Ada Bobby; do
  printf -v '%-8s|' "$name" line
  echo "$line"
done`, a: 2, e: 'The variable name must come straight after «-v»; the format comes next. Here Bash tries to use «%-8s|» as a variable name and fails with an error like «not a valid identifier».', fix: "  printf -v line '%-8s|' \"$name\"" }
        ]
      },
      {
        t: 'Background jobs and job control',
        b: R`
Put «&» after a command to run it in the **background**: Bash starts it and immediately carries on.

~~~bash
./download-games.sh &           # start in the background
echo "Started job with PID $!"  # $! is the process ID of the last background job
./analyse.sh                    # runs at the same time
wait                            # wait for all background jobs to finish
echo "Everything done"
~~~

### wait and exit statuses
«wait» with no arguments waits for every background job. «wait PID» waits for one and **returns its exit status**, which is how you notice failures:

~~~bash
pids=()
for f in games/*.pgn; do
  ./analyse.sh "$f" &
  pids+=("$!")
done
failed=0
for pid in "${"${"}pids[@]}"; do
  wait "$pid" || failed=$(( failed + 1 ))
done
echo "$failed job(s) failed"
~~~

Without collecting the statuses, a failed background job is silently ignored, even with «set -e».

### Job control in an interactive shell
- **Ctrl+Z** pauses (suspends) the foreground program.
- «jobs» lists your jobs with numbers like «[1]».
- «bg %1» resumes job 1 in the background; «fg %1» brings it back to the foreground.
- «kill %1» sends a signal to job 1.

Job control (the «%» numbers, «fg» and «bg») is on in interactive shells and off in scripts; scripts use PIDs and «wait».

### Surviving logout
When you close a terminal, its jobs receive **SIGHUP** (hang up) and usually die. To keep a long job running:

~~~bash
nohup ./train-engine.sh > train.log 2>&1 &   # ignore SIGHUP, log to a file
disown %1                                    # or: remove a running job from the shell's list
~~~

For anything important, a terminal multiplexer such as **tmux** or a proper service (systemd, King rank) is more reliable.

### Limiting how many run at once
Starting 1,000 background jobs at once will swamp the machine. In **bash 4.3+**, «wait -n» waits for *any one* job, which makes a simple pool:

~~~bash
max=4
for f in games/*.pgn; do
  (( $(jobs -rp | wc -l) >= max )) && wait -n
  ./analyse.sh "$f" &
done
wait
~~~

For most jobs, «xargs -P» (a later lesson) is simpler and also works in Bash 3.2.`,
        m: ['Starting background jobs and never calling «wait», so the script exits (or reports success) before they finish.', 'Ignoring the exit status of background jobs. Collect PIDs and check «wait "$pid"».', 'Using «%1» job numbers inside scripts, where job control is normally off.', 'Expecting a background job to survive closing the terminal without «nohup», «disown», tmux or a service manager.'],
        s: '«cmd &» runs in the background and «$!» holds its PID. «wait» waits for all jobs, and «wait PID» returns that job\'s status, so collect PIDs to catch failures. Interactively, Ctrl+Z, «jobs», «bg» and «fg» control jobs. «nohup» and «disown» survive logout, and «wait -n» (bash 4.3+) or «xargs -P» limit concurrency.',
        p: {
          task: 'Write a script that starts three background "tasks" (functions that sleep 1–3 seconds, and one that exits with status 1). Collect their PIDs, wait for each, and print which ones failed. Time it to show they ran at the same time.',
          code: R`#!/usr/bin/env bash
task() { sleep "$1"; [[ $2 == ok ]]; }
pids=() names=()
for spec in "1 ok" "2 fail" "3 ok"; do
  set -- $spec
  task "$1" "$2" &
  pids+=("$!"); names+=("task-$1")
done
for i in "${"${"}!pids[@]}"; do
  wait "${"${"}pids[i]}" && echo "${"${"}names[i]} ok" || echo "${"${"}names[i]} FAILED"
done`
        },
        q: [
          { k: 'out', code: R`(exit 7) &
wait $!
echo "status $?"`, o: ['status 7', 'status 0', 'status 1', 'status 127'], a: 0, e: '«wait PID» returns the exit status of that background job.' },
          { k: 'out', code: R`work() { echo "$1 done"; }
work a & wait
work b & wait
echo "all"`, o: ['a done\nb done\nall', 'all\na done\nb done', 'b done\na done\nall', 'all'], a: 0, e: 'Each «wait» finishes the job before the next line starts, so the order is fixed.' },
          { k: 'mc', q: 'What does «$!» hold?', o: ['The process ID of the most recent background job', 'The exit status of the last command', 'The current shell\'s PID', 'The number of running jobs'], a: 0, e: '«$!» is the PID of the last job started with «&». «$$» is the shell\'s own PID.' },
          { k: 'fill', q: 'Pause until every background job has finished.', code: R`./a.sh &
./b.sh &
___`, a: ['wait'], e: '«wait» with no arguments waits for all background jobs.' },
          { k: 'mc', q: 'Which signal is sent to your jobs when you close the terminal?', o: ['SIGHUP', 'SIGKILL', 'SIGSTOP', 'SIGUSR1'], a: 0, e: '«nohup» makes a command ignore SIGHUP so it keeps running.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
for f in *.pgn; do
  ./convert.sh "$f" &
done
echo "All files converted"`, a: 4, e: 'The message is printed while the conversions are still running. The script must wait for the background jobs first.', fix: 'wait; echo "All files converted"' }
        ]
      },
      {
        t: 'Signals and process control',
        b: R`
A **signal** is a small message the operating system delivers to a process: "stop", "hang up", "you were interrupted". You met trapping signals in the Rook rank; here you will send them and design scripts that react well.

### Common signals
- **HUP** (1): the terminal closed; daemons often use it to mean "reload your configuration".
- **INT** (2): Ctrl+C.
- **QUIT** (3): Ctrl+\, like INT but may dump core.
- **KILL** (9): stop immediately. Cannot be caught, so no cleanup happens.
- **TERM** (15): please stop. The default for «kill», and what service managers send first.
- **USR1**, **USR2**: user-defined. Their *numbers* differ between Linux and macOS, so always use names.
- **PIPE** (13): the reader of a pipe went away.

«kill -l» lists every signal on your system.

### Sending signals
~~~bash
kill 4321               # TERM to process 4321
kill -TERM 4321         # the same, spelled out
kill -HUP "$(cat /run/chess.pid)"   # ask a daemon to reload
kill -0 4321 && echo "still running"   # signal 0: just test that the process exists
pkill -f analyse.sh     # by name pattern (procps on Linux; also on macOS)
~~~

A process killed by signal N has exit status **128 + N**: 130 for INT, 143 for TERM, 137 for KILL.

### Shutting down politely
Send TERM, give the process time to clean up, and only then use KILL:

~~~bash
kill -TERM "$pid"
for _ in 1 2 3 4 5; do
  kill -0 "$pid" 2>/dev/null || exit 0   # it has gone
  sleep 1
done
kill -KILL "$pid"
~~~

### Responsive traps in long-running scripts
Bash runs a trap only **after** the current foreground command finishes. If your script is in the middle of «sleep 300», a TERM is handled five minutes late. The fix is to sleep in the background and «wait», because «wait» is interrupted by trapped signals:

~~~bash
running=1
trap 'running=0' TERM INT
while (( running )); do
  ./check-server.sh
  sleep 60 & wait $!      # wakes immediately when a signal arrives
done
echo "Shutting down cleanly"
~~~

### Time limits
GNU coreutils provides «timeout 30 cmd», which sends TERM after 30 seconds and returns status 124. macOS does not include it by default; Homebrew's coreutils installs it as «gtimeout».`,
        m: ['Reaching for «kill -9» first. The process gets no chance to remove temp files or finish writing data.', 'Using signal numbers like «kill -10», which mean different signals on Linux and macOS. Use names such as «-USR1».', 'Expecting a trap to fire during a long «sleep». Use «sleep N & wait $!».', 'Treating exit status 143 or 137 as a normal error rather than "killed by a signal".'],
        s: 'Signals tell processes to stop, reload or react: HUP, INT, QUIT, KILL, TERM, USR1/2 and PIPE. «kill -SIGNAL pid» sends them, «kill -0» tests a PID, and a process killed by signal N exits with 128+N. Shut down with TERM, then KILL as a last resort. Use «sleep & wait» so traps respond at once, and «timeout» for time limits.',
        p: {
          task: 'Write a "server" script that prints a heartbeat every 2 seconds, using «sleep 2 & wait $!», and exits cleanly with a goodbye message on TERM or INT. Start it in the background, then stop it with «kill -TERM» and check its exit status with «wait».',
          code: R`#!/usr/bin/env bash
running=1
trap 'running=0' TERM INT
while (( running )); do
  echo "heartbeat $(date +%T)"
  sleep 2 & wait $!
done
echo "goodbye"`
        },
        q: [
          { k: 'out', code: R`sleep 5 &
pid=$!
kill -0 "$pid" && echo "alive"
kill "$pid"
wait "$pid"
echo "status $?"`, o: ['alive\nstatus 143', 'alive\nstatus 0', 'alive\nstatus 15', 'status 143'], a: 0, e: '«kill» sends TERM (15) by default, so «wait» reports 128 + 15 = 143. Bash\'s "Terminated" notice goes to stderr.' },
          { k: 'mc', q: 'What does «kill -0 PID» do?', o: ['Checks whether the process exists without sending a real signal', 'Kills the process immediately', 'Pauses the process', 'Sends signal 0, which restarts the process'], a: 0, e: 'Signal 0 only performs the existence and permission check.' },
          { k: 'mc', q: 'A job exits with status 137. What happened?', o: ['It was killed by SIGKILL (128 + 9)', 'It ran out of disk space', 'It could not find a command', 'It finished successfully'], a: 0, e: 'Statuses above 128 mean a signal: 137 − 128 = 9, which is KILL.' },
          { k: 'fill', q: 'Ask the process politely to stop.', code: 'kill -___ "$pid"', a: ['TERM', 'SIGTERM', '15'], e: 'TERM is the polite request; it is also the default.' },
          { k: 'mc', q: 'Why should scripts use signal names such as USR1 rather than numbers?', o: ['Some signal numbers differ between operating systems', 'Numbers are slower', 'Bash does not accept numbers', 'Names can be trapped but numbers cannot'], a: 0, e: 'For example USR1 is 10 on Linux but 30 on macOS.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
trap 'echo "stopping"; exit 0' TERM
while true; do
  ./poll.sh
  sleep 600
done`, a: 5, e: 'A trap waits for the foreground «sleep» to finish, so a TERM can take ten minutes to be handled. Sleep in the background and wait.', fix: '  sleep 600 & wait $!' }
        ]
      },
      {
        t: 'Parallel work with xargs and GNU parallel',
        b: R`
### xargs: turning input into arguments
Many commands take file names as **arguments**, not on stdin. «xargs» reads items from stdin and runs a command with them as arguments:

~~~bash
printf '%s\n' a.txt b.txt c.txt | xargs rm          # runs: rm a.txt b.txt c.txt
find . -name '*.tmp' -print0 | xargs -0 rm -f       # safe with any file name
printf '%s\n' 1 2 3 4 5 | xargs -n 2 echo           # two per command
~~~

~~~text
1 2
3 4
5
~~~

Key options:
- «-0»: items are separated by NUL bytes, matching «find -print0». This is the **only** fully safe way, because file names may contain spaces, quotes and even new lines.
- «-n N»: at most N items per command.
- «-I {}»: run once per item, replacing «{}» in the command.
- «-P N»: run up to N commands **in parallel**.

~~~bash
# convert every PGN to JSON, 4 at a time
find games -name '*.pgn' -print0 |
  xargs -0 -n 1 -P 4 ./pgn2json.sh

# one command per item, item placed in the middle
printf '%s\n' alpha beta | xargs -I {} echo "Analysing {} now"
~~~

### find -exec
«find» can run commands itself. «-exec cmd {} +» passes many files per command, like «xargs»:

~~~bash
find logs -name '*.log' -mtime +30 -exec gzip {} +
~~~

### GNU parallel
**GNU parallel** is a separate tool (install «parallel» with your package manager) that does what «xargs -P» does with more features: it keeps output from different jobs separate, shows progress, retries and can spread work over several machines.

~~~bash
parallel -j 8 ./pgn2json.sh ::: games/*.pgn
find games -name '*.pgn' | parallel --bar gzip
~~~

### Output order
Parallel jobs finish in any order, so their output can interleave. With «xargs -P», write each job's results to its own file. «parallel --keep-order» prints results in input order.`,
        m: ['Piping «find» to «xargs» without «-print0» and «-0», so names with spaces become several arguments.', 'Expecting output from parallel jobs to come out in order.', 'Running hundreds of CPU-heavy jobs at once. Match «-P» to the number of cores («nproc» on Linux, «sysctl -n hw.ncpu» on macOS).', 'Using «-I {}» when the command could take many files at once. It starts one process per item, which is slower.'],
        s: '«xargs» turns stdin items into arguments: «-0» with «find -print0» for safe names, «-n» to batch, «-I {}» to place each item, «-P» for parallel runs. «find -exec … {} +» is an alternative. GNU parallel adds progress, ordering and remote execution. Parallel output order is not guaranteed.',
        p: {
          task: 'Create 20 small text files, then use «find -print0 | xargs -0 -P 4 -n 1» to compress them with «gzip» four at a time. Time it against a plain «for» loop.',
          code: R`mkdir -p bulk
for i in $(seq 1 20); do seq 1 50000 > "bulk/file-$i.txt"; done
time (find bulk -name '*.txt' -print0 | xargs -0 -P 4 -n 1 gzip)
ls bulk | head -n 3`
        },
        q: [
          { k: 'out', code: R`printf 'a\nb\nc\n' | xargs echo`, o: ['a b c', 'a\nb\nc', 'abc', 'echo a b c'], a: 0, e: '«xargs» collects the items and runs «echo» once with all three as arguments.' },
          { k: 'out', code: R`printf 'a\nb\nc\n' | xargs -n 2 echo`, o: ['a b\nc', 'a b c', 'a\nb\nc', 'a b\nb c'], a: 0, e: '«-n 2» gives at most two items to each «echo».' },
          { k: 'out', code: R`printf 'x\0y z\0' | xargs -0 -n 1 echo`, o: ['x\ny z', 'x\ny\nz', 'x y z', 'xy z'], a: 0, e: 'With «-0», items are split only at NUL bytes, so «y z» stays one argument.' },
          { k: 'fill', q: 'Run up to 8 commands at the same time.', code: "find . -name '*.png' -print0 | xargs -0 ___ 8 -n 1 optipng", a: ['-P'], e: '«-P N» sets the number of parallel processes.' },
          { k: 'mc', q: 'Why use «find -print0 | xargs -0»?', o: ['File names may contain spaces or new lines; NUL bytes cannot appear in names', 'It is the only way find can print', 'It sorts the files', 'It makes find skip hidden files'], a: 0, e: 'NUL is the one byte that cannot be part of a file path, so it is a safe separator.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
# delete editor backup files, even ones with spaces in the name
find . -name '*~' -print0 | xargs rm -f`, a: 3, e: '«find» separates names with NUL bytes, but «xargs» without «-0» splits on spaces and new lines.', fix: "find . -name '*~' -print0 | xargs -0 rm -f" }
        ]
      },
      {
        t: 'Associative arrays (bash 4+)',
        b: R`
An **associative array** (also called a map or dictionary) stores values under **string keys** instead of numbers. Bash added them in version 4.0, so they **do not work in the Bash 3.2 that ships with macOS**.

~~~bash
declare -A rating          # -A is required: without it you get an indexed array
rating[Magnus]=2830
rating[Hikaru]=2802
rating["Ding Liren"]=2780

echo "${"${"}rating[Magnus]}"            # 2830
echo "${"${"}#rating[@]}"                # 3 keys
for name in "${"${"}!rating[@]}"; do     # loop over the keys
  echo "$name: ${"${"}rating[$name]}"
done
~~~

**The order of keys is not defined.** If you need sorted output, pipe it through «sort»:

~~~bash
for name in "${"${"}!rating[@]}"; do
  printf '%s %s\n' "${"${"}rating[$name]}" "$name"
done | sort -rn
~~~

### Checking and removing keys
~~~bash
[[ -v rating[Magnus] ]] && echo "has Magnus"     # bash 4.3+
[[ ${"${"}rating[Bobby]+set} ]] || echo "no Bobby"    # works in all bash 4 versions
unset 'rating[Hikaru]'
declare -A openings=([e4]="King's Pawn" [d4]="Queen's Pawn")   # define all at once
~~~

### Counting things
A classic use is counting occurrences:

~~~bash
declare -A count
while read -r move; do
  count[$move]=$(( ${"${"}count[$move]:-0} + 1 ))
done < moves.txt
for m in "${"${"}!count[@]}"; do echo "${"${"}count[$m]} $m"; done | sort -rn | head
~~~

### Without Bash 4
If your script must run on macOS's Bash 3.2, you have three options:
- Use a «case» statement as a fixed lookup table (fast and portable).
- Keep two indexed arrays in parallel, keys in one and values in the other.
- Let «awk» do it: awk has had associative arrays since the 1970s.

~~~bash
piece_value() {
  case $1 in
    P) echo 1 ;; N|B) echo 3 ;; R) echo 5 ;; Q) echo 9 ;; *) echo 0 ;;
  esac
}
awk '{ count[$1]++ } END { for (m in count) print count[m], m }' moves.txt
~~~`,
        m: ['Forgetting «declare -A». Bash then treats the keys as arithmetic (usually 0), so every key overwrites the same item.', 'Expecting keys to come out in insertion or alphabetical order.', 'Using associative arrays in a script with «#!/bin/sh» or on macOS\'s Bash 3.2, which fails with «declare: -A: invalid option».', 'Leaving the key unquoted when it contains spaces in an unset command: write «unset \'arr[my key]\'».'],
        s: '«declare -A map» creates an associative array (bash 4+). Set with «map[key]=value», read with «${map[key]}», list keys with «${!map[@]}» (in no particular order) and count with «${#map[@]}». Test keys with «[[ -v map[k] ]]» (4.3+) or «${map[k]+set}». For Bash 3.2, use «case», parallel arrays or awk.',
        p: {
          task: 'Using Bash 4 or newer, read a list of game results («white black result» per line) and count wins for each player in an associative array. Print the table sorted by wins. Then write the same thing in one «awk» command.',
          code: R`#!/usr/bin/env bash
declare -A wins
while read -r white black result; do
  case $result in
    1-0) wins[$white]=$(( ${"${"}wins[$white]:-0} + 1 )) ;;
    0-1) wins[$black]=$(( ${"${"}wins[$black]:-0} + 1 )) ;;
  esac
done < results.txt
for p in "${"${"}!wins[@]}"; do echo "${"${"}wins[$p]} $p"; done | sort -rn`
        },
        q: [
          { k: 'mc', q: 'Which Bash version introduced associative arrays?', o: ['4.0', '3.2', '2.0', '5.0'], a: 0, e: 'They arrived in Bash 4.0 (2009), which is why macOS\'s 3.2 lacks them.' },
          { k: 'fill', q: 'Create an associative array called «elo».', code: 'declare ___ elo', a: ['-A'], e: '«declare -A» creates an associative array. Lowercase «-a» is an indexed array.' },
          { k: 'mc', q: 'In what order does «for k in "${!map[@]}"» visit the keys?', o: ['No guaranteed order', 'Alphabetical', 'Insertion order', 'Reverse insertion order'], a: 0, e: 'Associative arrays are hash tables. Sort the output if order matters.' },
          { k: 'out', code: R`printf 'e4\nd4\ne4\nc4\ne4\n' | awk '{ c[$1]++ } END { print c["e4"], c["d4"], c["g3"] + 0 }'`, o: ['3 1 0', '3 1', '1 1 1', '3 1 1'], a: 0, e: 'awk counts each move in an associative array. A missing key is empty, and «+ 0» turns it into 0.' },
          { k: 'out', code: R`value_of() {
  case $1 in
    P) echo 1 ;; N|B) echo 3 ;; R) echo 5 ;; Q) echo 9 ;; *) echo 0 ;;
  esac
}
echo "$(value_of N) $(value_of Q) $(value_of K)"`, o: ['3 9 0', '3 9 9', '1 9 0', 'N Q K'], a: 0, e: 'A «case» lookup is the portable substitute for a small fixed map. «K» falls through to the default.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
capital=()
capital[France]="Paris"
capital[Norway]="Oslo"
echo "${"${"}capital[France]}"`, a: 2, e: 'Without «declare -A», «capital» is an indexed array: «France» and «Norway» are evaluated as arithmetic (0), so the second assignment overwrites the first and this prints «Oslo».', fix: 'declare -A capital' }
        ]
      },
      {
        t: 'Advanced expansions and builtins',
        b: R`
### Arithmetic power tools
«$(( ))» supports more than the basics: the ternary operator, bit operations and other number bases.

~~~bash
a=5; b=9
echo $(( a > b ? a : b ))     # 9   (condition ? if-true : if-false)
echo $(( 16#ff ))             # 255 (base 16)
echo $(( 2#1010 ))            # 10  (base 2)
echo $(( 1 << 4 ))            # 16  (shift left)
echo $(( 6 & 3 )) $(( 6 | 3 ))   # 2 7  (bitwise and, or)
~~~

Careful: numbers with a leading zero are read as **octal**, so «$(( 08 ))» is an error. Strip zeros or write «$(( 10#08 ))».

### Expansions on whole arrays
Most parameter expansions work on every item at once:

~~~bash
files=(a.txt b.txt c.txt)
echo "${"${"}files[@]%.txt}"             # a b c
echo "${"${"}files[@]/#/backup/}"        # backup/a.txt backup/b.txt backup/c.txt
printf -- '--include=%s\n' "${"${"}files[@]}"
echo "${"${"}!BASH_*}"                   # names of all variables starting with BASH_
~~~

### Reading lines into an array (bash 4+)
«mapfile» (also called «readarray») reads lines straight into an array, without a loop:

~~~bash
mapfile -t players < players.txt      # -t removes the trailing new lines
echo "${"${"}#players[@]} players, first is ${"${"}players[0]}"
mapfile -t -d '' files < <(find . -name '*.pgn' -print0)   # NUL-separated (bash 4.4+)
~~~

In Bash 3.2, use «while IFS= read -r line; do arr+=("$line"); done < file».

### Namerefs (bash 4.3+)
«local -n» (or «declare -n») makes a variable that is another name for a different variable. It lets functions fill arrays chosen by the caller:

~~~bash
add_move() {
  local -n list=$1      # list now refers to the caller's array
  list+=("$2")
}
moves=()
add_move moves e4
add_move moves e5
echo "${"${"}moves[@]}"      # e4 e5
~~~

### Quoting for reuse
«printf '%q'» quotes a string so it can be safely read back by the shell. **Bash 4.4+** also has «${"${"}var@Q}». Both are handy for logging the exact command a script is about to run:

~~~bash
args=(--name "Magnus Carlsen" --rating 2830)
printf 'Running: engine'; printf ' %q' "${"${"}args[@]}"; echo
~~~

### Case conversion (bash 4+)
«${"${"}v^^}» upper, «${"${"}v,,}» lower, «${"${"}v^}» capitalise first letter. «declare -l name» lowercases everything assigned to «name» automatically.`,
        m: ['Forgetting that leading zeros mean octal: «$(( 09 + 1 ))» fails. Use «10#09».', 'Using «mapfile», namerefs, «${v@Q}» or case conversion in a script that also has to run on Bash 3.2.', 'Giving a nameref the same name as the variable it refers to («local -n moves=moves»), which creates a circular reference.', 'Forgetting «-t» with «mapfile», leaving a new-line character at the end of every item.'],
        s: '«$(( ))» supports «?:», bit operators and bases like «16#ff»; leading zeros mean octal. Parameter expansions apply to every array item. Bash 4+ adds «mapfile -t», case conversion «${v^^}»/«${v,,}», 4.3 adds namerefs («local -n»), and 4.4 adds «${v@Q}». «printf %q» quotes text safely in every version.',
        p: {
          task: 'Write a function that takes a time like «09:05» and prints the total minutes, handling leading zeros correctly with «10#». Then print a list of files with their «.pgn» ending replaced by «.json» using a single array expansion.',
          code: R`to_minutes() {
  local h=${"${"}1%:*} m=${"${"}1#*:}
  echo $(( 10#$h * 60 + 10#$m ))
}
to_minutes "09:05"
games=(round1.pgn round2.pgn final.pgn)
printf '%s\n' "${"${"}games[@]/%.pgn/.json}"`
        },
        q: [
          { k: 'out', code: R`echo $(( 16#ff )) $(( 2#1010 )) $(( 8#17 ))`, o: ['255 10 15', '16 2 8', 'ff 1010 17', '255 1010 15'], a: 0, e: '«base#digits» reads a number in that base: ff hex is 255, 1010 binary is 10, 17 octal is 15.' },
          { k: 'out', code: R`x=5; y=9
echo $(( x > y ? x : y ))`, o: ['9', '5', '1', '0'], a: 0, e: 'The ternary operator picks the larger value here.' },
          { k: 'out', code: R`a=(x y z)
printf '%s\n' "${"${"}a[@]/#/--}"`, o: ['--x\n--y\n--z', '--x y z', 'x--\ny--\nz--', '--\nx\ny\nz'], a: 0, e: '«/#» replaces at the start of each item, so «--» is added to every element.' },
          { k: 'out', code: R`h="08"
echo $(( 10#$h + 1 ))`, o: ['9', 'error: value too great for base', '81', '1'], a: 0, e: '«10#» forces base 10, so the leading zero is not treated as octal.' },
          { k: 'fill', q: 'Read every line of «names.txt» into the array «names», removing new lines (bash 4+).', code: 'mapfile ___ names < names.txt', a: ['-t'], e: '«-t» strips the trailing new line from each line.' },
          { k: 'mc', q: 'What does «local -n ref=$1» do inside a function (bash 4.3+)?', o: ['Makes ref another name for the variable whose name is in $1', 'Copies the value of $1 into ref', 'Declares ref as a number', 'Makes ref read-only'], a: 0, e: 'A nameref lets the function read and change the caller\'s variable by name.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
month="09"
next=$(( month + 1 ))
echo "Next month: $next"`, a: 3, e: '«09» starts with a zero, so Bash reads it as octal, and 9 is not an octal digit: «value too great for base». Force base 10.', fix: 'next=$(( 10#$month + 1 ))' }
        ]
      },
      {
        t: 'Portability: POSIX sh versus Bash',
        b: R`
Not every system runs Bash for every script. On Debian and Ubuntu, «/bin/sh» is **dash**, a small, fast shell that follows the **POSIX** standard and nothing more. Alpine Linux (common in Docker images) uses **BusyBox ash** and has no Bash unless you install it. If your script starts with «#!/bin/sh», it must avoid Bash-only features, often called **bashisms**.

### Common bashisms and POSIX replacements
- «[[ $a == b ]]» → «[ "$a" = b ]» (one «=», quote every variable)
- «(( n++ ))» → «n=$((n + 1))»
- arrays → «set -- a b c» and «"$@"», or several variables
- «function f { … }» → «f() { … }»
- «{1..5}» → «seq 1 5» or a «while» loop
- «<<< "$s"» → «printf '%s\n' "$s" | cmd»
- «<(cmd)» → a temporary file
- «echo -e» → «printf»
- «source file» → «. file»
- «$RANDOM», «${"${"}var//a/b}», «${"${"}var:0:3}» → «awk», «sed» or «cut»
- «&>file» → «>file 2>&1»

~~~bash
#!/bin/sh
# POSIX version of a small script
set -eu
name=${"${"}1:-world}
count=0
for f in ./*.pgn; do
  [ -e "$f" ] || continue
  count=$((count + 1))
done
printf 'Hello, %s. You have %d games.\n' "$name" "$count"
~~~

### Choosing your shebang
- Use «#!/usr/bin/env bash» when you use Bash features. It finds Bash on «PATH», which matters on macOS where a newer Bash from Homebrew lives in «/opt/homebrew/bin».
- Use «#!/bin/sh» only for scripts you have checked to be POSIX, such as tiny Docker entrypoints on Alpine.
- Running «sh script.sh» ignores the shebang and uses «sh», even for a Bash script.

### Checking portability
- **ShellCheck** reads the shebang: with «#!/bin/sh» it warns about every bashism (codes starting SC3).
- «checkbashisms» (from Debian's devscripts package) looks for bashisms too.
- Test with «dash script.sh» or in an Alpine container.

~~~bash
shellcheck --shell=sh entrypoint.sh
dash -n entrypoint.sh     # syntax check with dash
~~~

**Rule of thumb:** use POSIX sh when the environment forces it; otherwise write clear Bash and say so in the shebang. Half-POSIX scripts with a «/bin/sh» shebang and Bash features are the worst of both.`,
        m: ['Writing Bash features in a script with «#!/bin/sh». It works on macOS (where sh is Bash in POSIX mode) and breaks on Debian or Alpine.', 'Using «==» inside «[ ]» in a POSIX script. POSIX «test» only knows «=».', 'Running a Bash script with «sh script.sh», which ignores the Bash shebang.', 'Assuming Bash exists inside a minimal Docker image such as Alpine.'],
        s: '«/bin/sh» is often dash (Debian/Ubuntu) or BusyBox ash (Alpine), which only support POSIX. Bashisms such as «[[ ]]», arrays, «(( ))», brace ranges, «<<<», «<( )», «source» and «function» need POSIX replacements in sh scripts. Pick the shebang honestly and check with ShellCheck, checkbashisms or dash.',
        p: {
          task: 'Rewrite this Bash script as POSIX sh and check it with «dash -n» (or ShellCheck with «--shell=sh»): it loops over «{1..3}», tests with «[[ $n == 2 ]]», and counts with «(( c++ ))».',
          code: R`#!/bin/sh
c=0
for n in 1 2 3; do
  if [ "$n" = 2 ]; then
    c=$((c + 1))
  fi
done
printf '%d\n' "$c"`
        },
        q: [
          { k: 'mc', q: 'On Debian and Ubuntu, which shell is «/bin/sh»?', o: ['dash', 'bash', 'zsh', 'fish'], a: 0, e: 'Debian switched «/bin/sh» to dash for speed. It only supports POSIX features.' },
          { k: 'mc', q: 'Which of these is a bashism that fails in POSIX sh?', o: ['«[[ $x == y ]]»', '«[ "$x" = y ]»', '«x=$((x + 1))»', '«f() { echo hi; }»'], a: 0, e: '«[[ ]]» is a Bash/ksh/zsh keyword. The other three are POSIX.' },
          { k: 'out', code: R`set -- red green blue
count=0
for c in "$@"; do
  [ "$c" = green ] && continue
  count=$((count + 1))
done
printf '%s %d\n' "$1" "$count"`, o: ['red 2', 'red 3', 'green 2', 'blue 2'], a: 0, e: 'This is POSIX-friendly: «set --» is the portable stand-in for an array, and «green» is skipped.' },
          { k: 'fill', q: 'Load «lib.sh» in a POSIX sh script.', code: '___ ./lib.sh', a: ['.'], e: 'POSIX spells it «.»; «source» is a Bash synonym.' },
          { k: 'out', code: R`s="checkmate"
printf '%s\n' "$s" | cut -c1-5`, o: ['check', 'mate', 'checkmate', 'c'], a: 0, e: '«cut -c1-5» is the POSIX way to take the first five characters, where Bash would use «${s:0:5}».' },
          { k: 'bug', code: R`#!/bin/sh
for f in ./*.log; do
  if [ "$f" == "./debug.log" ]; then
    continue
  fi
  gzip "$f"
done`, a: 3, e: 'POSIX «test» only knows «=». dash rejects «==» with an error like «unexpected operator».', fix: '  if [ "$f" = "./debug.log" ]; then' }
        ]
      },
      {
        t: 'Portability: Bash versions and GNU versus BSD tools',
        b: R`
Even among Bash scripts, two differences cause most "works on my machine" bugs: the **Bash version**, and the **flavour of the tools** the script calls.

### Bash 3.2 (macOS) versus Bash 5 (Linux)
Apple ships Bash 3.2 (released in 2006) because later versions use the GPLv3 licence. Features that **need bash 4 or newer** include:
- associative arrays («declare -A»), «mapfile»/«readarray»
- case conversion «${"${"}v^^}» and «${"${"}v,,}»; «;&» and «;;&» in «case»
- «globstar» («**»), brace steps «{1..10..2}» and zero padding «{01..10}»
- «|&» and «&>>»; «coproc»
- 4.3: negative indexes «${"${"}a[-1]}», namerefs, «wait -n»
- 4.4: «${"${"}v@Q}», empty arrays allowed under «set -u»
- 5.0: «$EPOCHSECONDS» and «$EPOCHREALTIME»

Mac users install a modern Bash with «brew install bash»; with the «#!/usr/bin/env bash» shebang their scripts then pick it up from «PATH». A script that needs a version can check it:

~~~bash
if (( BASH_VERSINFO[0] < 4 )); then
  echo "This script needs bash 4 or newer (you have $BASH_VERSION)" >&2
  exit 1
fi
~~~

### GNU versus BSD tools
Linux usually has **GNU** coreutils, sed, grep and find. macOS and the BSDs have **BSD** versions with different options:

- In-place edit: GNU «sed -i 's/a/b/' f»; BSD «sed -i '' 's/a/b/' f»; both accept «sed -i.bak».
- Dates: GNU «date -d '2026-12-01' +%s»; BSD «date -j -f '%Y-%m-%d' '2026-12-01' +%s».
- File size: GNU «stat -c %s f»; BSD «stat -f %z f». Portable: «wc -c < f».
- Perl regex: GNU «grep -P»; BSD grep has no «-P». Use «grep -E» where possible.
- Only GNU «find» has «-printf».
- «timeout» is GNU coreutils only.

~~~bash
# portable file size in bytes
size=$(wc -c < "$file")
size=$(( size ))          # strip the padding some wc versions add

# detect the platform when you must
case $(uname -s) in
  Darwin) sed -i '' "s/old/new/" "$file" ;;
  *)      sed -i "s/old/new/" "$file" ;;
esac
~~~

On a Mac, «brew install coreutils gnu-sed grep» adds the GNU tools with a «g» prefix («gdate», «gsed», «ggrep»).

### A portability checklist
- Pick a minimum Bash version and test on it (Docker makes this easy: the official «bash» image has tags such as «bash:3.2» and «bash:5.2»).
- Stick to POSIX options of external tools where you can.
- Run ShellCheck: it knows many version and portability problems.
- In CI, run tests on both Linux and macOS if users run both.`,
        m: ['Developing on Linux with Bash 5 features and shipping to Mac users, whose «/bin/bash» is 3.2.', 'Using «sed -i» without a suffix in a script meant for both Linux and macOS.', 'Relying on GNU-only options such as «grep -P», «date -d» or «find -printf» without checking the platform.', 'Hard-coding «#!/bin/bash» on macOS, which always picks the old 3.2 even when a newer Bash is installed.'],
        s: 'macOS ships Bash 3.2; Linux usually has Bash 5. Associative arrays, mapfile, case conversion, globstar, namerefs, «wait -n», «${v@Q}» and more need bash 4+ (some 4.3/4.4/5.0). Check «BASH_VERSINFO» when it matters. GNU and BSD tools differ in «sed -i», «date», «stat», «grep -P» and «find -printf»; prefer POSIX options or detect the platform with «uname».',
        p: {
          task: 'Take a script you wrote on Linux and run it in the official Docker images «bash:3.2» and «bash:5.2» (for example «docker run --rm -v "$PWD":/w -w /w bash:3.2 bash script.sh»). Fix any differences, or add a clear version check at the top.',
          code: R`#!/usr/bin/env bash
if (( BASH_VERSINFO[0] < 4 )); then
  echo "needs bash 4+, found $BASH_VERSION" >&2
  exit 1
fi
declare -A seen
for w in e4 e5 e4; do seen[$w]=1; done
echo "${"${"}#seen[@]} unique moves"`
        },
        q: [
          { k: 'mc', q: 'Why does macOS still ship Bash 3.2?', o: ['Later versions are licensed under GPLv3, which Apple avoids', 'Bash 4 does not compile on macOS', 'Bash 3.2 is faster', 'Apple wrote Bash 3.2 itself'], a: 0, e: 'Bash 4.0 and later use GPLv3. Apple moved to zsh as the default interactive shell instead.' },
          { k: 'mc', q: 'Which feature works in Bash 3.2?', o: ['«${var//a/b}»', '«declare -A»', '«mapfile»', '«${var,,}»'], a: 0, e: 'Pattern replacement is old. The other three need Bash 4.' },
          { k: 'out', code: R`f=$(mktemp)
printf 'abcde' > "$f"
size=$(wc -c < "$f")
echo "$(( size )) bytes"
rm -f "$f"`, o: ['5 bytes', '6 bytes', '       5 bytes', '0 bytes'], a: 0, e: '«wc -c < file» works everywhere; «$(( ))» strips the leading spaces that BSD «wc» adds.' },
          { k: 'out', code: R`v=3.2.57
major=${"${"}v%%.*}
if (( major < 4 )); then echo "old bash"; else echo "modern bash"; fi`, o: ['old bash', 'modern bash', '3', 'error'], a: 0, e: '«%%.*» keeps only the major version, 3, which is below 4.' },
          { k: 'fill', q: 'Edit «config.ini» in place in a way that works with both GNU and BSD sed.', code: "sed ___ 's/debug=1/debug=0/' config.ini", a: ['-i.bak'], e: 'An attached backup suffix is accepted by both versions.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
# should run on macOS and Linux
file=$1
bytes=$(stat -c %s "$file")
echo "$file is $bytes bytes"`, a: 4, e: '«stat -c» is GNU-only; macOS stat uses «-f». Use a portable method.', fix: 'bytes=$(( $(wc -c < "$file") ))' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`n=0
for i in 1 2 3 4 5 6 7 8 9 10; do
  (( n += i ))
done
echo "$n"`, o: ['55', '10', '45', '12345678910'], a: 0, e: 'Arithmetic with the builtin «(( ))» needs no external process: 1 + 2 + … + 10 = 55.' },
      { k: 'out', code: R`printf 'one\ntwo\n' | xargs -I {} echo "<{}>"`, o: ['<one>\n<two>', '<one two>', '<{}>\n<{}>', 'one\ntwo'], a: 0, e: '«-I {}» runs the command once per line, replacing «{}» each time.' },
      { k: 'out', code: R`files=(a.pgn b.pgn)
echo "${"${"}files[@]%.pgn}"`, o: ['a b', 'a.pgn b.pgn', 'a', '.pgn .pgn'], a: 0, e: 'Suffix removal applies to every item of the array.' },
      { k: 'out', code: R`(exit 3) & p1=$!
(exit 0) & p2=$!
wait "$p1"; s1=$?
wait "$p2"; s2=$?
echo "$s1 $s2"`, o: ['3 0', '0 0', '0 3', '3 3'], a: 0, e: '«wait PID» returns each job\'s own status, whatever order they finish in.' },
      { k: 'out', code: R`echo $(( 1 << 3 )) $(( 7 & 2 )) $(( 4 | 1 ))`, o: ['8 2 5', '3 2 5', '8 9 5', '8 2 4'], a: 0, e: '1 shifted left 3 is 8; 7 AND 2 is 2; 4 OR 1 is 5.' },
      { k: 'mc', q: 'What is the safest way to limit a big batch to 4 parallel jobs in Bash 3.2?', o: ['«xargs -0 -P 4»', '«wait -n»', '«coproc»', '«mapfile -P 4»'], a: 0, e: '«wait -n» needs Bash 4.3; «xargs -P» works everywhere.' },
      { k: 'mc', q: 'A script with «#!/bin/sh» uses «[[ ]]» and arrays. Where will it most likely fail?', o: ['On Debian/Ubuntu (dash) and Alpine (BusyBox ash)', 'Only on macOS', 'Only on Windows', 'Nowhere: all shells support them'], a: 0, e: 'On macOS «/bin/sh» happens to be Bash, which hides the problem until the script reaches Linux.' },
      { k: 'mc', q: 'Which approach stops a process most politely?', o: ['Send TERM, wait, and use KILL only if it is still running', 'Send KILL straight away', 'Send STOP', 'Close the terminal'], a: 0, e: 'TERM lets the process clean up; KILL gives it no chance.' },
      { k: 'mc', q: 'Why is «$(cat file)» slower than «$(< file)»?', o: ['cat is an external program, so Bash must fork and exec it', 'cat reads the file twice', 'cat adds new lines', '$(< file) is cached'], a: 0, e: '«$(< file)» is handled by Bash itself.' },
      { k: 'fill', q: 'Keep the job running after you log out.', code: '___ ./long-task.sh > task.log 2>&1 &', a: ['nohup'], e: '«nohup» makes the command ignore SIGHUP.' },
      { k: 'fill', q: 'Pass found files safely to xargs.', code: "find . -name '*.bak' ___ | xargs -0 rm -f", a: ['-print0'], e: '«-print0» separates names with NUL bytes to match «xargs -0».' },
      { k: 'bug', code: R`#!/usr/bin/env bash
declare -a scores
scores[Ada]=12
scores[Bobby]=9
echo "Ada has ${"${"}scores[Ada]}"`, a: 2, e: '«-a» declares an indexed array, so the string keys are treated as 0 and Bobby overwrites Ada. Use «-A» (bash 4+).', fix: 'declare -A scores' },
      { k: 'bug', code: R`#!/usr/bin/env bash
running=1
trap 'running=0' TERM
while (( running )); do
  work
  sleep 300
done`, a: 6, e: 'The trap cannot run until «sleep 300» ends, so shutdown is delayed by up to five minutes. Sleep in the background and wait.', fix: '  sleep 300 & wait $!' },
      { k: 'out', code: R`hex=$(printf '%x' 255)
echo "$hex $(( 16#$hex ))"`, o: ['ff 255', '255 ff', 'FF 255', 'ff ff'], a: 0, e: '«printf %x» converts to hexadecimal, and «16#» converts back.' }
    ]
  });
})();
