/* Lua — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('lua', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Metatables and __index',
        b: R`
A **metatable** is an ordinary table that changes how another table behaves. You attach one with «setmetatable(t, mt)» and read it back with «getmetatable(t)». The special keys inside it, all starting with two underscores, are called **metamethods**.

The most important one is «__index». When you read a key that is **not** in the table, Lua looks at «__index»:
- If it is a table, Lua looks the key up there instead.
- If it is a function, Lua calls it with the table and the key and uses the result.

~~~lua
local defaults = {colour = "white", time = 300}
local settings = setmetatable({time = 60}, {__index = defaults})

print(settings.time, settings.colour)            --> 60	white
print(rawget(settings, "colour"))                --> nil (not really stored in settings)
print(getmetatable(settings).__index == defaults) --> true
~~~

«settings» keeps its own «time» but borrows «colour» from «defaults». «rawget» reads a table **without** using metamethods, which proves where the value really lives.

### __index as a function
~~~lua
local squares = setmetatable({}, {
  __index = function(t, k)
    return k * k
  end
})
print(squares[4], squares[10])   --> 16	100
~~~

### You already use metatables
Strings share a metatable whose «__index» is the «string» table. That is why «("hi"):upper()» works:

~~~lua
print(getmetatable("").__index == string)   --> true
~~~

«setmetatable» returns its first argument, so «local obj = setmetatable({}, mt)» is a common one-liner. From Lua code you can only set metatables on tables; other types are set from C (or with the debug library).`,
        m: ['Passing the defaults table itself as the metatable: «setmetatable(t, defaults)». Lookups only fall through via the «__index» field: «setmetatable(t, {__index = defaults})».', 'Expecting «__index» to run when the key exists. It is only consulted for missing (nil) keys.', 'Forgetting that writes are not redirected by «__index»: assigning a new key stores it in the table itself.'],
        s: 'A metatable customises a table\'s behaviour through metamethods. «__index» handles reads of missing keys, either by looking in another table or by calling a function. «setmetatable» returns the table, «getmetatable» reads the metatable, and «rawget» bypasses metamethods.',
        p: {
          task: 'Create a «defaults» table for a chess clock (minutes = 5, increment = 0). Make two clocks with «setmetatable», override «increment» in one, and print both clocks\' fields.',
          code: R`local defaults = {minutes = 5, increment = 0}
local blitz = setmetatable({}, {__index = defaults})
local rapid = setmetatable({increment = 10}, {__index = defaults})
print(blitz.minutes, blitz.increment)
print(rapid.minutes, rapid.increment)`
        },
        q: [
          {
            k: 'out',
            code: R`local base = {a = 1, b = 2}
local t = setmetatable({b = 20}, {__index = base})
print(t.a, t.b, t.c)`,
            o: ['1\t20\tnil', '1\t2\tnil', 'nil\t20\tnil', '1\t20\t0'],
            a: 0,
            e: '«a» is missing in t, so it comes from base. «b» exists in t (20). «c» is in neither, so nil.'
          },
          {
            k: 'out',
            code: R`local t = setmetatable({}, {__index = function(_, k) return k .. "!" end})
print(t.hi)`,
            o: ['hi!', 'nil', '!', 'error'],
            a: 0,
            e: 'The key «hi» is missing, so the function is called with the key and returns «hi!».'
          },
          { k: 'mc', q: 'When does Lua consult a table\'s «__index» metamethod?', o: ['When reading a key that is absent from the table', 'On every read', 'On every write', 'Only when the table is printed'], a: 0, e: '«__index» is a fallback for missing keys only.' },
          { k: 'mc', q: 'What does «setmetatable(t, mt)» return?', o: ['The table t', 'The metatable mt', 'true', 'nothing'], a: 0, e: 'It returns its first argument, which allows «local obj = setmetatable({}, mt)».' },
          { k: 'fill', q: 'Complete the line that attaches the metatable.', code: R`local t = ___({}, {__index = defaults})`, a: ['setmetatable'], e: '«setmetatable(table, metatable)» attaches a metatable.' },
          {
            k: 'bug',
            code: R`local defaults = {speed = 10}
local car = setmetatable({}, defaults)
print(car.speed)`,
            a: 2,
            e: '«defaults» has no «__index» field, so lookups do not fall through and this prints nil.',
            fix: 'local car = setmetatable({}, {__index = defaults})'
          }
        ]
      },
      {
        t: 'Operator metamethods',
        b: R`
Metamethods also let your tables work with Lua's **operators**. When Lua meets «a + b» and one side is a table, it looks for «__add» in the left operand's metatable, then in the right one's, and calls it.

~~~lua
local Vec = {}
Vec.__index = Vec
local function vec(x, y) return setmetatable({x = x, y = y}, Vec) end

Vec.__add = function(a, b) return vec(a.x + b.x, a.y + b.y) end
Vec.__eq = function(a, b) return a.x == b.x and a.y == b.y end
Vec.__tostring = function(v) return "(" .. v.x .. ", " .. v.y .. ")" end

local v = vec(1, 2) + vec(3, 4)
print(tostring(v))              --> (4, 6)
print(vec(1, 1) == vec(1, 1))   --> true
~~~

### The full set
- Arithmetic: «__add», «__sub», «__mul», «__div», «__mod», «__pow», «__unm» (unary minus), «__idiv» («//»).
- Bitwise (5.3+): «__band», «__bor», «__bxor», «__shl», «__shr», «__bnot».
- Others: «__concat» («..»), «__len» («#»), «__eq», «__lt» («<» and «>»), «__le» («<=» and «>=»).

~~~lua
local Money = {}
Money.__index = Money
local function money(p) return setmetatable({pence = p}, Money) end
Money.__lt = function(a, b) return a.pence < b.pence end
Money.__le = function(a, b) return a.pence <= b.pence end
Money.__len = function(m) return m.pence end

local a, b = money(150), money(200)
print(a < b, a <= b, a > b)   --> true	true	false
print(#a)                     --> 150
~~~

«a > b» is translated to «b < a», so «__lt» handles both. Notes for 5.4:
- «__le» no longer falls back to «not (b < a)». Define both «__lt» and «__le» if you need both.
- «__eq» is only tried when both sides are tables (or both full userdata) and are not already the same object.
- The result of «__eq», «__lt» and «__le» is always converted to a boolean.`,
        m: ['Naming a metamethod without the underscores, such as «mt.add». Lua only recognises «__add».', 'Defining only «__lt» in Lua 5.4 and then using «<=»: it raises «attempt to compare two table values».', 'Forgetting that «__add» may receive a number on one side (as in «v + 1» or «1 + v») and assuming both arguments are tables.'],
        s: 'Operator metamethods («__add», «__sub», «__mul», «__div», «__unm», «__concat», «__len», «__eq», «__lt», «__le» and the bitwise ones) let tables work with operators. Lua checks the left operand, then the right. In 5.4 define «__le» yourself, and «__eq» only runs for two distinct tables or userdata.',
        p: {
          task: 'Build a «Fraction» type with «__add», «__eq» and «__tostring». Add 1/2 and 1/3 (no need to simplify) and print the result, then check that two equal fractions compare equal.',
          code: R`local F = {}
F.__index = F
local function frac(n, d) return setmetatable({n = n, d = d}, F) end
F.__add = function(a, b) return frac(a.n * b.d + b.n * a.d, a.d * b.d) end
F.__eq = function(a, b) return a.n * b.d == b.n * a.d end
F.__tostring = function(f) return f.n .. "/" .. f.d end
print(tostring(frac(1, 2) + frac(1, 3)))   --> 5/6
print(frac(1, 2) == frac(2, 4))            --> true`
        },
        q: [
          {
            k: 'out',
            code: R`local mt = {__add = function(a, b) return a.v + b.v end}
local x = setmetatable({v = 2}, mt)
local y = setmetatable({v = 5}, mt)
print(x + y)`,
            o: ['7', '25', 'error', 'table'],
            a: 0,
            e: '«x + y» calls «__add», which returns the number 2 + 5.'
          },
          {
            k: 'out',
            code: R`local t = setmetatable({}, {__len = function() return 42 end})
print(#t)`,
            o: ['42', '0', 'nil', 'error'],
            a: 0,
            e: '«#» on a table with a «__len» metamethod calls it.'
          },
          { k: 'mc', q: 'Which metamethod controls the «==» operator for two tables?', o: ['«__eq»', '«__equal»', '«__cmp»', '«__index»'], a: 0, e: '«__eq» is used when comparing two different tables or userdata.' },
          { k: 'mc', q: 'In Lua 5.4 a type defines «__lt» but not «__le». What does «a <= b» do?', o: ['Raises an error: there is no fallback any more', 'Uses «not (b < a)»', 'Compares the table addresses', 'Always returns false'], a: 0, e: 'Lua 5.4 removed the old emulation of «__le» through «__lt».' },
          { k: 'fill', q: 'Complete the line so «a * b» works for these tables.', code: R`mt.___ = function(a, b) return a.n * b.n end`, a: ['__mul'], e: 'Multiplication uses the «__mul» metamethod.' },
          {
            k: 'bug',
            code: R`local P = {}
P.__index = P
P.add = function(a, b) return a.n + b.n end
local p, q = setmetatable({n = 1}, P), setmetatable({n = 2}, P)
print(p + q)`,
            a: 3,
            e: 'The «+» operator looks for «__add», not «add», so Lua raises «attempt to perform arithmetic on a table value».',
            fix: 'P.__add = function(a, b) return a.n + b.n end'
          }
        ]
      },
      {
        t: 'More metamethods: __newindex, __call, __tostring and <close>',
        b: R`
### __newindex: controlling writes
«__newindex» runs when you assign to a key that is **absent** from the table. It can block, redirect or log writes. «rawset(t, k, v)» stores a value without triggering it.

~~~lua
local function readonly(t)
  return setmetatable({}, {
    __index = t,
    __newindex = function(_, k) error("cannot set " .. tostring(k), 2) end
  })
end

local PIECES = readonly({king = 1, queen = 1})
print(PIECES.king)                                   --> 1
print((pcall(function() PIECES.pawn = 8 end)))       --> false
~~~

### __call and __tostring
«__call» makes a table callable like a function, and «__tostring» decides what «tostring» and «print» show.

~~~lua
local Greeter = setmetatable({}, {
  __call = function(self, name) return "Hello, " .. name end,
  __tostring = function() return "<Greeter>" end
})
print(Greeter("Lua"))   --> Hello, Lua
print(Greeter)          --> <Greeter>
~~~

### <const> and <close> (Lua 5.4)
Lua 5.4 added two **attributes** for local variables:
- «local x <const> = 10» — x cannot be reassigned; trying is a compile-time error.
- «local r <close> = value» — when r goes out of scope (normally, by «break»/«return», or by an error), Lua calls the value's «__close» metamethod. It works like «with» in Python or «defer» in Go.

~~~lua
local function resource(name)
  return setmetatable({}, {__close = function() print("closing " .. name) end})
end

do
  local r <close> = resource("board")
  local LIMIT <const> = 10
  print("working", LIMIT)
end
--> working	10
--> closing board
~~~

Other handy keys: «__metatable» (what «getmetatable» returns, which also protects the metatable from being changed), «__name» (used in some error messages) and «__gc» and «__mode», which you will meet in the Queen rank. LuaJIT and Lua 5.1 have no attributes.`,
        m: ['Assigning inside a «__newindex» handler with «t[k] = v». That calls «__newindex» again forever; use «rawset(t, k, v)».', 'Expecting «__newindex» to run for keys that already exist. It only runs for absent keys, so a proxy table must stay empty.', 'Using «<close>» on a value with no «__close» metamethod. Only nil, false or values with «__close» are allowed, otherwise Lua raises an error.'],
        s: '«__newindex» intercepts writes to absent keys («rawset» bypasses it), «__call» makes tables callable and «__tostring» controls printing. Lua 5.4\'s «<const>» locals cannot be reassigned, and «<close>» locals run «__close» when they leave scope, even on errors.',
        p: {
          task: 'Make a «strict» table that raises an error when code reads a key that was never set (use «__index») and logs every new key that is written (use «__newindex» with «rawset»).',
          code: R`local strict = setmetatable({}, {
  __index = function(_, k) error("unknown key: " .. tostring(k), 2) end,
  __newindex = function(t, k, v)
    print("new key", k)
    rawset(t, k, v)
  end
})
strict.depth = 3
print(strict.depth)
print(pcall(function() return strict.dpeth end))`
        },
        q: [
          {
            k: 'out',
            code: R`local t = setmetatable({}, {__tostring = function() return "Board" end})
print(t)`,
            o: ['Board', 'table: Board', 'nil', '{}'],
            a: 0,
            e: '«print» calls «tostring», which uses the «__tostring» metamethod.'
          },
          {
            k: 'out',
            code: R`local log = {}
local t = setmetatable({}, {__newindex = function(tbl, k, v)
  log[#log + 1] = k
  rawset(tbl, k, v)
end})
t.a = 1
t.a = 2
t.b = 3
print(table.concat(log, ","), t.a)`,
            o: ['a,b\t2', 'a,a,b\t2', 'a,b\t1', 'a,a,b\t1'],
            a: 0,
            e: 'The second write to «a» finds the key already present, so «__newindex» is not called.'
          },
          { k: 'mc', q: 'When is a «<close>» variable\'s «__close» metamethod called?', o: ['When the variable goes out of scope, including by break, return or an error', 'Only when the program ends', 'When the garbage collector frees it', 'Only when you call close() yourself'], a: 0, e: '«<close>» gives deterministic cleanup at the end of the block.' },
          { k: 'mc', q: 'What does «rawget(t, k)» do?', o: ['Reads t[k] without calling any metamethod', 'Reads a key from the metatable', 'Reads a compiled bytecode value', 'Deletes the key'], a: 0, e: '«rawget», «rawset», «rawequal» and «rawlen» bypass metamethods.' },
          { k: 'fill', q: 'Complete the metatable so the table can be called like a function.', code: R`local mt = {}
mt.___ = function(self, x) return x * 2 end
local double = setmetatable({}, mt)
print(double(21))   --> 42`, a: ['__call'], e: '«__call» is invoked when a table is called.' },
          {
            k: 'bug',
            code: R`local MAX <const> = 3
local count = 0
count = count + 1
MAX = MAX + 1`,
            a: 4,
            e: '«MAX» is declared «<const>», so assigning to it is a compile error: «attempt to assign to const variable \'MAX\'».',
            fix: 'local limit = MAX + 1'
          }
        ]
      },
      {
        t: 'Methods and the colon operator',
        b: R`
A **method** is a function stored in a table that works on that table. The **colon** is Lua's shortcut for passing the table along:

- Calling: «obj:method(a)» means «obj.method(obj, a)».
- Defining: «function obj:method(a)» means «function obj.method(self, a)». The hidden first parameter is called «self».

~~~lua
local player = {name = "Ana", score = 0}

function player:addPoints(n)        -- same as player.addPoints(self, n)
  self.score = self.score + n
end

player:addPoints(3)                 -- same as player.addPoints(player, 3)
player.addPoints(player, 2)         -- the long way, same effect
print(player.name, player.score)    --> Ana	5
~~~

The colon is pure **syntax sugar**: nothing else is special about methods. You can mix styles as long as the right table arrives as the first argument.

~~~lua
local s = "check"
print(s:upper(), string.upper(s))   --> CHECK	CHECK

local t = {n = 1}
function t.inc(self) self.n = self.n + 1 end   -- dot definition, explicit self
t:inc()
print(t.n)                          --> 2
~~~

### Chaining
If a method returns «self», calls can be chained: «builder:add(1):add(2)». This is popular for configuration-style APIs.

### When to use which
- Use «:» for methods that need the object («self»).
- Use «.» for plain functions in a table that do not need it, such as «math.max» or module functions.

Mixing them up is the most common Lua bug of all: calling a method with «.» passes the wrong first argument, and «self» ends up being something else (often nil or a number).`,
        m: ['Calling a method with a dot: «obj.method()» passes no object, so «self» is nil and you get «attempt to index a nil value (local \'self\')».', 'Defining with a dot («function T.m(x)») but calling with a colon. The object then lands in «x».', 'Using «:» on module functions that do not expect a self parameter, which shifts every argument by one.'],
        s: '«obj:m(a)» is «obj.m(obj, a)», and «function T:m(a)» is «function T.m(self, a)». The colon is syntax sugar that passes the table as «self». Return «self» to allow chaining, and use «.» for plain functions that do not need an object.',
        p: {
          task: 'Create a table «board» with a list «moves» and two methods: «board:play(m)» that appends a move and returns «self», and «board:count()». Chain three «play» calls and print the count.',
          code: R`local board = {moves = {}}
function board:play(m)
  self.moves[#self.moves + 1] = m
  return self
end
function board:count() return #self.moves end
board:play("e4"):play("e5"):play("Nf3")
print(board:count())   --> 3`
        },
        q: [
          {
            k: 'out',
            code: R`local c = {v = 10}
function c:get(x) return self.v + x end
print(c:get(5), c.get(c, 1))`,
            o: ['15\t11', '15\t1', '5\t11', 'error'],
            a: 0,
            e: 'Both calls pass «c» as self: 10 + 5 and 10 + 1.'
          },
          {
            k: 'out',
            code: R`local acc = {total = 0}
function acc:add(n)
  self.total = self.total + n
  return self
end
acc:add(2):add(3)
print(acc.total)`,
            o: ['5', '3', '2', '0'],
            a: 0,
            e: 'Each call returns «self», so the second «add» works on the same table: 0 + 2 + 3.'
          },
          { k: 'mc', q: 'What is «obj:move(1)» equivalent to?', o: ['«obj.move(obj, 1)»', '«obj.move(1)»', '«move(obj.1)»', '«obj.move(self)»'], a: 0, e: 'The colon passes the object as the first argument.' },
          { k: 'mc', q: 'Which parameters does «function T:f(a)» really have?', o: ['self and a', 'only a', 'T and a', 'self only'], a: 0, e: 'The colon in a definition adds a hidden first parameter named «self».' },
          { k: 'fill', q: 'Complete the call so «player» is passed as self.', code: R`player___addPoints(3)`, a: [':'], e: '«player:addPoints(3)» passes «player» as the first argument.' },
          {
            k: 'bug',
            code: R`local counter = {n = 0}
function counter:bump()
  self.n = self.n + 1
end
counter.bump()
print(counter.n)`,
            a: 5,
            e: 'The dot call passes nothing for self, so «self.n» indexes nil. Use the colon.',
            fix: 'counter:bump()'
          }
        ]
      },
      {
        t: 'Classes with metatables',
        b: R`
Lua has no «class» keyword. Instead, a **class** is a table of shared methods, and each **object** is a table of its own data whose metatable points at the class through «__index».

~~~lua
local Account = {}
Account.__index = Account          -- objects look up missing keys in Account

function Account.new(owner, balance)
  local self = setmetatable({}, Account)
  self.owner = owner
  self.balance = balance or 0
  return self
end

function Account:deposit(v)
  self.balance = self.balance + v
end

function Account:report()
  return self.owner .. ": " .. self.balance
end

local a = Account.new("Ana", 100)
local b = Account.new("Ben")
a:deposit(50)
print(a:report())   --> Ana: 150
print(b:report())   --> Ben: 0
~~~

How it works: «a:deposit(50)» looks for «deposit» in «a». It is not there, so Lua checks the metatable's «__index», which is «Account», and finds it. The class table is **both** the metatable and the place where methods live. Data is per object; methods are shared.

### Truly private state with closures
Fields on a table are always visible. When you need real privacy, build the object from closures instead:

~~~lua
local function newCounter()
  local count = 0                      -- nobody outside can touch this
  return {
    inc = function() count = count + 1 end,
    get = function() return count end,
  }
end
local c = newCounter()
c.inc(); c.inc()
print(c.get())       --> 2
print(c.count)       --> nil
~~~

Closure objects use more memory per object (each has its own functions) but are fully private. Metatable classes are lighter and more common. Small libraries such as «middleclass» and «classic» wrap this pattern if you prefer a class-like syntax.`,
        m: ['Forgetting «Class.__index = Class». Objects then cannot find any method.', 'Storing per-object data on the class table (for example «Account.balance = 0» changed in a method), which is shared by every object.', 'Writing «Account.new» with a colon and then calling it with a dot, or the reverse, so «self» is the wrong table.'],
        s: 'A class is a table of methods that also serves as the metatable of its objects, with «Class.__index = Class». A constructor creates a table, sets its metatable and fills its fields. Methods are shared through «__index»; data lives in each object. Closures give truly private state.',
        p: {
          task: 'Write a «Clock» class with «Clock.new(seconds)», a method «tick(n)» that subtracts n seconds, and «isFlagged()» that returns true when time is up. Create two clocks and run them down differently.',
          code: R`local Clock = {}
Clock.__index = Clock
function Clock.new(seconds) return setmetatable({left = seconds}, Clock) end
function Clock:tick(n) self.left = math.max(0, self.left - n) end
function Clock:isFlagged() return self.left == 0 end
local white, black = Clock.new(60), Clock.new(60)
white:tick(75)
black:tick(30)
print(white:isFlagged(), black:isFlagged())   --> true	false`
        },
        q: [
          {
            k: 'out',
            code: R`local Dog = {}
Dog.__index = Dog
function Dog.new(name) return setmetatable({name = name}, Dog) end
function Dog:speak() return self.name .. " says woof" end
print(Dog.new("Rex"):speak())`,
            o: ['Rex says woof', 'Dog says woof', 'nil says woof', 'error'],
            a: 0,
            e: '«speak» is found in Dog through «__index», and «self» is the new object whose name is Rex.'
          },
          {
            k: 'out',
            code: R`local P = {count = 0}
P.__index = P
function P.new()
  P.count = P.count + 1
  return setmetatable({}, P)
end
local a, b = P.new(), P.new()
print(a.count, b.count)`,
            o: ['2\t2', '1\t2', '1\t1', '0\t0'],
            a: 0,
            e: '«count» lives on the class and is shared. After two constructions it is 2, and both objects see it through «__index».'
          },
          { k: 'mc', q: 'Why do Lua classes usually include «Class.__index = Class»?', o: ['So objects whose metatable is Class find missing keys (the methods) in Class', 'To make the class read-only', 'To register the class globally', 'To enable garbage collection'], a: 0, e: 'The class acts as the metatable, and its «__index» field sends lookups back to itself.' },
          { k: 'mc', q: 'In the metatable class pattern, where are methods stored?', o: ['Once, in the shared class table', 'Copied into every object', 'In the global table', 'In package.loaded'], a: 0, e: 'Methods are shared through «__index», so each object stores only its own data.' },
          { k: 'fill', q: 'Complete the constructor so the new object uses the Account class.', code: R`function Account.new(owner)
  local obj = {owner = owner, balance = 0}
  return ___(obj, Account)
end`, a: ['setmetatable'], e: '«setmetatable(obj, Account)» links the object to its class and returns it.' },
          {
            k: 'bug',
            code: R`local Point = {}
Point.__index = Point
function Point.new(x, y)
  return setmetatable({x = x, y = y}, Point)
end
function Point.len2() return self.x ^ 2 + self.y ^ 2 end
print(Point.new(3, 4):len2())`,
            a: 6,
            e: 'Defined with a dot, the method has no «self» parameter, so «self» is an undefined global (nil). Use a colon.',
            fix: 'function Point:len2() return self.x ^ 2 + self.y ^ 2 end'
          }
        ]
      },
      {
        t: 'Inheritance',
        b: R`
**Inheritance** lets one class reuse another's methods and change only what differs. In Lua you build a chain of «__index» lookups: object → child class → parent class.

~~~lua
local Piece = {}
Piece.__index = Piece
function Piece.new(colour, square)
  return setmetatable({colour = colour, square = square}, Piece)
end
function Piece:name() return "piece" end
function Piece:describe()
  return self.colour .. " " .. self:name() .. " on " .. self.square
end

local Knight = setmetatable({}, {__index = Piece})   -- Knight inherits from Piece
Knight.__index = Knight
function Knight.new(colour, square)
  local self = Piece.new(colour, square)              -- reuse the parent constructor
  return setmetatable(self, Knight)                   -- then make it a Knight
end
function Knight:name() return "knight" end            -- override

local n = Knight.new("white", "g1")
print(n:describe())    --> white knight on g1
~~~

«describe» is found in Piece, but inside it «self:name()» starts the lookup at the object again, so the Knight version wins. That is **polymorphism**: the same call does the right thing for each type.

### Calling the parent's version
To extend a method rather than replace it, call the parent explicitly and pass «self»:

~~~lua
local Animal = {}
Animal.__index = Animal
function Animal:sound() return "..." end
function Animal:speak() return "It says " .. self:sound() end

local Cat = setmetatable({}, {__index = Animal})
Cat.__index = Cat
function Cat:sound() return "meow" end
function Cat:speak()
  return Animal.speak(self) .. "!"     -- the parent version, then a little extra
end

print(setmetatable({}, Cat):speak())   --> It says meow!
~~~

### Keep chains short
Each level adds a lookup, and deep hierarchies are hard to follow. Many Lua programmers prefer **composition** (an object that holds other objects) and use inheritance for one or two levels at most.`,
        m: ['Writing «Animal:speak()» inside the child. That passes the class table as self instead of the object; use «Animal.speak(self)».', 'Giving the child the parent itself as its metatable when the parent has no «__index» field, which breaks the chain.', 'Forgetting to set the child\'s own «__index», so objects cannot find the child\'s methods.'],
        s: 'Inheritance chains «__index» lookups: object → child → parent, built with «setmetatable(Child, {__index = Parent})» and «Child.__index = Child». Override by defining a method with the same name, call the parent with «Parent.method(self, ...)», and keep hierarchies shallow.',
        p: {
          task: 'Create a «Shape» class with «area()» returning 0 and «describe()» returning «"area: " .. self:area()». Derive «Square» (side) and «Circle» (radius) that override «area», and print «describe()» for one of each.',
          code: R`local Shape = {}
Shape.__index = Shape
function Shape:area() return 0 end
function Shape:describe() return "area: " .. self:area() end

local Square = setmetatable({}, {__index = Shape})
Square.__index = Square
function Square.new(s) return setmetatable({s = s}, Square) end
function Square:area() return self.s * self.s end

print(Square.new(3):describe())   --> area: 9`
        },
        q: [
          {
            k: 'out',
            code: R`local A = {}
A.__index = A
function A:hi() return "A" end
local B = setmetatable({}, {__index = A})
B.__index = B
local obj = setmetatable({}, B)
print(obj:hi())`,
            o: ['A', 'B', 'nil', 'error'],
            a: 0,
            e: '«hi» is not in obj or B, so the lookup continues to A.'
          },
          {
            k: 'out',
            code: R`local Base = {}
Base.__index = Base
function Base:value() return 10 end
local Child = setmetatable({}, {__index = Base})
Child.__index = Child
function Child:value() return Base.value(self) + 5 end
print(setmetatable({}, Child):value())`,
            o: ['15', '10', '5', 'error'],
            a: 0,
            e: 'The child calls the parent version (10) and adds 5.'
          },
          { k: 'mc', q: 'How does a child method call the parent\'s version of the same method?', o: ['«Parent.method(self, ...)»', '«super:method()»', '«self.parent:method()»', '«Parent:method()»'], a: 0, e: 'Lua has no «super»; call the parent function directly with the object as self.' },
          { k: 'mc', q: 'For an object of class Child (which inherits from Parent), in which order are keys looked up?', o: ['The object, then Child, then Parent', 'Parent, then Child, then the object', 'Child only', 'The global table first'], a: 0, e: 'Each missing key follows the «__index» chain upwards.' },
          { k: 'fill', q: 'Complete the line so «Rook» inherits from «Piece».', code: R`local Rook = setmetatable({}, {__index = ___})
Rook.__index = Rook`, a: ['Piece'], e: 'Rook\'s metatable sends missing keys to Piece.' },
          {
            k: 'bug',
            code: R`local Base = {}
function Base:greet() return "hello" end
local Child = setmetatable({}, Base)
Child.__index = Child
print(setmetatable({}, Child):greet())`,
            a: 3,
            e: '«Base» has no «__index» field, so using it as Child\'s metatable does not forward lookups. The «greet» call fails.',
            fix: 'local Child = setmetatable({}, {__index = Base})'
          }
        ]
      },
      {
        t: 'Iterators and the generic for',
        b: R`
The **generic for** («for vars in explist do») is how Lua loops over anything. «explist» must produce an **iterator function** (plus, optionally, a state and a starting control value). Lua calls the function again and again; the loop ends when its first return value is nil.

### Closure iterators
The easiest iterator is a closure that remembers where it is:

~~~lua
local function range(n)
  local i = 0
  return function()
    i = i + 1
    if i <= n then return i end   -- returning nothing (nil) ends the loop
  end
end

for x in range(3) do io.write(x, " ") end
print()        --> 1 2 3
~~~

### Stateless iterators
A **stateless** iterator keeps no state of its own. The for loop passes it the state and the last control value each time. «ipairs» works this way, and «pairs(t)» returns «next, t, nil».

~~~lua
local function step2(t, i)
  i = i + 2
  local v = t[i]
  if v then return i, v end
end
local function everyOther(t) return step2, t, 0 end

for i, v in everyOther({"a", "b", "c", "d"}) do
  print(i, v)
end
--> 2	b
--> 4	d
~~~

### Iterators everywhere
- «ipairs», «pairs», «string.gmatch», «io.lines», «utf8.codes» all return iterators.
- A table can customise «pairs» with the «__pairs» metamethod (5.2+).
- In Lua 5.4 a generic for may receive a fourth value, a **closing value**, which is closed like a «<close>» variable when the loop ends.

Stateless iterators avoid creating a closure per loop, which matters only in very hot code. Closures are clearer for most purposes.`,
        m: ['Writing «for x in range do» without calling the factory. The loop then calls «range» itself as the iterator, with the wrong arguments.', 'Forgetting that the loop stops at the first nil, so an iterator cannot produce nil as a real value in the first position.', 'Modifying a table (adding new keys) while looping over it with «pairs». Assigning to existing fields is fine, but adding keys is undefined behaviour.'],
        s: 'A generic for calls an iterator function until its first result is nil. Closure iterators remember their position in upvalues; stateless iterators receive the state and control value from the loop, like «ipairs» and «next». Many library functions return iterators, and «__pairs» customises «pairs».',
        p: {
          task: 'Write «squaresOnFile(file)» returning an iterator over the eight squares of a chess file, for example «a1» … «a8» for «"a"». Loop over it and print the squares on one line.',
          code: R`local function squaresOnFile(file)
  local rank = 0
  return function()
    rank = rank + 1
    if rank <= 8 then return file .. rank end
  end
end
local out = {}
for sq in squaresOnFile("a") do out[#out + 1] = sq end
print(table.concat(out, " "))`
        },
        q: [
          {
            k: 'out',
            code: R`local function countdown(n)
  return function()
    if n > 0 then
      n = n - 1
      return n + 1
    end
  end
end
for v in countdown(3) do io.write(v) end
print()`,
            o: ['321', '210', '123', '3210'],
            a: 0,
            e: 'Each call decreases n and returns the old value: 3, 2, 1. Then n is 0 and nil ends the loop.'
          },
          {
            k: 'out',
            code: R`local function chars(s)
  local i = 0
  return function()
    i = i + 1
    if i <= #s then return s:sub(i, i) end
  end
end
local out = {}
for c in chars("abc") do table.insert(out, 1, c) end
print(table.concat(out))`,
            o: ['cba', 'abc', 'a', 'c'],
            a: 0,
            e: 'Each character is inserted at the front, so the order is reversed.'
          },
          { k: 'mc', q: 'When does a generic for loop stop?', o: ['When the iterator\'s first return value is nil', 'After exactly #t rounds', 'When the iterator returns false as its second value', 'Never; you must use break'], a: 0, e: 'A nil first value ends the loop.' },
          { k: 'mc', q: 'What does «pairs(t)» return (when t has no «__pairs» metamethod)?', o: ['«next», «t» and nil', 'A table of keys', 'A coroutine', 'An array of key-value pairs'], a: 0, e: '«pairs» is a thin wrapper that returns the stateless iterator «next».' },
          { k: 'fill', q: 'Complete the loop so it visits every word in the string.', code: R`for word in s:___("%a+") do
  print(word)
end`, a: ['gmatch'], e: '«string.gmatch» returns an iterator over all matches.' },
          {
            k: 'bug',
            code: R`local function range(n)
  local i = 0
  return function()
    i = i + 1
    if i <= n then return i end
  end
end
for x in range do print(x) end`,
            a: 8,
            e: 'The factory must be called to get the iterator. Without the call, Lua uses «range» itself as the iterator and compares a number with nil.',
            fix: 'for x in range(3) do print(x) end'
          }
        ]
      },
      {
        t: 'Coroutines',
        b: R`
A **coroutine** is a function that can **pause** in the middle (yield) and later **continue** from the same spot (resume). Unlike operating-system threads, only one coroutine runs at a time and each decides when to give up control. This is called **cooperative multitasking**.

~~~lua
local co = coroutine.create(function(a, b)
  print("start", a, b)
  local c = coroutine.yield(a + b)   -- pause, handing a + b to resume
  print("got", c)
  return "done"
end)

print(coroutine.resume(co, 1, 2))   -- prints: start	1	2   then: true	3
print(coroutine.status(co))         --> suspended
print(coroutine.resume(co, "x"))    -- prints: got	x       then: true	done
print(coroutine.status(co))         --> dead
print(coroutine.resume(co))         --> false	cannot resume dead coroutine
~~~

- «coroutine.create(f)» makes a coroutine (type «"thread"»).
- «coroutine.resume(co, ...)» starts or continues it. It returns «true» plus the values passed to «yield» (or returned), or «false» plus an error.
- «coroutine.yield(...)» pauses; whatever is passed to the **next** «resume» becomes its return value.
- «coroutine.status(co)» is «"suspended"», «"running"», «"normal"» or «"dead"».

### Generators with wrap
«coroutine.wrap(f)» returns a plain function that resumes the coroutine each time you call it and raises errors instead of returning false. That makes it perfect for iterators:

~~~lua
local function moves()
  return coroutine.wrap(function()
    for _, m in ipairs({"e4", "e5", "Nf3"}) do
      coroutine.yield(m)
    end
  end)
end

for m in moves() do print(m) end
--> e4
--> e5
--> Nf3
~~~

### Where coroutines shine
- **Games:** a cut-scene script can «yield» until the next frame and read like a straight story.
- **Producers and consumers:** a parser yields tokens one at a time.
- **Servers:** OpenResty runs each request in a coroutine and yields while waiting for the network, so one process serves many clients.

Lua 5.4 also has «coroutine.close(co)», which closes a suspended coroutine and its pending «<close>» variables, and «coroutine.isyieldable()».`,
        m: ['Calling a coroutine object created with «coroutine.create» like a function. Use «coroutine.resume», or create it with «coroutine.wrap».', 'Expecting coroutines to run in parallel on several CPU cores. They take turns on one thread.', 'Resuming a coroutine that has finished. «resume» returns «false, "cannot resume dead coroutine"» (and a «wrap» function raises that error).'],
        s: 'Coroutines pause with «coroutine.yield» and continue with «coroutine.resume», passing values both ways. «create» plus «resume» returns status booleans; «wrap» gives a simple function that is ideal for generators. They are cooperative, not parallel, and power game scripts, pipelines and OpenResty\'s non-blocking I/O.',
        p: {
          task: 'Write a generator with «coroutine.wrap» that yields the first ten Fibonacci numbers, and print them on one line.',
          code: R`local fib = coroutine.wrap(function()
  local a, b = 0, 1
  for _ = 1, 10 do
    coroutine.yield(a)
    a, b = b, a + b
  end
end)
local out = {}
for n in fib do out[#out + 1] = n end
print(table.concat(out, " "))   --> 0 1 1 2 3 5 8 13 21 34`
        },
        q: [
          {
            k: 'out',
            code: R`local co = coroutine.wrap(function()
  coroutine.yield(1)
  coroutine.yield(2)
end)
print(co(), co())`,
            o: ['1\t2', '1\t1', '2\t2', '1'],
            a: 0,
            e: 'The first call runs to the first yield (1), the second continues to the next yield (2).'
          },
          {
            k: 'out',
            code: R`local co = coroutine.create(function(x)
  local y = coroutine.yield(x * 2)
  return y + 1
end)
print(coroutine.resume(co, 5))
print(coroutine.resume(co, 10))`,
            o: ['true\t10\ntrue\t11', 'true\t10\ntrue\t6', '10\n11', 'true\t5\ntrue\t10'],
            a: 0,
            e: 'The first resume yields 5 × 2 = 10. The second passes 10 back as y, and the function returns 11.'
          },
          { k: 'mc', q: 'Do Lua coroutines run at the same time on different CPU cores?', o: ['No; they take turns, and each one decides when to yield', 'Yes, always', 'Only in Lua 5.4', 'Only when created with wrap'], a: 0, e: 'Coroutines are cooperative and run on one OS thread.' },
          { k: 'mc', q: 'What is the status of a coroutine whose function has returned?', o: ['«"dead"»', '«"suspended"»', '«"finished"»', '«"normal"»'], a: 0, e: 'A coroutine that has finished (or failed) is dead and cannot be resumed.' },
          { k: 'fill', q: 'Complete the line so the coroutine pauses and hands back «value».', code: R`coroutine.___(value)`, a: ['yield'], e: '«coroutine.yield» suspends the coroutine.' },
          {
            k: 'bug',
            code: R`local gen = coroutine.create(function()
  for i = 1, 3 do coroutine.yield(i) end
end)
print(gen())`,
            a: 1,
            e: '«coroutine.create» returns a thread, which cannot be called. «coroutine.wrap» returns a callable function.',
            fix: 'local gen = coroutine.wrap(function()'
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`local t = setmetatable({}, {__index = function() return 0 end})
t.x = 5
print(t.x, t.y)`,
        o: ['5\t0', '0\t0', '5\tnil', 'nil\t0'],
        a: 0,
        e: '«x» is stored in the table. «y» is missing, so «__index» supplies 0.'
      },
      {
        k: 'out',
        code: R`local mt = {__concat = function(a, b)
  return "joined"
end}
local t = setmetatable({}, mt)
print(t .. "x", "x" .. t)`,
        o: ['joined\tjoined', 'joined\terror', 'tx\txt', 'error'],
        a: 0,
        e: 'Lua checks both operands for «__concat», so it works with the table on either side.'
      },
      { k: 'mc', q: 'What is the difference between «__index» and «__newindex»?', o: ['«__index» handles reads of missing keys; «__newindex» handles writes to missing keys', 'They are the same', '«__index» handles writes; «__newindex» reads', '«__newindex» only runs for numeric keys'], a: 0, e: 'Both are fallbacks for absent keys, one for reading and one for assigning.' },
      {
        k: 'out',
        code: R`local Counter = {}
Counter.__index = Counter
function Counter.new() return setmetatable({n = 0}, Counter) end
function Counter:inc() self.n = self.n + 1 return self end
local c = Counter.new():inc():inc()
print(c.n)`,
        o: ['2', '1', '0', 'error'],
        a: 0,
        e: 'Each «inc» returns self, so the chain increments the same object twice.'
      },
      { k: 'fill', q: 'Complete the method definition so it receives «self».', code: R`function Account___deposit(v)
  self.balance = self.balance + v
end`, a: [':'], e: 'A colon in the definition adds the hidden «self» parameter.' },
      {
        k: 'bug',
        code: R`local Shape = {}
Shape.__index = Shape
function Shape.new(w) return setmetatable({w = w}, Shape) end
function Shape:area() return self.w * self.w end
local s = Shape.new(3)
print(s.area())`,
        a: 6,
        e: 'Calling with a dot passes no object, so «self» is nil inside «area».',
        fix: 'print(s:area())'
      },
      {
        k: 'out',
        code: R`local mt = {__eq = function(a, b) return a.id == b.id end}
local a = setmetatable({id = 1}, mt)
local b = setmetatable({id = 1}, mt)
print(a == b, rawequal(a, b))`,
        o: ['true\tfalse', 'false\tfalse', 'true\ttrue', 'false\ttrue'],
        a: 0,
        e: '«==» uses «__eq» and compares ids. «rawequal» ignores metamethods: they are different tables.'
      },
      { k: 'mc', q: 'Which Lua versions support «local f <close> = ...»?', o: ['Lua 5.4 (and later)', 'All versions since 5.1', 'Only LuaJIT', 'Lua 5.2 and 5.3'], a: 0, e: 'Variable attributes «<const>» and «<close>» were introduced in Lua 5.4.' },
      {
        k: 'out',
        code: R`local function iter(t, i)
  i = i + 1
  if t[i] then return i, t[i] * 10 end
end
local out = {}
for i, v in iter, {1, 2, 3}, 0 do
  out[#out + 1] = v
end
print(table.concat(out, " "))`,
        o: ['10 20 30', '1 2 3', '0 10 20', '10 20'],
        a: 0,
        e: 'The loop passes the table and the last index to «iter» each time until it returns nil.'
      },
      { k: 'mc', q: 'How does «coroutine.wrap» differ from «coroutine.create»?', o: ['wrap returns a function that resumes on each call and raises errors; create returns a thread used with resume', 'wrap runs the coroutine in parallel', 'create cannot yield', 'There is no difference'], a: 0, e: '«wrap» trades the status boolean for convenience, which suits generators.' },
      {
        k: 'out',
        code: R`local co = coroutine.create(function() return "hi" end)
coroutine.resume(co)
print(coroutine.status(co))`,
        o: ['dead', 'suspended', 'running', 'hi'],
        a: 0,
        e: 'The function returned without yielding, so the coroutine is finished: dead.'
      },
      { k: 'fill', q: 'Complete the line so Knight objects find Knight\'s methods.', code: R`Knight.___ = Knight`, a: ['__index'], e: 'The class sends missing-key lookups to itself.' },
      {
        k: 'out',
        code: R`local Base = {hp = 10}
Base.__index = Base
local Child = setmetatable({speed = 2}, Base)
Child.__index = Child
local obj = setmetatable({}, Child)
print(obj.hp, obj.speed)`,
        o: ['10\t2', 'nil\t2', '10\tnil', 'nil\tnil'],
        a: 0,
        e: '«speed» comes from Child; «hp» continues up the chain to Base, whose «__index» is itself.'
      },
      { k: 'mc', q: 'What does the colon add when used in a function definition, as in «function T:f()»?', o: ['A hidden first parameter named self', 'A return value', 'Automatic memoisation', 'A metatable'], a: 0, e: '«function T:f()» is sugar for «function T.f(self)».' },
      {
        k: 'bug',
        code: R`local Stack = {}
Stack.__index = Stack
function Stack.new() return setmetatable({items = {}}, Stack) end
function Stack:push(v) self.items[#self.items + 1] = v end
function Stack:pop() return table.remove(items) end`,
        a: 5,
        e: '«items» is an undefined global (nil). The list lives in «self.items».',
        fix: 'function Stack:pop() return table.remove(self.items) end'
      }
    ]
  });
})();
