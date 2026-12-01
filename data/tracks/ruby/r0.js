/* Ruby — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('ruby', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Meet Ruby: your first program',
        b: R`
A **program** is a list of instructions for a computer. Ruby reads your instructions from top to bottom, one line at a time, like a player making moves in order.

Ruby was created by Yukihiro "Matz" Matsumoto in Japan and first released in 1995. His goal was simple: a language that makes programmers *happy*. The code is meant to read almost like English.

~~~ruby
puts "Hello, World!"
puts "Every grandmaster was once a pawn."
# Lines starting with # are comments. Ruby ignores them.
puts 2 + 3        # numbers do not need quotes: prints 5
~~~

«puts» (say it "put string") shows a value and then moves to a new line. Text inside quotes is called a **string**.

### Where is Ruby used today?
- **Web applications** — mostly through **Ruby on Rails**, the framework behind GitHub, Shopify, Basecamp and GitLab.
- **Scripts and automation** — small programs that rename files, process logs or talk to web services.
- **Developer tools** — the Homebrew package manager for macOS, and many deployment tools, are written in Ruby.

Ruby is not the fastest-growing language any more, but it has a mature, friendly community and plenty of real jobs, especially at companies built on Rails.

### Three ways to show things
~~~ruby
puts "e4"      # e4        (then a new line)
print "e5 "    # e5        (no new line)
print "Nf3\n"  # Nf3       (\n is a new line we added ourselves)
p "d4"         # "d4"      (shows the quotes: handy for checking values)
~~~

Use «puts» for normal output, «print» when you want to stay on the same line, and «p» when you are inspecting a value while you work.`,
        m: ['Forgetting the quotes around text: «puts Hello» makes Ruby look for something called «Hello» and fails with a NameError.', 'Starting a string with «"» and ending it with «\'». Both ends must use the same quote mark.', 'Writing «Puts» with a capital letter. Ruby is case-sensitive, so «Puts» is not the same method as «puts».'],
        s: 'Ruby, created by Matz in 1995, is a friendly language used for web apps (Rails), scripts and tools. «puts» prints a value and a new line, «print» prints without one, «p» shows a value the way Ruby sees it, and «#» starts a comment.',
        p: {
          task: 'Write a program that prints your name on one line and your favourite chess piece on the next. Then add a third line that uses «p» and compare how it looks.',
          code: R`puts "Your name here"
puts "Knight"
p "Knight"`
        },
        q: [
          {
            k: 'out',
            code: R`puts "e4"
puts 1 + 1`,
            o: ['e4\n2', 'e4\n1 + 1', 'e4 2', '"e4"\n2'],
            a: 0,
            e: 'Each «puts» prints its value and a new line. «1 + 1» is worked out first, so the second line is 2.'
          },
          { k: 'mc', q: 'Who created Ruby?', o: ['Yukihiro "Matz" Matsumoto', 'Guido van Rossum', 'Larry Wall', 'James Gosling'], a: 0, e: 'Matz released Ruby in 1995. Guido made Python, Larry Wall made Perl and James Gosling made Java.' },
          { k: 'mc', q: 'Which famous web framework is written in Ruby?', o: ['Ruby on Rails', 'Django', 'Spring', 'Laravel'], a: 0, e: 'Rails is the Ruby framework. Django is Python, Spring is Java and Laravel is PHP.' },
          { k: 'fill', q: 'Complete the line so it shows «Check!» followed by a new line.', code: '___ "Check!"', a: ['puts'], e: '«puts» prints a value and then a new line.' },
          {
            k: 'out',
            code: R`print "a"
print "b"
puts "c"`,
            o: ['abc', 'a\nb\nc', 'a b c', 'ab\nc'],
            a: 0,
            e: '«print» does not add a new line, so «a», «b» and «c» all end up on the same line.'
          },
          {
            k: 'bug',
            code: R`puts "Good game"
Puts "Rematch?"`,
            a: 2,
            e: 'Ruby is case-sensitive. «Puts» with a capital P is not a method, so Ruby raises a NoMethodError.',
            fix: 'puts "Rematch?"'
          }
        ]
      },
      {
        t: 'Installing Ruby, running scripts and IRB',
        b: R`
### Check what you have
Many computers already have a Ruby, but it is often old. Open a terminal and type:

~~~bash
ruby -v
~~~

You will see something like «ruby 3.3.6». This course teaches **modern Ruby (3.3)**. When a feature only exists in newer versions we say so.

### Installing a modern Ruby
Ruby developers rarely use the system Ruby. Instead they use a **version manager**, a tool that installs several Ruby versions side by side and switches between them per project:

- **rbenv** (with its «ruby-build» plugin) — small and popular.
- **asdf** or **mise** — one tool that manages many languages.
- **rvm** — the oldest of the three, still used.
- On Windows, **RubyInstaller** gives you a ready-made Ruby.

~~~bash
rbenv install 3.3.6     # download and build Ruby 3.3.6
rbenv global 3.3.6      # use it by default
ruby -v                 # ruby 3.3.6 ...
~~~

### Scripts
Save your code in a file ending in «.rb» and run it with «ruby»:

~~~ruby
# hello.rb  — run it with:  ruby hello.rb
puts "Hello from a script!"
puts "Ruby can count: #{1 + 2 + 3}"   # Ruby can count: 6
~~~

You can also run one line straight from the terminal with «ruby -e 'puts 6 * 7'».

### IRB: the interactive Ruby shell
Type «irb» in a terminal and you get a prompt where every line is run immediately and its value is shown after «=>». It is perfect for trying ideas. Type «exit» to leave.

~~~text
irb(main):001> 2 + 2
=> 4
irb(main):002> "pawn" * 3
=> "pawnpawnpawn"
~~~

A script is different: it only shows what you print.

~~~ruby
7 * 6        # worked out, then thrown away: nothing appears
puts 7 * 6   # 42
~~~`,
        m: ['Typing «ruby hello.rb» inside IRB. That command belongs in the terminal, not at the «irb>» prompt.', 'Expecting a script to show values without «puts» because IRB shows every result.', 'Installing gems into an old system Ruby (often with «sudo»). Use a version manager such as rbenv or asdf so each project gets the Ruby it needs.'],
        s: 'Check your version with «ruby -v». Install modern Ruby with a version manager (rbenv, asdf/mise, rvm, or RubyInstaller on Windows). Run files with «ruby file.rb», try ideas in IRB, and remember that scripts only show what you print.',
        p: {
          task: 'Install Ruby with a version manager (or use the one you have), then write «age.rb» that prints the year Ruby was first released and how many years ago that was. Run it with «ruby age.rb».',
          code: R`first_release = 1995
this_year = 2026
puts "Ruby first appeared in #{first_release}"
puts "That was #{this_year - first_release} years ago"`
        },
        q: [
          { k: 'mc', q: 'Which command shows the installed Ruby version?', o: ['«ruby -v»', '«ruby version()»', '«gem ruby»', '«irb --ruby»'], a: 0, e: '«ruby -v» (or «ruby --version») prints the version.' },
          { k: 'mc', q: 'What is rbenv?', o: ['A version manager that installs and switches between Ruby versions', 'A Ruby web framework', 'A testing library', 'A text editor'], a: 0, e: 'rbenv, asdf and rvm all manage several Ruby versions on one machine.' },
          { k: 'fill', q: 'Complete the terminal command that runs the script «board.rb».', code: '___ board.rb', a: ['ruby'], e: 'Give the file to the «ruby» interpreter: «ruby board.rb».' },
          {
            k: 'out',
            code: R`7 * 6
puts "done"`,
            o: ['done', '42\ndone', '42', '7 * 6\ndone'],
            a: 0,
            e: 'In a script, a bare expression is worked out and thrown away. Only «puts» shows output.'
          },
          { k: 'mc', q: 'What is IRB?', o: ['Interactive Ruby: a prompt that runs each line and shows its value', 'The Ruby package registry', 'A compiler that makes .exe files', 'A style checker'], a: 0, e: 'IRB stands for Interactive Ruby. It shows each result after «=>».' },
          {
            k: 'bug',
            code: R`# file: moves.rb
first = "e4"
puts "First move: " first`,
            a: 3,
            e: 'Two values side by side with nothing joining them is a syntax error. Join them with «+» or use interpolation.',
            fix: 'puts "First move: #{first}"'
          }
        ]
      },
      {
        t: 'Variables, values and types',
        b: R`
A **variable** is a name that points to a value. You create one with «=» (the *assignment* operator):

~~~ruby
player = "Ada"        # String  (text)
rating = 1450         # Integer (whole number)
win_rate = 0.62       # Float   (decimal number)
champion = false      # false   (true or false)
coach = nil           # nil     (nothing at all)

puts player
puts rating.class     # Integer
rating = rating + 25  # a variable can be pointed at a new value
puts rating           # 1475
~~~

### Everything is an object
In Ruby *every* value is an **object**: a thing that knows its own type (its **class**) and has **methods** you can call on it with a dot.

~~~ruby
puts 42.class          # Integer
puts 3.5.class         # Float
puts "hi".class        # String
puts nil.class         # NilClass
puts 7.even?           # false
puts -5.abs            # 5
puts "rook".length     # 4
~~~

### Converting types
«to_i» turns text into an integer, «to_f» into a float and «to_s» turns anything into a string:

~~~ruby
text = "42"
puts text.to_i + 8     # 50
puts text + "8"        # 428   (joining text, not adding)
puts "3.5".to_f * 2    # 7.0
puts 64.to_s + " squares"   # 64 squares
puts "abc".to_i        # 0     (to_i gives 0 if there is no number)
~~~

### Naming rules
- Local variables use «snake_case»: «best_move», not «bestMove».
- Names start with a lowercase letter or underscore. A name starting with a capital letter is a **constant**.
- Names are case-sensitive.

### Symbols
A **symbol** looks like «:white». It is a lightweight, unchangeable name. You will meet symbols everywhere, especially as hash keys.`,
        m: ['Adding a string and a number: «"Rating: " + 1450» raises a TypeError. Use «1450.to_s» or interpolation.', 'Expecting «"abc".to_i» to raise an error. It quietly returns 0. Use «Integer("abc")» when you want a strict conversion that fails loudly.', 'Using camelCase names like «bestMove». It works, but Ruby style is «best_move».'],
        s: 'Variables are names for values. Every value is an object with a class: Integer, Float, String, Symbol, true/false and nil. Call methods with a dot, check types with «.class», and convert with «to_i», «to_f» and «to_s».',
        p: {
          task: 'Create variables for a player name, rating and number of games. Print each value with its class, then convert the rating to a string and join it to a sentence.',
          code: R`name = "Magnus"
rating = 2830
games = 120
puts name.class
puts rating.class
puts "Rating: " + rating.to_s`
        },
        q: [
          {
            k: 'out',
            code: R`moves = 10
moves = moves + 5
puts moves`,
            o: ['15', '10', '105', 'moves'],
            a: 0,
            e: '«moves» starts at 10, then is pointed at 10 + 5, which is 15.'
          },
          { k: 'mc', q: 'What does «3.5.class» return?', o: ['Float', 'Integer', 'Decimal', 'Number'], a: 0, e: 'Numbers with a decimal point are Floats.' },
          {
            k: 'out',
            code: R`puts "7".to_i + 3
puts "7" + "3"`,
            o: ['10\n73', '73\n10', '10\n10', '73\n73'],
            a: 0,
            e: '«to_i» turns "7" into the number 7, so the first line adds. The second line joins two strings.'
          },
          { k: 'fill', q: 'Complete the line so it prints the class of the value, «String».', code: 'puts "knight".___', a: ['class'], e: 'Every object answers «.class» with its class.' },
          { k: 'mc', q: 'Which value means "nothing" in Ruby?', o: ['«nil»', '«null»', '«None»', '«undefined»'], a: 0, e: 'Ruby uses «nil». The others belong to Java/JavaScript, Python and JavaScript.' },
          {
            k: 'bug',
            code: R`rating = 1500
puts "Rating: " + rating`,
            a: 2,
            e: 'Ruby will not join a String and an Integer with «+». It raises a TypeError.',
            fix: 'puts "Rating: " + rating.to_s'
          }
        ]
      },
      {
        t: 'Numbers and operators',
        b: R`
Ruby does maths with the usual symbols: «+», «-», «*» and «/». It also has «%» (remainder) and «**» (power).

~~~ruby
puts 7 + 2     # 9
puts 7 - 2     # 5
puts 7 * 2     # 14
puts 7 / 2     # 3     <- two Integers give an Integer (rounded down)
puts 7.0 / 2   # 3.5   <- a Float anywhere gives a Float
puts 7 % 2     # 1     (remainder)
puts 2 ** 10   # 1024  (power)
~~~

### Integer division is a classic trap
When both numbers are Integers, «/» throws away the fraction. If you want a decimal answer, make one side a Float, or use «fdiv»:

~~~ruby
puts 10 / 4          # 2
puts 10 / 4.0        # 2.5
puts 10.fdiv(4)      # 2.5
puts 10.divmod(4).inspect   # [2, 2]   (quotient and remainder together)
puts 3.14159.round(2)       # 3.14
puts 0.1 + 0.2              # 0.30000000000000004
~~~

That last line is not a Ruby bug. Floats are stored in binary and cannot hold 0.1 exactly. For money, use whole numbers of pennies, or the «BigDecimal» library.

### Comparisons
Comparisons give «true» or «false»:

~~~ruby
puts 5 > 3      # true
puts 5 == 5.0   # true   (same value)
puts 5 != 4     # true
puts (5 <=> 9)  # -1     (the "spaceship" operator: -1, 0 or 1)
~~~

### Shortcuts
«x += 1» means «x = x + 1». The same works for «-=», «*=» and «/=». Ruby has **no** «++» operator.

Integers can be as big as you like, and you can write big numbers with underscores for readability: «1_000_000».`,
        m: ['Expecting «7 / 2» to be 3.5. Two Integers give an Integer: 3.', 'Writing «x++». Ruby has no increment operator; write «x += 1».', 'Comparing floats with «==» after arithmetic, like «0.1 + 0.2 == 0.3» (false). Round first or compare with a small tolerance.'],
        s: 'Ruby has «+ - * / % **». Integer divided by Integer drops the fraction, so use a Float or «fdiv» for decimals. Comparisons return true or false, «<=>» returns -1, 0 or 1, and «x += 1» replaces the missing «++».',
        p: {
          task: 'A tournament has 37 players and each board seats 2. Print how many full boards there are, how many players are left over, and the average of the ratings 1450, 1600 and 1720 as a decimal.',
          code: R`players = 37
puts players / 2
puts players % 2
puts (1450 + 1600 + 1720) / 3.0`
        },
        q: [
          {
            k: 'out',
            code: R`puts 17 / 5
puts 17 % 5`,
            o: ['3\n2', '3.4\n2', '3\n3', '2\n3'],
            a: 0,
            e: 'Integer division gives 3 (fraction dropped), and the remainder of 17 ÷ 5 is 2.'
          },
          { k: 'mc', q: 'What is «2 ** 3»?', o: ['8', '6', '9', '5'], a: 0, e: '«**» is the power operator: 2 × 2 × 2 = 8.' },
          {
            k: 'out',
            code: R`x = 5
x += 3
x *= 2
puts x`,
            o: ['16', '13', '11', '10'],
            a: 0,
            e: '5 + 3 = 8, then 8 × 2 = 16.'
          },
          { k: 'fill', q: 'Make the division give 2.5 instead of 2.', code: 'puts 10 / ___', a: ['4.0', '4.0r', '4.00'], e: 'If one side is a Float, the result is a Float: 10 / 4.0 is 2.5.' },
          { k: 'mc', q: 'What does «(3 <=> 3)» return?', o: ['0', 'true', '1', '-1'], a: 0, e: 'The spaceship operator returns 0 when both sides are equal.' },
          {
            k: 'bug',
            code: R`count = 0
count++
puts count`,
            a: 2,
            e: 'Ruby has no «++» operator. This line is a syntax error.',
            fix: 'count += 1'
          }
        ]
      },
      {
        t: 'Strings and interpolation',
        b: R`
A **string** is a piece of text. Ruby has two kinds of quotes, and they behave differently:

~~~ruby
name = "Ada"
puts "Hello, #{name}!"     # Hello, Ada!   double quotes run #{...}
puts 'Hello, #{name}!'     # Hello, #{name}!   single quotes keep text as it is
puts "Line one\nLine two"  # \n becomes a new line in double quotes
~~~

The «#{...}» trick is called **interpolation**. Any Ruby expression can go inside, and the result is turned into text for you: «"#{2 + 2} kings"» gives «4 kings».

### Useful string methods
~~~ruby
move = "knight to f3"
puts move.upcase          # KNIGHT TO F3
puts move.capitalize      # Knight to f3
puts move.length          # 12
puts move.reverse         # 3f ot thgink
puts move.include?("f3")  # true
puts move.sub("f3", "c3") # knight to c3
puts move.split(" ").inspect   # ["knight", "to", "f3"]
puts move[0]              # k
puts move[-2..]           # f3   (the last two characters)
puts "-" * 10             # ----------
~~~

Methods ending in «?» answer a yes/no question and return true or false.

### Joining strings
«+» makes a new string. «<<» adds to the end of an existing string (it changes it):

~~~ruby
log = "e4"
log << " e5"
log << " Nf3"
puts log                  # e4 e5 Nf3
puts "a" + "b" + "c"      # abc
puts log.strip.empty?     # false
~~~

### Methods with a «!»
Many string methods come in pairs: «upcase» returns a *new* string, while «upcase!» changes the string *in place*. The «!» warns you: "careful, this one modifies or is more dangerous".`,
        m: ['Using single quotes and expecting interpolation: «\'Hi #{name}\'» prints the braces literally.', 'Calling «upcase» and expecting the original string to change. Use the result («name = name.upcase») or «upcase!».', 'Counting from 1: the first character is at index 0, so «"rook"[1]» is «"o"».'],
        s: 'Double-quoted strings support «#{...}» interpolation and escapes like «\\n»; single-quoted strings do not. Strings have many methods («upcase», «length», «include?», «split», «sub»). Index from 0, use negative indexes from the end, and remember «!» methods change the string itself.',
        p: {
          task: 'Ask yourself for a player name (store it in a variable), then print a banner: the name in capitals, its length, and a line of «=» the same length underneath.',
          code: R`name = "Judit Polgar"
puts name.upcase
puts "Letters and spaces: #{name.length}"
puts "=" * name.length`
        },
        q: [
          {
            k: 'out',
            code: R`piece = "rook"
puts "A #{piece} moves straight"
puts 'A #{piece} moves straight'`,
            o: ['A rook moves straight\nA #{piece} moves straight', 'A rook moves straight\nA rook moves straight', 'A #{piece} moves straight\nA rook moves straight', 'Error'],
            a: 0,
            e: 'Only double-quoted strings run interpolation. Single quotes keep «#{piece}» as plain text.'
          },
          {
            k: 'out',
            code: R`s = "queen"
puts s.upcase
puts s
puts s.length`,
            o: ['QUEEN\nqueen\n5', 'QUEEN\nQUEEN\n5', 'QUEEN\nqueen\n6', 'Queen\nqueen\n5'],
            a: 0,
            e: '«upcase» returns a new string; «s» itself is unchanged. "queen" has 5 letters.'
          },
          { k: 'mc', q: 'What does «"pawn"[0]» return?', o: ['«"p"»', '«"a"»', '«"n"»', '«nil»'], a: 0, e: 'String indexes start at 0, so index 0 is the first character.' },
          { k: 'fill', q: 'Complete the line so it prints «Score: 3» using interpolation.', code: 'points = 3\nputs "Score: ___"', a: ['#{points}'], e: '«#{points}» inside double quotes inserts the value of «points».' },
          { k: 'mc', q: 'What does a «!» at the end of a method name, like «upcase!», usually mean?', o: ['It changes the object in place or is a more dangerous version', 'It returns true or false', 'It is private', 'It runs faster'], a: 0, e: 'The bang signals "this one modifies the receiver or is riskier". Methods ending in «?» are the ones that return true or false.' },
          {
            k: 'bug',
            code: R`name = "Ada"
greeting = 'Good luck, #{name}!'
puts greeting`,
            a: 2,
            e: 'Single quotes do not interpolate, so this prints «#{name}» literally.',
            fix: 'greeting = "Good luck, #{name}!"'
          }
        ]
      },
      {
        t: 'Input and output with gets',
        b: R`
Programs become interesting when they react to the user. «gets» (get string) waits for the user to type a line and press Enter, then returns that line **including the new-line character** at the end.

~~~ruby
print "What is your name? "
name = gets.chomp          # chomp removes the trailing "\n"
puts "Welcome to the board, #{name}!"
~~~

Without «chomp», the name would be «"Ada\n"» and your greeting would break across two lines.

### Numbers from input
«gets» always gives you a String. Convert it before doing maths:

~~~ruby
print "Your rating: "
rating = gets.chomp.to_i
puts "Next year's goal: #{rating + 100}"
~~~

You can chain methods like this because each one returns a new value for the next to work on: «gets» returns a string, «chomp» returns a cleaned string, «to_i» returns an Integer.

### puts, print and p compared
~~~ruby
puts "bishop"         # bishop
p "bishop"            # "bishop"
puts nil              # (an empty line)
p nil                 # nil
puts [1, 2]           # 1 and 2 on separate lines
p [1, 2]              # [1, 2]
~~~

«puts» is for people; «p» is for programmers checking what a value really is. «p» also *returns* its argument, so you can drop it into the middle of code while debugging.

### Formatting numbers
«format» (also called «sprintf») builds a string from a template:

~~~ruby
puts format("%.2f", 2 / 3.0)       # 0.67
puts format("%05d", 42)            # 00042
puts format("%-6s|", "pawn")       # pawn  |
~~~

### When there is no more input
If input runs out (for example, a file was piped in and has ended), «gets» returns «nil». Calling «chomp» on «nil» crashes, so careful programs check for it.`,
        m: ['Forgetting «chomp», so the value ends with a hidden new-line character and comparisons like «answer == "yes"» fail.', 'Doing maths on input without converting: «gets.chomp + 1» raises a TypeError.', 'Using «puts» to inspect a value and missing that it is «nil» or has extra spaces. Use «p» to see the real value.'],
        s: '«gets» reads a line (with its new-line), «chomp» removes the new-line, and «to_i»/«to_f» convert to numbers. «puts» prints for people, «p» shows the inspected value, and «format» lays out numbers neatly.',
        p: {
          task: 'Write a program that asks for two ratings, then prints the difference between them and their average to one decimal place.',
          code: R`print "First rating: "
a = gets.chomp.to_i
print "Second rating: "
b = gets.chomp.to_i
puts "Difference: #{(a - b).abs}"
puts format("Average: %.1f", (a + b) / 2.0)`
        },
        q: [
          { k: 'mc', q: 'What does «gets» return when the user types «e4» and presses Enter?', o: ['«"e4\\n"»', '«"e4"»', '«:e4»', '«nil»'], a: 0, e: '«gets» keeps the new-line character. «chomp» removes it.' },
          {
            k: 'out',
            code: R`p "rook"
puts "rook"`,
            o: ['"rook"\nrook', 'rook\nrook', '"rook"\n"rook"', 'rook\n"rook"'],
            a: 0,
            e: '«p» shows the inspected form with quotes; «puts» shows the plain text.'
          },
          { k: 'fill', q: 'Complete the line so «age» holds a whole number typed by the user.', code: 'age = gets.chomp.___', a: ['to_i'], e: '«to_i» converts the string to an Integer.' },
          {
            k: 'out',
            code: R`puts format("%.1f", 7 / 2.0)
puts format("%03d", 7)`,
            o: ['3.5\n007', '3.0\n007', '3.5\n7', '3\n700'],
            a: 0,
            e: '7 / 2.0 is 3.5, shown with one decimal. «%03d» pads the number to three digits with zeros.'
          },
          { k: 'mc', q: 'Why is «p» handy while debugging?', o: ['It shows the exact value (quotes, nil, new-lines) and returns it', 'It pauses the program', 'It prints in colour', 'It writes to a log file'], a: 0, e: '«p» prints the inspected form and returns its argument, so you can wrap it around an expression.' },
          {
            k: 'bug',
            code: R`print "How many games? "
games = gets.chomp
puts "Next week: #{games + 5}"`,
            a: 2,
            e: '«games» is a String, so «games + 5» raises a TypeError. Convert it with «to_i».',
            fix: 'games = gets.chomp.to_i'
          }
        ]
      },
      {
        t: 'Comments and Ruby naming style',
        b: R`
**Comments** are notes for humans. Ruby ignores everything after a «#» on a line.

~~~ruby
# Work out the material balance for White.
pawns = 8      # each pawn is worth 1
knights = 2    # each knight is worth 3
puts pawns * 1 + knights * 3   # 14
~~~

Good comments explain **why**, not what. «x += 1 # add one to x» tells the reader nothing new. «x += 1 # the opening move counts as move one» does.

Ruby also has block comments between «=begin» and «=end» (both at the very start of a line), but most Rubyists simply put «#» on each line.

### Naming conventions
Ruby code looks the way it does because the community agrees on these rules:

- «snake_case» for variables and methods: «move_count», «best_move».
- «CamelCase» for classes and modules: «ChessBoard», «MoveParser».
- «SCREAMING_SNAKE_CASE» for constants: «BOARD_SIZE = 8».
- Methods that answer a question end with «?»: «empty?», «even?», «valid_move?».
- Methods that change the object or are dangerous end with «!»: «sort!», «save!».

~~~ruby
BOARD_SIZE = 8
square_count = BOARD_SIZE * BOARD_SIZE

puts square_count          # 64
puts square_count.even?    # true
puts "".empty?             # true
puts BOARD_SIZE.zero?      # false
~~~

### Indentation and parentheses
Ruby uses **two spaces** for indentation, never tabs. Parentheses around method arguments are often optional: «puts("hi")» and «puts "hi"» do the same thing. The common style is to leave them off for simple calls like «puts» and keep them when a call is nested or has several arguments.

### The magic comment
You will often see this as the very first line of a Ruby file:

~~~ruby
# frozen_string_literal: true
puts "This string literal cannot be changed in place".frozen?   # true
~~~

It is a "magic comment" that tells Ruby to freeze string literals in the file. You will learn why in a later rank. For now, just recognise it.

### Changing a constant
Ruby lets you reassign a constant, but warns you: «warning: already initialized constant». Treat constants as fixed.`,
        m: ['Writing comments that repeat the code instead of explaining the reason behind it.', 'Indenting with tabs or four spaces. The Ruby convention is two spaces.', 'Naming a method «is_empty» instead of the Ruby way, «empty?».', 'Putting «=begin» or «=end» anywhere other than the very start of a line, which makes them not work.'],
        s: '«#» starts a comment; explain why, not what. Ruby style: snake_case for variables and methods, CamelCase for classes, SCREAMING_SNAKE_CASE for constants, «?» for yes/no methods and «!» for in-place or dangerous ones, with two-space indentation.',
        p: {
          task: 'Rewrite this badly named program in proper Ruby style: fix the names, add one useful comment, and keep the output the same.',
          code: R`boardsize = 8
TotalSquares = boardsize * boardsize
puts TotalSquares`
        },
        q: [
          { k: 'mc', q: 'Which name follows Ruby style for a constant?', o: ['«MAX_PLAYERS»', '«maxPlayers»', '«max_players»', '«Max-Players»'], a: 0, e: 'Constants use SCREAMING_SNAKE_CASE.' },
          { k: 'mc', q: 'What should a method called «legal?» return?', o: ['true or false', 'A string', 'nil always', 'A changed copy of the object'], a: 0, e: 'A «?» at the end means the method answers a yes/no question.' },
          {
            k: 'out',
            code: R`# puts "hidden"
puts "shown" # puts "also hidden"`,
            o: ['shown', 'hidden\nshown', 'shown also hidden', 'Nothing'],
            a: 0,
            e: 'Everything after «#» is ignored, so only «shown» is printed.'
          },
          { k: 'fill', q: 'Complete the line so it prints «true» because the string has no characters.', code: 'puts "".___', a: ['empty?'], e: '«empty?» returns true for a string of length 0.' },
          { k: 'mc', q: 'How many spaces does Ruby style use for each level of indentation?', o: ['2', '4', '8', 'A tab'], a: 0, e: 'The Ruby community indents with two spaces.' },
          {
            k: 'bug',
            code: R`pieces = 16
# count both sides
total = pieces * 2
put total`,
            a: 4,
            e: 'There is no method «put». The printing method is «puts».',
            fix: 'puts total'
          }
        ]
      },
      {
        t: 'Reading error messages',
        b: R`
Every programmer sees errors all day. The skill is reading them calmly. When something goes wrong at run time, Ruby **raises an exception** and prints a message like this:

~~~text
game.rb:3:in '<main>': undefined local variable or method 'scroe' for main (NameError)
~~~

Read it from left to right:
1. «game.rb:3» — the file and **line number**.
2. The message — what went wrong (here, a typo: «scroe»).
3. «(NameError)» — the **class** of the error.

(That is how Ruby 3.4 prints it. Ruby 3.3 and older use a backtick as the opening quote, and Ruby 3.2 and older also say «main:Object», but the parts are the same.)

### The errors you will meet first
~~~ruby
# NameError: a name Ruby does not know (often a typo)
#   puts scroe
# NoMethodError: calling a method the object does not have
#   nil.upcase           -> undefined method 'upcase' for nil
# TypeError: mixing types that do not combine
#   "a" + 1              -> no implicit conversion of Integer into String
# ZeroDivisionError
#   10 / 0               -> divided by 0
# ArgumentError: the wrong number or kind of arguments
#   Integer("ten")       -> invalid value for Integer(): "ten"
puts 10 / 2   # this line is fine: 5
~~~

### NoMethodError for nil
The most common error in Ruby is calling a method on «nil». It usually means a value you expected was never set:

~~~ruby
moves = ["e4", "e5"]
third = moves[2]      # there is no third move, so this is nil
p third               # nil
puts third.to_s.upcase   # to_s turns nil into "", so this prints an empty line
~~~

### Syntax errors
A **SyntaxError** means Ruby could not even understand the file, so nothing runs. A missing «end» is the classic case; the error often points at the *end of the file*, far from the real mistake. Ruby 3.2 and later include the «syntax_suggest» tool, which highlights the block that is missing its «end».

### The backtrace
For errors inside methods, Ruby prints a **backtrace**: a list of the calls that led to the error, newest first. Start at the top line that points to *your* file.

### Tips
- Read the whole first line before changing anything.
- Fix the first error first; later ones are often caused by it.
- Copy the exact message into a search engine. Someone has seen it before.`,
        m: ['Looking only at the error class and not the line number or message.', 'Fixing the line a SyntaxError points to, when the real problem (a missing «end») is higher up.', 'Ignoring «undefined method ... for nil». It means an earlier value was nil; find where it should have been set.'],
        s: 'An error message gives the file and line, a description and the error class. Common ones: NameError (unknown name), NoMethodError (often on nil), TypeError, ZeroDivisionError, ArgumentError and SyntaxError. For a backtrace, start at the top line from your own code.',
        p: {
          task: 'This program has three errors. Run it, read each message, fix one error at a time until it prints the total.',
          code: R`white = 39
black = "38"
totl = white + black
puts total / 0`
        },
        q: [
          { k: 'mc', q: 'What does «undefined method \'upcase\' for nil» usually mean?', o: ['A value you expected was nil because it was never set', 'The upcase method was removed from Ruby', 'Your file has a syntax error', 'You divided by zero'], a: 0, e: 'Calling a method on nil is the classic sign that an earlier value was missing.' },
          { k: 'mc', q: 'Which error does «10 / 0» raise?', o: ['ZeroDivisionError', 'TypeError', 'NameError', 'ArgumentError'], a: 0, e: 'Integer division by zero raises ZeroDivisionError.' },
          {
            k: 'out',
            code: R`moves = ["e4", "e5"]
p moves[5]`,
            o: ['nil', 'Error', '""', 'e5'],
            a: 0,
            e: 'Reading past the end of an array returns nil instead of raising an error.'
          },
          { k: 'fill', q: 'A typo in a variable name raises a ___Error. Fill in the missing word.', code: 'puts scroe   # => ___Error', a: ['Name'], e: 'An unknown name raises NameError.' },
          { k: 'mc', q: 'A SyntaxError points at the last line of your file. What is the likely cause?', o: ['A missing «end» somewhere earlier', 'A wrong number on the last line', 'A missing gem', 'A full disk'], a: 0, e: 'Ruby only notices a missing «end» when it reaches the end of the file.' },
          {
            k: 'bug',
            code: R`score = 5
bonus = 2
puts scroe + bonus`,
            a: 3,
            e: '«scroe» is a typo. Ruby raises a NameError because no such variable exists.',
            fix: 'puts score + bonus'
          }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'Which statement about Ruby today is accurate?', o: ['It is widely used for web apps through Rails and for scripting and tools', 'It only runs inside web browsers', 'It is used mainly for programming graphics cards', 'It was abandoned in 2010'], a: 0, e: 'Ruby powers Rails apps such as GitHub and Shopify, plus many scripts and tools like Homebrew.' },
      {
        k: 'out',
        code: R`puts 9 / 2
puts 9 / 2.0`,
        o: ['4\n4.5', '4.5\n4.5', '4\n4', '5\n4.5'],
        a: 0,
        e: 'Integer ÷ Integer drops the fraction (4). With a Float the result is 4.5.'
      },
      {
        k: 'out',
        code: R`name = "Bobby"
puts "#{name.length} letters"
puts name.reverse.downcase`,
        o: ['5 letters\nybbob', '5 letters\nYBBOB', '#{name.length} letters\nybbob', '6 letters\nybbob'],
        a: 0,
        e: '"Bobby" has 5 letters. Reversed it is "ybboB", and downcase gives "ybbob".'
      },
      {
        k: 'out',
        code: R`x = "8"
y = 2
puts x.to_i * y
puts x * y`,
        o: ['16\n88', '16\n16', '88\n16', 'Error'],
        a: 0,
        e: '«x.to_i * y» is 8 × 2 = 16. A string times a number repeats it: "8" * 2 is "88".'
      },
      { k: 'mc', q: 'Which tool lets you type Ruby one line at a time and see each result?', o: ['IRB', 'Bundler', 'RuboCop', 'RubyGems.org'], a: 0, e: 'IRB is the interactive Ruby shell. Bundler manages gems, RuboCop checks style and RubyGems.org hosts gems.' },
      { k: 'mc', q: 'What is the class of «:white»?', o: ['Symbol', 'String', 'Constant', 'NilClass'], a: 0, e: 'A colon before a name makes a Symbol.' },
      { k: 'fill', q: 'Remove the trailing new-line from the input.', code: 'answer = gets.___', a: ['chomp', 'chomp()'], e: '«chomp» removes the new-line that «gets» keeps.' },
      { k: 'fill', q: 'Complete the line to print 1024.', code: 'puts 2 ___ 10', a: ['**'], e: '«**» is the power operator.' },
      {
        k: 'bug',
        code: R`best = "Nf3"
puts 'Best move: #{best}'
puts best.upcase`,
        a: 2,
        e: 'Single quotes do not interpolate. Use double quotes.',
        fix: 'puts "Best move: #{best}"'
      },
      {
        k: 'bug',
        code: R`wins = 7
losses = 3
puts "Record: " + wins + "-" + losses.to_s`,
        a: 3,
        e: '«wins» is an Integer, so «"Record: " + wins» raises a TypeError.',
        fix: 'puts "Record: " + wins.to_s + "-" + losses.to_s'
      },
      { k: 'mc', q: 'Which name is a Ruby-style method that checks something?', o: ['«checkmate?»', '«isCheckmate»', '«CHECKMATE»', '«Checkmate!»'], a: 0, e: 'Predicate methods use snake_case and end with «?».' },
      { k: 'mc', q: 'Why do Ruby developers use rbenv, asdf or rvm?', o: ['To install and switch between Ruby versions per project', 'To format their code', 'To host their apps', 'To speed up loops'], a: 0, e: 'Version managers keep several Rubies side by side and avoid the old system Ruby.' },
      {
        k: 'out',
        code: R`p nil
puts 3 > 2
p "3"`,
        o: ['nil\ntrue\n"3"', '\ntrue\n3', 'nil\ntrue\n3', 'nil\n1\n"3"'],
        a: 0,
        e: '«p nil» shows «nil», «3 > 2» is true, and «p» shows a string with its quotes.'
      }
    ]
  });
})();
