/* Ruby — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('ruby', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Conditions: if, elsif, else and unless',
        b: R`
A program often has to choose. «if» runs some code only when a condition is true. Every «if» closes with «end».

~~~ruby
rating = 1720

if rating >= 2000
  puts "Expert"
elsif rating >= 1600
  puts "Club player"      # this one runs
else
  puts "Beginner"
end
~~~

Note the spelling: **«elsif»**, not «else if» or «elif».

### What counts as true?
Ruby's rule is short: **only «false» and «nil» are falsy**. Everything else is truthy, including «0», «""» and «[]». This surprises people coming from Python or JavaScript.

~~~ruby
zero = 0
blank = ""
nothing = nil
puts "0 is truthy" if zero
puts "an empty string is truthy" if blank
puts "nil is falsy" unless nothing
~~~

### Combining conditions
Use «&&» (and), «||» (or) and «!» (not). Ruby also has the words «and», «or» and «not», but they have very low priority and behave surprisingly, so style guides recommend the symbols for conditions.

~~~ruby
in_check = true
has_moves = false

if in_check && !has_moves
  puts "Checkmate"
end
~~~

### Modifier form and unless
For one-line actions, put the condition at the end: «puts "Check!" if in_check». «unless» means "if not": «puts "Safe" unless in_check». Avoid «unless ... else»; flip it to an «if» instead.

### if returns a value
In Ruby almost everything is an **expression** that gives back a value, including «if»:

~~~ruby
score = 7
result = if score > 5 then "win" else "loss" end
puts result    # win
~~~`,
        m: ['Writing «else if» or «elif» instead of «elsif».', 'Assuming «0» or «""» are false. In Ruby only «false» and «nil» are falsy.', 'Using «=» instead of «==» in a condition: «if x = 5» assigns 5 and is always truthy.', 'Forgetting the closing «end».'],
        s: '«if / elsif / else / end» chooses between paths, «unless» means "if not", and the modifier form puts a short condition after the action. Only «false» and «nil» are falsy. Combine conditions with «&&», «||» and «!», and remember that «if» returns a value.',
        p: {
          task: 'Write a program that takes a score from 0 to 100 and prints «Grandmaster» for 90+, «Master» for 75+, «Player» for 50+, and «Keep practising» otherwise.',
          code: R`score = 82

if score >= 90
  puts "Grandmaster"
# add the other branches here
end`
        },
        q: [
          {
            k: 'out',
            code: R`x = 0
if x
  puts "yes"
else
  puts "no"
end`,
            o: ['yes', 'no', 'Error', '0'],
            a: 0,
            e: 'In Ruby, 0 is truthy. Only false and nil are falsy.'
          },
          { k: 'mc', q: 'Which keyword adds a second condition to an «if»?', o: ['«elsif»', '«else if»', '«elif»', '«elseif»'], a: 0, e: 'Ruby spells it «elsif».' },
          { k: 'mc', q: 'Which values are falsy in Ruby?', o: ['Only «false» and «nil»', '«false», «nil», «0» and «""»', 'Only «false»', '«nil», «0» and «[]»'], a: 0, e: 'Ruby keeps it simple: false and nil are the only falsy values.' },
          { k: 'fill', q: 'Complete the line so it prints only when «in_check» is false.', code: 'puts "Safe" ___ in_check', a: ['unless'], e: '«unless» runs the action when the condition is falsy.' },
          {
            k: 'out',
            code: R`a = 5
b = 10
puts "both" if a > 3 && b > 3
puts "one" if a > 7 || b > 7`,
            o: ['both\none', 'both', 'one', 'Nothing'],
            a: 0,
            e: 'Both numbers are above 3, and b is above 7, so both lines print.'
          },
          {
            k: 'bug',
            code: R`moves = 3
if moves = 0
  puts "No moves left"
end`,
            a: 2,
            e: '«moves = 0» assigns 0 (which is truthy), so the message always prints. Compare with «==».',
            fix: 'if moves == 0'
          }
        ]
      },
      {
        t: 'case/when and the ternary operator',
        b: R`
When you compare one value against many options, «case» is cleaner than a long chain of «elsif».

~~~ruby
piece = "N"

name = case piece
       when "K" then "King"
       when "Q" then "Queen"
       when "R", "B" then "Long-range piece"   # several values in one when
       when "N" then "Knight"
       else "Pawn"
       end

puts name    # Knight
~~~

### Ranges and classes in when
«when» does more than test equality. It uses the «===» operator, which means "does this match?". A range matches numbers inside it, and a class matches its objects:

~~~ruby
def band(rating)
  case rating
  when 0...1200     then "novice"
  when 1200...1800  then "club"
  when 1800..       then "expert"   # endless range: 1800 and above
  end
end

puts band(950)    # novice
puts band(1800)   # expert

value = 3.5
case value
when Integer then puts "whole number"
when Float   then puts "decimal"       # this one
when String  then puts "text"
end
~~~

«0...1200» (three dots) leaves out 1200; «0..1200» (two dots) includes it.

### The ternary operator
For a quick either/or, use «condition ? if_true : if_false»:

~~~ruby
turn = 4
puts turn.even? ? "White to move" : "Black to move"   # White to move
~~~

Keep ternaries short and never nest them; use «if» or «case» for anything bigger.

### Pattern matching (Ruby 3.0+)
Modern Ruby also has «case ... in», which matches the *shape* of data. You will meet it in the Queen rank.`,
        m: ['Writing «case» with «if» syntax, like «when piece == "K"». The «when» compares the value for you: «when "K"».', 'Mixing up «..» (includes the end) and «...» (excludes it) in ranges.', 'Nesting ternaries until nobody can read them.', 'Forgetting the «else» branch and getting «nil» back for unexpected values.'],
        s: '«case/when» compares one value against many options using «===», so ranges, classes and lists of values all work. A case returns a value. The ternary «cond ? a : b» is for short either/or choices.',
        p: {
          task: 'Write a method «piece_value(letter)» using «case» that returns 1 for "P", 3 for "N" or "B", 5 for "R", 9 for "Q" and 0 for anything else. Print the value of each letter in «"PNBRQK"».',
          code: R`def piece_value(letter)
  case letter
  when "P" then 1
  # ...
  else 0
  end
end

"PNBRQK".each_char { |c| puts "#{c}: #{piece_value(c)}" }`
        },
        q: [
          {
            k: 'out',
            code: R`n = 15
msg = case n
      when 1..9 then "small"
      when 10..99 then "medium"
      else "large"
      end
puts msg`,
            o: ['medium', 'small', 'large', 'nil'],
            a: 0,
            e: '15 is inside the range 10..99, so the second branch is chosen.'
          },
          { k: 'mc', q: 'Which operator does «when» use to test a match?', o: ['«===»', '«==»', '«=»', '«<=>»'], a: 0, e: '«case» calls «===» on each «when» value, which lets ranges, classes and regexes match.' },
          {
            k: 'out',
            code: R`puts (1...5).include?(5)
puts (1..5).include?(5)`,
            o: ['false\ntrue', 'true\ntrue', 'true\nfalse', 'false\nfalse'],
            a: 0,
            e: 'Three dots exclude the end; two dots include it.'
          },
          { k: 'fill', q: 'Complete the ternary so it prints «even» or «odd».', code: 'puts n.even? ___ "even" : "odd"', a: ['?'], e: 'The ternary is «condition ? value_if_true : value_if_false».' },
          { k: 'mc', q: 'What does «case» return if no «when» matches and there is no «else»?', o: ['«nil»', '«false»', 'It raises an error', '«0»'], a: 0, e: 'An unmatched case gives nil.' },
          {
            k: 'bug',
            code: R`colour = "white"
case colour
when colour == "white" then puts "moves first"
when "black" then puts "moves second"
end`,
            a: 3,
            e: '«colour == "white"» evaluates to true, and «true === "white"» is false, so nothing prints. Just give the value.',
            fix: 'when "white" then puts "moves first"'
          }
        ]
      },
      {
        t: 'Loops and iterators',
        b: R`
Ruby has classic loops, but Rubyists mostly use **iterator methods** that take a **block** — a chunk of code between «do ... end» or «{ ... }».

~~~ruby
3.times { puts "Practise!" }          # runs the block three times

1.upto(3) do |n|                       # |n| is the block parameter
  puts "Move #{n}"
end

["e4", "e5", "Nf3"].each do |move|
  puts move
end
~~~

«{ }» is usual for one-line blocks and «do ... end» for longer ones.

### while and until
«while» repeats while a condition is true; «until» repeats until it becomes true.

~~~ruby
pawns = 3
while pawns > 0
  puts "Pawns left: #{pawns}"
  pawns -= 1
end

countdown = 3
until countdown.zero?
  print countdown, " "
  countdown -= 1
end
puts "Go!"         # 3 2 1 Go!
~~~

### break and next
- «next» skips to the next turn of the loop.
- «break» leaves the loop completely.
- «loop do ... end» runs for ever until you «break».

~~~ruby
1.upto(10) do |i|
  next if i.odd?        # skip odd numbers
  break if i > 6        # stop after 6
  print i, " "
end
puts                    # 2 4 6
~~~

### step and each_with_index
«1.step(10, 3)» counts 1, 4, 7, 10. «each_with_index» gives you each item and its position, starting at 0.

Ruby also has a «for x in list» loop, but it is rarely used; «each» is the Ruby way.`,
        m: ['Forgetting to change the variable in a «while» loop, so it never ends (stop it with Ctrl+C).', 'Expecting «5.times» to count from 1. It yields 0, 1, 2, 3, 4.', 'Using «for» loops everywhere instead of «each», «times» and «upto».', 'Writing «|i|» outside the block, or forgetting the bars around block parameters.'],
        s: 'Rubyists loop with iterator methods and blocks: «times», «upto», «step», «each» and «each_with_index». «while» and «until» loop on a condition, «loop do» loops for ever, «next» skips and «break» exits.',
        p: {
          task: 'Print the squares of a chessboard row by row as coordinates: «a8 b8 … h8» down to «a1 … h1». Use «8.downto(1)» and «("a".."h").each».',
          code: R`8.downto(1) do |rank|
  row = []
  ("a".."h").each do |file|
    row << "#{file}#{rank}"
  end
  puts row.join(" ")
end`
        },
        q: [
          {
            k: 'out',
            code: R`3.times { |i| print i }
puts`,
            o: ['012', '123', '0123', '111'],
            a: 0,
            e: '«3.times» yields 0, 1 and 2.'
          },
          {
            k: 'out',
            code: R`total = 0
1.upto(5) do |n|
  next if n == 3
  total += n
end
puts total`,
            o: ['12', '15', '10', '3'],
            a: 0,
            e: '1 + 2 + 4 + 5 = 12, because «next» skips 3.'
          },
          { k: 'mc', q: 'What does «break» do inside a loop?', o: ['Leaves the loop completely', 'Skips to the next turn', 'Restarts the loop', 'Pauses the program'], a: 0, e: '«break» exits; «next» skips one turn.' },
          { k: 'fill', q: 'Complete the line so it prints each move.', code: 'moves.___ { |m| puts m }', a: ['each'], e: '«each» calls the block once for every element.' },
          { k: 'mc', q: 'Which loop repeats until its condition becomes true?', o: ['«until»', '«while»', '«unless»', '«times»'], a: 0, e: '«until cond» is the same as «while !cond».' },
          {
            k: 'bug',
            code: R`n = 1
while n <= 3
  puts n
  n + 1
end`,
            a: 4,
            e: '«n + 1» works out a value and throws it away, so «n» never changes and the loop runs for ever. Use «+=».',
            fix: '  n += 1'
          }
        ]
      },
      {
        t: 'Methods: def, arguments and return values',
        b: R`
A **method** is a named, reusable piece of code. Define it with «def» and close with «end».

~~~ruby
def material(pawns, knights)
  pawns * 1 + knights * 3      # the last expression is returned automatically
end

puts material(8, 2)    # 14
puts material 6, 1     # 9   (parentheses are optional)
~~~

Ruby returns the value of the **last expression** — this is called an *implicit return*. You only need «return» to leave early.

~~~ruby
def safe_divide(a, b)
  return "cannot divide by zero" if b == 0
  a / b
end

puts safe_divide(10, 2)   # 5
puts safe_divide(10, 0)   # cannot divide by zero
~~~

### Default and keyword arguments
~~~ruby
def greet(name, greeting = "Hello")          # default value
  "#{greeting}, #{name}!"
end

def clock(minutes:, increment: 0)            # keyword arguments
  "#{minutes}+#{increment}"
end

puts greet("Ada")               # Hello, Ada!
puts greet("Ada", "Good luck")  # Good luck, Ada!
puts clock(minutes: 5, increment: 3)   # 5+3
puts clock(minutes: 10)                # 10+0
~~~

Keyword arguments («minutes:») make calls self-explaining. «minutes:» with no default is **required**.

### Any number of arguments
«*moves» collects extra positional arguments into an array:

~~~ruby
def log(*moves)
  moves.join(", ")
end
puts log("e4", "e5", "Nf3")     # e4, e5, Nf3
~~~

### Naming
Method names are snake_case. A method that answers yes/no ends with «?», like «def checkmate?». Call a method with the wrong number of arguments and Ruby raises an **ArgumentError**.`,
        m: ['Putting a «puts» as the last line when you meant to return a value: «puts» returns nil, so the method returns nil.', 'Leaving a space before the parentheses: «material (8, 2)» can be read differently and gives a warning or error.', 'Forgetting a required keyword argument, which raises ArgumentError: missing keyword.'],
        s: '«def name(args) ... end» defines a method. The last expression is returned automatically; «return» leaves early. Arguments can have defaults, keyword arguments make calls readable, and «*args» gathers any number of values.',
        p: {
          task: 'Write «points(wins, draws, losses: 0)» that returns 1 point per win and half a point per draw (losses score 0), then print the score for 5 wins and 3 draws.',
          code: R`def points(wins, draws, losses: 0)
  # return the total score
end

puts points(5, 3)`
        },
        q: [
          {
            k: 'out',
            code: R`def double(n)
  n * 2
end
puts double(double(3))`,
            o: ['12', '6', '9', '3'],
            a: 0,
            e: 'double(3) is 6, and double(6) is 12. The last expression is returned automatically.'
          },
          {
            k: 'out',
            code: R`def greet(name, greeting = "Hi")
  "#{greeting} #{name}"
end
puts greet("Ada")
puts greet("Ada", "Bye")`,
            o: ['Hi Ada\nBye Ada', 'Hi Ada\nHi Ada', 'Ada Hi\nAda Bye', 'Error'],
            a: 0,
            e: 'The default «"Hi"» is used only when no second argument is given.'
          },
          { k: 'mc', q: 'What does a Ruby method return if there is no «return» statement?', o: ['The value of its last expression', 'Always nil', 'Always true', 'The first argument'], a: 0, e: 'Ruby uses implicit return: the last expression evaluated is the result.' },
          { k: 'fill', q: 'Complete the definition line of a method called «square».', code: '___ square(n)\n  n * n\nend', a: ['def'], e: 'Methods are defined with «def».' },
          { k: 'mc', q: 'What does «*moves» in «def log(*moves)» do?', o: ['Collects any number of arguments into an array', 'Makes the argument required', 'Multiplies the moves', 'Makes it a keyword argument'], a: 0, e: 'The splat «*» gathers extra positional arguments into an array.' },
          {
            k: 'bug',
            code: R`def total(a, b)
  puts a + b
end
score = total(2, 3) * 2`,
            a: 2,
            e: '«puts» prints the sum but returns nil, so «total» returns nil and «nil * 2» raises NoMethodError. Return the value instead.',
            fix: '  a + b'
          }
        ]
      },
      {
        t: 'Scope: where variables live',
        b: R`
**Scope** is the part of a program where a name can be seen.

### def starts a fresh scope
A method cannot see local variables from outside it. This is on purpose: methods should get what they need through arguments.

~~~ruby
board_size = 8

def squares
  board_size * board_size     # NameError: board_size is not visible here
end

def squares_for(size)
  size * size                 # pass it in instead
end

puts squares_for(board_size)  # 64
~~~

### Blocks can see outside
Blocks are different: they **can** see and change local variables around them. This is what makes «each» so handy for totals.

~~~ruby
total = 0
[3, 3, 5, 9].each { |value| total += value }
puts total        # 20

[1, 2].each { |n| inside = n }
puts defined?(inside).inspect   # nil  (created inside the block, gone afterwards)
~~~

A variable first created **inside** a block disappears when the block ends.

### Constants and globals
- **Constants** (capitalised names) defined at the top level are visible inside methods.
- **Global variables** start with «$», like «$stdout». Avoid making your own; they can be changed from anywhere, which makes bugs hard to find.

~~~ruby
BOARD_SIZE = 8

def corner_count
  BOARD_SIZE > 0 ? 4 : 0   # constants are visible inside methods
end

puts corner_count          # 4
~~~

### Shadowing
If a block parameter has the same name as an outer variable, the block uses its own copy and the outer one is untouched. Ruby will warn you about this with «ruby -w». Pick different names to stay clear.`,
        m: ['Expecting a method to see a local variable defined outside it. Pass it as an argument.', 'Creating a variable inside a block and using it after the block ends. Create it before the block.', 'Reaching for «$global» variables to share data between methods.'],
        s: '«def» opens a new scope that cannot see outer local variables, so pass values in as arguments. Blocks can read and change the variables around them, but variables created inside a block vanish afterwards. Constants are visible everywhere; avoid globals.',
        p: {
          task: 'Fix this program so it counts how many moves are captures (contain «x»). Keep the counting inside a method that receives the list.',
          code: R`moves = ["e4", "exd5", "Nf3", "Bxf7"]

def count_captures
  count = 0
  moves.each { |m| count += 1 if m.include?("x") }
  count
end

puts count_captures`
        },
        q: [
          {
            k: 'out',
            code: R`sum = 0
[1, 2, 3].each { |n| sum += n }
puts sum`,
            o: ['6', '0', '3', 'Error'],
            a: 0,
            e: 'Blocks can change variables from the surrounding scope, so «sum» becomes 6.'
          },
          { k: 'mc', q: 'Can a method defined with «def» read a local variable created outside it?', o: ['No, «def» starts a new scope', 'Yes, always', 'Only if it is a number', 'Only inside IRB'], a: 0, e: 'Methods do not see outer local variables. Pass values in as arguments.' },
          {
            k: 'out',
            code: R`LIMIT = 3
def over?(n)
  n > LIMIT
end
puts over?(5)
puts over?(2)`,
            o: ['true\nfalse', 'false\ntrue', 'Error', 'true\ntrue'],
            a: 0,
            e: 'Constants are visible inside methods. 5 > 3 is true and 2 > 3 is false.'
          },
          { k: 'fill', q: 'Global variable names start with which character?', code: '___counter = 0', a: ['$'], e: 'Globals start with «$», e.g. «$stdout».' },
          { k: 'mc', q: 'A variable is first created inside a block. What happens after the block ends?', o: ['It no longer exists', 'It becomes a global', 'It keeps its last value outside', 'It becomes a constant'], a: 0, e: 'Variables created inside a block are local to that block.' },
          {
            k: 'bug',
            code: R`bonus = 10
def final_score(points)
  points + bonus
end
puts final_score(5)`,
            a: 3,
            e: '«bonus» is not visible inside the method, so Ruby raises NameError. Pass it as an argument or make it a constant.',
            fix: '  points + 10'
          }
        ]
      },
      {
        t: 'Arrays: ordered lists',
        b: R`
An **array** is an ordered list of values in square brackets. Positions (indexes) start at 0.

~~~ruby
moves = ["e4", "e5", "Nf3"]
puts moves[0]        # e4
puts moves[-1]       # Nf3   (negative counts from the end)
puts moves.length    # 3
puts moves.first     # e4
puts moves.last      # Nf3

moves << "Nc6"       # add to the end (same as push)
moves.push("Bb5")
p moves              # ["e4", "e5", "Nf3", "Nc6", "Bb5"]
last = moves.pop     # removes and returns "Bb5"
puts last
p moves[1, 2]        # ["e5", "Nf3"]   (start at 1, take 2)
p moves[1..2]        # ["e5", "Nf3"]   (a range of indexes)
~~~

### Handy array methods
~~~ruby
ratings = [1650, 1420, 1900, 1420]
puts ratings.include?(1900)   # true
puts ratings.sum              # 6390
puts ratings.max              # 1900
p ratings.sort                # [1420, 1420, 1650, 1900]
p ratings.uniq                # [1650, 1420, 1900]
p ratings.reverse             # [1420, 1900, 1420, 1650]
puts ratings.index(1900)      # 2
puts ratings.join(" / ")      # 1650 / 1420 / 1900 / 1420
p %w[king queen rook]         # ["king", "queen", "rook"]  (word array shortcut)
~~~

«%w[...]» builds an array of strings without all the quotes and commas.

### Looping with positions
~~~ruby
%w[a b c].each_with_index do |file, i|
  puts "#{i}: #{file}"
end
~~~

### Mixed and nested
Arrays can hold any mix of values, including other arrays: «board = [["r", "n"], ["p", "p"]]», and «board[1][0]» is «"p"».

Remember: «sort», «uniq» and «reverse» return **new** arrays. Their «!» versions («sort!») change the array itself.`,
        m: ['Using index 1 for the first element. Arrays start at 0.', 'Expecting «ratings.sort» to change «ratings». It returns a new array; use the result or «sort!».', 'Reading past the end (it gives nil) and then calling a method on that nil.'],
        s: 'Arrays are ordered lists indexed from 0, with negative indexes counting from the end. Add with «<<» or «push», remove with «pop», slice with «[start, length]» or a range, and use methods such as «include?», «sum», «max», «sort», «uniq» and «join». «%w[]» makes word arrays.',
        p: {
          task: 'Store five tournament scores in an array. Print the highest, the lowest, the total, the average (as a decimal) and the scores sorted from highest to lowest.',
          code: R`scores = [4.5, 6, 3, 5.5, 7]
puts scores.max
puts scores.min
puts scores.sum
puts scores.sum / scores.length.to_f
p scores.sort.reverse`
        },
        q: [
          {
            k: 'out',
            code: R`pieces = ["K", "Q", "R", "B"]
puts pieces[1]
puts pieces[-1]
puts pieces.length`,
            o: ['Q\nB\n4', 'K\nB\n4', 'Q\nK\n4', 'Q\nB\n3'],
            a: 0,
            e: 'Index 1 is the second item, «Q». Index -1 is the last, «B». There are 4 items.'
          },
          {
            k: 'out',
            code: R`a = [3, 1, 2]
b = a.sort
p a
p b`,
            o: ['[3, 1, 2]\n[1, 2, 3]', '[1, 2, 3]\n[1, 2, 3]', '[3, 1, 2]\n[3, 1, 2]', '[1, 2, 3]\n[3, 1, 2]'],
            a: 0,
            e: '«sort» returns a new sorted array and leaves «a» as it was.'
          },
          { k: 'mc', q: 'What does «%w[e4 d4 c4]» create?', o: ['The array ["e4", "d4", "c4"]', 'A single string', 'A hash', 'A range'], a: 0, e: '«%w» splits the words into an array of strings.' },
          { k: 'fill', q: 'Add «"Nf3"» to the end of the array.', code: 'moves ___ "Nf3"', a: ['<<'], e: '«<<» (shovel) appends an element. «push» does the same.' },
          { k: 'mc', q: 'What does «[10, 20, 30].pop» return?', o: ['30, and removes it from the array', '10', '[10, 20]', 'nil'], a: 0, e: '«pop» removes and returns the last element.' },
          {
            k: 'bug',
            code: R`players = ["Ada", "Bo", "Cy"]
first = players[1]
puts "First player: #{first}"`,
            a: 2,
            e: 'Arrays start at index 0, so «players[1]» is «"Bo"», not the first player.',
            fix: 'first = players[0]'
          }
        ]
      },
      {
        t: 'Hashes and symbols',
        b: R`
A **hash** stores **key → value** pairs, like a dictionary. You look things up by key, not by position.

~~~ruby
values = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9 }

puts values[:rook]       # 5
values[:king] = 0        # add a new pair
puts values.size         # 6
puts values.key?(:queen) # true
p values[:dragon]        # nil  (missing keys give nil)
~~~

«pawn: 1» is a shortcut for «:pawn => 1»: the key is the **symbol** «:pawn». Symbols are the usual choice for keys because they are lightweight and cannot change. You can use other keys too, written with «=>», such as «{ "e4" => "King's pawn" }».

Hashes **remember the order** you inserted keys, so looping is predictable.

### Looping over a hash
~~~ruby
scores = { "Ada" => 3, "Bo" => 5, "Cy" => 4 }

scores.each do |name, score|
  puts "#{name}: #{score}"
end

p scores.keys          # ["Ada", "Bo", "Cy"]
p scores.values        # [3, 5, 4]
puts scores.values.sum # 12
best = scores.max_by { |name, score| score }
p best                 # ["Bo", 5]
~~~

### fetch and defaults
«fetch» raises a **KeyError** for a missing key (good for catching typos) or returns a default you give. «Hash.new(0)» makes a hash whose missing keys read as 0 — perfect for counting.

~~~ruby
config = { time: 5 }
puts config.fetch(:time)            # 5
puts config.fetch(:increment, 0)    # 0

counts = Hash.new(0)
%w[e4 d4 e4 c4 e4].each { |m| counts[m] += 1 }
puts counts["e4"]                   # 3
puts counts["g3"]                   # 0
~~~

### Strings and symbols are different keys
«:rook» and «"rook"» are different keys. «h[:rook]» will not find a value stored under «"rook"». (When you print a hash, Ruby 3.4 shows «{pawn: 1}» while older versions show «{:pawn=>1}».)`,
        m: ['Storing with a symbol key and reading with a string key (or the other way round) and getting nil.', 'Writing «{ "a": 1 }» and expecting a string key. That syntax creates the symbol «:a».', 'Using «h[key]» where a missing key is a bug; «fetch» would tell you straight away.'],
        s: 'Hashes map keys to values and keep insertion order. Symbol keys use the «key: value» shortcut. Read with «h[key]» (nil if missing) or «fetch» (error or default), loop with «each |key, value|», and use «Hash.new(0)» for counters.',
        p: {
          task: 'Count how many times each piece letter appears in the string «"PPPNNBRQK"» using «Hash.new(0)», then print each letter and its count.',
          code: R`counts = Hash.new(0)
"PPPNNBRQK".each_char { |c| counts[c] += 1 }
counts.each { |letter, n| puts "#{letter}: #{n}" }`
        },
        q: [
          {
            k: 'out',
            code: R`v = { rook: 5, knight: 3 }
v[:queen] = 9
puts v[:rook] + v[:queen]
puts v.size`,
            o: ['14\n3', '14\n2', '8\n3', 'Error'],
            a: 0,
            e: '5 + 9 = 14, and after adding :queen the hash has 3 pairs.'
          },
          {
            k: 'out',
            code: R`h = { "e4" => 10 }
p h[:e4]
p h["e4"]`,
            o: ['nil\n10', '10\n10', '10\nnil', 'Error'],
            a: 0,
            e: 'The key is the string "e4". The symbol :e4 is a different key, so it gives nil.'
          },
          { k: 'mc', q: 'What does «{ pawn: 1 }» use as its key?', o: ['The symbol «:pawn»', 'The string «"pawn"»', 'The variable «pawn»', 'The number 1'], a: 0, e: '«pawn: 1» is short for «:pawn => 1».' },
          { k: 'fill', q: 'Make a hash where missing keys read as 0.', code: 'counts = Hash.new(___)', a: ['0'], e: 'The argument to «Hash.new» is the default value for missing keys.' },
          { k: 'mc', q: 'What does «{ a: 1 }.fetch(:b)» do?', o: ['Raises a KeyError', 'Returns nil', 'Returns 0', 'Adds :b to the hash'], a: 0, e: '«fetch» raises KeyError for missing keys unless you give a default.' },
          {
            k: 'bug',
            code: R`counts = {}
%w[e4 d4 e4].each do |m|
  counts[m] += 1
end`,
            a: 1,
            e: 'With a plain «{}», «counts["e4"]» starts as nil and «nil + 1» raises NoMethodError. Use a default of 0.',
            fix: 'counts = Hash.new(0)'
          }
        ]
      },
      {
        t: 'Problem solving with map, select and friends',
        b: R`
Ruby's collections share a toolbox called **Enumerable**. These methods take a block and let you describe *what* you want instead of writing loops by hand.

~~~ruby
ratings = [1420, 1650, 1900, 1210, 2050]

p ratings.map { |r| r + 100 }          # [1520, 1750, 2000, 1310, 2150]
p ratings.select { |r| r >= 1600 }     # [1650, 1900, 2050]
p ratings.reject { |r| r >= 1600 }     # [1420, 1210]
puts ratings.find { |r| r > 1800 }     # 1900  (the first match)
puts ratings.count { |r| r < 1500 }    # 2
puts ratings.any? { |r| r > 2000 }     # true
puts ratings.all?(&:positive?)         # true
~~~

- «map» transforms every item.
- «select» keeps items where the block is truthy; «reject» drops them.
- «find» returns the first match (or nil).
- «count», «any?», «all?» and «none?» answer questions.

### The &:method shortcut
«names.map(&:upcase)» is short for «names.map { |n| n.upcase }». It works whenever the block just calls one method with no arguments.

### reduce and sum
«reduce» (also called «inject») combines everything into one value:

~~~ruby
nums = [1, 2, 3, 4]
puts nums.reduce(0) { |acc, n| acc + n }   # 10
puts nums.reduce(1) { |acc, n| acc * n }   # 24
puts nums.sum                               # 10
~~~

### Solving a problem step by step
*Task: from a list of game results, find the names of players who scored more than 2 points, in capitals, sorted.*

~~~ruby
results = [["ada", 3], ["bo", 1.5], ["cy", 2.5], ["di", 2]]

winners = results
  .select { |name, points| points > 2 }
  .map { |name, points| name.upcase }
  .sort

p winners     # ["ADA", "CY"]
~~~

Break the problem into small steps — filter, transform, sort — and chain them. Each step returns a new array, so you can check it with «p» as you go.`,
        m: ['Using «each» when you want a new array. «each» returns the original array; «map» returns the transformed one.', 'Forgetting that «find» returns one element (or nil) while «select» always returns an array.', 'Writing «&:upcase()» or using «&:» with a method that needs arguments.', 'Calling «reduce» without a starting value on an empty array, which returns nil.'],
        s: 'Enumerable methods describe what you want: «map» transforms, «select»/«reject» filter, «find» gets the first match, «count»/«any?»/«all?» answer questions, and «reduce»/«sum» combine. «&:name» is a shortcut for one-method blocks. Chain small steps to solve bigger problems.',
        p: {
          task: 'Given a list of moves, print how many are captures (contain «x»), the captures themselves in capitals, and whether any move is a check (ends with «+»).',
          code: R`moves = ["e4", "d5", "exd5", "Qxd5", "Nc3", "Qa5", "Bb5+"]
captures = moves.select { |m| m.include?("x") }
puts captures.count
p captures.map(&:upcase)
puts moves.any? { |m| m.end_with?("+") }`
        },
        q: [
          {
            k: 'out',
            code: R`p [1, 2, 3, 4].map { |n| n * n }
p [1, 2, 3, 4].select(&:even?)`,
            o: ['[1, 4, 9, 16]\n[2, 4]', '[2, 4, 6, 8]\n[2, 4]', '[1, 4, 9, 16]\n[1, 3]', '[1, 2, 3, 4]\n[2, 4]'],
            a: 0,
            e: '«map» squares each number; «select(&:even?)» keeps the even ones.'
          },
          {
            k: 'out',
            code: R`words = %w[pawn rook bishop]
puts words.find { |w| w.length > 4 }
puts words.count { |w| w.length == 4 }`,
            o: ['bishop\n2', 'rook\n2', 'bishop\n1', 'nil\n2'],
            a: 0,
            e: '«bishop» is the first word longer than 4 letters; «pawn» and «rook» have exactly 4.'
          },
          { k: 'mc', q: 'Which method keeps only the elements for which the block is true?', o: ['«select»', '«map»', '«each»', '«reduce»'], a: 0, e: '«select» (also called «filter») keeps matching elements.' },
          { k: 'fill', q: 'Complete the line to turn every name into capitals.', code: 'names.map(&:___)', a: ['upcase'], e: '«&:upcase» calls «upcase» on each element.' },
          { k: 'mc', q: 'What does «[2, 3, 4].reduce(1) { |acc, n| acc * n }» return?', o: ['24', '9', '10', '1'], a: 0, e: 'It multiplies everything, starting from 1: 1 × 2 × 3 × 4 = 24.' },
          {
            k: 'bug',
            code: R`prices = [1, 3, 5]
doubled = prices.each { |p| p * 2 }
p doubled  # want [2, 6, 10]`,
            a: 2,
            e: '«each» returns the original array, not the block results. Use «map» to build a new array.',
            fix: 'doubled = prices.map { |p| p * 2 }'
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`x = ""
puts x ? "truthy" : "falsy"
puts nil ? "truthy" : "falsy"`,
        o: ['truthy\nfalsy', 'falsy\nfalsy', 'truthy\ntruthy', 'falsy\ntruthy'],
        a: 0,
        e: 'An empty string is truthy in Ruby; nil is falsy.'
      },
      {
        k: 'out',
        code: R`def grade(n)
  case n
  when 90.. then "A"
  when 70...90 then "B"
  else "C"
  end
end
puts grade(90) + grade(89) + grade(10)`,
        o: ['ABC', 'BBC', 'AAC', 'ABB'],
        a: 0,
        e: '90 matches the endless range 90.., 89 is in 70...90, and 10 falls to else.'
      },
      {
        k: 'out',
        code: R`r = 0
1.step(10, 3) { |i| r += i }
puts r`,
        o: ['22', '55', '12', '10'],
        a: 0,
        e: '«1.step(10, 3)» yields 1, 4, 7 and 10, which add up to 22.'
      },
      {
        k: 'out',
        code: R`h = Hash.new(0)
"banana".each_char { |c| h[c] += 1 }
puts h["a"]
puts h.keys.join`,
        o: ['3\nban', '3\nbanana', '2\nban', '3\nabn'],
        a: 0,
        e: '"banana" has three a\'s. Keys keep insertion order: b, a, n.'
      },
      { k: 'mc', q: 'Why can a block add to a «total» variable defined before it, while a method cannot?', o: ['Blocks see the surrounding local variables; «def» starts a new scope', 'Blocks run faster', 'Methods cannot use numbers', 'Blocks make variables global'], a: 0, e: 'Blocks are closures over the local scope; methods are not.' },
      { k: 'mc', q: 'What does «[1, 2, 3].each { |n| n * 10 }» return?', o: ['[1, 2, 3]', '[10, 20, 30]', '60', 'nil'], a: 0, e: '«each» returns the receiver itself. Use «map» for transformed values.' },
      { k: 'mc', q: 'Which call uses keyword arguments correctly for «def clock(minutes:, increment: 0)»?', o: ['«clock(minutes: 3)»', '«clock(3)»', '«clock(increment: 2)»', '«clock(:minutes, 3)»'], a: 0, e: '«minutes:» is required and must be passed by name; «increment» is optional.' },
      { k: 'fill', q: 'Leave the loop as soon as a checkmate is found.', code: 'moves.each do |m|\n  ___ if m.end_with?("#")\n  puts m\nend', a: ['break'], e: '«break» exits the loop.' },
      { k: 'fill', q: 'Complete the method so it returns the number of even values.', code: 'def evens(list)\n  list.___(&:even?)\nend', a: ['count'], e: '«count» with a block (or &:even?) counts matching elements.' },
      {
        k: 'bug',
        code: R`rating = 1500
if rating > 2000
  puts "Master"
else if rating > 1400
  puts "Club"
end`,
        a: 4,
        e: '«else if» opens a new, nested «if» that needs its own «end». Ruby uses «elsif».',
        fix: 'elsif rating > 1400'
      },
      {
        k: 'bug',
        code: R`ratings = { ada: 1600, bo: 1450 }
ratings.each do |name, r|
  puts name if r > 1500
end
puts ratings["ada"]`,
        a: 4,
        e: 'The keys are symbols, so «ratings["ada"]» returns nil and an empty line is printed. Use «:ada».',
        fix: 'puts ratings[:ada]'
      },
      {
        k: 'bug',
        code: R`def captures(moves)
  moves.select { |m| m.include?("x") }
end
puts captures("exd5", "Nf3").size`,
        a: 4,
        e: 'The method takes one array, but two strings were passed, raising ArgumentError. Pass an array.',
        fix: 'puts captures(["exd5", "Nf3"]).size'
      },
      {
        k: 'out',
        code: R`a = [5, 3, 8, 1]
puts a.max - a.min
p a.sort.first(2)`,
        o: ['7\n[1, 3]', '7\n[5, 3]', '4\n[1, 3]', '7\n[8, 5]'],
        a: 0,
        e: '8 − 1 = 7. Sorted, the array is [1, 3, 5, 8], and «first(2)» takes [1, 3].'
      }
    ]
  });
})();
