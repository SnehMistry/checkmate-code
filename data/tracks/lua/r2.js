/* Lua — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('lua', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'The table library',
        b: R`
The «table» library holds functions for working with tables used as arrays (sequences).

~~~lua
local t = {"b", "d"}
table.insert(t, "e")              -- append:            b d e
table.insert(t, 1, "a")           -- insert at 1:       a b d e
table.insert(t, 3, "c")           -- insert at 3:       a b c d e
print(table.concat(t, " "))       --> a b c d e

local last = table.remove(t)      -- removes and returns the last item
local first = table.remove(t, 1)  -- removes item 1 and shifts the rest down
print(first, last, table.concat(t, ","))   --> a	e	b,c,d
~~~

- «table.insert(t, v)» appends; «table.insert(t, pos, v)» inserts and shifts later items up.
- «table.remove(t)» removes the last item; «table.remove(t, pos)» removes at a position. Both return the removed value.
- «table.concat(t, sep)» joins strings and numbers into one string. It is the fast way to build text (more on that in the Queen rank).

### Sorting, unpacking and packing
~~~lua
local ratings = {1800, 2450, 2100}
table.sort(ratings)                           -- sorts in place, returns nothing
print(table.concat(ratings, " "))             --> 1800 2100 2450
table.sort(ratings, function(a, b) return a > b end)
print(table.concat(ratings, " "))             --> 2450 2100 1800

print(table.unpack({1, 2, 3}))                --> 1	2	3
local packed = table.pack("x", nil, "z")
print(packed.n)                               --> 3 (n counts the nil too)
~~~

«table.sort» is **not stable** (equal items may swap) and the comparison function must be a strict "less than": return true only when «a» must come before «b». Writing «<=» or «>=» can trigger «invalid order function for sorting».

«table.move(a, f, e, t)» copies the items «a[f..e]» to position «t» (5.3+). In Lua 5.1 and LuaJIT, «table.unpack» is the global function «unpack», and «table.pack» does not exist.`,
        m: ['Writing «local sorted = table.sort(t)». «table.sort» sorts in place and returns nothing.', 'Using «<=» in a sort comparator. It must be a strict ordering, or Lua may raise «invalid order function for sorting».', 'Calling «unpack» in Lua 5.4 code. It moved to «table.unpack» in Lua 5.2.'],
        s: '«table.insert» and «table.remove» add and remove items (optionally at a position, shifting the rest), «table.concat» joins items into a string, «table.sort» sorts in place with an optional strict comparator, and «table.unpack»/«table.pack» convert between tables and multiple values.',
        p: {
          task: 'Start with a list of five player names. Sort them alphabetically, remove the first one, insert «"Ding"» at position 2 and print the result joined with commas.',
          code: R`local players = {"Nepo", "Carlsen", "Gukesh", "Firouzja", "Caruana"}
table.sort(players)
table.remove(players, 1)
table.insert(players, 2, "Ding")
print(table.concat(players, ", "))`
        },
        q: [
          {
            k: 'out',
            code: R`local t = {10, 20, 30}
table.insert(t, 2, 15)
print(table.concat(t, " "))`,
            o: ['10 15 20 30', '10 20 15 30', '15 10 20 30', '10 2 15 20 30'],
            a: 0,
            e: 'Inserting at position 2 puts 15 there and shifts 20 and 30 up by one.'
          },
          {
            k: 'out',
            code: R`local t = {"a", "b", "c"}
local x = table.remove(t, 1)
print(x, t[1], #t)`,
            o: ['a\tb\t2', 'a\ta\t3', 'c\ta\t2', 'a\tnil\t2'],
            a: 0,
            e: '«table.remove(t, 1)» returns «a» and shifts «b» and «c» down, leaving two items.'
          },
          { k: 'mc', q: 'Lua 5.1 code calls «unpack(t)». What is the Lua 5.4 equivalent?', o: ['«table.unpack(t)»', '«t:unpack()»', '«string.unpack(t)»', '«select(t)»'], a: 0, e: '«unpack» moved into the table library in Lua 5.2.' },
          { k: 'mc', q: 'Which comparator sorts numbers from largest to smallest correctly?', o: ['«function(a, b) return a > b end»', '«function(a, b) return a >= b end»', '«function(a, b) return b - a end»', '«function(a, b) return a < b end»'], a: 0, e: 'The comparator must return a boolean strict ordering. «>=» is not strict, and a number is always truthy.' },
          { k: 'fill', q: 'Complete the line so it prints «e4, e5, Nf3».', code: R`local moves = {"e4", "e5", "Nf3"}
print(table.___(moves, ", "))`, a: ['concat'], e: '«table.concat» joins the items with a separator.' },
          {
            k: 'bug',
            code: R`local scores = {3, 1, 2}
table.sort(scores)
local lowest = scores[#scores]
print("Lowest:", lowest)`,
            a: 3,
            e: 'After an ascending sort the smallest value is first, not last.',
            fix: 'local lowest = scores[1]'
          }
        ]
      },
      {
        t: 'The string library and UTF-8',
        b: R`
Every string function lives in the «string» table, and strings let you call them with a colon: «s:upper()» is «string.upper(s)».

~~~lua
local s = "Queen's Gambit"
print(s:len(), s:lower())          --> 14	queen's gambit
print(s:find("Gambit"))            --> 9	14
print(s:find("."))                 --> 1	1   ("." is a pattern: any character!)
print(s:find(".", 1, true))        --> nil      (plain search: there is no dot)
print(s:byte(1), string.char(81))  --> 81	Q
~~~

- «s:find(text, init, plain)» returns the start and end of the first match, or nil. Its search text is a **pattern** (next lesson); pass «true» as the fourth argument for a plain search.
- «s:sub(i, j)», «s:rep(n, sep)», «s:reverse()», «s:upper()», «s:lower()» do what their names say.
- «s:byte(i)» gives a character code, «string.char(...)» builds a string from codes.

### Formatting
~~~lua
print(string.format("%-8s|%5d|%6.2f", "Carlsen", 2830, 3.14159))
--> Carlsen |  2830|  3.14
print(("%s has %d points"):format("Ding", 7))   --> Ding has 7 points
print(string.format("%q", 'say "hi"'))          --> "say \"hi\""
~~~

«%-8s» pads to 8 characters on the right, «%5d» pads on the left, «%6.2f» means width 6 with two decimals, and «%q» writes a string safely quoted for Lua code.

### UTF-8
Lua strings are sequences of **bytes**. «#» and «sub» count bytes, so accented letters and emoji (several bytes each in UTF-8) can surprise you. Since Lua 5.3 the «utf8» library counts characters:

~~~lua
local word = "café"                 -- saved as UTF-8
print(#word, utf8.len(word))        --> 5	4
print(utf8.char(9822))              --> ♞ (code point 9822, a black knight)
for _, code in utf8.codes("hé") do io.write(code, " ") end
print()                             --> 104 233
~~~

LuaJIT and Lua 5.1 have no «utf8» library; projects there use a third-party module.`,
        m: ['Using «s:find(".")» to look for a dot. The dot is a pattern meaning "any character"; use «s:find(".", 1, true)» or «%.».', 'Measuring text with accents or emoji using «#». It counts bytes; use «utf8.len».', 'Forgetting that «s:find» returns two numbers (start and end), which matters when the call is the last argument to another function.'],
        s: 'The «string» library offers «find», «sub», «rep», «reverse», «upper», «lower», «byte», «char» and «format», all callable with «s:name()». «find» uses patterns unless you pass «plain = true». «string.format» pads and rounds values. Lua strings are bytes; the «utf8» library (5.3+) counts real characters.',
        p: {
          task: 'Print a small leaderboard: for three players, print the name left-aligned in 10 characters, the rating right-aligned in 6, and the score with one decimal place.',
          code: R`local rows = {{"Alice", 1820, 4.5}, {"Bob", 1655, 3}, {"Chen", 2010, 5}}
for _, r in ipairs(rows) do
  print(string.format("%-10s%6d%6.1f", r[1], r[2], r[3]))
end`
        },
        q: [
          {
            k: 'out',
            code: R`print(("abc"):rep(2, "-"))`,
            o: ['abc-abc', 'abcabc', 'abc-abc-', 'aabbcc'],
            a: 0,
            e: 'The third argument is a separator placed between the copies, not after the last one.'
          },
          {
            k: 'out',
            code: R`print(string.format("[%5s]", "ab"))`,
            o: ['[   ab]', '[ab   ]', '[ab]', '[  ab ]'],
            a: 0,
            e: '«%5s» pads to width 5 on the left, adding three spaces.'
          },
          { k: 'mc', q: 'Why does «("hello"):find(".")» return 1, 1?', o: ['«.» is a pattern that matches any character, so the first character matches', 'Because «hello» contains a dot', 'find always returns 1, 1 on success', 'It is a bug in Lua'], a: 0, e: '«find» treats its argument as a pattern unless the fourth argument «plain» is true.' },
          { k: 'mc', q: 'For the UTF-8 string «"café"», why does «#» give 5 while «utf8.len» gives 4?', o: ['«#» counts bytes, and «é» takes two bytes', '«#» counts the hidden end-of-string marker', '«utf8.len» skips accented letters', 'It is random'], a: 0, e: 'Lua strings are byte arrays. «utf8.len» counts code points.' },
          { k: 'fill', q: 'Complete the line so it prints «HELLO».', code: R`print(string.___("hello"))`, a: ['upper'], e: '«string.upper» returns an upper-case copy.' },
          {
            k: 'bug',
            code: R`local file = "report.txt"
local dot = file:find(".")
print(file:sub(1, dot - 1))`,
            a: 2,
            e: '«.» matches any character, so «dot» is 1 and an empty string is printed. Search for a literal dot.',
            fix: 'local dot = file:find(".", 1, true)'
          }
        ]
      },
      {
        t: 'Lua patterns (they are not regex)',
        b: R`
Lua has its own small **pattern** language instead of full regular expressions (regex). It is simpler, and the whole implementation is only a few hundred lines of C.

### The building blocks
- **Character classes:** «%a» letters, «%d» digits, «%l» lower-case, «%u» upper-case, «%s» spaces, «%w» letters and digits, «%p» punctuation, «%x» hex digits. An upper-case version means the opposite: «%D» is "not a digit". «.» is any character.
- **Sets:** «[abc]», ranges such as «[a-h]», and negated sets such as «[^,]».
- **Repetition:** «+» one or more, «*» zero or more (longest), «-» zero or more (shortest), «?» optional. They apply to a **single** class only.
- **Anchors:** «^» at the start, «$» at the end.
- **Captures:** «( )» returns the matched part; «%1» refers back to capture 1.
- **Escape** special characters with «%», not a backslash: «%.» «%%» «%(».

~~~lua
print(("e2e4"):match("%a%d"))                 --> e2
print(("rating: 2785"):match("%d+"))          --> 2785
local k, v = ("time=90"):match("(%w+)=(%w+)")
print(k, v)                                   --> time	90
print(("Nf3 Bc4 O-O"):gsub("%u", "*"))        --> *f3 *c4 *-*	4
~~~

«gsub» returns the new string **and** the number of replacements, which is why «4» appears.

### Looping and more
~~~lua
for square in ("e4 d5 exd5"):gmatch("%a%d") do
  io.write(square, " ")
end
print()                                         --> e4 d5 d5

print(("1.5"):gsub("%.", ","))                  --> 1,5	1
print(("hello world"):gsub("(%w+)", "<%1>"))    --> <hello> <world>	2
print(("  trim me  "):match("^%s*(.-)%s*$"))    --> trim me
print(("f(a(b)c)d"):match("%b()"))              --> (a(b)c)
~~~

«%b()» matches a balanced pair of brackets, which regex cannot do easily. What patterns **lack**: alternation («cat|dog»), counted repetition («{3}»), and repetition of a group. For those, use several patterns, write a small parser, or use a library such as LPeg.`,
        m: ['Escaping with a backslash, as in regex. In a Lua string «"\\d"» is an invalid escape; patterns use «%d».', 'Expecting «|» or «{n}» to work. Lua patterns have no alternation and no counted repetition.', 'Forgetting that «gsub» returns two values. «print(s:gsub(...))» shows the count too; wrap the call in brackets to keep only the string.'],
        s: 'Lua patterns use «%» classes («%a», «%d», «%s», «%w»), sets «[...]», repetition «+ * - ?» on single classes, anchors «^ $», captures «( )» and the special «%b()». Use them with «match», «gmatch», «gsub» and «find». They are not regex: no «|», no «{n}», and escapes use «%».',
        p: {
          task: 'Given the text «"Kasparov 2851, Karpov 2780, Anand 2817"», use «gmatch» with two captures to print each name and rating, then use «gsub» to replace every rating with «####».',
          code: R`local text = "Kasparov 2851, Karpov 2780, Anand 2817"
for name, rating in text:gmatch("(%a+) (%d+)") do
  print(name, rating)
end
print((text:gsub("%d+", "####")))`
        },
        q: [
          {
            k: 'out',
            code: R`print(("a1b22c333"):match("%d+"))`,
            o: ['1', '22', '333', '122333'],
            a: 0,
            e: '«match» returns the first match. The first run of digits is «1».'
          },
          {
            k: 'out',
            code: R`print(("aaa"):gsub("a", "b"))`,
            o: ['bbb\t3', 'bbb', 'baa\t1', 'bbb\t1'],
            a: 0,
            e: '«gsub» replaces every match and also returns the count, so print shows both.'
          },
          { k: 'mc', q: 'How do you match a literal dot in a Lua pattern?', o: ['«%.»', '«\\.»', '«[.]» is the only way', '«..»'], a: 0, e: 'In Lua patterns «%» escapes special characters. («[.]» also works, but «%.» is the usual way.)' },
          { k: 'mc', q: 'Which regex feature do Lua patterns NOT have?', o: ['Alternation, such as «cat|dog»', 'Character classes such as digits', 'Anchors for start and end', 'Captures'], a: 0, e: 'There is no «|» in Lua patterns. Use several patterns or a library like LPeg.' },
          { k: 'fill', q: 'Complete the pattern so it captures «1990» (one or more digits).', code: R`local year = ("Born 1990"):match("%d___")
print(year)`, a: ['+'], e: '«%d+» matches one or more digits. «%d*» would match an empty string at position 1.' },
          {
            k: 'bug',
            code: R`local email = "ana@example.com"
local user, domain = email:match("(.+)\@(.+)")
print(user, domain)`,
            a: 2,
            e: '«\\@» is an invalid escape sequence in a Lua string, so the file does not load. «@» needs no escaping.',
            fix: 'local user, domain = email:match("(.+)@(.+)")'
          }
        ]
      },
      {
        t: 'Closures and functions as values',
        b: R`
Functions in Lua are **first-class values**: you can store them in variables and tables, pass them to other functions and return them. A function that takes or returns functions is called a **higher-order function**.

~~~lua
local function map(list, f)
  local out = {}
  for i, v in ipairs(list) do
    out[i] = f(v)
  end
  return out
end

local doubled = map({1, 2, 3}, function(x) return x * 2 end)
print(table.concat(doubled, " "))     --> 2 4 6
~~~

The «function(x) ... end» without a name is an **anonymous function**. «table.sort» comparators are the most common place you will write one.

### Closures
A function defined inside another function can use the outer function's local variables, even after the outer function has returned. Those captured variables are called **upvalues**, and the function plus its upvalues is a **closure**.

~~~lua
local function makeCounter()
  local count = 0
  return function()
    count = count + 1
    return count
  end
end

local c1 = makeCounter()
local c2 = makeCounter()
print(c1(), c1(), c2())     --> 1	2	1   (each counter has its own count)
~~~

A closure captures the **variable**, not a copy of its value, so later changes are visible. Each round of a «for» loop creates a fresh loop variable, so closures made in a loop remember different values:

~~~lua
local fns = {}
for i = 1, 3 do
  fns[i] = function() return i end
end
print(fns[1](), fns[3]())   --> 1	3
~~~

Closures give you private state without classes, and they power callbacks, iterators and memoisation.`,
        m: ['Declaring a new «local» with the same name inside the closure, which hides the captured variable so changes are lost.', 'Thinking a closure copies a value when it is created. It shares the variable, so later changes are seen.', 'Calling a function instead of passing it: «map(list, double())» passes the result; write «map(list, double)».'],
        s: 'Functions are values: store them, pass them and return them. An inner function captures the outer locals it uses (upvalues), forming a closure that keeps them alive. Each closure from a factory such as «makeCounter» has its own state, and each for-loop round gets a fresh variable.',
        p: {
          task: 'Write «filter(list, pred)» that returns a new list with only the items for which «pred» returns true. Use it to keep the ratings above 2000 from «{1850, 2100, 1990, 2300}».',
          code: R`local function filter(list, pred)
  local out = {}
  for _, v in ipairs(list) do
    if pred(v) then out[#out + 1] = v end
  end
  return out
end
print(table.concat(filter({1850, 2100, 1990, 2300}, function(r) return r > 2000 end), " "))`
        },
        q: [
          {
            k: 'out',
            code: R`local function makeAdder(n)
  return function(x) return x + n end
end
local add5 = makeAdder(5)
print(add5(10), makeAdder(1)(1))`,
            o: ['15\t2', '15\t1', '10\t2', '5\t1'],
            a: 0,
            e: '«add5» remembers n = 5, so 10 + 5 = 15. «makeAdder(1)(1)» is 1 + 1 = 2.'
          },
          {
            k: 'out',
            code: R`local x = 1
local function show() return x end
x = 2
print(show())`,
            o: ['2', '1', 'nil', 'error'],
            a: 0,
            e: 'The function captures the variable «x» itself, so it sees the latest value.'
          },
          { k: 'mc', q: 'What is an upvalue?', o: ['A local variable of an enclosing function that an inner function uses', 'A global variable', 'The return value of a function', 'A number larger than math.maxinteger'], a: 0, e: 'Upvalues are the outer locals captured by a closure.' },
          { k: 'mc', q: 'Which of these can you do with a Lua function?', o: ['All of them: store it in a table, pass it as an argument, return it', 'Only call it', 'Only store it in a global', 'Only pass it to built-in functions'], a: 0, e: 'Functions are first-class values in Lua.' },
          { k: 'fill', q: 'Complete the anonymous comparator so the sort goes from largest to smallest.', code: R`table.sort(t, ___(a, b) return a > b end)`, a: ['function'], e: 'An anonymous function is written «function(params) ... end».' },
          {
            k: 'bug',
            code: R`local function makeCounter()
  local count = 0
  return function()
    local count = count + 1
    return count
  end
end
local c = makeCounter()
print(c(), c())`,
            a: 4,
            e: 'The inner «local» makes a new variable each call, so the outer count never changes and it prints 1 1. Update the captured variable.',
            fix: '    count = count + 1'
          }
        ]
      },
      {
        t: 'Variadic functions: ...',
        b: R`
A **variadic** function accepts any number of arguments. Write «...» (three dots) as the last parameter. Inside, «...» stands for all the extra arguments.

~~~lua
local function sum(...)
  local total = 0
  for _, v in ipairs({...}) do
    total = total + v
  end
  return total
end
print(sum(1, 2, 3))     --> 6
print(sum())            --> 0
~~~

«{...}» collects the arguments into a table. That is fine for most uses, but if an argument can be nil the table has a hole. Two tools handle that:

- «select("#", ...)» gives the exact number of arguments, nils included.
- «select(n, ...)» returns argument n **and all after it**.
- «table.pack(...)» builds a table with a field «n» holding the count.

~~~lua
local function info(...)
  print(select("#", ...), (select(2, ...)))
end
info("a", "b", "c")       --> 3	b
info(nil, nil)            --> 2	nil

local function log(level, ...)
  print("[" .. level .. "]", ...)   -- pass the extras straight on
end
log("INFO", "user", 42)   --> [INFO]	user	42

local args = table.pack(1, nil, 3)
print(args.n, args[3])    --> 3	3
~~~

### Notes
- «...» can be passed on unchanged («print(...)») or unpacked into locals («local a, b = ...»).
- In a script's main chunk, «...» holds the command-line arguments, and the global table «arg» does too.
- Lua 5.0 gave vararg functions a hidden «arg» table (5.1 kept it only as a compatibility option); Lua 5.2 and later do not, so old code using «arg.n» inside functions needs updating.`,
        m: ['Using «#{...}» to count arguments when some can be nil. Use «select("#", ...)» or «table.pack(...).n».', 'Forgetting that «select(2, ...)» returns argument 2 and everything after it; wrap it in brackets to get just one value.', 'Writing «...» in a function that did not declare it. It is only allowed in a variadic function or the main chunk.'],
        s: 'Declare «...» as the last parameter to accept any number of arguments. Collect them with «{...}» or «table.pack(...)» (which records «n»), count them with «select("#", ...)», pick from position n with «select(n, ...)», or pass them on unchanged.',
        p: {
          task: 'Write «maxOf(...)» that returns the largest of its arguments, or nil when called with none. Test it with several numbers and with no arguments.',
          code: R`local function maxOf(...)
  local n = select("#", ...)
  if n == 0 then return nil end
  local best = ...
  for i = 2, n do
    local v = select(i, ...)
    if v > best then best = v end
  end
  return best
end
print(maxOf(3, 9, 4), maxOf())`
        },
        q: [
          {
            k: 'out',
            code: R`local function count(...)
  return select("#", ...)
end
print(count(1, nil, 3), count())`,
            o: ['3\t0', '1\t0', '2\t0', '3\tnil'],
            a: 0,
            e: '«select("#", ...)» counts every argument, nils included; with none it is 0.'
          },
          {
            k: 'out',
            code: R`local function second(...)
  local a, b = ...
  return b
end
print(second("x", "y", "z"))`,
            o: ['y', 'x', 'z', 'y\tz'],
            a: 0,
            e: '«local a, b = ...» takes the first two arguments; «b» is «"y"».'
          },
          { k: 'mc', q: 'Why use «table.pack(...)» instead of «{...}»?', o: ['It stores the real argument count in «n», even when some are nil', 'It is the only way to read «...»', 'It sorts the arguments', '«{...}» is not valid Lua'], a: 0, e: 'With nil arguments, «{...}» has holes and its length is unreliable; «table.pack» records «n».' },
          { k: 'mc', q: 'What does «select(2, "a", "b", "c")» return?', o: ['«"b"» and «"c"»', 'Only «"b"»', '«"c"»', '2'], a: 0, e: '«select(n, ...)» returns all arguments from position n onwards.' },
          { k: 'fill', q: 'Complete the parameter list so the function accepts any number of arguments.', code: R`local function f(___)
  return select("#", ...)
end`, a: ['...'], e: 'Three dots declare a variadic function.' },
          {
            k: 'bug',
            code: R`local function avg(...)
  local nums = {...}
  local total = 0
  for _, n in ipairs(nums) do total = total + n end
  return total / #...
end`,
            a: 5,
            e: '«#...» takes the length of the first argument (a number), which is an error. Use the table\'s length.',
            fix: '  return total / #nums'
          }
        ]
      },
      {
        t: 'Errors: error, pcall and assert',
        b: R`
When something goes wrong, Lua **raises an error**: it stops the current work and unwinds the calls until something **catches** it. If nothing does, the program stops and prints the message.

### Raising and catching
«error(message, level)» raises an error. «pcall(f, ...)» (protected call) runs «f» and catches any error: it returns «true» plus the results, or «false» plus the error.

~~~lua
local function divide(a, b)
  if b == 0 then error("division by zero", 0) end
  return a / b
end
print(pcall(divide, 10, 2))   --> true	5.0
print(pcall(divide, 1, 0))    --> false	division by zero
~~~

The **level** decides which position is added to a string message: 1 (the default) blames the line that called «error», 2 blames the caller of the function (good for "you passed a bad argument"), and 0 adds no position at all.

### Error objects
The error value can be **any** value, not just a string. A table lets you send structured details:

~~~lua
local ok, err = pcall(function()
  error({code = 404, message = "player not found"})
end)
print(ok, err.code, err.message)   --> false	404	player not found

local ok2, trace = xpcall(function()
  local t = nil
  return t.x                        -- attempt to index a nil value
end, debug.traceback)
print(ok2)                          --> false
-- trace holds the message plus a stack traceback
~~~

«xpcall(f, handler)» calls a handler before the stack unwinds, so «debug.traceback» can record where the error happened.

### assert and the nil, message convention
«assert(v, message)» returns «v» if it is truthy and raises «message» otherwise. Many library functions report expected failures by returning **nil plus a message** instead of raising, so «assert(io.open(name))» turns that into an error. Use errors for bugs and truly exceptional cases; return nil, message for failures a caller should handle.`,
        m: ['Concatenating an error object that is a table, such as «"Failed: " .. err». Check «type(err)» or read a field.', 'Calling «pcall(f())» instead of «pcall(f)». The extra brackets call f outside the protection.', 'Using «error» for normal, expected outcomes such as "not found", where returning nil, message is friendlier to callers.'],
        s: '«error(msg, level)» raises an error (any value; level 0 adds no position). «pcall(f, ...)» catches it and returns false plus the error; «xpcall» adds a handler such as «debug.traceback». «assert(v, msg)» raises when v is falsy, and many functions return nil plus a message for expected failures.',
        p: {
          task: 'Write «parseRating(text)» that raises a table error «{field = "rating"}» when the text is not a number. Call it with «pcall» on «"2100"» and «"abc"» and print a friendly message for the failure.',
          code: R`local function parseRating(text)
  local n = tonumber(text)
  if not n then error({field = "rating"}) end
  return n
end
for _, input in ipairs({"2100", "abc"}) do
  local ok, result = pcall(parseRating, input)
  if ok then print("OK", result) else print("Bad field:", result.field) end
end`
        },
        q: [
          {
            k: 'out',
            code: R`local ok, msg = pcall(function()
  error("illegal move", 0)
end)
print(ok, msg)`,
            o: ['false\tillegal move', 'true\tillegal move', 'false\tnil', 'illegal move'],
            a: 0,
            e: '«pcall» catches the error and returns false plus the message. Level 0 adds no position.'
          },
          {
            k: 'out',
            code: R`local ok, n = pcall(function() return 6 * 7 end)
print(ok, n)`,
            o: ['true\t42', 'false\t42', '42', 'true'],
            a: 0,
            e: 'With no error, «pcall» returns true followed by the function\'s results.'
          },
          { k: 'mc', q: 'What does the level argument 0 in «error("msg", 0)» do?', o: ['Adds no file and line position to the message', 'Makes the error silent', 'Blames the caller', 'Turns the error into a warning'], a: 0, e: 'Level 1 (default) adds the position of the error call, level 2 the caller\'s, level 0 none.' },
          { k: 'mc', q: 'What does «assert(v, "message")» do?', o: ['Returns v if it is truthy, otherwise raises "message"', 'Prints "message" and continues', 'Converts v to a boolean', 'Only works in test files'], a: 0, e: '«assert» passes its arguments through on success and raises on failure.' },
          { k: 'fill', q: 'Complete the line so errors inside «risky» are caught.', code: R`local ok, err = ___(risky)`, a: ['pcall'], e: '«pcall» runs a function in protected mode.' },
          {
            k: 'bug',
            code: R`local ok, err = pcall(function()
  error({code = 7})
end)
print("Failed with code " .. err)`,
            a: 4,
            e: 'The error object is a table, and a table cannot be concatenated. Read its field.',
            fix: 'print("Failed with code " .. err.code)'
          }
        ]
      },
      {
        t: 'Modules and require',
        b: R`
A **module** is a Lua file that **returns a table** of functions and values. Other files load it with «require».

~~~lua
-- file: scoring.lua
local M = {}

local VALUES = {pawn = 1, knight = 3, bishop = 3, rook = 5, queen = 9}  -- private

function M.value(piece)
  return VALUES[piece] or 0
end

function M.total(pieces)
  local sum = 0
  for _, p in ipairs(pieces) do sum = sum + M.value(p) end
  return sum
end

return M
~~~

~~~lua
-- file: main.lua (same folder)
local scoring = require("scoring")
print(scoring.value("rook"))                      --> 5
print(scoring.total({"queen", "pawn", "pawn"}))   --> 11
print(require("scoring") == scoring)              --> true
~~~

### How require works
- It looks for the module using the templates in «package.path», such as «./?.lua», replacing «?» with the name. Dots in a name become folder separators: «require("chess.board")» finds «chess/board.lua».
- C modules (compiled «.so» or «.dll» files) are found through «package.cpath».
- It runs the file **once** and stores the result in «package.loaded[name]». Later calls return the same table without running the file again.
- «package.preload[name]» can hold a loader function, which is handy for bundling modules into one file.

### Good module habits
- Keep everything «local» and return one table; never create globals.
- Name the table «M» (or after the module) and return it on the last line.
- Lua 5.1 had a «module()» function that created globals; it was deprecated in 5.2 and is gone from later versions. Do not copy old code that uses it.

Packages from the community are installed with **LuaRocks**, which you will meet in the King rank.`,
        m: ['Forgetting the final «return M». «require» then returns true instead of your table, and every call fails.', 'Using «local function M.name()». A field cannot be declared local; write «function M.name()».', 'Adding «.lua» to the name: «require("scoring.lua")» looks for «scoring/lua.lua».'],
        s: 'A module is a file that builds a local table and returns it. «require("name")» searches «package.path» (dots become folders), runs the file once and caches the result in «package.loaded». Keep module internals local, and avoid the old 5.1 «module()» function.',
        p: {
          task: 'Create «geometry.lua» with «area(w, h)» and «perimeter(w, h)» and a private helper. Require it from «main.lua» and print both results for a 3 by 4 rectangle.',
          code: R`-- geometry.lua
local M = {}
local function check(n) assert(type(n) == "number", "need a number") return n end
function M.area(w, h) return check(w) * check(h) end
function M.perimeter(w, h) return 2 * (check(w) + check(h)) end
return M

-- main.lua
-- local geo = require("geometry")
-- print(geo.area(3, 4), geo.perimeter(3, 4))   --> 12	14`
        },
        q: [
          {
            k: 'out',
            code: R`package.preload["greet"] = function()
  return { hi = function(n) return "Hi " .. n end }
end
local g = require("greet")
print(g.hi("Lua"))`,
            o: ['Hi Lua', 'greet', 'nil', 'Hi n'],
            a: 0,
            e: '«require» finds the loader in «package.preload», runs it and returns the table.'
          },
          { k: 'mc', q: 'What should a module file normally return?', o: ['A table containing its public functions and values', 'Nothing', 'The string name of the module', 'A global variable'], a: 0, e: 'The returned table is what «require» hands back to the caller.' },
          { k: 'mc', q: 'Which file does «require("chess.board")» look for with the default «./?.lua» template?', o: ['«chess/board.lua»', '«chess.board.lua»', '«board.lua»', '«chess.lua»'], a: 0, e: 'Dots in the module name are replaced with the directory separator.' },
          { k: 'mc', q: 'What happens when the same module is required twice?', o: ['The second call returns the cached value from «package.loaded»', 'The file runs again', 'An error is raised', 'A copy of the table is returned'], a: 0, e: 'Modules are loaded once per Lua state and then cached.' },
          { k: 'fill', q: 'Complete the line that loads the «dkjson» module.', code: R`local json = ___("dkjson")`, a: ['require'], e: '«require» loads a module by name.' },
          {
            k: 'bug',
            code: R`-- file: mathx.lua
local M = {}
function M.square(x) return x * x end
return square`,
            a: 4,
            e: '«square» is an unknown global (nil). The module must return its table.',
            fix: 'return M'
          }
        ]
      },
      {
        t: 'Files and the io library',
        b: R`
The «io» library reads and writes files. «io.open(name, mode)» returns a **file handle**, or nil plus an error message.

~~~lua
local f = assert(io.open("games.txt", "w"))
f:write("Carlsen,1-0\n", "Nakamura,0-1\n")
f:close()

for line in io.lines("games.txt") do
  local name, result = line:match("([^,]+),(.+)")
  print(name, result)
end
--> Carlsen	1-0
--> Nakamura	0-1
~~~

### Modes and methods
- Modes: «"r"» read (default), «"w"» write (empties the file first), «"a"» append, plus «"b"» for binary on Windows, such as «"rb"».
- «f:read("l")» reads a line, «f:read("n")» a number, «f:read("a")» the whole file. «f:lines()» loops over lines.
- «f:write(...)» writes strings and numbers. «f:close()» flushes and closes; always close what you open.
- «io.lines(name)» opens, loops and closes for you.

~~~lua
local f, err = io.open("missing.txt", "r")
if not f then
  print("Could not open:", err)   --> Could not open:	missing.txt: No such file or directory
else
  local content = f:read("a")
  f:close()
  print(#content, "bytes")
end
io.stderr:write("debug: finished\n")   -- diagnostics go to standard error
~~~

### Data formats and the os library
The standard library has no JSON, CSV or XML parser; the community uses libraries such as dkjson or lua-cjson for JSON. Simple formats can be handled with patterns, as above. The «os» library adds «os.time», «os.date», «os.clock», «os.getenv», «os.remove» and «os.rename».

### Debugging basics
The simplest debugger is a well-placed «print» (or «io.stderr:write»). Print the values *and* their types when something is odd: «print(x, type(x))». For more, use an editor with a Lua debugger extension, or the lua-language-server in your editor to catch mistakes before you run.`,
        m: ['Ignoring the nil, message result of «io.open» and calling methods on nil. Check the result or wrap it in «assert».', 'Opening a file with «"w"» when you meant to add to it. «"w"» erases the existing content; use «"a"».', 'Forgetting «f:close()», which can leave written data unflushed.'],
        s: '«io.open(name, mode)» returns a file or nil plus a message. Read with «f:read("l"/"n"/"a")» or «f:lines()», write with «f:write», and always «f:close()». «io.lines(name)» is the easy way to loop over a file. There is no built-in JSON; use a library. Debug with print and «io.stderr:write».',
        p: {
          task: 'Write a program that saves three lines «name,score» to «scores.txt», then reads the file back and prints the total of all scores.',
          code: R`local f = assert(io.open("scores.txt", "w"))
f:write("Ana,3\n", "Ben,5\n", "Cy,4\n")
f:close()
local total = 0
for line in io.lines("scores.txt") do
  total = total + tonumber(line:match(",(%d+)"))
end
print("Total:", total)`
        },
        q: [
          {
            k: 'out',
            code: R`local line = "e4,e5,Nf3"
local moves = {}
for m in line:gmatch("[^,]+") do
  moves[#moves + 1] = m
end
print(#moves, moves[3])`,
            o: ['3\tNf3', '3\te5', '2\tNf3', '9\tNf3'],
            a: 0,
            e: '«[^,]+» matches runs of non-comma characters: e4, e5 and Nf3.'
          },
          { k: 'mc', q: 'What does «io.open» return when the file does not exist?', o: ['nil and an error message', 'An empty file handle', 'false', 'It always raises an error'], a: 0, e: 'Like many Lua functions, it reports expected failures with nil plus a message.' },
          { k: 'mc', q: 'Which mode adds text to the end of an existing file?', o: ['«"a"»', '«"w"»', '«"r"»', '«"+"»'], a: 0, e: '«"a"» appends; «"w"» truncates the file first.' },
          { k: 'mc', q: 'How do you read a JSON file in standard Lua 5.4?', o: ['Read the text with io and decode it with a library such as dkjson or lua-cjson', 'With «io.json»', 'With «string.json»', 'With «require("json")», which is built in'], a: 0, e: 'Lua\'s standard library is deliberately small and has no JSON support.' },
          { k: 'fill', q: 'Complete the loop so it reads «log.txt» line by line.', code: R`for line in io.___("log.txt") do
  print(line)
end`, a: ['lines'], e: '«io.lines(name)» opens the file and returns an iterator over its lines.' },
          {
            k: 'bug',
            code: R`local f = io.open("out.txt", "r")
f:write("hello\n")
f:close()`,
            a: 1,
            e: 'The file is opened for reading, so the write fails and nothing is saved. Open it with «"w"».',
            fix: 'local f = io.open("out.txt", "w")'
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`print(table.concat({1, 2, 3}, "+"))`,
        o: ['1+2+3', '6', '1 + 2 + 3', '123'],
        a: 0,
        e: '«table.concat» joins the numbers as text with the separator; it does not add them.'
      },
      {
        k: 'out',
        code: R`print(("hello"):find("l"))`,
        o: ['3\t3', '3', '3\t4', '4\t4'],
        a: 0,
        e: '«find» returns the start and end positions of the first match: the first «l» is at 3.'
      },
      {
        k: 'out',
        code: R`print(("2024-06-15"):match("(%d+)-(%d+)-(%d+)"))`,
        o: ['2024\t06\t15', '2024\t6\t15', '2024-06-15', '2024'],
        a: 0,
        e: 'Three captures give three strings. «06» stays a string, so the zero is kept.'
      },
      { k: 'mc', q: 'Which pattern is valid in Lua and matches one or more digits?', o: ['«%d+»', '«\\d+»', '«[0-9]{1,}»', '«(0|1|2|3|4|5|6|7|8|9)+»'], a: 0, e: 'Lua uses «%d» for digits and has no «{n,}» or «|».' },
      {
        k: 'out',
        code: R`local add = {}
for i = 1, 3 do
  add[i] = function(x) return x + i end
end
print(add[2](10))`,
        o: ['12', '13', '11', '10'],
        a: 0,
        e: 'Each loop round has its own «i», so «add[2]» remembers 2: 10 + 2 = 12.'
      },
      { k: 'fill', q: 'Complete the format so it prints «ff».', code: R`print(string.format("%___", 255))`, a: ['x'], e: '«%x» prints an integer in lower-case hexadecimal.' },
      {
        k: 'bug',
        code: R`local function sum(...)
  local total = 0
  for i = 1, select("#", ...) do
    total = total + ...[i]
  end
  return total
end`,
        a: 4,
        e: '«...» is not a table and cannot be indexed. Use «select(i, ...)» (or collect it with «table.pack»).',
        fix: '    total = total + select(i, ...)'
      },
      {
        k: 'out',
        code: R`local ok, e = pcall(error, {msg = "stalemate"})
print(ok, e.msg)`,
        o: ['false\tstalemate', 'true\tstalemate', 'false\tnil', 'false\tmsg'],
        a: 0,
        e: 'The error value is the table itself, so «e.msg» reads its field.'
      },
      { k: 'mc', q: 'What happens to a module\'s top-level code when it is required a second time?', o: ['It does not run again; the cached result in package.loaded is returned', 'It runs again and returns a fresh table', 'Lua raises «module already loaded»', 'The module is unloaded'], a: 0, e: '«require» caches each module after its first load.' },
      {
        k: 'out',
        code: R`local s = "a,b,,c"
local n = 0
for field in s:gmatch("[^,]+") do n = n + 1 end
print(n)`,
        o: ['3', '4', '2', '6'],
        a: 0,
        e: '«[^,]+» needs at least one character, so the empty field between the two commas is skipped.'
      },
      { k: 'mc', q: 'Why might «#t» be wrong for «t = {...}» inside a variadic function?', o: ['If an argument is nil, the table has a hole and its length is unreliable', '«#» does not work on tables', '«{...}» always has length 0', '«...» is limited to 8 values'], a: 0, e: 'Use «select("#", ...)» or «table.pack(...).n» for an exact count.' },
      {
        k: 'out',
        code: R`local t = {"x", "y", "z"}
print(table.unpack(t, 2))`,
        o: ['y\tz', 'x\ty', 'y', 'x\ty\tz'],
        a: 0,
        e: 'The second argument is the start position, so unpacking runs from item 2 to the end.'
      },
      { k: 'fill', q: 'Complete the line so a missing file stops the program with io.open\'s error message.', code: R`local f = ___(io.open("data.txt"))`, a: ['assert'], e: '«assert» raises its second argument (the message from io.open) when the first is nil.' },
      {
        k: 'bug',
        code: R`local M = {}
local function M.greet(name)
  return "Hi " .. name
end
return M`,
        a: 2,
        e: 'A table field cannot be declared «local»; this is a syntax error.',
        fix: 'function M.greet(name)'
      },
      {
        k: 'out',
        code: R`print((" a b "):gsub(" ", ""))`,
        o: ['ab\t3', 'ab', 'a b\t2', 'ab\t2'],
        a: 0,
        e: 'All three spaces are removed, and «gsub» also returns the count 3.'
      }
    ]
  });
})();
