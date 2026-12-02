/* Lua — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('lua', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Measuring speed and the power of locals',
        b: R`
Lua is already one of the fastest scripting languages, but hot code (a game's update loop, a request handler) still rewards care. Rule one: **measure first**, then optimise the part that is actually slow.

### Timing code
«os.clock()» returns the CPU time used by the program, in seconds, as a float. Subtract two readings to time a section:

~~~lua
local function timeIt(label, f)
  local start = os.clock()
  f()
  print(string.format("%s: %.3f s", label, os.clock() - start))
end

timeIt("global math.sin", function()
  local s = 0
  for i = 1, 1e7 do s = s + math.sin(i) end
end)

timeIt("local sin", function()
  local sin = math.sin           -- cache the lookup in a local
  local s = 0
  for i = 1, 1e7 do s = s + sin(i) end
end)
~~~

The second version is usually noticeably faster. «math.sin» means: look up the global «math» in the environment table, then look up «sin» in that table, on **every** iteration. A local is a direct **register** access in Lua's virtual machine.

### Why locals are fast
Lua compiles your code to **bytecode** for a register-based virtual machine. Locals live in registers; globals and table fields need hash lookups. You can see the bytecode with «luac -l file.lua»: global access shows up as «GETTABUP» and field access as «GETFIELD», while locals need no instruction at all to be read.

~~~lua
-- A common header in performance-sensitive modules:
local insert, concat = table.insert, table.concat
local floor, max = math.floor, math.max
local pairs, ipairs, type = pairs, ipairs, type

local t = {}
for i = 1, 3 do insert(t, i * i) end
print(concat(t, " "), floor(7.9), max(2, 5))   --> 1 4 9	7	5
~~~

### Profiling
For bigger programs, a **profiler** tells you which functions take the time. Options include LuaJIT's built-in profiler («luajit -jp»), sampling profilers for your platform, and hooks with «debug.sethook». Optimise only the hot spots it reveals.`,
        m: ['Optimising before measuring. Most code is not hot, and a cached local in cold code only hurts readability.', 'Timing with «os.time()», which has one-second resolution. Use «os.clock()» for CPU time.', 'Caching a value that can change, such as a table field that other code updates, and then reading a stale copy.'],
        s: 'Measure with «os.clock()» (or a profiler) before optimising. Locals are register accesses in Lua\'s VM, while globals and fields need table lookups, so caching hot functions in locals («local sin = math.sin») speeds up tight loops. «luac -l» shows the bytecode.',
        p: {
          task: 'Time summing «math.sqrt(i)» for i = 1 to 5 000 000, once using «math.sqrt» directly and once with «local sqrt = math.sqrt». Print both timings and the ratio.',
          code: R`local function bench(f)
  local t0 = os.clock()
  f()
  return os.clock() - t0
end
local a = bench(function() local s = 0 for i = 1, 5e6 do s = s + math.sqrt(i) end end)
local b = bench(function() local sqrt, s = math.sqrt, 0 for i = 1, 5e6 do s = s + sqrt(i) end end)
print(string.format("global %.3f s, local %.3f s, ratio %.2f", a, b, a / b))`
        },
        q: [
          {
            k: 'out',
            code: R`local insert = table.insert
local t = {}
for i = 1, 3 do insert(t, i * i) end
print(#t, t[3])`,
            o: ['3\t9', '3\t3', '9\t3', '3\t6'],
            a: 0,
            e: 'The cached «insert» is the same function as «table.insert»; it appends 1, 4 and 9.'
          },
          { k: 'mc', q: 'Why is calling «local sin = math.sin» in a loop faster than «math.sin»?', o: ['It avoids a global lookup and a field lookup on every call', 'Local functions are compiled to machine code', 'math.sin is deprecated', 'It is not faster'], a: 0, e: 'Locals are VM registers; «math.sin» needs two table lookups each time.' },
          { k: 'mc', q: 'Which function is best for timing a piece of code in standard Lua?', o: ['«os.clock()»', '«os.time()»', '«os.date()»', '«collectgarbage("count")»'], a: 0, e: '«os.clock» returns processor time as a float with sub-second precision.' },
          { k: 'fill', q: 'Complete the line so the program caches the global function in a local.', code: R`local floor = ___.floor`, a: ['math'], e: '«floor» lives in the «math» table.' },
          { k: 'mc', q: 'What does «luac -l file.lua» show?', o: ['A listing of the bytecode Lua compiles the file into', 'A list of the file\'s lines', 'The libraries the file uses', 'A lint report'], a: 0, e: '«luac -l» lists the virtual-machine instructions, which is useful for understanding performance.' },
          {
            k: 'bug',
            code: R`local start = os.time()
local s = 0
for i = 1, 1e6 do s = s + i end
print("took", os.clock() - start)`,
            a: 1,
            e: 'The start reading comes from «os.time» (wall-clock seconds) but the end from «os.clock» (CPU seconds), so the result is meaningless. Use «os.clock» for both.',
            fix: 'local start = os.clock()'
          }
        ]
      },
      {
        t: 'Table internals and preallocation',
        b: R`
Inside, every Lua table has two parts:
- an **array part** for integer keys 1..n, stored compactly in order;
- a **hash part** for everything else (strings, other keys, and integers that do not fit the array).

When a part fills up, Lua **rehashes**: it counts the keys, picks new sizes (powers of two) and moves everything. Growing a table one element at a time from empty therefore triggers several rehashes. It is fast enough most of the time, but in hot code you can help.

### Preallocating
- A **constructor** with known items sizes the table once: «{0, 0, 0, 0}» or «{x = 0, y = 0}». Prefer this to creating «{}» and adding fields one by one.
- From C, «lua_createtable(L, narr, nrec)» preallocates exactly.
- LuaJIT offers «require("table.new")», whose function «new(narr, nrec)» does the same from Lua.
- **Reuse** tables in loops instead of creating a fresh one each time, when that keeps the code clear.

~~~lua
-- Slow-ish: creates a new table every frame and grows it field by field
local function makeVecSlow(x, y)
  local v = {}
  v.x = x
  v.y = y
  return v
end

-- Better: the constructor sizes the hash part for two fields at once
local function makeVec(x, y)
  return {x = x, y = y}
end

local src = {1, 2, 3}
local dst = table.move(src, 1, 3, 2, {0})     -- copy src[1..3] into a new table from index 2
print(table.concat(dst, ","))                 --> 0,1,2,3
~~~

### Choose the right shape
«table.remove(t, 1)» shifts every element down: it is O(n). For a queue, keep two indices instead:

~~~lua
local Queue = {}
Queue.__index = Queue
function Queue.new() return setmetatable({first = 1, last = 0, items = {}}, Queue) end
function Queue:push(v)
  self.last = self.last + 1
  self.items[self.last] = v
end
function Queue:pop()
  if self.first > self.last then return nil end
  local v = self.items[self.first]
  self.items[self.first] = nil     -- let the value be collected
  self.first = self.first + 1
  return v
end

local q = Queue.new()
q:push("e4"); q:push("e5")
print(q:pop(), q:pop(), q:pop())   --> e4	e5	nil
~~~

Appending with «t[#t + 1] = v» or a running counter («n = n + 1; t[n] = v») avoids the function-call cost of «table.insert» in very hot loops.`,
        m: ['Using «table.remove(t, 1)» as a queue pop in a big loop. Each call shifts the whole array; use head and tail indices.', 'Creating many short-lived tables per frame in a game loop, which makes the garbage collector work hard.', 'Assuming a table with a few large integer keys (such as «t[1000000] = 1») uses a huge array. Sparse integer keys go to the hash part.'],
        s: 'Tables have an array part (keys 1..n) and a hash part, both grown by rehashing. Constructors with known contents size tables once; C has «lua_createtable» and LuaJIT has «table.new». Reuse tables in hot loops, avoid «table.remove(t, 1)» for queues, and use «table.move» to copy ranges.',
        p: {
          task: 'Implement a fixed-size ring buffer that keeps the last 5 moves of a game. «push» overwrites the oldest move once full. Print the buffer after pushing 7 moves.',
          code: R`local Ring = {}
Ring.__index = Ring
function Ring.new(size) return setmetatable({size = size, items = {}, n = 0}, Ring) end
function Ring:push(v)
  self.n = self.n + 1
  self.items[(self.n - 1) % self.size + 1] = v
end
local r = Ring.new(5)
for i = 1, 7 do r:push("m" .. i) end
print(table.concat(r.items, " "))   --> m6 m7 m3 m4 m5`
        },
        q: [
          {
            k: 'out',
            code: R`local src = {1, 2, 3}
local dst = table.move(src, 1, 3, 2, {0})
print(table.concat(dst, ","))`,
            o: ['0,1,2,3', '1,2,3', '0,2,3', '1,0,2,3'],
            a: 0,
            e: '«table.move» copies src[1..3] into the destination starting at index 2, keeping the 0 at index 1, and returns the destination.'
          },
          { k: 'mc', q: 'Why is «table.remove(t, 1)» slow for a large queue?', o: ['It shifts every remaining element down by one, which is O(n)', 'It triggers a full garbage collection', 'It copies the table', 'It is not allowed on large tables'], a: 0, e: 'Removing from the front moves all later elements. A head index makes pop O(1).' },
          { k: 'mc', q: 'Where are the keys 1, 2, 3 of «{10, 20, 30}» stored internally?', o: ['In the array part', 'In the hash part', 'In the metatable', 'In the string table'], a: 0, e: 'Consecutive integer keys from 1 live in the compact array part.' },
          { k: 'fill', q: 'Complete the line so LuaJIT code can preallocate a table with 100 array slots.', code: R`local new_tab = require("table.new")
local t = ___(100, 0)`, a: ['new_tab'], e: 'In LuaJIT, «require("table.new")» returns a function «(narr, nrec)».' },
          {
            k: 'out',
            code: R`local items, first, last = {"a", "b", "c"}, 1, 3
local v = items[first]
items[first] = nil
first = first + 1
print(v, items[first], last - first + 1)`,
            o: ['a\tb\t2', 'a\ta\t3', 'b\tc\t2', 'a\tb\t3'],
            a: 0,
            e: 'Popping takes «a», moves the head to 2 (which holds «b») and leaves 2 items.'
          },
          {
            k: 'bug',
            code: R`local Queue = {first = 1, last = 0, items = {}}
function Queue.push(v)
  Queue.last = Queue.last + 1
  Queue.items[Queue.last] = v
end
function Queue.pop()
  local v = Queue.items[Queue.first]
  Queue.first = Queue.first - 1
  return v
end`,
            a: 8,
            e: 'Popping must move the head forward. Decreasing it reads index 0, -1, … and returns nil.',
            fix: '  Queue.first = Queue.first + 1'
          }
        ]
      },
      {
        t: 'Building strings efficiently',
        b: R`
Lua strings are **immutable**: «s = s .. piece» never changes «s». It builds a brand-new string containing a copy of everything so far. In a loop that copies more and more each time, so building a string of n pieces costs roughly n² work.

~~~lua
-- Slow for many pieces: each .. copies the whole string so far
local s = ""
for i = 1, 5 do
  s = s .. i .. ","
end
print(s)                  --> 1,2,3,4,5,

-- Fast: collect pieces, join once
local parts = {}
for i = 1, 5 do
  parts[#parts + 1] = i
end
print(table.concat(parts, ","))   --> 1,2,3,4,5
~~~

«table.concat» calculates the final size and copies each piece exactly once. Notice it also handles separators without the trailing comma problem.

### Other string facts that matter for speed
- **Short strings are interned**: Lua keeps one copy of each, so comparing two short strings with «==» is a pointer comparison, and using strings as table keys is cheap.
- A single expression such as «a .. b .. c .. d» is compiled to one concatenation, which is fine. The trap is concatenating **inside a loop**.
- «string.rep(s, n)» and «string.format» are implemented in C and are faster than equivalent loops in Lua.
- «string.byte» and «string.sub» on single characters in a tight loop are slower than one «gsub» or «gmatch» that does the work in C.

~~~lua
-- A tiny string builder you can reuse
local Builder = {}
Builder.__index = Builder
function Builder.new() return setmetatable({n = 0}, Builder) end
function Builder:add(...)
  for i = 1, select("#", ...) do
    self.n = self.n + 1
    self[self.n] = tostring((select(i, ...)))
  end
  return self
end
function Builder:build(sep) return table.concat(self, sep or "", 1, self.n) end

print(Builder.new():add("e4", "e5"):add("Nf3"):build(" "))   --> e4 e5 Nf3
~~~

The same idea appears in other languages as «StringBuilder» or joining a list: collect, then join once.`,
        m: ['Using «s = s .. x» inside a large loop. It is O(n²); collect pieces in a table and call «table.concat».', 'Passing values that are not strings or numbers (nil, booleans, tables) to «table.concat», which raises an error. Convert them with «tostring» first.', 'Worrying about «a .. b .. c» in a single expression. It is compiled into one concatenation and is fine.'],
        s: 'Strings are immutable, so repeated «..» in a loop copies more and more (O(n²)). Collect pieces in a table and join once with «table.concat», which also adds separators neatly. Short strings are interned, so comparing them is cheap, and C-implemented string functions beat character-by-character loops.',
        p: {
          task: 'Build a text chessboard of 8 lines with 8 characters each (alternate «#» and «.») using a table of lines and «table.concat», with no string concatenation inside the loops.',
          code: R`local lines = {}
for rank = 1, 8 do
  local row = {}
  for file = 1, 8 do
    row[file] = (rank + file) % 2 == 0 and "#" or "."
  end
  lines[rank] = table.concat(row)
end
print(table.concat(lines, "\n"))`
        },
        q: [
          {
            k: 'out',
            code: R`local parts = {}
for i = 1, 4 do
  parts[#parts + 1] = i % 2 == 0 and "B" or "W"
end
print(table.concat(parts, "-"))`,
            o: ['W-B-W-B', 'B-W-B-W', 'W-B-W-B-', 'WBWB'],
            a: 0,
            e: 'Odd i gives «W», even i gives «B», and the separator goes only between items.'
          },
          {
            k: 'out',
            code: R`local t = {"a", "b", "c", "d"}
print(table.concat(t, "", 2, 3))`,
            o: ['bc', 'abcd', 'bcd', 'ab'],
            a: 0,
            e: 'The third and fourth arguments choose the range of items: 2 to 3.'
          },
          { k: 'mc', q: 'Why is «s = s .. piece» slow inside a large loop?', o: ['Each step creates a new string and copies everything built so far', 'The «..» operator is not implemented in C', 'Strings are limited to 255 bytes', 'It triggers a syntax check each time'], a: 0, e: 'Immutable strings mean every concatenation makes a full copy, giving quadratic cost.' },
          { k: 'mc', q: 'What does string interning give you?', o: ['Equal short strings share one copy, so comparison and table-key hashing are cheap', 'Strings become mutable', 'Strings are compressed', 'Strings are stored as UTF-16'], a: 0, e: 'Lua keeps a single copy of each short string.' },
          { k: 'fill', q: 'Complete the line so the pieces are joined with spaces.', code: R`local text = table.___(pieces, " ")`, a: ['concat'], e: '«table.concat» joins all items in one pass.' },
          {
            k: 'bug',
            code: R`local buf = {}
for i = 1, 3 do
  buf[i] = "line " .. i
end
local text = table.concat(buf, ", ")
print(#buf .. " lines: " .. buf)`,
            a: 6,
            e: '«buf» is a table and cannot be concatenated. The joined string is in «text».',
            fix: 'print(#buf .. " lines: " .. text)'
          }
        ]
      },
      {
        t: 'Garbage collection and finalizers',
        b: R`
Lua manages memory for you. A **garbage collector** (GC) finds tables, strings, functions and other objects that nothing can reach any more and frees them. Lua's collector is a **mark-and-sweep** collector: it marks everything reachable from the roots (globals, the stack, the registry) and sweeps away the rest.

### Two modes in Lua 5.4
- **Incremental** (the classic mode, and the default for a Lua state created from C): the work is split into small steps interleaved with your program, so there are no long pauses.
- **Generational** (new in 5.4): based on the idea that most objects die young, it collects young objects often and old ones rarely. It can be faster for programs that create many short-lived objects.

The standalone «lua» 5.4 interpreter switches to generational mode at start-up, and other host programs may pick either mode, so switch explicitly if it matters to you. Switching returns the name of the previous mode.

~~~lua
print(math.type(collectgarbage("count")))   --> float (memory in use, in kilobytes)
collectgarbage("incremental")               -- choose a mode explicitly
print(collectgarbage("generational"))       --> incremental (the previous mode)
print(collectgarbage("incremental"))        --> generational
collectgarbage()                            -- run a full collection now
collectgarbage("step")                      -- do one step of work
print(collectgarbage("isrunning"))          --> true
~~~

«collectgarbage("stop")» and «("restart")» pause and resume automatic collection, for example during a loading screen. Calling a full collection every frame is almost always a mistake: let the GC pace itself.

### Finalizers with __gc
A table whose metatable has a «__gc» field gets a **finalizer**: a function Lua calls once, just before the object is freed. The field must be present **when** you call «setmetatable», or it is ignored.

~~~lua
local mt = {__gc = function(o) print("closing", o.name) end}
local res = setmetatable({name = "file A"}, mt)
res = nil
collectgarbage()     --> closing	file A
print("done")        --> done
~~~

Finalizers run at an unpredictable time in normal operation, so do not rely on them for things that must happen promptly, such as releasing a lock. For that, use «<close>» (deterministic) and keep «__gc» as a safety net. Objects made in C (userdata) use «__gc» to free their C memory.

### Reducing GC pressure
Fewer temporary objects means less GC work: reuse tables, avoid creating closures in hot loops, and build strings with «table.concat».`,
        m: ['Calling «collectgarbage()» constantly "to save memory". A full collection is expensive; let the incremental or generational collector do its job.', 'Adding «__gc» to a metatable after calling «setmetatable». Lua only notices the finalizer if the field exists when the metatable is set.', 'Relying on «__gc» for prompt cleanup. Use «<close>» or an explicit «close()» method for resources that must be released on time.'],
        s: 'Lua\'s mark-and-sweep GC frees unreachable objects. Lua 5.4 offers incremental and generational modes via «collectgarbage»; «collectgarbage("count")» reports memory in KB. «__gc» finalizers run once before an object is freed, at an unpredictable time, so use «<close>» for prompt cleanup and reduce garbage by reusing objects.',
        p: {
          task: 'Measure memory with «collectgarbage("count")» before and after creating 100 000 small tables, then drop them, run a full collection and measure again. Print the three readings rounded to whole kilobytes.',
          code: R`local function kb() return string.format("%.0f KB", collectgarbage("count")) end
print("start", kb())
local keep = {}
for i = 1, 100000 do keep[i] = {i} end
print("full", kb())
keep = nil
collectgarbage()
print("after", kb())`
        },
        q: [
          {
            k: 'out',
            code: R`print(math.type(collectgarbage("count")))`,
            o: ['float', 'integer', 'nil', 'number'],
            a: 0,
            e: '«collectgarbage("count")» returns the memory in use in kilobytes as a float.'
          },
          {
            k: 'out',
            code: R`print(collectgarbage("isrunning"))`,
            o: ['true', 'false', 'running', 'nil'],
            a: 0,
            e: 'Automatic collection is on unless you stop it.'
          },
          { k: 'mc', q: 'Which garbage-collector mode was added in Lua 5.4?', o: ['Generational', 'Incremental', 'Reference counting', 'Stop-the-world only'], a: 0, e: 'Lua 5.4 added a generational mode alongside the classic incremental one.' },
          { k: 'mc', q: 'When is a «__gc» finalizer called?', o: ['Once, when the collector is about to free the object', 'Every time the object is used', 'When the variable goes out of scope', 'Only when the program exits normally'], a: 0, e: 'Finalizers run when the GC decides the object is garbage, which is not at a predictable time.' },
          { k: 'fill', q: 'Complete the call so Lua switches to the generational collector.', code: R`collectgarbage("___")`, a: ['generational'], e: '«collectgarbage("generational")» switches mode and returns the previous one.' },
          {
            k: 'bug',
            code: R`local mt = {}
local obj = setmetatable({}, mt)
mt.__gc = function() print("bye") end
obj = nil
collectgarbage()`,
            a: 3,
            e: 'The «__gc» field must exist when «setmetatable» is called. Added afterwards, the object is not marked for finalization, so nothing is printed.',
            fix: 'local mt = {__gc = function() print("bye") end}'
          }
        ]
      },
      {
        t: 'Weak tables and caches',
        b: R`
Normally, being stored in a table keeps an object alive. A **weak table** holds its keys or values *weakly*: the collector may remove an entry when nothing else refers to that object. You make one with the «__mode» field of its metatable:

- «__mode = "k"» — weak keys
- «__mode = "v"» — weak values
- «__mode = "kv"» — both

~~~lua
local objects = setmetatable({}, {__mode = "v"})
objects[1] = {name = "temporary"}
local kept = {name = "kept"}
objects[2] = kept

collectgarbage()
print(objects[1])          --> nil (nothing else referred to that table)
print(objects[2].name)     --> kept
~~~

Only **objects** (tables, functions, userdata, threads) are removed. Numbers, booleans and strings are values, so they never disappear from a weak table.

### Use 1: memoisation caches
A cache that remembers results must not keep everything alive forever. With weak keys, an entry disappears when its key object is no longer used anywhere else.

~~~lua
local function memoize(f)
  local cache = setmetatable({}, {__mode = "k"})
  return function(obj)
    local r = cache[obj]
    if r == nil then
      r = f(obj)
      cache[obj] = r
    end
    return r
  end
end

local area = memoize(function(rect) return rect.w * rect.h end)
local r = {w = 3, h = 4}
print(area(r), area(r))   --> 12	12   (second call comes from the cache)
~~~

### Use 2: attaching extra data to objects
To store extra information about objects you do not own (for example, a debug name for each table), keep it in a weak-keyed table instead of adding fields to the objects.

### Ephemerons
A table with weak keys and strong values is an **ephemeron table** in Lua 5.2 and later: a value that refers back to its own key does not keep the key alive. This avoids a classic leak in caches.`,
        m: ['Expecting strings or numbers to be removed from a weak table. They are values, not collectable objects, so they stay.', 'Using a weak-valued table as the only owner of objects you still need. They can vanish at the next collection.', 'Expecting dead entries to vanish the moment the last reference goes. They are removed only when the collector runs, so a weak table can still hold them for a while.'],
        s: 'A weak table, created with «__mode = "k"», «"v"» or «"kv"», lets the GC remove entries whose key or value objects are unreachable elsewhere. Strings and numbers are never removed. Weak keys make memoisation caches and side tables that do not leak; weak-key tables are ephemerons in 5.2+.',
        p: {
          task: 'Create a weak-keyed table «labels» that stores a name for each object. Label two tables, drop one of them, run «collectgarbage()», and count how many labels remain using «pairs».',
          code: R`local labels = setmetatable({}, {__mode = "k"})
local a, b = {}, {}
labels[a] = "first"
labels[b] = "second"
b = nil
collectgarbage()
local n = 0
for _ in pairs(labels) do n = n + 1 end
print(n)   --> 1 (only a is still referenced)`
        },
        q: [
          {
            k: 'out',
            code: R`local cache = setmetatable({}, {__mode = "k"})
local key = {}
cache[key] = "data"
collectgarbage()
print(cache[key])`,
            o: ['data', 'nil', 'error', 'key'],
            a: 0,
            e: 'The local «key» still refers to the table, so the entry survives the collection.'
          },
          {
            k: 'out',
            code: R`local t = setmetatable({}, {__mode = "k"})
t[1] = "one"
collectgarbage()
print(t[1])`,
            o: ['one', 'nil', '1', 'error'],
            a: 0,
            e: 'Numbers are values, not collectable objects, so the entry is never removed.'
          },
          { k: 'mc', q: 'What does «__mode = "v"» do?', o: ['Makes the table\'s values weak references', 'Makes the table read-only', 'Makes values visible to C', 'Turns on verbose GC logging'], a: 0, e: '«"v"» means weak values; «"k"» means weak keys.' },
          { k: 'mc', q: 'Why are weak-keyed tables good for memoisation caches keyed by objects?', o: ['Entries disappear when the key object is no longer used elsewhere, so the cache cannot leak', 'They are faster to read', 'They sort their keys', 'They never call the GC'], a: 0, e: 'A strong cache would keep every key alive forever.' },
          { k: 'fill', q: 'Complete the metatable so the table has weak keys.', code: R`local seen = setmetatable({}, {___ = "k"})`, a: ['__mode'], e: 'The «__mode» field controls weakness.' },
          {
            k: 'bug',
            code: R`local registry = setmetatable({}, {__mode = "v"})
function registerPlayer(id, name)
  registry[id] = {name = name}
end
registerPlayer(1, "Ana")
collectgarbage()
print(registry[1].name)`,
            a: 1,
            e: 'The registry is the only owner of the player tables, but its values are weak, so they can be collected and «registry[1]» becomes nil. Use a normal (strong) table.',
            fix: 'local registry = {}'
          }
        ]
      },
      {
        t: 'The C API: embedding and extending Lua',
        b: R`
Lua was designed to live inside C programs. The **C API** is how a host program (a game engine, Redis, Neovim) talks to Lua, and how C libraries add new functions to Lua. Two directions:
- **Embedding**: C runs Lua code (scripts, config files).
- **Extending**: C provides functions that Lua code calls.

### The stack
All data passes through a virtual **stack** owned by a «lua_State». C pushes values, calls Lua, and reads results from the stack. Positive indices count from the bottom (1 is the first); **negative indices count from the top** (-1 is the top).

~~~c
#include <stdio.h>
#include <lua.h>
#include <lauxlib.h>
#include <lualib.h>

static int l_add(lua_State *L) {
  lua_Integer a = luaL_checkinteger(L, 1);   /* argument 1, or a clear error */
  lua_Integer b = luaL_checkinteger(L, 2);
  lua_pushinteger(L, a + b);                 /* push the result */
  return 1;                                  /* number of results */
}

