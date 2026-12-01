/* Python — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('python', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Lists, tuples, dictionaries and sets',
        b: R`
Python has four built-in **collections**:

~~~python
moves = ["e4", "e5", "Nf3"]          # list: ordered, changeable
moves.append("Nc6")
print(moves[-1], len(moves))         # Nc6 4

square = ("e", 4)                     # tuple: ordered, unchangeable
file, rank = square                   # unpacking

ratings = {"Ada": 2810, "Boris": 2765}  # dict: key -> value
ratings["Chen"] = 2742
for name, r in ratings.items():
    print(name, r)

captured = {"pawn", "pawn", "rook"}   # set: unique items
print(captured)                        # {'pawn', 'rook'} (order may vary)
~~~

### Comprehensions
A compact way to build collections:

~~~python
squares = [n * n for n in range(6)]          # [0, 1, 4, 9, 16, 25]
evens = [n for n in range(10) if n % 2 == 0]
lengths = {w: len(w) for w in ["rook", "queen"]}
print(squares, evens, lengths)
~~~

### Slicing
«moves[1:3]» gives items 1 and 2; «moves[::-1]» reverses the list.`,
        m: ['Reading a missing dict key with «d[key]» raises KeyError — use «d.get(key)» when it may be absent.', 'Trying to change a tuple: tuples are immutable.', 'Expecting a set to keep order or duplicates.'],
        s: 'Lists are ordered and mutable, tuples are fixed, dicts map keys to values, and sets hold unique items. Comprehensions build them in one line.',
        q: [
          {
            k: 'out',
            code: R`a = [3, 1, 2]
a.append(5)
print(a[1:3])`,
            o: ['[1, 2]', '[3, 1]', '[1, 2, 5]', '[2, 5]'],
            a: 0,
            e: 'After append the list is [3, 1, 2, 5]; slice 1:3 takes indexes 1 and 2.'
          },
          { k: 'mc', q: 'Which collection removes duplicates automatically?', o: ['set', 'list', 'tuple', 'dict values'], a: 0, e: 'A set stores each value only once.' },
          { k: 'fill', q: 'Fill in the blank to safely read a key that might be missing (returning None).', code: 'elo = ratings.___("Zed")', a: ['get'], e: '«dict.get(key)» returns None instead of raising KeyError.' },
          { k: 'out', code: 'print([n * 2 for n in range(5) if n % 2 == 1])', o: ['[2, 6]', '[1, 3]', '[0, 2, 4, 6, 8]', '[2, 6, 10]'], a: 0, e: 'Only the odd numbers 1 and 3 pass the filter, and each is doubled.' },
          {
            k: 'bug',
            code: R`square = ("e", 4)
square[1] = 5
print(square)`,
            a: 2,
            e: 'Tuples are immutable, so item assignment raises a TypeError. Build a new tuple instead.',
            fix: 'square = (square[0], 5)'
          }
        ],
        p: {
          task: 'Given a list of moves, build a dictionary that counts how many times each move appears.',
          code: R`moves = ["e4", "d4", "e4", "c4", "e4", "d4"]
counts = {}
for m in moves:
    counts[m] = counts.get(m, 0) + 1
print(counts)`
        }
      },
      {
        t: 'Nested data and copying',
        b: R`
Real data is rarely flat. A tournament has players; each player has a name, a rating and a list of scores. Python handles this by putting collections **inside** collections.

~~~python
tournament = {
    "name": "Spring Open",
    "players": [
        {"name": "Ada", "rating": 1850, "scores": [1, 0.5, 1]},
        {"name": "Boris", "rating": 1720, "scores": [0, 1, 1]},
    ],
}

print(tournament["players"][0]["name"])        # Ada
for p in tournament["players"]:
    print(p["name"], sum(p["scores"]))         # Ada 2.5 / Boris 2

best = max(tournament["players"], key=lambda p: p["rating"])
print(best["name"])                            # Ada
~~~

Read a chain of lookups from left to right: the dict, then its «"players"» list, then item 0, then its «"name"». The «lambda p: p["rating"]» is a tiny unnamed function that tells «max» what to compare.

### Copying nested data
A plain copy («list.copy()», «dict.copy()», «copy.copy()») is **shallow**: it makes a new outer container, but the inner lists are shared. «copy.deepcopy()» copies everything, all the way down.

~~~python
import copy

board = [["R", "N"], ["P", "P"]]
shallow = board.copy()
deep = copy.deepcopy(board)

board[1][0] = "."
print(shallow[1])   # ['.', 'P']  (inner list is shared)
print(deep[1])      # ['P', 'P']  (fully independent)
~~~

### The grid trap
Multiplying a list of lists repeats the *same* inner list. Build grids with a comprehension instead:

~~~python
bad = [[0] * 3] * 3
bad[0][0] = 9
print(bad)    # [[9, 0, 0], [9, 0, 0], [9, 0, 0]]

good = [[0] * 3 for _ in range(3)]
good[0][0] = 9
print(good)   # [[9, 0, 0], [0, 0, 0], [0, 0, 0]]
~~~`,
        m: ['Building a board with «[[None] * 8] * 8», which makes eight references to one row.', 'Using a shallow copy of nested data and then being surprised when changes leak back into the original.', 'Writing «player.name» for a dict — dicts use «player["name"]».'],
        s: 'Collections can hold collections. Read nested lookups left to right. Shallow copies share inner objects; «copy.deepcopy» does not. Build grids with a comprehension.',
        q: [
          {
            k: 'out',
            code: R`data = {"a": [1, 2], "b": [3]}
print(data["a"][1] + data["b"][0])`,
            o: ['5', '4', '3', 'Error'],
            a: 0,
            e: '«data["a"][1]» is 2 and «data["b"][0]» is 3.'
          },
          {
            k: 'out',
            code: R`rows = [[0] * 2] * 2
rows[1][1] = 5
print(rows)`,
            o: ['[[0, 5], [0, 5]]', '[[0, 0], [0, 5]]', '[[5, 5], [5, 5]]', '[[0, 5], [0, 0]]'],
            a: 0,
            e: 'Both rows are the same list object, so changing one changes "both".'
          },
          { k: 'mc', q: 'What is the difference between «copy.copy(x)» and «copy.deepcopy(x)»?', o: ['deepcopy also copies the objects nested inside; copy shares them', 'copy is slower', 'deepcopy only works on strings', 'There is no difference'], a: 0, e: 'A shallow copy duplicates only the outer container.' },
          {
            k: 'fill',
            q: 'Fill the function that makes a fully independent copy of a nested board.',
            code: R`import copy
backup = copy.___(board)`,
            a: ['deepcopy'],
            e: '«copy.deepcopy» recursively copies every nested object.'
          },
          {
            k: 'bug',
            code: R`players = [{"name": "Ada"}, {"name": "Boris"}]
for p in players:
    print(p.name)`,
            a: 3,
            e: 'Dict values are read with square brackets. «p.name» raises AttributeError.',
            fix: '    print(p["name"])'
          }
        ],
        p: {
          task: 'Given a list of game dicts, print each player\'s total score, then the name of the winner.',
          code: R`games = [
    {"white": "Ada", "black": "Boris", "result": "1-0"},
    {"white": "Boris", "black": "Chen", "result": "1/2-1/2"},
    {"white": "Chen", "black": "Ada", "result": "0-1"},
]
points = {}
for g in games:
    w, b = g["white"], g["black"]
    points.setdefault(w, 0)
    points.setdefault(b, 0)
    if g["result"] == "1-0":
        points[w] += 1
    elif g["result"] == "0-1":
        points[b] += 1
    else:
        points[w] += 0.5
        points[b] += 0.5
print(points)
print("Winner:", max(points, key=points.get))`
        }
      },
      {
        t: 'The collections module',
        b: R`
The standard library's «collections» module adds specialised containers that save you writing the same code again and again.

### Counter: counting things
~~~python
from collections import Counter

moves = ["e4", "d4", "e4", "c4", "e4", "d4"]
counts = Counter(moves)
print(counts["e4"])             # 3
print(counts["Nf3"])            # 0  (missing keys count as zero)
print(counts.most_common(2))    # [('e4', 3), ('d4', 2)]
print(Counter("checkmate")["e"])  # 2
~~~

### defaultdict: dicts with a starting value
A «defaultdict» creates a value automatically the first time you use a key. «defaultdict(list)» starts with an empty list, «defaultdict(int)» with 0.

~~~python
from collections import defaultdict

games = [("Ada", "Sicilian"), ("Boris", "French"), ("Chen", "Sicilian")]
by_opening = defaultdict(list)
for name, opening in games:
    by_opening[opening].append(name)     # no "if key not in dict" needed
print(dict(by_opening))   # {'Sicilian': ['Ada', 'Chen'], 'French': ['Boris']}
~~~

### deque and namedtuple
A **deque** ("deck") is a double-ended queue: adding or removing at *either* end is fast. With «maxlen» it keeps only the newest items. A **namedtuple** is a tuple whose fields have names.

~~~python
from collections import deque, namedtuple

history = deque(maxlen=3)          # remember only the last 3 moves
for m in ["e4", "e5", "Nf3", "Nc6"]:
    history.append(m)
print(list(history))               # ['e5', 'Nf3', 'Nc6']
history.appendleft("start")
print(history.popleft())           # start

Square = namedtuple("Square", ["file", "rank"])
sq = Square("e", 4)
print(sq.file, sq.rank)            # e 4
print(sq)                          # Square(file='e', rank=4)
~~~`,
        m: ['Using «list.pop(0)» as a queue on big lists — it is slow. A «deque» with «popleft()» is fast.', 'Trying to change a field of a namedtuple: it is immutable, so use «._replace()» to get a new one.', 'Forgetting that reading a missing key from a «defaultdict» quietly adds that key.'],
        s: '«Counter» counts, «defaultdict» supplies default values, «deque» is fast at both ends (and can keep only the last n items), and «namedtuple» gives tuple fields names.',
        q: [
          {
            k: 'out',
            code: R`from collections import Counter
print(Counter("banana").most_common(1))`,
            o: ["[('a', 3)]", "[('b', 1)]", "[('n', 2)]", "('a', 3)"],
            a: 0,
            e: '«a» appears three times, more than any other letter. «most_common» returns a list of pairs.'
          },
          {
            k: 'out',
            code: R`from collections import defaultdict
d = defaultdict(int)
for w in ["a", "b", "a"]:
    d[w] += 1
print(d["a"], d["z"])`,
            o: ['2 0', '2 None', '2 KeyError', '1 0'],
            a: 0,
            e: '«a» was counted twice. A missing key in «defaultdict(int)» starts at 0.'
          },
          { k: 'mc', q: 'When is a «deque» better than a list?', o: ['When you add or remove items at both ends', 'When you need to sort often', 'When you need key lookups', 'When items must be unique'], a: 0, e: 'Deques give fast appends and pops at the left and right ends.' },
          {
            k: 'fill',
            q: 'Fill the class that counts the items.',
            code: R`from collections import Counter
counts = ___("e4 e4 d4".split())
print(counts["e4"])   # 2`,
            a: ['Counter'],
            e: '«Counter(iterable)» counts how often each item appears.'
          },
          {
            k: 'bug',
            code: R`from collections import namedtuple
Point = namedtuple("Point", ["x", "y"])
p = Point(1, 2)
p.x = 5`,
            a: 4,
            e: 'Namedtuples are immutable, so setting a field raises AttributeError. «_replace» returns a changed copy.',
            fix: 'p = p._replace(x=5)'
          }
        ],
        p: {
          task: 'Use a «Counter» to find the three most common letters in a sentence (ignoring spaces).',
          code: R`from collections import Counter

sentence = "the knight forks the king and the queen"
letters = Counter(sentence.replace(" ", ""))
print(letters.most_common(3))`
        }
      },
      {
        t: 'Errors and exceptions',
        b: R`
When something goes wrong, Python **raises an exception**. If nobody handles it, the program stops and prints a *traceback*. You can catch exceptions with «try / except»:

~~~python
def parse_rating(text):
    try:
        return int(text)
    except ValueError:
        print(f"'{text}' is not a number")
        return None
    finally:
        print("parse attempted")   # always runs

print(parse_rating("1500"))
print(parse_rating("abc"))
~~~

### Raising your own
~~~python
def move_piece(square):
    if square not in ("a1", "e4", "h8"):
        raise ValueError(f"Illegal square: {square}")
    return f"Moved to {square}"

try:
    move_piece("z9")
except ValueError as err:
    print("Caught:", err)
~~~

### Common built-in exceptions
«ValueError» (right type, wrong value), «TypeError» (wrong type), «KeyError» (missing dict key), «IndexError» (list index out of range), «ZeroDivisionError», «FileNotFoundError».`,
        m: ['Catching everything with a bare «except:» hides real bugs. Catch specific exceptions.', 'Putting too much code inside «try», so you cannot tell what failed.', 'Silently ignoring errors with «pass».'],
        s: 'Use «try / except SpecificError» to recover, «finally» for clean-up, and «raise» to signal problems clearly.',
        q: [
          {
            k: 'out',
            code: R`try:
    print(10 / 0)
except ZeroDivisionError:
    print("no")
finally:
    print("done")`,
            o: ['no\ndone', 'done', 'no', 'Error'],
            a: 0,
            e: 'The division fails, the except block prints «no», and finally always prints «done».'
          },
          { k: 'mc', q: 'Which exception does «[1, 2][5]» raise?', o: ['IndexError', 'KeyError', 'ValueError', 'TypeError'], a: 0, e: 'Accessing a list position that does not exist raises IndexError.' },
          {
            k: 'bug',
            code: R`try:
    rating = int("12a")
except:
    pass
print(rating + 1)`,
            a: 3,
            e: 'The bare «except: pass» swallows the error, then «rating» is undefined on line 5. Catch «ValueError» and handle it properly.',
            fix: 'except ValueError:\n    rating = 0'
          },
          {
            k: 'fill',
            q: 'Fill the keyword that starts the handler.',
            code: R`try:
    n = int("x")
___ ValueError:
    n = 0`,
            a: ['except'],
            e: '«except» names the exception type to catch.'
          },
          {
            k: 'out',
            code: R`def check(n):
    if n < 0:
        raise ValueError("negative")
    return n

try:
    print(check(5))
    print(check(-1))
except ValueError as e:
    print("error:", e)`,
            o: ['5\nerror: negative', 'error: negative', '5\n-1', '5'],
            a: 0,
            e: 'The first call prints 5. The second raises, so control jumps to the «except» block, which prints the message.'
          }
        ],
        p: {
          task: 'Write «safe_divide(a, b)» that returns «a / b», or the string «"undefined"» when b is zero.',
          code: R`def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return "undefined"

print(safe_divide(9, 3), safe_divide(1, 0))`
        }
      },
      {
        t: 'Files and JSON',
        b: R`
Programs often save data in **files**. Always open files with «with»: it closes the file automatically, even if an error happens.

~~~python
# Write a file
with open("games.txt", "w") as f:
    f.write("1. e4 e5\n")
    f.write("2. Nf3 Nc6\n")

# Read it back, line by line
with open("games.txt") as f:
    for line in f:
        print(line.strip())
~~~

Modes: «"r"» read (default), «"w"» write (overwrites!), «"a"» append.

### JSON: saving structured data
~~~python
import json

player = {"name": "Ada", "rating": 1450, "openings": ["Sicilian", "Ruy Lopez"]}
with open("player.json", "w") as f:
    json.dump(player, f, indent=2)

with open("player.json") as f:
    loaded = json.load(f)
print(loaded["openings"][0])
~~~

### pathlib
The modern way to work with paths is «pathlib.Path»: «Path("data") / "games.txt"», «path.exists()», «path.read_text()».`,
        m: ['Opening with «"w"» when you meant «"a"» — you erase the old content.', 'Forgetting to close files (use «with»).', 'Not handling «FileNotFoundError» when a file might be missing.'],
        s: 'Use «with open(path, mode) as f» for files, «json.dump / json.load» for structured data, and «pathlib» for paths.',
        q: [
          { k: 'mc', q: 'Which mode adds to the end of a file without erasing it?', o: ['«"a"»', '«"w"»', '«"r"»', '«"x"»'], a: 0, e: '«a» means append.' },
          { k: 'mc', q: 'Why use «with open(...) as f:»?', o: ['It closes the file automatically', 'It makes reading faster', 'It encrypts the file', 'It is required for JSON only'], a: 0, e: 'The with statement guarantees the file is closed when the block ends.' },
          {
            k: 'fill',
            q: 'Fill the blank to turn a Python dict into a JSON file.',
            code: R`with open("p.json", "w") as f:
    json.___(data, f)`,
            a: ['dump'],
            e: '«json.dump» writes to a file; «json.dumps» returns a string.'
          },
          {
            k: 'out',
            code: R`import json
print(json.dumps({"a": [1, True, None]}))`,
            o: ['{"a": [1, true, null]}', "{'a': [1, True, None]}", '{"a": [1, True, None]}', '{a: [1, true, null]}'],
            a: 0,
            e: 'JSON uses double quotes, lowercase «true» and «null» instead of Python\'s «True» and «None».'
          },
          {
            k: 'bug',
            code: R`with open("log.txt", "w") as f:
    f.write("game 1\n")
with open("log.txt", "w") as f:
    f.write("game 2\n")
print(open("log.txt").read())`,
            a: 3,
            e: 'The second «"w"» wipes the file, so only «game 2» survives. Append mode keeps both lines.',
            fix: 'with open("log.txt", "a") as f:'
          }
        ],
        p: {
          task: 'Write three moves to a file, then read the file and print how many lines it has.',
          code: R`with open("moves.txt", "w") as f:
    f.write("e4\nNf3\nBb5\n")

with open("moves.txt") as f:
    lines = f.readlines()
print(len(lines), "moves saved")`
        }
      },
      {
        t: 'CSV and other data formats',
        b: R`
**CSV** (comma-separated values) is the simplest way to share tables: one row per line, values separated by commas. Spreadsheets can open and save it. Python's built-in «csv» module handles the tricky parts, such as values that contain commas.

### Writing and reading CSV files
Open CSV files with «newline=""», as the csv module recommends, so line endings are handled correctly.

~~~python
import csv

rows = [["name", "rating"], ["Ada", 1850], ["Boris", 1720]]
with open("players.csv", "w", newline="") as f:
    csv.writer(f).writerows(rows)

with open("players.csv", newline="") as f:
    for row in csv.reader(f):
        print(row)
# ['name', 'rating']
# ['Ada', '1850']      <- values come back as strings
# ['Boris', '1720']
~~~

### Rows as dictionaries
«csv.DictReader» uses the first line as the column names, so each row becomes a dict. «io.StringIO» lets you treat a string like a file — handy for examples and tests.

~~~python
import csv, io

text = "name,rating\nAda,1850\nBoris,1720\n"
total = 0
for row in csv.DictReader(io.StringIO(text)):
    rating = int(row["rating"])        # convert: CSV only knows text
    print(row["name"], rating)
    total += rating
print("Average:", total / 2)           # Average: 1785.0
~~~

### Other formats you will meet
- **JSON** — nested data, web APIs (module «json»).
- **TOML** — configuration files such as «pyproject.toml»; read them with «tomllib» (Python 3.11+).
- **XML** — older data exchange; «xml.etree.ElementTree».
- **SQLite** — a whole database in one file; module «sqlite3».
- Plain text — read lines and use «strip()» and «split()».

Always say which text encoding you mean when it matters: «open(path, encoding="utf-8")».`,
        m: ['Splitting CSV lines yourself with «split(",")», which breaks on quoted values like «"Carlsen, Magnus"».', 'Forgetting that every CSV value is a string — convert numbers with «int()» or «float()».', 'Leaving out «newline=""» when opening CSV files, which can produce blank lines between rows on Windows.'],
        s: 'Use the «csv» module (with «newline=""») to read and write tables, «DictReader» to get rows as dicts, and convert values from text. Know when to reach for JSON, TOML, XML or SQLite instead.',
        q: [
          { k: 'mc', q: 'What type are the values that «csv.reader» gives you?', o: ['Strings', 'Numbers where possible', 'Bytes', 'Tuples'], a: 0, e: 'CSV is plain text, so every value arrives as a string.' },
          {
            k: 'out',
            code: R`import csv, io
data = io.StringIO("a,b\n1,2\n")
rows = list(csv.reader(data))
print(len(rows), rows[1][0])`,
            o: ['2 1', '1 1', '2 a', '4 1'],
            a: 0,
            e: 'There are two rows, the header and «["1", "2"]». The first value of row 1 is «1».'
          },
          {
            k: 'out',
            code: R`import csv, io
line = io.StringIO('"Carlsen, Magnus",2830\n')
print(next(csv.reader(line))[0])`,
            o: ['Carlsen, Magnus', '"Carlsen', 'Carlsen', '2830'],
            a: 0,
            e: 'The csv module understands quotes, so the comma inside the name does not split the value.'
          },
          { k: 'fill', q: 'Fill the reader that gives each row as a dict keyed by the header.', code: 'for row in csv.___(f):', a: ['DictReader'], e: '«csv.DictReader» uses the first row as field names.' },
          {
            k: 'bug',
            code: R`import csv, io
f = io.StringIO("name,rating\nAda,1850\n")
for row in csv.DictReader(f):
    print(row["rating"] + 100)`,
            a: 4,
            e: 'CSV values are strings, so adding 100 raises a TypeError. Convert first.',
            fix: '    print(int(row["rating"]) + 100)'
          }
        ],
        p: {
          task: 'Write a CSV of three openings with how many games each was played, read it back with «DictReader», and print the most played opening.',
          code: R`import csv

with open("openings.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["opening", "games"])
    w.writerows([["Sicilian", 42], ["French", 17], ["Caro-Kann", 23]])

with open("openings.csv", newline="") as f:
    rows = list(csv.DictReader(f))
best = max(rows, key=lambda r: int(r["games"]))
print(best["opening"], best["games"])`
        }
      },
      {
        t: 'Imports and the standard library',
        b: R`
Python is famous for being "batteries included": it ships with a huge **standard library** of ready-made modules. You bring a module in with «import».

### Ways to import
~~~python
import math                      # use as math.sqrt
from statistics import mean      # use mean directly
import datetime as dt            # a shorter alias

print(math.sqrt(64), math.pi > 3)          # 8.0 True
print(mean([1850, 1720, 1990]))            # 1853.3333333333333
print(dt.date(2024, 4, 1).isoformat())     # 2024-04-01
~~~

Prefer «import module» or «from module import name». Avoid «from module import *»: it dumps every name into your file, and you can no longer tell where things came from.

### A quick tour
- «math», «statistics», «random» — numbers.
- «datetime» — dates and times; «time» — timing and sleeping.
- «os», «pathlib», «shutil» — files and folders; «sys» — the interpreter itself.
- «json», «csv», «sqlite3» — data formats.
- «itertools», «functools», «collections» — power tools for data.
- «re» — regular expressions (text patterns).

~~~python
import itertools, random, re, string

print(list(itertools.combinations("ABC", 2)))   # [('A', 'B'), ('A', 'C'), ('B', 'C')]
print(string.ascii_lowercase[:8])              # abcdefgh
print(re.findall(r"[a-h][1-8]", "Nf3 then Bb5"))  # ['f3', 'b5']

random.seed(42)                     # a fixed seed gives repeatable "random" numbers
print(random.randint(1, 6) in range(1, 7))     # True
~~~

### Exploring
In the REPL, «help(math)» shows documentation and «dir(math)» lists everything inside a module. The official docs at docs.python.org describe every module.`,
        m: ['Calling a function without its module prefix after «import math»: «sqrt(9)» is a NameError; write «math.sqrt(9)».', 'Using «from module import *», which hides where names come from and can overwrite your own.', 'Naming your own file after a standard module (for example «random.py»), which stops the real one from loading.'],
        s: '«import module», «from module import name» and «import module as alias» bring in code. The standard library covers maths, dates, files, data formats, text patterns and much more — explore it with «help()» and «dir()».',
        q: [
          { k: 'mc', q: 'What does «import numpy as np» do?', o: ['Imports the module and lets you refer to it as «np»', 'Installs numpy', 'Imports only a function called np', 'Renames the file on disk'], a: 0, e: '«as» creates an alias for the imported module.' },
          {
            k: 'out',
            code: R`import math
print(math.floor(3.7), math.ceil(3.2))`,
            o: ['3 4', '4 3', '3 3', '4 4'],
            a: 0,
            e: '«floor» rounds down, «ceil» rounds up.'
          },
          {
            k: 'out',
            code: R`from itertools import product
print(len(list(product("ab", repeat=2))))`,
            o: ['4', '2', '3', '6'],
            a: 0,
            e: 'All pairs from {a, b} with repetition: aa, ab, ba, bb.'
          },
          {
            k: 'fill',
            q: 'Fill the name to import.',
            code: R`from datetime import ___
print(date(2024, 1, 1).year)`,
            a: ['date'],
            e: '«from datetime import date» makes «date» available directly.'
          },
          {
            k: 'bug',
            code: R`import math
print(sqrt(81))`,
            a: 2,
            e: '«import math» only brings in the name «math». Use «math.sqrt» (or «from math import sqrt»).',
            fix: 'print(math.sqrt(81))'
          }
        ],
        p: {
          task: 'Use «itertools.combinations» to list every pairing for a four-player round robin, and print how many games that is.',
          code: R`import itertools

players = ["Ada", "Boris", "Chen", "Dana"]
pairings = list(itertools.combinations(players, 2))
for white, black in pairings:
    print(white, "vs", black)
print(len(pairings), "games")`
        }
      },
      {
        t: 'Debugging basics',
        b: R`
A **bug** is code that does something different from what you meant. **Debugging** is detective work: gather evidence, form a theory, test it.

### 1. Print the evidence
The quickest tool is a well-placed «print». An f-string with «=» prints both the expression and its value:

~~~python
def average(nums):
    total = sum(nums)
    print(f"{total=} {len(nums)=}")    # debug line: remove when done
    return total / len(nums)

print(average([3, 4, 5]))
# total=12 len(nums)=3
# 4.0
~~~

### 2. Assert what must be true
«assert condition, message» raises an «AssertionError» if the condition is false. It catches a wrong assumption close to where it happens.

~~~python
def apply_win(rating):
    new_rating = rating + 10
    assert new_rating > rating, "a win must raise the rating"
    return new_rating

print(apply_win(1500))   # 1510
~~~

### 3. Use a debugger
Calling «breakpoint()» pauses the program and opens **pdb**, Python's built-in debugger, in the terminal. Editors such as VS Code and PyCharm offer the same with clickable breakpoints.

~~~python norun
def score(results):
    total = 0
    for r in results:
        breakpoint()     # pauses here on every loop round
        total += r
    return total

score([1, 0.5, 1])
~~~

Useful pdb commands: «n» (next line), «s» (step into a call), «c» (continue), «p total» (print a value), «l» (list code), «q» (quit).

### Habits that find bugs faster
- **Reproduce** it reliably first, with the smallest input that fails.
- **Halve the search space**: check the value in the middle of the program, then in the half that is wrong.
- **Explain it out loud**, even to a rubber duck. Saying each step often reveals the mistake.
- Change **one thing at a time**, and write a test so the bug never comes back.`,
        m: ['Changing code at random hoping the bug disappears, instead of gathering evidence.', 'Leaving debug «print» lines or «breakpoint()» calls in finished code.', 'Using «assert» to check user input in real programs: asserts can be switched off with «python -O». Raise a proper exception instead.'],
        s: 'Reproduce the bug, print evidence (f"{x=}"), assert your assumptions, step through with «breakpoint()» and pdb, and narrow the search by halves.',
        q: [
          { k: 'mc', q: 'What does calling «breakpoint()» do?', o: ['Pauses the program and opens the debugger', 'Stops the program for ever', 'Deletes the current line', 'Prints all variables and continues'], a: 0, e: '«breakpoint()» starts pdb (by default) at that line.' },
          {
            k: 'out',
            code: R`x = 7
print(f"{x=}")`,
            o: ['x=7', '7', '{x=}', 'x = 7'],
            a: 0,
            e: 'The «=» specifier prints the expression text, an equals sign and the value.'
          },
          { k: 'mc', q: 'In pdb, which command runs the next line?', o: ['«n»', '«q»', '«l»', '«x»'], a: 0, e: '«n» (next) executes the current line and stops at the next one.' },
          { k: 'fill', q: 'Fill the keyword that stops with an error if the list is empty.', code: '___ len(moves) > 0, "no moves"', a: ['assert'], e: '«assert» raises AssertionError when its condition is false.' },
          {
            k: 'bug',
            code: R`def last_move(moves):
    return moves[len(moves)]
print(last_move(["e4", "e5"]))`,
            a: 2,
            e: 'The last valid index is «len(moves) - 1», so this raises IndexError. «moves[-1]» is simplest.',
            fix: '    return moves[-1]'
          }
        ],
        p: {
          task: 'This function should count the pawns in a position string, but it returns the wrong number. Add a debug print inside the loop, find the bug and fix it.',
          code: R`def count_pawns(position):
    count = 0
    for piece in position:
        # print(f"{piece=} {count=}")
        if piece == "P":
            count += 1
    return count

print(count_pawns("PPPPkqKQpp"))   # should be 6 (white and black pawns)`
        }
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`d = {"a": 1}
print(d.get("b", 0) + d["a"])`,
        o: ['1', '0', 'KeyError', 'None'],
        a: 0,
        e: '«get» returns the default 0 for the missing key; 0 + 1 = 1.'
      },
      { k: 'out', code: 'print([c.upper() for c in "nbr" if c != "b"])', o: ['[\'N\', \'R\']', '[\'N\', \'B\', \'R\']', '[\'n\', \'r\']', 'NR'], a: 0, e: 'The comprehension filters out «b» and uppercases the rest.' },
      {
        k: 'out',
        code: R`s = {3, 1, 3, 2}
print(len(s))`,
        o: ['3', '4', '2', '1'],
        a: 0,
        e: 'A set keeps one copy of each value: {1, 2, 3}.'
      },
      {
        k: 'out',
        code: R`t = (1, 2, 3)
a, *rest = t
print(rest)`,
        o: ['[2, 3]', '(2, 3)', '2', '[1, 2, 3]'],
        a: 0,
        e: 'The starred name collects the remaining items into a list.'
      },
      { k: 'mc', q: 'Why is «board = [[None] * 8] * 8» a problem?', o: ['All eight rows are the same list, so changing one changes them all', 'It creates only one square', 'None cannot be stored in lists', 'It is a syntax error'], a: 0, e: 'Multiplying the outer list repeats references to one row. Use a comprehension.' },
      {
        k: 'out',
        code: R`import copy
a = {"moves": ["e4"]}
b = copy.copy(a)
b["moves"].append("e5")
print(len(a["moves"]))`,
        o: ['2', '1', '0', 'Error'],
        a: 0,
        e: 'A shallow copy shares the inner list, so appending through «b» also changes «a».'
      },
      {
        k: 'out',
        code: R`from collections import deque
d = deque([1, 2, 3])
d.appendleft(0)
d.pop()
print(list(d))`,
        o: ['[0, 1, 2]', '[1, 2, 3]', '[0, 1, 2, 3]', '[1, 2]'],
        a: 0,
        e: '«appendleft(0)» gives [0, 1, 2, 3]; «pop()» removes 3 from the right.'
      },
      {
        k: 'fill',
        q: 'Fill the container that gives every new key an empty list.',
        code: R`from collections import defaultdict
by_colour = ___(list)`,
        a: ['defaultdict'],
        e: '«defaultdict(list)» calls «list()» to create a value for a missing key.'
      },
      { k: 'mc', q: 'When does a «finally» block run?', o: ['Always, whether or not an exception happened', 'Only when there was an exception', 'Only when there was no exception', 'Only if «raise» is used'], a: 0, e: '«finally» is for clean-up that must always happen.' },
      {
        k: 'bug',
        code: R`try:
    value = int("abc")
except TypeError:
    value = 0
print(value)`,
        a: 3,
        e: '«int("abc")» raises ValueError, not TypeError, so the handler does not catch it.',
        fix: 'except ValueError:'
      },
      { k: 'fill', q: 'Fill the function that turns a JSON string (not a file) into Python data.', code: 'data = json.___(text)', a: ['loads'], e: '«json.loads» parses a string; «json.load» reads from a file.' },
      { k: 'mc', q: 'Why use the csv module instead of «line.split(",")»?', o: ['It correctly handles quoted values that contain commas', 'It is the only way to open a file', 'It converts every value to int', 'split does not work on strings'], a: 0, e: 'Real CSV allows quoted fields such as «"Carlsen, Magnus"».' },
      {
        k: 'out',
        code: R`import statistics
print(statistics.median([5, 1, 3, 9]))`,
        o: ['4.0', '3', '5', '4.5'],
        a: 0,
        e: 'Sorted: 1, 3, 5, 9. With an even count, the median is the mean of the middle two: (3 + 5) / 2.'
      },
      { k: 'mc', q: 'A function returns a wrong total. What is a good first debugging step?', o: ['Reproduce it with a small input and print the intermediate values', 'Rewrite the whole program', 'Delete the function', 'Add more features first'], a: 0, e: 'Evidence from a small failing case narrows the bug quickly.' },
      {
        k: 'bug',
        code: R`import random
random.seed(1)
roll = random.randint(1, 6)
assert 1 <= roll <= 6
print("Rolled", roll + "!")`,
        a: 5,
        e: '«roll» is an int, so adding the string «"!"» raises a TypeError.',
        fix: 'print("Rolled", str(roll) + "!")'
      }
    ]
  });
})();
