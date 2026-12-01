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
          }
        ],
        p: { task: 'Study the asyncio example above. Predict how long «main()» takes with 5 tasks of 1 second each, and why. Then run it on your own computer to check.' }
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
          { k: 'mc', q: 'Which layer should contain pure chess-rule logic?', o: ['Domain', 'Adapters', 'Database', 'HTTP routes'], a: 0, e: 'The domain holds pure business rules free of I/O.' }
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
      }
    ]
  });
})();
