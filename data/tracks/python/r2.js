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
          { k: 'fill', q: 'Fill in the blank to safely read a key that might be missing (returning None).', code: 'elo = ratings.___("Zed")', a: ['get'], e: '«dict.get(key)» returns None instead of raising KeyError.' }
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
      { k: 'out', code: 'print([c.upper() for c in "nbr" if c != "b"])', o: ['[\'N\', \'R\']', '[\'N\', \'B\', \'R\']', '[\'n\', \'r\']', 'NR'], a: 0, e: 'The comprehension filters out «b» and uppercases the rest.' }
    ]
  });
})();