int main(void) {
  lua_State *L = luaL_newstate();            /* a fresh Lua world */
  luaL_openlibs(L);                          /* load the standard libraries */
  lua_register(L, "add", l_add);             /* expose l_add as global add */
  if (luaL_dostring(L, "print(add(2, 3))") != LUA_OK) {
    fprintf(stderr, "%s\n", lua_tostring(L, -1));   /* the error message is on top */
  }
  lua_close(L);
  return 0;
}
~~~

Build with something like «cc main.c -llua -lm» (library names vary by system). The program prints 5.

### Writing a C module
A C module exports one function «luaopen_<name>» that returns a table. «require» finds the compiled library through «package.cpath».

~~~c
static const luaL_Reg funcs[] = { {"add", l_add}, {NULL, NULL} };
int luaopen_mylib(lua_State *L) {
  luaL_newlib(L, funcs);
  return 1;
}
~~~

~~~lua
local mylib = require("mylib")   -- finds mylib.so or mylib.dll via package.cpath
print(mylib.add(2, 3))           --> 5
~~~

### Lua as a configuration language
Lua's first job was configuration. A host can run a file and then read its globals with «lua_getglobal»:

~~~lua
-- config.lua, loaded by the host with luaL_dofile
width = 800
height = 600
title = "Checkmate"
fullscreen = width >= 1920   -- config files can compute values
~~~

