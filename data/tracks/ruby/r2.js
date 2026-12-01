/* Ruby — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('ruby', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Ranges, sets and nested data',
        b: R`
You already know arrays and hashes. Real programs combine them and add two more structures: **ranges** and **sets**.

### Ranges
A **Range** is a span of values from a start to an end. It does not store every value, so «1..1_000_000» costs almost nothing.

~~~ruby
files = ("a".."h")
p files.to_a                 # ["a", "b", "c", "d", "e", "f", "g", "h"]
puts (1..8).sum              # 36
puts (1..10).step(3).to_a.inspect   # [1, 4, 7, 10]
puts (1...8).size            # 7
puts (1..8).cover?(5)        # true
p (1..).first(3)             # [1, 2, 3]   (an endless range)
~~~

### Sets
A **Set** holds each value **at most once** and answers «include?» very quickly, no matter how big it is. Since Ruby 3.2 «Set» is available without a «require»; in older versions write «require "set"» first.

~~~ruby
require "set"

visited = Set.new
visited << "e4"
visited << "e5"
visited << "e4"              # already there: ignored
puts visited.size            # 2
puts visited.include?("e5")  # true

white = Set["a1", "c1"]
black = Set["c1", "h8"]
p (white & black).to_a       # ["c1"]          (in both)
p (white | black).to_a.sort  # ["a1", "c1", "h8"]  (in either)
~~~

### Nested data
Real data is often an array of hashes, or a hash of arrays. Reach deep values step by step, or with «dig», which returns nil instead of crashing when a level is missing:

~~~ruby
game = {
  white: { name: "Ada", rating: 1650 },
  black: { name: "Bo",  rating: 1580 },
  moves: ["e4", "c5", "Nf3"]
}

puts game[:white][:name]               # Ada
puts game[:moves].last                 # Nf3
puts game.dig(:black, :rating)         # 1580
p game.dig(:arbiter, :name)            # nil (no crash)

players = [game[:white], game[:black]]
puts players.map { |pl| pl[:rating] }.sum   # 3230
~~~

### Choosing a structure
- Order matters, duplicates allowed → **Array**.
- Look up by a key → **Hash**.
- "Have I seen this?" and no duplicates → **Set**.
- A span of numbers or letters → **Range**.`,
        m: ['Using an Array and «include?» to track thousands of seen items. A Set (or Hash) answers much faster.', 'Chaining «[:a][:b]» when a level might be missing, which raises NoMethodError on nil. Use «dig».', 'Forgetting that «1...8» excludes 8.'],
        s: 'Ranges describe spans cheaply and support «sum», «step», «cover?» and endless forms. Sets keep unique values with fast membership tests and support «&» and «|». Nested arrays and hashes model real data; «dig» reaches deep values safely.',
        p: {
          task: 'Build a Set of all 64 square names («a1» to «h8») using two ranges, then check whether «e4» and «i9» are on the board.',
          code: R`require "set"

squares = Set.new
("a".."h").each do |file|
  (1..8).each { |rank| squares << "#{file}#{rank}" }
end
puts squares.size
puts squares.include?("e4")
puts squares.include?("i9")`
        },
        q: [
          {
            k: 'out',
            code: R`require "set"
s = Set.new([1, 2, 2, 3, 3, 3])
puts s.size`,
            o: ['3', '6', '1', '2'],
            a: 0,
            e: 'A Set keeps each value only once: 1, 2 and 3.'
          },
          {
            k: 'out',
            code: R`data = { a: { b: { c: 42 } } }
p data.dig(:a, :b, :c)
p data.dig(:a, :x, :c)`,
            o: ['42\nnil', '42\n42', 'nil\nnil', '42\nError'],
            a: 0,
            e: '«dig» follows the keys; when «:x» is missing it returns nil instead of raising.'
          },
          { k: 'mc', q: 'Which structure best answers "have I already seen this position?" for thousands of positions?', o: ['Set', 'Array', 'Range', 'String'], a: 0, e: 'Set membership is fast regardless of size; Array#include? checks every element.' },
          { k: 'fill', q: 'Complete the range so it includes the numbers 1 to 8 inclusive.', code: 'ranks = 1___8', a: ['..'], e: 'Two dots include the end; three dots exclude it.' },
          { k: 'mc', q: 'What does «Set["a", "b"] & Set["b", "c"]» contain?', o: ['"b"', '"a", "b", "c"', '"a", "c"', 'Nothing'], a: 0, e: '«&» is the intersection: values in both sets.' },
          {
            k: 'bug',
            code: R`game = { white: { name: "Ada" } }
arbiter = game[:arbiter][:name]
puts arbiter || "none"`,
            a: 2,
            e: '«game[:arbiter]» is nil, and «nil[:name]» raises NoMethodError. «dig» returns nil safely.',
            fix: 'arbiter = game.dig(:arbiter, :name)'
          }
        ]
      },
      {
        t: 'More Enumerable: sort_by, group_by and friends',
        b: R`
Enumerable has dozens of methods. These are the ones professionals reach for every day.

~~~ruby
players = [
  { name: "Ada", rating: 1650, club: "North" },
  { name: "Bo",  rating: 1420, club: "South" },
  { name: "Cy",  rating: 1900, club: "North" },
  { name: "Di",  rating: 1510, club: "South" }
]

p players.sort_by { |pl| pl[:rating] }.map { |pl| pl[:name] }   # ["Bo", "Di", "Ada", "Cy"]
p players.sort_by { |pl| -pl[:rating] }.first[:name]          # "Cy"
p players.max_by { |pl| pl[:rating] }[:name]                  # "Cy"
p players.sum { |pl| pl[:rating] }                            # 6480

by_club = players.group_by { |pl| pl[:club] }
p by_club.keys                                    # ["North", "South"]
p by_club["South"].map { |pl| pl[:name] }         # ["Bo", "Di"]

strong, others = players.partition { |pl| pl[:rating] >= 1600 }
p strong.size                                     # 2
~~~

### Working in pairs and chunks
~~~ruby
p %w[a b c].zip([1, 2, 3])          # [["a", 1], ["b", 2], ["c", 3]]
p (1..6).each_slice(2).to_a         # [[1, 2], [3, 4], [5, 6]]
p [1, 4, 9, 16].each_cons(2).map { |a, b| b - a }   # [3, 5, 7]
p %w[e4 e5 Nf3].each_with_index.map { |m, i| "#{i + 1}.#{m}" }   # ["1.e4", "2.e5", "3.Nf3"]

lengths = %w[pawn rook bishop].each_with_object({}) do |word, h|
  h[word] = word.length
end
p lengths["bishop"]                 # 6
~~~

### Newer helpers (Ruby 2.7+)
- «tally» counts occurrences: «%w[e4 d4 e4].tally» gives a hash with «"e4"» → 2 and «"d4"» → 1.
- «filter_map» selects and maps in one pass: «[1, 2, 3, 4].filter_map { |n| n * 10 if n.even? }» gives «[20, 40]».

### Sorting by several keys
Return an array from the block: «sort_by { |pl| [pl[:club], -pl[:rating]] }» sorts by club, then by rating from high to low within each club.`,
        m: ['Using «sort { |a, b| ... }» with a long comparison when «sort_by» with a key is simpler and usually faster.', 'Forgetting that «group_by» returns a Hash of arrays, not an array.', 'Writing a loop with a temporary hash where «each_with_object», «tally» or «group_by» says it in one line.'],
        s: '«sort_by», «min_by» and «max_by» work with a key; «group_by» builds a hash of groups; «partition» splits in two; «zip», «each_slice» and «each_cons» handle pairs and chunks; «each_with_object» builds a result. Ruby 2.7 added «tally» and «filter_map».',
        p: {
          task: 'Given a list of game results as «[white, black, winner]», group the games by winner and print each winner with their number of wins, best first.',
          code: R`games = [["Ada", "Bo", "Ada"], ["Cy", "Ada", "Cy"], ["Bo", "Cy", "Cy"], ["Ada", "Di", "Ada"], ["Di", "Bo", "Ada"]]
wins = games.group_by { |_w, _b, winner| winner }
wins.sort_by { |name, list| -list.size }.each do |name, list|
  puts "#{name}: #{list.size}"
end`
        },
        q: [
          {
            k: 'out',
            code: R`words = %w[queen pawn bishop]
p words.sort_by(&:length)
p words.max_by(&:length)`,
            o: ['["pawn", "queen", "bishop"]\n"bishop"', '["bishop", "pawn", "queen"]\n"bishop"', '["queen", "pawn", "bishop"]\n"pawn"', '["pawn", "queen", "bishop"]\n"queen"'],
            a: 0,
            e: 'Sorted by length: pawn (4), queen (5), bishop (6). The longest is bishop.'
          },
          {
            k: 'out',
            code: R`evens, odds = (1..7).partition(&:even?)
p evens
p odds.size`,
            o: ['[2, 4, 6]\n4', '[2, 4, 6]\n3', '[1, 3, 5, 7]\n3', '[2, 4, 6]\n7'],
            a: 0,
            e: '«partition» splits into matching and non-matching arrays: [2, 4, 6] and [1, 3, 5, 7].'
          },
          { k: 'mc', q: 'What does «group_by» return?', o: ['A Hash from each key to an array of matching items', 'A sorted Array', 'A Set', 'The number of groups'], a: 0, e: '«group_by» builds a hash whose values are arrays.' },
          { k: 'fill', q: 'Split the list into pairs: [[1, 2], [3, 4]].', code: 'p [1, 2, 3, 4].___(2).to_a', a: ['each_slice'], e: '«each_slice(2)» yields chunks of two.' },
          { k: 'mc', q: 'Which method, added in Ruby 2.7, counts how many times each value appears?', o: ['«tally»', '«count_by»', '«frequency»', '«histogram»'], a: 0, e: '«tally» returns a hash of value → count.' },
          {
            k: 'bug',
            code: R`ratings = [1500, 1800, 1650]
best = ratings.sort_by { |r| r }.first
puts "Best rating: #{best}"`,
            a: 2,
            e: '«sort_by» sorts from low to high, so «first» is the lowest. Use «max» (or «last»).',
            fix: 'best = ratings.max'
          }
        ]
      },
      {
        t: 'Exceptions: rescue, raise and ensure',
        b: R`
When something goes wrong, Ruby **raises an exception**. If nothing catches it, the program stops. You catch exceptions with «begin ... rescue ... end».

~~~ruby
def parse_rating(text)
  Integer(text)                       # strict: raises ArgumentError for bad text
rescue ArgumentError => e
  puts "Bad rating #{text.inspect}: #{e.class}"
  nil
end

p parse_rating("1650")    # 1650
p parse_rating("high")    # prints the warning, then nil
~~~

Inside a method you can put «rescue» directly before the method's «end» — no «begin» needed.

### The full shape
~~~ruby
def load_moves(text)
  begin
    moves = text.split
    raise ArgumentError, "no moves" if moves.empty?
  rescue ArgumentError => e
    puts "Problem: #{e.message}"
    moves = []
  else
    puts "Loaded #{moves.size} moves"     # runs only if nothing was raised
  ensure
    puts "Done"                           # always runs
  end
  moves
end

load_moves("e4 e5")
load_moves("")
~~~

- «rescue SomeError => e» catches that class (and its subclasses) and names it «e».
- «else» runs when no exception happened.
- «ensure» always runs — perfect for closing files or connections.
- «raise SomeError, "message"» raises your own. A bare «raise» inside «rescue» re-raises the current one.
- «retry» inside «rescue» runs the «begin» block again (always limit the number of tries).

### Your own error classes
~~~ruby
class IllegalMoveError < StandardError; end

def move!(square)
  raise IllegalMoveError, "#{square} is off the board" unless square.match?(/\A[a-h][1-8]\z/)
  "moved to #{square}"
end

begin
  puts move!("e4")
  puts move!("z9")
rescue IllegalMoveError => e
  puts "Illegal: #{e.message}"
end
~~~

Custom errors should inherit from **StandardError**. A bare «rescue => e» catches StandardError and its children. Never write «rescue Exception»: it also catches things like Ctrl+C («Interrupt») and «exit», which you almost never want.`,
        m: ['Writing «rescue Exception», which swallows Ctrl+C and «exit». Rescue StandardError or a specific class.', 'Rescuing an error and silently doing nothing, which hides real bugs.', 'Using «retry» without a limit, which can loop for ever.', 'Inheriting custom errors from Exception instead of StandardError, so a plain «rescue» will not catch them.'],
        s: 'Catch exceptions with «begin/rescue/else/ensure/end» (or «rescue» directly in a method). Raise with «raise Class, "message"». «ensure» always runs, «retry» tries again. Make custom errors by subclassing StandardError, and never rescue Exception.',
        p: {
          task: 'Write «safe_divide(a, b)» that returns «a / b», but rescues ZeroDivisionError and returns «nil» while printing a friendly message. Make sure «"finished"» is printed every time using «ensure».',
          code: R`def safe_divide(a, b)
  a / b
rescue ZeroDivisionError
  puts "Cannot divide by zero"
  nil
ensure
  puts "finished"
end

p safe_divide(10, 2)
p safe_divide(1, 0)`
        },
        q: [
          {
            k: 'out',
            code: R`begin
  puts "start"
  1 / 0
  puts "never"
rescue ZeroDivisionError
  puts "rescued"
ensure
  puts "always"
end`,
            o: ['start\nrescued\nalways', 'start\nnever\nalways', 'rescued\nalways', 'start\nrescued'],
            a: 0,
            e: 'The division raises, so «never» is skipped. The rescue runs, then ensure always runs.'
          },
          {
            k: 'out',
            code: R`begin
  raise ArgumentError, "bad square"
rescue => e
  puts e.message
  puts e.class
end`,
            o: ['bad square\nArgumentError', 'ArgumentError\nbad square', 'bad square\nStandardError', 'Error'],
            a: 0,
            e: '«rescue => e» catches StandardError subclasses like ArgumentError; «message» and «class» describe it.'
          },
          { k: 'mc', q: 'Which class should custom error classes inherit from?', o: ['StandardError', 'Exception', 'Object', 'RuntimeError only'], a: 0, e: 'StandardError subclasses are caught by a plain «rescue»; Exception is too broad.' },
          { k: 'fill', q: 'Complete the block so «close» always runs, even if an error is raised.', code: 'begin\n  work\n___\n  close\nend', a: ['ensure'], e: '«ensure» runs whether or not an exception happened.' },
          { k: 'mc', q: 'Why is «rescue Exception» a bad idea?', o: ['It also catches Interrupt (Ctrl+C) and exit, which should stop the program', 'It is a syntax error', 'It is slower than no rescue', 'It only works in Rails'], a: 0, e: 'Exception is the root class, so it captures signals and exit requests too.' },
          {
            k: 'bug',
            code: R`class OffBoardError < Exception; end
begin
  raise OffBoardError, "i9"
rescue => e
  puts "Caught #{e.message}"
end`,
            a: 1,
            e: 'A bare «rescue» only catches StandardError and its subclasses, so this error escapes. Inherit from StandardError.',
            fix: 'class OffBoardError < StandardError; end'
          }
        ]
      },
      {
        t: 'Reading and writing files',
        b: R`
Ruby makes files easy. The simplest methods read or write a whole file in one go:

~~~ruby
File.write("game.txt", "e4 e5\nNf3 Nc6\n")    # creates or replaces the file
text = File.read("game.txt")                   # the whole file as one string
puts text.lines.size                           # 2

lines = File.readlines("game.txt", chomp: true)
p lines                                        # ["e4 e5", "Nf3 Nc6"]
puts File.exist?("game.txt")                   # true
~~~

### Opening with a block
For more control, «File.open» with a block. The file is **closed automatically** when the block ends, even if an error is raised:

~~~ruby
File.open("log.txt", "w") do |f|      # "w" write (replace), "a" append, "r" read
  f.puts "Game 1: 1-0"
  f.puts "Game 2: 1/2-1/2"
end

File.open("log.txt", "a") { |f| f.puts "Game 3: 0-1" }

File.foreach("log.txt").with_index(1) do |line, n|   # one line at a time
  puts "#{n}: #{line}"
end
~~~

«File.foreach» reads one line at a time, so it works on files far bigger than your memory.

### Paths and folders
- «File.join("games", "2026", "round1.pgn")» builds a path with the right separators.
- «File.basename("games/round1.pgn")» is «"round1.pgn"»; «File.extname» is «".pgn"».
- «Dir.glob("games/*.pgn")» lists matching files; «Dir.mkdir» makes a folder.
- «__dir__» is the folder of the current source file, useful for finding files next to your script.

### When files are missing
Reading a missing file raises «Errno::ENOENT» ("no such file or directory"). Check with «File.exist?» or rescue the error. (Old code uses «File.exists?» with an «s»; it was removed in Ruby 3.2.)

### Testing without real files
«StringIO» behaves like a file but lives in memory. It is great for tests:

~~~ruby
require "stringio"
io = StringIO.new("e4\nd4\nc4\n")
io.each_line { |l| print l.upcase }   # E4 D4 C4 on separate lines
~~~`,
        m: ['Opening a file without a block and forgetting to close it. Prefer «File.open(...) do |f| ... end».', 'Using mode «"w"» when you meant «"a"»: «"w"» wipes the file first.', 'Reading a huge file with «File.read» when «File.foreach» would stream it line by line.', 'Forgetting that each line from «foreach» or «readlines» ends with «\\n» unless you «chomp».'],
        s: '«File.read» and «File.write» handle whole files; «File.readlines(path, chomp: true)» gives an array of lines; «File.open» with a block closes the file for you; «File.foreach» streams large files. Modes: «r», «w» (replace), «a» (append). Missing files raise Errno::ENOENT.',
        p: {
          task: 'Write a program that saves three moves to «moves.txt», one per line, appends a fourth, then reads the file back and prints each move numbered from 1.',
          code: R`File.open("moves.txt", "w") do |f|
  f.puts "e4"
  f.puts "e5"
  f.puts "Nf3"
end
File.open("moves.txt", "a") { |f| f.puts "Nc6" }

File.readlines("moves.txt", chomp: true).each_with_index do |m, i|
  puts "#{i + 1}. #{m}"
end`
        },
        q: [
          { k: 'mc', q: 'Which file mode adds to the end of an existing file?', o: ['«"a"»', '«"w"»', '«"r"»', '«"x"»'], a: 0, e: '«"a"» appends. «"w"» replaces the whole file.' },
          {
            k: 'out',
            code: R`require "stringio"
io = StringIO.new("one\ntwo\nthree\n")
p io.readlines(chomp: true).size
p File.basename("games/round1.pgn", ".pgn")`,
            o: ['3\n"round1"', '3\n"round1.pgn"', '4\n"round1"', '3\n"games"'],
            a: 0,
            e: 'There are three lines. «basename» with an extension argument strips it.'
          },
          { k: 'mc', q: 'What is the main advantage of «File.open(path) do |f| ... end»?', o: ['The file is closed automatically when the block ends', 'It reads faster', 'It creates folders', 'It encrypts the file'], a: 0, e: 'The block form guarantees the file is closed, even after an error.' },
          { k: 'fill', q: 'Read a file into an array of lines without trailing new-lines.', code: 'lines = File.readlines("pgn.txt", ___: true)', a: ['chomp'], e: 'The «chomp: true» option strips the line endings.' },
          { k: 'mc', q: 'Which error is raised when you read a file that does not exist?', o: ['Errno::ENOENT', 'FileMissingError', 'NameError', 'KeyError'], a: 0, e: 'Errno::ENOENT means "no such file or directory".' },
          {
            k: 'bug',
            code: R`File.write("scores.txt", "Ada 3\n")
File.open("scores.txt", "w") { |f| f.puts "Bo 2" }
puts File.readlines("scores.txt").size  # want 2`,
            a: 2,
            e: 'Mode «"w"» wipes the file before writing, so only one line remains. Use append mode.',
            fix: 'File.open("scores.txt", "a") { |f| f.puts "Bo 2" }'
          }
        ]
      },
      {
        t: 'Data formats: JSON, CSV and YAML',
        b: R`
Programs swap data in text formats. Ruby's standard library reads and writes the three most common ones.

### JSON
**JSON** is the language of web APIs.

~~~ruby
require "json"

text = '{"player": "Ada", "rating": 1650, "openings": ["Sicilian", "French"]}'
data = JSON.parse(text)
puts data["player"]                 # Ada   (keys are strings by default)
puts data["openings"].first         # Sicilian

sym = JSON.parse(text, symbolize_names: true)
puts sym[:rating]                   # 1650

out = { name: "Bo", rating: 1580, active: true }
puts JSON.generate(out)             # {"name":"Bo","rating":1580,"active":true}
puts out.to_json                    # same thing
puts JSON.pretty_generate(out)      # indented over several lines
~~~

Note that symbols become strings in JSON, and come back as strings unless you ask for «symbolize_names».

### CSV
**CSV** (comma-separated values) is what spreadsheets export.

~~~ruby
require "csv"

csv_text = "name,rating\nAda,1650\nBo,1580\n"
rows = CSV.parse(csv_text, headers: true)
rows.each { |row| puts "#{row["name"]} is rated #{row["rating"]}" }
puts rows.map { |row| row["rating"].to_i }.sum     # 3230

line = CSV.generate_line(["Cy", 1900, "London, UK"])
puts line                           # Cy,1900,"London, UK"
~~~

For files use «CSV.read("players.csv", headers: true)» or «CSV.foreach» to stream. Every field is read as a **string**, so convert numbers yourself (or pass «converters: :numeric»). Since Ruby 3.4, «csv» is a *bundled gem* rather than a default library: in a Bundler project, add «gem "csv"» to your Gemfile.

### YAML
**YAML** is popular for configuration files (Rails uses it heavily).

~~~ruby
require "yaml"

config = YAML.safe_load(<<~YAML)
  time_control: 5
  increment: 3
  players:
    - Ada
    - Bo
YAML

puts config["time_control"]          # 5
p config["players"]                  # ["Ada", "Bo"]
~~~

«<<~YAML ... YAML» is a **heredoc**: a multi-line string that ends at the marker, with leading indentation removed.

Use «YAML.safe_load» (or «YAML.load_file», which is safe by default since Ruby 3.1) for data you did not write. Never use «YAML.unsafe_load» on untrusted input: it can build arbitrary objects.`,
        m: ['Expecting symbol keys after «JSON.parse». Keys are strings unless you pass «symbolize_names: true».', 'Forgetting that CSV fields are strings, then adding «"1650" + "1580"» and getting «"16501580"».', 'Building CSV by joining with commas yourself; fields containing commas or quotes break. Use the CSV library.', 'Loading untrusted YAML with an unsafe loader.'],
        s: '«JSON.parse» turns JSON into hashes and arrays (string keys unless «symbolize_names»), and «to_json»/«JSON.generate» go the other way. The CSV library parses and writes spreadsheet data safely (all fields are strings). YAML is common for config; load untrusted YAML safely.',
        p: {
          task: 'Parse this JSON list of games and print how many White won, then write the results out as CSV text with a header row.',
          code: R`require "json"
require "csv"

text = '[{"white":"Ada","black":"Bo","result":"1-0"},{"white":"Cy","black":"Ada","result":"0-1"},{"white":"Bo","black":"Cy","result":"1-0"}]'
games = JSON.parse(text)
puts games.count { |g| g["result"] == "1-0" }

csv = CSV.generate do |out|
  out << %w[white black result]
  games.each { |g| out << g.values_at("white", "black", "result") }
end
puts csv`
        },
        q: [
          {
            k: 'out',
            code: R`require "json"
d = JSON.parse('{"a": 1, "b": [2, 3]}')
puts d["b"].sum
p d[:a]`,
            o: ['5\nnil', '5\n1', '3\nnil', 'Error'],
            a: 0,
            e: 'JSON keys come back as strings, so «d[:a]» is nil. «d["b"]» is [2, 3], which sums to 5.'
          },
          {
            k: 'out',
            code: R`require "json"
puts JSON.generate({ piece: "rook", value: 5 })`,
            o: ['{"piece":"rook","value":5}', '{piece: "rook", value: 5}', '{:piece=>"rook", :value=>5}', '{"piece": "rook", "value": 5}'],
            a: 0,
            e: '«JSON.generate» makes compact JSON with string keys and no spaces.'
          },
          { k: 'mc', q: 'What type is every field read by CSV.parse (without converters)?', o: ['String', 'Integer', 'Symbol', 'It guesses the type'], a: 0, e: 'CSV gives strings unless you ask for converters.' },
          { k: 'fill', q: 'Make JSON.parse return symbol keys.', code: 'JSON.parse(text, ___: true)', a: ['symbolize_names'], e: '«symbolize_names: true» turns keys into symbols.' },
          { k: 'mc', q: 'Which is the safe way to load YAML you received from a user?', o: ['«YAML.safe_load»', '«YAML.unsafe_load»', '«Marshal.load»', '«eval»'], a: 0, e: '«safe_load» only builds plain data types.' },
          {
            k: 'bug',
            code: R`require "json"
data = JSON.parse('{"rating": 1650}')
puts data[:rating] + 50`,
            a: 3,
            e: 'The key is the string "rating", so «data[:rating]» is nil and «nil + 50» raises NoMethodError.',
            fix: 'puts data["rating"] + 50'
          }
        ]
      },
      {
        t: 'require, require_relative and modules',
        b: R`
As programs grow, you split them into files and group related code.

### Loading code
- «require "json"» loads a library from the standard library or an installed **gem**.
- «require_relative "board"» loads «board.rb» from the **same folder as the current file**.
- Each file is loaded **only once**; a second «require» of the same file returns «false» and does nothing.

~~~ruby
# main.rb
require "json"                 # standard library
require_relative "lib/board"   # our own file: lib/board.rb

puts Board.size                # uses code defined in lib/board.rb
~~~

~~~ruby
# lib/board.rb
module Board
  SIZE = 8

  def self.size
    SIZE * SIZE
  end
end
~~~

### Modules as namespaces
A **module** is a container for methods and constants. Using one as a **namespace** prevents name clashes: your «Chess::Board» will not collide with someone else's «Board».

~~~ruby
module Chess
  VERSION = "1.0"

  module Notation
    FILES = ("a".."h").to_a

    def self.square(file_index, rank)
      "#{FILES[file_index]}#{rank}"
    end
  end
end

puts Chess::VERSION                    # 1.0
puts Chess::Notation.square(4, 4)      # e4
puts Math.sqrt(64)                     # 8.0   (Math is a built-in module)
puts Math::PI.round(2)                 # 3.14
~~~

«::» reaches inside a module for constants (and nested modules). «def self.name» defines a **module method** you call as «Module.name».

### Where does require look?
Ruby searches the folders in «$LOAD_PATH» plus installed gems. That is why your own files use «require_relative», or a project adds its «lib» folder to the load path (Bundler and gem tools do this for you).

### File naming
One main module or class per file, with the file named after it in snake_case: «MoveParser» lives in «move_parser.rb». In later ranks you will see modules used as **mixins** too.`,
        m: ['Using «require "board"» for your own file and getting a LoadError. Use «require_relative "board"».', 'Writing «require_relative "board.rb"» from the wrong folder; the path is relative to the file doing the requiring, not to where you ran ruby.', 'Defining a method in a module with plain «def» and trying to call it as «Module.method». Use «def self.method» (or «module_function»).'],
        s: '«require» loads standard libraries and gems; «require_relative» loads your own files relative to the current file; each file loads once. Modules group methods and constants into namespaces, reached with «::». Use «def self.name» for module methods and name files after what they contain.',
        p: {
          task: 'Create «lib/scoring.rb» with a module «Scoring» containing a constant «WIN = 1.0» and a method «Scoring.total(wins, draws)». Load it from «main.rb» with «require_relative» and print a total.',
          code: R`# lib/scoring.rb
module Scoring
  WIN = 1.0
  DRAW = 0.5

  def self.total(wins, draws)
    wins * WIN + draws * DRAW
  end
end

# main.rb
# require_relative "lib/scoring"
puts Scoring.total(4, 2)`
        },
        q: [
          {
            k: 'out',
            code: R`module Chess
  PIECES = 32
  def self.half
    PIECES / 2
  end
end
puts Chess::PIECES
puts Chess.half`,
            o: ['32\n16', '32\n32', 'Error', '16\n32'],
            a: 0,
            e: '«Chess::PIECES» reads the constant and «Chess.half» calls the module method.'
          },
          { k: 'mc', q: 'Which line loads «helpers.rb» that sits next to the current file?', o: ['«require_relative "helpers"»', '«require "helpers"»', '«import helpers»', '«include "helpers"»'], a: 0, e: '«require_relative» resolves the path from the current file\'s folder.' },
          {
            k: 'out',
            code: R`p require("json")
p require("json")`,
            o: ['true\nfalse', 'true\ntrue', 'false\nfalse', 'nil\nnil'],
            a: 0,
            e: 'The first «require» loads the library and returns true; the second sees it is already loaded and returns false.'
          },
          { k: 'fill', q: 'Reach the constant PI inside the Math module.', code: 'puts Math___PI', a: ['::'], e: '«::» looks up a constant inside a module.' },
          { k: 'mc', q: 'Why wrap your code in a module like «Chess»?', o: ['To avoid name clashes with other code (a namespace)', 'To make it run faster', 'Because Ruby requires it', 'To make every method private'], a: 0, e: 'Modules group related code under one name so «Chess::Board» and another library\'s «Board» can coexist.' },
          {
            k: 'bug',
            code: R`module Board
  def size
    64
  end
end
puts Board.size`,
            a: 2,
            e: 'A plain «def» in a module makes an instance method, so «Board.size» raises NoMethodError. Define a module method.',
            fix: '  def self.size'
          }
        ]
      },
      {
        t: 'A tour of the standard library',
        b: R`
Ruby ships with a large **standard library**. Before searching for a gem, check whether Ruby already has what you need.

### Time and Date
~~~ruby
require "date"

d = Date.new(2026, 7, 20)               # International Chess Day
puts d.strftime("%d %B %Y")             # 20 July 2026
puts d.saturday?                        # false
puts (d + 10).to_s                      # 2026-07-30
puts (Date.new(2026, 12, 25) - d).to_i  # 158  (days between)

t = Time.new(2026, 7, 20, 18, 30, 0)
puts t.strftime("%H:%M")                # 18:30
puts (t + 3600).hour                    # 19   (Time arithmetic is in seconds)
~~~

«Time.now» gives the current time, and «Date.today» the current date. (Rails adds friendlier helpers like «3.days.ago», but those come from Active Support, not plain Ruby.)

### Struct: quick little classes
~~~ruby
Player = Struct.new(:name, :rating) do
  def strong?
    rating >= 1800
  end
end

ada = Player.new("Ada", 1650)
puts ada.name            # Ada
ada.rating += 200
puts ada.strong?         # true
puts ada == Player.new("Ada", 1850)   # true (compares fields)
~~~

Ruby 3.2 added «Data.define(:name, :rating)», an **immutable** version of Struct. You will meet it in the Queen rank.

### More useful pieces
- «SecureRandom.hex(8)» and «SecureRandom.uuid» — random tokens safe for security use («require "securerandom"»).
- «Pathname» — paths as objects: «Pathname("games") / "round1.pgn"».
- «Benchmark» — time a piece of code (see the Rook rank).
- «Open3» and «system» — run other programs.
- «Comparable» and «Enumerable» — modules that give your own classes many methods for free.
- «Digest::SHA256» — hashes such as SHA-256 («require "digest"»).

### Format and number helpers
~~~ruby
puts 1234567.digits.first(3).inspect        # [7, 6, 5]   (digits, least significant first)
puts 1650.clamp(1000, 1600)                 # 1600
puts 255.to_s(2)                            # 11111111   (binary)
puts "ff".to_i(16)                          # 255
puts 1234567.to_s.reverse.scan(/\d{1,3}/).join(",").reverse   # 1,234,567
~~~

The official documentation lives at [docs.ruby-lang.org](https://docs.ruby-lang.org/en/). In a terminal, «ri Array#map» shows documentation offline (if docs were installed with your Ruby).`,
        m: ['Using «Time.now» in tests or examples whose output must not change. Pass in a fixed time instead.', 'Forgetting «require "date"» before using Date in a plain Ruby script.', 'Reaching for a gem for something the standard library already does well, such as JSON, CSV, Set or SecureRandom.'],
        s: 'The standard library covers dates and times («Date», «Time», «strftime»), quick data classes («Struct», and «Data» since 3.2), secure random values, paths, benchmarking, running programs and hashing. Check it (docs.ruby-lang.org or «ri») before adding a gem.',
        p: {
          task: 'Create a «Game» Struct with «white», «black» and «played_on» (a Date). Make three games and print them sorted by date, each formatted as «20 Jul 2026: Ada vs Bo».',
          code: R`require "date"

Game = Struct.new(:white, :black, :played_on)
games = [
  Game.new("Ada", "Bo", Date.new(2026, 7, 20)),
  Game.new("Cy", "Di", Date.new(2026, 3, 1)),
  Game.new("Bo", "Cy", Date.new(2026, 5, 12))
]
games.sort_by(&:played_on).each do |g|
  puts "#{g.played_on.strftime("%d %b %Y")}: #{g.white} vs #{g.black}"
end`
        },
        q: [
          {
            k: 'out',
            code: R`Point = Struct.new(:x, :y)
a = Point.new(1, 2)
a.x = 5
puts a.x + a.y
puts a == Point.new(5, 2)`,
            o: ['7\ntrue', '3\ntrue', '7\nfalse', 'Error'],
            a: 0,
            e: 'Struct gives setters, so x becomes 5 and 5 + 2 = 7. Structs with equal fields are ==.'
          },
          {
            k: 'out',
            code: R`require "date"
d = Date.new(2026, 1, 30)
puts (d + 3).to_s`,
            o: ['2026-02-02', '2026-01-33', '2026-02-03', '2026-01-02'],
            a: 0,
            e: 'Adding 3 days to 30 January rolls over into February: 2 February.'
          },
          { k: 'mc', q: 'Which library gives random values that are safe for passwords and tokens?', o: ['SecureRandom', 'Random with a fixed seed', 'Time.now.to_i', 'Digest'], a: 0, e: 'SecureRandom uses the operating system\'s secure random source.' },
          { k: 'fill', q: 'Format a date as «20 July 2026».', code: 'puts d.___("%d %B %Y")', a: ['strftime'], e: '«strftime» formats dates and times using % codes.' },
          { k: 'mc', q: 'What does Ruby 3.2\'s «Data.define» create?', o: ['An immutable value class, like a read-only Struct', 'A database table', 'A JSON schema', 'A mutable hash'], a: 0, e: 'Data objects have readers but no setters.' },
          {
            k: 'bug',
            code: R`Player = Struct.new(:name, :rating)
p1 = Player.new("Ada", 1650)
p1.rating = p1.rating + 50
puts p1.elo`,
            a: 4,
            e: 'The Struct has no «elo» member, so this raises NoMethodError. The field is «rating».',
            fix: 'puts p1.rating'
          }
        ]
      },
      {
        t: 'Debugging basics: p, pp and the debug gem',
        b: R`
Debugging is detective work: find where reality differs from what you expected.

### Step 1: look at the values
«p» prints the **inspected** form of a value, so you see quotes, «nil», spaces and new-lines. «pp» (pretty print) lays out big nested structures over several lines.

~~~ruby
name = "Ada \n"
puts name        # looks fine...
p name           # "Ada \n"   <- now you see the stray space and new-line

board = { white: %w[K Q R R B B N N], black: %w[K Q R B N] }
pp board         # pretty-printed across lines if it is long
~~~

«p» returns its argument, so you can wrap it around an expression without changing what the code does: «total = p(a + b) * 2».

### Step 2: write to standard error
«warn "message"» writes to **standard error**, not standard output, so debug notes do not get mixed into the program's real output (for example when it is piped to a file).

~~~ruby
def average(list)
  warn "average called with #{list.inspect}"   # goes to stderr
  list.sum / list.size.to_f
end

puts average([3, 4])   # 3.5 on stdout
~~~

### Step 3: stop and explore
Since Ruby 3.1 the **debug** gem comes with Ruby. Add a breakpoint and run your program normally:

~~~ruby norun
require "debug"

def score(moves)
  total = 0
  moves.each do |m|
    binding.break          # pauses here (you can also write: debugger)
    total += m.length
  end
  total
end

score(%w[e4 Nf3])
~~~

When it stops, you are at an «(rdbg)» prompt. Useful commands: «p total» (print a value), «info» (show local variables), «step» / «next» (go into / over the next line), «continue» (run on), «bt» (backtrace) and «quit». You can also start a program under the debugger with «rdbg main.rb», and editors such as VS Code (with the Ruby LSP extension) can connect to it for clickable breakpoints.

«binding.irb» is another option: it opens an IRB session right at that line, with all local variables available.

### A method for any bug
1. **Reproduce** it with the smallest input you can.
2. **Read** the full error and backtrace.
3. **Inspect** values with «p» until one is not what you expected.
4. **Fix** it, then re-run the same case — and ideally add a test so it never returns.`,
        m: ['Using «puts» to inspect a value and missing that it is nil, empty or has trailing spaces. Use «p».', 'Leaving «binding.break» or «p» calls in committed code. Search for them before you commit; linters like RuboCop flag debugger calls.', 'Changing several things at once while debugging, so you never learn which change fixed it.'],
        s: 'Inspect values with «p» (exact form, returns its argument) and «pp» (pretty layout); send notes to stderr with «warn». For interactive debugging, use the debug gem: «require "debug"» and «binding.break», or run «rdbg file.rb», then «p», «info», «step», «next», «continue». Reproduce, read, inspect, fix, retest.',
        p: {
          task: 'This method should return the average rating, but prints the wrong answer. Use «p» to inspect «total» and «list.size» on each step, find the bug and fix it.',
          code: R`def average(list)
  total = 0
  list.each { |r| total = r }
  total / list.size
end

puts average([1500, 1600, 1700])   # expected 1600`
        },
        q: [
          {
            k: 'out',
            code: R`x = p(2 + 3) * 2
puts x`,
            o: ['5\n10', '10\n10', '5\n5', '2 + 3\n10'],
            a: 0,
            e: '«p» prints 5 and returns 5, so x becomes 10.'
          },
          { k: 'mc', q: 'Which line pauses the program at that point when the debug gem is loaded?', o: ['«binding.break»', '«binding.stop»', '«pause!»', '«Kernel.debug»'], a: 0, e: '«binding.break» (or its alias «debugger») sets a breakpoint.' },
          { k: 'mc', q: 'Why use «warn» instead of «puts» for debug messages?', o: ['It writes to standard error, separate from the program\'s real output', 'It prints in red', 'It stops the program', 'It is faster'], a: 0, e: '«warn» goes to stderr, so piped or redirected stdout stays clean.' },
          { k: 'fill', q: 'Complete the terminal command that runs «main.rb» under the debugger.', code: '___ main.rb', a: ['rdbg'], e: '«rdbg» is the debug gem\'s command-line tool.' },
          {
            k: 'out',
            code: R`s = "pawn "
puts s.length
p s.strip`,
            o: ['5\n"pawn"', '4\n"pawn"', '5\n"pawn "', '5\npawn'],
            a: 0,
            e: 'The trailing space counts, so the length is 5. «strip» removes it, and «p» shows the quotes.'
          },
          {
            k: 'bug',
            code: R`def average(list)
  total = 0
  list.each { |r| total = r }
  total / list.size.to_f
end`,
            a: 3,
            e: 'Each turn replaces «total» instead of adding to it, so the result uses only the last value.',
            fix: '  list.each { |r| total += r }'
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`require "set"
seen = Set.new
%w[e4 d4 e4 c4 d4].each { |m| seen << m }
puts seen.size
puts seen.include?("c4")`,
        o: ['3\ntrue', '5\ntrue', '3\nfalse', '2\ntrue'],
        a: 0,
        e: 'The set keeps e4, d4 and c4 once each.'
      },
      {
        k: 'out',
        code: R`p [3, 1, 2].zip(%w[c a b]).sort.map(&:last)`,
        o: ['["a", "b", "c"]', '["c", "a", "b"]', '[1, 2, 3]', '["b", "a", "c"]'],
        a: 0,
        e: 'zip makes [[3,"c"],[1,"a"],[2,"b"]]; sorting by the numbers gives a, b, c.'
      },
      {
        k: 'out',
        code: R`def check(n)
  raise ArgumentError, "negative" if n < 0
  "ok"
rescue ArgumentError => e
  "error: #{e.message}"
ensure
  print "[done] "
end
puts check(1)
puts check(-1)`,
        o: ['[done] ok\n[done] error: negative', 'ok\nerror: negative', 'ok [done]\nerror: negative [done]', '[done] ok\n[done] negative'],
        a: 0,
        e: '«ensure» prints before the method returns, so «[done]» appears before each «puts» output. The rescue result is the return value.'
      },
      {
        k: 'out',
        code: R`require "json"
s = { a: [1, 2] }.to_json
p s
p JSON.parse(s, symbolize_names: true)[:a].sum`,
        o: ['"{\\"a\\":[1,2]}"\n3', '"{a: [1, 2]}"\n3', '{"a":[1,2]}\n3', '"{\\"a\\":[1,2]}"\nnil'],
        a: 0,
        e: '«p» inspects the JSON string, escaping its inner quotes. Parsed back with symbol keys, «[:a]» is [1, 2].'
      },
      { k: 'mc', q: 'Which pair correctly matches tool to job?', o: ['«require_relative» for your own files; «require» for libraries and gems', '«require» for your own files; «require_relative» for gems', 'Both only work in Rails', '«include» loads files from disk'], a: 0, e: '«require_relative» resolves from the current file; «require» searches the load path and gems.' },
      { k: 'mc', q: 'A program must process a 20 GB log file. Which approach is right?', o: ['«File.foreach» to read it line by line', '«File.read» into one string', '«File.readlines» into an array', 'Copy it into a Hash first'], a: 0, e: '«foreach» streams the file without loading it all into memory.' },
      { k: 'mc', q: 'Which command line starts a program under the Ruby debugger?', o: ['«rdbg app.rb»', '«ruby --pause app.rb»', '«irb --debug app.rb»', '«gem debug app.rb»'], a: 0, e: '«rdbg» comes with the debug gem, bundled since Ruby 3.1.' },
      { k: 'fill', q: 'Group players by club.', code: 'by_club = players.___ { |pl| pl[:club] }', a: ['group_by'], e: '«group_by» returns a hash of club → players.' },
      { k: 'fill', q: 'Catch any standard error and name it «e».', code: 'begin\n  risky\n___ => e\n  puts e.message\nend', a: ['rescue'], e: '«rescue => e» catches StandardError and its subclasses.' },
      { k: 'fill', q: 'Load the CSV library before parsing.', code: '___ "csv"', a: ['require'], e: 'Standard libraries are loaded with «require».' },
      {
        k: 'bug',
        code: R`require "csv"
rows = CSV.parse("name,score\nAda,3\nBo,2\n", headers: true)
total = rows.sum { |r| r["score"] }
puts total`,
        a: 3,
        e: 'CSV fields are strings, and «sum» starts at 0, so adding a String raises TypeError. Convert with «to_i».',
        fix: 'total = rows.sum { |r| r["score"].to_i }'
      },
      {
        k: 'bug',
        code: R`File.open("log.txt", "w") do |f|
  f.puts "start"
end
File.open("log.txt", "r") { |f| f.puts "more" }`,
        a: 4,
        e: 'A file opened with «"r"» is read-only, so writing raises IOError. Open it for appending.',
        fix: 'File.open("log.txt", "a") { |f| f.puts "more" }'
      },
      {
        k: 'bug',
        code: R`module Clock
  DEFAULT = 300
end
puts Clock.DEFAULT`,
        a: 4,
        e: '«Clock.DEFAULT» tries to call a method. Constants are reached with «::».',
        fix: 'puts Clock::DEFAULT'
      },
      {
        k: 'out',
        code: R`p (1..10).each_slice(4).map(&:sum)`,
        o: ['[10, 26, 19]', '[10, 26, 34]', '[4, 4, 2]', '[55]'],
        a: 0,
        e: 'The slices are [1,2,3,4], [5,6,7,8] and [9,10], which sum to 10, 26 and 19.'
      }
    ]
  });
})();
