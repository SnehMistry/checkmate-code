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
Python is famous for being readable. There are no semicolons or curly braces — the code looks almost like English, which makes it the perfect opening for beginners.

### Printing several values
Give «print()» several values separated by commas and it shows them on one line with a space between each:

~~~python
print("White", "moves", "first")    # White moves first
print("Squares on a board:", 8 * 8) # Squares on a board: 64
print("Pieces per side:", 16)       # Pieces per side: 16
~~~`,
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
          { k: 'fill', q: 'Complete the line so it shows «Check!» on screen.', code: '___("Check!")', a: ['print'], e: '«print» is the built-in function that displays values.' },
          { k: 'mc', q: 'In what order does Python run the lines of a simple program?', o: ['From top to bottom, one after another', 'From bottom to top', 'All at the same time', 'In a random order'], a: 0, e: 'Python follows your instructions in order, like moves in a game record.' },
          {
            k: 'bug',
            code: R`print("Good game")
Print("Rematch?")`,
            a: 2,
            e: 'Python is case-sensitive. «Print» is not defined; the function is «print».',
            fix: 'print("Rematch?")'
          }
        ],
        p: {
          task: 'Write a program that prints your name on one line and your favourite chess piece on the next.',
          code: R`print("Your name here")
print("Knight")`
        }
      },
      {
        t: 'Python today: installing it and using the REPL',
        b: R`
Python was created by Guido van Rossum and first released in 1991. Today it is one of the most popular languages in the world. You will find it in:

- **Data science and AI** — libraries such as pandas, NumPy and PyTorch.
- **Websites and web services** — frameworks such as Django, Flask and FastAPI.
- **Automation** — small scripts that rename files, fill spreadsheets or check websites.
- **Science and education** — from astronomy to school classrooms.