### Other key ideas
- **Userdata** are blocks of C memory that Lua manages; they can have metatables, which is how «io» file handles work. «lua_newuserdatauv» creates one in 5.4.
- «lua_pcall» calls Lua in protected mode, catching errors instead of aborting.
- The **registry** and «luaL_ref» let C keep references to Lua values safely.`,
        m: ['Returning the wrong count from a C function. The return value must equal the number of results pushed; returning 0 means Lua sees nothing.', 'Forgetting that negative indices are relative to the top, and that every push changes what -1 refers to.', 'Calling Lua from C with «lua_call» in code that may fail. Errors then escape to the nearest protected call or abort the program; use «lua_pcall».'],
        s: 'The C API lets programs embed Lua (run scripts, read config) and extend it (add C functions). Values pass through a stack in a «lua_State»: -1 is the top. C functions read arguments with «luaL_check*», push results and return how many. C modules export «luaopen_name»; userdata wrap C memory; «lua_pcall» catches errors.',
        p: {
          task: 'If you have a C compiler and Lua\'s development headers, build the embedding example and add a second C function «l_twice» that doubles a number. Otherwise, write the Lua side: a config file the host could read, with computed values.',
          code: R`-- game_config.lua
board_size = 8
square_px = 64
window_px = board_size * square_px   -- 512
theme = "classic"`
        },
        q: [
          {
            k: 'out',
            code: R`print(type(io.stdout))`,
            o: ['userdata', 'table', 'file', 'thread'],
            a: 0,
            e: 'File handles are created in C as userdata with a metatable that provides methods such as «write».'
          },
          { k: 'mc', q: 'In the Lua C API, what does stack index -1 refer to?', o: ['The value on top of the stack', 'The first value pushed', 'An invalid position', 'The global table'], a: 0, e: 'Negative indices count down from the top; -1 is the most recently pushed value.' },
          { k: 'mc', q: 'What must a C function registered with Lua return?', o: ['The number of results it pushed on the stack', 'Always 0', 'A lua_State pointer', 'LUA_OK'], a: 0, e: 'Lua takes that many values from the top of the stack as the results.' },
          { k: 'mc', q: 'What is the name of the function a C module «mylib» must export for «require»?', o: ['«luaopen_mylib»', '«mylib_init»', '«lua_mylib»', '«main»'], a: 0, e: '«require» looks for «luaopen_» followed by the module name.' },
          { k: 'fill', q: 'Complete the line so the C function pushes an integer result.', code: R`___(L, a + b);`, a: ['lua_pushinteger'], e: '«lua_pushinteger» pushes an integer onto the stack.' },
          {
            k: 'bug',
            code: R`static int l_twice(lua_State *L) {
  lua_Number x = luaL_checknumber(L, 1);
  lua_pushnumber(L, x * 2);
  return 0;
}`,
            a: 4,
            e: 'The function pushes one result but returns 0, so Lua sees no results and the caller gets nil.',
            fix: '  return 1;'
          }
        ]
      },
      {
        t: 'LuaJIT and the FFI',
        b: R`
