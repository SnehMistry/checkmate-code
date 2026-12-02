/* Lua — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('lua', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Making decisions with if',
        b: R`
An **if statement** runs code only when a condition is true. In Lua it is written «if ... then ... end»:

~~~lua
local rating = 1850
if rating >= 2500 then
  print("Grandmaster")
elseif rating >= 2000 then
  print("Expert")
elseif rating >= 1600 then
  print("Club player")
else
  print("Beginner")
end
--> Club player
~~~

- Every «if» needs «then» after the condition and one «end» at the very end.
- «elseif» is **one word**. Writing «else if» starts a brand-new «if» inside the «else», which then needs its own «end».
- Lua checks the branches from top to bottom and runs only the **first** one whose condition is true.

### Combining conditions
~~~lua
local piece = "knight"
if piece == "knight" or piece == "bishop" then
  print("minor piece")              --> minor piece
end

local score = 0
if score then print("0 counts as true") end   --> 0 counts as true
if not (score > 10) then print("score is low") end   --> score is low
~~~

Remember that only nil and false are falsy. Use brackets with «not» so it applies to the whole comparison.

### No switch statement
Lua has no «switch» or «match». Use an «if/elseif» chain, or (often neater) look the answer up in a table, which you will see later in this rank.`,
        m: ['Forgetting «then» after the condition, or the closing «end». Both are syntax errors.', 'Writing «else if» (two words) when you meant «elseif». The extra «if» needs another «end», so the file fails to parse.', 'Writing «not score > 10». «not» binds tighter than «>», so it means «(not score) > 10», which compares a boolean with a number and errors.'],
        s: '«if cond then ... elseif cond then ... else ... end» chooses between branches; only the first true branch runs. «elseif» is one word, every «if» ends with «end», and only nil and false are falsy. Lua has no switch statement: use elseif chains or table lookups.',
        p: {
          task: 'Write a program that stores a number of moves and prints «Miniature» for fewer than 25, «Normal game» for 25 to 60 and «Marathon» for more than 60.',
          code: R`local moves = 42
if moves < 25 then
  print("Miniature")
elseif moves <= 60 then
  print("Normal game")
else
  print("Marathon")
end`
        },
        q: [
          {
            k: 'out',
            code: R`local x = 15
if x > 10 then
  print("big")
elseif x > 5 then
  print("medium")
else
  print("small")
end`,
            o: ['big', 'big\nmedium', 'medium', 'small'],
            a: 0,
            e: 'Only the first true branch runs. 15 > 10, so «big» is printed and the rest is skipped.'
          },
          { k: 'mc', q: 'Which keyword adds another condition to an if statement?', o: ['«elseif»', '«else if»', '«elif»', '«elsif»'], a: 0, e: 'Lua uses the single word «elseif».' },
          { k: 'mc', q: 'Does Lua have a «switch» statement?', o: ['No; use an if/elseif chain or a table lookup', 'Yes, written «switch ... case»', 'Yes, written «match»', 'Only in Lua 5.4'], a: 0, e: 'Lua keeps its syntax small and has no switch.' },
          { k: 'fill', q: 'Complete the first line of the if statement.', code: R`if moves > 40 ___
  print("long game")
end`, a: ['then'], e: 'The condition of an «if» is followed by «then».' },
          {
            k: 'out',
            code: R`local s = ""
if s then print("yes") else print("no") end`,
            o: ['yes', 'no', 'nil', 'error'],
            a: 0,
            e: 'The empty string is truthy in Lua. Only nil and false are falsy.'
          },
          {
            k: 'bug',
            code: R`local n = 7
if n % 2 == 0
  print("even")
end`,
            a: 2,
            e: 'The condition must be followed by «then».',
            fix: 'if n % 2 == 0 then'
          }
        ]
      },
      {
        t: 'Repeating with while and repeat',
        b: R`
A **loop** repeats code. A «while» loop checks its condition **before** each round:

~~~lua
local n = 1
while n <= 3 do
  print("Move " .. n)
  n = n + 1
end
--> Move 1
--> Move 2
--> Move 3
~~~

If the condition is false at the start, the body never runs. If nothing inside the loop ever makes the condition false, it loops forever, so always check that something changes.

### repeat ... until
A «repeat» loop checks **after** each round, so the body always runs at least once. It stops when the condition becomes **true** (the opposite of «while»). A neat Lua detail: locals declared in the body are still visible in the «until» test.

~~~lua
local tries = 0
repeat
  tries = tries + 1
  local done = tries >= 3
until done
print(tries)   --> 3
~~~

### break and goto continue
«break» leaves the innermost loop at once. Lua has **no** «continue» keyword. Since Lua 5.2 you can use «goto» to jump to a label at the end of the loop body (LuaJIT supports this too, but plain Lua 5.1 does not):

~~~lua
for i = 1, 6 do
  if i == 5 then break end           -- stop the loop completely
  if i % 2 == 0 then goto continue end   -- skip even numbers
  print(i)
  ::continue::
end
--> 1
--> 3
~~~

A label is written «::name::». Use «goto» sparingly: "skip to the next round" is its main honest use.`,
        m: ['Forgetting to change the loop variable inside a «while» loop, which makes it run forever.', 'Reading «until x» as "while x". «repeat ... until x» stops as soon as x becomes true.', 'Writing «continue». It is not a Lua keyword; use «goto continue» with a «::continue::» label (Lua 5.2+ and LuaJIT).'],
        s: '«while cond do ... end» checks before each round; «repeat ... until cond» checks after, so it runs at least once and stops when the condition is true. «break» leaves a loop. There is no «continue»: use «goto continue» with a «::continue::» label at the end of the body.',
        p: {
          task: 'Start with the number 27. While it is not 1, halve it if it is even, otherwise replace it with «3 * n + 1». Count the steps and print the count at the end.',
          code: R`local n = 27
local steps = 0
while n ~= 1 do
  if n % 2 == 0 then
    n = n // 2
  else
    n = 3 * n + 1
  end
  steps = steps + 1
end
print("Steps:", steps)`
        },
        q: [
          {
            k: 'out',
            code: R`local n = 10
while n > 1 do
  n = n // 2
end
print(n)`,
            o: ['1', '0', '2', '1.25'],
            a: 0,
            e: '10 becomes 5, then 2, then 1. Now «n > 1» is false and the loop ends.'
          },
          {
            k: 'out',
            code: R`local i = 5
repeat
  print(i)
  i = i + 1
until i > 3`,
            o: ['5', '5\n6', '6', '3\n4\n5'],
            a: 0,
            e: 'A repeat loop always runs once. After printing 5, «i» is 6, the condition is true, and the loop stops.'
          },
          { k: 'mc', q: 'How do you skip to the next round of a loop in Lua 5.4?', o: ['«goto continue» with a «::continue::» label at the end of the body', '«continue»', '«next»', '«skip»'], a: 0, e: 'Lua has no continue keyword. «goto» arrived in Lua 5.2.' },
          { k: 'mc', q: 'What is the key difference between «while» and «repeat ... until»?', o: ['repeat checks after the body, so it always runs at least once', 'while is faster', 'repeat cannot use break', 'while can only count upwards'], a: 0, e: '«repeat» tests at the end of each round and stops when the condition is true.' },
          { k: 'fill', q: 'Complete the loop header.', code: R`local n = 3
while n > 0 ___
  n = n - 1
end`, a: ['do'], e: 'A while loop is «while cond do ... end».' },
          {
            k: 'bug',
            code: R`local count = 0
while count < 3 do
  print(count)
  count = count - 1
end`,
            a: 4,
            e: 'The counter goes down, so «count < 3» stays true forever. It must go up.',
            fix: 'count = count + 1'
          }
        ]
      },
      {
        t: 'Counting with the numeric for loop',
        b: R`
When you know how many times to loop, use the **numeric for**: «for var = start, stop, step do ... end». Both ends are **included**, and the step defaults to 1.

~~~lua
for i = 1, 3 do
  print(i)
end
--> 1
--> 2
--> 3

for i = 10, 1, -3 do
  io.write(i, " ")
end
print()            --> 10 7 4 1

for i = 0, 1, 0.5 do
  print(i)         --> 0.0, 0.5, 1.0 (a float step makes a float loop)
end
~~~

Rules worth knowing:
- The start, stop and step are worked out **once**, before the loop begins.
- The loop variable is a **local** that belongs to the loop. It does not exist after «end», and you should not change it inside the body.
- If start is already past stop (for example «for i = 5, 1 do»), the body runs zero times.

### Building results in a loop
~~~lua
local row = ""
for i = 1, 5 do
  row = row .. (i * 3) .. " "
end
print(row)          --> 3 6 9 12 15

local total = 0
for i = 1, 100 do
  total = total + i
end
print(total)        --> 5050
print(i)            --> nil: the loop variable is gone
~~~

Loops can nest: an outer loop over ranks and an inner loop over files visits all 64 squares of a chessboard.`,
        m: ['Using the loop variable after the loop. It was local to the loop, so outside it is nil (or a different variable).', 'Forgetting the negative step when counting down. «for i = 10, 1 do» runs zero times.', 'Changing the loop variable inside the body to "skip ahead". It does not affect the next round; use a while loop if you need that control.'],
        s: '«for i = a, b, step do ... end» counts from a to b inclusive, with step 1 by default and negative steps for counting down. The limits are computed once, the loop variable is local to the loop, and a float start or step makes a float loop.',
        p: {
          task: 'Print the 8 × 8 chessboard squares row by row, from «a8 b8 ... h8» down to «a1 ... h1», using two nested numeric for loops and «string.char(96 + file)» for the letters.',
          code: R`for rank = 8, 1, -1 do
  local line = ""
  for file = 1, 8 do
    line = line .. string.char(96 + file) .. rank .. " "
  end
  print(line)
end`
        },
        q: [
          {
            k: 'out',
            code: R`for i = 3, 1, -1 do
  io.write(i)
end
print()`,
            o: ['321', '123', '3\n2\n1', '32'],
            a: 0,
            e: 'The loop counts down 3, 2, 1. «io.write» adds no new lines, and «print()» ends the line.'
          },
          {
            k: 'out',
            code: R`for i = 1, 10, 4 do
  print(i)
end`,
            o: ['1\n5\n9', '1\n5\n9\n13', '1\n4\n8', '4\n8'],
            a: 0,
            e: 'Start at 1 and add 4 while the value is at most 10: 1, 5, 9. The next value, 13, is past the limit.'
          },
          { k: 'mc', q: 'How many times does the body of «for i = 5, 1 do ... end» run?', o: ['Zero times', 'Five times', 'Once', 'Forever'], a: 0, e: 'The default step is +1, and 5 is already greater than 1, so the loop does not run.' },
          { k: 'mc', q: 'What is the loop variable «i» after «for i = 1, 3 do ... end» finishes?', o: ['It does not exist there: it was local to the loop', 'It is 3', 'It is 4', 'It is 0'], a: 0, e: 'The loop variable is a fresh local inside the loop. Outside it, «i» refers to whatever else is in scope (usually nil).' },
          { k: 'fill', q: 'Complete the loop so it counts 10, 8, 6, 4, 2, 0.', code: R`for i = 10, 0, ___ do
  print(i)
end`, a: ['-2'], e: 'A step of -2 counts down by two.' },
          {
            k: 'bug',
            code: R`local sum = 0
for i = 1, 10 do
  sum = sum + i
end
print("Average:", sum / i)`,
            a: 5,
            e: '«i» belonged to the loop and is nil here, so the division errors. Divide by the count instead.',
            fix: 'print("Average:", sum / 10)'
          }
        ]
      },
      {
        t: 'Writing your own functions',
        b: R`
A **function** is a named, reusable piece of code. It takes **parameters** (inputs) and can **return** a result.

~~~lua
local function greet(name)
  return "Hello, " .. name .. "!"
end

print(greet("Anand"))      --> Hello, Anand!
print(greet("Kasparov"))   --> Hello, Kasparov!
~~~

«local function greet» creates a local variable «greet» that holds a function. Functions are ordinary **values** in Lua, so you can also write «local greet = function(name) ... end», store them in tables and pass them to other functions.

### Arguments are flexible
Lua never complains about the number of arguments. Missing ones are nil and extra ones are ignored, so it is common to give defaults with «or»:

~~~lua
local function area(w, h)
  h = h or w            -- default: a square
  return w * h
end
print(area(3, 4))       --> 12
print(area(5))          --> 25
print(area(2, 3, 99))   --> 6 (99 is ignored)

local function factorial(n)
  if n <= 1 then return 1 end
  return n * factorial(n - 1)   -- a function may call itself
end
print(factorial(5))     --> 120
~~~

A function without a «return» gives back nothing, which becomes nil if you store it. «return» must be the **last statement** in its block.

### Calling shortcuts
If a function is called with exactly one string or table literal, you may leave out the brackets: «print "hi"» or «f{1, 2}». You will see this in configuration files and libraries.`,
        m: ['Calling a local function above the line where it is defined. Code runs top to bottom, so at that moment the name is still nil.', 'Writing «local f = function(n) ... f(n - 1) ... end» for recursion. Inside the body «f» is not yet the local; use «local function f».', 'Forgetting «return» and then using the result, which is nil.'],
        s: 'Define functions with «local function name(params) ... end» and send results back with «return». Missing arguments are nil and extras are ignored, so «x = x or default» supplies defaults. Functions are values, and «local function» lets a function call itself.',
        p: {
          task: 'Write «pointsFor(piece)» returning 1, 3, 3, 5 or 9 for pawn, knight, bishop, rook and queen, and 0 for anything else. Then print the total for a queen, two rooks and a knight.',
          code: R`local function pointsFor(piece)
  if piece == "pawn" then return 1
  elseif piece == "knight" or piece == "bishop" then return 3
  elseif piece == "rook" then return 5
  elseif piece == "queen" then return 9
  end
  return 0
end
print(pointsFor("queen") + 2 * pointsFor("rook") + pointsFor("knight"))   --> 22`
        },
        q: [
          {
            k: 'out',
            code: R`local function double(x)
  return x * 2
end
print(double(double(3)))`,
            o: ['12', '6', '9', '36'],
            a: 0,
            e: 'The inner call gives 6, and doubling 6 gives 12.'
          },
          {
            k: 'out',
            code: R`local function shout(s)
  print(s:upper())
end
local r = shout("check")
print(r)`,
            o: ['CHECK\nnil', 'CHECK\nCHECK', 'check\nnil', 'CHECK'],
            a: 0,
            e: '«shout» prints but returns nothing, so «r» is nil.'
          },
          { k: 'mc', q: 'What value does a parameter get if the caller leaves it out?', o: ['nil', '0', 'An empty string', 'Lua raises an error'], a: 0, e: 'Missing arguments are simply nil.' },
          { k: 'mc', q: 'Why prefer «local function f(n)» for a recursive function?', o: ['The name «f» is already visible inside its own body', 'It runs faster than any other function', 'It makes «f» global', 'Recursion is not allowed otherwise'], a: 0, e: '«local function f» is short for «local f; f = function ... end», so the body can refer to «f».' },
          { k: 'fill', q: 'Complete the function so it gives back the sum.', code: R`local function add(a, b)
  ___ a + b
end`, a: ['return'], e: '«return» sends a value back to the caller.' },
          {
            k: 'bug',
            code: R`local function isEven(n)
  return n % 2 == 0
end
print(iseven(10))`,
            a: 4,
            e: 'Names are case-sensitive. «iseven» is nil, so calling it is an error.',
            fix: 'print(isEven(10))'
          }
        ]
      },
      {
        t: 'Multiple return values',
        b: R`
A Lua function can **return several values** at once. Just separate them with commas:

~~~lua
local function minMax(a, b)
  if a < b then return a, b else return b, a end
end

local lo, hi = minMax(9, 4)
print(lo, hi)              --> 4	9

local _, biggest = minMax(2, 7)   -- «_» is a name for a value you ignore
print(biggest)             --> 7
~~~

Many built-in functions do this. For example «string.find» returns where a match starts **and** ends.

### The adjustment rules
How many values you get depends on **where** the call is:
- As the **last** item in a list (arguments, a table constructor, a «return», the right side of «=») a call expands to **all** its values.
- Anywhere else it is cut to **one** value.
- Wrapping a call in **brackets** cuts it to one value.
- Missing values become nil; extra values are thrown away.

~~~lua
local function pair() return 1, 2 end
print(pair())            --> 1	2
print(pair(), "x")       --> 1	x     (not last: only the first value)
print("x", pair())       --> x	1	2
print((pair()))          --> 1       (brackets keep one value)
local t = {pair(), pair()}
print(t[1], t[2], t[3])  --> 1	1	2
local a, b, c = pair()
print(c)                 --> nil
~~~

Multiple returns replace the "out parameters" or small result objects that other languages need.`,
        m: ['Putting brackets around a call, such as «return (f())», and losing every value after the first.', 'Passing «f(), g()» and expecting all of f\'s values: only the last call in a list expands.', 'Forgetting that a missing return value is nil, then doing arithmetic on it.'],
        s: 'Functions can «return a, b, c». A call in the last position of a list expands to all its values; elsewhere, or inside brackets, it gives just the first. Missing values are nil, extras are dropped, and «_» is the usual name for values you do not need.',
        p: {
          task: 'Write «divmod(a, b)» that returns both the floor quotient and the remainder. Use it to print how many full weeks and leftover days are in 100 days.',
          code: R`local function divmod(a, b)
  return a // b, a % b
end
local weeks, days = divmod(100, 7)
print(weeks, "weeks and", days, "days")`
        },
        q: [
          {
            k: 'out',
            code: R`local function f() return 10, 20, 30 end
local a, b = f()
print(a, b)`,
            o: ['10\t20', '10\t20\t30', '30\t20', '10'],
            a: 0,
            e: 'Two variables take the first two values; 30 is thrown away.'
          },
          {
            k: 'out',
            code: R`local function f() return 1, 2 end
print(f(), f())`,
            o: ['1\t1\t2', '1\t2\t1\t2', '1\t1', '1\t2'],
            a: 0,
            e: 'The first call is not last, so it is cut to 1. The last call expands to 1, 2.'
          },
          { k: 'mc', q: 'What does wrapping a function call in brackets, as in «(f())», do?', o: ['Keeps only the first returned value', 'Calls the function twice', 'Turns the results into a table', 'Nothing at all'], a: 0, e: 'Brackets adjust the result list to exactly one value.' },
          { k: 'mc', q: 'What is the usual name for a returned value you want to ignore?', o: ['«_»', '«nil»', '«void»', '«...»'], a: 0, e: '«_» is an ordinary variable name, used by convention for values you do not need.' },
          { k: 'fill', q: 'Complete the line so «product» receives the second value.', code: R`local function stats(a, b)
  return a + b, a * b
end
local sum, ___ = stats(3, 4)
print(product)`, a: ['product'], e: 'The second variable receives the second returned value, so it must be named «product».' },
          {
            k: 'bug',
            code: R`local function bounds(x, y)
  return math.min(x, y), math.max(x, y)
end
local low, high = (bounds(8, 3))
print(low, high)`,
            a: 4,
            e: 'The brackets cut the call to one value, so «high» is nil. Remove them.',
            fix: 'local low, high = bounds(8, 3)'
          }
        ]
      },
      {
        t: 'Scope: local, global and blocks',
        b: R`
**Scope** is the part of a program where a name can be seen. A «local» variable is visible from the line after its declaration to the end of the **block** that contains it. Blocks are a function body, a loop body, an «if» branch, a «do ... end», or the whole file.

~~~lua
local x = "outer"
do
  local x = "inner"     -- a new x that hides (shadows) the outer one
  print(x)              --> inner
end
print(x)                --> outer
~~~

### Globals
Assigning to a name that is not a visible local creates a **global**. Globals live in a table called «_G» (more precisely, in the current environment «_ENV», which you will meet in the Queen rank).

~~~lua
local function setScore()
  score = 100           -- no «local»: this creates a global!
  local bonus = 5       -- local: gone when the function ends
end
setScore()
print(score, bonus)     --> 100	nil
print(_G.score)         --> 100
~~~

### Why locals win
- **Safety:** a local cannot be changed by unrelated code elsewhere.
- **Speed:** locals live in fast virtual-machine registers; globals need a table lookup each time.
- **Clarity:** a reader can see where the variable starts and ends.

A common idiom at the top of a file is «local print = print», which copies a global into a local for speed and safety. You will see why it helps in the performance lessons.`,
        m: ['Writing «local» again when you meant to update an existing variable. It creates a new shadowing variable, and the outer one never changes.', 'Forgetting «local» inside a function, which leaks a global and can break other code that uses the same name.', 'Expecting a local created inside an «if» or loop to exist after the «end».'],
        s: 'A local is visible from its declaration to the end of its block. Inner locals can shadow outer ones. Assigning without «local» creates a global in «_G». Prefer locals: they are safer, faster and clearer.',
        p: {
          task: 'Predict, then run: create «local level = 1», then a «do» block that declares its own «level = 2» and prints it, then print «level» after the block. Finally remove the inner «local» and see what changes.',
          code: R`local level = 1
do
  local level = 2
  print("inside:", level)
end
print("outside:", level)`
        },
        q: [
          {
            k: 'out',
            code: R`local n = 1
do
  local n = 2
  n = n + 1
end
print(n)`,
            o: ['1', '3', '2', 'nil'],
            a: 0,
            e: 'The inner «n» is a separate variable that disappears at «end». The outer «n» is still 1.'
          },
          {
            k: 'out',
            code: R`local function f()
  total = 5
end
f()
print(total)`,
            o: ['5', 'nil', 'error', '0'],
            a: 0,
            e: 'Without «local», «total» becomes a global, which is still there after the function returns.'
          },
          { k: 'mc', q: 'Where are global variables stored?', o: ['In the global environment table, «_G»', 'In a hidden file', 'On the call stack', 'In the «string» library'], a: 0, e: 'Globals are fields of a table. «_G.x» and «x» refer to the same global.' },
          { k: 'mc', q: 'Why are locals faster than globals?', o: ['Locals live in VM registers; globals need a table lookup', 'Locals are compiled to machine code', 'Globals are copied on every use', 'They are not; both are the same speed'], a: 0, e: 'Each global access is a lookup in the environment table, while a local is a direct register access.' },
          { k: 'fill', q: 'Complete the line so «count» is visible only in this file or block.', code: R`___ count = 0`, a: ['local'], e: '«local» limits a variable to its block.' },
          {
            k: 'bug',
            code: R`local best = 0
for i = 1, 3 do
  local best = math.max(best, i * 2)
end
print(best)`,
            a: 3,
            e: 'The «local» inside the loop creates a new variable each round, so the outer «best» stays 0. Assign to the outer one.',
            fix: '  best = math.max(best, i * 2)'
          }
        ]
      },
      {
        t: 'Tables as arrays',
        b: R`
The **table** is Lua's only built-in data structure, and it does everything: lists, dictionaries, objects, modules. Used as an **array** (a list), a table stores values at the positions 1, 2, 3 and so on.

~~~lua
local moves = {"e4", "e5", "Nf3"}
print(moves[1])                --> e4   (arrays start at 1)
print(#moves)                  --> 3
moves[#moves + 1] = "Nc6"      -- append at the end
table.insert(moves, "Bb5")     -- also appends
print(#moves, moves[5])        --> 5	Bb5
print(moves[0])                --> nil
~~~

«#t» is the length of a **sequence**: a table whose keys are 1 to n with no gaps. Never put nil in the middle of an array: with a hole, «#» may give a surprising answer.

### Looping over an array
~~~lua
local scores = {10, 20, 30}
for i, v in ipairs(scores) do
  print(i, v)
end
--> 1	10
--> 2	20
--> 3	30

local sum = 0
for i = 1, #scores do
  sum = sum + scores[i]
end
print(sum)                     --> 60
~~~

«ipairs» walks positions 1, 2, 3 … in order and stops at the first nil.

### Tables are references
~~~lua
local a = {1, 2, 3}
local b = a        -- b is the SAME table, not a copy
b[1] = 99
print(a[1])        --> 99
print({} == {})    --> false: two different tables
~~~`,
        m: ['Starting at index 0. Lua arrays start at 1, so «t[0]» is nil and loops from 0 are off by one.', 'Storing nil inside an array. It creates a hole, and «#» and «ipairs» stop behaving as you expect.', 'Thinking «b = a» copies a table. Both names point to the same table.'],
        s: 'Tables are Lua\'s one data structure. As arrays they start at index 1; «#t» is the length of a gap-free sequence, «t[#t + 1] = v» or «table.insert» appends, and «ipairs» loops in order until the first nil. Assigning a table copies the reference, not the contents.',
        p: {
          task: 'Store the first five moves of a game in an array. Print how many moves there are, print each with its number using «ipairs», then append a sixth move and print the last one.',
          code: R`local game = {"d4", "Nf6", "c4", "e6", "Nc3"}
print(#game, "moves")
for i, m in ipairs(game) do
  print(i, m)
end
game[#game + 1] = "Bb4"
print("Last:", game[#game])`
        },
        q: [
          {
            k: 'out',
            code: R`local t = {"a", "b", "c"}
print(t[1] .. t[#t])`,
            o: ['ac', 'ab', 'a3', 'bc'],
            a: 0,
            e: '«t[1]» is «a» and «#t» is 3, so «t[3]» is «c».'
          },
          {
            k: 'out',
            code: R`local t = {1, 2, nil, 4}
local count = 0
for _, v in ipairs(t) do
  count = count + 1
end
print(count)`,
            o: ['2', '4', '3', '1'],
            a: 0,
            e: '«ipairs» stops at the first nil, which is at position 3, so only two values are visited.'
          },
          { k: 'mc', q: 'At which index does a Lua array normally start?', o: ['1', '0', '-1', 'Any index chosen by the table'], a: 0, e: 'Table constructors and library functions all count from 1.' },
          { k: 'mc', q: 'After «local b = a» (where «a» is a table), what happens when you change «b[1]»?', o: ['«a[1]» changes too, because both names refer to the same table', 'Only «b» changes', 'Lua raises an error', 'A copy of «a» is made first'], a: 0, e: 'Tables are passed and assigned by reference.' },
          { k: 'fill', q: 'Complete the line so it appends «"Qd1"» to the end of «t».', code: R`t[___ + 1] = "Qd1"`, a: ['#t'], e: '«#t» is the current length, so «#t + 1» is the next free position.' },
          {
            k: 'bug',
            code: R`local pieces = {"king", "queen", "rook"}
for i = 0, #pieces - 1 do
  print(pieces[i])
end`,
            a: 2,
            e: 'Lua arrays start at 1, so this prints nil first and misses «rook».',
            fix: 'for i = 1, #pieces do'
          }
        ]
      },
      {
        t: 'Tables as dictionaries',
        b: R`
A table can also map **keys** to **values**, like a dictionary. Keys can be strings, numbers, booleans, even other tables: anything except nil.

~~~lua
local player = {name = "Ju Wenjun", rating = 2560, ["world champion"] = true}
print(player.name)                 --> Ju Wenjun
print(player["rating"])            --> 2560
player.country = "China"           -- add a field
player.rating = nil                -- remove a field
print(player.rating)               --> nil
print(player["world champion"])    --> true
~~~

- «t.name» is shorthand for «t["name"]». Use square brackets for keys that are not simple names (spaces, numbers, variables).
- «t[key]» with a **variable** uses the variable's value; «t.key» always means the string «"key"».
- Assigning nil removes a key.

### Looping with pairs
«pairs(t)» visits every key and value, but the **order is not specified** and can change. When order matters, collect the keys and sort them:

~~~lua
local values = {pawn = 1, knight = 3, bishop = 3, rook = 5, queen = 9}
local names = {}
for name in pairs(values) do
  names[#names + 1] = name
end
table.sort(names)
for _, name in ipairs(names) do
  print(name, values[name])
end
--> bishop	3
--> knight	3
--> pawn	1
--> queen	9
--> rook	5
~~~

### Nested tables and lookups
Tables can hold tables: «board.white.king = "e1"». A dictionary also replaces a switch statement: «local points = values[piece] or 0».`,
        m: ['Writing «t.key» when «key» is a variable. That looks up the literal string «"key"»; use «t[key]».', 'Relying on the order of «pairs». It is unspecified; sort the keys when order matters.', 'Using «#» on a dictionary. «#» only counts the sequence part (keys 1..n), so a table with only string keys has length 0.'],
        s: 'Tables map keys to values. «t.name» means «t["name"]», «t[var]» uses a variable\'s value, and assigning nil deletes a key. «pairs» visits all entries in no fixed order, so sort keys when order matters. Tables can nest, and a lookup table often replaces a switch.',
        p: {
          task: 'Count how many times each piece letter appears in the string «"KQRRBBNNPPPPPPPP"» using a table of counts. Then print the counts in sorted key order.',
          code: R`local counts = {}
for ch in ("KQRRBBNNPPPPPPPP"):gmatch(".") do
  counts[ch] = (counts[ch] or 0) + 1
end
local keys = {}
for k in pairs(counts) do keys[#keys + 1] = k end
table.sort(keys)
for _, k in ipairs(keys) do print(k, counts[k]) end`
        },
        q: [
          {
            k: 'out',
            code: R`local p = {name = "Mikhail", wins = 3}
p.wins = p.wins + 1
print(p.name, p["wins"])`,
            o: ['Mikhail\t4', 'Mikhail\t3', 'name\twins', 'Mikhail\tnil'],
            a: 0,
            e: '«p.wins» and «p["wins"]» are the same field, now 4.'
          },
          {
            k: 'out',
            code: R`local key = "colour"
local t = {colour = "white", key = "black"}
print(t[key], t.key)`,
            o: ['white\tblack', 'black\tblack', 'white\twhite', 'black\twhite'],
            a: 0,
            e: '«t[key]» uses the variable\'s value «"colour"». «t.key» means the literal string «"key"».'
          },
          { k: 'mc', q: 'In what order does «pairs» visit the keys of a table?', o: ['The order is not specified; sort the keys if you need one', 'Alphabetical order', 'The order the keys were inserted', 'Reverse insertion order'], a: 0, e: 'The order depends on the table\'s internal layout. Never rely on it.' },
          { k: 'mc', q: 'How do you remove the key «"rating"» from table «p»?', o: ['«p.rating = nil»', '«delete p.rating»', '«p:remove("rating")»', '«table.remove(p.rating)»'], a: 0, e: 'Assigning nil removes the entry.' },
          { k: 'fill', q: 'Complete the loop so it visits every key and value of the dictionary «t».', code: R`for key, value in ___(t) do
  print(key, value)
end`, a: ['pairs'], e: '«pairs» iterates over all entries of a table.' },
          {
            k: 'bug',
            code: R`local ages = {}
ages["Anna"] = 31
ages.Bob = 27
print(ages[Bob])`,
            a: 4,
            e: '«ages[Bob]» uses a variable called Bob, which is nil, so it prints nil. Use the string key.',
            fix: 'print(ages.Bob)'
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`for i = 1, 3 do
  if i == 2 then goto skip end
  print(i)
  ::skip::
end`,
        o: ['1\n3', '1\n2\n3', '1', '2'],
        a: 0,
        e: 'When «i» is 2, «goto» jumps to the label at the end of the body, skipping the print.'
      },
      {
        k: 'out',
        code: R`local function f(a, b, c)
  return c, b, a
end
print(f(1, 2))`,
        o: ['nil\t2\t1', '2\t1', '1\t2\tnil', 'error'],
        a: 0,
        e: '«c» was not passed, so it is nil. The function returns nil, 2, 1.'
      },
      { k: 'mc', q: 'What is wrong with writing «else if» instead of «elseif»?', o: ['It opens a new nested if, which needs its own extra «end»', 'Nothing; they are identical', 'It is faster', '«else if» only works in Lua 5.1'], a: 0, e: '«else if» is an «else» branch containing a new «if» statement, so it needs another «end».' },
      {
        k: 'out',
        code: R`local t = {}
for i = 1, 3 do
  t[#t + 1] = i * i
end
print(table.concat(t, ","))`,
        o: ['1,4,9', '1,2,3', '149', '1, 4, 9'],
        a: 0,
        e: 'The loop appends 1, 4 and 9. «table.concat» joins them with commas.'
      },
      { k: 'fill', q: 'Complete the loop so it stops once «x» is greater than 10.', code: R`local x = 1
repeat
  x = x * 2
___ x > 10
print(x)`, a: ['until'], e: 'A repeat loop ends with «until condition».' },
      {
        k: 'bug',
        code: R`local i = 1
while i <= 3
  print(i)
  i = i + 1
end`,
        a: 2,
        e: 'A while loop needs «do» after its condition.',
        fix: 'while i <= 3 do'
      },
      {
        k: 'out',
        code: R`local count = 0
for i = 10, 1, -2 do
  count = count + 1
end
print(count)`,
        o: ['5', '4', '10', '6'],
        a: 0,
        e: 'The loop visits 10, 8, 6, 4 and 2: five rounds.'
      },
      { k: 'mc', q: 'When does «#t» give a reliable length?', o: ['When t is a sequence: keys 1 to n with no nil gaps', 'Always', 'Only for dictionaries', 'Only for tables created with table.insert'], a: 0, e: 'With holes the border is ambiguous, so «#» may return any valid border.' },
      {
        k: 'out',
        code: R`local t = {x = 1, y = 2}
t.x, t.y = t.y, t.x
print(t.x, t.y)`,
        o: ['2\t1', '1\t2', '2\t2', '1\t1'],
        a: 0,
        e: 'All right-hand values are evaluated before any assignment, so the fields swap.'
      },
      { k: 'mc', q: 'A function is called with three arguments but declares only two parameters. What happens?', o: ['The third argument is ignored', 'Lua raises an error', 'The third argument replaces the second', 'The function is not called'], a: 0, e: 'Extra arguments are discarded (unless the function uses «...», which you will meet in the next rank).' },
      {
        k: 'out',
        code: R`local function countdown(n)
  if n == 0 then return "liftoff" end
  return countdown(n - 1)
end
print(countdown(3))`,
        o: ['liftoff', '3', '0', 'nil'],
        a: 0,
        e: 'The function calls itself with 2, 1, 0; the last call returns «liftoff», which is passed back up.'
      },
      { k: 'fill', q: 'Complete the loop so it walks the array «list» in index order.', code: R`for i, v in ___(list) do
  print(i, v)
end`, a: ['ipairs'], e: '«ipairs» visits 1, 2, 3 … in order. «pairs» has no guaranteed order.' },
      {
        k: 'bug',
        code: R`local board = {}
board.e4 = "pawn"
local square = "e4"
print(board.square)`,
        a: 4,
        e: '«board.square» looks up the literal key «"square"». To use the variable, write «board[square]».',
        fix: 'print(board[square])'
      },
      { k: 'mc', q: 'What does «print({} == {})» show?', o: ['false', 'true', 'nil', 'An error'], a: 0, e: 'Each constructor makes a new table, and tables are equal only if they are the same table.' },
      {
        k: 'out',
        code: R`local a = {1, 2}
local b = a
b[#b + 1] = 3
print(#a)`,
        o: ['3', '2', '1', 'nil'],
        a: 0,
        e: '«a» and «b» are the same table, so appending through «b» makes «a» have 3 items.'
      }
    ]
  });
})();
