/* Python — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('python', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Performance and profiling',
        b: R`
"Premature optimisation is the root of all evil" (Donald Knuth). First make it work, then **measure**, then make the slow part fast.

### Measure with timeit and cProfile
~~~python
import timeit

as_list = list(range(10_000))
as_set = set(as_list)
print("list:", timeit.timeit(lambda: 9_999 in as_list, number=1000))
print("set: ", timeit.timeit(lambda: 9_999 in as_set, number=1000))
~~~

For a whole program: «python -m cProfile -s cumtime main.py» shows which functions take the most time.

### Common wins
- Choose the right data structure (set/dict lookups instead of list scans).
- Use built-ins («sum», «min», «sorted», «"".join») — they run in C.
- Use **generators** to process data lazily without building huge lists:

~~~python
def knight_tours(n):
    for i in range(n):
        yield i * 8          # produced one at a time

print(sum(knight_tours(1_000_000)))  # never holds a million items in memory
print(sum(x * x for x in range(10))) # generator expression
~~~

- Cache repeated pure calculations with «functools.lru_cache».
- For heavy numeric work use NumPy, which runs vectorised C code.`,
        m: ['Optimising without measuring — you will speed up the wrong thing.', 'Building strings with «+=» in a big loop instead of «"".join(parts)».', 'Loading an entire huge file into memory when you could stream it line by line.'],
        s: 'Measure first (timeit, cProfile), then pick better data structures, built-ins, generators and caching.',
        q: [
          { k: 'mc', q: 'What does «yield» turn a function into?', o: ['A generator', 'A class', 'A thread', 'A decorator'], a: 0, e: 'Functions containing «yield» return a generator that produces values lazily.' },
          { k: 'mc', q: 'What should you do *before* optimising?', o: ['Profile to find the real bottleneck', 'Rewrite everything in C', 'Remove all comments', 'Add more threads'], a: 0, e: 'Measure first; intuition about slow code is often wrong.' },
          {
            k: 'fill',
            q: 'Fill the blank to cache results of a pure recursive function.',
            code: R`from functools import lru_cache

@___
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)`,
            a: ['lru_cache', 'lru_cache()', 'lru_cache(maxsize=None)'],
            e: '«@lru_cache» memoises results so each fib(n) is computed once.'
          },
          {
            k: 'out',
            code: R`def gen(n):
    for i in range(n):
        yield i * i

print(sum(gen(4)))`,
            o: ['14', '6', '16', '30'],
            a: 0,
            e: 'The generator yields 0, 1, 4 and 9, which add up to 14.'
          },
          {
            k: 'bug',
            code: R`squares = (n * n for n in range(4))
total = sum(squares)
count = len(list(squares))
print(total / count)`,
            a: 1,
            e: 'A generator can only be consumed once. After «sum», it is empty, so «count» is 0 and the division fails. Use a list when you need the values twice.',
            fix: 'squares = [n * n for n in range(4)]'
          }
        ],
        p: {
          task: 'Compare the speed of building a string with «+=» versus «"".join()» for 50,000 pieces using «timeit».',
          code: R`import timeit

def plus():
    s = ""
    for i in range(50_000):
        s += "x"
    return s

def join():
    return "".join("x" for _ in range(50_000))

print("+=  :", round(timeit.timeit(plus, number=5), 4))
print("join:", round(timeit.timeit(join, number=5), 4))`
        }
      },
      {
        t: 'The memory model: names, objects and garbage collection',
        b: R`
To reason about tricky bugs and memory use, you need Python's real model: **variables are names attached to objects**, not boxes that contain values. Assignment never copies; it just attaches another name.

~~~python
a = [1, 2]
b = a              # a second name for the same list
b.append(3)
print(a, a is b)   # [1, 2, 3] True

x = 10
y = x
y += 1             # ints are immutable: y is now attached to a new object
print(x, y)        # 10 11
~~~

«is» asks "the same object?" and «==» asks "equal values?". Use «is» for «None» checks («if result is None»). Do not use it to compare numbers or strings: whether equal ints share one object is an implementation detail.

### Passing arguments
Functions receive references to the caller's objects (sometimes called "call by sharing"). **Mutating** a passed object is visible outside; **rebinding** the parameter name is not.

~~~python
def add_move(moves, move):
    moves.append(move)        # mutates the caller's list

def shout(name):
    name = name.upper()       # rebinds the local name only
    return name

game = ["e4"]
add_move(game, "e5")
player = "ada"
shout(player)
print(game, player)           # ['e4', 'e5'] ada
~~~

### How memory is freed
CPython keeps a **reference count** on every object. When the count drops to zero — the last name or container reference disappears — the object is freed at once. «del x» removes a *name*, not necessarily the object. Objects that refer to each other in a loop (a **reference cycle**) never reach zero, so a separate **cycle garbage collector** («gc» module) finds and frees them from time to time.

~~~python
import gc

class Node:
    def __init__(self):
        self.other = None

a, b = Node(), Node()
a.other, b.other = b, a     # a reference cycle
del a, b                    # the counts never reach zero...
print(gc.collect() >= 2)    # ...but the cycle collector frees them: True
~~~

### Saving memory with __slots__
Each normal object carries a «__dict__» for its attributes. Declaring «__slots__» removes it, which saves memory when you create millions of small objects:

~~~python
import sys

class Plain:
    def __init__(self, f, r):
        self.f, self.r = f, r

class Slotted:
    __slots__ = ("f", "r")
    def __init__(self, f, r):
        self.f, self.r = f, r

print(hasattr(Plain(1, 2), "__dict__"), hasattr(Slotted(1, 2), "__dict__"))  # True False
print(sys.getsizeof([]) < sys.getsizeof([1, 2, 3]))                          # True
~~~`,
        m: ['Using «is» to compare numbers or strings; it checks identity, and results can differ between versions.', 'Assuming «b = a» copies a list or dict, then changing «b» and corrupting «a».', 'Using a mutable default argument such as «def f(history=[])»: the one list is created once and shared by every call.'],
        s: 'Names point to objects; assignment and argument passing share objects rather than copying. Mutating is visible everywhere, rebinding is local. CPython frees objects by reference counting, and the «gc» module collects cycles. «__slots__» trims per-object memory.',
        q: [
          {
            k: 'out',
            code: R`a = [1]
b = a
a = a + [2]
print(b)`,
            o: ['[1]', '[1, 2]', '[2]', 'Error'],
            a: 0,
            e: '«a + [2]» builds a new list and rebinds «a»; «b» still points to the original.'
          },
          {
            k: 'out',
            code: R`def f(items):
    items.append(0)

nums = [5]
f(nums)
f(nums)
print(nums)`,
            o: ['[5, 0, 0]', '[5]', '[5, 0]', '[0, 0]'],
            a: 0,
            e: 'The function mutates the very list the caller passed in, twice.'
          },
          { k: 'mc', q: 'How does CPython mainly decide when to free an object?', o: ['Reference counting, plus a cycle collector for reference loops', 'Only when the program ends', 'Every second, on a timer', 'Only when you call «del»'], a: 0, e: 'Objects are freed when their reference count hits zero; «gc» handles cycles.' },
          { k: 'fill', q: 'Fill the operator that is the recommended way to check for None.', code: 'if result ___ None:', a: ['is'], e: '«None» is a single object, so identity («is») is the right test.' },
          { k: 'mc', q: 'What does «__slots__» do?', o: ['Fixes the allowed attributes and removes the per-object «__dict__», saving memory', 'Makes a class run in parallel', 'Creates private methods', 'Adds a cache to every method'], a: 0, e: 'Slotted objects store attributes in fixed slots instead of a dict.' },
          {
            k: 'bug',
            code: R`original = ["e4", "e5"]
backup = original
original.append("Nf3")
print(len(backup))   # expected 2`,
            a: 2,
            e: '«backup» is just another name for the same list, so it also has three moves. Take a copy.',
            fix: 'backup = original.copy()'
          }
        ],
        p: {
          task: 'Predict, then check: which lines change «board» outside the function, and which do not?',
          code: R`def tweak(board):
    board[0] = "X"        # mutation
    board = ["new"]       # rebinding
    board.append("Y")     # mutates the NEW list only

board = ["a", "b"]
tweak(board)
print(board)              # ['X', 'b']`
        }
      },
      {
        t: 'Iterators and generators in depth',
        b: R`
A «for» loop works on anything **iterable**. Behind the scenes it calls «iter()» to get an **iterator**, then «next()» again and again until the iterator raises «StopIteration».

~~~python
moves = iter(["e4", "e5"])
print(next(moves))           # e4
print(next(moves))           # e5
print(next(moves, "end"))    # end  (a default instead of StopIteration)
~~~

### Generator pipelines
Generators produce values **lazily**, one at a time, so you can chain stages without building big lists in between — like an assembly line:

~~~python
def read_moves(text):
    for token in text.split():
        if not token.endswith("."):     # skip move numbers like "1."
            yield token

def captures(moves):
    for m in moves:
        if "x" in m:
            yield m

game = "1. e4 d5 2. exd5 Qxd5 3. Nc3"
print(list(captures(read_moves(game))))   # ['exd5', 'Qxd5']
~~~

### Infinite streams, itertools and yield from
A generator can even be endless; you take only what you need. «yield from» hands over to another generator, which is perfect for recursive structures.

~~~python
from itertools import count, islice, chain, takewhile

def squares():
    for n in count(1):                  # 1, 2, 3, ... for ever
        yield n * n

print(list(islice(squares(), 5)))                  # [1, 4, 9, 16, 25]
print(list(takewhile(lambda x: x < 50, squares())))  # [1, 4, 9, 16, 25, 36, 49]
print(list(chain("ab", [1, 2])))                   # ['a', 'b', 1, 2]

def walk(tree):
    for item in tree:
        if isinstance(item, list):
            yield from walk(item)
        else:
            yield item

print(list(walk([1, [2, [3]], 4])))                # [1, 2, 3, 4]
~~~

### Remember
- A generator runs only when asked, and pauses at each «yield».
- It can be used **once**. After it is exhausted, it yields nothing more.
- To make your own class iterable, give it an «__iter__» method — often simply a generator method.`,
        m: ['Looping over a generator twice and getting nothing the second time.', 'Writing «return value» where you meant «yield value», which ends the generator immediately.', 'Calling «len()» on a generator — it has no length until you turn it into a list.'],
        s: 'Iteration is «iter()» plus repeated «next()» until StopIteration. Generators yield lazily, chain into pipelines, can be infinite, and are single-use. «itertools» and «yield from» are the power tools.',
        q: [
          {
            k: 'out',
            code: R`g = (n for n in range(3))
print(sum(g), sum(g))`,
            o: ['3 0', '3 3', '0 3', '3 None'],
            a: 0,
            e: 'The first «sum» uses up the generator, so the second sees no values.'
          },
          {
            k: 'out',
            code: R`def gen():
    print("start")
    yield 1
    print("middle")
    yield 2

g = gen()
print(next(g))`,
            o: ['start\n1', 'start\n1\nmiddle\n2', '1', 'start\nmiddle\n1'],
            a: 0,
            e: 'The body runs only up to the first «yield»; it pauses there until the next «next()».'
          },
          { k: 'mc', q: 'What happens when you call «next()» on an exhausted iterator with no default?', o: ['It raises StopIteration', 'It returns None', 'It starts again from the beginning', 'It returns the last value again'], a: 0, e: 'StopIteration is how iterators say "no more values".' },
          { k: 'mc', q: 'What is the main advantage of a generator over building a list?', o: ['It produces values on demand, using little memory', 'It sorts the values', 'It can be indexed like a list', 'It runs in parallel'], a: 0, e: 'Lazy evaluation lets you process huge or infinite streams.' },
          {
            k: 'fill',
            q: 'Fill the word that delegates to the recursive generator.',
            code: R`def walk(tree):
    for item in tree:
        if isinstance(item, list):
            yield ___ walk(item)
        else:
            yield item`,
            a: ['from'],
            e: '«yield from» yields every value the inner generator produces.'
          },
          {
            k: 'bug',
            code: R`def evens(limit):
    for n in range(limit):
        if n % 2 == 0:
            return n

print(list(evens(10)))`,
            a: 4,
            e: '«return» ends the function with the single value 0, and «list(0)» fails. A generator needs «yield».',
            fix: '            yield n'
          }
        ],
        p: {
          task: 'Build a generator pipeline: read lines of a game score, keep only lines that mention a check («+»), and number them.',
          code: R`text = """Nf3 Nf6
Bb5+ c6
Qh5 g6
Qxf7+ Kd7"""

def lines(t):
    yield from t.splitlines()

def checks(rows):
    for r in rows:
        if "+" in r:
            yield r

for i, row in enumerate(checks(lines(text)), start=1):
    print(i, row)`
        }
      },
      {
        t: 'Concurrency: threads, processes and asyncio',
        b: R`
**Concurrency** means juggling several tasks at once. Python offers three tools:

- «threading» — best for waiting on I/O (network, disk).
- «multiprocessing» — best for CPU-heavy work on many cores.
- «asyncio» — best for thousands of I/O tasks in one thread.

Python's **GIL** (Global Interpreter Lock) lets only one thread run Python bytecode at a time, so threads do not speed up pure CPU work — use processes for that. (Python 3.13 added an experimental "free-threaded" build without the GIL.)

### asyncio
~~~python norun
import asyncio

async def fetch_game(game_id):
    await asyncio.sleep(1)          # pretend network wait
    return f"game {game_id}"

async def main():
    results = await asyncio.gather(*(fetch_game(i) for i in range(5)))
    print(results)                  # finishes in ~1 second, not 5

asyncio.run(main())
~~~

### Thread pools
~~~python norun
from concurrent.futures import ThreadPoolExecutor
import urllib.request

urls = ["https://example.com"] * 5
with ThreadPoolExecutor(max_workers=5) as pool:
    sizes = list(pool.map(lambda u: len(urllib.request.urlopen(u).read()), urls))
print(sizes)
~~~

(These examples are marked "no run" because the browser version of Python cannot start real threads.)

### Race conditions
When two threads change the same data, results can interleave unpredictably. Protect shared state with a «threading.Lock», or avoid sharing by passing messages through a «queue.Queue».`,
        m: ['Using threads to speed up CPU-bound maths — the GIL prevents it; use processes.', 'Calling a blocking function like «time.sleep()» inside async code, freezing the event loop. Use «await asyncio.sleep()».', 'Sharing mutable data between threads without a lock.'],
        s: 'Threads and asyncio shine for I/O waiting; multiprocessing for CPU work. Protect shared state with locks or queues.',
        q: [
          { k: 'mc', q: 'Which tool best speeds up CPU-heavy number crunching in standard Python?', o: ['multiprocessing', 'threading', 'asyncio', 'time.sleep'], a: 0, e: 'Separate processes each have their own interpreter and GIL.' },
          { k: 'mc', q: 'What does «await» do?', o: ['Pauses this coroutine until the awaited task finishes, letting others run', 'Blocks the whole program', 'Starts a new process', 'Creates a thread'], a: 0, e: 'await yields control to the event loop while waiting.' },
          {
            k: 'bug',
            code: R`import asyncio, time

async def tick():
    time.sleep(1)
    print("tick")`,
            a: 4,
            e: '«time.sleep» blocks the event loop. In async code use «await asyncio.sleep(1)».',
            fix: '    await asyncio.sleep(1)'
          },
          {
            k: 'fill',
            q: 'Fill the asyncio function that runs several coroutines concurrently and collects their results in order.',
            code: R`results = await asyncio.___(fetch(1), fetch(2), fetch(3))`,
            a: ['gather'],
            e: '«asyncio.gather» awaits them together and returns results in the order given.'
          },
          {
            k: 'out',
            code: R`import asyncio

async def double(x):
    await asyncio.sleep(0)
    return x * 2

async def main():
    print(await asyncio.gather(double(1), double(2), double(3)))

asyncio.run(main())`,
            o: ['[2, 4, 6]', '[6, 4, 2]', '12', '[1, 2, 3]'],
            a: 0,
            e: '«gather» returns the results in the same order as the coroutines were passed.'
          }
        ],
        p: { task: 'Study the asyncio example above. Predict how long «main()» takes with 5 tasks of 1 second each, and why. Then run it on your own computer to check.' }
      },
      {
        t: 'Closures and decorators in depth',
        b: R`
### Closures
A function defined inside another function can use the outer function's variables — even after the outer function has returned. The inner function "closes over" those variables, so it is called a **closure**. To *reassign* an outer variable, declare it «nonlocal».

~~~python
def make_counter():
    count = 0
    def increment():
        nonlocal count
        count += 1
        return count
    return increment

clicks = make_counter()
clicks()
clicks()
print(clicks())        # 3  (the closure remembered count)

def multiplier(n):
    return lambda x: x * n

double = multiplier(2)
print(double(21))      # 42
~~~

### Decorators with arguments
A decorator is a function that takes a function and returns a new one. To give the decorator its own arguments, add one more layer: a function that *builds* the decorator.

~~~python
import functools

def repeat(times):
    def decorator(fn):
        @functools.wraps(fn)            # keep the original name and docstring
        def wrapper(*args, **kwargs):
            result = None
            for _ in range(times):
                result = fn(*args, **kwargs)
            return result
        return wrapper
    return decorator

@repeat(3)
def shout(word):
    print(word.upper())

shout("check")          # CHECK, three times
print(shout.__name__)   # shout
~~~

Stacked decorators apply from the bottom up: «@a» above «@b» above «def f» means «f = a(b(f))».

### The late-binding trap
Closures look up variables when they *run*, not when they are created:

~~~python
funcs = [lambda: i for i in range(3)]
print([f() for f in funcs])      # [2, 2, 2]  (all see the final i)

funcs = [lambda i=i: i for i in range(3)]
print([f() for f in funcs])      # [0, 1, 2]  (a default argument captures each value)
~~~

Also useful: «functools.partial(fn, x)» pre-fills arguments, and «functools.cache» / «lru_cache» are decorators you already know.`,
        m: ['Forgetting «nonlocal» and getting UnboundLocalError when reassigning an outer variable.', 'Returning «wrapper()» (calling it) instead of «wrapper» from a decorator.', 'Dropping «functools.wraps», so the decorated function loses its name and docstring.'],
        s: 'Closures remember variables from the scope where they were created; «nonlocal» lets them reassign those variables. Decorators wrap functions, a third layer gives them arguments, «functools.wraps» preserves metadata, and stacked decorators apply bottom-up.',
        q: [
          {
            k: 'out',
            code: R`def outer():
    x = "closure"
    def inner():
        return x
    return inner

print(outer()())`,
            o: ['closure', 'x', '<function inner>', 'Error'],
            a: 0,
            e: '«outer()» returns «inner», which still sees «x»; the second «()» calls it.'
          },
          {
            k: 'out',
            code: R`def a(fn):
    return lambda: "a(" + fn() + ")"

def b(fn):
    return lambda: "b(" + fn() + ")"

@a
@b
def f():
    return "f"

print(f())`,
            o: ['a(b(f))', 'b(a(f))', 'f', 'a(f)b(f)'],
            a: 0,
            e: 'Decorators apply bottom-up: «f = a(b(f))».'
          },
          { k: 'mc', q: 'What does «nonlocal count» allow?', o: ['Reassigning «count» from the enclosing function', 'Creating a global variable', 'Making «count» read-only', 'Deleting «count»'], a: 0, e: 'Without it, assignment would create a new local name.' },
          {
            k: 'fill',
            q: 'Fill the helper that copies the wrapped function\'s name and docstring.',
            code: R`def log_calls(fn):
    @functools.___(fn)
    def wrapper(*args, **kwargs):
        return fn(*args, **kwargs)
    return wrapper`,
            a: ['wraps'],
            e: '«functools.wraps» copies «__name__», «__doc__» and more onto the wrapper.'
          },
          {
            k: 'bug',
            code: R`def shout(fn):
    def wrapper(*args):
        return fn(*args).upper()
    return wrapper()`,
            a: 4,
            e: 'The decorator must return the wrapper function itself, not the result of calling it.',
            fix: '    return wrapper'
          }
        ],
        p: {
          task: 'Write a decorator factory «@retry(times)» that calls a function again when it raises «ValueError», up to «times» attempts.',
          code: R`import functools

def retry(times):
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return fn(*args, **kwargs)
                except ValueError as e:
                    print(f"attempt {attempt} failed: {e}")
            raise ValueError("all attempts failed")
        return wrapper
    return decorator

calls = {"n": 0}

@retry(3)
def flaky():
    calls["n"] += 1
    if calls["n"] < 3:
        raise ValueError("not yet")
    return "success"

print(flaky())`
        }
      },
      {
        t: 'Context managers',
        b: R`
A **context manager** sets something up, lets your code run, and then *always* cleans up — even if an error happens. You have used one already: «with open(...) as f» closes the file. Locks, database transactions and temporary settings work the same way.

### Writing one as a class
The «with» statement calls «__enter__» at the start (its return value goes after «as») and «__exit__» at the end:

~~~python
class Board:
    def __enter__(self):
        print("set up the pieces")
        return self

    def __exit__(self, exc_type, exc, tb):
        print("put the pieces away")
        return False          # False: do not hide any exception

    def play(self, move):
        print("play", move)

with Board() as b:
    b.play("e4")
# set up the pieces
# play e4
# put the pieces away
~~~

If «__exit__» returns «True», an exception raised in the block is **suppressed**. Do that only on purpose.

### Writing one as a generator
«contextlib.contextmanager» turns a generator into a context manager: code before «yield» is the set-up, the yielded value goes after «as», and the «finally» part is the clean-up.

~~~python
from contextlib import contextmanager, suppress

@contextmanager
def tag(name):
    print(f"<{name}>")
    try:
        yield name
    finally:
        print(f"</{name}>")

with tag("game") as t:
    print("inside", t)
# <game>
# inside game
# </game>

with suppress(KeyError):      # a ready-made manager that ignores one exception type
    {}["missing"]
print("still running")
~~~

### More tools
- Several managers in one statement: «with open("a.txt") as a, open("b.txt") as b:».
- «contextlib.ExitStack» manages a changing number of resources.
- «threading.Lock()» is a context manager: «with lock:» acquires and releases it.`,
        m: ['Putting the clean-up after «yield» without «try / finally», so it is skipped when the block raises.', 'Returning «True» from «__exit__» by accident, which silently swallows every exception.', 'Opening resources with plain assignments and forgetting to close them on error paths.'],
        s: 'Context managers guarantee clean-up. Write them as classes with «__enter__»/«__exit__» or as generators with «@contextmanager» and «try / finally». «suppress», «ExitStack» and locks are handy built-ins.',
        q: [
          {
            k: 'out',
            code: R`class C:
    def __enter__(self):
        print("in")
        return self
    def __exit__(self, *args):
        print("out")

with C():
    print("body")`,
            o: ['in\nbody\nout', 'body', 'in\nout\nbody', 'body\nin\nout'],
            a: 0,
            e: '«__enter__» runs first, then the block, then «__exit__».'
          },
          {
            k: 'out',
            code: R`from contextlib import contextmanager

@contextmanager
def guard():
    try:
        yield
    finally:
        print("cleanup")

try:
    with guard():
        raise ValueError("boom")
except ValueError:
    print("caught")`,
            o: ['cleanup\ncaught', 'caught\ncleanup', 'caught', 'cleanup'],
            a: 0,
            e: 'The «finally» clean-up runs as the exception leaves the «with» block; then the outer handler catches it.'
          },
          { k: 'mc', q: 'What happens if «__exit__» returns True?', o: ['An exception raised in the block is suppressed', 'The block runs again', 'The program exits', 'Nothing special'], a: 0, e: 'A truthy return value tells Python the exception was handled.' },
          {
            k: 'fill',
            q: 'Fill the decorator that turns a generator into a context manager.',
            code: R`from contextlib import contextmanager

@___
def timer():
    yield`,
            a: ['contextmanager'],
            e: '«@contextmanager» wraps the generator so it works with «with».'
          },
          {
            k: 'bug',
            code: R`from contextlib import contextmanager

@contextmanager
def opened(path):
    f = open(path)
    return f`,
            a: 6,
            e: 'A «@contextmanager» function must be a generator: it hands the value out with «yield» (and closes after it).',
            fix: '    yield f'
          }
        ],
        p: {
          task: 'Write a context manager «temporarily(settings, key, value)» that changes a dict entry inside the block and always restores the old value.',
          code: R`from contextlib import contextmanager

@contextmanager
def temporarily(settings, key, value):
    old = settings[key]
    settings[key] = value
    try:
        yield settings
    finally:
        settings[key] = old

config = {"depth": 3}
with temporarily(config, "depth", 10):
    print("inside:", config["depth"])
print("after:", config["depth"])`
        }
      },
      {
        t: 'Design patterns and architecture',
        b: R`
**Design patterns** are proven solutions to common problems — like chess openings for code.

### Strategy (swap behaviour)
~~~python
def aggressive(moves): return max(moves, key=len)
def solid(moves):      return min(moves, key=len)

class Bot:
    def __init__(self, strategy):
        self.strategy = strategy
    def choose(self, moves):
        return self.strategy(moves)

print(Bot(aggressive).choose(["e4", "Nxf7+", "O-O"]))
print(Bot(solid).choose(["e4", "Nxf7+", "O-O"]))
~~~

### Decorator (wrap behaviour)
~~~python
import functools

def log_calls(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        print(f"→ {fn.__name__}{args}")
        return fn(*args, **kwargs)
    return wrapper

@log_calls
def capture(piece): return f"captured {piece}"

print(capture("rook"))
~~~

### Architecture: layers
Real projects separate concerns:
- **Domain** — pure rules (moves, ratings). No I/O.
- **Services** — use cases that coordinate the domain.
- **Adapters** — web routes, database, CLI.

Pass dependencies in (**dependency injection**) instead of creating them inside, so you can swap a real database for a fake one in tests.`,
        m: ['Forcing patterns where a simple function works — patterns are tools, not trophies.', 'Mixing database calls into business logic, making it impossible to test.', 'Forgetting «functools.wraps», which hides the wrapped function\'s name and docs.'],
        s: 'Strategy swaps behaviour, decorators wrap it, and layered architecture with dependency injection keeps code testable.',
        q: [
          {
            k: 'out',
            code: R`def twice(fn):
    def w(x): return fn(fn(x))
    return w

@twice
def inc(x): return x + 1

print(inc(5))`,
            o: ['7', '6', '10', '5'],
            a: 0,
            e: 'The decorator calls inc twice: 5 → 6 → 7.'
          },
          { k: 'mc', q: 'Why use dependency injection?', o: ['To swap real parts for fakes in tests', 'To make code run faster', 'To avoid writing functions', 'To use more memory'], a: 0, e: 'Passing dependencies in makes components replaceable and testable.' },
          { k: 'mc', q: 'Which layer should contain pure chess-rule logic?', o: ['Domain', 'Adapters', 'Database', 'HTTP routes'], a: 0, e: 'The domain holds pure business rules free of I/O.' },
          {
            k: 'fill',
            q: 'Fill the blank so this registry decorator records every handler it decorates.',
            code: R`handlers = []

def on_move(fn):
    handlers.___(fn)
    return fn`,
            a: ['append'],
            e: 'The decorator adds the function to the list and returns it unchanged — a simple observer/registry pattern.'
          },
          {
            k: 'bug',
            code: R`class Game:
    def __init__(self, store):
        self.store = store
    def save(self, moves):
        Database().write(moves)`,
            a: 5,
            e: 'The method ignores the injected store and builds its own database, so tests cannot swap in a fake (and «Database» may not even exist here).',
            fix: '        self.store.write(moves)'
          }
        ],
        p: {
          task: 'Write a decorator «@timed» that prints how long a function took (use «time.perf_counter()»).',
          code: R`import time, functools

def timed(fn):
    @functools.wraps(fn)
    def wrapper(*a, **k):
        start = time.perf_counter()
        result = fn(*a, **k)
        print(f"{fn.__name__} took {time.perf_counter() - start:.5f}s")
        return result
    return wrapper

@timed
def count(n): return sum(range(n))

print(count(1_000_000))`
        }
      },
      {
        t: 'Real debugging tools',
        b: R`
Beyond «print», professionals use tools that show *what really happened*.

### pdb from the command line
~~~bash
python -m pdb main.py          # start the program inside the debugger
python -X faulthandler main.py # print a traceback even on hard crashes
python -m cProfile -s cumtime main.py   # where does the time go?
~~~

Inside pdb: «b 42» sets a breakpoint at line 42, «c» continues, «n» and «s» step, «p expr» prints, «w» shows where you are in the call stack, «u» and «d» move up and down it. After a crash in the REPL, «import pdb; pdb.pm()» opens a **post-mortem** session at the point of failure.

### logging instead of print
Logging has **levels** (DEBUG, INFO, WARNING, ERROR, CRITICAL), names per module, and can be switched up or down without editing code.

~~~python
import logging

logging.basicConfig(level=logging.DEBUG, format="%(levelname)s:%(name)s:%(message)s", force=True)
log = logging.getLogger("engine")

def evaluate(position):
    log.debug("evaluating %s", position)
    if not position:
        log.error("empty position")
        return None
    return len(position)

evaluate("rnbqkbnr")
evaluate("")
# DEBUG:engine:evaluating rnbqkbnr
# DEBUG:engine:evaluating
# ERROR:engine:empty position
~~~

Pass values as arguments («"evaluating %s", position») rather than f-strings: the text is only built if the message is actually shown. Inside an «except» block, «log.exception("...")» records the full traceback.

### Capturing tracebacks and memory
~~~python
import traceback, tracemalloc

def risky():
    return 1 / 0

try:
    risky()
except ZeroDivisionError:
    text = traceback.format_exc()      # the full traceback as a string
    print(text.splitlines()[-1])       # ZeroDivisionError: division by zero

tracemalloc.start()
boards = [[0] * 64 for _ in range(10_000)]
current, peak = tracemalloc.get_traced_memory()
tracemalloc.stop()
print(peak > 1_000_000)                # True: more than a megabyte at peak
~~~

«tracemalloc» can also take snapshots and show which lines allocated the most memory — the way to hunt memory leaks. Editors (VS Code, PyCharm) wrap all of this in a visual debugger with conditional breakpoints and watch expressions.`,
        m: ['Leaving the root logger at the default WARNING level and wondering why DEBUG messages never appear.', 'Catching an exception and logging only «str(e)», losing the traceback — use «log.exception».', 'Guessing at memory problems instead of measuring with «tracemalloc».'],
        s: 'Run programs under «python -m pdb», use post-mortem debugging after crashes, log with levels and named loggers, capture tracebacks with «traceback», and measure memory with «tracemalloc».',
        q: [
          { k: 'mc', q: 'Which standard module helps you find which lines allocate the most memory?', o: ['tracemalloc', 'timeit', 'faulthandler', 'pickle'], a: 0, e: '«tracemalloc» traces memory allocations and can compare snapshots.' },
          {
            k: 'out',
            code: R`import logging
logging.basicConfig(level=logging.ERROR, format="%(levelname)s %(message)s", force=True)
logging.warning("w")
logging.error("e")
logging.critical("c")`,
            o: ['ERROR e\nCRITICAL c', 'WARNING w\nERROR e\nCRITICAL c', 'CRITICAL c', 'e\nc'],
            a: 0,
            e: 'With the level at ERROR, the WARNING is filtered out and higher levels are shown.'
          },
          { k: 'mc', q: 'What is post-mortem debugging?', o: ['Opening the debugger at the point where a program already crashed', 'Debugging after deleting the code', 'Running tests after release', 'Reading old log files only'], a: 0, e: '«pdb.pm()» lets you inspect the variables at the moment of the exception.' },
          { k: 'fill', q: 'Fill the function that gets (or creates) a named logger.', code: 'log = logging.___("engine")', a: ['getLogger'], e: '«logging.getLogger(name)» returns the logger for that name.' },
          {
            k: 'bug',
            code: R`import traceback
try:
    1 / 0
except ZeroDivisionError:
    print(traceback.format_exc)`,
            a: 5,
            e: 'The function is printed instead of called, so you see «<function format_exc ...>» rather than the traceback.',
            fix: '    print(traceback.format_exc())'
          }
        ],
        p: {
          task: 'Replace the prints in this function with a named logger: DEBUG for progress, WARNING for odd input. Then switch the level to WARNING and see the DEBUG lines disappear.',
          code: R`import logging

logging.basicConfig(level=logging.DEBUG, format="%(levelname)s %(message)s", force=True)
log = logging.getLogger("ratings")

def update(rating, delta):
    log.debug("updating %d by %d", rating, delta)
    if abs(delta) > 50:
        log.warning("unusually large change: %d", delta)
    return rating + delta

print(update(1500, 12))
print(update(1500, 80))`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'What is the GIL?', o: ['A lock letting one thread run Python bytecode at a time', 'A garbage collector', 'A package manager', 'A testing tool'], a: 0, e: 'The Global Interpreter Lock serialises bytecode execution in CPython.' },
      {
        k: 'out',
        code: R`g = (x * 2 for x in range(3))
print(next(g), next(g))`,
        o: ['0 2', '2 4', '0 1', '[0, 2, 4]'],
        a: 0,
        e: 'The generator yields 0, then 2, one value per «next()».'
      },
      { k: 'mc', q: 'What is «timeit» best used for?', o: ['Accurately timing small snippets by running them many times', 'Profiling memory', 'Scheduling tasks', 'Formatting dates'], a: 0, e: '«timeit» repeats code to get a reliable timing.' },
      { k: 'out', code: 'print(sum(x for x in range(5) if x % 2))', o: ['4', '6', '10', '9'], a: 0, e: 'The odd numbers 1 and 3 pass the filter: 1 + 3 = 4.' },
      {
        k: 'out',
        code: R`a = (1, [2])
a[1].append(3)
print(a)`,
        o: ['(1, [2, 3])', 'TypeError', '(1, [2])', '(1, 2, 3)'],
        a: 0,
        e: 'The tuple cannot change which objects it holds, but the list inside it is mutable.'
      },
      { k: 'mc', q: 'What does «del x» do?', o: ['Removes the name x; the object is freed only if nothing else refers to it', 'Always frees the object immediately', 'Deletes the variable\'s type', 'Clears the whole program\'s memory'], a: 0, e: '«del» removes a reference, lowering the reference count.' },
      {
        k: 'out',
        code: R`it = iter([1, 2, 3])
next(it)
print(list(it))`,
        o: ['[2, 3]', '[1, 2, 3]', '[3]', '[]'],
        a: 0,
        e: 'The first item was already consumed by «next».'
      },
      {
        k: 'fill',
        q: 'Fill the keyword that makes this function a generator.',
        code: R`def moves():
    ___ "e4"
    yield "e5"`,
        a: ['yield'],
        e: '«yield» produces a value and pauses the function.'
      },
      { k: 'mc', q: 'Which tool fits best for handling thousands of slow network requests in one thread?', o: ['asyncio', 'multiprocessing', 'a bigger for loop', 'tracemalloc'], a: 0, e: 'asyncio interleaves many waiting I/O tasks cheaply.' },
      {
        k: 'bug',
        code: R`import asyncio

async def main():
    return 42

print(main())`,
        a: 6,
        e: 'Calling a coroutine function only creates a coroutine object; it must be run by an event loop.',
        fix: 'print(asyncio.run(main()))'
      },
      {
        k: 'out',
        code: R`def multiplier(n):
    return lambda x: x * n

triple = multiplier(3)
print(triple(7))`,
        o: ['21', '10', '7', '3'],
        a: 0,
        e: 'The lambda closes over «n = 3», so 7 × 3 = 21.'
      },
      {
        k: 'out',
        code: R`from contextlib import suppress

with suppress(ZeroDivisionError):
    print("a")
    1 / 0
    print("b")
print("c")`,
        o: ['a\nc', 'a\nb\nc', 'c', 'a'],
        a: 0,
        e: 'The error stops the block after «a»; «suppress» swallows it and the program continues with «c».'
      },
      { k: 'mc', q: 'What is the Strategy pattern?', o: ['Passing in interchangeable behaviour (such as a function) so it can be swapped', 'Making one global object', 'Copying objects deeply', 'Splitting code into files'], a: 0, e: 'In Python a strategy is often just a function passed as an argument.' },
      { k: 'fill', q: 'Fill the call that begins tracking memory allocations.', code: R`import tracemalloc
tracemalloc.___()`, a: ['start'], e: '«tracemalloc.start()» begins tracing; «stop()» ends it.' },
      {
        k: 'bug',
        code: R`total = ""
for word in ["a", "b", "c"]:
    total.join(word)
print(total)   # expected abc`,
        a: 3,
        e: '«join» returns a new string and is called on the separator; here the result is thrown away and «total» stays empty.',
        fix: '    total += word'
      }
    ]
  });
})();
