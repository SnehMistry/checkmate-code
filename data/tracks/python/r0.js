/* Python — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('python', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'What is code? Your first program',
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
        m: ['Forgetting the quotes around text: «print(Hello)» makes Python look for a variable called «Hello».', 'Mixing quote types: «print("Hi\')» is an error. Start and end with the same quote.', 'Capital letters matter: «Print()» is not the same as «print()».'],
        s: 'A program is a sequence of instructions. «print()» displays values, strings go in quotes, and «#» starts a comment.',
        q: [
          {
            k: 'out',
            code: R`print("e4")
print(1 + 1)`,
            o: ['e4\n2', '"e4"\n1 + 1', 'e4 2', 'Error'],
            a: 0,
            e: 'Each «print()» puts its value on a new line. «1 + 1» is calculated first, giving 2.'
          },
          { k: 'mc', q: 'What does Python do with a line that starts with «#»?', o: ['Ignores it — it is a comment', 'Prints it', 'Deletes the file', 'Makes it bold'], a: 0, e: 'Comments are notes for humans; Python skips them.' },
          { k: 'fill', q: 'Complete the line so it shows «Check!» on screen.', code: '___("Check!")', a: ['print'], e: '«print» is the built-in function that displays values.' }
        ],
        p: {
          task: 'Write a program that prints your name on one line and your favourite chess piece on the next.',
          code: R`print("Your name here")
print("Knight")`
        }
      },
      {
        t: 'Variables and data types',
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
        m: ['Using «=» when you mean «==». One equals assigns; two equals compares.', 'Adding text and numbers: «"Rating: " + 1450» is a TypeError. Use «str(1450)» or an f-string.', 'Starting a name with a digit, like «1st_move».'],
        s: 'Variables are named boxes. Core types are int, float, str and bool. «type()» tells you what is inside a box.',
        q: [
          { k: 'mc', q: 'Which value is a **float**?', o: ['«3.0»', '«3»', '«"3"»', '«True»'], a: 0, e: 'A decimal point makes a float. «"3"» is a string.' },
          {
            k: 'out',
            code: R`moves = 10
moves = moves + 5
print(moves)`,
            o: ['15', '10', '105', 'moves'],
            a: 0,
            e: 'The box first holds 10, then is refilled with 10 + 5.'
          },
          {
            k: 'bug',
            code: R`name = "Magnus"
age = 34
print(name + " is " + age)`,
            a: 3,
            e: 'You cannot add a str and an int. Convert first: «str(age)».',
            fix: 'print(name + " is " + str(age))'
          }
        ],
        p: {
          task: 'Create variables for a piece name and how many squares it can move. Print a sentence using both (hint: use «str()»).',
          code: R`piece = "rook"
squares = 14
print("A " + piece + " can reach " + str(squares) + " squares")`
        }
      },
      {
        t: 'Operators, strings and f-strings',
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
        m: ['Expecting «7 / 2» to be 3. In Python 3 it is 3.5 — use «//» for whole-number division.', 'Forgetting the «f» in an f-string, which prints the braces literally.', 'Doing maths on «input()» without converting it with «int()».'],
        s: 'Arithmetic: + - * / // % **. Strings support «len()», indexing from 0, methods like «.upper()», and f-strings for formatting.',
        q: [
          { k: 'out', code: 'print(17 // 5, 17 % 5)', o: ['3 2', '3.4 2', '3 3', '2 3'], a: 0, e: '5 goes into 17 three times (17 // 5 = 3) with 2 left over (17 % 5 = 2).' },
          {
            k: 'out',
            code: R`p = "bishop"
print(p[1])`,
            o: ['i', 'b', 's', 'Error'],
            a: 0,
            e: 'Indexes start at 0: b is 0, i is 1.'
          },
          {
            k: 'fill',
            q: 'Fill the blank so the program prints «Rating: 900».',
            code: R`r = 900
print(___"Rating: {r}")`,
            a: ['f'],
            e: 'The «f» prefix turns the string into an f-string so «{r}» is replaced.'
          }
        ],
        p: {
          task: 'A knight jumps 3 squares per move. Print how many squares it covers in 12 moves, and use an f-string to print the answer in a sentence.',
          code: R`moves = 12
total = moves * 3
print(f"After {moves} moves the knight travelled {total} squares.")`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which line correctly stores the text «e4» in a variable?', o: ['«move = "e4"»', '«"e4" = move»', '«move == "e4"»', '«move: e4»'], a: 0, e: 'The variable name goes on the left of a single «=».' },
      {
        k: 'out',
        code: R`x = "3"
y = 3
print(x * y)`,
        o: ['333', '9', 'Error', '33'],
        a: 0,
        e: 'Multiplying a string by an int repeats it: "3" three times.'
      }
    ]
  });
})();
