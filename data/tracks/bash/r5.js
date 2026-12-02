/* Bash — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('bash', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Style guides and shfmt',
        b: R`
A script is read far more often than it is written, usually by someone in a hurry at 3 a.m. during an outage. A consistent style makes that person's life easier. The most widely followed reference is the **Google Shell Style Guide**. Its main points:

- Use **Bash** for executables, starting with «#!/bin/bash» (many other teams, and this course, prefer «#!/usr/bin/env bash»), and keep scripts small. Google's guide suggests that a script over about 100 lines, or with complex control flow, should probably be rewritten in a structured language.
- Indent with **2 spaces**, no tabs. Keep lines to 80 characters.
- Put «; then» and «; do» on the same line as «if», «for» and «while».
- Function names and local variables in **lower_snake_case**; constants and exported variables in **UPPER_SNAKE_CASE**, declared «readonly».
- Declare function variables with «local». Put all functions near the top and call «main "$@"» at the bottom.
- Use «$(command)», never backticks; use «[[ … ]]» over «[ … ]» and «test»; quote variables.
- Send error messages to stderr; give every file a header comment saying what it does.

~~~bash
#!/usr/bin/env bash
#
# Rotate the engine's log files and keep the last 7.

readonly LOG_DIR="/var/log/chess-engine"
readonly KEEP=7

rotate_logs() {
  local dir=$1
  local old
  # list newest first and delete everything after the first $KEEP
  ls -1t -- "$dir"/*.log | tail -n +"$(( KEEP + 1 ))" |
    while IFS= read -r old; do
      rm -f -- "$old"
    done
}

main() {
  rotate_logs "$LOG_DIR"
}

main "$@"
~~~

(Parsing «ls» output is only acceptable here because the script controls the log names; they never contain new lines.)

### shfmt: the formatter
**shfmt** (from the «mvdan/sh» project) formats shell scripts automatically, like «gofmt» or Prettier. It ends arguments about indentation:

~~~bash
shfmt -d script.sh          # show what would change, as a diff
shfmt -i 2 -ci -w *.sh      # 2-space indent, indent case branches, write files
shfmt -l .                  # list files whose formatting differs
~~~

Teams usually run shfmt in an editor on save, in a **pre-commit** hook, and in CI with «shfmt -d» so unformatted code fails the build. An «.editorconfig» file can hold the settings so everyone uses the same ones.`,
        m: ['Mixing tabs and spaces, or using different indentation in every file. Let shfmt decide.', 'Giving functions and variables UPPERCASE names, which can collide with environment variables.', 'Growing a script to hundreds of lines with complex data handling instead of switching to a structured language.', 'Arguing about style in code review instead of automating it with shfmt and ShellCheck in CI.'],
        s: 'The Google Shell Style Guide recommends Bash with a clear shebang, 2-space indentation, 80-character lines, lower_snake_case functions and locals, readonly UPPERCASE constants, «$( )», «[[ ]]», quoted variables, errors to stderr and a «main» function, and rewriting long complex scripts in another language. shfmt formats scripts automatically («-d», «-w», «-i 2», «-ci»).',
        p: {
          task: 'Install shfmt and ShellCheck. Take your three longest scripts, run «shfmt -d» to see the changes, apply them with «-w», then add a header comment, «readonly» constants and a «main» function to each.',
          code: R`shfmt -d ./*.sh
shfmt -i 2 -ci -w ./*.sh
shellcheck ./*.sh`
        },
        q: [
          { k: 'mc', q: 'What does shfmt do?', o: ['Formats shell scripts consistently', 'Finds bugs such as unquoted variables', 'Runs shell tests', 'Converts Bash to POSIX sh'], a: 0, e: 'shfmt is a formatter. ShellCheck finds bugs; bats runs tests.' },
          { k: 'mc', q: 'According to the Google Shell Style Guide, how should function names look?', o: ['lower_snake_case, like rotate_logs', 'CamelCase, like RotateLogs', 'UPPER_CASE, like ROTATE_LOGS', 'kebab-case, like rotate-logs'], a: 0, e: 'Functions and locals are lowercase with underscores; constants are uppercase.' },
          { k: 'fill', q: 'Show the formatting changes as a diff without writing the file.', code: 'shfmt ___ deploy.sh', a: ['-d'], e: '«-d» prints a diff and fails if the file is not formatted.' },
          { k: 'out', code: R`readonly MAX=3
show() {
  local i
  for (( i = 1; i <= MAX; i++ )); do printf '%d' "$i"; done
  echo
}
show`, o: ['123', '1 2 3', '0123', '3'], a: 0, e: '«printf %d» prints the numbers without separators, and the final «echo» ends the line.' },
          { k: 'mc', q: 'What does the Google guide suggest when a script grows past about 100 lines with complex logic?', o: ['Rewrite it in a more structured language', 'Split it into exactly two scripts', 'Remove all comments to shorten it', 'Convert it to POSIX sh'], a: 0, e: 'Shell is great glue, but long complex programs are easier to maintain in a structured language.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
readonly BACKUP_DIR="/srv/backups"
make_backup() {
  local stamp=$(date +%F)
  tar -czf "$BACKUP_DIR/games-$stamp.tgz" games/
}
make_backup`, a: 4, e: 'Combining «local» with a command substitution hides any failure of the command (ShellCheck SC2155). Declare first, then assign.', fix: '  local stamp; stamp=$(date +%F)' }
        ]
      },
      {
        t: 'ShellCheck in depth',
        b: R`
You met **ShellCheck** in the Bishop rank. Professionals run it on every script, in the editor and in CI, and treat its warnings as bugs until proven otherwise.

### Running it
~~~bash
shellcheck deploy.sh                 # check one file
shellcheck -x bin/*.sh               # -x: follow files loaded with source
shellcheck -S warning ./*.sh         # only warnings and errors, not style notes
shellcheck -s sh entrypoint.sh       # check as POSIX sh, whatever the shebang says
shellcheck -f gcc ./*.sh             # compact output that editors and CI understand
~~~

Severity levels are **error**, **warning**, **info** and **style**. Many teams fail CI on warnings and above.

### Silencing a warning on purpose
Sometimes a warning does not apply. Disable it for **one line**, with a comment that explains why:

~~~bash
# Word splitting is intended: EXTRA_OPTS holds several flags from the config.
# shellcheck disable=SC2086
rsync $EXTRA_OPTS src/ dest/

# Tell ShellCheck where a dynamically built path really points.
# shellcheck source=lib/common.sh
source "$SCRIPT_DIR/lib/common.sh"
~~~

A directive placed right after the shebang applies to the whole file, which is rarely what you want. Project-wide settings go in a «.shellcheckrc» file:

~~~text
# .shellcheckrc
external-sources=true
enable=require-variable-braces
~~~

### Warnings worth knowing by heart
- **SC2086**: quote this variable to stop splitting and globbing.
- **SC2046**: quote this command substitution.
- **SC2155**: declare and assign separately (the «local x=$(cmd)» trap).
- **SC2164**: «cd» can fail; add «|| exit».
- **SC2068**: «$@» without quotes.
- **SC2045**: do not loop over «ls» output.
- **SC2016**: a «$» inside single quotes will not expand (sometimes intended, as in «awk» programs).
- **SC2034**: a variable is assigned but never used.

Every code has a wiki page («https://www.shellcheck.net/wiki/SC2086») explaining the problem, with bad and good examples. Reading them is one of the fastest ways to get good at Bash.

### Where to run it
- In your editor (VS Code, Vim and Emacs all have integrations).
- As a pre-commit hook, so problems never reach the repository.
- In CI, failing the build on new warnings.`,
        m: ['Disabling a warning for the whole file when only one line needs it.', 'Silencing warnings without a comment explaining why.', 'Forgetting «-x» and getting SC1091 ("not following") for every sourced file.', 'Running ShellCheck only once, at the end, instead of continuously in the editor and CI.'],
        s: 'ShellCheck finds bugs in shell scripts at four severities. Use «-x» to follow sources, «-S» to filter, «-s» to choose the dialect and «-f gcc» for tools. Silence a single line with «# shellcheck disable=SCxxxx» plus a reason, and keep project settings in «.shellcheckrc». Learn the common codes and run it in the editor, pre-commit and CI.',
        p: {
          task: 'Add a «.shellcheckrc» to a project, run ShellCheck on every script with «-x», and fix all warnings. For any you deliberately keep, add a one-line «disable» directive with a comment explaining why.',
          code: R`printf 'external-sources=true\n' > .shellcheckrc
shellcheck -x -S warning ./*.sh bin/* || echo "fix the warnings above"`
        },
        q: [
          { k: 'mc', q: 'Which ShellCheck code warns about «local x=$(cmd)»?', o: ['SC2155', 'SC2086', 'SC2164', 'SC1091'], a: 0, e: 'SC2155: declare and assign separately to avoid masking return values.' },
          { k: 'fill', q: 'Silence SC2086 for the next line only.', code: '# shellcheck ___=SC2086', a: ['disable'], e: 'A «# shellcheck disable=SCxxxx» comment applies to the following command.' },
          { k: 'mc', q: 'What does «shellcheck -x» do?', o: ['Follows files loaded with source and checks them too', 'Runs the script with tracing', 'Fixes the warnings automatically', 'Checks only for errors'], a: 0, e: '«-x» allows ShellCheck to open sourced files.' },
          { k: 'out', code: R`price=5
echo '$price'
echo "$price"`, o: ['$price\n5', '5\n5', '$price\n$price', '5\n$price'], a: 0, e: 'Single quotes stop expansion. ShellCheck flags this as SC2016 in case it was a mistake.' },
          { k: 'mc', q: 'Where is the best place to put project-wide ShellCheck options?', o: ['A .shellcheckrc file', 'A comment on every line', 'The script\'s shebang', 'An environment variable called SHELLCHECK_ALL'], a: 0, e: '«.shellcheckrc» is read from the project folder (and parents).' },
          { k: 'bug', code: R`#!/usr/bin/env bash
# remove build output for every target given
for target in $@; do
  rm -rf -- "build/$target"
done`, a: 3, e: 'Unquoted «$@» splits targets containing spaces (ShellCheck SC2068).', fix: 'for target in "$@"; do' }
        ]
      },
      {
        t: 'Security: quoting, injection and eval',
        b: R`
Shell scripts often run with real privileges: in CI with deploy keys, on servers as root, in web hooks. A single unquoted variable can become a security hole.

### Command injection
**Injection** happens when data is treated as code. The classic culprit is «eval», which runs a string as a command:

~~~bash
name='Ada; rm -rf ~'            # imagine this came from a user or a file
eval "echo Hello $name"         # DANGER: runs echo, then rm -rf ~
echo "Hello $name"              # safe: just prints the text
~~~

The same mistake appears in disguise: «bash -c "… $input …"», «ssh host "… $input …"», «sh -c» inside «find -exec», and «xargs sh -c». Each builds a string that another shell parses.

### Rules that prevent most problems
1. **Never «eval» untrusted input.** If you think you need «eval», you probably need an array, «printf -v», «declare» or an associative array instead.
2. **Quote every expansion**: «"$var"», «"$(cmd)"», «"${"${"}arr[@]}"». Unquoted values can be split and expanded as globs.
3. **Use «--»** to end options, so a file called «-rf» is not read as a flag: «rm -- "$file"», «grep -- "$pattern" file».
4. **Pass data as arguments, not as code**. When another shell must run something, hand values over as positional parameters:

~~~bash
# unsafe: the file name becomes part of the code
find . -name '*.pgn' -exec sh -c "gzip $1" \;
# safe: the code is fixed, the name arrives as "$1"
find . -name '*.pgn' -exec sh -c 'gzip -- "$1"' sh {} \;
# for ssh, quote values with printf %q
ssh server "ls -l -- $(printf '%q' "$dir")"
~~~

5. **Validate input** against what you expect, with an allow-list rather than a block-list:

~~~bash
[[ $user =~ ^[a-z][a-z0-9_-]{0,31}$ ]] || { echo "bad user name" >&2; exit 1; }
case $env in
  dev|staging|prod) ;;
  *) echo "unknown environment: $env" >&2; exit 2 ;;
esac
~~~

6. **Watch out for arithmetic.** Inside «(( ))» and «$(( ))», Bash evaluates variable *contents* as expressions too, and an index such as «a[$(cmd)]» in that text can run a command. Check that a value is a plain number with «[[ $n =~ ^[0-9]+$ ]]» before doing maths on input.`,
        m: ['Using «eval» to build variable names or commands from input. Use arrays, «printf -v» or «declare» instead.', 'Building a command string for «bash -c», «ssh» or «sh -c» with values pasted inside.', 'Forgetting «--», so a file name starting with a dash is read as an option.', 'Doing arithmetic on unvalidated input, which Bash evaluates as an expression.'],
        s: 'Injection happens when data is parsed as code: «eval», «bash -c», «sh -c» and «ssh» strings are the usual routes. Never eval untrusted input, quote every expansion, end options with «--», pass values as arguments (for example «sh -c \'… "$1"\' sh "$x"»), quote with «printf %q» for remote shells, and validate input against an allow-list, especially before arithmetic.',
        p: {
          task: 'Audit one of your scripts for injection: search for «eval», «bash -c», «sh -c», «ssh» and unquoted variables. Rewrite each risky line so values are passed as arguments or quoted with «printf %q», and add input validation for anything that comes from users.',
          code: R`#!/usr/bin/env bash
set -euo pipefail
file=${"${"}1:?usage: $0 FILE}
[[ $file =~ ^[A-Za-z0-9._/-]+$ ]] || { echo "suspicious name" >&2; exit 1; }
wc -l -- "$file"`
        },
        q: [
          { k: 'out', code: R`input='x; echo INJECTED'
eval "echo $input"`, o: ['x\nINJECTED', 'x; echo INJECTED', 'x', 'INJECTED'], a: 0, e: '«eval» parses the text again, so the semicolon starts a second command. This is exactly how injection works.' },
          { k: 'out', code: R`input='x; echo INJECTED'
echo "$input"`, o: ['x; echo INJECTED', 'x\nINJECTED', 'x', 'INJECTED'], a: 0, e: 'Without «eval», the value is just data and is printed as it is.' },
          { k: 'out', code: R`f='-n'
echo "$f"
printf '%s\n' "$f"`, o: ['-n', '-n\n-n', '(nothing)', 'n'], a: 0, e: '«echo» reads «-n» as its own option and prints nothing. «printf» with a format treats the value purely as data. This is why values that may start with a dash need «printf» or «--».' },
          { k: 'out', code: R`n='3+4'
[[ $n =~ ^[0-9]+$ ]] && echo "number" || echo "rejected"`, o: ['rejected', 'number', '7', '3+4'], a: 0, e: 'The allow-list only accepts digits, so the expression is rejected before any arithmetic.' },
          { k: 'mc', q: 'What is the safe way to pass a file name into «sh -c» from «find -exec»?', o: ['«sh -c \'gzip -- "$1"\' sh {} \\;»', '«sh -c "gzip {}" \\;»', '«sh -c "gzip $1" \\;»', '«eval gzip {}»'], a: 0, e: 'The code stays fixed in single quotes, and the name arrives as a positional parameter.' },
          { k: 'fill', q: 'Stop «rm» treating a file name that starts with a dash as an option.', code: 'rm ___ "$file"', a: ['--'], e: '«--» marks the end of options.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
# usage: show-var.sh NAME   (prints the variable called NAME)
name=$1
eval "echo \$$name"`, a: 4, e: '«eval» on user input allows injection: a NAME such as «x; rm -rf ~» runs the second command. Use indirection, after validating the name.', fix: '[[ $name =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] && echo "${!name}"' }
        ]
      },
      {
        t: 'Security: temp files, permissions and secrets',
        b: R`
### Temporary files: use mktemp
Never invent a temp file name like «/tmp/myscript.tmp». Another user can guess it and create it first, or plant a symbolic link there, so your script writes somewhere it should not. This is called a **race condition**. «mktemp» creates a file (or folder with «-d») with a random name, readable only by you, and prints its path:

~~~bash
tmp=$(mktemp) || exit 1
dir=$(mktemp -d) || exit 1
trap 'rm -rf -- "$tmp" "$dir"' EXIT    # always clean up
sort data.txt > "$tmp"
mv -- "$tmp" data.txt
~~~

Writing to a temp file and then using «mv» also makes updates **atomic**: other programs see either the old file or the new one, never half of it (as long as both are on the same file system).

### Permissions and umask
The **umask** removes permissions from new files. «umask 077» at the top of a script that handles secrets makes every file it creates private to the owner:

~~~bash
umask 077
printf '%s\n' "$API_TOKEN" > "$HOME/.config/chess/token"
chmod 600 "$HOME/.config/chess/token"   # owner read/write only
~~~

### Secrets
- **Do not put secrets on the command line.** Arguments are visible to other users through «ps». Pass them through environment variables, files with tight permissions, or stdin.
- **Do not trace them.** «set -x» prints every expanded command, tokens included. Turn tracing off around secret handling, and mask secrets in CI logs.
- **Read passwords without echo**: «read -rs -p "Password: " pw».
- **Do not commit them.** Keep «.env» files out of git and use your CI's secret store.

~~~bash
read -rs -p "Database password: " DB_PASSWORD; echo
export DB_PASSWORD               # child programs read it from the environment
mysql --user=app chessdb         # no password visible in ps
~~~

### Other habits
- Set «PATH» explicitly in scripts that run as root or from cron, so a planted program in a writable folder cannot be picked up first.
- Prefer «curl -fsSL URL -o file», read or checksum it, then run it, over «curl … | bash».
- Run with the least privilege possible: avoid «sudo» for a whole script when only one command needs it.`,
        m: ['Using fixed names like «/tmp/backup.tmp» instead of «mktemp».', 'Passing passwords as command-line arguments, where «ps» shows them to other users.', 'Leaving «set -x» on in CI while tokens are in use.', 'Running a whole script with «sudo» when only one line needs root.'],
        s: 'Create temp files with «mktemp» (never fixed names), clean them up with an EXIT trap, and use temp-file-then-«mv» for atomic updates. «umask 077» and «chmod 600» keep secret files private. Keep secrets off the command line and out of traces and git; read them with «read -rs». Set «PATH» explicitly and use the least privilege.',
        p: {
          task: 'Write a script that asks for an API token with «read -rs», stores it in «~/.config/chess/token» with permissions 600 using «umask 077», and then updates a JSON settings file atomically through a «mktemp» file and «mv».',
          code: R`#!/usr/bin/env bash
set -euo pipefail
umask 077
mkdir -p "$HOME/.config/chess"
read -rs -p "API token: " token; echo
printf '%s\n' "$token" > "$HOME/.config/chess/token"
tmp=$(mktemp "$HOME/.config/chess/settings.XXXXXX")
trap 'rm -f -- "$tmp"' EXIT
printf '{"engine":"stockfish","depth":20}\n' > "$tmp"
mv -- "$tmp" "$HOME/.config/chess/settings.json"`
        },
        q: [
          { k: 'mc', q: 'Why is «tmp=/tmp/myscript.tmp» unsafe?', o: ['Another user can predict the name and create or link it first', 'The /tmp folder is read-only', 'Bash cannot write to /tmp', 'The file is deleted immediately'], a: 0, e: 'Predictable names allow race and symlink attacks. «mktemp» picks an unpredictable name.' },
          { k: 'mc', q: 'Why should a password not be passed as a command-line argument?', o: ['Other users can see process arguments, for example with ps', 'Arguments cannot contain symbols', 'Bash limits arguments to 8 characters', 'It makes the command slower'], a: 0, e: 'Use environment variables, protected files or stdin instead.' },
          { k: 'fill', q: 'Make every new file created by the script private to its owner.', code: '___ 077', a: ['umask'], e: '«umask 077» removes all group and other permissions from new files.' },
          { k: 'out', code: R`d=$(mktemp -d)
[[ -d $d ]] && echo "dir ok"
f=$(mktemp "$d/game.XXXXXX")
[[ -f $f && ! -s $f ]] && echo "empty file ok"
rm -rf -- "$d"
[[ -e $d ]] || echo "cleaned"`, o: ['dir ok\nempty file ok\ncleaned', 'dir ok\ncleaned', 'dir ok\nempty file ok', 'cleaned'], a: 0, e: '«mktemp -d» makes a folder, «mktemp TEMPLATE» makes an empty file, and «rm -rf» removes both.' },
          { k: 'fill', q: 'Read a password without showing it on screen.', code: 'read -r___ -p "Password: " pw', a: ['s'], e: '«-s» (silent) stops the typed characters being echoed.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
set -euo pipefail
set -x
curl -fsS -H "Authorization: Bearer $TOKEN" https://api.example.com/games`, a: 3, e: 'The trace prints the expanded command, including the token, into logs.', fix: 'set +x   # never trace commands that contain secrets' }
        ]
      },
      {
        t: 'Shell scripts in CI pipelines',
        b: R`
Most CI systems (GitHub Actions, GitLab CI, Jenkins, CircleCI) run their steps through a shell, so CI configuration is full of Bash. The same rules apply as anywhere else, plus a few CI-specific ones.

### How GitHub Actions runs your steps
On Linux and macOS runners, a «run:» step uses Bash. If you write «shell: bash» explicitly, GitHub runs it as «bash --noprofile --norc -eo pipefail {0}», so a failing command or pipeline fails the step. Without that line, the default is «bash -e {0}», **without** pipefail.

~~~text
jobs:
  lint:
    runs-on: ubuntu-latest
    defaults:
      run:
        shell: bash
    steps:
      - uses: actions/checkout@v4
      - name: ShellCheck and shfmt
        run: |
          shellcheck -x bin/*.sh lib/*.sh
          shfmt -d -i 2 -ci .
      - name: Tests
        run: bats test/
~~~

### Keep logic in scripts, not YAML
Long multi-line «run:» blocks are hard to lint, test and run locally. Put the logic in «scripts/ci/test.sh» and call it from the pipeline. Then ShellCheck and bats can check it, and developers can run the same thing on their own machine.

~~~bash
#!/usr/bin/env bash
# scripts/ci/test.sh: the same steps locally and in CI
set -euo pipefail
cd "$(dirname -- "${"${"}BASH_SOURCE[0]}")/../.."

echo "::group::Lint"
shellcheck -x bin/*.sh
echo "::endgroup::"

if ! bats test/; then
  echo "::error::Tests failed"
  exit 1
fi
~~~

«::group::», «::endgroup::» and «::error::» are GitHub Actions **workflow commands**: printed lines that fold the log or create annotations. Other CI systems ignore them harmlessly.

### CI habits
- **Exit codes are the contract.** The pipeline only knows success or failure through your exit status, so never swallow errors with «|| true» unless you mean it.
- **Be idempotent.** A step that is re-run should not fail because a folder already exists («mkdir -p», «rm -f»).
- **Detect CI** with the «CI» environment variable, which most providers set to «true»: «[[ ${"${"}CI:-} == true ]]».
- **Mask secrets** and avoid «set -x» around them.
- **Pin tool versions** (ShellCheck, shfmt, bats) so the build does not change under you.
- Install a modern Bash on macOS runners if your scripts need Bash 4+.

~~~bash
# idempotent, CI-aware setup step
mkdir -p dist/reports                 # fine if it already exists
rm -f dist/reports/*.xml              # fine if there is nothing to delete
if [[ ${"${"}CI:-} == true ]]; then
  export NO_COLOR=1                   # plain logs in CI
fi
~~~`,
        m: ['Assuming the default GitHub Actions shell has pipefail. Only an explicit «shell: bash» adds «-o pipefail».', 'Writing long logic inside YAML «run:» blocks that cannot be linted or run locally.', 'Adding «|| true» to make a red build green, hiding real failures.', 'Writing steps that fail when re-run because they are not idempotent.'],
        s: 'CI steps run through a shell, and exit codes decide pass or fail. On GitHub Actions an explicit «shell: bash» means «bash --noprofile --norc -eo pipefail»; the default lacks pipefail. Keep logic in versioned, linted scripts that run the same locally, use workflow commands like «::error::», make steps idempotent, detect CI via «$CI», mask secrets and pin tool versions.',
        p: {
          task: 'Create «scripts/ci/check.sh» that runs ShellCheck, shfmt in diff mode and bats, using «::group::» sections. Add a GitHub Actions workflow that calls it on every push, and make it fail on purpose once to see the annotation.',
          code: R`#!/usr/bin/env bash
set -euo pipefail
for step in "shellcheck -x bin/*.sh" "shfmt -d ." "bats test/"; do
  echo "::group::$step"
  bash -c "$step" || { echo "::error::$step failed"; exit 1; }
  echo "::endgroup::"
done`
        },
        q: [
          { k: 'mc', q: 'On GitHub Actions, what does an explicit «shell: bash» add compared with the default?', o: ['-o pipefail (it runs bash --noprofile --norc -eo pipefail)', 'Nothing at all', 'set -x tracing', 'Bash 3.2 compatibility mode'], a: 0, e: 'The default is «bash -e {0}»; explicit «shell: bash» also enables pipefail and skips profile files.' },
          { k: 'out', code: R`CI=true
if [[ ${"${"}CI:-} == true ]]; then
  echo "::notice::running in CI"
else
  echo "local run"
fi`, o: ['::notice::running in CI', 'local run', 'true', '(nothing)'], a: 0, e: 'Most CI providers set «CI=true»; here it is set by hand, so the CI branch runs.' },
          { k: 'out', code: R`run_step() {
  "$@" && echo "ok: $1" || { echo "FAILED: $1"; return 1; }
}
run_step true
run_step false
echo "exit would be $?"`, o: ['ok: true\nFAILED: false\nexit would be 1', 'ok: true\nok: false\nexit would be 0', 'ok: true\nFAILED: false\nexit would be 0', 'FAILED: false\nexit would be 1'], a: 0, e: 'The function returns 1 for the failing step, and «$?» reports it.' },
          { k: 'fill', q: 'Create the folder without failing when the step is re-run.', code: 'mkdir ___ dist/reports', a: ['-p'], e: '«mkdir -p» succeeds if the folder already exists: the step is idempotent.' },
          { k: 'mc', q: 'Why move CI logic out of YAML into a script file?', o: ['It can be linted, tested and run locally the same way', 'YAML cannot contain shell commands', 'CI runs scripts faster than YAML', 'Scripts do not need exit codes'], a: 0, e: 'A versioned script works with ShellCheck, bats and developers\' machines.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
set -euo pipefail
npm ci
npm test || true
npm run build`, a: 4, e: '«|| true» hides failing tests, so the pipeline goes green even when tests fail.', fix: 'npm test' }
        ]
      },
      {
        t: 'Scheduling with cron and systemd timers',
        b: R`
### cron
**cron** runs commands on a schedule. Edit your personal schedule with «crontab -e» and list it with «crontab -l». Each line has five time fields and a command:

~~~text
# ┌ minute (0-59)
# │ ┌ hour (0-23)
# │ │ ┌ day of month (1-31)
# │ │ │ ┌ month (1-12)
# │ │ │ │ ┌ day of week (0-7, Sunday is 0 or 7)
  30 2 * * *   /opt/chess/bin/backup.sh >> /var/log/chess-backup.log 2>&1
  */15 * * * * /opt/chess/bin/check-server.sh
  0 9 * * 1-5  /opt/chess/bin/daily-report.sh