### Three ways to run Python
1. **Right here in the browser.** Every runnable example on this site has a ▶ Run button.
2. **Install it on your computer.** Download it from [python.org](https://www.python.org/downloads/). Most Linux systems already have it, and on macOS you can also install it with Homebrew. Then check the version in a terminal:

~~~bash
python3 --version
~~~

On Windows the command is often «py» or «python» instead of «python3».

3. **Use the REPL.** Type «python3» on its own and you get an interactive prompt, «>>>». REPL stands for *Read, Evaluate, Print, Loop*: it reads one line, works it out, shows the result and waits for the next. Type «exit()» to leave.

~~~text
>>> 2 + 2
4
>>> "pawn" * 3
'pawnpawnpawn'
~~~

### Scripts
For anything longer than a line or two, save your code in a file ending in «.py» and run it:

~~~python
# hello.py  — run it with:  python3 hello.py
print("Hello from a script!")
print("Python can count:", 1 + 2 + 3)
~~~

One important difference: the REPL shows the value of every expression automatically, but a script only shows what you «print()».

~~~python
7 * 6          # worked out, then thrown away: nothing appears
print(7 * 6)   # 42
~~~`,
        m: ['Typing «python3 hello.py» inside the REPL (after «>>>»). That command belongs in the terminal, not inside Python.', 'Expecting a script to show values without «print()» because the REPL does.', 'Having several Python versions installed and not checking which one runs — use «python3 --version».'],
        s: 'Python is a popular, general-purpose language used for AI, data, the web and automation. Run it in the browser, in the interactive REPL («>>>»), or as a «.py» script with «python3 file.py».',
        q: [
          { k: 'mc', q: 'What does the REPL prompt look like?', o: ['«>>>»', '«$$$»', '«//»', '«#!»'], a: 0, e: 'The interactive Python prompt is three greater-than signs.' },
          { k: 'mc', q: 'How do you run a script saved as «hello.py» from a terminal?', o: ['«python3 hello.py»', '«run hello»', '«print(hello.py)»', '«hello.py --python»'], a: 0, e: 'Give the interpreter the file name: «python3 hello.py» (or «py hello.py» on Windows).' },
          {
            k: 'out',
            code: R`7 * 6
print("done")`,
            o: ['done', '42\ndone', '42', '7 * 6\ndone'],
            a: 0,
            e: 'In a script, a bare expression is calculated and thrown away. Only «print()» shows output.'
          },
          { k: 'fill', q: 'Complete the terminal command that shows which Python version is installed.', code: 'python3 ___', a: ['--version', '-V'], e: '«--version» (or the short form «-V») prints the version number.' },
          { k: 'mc', q: 'Which of these is a real, common use of Python today?', o: ['Data science and machine learning', 'Writing graphics card firmware only', 'It is only used in museums', 'Styling web pages instead of CSS'], a: 0, e: 'Python is a leading language for data science and AI, as well as web back ends and automation.' }
        ],
        p: {
          task: 'Install Python (or use the Run button), then write a script that prints the year Python was first released and how many years ago that was.',
          code: R`first_release = 1991
this_year = 2026
print("Python first appeared in", first_release)
print("That was", this_year - first_release, "years ago")`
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
«int("42")» turns text into a number, «str(42)» turns a number into text, and «float("3.5")» makes a decimal.

~~~python
text = "42"
number = int(text)
print(number + 8)          # 50
print(text + "8")          # 428  (joining text, not adding)
print(float("3.5") * 2)    # 7.0
print(str(64) + " squares") # 64 squares
print(bool(0), bool(5))    # False True
~~~`,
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
          },
          { k: 'out', code: 'print(int("7") + 3)', o: ['10', '73', '"7"3', 'Error'], a: 0, e: '«int("7")» turns the text into the number 7, and 7 + 3 is 10.' },
          { k: 'fill', q: 'Fill the blank to turn the text «"3.5"» into a decimal number.', code: 'x = ___("3.5")', a: ['float'], e: '«float()» converts text such as «"3.5"» into the decimal number 3.5.' }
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
        s: 'Arithmetic: «+ - * / // % **». Strings support «len()», indexing from 0, methods like «.upper()», and f-strings for formatting.',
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
          },
          { k: 'mc', q: 'Which operator gives the remainder after division?', o: ['«%»', '«//»', '«/»', '«**»'], a: 0, e: '«%» (modulo) gives what is left over: «10 % 3» is 1.' },
          {
            k: 'bug',
            code: R`squares = 64
half = squares // 2
print("Half the board: " + half)`,
            a: 3,
            e: '«half» is an int, and you cannot join an int to a str with «+». Convert it with «str()» or use an f-string.',
            fix: 'print("Half the board: " + str(half))'
          }
        ],
        p: {
          task: 'A knight jumps 3 squares per move. Print how many squares it covers in 12 moves, and use an f-string to print the answer in a sentence.',
          code: R`moves = 12
total = moves * 3
print(f"After {moves} moves the knight travelled {total} squares.")`
        }
      },
      {
        t: 'Slicing strings and string methods',
        b: R`
A string is a row of characters, a bit like the squares along one rank of the board. Each character has a position called an **index**, starting at 0. Negative indexes count from the end: «-1» is the last character.

### Slicing
A **slice** «text[start:stop]» takes the characters from «start» up to, but not including, «stop». Leave a number out to go from the beginning or to the end.

~~~python
word = "checkmate"
print(word[0:5])    # check
print(word[5:])     # mate
print(word[-4:])    # mate
print(word[:3])     # che
print(word[::-1])   # etamkcehc  (a step of -1 walks backwards)
print(word[::2])    # cekae      (every second character)
~~~

### Methods
A **method** is a function that belongs to a value. You call it with a dot: «value.method()». Strings have dozens of useful ones:

~~~python
move = "  Nf3  "
clean = move.strip()               # removes spaces at both ends
print(clean)                       # Nf3
print(clean.lower())               # nf3
print(clean.startswith("N"))       # True
print("e4 e5 Nf3".split())         # ['e4', 'e5', 'Nf3']
print("-".join(["a", "b", "c"]))   # a-b-c
print("pawn".replace("p", "P"))    # Pawn
print("queen".count("e"))          # 2
print("mate" in "checkmate")       # True
~~~

### Strings never change
Strings are **immutable**: you cannot change one character in place. Methods such as «.upper()» give you a *new* string and leave the original alone. To keep the result, store it: «name = name.upper()».`,
        m: ['Expecting «word[2:5]» to include index 5. The stop position is never included.', 'Calling «text.upper()» and forgetting to store the result — the original string does not change.', 'Trying to change one letter with «text[0] = "C"», which raises a TypeError.'],
        s: 'Index strings from 0 (or from -1 at the end), slice them with «[start:stop:step]», and use methods such as «strip», «lower», «split», «join» and «replace». Strings are immutable, so methods return new strings.',
        q: [
          { k: 'out', code: 'print("knight"[1:4])', o: ['nig', 'kni', 'nigh', 'igh'], a: 0, e: 'Indexes 1, 2 and 3 are «n», «i» and «g». The stop index 4 is not included.' },
          { k: 'out', code: 'print("a,b,c".split(","))', o: ["['a', 'b', 'c']", 'a b c', "['a,b,c']", 'abc'], a: 0, e: '«split(",")» cuts the string at every comma and returns a list of the pieces.' },
          { k: 'mc', q: 'What is «"rook"[-1]»?', o: ['«"k"»', '«"r"»', '«"o"»', 'An error'], a: 0, e: 'Index -1 is always the last character.' },
          { k: 'fill', q: 'Fill the blank to remove the spaces around the move.', code: 'print("  e4  ".___())', a: ['strip'], e: '«strip()» removes whitespace from both ends of a string.' },
          {
            k: 'bug',
            code: R`name = "magnus"
name[0] = "M"
print(name)`,
            a: 2,
            e: 'Strings are immutable, so assigning to one index raises a TypeError. Build a new string instead (or use «name.capitalize()»).',
            fix: 'name = "M" + name[1:]'
          }
        ],
        p: {
          task: 'Given a move list written as one string, print how many moves there are, the first move, and the last move in capitals.',
          code: R`game = "e4 e5 Nf3 Nc6 Bb5 a6"
moves = game.split()
print(len(moves), "moves")
print("First:", moves[0])
print("Last:", moves[-1].upper())`
        }
      },
      {
        t: 'Input and output',
        b: R`
Programs talk to people through **output** (what they show) and **input** (what they read).

### More control over print()
«print()» has two handy options. «sep» sets what goes *between* values (a space by default) and «end» sets what goes at the *end* (a new line by default).

~~~python
print("a", "b", "c")             # a b c
print("a", "b", "c", sep="-")    # a-b-c
print("Thinking", end="...")
print("done")                    # Thinking...done
print()                          # an empty line
print("e4", "e5", sep="\n")      # each on its own line
~~~

### Reading input
«input()» shows a message, waits for the user to type something and press Enter, then gives back what they typed — **always as a string**. Convert it with «int()» or «float()» if you need a number.

~~~python norun
name = input("What is your name? ")
rating = int(input("What is your rating? "))
print("Good luck,", name)
print("Your next goal is", rating + 100)
~~~

### Neat number formatting
Inside an f-string you can add a **format spec** after a colon:

~~~python
pi = 3.14159
print(f"{pi:.2f}")          # 3.14  (two decimal places)
print(f"{42:5}|")           #    42|  (at least 5 characters wide)
print(f"{'e4':>5}|")        #    e4|  (right-aligned)
print(f"{1234567:,}")       # 1,234,567
print(f"{0.75:.0%}")        # 75%
~~~`,
        m: ['Doing maths on the result of «input()» without converting it: «input() + 1» is a TypeError.', 'Forgetting a space at the end of the prompt, so the user\'s typing is squashed against the question.', 'Writing «sep» or «end» without the «=», for example «print("a", "b", "-")», which just prints a third value.'],
        s: '«print()» shows values, with «sep» between them and «end» after them. «input()» reads a line of text as a string, so convert it before doing maths. Format specs like «:.2f» make numbers tidy.',
        q: [
          { k: 'out', code: 'print("x", "y", sep="")', o: ['xy', 'x y', 'x\ny', 'x,y'], a: 0, e: 'An empty separator means nothing goes between the values.' },
          {
            k: 'out',
            code: R`print("a", end=" ")
print("b")`,
            o: ['a b', 'a\nb', 'ab', 'a  b'],
            a: 0,
            e: 'The first print ends with a space instead of a new line, so «b» follows on the same line.'
          },
          { k: 'mc', q: 'What type of value does «input()» return?', o: ['Always a string (str)', 'An int when you type digits', 'A float', 'Whatever type the user chooses'], a: 0, e: '«input()» always returns text. Convert it with «int()» or «float()» when you need a number.' },
          { k: 'fill', q: 'Fill the format spec so this prints «3.14».', code: 'print(f"{3.14159:___}")', a: ['.2f'], e: '«.2f» means a fixed-point number with two digits after the decimal point.' },
          {
            k: 'bug',
            code: R`age = input("Age? ")
print("Next year you will be", age + 1)`,
            a: 1,
            e: '«input()» returns a string, and a string plus an int is a TypeError. Convert the input to an int when you read it.',
            fix: 'age = int(input("Age? "))'
          }
        ],
        p: {
          task: 'Ask the user for their name and their favourite opening, then print a friendly sentence using both. (Run it on your own computer, or replace the «input()» calls with fixed strings to try it here.)',
          code: R`name = input("Your name? ")
opening = input("Favourite opening? ")
print(f"{name} likes to play the {opening}.")`
        }
      },
      {
        t: 'Comments and readable code',
        b: R`
Code is read far more often than it is written — by teammates, and by you in six months' time. Good programmers write for humans first.

### Comments
A **comment** starts with «#» and runs to the end of the line. Python ignores it completely. The best comments explain **why**, because the code already shows **what**.

~~~python
# Material count: pawn 1, knight 3, bishop 3, rook 5, queen 9
white = 39   # a full set of pieces: 8 + 6 + 6 + 10 + 9
black = 36   # black has lost a knight
print(white - black)   # 3

# print("debug line")   <- "commented out": Python skips it
~~~

### Docstrings
A **docstring** is a string in triple quotes placed first inside a function (you will write your own functions in the next rank). Tools and editors show it as help text.

~~~python
def queen_value():
    """Return the usual point value of a queen."""
    return 9

print(queen_value())          # 9
print(queen_value.__doc__)    # Return the usual point value of a queen.
~~~

### Names are the best comments
Clear variable names often make a comment unnecessary:

~~~python
# Hard to read
a = 8
b = a * a
print(b)

# Easy to read
board_width = 8
square_count = board_width * board_width
print(square_count)   # 64
~~~

### Blank lines and spacing
Leave a blank line between groups of related lines, and put spaces around operators: «total = a + b», not «total=a+b». It is like a tidy scoresheet — easier to follow.`,
        m: ['Comments that repeat the code, such as «x = x + 1  # add 1 to x». Explain the reason instead.', 'Leaving comments that are out of date after the code changed — a wrong comment is worse than none.', 'One-letter names like «a», «b» and «x» everywhere, which force readers to guess.'],
        s: '«#» starts a comment that Python ignores. Triple-quoted docstrings document functions. Clear names, blank lines between groups and spaces around operators make code readable.',
        q: [
          { k: 'mc', q: 'What makes a comment most useful?', o: ['It explains why the code does something', 'It repeats exactly what each line does', 'It is as long as possible', 'It is written in capital letters'], a: 0, e: 'The code already shows what happens; good comments explain the reasoning.' },
          {
            k: 'out',
            code: R`# print("hidden")
print("shown")  # print("also hidden")`,
            o: ['shown', 'hidden\nshown', 'shown\nalso hidden', 'Nothing'],
            a: 0,
            e: 'Everything after «#» on a line is ignored, so only «shown» is printed.'
          },
          { k: 'mc', q: 'Which quotes are normally used for a docstring?', o: ['Triple quotes «"""…"""»', 'Backslashes «\\…\\»', 'Angle brackets «<…>»', 'A «#» at both ends'], a: 0, e: 'Docstrings are string literals in triple double quotes, by convention.' },
          { k: 'fill', q: 'Fill the blank so Python ignores this note.', code: '___ remember to castle early', a: ['#'], e: 'A «#» turns the rest of the line into a comment.' },
          {
            k: 'bug',
            code: R`print("Start")
This line explains the next step
print("End")`,
            a: 2,
            e: 'A note written without «#» is treated as code, which causes a SyntaxError.',
            fix: '# This line explains the next step'
          }
        ],
        p: {
          task: 'Tidy this program: give the variables meaningful names and add one comment that explains why.',
          code: R`# Before: x = 64; y = 32; print(x - y)
squares_on_board = 64
squares_with_pieces = 32   # both sides start with 16 pieces
empty_squares = squares_on_board - squares_with_pieces
print(empty_squares)`
        }
      },
      {
        t: 'Reading error messages',
        b: R`
Every programmer sees errors every day. An error message is not a telling-off — it is a clue, like an arbiter pointing at the exact illegal move.

### Anatomy of a traceback
When Python hits a problem it stops and prints a **traceback**:

~~~python
print("Before the error")
print(10 / 0)
print("This never runs")
~~~

Running that shows something like:

~~~text
Before the error
Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print(10 / 0)
ZeroDivisionError: division by zero
~~~

Read it **from the bottom up**:
1. The last line names the **error type** («ZeroDivisionError») and a message.
2. Just above, you see the **file, line number** and the line itself.
3. Higher lines (in bigger programs) show the chain of calls that led there.

Recent versions of Python also draw little «^» markers under the exact part that failed.

### Common error types
- **SyntaxError** — the code is not valid Python (missing quote, bracket or colon). Nothing runs at all.
- **IndentationError** — spaces at the start of a line are wrong.
- **NameError** — you used a name that does not exist, often a typo.
- **TypeError** — an operation got the wrong type, like «"Rating: " + 1500».
- **ValueError** — right type, bad value, like «int("abc")».
- **ZeroDivisionError** — dividing by zero.

~~~python
score = 10
print(scroe)   # NameError: name 'scroe' is not defined. Did you mean: 'score'?
~~~

Python often suggests a fix ("Did you mean…?"). Read it!

### A debugging routine
1. Read the last line. 2. Go to the line number. 3. Check spelling, quotes, brackets and types. 4. Change one thing and run again.`,
        m: ['Reading the traceback from the top and getting lost. Start at the last line.', 'Looking only at the reported line: a SyntaxError is sometimes caused by an unclosed bracket or quote on the line *before*.', 'Changing many things at once, so you cannot tell which change fixed it.'],
        s: 'A traceback shows where and why a program stopped. Read it bottom-up: error type and message, then the line number. Learn the common types: SyntaxError, IndentationError, NameError, TypeError, ValueError and ZeroDivisionError.',
        q: [
          { k: 'mc', q: 'Which part of a traceback should you read first?', o: ['The last line, with the error type and message', 'The first line', 'The middle line', 'None of it — just guess'], a: 0, e: 'The last line names the error; the lines above show where it happened.' },
          { k: 'mc', q: 'What usually causes a NameError?', o: ['Using a name that was never defined, often a typo', 'Dividing by zero', 'A number that is too big', 'Missing indentation'], a: 0, e: 'NameError means Python cannot find that variable or function name.' },
          { k: 'mc', q: 'Which error does «int("abc")» raise?', o: ['ValueError', 'TypeError', 'NameError', 'SyntaxError'], a: 0, e: '«int()» accepts strings, but «"abc"» is not a valid number: right type, wrong value.' },
          {
            k: 'out',
            code: R`x = "5"
print(int(x) + 1)`,
            o: ['6', '51', 'TypeError', '"5"1'],
            a: 0,
            e: 'Converting first avoids a TypeError: «int("5")» is 5, plus 1 is 6.'
          },
          {
            k: 'bug',
            code: R`score = 10
prnt(score)`,
            a: 2,
            e: '«prnt» is a typo, so Python raises a NameError on line 2.',
            fix: 'print(score)'
          },
          { k: 'fill', q: 'Complete the error type Python shows for an unknown name.', code: `___Error: name 'scroe' is not defined`, a: ['Name'], e: 'Unknown names cause a NameError.' }
        ],
        p: {
          task: 'This program has three errors. Run it, read each traceback from the bottom up, and fix the errors one at a time until it prints all three lines.',
          code: R`player = "Ada"
rating = "1500"
print("Player: " + plyer)
print("Next goal: " + rating + 100)
print("Games played: " + 12)`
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
      },
      { k: 'mc', q: 'Which of these is a valid Python string?', o: ['«\'knight\'»', '«knight»', '«"knight\'»', '«(knight)»'], a: 0, e: 'A string needs matching quotes at both ends, single or double.' },
      { k: 'mc', q: 'You type «3 + 4» at the «>>>» prompt. What happens?', o: ['The REPL shows 7', 'Nothing, because there is no print()', 'It shows «3 + 4»', 'It saves a file'], a: 0, e: 'The REPL evaluates each expression and shows its value automatically.' },
      {
        k: 'out',
        code: R`a = 5
b = a
a = 10
print(b)`,
        o: ['5', '10', '15', 'a'],
        a: 0,
        e: '«b» was given the value 5. Refilling «a» later does not change «b».'
      },
      { k: 'out', code: 'print(type(6 / 3))', o: ["<class 'float'>", "<class 'int'>", '2', '2.0'], a: 0, e: 'True division with «/» always gives a float, even when the answer is whole (2.0).' },
      { k: 'fill', q: 'Fill the blank to turn the text «"64"» into a whole number.', code: 'squares = ___("64")', a: ['int'], e: '«int()» converts a string of digits into an integer.' },
      { k: 'out', code: 'print(2 ** 3 + 10 % 4)', o: ['10', '8', '12', '4'], a: 0, e: '«2 ** 3» is 8 and «10 % 4» is 2, so the total is 10.' },
      {
        k: 'bug',
        code: R`moves = 5
print("You made {moves} moves")`,
        a: 2,
        e: 'Without the «f» prefix the braces are printed literally: «You made {moves} moves».',
        fix: 'print(f"You made {moves} moves")'
      },
      {
        k: 'out',
        code: R`s = "Bishop"
print(s.lower()[1:4])`,
        o: ['ish', 'Bis', 'isho', 'ISH'],
        a: 0,
        e: '«s.lower()» is «bishop»; indexes 1 to 3 are «i», «s», «h».'
      },
      { k: 'fill', q: 'Fill the blank to turn the text into a list of moves.', code: 'moves = "e4 e5 Nf3".___()', a: ['split'], e: '«split()» with no argument cuts the string at whitespace.' },
      { k: 'out', code: 'print("1", "2", "3", sep="+", end="=6\\n")', o: ['1+2+3=6', '1 2 3=6', '6', '1+2+3\n=6'], a: 0, e: '«sep» puts «+» between the values, and «end» adds «=6» and a new line at the end.' },
      { k: 'mc', q: 'Where does a docstring go?', o: ['As the first statement inside a function (or file), in triple quotes', 'After the «return» line', 'In a separate .txt file', 'After a «#» at the end of a line'], a: 0, e: 'A docstring is a triple-quoted string placed first, so tools can find it.' },
      { k: 'mc', q: 'A traceback ends with «TypeError: can only concatenate str (not "int") to str». What went wrong?', o: ['Text and a number were joined with «+»', 'A file is missing', 'A name is misspelt', 'The code divides by zero'], a: 0, e: 'You cannot «+» a str and an int. Convert with «str()» or use an f-string.' },
      {
        k: 'bug',
        code: R`rating = 1200
  print(rating)`,
        a: 2,
        e: 'Unexpected spaces at the start of a line cause an IndentationError.',
        fix: 'print(rating)'
      }
    ]
  });
})();
