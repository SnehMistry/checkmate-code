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
          }
        ],
        p: {
          task: 'Print the 8 squares of the first rank: a1, b1, … h1 — use a «for» loop over the string «"abcdefgh"».',
          code: R`for file in "abcdefgh":
    print(file + "1")`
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
          }
        ],
        p: {
          task: 'Write «is_light_square(file, rank)» that returns True when a square is light. Hint: on a chessboard, a1 is dark; a square is light when «(file + rank)» is odd (with a=1).',
          code: R`def is_light_square(file, rank):
    return (file + rank) % 2 == 1

print(is_light_square(1, 1))  # a1 -> False (dark)
print(is_light_square(8, 1))  # h1 -> True (light)`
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
      { k: 'mc', q: 'Which keyword skips the rest of the current loop round?', o: ['«continue»', '«break»', '«pass»', '«return»'], a: 0, e: '«continue» jumps to the next iteration; «break» leaves the loop.' }
    ]
  });
})();