**LuaJIT** is a separate, extremely fast implementation of Lua written by Mike Pall. It contains a **tracing JIT compiler**: it watches which loops run often, records the path taken through them (a *trace*) and compiles that path to machine code. Hot numeric code can approach the speed of C.

### Where you meet LuaJIT
OpenResty (Nginx with Lua), the LÖVE game framework and Neovim all use LuaJIT. That is why so much real-world Lua is 5.1-flavoured.

### Language level
LuaJIT follows **Lua 5.1**, with some 5.2 extras (such as «goto»). Compared with Lua 5.4:
- No integer subtype: all numbers are doubles, «10 / 2» prints «5», and there is no «//».
- No bitwise operators: use the built-in «bit» module («bit.band», «bit.bor», «bit.lshift»).
- «unpack» is a global, there is no «utf8» library, «setfenv» replaces «_ENV», and there are no «<const>»/«<close>» attributes.

~~~lua
-- runs in LuaJIT only
local bit = require("bit")
print(bit.band(12, 10), bit.bor(12, 10), bit.lshift(1, 4))   --> 8	14	16

-- the same in Lua 5.4 with built-in operators
-- print(12 & 10, 12 | 10, 1 << 4)                           --> 8	14	16
~~~

### The FFI
LuaJIT's **FFI** (foreign function interface) lets Lua code declare C types and functions and use them directly, with no C glue code. JIT-compiled FFI calls are very cheap.

