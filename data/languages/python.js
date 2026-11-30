/* Python — full track. Format documented in data/languages/README.md */
(function () {
  var R = String.raw;
  CC.registerTrack({
    id: 'python', name: 'Python', lang: 'python',
    ranks: [
      /* ============ ♙ PAWN ============ */
      { title: 'First moves', lessons: [
        { t: 'What is code? Your first program',
          b: R`
A **program** is a list of instructions for a computer, written in a language it can follow. Python reads your instructions from top to bottom, one line at a time — like a player making moves in order.

The «print()» function shows text on the screen. Text in quotes is called a **string**.

~~~python
print("Hello, World!")
print("Every grandmaster was once a pawn.")
# Lines starting with # are comments. Python ignores them.
print(2 + 3)   # numbers do not need quotes
~~~

Press **▶ Run** above to try it. The first run downloads Python into your browser, which takes a few seconds.

### Why Python?
Python is famous for being readable. There are no semicolons or curly braces — the code looks almost like English, which makes it the perfect opening for beginners.`,
          m: ["Forgetting the quotes around text: «print(Hello)» makes Python look for a variable called «Hello».", "Mixing quote types: «print(\"Hi')» is an error. Start and end with the same quote.", "Capital letters matter: «Print()» is not the same as «print()»."],
          s: "A program is a sequence of instructions. «print()» displays values, strings go in quotes, and «#» starts a comment.",
          q: [
            { k: 'out', code: R`print("e4")
print(1 + 1)`, o: ["e4\n2", "\"e4\"\n1 + 1", "e4 2", "Error"], a: 0, e: 'Each «print()» puts its value on a new line. «1 + 1» is calculated first, giving 2.' },
            { k: 'mc', q: 'What does Python do with a line that starts with «#»?', o: ['Ignores it — it is a comment', 'Prints it', 'Deletes the file', 'Makes it bold'], a: 0, e: 'Comments are notes for humans; Python skips them.' },
            { k: 'fill', q: 'Complete the line so it shows «Check!» on screen.', code: R`___("Check!")`, a: ['print'], e: '«print» is the built-in function that displays values.' }
          ],
          p: { task: 'Write a program that prints your name on one line and your favourite chess piece on the next.', code: R`print("Your name here")
print("Knight")` } },

        { t: 'Variables and data types',
          b: R`
A **variable** is a labelled box that stores a value. You create one with «=» (the *assignment* operator):

~~~python
player = "Ada"        # str  (text)
rating = 1450         # int  (whole number)
win_rate = 0.62       # float (decimal number)
is_champion = False   # bool (True or False)

print(player, rating)
print(type(rating))   # <class 'int'>
rating = rating + 25  # boxes can be refilled
print(rating)
~~~

### Naming rules
- Use letters, digits and underscores; do not start with a digit.
- Python style is «snake_case»: «best_move», not «BestMove».
- Names are case-sensitive: «Rating» and «rating» are different boxes.

### Converting types
«int("42")» turns text into a number, «str(42)» turns a number into text, and «float("3.5")» makes a decimal.`,
          m: ["Using «=» when you mean «==». One equals assigns; two equals compares.", "Adding text and numbers: «\"Rating: \" + 1450» is a TypeError. Use «str(1450)» or an f-string.", "Starting a name with a digit, like «1st_move»."],
          s: "Variables are named boxes. Core types are int, float, str and bool. «type()» tells you what is inside a box.",
          q: [
            { k: 'mc', q: 'Which value is a **float**?', o: ['«3.0»', '«3»', '«"3"»', '«True»'], a: 0, e: 'A decimal point makes a float. «"3"» is a string.' },
            { k: 'out', code: R`moves = 10
moves = moves + 5
print(moves)`, o: ['15', '10', '105', 'moves'], a: 0, e: 'The box first holds 10, then is refilled with 10 + 5.' },
            { k: 'bug', code: R`name = "Magnus"
age = 34
print(name + " is " + age)`, a: 3, e: 'You cannot add a str and an int. Convert first: «str(age)».', fix: 'print(name + " is " + str(age))' }
          ],
          p: { task: 'Create variables for a piece name and how many squares it can move. Print a sentence using both (hint: use «str()»).', code: R`piece = "rook"
squares = 14
print("A " + piece + " can reach " + str(squares) + " squares")` } },

        { t: 'Operators, strings and f-strings',
          b: R`
Python is a great calculator:

~~~python
print(7 + 2, 7 - 2, 7 * 2)   # 9 5 14
print(7 / 2)                 # 3.5  (true division always gives a float)
print(7 // 2)                # 3    (floor division)
print(7 % 2)                 # 1    (remainder)
print(2 ** 10)               # 1024 (power)
~~~

### Working with strings
~~~python
piece = "queen"
print(piece.upper())        # QUEEN
print(len(piece))           # 5
print(piece[0])             # q  (counting starts at 0!)
print("knight" * 2)         # knightknight

rating = 1500
print(f"My {piece} is worth 9 points and my rating is {rating}.")
~~~

An **f-string** (a string with «f» in front) lets you drop values inside «{}» — the cleanest way to build text.

To read what a user types, use «input()». It always returns a string:

~~~python norun
name = input("Your name? ")
age = int(input("Your age? "))
print(f"Welcome, {name}! In 10 years you will be {age + 10}.")
~~~`,
          m: ["Expecting «7 / 2» to be 3. In Python 3 it is 3.5 — use «//» for whole-number division.", "Forgetting the «f» in an f-string, which prints the braces literally.", "Doing maths on «input()» without converting it with «int()»."],
          s: "Arithmetic: + - * / // % **. Strings support «len()», indexing from 0, methods like «.upper()», and f-strings for formatting.",
          q: [
            { k: 'out', code: R`print(17 // 5, 17 % 5)`, o: ['3 2', '3.4 2', '3 3', '2 3'], a: 0, e: '5 goes into 17 three times (17 // 5 = 3) with 2 left over (17 % 5 = 2).' },
            { k: 'out', code: R`p = "bishop"
print(p[1])`, o: ['i', 'b', 's', 'Error'], a: 0, e: 'Indexes start at 0: b is 0, i is 1.' },
            { k: 'fill', q: 'Fill the blank so the program prints «Rating: 900».', code: R`r = 900
print(___"Rating: {r}")`, a: ['f'], e: 'The «f» prefix turns the string into an f-string so «{r}» is replaced.' }
          ],
          p: { task: 'A knight jumps 3 squares per move. Print how many squares it covers in 12 moves, and use an f-string to print the answer in a sentence.', code: R`moves = 12
total = moves * 3
print(f"After {moves} moves the knight travelled {total} squares.")` } }
      ], exam: [
        { k: 'mc', q: 'Which line correctly stores the text «e4» in a variable?', o: ['«move = "e4"»', '«"e4" = move»', '«move == "e4"»', '«move: e4»'], a: 0, e: 'The variable name goes on the left of a single «=».' },
        { k: 'out', code: R`x = "3"
y = 3
print(x * y)`, o: ['333', '9', 'Error', '33'], a: 0, e: 'Multiplying a string by an int repeats it: "3" three times.' }
      ]},

      /* ============ ♘ KNIGHT ============ */
      { title: 'Control the board', lessons: [
        { t: 'Making decisions with if',
          b: R`
Programs need to choose — just like you decide whether to capture or retreat. Python uses «if», «elif» (else-if) and «else»:

~~~python
rating = 1350

if rating >= 2000:
    print("Expert")
elif rating >= 1200:
    print("Club player")
else:
    print("Beginner")
~~~

The indented lines (4 spaces) belong to the condition above them. Python uses **indentation** instead of curly braces.

### Comparisons and logic
«==» equal, «!=» not equal, «<», «>», «<=», «>=». Combine them with «and», «or», «not»:

~~~python
has_queen = True
moves_left = 3
if has_queen and moves_left > 0:
    print("Keep attacking!")
if not has_queen:
    print("Play carefully.")
~~~`,
          m: ["Forgetting the colon «:» at the end of an «if» line.", "Wrong indentation — every line in a block needs the same number of spaces.", "Writing «if x = 5:» instead of «if x == 5:»."],
          s: "«if / elif / else» choose which block runs. Conditions use comparison operators and «and / or / not». Indentation defines blocks.",
          q: [
            { k: 'out', code: R`score = 7
if score > 5:
    print("win")
elif score > 3:
    print("draw")
else:
    print("loss")`, o: ['win', 'draw', 'win\ndraw', 'loss'], a: 0, e: 'Only the first true branch runs. 7 > 5, so the others are skipped.' },
            { k: 'mc', q: 'What is «True and False»?', o: ['False', 'True', 'None', 'Error'], a: 0, e: '«and» needs both sides to be True.' },
            { k: 'bug', code: R`moves = 0
if moves == 0
    print("Stalemate?")`, a: 2, e: 'An «if» line must end with a colon.', fix: 'if moves == 0:' }
          ],
          p: { task: 'Set a variable «material» (your points minus your opponent\'s). Print «Winning», «Equal» or «Losing» depending on whether it is positive, zero or negative.', code: R`material = 3
if material > 0:
    print("Winning")
elif material == 0:
    print("Equal")
else:
    print("Losing")` } },

        { t: 'Loops: for and while',
          b: R`
A **loop** repeats code. The «for» loop walks through a sequence:

~~~python
for piece in ["pawn", "knight", "bishop"]:
    print("I can move a", piece)

for i in range(3):         # 0, 1, 2
    print("Move", i + 1)

for n in range(2, 10, 3):  # start 2, stop before 10, step 3
    print(n)               # 2, 5, 8
~~~

A «while» loop keeps going *while* a condition is true:

~~~python
clock = 5
while clock > 0:
    print(clock, "seconds left")
    clock -= 1
print("Flag fell!")
~~~

«break» leaves the loop immediately; «continue» skips to the next round:

~~~python
for square in range(1, 9):
    if square == 3:
        continue     # skip 3
    if square == 6:
        break        # stop at 6
    print(square)    # 1 2 4 5
~~~`,
          m: ["Infinite while loops: forgetting to change the variable the condition checks.", "Off-by-one: «range(5)» gives 0–4, not 1–5.", "Changing a list while looping over it."],
          s: "«for» loops over sequences and «range()»; «while» repeats while a condition holds; «break» exits and «continue» skips.",
          q: [
            { k: 'out', code: R`for i in range(1, 4):
    print(i * i)`, o: ['1\n4\n9', '1\n4\n9\n16', '0\n1\n4', '1 4 9'], a: 0, e: '«range(1, 4)» is 1, 2, 3 — their squares are 1, 4, 9 on separate lines.' },
            { k: 'mc', q: 'How many times does «for x in range(10):» run?', o: ['10', '9', '11', 'Forever'], a: 0, e: 'range(10) gives 0 through 9: ten values.' },
            { k: 'fill', q: 'Complete the loop so it stops completely when it finds the king.', code: R`for p in ["pawn", "king", "rook"]:
    if p == "king":
        ___`, a: ['break'], e: '«break» exits the loop.' }
          ],
          p: { task: 'Print the 8 squares of the first rank: a1, b1, … h1 — use a «for» loop over the string «"abcdefgh"».', code: R`for file in "abcdefgh":
    print(file + "1")` } },

        { t: 'Functions: reusable moves',
          b: R`
A **function** is a named, reusable block of code. Define it with «def», give it **parameters**, and send back a result with «return»:

~~~python
def piece_value(piece):
    values = {"pawn": 1, "knight": 3, "bishop": 3, "rook": 5, "queen": 9}
    return values.get(piece, 0)

print(piece_value("rook"))    # 5
total = piece_value("queen") + piece_value("pawn")
print(total)                  # 10
~~~

### Default and keyword arguments
~~~python
def greet(name, title="Player"):
    return f"Welcome, {title} {name}!"

print(greet("Ada"))                  # Welcome, Player Ada!
print(greet("Ada", title="GM"))      # Welcome, GM Ada!
~~~

### Scope
Variables created inside a function are **local** — they disappear when the function ends. This keeps functions independent, like pieces that only move on their own turn.`,
          m: ["Forgetting «return» — the function then gives back «None».", "Calling a function before defining it in the file.", "Using a mutable default like «def f(x=[])» — the same list is shared between calls."],
          s: "Use «def» to create functions, «return» to send back a value, defaults for optional parameters, and remember that local variables stay inside.",
          q: [
            { k: 'out', code: R`def add(a, b=10):
    return a + b

print(add(5), add(5, 1))`, o: ['15 6', '15 15', '6 6', 'Error'], a: 0, e: 'The first call uses the default b=10; the second passes b=1.' },
            { k: 'out', code: R`def f():
    x = 1

print(f())`, o: ['None', '1', 'x', 'Error'], a: 0, e: 'A function without «return» returns «None».' },
            { k: 'bug', code: R`def square(n):
    result = n * n

print(square(4))`, a: 2, e: 'The value is computed but never returned.', fix: '    return n * n' }
          ],
          p: { task: 'Write «is_light_square(file, rank)» that returns True when a square is light. Hint: on a chessboard, a1 is dark; a square is light when «(file + rank)» is odd (with a=1).', code: R`def is_light_square(file, rank):
    return (file + rank) % 2 == 1

print(is_light_square(1, 1))  # a1 -> False (dark)
print(is_light_square(8, 1))  # h1 -> True (light)` } }
      ], exam: [
        { k: 'out', code: R`total = 0
for n in range(5):
    if n % 2 == 0:
        total += n
print(total)`, o: ['6', '10', '4', '9'], a: 0, e: 'Even numbers in 0–4 are 0, 2, 4. Their sum is 6.' },
        { k: 'mc', q: 'Which keyword skips the rest of the current loop round?', o: ['«continue»', '«break»', '«pass»', '«return»'], a: 0, e: '«continue» jumps to the next iteration; «break» leaves the loop.' }
      ]},

      /* ============ ♗ BISHOP ============ */
      { title: 'Long diagonals', lessons: [
        { t: 'Lists, tuples, dictionaries and sets',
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
          m: ["Reading a missing dict key with «d[key]» raises KeyError — use «d.get(key)» when it may be absent.", "Trying to change a tuple: tuples are immutable.", "Expecting a set to keep order or duplicates."],
          s: "Lists are ordered and mutable, tuples are fixed, dicts map keys to values, and sets hold unique items. Comprehensions build them in one line.",
          q: [
            { k: 'out', code: R`a = [3, 1, 2]
a.append(5)
print(a[1:3])`, o: ['[1, 2]', '[3, 1]', '[1, 2, 5]', '[2, 5]'], a: 0, e: 'After append the list is [3, 1, 2, 5]; slice 1:3 takes indexes 1 and 2.' },
            { k: 'mc', q: 'Which collection removes duplicates automatically?', o: ['set', 'list', 'tuple', 'dict values'], a: 0, e: 'A set stores each value only once.' },
            { k: 'fill', q: 'Fill in the blank to safely read a key that might be missing (returning None).', code: R`elo = ratings.___("Zed")`, a: ['get'], e: '«dict.get(key)» returns None instead of raising KeyError.' }
          ],
          p: { task: 'Given a list of moves, build a dictionary that counts how many times each move appears.', code: R`moves = ["e4", "d4", "e4", "c4", "e4", "d4"]
counts = {}
for m in moves:
    counts[m] = counts.get(m, 0) + 1
print(counts)` } },

        { t: 'Errors and exceptions',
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
          m: ["Catching everything with a bare «except:» hides real bugs. Catch specific exceptions.", "Putting too much code inside «try», so you cannot tell what failed.", "Silently ignoring errors with «pass»."],
          s: "Use «try / except SpecificError» to recover, «finally» for clean-up, and «raise» to signal problems clearly.",
          q: [
            { k: 'out', code: R`try:
    print(10 / 0)
except ZeroDivisionError:
    print("no")
finally:
    print("done")`, o: ['no\ndone', 'done', 'no', 'Error'], a: 0, e: 'The division fails, the except block prints «no», and finally always prints «done».' },
            { k: 'mc', q: 'Which exception does «[1, 2][5]» raise?', o: ['IndexError', 'KeyError', 'ValueError', 'TypeError'], a: 0, e: 'Accessing a list position that does not exist raises IndexError.' },
            { k: 'bug', code: R`try:
    rating = int("12a")
except:
    pass
print(rating + 1)`, a: 3, e: 'The bare «except: pass» swallows the error, then «rating» is undefined on line 5. Catch «ValueError» and handle it properly.', fix: 'except ValueError:\n    rating = 0' }
          ],
          p: { task: 'Write «safe_divide(a, b)» that returns «a / b», or the string «"undefined"» when b is zero.', code: R`def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return "undefined"

print(safe_divide(9, 3), safe_divide(1, 0))` } },

        { t: 'Files and JSON',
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
          m: ["Opening with «\"w\"» when you meant «\"a\"» — you erase the old content.", "Forgetting to close files (use «with»).", "Not handling «FileNotFoundError» when a file might be missing."],
          s: "Use «with open(path, mode) as f» for files, «json.dump / json.load» for structured data, and «pathlib» for paths.",
          q: [
            { k: 'mc', q: 'Which mode adds to the end of a file without erasing it?', o: ['«"a"»', '«"w"»', '«"r"»', '«"x"»'], a: 0, e: '«a» means append.' },
            { k: 'mc', q: 'Why use «with open(...) as f:»?', o: ['It closes the file automatically', 'It makes reading faster', 'It encrypts the file', 'It is required for JSON only'], a: 0, e: 'The with statement guarantees the file is closed when the block ends.' },
            { k: 'fill', q: 'Fill the blank to turn a Python dict into a JSON file.', code: R`with open("p.json", "w") as f:
    json.___(data, f)`, a: ['dump'], e: '«json.dump» writes to a file; «json.dumps» returns a string.' }
          ],
          p: { task: 'Write three moves to a file, then read the file and print how many lines it has.', code: R`with open("moves.txt", "w") as f:
    f.write("e4\nNf3\nBb5\n")

with open("moves.txt") as f:
    lines = f.readlines()
print(len(lines), "moves saved")` } }
      ], exam: [
        { k: 'out', code: R`d = {"a": 1}
print(d.get("b", 0) + d["a"])`, o: ['1', '0', 'KeyError', 'None'], a: 0, e: '«get» returns the default 0 for the missing key; 0 + 1 = 1.' },
        { k: 'out', code: R`print([c.upper() for c in "nbr" if c != "b"])`, o: ["['N', 'R']", "['N', 'B', 'R']", "['n', 'r']", 'NR'], a: 0, e: 'The comprehension filters out «b» and uppercases the rest.' }
      ]},

      /* ============ ♖ ROOK ============ */
      { title: 'Open files', lessons: [
        { t: 'Classes and objects',
          b: R`
**Object-oriented programming (OOP)** groups data and behaviour together. A **class** is a blueprint; an **object** is a thing built from it.

~~~python
class Piece:
    def __init__(self, name, value):
        self.name = name        # attributes
        self.value = value

    def describe(self):         # method
        return f"{self.name} ({self.value})"

class Queen(Piece):             # inheritance
    def __init__(self):
        super().__init__("Queen", 9)

    def describe(self):         # overriding
        return "♛ " + super().describe()

pieces = [Piece("Rook", 5), Queen()]
for p in pieces:
    print(p.describe())         # polymorphism
~~~

«self» is the object itself; «__init__» runs when you create one.

### Dataclasses
For classes that mostly hold data, «@dataclass» writes «__init__» and «__repr__» for you:

~~~python
from dataclasses import dataclass

@dataclass
class Move:
    piece: str
    to: str
    capture: bool = False

m = Move("N", "f3")
print(m)   # Move(piece='N', to='f3', capture=False)
~~~`,
          m: ["Forgetting «self» as the first method parameter.", "Using inheritance when composition (an object holding another) is simpler.", "Mutating class-level lists shared by all instances."],
          s: "Classes bundle data and methods; «__init__» builds objects; subclasses inherit and override; «@dataclass» removes boilerplate.",
          q: [
            { k: 'out', code: R`class Pawn:
    def __init__(self):
        self.moves = 0
    def advance(self):
        self.moves += 1
        return self

p = Pawn().advance().advance()
print(p.moves)`, o: ['2', '1', '0', 'Error'], a: 0, e: 'Each advance adds 1 and returns the same object, so calls can be chained.' },
            { k: 'mc', q: 'What does «super().__init__(...)» do?', o: ['Calls the parent class constructor', 'Creates a superclass', 'Deletes the object', 'Makes the class faster'], a: 0, e: 'It runs the parent\'s «__init__» so inherited attributes get set.' },
            { k: 'bug', code: R`class King:
    def __init__(self, color):
        self.color = color
    def describe():
        return "King " + self.color`, a: 4, e: 'Methods need «self» as their first parameter.', fix: '    def describe(self):' }
          ],
          p: { task: 'Create a «Player» class with a name and rating, and a method «win()» that adds 10 to the rating.', code: R`class Player:
    def __init__(self, name, rating=800):
        self.name = name
        self.rating = rating

    def win(self):
        self.rating += 10

ada = Player("Ada")
ada.win(); ada.win()
print(ada.name, ada.rating)` } },

        { t: 'Modules, packages and testing',
          b: R`
As programs grow, split them into **modules** (files) and **packages** (folders of modules).

~~~python norun
# chess/board.py
def empty_board():
    return [[None] * 8 for _ in range(8)]

# main.py
from chess.board import empty_board
import math, random

if __name__ == "__main__":   # only runs when executed directly
    print(len(empty_board()))
~~~

The standard library is huge: «math», «random», «datetime», «collections», «itertools», «pathlib», «json» and more. Install third-party packages with «pip install package-name».

### Testing
Tests are small programs that check your code still works. The popular tool is **pytest**: any function starting with «test_» is a test, and you use plain «assert».

~~~python
def piece_value(p):
    return {"pawn": 1, "rook": 5}.get(p, 0)

def test_rook():
    assert piece_value("rook") == 5

def test_unknown():
    assert piece_value("dragon") == 0

# pytest would find these automatically; here we call them ourselves:
test_rook(); test_unknown()
print("All tests passed ✓")
~~~

Write a test for every bug you fix, so it can never come back.`,
          m: ["Naming your file «random.py» or «json.py», which hides the standard-library module.", "Running code at import time instead of under «if __name__ == \"__main__\":».", "Tests that depend on each other or on the order they run."],
          s: "Modules are files, packages are folders, «import» brings code in, and pytest-style «assert» tests protect your code from regressions.",
          q: [
            { k: 'mc', q: 'When is «__name__ == "__main__"» true?', o: ['When the file is run directly', 'When the file is imported', 'Always', 'Only inside classes'], a: 0, e: 'Imported modules get their module name; the script you run gets "__main__".' },
            { k: 'mc', q: 'With pytest, which function is collected as a test?', o: ['«def test_castling():»', '«def castling_test():»', '«def check():»', '«class Castling:»'], a: 0, e: 'pytest collects functions whose names start with «test_».' },
            { k: 'fill', q: 'Import only the «sqrt» function from the math module.', code: R`___ math import sqrt`, a: ['from'], e: '«from module import name».' }
          ],
          p: { task: 'Write a function «is_valid_square(s)» (e.g. "e4" valid, "z9" invalid) and three assert-based tests for it.', code: R`def is_valid_square(s):
    return len(s) == 2 and s[0] in "abcdefgh" and s[1] in "12345678"

assert is_valid_square("e4")
assert not is_valid_square("z9")
assert not is_valid_square("e10")
print("3 tests passed")` } },

        { t: 'Algorithms and Big-O',
          b: R`
An **algorithm** is a step-by-step plan for solving a problem. **Big-O** describes how the work grows as the input grows:

- **O(1)** — constant: dict lookup.
- **O(log n)** — logarithmic: binary search.
- **O(n)** — linear: scanning a list.
- **O(n log n)** — good sorting algorithms.
- **O(n²)** — nested loops over the same data.

### Binary search
Like guessing a number when told "higher" or "lower", binary search halves a *sorted* list each step:

~~~python
def binary_search(items, target):
    lo, hi = 0, len(items) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

ratings = [800, 1200, 1500, 1800, 2100, 2500]
print(binary_search(ratings, 1800))   # 3
print(binary_search(ratings, 999))    # -1
~~~

### Sorting
Python's «sorted()» uses Timsort (O(n log n)). The «key» parameter controls the order:

~~~python
players = [("Ada", 2810), ("Boris", 2765), ("Chen", 2742)]
print(sorted(players, key=lambda p: p[1]))
print(sorted(players, key=lambda p: p[1], reverse=True)[0][0])
~~~`,
          m: ["Using binary search on unsorted data.", "Writing nested loops (O(n²)) when a set or dict lookup would be O(1).", "Mixing up «list.sort()» (changes the list, returns None) and «sorted()» (returns a new list)."],
          s: "Big-O measures growth. Prefer O(1)/O(log n) lookups, sort with «sorted(key=...)», and use binary search on sorted data.",
          q: [
            { k: 'mc', q: 'What is the Big-O of checking «x in my_set»?', o: ['O(1) on average', 'O(n)', 'O(n²)', 'O(log n)'], a: 0, e: 'Sets use hashing, so membership checks are constant time on average.' },
            { k: 'out', code: R`a = [3, 1, 2]
b = a.sort()
print(b)`, o: ['None', '[1, 2, 3]', '[3, 1, 2]', 'Error'], a: 0, e: '«list.sort()» sorts in place and returns None.' },
            { k: 'mc', q: 'Binary search needs the data to be…', o: ['sorted', 'unique', 'numbers only', 'shorter than 100 items'], a: 0, e: 'Halving only works when the order tells you which half to discard.' }
          ],
          p: { task: 'Write a function that returns True if any two numbers in a list add up to a target. Make it O(n) using a set.', code: R`def has_pair(nums, target):
    seen = set()
    for n in nums:
        if target - n in seen:
            return True
        seen.add(n)
    return False

print(has_pair([3, 9, 4, 7], 11), has_pair([1, 2], 9))` } }
      ], exam: [
        { k: 'out', code: R`class A:
    def hi(self): return "A"
class B(A):
    def hi(self): return "B" + super().hi()
print(B().hi())`, o: ['BA', 'B', 'A', 'AB'], a: 0, e: 'B.hi returns "B" plus the parent result "A".' },
        { k: 'mc', q: 'Two nested loops over the same list of n items usually take…', o: ['O(n²)', 'O(n)', 'O(log n)', 'O(1)'], a: 0, e: 'n iterations inside n iterations gives n × n.' }
      ]},

      /* ============ ♕ QUEEN ============ */
      { title: 'Command the centre', lessons: [
        { t: 'Performance and profiling',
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
          m: ["Optimising without measuring — you will speed up the wrong thing.", "Building strings with «+=» in a big loop instead of «\"\".join(parts)».", "Loading an entire huge file into memory when you could stream it line by line."],
          s: "Measure first (timeit, cProfile), then pick better data structures, built-ins, generators and caching.",
          q: [
            { k: 'mc', q: 'What does «yield» turn a function into?', o: ['A generator', 'A class', 'A thread', 'A decorator'], a: 0, e: 'Functions containing «yield» return a generator that produces values lazily.' },
            { k: 'mc', q: 'What should you do *before* optimising?', o: ['Profile to find the real bottleneck', 'Rewrite everything in C', 'Remove all comments', 'Add more threads'], a: 0, e: 'Measure first; intuition about slow code is often wrong.' },
            { k: 'fill', q: 'Fill the blank to cache results of a pure recursive function.', code: R`from functools import lru_cache

@___
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)`, a: ['lru_cache', 'lru_cache()', 'lru_cache(maxsize=None)'], e: '«@lru_cache» memoises results so each fib(n) is computed once.' }
          ],
          p: { task: 'Compare the speed of building a string with «+=» versus «"".join()» for 50,000 pieces using «timeit».', code: R`import timeit

def plus():
    s = ""
    for i in range(50_000):
        s += "x"
    return s

def join():
    return "".join("x" for _ in range(50_000))

print("+=  :", round(timeit.timeit(plus, number=5), 4))
print("join:", round(timeit.timeit(join, number=5), 4))` } },

        { t: 'Concurrency: threads, processes and asyncio',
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
          m: ["Using threads to speed up CPU-bound maths — the GIL prevents it; use processes.", "Calling a blocking function like «time.sleep()» inside async code, freezing the event loop. Use «await asyncio.sleep()».", "Sharing mutable data between threads without a lock."],
          s: "Threads and asyncio shine for I/O waiting; multiprocessing for CPU work. Protect shared state with locks or queues.",
          q: [
            { k: 'mc', q: 'Which tool best speeds up CPU-heavy number crunching in standard Python?', o: ['multiprocessing', 'threading', 'asyncio', 'time.sleep'], a: 0, e: 'Separate processes each have their own interpreter and GIL.' },
            { k: 'mc', q: 'What does «await» do?', o: ['Pauses this coroutine until the awaited task finishes, letting others run', 'Blocks the whole program', 'Starts a new process', 'Creates a thread'], a: 0, e: 'await yields control to the event loop while waiting.' },
            { k: 'bug', code: R`import asyncio, time

async def tick():
    time.sleep(1)
    print("tick")`, a: 4, e: '«time.sleep» blocks the event loop. In async code use «await asyncio.sleep(1)».', fix: '    await asyncio.sleep(1)' }
          ],
          p: { task: 'Study the asyncio example above. Predict how long «main()» takes with 5 tasks of 1 second each, and why. Then run it on your own computer to check.' } },

        { t: 'Design patterns and architecture',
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
          m: ["Forcing patterns where a simple function works — patterns are tools, not trophies.", "Mixing database calls into business logic, making it impossible to test.", "Forgetting «functools.wraps», which hides the wrapped function's name and docs."],
          s: "Strategy swaps behaviour, decorators wrap it, and layered architecture with dependency injection keeps code testable.",
          q: [
            { k: 'out', code: R`def twice(fn):
    def w(x): return fn(fn(x))
    return w

@twice
def inc(x): return x + 1

print(inc(5))`, o: ['7', '6', '10', '5'], a: 0, e: 'The decorator calls inc twice: 5 → 6 → 7.' },
            { k: 'mc', q: 'Why use dependency injection?', o: ['To swap real parts for fakes in tests', 'To make code run faster', 'To avoid writing functions', 'To use more memory'], a: 0, e: 'Passing dependencies in makes components replaceable and testable.' },
            { k: 'mc', q: 'Which layer should contain pure chess-rule logic?', o: ['Domain', 'Adapters', 'Database', 'HTTP routes'], a: 0, e: 'The domain holds pure business rules free of I/O.' }
          ],
          p: { task: 'Write a decorator «@timed» that prints how long a function took (use «time.perf_counter()»).', code: R`import time, functools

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

print(count(1_000_000))` } }
      ], exam: [
        { k: 'mc', q: 'What is the GIL?', o: ['A lock letting one thread run Python bytecode at a time', 'A garbage collector', 'A package manager', 'A testing tool'], a: 0, e: 'The Global Interpreter Lock serialises bytecode execution in CPython.' },
        { k: 'out', code: R`g = (x * 2 for x in range(3))
print(next(g), next(g))`, o: ['0 2', '2 4', '0 1', '[0, 2, 4]'], a: 0, e: 'The generator yields 0, then 2, one value per «next()».' }
      ]},

      /* ============ ♔ KING ============ */
      { title: 'Rule the board', lessons: [
        { t: 'Best practices and tooling',
          b: R`
Professional Python code is readable, consistent and checked by tools.

### Style: PEP 8
PEP 8 is Python's style guide: 4-space indents, «snake_case» names, «CapWords» classes, lines around 79–99 characters. Let a formatter do it for you: **Black** or **Ruff**.

### Type hints
~~~python
def average(ratings: list[int]) -> float:
    return sum(ratings) / len(ratings) if ratings else 0.0

print(average([1500, 1700]))
~~~
Tools like **mypy** or **pyright** check hints before you run anything.

### Virtual environments
Each project gets its own isolated packages:
~~~bash
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install requests pytest
pip freeze > requirements.txt
~~~

### The professional toolkit
- **Ruff** — lightning-fast linter and formatter.
- **pytest** — tests; **coverage.py** — what tests touch.
- **pre-commit** — run checks automatically before each commit.
- **pyproject.toml** — one config file for the project and its tools.
- Docstrings and a clear README.`,
          m: ["Installing packages globally instead of in a virtual environment.", "Ignoring linter warnings until there are hundreds.", "Type hints that lie — keep them accurate or they mislead."],
          s: "Follow PEP 8 with a formatter, add type hints checked by mypy, isolate dependencies with venv, and automate checks.",
          q: [
            { k: 'mc', q: 'What is PEP 8?', o: ['Python\'s official style guide', 'A package manager', 'A web framework', 'Python version 8'], a: 0, e: 'PEP 8 describes how Python code should be formatted.' },
            { k: 'fill', q: 'Create a virtual environment in a folder named .venv.', code: R`python -m ___ .venv`, a: ['venv'], e: 'The built-in «venv» module creates virtual environments.' },
            { k: 'mc', q: 'What does a type hint like «-> float» do at runtime by default?', o: ['Nothing — it is checked by tools, not enforced', 'Converts the result to float', 'Raises an error if not float', 'Speeds up the function'], a: 0, e: 'Python does not enforce hints at runtime; checkers like mypy use them.' }
          ],
          p: { task: 'Add type hints and a docstring to this function, then think about which edge cases need tests.', code: R`def best_player(ratings: dict[str, int]) -> str | None:
    """Return the name with the highest rating, or None if empty."""
    if not ratings:
        return None
    return max(ratings, key=ratings.get)

print(best_player({"Ada": 2810, "Boris": 2765}))
print(best_player({}))` } },

        { t: 'Code review and shipping a project',
          b: R`
Shipping is a team sport. A typical professional flow:

1. Create a branch: «git switch -c feature/elo-history».
2. Make small commits with clear messages: «Add rating history chart».
3. Open a **pull request (PR)**. Automated checks (**CI**) run tests and linters.
4. Teammates **review**: correctness, readability, tests, security, naming.
5. Merge, then deploy.

### Reviewing well
- Review the *idea* first, then the details.
- Be kind and specific: "Could we use a set here? It makes the lookup O(1)."
- Ask questions instead of giving orders.
- Approve when it is better than before — not only when it is perfect.

### Packaging
A minimal «pyproject.toml»:
~~~text
[project]
name = "chess-elo"
version = "0.1.0"
dependencies = ["requests>=2.31"]

[project.scripts]
chess-elo = "chess_elo.cli:main"
~~~

### Logging, not printing
~~~python
import logging
logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("elo")
log.info("Rating updated to %d", 1520)
log.warning("Suspicious jump in rating")
~~~

### Ship a real project
Build something small but complete: a command-line ELO calculator, a PGN game analyser, or a Flask/FastAPI web app. Add tests, a README, and CI. A finished small project beats an unfinished big one.`,
          m: ["Giant pull requests that nobody can review properly.", "Commit messages like «fix stuff».", "Using «print» for diagnostics in production instead of «logging»."],
          s: "Work in branches, keep PRs small, let CI run tests, review kindly and specifically, package with pyproject.toml, and log with «logging».",
          q: [
            { k: 'mc', q: 'What is CI?', o: ['Automated checks that run on every change', 'A code editor', 'A type of database', 'A Python keyword'], a: 0, e: 'Continuous Integration runs tests and linters automatically.' },
            { k: 'mc', q: 'Which review comment is most helpful?', o: ['"This loop is O(n²); a dict lookup would make it O(n). Want me to pair on it?"', '"Bad code."', '"I would never do it this way."', '"LGTM" without reading'], a: 0, e: 'Specific, kind and actionable feedback helps most.' },
            { k: 'out', code: R`import logging
logging.basicConfig(level=logging.WARNING, format="%(levelname)s %(message)s")
logging.info("a")
logging.warning("b")`, o: ['WARNING b', 'INFO a\nWARNING b', 'a\nb', 'Nothing'], a: 0, e: 'With level WARNING, INFO messages are filtered out. (Logging prints to stderr.)' }
          ],
          p: { task: 'Plan a mini project: write down its name, three features, the test you will write first, and how you will share it (GitHub + README).' } },

        { t: 'Interview preparation',
          b: R`
Technical interviews test problem solving *and* communication. Use this game plan:

1. **Clarify** — repeat the problem, ask about edge cases (empty input? duplicates?).
2. **Example** — work one by hand.
3. **Brute force first**, state its Big-O.
4. **Optimise** — usually with a hash map, two pointers, sorting or a sliding window.
5. **Code**, talking as you go.
6. **Test** with your example and edge cases.

### Classic: Two Sum in O(n)
~~~python
def two_sum(nums, target):
    seen = {}                       # value -> index
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i
    return None

print(two_sum([2, 7, 11, 15], 9))   # [0, 1]
~~~

### Python questions you may hear
- Difference between a list and a tuple? (mutable vs immutable)
- What are «*args» and «**kwargs»? (extra positional / keyword arguments)
- «is» vs «==»? (same object vs equal value)
- What is a generator? A decorator? The GIL?
- How are dicts implemented? (hash tables, O(1) average lookups)

### Behavioural questions
Use **STAR**: Situation, Task, Action, Result. Prepare stories about a bug you fixed, a disagreement you resolved, and something you learned fast.`,
          m: ["Jumping into code before understanding the problem.", "Staying silent — interviewers want to hear your thinking.", "Forgetting edge cases such as empty lists or negative numbers."],
          s: "Clarify, give examples, start with brute force, optimise (often with a dict), code while talking, and test edge cases.",
          q: [
            { k: 'out', code: R`a = [1, 2]
b = a
c = [1, 2]
print(a is b, a is c, a == c)`, o: ['True False True', 'True True True', 'False False True', 'True False False'], a: 0, e: '«b» is the same object as «a»; «c» is an equal but separate list.' },
            { k: 'mc', q: 'What does «**kwargs» collect?', o: ['Extra keyword arguments into a dict', 'Extra positional arguments into a tuple', 'Exponents', 'Global variables'], a: 0, e: '«**kwargs» gathers named arguments into a dictionary.' },
            { k: 'mc', q: 'In STAR, what does the R stand for?', o: ['Result', 'Reason', 'Review', 'Risk'], a: 0, e: 'Situation, Task, Action, Result.' }
          ],
          p: { task: 'Solve: return the first character in a string that does not repeat (or None). Aim for O(n).', code: R`from collections import Counter

def first_unique(s):
    counts = Counter(s)
    for ch in s:
        if counts[ch] == 1:
            return ch
    return None

print(first_unique("checkmate"))  # h
print(first_unique("aabb"))       # None` } }
      ], exam: [
        { k: 'mc', q: 'Which tool would you use to check type hints?', o: ['mypy', 'pip', 'venv', 'timeit'], a: 0, e: 'mypy is a static type checker.' },
        { k: 'mc', q: 'A good first step in a coding interview is…', o: ['Clarify the problem and edge cases', 'Start typing immediately', 'Ask for the answer', 'Optimise before solving'], a: 0, e: 'Understanding the problem prevents solving the wrong one.' }
      ]}
    ]
  });
})();