~~~

«*» means "every", «*/15» "every 15", «1-5» a range and «1,15» a list.

### The cron environment trap
Scripts that work in your terminal often fail under cron, because cron gives them a **tiny environment**: a short «PATH», no aliases, no profile files, a different working directory and no terminal. Defend against it:
- Use absolute paths, or set «PATH» at the top of the script.
- «cd» to the folder you need explicitly.
- Redirect output to a log file; otherwise cron tries to email it, or it disappears.
- In a crontab line, «%» means "new line" and must be escaped as «\%» (for example in «date +\%F»).

### Preventing overlaps with flock
If a job sometimes runs longer than its interval, two copies can collide. On Linux, «flock» (from util-linux) holds a lock file:

~~~bash
#!/usr/bin/env bash
set -euo pipefail
PATH=/usr/local/bin:/usr/bin:/bin
exec 9> /var/lock/chess-backup.lock
flock -n 9 || { echo "previous run still going" >&2; exit 0; }
cd /srv/chess
tar -czf "backups/games-$(date +%F).tgz" games/
~~~

### systemd timers
On modern Linux, **systemd timers** are an alternative with better logging, dependencies and resource limits. You write a service unit and a timer unit:

~~~text
# /etc/systemd/system/chess-backup.service
[Unit]
Description=Back up chess games