~~~lua
-- runs in LuaJIT only
local ffi = require("ffi")
ffi.cdef[[
int printf(const char *fmt, ...);
typedef struct { int x, y; } point_t;
]]

ffi.C.printf("Hello %s!\n", "world")        -- calls the C library's printf

local p = ffi.new("point_t", 3, 4)          -- a C struct
print(p.x + p.y)                            --> 7

local n = 1000
local arr = ffi.new("double[?]", n)         -- a zero-filled C array, indexed from 0
for i = 0, n - 1 do arr[i] = i * 0.5 end
print(arr[10])                              --> 5
~~~

### Performance tips for LuaJIT
- Keep hot loops simple and type-stable so the JIT can compile them.
- Some built-ins are "NYI" (not yet implemented in the JIT) and make traces abort; «luajit -jv» shows why a trace failed.
- FFI arrays and structs are much more compact than tables for large numeric data.
- FFI code is **unsafe**: an out-of-bounds index writes into random memory, exactly like C.

Lua 5.4 can use C libraries too, but through the C API (previous lesson) or third-party FFI modules, not a built-in FFI.`,
        m: ['Using Lua 5.4 features (integers, «//», «&», «utf8», «<close>») in code meant for LuaJIT, such as OpenResty or Neovim plugins.', 'Indexing FFI arrays from 1. They are C arrays and start at 0; going past the end corrupts memory instead of returning nil.', 'Assuming everything in LuaJIT is compiled. Some functions are not JIT-compiled and fall back to the interpreter.'],
        s: 'LuaJIT is a very fast Lua 5.1-compatible implementation with a tracing JIT, used by OpenResty, LÖVE and Neovim. It has no integers or bitwise operators (use the «bit» module) and no 5.3+ features. Its FFI declares C types and functions with «ffi.cdef» and uses them directly, fast but without safety checks.',
        p: {
          task: 'Write a function that works in both Lua 5.4 and LuaJIT: it should compute the bitwise AND of two numbers using «bit.band» when the «bit» module is available and a «load»-ed «a & b» expression otherwise. Test it with 12 and 10 (expected 8).',
          code: R`local function band(a, b)
  local ok, bit = pcall(require, "bit")
  if ok then return bit.band(a, b) end
  return load("local a, b = ... return a & b")(a, b)
