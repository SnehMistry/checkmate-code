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
          { k: 'fill', q: 'Import only the «sqrt» function from the math module.', code: '___ math import sqrt', a: ['from'], e: '«from module import name».' }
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
          { k: 'mc', q: 'Binary search needs the data to be…', o: ['sorted', 'unique', 'numbers only', 'shorter than 100 items'], a: 0, e: 'Halving only works when the order tells you which half to discard.' }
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
      { k: 'mc', q: 'Two nested loops over the same list of n items usually take…', o: ['O(n²)', 'O(n)', 'O(log n)', 'O(1)'], a: 0, e: 'n iterations inside n iterations gives n × n.' }
    ]
  });
})();
