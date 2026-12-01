/* Python — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('python', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Making decisions with if',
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
        m: ['Forgetting the colon «:» at the end of an «if» line.', 'Wrong indentation — every line in a block needs the same number of spaces.', 'Writing «if x = 5:» instead of «if x == 5:».'],
        s: '«if / elif / else» choose which block runs. Conditions use comparison operators and «and / or / not». Indentation defines blocks.',
        q: [
          {
            k: 'out',
            code: R`score = 7
if score > 5:
    print("win")
elif score > 3:
    print("draw")
else:
    print("loss")`,
            o: ['win', 'draw', 'win\ndraw', 'loss'],
            a: 0,
            e: 'Only the first true branch runs. 7 > 5, so the others are skipped.'
          },
          { k: 'mc', q: 'What is «True and False»?', o: ['False', 'True', 'None', 'Error'], a: 0, e: '«and» needs both sides to be True.' },
          {
            k: 'bug',
            code: R`moves = 0
if moves == 0
    print("Stalemate?")`,
            a: 2,
            e: 'An «if» line must end with a colon.',
            fix: 'if moves == 0:'
          },
          {
            k: 'fill',
            q: 'Fill the operator so the message prints when the rating is anything other than 1500.',
            code: R`rating = 1400
if rating ___ 1500:
    print("Not exactly 1500")`,
            a: ['!='],
            e: '«!=» means "not equal to".'
          },
          {
            k: 'out',
            code: R`x = 5
if x > 10 or x == 5:
    print("A")
if not x > 3:
    print("B")
print("C")`,
            o: ['A\nC', 'A\nB\nC', 'C', 'B\nC'],
            a: 0,
            e: '«x == 5» makes the «or» true, so A prints. «x > 3» is true, so «not» makes it false and B is skipped. C always prints.'
          }
        ],
        p: {
          task: 'Set a variable «material» (your points minus your opponent\'s). Print «Winning», «Equal» or «Losing» depending on whether it is positive, zero or negative.',
          code: R`material = 3
if material > 0:
    print("Winning")
elif material == 0:
    print("Equal")
else:
    print("Losing")`
        }
      },
      {
        t: 'Truthiness, shortcuts and match',
        b: R`
### Every value can be a condition
You do not always need a comparison after «if». Python treats some values as **falsy** (they act like «False»):

- «False» and «None»
- zero: «0» and «0.0»
- empty things: «""», «[]», «{}», «()»

Everything else is **truthy**. This makes checks short and readable:

~~~python
captured = []
if captured:
    print("Something was captured")
else:
    print("No captures yet")        # this runs: an empty list is falsy

print(bool(""), bool("Ada"), bool(0), bool(-3))   # False True False True

nickname = ""
display = nickname or "Anonymous"   # «or» gives the first truthy value
print(display)                      # Anonymous
~~~

### One-line choices and chained comparisons
A **conditional expression** picks one of two values: «A if condition else B». You can also chain comparisons, just like in maths:

~~~python
rating = 2100
title = "Expert" if rating >= 2000 else "Improver"
print(title)                 # Expert

rank = 5
print(1 <= rank <= 8)        # True: rank is on the board
~~~

### The match statement
When you compare one value against many options, «match» (added in Python 3.10) can be clearer than a long «elif» chain. «|» means "or", and «case _» catches everything else:

~~~python
piece = "N"
match piece:
    case "K":
        print("king")
    case "Q":
        print("queen")
    case "B" | "N":
        print("minor piece")
    case _:
        print("something else")
# minor piece
~~~`,
        m: ['Writing «if x == True:» when «if x:» is enough (and clearer).', 'Forgetting that «0» is falsy, so «if score:» skips a real score of zero. Use «if score is not None:» when zero is valid.', 'Forgetting «case _» in a match, so unexpected values silently do nothing.'],
        s: 'Empty values, zero, «None» and «False» are falsy; everything else is truthy. «A if cond else B» picks a value in one line, comparisons can be chained, and «match / case» handles many options neatly.',
        q: [
          {
            k: 'out',
            code: R`if []:
    print("yes")
else:
    print("no")`,
            o: ['no', 'yes', 'Error', 'Nothing'],
            a: 0,
            e: 'An empty list is falsy, so the «else» branch runs.'
          },
          { k: 'mc', q: 'Which value is falsy?', o: ['«0»', '«"0"»', '«[0]»', '«" "»'], a: 0, e: 'The number zero is falsy. «"0"», «[0]» and «" "» are non-empty, so they are truthy.' },
          {
            k: 'out',
            code: R`x = 7
print("odd" if x % 2 else "even")`,
            o: ['odd', 'even', '1', 'True'],
            a: 0,
            e: '«7 % 2» is 1, which is truthy, so the expression gives «odd».'
          },
          { k: 'out', code: 'print(1 < 3 < 2)', o: ['False', 'True', 'Error', '2'], a: 0, e: 'A chain means «1 < 3 and 3 < 2». The second part is false.' },
          {
            k: 'fill',
            q: 'Fill the pattern that matches anything not caught above.',
            code: R`match move:
    case "O-O":
        print("castle")
    case ___:
        print("other move")`,
            a: ['_'],
            e: 'The wildcard pattern «_» matches any value.'
          },
          {
            k: 'bug',
            code: R`rank = 0
if 1 <= rank <= 8:
    print("on the board")
elif rank = 0:
    print("off the board")`,
            a: 4,
            e: 'A single «=» assigns and is a SyntaxError in a condition. Compare with «==».',
            fix: 'elif rank == 0:'
          }
        ],
        p: {
          task: 'Use «match» to turn a result code into words: «"W"» → «win», «"D"» → «draw», «"L"» → «loss», anything else → «unknown».',
          code: R`result = "D"
match result:
    case "W":
        print("win")
    case "D":
        print("draw")
    case "L":
        print("loss")
    case _:
        print("unknown")`
        }
      },
      {
        t: 'Loops: for and while',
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
        m: ['Infinite while loops: forgetting to change the variable the condition checks.', 'Off-by-one: «range(5)» gives 0–4, not 1–5.', 'Changing a list while looping over it.'],
        s: '«for» loops over sequences and «range()»; «while» repeats while a condition holds; «break» exits and «continue» skips.',
        q: [
          {
            k: 'out',
            code: R`for i in range(1, 4):
    print(i * i)`,
            o: ['1\n4\n9', '1\n4\n9\n16', '0\n1\n4', '1 4 9'],
            a: 0,
            e: '«range(1, 4)» is 1, 2, 3 — their squares are 1, 4, 9 on separate lines.'
          },
          { k: 'mc', q: 'How many times does «for x in range(10):» run?', o: ['10', '9', '11', 'Forever'], a: 0, e: 'range(10) gives 0 through 9: ten values.' },
          {
            k: 'fill',
            q: 'Complete the loop so it stops completely when it finds the king.',
            code: R`for p in ["pawn", "king", "rook"]:
    if p == "king":
        ___`,
            a: ['break'],
            e: '«break» exits the loop.'
          },
          {
            k: 'out',
            code: R`n = 1
while n < 20:
    n *= 3
print(n)`,
            o: ['27', '9', '20', '3'],
            a: 0,
            e: 'n goes 1 → 3 → 9 → 27. At 27 the condition «n < 20» is false, so the loop stops and prints 27.'
          },
          {
            k: 'bug',
            code: R`count = 3
while count > 0:
    print(count)
    count += 1`,
            a: 4,
            e: 'The count grows instead of shrinking, so the condition stays true for ever: an infinite loop.',
            fix: '    count -= 1'
          }
        ],
        p: {
          task: 'Print the 8 squares of the first rank: a1, b1, … h1 — use a «for» loop over the string «"abcdefgh"».',
          code: R`for file in "abcdefgh":
    print(file + "1")`
        }
      },
      {
        t: 'Lists: your first collection',
        b: R`
A **list** stores many values in order, inside square brackets. Think of it as a scoresheet: one move after another, and you can add more as the game goes on.

~~~python
moves = ["e4", "e5", "Nf3"]
print(moves[0])        # e4  (indexes start at 0)
print(len(moves))      # 3
moves.append("Nc6")    # add to the end
moves[1] = "c5"        # lists can be changed
print(moves)           # ['e4', 'c5', 'Nf3', 'Nc6']
print("Nf3" in moves)  # True
last = moves.pop()     # remove and return the last item
print(last, moves)     # Nc6 ['e4', 'c5', 'Nf3']
~~~

### Useful list tools
- «append(x)» adds at the end; «insert(i, x)» adds at position «i».
- «remove(x)» deletes the first «x»; «pop()» removes and returns the last item (or «pop(i)» for position «i»).
- «index(x)» finds the position of «x»; «count(x)» counts it.
- «sort()» sorts the list in place; «sorted(list)» returns a new sorted list.
- «sum», «min», «max» and «len» work on whole lists.

~~~python
scores = [3, 1, 4, 1, 5]
print(sum(scores), min(scores), max(scores))   # 14 1 5
print(scores.count(1), scores.index(4))        # 2 2
scores.sort()
print(scores)                                  # [1, 1, 3, 4, 5]

total = 0
for s in scores:
    total += s
print(total / len(scores))                     # 2.8
~~~

### Two names, one list
«b = a» does not copy a list — both names point to the same list. Use «a.copy()» when you want a separate copy:

~~~python
a = ["pawn"]
b = a
c = a.copy()
a.append("rook")
print(b)   # ['pawn', 'rook']  (same list as a)
print(c)   # ['pawn']          (an independent copy)
~~~`,
        m: ['Reading «items[len(items)]» — the last index is «len(items) - 1», so this raises IndexError.', 'Writing «moves = moves.append(x)»: «append» changes the list and returns «None».', 'Thinking «b = a» makes a copy of a list. It only adds a second name.'],
        s: 'Lists hold ordered, changeable values. Index from 0, add with «append» or «insert», remove with «pop» or «remove», check with «in», and summarise with «len», «sum», «min» and «max».',
        q: [
          {
            k: 'out',
            code: R`a = [1, 2, 3]
a.append(4)
print(len(a))`,
            o: ['4', '3', '5', '[1, 2, 3, 4]'],
            a: 0,
            e: 'After appending, the list has four items.'
          },
          {
            k: 'out',
            code: R`a = ["e4", "d4"]
a.insert(0, "c4")
print(a)`,
            o: ["['c4', 'e4', 'd4']", "['e4', 'd4', 'c4']", "['e4', 'c4', 'd4']", "['c4']"],
            a: 0,
            e: '«insert(0, x)» puts the new item at the front.'
          },
          { k: 'mc', q: 'What does «moves.pop()» do?', o: ['Removes the last item and returns it', 'Removes the first item and returns nothing', 'Deletes the whole list', 'Adds an item to the end'], a: 0, e: 'With no argument, «pop()» takes the last item off the list and gives it back.' },
          { k: 'fill', q: 'Fill the method that adds «"Bc4"» to the end of the list.', code: 'moves.___("Bc4")', a: ['append'], e: '«append» adds one item at the end.' },
          {
            k: 'bug',
            code: R`pieces = ["king", "queen", "rook"]
print(pieces[3])`,
            a: 2,
            e: 'The list has indexes 0, 1 and 2, so index 3 raises IndexError. The last item is «pieces[2]» (or «pieces[-1]»).',
            fix: 'print(pieces[2])'
          }
        ],
        p: {
          task: 'Start with a list of captured pieces. Add two more, remove one, then print the list, how many there are, and whether a queen was captured.',
          code: R`captured = ["pawn", "knight"]
captured.append("pawn")
captured.append("queen")
captured.remove("knight")
print(captured)
print(len(captured), "pieces captured")
print("Queen captured?", "queen" in captured)`
        }
      },
      {
        t: 'Loop helpers: enumerate, zip and nested loops',
        b: R`
### Counting with enumerate
When you need both the position and the item, use «enumerate()». The «start» argument sets the first number.

~~~python
moves = ["e4", "e5", "Nf3"]
for number, move in enumerate(moves, start=1):
    print(number, move)
# 1 e4
# 2 e5
# 3 Nf3
~~~

### Walking two lists together with zip
«zip()» pairs items from several sequences. It stops at the end of the shortest one.

~~~python
white = ["e4", "Nf3", "Bb5"]
black = ["e5", "Nc6"]
for w, b in zip(white, black):
    print(w, b)
# e4 e5
# Nf3 Nc6   (Bb5 has no partner, so zip stops)
~~~

### Loops inside loops
A **nested loop** runs the inner loop completely for every round of the outer loop — perfect for a grid like a chessboard:

~~~python
for rank in range(1, 3):
    for file in "abc":
        print(file + str(rank), end=" ")
    print()
# a1 b1 c1
# a2 b2 c2
~~~

### More patterns
~~~python
light = 0
for square in range(64):
    if square % 2 == 0:
        light += 1          # counting pattern
print(light)                # 32

for n in reversed(range(1, 4)):
    print(n, end=" ")       # 3 2 1
print()
~~~`,
        m: ['Writing «for i in range(len(items)):» and then «items[i]» when «enumerate(items)» gives both directly.', 'Expecting «zip» to keep going to the longest list — it stops at the shortest.', 'Putting a statement at the wrong indentation in a nested loop, so it runs too often or too rarely.'],
        s: '«enumerate» gives you position and item, «zip» walks several sequences side by side, and nested loops cover grids. Inner loops finish completely for each outer round.',
        q: [
          {
            k: 'out',
            code: R`for i, c in enumerate("ab"):
    print(i, c)`,
            o: ['0 a\n1 b', '1 a\n2 b', 'a 0\nb 1', '0 1'],
            a: 0,
            e: '«enumerate» starts at 0 unless you pass «start».'
          },
          {
            k: 'out',
            code: R`for a, b in zip([1, 2, 3], "xy"):
    print(a, b)`,
            o: ['1 x\n2 y', '1 x\n2 y\n3 None', '1 x\n2 y\n3', 'Error'],
            a: 0,
            e: '«zip» stops when the shorter sequence («"xy"») runs out.'
          },
          { k: 'mc', q: 'An outer loop «for r in range(8):» contains an inner loop «for f in range(8):» with one «print» inside. How many times does the «print» run?', o: ['64', '16', '8', '56'], a: 0, e: 'The inner loop runs 8 times for each of the 8 outer rounds: 8 × 8 = 64.' },
          { k: 'fill', q: 'Fill the blank so the moves are numbered from 1.', code: 'for i, move in ___(moves, start=1):', a: ['enumerate'], e: '«enumerate(seq, start=1)» yields (1, first), (2, second), …' },
          {
            k: 'bug',
            code: R`names = ["Ada", "Boris"]
ratings = [2810, 2765]
for name, rating in names, ratings:
    print(name, rating)`,
            a: 3,
            e: 'Without «zip», the loop walks the two lists themselves, printing «Ada Boris» and then «2810 2765». «zip» pairs them up.',
            fix: 'for name, rating in zip(names, ratings):'
          }
        ],
        p: {
          task: 'Print an 8 × 8 board where light squares are «.» and dark squares are «#». Square (rank, file) is dark when «(rank + file) % 2 == 0».',
          code: R`for rank in range(8, 0, -1):
    row = ""
    for file in range(1, 9):
        row += "#" if (rank + file) % 2 == 0 else "."
    print(row)`
        }
      },
      {
        t: 'Functions: reusable moves',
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
        m: ['Forgetting «return» — the function then gives back «None».', 'Calling a function before defining it in the file.', 'Using a mutable default like «def f(x=[])» — the same list is shared between calls.'],
        s: 'Use «def» to create functions, «return» to send back a value, defaults for optional parameters, and remember that local variables stay inside.',
        q: [
          {
            k: 'out',
            code: R`def add(a, b=10):
    return a + b

print(add(5), add(5, 1))`,
            o: ['15 6', '15 15', '6 6', 'Error'],
            a: 0,
            e: 'The first call uses the default b=10; the second passes b=1.'
          },
          {
            k: 'out',
            code: R`def f():
    x = 1

print(f())`,
            o: ['None', '1', 'x', 'Error'],
            a: 0,
            e: 'A function without «return» returns «None».'
          },
          {
            k: 'bug',
            code: R`def square(n):
    result = n * n

print(square(4))`,
            a: 2,
            e: 'The value is computed but never returned.',
            fix: '    return n * n'
          },
          { k: 'mc', q: 'In «def greet(name):» and «greet("Ada")», what are «name» and «"Ada"»?', o: ['«name» is a parameter; «"Ada"» is an argument', '«name» is an argument; «"Ada"» is a parameter', 'Both are parameters', 'Both are return values'], a: 0, e: 'A parameter is the name in the definition; an argument is the actual value passed in the call.' },
          {
            k: 'fill',
            q: 'Fill the keyword that starts a function definition.',
            code: R`___ greet(name):
    return "Hi " + name`,
            a: ['def'],
            e: '«def» defines a function.'
          }
        ],
        p: {
          task: 'Write «is_light_square(file, rank)» that returns True when a square is light. Hint: on a chessboard, a1 is dark; a square is light when «(file + rank)» is odd (with a=1).',
          code: R`def is_light_square(file, rank):
    return (file + rank) % 2 == 1

print(is_light_square(1, 1))  # a1 -> False (dark)
print(is_light_square(8, 1))  # h1 -> True (light)`
        }
      },
      {
        t: 'Scope: local and global variables',
        b: R`
**Scope** is the part of a program where a name can be seen. Python looks names up in layers, from the inside out: **L**ocal (inside the current function), **E**nclosing (outer functions), **G**lobal (the top of the file) and **B**uilt-in (names like «print» and «len»). People remember it as **LEGB**.

### Local and global
~~~python
moves_played = 12               # global: made at the top level

def show_status():
    message = "Status:"         # local: only exists inside the function
    print(message, moves_played, "moves")   # reading a global is fine

show_status()                   # Status: 12 moves
# print(message)  would be a NameError: message only lived inside show_status
~~~

### Shadowing
If a function assigns to a name, that name is local *for the whole function*, even if a global has the same name. The global is hidden ("shadowed"), not changed:

~~~python
colour = "white"

def switch():
    colour = "black"            # a new local variable
    print("inside:", colour)

switch()                        # inside: black
print("outside:", colour)       # outside: white
~~~

### Changing a global (and why to avoid it)
The «global» keyword lets a function reassign a global name. It works, but functions that quietly change globals are hard to test and reason about. Passing values in and returning results is usually better:

~~~python
counter = 0

def add_move_global():
    global counter
    counter += 1

def add_move(count):            # the cleaner way
    return count + 1

add_move_global()
counter = add_move(counter)
print(counter)                  # 2
~~~`,
        m: ['Expecting a variable created inside a function to exist afterwards outside it.', 'Writing «total += 1» inside a function when «total» is global, which raises UnboundLocalError because assignment makes «total» local.', 'Using «global» everywhere instead of parameters and return values.'],
        s: 'Names are looked up Local → Enclosing → Global → Built-in. Assigning inside a function creates a local name. Prefer parameters and «return» to the «global» keyword.',
        q: [
          {
            k: 'out',
            code: R`piece = "rook"
def change():
    piece = "queen"
    return piece
print(change(), piece)`,
            o: ['queen rook', 'queen queen', 'rook rook', 'rook queen'],
            a: 0,
            e: 'The function creates its own local «piece». The global one is untouched.'
          },
          {
            k: 'out',
            code: R`n = 1
def bump():
    global n
    n = n * 10
bump()
bump()
print(n)`,
            o: ['100', '10', '1', '20'],
            a: 0,
            e: '«global n» lets the function reassign the global name: 1 → 10 → 100.'
          },
          { k: 'mc', q: 'What happens to a function\'s local variables when it returns?', o: ['They are discarded', 'They become global', 'They are saved for the next call', 'They are printed'], a: 0, e: 'Each call gets fresh local variables that disappear when the call ends.' },
          { k: 'mc', q: 'In what order does Python look up a name?', o: ['Local, Enclosing, Global, Built-in', 'Global, Local, Built-in, Enclosing', 'Built-in first, then Global', 'Alphabetical order'], a: 0, e: 'The LEGB rule: innermost scope first.' },
          {
            k: 'fill',
            q: 'Fill the keyword that lets this function reassign the top-level «score».',
            code: R`score = 0
def win():
    ___ score
    score += 1`,
            a: ['global'],
            e: '«global score» tells Python to use the module-level name instead of making a local one.'
          },
          {
            k: 'bug',
            code: R`def make_score():
    score = 10
    return score
make_score()
print(score)`,
            a: 4,
            e: '«score» is local to the function, so line 5 raises NameError. Store the returned value.',
            fix: 'score = make_score()'
          }
        ],
        p: {
          task: 'Rewrite this code so it does not use «global»: make «record_win» take the current wins and return the new total.',
          code: R`def record_win(wins):
    return wins + 1

wins = 0
wins = record_win(wins)
wins = record_win(wins)
print("Wins:", wins)`
        }
      },
      {
        t: 'Problem solving step by step',
        b: R`
Knowing the pieces is not the same as winning games. Solving programming problems is a skill too, and it has a method:

1. **Understand** — say the problem in your own words. What goes in? What comes out?
2. **Examples** — work a few small cases by hand, including edge cases (an empty list, one item, all the same).
3. **Plan** — write the steps in plain words first (this is called **pseudocode**).
4. **Code** — turn one step at a time into Python.
5. **Test** — run your examples. Did you get what you worked out by hand?
6. **Improve** — tidy names, remove repetition, then think about speed.

### Example: tournament points
*Problem:* given results like «"W"», «"D"» and «"L"», add up the points (win 1, draw ½, loss 0).

Plan: start at 0; for each result add 1 for a win, 0.5 for a draw.

~~~python
results = ["W", "D", "L", "W", "W"]
points = 0
for r in results:
    if r == "W":
        points += 1
    elif r == "D":
        points += 0.5
print(points)   # 3.5
~~~

### Example: longest winning streak
Plan: keep a «current» streak and the «best» so far. A win adds to «current»; anything else resets it.

~~~python
def longest_streak(results):
    best = 0
    current = 0
    for r in results:
        if r == "W":
            current += 1
            best = max(best, current)
        else:
            current = 0
    return best

print(longest_streak(["W", "W", "L", "W", "W", "W", "D"]))  # 3
print(longest_streak([]))                                  # 0 (edge case)
~~~

### Look for a neat insight
A knight moves 1 square one way and 2 the other. So the product of the distances is always 2:

~~~python
def is_knight_move(dx, dy):
    return abs(dx) * abs(dy) == 2

print(is_knight_move(1, 2), is_knight_move(-2, 1), is_knight_move(2, 2))
# True True False
~~~`,
        m: ['Starting to type before you understand the problem or have an example worked out.', 'Forgetting edge cases such as an empty list, which can cause a ZeroDivisionError or a wrong answer.', 'Writing the whole program at once and only then running it. Build and test in small steps.'],
        s: 'Understand the problem, work examples by hand, plan in plain words, code one step at a time, test (especially edge cases), then improve.',
        q: [
          { k: 'mc', q: 'What should you do first with a new problem?', o: ['Make sure you understand it and work an example by hand', 'Start typing code immediately', 'Optimise for speed', 'Search for a library'], a: 0, e: 'Understanding and examples stop you solving the wrong problem.' },
          { k: 'mc', q: 'What is pseudocode?', o: ['The steps of a solution written in plain words', 'Python code that has bugs', 'A special Python module', 'Code that runs twice as fast'], a: 0, e: 'Pseudocode is a plain-language plan you can turn into real code.' },
          {
            k: 'out',
            code: R`count = 0
for ch in "checkmate":
    if ch in "aeiou":
        count += 1
print(count)`,
            o: ['3', '2', '4', '9'],
            a: 0,
            e: 'The vowels in «checkmate» are e, a and e.'
          },
          {
            k: 'out',
            code: R`best = None
for n in [4, 9, 2]:
    if best is None or n > best:
        best = n
print(best)`,
            o: ['9', '4', '2', 'None'],
            a: 0,
            e: 'This is the "keep the best so far" pattern: 4, then 9 beats it, and 2 does not.'
          },
          {
            k: 'fill',
            q: 'Fill the blank to handle the empty-list edge case.',
            code: R`def average(nums):
    if ___ nums:
        return 0
    return sum(nums) / len(nums)`,
            a: ['not'],
            e: 'An empty list is falsy, so «not nums» is true when there is nothing to average.'
          },
          {
            k: 'bug',
            code: R`def average(nums):
    total = 0
    for n in nums:
        total += n
        return total / len(nums)
print(average([2, 4, 6]))`,
            a: 5,
            e: 'The «return» is inside the loop, so the function stops after the first number. It should be after the loop.',
            fix: '    return total / len(nums)'
          }
        ],
        p: {
          task: 'Write «count_material(pieces)» that takes a string like «"QRRBNPPP"» and returns the total value (P=1, N=3, B=3, R=5, Q=9). Test it with an empty string too.',
          code: R`def count_material(pieces):
    total = 0
    for p in pieces:
        if p == "P":
            total += 1
        elif p in "NB":
            total += 3
        elif p == "R":
            total += 5
        elif p == "Q":
            total += 9
    return total

print(count_material("QRRBNPPP"))  # 28
print(count_material(""))          # 0`
        }
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`total = 0
for n in range(5):
    if n % 2 == 0:
        total += n
print(total)`,
        o: ['6', '10', '4', '9'],
        a: 0,
        e: 'Even numbers in 0–4 are 0, 2, 4. Their sum is 6.'
      },
      { k: 'mc', q: 'Which keyword skips the rest of the current loop round?', o: ['«continue»', '«break»', '«pass»', '«return»'], a: 0, e: '«continue» jumps to the next iteration; «break» leaves the loop.' },
      {
        k: 'out',
        code: R`minutes = 15
if minutes < 3:
    print("bullet")
elif minutes < 10:
    print("blitz")
elif minutes < 60:
    print("rapid")
else:
    print("classical")`,
        o: ['rapid', 'blitz', 'classical', 'blitz\nrapid'],
        a: 0,
        e: '15 is not below 3 or 10, but it is below 60, so «rapid» is the first true branch.'
      },
      { k: 'mc', q: 'What is «bool("False")»?', o: ['True', 'False', 'None', 'Error'], a: 0, e: 'Any non-empty string is truthy, even the text «"False"».' },
      {
        k: 'out',
        code: R`name = ""
print(name or "Guest")`,
        o: ['Guest', '""', 'False', 'Nothing is printed'],
        a: 0,
        e: '«or» returns the first truthy value. The empty string is falsy, so «"Guest"» is used.'
      },
      { k: 'fill', q: 'Complete the conditional expression.', code: 'label = "even" ___ n % 2 == 0 else "odd"', a: ['if'], e: 'The form is «value_if_true if condition else value_if_false».' },
      {
        k: 'out',
        code: R`for i in range(10, 0, -3):
    print(i, end=" ")`,
        o: ['10 7 4 1', '10 7 4', '9 6 3', '10 7 4 1 -2'],
        a: 0,
        e: 'Start at 10 and step by -3 while above 0: 10, 7, 4, 1.'
      },
      {
        k: 'bug',
        code: R`# print the numbers 1 to 5
for i in range(1, 5):
    print(i)`,
        a: 2,
        e: '«range» stops before its end value, so «range(1, 5)» only gives 1 to 4.',
        fix: 'for i in range(1, 6):'
      },
      {
        k: 'out',
        code: R`a = [5, 3, 8]
a.sort()
a.append(1)
print(a[0], a[-1])`,
        o: ['3 1', '1 8', '5 1', '3 8'],
        a: 0,
        e: 'After sorting, the list is [3, 5, 8]; appending 1 gives [3, 5, 8, 1].'
      },
      { k: 'mc', q: 'Which list method deletes the first item equal to a given value?', o: ['«remove(x)»', '«pop(x)»', '«delete(x)»', '«discard(x)»'], a: 0, e: '«remove» searches by value; «pop» works by position.' },
      { k: 'out', code: 'print(list(zip("ab", [1, 2])))', o: ["[('a', 1), ('b', 2)]", "['a', 1, 'b', 2]", "[('a', 'b'), (1, 2)]", "{'a': 1, 'b': 2}"], a: 0, e: '«zip» pairs the items into tuples; «list» collects them.' },
      {
        k: 'out',
        code: R`def f(a, b=2, c=3):
    return a + b * c
print(f(1), f(1, c=10))`,
        o: ['7 21', '9 21', '7 13', '6 30'],
        a: 0,
        e: '«f(1)» is 1 + 2 × 3 = 7. «f(1, c=10)» is 1 + 2 × 10 = 21.'
      },
      {
        k: 'bug',
        code: R`def area(width, height):
    return width * height
print(area(3))`,
        a: 3,
        e: 'The function needs two arguments, so the call raises a TypeError (missing «height»).',
        fix: 'print(area(3, 4))'
      },
      { k: 'mc', q: 'A variable is created inside a function. What happens if you print it outside the function?', o: ['NameError: it only exists inside the function', 'It prints its last value', 'It prints None', 'It prints 0'], a: 0, e: 'Local variables vanish when the function finishes.' },
      {
        k: 'fill',
        q: 'Fill the operator that adds one win to the count.',
        code: R`def count_wins(results):
    wins = 0
    for r in results:
        if r == "W":
            wins ___ 1
    return wins`,
        a: ['+='],
        e: '«wins += 1» is short for «wins = wins + 1».'
      }
    ]
  });
})();