end
print(band(12, 10))   --> 8`
        },
        q: [
          {
            k: 'out',
            code: R`print(7 // 2, 1 << 4)`,
            o: ['3\t16', '3.5\t16', '3\t5', '3\t8'],
            a: 0,
            e: 'In Lua 5.4, «7 // 2» is 3 and «1 << 4» shifts 1 left four times: 16. (LuaJIT would reject both operators.)'
          },
          { k: 'mc', q: 'Which Lua version is LuaJIT compatible with?', o: ['Lua 5.1 (plus some 5.2 extensions)', 'Lua 5.4', 'Lua 5.3', 'None; it is a different language'], a: 0, e: 'LuaJIT tracks Lua 5.1 semantics, which is why OpenResty and Neovim code is 5.1-style.' },
          { k: 'mc', q: 'How do you do bitwise AND in LuaJIT?', o: ['«bit.band(a, b)» from the bit module', '«a & b»', '«a and b»', '«math.band(a, b)»'], a: 0, e: 'LuaJIT has no 5.3 bitwise operators; its «bit» module provides them.' },
          { k: 'mc', q: 'What is the main purpose of LuaJIT\'s FFI?', o: ['Calling C functions and using C data types directly from Lua code, without writing C bindings', 'Running Lua code in a web browser', 'Formatting Lua source code', 'Connecting to databases'], a: 0, e: 'You declare C definitions with «ffi.cdef» and call them through «ffi.C» or a loaded library.' },
          { k: 'fill', q: 'Complete the line that loads LuaJIT\'s FFI library.', code: R`local ffi = ___("ffi")`, a: ['require'], e: 'The FFI is a built-in module loaded with «require("ffi")».' },
          {
            k: 'bug',
            code: R`local ffi = require("ffi")
local buf = ffi.new("int[?]", 3)
for i = 1, 3 do buf[i] = i end`,
            a: 3,
            e: 'FFI arrays are C arrays indexed 0 to 2. Writing «buf[3]» goes past the end and corrupts memory.',
            fix: 'for i = 0, 2 do buf[i] = i + 1 end'
          }
        ]
      },
      {
        t: 'Environments, _ENV and sandboxing',
        b: R`
### What is a global, really?
Since Lua 5.2, every free name «x» (one that is not a local) is compiled as «_ENV.x». «_ENV» is a hidden upvalue of every chunk, and it starts out as the global table «_G». If you declare your own local «_ENV», global names in that scope use **your** table:

~~~lua
local function f()
  local _ENV = {print = print, x = 42}
  print(x)          --> 42   (x means _ENV.x)
  y = 1             -- stored in the private table, not in _G
end
f()
print(y)            --> nil
~~~

### load with an environment
«load(code, name, mode, env)» compiles a string into a function. The fourth argument sets that chunk's «_ENV», so the code can only see what you give it. This is the basis of **sandboxing**: running untrusted code (player mods, user formulas, plugin scripts) safely.

~~~lua
local function runSandboxed(code)
  local env = {print = print, math = math, tostring = tostring}   -- a whitelist
  local chunk, err = load(code, "user code", "t", env)
  if not chunk then return false, err end
  return pcall(chunk)
end

print(runSandboxed("print(math.max(3, 7))"))
--> 7
--> true
print(runSandboxed("os.execute('rm -rf /')"))
--> false	[string "user code"]:1: attempt to index a nil value (global 'os')
~~~

### A sandbox checklist
- **Whitelist**, never blacklist: start from an empty table and add safe functions.
- Leave out «os», «io», «require», «load», «dofile», «debug», «collectgarbage», «setmetatable», «getmetatable» and «rawset» unless you understand the risks.
- Pass mode «"t"» so only text is accepted. Precompiled bytecode can be crafted to crash the VM.
- Give copies of shared library tables (for example a fresh table with the «math» functions) so the sandbox cannot replace functions the host uses.
- Limit **CPU** with a count hook («debug.sethook» from the host, which raises an error after N instructions) and **memory** with a custom allocator from C.

### In Lua 5.1 and LuaJIT
There is no «_ENV». You set a function's environment with «setfenv(f, env)», and «loadstring» compiles a string. Sandboxing ideas are the same.`,
        m: ['Blacklisting a few dangerous functions instead of whitelisting safe ones. It is easy to miss one, such as «load» or «debug».', 'Calling «load(code)» on untrusted code without an environment, which gives it full access to «_G», «os» and «io».', 'Passing the real «string» or «math» table into several sandboxes. Code in one can replace functions and affect the host or other sandboxes.'],
        s: 'Free names compile to «_ENV.name», and «_ENV» starts as «_G». A local «_ENV» or the env argument of «load(code, name, "t", env)» controls what code can see. Sandbox by whitelisting functions, refusing bytecode, copying shared tables and limiting CPU and memory from the host. Lua 5.1/LuaJIT use «setfenv» instead.',
        p: {
          task: 'Build a tiny formula evaluator for a spreadsheet: it accepts expressions like «"a * 2 + b"», runs them in a sandbox that exposes only «a», «b» and the «math» functions, and returns the result or an error message.',
          code: R`local function evaluate(expr, a, b)
  local env = {a = a, b = b, abs = math.abs, max = math.max, min = math.min}
  local f, err = load("return " .. expr, "formula", "t", env)
  if not f then return nil, err end
  local ok, result = pcall(f)
  if ok then return result else return nil, result end
end
print(evaluate("a * 2 + b", 3, 4))          --> 10
print(evaluate("max(a, b) - min(a, b)", 3, 9))   --> 6`
        },
        q: [
          {
            k: 'out',
            code: R`local env = {x = 5}
local f = load("return x * 2", "calc", "t", env)
print(f())`,
            o: ['10', 'nil', 'error', '5'],
            a: 0,
            e: 'The chunk\'s «_ENV» is «env», so «x» means «env.x», which is 5.'
          },
          {
            k: 'out',
            code: R`x = 1
do
  local _ENV = {print = print}
  print(x)
end`,
            o: ['nil', '1', 'error', 'x'],
            a: 0,
            e: 'Inside the block, «x» means «_ENV.x», and the new environment has no «x».'
          },
          { k: 'mc', q: 'What is the Lua 5.1 (and LuaJIT) way to change a function\'s environment?', o: ['«setfenv(f, env)»', '«local _ENV = env»', '«f.env = env»', '«debug.setenv(f)»'], a: 0, e: '«_ENV» replaced «setfenv» in Lua 5.2.' },
          { k: 'mc', q: 'Why pass mode «"t"» to «load» for untrusted code?', o: ['It accepts only source text, refusing crafted binary bytecode that could crash the VM', 'It makes the code run faster', 'It enables type checking', 'It turns on tracing'], a: 0, e: 'Lua does not verify bytecode, so malicious binary chunks are a real risk.' },
          { k: 'fill', q: 'Complete the call so the code runs with the «sandbox» table as its environment.', code: R`local sandbox = {print = print}
local f = load("print('hi')", "user", "t", ___)`, a: ['sandbox'], e: 'The fourth argument of «load» is the environment.' },
          {
            k: 'bug',
            code: R`local env = {}
local chunk = load("print('hello')", "greet", "t", env)
chunk()`,
            a: 1,
            e: 'The environment is empty, so «print» is nil inside the chunk and calling it fails. Whitelist the functions it needs.',
            fix: 'local env = {print = print}'
          }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'Why does «local insert = table.insert» speed up a hot loop?', o: ['It replaces a global lookup and a field lookup with a register access on every call', 'It compiles the function to machine code', 'It preallocates the table', 'It disables the garbage collector'], a: 0, e: 'Locals are the cheapest values to reach in Lua\'s register VM.' },
      {
        k: 'out',
        code: R`local parts = {}
for i = 1, 3 do parts[i] = ("x"):rep(i) end
print(table.concat(parts, "|"))`,
        o: ['x|xx|xxx', 'xxx|xx|x', 'x|x|x', 'xxxxxx'],
        a: 0,
        e: 'Each item repeats «x» i times, and the separator goes between items.'
      },
      { k: 'mc', q: 'Building a 1 MB string with «s = s .. piece» in a loop is slow mainly because…', o: ['each step copies the whole string built so far, giving quadratic work', 'the GC is disabled during loops', '«..» converts everything to numbers first', 'strings are limited in size'], a: 0, e: 'Use a table of pieces and «table.concat».' },
      {
        k: 'out',
        code: R`local t = {}
for i = 1, 5 do t[i] = i end
table.remove(t, 1)
print(t[1], #t)`,
        o: ['2\t4', '1\t4', 'nil\t5', '2\t5'],
        a: 0,
        e: 'Removing the first item shifts the rest down, so the table is {2, 3, 4, 5}.'
      },
      { k: 'mc', q: 'With «__mode = "v"», what may the garbage collector do?', o: ['Remove entries whose value is an object referenced nowhere else', 'Remove entries whose key is a string', 'Remove every entry at each collection', 'Make the table read-only'], a: 0, e: 'Weak values do not keep objects alive.' },
      {
        k: 'out',
        code: R`local x = 10
local f = load("return x")
print(f())`,
        o: ['nil', '10', 'x', 'error'],
        a: 0,
        e: 'Code compiled by «load» cannot see the caller\'s locals; it uses the global environment, where «x» is nil.'
      },
      { k: 'fill', q: 'Complete the C line that creates a new, empty Lua state.', code: R`lua_State *L = ___();`, a: ['luaL_newstate'], e: '«luaL_newstate» creates a state with the default allocator.' },
      {
        k: 'bug',
        code: R`local function safeRun(code)
  local env = {print = print}
  local f = load(code, "user", "t")
  return pcall(f)
end`,
        a: 3,
        e: 'Without the env argument, the untrusted code runs with full access to «_G», including «os» and «io».',
        fix: '  local f = load(code, "user", "t", env)'
      },
      { k: 'mc', q: 'What is LuaJIT\'s FFI used for?', o: ['Declaring C types and calling C functions directly from Lua code', 'Profiling memory', 'Formatting code', 'Sandboxing'], a: 0, e: '«ffi.cdef» declares C, and «ffi.C» or «ffi.load» gives access to functions.' },
      {
        k: 'out',
        code: R`collectgarbage("incremental")
print(collectgarbage("generational"))`,
        o: ['incremental', 'generational', 'true', '0'],
        a: 0,
        e: 'Switching modes returns the previous mode, which the first line set to incremental.'
      },
      { k: 'mc', q: 'Why should you keep «__gc» as a safety net rather than the main way to close a file?', o: ['The collector runs finalizers at an unpredictable time', '«__gc» is only called on exit', '«__gc» cannot access fields', 'It is deprecated in 5.4'], a: 0, e: 'Use «<close>» or explicit close calls for timely cleanup.' },
      { k: 'fill', q: 'Complete the line so free names inside the block use the «safe» table.', code: R`do
  local ___ = safe
  print("hello")
end`, a: ['_ENV'], e: 'A local named «_ENV» changes where global names are looked up.' },
      {
        k: 'bug',
        code: R`local buf = {}
for i = 1, 3 do
  buf[i] = i * 10
end
print("Values: " .. buf)`,
        a: 5,
        e: 'A table cannot be concatenated with a string. Join its items first.',
        fix: 'print("Values: " .. table.concat(buf, ", "))'
      },
      { k: 'mc', q: 'In the C API, how does a C function tell Lua how many values it returns?', o: ['By returning that number from the C function', 'By calling lua_setresults', 'Lua counts everything on the stack', 'It always returns one value'], a: 0, e: 'The integer return value says how many values from the top of the stack are results.' },
      {
        k: 'out',
        code: R`local env = {}
local f = load("y = 7", "set", "t", env)
f()
print(env.y, y)`,
        o: ['7\tnil', 'nil\t7', '7\t7', 'nil\tnil'],
        a: 0,
        e: 'The chunk\'s global assignment writes into «env», not into the real global table.'
      }
    ]
  });
})();