[Service]
Type=oneshot
ExecStart=/opt/chess/bin/backup.sh

# /etc/systemd/system/chess-backup.timer
[Timer]
OnCalendar=*-*-* 02:30:00
Persistent=true

[Install]
WantedBy=timers.target
~~~

~~~bash
sudo systemctl daemon-reload
sudo systemctl enable --now chess-backup.timer
systemctl list-timers                  # when will it run next?
journalctl -u chess-backup.service     # its output is logged automatically
~~~

«Persistent=true» runs a missed job after the machine was switched off. A service unit with «Type=simple» and «Restart=on-failure» also replaces home-made "keep this script running" loops.`,
        m: ['Assuming cron has your terminal\'s «PATH» and working directory. Use absolute paths and «cd».', 'Using an unescaped «%» in a crontab line, which cron turns into a new line.', 'Not redirecting output, so errors vanish or fill a mailbox.', 'Letting a slow job overlap with its next run. Use «flock» or a systemd timer.'],
        s: 'cron runs commands on five-field schedules («min hour day month weekday») from «crontab -e». Its environment is minimal, so set «PATH», use absolute paths, «cd» explicitly, log output and escape «%». «flock» prevents overlapping runs. systemd timers pair a service and a timer unit, log to the journal and can catch up missed runs with «Persistent=true».',
        p: {
          task: 'Write a backup script that is safe under cron: explicit «PATH», «cd» to its folder, a «flock» lock and logging. Add a crontab line that runs it at 03:15 every Sunday, then write the equivalent systemd service and timer units.',
          code: R`#!/usr/bin/env bash
