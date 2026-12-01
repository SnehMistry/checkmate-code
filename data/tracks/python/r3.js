/* Python — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('python', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Classes and objects',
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
        m: ['Forgetting «self» as the first method parameter.', 'Using inheritance when composition (an object holding another) is simpler.', 'Mutating class-level lists shared by all instances.'],
        s: 'Classes bundle data and methods; «__init__» builds objects; subclasses inherit and override; «@dataclass» removes boilerplate.',
        q: [
          {
            k: 'out',
            code: R`class Pawn:
    def __init__(self):
        self.moves = 0
    def advance(self):
        self.moves += 1
        return self

p = Pawn().advance().advance()
print(p.moves)`,
            o: ['2', '1', '0', 'Error'],
            a: 0,
            e: 'Each advance adds 1 and returns the same object, so calls can be chained.'
          },
          { k: 'mc', q: 'What does «super().__init__(...)» do?', o: ['Calls the parent class constructor', 'Creates a superclass', 'Deletes the object', 'Makes the class faster'], a: 0, e: 'It runs the parent\'s «__init__» so inherited attributes get set.' },
          {
            k: 'bug',
            code: R`class King:
    def __init__(self, color):
        self.color = color
    def describe():
        return "King " + self.color`,
            a: 4,
            e: 'Methods need «self» as their first parameter.',
            fix: '    def describe(self):'
          },
          {
            k: 'fill',
            q: 'Fill the name of the method that runs when a new object is created.',
            code: R`class Player:
    def ___(self, name):
        self.name = name`,
            a: ['__init__'],
            e: '«__init__» initialises each new object.'
          },
          {
            k: 'out',
            code: R`from dataclasses import dataclass

@dataclass
class Move:
    piece: str
    to: str

print(Move("N", "f3") == Move("N", "f3"))`,
            o: ['True', 'False', 'None', 'Error'],
            a: 0,
            e: '«@dataclass» also writes «__eq__», which compares the fields.'
          }
        ],
        p: {
          task: 'Create a «Player» class with a name and rating, and a method «win()» that adds 10 to the rating.',
          code: R`class Player:
    def __init__(self, name, rating=800):
        self.name = name
        self.rating = rating

    def win(self):
        self.rating += 10

ada = Player("Ada")
ada.win(); ada.win()
print(ada.name, ada.rating)`
        }
      },
      {
        t: 'Special methods: objects that feel built in',
        b: R`
Why does «len(my_list)» work, or «a + b», or «print(x)»? Behind each one, Python calls a **special method** — a method whose name starts and ends with two underscores, nicknamed a "dunder" method. Define them in your own classes and your objects work with Python's built-in syntax.

### Printing and comparing
- «__str__» — the friendly text «print()» and «str()» show.
- «__repr__» — the precise, developer-facing text (shown in the REPL and inside lists). Aim for something that looks like code to rebuild the object.
- «__eq__» — what «==» means. Without it, «==» checks whether two names are the *same object*.
- «__hash__» — lets objects be set members or dict keys. If you define «__eq__», define «__hash__» too (or Python makes the class unhashable).

~~~python
class Square:
    def __init__(self, file, rank):
        self.file = file
        self.rank = rank

    def __repr__(self):
        return f"Square({self.file!r}, {self.rank})"

    def __str__(self):
        return f"{self.file}{self.rank}"

    def __eq__(self, other):
        return isinstance(other, Square) and (self.file, self.rank) == (other.file, other.rank)

    def __hash__(self):
        return hash((self.file, self.rank))

e4 = Square("e", 4)
print(e4)                          # e4
print(repr(e4))                    # Square('e', 4)
print(e4 == Square("e", 4))        # True
print(len({e4, Square("e", 4)}))   # 1  (equal squares count once in a set)
~~~

### Containers and operators
«__len__» powers «len()», «__getitem__» powers «obj[i]» (and plain «for» loops), «__contains__» powers «in», and «__add__» powers «+».

~~~python
class MoveList:
    def __init__(self, moves=None):
        self.moves = list(moves or [])

    def __len__(self):
        return len(self.moves)

    def __getitem__(self, i):
        return self.moves[i]

    def __contains__(self, move):
        return move in self.moves

    def __add__(self, other):
        return MoveList(self.moves + other.moves)

game = MoveList(["e4", "e5"]) + MoveList(["Nf3"])
print(len(game), game[-1], "e5" in game)   # 3 Nf3 True
for m in game:
    print(m, end=" ")                      # e4 e5 Nf3
print()
~~~

Other useful ones: «__lt__» for «<» and sorting, «__iter__» for custom iteration, «__call__» to make an object callable, and «__enter__»/«__exit__» for «with» blocks.`,
        m: ['Defining «__eq__» but forgetting «__hash__», then being surprised that objects cannot go in a set.', 'Forgetting to «return» in «__eq__» or «__str__» — «__str__» must return a string.', 'Calling dunder methods directly («obj.__len__()») instead of using the built-in («len(obj)»).'],
        s: 'Special ("dunder") methods connect your classes to Python syntax: «__str__»/«__repr__» for text, «__eq__»/«__hash__» for equality and sets, «__len__», «__getitem__» and «__contains__» for containers, and «__add__» and friends for operators.',
        q: [
          {
            k: 'out',
            code: R`class P:
    def __str__(self):
        return "pawn"

print(P())`,
            o: ['pawn', '<__main__.P object>', 'P()', 'None'],
            a: 0,
            e: '«print» uses «__str__» to turn the object into text.'
          },
          {
            k: 'out',
            code: R`class Bag:
    def __init__(self):
        self.items = [1, 2, 3]
    def __len__(self):
        return len(self.items) * 2

print(len(Bag()))`,
            o: ['6', '3', '1', 'Error'],
            a: 0,
            e: '«len()» calls «__len__», which returns 3 × 2.'
          },
          { k: 'mc', q: 'Which special method runs for «a + b»?', o: ['«__add__»', '«__plus__»', '«__sum__»', '«__init__»'], a: 0, e: 'Python turns «a + b» into «a.__add__(b)».' },
          { k: 'mc', q: 'Without «__eq__», what does «==» compare for two objects of your class?', o: ['Whether they are the very same object', 'All their attributes', 'Their class names only', 'Their string forms'], a: 0, e: 'The default equality is identity, like «is».' },
          {
            k: 'fill',
            q: 'Fill the method name that gives the developer-facing text shown in the REPL and inside lists.',
            code: R`class Square:
    def ___(self):
        return "Square('e', 4)"`,
            a: ['__repr__'],
            e: '«__repr__» is used by «repr()», the REPL and container printing.'
          },
          {
            k: 'bug',
            code: R`class Pos:
    def __init__(self, x):
        self.x = x
    def __eq__(self, other):
        self.x == other.x

print(Pos(1) == Pos(1))`,
            a: 5,
            e: 'The comparison is calculated but not returned, so «==» gives None.',
            fix: '        return self.x == other.x'
          }
        ],
        p: {
          task: 'Write a «Score» class holding points. Add «__add__» so two scores can be added, «__str__» that shows «"2.5 points"», and «__lt__» so a list of scores can be sorted.',
          code: R`class Score:
    def __init__(self, points):
        self.points = points
    def __add__(self, other):
        return Score(self.points + other.points)
    def __lt__(self, other):
        return self.points < other.points
    def __str__(self):
        return f"{self.points} points"

total = Score(1) + Score(1.5)
print(total)
print([str(s) for s in sorted([Score(3), Score(1), Score(2)])])`
        }
      },
      {
        t: 'Properties, class methods and static methods',
        b: R`
### Properties: attributes with rules
A **property** looks like a plain attribute from outside, but runs a method behind the scenes. Use it to compute values or to check new values before storing them. A leading underscore («self._rating») is the convention for "internal — please do not touch".

~~~python
class Player:
    def __init__(self, name, rating):
        self.name = name
        self.rating = rating            # goes through the setter below

    @property
    def rating(self):
        return self._rating

    @rating.setter
    def rating(self, value):
        if value < 0:
            raise ValueError("rating cannot be negative")
        self._rating = value

    @property
    def title(self):                    # computed and read-only
        return "GM" if self.rating >= 2500 else "Player"

ada = Player("Ada", 2600)
print(ada.title)        # GM
ada.rating = 2400
print(ada.title)        # Player
try:
    ada.rating = -5
except ValueError as e:
    print(e)            # rating cannot be negative
~~~

### Class attributes, class methods and static methods
- A **class attribute** is defined in the class body and shared by every object.
- A **class method** («@classmethod») receives the class («cls») instead of an object. It is perfect for **alternative constructors**.
- A **static method** («@staticmethod») receives neither: it is a plain helper function that lives in the class because it belongs there logically.

~~~python
class Move:
    count = 0                            # shared by all moves

    def __init__(self, text):
        self.text = text
        Move.count += 1

    @classmethod
    def from_squares(cls, start, end):   # another way to build a Move
        return cls(start + end)

    @staticmethod
    def is_square(s):
        return len(s) == 2 and s[0] in "abcdefgh" and s[1] in "12345678"

m = Move.from_squares("e2", "e4")
print(m.text, Move.count)                        # e2e4 1
print(Move.is_square("h8"), Move.is_square("i9"))  # True False
~~~`,
        m: ['Calling a property with brackets: «board.size()» when «size» is a property raises TypeError. Write «board.size».', 'Storing the value under the same name inside the setter («self.rating = value»), which calls the setter again for ever. Use «self._rating».', 'Putting a mutable list as a class attribute when every object needs its own list — set it in «__init__» instead.'],
        s: '«@property» turns methods into checked or computed attributes. Class attributes are shared. «@classmethod» gets «cls» and suits alternative constructors; «@staticmethod» is a helper that needs neither «self» nor «cls».',
        q: [
          {
            k: 'out',
            code: R`class C:
    @property
    def double(self):
        return 21 * 2

print(C().double)`,
            o: ['42', '<bound method>', '21', 'Error'],
            a: 0,
            e: 'A property is read like an attribute, without brackets, and runs the method.'
          },
          { k: 'mc', q: 'What does a «@classmethod» receive as its first argument?', o: ['The class itself («cls»)', 'The object («self»)', 'Nothing', 'The parent class only'], a: 0, e: 'That is why class methods work well as alternative constructors: they can call «cls(...)».' },
          {
            k: 'out',
            code: R`class Game:
    played = 0
    def __init__(self):
        Game.played += 1

Game(); Game(); Game()
print(Game.played)`,
            o: ['3', '1', '0', 'Error'],
            a: 0,
            e: 'The class attribute is shared, and each new Game adds one.'
          },
          {
            k: 'fill',
            q: 'Fill the decorator for an alternative constructor.',
            code: R`class Board:
    @___
    def from_fen(cls, fen):
        return cls()`,
            a: ['classmethod'],
            e: '«@classmethod» passes the class as «cls».'
          },
          {
            k: 'bug',
            code: R`class Board:
    @property
    def size(self):
        return 8

print(Board().size())`,
            a: 5,
            e: '«size» is a property, so «Board().size» is already 8; calling 8 raises TypeError.',
            fix: 'print(Board().size)'
          }
        ],
        p: {
          task: 'Give a «Clock» class a «seconds» property that refuses negative values, and a read-only «display» property that shows «"m:ss"».',
          code: R`class Clock:
    def __init__(self, seconds):
        self.seconds = seconds

    @property
    def seconds(self):
        return self._seconds

    @seconds.setter
    def seconds(self, value):
        if value < 0:
            raise ValueError("time cannot be negative")
        self._seconds = value

    @property
    def display(self):
        return f"{self.seconds // 60}:{self.seconds % 60:02d}"

c = Clock(185)
print(c.display)   # 3:05`
        }
      },
      {
        t: 'Modules, packages and testing',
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
        m: ['Naming your file «random.py» or «json.py», which hides the standard-library module.', 'Running code at import time instead of under «if __name__ == "__main__":».', 'Tests that depend on each other or on the order they run.'],
        s: 'Modules are files, packages are folders, «import» brings code in, and pytest-style «assert» tests protect your code from regressions.',
        q: [
          { k: 'mc', q: 'When is «__name__ == "__main__"» true?', o: ['When the file is run directly', 'When the file is imported', 'Always', 'Only inside classes'], a: 0, e: 'Imported modules get their module name; the script you run gets "__main__".' },
          { k: 'mc', q: 'With pytest, which function is collected as a test?', o: ['«def test_castling():»', '«def castling_test():»', '«def check():»', '«class Castling:»'], a: 0, e: 'pytest collects functions whose names start with «test_».' },
          { k: 'fill', q: 'Import only the «sqrt» function from the math module.', code: '___ math import sqrt', a: ['from'], e: '«from module import name».' },
          {
            k: 'out',
            code: R`import math as m
print(m.factorial(4))`,
            o: ['24', '16', '4', 'Error'],
            a: 0,
            e: '«m» is an alias for «math»; 4! = 4 × 3 × 2 × 1 = 24.'
          },
          {
            k: 'bug',
            code: R`def double(x):
    return x * 2

def test_double():
    assert double(3) == 5`,
            a: 5,
            e: 'The function is right, but the test expects the wrong value, so it fails. Tests can have bugs too.',
            fix: '    assert double(3) == 6'
          }
        ],
        p: {
          task: 'Write a function «is_valid_square(s)» (e.g. "e4" valid, "z9" invalid) and three assert-based tests for it.',
          code: R`def is_valid_square(s):
    return len(s) == 2 and s[0] in "abcdefgh" and s[1] in "12345678"

assert is_valid_square("e4")
assert not is_valid_square("z9")
assert not is_valid_square("e10")
print("3 tests passed")`
        }
      },
      {
        t: 'Project layout, pip and pytest',
        b: R`
A real project needs a tidy shape, a way to install what it depends on, and tests that run with one command.

### A standard layout
~~~text
chess-tools/
    pyproject.toml          project name, version, dependencies, tool settings
    README.md
    src/
        chess_tools/
            __init__.py
            rating.py
    tests/
        test_rating.py
~~~

### pip and virtual environments
**pip** is Python's official package installer; it downloads packages from **PyPI**, the Python Package Index. Install into a **virtual environment** so each project keeps its own packages. (Newer tools such as **uv** and **Poetry** wrap the same ideas and are popular too.)

~~~bash
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
python -m pip install pytest
python -m pip install -e .         # install your own project in "editable" mode
pytest                             # find and run every test
pytest -k rating -v                # only tests matching "rating", with details
~~~

### Code under test
~~~python
# src/chess_tools/rating.py
def expected_score(rating_a, rating_b):
    """Elo expected score of A against B, between 0 and 1."""
    return 1 / (1 + 10 ** ((rating_b - rating_a) / 400))

print(round(expected_score(1600, 1600), 2))   # 0.5
print(round(expected_score(2000, 1600), 2))   # 0.91
~~~

### pytest features worth knowing
~~~python norun
# tests/test_rating.py
import pytest
from chess_tools.rating import expected_score

def test_equal_ratings_give_half():
    assert expected_score(1500, 1500) == 0.5

@pytest.mark.parametrize("a, b", [(1600, 1400), (2000, 1000)])
def test_stronger_player_is_favourite(a, b):      # runs once per pair
    assert expected_score(a, b) > 0.5

def test_scores_add_up_to_one():
    total = expected_score(1700, 1500) + expected_score(1500, 1700)
    assert total == pytest.approx(1)              # safe float comparison

@pytest.fixture
def ratings():                                    # shared test data
    return {"Ada": 1850, "Boris": 1720}

def test_with_fixture(ratings):
    assert expected_score(ratings["Ada"], ratings["Boris"]) > 0.5

def test_text_rating_is_rejected():
    with pytest.raises(TypeError):
        expected_score("1500", 1500)
~~~

- **parametrize** runs one test with many inputs.
- **fixtures** provide ready-made data or resources; pytest passes them in by parameter name.
- **pytest.approx** compares floats with a small tolerance, because «0.1 + 0.2» is not exactly «0.3».
- **pytest.raises** checks that the right exception happens.`,
        m: ['Installing packages into the system Python instead of a virtual environment.', 'Comparing floats with «==» in tests. Use «pytest.approx».', 'Writing a test that never asserts anything, so it always passes.'],
        s: 'Keep code in «src/», tests in «tests/» and settings in «pyproject.toml». Use pip (or uv/Poetry) inside a virtual environment. pytest finds «test_» functions and adds parametrize, fixtures, «approx» and «raises».',
        q: [
          { k: 'mc', q: 'Which file describes a modern Python project and its dependencies?', o: ['«pyproject.toml»', '«setup.txt»', '«python.json»', '«requirements.ini»'], a: 0, e: '«pyproject.toml» is the standard project configuration file.' },
          { k: 'out', code: 'print(0.1 + 0.2 == 0.3)', o: ['False', 'True', '0.3', 'Error'], a: 0, e: 'Floats are stored in binary and «0.1 + 0.2» is 0.30000000000000004. That is why tests use «pytest.approx».' },
          { k: 'mc', q: 'What is a pytest fixture?', o: ['A function that provides data or resources to tests that ask for it by name', 'A broken test', 'A command-line flag', 'A file format'], a: 0, e: 'pytest calls the fixture and passes its result to any test with a parameter of the same name.' },
          {
            k: 'fill',
            q: 'Fill the helper that checks an exception is raised.',
            code: R`def test_negative():
    with pytest.___(ValueError):
        set_rating(-5)`,
            a: ['raises'],
            e: '«pytest.raises» passes only if the block raises that exception.'
          },
          {
            k: 'bug',
            code: R`def add(a, b):
    return a + b

def test_add():
    add(2, 2) == 4`,
            a: 5,
            e: 'The comparison result is thrown away, so the test can never fail. It needs «assert».',
            fix: '    assert add(2, 2) == 4'
          }
        ],
        p: {
          task: 'Write «is_valid_rating(r)» (an int from 0 to 3500) and three plain-assert tests for it, including both edges. Then move them into a «tests/» file and run «pytest» on your computer.',
          code: R`def is_valid_rating(r):
    return isinstance(r, int) and 0 <= r <= 3500

def test_normal():
    assert is_valid_rating(1500)

def test_edges():
    assert is_valid_rating(0) and is_valid_rating(3500)

def test_out_of_range():
    assert not is_valid_rating(-1) and not is_valid_rating(4000)

test_normal(); test_edges(); test_out_of_range()
print("all passed")`
        }
      },
      {
        t: 'Recursion',
        b: R`
A **recursive** function calls itself on a smaller version of the same problem. Every recursive function needs two parts:

- a **base case** — a problem so small the answer is obvious, where it stops;
- a **recursive case** — break the problem down and call yourself on the smaller piece.

~~~python
def factorial(n):
    if n <= 1:                    # base case
        return 1
    return n * factorial(n - 1)   # recursive case

print(factorial(5))   # 120  (5 * 4 * 3 * 2 * 1)
~~~

### Where recursion shines: nested structures
Trees and nested lists are naturally recursive. Here is a tree of chess variations — a list may contain moves or more lists:

~~~python
def count_moves(tree):
    total = 0
    for item in tree:
        if isinstance(item, list):
            total += count_moves(item)   # a sub-variation: recurse
        else:
            total += 1
    return total

print(count_moves(["e4", ["e5", ["Nf3", "Nc6"]], "d4"]))   # 5
~~~

### Remember answers: memoisation
Some recursive functions solve the same sub-problem again and again. «functools.lru_cache» stores each answer so it is computed once:

~~~python
from functools import lru_cache

@lru_cache(maxsize=None)
def paths(rows, cols):
    """Ways to cross a rows x cols board moving only right or up."""
    if rows == 1 or cols == 1:
        return 1
    return paths(rows - 1, cols) + paths(rows, cols - 1)

print(paths(8, 8))   # 3432
~~~

### Limits
Each call uses a little memory on the **call stack**. Python stops very deep recursion (by default around 1000 levels) with a «RecursionError». For simple counting, a loop is usually better; use recursion when the data itself is nested.`,
        m: ['Forgetting the base case, or never reaching it, which ends in a RecursionError.', 'Recursing on the same input instead of a smaller one.', 'Using naive recursion for problems with overlapping sub-problems (like Fibonacci) without caching, which is extremely slow.'],
        s: 'Recursion solves a problem by solving a smaller copy of it. Always have a base case, make progress towards it, cache repeated work with «lru_cache», and prefer loops for very deep or simple repetition.',
        q: [
          {
            k: 'out',
            code: R`def countdown(n):
    if n == 0:
        return "go"
    return str(n) + " " + countdown(n - 1)

print(countdown(3))`,
            o: ['3 2 1 go', 'go 1 2 3', '3 2 1 0', '3 2 1'],
            a: 0,
            e: 'Each call adds its number in front of the result of the smaller call, ending with «go».'
          },
          {
            k: 'out',
            code: R`def power(b, e):
    return 1 if e == 0 else b * power(b, e - 1)

print(power(2, 5))`,
            o: ['32', '10', '25', '16'],
            a: 0,
            e: '2 × 2 × 2 × 2 × 2 × 1 = 32.'
          },
          { k: 'mc', q: 'What is the job of the base case?', o: ['To stop the recursion with a direct answer', 'To make the function faster', 'To call the function twice', 'To print debugging output'], a: 0, e: 'Without a reachable base case, the calls never end.' },
          { k: 'mc', q: 'Which exception does Python raise when recursion goes too deep?', o: ['RecursionError', 'StackError', 'MemoryError only', 'LoopError'], a: 0, e: 'CPython raises «RecursionError» when the recursion limit is exceeded.' },
          {
            k: 'fill',
            q: 'Fill the base-case value: an empty list has this length.',
            code: R`def total(nums):
    if len(nums) == ___:
        return 0
    return nums[0] + total(nums[1:])`,
            a: ['0'],
            e: 'When the list is empty, the total is 0 and the recursion stops.'
          },
          {
            k: 'bug',
            code: R`def fact(n):
    if n == 0:
        return 1
    return n * fact(n)`,
            a: 4,
            e: 'The argument never gets smaller, so the base case is never reached.',
            fix: '    return n * fact(n - 1)'
          }
        ],
        p: {
          task: 'Write a recursive «flatten(tree)» that turns nested lists into one flat list of moves.',
          code: R`def flatten(tree):
    result = []
    for item in tree:
        if isinstance(item, list):
            result.extend(flatten(item))
        else:
            result.append(item)
    return result

print(flatten(["e4", ["e5", ["Nf3"]], "Nc6"]))`
        }
      },
      {
        t: 'Algorithms and Big-O',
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
        m: ['Using binary search on unsorted data.', 'Writing nested loops (O(n²)) when a set or dict lookup would be O(1).', 'Mixing up «list.sort()» (changes the list, returns None) and «sorted()» (returns a new list).'],
        s: 'Big-O measures growth. Prefer O(1)/O(log n) lookups, sort with «sorted(key=...)», and use binary search on sorted data.',
        q: [
          { k: 'mc', q: 'What is the Big-O of checking «x in my_set»?', o: ['O(1) on average', 'O(n)', 'O(n²)', 'O(log n)'], a: 0, e: 'Sets use hashing, so membership checks are constant time on average.' },
          {
            k: 'out',
            code: R`a = [3, 1, 2]
b = a.sort()
print(b)`,
            o: ['None', '[1, 2, 3]', '[3, 1, 2]', 'Error'],
            a: 0,
            e: '«list.sort()» sorts in place and returns None.'
          },
          { k: 'mc', q: 'Binary search needs the data to be…', o: ['sorted', 'unique', 'numbers only', 'shorter than 100 items'], a: 0, e: 'Halving only works when the order tells you which half to discard.' },
          { k: 'fill', q: 'Fill the argument that sorts from highest to lowest.', code: 'sorted(players, key=lambda p: p[1], ___=True)', a: ['reverse'], e: '«reverse=True» flips the sort order.' },
          {
            k: 'bug',
            code: R`def search(items, target):
    lo, hi = 0, len(items) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            lo = mid
        else:
            hi = mid - 1
    return -1`,
            a: 8,
            e: 'Setting «lo = mid» can leave the range unchanged, so the loop never ends. Move past «mid».',
            fix: '            lo = mid + 1'
          }
        ],
        p: {
          task: 'Write a function that returns True if any two numbers in a list add up to a target. Make it O(n) using a set.',
          code: R`def has_pair(nums, target):
    seen = set()
    for n in nums:
        if target - n in seen:
            return True
        seen.add(n)
    return False

print(has_pair([3, 9, 4, 7], 11), has_pair([1, 2], 9))`
        }
      },
      {
        t: 'Stacks, queues and graph search',
        b: R`
Two simple structures power many classic algorithms:

- A **stack** is last in, first out (LIFO), like a pile of captured pieces: you take from the top. In Python, a list with «append()» and «pop()».
- A **queue** is first in, first out (FIFO), like players waiting for a board. Use «collections.deque» with «append()» and «popleft()».

### A stack in action: matching brackets
~~~python
def balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in text:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack       # every opener must be closed

print(balanced("([]{})"), balanced("(]"), balanced("(("))   # True False False
~~~

### Graphs and breadth-first search
A **graph** is a set of points (nodes) joined by links (edges). A chessboard is a graph for a knight: each square links to the squares a knight can jump to. **Breadth-first search (BFS)** explores the graph in rings — everything one step away, then two steps, and so on — using a queue. That is why BFS finds the **shortest path** in a graph whose edges all cost the same.

~~~python
from collections import deque

def knight_distance(start, goal):
    """Fewest knight moves between two (file, rank) squares, 0-7 each."""
    jumps = [(1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2)]
    queue = deque([(start, 0)])
    seen = {start}
    while queue:
        (f, r), dist = queue.popleft()
        if (f, r) == goal:
            return dist
        for df, dr in jumps:
            nxt = (f + df, r + dr)
            if 0 <= nxt[0] < 8 and 0 <= nxt[1] < 8 and nxt not in seen:
                seen.add(nxt)
                queue.append((nxt, dist + 1))
    return -1

print(knight_distance((0, 0), (1, 2)))   # 1  (a1 to b3)
print(knight_distance((0, 0), (7, 7)))   # 6  (a1 to h8)
~~~

The «seen» set stops us visiting a square twice. BFS takes O(V + E) time: each node (V) and edge (E) is handled once. Swap the queue for a stack (or use recursion) and you get **depth-first search (DFS)**, which dives deep first — useful for exploring everything, but it does not guarantee the shortest path.`,
        m: ['Using «list.pop(0)» for a queue; it shifts every item and is O(n). Use «deque.popleft()».', 'Forgetting the «seen» set in a graph search, so the search loops for ever or repeats work.', 'Expecting depth-first search to find the shortest path.'],
        s: 'Stacks (LIFO, list append/pop) and queues (FIFO, deque append/popleft) are the building blocks of searches. BFS with a queue and a «seen» set finds shortest paths in unweighted graphs in O(V + E).',
        q: [
          { k: 'mc', q: 'In what order does a stack give items back?', o: ['Last in, first out', 'First in, first out', 'Sorted order', 'Random order'], a: 0, e: 'You always take from the top: the newest item.' },
          {
            k: 'out',
            code: R`stack = []
for x in "abc":
    stack.append(x)
print(stack.pop() + stack.pop())`,
            o: ['cb', 'ab', 'ba', 'bc'],
            a: 0,
            e: 'The last item pushed («c») comes off first, then «b».'
          },
          {
            k: 'out',
            code: R`from collections import deque
q = deque()
q.append(1)
q.append(2)
q.append(3)
print(q.popleft(), len(q))`,
            o: ['1 2', '3 2', '1 3', '3 3'],
            a: 0,
            e: 'A queue serves the oldest item first, leaving two behind.'
          },
          { k: 'mc', q: 'Why does BFS find the shortest path in an unweighted graph?', o: ['It explores all nodes one step away before any that are two steps away', 'It always goes as deep as possible first', 'It sorts the nodes', 'It tries random paths'], a: 0, e: 'Exploring in rings means the first time you reach the goal is via the fewest steps.' },
          { k: 'fill', q: 'Fill the deque method that takes the oldest item in BFS.', code: '(square, dist) = queue.___()', a: ['popleft'], e: '«popleft()» removes from the front in O(1).' },
          {
            k: 'bug',
            code: R`from collections import deque
line = deque(["Ada", "Boris", "Chen"])
first = line.pop()
print("First in line:", first)`,
            a: 3,
            e: '«pop()» takes from the right end, giving «Chen». A queue should serve the front.',
            fix: 'first = line.popleft()'
          }
        ],
        p: {
          task: 'Represent a few opening transpositions as a graph (a dict of lists) and use BFS to find how many steps separate two positions.',
          code: R`from collections import deque

graph = {
    "start": ["e4", "d4"],
    "e4": ["e4 e5", "e4 c5"],
    "d4": ["d4 d5"],
    "e4 e5": ["e4 e5 Nf3"],
    "e4 c5": [], "d4 d5": [], "e4 e5 Nf3": [],
}

def steps(graph, start, goal):
    queue, seen = deque([(start, 0)]), {start}
    while queue:
        node, d = queue.popleft()
        if node == goal:
            return d
        for nxt in graph[node]:
            if nxt not in seen:
                seen.add(nxt)
                queue.append((nxt, d + 1))
    return -1

print(steps(graph, "start", "e4 e5 Nf3"))   # 3`
        }
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`class A:
    def hi(self): return "A"
class B(A):
    def hi(self): return "B" + super().hi()
print(B().hi())`,
        o: ['BA', 'B', 'A', 'AB'],
        a: 0,
        e: 'B.hi returns "B" plus the parent result "A".'
      },
      { k: 'mc', q: 'Two nested loops over the same list of n items usually take…', o: ['O(n²)', 'O(n)', 'O(log n)', 'O(1)'], a: 0, e: 'n iterations inside n iterations gives n × n.' },
      {
        k: 'out',
        code: R`class Piece:
    value = 0
class Rook(Piece):
    value = 5
print(Piece.value, Rook.value)`,
        o: ['0 5', '5 5', '0 0', '5 0'],
        a: 0,
        e: 'The subclass overrides the class attribute; the parent keeps its own.'
      },
      { k: 'mc', q: 'What does "composition" mean in OOP?', o: ['An object holds other objects and uses them', 'A class inherits from two parents', 'Combining two files into one', 'Writing functions inside functions'], a: 0, e: 'For example, a Game *has* a Board, rather than *being* one.' },
      {
        k: 'out',
        code: R`class V:
    def __init__(self, n):
        self.n = n
    def __add__(self, o):
        return V(self.n + o.n)
    def __repr__(self):
        return f"V({self.n})"

print(V(2) + V(3))`,
        o: ['V(5)', 'V(2)V(3)', '5', '<__main__.V object>'],
        a: 0,
        e: '«+» calls «__add__», and printing falls back to «__repr__» when there is no «__str__».'
      },
      { k: 'mc', q: 'How do «__str__» and «__repr__» differ?', o: ['«__str__» is friendly text for users; «__repr__» is precise text for developers', 'They are identical', '«__repr__» is only for numbers', '«__str__» is called by «len()»'], a: 0, e: 'print uses __str__; the REPL and containers use __repr__.' },
      { k: 'fill', q: 'Fill the decorator that makes a computed attribute read like a normal attribute.', code: R`@___
def title(self):
    return "GM"`, a: ['property'], e: '«@property» turns the method into an attribute-style getter.' },
      {
        k: 'out',
        code: R`class Board:
    @staticmethod
    def squares(n):
        return n * n

print(Board.squares(8))`,
        o: ['64', '16', 'Error: missing self', '8'],
        a: 0,
        e: 'A static method needs no object, so it can be called on the class directly.'
      },
      { k: 'mc', q: 'What does an «__init__.py» file in a folder traditionally mean?', o: ['The folder is a Python package', 'The folder holds tests only', 'The folder is hidden', 'Python must run it first on every start'], a: 0, e: 'It marks a regular package and runs when the package is imported.' },
      { k: 'mc', q: 'Why use «@pytest.mark.parametrize»?', o: ['To run the same test with several inputs', 'To make tests run in parallel', 'To skip a test', 'To time a test'], a: 0, e: 'One test function becomes one test case per parameter set.' },
      {
        k: 'out',
        code: R`def f(n):
    if n < 10:
        return n
    return f(n // 10) + n % 10

print(f(1234))`,
        o: ['10', '1234', '4', '24'],
        a: 0,
        e: 'It adds the digits recursively: 1 + 2 + 3 + 4 = 10.'
      },
      {
        k: 'bug',
        code: R`def length(items):
    if items == []:
        return 0
    return 1 + length(items)`,
        a: 4,
        e: 'The list never shrinks, so the recursion never reaches the base case.',
        fix: '    return 1 + length(items[1:])'
      },
      { k: 'out', code: 'print(sorted(["bb", "a", "ccc"], key=len, reverse=True))', o: ["['ccc', 'bb', 'a']", "['a', 'bb', 'ccc']", "['bb', 'a', 'ccc']", "['ccc', 'a', 'bb']"], a: 0, e: 'Sorted by length, longest first.' },
      { k: 'mc', q: 'For large n, which grows fastest?', o: ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'], a: 0, e: 'Quadratic growth outpaces n log n, linear and logarithmic.' },
      { k: 'fill', q: 'Fill the list method that pushes onto a stack.', code: 'stack.___(item)', a: ['append'], e: 'A Python list works as a stack with «append» (push) and «pop».' }
    ]
  });
})();
