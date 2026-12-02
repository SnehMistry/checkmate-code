/* Lua — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('lua', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Meet Lua: your first program',
        b: R`
A **program** is a list of instructions for a computer. Lua reads your instructions from top to bottom, one line at a time, like a player making moves in order.

Lua (Portuguese for "moon") was created in 1993 at PUC-Rio, a university in Brazil, by Roberto Ierusalimschy, Luiz Henrique de Figueiredo and Waldemar Celes. It was designed to be **small**, **fast** and easy to **embed**: to put inside another program so that program can be scripted.

~~~lua
print("Hello, World!")
print("Every grandmaster was once a pawn.")
-- Lines starting with two dashes are comments. Lua ignores them.
print(2 + 3)   --> 5
~~~

«print» shows a value and then moves to a new line. Text inside quotes is called a **string**. In this course a comment like «--> 5» shows what the line prints, which is a common habit in the Lua world.

### Where is Lua used today?
- **Games** — Roblox uses Luau, a language grown from Lua. The LÖVE and Defold game engines, World of Warcraft add-ons and many game studios use Lua for game logic.
- **Tools you may already use** — the Neovim editor is configured in Lua, Redis runs Lua scripts inside the database, and OpenResty lets you write web-server logic in Lua inside Nginx.
- **Embedded and networking software** — Wireshark and Nmap both accept Lua scripts, and Pandoc uses Lua filters.

Lua is rarely a whole product on its own. It is the language a bigger program speaks to its users, which is why so many programmers learn a little of it.

### Printing more than one thing
~~~lua
print("e4", "e5")     --> e4	e5   (a TAB between the values)
print()               --> (an empty line)
print("Nf3" .. "!")   --> Nf3!     (.. joins two strings)
~~~

When you give «print» several values separated by commas, it puts a **tab** character between them.`,
        m: ['Forgetting the quotes around text: «print(Hello)» looks for a variable called «Hello», finds nothing and prints «nil».', 'Writing «Print» with a capital letter. Lua is case-sensitive, so «Print» is a different (and missing) name, and calling it is an error.', 'Expecting «print("a", "b")» to put a space between the values. It puts a tab.'],
        s: 'Lua is a small, fast, embeddable language made in Brazil in 1993. It scripts games (Roblox Luau, LÖVE, Defold), tools (Neovim, Redis, OpenResty) and much more. «print» shows its values followed by a new line, with tabs between several values, and «--» starts a comment.',
        p: {
          task: 'Write a program that prints your name on one line and your favourite chess piece on the next. Then add a line that prints both values with one «print» call and notice the tab between them.',
          code: R`print("Your name here")
print("Knight")
print("Your name here", "Knight")`
        },
        q: [
          {
            k: 'out',
            code: R`print("e4")
print(1 + 1)`,
            o: ['e4\n2', 'e4\n1 + 1', 'e4 2', '"e4"\n2'],
            a: 0,
            e: 'Each «print» shows its value and a new line. «1 + 1» is worked out first, so the second line is 2.'
          },
          { k: 'mc', q: 'What does the name "Lua" mean?', o: ['Moon, in Portuguese', 'Light, in Latin', 'Little Useful Assembler', 'Language for Universal Apps'], a: 0, e: 'Lua is Portuguese for moon. It was created in Brazil.' },
          { k: 'mc', q: 'Which statement about Lua today is accurate?', o: ['It is mostly embedded inside other programs, such as games, editors and databases', 'It only runs inside web browsers', 'It is mainly used to program graphics cards', 'It replaced C as the main systems language'], a: 0, e: 'Lua shines as an embedded scripting language: Roblox (Luau), Neovim, Redis, OpenResty and many games.' },
          { k: 'fill', q: 'Complete the line so it shows «Check!».', code: R`___("Check!")`, a: ['print'], e: '«print» shows a value followed by a new line.' },
          {
            k: 'out',
            code: R`print("a", "b")`,
            o: ['a\tb', 'ab', 'a b', 'a, b'],
            a: 0,
            e: 'With several values, «print» separates them with a tab character.'
          },
          {
            k: 'bug',
            code: R`print("Good game")
Print("Rematch?")`,
            a: 2,
            e: "Lua is case-sensitive. «Print» is a different name that holds nil, so Lua stops with «attempt to call a nil value (global 'Print')».",
            fix: 'print("Rematch?")'
          }
        ]
      },
      {
        t: 'Running Lua: the interpreter, the REPL and versions',
        b: R`
### Try it without installing
The official site has a demo page (lua.org/demo.html) where you can type code and press Run. It is perfect for your first steps.

### Installing Lua
- **macOS:** «brew install lua» with Homebrew.
- **Debian or Ubuntu Linux:** «sudo apt install lua5.4».
- **Windows:** ready-made binaries (for example from the LuaBinaries project), or a package manager such as Scoop or winget.

~~~bash
lua -v              # Lua 5.4.x  Copyright (C) 1994-... Lua.org, PUC-Rio
lua hello.lua       # run a script file
lua -e "print(6 * 7)"   # run one line: prints 42
lua                 # start the interactive prompt (the REPL)
~~~

### Scripts
Save code in a file ending in «.lua» and run it with «lua file.lua». A script only shows what you print:

~~~lua
-- hello.lua
local answer = 6 * 7     -- worked out and stored: nothing appears
print("The answer is", answer)   --> The answer is	42
~~~

Unlike some languages, a bare expression such as «6 * 7» on its own line is **not allowed** in a Lua script. A statement must do something, such as assign a value or call a function, so Lua reports «syntax error near ...».

### The REPL
Typing «lua» on its own starts a **REPL** (read-eval-print loop) with a «>» prompt. In Lua 5.3 and later you can type an expression and see its value straight away. In Lua 5.1 you had to type «=6*7». Press Ctrl+D (or Ctrl+Z then Enter on Windows) to leave.

~~~lua
-- typed at the > prompt in Lua 5.4:
-- > 6 * 7
-- 42
-- > "pawn" .. "s"
-- pawns
~~~

### Which Lua?
This course teaches **Lua 5.4**. You will meet other versions in the wild:
- **Lua 5.1** (2006) is still everywhere because **LuaJIT**, a very fast alternative implementation, follows it. Neovim, LÖVE, OpenResty and Redis use 5.1-style Lua.
- **Lua 5.2** (2011) added «goto» and «_ENV».
- **Lua 5.3** (2015) added a real integer type, «//» and bitwise operators, and the «utf8» library.
- **Lua 5.4** (2020) added «<const>» and «<close>» variables and a new garbage-collector mode.

When a feature does not exist in 5.1 or LuaJIT, we will say so.`,
        m: ['Typing «lua hello.lua» inside the «>» prompt. That command belongs in the terminal, not inside the REPL.', 'Writing a bare expression like «x + 1» on its own line in a script. Lua needs a statement, such as «x = x + 1» or «print(x + 1)».', 'Following a Lua 5.1 tutorial on Lua 5.4 (or the other way round) without noticing differences such as integers, «//» and «table.unpack».'],
        s: 'Try Lua on the lua.org demo page or install it (Homebrew, apt, Windows binaries). Run scripts with «lua file.lua», check the version with «lua -v», and experiment at the «lua» prompt. This course targets Lua 5.4; Lua 5.1 and LuaJIT are still common, so watch for version differences.',
        p: {
          task: 'Install Lua (or open the lua.org demo), then write «age.lua» that prints the year Lua was created and how many years ago that was. Run it with «lua age.lua».',
          code: R`local created = 1993
local thisYear = 2026
print("Lua appeared in", created)
print("That was", thisYear - created, "years ago")`
        },
        q: [
          { k: 'mc', q: 'Which terminal command shows the installed Lua version?', o: ['«lua -v»', '«lua --about»', '«print(version)»', '«luarocks lua»'], a: 0, e: '«lua -v» prints the version and copyright line.' },
          { k: 'mc', q: 'What happens if a Lua script contains the line «6 * 7» on its own?', o: ['A syntax error: an expression alone is not a statement', 'It prints 42', 'It silently does nothing', 'It stores 42 in a variable called «_»'], a: 0, e: 'Lua statements must assign, call a function or control flow. A lone expression is rejected when the file is loaded.' },
          { k: 'fill', q: 'Complete the terminal command that runs the script «board.lua».', code: R`___ board.lua`, a: ['lua'], e: 'Give the file to the «lua» interpreter.' },
          {
            k: 'out',
            code: R`local x = 6 * 7
print("done")`,
            o: ['done', '42\ndone', '42', 'x\ndone'],
            a: 0,
            e: 'Storing a value prints nothing. Only «print» shows output.'
          },
          { k: 'mc', q: 'Which Lua version first added a real integer number subtype?', o: ['Lua 5.3', 'Lua 5.1', 'Lua 5.0', 'LuaJIT 2.0'], a: 0, e: 'Lua 5.3 (2015) introduced integers alongside floats. Lua 5.1 and LuaJIT use only floating-point numbers.' },
          {
            k: 'bug',
            code: R`local moves = 3
moves + 1
print(moves)`,
            a: 2,
            e: 'A bare expression is a syntax error in Lua. To add one you must assign the result back.',
            fix: 'moves = moves + 1'
          }
        ]
      },
      {
        t: 'Variables, values and types',
        b: R`
A **variable** is a name that holds a value. Create one with «local» and «=»:

~~~lua
local player = "Ada"      -- string
local rating = 1450       -- number
local winRate = 0.62      -- number
local champion = false    -- boolean
local coach = nil         -- nil: "no value"

print(type(player), type(rating), type(champion), type(coach))
--> string	number	boolean	nil
~~~

«type» tells you a value's type, as a string. Lua has just **eight** types: nil, boolean, number, string, table, function, userdata and thread. You will meet tables and functions soon; userdata and thread come later.

### local or global?
A variable created with «local» exists only inside the block where it was made. A variable assigned **without** «local» becomes **global**, visible everywhere. Globals are easy to create by accident, so good Lua code uses «local» almost always.

### Several at once
~~~lua
local a, b = 1, 2
a, b = b, a           -- swap in one line
print(a, b)           --> 2	1

local x, y, z = 10, 20
print(z)              --> nil  (no value left for z)

print(undefinedName)  --> nil  (unknown names are nil, not an error)
~~~

### Names
Names may contain letters, digits and underscores but cannot start with a digit. They are case-sensitive («score» and «Score» are different). Some words are **reserved** and cannot be names, such as «local», «end», «function», «nil», «and», «or», «not», «then» and «until».

Variables have no fixed type: the same name can hold a number now and a string later. The value carries the type, not the name.`,
        m: ['Leaving out «local». The variable becomes global and can clash with other code; linters such as luacheck warn about it.', 'Mistyping a variable name. Lua does not complain; the misspelled name is simply nil, so the bug appears later.', 'Expecting «type(3)» to return «"integer"». It returns «"number"»; use «math.type» to tell integers from floats.'],
        s: 'Variables are names for values. Use «local» to keep them in their block; assignment without «local» makes a global. Lua has eight types, and «type(v)» returns the type name as a string. Unassigned or unknown names are nil, and you can assign several variables at once (handy for swaps).',
        p: {
          task: 'Create local variables for a player: name, rating, country and whether they are a grandmaster. Print each value next to its type.',
          code: R`local name = "Hou Yifan"
local rating = 2650
local isGM = true
print(name, type(name))
print(rating, type(rating))
print(isGM, type(isGM))`
        },
        q: [
          {
            k: 'out',
            code: R`local x, y, z = 1, 2
print(x, y, z)`,
            o: ['1\t2\tnil', '1\t2', '1\t2\t0', 'error'],
            a: 0,
            e: 'There is no value left for «z», so it becomes nil, and print shows «nil».'
          },
          { k: 'mc', q: 'What does «type(42)» return?', o: ['«"number"»', '«"integer"»', '«"int"»', '«42»'], a: 0, e: '«type» returns the basic type name. Integers and floats are both «"number"».' },
          { k: 'mc', q: 'What happens when you assign to a name without writing «local»?', o: ['It creates (or changes) a global variable', 'Lua raises an error', 'It creates a constant', 'The value is thrown away'], a: 0, e: 'Assignments without «local» go to the global environment.' },
          { k: 'fill', q: 'Complete the line so it prints «number».', code: R`print(___(42))`, a: ['type'], e: '«type» returns the type name of a value as a string.' },
          {
            k: 'out',
            code: R`print(type(type(1)))`,
            o: ['string', 'number', 'type', 'nil'],
            a: 0,
            e: '«type(1)» is the string «"number"», and the type of a string is «"string"».'
          },
          {
            k: 'bug',
            code: R`local moves = 12
moves = moves + 1
print(Moves)`,
            a: 3,
            e: 'Names are case-sensitive. «Moves» is an unknown global, so the program prints nil instead of 13.',
            fix: 'print(moves)'
          }
        ]
      },
      {
        t: 'Numbers: integers and floats',
        b: R`
Since Lua 5.3, a number is either an **integer** (a whole number such as 7) or a **float** (a number with a fractional part, such as 7.5 or 7.0). Both have the type «"number"»; «math.type» tells them apart.

~~~lua
print(10 / 2)    --> 5.0   (/ always gives a float)
print(7 // 2)    --> 3     (// is floor division)
print(7 % 2)     --> 1     (% is the remainder)
print(2 ^ 3)     --> 8.0   (^ always gives a float)
print(7.0 // 2)  --> 3.0   (a float in, a float out)
print(3 + 0.5)   --> 3.5
~~~

Notice that floats always print with a decimal point, even when they hold a whole value: «5.0», not «5».

### Floor semantics
«//» rounds **down** (towards minus infinity), and «%» matches it, so the remainder takes the sign of the right-hand number.

~~~lua
print(math.type(3), math.type(3.0), math.type("3"))  --> integer	float	nil
print(3 == 3.0)                 --> true  (equal values, different subtypes)
print(-7 // 2, -7 % 2)          --> -4	1
print(math.floor(3.7))          --> 3   (an integer)
print(math.maxinteger + 1 == math.mininteger)   --> true: integers wrap around
print(0.1 + 0.2 == 0.3)         --> false: floats are approximations
~~~

### Handy maths
The «math» library has «math.floor», «math.ceil», «math.abs», «math.max», «math.min», «math.sqrt», «math.pi», «math.huge» (infinity) and «math.tointeger» (turns 3.0 into 3).

### Older Lua
In Lua 5.1 and LuaJIT every number is a float, there is no «//», and «print(10 / 2)» shows «5». Tutorials written for them can look slightly different.`,
        m: ['Expecting «10 / 2» to print «5». In Lua 5.4 «/» always gives a float, so it prints «5.0». Use «//» for whole-number division.', 'Assuming «-7 // 2» is -3. Lua floors towards minus infinity, so it is -4.', 'Comparing floats with «==» after arithmetic (0.1 + 0.2 is not exactly 0.3). Compare with a small tolerance instead.'],
        s: 'Lua 5.4 numbers are integers or floats, both of type «"number"». «/» and «^» always produce floats; «//» is floor division and «%» the matching remainder. Floats print with «.0». «math.type» shows the subtype, and Lua 5.1/LuaJIT have only floats.',
        p: {
          task: 'A tournament has 37 players and boards seat 2 players each. Print how many full boards there are (with «//»), how many players wait (with «%»), and the exact average with «/».',
          code: R`local players = 37
print("Full boards:", players // 2)
print("Waiting:", players % 2)
print("Exact:", players / 2)`
        },
        q: [
          {
            k: 'out',
            code: R`print(10 / 2)
print(7 // 2)`,
            o: ['5.0\n3', '5\n3', '5.0\n3.5', '5\n3.5'],
            a: 0,
            e: '«/» always returns a float, printed as 5.0. «//» on two integers returns the integer 3.'
          },
          {
            k: 'out',
            code: R`print(-7 // 2)
print(-7 % 3)`,
            o: ['-4\n2', '-3\n-1', '-4\n-1', '-3\n2'],
            a: 0,
            e: 'Floor division rounds down: -3.5 becomes -4. The remainder follows: -7 - (-3 × 3) = 2.'
          },
          { k: 'mc', q: 'What does «2 ^ 2» evaluate to in Lua 5.4?', o: ['4.0 (a float)', '4 (an integer)', '0 (bitwise xor)', 'An error'], a: 0, e: 'Exponentiation always produces a float. Bitwise xor is written «~» in Lua.' },
          { k: 'mc', q: 'How are numbers stored in Lua 5.1 and LuaJIT?', o: ['All numbers are floating-point (doubles)', 'All numbers are integers', 'As strings', 'As separate int and float types, like Lua 5.4'], a: 0, e: 'The integer subtype arrived in Lua 5.3. Older Lua and LuaJIT use doubles for everything.' },
          { k: 'fill', q: 'Complete the line so it prints the whole-number result 3.', code: R`print(17 ___ 5)`, a: ['//'], e: '«//» is floor division: 17 // 5 is 3.' },
          {
            k: 'bug',
            code: R`local total = 17
local boxes = 5
local perBox = total / boxes
print("Each box gets " .. perBox .. " whole pieces")`,
            a: 3,
            e: '«/» gives 3.4, which is not a whole number of pieces. Floor division gives 3.',
            fix: 'local perBox = total // boxes'
          }
        ]
      },
      {
        t: 'Strings: text in Lua',
        b: R`
A **string** is text. Single and double quotes mean exactly the same thing, so pick the one that saves escaping:

~~~lua
local name = "Magnus"
print("Hello, " .. name .. "!")   --> Hello, Magnus!
print(#name)                      --> 6
print(name:upper())               --> MAGNUS
print(name:sub(1, 3))             --> Mag
print(name:sub(-3))               --> nus
print(("ab"):rep(3))              --> ababab
~~~

- «..» **concatenates** (joins) strings. Numbers are turned into text automatically: «"Move " .. 5» is «"Move 5"».
- «#» gives the length in **bytes**.
- «name:upper()» calls a string function using the **colon** syntax. It is short for «string.upper(name)».
- Positions start at **1**, and negative positions count from the end, so «-1» is the last character.

Strings are **immutable**: functions such as «upper» return a new string and leave the original unchanged.

### Escapes and long strings
~~~lua
print('She said "check"')     --> She said "check"
print("Tab:\tdone")           --> Tab:	done
print("Line one\nLine two")   -- \n starts a new line
local board = [[
8 r n b q
1 R N B Q]]
print(board)
~~~

A **long string** between «[[» and «]]» can span lines and ignores escapes. A newline straight after «[[» is skipped. If your text contains «]]», add equals signs: «[==[ ... ]==]».

Two more tips: write a space around «..» when joining numbers («1 .. 2» is «"12"», but «1..2» confuses Lua), and wrap a literal string in brackets before calling a method on it: «("ab"):rep(3)».`,
        m: ['Using «+» to join strings. «+» is arithmetic; Lua tries to turn the text into numbers and fails. Use «..».', 'Counting characters from 0. Lua string positions start at 1.', 'Expecting «#» to count letters in text with accents or emoji. It counts bytes; use «utf8.len» for characters.'],
        s: 'Strings use single or double quotes, or «[[ ]]» for long text. Join them with «..», measure them with «#», and call functions like «s:upper()», «s:sub(i, j)» and «s:rep(n)». Positions start at 1, negative positions count from the end, and strings never change in place.',
        p: {
          task: 'Store a player name and print it upper-case, its length, its first three letters and its last letter.',
          code: R`local name = "Hikaru"
print(name:upper())
print(#name)
print(name:sub(1, 3))
print(name:sub(-1))`
        },
        q: [
          {
            k: 'out',
            code: R`local s = "pawn"
print(#s .. s:upper())`,
            o: ['4PAWN', '4pawn', 'PAWN4', 'error'],
            a: 0,
            e: '«#s» is 4. The number is converted to text and joined with «"PAWN"».'
          },
          {
            k: 'out',
            code: R`print(("chess"):sub(2, 4))`,
            o: ['hes', 'hess', 'ches', 'ess'],
            a: 0,
            e: 'Positions 2 to 4 (inclusive) of «chess» are h, e, s.'
          },
          { k: 'mc', q: 'Which operator joins two strings in Lua?', o: ['«..»', '«+»', '«&»', '«++»'], a: 0, e: 'Concatenation is «..». «+» is only for arithmetic.' },
          { k: 'mc', q: 'What does «s:upper()» do to the string «s»?', o: ['Returns a new upper-case string; «s» is unchanged', 'Changes «s» in place', 'Prints «s» in capitals', 'Returns true if «s» is upper-case'], a: 0, e: 'Lua strings are immutable. String functions return new strings.' },
          { k: 'fill', q: 'Complete the line so it prints «Kingside».', code: R`print("King" ___ "side")`, a: ['..'], e: '«..» concatenates two strings.' },
          {
            k: 'bug',
            code: R`local first = "Bobby"
local last = "Fischer"
print(first + " " + last)`,
            a: 3,
            e: '«+» tries to convert «"Bobby"» to a number and fails with «attempt to perform arithmetic on a string value». Join with «..».',
            fix: 'print(first .. " " .. last)'
          }
        ]
      },
      {
        t: 'nil, booleans and logic',
        b: R`
**nil** means "no value". **Booleans** are «true» and «false». The most important rule: in a condition, **only nil and false count as false**. Everything else is true, including «0» and the empty string «""».

~~~lua
print(1 == 1.0, 1 == "1", "a" ~= "b")   --> true	false	true
print(not nil, not 0)                   --> true	false
print(nil or "guest")                   --> guest
print(false and "never")                --> false
print(5 > 3 and "yes" or "no")          --> yes
~~~

### Comparisons
«==» (equal), «~=» (not equal: Lua does **not** use «!=»), «<», «>», «<=», «>=». Values of different types are never equal, so «1 == "1"» is false. Ordering a number against a string («1 < "2"») is an error.

### and, or, not
«and» and «or» return one of their **operands**, not just true or false:
- «a or b» gives «a» if it is truthy, otherwise «b». This is the classic way to give a default.
- «a and b» gives «a» if it is falsy, otherwise «b».
- «not» always returns a boolean.

~~~lua
local nickname
print(nickname)                     --> nil
local shown = nickname or "Anonymous"
print(shown)                        --> Anonymous
if 0 then print("0 is true in Lua!") end   --> 0 is true in Lua!
~~~

The pattern «cond and x or y» works like a mini if-else, but only when «x» is truthy: if «x» is false or nil you always get «y».`,
        m: ['Writing «!=» for not equal. Lua uses «~=»; «!=» is a syntax error.', 'Treating 0 or «""» as false, as some other languages do. In Lua both are true.', 'Using «cond and false or y» and expecting false when the condition holds. The «and/or» trick fails when the middle value is false or nil.'],
        s: 'nil means no value; booleans are true and false. Only nil and false are falsy. Compare with «==», «~=», «<» and friends. «and»/«or» return one of their operands, which makes «x or default» the usual way to supply a default value.',
        p: {
          task: 'Write a program with a local «username» that may be nil. Print «Welcome, NAME» using «or» so that a missing name shows «guest». Try it with nil, with «""» and with a real name, and explain what happens with «""».',
          code: R`local username = nil
print("Welcome, " .. (username or "guest"))`
        },
        q: [
          {
            k: 'out',
            code: R`print(0 and "zero is truthy" or "falsy")`,
            o: ['zero is truthy', 'falsy', '0', 'false'],
            a: 0,
            e: '0 is truthy in Lua, so «0 and ...» gives the string, and «or» keeps it.'
          },
          {
            k: 'out',
            code: R`print(nil == false)`,
            o: ['false', 'true', 'nil', 'error'],
            a: 0,
            e: 'Both are falsy, but they are different values of different types, so they are not equal.'
          },
          { k: 'mc', q: 'How do you write "not equal" in Lua?', o: ['«~=»', '«!=»', '«<>»', '«=/=»'], a: 0, e: 'Lua uses «~=». «!=» is a syntax error.' },
          { k: 'mc', q: 'Which values make an «if» condition fail?', o: ['Only nil and false', 'nil, false, 0 and ""', 'Only false', 'Any value that is not a boolean'], a: 0, e: 'In Lua, every value except nil and false is truthy.' },
          { k: 'fill', q: 'Complete the line so «shown» becomes «"guest"» when «name» is nil.', code: R`local name = nil
local shown = name ___ "guest"
print(shown)`, a: ['or'], e: '«a or b» returns b when a is nil or false.' },
          {
            k: 'bug',
            code: R`local a = 3
if a != 4 then
  print("not four")
end`,
            a: 2,
            e: 'Lua writes not-equal as «~=». «!=» does not parse.',
            fix: 'if a ~= 4 then'
          }
        ]
      },
      {
        t: 'Comments and reading error messages',
        b: R`
### Comments
A **comment** is a note for humans. Lua skips it.

~~~lua
-- A single-line comment starts with two dashes.
print("Ready")  -- a comment after code

--[[
A block comment can span
several lines.
]]

--[==[ If the text contains ]] use equals signs, like long strings. ]==]
print("Still running")
~~~

A handy trick: «--[[» starts a block, and changing it to «---[[» turns the opening into a normal line comment, so the code inside comes back to life. Comment *why* code does something; the code already says *what*.

### Reading error messages
Errors look scary but follow a pattern: **file name : line number : message**. Read the message slowly.

~~~lua
local score = 10
print(scroe + 1)
-- lua: game.lua:2: attempt to perform arithmetic on a nil value (global 'scroe')
-- stack traceback:
--   ...
~~~

The line number points at line 2. The message says a value was nil, and the bit in brackets tells you its name: «scroe», a typo for «score». Typos become nil globals in Lua, which is why this message is so common.

Other messages you will meet:
- «attempt to call a nil value (global 'pritn')» — you called a function that does not exist (often a typo).
- «attempt to concatenate a nil value (local 'name')» — you joined nil with «..».
- «attempt to index a nil value» — you used «x.field» but «x» is nil.
- «'end' expected (to close 'if' at line 3) near <eof>» — a missing «end». «<eof>» means "end of file".
- «unexpected symbol near ...» — something Lua cannot parse at that spot.

The **stack traceback** below the message lists the chain of function calls that led there, newest first.`,
        m: ['Using «//» or «#» to start a comment as in other languages. In Lua «//» is floor division and «#» is the length operator; comments start with «--».', 'Ignoring the line number in an error. It is usually the fastest clue to where the problem is (for a missing «end», look a little earlier).', 'Assuming a misspelled variable will cause an immediate error. It is silently nil until you use it.'],
        s: '«--» starts a line comment and «--[[ ... ]]» a block comment. Error messages give the file, the line and a description; the name in brackets often reveals a typo that turned into a nil global. «<eof>» means end of file, often from a missing «end».',
        p: {
          task: 'Write a three-line program with a deliberate typo in a variable name. Run it, read the error, then fix it. Add a comment above each line saying what it does.',
          code: R`-- the number of pieces each side starts with
local pieces = 16
-- total on the board
print(pices * 2)`
        },
        q: [
          { k: 'mc', q: 'How do you start a single-line comment in Lua?', o: ['«--»', '«//»', '«#»', '«/*»'], a: 0, e: 'Two dashes start a comment. «//» is floor division and «#» is the length operator.' },
          { k: 'mc', q: "The error says «attempt to call a nil value (global 'pritn')». What is the likely cause?", o: ['«print» is misspelled, so Lua found nil instead of a function', '«pritn» needs an argument', 'The file is missing an «end»', 'The string has the wrong quotes'], a: 0, e: 'An unknown name is nil, and calling nil is an error. Fix the spelling.' },
          {
            k: 'out',
            code: R`print("one") -- print("two")
--[[ print("three") ]]
print("four")`,
            o: ['one\nfour', 'one\ntwo\nfour', 'one\nthree\nfour', 'one\ntwo\nthree\nfour'],
            a: 0,
            e: 'Everything after «--» on a line, and everything inside «--[[ ]]», is a comment.'
          },
          { k: 'fill', q: 'Complete the start of the block comment.', code: R`___[[
This whole block
is ignored
]]
print("done")`, a: ['--'], e: 'A block comment is «--[[» ... «]]».' },
          { k: 'mc', q: 'What does «<eof>» mean in «\'end\' expected near <eof>»?', o: ['End of file: Lua reached the end while still waiting for «end»', 'An unknown variable called eof', 'A bad escape character', 'A wrong number type'], a: 0, e: '«<eof>» stands for end of file. Something opened (if, for, function) was never closed.' },
          {
            k: 'bug',
            code: R`// count the pieces
local pieces = 32
print(pieces)`,
            a: 1,
            e: 'Lua comments start with «--». «//» is an operator, so the line is a syntax error.',
            fix: '-- count the pieces'
          }
        ]
      },
      {
        t: 'Input, output and converting values',
        b: R`
### Writing output
«print» adds tabs between values and a new line at the end. «io.write» writes exactly what you give it, nothing more:

~~~lua
io.write("Your name? ")         -- no new line, so the answer is typed after it
local name = io.read("l")       -- reads one line (without the newline)
io.write("How many games? ")
local games = tonumber(io.read("l"))
if games then
  print(name .. " has played " .. games .. " games")
else
  print("That was not a number")
end
~~~

«io.read("l")» reads a line of text and returns nil at end of input. «io.read("n")» reads a number. (Lua 5.1 used «"*l"» and «"*n"»; 5.4 still accepts the star.) The lua.org demo has no keyboard input, so run this one on your own machine.

### Converting values
Text from the keyboard is always a string. Convert it before doing maths:

~~~lua
print(tonumber("42") + 1)        --> 43
print(tonumber("3.5"))           --> 3.5
print(tonumber("abc"))           --> nil  (not a number)
print(tonumber("ff", 16))        --> 255  (base 16)
print(tostring(7) .. "!")        --> 7!
print(string.format("%d wins, %.2f%%", 12, 66.666))   --> 12 wins, 66.67%
~~~

### string.format
«string.format» builds text from a **pattern** with placeholders:
- «%d» an integer, «%s» any value as text, «%5d» an integer padded to width 5, «%03d» padded with zeros.
- «%.2f» a float with 2 decimals (rounded), «%x» hexadecimal, «%%» a literal percent sign.

«%d» insists on a whole number: «string.format("%d", 2.5)» is an error, while «3.0» is accepted because it has an exact integer value.`,
        m: ['Doing maths on a value from «io.read("l")» without converting it. Lua may coerce simple numeric strings, but comparisons such as «"5" < 10» fail. Use «tonumber».', 'Forgetting that «tonumber» returns nil for bad input. Check the result before using it.', 'Using «%d» for a value with a fractional part. Use «%.1f» or «%.2f» instead.'],
        s: '«print» adds tabs and a newline; «io.write» writes exactly what it is given. «io.read("l")» reads a line as a string, «tonumber» converts text to a number (or nil), «tostring» goes the other way, and «string.format» builds neat text with «%d», «%s» and «%.2f».',
        p: {
          task: 'Ask for two players\' ratings with «io.read», convert them with «tonumber», and print the difference. If either input is not a number, print a friendly message instead.',
          code: R`io.write("Rating A? ")
local a = tonumber(io.read("l"))
io.write("Rating B? ")
local b = tonumber(io.read("l"))
if a and b then
  print("Difference:", math.abs(a - b))
else
  print("Please type numbers only")
end`
        },
        q: [
          {
            k: 'out',
            code: R`io.write("a")
io.write("b", "c")
print("d")`,
            o: ['abcd', 'a\nbc\nd', 'a\tb\tc\nd', 'ab c d'],
            a: 0,
            e: '«io.write» adds no spaces, tabs or new lines, so everything stays on one line until «print» ends it.'
          },
          {
            k: 'out',
            code: R`print(string.format("%.2f", 2 / 3))`,
            o: ['0.67', '0.66', '0.6666', '0'],
            a: 0,
            e: '«%.2f» rounds to two decimal places: 0.666… becomes 0.67.'
          },
          { k: 'mc', q: 'What does «tonumber("12abc")» return?', o: ['nil', '12', '0', 'An error is raised'], a: 0, e: 'If the whole string is not a valid number, «tonumber» returns nil (fail).' },
          { k: 'mc', q: 'How does «io.write» differ from «print»?', o: ['It writes exactly its arguments with no tabs or newline', 'It writes to a file only', 'It adds two new lines', 'It only accepts numbers'], a: 0, e: '«print» separates with tabs and ends with a newline; «io.write» adds nothing.' },
          { k: 'fill', q: 'Complete the line so it prints 43.', code: R`local n = ___("42")
print(n + 1)`, a: ['tonumber'], e: '«tonumber» converts the string «"42"» into the number 42.' },
          {
            k: 'bug',
            code: R`local played = 8
local points = 5.5
print(string.format("%d points from %d games", points, played))`,
            a: 3,
            e: '«%d» needs a value with an integer representation; 5.5 makes «string.format» raise an error. Use a float format for the points.',
            fix: 'print(string.format("%.1f points from %d games", points, played))'
          }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'Why do so many different programs (games, editors, databases) include Lua?', o: ['It is small, fast and designed to be embedded as a scripting language', 'It is the only language that runs on phones', 'It compiles to machine code by default', 'It is required by every operating system'], a: 0, e: 'Lua was designed to be embedded: the interpreter is tiny and has a simple C interface.' },
      {
        k: 'out',
        code: R`print(9 / 3)`,
        o: ['3.0', '3', '3.00', '0'],
        a: 0,
        e: '«/» always produces a float, which prints with «.0».'
      },
      {
        k: 'out',
        code: R`print(9 // 2, 9 % 2)`,
        o: ['4\t1', '4.5\t1', '4 1', '4\t0.5'],
        a: 0,
        e: 'Floor division gives 4 and the remainder is 1. «print» puts a tab between them.'
      },
      {
        k: 'out',
        code: R`print("a" .. 1 + 2)`,
        o: ['a3', 'a12', '3a', 'error'],
        a: 0,
        e: '«+» binds tighter than «..», so 1 + 2 = 3 is worked out first, then joined: «a3».'
      },
      {
        k: 'out',
        code: R`print(#"Lua" + 1)`,
        o: ['4', '3', 'Lua1', 'error'],
        a: 0,
        e: '«#"Lua"» is 3 and the length operator binds tighter than «+», so the result is 4.'
      },
      { k: 'mc', q: 'What is the result of «7 // 2.0»?', o: ['3.0 (a float)', '3 (an integer)', '3.5', 'An error'], a: 0, e: 'Floor division with a float operand returns a float: 3.0.' },
      { k: 'fill', q: 'Complete the condition so the message prints when «x» has a value.', code: R`local x = 5
if x ___ nil then
  print("x has a value")
end`, a: ['~='], e: '«~=» means not equal.' },
      {
        k: 'bug',
        code: R`local name = "Judit"
local greeting = 'Hello, " .. name
print(greeting)`,
        a: 2,
        e: 'The string opens with a single quote but closes with a double quote, so it never ends properly.',
        fix: 'local greeting = "Hello, " .. name'
      },
      {
        k: 'out',
        code: R`print(type(nil), type(false))`,
        o: ['nil\tboolean', 'nil\tnil', 'boolean\tboolean', 'nil\tfalse'],
        a: 0,
        e: 'nil has type «"nil"» and false has type «"boolean"».'
      },
      { k: 'mc', q: 'Why does good Lua code use «local» for almost every variable?', o: ['Without it the variable is global, visible everywhere and easy to clash with', 'Without it the variable cannot change', 'Without it Lua refuses to run the file', '«local» makes numbers into integers'], a: 0, e: 'Globals leak across the whole program. «local» keeps a variable inside its block (and is faster too).' },
      {
        k: 'out',
        code: R`print(10 % 3, -10 % 3)`,
        o: ['1\t2', '1\t-1', '1\t-2', '1\t1'],
        a: 0,
        e: '10 % 3 is 1. With floor semantics, -10 % 3 = -10 - (-4 × 3) = 2.'
      },
      { k: 'mc', q: 'An old tutorial shows «print(10 / 2)» printing «5», but Lua 5.4 prints «5.0». Why?', o: ['The tutorial used Lua 5.1 or LuaJIT, where all numbers are floats printed without «.0»', 'Lua 5.4 has a bug', 'The tutorial used integer mode', 'Lua 5.4 rounds the result'], a: 0, e: 'Since 5.3, floats always print with a decimal point to distinguish them from integers.' },
      {
        k: 'out',
        code: R`print(math.type(2 ^ 2), math.type(4 // 2))`,
        o: ['float\tinteger', 'integer\tinteger', 'float\tfloat', 'number\tnumber'],
        a: 0,
        e: '«^» always makes a float; «//» on two integers makes an integer.'
      },
      {
        k: 'bug',
        code: R`local lives = 3
lives = lives - 1
print("Lives left: " .. Lives)`,
        a: 3,
        e: "«Lives» (capital L) is an unknown global, so Lua stops with «attempt to concatenate a nil value (global 'Lives')».",
        fix: 'print("Lives left: " .. lives)'
      },
      { k: 'fill', q: 'Complete the line so it prints «007».', code: R`print(string.___("%03d", 7))`, a: ['format'], e: '«string.format» with «%03d» pads the integer with zeros to width 3.' }
    ]
  });
})();