set -euo pipefail
PATH=/usr/local/bin:/usr/bin:/bin
cd "$(dirname -- "${"${"}BASH_SOURCE[0]}")"
exec 9> /tmp/weekly-backup.lock
flock -n 9 || exit 0
echo "$(date '+%F %T') starting backup"
# crontab line:  15 3 * * 0  /opt/chess/bin/weekly-backup.sh >> /var/log/weekly-backup.log 2>&1`
        },
        q: [
          { k: 'mc', q: 'What does the cron schedule «0 9 * * 1-5» mean?', o: ['09:00 on Monday to Friday', '09:00 on the 1st to 5th of each month', 'Every 9 minutes on weekdays', '00:09 every day'], a: 0, e: 'Minute 0, hour 9, any day of the month, any month, weekdays 1–5.' },
          { k: 'out', code: R`line='30 2 * * 1 /opt/backup.sh'
read -r min hour dom mon dow cmd <<< "$line"
echo "$hour:$min weekday $dow -> $cmd"`, o: ['2:30 weekday 1 -> /opt/backup.sh', '30:2 weekday 1 -> /opt/backup.sh', '2:30 weekday * -> /opt/backup.sh', '2:30 weekday 1 -> 1 /opt/backup.sh'], a: 0, e: '«read» splits the fields in order; «read» does not expand the stars, and quoting keeps them literal when printed.' },
          { k: 'mc', q: 'Why does a script that works in the terminal often fail under cron?', o: ['cron provides a minimal environment: short PATH, no profile, different directory', 'cron runs scripts with zsh', 'cron cannot run Bash scripts', 'cron runs everything as a different language'], a: 0, e: 'Set PATH, use absolute paths and cd explicitly.' },
          { k: 'fill', q: 'Make sure only one copy of the job runs at a time (Linux).', code: R`exec 9> /var/lock/job.lock
___ -n 9 || exit 0`, a: ['flock'], e: '«flock -n» takes the lock or fails immediately if another run holds it.' },
          { k: 'mc', q: 'Where does the output of a systemd service go by default?', o: ['To the journal, readable with journalctl -u NAME', 'To the user\'s email', 'Nowhere: it is discarded', 'To /tmp/output.log'], a: 0, e: 'systemd captures stdout and stderr in the journal.' },
          { k: 'bug', code: R`# crontab -e
0 1 * * * /opt/chess/bin/export.sh > /var/log/export-$(date +%F).log 2>&1`, a: 2, e: 'In a crontab line, «%» is turned into a new line, so the command is cut off. Escape each percent sign.', fix: '0 1 * * * /opt/chess/bin/export.sh > /var/log/export-$(date +\\%F).log 2>&1' }
        ]
      },
      {
        t: 'Knowing when to switch to Python',
        b: R`
Bash is the best tool for **gluing programs together**: running commands, moving files, setting up environments, starting services. It is a poor tool for **programming**: data structures, maths, parsing and error handling. Part of mastery is knowing which side of the line a task is on, like knowing when to trade pieces and head for the endgame.

### Signs it is time to switch
- You need **nested data**: lists of records, maps of lists, JSON with depth.
- You do **floating-point maths** or anything beyond counting.
- You are parsing structured formats (JSON, YAML, XML, CSV with quoted commas) with «sed» and «grep».
- The script passes a few hundred lines, or has many functions passing data back and forth through «echo» and «$( )».
- You need real **error handling**: retries, exceptions, detailed messages.
- It must run identically on Windows.
- It needs serious tests and type checking.

### The same job, two ways
Count the results per player from a JSON file:

~~~bash
# Bash + jq: fine for a one-liner
jq -r '.games[].winner' games.json | sort | uniq -c | sort -rn
~~~

~~~text
# Python: better as soon as the logic grows
import json
from collections import Counter
games = json.load(open("games.json"))["games"]
for player, wins in Counter(g["winner"] for g in games).most_common():
    print(wins, player)
~~~

For JSON specifically, «jq» keeps many scripts in shell happily. When you find yourself writing jq programs with variables and functions, switch.

### Mixing them well
You do not have to choose one for everything. A common, healthy shape is a thin Bash entry point that sets up the environment and calls a Python (or Go) program for the real work:

~~~bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname -- "${"${"}BASH_SOURCE[0]}")"
[[ -d .venv ]] || python3 -m venv .venv
.venv/bin/pip install -q -r requirements.txt
exec .venv/bin/python -m chess_report "$@"   # exec: replace the shell with Python
~~~

«exec» replaces the shell process with the program, so signals and the exit status go straight to Python.

### What Bash is still best at
- Installers, bootstrap and setup scripts.
- Docker entrypoints and CI steps.
- Small automation that runs other tools.
- Interactive one-liners on servers.

Other good choices when Bash runs out: **Python** (default for scripting), **Go** (single binaries, tools), **Make** or **just** (task runners), and **Ansible** (configuring many machines).`,
        m: ['Parsing JSON with «grep» and «sed». Use «jq» or a real language.', 'Faking data structures with long strings and «eval».', 'Rewriting a perfectly good 15-line glue script in Python just because it is "proper code".', 'Wrapping a program without «exec», so signals hit the shell instead of the real program.'],
        s: 'Use Bash for glue: running commands, files, environments, CI and entrypoints. Switch to Python (or Go) for nested data, decimals, structured formats, complex error handling, cross-platform needs or code that grows past a few hundred lines. «jq» handles simple JSON. A thin Bash wrapper that ends in «exec python …» combines the strengths of both.',
        p: {
          task: 'Find the most complicated shell script you have written. List which of the "signs to switch" it shows. If it shows three or more, rewrite its core logic in Python and keep a tiny Bash wrapper that uses «exec».',
          code: R`#!/usr/bin/env bash
set -euo pipefail
# thin wrapper: environment in Bash, logic in Python
export REPORT_DIR=${"${"}REPORT_DIR:-./reports}
mkdir -p -- "$REPORT_DIR"
exec python3 report.py "$@"`
        },
        q: [
          { k: 'mc', q: 'Which task is the strongest sign to switch from Bash to Python?', o: ['Processing nested JSON records with calculations on decimal values', 'Running three commands in order', 'Creating a few folders', 'Starting a Docker container with some flags'], a: 0, e: 'Nested data and decimal maths are exactly what Bash does badly.' },
          { k: 'mc', q: 'Why end a wrapper script with «exec python3 app.py "$@"»?', o: ['The shell is replaced by Python, so signals and exit status go directly to it', 'It makes Python run faster', 'It installs Python packages', 'It runs Python in the background'], a: 0, e: '«exec» replaces the current process instead of starting a child.' },
          { k: 'out', code: R`f() {
  exec echo "replaced"
  echo "never printed"
}
(f)
echo "parent continues"`, o: ['replaced\nparent continues', 'replaced\nnever printed\nparent continues', 'parent continues', 'replaced'], a: 0, e: '«exec» replaces the subshell with «echo», so the next line in «f» never runs. The parent shell carries on.' },
          { k: 'out', code: R`awk 'BEGIN { printf "%.2f\n", 10 / 3 }'
echo $(( 10 / 3 ))`, o: ['3.33\n3', '3\n3', '3.33\n3.33', '3.3333\n3'], a: 0, e: 'Bash arithmetic is integer only; even awk is a hint that the logic may belong in another language.' },
          { k: 'fill', q: 'Replace the shell process with the Python program.', code: '___ python3 -m app "$@"', a: ['exec'], e: '«exec» runs the command in place of the shell.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
# print the "name" field of the first player
json='{"players":[{"name":"Ada"},{"name":"Bob"}]}'
name=$(echo "$json" | grep -o '"name":"[^"]*"' | cut -d'"' -f4)
echo "$name"`, a: 4, e: 'grep finds every name, so this prints both «Ada» and «Bob», and it breaks on escaped quotes or spacing changes. Use a JSON tool.', fix: "name=$(jq -r '.players[0].name' <<< \"$json\")" }
        ]
      },
      {
        t: 'Interview questions and capstone',
        b: R`
### Questions you will be asked
Shell questions appear in DevOps, SRE, backend and Linux system administration interviews. Practise answering these out loud:

- **What is the difference between «"$@"» and «"$*"»?** «"$@"» keeps every argument separate; «"$*"» joins them into one string.
- **Why quote variables?** To stop word splitting and globbing, which break names with spaces and can expand «*».
- **What does «set -euo pipefail» do, and what are its pitfalls?** Stops on errors, unset variables and pipeline failures; «-e» is ignored in conditions and lists, and «local x=$(cmd)» hides failures.
- **What is the difference between «[ ]» and «[[ ]]»?** «[» is a command (POSIX); «[[» is a Bash keyword with no word splitting, pattern matching and «=~».
- **How do you read a file line by line?** «while IFS= read -r line; do …; done < file».
- **Why does a variable set inside «cmd | while read» disappear?** The loop runs in a subshell.
- **What is «2>&1», and why does order matter?** It points stderr at stdout's current destination; redirections apply left to right.
- **How do you clean up temp files?** «mktemp» plus «trap … EXIT».
- **What does exit status 127 or 137 mean?** Command not found; killed by SIGKILL.
- **How do you find the 10 most common IPs in a log?** «awk '{print $1}' access.log | sort | uniq -c | sort -rn | head».
- **When would you not use Bash?** Nested data, maths, complex logic, cross-platform needs.

~~~bash
# A favourite live exercise: top 5 status codes in an nginx access log
awk '{ print $9 }' access.log | sort | uniq -c | sort -rn | head -n 5
~~~

### Capstone project: «chessctl»
Build a small but professional command-line tool that manages a folder of PGN chess games. It should prove everything in this course:

1. **Structure**: «bin/chessctl», «lib/*.sh», «test/*.bats», a README, «.shellcheckrc» and an «.editorconfig».
2. **Subcommands** with «case»: «chessctl import FILE…», «chessctl stats», «chessctl search PLAYER», «chessctl backup».
3. **Options** with «getopts» («-v», «-d DIR», «-h») and a helpful usage message; exit code 2 for bad usage.
4. **Robustness**: strict mode, a «die» helper, «mktemp» plus an EXIT trap, safe handling of names with spaces.
5. **Text processing**: «grep», «awk» and «sort» pipelines for statistics (games per player, results, most common openings).
6. **Performance**: no forks inside large loops; parallel imports with «xargs -P».
7. **Portability**: a documented minimum Bash version, a version check, and no GNU-only options (or a «uname» switch).
8. **Quality**: ShellCheck and shfmt clean, bats tests for every subcommand, a GitHub Actions workflow running them on Linux and macOS.
9. **Operations**: a «backup» subcommand safe to run from cron (absolute paths, «flock», logging) and an example systemd timer.

~~~bash
#!/usr/bin/env bash
# bin/chessctl: entry point
set -euo pipefail
source "$(dirname -- "${"${"}BASH_SOURCE[0]}")/../lib/common.sh"

main() {
  local cmd=${"${"}1:-help}
  shift || true
  case $cmd in
    import) cmd_import "$@" ;;
    stats)  cmd_stats "$@" ;;
    search) cmd_search "$@" ;;
    backup) cmd_backup "$@" ;;
    help|-h|--help) usage ;;
    *) usage >&2; exit 2 ;;
  esac
}

main "$@"
~~~

When it is done, ask someone to review it, and review theirs. Explaining *why* each line is safe is the King's move: it is the skill that separates people who write Bash from people others trust to write Bash.`,
        m: ['Answering interview questions with memorised one-liners but no reasons. Explain the "why": splitting, subshells, exit codes.', 'Making the capstone huge instead of polished. Fewer features with tests, ShellCheck and CI beat many fragile ones.', 'Skipping tests for error paths: bad options, missing files and names with spaces are where shell scripts break.', 'Never asking for a code review. Other people find the assumptions you cannot see.'],
        s: 'Interviews test the core ideas: «"$@"» versus «"$*"», quoting, strict mode and its pitfalls, «[ ]» versus «[[ ]]», reading files, subshells, redirection order, traps, exit codes and text pipelines, plus knowing when not to use Bash. The capstone «chessctl» brings it all together: structure, getopts, strict mode, text tools, performance, portability, ShellCheck, shfmt, bats, CI and safe scheduling.',
        p: {
          task: 'Build «chessctl» as described above. Start with the entry point and the «stats» subcommand plus its bats tests and CI workflow, then add one subcommand at a time, keeping ShellCheck and shfmt clean after every step.',
          code: R`# lib/common.sh
log() { printf '%s\n' "$*" >&2; }
die() { log "error: $*"; exit 1; }
usage() { echo "usage: chessctl {import|stats|search|backup} [options]"; }
cmd_stats() {
  local dir=${"${"}1:-games}
  grep -h '^\[Result ' "$dir"/*.pgn | sort | uniq -c | sort -rn
}`
        },
        q: [
          { k: 'out', code: R`set -- "a b" c
printf '[%s]' "$@"; echo
printf '[%s]' "$*"; echo`, o: ['[a b][c]\n[a b c]', '[a][b][c]\n[a b c]', '[a b][c]\n[a b][c]', '[a b c]\n[a b][c]'], a: 0, e: '«"$@"» gives two arguments; «"$*"» joins them into one.' },
          { k: 'out', code: R`x=1
f() { x=2; }
f | cat
echo "$x"
f
echo "$x"`, o: ['1\n2', '2\n2', '1\n1', '2\n1'], a: 0, e: 'In a pipeline the function runs in a subshell, so its change is lost. Called directly, it changes «x».' },
          { k: 'out', code: R`true && false || echo "A"
false || true && echo "B"`, o: ['A\nB', 'A', 'B', '(nothing)'], a: 0, e: '«&&» and «||» are evaluated left to right with equal precedence: the first line fails at «false» so «A» prints; the second succeeds with «true» so «B» prints.' },
          { k: 'mc', q: 'How do you print the 10 most common first fields of a log?', o: ['«awk \'{print $1}\' log | sort | uniq -c | sort -rn | head»', '«uniq -c log | head»', '«sort log | head»', '«grep -c log | sort»'], a: 0, e: 'Extract, sort, count runs, sort by count, keep the top.' },
          { k: 'fill', q: 'The idiomatic way to read a file line by line.', code: 'while IFS= read ___ line; do echo "$line"; done < file.txt', a: ['-r'], e: '«-r» keeps backslashes; «IFS=» keeps surrounding spaces.' },
          { k: 'mc', q: 'What does exit status 127 mean?', o: ['Command not found', 'Killed by SIGKILL', 'Permission denied', 'Success with warnings'], a: 0, e: '126 is "found but not executable", 137 is SIGKILL.' },
          { k: 'bug', code: R`#!/usr/bin/env bash
set -euo pipefail
main() {
  case $1 in
    stats) echo "stats" ;;
    *) echo "usage: chessctl stats" >&2; exit 2 ;;
  esac
}
main "$@"`, a: 4, e: 'With «set -u», running «chessctl» with no arguments makes «$1» an unbound variable error instead of showing the usage. Give it a default.', fix: '  case ${1:-} in' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`name='*'
echo "[$name]"`, o: ['[*]', '[a list of files]', '[]', '[$name]'], a: 0, e: 'Inside double quotes, a glob in a variable is not expanded. Unquoted, it would list files.' },
      { k: 'out', code: R`args=(--depth 20 --name "Deep Blue")
printf '<%s>' "${"${"}args[@]}"; echo`, o: ['<--depth><20><--name><Deep Blue>', '<--depth><20><--name><Deep><Blue>', '<--depth 20 --name Deep Blue>', '<--depth><20><--name>'], a: 0, e: 'An array keeps each argument whole, which is the safe alternative to building a command string for eval.' },
      { k: 'out', code: R`sh -c 'echo "got: $1"' sh 'x; echo injected'`, o: ['got: x; echo injected', 'got: x\ninjected', 'injected', 'got: sh'], a: 0, e: 'The value is passed as «$1», not pasted into the code, so it is printed as data.' },
      { k: 'out', code: R`f=$(mktemp)
printf 'old\n' > "$f"
tmp=$(mktemp)
printf 'new\n' > "$tmp" && mv -- "$tmp" "$f"
cat "$f"
rm -f -- "$f"`, o: ['new', 'old', 'old\nnew', 'new\nold'], a: 0, e: 'The new content is written to a temp file and moved into place in one step.' },
      { k: 'out', code: R`x=09
if [[ $x =~ ^[0-9]+$ ]]; then echo $(( 10#$x * 2 )); fi`, o: ['18', 'error', '0', '9'], a: 0, e: 'The value is validated first, and «10#» stops the leading zero being read as octal.' },
      { k: 'mc', q: 'Which tool would you run in CI to fail the build on unformatted shell code?', o: ['«shfmt -d»', '«bash -n»', '«shellcheck -x»', '«bats»'], a: 0, e: '«shfmt -d» prints a diff and exits non-zero when formatting differs.' },
      { k: 'mc', q: 'What is the safest way to give a script a secret API token?', o: ['An environment variable or a file with 600 permissions', 'A command-line argument', 'Hard-code it in the script', 'Print it with set -x so it is logged'], a: 0, e: 'Arguments show up in «ps», code is committed, and traces end up in logs.' },
      { k: 'mc', q: 'Which crontab line runs a job every 15 minutes?', o: ['«*/15 * * * * job.sh»', '«15 * * * * job.sh»', '«* */15 * * * job.sh»', '«0 15 * * * job.sh»'], a: 0, e: '«*/15» in the minute field means every 15 minutes. «15 * * * *» runs once an hour at minute 15.' },
      { k: 'mc', q: 'A 600-line Bash script parses JSON with sed and does currency maths with awk. What is the best advice?', o: ['Rewrite the core in Python, keeping a thin Bash wrapper if useful', 'Add more comments', 'Convert it to POSIX sh', 'Split it into six 100-line Bash scripts'], a: 0, e: 'Nested data, decimals and size are all signs it has outgrown Bash.' },
      { k: 'fill', q: 'Create a private temporary directory.', code: 'work=$(mktemp ___)', a: ['-d'], e: '«mktemp -d» creates a directory with a random name.' },
      { k: 'fill', q: 'Show the next run times of all systemd timers.', code: 'systemctl ___', a: ['list-timers'], e: '«systemctl list-timers» shows when each timer last ran and runs next.' },
      { k: 'bug', code: R`#!/usr/bin/env bash
set -euo pipefail
branch=$1
ssh deploy@server "cd /srv/app && git checkout $branch"`, a: 4, e: 'The branch name is pasted into a remote command string, so a value like «main; rm -rf ~» is injected. Quote it with printf %q (and validate it).', fix: 'ssh deploy@server "cd /srv/app && git checkout -- $(printf \'%q\' "$branch")"' },
      { k: 'bug', code: R`#!/usr/bin/env bash
set -euo pipefail
out=/tmp/report.txt
generate_report > "$out"
mail -s "Report" team@example.com < "$out"`, a: 3, e: 'A fixed, predictable name in /tmp allows symlink and race attacks and clashes between runs. Use mktemp.', fix: 'out=$(mktemp)' },
      { k: 'out', code: R`set -- -v build
case ${"${"}1:-} in
  -v) verbose=1; shift ;;
esac
echo "${"${"}verbose:-0} ${"${"}1:-none} $#"`, o: ['1 build 1', '0 -v 2', '1 none 0', '1 build 2'], a: 0, e: '«-v» sets verbose and is shifted away, leaving «build» as the only argument.' }
    ]
  });
})();
